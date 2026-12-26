import React, { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  X,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldAlert,
  Database,
  HelpCircle,
} from 'lucide-react';
import type { DrugReferenceItem, SafetyCoverageSummary } from '../shared/types.ts';

interface CheckedMed {
  rawName: string;
  normalizedName: string;
  genericName: string;
  activeIngredient: string;
  rxCui: string;
  sourceRef: string;
  sourceUrl: string;
  matchConfidence: 'confirmed' | 'uncertain';
  productIdentified?: boolean;
  ingredientsIdentified?: boolean;
  interactionRuleCovered?: boolean;
  ingredientCoverageStatus?: 'full' | 'partial' | 'none';
  coveredIngredients?: string[];
  uncoveredIngredients?: string[];
  matchReason?: string;
}

interface CheckedFlag {
  flagType: string;
  severity: 'high' | 'moderate' | 'low' | 'info';
  title: string;
  description: string;
  involvedMeds: string[];
  evidenceSummary: string;
  sourceRef: string;
  sourceUrl: string;
  isConfirmedEvidence: boolean;
}

const PRESET_DEMOS = [
  {
    label: 'Warfarin + Brufen (Bleeding)',
    meds: ['Warfarin', 'Brufen (Ibuprofen)'],
  },
  {
    label: 'Hidden Duplicate Paracetamol',
    meds: ['Panadol Extra', 'Tylenol (Acetaminophen)'],
  },
  {
    label: 'Clopidogrel + Omeprazole',
    meds: ['Clopidogrel', 'Omeprazole (Risek)'],
  },
  {
    label: 'Simvastatin + Clarithromycin',
    meds: ['Simvastatin', 'Clarithromycin'],
  },
];

export const InteractionChecker: React.FC = () => {
  const [catalog, setCatalog] = useState<DrugReferenceItem[]>([]);
  const [dbQuery, setDbQuery] = useState('');
  const [dbResults, setDbResults] = useState<DrugReferenceItem[]>([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [expandedRxCui, setExpandedRxCui] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'checker' | 'database'>('checker');

  const [inputValue, setInputValue] = useState('');
  const [selectedMeds, setSelectedMeds] = useState<string[]>([
    'Warfarin',
    'Brufen (Ibuprofen)',
    'Panadol Extra',
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<{
    medications: CheckedMed[];
    flags: CheckedFlag[];
    coverage?: SafetyCoverageSummary;
    checkedAt: string;
    disclaimer: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/reference/drugs')
      .then((r) => r.json())
      .then((d) => {
        const list: DrugReferenceItem[] = d.drugs || [];
        setCatalog(list);
        setDbResults(list);
      })
      .catch(() => {});
  }, []);

  const searchMedicineDatabase = async (q: string) => {
    setDbQuery(q);
    setDbLoading(true);
    try {
      const res = await fetch(`/api/reference/drugs?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error('Medicine lookup failed.');
      const data = await res.json();
      setDbResults(data.drugs || []);
    } catch {
      setDbResults([]);
    } finally {
      setDbLoading(false);
    }
  };

  const addMedicine = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (selectedMeds.some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
      setInputValue('');
      return;
    }
    setSelectedMeds((prev) => [...prev, trimmed]);
    setInputValue('');
  };

  const removeMedicine = (name: string) => {
    setSelectedMeds((prev) => prev.filter((m) => m !== name));
  };

  const runCheck = async (listToCheck?: string[]) => {
    const meds = listToCheck ?? selectedMeds;
    if (meds.length === 0) {
      setError('Add at least one medicine to check.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/reference/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicines: meds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Interaction check failed.');
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run interaction check.');
    } finally {
      setLoading(false);
    }
  };

  const suggestions = inputValue.trim()
    ? catalog.filter(
        (d) =>
          d.genericName.toLowerCase().includes(inputValue.toLowerCase()) ||
          d.commonBrands.some((b) => b.toLowerCase().includes(inputValue.toLowerCase())) ||
          d.activeIngredients.some((i) => i.toLowerCase().includes(inputValue.toLowerCase())),
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1221]">
            Drug Interaction &amp; Structured Medicine Database
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            PostgreSQL medicine reference paired with RxNorm normalization and deterministic
            DailyMed-referenced duplicate and interaction checks.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab('checker')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              activeTab === 'checker'
                ? 'bg-white text-[#0B1221] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1221]'
            }`}
          >
            Interaction Checker
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
              activeTab === 'database'
                ? 'bg-white text-[#0B1221] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1221]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Medicine Database ({catalog.length})
          </button>
        </div>
      </div>

      {activeTab === 'checker' ? (
        <>
          {/* Input Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addMedicine(inputValue);
                    }
                  }}
                  placeholder="Enter brand or generic name (e.g. Brufen, Panadol Extra, Warfarin)"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                />
                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {suggestions.slice(0, 6).map((s) => (
                      <button
                        key={s.rxCui}
                        onClick={() => addMedicine(s.genericName)}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between text-sm cursor-pointer"
                      >
                        <div>
                          <span className="font-medium text-[#0B1221]">{s.genericName}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            {s.commonBrands.slice(0, 2).join(', ')}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-slate-400">RxCUI {s.rxCui}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => addMedicine(inputValue)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0B1221] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Medicine
              </button>
              <button
                onClick={() => runCheck()}
                disabled={loading || selectedMeds.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                Run Safety Check
              </button>
            </div>

            {/* Selected List */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Medicines to check ({selectedMeds.length})
              </p>
              {selectedMeds.length === 0 ? (
                <p className="text-sm text-slate-400">No medicines selected yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedMeds.map((med) => (
                    <button
                      key={med}
                      onClick={() => removeMedicine(med)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-slate-100 text-[#0B1221] hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                      title="Click to remove"
                    >
                      {med}
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Preset clinical cases */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 mr-1">Load example:</span>
              {PRESET_DEMOS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => {
                    setSelectedMeds(preset.meds);
                    runCheck(preset.meds);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}
          </section>

          {/* Results */}
          {results && (
            <div className="space-y-6">
              {/* Explicit Data Coverage Distinction Banner (Identification vs. Interaction Rules) */}
              {results.coverage && (
                <div
                  className={`rounded-xl border p-4 flex items-start gap-3 text-sm ${
                    results.coverage.status === 'complete_coverage'
                      ? 'border-teal-200 bg-teal-50/70 text-teal-900'
                      : results.coverage.status === 'no_verified_data'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-amber-200 bg-amber-50/80 text-amber-900'
                  }`}
                >
                  {results.coverage.status === 'complete_coverage' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  ) : (
                    <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
                      <span className="tabular-nums">
                        Product Identification:{' '}
                        {results.coverage.identifiedCount ?? results.coverage.verifiedCount} of{' '}
                        {results.coverage.totalChecked} matched
                      </span>
                      <span className="tabular-nums">
                        Active Ingredients Identified:{' '}
                        {results.coverage.ingredientsIdentifiedCount ??
                          results.coverage.identifiedCount ??
                          results.coverage.verifiedCount}{' '}
                        of {results.coverage.totalChecked} verified
                      </span>
                      <span className="tabular-nums">
                        Full Rule Coverage:{' '}
                        {results.coverage.ruleCoveredCount ?? 0} of {results.coverage.totalChecked}{' '}
                        covered
                        {results.coverage.partialRuleCoveredCount
                          ? ` (${results.coverage.partialRuleCoveredCount} partial)`
                          : ''}{' '}
                        ({results.coverage.ruleSetSize?.curatedDrugs ?? 18} drugs /{' '}
                        {results.coverage.ruleSetSize?.interactionRules ?? 15} rules)
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">{results.coverage.message}</p>
                    {results.coverage.interactionMessage && (
                      <p className="text-xs leading-relaxed opacity-90">
                        <strong>Interaction Screening:</strong>{' '}
                        {results.coverage.interactionMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Flags */}
              <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-[#0B1221]">
                    Screening Findings ({results.flags.length})
                  </h2>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Checked {new Date(results.checkedAt).toLocaleTimeString()}
                  </span>
                </div>

                {results.flags.length === 0 ? (
                  <div className="p-8 text-center">
                    {results.coverage?.status !== 'complete_coverage' ? (
                      <>
                        <HelpCircle className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                        <p className="font-semibold text-[#0B1221]">
                          Incomplete screening — cannot evaluate interaction safety
                        </p>
                        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                          No rule matched, which is NOT a negative safety finding because one or
                          more entered medicines lack verified identification or curated interaction
                          rules. Confirm with a pharmacist or DailyMed.
                        </p>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-8 h-8 text-[#0D9488] mx-auto mb-2" />
                        <p className="font-semibold text-[#0B1221]">
                          No curated rule matched among screened medicines
                        </p>
                        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                          Absence of a flagged rule does not prove a medicine is safe. Always verify
                          allergies, lab values, dosages, unlisted interactions, and supplements
                          with a licensed pharmacist or doctor.
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {results.flags.map((flag, idx) => (
                      <div key={`${flag.title}-${idx}`} className="p-6 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                          <span
                            className={
                              flag.severity === 'high'
                                ? 'text-red-700'
                                : flag.severity === 'moderate'
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                            }
                          >
                            {flag.severity === 'high'
                              ? 'High Concern'
                              : flag.severity === 'moderate'
                                ? 'Moderate Caution'
                                : 'Verification Needed'}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600">
                            {flag.flagType === 'duplicate_ingredient'
                              ? 'Duplicate Active Ingredient'
                              : flag.flagType === 'drug_interaction'
                                ? 'Drug-Drug Interaction'
                                : 'Unverified / Unavailable Data'}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span
                            className={
                              flag.isConfirmedEvidence ? 'text-[#0D9488]' : 'text-amber-700'
                            }
                          >
                            {flag.isConfirmedEvidence
                              ? 'Confirmed reference match'
                              : 'Needs manual verification'}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0B1221] flex items-center gap-2">
                          <AlertTriangle
                            className={`w-4 h-4 shrink-0 ${
                              flag.severity === 'high' ? 'text-red-600' : 'text-amber-600'
                            }`}
                          />
                          {flag.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{flag.description}</p>
                        <p className="text-xs text-slate-500">
                          <strong className="text-slate-700">Evidence:</strong>{' '}
                          {flag.evidenceSummary}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                          <span className="text-slate-500">Source: {flag.sourceRef}</span>
                          {flag.sourceUrl && (
                            <a
                              href={flag.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                            >
                              Open DailyMed Reference
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Normalized Table */}
              <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="font-display text-base font-bold text-[#0B1221]">
                    Normalized Active Ingredients
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-6">Entered Name</th>
                        <th className="py-3 px-4">Generic / Normalized</th>
                        <th className="py-3 px-4">Active Ingredient(s)</th>
                        <th className="py-3 px-4">RxCUI</th>
                        <th className="py-3 px-6">Match Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {results.medications.map((m) => (
                        <tr key={m.rawName} className="hover:bg-slate-50/70">
                          <td className="py-3 px-6">
                            <p className="font-medium text-[#0B1221]">{m.rawName}</p>
                            {m.matchReason && (
                              <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs">
                                {m.matchReason}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{m.genericName || '—'}</td>
                          <td className="py-3 px-4 text-slate-700">{m.activeIngredient}</td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                            {m.rxCui || 'Unverified'}
                          </td>
                          <td className="py-3 px-6 text-xs font-medium">
                            {m.matchConfidence === 'confirmed' && m.interactionRuleCovered ? (
                              <span className="text-[#0D9488]">Confirmed (All ingredients covered)</span>
                            ) : m.matchConfidence === 'confirmed' &&
                              m.ingredientCoverageStatus === 'partial' ? (
                              <span className="text-amber-700">
                                Partially covered (companion ingredient unassessed)
                              </span>
                            ) : m.matchConfidence === 'confirmed' ? (
                              <span className="text-amber-700">
                                Identified (No curated interaction rules)
                              </span>
                            ) : (
                              <span className="text-amber-800">Uncertain — Verify manually</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </>
      ) : (
        /* Structured Medicine Database & Search Tab */
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-6 border-b border-slate-200 space-y-3">
            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dbQuery}
                onChange={(e) => searchMedicineDatabase(e.target.value)}
                placeholder="Search by generic name, brand (e.g. Risek, Brufen), class, or RxCUI"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
            </div>
            <p className="text-xs text-slate-500">
              Showing {dbResults.length} verified monograph record(s) from PostgreSQL{' '}
              <span className="font-mono">drug_reference</span> table (RxNorm &amp; DailyMed).
            </p>
          </div>

          {dbLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
              Searching medicine database...
            </div>
          ) : dbResults.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No structured monograph matched &ldquo;{dbQuery}&rdquo;. Use the Interaction Checker
              to query live RxNorm lookup or consult a licensed pharmacist.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {dbResults.map((drug) => {
                const isOpen = expandedRxCui === drug.rxCui;
                return (
                  <div key={drug.rxCui} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono text-[#2563EB]">RxCUI {drug.rxCui}</span>
                          <span>·</span>
                          <span>{drug.drugClass}</span>
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0B1221] mt-0.5">
                          {drug.genericName}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Common brands: {drug.commonBrands.join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setExpandedRxCui(isOpen ? null : drug.rxCui)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                        >
                          {isOpen ? 'Hide Details' : 'View Monograph'}
                        </button>
                        <button
                          onClick={() => {
                            addMedicine(drug.genericName);
                            setActiveTab('checker');
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                        >
                          Add to Checker
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
                        <div>
                          <p className="font-semibold text-[#0B1221] mb-1">Purpose</p>
                          <p>{drug.summaryPurpose}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#0B1221] mb-1">Common Side Effects</p>
                          <p>{drug.commonSideEffects}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-amber-800 mb-1">Precautions</p>
                          <p>{drug.precautions}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-[#0D9488] mb-1">Storage &amp; Source</p>
                          <p>{drug.storage}</p>
                          <a
                            href={drug.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium mt-1"
                          >
                            {drug.sourceRef}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Eye, FileDown, FilePlus2, Loader2, Trash2 } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { downloadSafetyReportPdf } from '../lib/pdfReport.ts';
import type { PrescriptionRecord, SafetyReportRecord } from '../shared/types.ts';

export const ReportsView: React.FC = () => {
  const [reports, setReports] = useState<SafetyReportRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [selectedRxId, setSelectedRxId] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [repRes, rxRes] = await Promise.all([
        authFetch('/api/reports'),
        authFetch('/api/prescriptions'),
      ]);
      const repJson = await repRes.json();
      const rxJson = await rxRes.json();
      if (!repRes.ok) throw new Error(repJson.error || 'Could not load reports.');
      if (!rxRes.ok) throw new Error(rxJson.error || 'Could not load prescriptions.');
      setReports(repJson.reports || []);
      const rxs: PrescriptionRecord[] = rxJson.prescriptions || [];
      setPrescriptions(rxs);
      if (rxs.length > 0 && (selectedRxId === '' || !rxs.some((p) => p.id === selectedRxId))) {
        setSelectedRxId(rxs[0].id);
      } else if (rxs.length === 0) {
        setSelectedRxId('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async () => {
    if (!selectedRxId) return;
    setCreating(true);
    setError('');
    try {
      const res = await authFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ prescriptionId: Number(selectedRxId) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate report.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Report creation failed.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    try {
      const res = await authFetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not delete report.');
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete report.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1221]">
          Medication Safety Reports
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate and download structured PDF summaries including identified medicines, active
          ingredients, duplicate flags, interaction evidence, uncertain items, and clinician review
          status.
        </p>
      </div>

      {/* Create Report Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <select
          value={selectedRxId}
          onChange={(e) => setSelectedRxId(Number(e.target.value))}
          className="flex-1 px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
        >
          {prescriptions.length === 0 ? (
            <option value="">No prescriptions available</option>
          ) : (
            prescriptions.map((rx) => (
              <option key={rx.id} value={rx.id}>
                {rx.patientLabel} ({rx.medications.length} meds · {rx.safetyFlags.length} flags)
              </option>
            ))
          )}
        </select>
        <button
          onClick={handleGenerate}
          disabled={creating || !selectedRxId}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {creating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FilePlus2 className="w-4 h-4" />
          )}
          Generate Report Snapshot
        </button>
      </section>

      {error && (
        <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
          Loading saved reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No safety reports generated yet. Select a prescription above to create a downloadable PDF
          report.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const isOpen = previewId === report.id;
            const snap = report.snapshotJson || {};
            return (
              <article
                key={report.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="tabular-nums">
                        {new Date(report.createdAt).toLocaleString()}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{report.medicineCount} medicine(s)</span>
                      <span>·</span>
                      <span className="tabular-nums">{report.flagCount} safety flag(s)</span>
                      <span>·</span>
                      <span className="capitalize font-medium text-[#0B1221]">
                        Review: {report.reviewStatus}
                      </span>
                    </div>
                    <h2 className="font-display text-base font-bold text-[#0B1221]">
                      {report.title}
                    </h2>
                    <p className="text-sm text-slate-600">{report.summary}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setPreviewId(isOpen ? null : report.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {isOpen ? 'Hide Preview' : 'Preview'}
                    </button>
                    <button
                      onClick={() => downloadSafetyReportPdf(report)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1221] hover:bg-[#13203A] rounded-lg cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      Download PDF
                    </button>
                    <button
                      onClick={() => handleDelete(report.id)}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      aria-label="Delete report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isOpen && (() => {
                  const snapMeds = snap.medicines || [];
                  const classifyMed = (m: NonNullable<typeof snap.medicines>[number]) => {
                    if (m.ocrUncertain) return 'uncertain_ocr' as const;
                    if (!m.rxCui) return 'unmatched' as const;
                    if (m.ingredientCoverageStatus === 'partial') return 'partial_combo' as const;
                    if (m.interactionRuleCovered === false) {
                      return m.sourceRef && /Partial Curated Coverage/i.test(m.sourceRef)
                        ? ('partial_combo' as const)
                        : ('rxnorm_only' as const);
                    }
                    if (m.interactionRuleCovered === true) return 'curated' as const;
                    if (m.sourceRef) {
                      if (/Partial Curated Coverage/i.test(m.sourceRef)) {
                        return 'partial_combo' as const;
                      }
                      return /RxNorm Public API|Uncertain RxNorm|No database match/i.test(m.sourceRef) &&
                        !/Verified Curated Combination/i.test(m.sourceRef)
                        ? ('rxnorm_only' as const)
                        : ('curated' as const);
                    }
                    return 'legacy_unconfirmed' as const;
                  };

                  const counts = snapMeds.reduce(
                    (acc, m) => {
                      acc[classifyMed(m)] += 1;
                      return acc;
                    },
                    {
                      uncertain_ocr: 0,
                      unmatched: 0,
                      partial_combo: 0,
                      rxnorm_only: 0,
                      legacy_unconfirmed: 0,
                      curated: 0,
                    },
                  );
                  const hasIncompleteCoverage =
                    snapMeds.length === 0 ||
                    counts.uncertain_ocr > 0 ||
                    counts.unmatched > 0 ||
                    counts.partial_combo > 0 ||
                    counts.rxnorm_only > 0 ||
                    counts.legacy_unconfirmed > 0 ||
                    (snap.coverage ? snap.coverage.status !== 'complete_coverage' : false);
                  const ruleSet = snap.coverage?.ruleSetSize || {
                    curatedDrugs: 18,
                    interactionRules: 15,
                  };

                  return (
                    <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 space-y-4 text-xs text-slate-700">
                      <div
                        className={`rounded-lg border px-3.5 py-2.5 space-y-1 ${
                          hasIncompleteCoverage
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <p className="font-semibold">
                          {hasIncompleteCoverage
                            ? 'Incomplete Interaction Screening Coverage'
                            : `Curated Registry Coverage (${counts.curated}/${snapMeds.length} medicines)`}
                        </p>
                        <p>
                          {snap.coverage?.interactionMessage ||
                            (hasIncompleteCoverage
                              ? `${counts.uncertain_ocr} uncertain OCR, ${counts.unmatched} unmatched, ${counts.partial_combo} partial combo (companion ingredient unassessed), ${counts.rxnorm_only} RxNorm-only (outside the ${ruleSet.curatedDrugs}-drug / ${ruleSet.interactionRules}-rule engine)${
                                  counts.legacy_unconfirmed > 0
                                    ? `, ${counts.legacy_unconfirmed} legacy unconfirmed`
                                    : ''
                                }. Unavailable data is NOT a negative safety finding.`
                              : `All ${snapMeds.length} medicine(s) matched the curated ${ruleSet.curatedDrugs}-core-drug / ${ruleSet.interactionRules}-curated-rule registry. Unlisted interactions are not ruled out.`)}
                        </p>
                      </div>

                      <div>
                        <p className="font-semibold text-[#0B1221] mb-2">
                          Identified Medicines ({snapMeds.length})
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {snapMeds.map((m, idx) => {
                            const kind = classifyMed(m);
                            const badge =
                              kind === 'uncertain_ocr'
                                ? ' [Uncertain OCR]'
                                : kind === 'unmatched'
                                  ? ' [Unmatched — Verify]'
                                  : kind === 'partial_combo'
                                    ? ' [Partial coverage — companion ingredient(s) unassessed]'
                                    : kind === 'rxnorm_only'
                                      ? ' [RxNorm only — Not assessed by curated engine]'
                                      : kind === 'legacy_unconfirmed'
                                        ? ' [Legacy snapshot — coverage unconfirmed]'
                                        : '';
                            return (
                              <div
                                key={idx}
                                className={`rounded-lg border px-3 py-2 ${
                                  kind === 'curated'
                                    ? 'border-slate-200 bg-white'
                                    : 'border-amber-200 bg-amber-50/70'
                                }`}
                              >
                                <p className="font-semibold text-[#0B1221]">
                                  {m.name} {m.strength ? `— ${m.strength}` : ''}
                                  {badge && <span className="text-amber-800">{badge}</span>}
                                </p>
                                <p className="text-slate-500">
                                  Active: {m.activeIngredient} · RxCUI: {m.rxCui || 'Unavailable'} ·{' '}
                                  {m.frequency || 'Confirm on Rx'}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="font-semibold text-[#0B1221] mb-2">
                          Safety Findings &amp; Evidence ({snap.flags?.length || 0})
                        </p>
                        {(snap.flags || []).length === 0 ? (
                          hasIncompleteCoverage ? (
                            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                              No curated rule triggered, but screening coverage is incomplete
                              (unverified OCR, unmatched, RxNorm-only, or unconfirmed legacy entries
                              outside the {ruleSet.curatedDrugs}-drug / {ruleSet.interactionRules}
                              -rule curated engine). Zero flags does NOT indicate safety — verify
                              with a pharmacist.
                            </p>
                          ) : (
                            <p className="text-slate-600">
                              No curated duplicate or interaction rule matched within the{' '}
                              {ruleSet.curatedDrugs}-core-drug / {ruleSet.interactionRules}
                              -curated-rule registry. Absence of a flagged rule does not prove
                              safety — confirm allergies, dosages, and unlisted interactions with a
                              pharmacist.
                            </p>
                          )
                        ) : (
                          <div className="space-y-2">
                            {(snap.flags || []).map((f, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 space-y-1"
                              >
                                <p className="font-semibold text-[#0B1221]">
                                  [{f.severity.toUpperCase()}] {f.title} ·{' '}
                                  <span className="capitalize font-normal text-slate-500">
                                    {f.reviewStatus}
                                  </span>
                                </p>
                                <p className="text-slate-600">{f.description}</p>
                                <p className="text-slate-500">
                                  Evidence: {f.evidence} · Source: {f.sourceRef}
                                </p>
                                {f.reviewerNote && (
                                  <p className="text-[#0D9488] font-medium">
                                    Clinician note: {f.reviewerNote}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

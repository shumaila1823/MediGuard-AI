import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Loader2,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { readJsonSafe } from '../lib/http.ts';
import type { MedicationItem, PageRoute, PrescriptionRecord } from '../shared/types.ts';

interface MedicationAnalysisProps {
  selectedId: number | null;
  onSelectId: (id: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export const MedicationAnalysis: React.FC<MedicationAnalysisProps> = ({
  selectedId,
  onSelectId,
  onNavigate,
}) => {
  const [list, setList] = useState<PrescriptionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingMed, setEditingMed] = useState<MedicationItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [creatingReport, setCreatingReport] = useState(false);
  const [reportMessage, setReportMessage] = useState('');

  const loadPrescriptions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/prescriptions');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load prescriptions.');
      const items: PrescriptionRecord[] = data.prescriptions || [];
      setList(items);
      if (items.length > 0 && (!selectedId || !items.some((p) => p.id === selectedId))) {
        onSelectId(items[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const current = list.find((p) => p.id === selectedId) || list[0] || null;

  const handleSaveEdit = async () => {
    if (!editingMed) return;
    setSavingEdit(true);
    try {
      const res = await authFetch(`/api/medications/${editingMed.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          rawName: editingMed.rawName,
          strength: editingMed.strength,
          frequency: editingMed.frequency,
          timing: editingMed.timing,
          duration: editingMed.duration,
          ocrUncertain: editingMed.ocrUncertain,
          userConfirmed: true,
        }),
      });
      const data = await readJsonSafe<{ error?: string }>(res, 'Could not save medication edit.');
      if (!res.ok) throw new Error(data.error || 'Could not save medication edit.');
      setEditingMed(null);
      await loadPrescriptions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!current) return;
    setCreatingReport(true);
    setReportMessage('');
    try {
      const res = await authFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ prescriptionId: current.id }),
      });
      const data = await readJsonSafe<{ error?: string }>(res, 'Failed to generate report.');
      if (!res.ok) throw new Error(data.error || 'Failed to generate report.');
      setReportMessage('Safety report snapshot created. Open Reports to download the PDF.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Report creation failed.');
    } finally {
      setCreatingReport(false);
    }
  };

  const handleDeletePrescription = async (id: number) => {
    try {
      const res = await authFetch(`/api/prescriptions/${id}`, { method: 'DELETE' });
      const data = await readJsonSafe<{ error?: string }>(res, 'Could not delete prescription.');
      if (!res.ok) throw new Error(data.error || 'Could not delete prescription.');
      await loadPrescriptions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
        Loading medication analysis...
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0B1221]">No prescriptions yet</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Upload a prescription image/PDF or enter medications manually to run structured safety
          analysis.
        </p>
        <button
          onClick={() => onNavigate('scanner')}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
        >
          Open Prescription Scanner
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1221]">
            Medication Intelligence &amp; Safety Analysis
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured generic/brand matching, duplicate active ingredients, and deterministic
            interaction evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={current?.id ?? ''}
            onChange={(e) => onSelectId(Number(e.target.value))}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg max-w-[280px]"
          >
            {list.map((p) => (
              <option key={p.id} value={p.id}>
                {p.patientLabel}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerateReport}
            disabled={creatingReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0B1221] hover:bg-[#13203A] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {creatingReport ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FilePlus2 className="w-4 h-4" />
            )}
            Save Report
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
          {error}
        </div>
      )}
      {reportMessage && (
        <div className="p-3.5 rounded-lg border border-teal-200 bg-teal-50 text-sm text-teal-900 flex items-center justify-between gap-4">
          <span>{reportMessage}</span>
          <button
            onClick={() => onNavigate('reports')}
            className="text-xs font-semibold text-[#0D9488] underline whitespace-nowrap cursor-pointer"
          >
            Open Reports
          </button>
        </div>
      )}

      {current && (
        <>
          {/* Prescription Summary Strip */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#0B1221] capitalize">{current.status}</span>
                <span>·</span>
                <span>Prescriber: {current.prescriberName || 'Not specified'}</span>
                <span>·</span>
                <span className="tabular-nums">Issued: {current.issuedDate || '—'}</span>
                <span>·</span>
                <span className="tabular-nums">OCR: {current.ocrConfidence}%</span>
                {current.isDemo && (
                  <>
                    <span>·</span>
                    <span className="text-[#2563EB] font-medium">Synthetic demo case</span>
                  </>
                )}
              </div>
              {current.rawSummary && (
                <p className="text-sm text-slate-600">{current.rawSummary}</p>
              )}
            </div>
            <button
              onClick={() => handleDeletePrescription(current.id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Rx
            </button>
          </section>

          {/* Coverage Warning for Unmatched or Partially/Uncovered Medicines */}
          {(() => {
            const unmatched = current.medications.filter((m) => !m.rxCui);
            const partialOrUncovered = current.medications.filter(
              (m) =>
                Boolean(m.rxCui) &&
                (m.sourceRef === 'RxNorm Public API (NLM)' ||
                  /^Partial Curated Coverage/i.test(m.sourceRef || '')),
            );
            if (unmatched.length === 0 && partialOrUncovered.length === 0) return null;
            return (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-900 space-y-1">
                  <p className="font-semibold">
                    Incomplete safety screening coverage
                  </p>
                  {unmatched.length > 0 && (
                    <p className="text-xs text-amber-800 leading-relaxed">
                      <strong>Unverified / unmatched ({unmatched.length}):</strong> No strict,
                      high-confidence match was found for{' '}
                      <strong>{unmatched.map((m) => m.rawName).join(', ')}</strong>. Unavailable
                      data is not a negative safety finding — confirm manually with a pharmacist.
                    </p>
                  )}
                  {partialOrUncovered.length > 0 && (
                    <p className="text-xs text-amber-800 leading-relaxed">
                      <strong>
                        Partially assessed or unassessed ({partialOrUncovered.length}):
                      </strong>{' '}
                      <strong>{partialOrUncovered.map((m) => m.rawName).join(', ')}</strong>{' '}
                      contain active ingredient(s) outside the 18-drug / 15-rule curated interaction
                      registry. Verify complete combination safety with a licensed pharmacist.
                    </p>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Safety Findings */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-bold text-[#0B1221]">
                Safety Findings ({current.safetyFlags.length})
              </h2>
            </div>

            {current.safetyFlags.length === 0 ? (
              <div className="p-8 text-center">
                {current.medications.some(
                  (m) =>
                    !m.rxCui ||
                    m.sourceRef === 'RxNorm Public API (NLM)' ||
                    /^Partial Curated Coverage/i.test(m.sourceRef || ''),
                ) ? (
                  <>
                    <AlertTriangle className="w-7 h-7 text-amber-600 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#0B1221]">
                      No curated rule matched, but screening coverage is incomplete
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      One or more medicines lack verified identification or contain active
                      ingredients outside the 18-drug / 15-rule curated registry. Do not assume this
                      combination is safe without pharmacist review.
                    </p>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-7 h-7 text-[#0D9488] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#0B1221]">
                      No curated duplicate or interaction rule matched
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      Absence of a flagged rule does not prove safety. Verify allergies, dosages,
                      and unlisted interactions with a licensed clinician or pharmacist.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {current.safetyFlags.map((flag) => (
                  <div key={flag.id} className="p-6 space-y-2">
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
                            : 'Info / Verify'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">
                        {flag.isConfirmedEvidence ? 'Confirmed match' : 'Uncertain / OCR flag'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="capitalize text-slate-600">
                        Review: {flag.reviewStatus}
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
                      <strong className="text-slate-700">Evidence:</strong> {flag.evidenceSummary}
                    </p>
                    {flag.reviewerNote && (
                      <p className="text-xs text-[#0D9488] bg-teal-50 border border-teal-200 rounded-md px-3 py-2">
                        <strong>Clinician Note ({flag.reviewedByEmail}):</strong>{' '}
                        {flag.reviewerNote}
                      </p>
                    )}
                    <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>Source: {flag.sourceRef}</span>
                      {flag.sourceUrl && (
                        <a
                          href={flag.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                        >
                          View Reference
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Normalized Medications Table */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-bold text-[#0B1221]">
                Identified Medicines ({current.medications.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-6">Medicine</th>
                    <th className="py-3 px-4">Active Ingredient</th>
                    <th className="py-3 px-4">RxCUI</th>
                    <th className="py-3 px-4">Strength &amp; Directions</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {current.medications.map((m) => (
                    <tr
                      key={m.id}
                      className={m.ocrUncertain ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3 px-6">
                        <p className="font-semibold text-[#0B1221]">{m.rawName}</p>
                        {m.genericName && (
                          <p className="text-xs text-slate-500">Generic: {m.genericName}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{m.activeIngredient}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                        {m.rxCui || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <p className="font-medium text-[#0B1221]">
                          {m.strength || '—'} · {m.frequency || 'Confirm on Rx'}
                        </p>
                        <p>{[m.timing, m.duration].filter(Boolean).join(' · ')}</p>
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">
                        {m.ocrUncertain ? (
                          <span className="text-amber-700">Uncertain OCR</span>
                        ) : (
                          <span className="text-[#0D9488]">Confirmed</span>
                        )}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          onClick={() => setEditingMed({ ...m })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Correct
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Manual Edit Modal */}
      {editingMed && (
        <div className="fixed inset-0 z-50 bg-[#0B1221]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1221]">
                Edit Medication Entry
              </h3>
              <button
                onClick={() => setEditingMed(null)}
                className="p-1 text-slate-400 hover:text-[#0B1221] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Medicine Name
                </label>
                <input
                  type="text"
                  value={editingMed.rawName}
                  onChange={(e) => setEditingMed({ ...editingMed, rawName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Strength</label>
                <input
                  type="text"
                  value={editingMed.strength}
                  onChange={(e) => setEditingMed({ ...editingMed, strength: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Frequency</label>
                <input
                  type="text"
                  value={editingMed.frequency}
                  onChange={(e) => setEditingMed({ ...editingMed, frequency: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Timing</label>
                <input
                  type="text"
                  value={editingMed.timing}
                  onChange={(e) => setEditingMed({ ...editingMed, timing: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Duration</label>
                <input
                  type="text"
                  value={editingMed.duration}
                  onChange={(e) => setEditingMed({ ...editingMed, duration: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={!editingMed.ocrUncertain}
                onChange={(e) =>
                  setEditingMed({ ...editingMed, ocrUncertain: !e.target.checked })
                }
              />
              Mark as verified against original prescription
            </label>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setEditingMed(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                {savingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save &amp; Re-check
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

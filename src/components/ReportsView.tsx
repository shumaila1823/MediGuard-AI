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

                {isOpen && (
                  <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 space-y-4 text-xs text-slate-700">
                    <div>
                      <p className="font-semibold text-[#0B1221] mb-2">
                        Identified Medicines ({snap.medicines?.length || 0})
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(snap.medicines || []).map((m, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                          >
                            <p className="font-semibold text-[#0B1221]">
                              {m.name} {m.strength ? `— ${m.strength}` : ''}
                              {m.ocrUncertain ? ' [Uncertain OCR]' : ''}
                            </p>
                            <p className="text-slate-500">
                              Active: {m.activeIngredient} · RxCUI: {m.rxCui || 'Unavailable'} ·{' '}
                              {m.frequency || 'Confirm on Rx'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="font-semibold text-[#0B1221] mb-2">
                        Safety Findings &amp; Evidence ({snap.flags?.length || 0})
                      </p>
                      {(snap.flags || []).length === 0 ? (
                        <p className="text-[#0D9488]">
                          No rule-matched duplicates or interactions recorded in this snapshot.
                        </p>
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
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

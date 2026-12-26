import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileDown,
  Loader2,
  ScanLine,
} from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { downloadSafetyReportPdf } from '../lib/pdfReport.ts';
import type {
  DashboardStats,
  PageRoute,
  SafetyCoverageSummary,
  SafetyReportRecord,
} from '../shared/types.ts';

interface DashboardData {
  stats: DashboardStats;
  safetyCoverage?: SafetyCoverageSummary;
  adherenceTrend: Array<{
    date: string;
    day: string;
    taken: number;
    skipped: number;
    pending: number;
  }>;
  flagBreakdown: Array<{ name: string; count: number }>;
  recentPrescriptions: Array<{
    id: number;
    patientLabel: string;
    prescriberName: string;
    issuedDate: string;
    status: string;
    ocrConfidence: number;
    isDemo: boolean;
  }>;
  upcomingSchedules: Array<{
    id: number;
    medicineName: string;
    strength: string;
    timeOfDay: string;
    instructions: string;
    todayStatus: 'taken' | 'skipped' | 'pending';
  }>;
  recentFlags: Array<{
    id: number;
    severity: string;
    flagType: string;
    title: string;
    reviewStatus: string;
    sourceRef: string;
  }>;
  recentReports: SafetyReportRecord[];
}

interface PatientDashboardProps {
  onNavigate: (page: PageRoute) => void;
  onSelectPrescription: (id: number) => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  onNavigate,
  onSelectPrescription,
}) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingId, setLoggingId] = useState<number | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/dashboard');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not load dashboard.');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const markDose = async (scheduleId: number, status: 'taken' | 'skipped') => {
    setLoggingId(scheduleId);
    setError('');
    try {
      const today = new Date().toISOString().slice(0, 10);
      const res = await authFetch(`/api/schedules/${scheduleId}/log`, {
        method: 'POST',
        body: JSON.stringify({ logDate: today, status }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || 'Could not record dose status.');
      }
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update dose log.');
    } finally {
      setLoggingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
        Loading your medication safety overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p className="font-semibold mb-1">Could not load dashboard</p>
        <p>{error || 'Please refresh or sign in again.'}</p>
        <button
          onClick={loadDashboard}
          className="mt-4 px-4 py-2 text-xs font-semibold bg-white border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1221]">
            Medication Safety Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review registered medicines, daily schedules, active safety flags, and saved reports.
          </p>
        </div>
        <button
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ScanLine className="w-4 h-4" />
          Upload Prescription
        </button>
      </div>

      {/* 4 Flat KPI Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Registered Medicines</p>
          <p className="font-display text-3xl font-bold text-[#0B1221] mt-2 tabular-nums">
            {stats.totalMedicines}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Across {stats.totalPrescriptions} prescription(s)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Schedules</p>
          <p className="font-display text-3xl font-bold text-[#0B1221] mt-2 tabular-nums">
            {stats.activeSchedules}
          </p>
          <p className="text-xs text-[#0D9488] mt-1 tabular-nums">
            {stats.todayDoses.taken} taken · {stats.todayDoses.pending} pending today
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Safety Flags Open</p>
          <p className="font-display text-3xl font-bold text-red-700 mt-2 tabular-nums">
            {stats.pendingReview}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats.highFlags} high · {stats.moderateFlags} moderate
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">7-Day Dose Adherence</p>
          <p className="font-display text-3xl font-bold text-[#0B1221] mt-2 tabular-nums">
            {stats.adherencePercent}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Logged taken vs. skipped</p>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              7-Day Medication Adherence
            </h2>
            <span className="text-xs text-slate-500">Daily logged doses</span>
          </div>
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.adherenceTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="taken" name="Taken" stackId="a" fill="#0D9488" radius={[0, 0, 0, 0]} />
                <Bar dataKey="skipped" name="Skipped" stackId="a" fill="#D97706" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" name="Pending" stackId="a" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Safety Findings by Type
            </h2>
            <button
              onClick={() => onNavigate('analysis')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Inspect all
            </button>
          </div>
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.flagBreakdown}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="count" name="Flags" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Reminders & Safety Flags */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Today&apos;s Reminders
            </h2>
            <button
              onClick={() => onNavigate('reminders')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Manage schedule
            </button>
          </div>
          {data.upcomingSchedules.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No active medication reminders yet. Add reminders from confirmed prescriptions.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.upcomingSchedules.map((s) => (
                <div key={s.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                        {s.timeOfDay}
                      </span>
                      <span className="text-sm font-semibold text-[#0B1221] truncate">
                        {s.medicineName}
                      </span>
                      {s.strength && (
                        <span className="text-xs text-slate-500">{s.strength}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{s.instructions}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.todayStatus === 'taken' ? (
                      <span className="text-xs font-semibold text-[#0D9488] inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Taken
                      </span>
                    ) : s.todayStatus === 'skipped' ? (
                      <span className="text-xs font-medium text-amber-700">Skipped</span>
                    ) : (
                      <>
                        <button
                          onClick={() => markDose(s.id, 'taken')}
                          disabled={loggingId === s.id}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-md cursor-pointer"
                        >
                          Take
                        </button>
                        <button
                          onClick={() => markDose(s.id, 'skipped')}
                          disabled={loggingId === s.id}
                          className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                        >
                          Skip
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Active Safety Concerns
            </h2>
            <button
              onClick={() => onNavigate('clinician')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Clinician review
            </button>
          </div>
          {data.recentFlags.length === 0 ? (
            data.safetyCoverage && data.safetyCoverage.totalChecked === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                No medicines recorded yet. Upload a prescription to begin screening (18 core drugs
                / 15 curated interaction rules).
              </div>
            ) : data.safetyCoverage && data.safetyCoverage.status !== 'complete_coverage' ? (
              <div className="p-6 text-sm text-amber-900 bg-amber-50/80 space-y-1.5">
                <p className="font-semibold">
                  No rule-based flags triggered — screening coverage is incomplete
                </p>
                <p className="text-xs text-amber-800">
                  {data.safetyCoverage.ruleCoveredCount} of {data.safetyCoverage.totalChecked}{' '}
                  medicine(s) are covered by MediGuard AI&apos;s{' '}
                  {data.safetyCoverage.ruleSetSize.curatedDrugs}-core-drug /{' '}
                  {data.safetyCoverage.ruleSetSize.interactionRules}-curated-interaction-rule
                  registry. Zero detected flags does NOT mean screening is complete or safe — verify
                  unmatched or RxNorm-only medicines with a licensed pharmacist.
                </p>
              </div>
            ) : (
              <div className="p-6 text-sm text-slate-600 space-y-1">
                <p className="font-medium text-[#0B1221]">
                  No curated duplicate or interaction flags detected
                </p>
                <p className="text-xs text-slate-500">
                  Checked within MediGuard AI&apos;s 18-core-drug / 15-curated-interaction-rule
                  registry. Absence of detected flags does not guarantee complete safety — confirm
                  unlisted medicines, dosages, and allergies with a pharmacist.
                </p>
              </div>
            )
          ) : (
            <div className="divide-y divide-slate-100">
              {data.safetyCoverage && data.safetyCoverage.status !== 'complete_coverage' && (
                <div className="px-6 py-2.5 bg-amber-50 text-xs text-amber-900">
                  Partial screening coverage: {data.safetyCoverage.ruleCoveredCount} of{' '}
                  {data.safetyCoverage.totalChecked} medicine(s) are covered by the{' '}
                  {data.safetyCoverage.ruleSetSize.curatedDrugs}-drug /{' '}
                  {data.safetyCoverage.ruleSetSize.interactionRules}-rule curated interaction
                  engine. Unassessed medicines are not ruled safe.
                </div>
              )}
              {data.recentFlags.map((flag) => (
                <div key={flag.id} className="px-6 py-3.5 flex items-start gap-3">
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      flag.severity === 'high' ? 'text-red-600' : 'text-amber-600'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0B1221] truncate">{flag.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span
                        className={
                          flag.severity === 'high'
                            ? 'text-red-700 font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {flag.severity === 'high' ? 'High' : 'Moderate'}
                      </span>
                      {' · '}
                      <span className="capitalize">{flag.reviewStatus}</span>
                      {' · '}
                      {flag.sourceRef}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Prescription History & Recent Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Prescription History
            </h2>
            <button
              onClick={() => onNavigate('analysis')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Open analysis
            </button>
          </div>
          {data.recentPrescriptions.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No prescriptions saved yet. Upload a prescription to begin.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-6">Label</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">OCR</th>
                    <th className="py-2.5 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentPrescriptions.map((rx) => (
                    <tr key={rx.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-6">
                        <p className="font-medium text-[#0B1221] truncate max-w-[240px]">
                          {rx.patientLabel}
                        </p>
                        <p className="text-xs text-slate-500 capitalize">
                          {rx.status}
                          {rx.isDemo ? ' · Synthetic demo' : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {rx.issuedDate || '—'}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-600 tabular-nums">
                        {rx.ocrConfidence}%
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          onClick={() => {
                            onSelectPrescription(rx.id);
                            onNavigate('analysis');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          View
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B1221]">Recent Reports</h2>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              All reports
            </button>
          </div>
          {data.recentReports.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              Generate your first Medication Safety Report from Medication Analysis.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentReports.map((rep) => (
                <div key={rep.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1221] truncate">{rep.title}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {rep.medicineCount} meds · {rep.flagCount} flags · {rep.reviewStatus}
                    </p>
                  </div>
                  <button
                    onClick={() => downloadSafetyReportPdf(rep)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B1221] bg-slate-100 hover:bg-slate-200 rounded-md shrink-0 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

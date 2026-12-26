import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  Save,
} from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type { PrescriptionRecord, ReviewStatus, UserProfile, UserRole } from '../shared/types.ts';

const CLINICIAN_IMG = '/src/assets/images/avatar_clinician_review_1798188070764.jpg';

interface ClinicianDashboardProps {
  user: UserProfile;
  demoPerspective?: UserRole;
}

export const ClinicianDashboard: React.FC<ClinicianDashboardProps> = ({
  user,
  demoPerspective,
}) => {
  const canReviewFlags = user.role === 'doctor' || user.role === 'pharmacist';
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [filter, setFilter] = useState<'all' | ReviewStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [savingFlagId, setSavingFlagId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/prescriptions');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load clinical review queue.');
      const items: PrescriptionRecord[] = data.prescriptions || [];
      setPrescriptions(items);
      const initialNotes: Record<number, string> = {};
      for (const rx of items) {
        for (const f of rx.safetyFlags) {
          initialNotes[f.id] = f.reviewerNote || '';
        }
      }
      setNotesDraft(initialNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const submitReview = async (flagId: number, status: ReviewStatus) => {
    if (!canReviewFlags) {
      setError('Read-only access: only verified doctor or pharmacist accounts may review flags.');
      return;
    }
    setSavingFlagId(flagId);
    setToast('');
    setError('');
    try {
      const res = await authFetch(`/api/flags/${flagId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({
          reviewStatus: status,
          reviewerNote: notesDraft[flagId] || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save review update.');
      setToast(`Marked as ${status}. Review note recorded.`);
      await loadQueue();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review save failed.');
    } finally {
      setSavingFlagId(null);
    }
  };

  const allFlags = prescriptions.flatMap((rx) =>
    rx.safetyFlags.map((flag) => ({
      ...flag,
      prescriptionLabel: rx.patientLabel,
      prescriberName: rx.prescriberName,
      isDemo: rx.isDemo,
    })),
  );

  const filteredFlags =
    filter === 'all' ? allFlags : allFlags.filter((f) => f.reviewStatus === filter);

  return (
    <div className="space-y-6">
      {/* Clinician Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={CLINICIAN_IMG}
            alt="Healthcare professional reviewer"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover border border-slate-200"
          />
          <div>
            <h1 className="font-display text-xl font-bold text-[#0B1221]">
              Healthcare Professional Review Queue
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Signed in as <strong className="text-[#0B1221]">{user.fullName || user.email}</strong>{' '}
              · Role: <span className="capitalize">{user.role}</span>
              {demoPerspective && demoPerspective !== user.role && (
                <>
                  {' '}
                  · Demo view: <span className="capitalize">{demoPerspective}</span> (display only)
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          {(['all', 'pending', 'unresolved', 'reviewed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                filter === tab
                  ? 'bg-white text-[#0B1221] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1221]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {!canReviewFlags && (
        <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 flex items-center gap-2">
          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            <strong className="text-[#0B1221]">Read-only access.</strong> Only verified doctor or
            pharmacist accounts can submit clinical flag reviews. Display-only demo perspectives do
            not grant review permissions.
          </span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}
      {toast && (
        <div className="p-3 rounded-lg border border-teal-200 bg-teal-50 text-sm text-teal-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
          {toast}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
          Loading safety findings...
        </div>
      ) : filteredFlags.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No safety flags match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFlags.map((flag) => (
            <article
              key={flag.id}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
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
                        ? 'High Severity'
                        : flag.severity === 'moderate'
                          ? 'Moderate'
                          : 'Verification'}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-600">{flag.prescriptionLabel}</span>
                    {flag.isDemo && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="text-[#2563EB]">Synthetic</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-base font-bold text-[#0B1221] flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 ${
                        flag.severity === 'high' ? 'text-red-600' : 'text-amber-600'
                      }`}
                    />
                    {flag.title}
                  </h2>
                </div>

                <span
                  className={`text-xs font-semibold capitalize ${
                    flag.reviewStatus === 'reviewed'
                      ? 'text-[#0D9488]'
                      : flag.reviewStatus === 'unresolved'
                        ? 'text-red-700'
                        : 'text-amber-700'
                  }`}
                >
                  Status: {flag.reviewStatus}
                </span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{flag.description}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>
                  <strong className="text-slate-700">Evidence:</strong> {flag.evidenceSummary}
                </span>
                {flag.sourceUrl && (
                  <a
                    href={flag.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                  >
                    {flag.sourceRef}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Clinical Review Note Editor / Read-Only View */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <label className="block text-xs font-medium text-slate-600">
                  Professional Review Note
                </label>
                {canReviewFlags ? (
                  <textarea
                    rows={2}
                    value={notesDraft[flag.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [flag.id]: e.target.value }))
                    }
                    placeholder="Document counseling action, prescriber follow-up, or verification outcome..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                  />
                ) : (
                  <div className="w-full px-3 py-2 text-sm border border-slate-200 bg-slate-50 text-slate-600 rounded-lg min-h-[56px]">
                    {flag.reviewerNote || 'No professional review note recorded yet.'}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    {flag.reviewedAt
                      ? `Last updated by ${flag.reviewedByEmail} on ${new Date(flag.reviewedAt).toLocaleString()}`
                      : 'Awaiting professional review'}
                  </span>
                  {canReviewFlags ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => submitReview(flag.id, 'unresolved')}
                        disabled={savingFlagId === flag.id}
                        className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        Mark Unresolved
                      </button>
                      <button
                        onClick={() => submitReview(flag.id, 'reviewed')}
                        disabled={savingFlagId === flag.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                      >
                        {savingFlagId === flag.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        Mark Reviewed
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled
                        title="Only verified doctor or pharmacist accounts may review flags"
                        className="px-3.5 py-2 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed"
                      >
                        Mark Unresolved
                      </button>
                      <button
                        type="button"
                        disabled
                        title="Only verified doctor or pharmacist accounts may review flags"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Mark Reviewed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

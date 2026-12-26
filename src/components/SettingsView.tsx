import React, { useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type { AppLanguage, UserProfile, UserRole } from '../shared/types.ts';

interface SettingsViewProps {
  user: UserProfile;
  demoPerspective: UserRole;
  onDemoPerspectiveChange: (role: UserRole) => void;
  onUserUpdated: (user: UserProfile) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  patient: 'Patient / Caregiver',
  doctor: 'Doctor',
  pharmacist: 'Pharmacist',
};

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  demoPerspective,
  onDemoPerspectiveChange,
  onUserUpdated,
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [preferredLanguage, setPreferredLanguage] = useState<AppLanguage>(user.preferredLanguage);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await authFetch('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, preferredLanguage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save settings.');
      onUserUpdated(data.user);
      setMessage('Profile and language preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    setMessage('');
    setError('');
    try {
      const res = await authFetch('/api/me/seed-demo', { method: 'POST' });
      if (!res.ok) throw new Error('Could not load synthetic demo prescriptions.');
      setMessage('Added synthetic demonstration prescriptions to your workspace.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo seed failed.');
    } finally {
      setSeeding(false);
    }
  };

  const handleDeleteAll = async () => {
    setDeleting(true);
    setMessage('');
    setError('');
    try {
      const res = await authFetch('/api/me/data', { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete workspace data.');
      setConfirmDelete(false);
      setMessage('All prescriptions, schedules, reports, and explanations were permanently deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deletion failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1221]">
          Settings, Role &amp; Privacy Controls
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your profile, demonstration role perspective, default explanation language, and
          stored data.
        </p>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg border border-teal-200 bg-teal-50 text-sm text-teal-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
          {message}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Display Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Email Address</label>
            <input
              type="text"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 text-slate-500 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Account Role (Server-Managed)
            </label>
            <input
              type="text"
              value={ROLE_LABELS[user.role]}
              disabled
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 text-slate-600 rounded-lg"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Verified account roles are assigned server-side and cannot be changed here.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Demo Perspective (Display Only)
            </label>
            <select
              value={demoPerspective}
              onChange={(e) => {
                onDemoPerspectiveChange(e.target.value as UserRole);
                setMessage('Display-only demo perspective updated on this device.');
              }}
              className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="patient">Patient / Caregiver</option>
              <option value="doctor">Doctor</option>
              <option value="pharmacist">Pharmacist</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Stored locally for walkthrough previews only. Never changes your real account role or
              grants clinician review permissions.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Default Explainer Language
            </label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setPreferredLanguage('en')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  preferredLanguage === 'en' ? 'bg-white text-[#0B1221] shadow-sm' : 'text-slate-600'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPreferredLanguage('ur')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  preferredLanguage === 'ur' ? 'bg-white text-[#0B1221] shadow-sm' : 'text-slate-600'
                }`}
              >
                اردو (Urdu)
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Preferences
        </button>
      </form>

      {/* Demo Data & Deletion Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#0D9488]" />
          <h2 className="font-display text-base font-bold text-[#0B1221]">
            Synthetic Demo &amp; Data Deletion
          </h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every account&apos;s prescriptions, safety flags, reminders, reports, and saved
          explanations are isolated per user in PostgreSQL. You can reload clearly labeled synthetic
          demonstration cases or permanently delete all of your stored records at any time.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSeedDemo}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0B1221] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Load Synthetic Demo Cases
          </button>

          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete All My Data
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200">
              <span className="text-xs font-semibold text-red-800">
                Permanently erase all records?
              </span>
              <button
                onClick={handleDeleteAll}
                disabled={deleting}
                className="px-3 py-1 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

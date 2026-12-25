import React, { useEffect, useState } from 'react';
import { Check, Clock, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type { DoseStatus, MedicationItem, PrescriptionRecord, ScheduleItem } from '../shared/types.ts';

export const MedicationReminders: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [confirmedMeds, setConfirmedMeds] = useState<MedicationItem[]>([]);
  const [weekDates, setWeekDates] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [selectedMedId, setSelectedMedId] = useState<number | ''>('');
  const [medicineName, setMedicineName] = useState('');
  const [strength, setStrength] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('08:00');
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadSchedules = async () => {
    setLoading(true);
    setError('');
    try {
      const [schedRes, rxRes] = await Promise.all([
        authFetch('/api/schedules'),
        authFetch('/api/prescriptions'),
      ]);
      const data = await schedRes.json();
      if (!schedRes.ok) throw new Error(data.error || 'Could not load reminders.');
      setSchedules(data.schedules || []);
      setWeekDates(data.weekDates || []);

      if (rxRes.ok) {
        const rxData = await rxRes.json();
        const rxs: PrescriptionRecord[] = rxData.prescriptions || [];
        const meds = rxs.flatMap((rx) => rx.medications || []);
        setConfirmedMeds(meds);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reminders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleSelectConfirmedMed = (medIdStr: string) => {
    if (!medIdStr) {
      setSelectedMedId('');
      return;
    }
    const id = Number(medIdStr);
    const med = confirmedMeds.find((m) => m.id === id);
    setSelectedMedId(id);
    if (med) {
      setMedicineName(med.normalizedName || med.rawName);
      setStrength(med.strength);
      setInstructions([med.frequency, med.timing].filter(Boolean).join(' · '));
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName.trim()) {
      setError('Enter the medicine name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await authFetch('/api/schedules', {
        method: 'POST',
        body: JSON.stringify({
          medicationId: selectedMedId === '' ? null : Number(selectedMedId),
          medicineName: medicineName.trim(),
          strength: strength.trim(),
          timeOfDay,
          instructions: instructions.trim() || 'As written on confirmed prescription',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save reminder.');
      setSelectedMedId('');
      setMedicineName('');
      setStrength('');
      setInstructions('');
      setShowAdd(false);
      await loadSchedules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reminder.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSavingEdit(true);
    setError('');
    try {
      const res = await authFetch(`/api/schedules/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          timeOfDay: editing.timeOfDay,
          instructions: editing.instructions,
          active: editing.active,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update reminder.');
      setEditing(null);
      await loadSchedules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleLog = async (scheduleId: number, logDate: string, status: DoseStatus) => {
    setError('');
    try {
      const res = await authFetch(`/api/schedules/${scheduleId}/log`, {
        method: 'POST',
        body: JSON.stringify({ logDate, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not update dose log.');
      }
      await loadSchedules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update dose log.');
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    try {
      const res = await authFetch(`/api/schedules/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not delete reminder.');
      }
      await loadSchedules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete reminder.');
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1221]">
            Smart Medication Schedule
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track daily and weekly doses from confirmed prescriptions. Reminders never alter
            prescribed dosages independently.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'daily' ? 'bg-white text-[#0B1221] shadow-sm' : 'text-slate-600'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'weekly' ? 'bg-white text-[#0B1221] shadow-sm' : 'text-slate-600'
              }`}
            >
              Weekly
            </button>
          </div>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Reminder
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Create Reminder from Confirmed Prescription
            </h2>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="text-slate-400 hover:text-[#0B1221] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {confirmedMeds.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Import from your prescriptions (optional)
              </label>
              <select
                value={selectedMedId}
                onChange={(e) => handleSelectConfirmedMed(e.target.value)}
                className="w-full sm:max-w-md px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Choose a registered medicine...</option>
                {confirmedMeds.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.rawName} {m.strength ? `(${m.strength})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="Medicine name *"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="Strength (as on Rx)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="time"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Instructions (e.g. With breakfast)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Reminder
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
          Loading schedules...
        </div>
      ) : schedules.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <Clock className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="font-semibold text-[#0B1221]">No medication reminders yet</p>
          <p className="text-sm text-slate-500">
            Click Add Reminder above to build a schedule from your confirmed prescription.
          </p>
        </div>
      ) : viewMode === 'daily' ? (
        <section className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
          {schedules.map((s) => (
            <div
              key={s.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                !s.active ? 'opacity-65 bg-slate-50' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-[#2563EB] bg-blue-50 px-3 py-1.5 rounded-lg tabular-nums shrink-0">
                  {s.timeOfDay}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1221]">
                    {s.medicineName}
                    {s.strength && (
                      <span className="font-sans font-normal text-sm text-slate-500 ml-2">
                        {s.strength}
                      </span>
                    )}
                    {!s.active && (
                      <span className="text-xs font-medium text-slate-500 ml-2">(Paused)</span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{s.instructions}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => handleLog(s.id, today, 'taken')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                    s.todayStatus === 'taken'
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-teal-50'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  Taken
                </button>
                <button
                  onClick={() => handleLog(s.id, today, 'skipped')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                    s.todayStatus === 'skipped'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  Skipped
                </button>
                <button
                  onClick={() => handleLog(s.id, today, 'pending')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                    s.todayStatus === 'pending'
                      ? 'bg-[#0B1221] text-white border-[#0B1221]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => setEditing({ ...s })}
                  className="p-2 text-slate-500 hover:text-[#2563EB] rounded-lg hover:bg-blue-50 cursor-pointer"
                  aria-label="Edit reminder"
                  title="Edit schedule time or note"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                  aria-label="Delete reminder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 text-left">Medicine &amp; Time</th>
                  {weekDates.map((d) => (
                    <th key={d} className="py-3 px-2 text-center tabular-nums">
                      {new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {
                        weekday: 'short',
                        day: 'numeric',
                      })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-5">
                      <p className="font-semibold text-[#0B1221]">{s.medicineName}</p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {s.timeOfDay} {s.strength ? `· ${s.strength}` : ''}
                      </p>
                    </td>
                    {weekDates.map((d) => {
                      const st = s.weekLogs[d] || 'pending';
                      const next: DoseStatus =
                        st === 'pending' ? 'taken' : st === 'taken' ? 'skipped' : 'pending';
                      return (
                        <td key={d} className="py-3 px-2 text-center">
                          <button
                            onClick={() => handleLog(s.id, d, next)}
                            className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                              st === 'taken'
                                ? 'bg-teal-100 text-[#0F766E]'
                                : st === 'skipped'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-500'
                            }`}
                            title="Click to cycle status"
                          >
                            {st === 'taken' ? 'Taken' : st === 'skipped' ? 'Skip' : 'Pend'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Edit Schedule Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#0B1221]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1221]">
                Edit Reminder Timing
              </h3>
              <button
                onClick={() => setEditing(null)}
                className="p-1 text-slate-400 hover:text-[#0B1221] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {editing.medicineName} {editing.strength ? `· ${editing.strength}` : ''} (Prescribed
              dosage cannot be altered here.)
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Reminder Time
                </label>
                <input
                  type="time"
                  value={editing.timeOfDay}
                  onChange={(e) => setEditing({ ...editing, timeOfDay: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Patient Notes / Timing Cue
                </label>
                <input
                  type="text"
                  value={editing.instructions}
                  onChange={(e) => setEditing({ ...editing, instructions: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                Reminder active
              </label>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                {savingEdit ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, Languages, Loader2, BookOpen, ShieldCheck } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { readJsonSafe } from '../lib/http.ts';
import type { AppLanguage, ExplanationRecord, PrescriptionRecord } from '../shared/types.ts';

interface MedicationExplainerProps {
  defaultLanguage: AppLanguage;
}

const QUICK_MEDS = [
  'Metformin',
  'Warfarin',
  'Lisinopril',
  'Omeprazole',
  'Acetaminophen',
  'Ibuprofen',
  'Atorvastatin',
  'Amoxicillin',
];

export const MedicationExplainer: React.FC<MedicationExplainerProps> = ({ defaultLanguage }) => {
  const [medicineName, setMedicineName] = useState('Metformin');
  const [language, setLanguage] = useState<AppLanguage>(defaultLanguage);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState<ExplanationRecord | null>(null);
  const [history, setHistory] = useState<ExplanationRecord[]>([]);
  const [savedMeds, setSavedMeds] = useState<string[]>([]);

  useEffect(() => {
    setLanguage(defaultLanguage);
  }, [defaultLanguage]);

  const loadHistory = async () => {
    try {
      const res = await authFetch('/api/explainer/history');
      const data = await readJsonSafe<{ history?: ExplanationRecord[] }>(res);
      if (res.ok) {
        const items: ExplanationRecord[] = data.history || [];
        setHistory(items);
        setCurrent((prev) => prev || items[0] || null);
      }
    } catch {
      // silent history load error
    }
  };

  const loadSavedMeds = async () => {
    try {
      const res = await authFetch('/api/prescriptions');
      const data = await readJsonSafe<{ prescriptions?: PrescriptionRecord[] }>(res);
      if (res.ok) {
        const seen = new Set<string>();
        const names: string[] = [];
        for (const rx of data.prescriptions || []) {
          for (const med of rx.medications || []) {
            const label = (med.genericName || med.rawName || '').trim();
            const key = label.toLowerCase();
            if (label && !seen.has(key)) {
              seen.add(key);
              names.push(label);
            }
          }
        }
        setSavedMeds(names.slice(0, 10));
      }
    } catch {
      // silent saved meds load error
    }
  };

  useEffect(() => {
    loadHistory();
    loadSavedMeds();
  }, []);

  const handleExplain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName.trim()) {
      setError('Please enter a medicine name.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/explainer/explain', {
        method: 'POST',
        body: JSON.stringify({
          medicineName: medicineName.trim(),
          language,
          question: question.trim(),
        }),
      });
      const data = await readJsonSafe<{ explanation?: ExplanationRecord; error?: string }>(
        res,
        'Could not generate explanation.',
      );
      if (!res.ok || !data.explanation) {
        throw new Error(data.error || 'Could not generate explanation.');
      }
      setCurrent(data.explanation);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate explanation.');
    } finally {
      setLoading(false);
    }
  };

  const hasNoReferenceMatch =
    !!current &&
    (current.sources || []).some((s) =>
      String(s.name || '').toLowerCase().includes('no reference match'),
    );

  const isUrdu = current?.language === 'ur';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1221]">
          AI Medication Explainer (English &amp; Urdu)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Retrieves official DailyMed / openFDA product label references first, then translates
          grounded guidance into simple English or Urdu.
        </p>
      </div>

      {/* Prompt Form */}
      <form
        onSubmit={handleExplain}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#0B1221] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1221]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ur')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                language === 'ur'
                  ? 'bg-white text-[#0B1221] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1221]'
              }`}
            >
              اردو (Urdu)
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#0D9488] font-medium">
            <ShieldCheck className="w-4 h-4" />
            Reference-grounded · Never alters dosage
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">Medicine Name</label>
            <input
              type="text"
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="e.g. Metformin, Warfarin, Brufen"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Specific Question (Optional)
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Common side effects or storage tips?"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Languages className="w-4 h-4" />
              )}
              Explain
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          {savedMeds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#2563EB]">Your prescriptions:</span>
              {savedMeds.map((m) => (
                <button
                  key={`saved-${m}`}
                  type="button"
                  onClick={() => setMedicineName(m)}
                  className="px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 border border-blue-200/70 rounded-md cursor-pointer"
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Quick select:</span>
            {QUICK_MEDS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMedicineName(m)}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </form>

      {/* Output + History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          {current ? (
            <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-6 py-4 bg-[#0B1221] text-white flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-teal-300 font-medium">
                    {current.language === 'ur' ? 'اردو وضاحت (Urdu Explanation)' : 'Plain-English Explanation'}
                  </p>
                  <h2 className="font-display text-lg font-bold">{current.medicineName}</h2>
                </div>
                <BookOpen className="w-5 h-5 text-slate-300 shrink-0" />
              </div>

              {hasNoReferenceMatch && (
                <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Reference data unavailable:</strong> No matching product label was
                    found in our curated database or openFDA/DailyMed. Do not treat this absence as
                    confirmation of safety — verify spelling or consult a pharmacist.
                  </span>
                </div>
              )}

              <div className={`p-6 space-y-5 ${isUrdu ? 'urdu-text' : ''}`}>
                <div>
                  <h3 className={`text-xs font-semibold text-[#2563EB] mb-1 ${isUrdu ? 'text-right' : ''}`}>
                    {isUrdu ? 'مقصد اور استعمال' : 'Purpose'}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{current.purpose}</p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <h3 className={`text-xs font-semibold text-[#2563EB] mb-1 ${isUrdu ? 'text-right' : ''}`}>
                    {isUrdu ? 'عام ضمنی اثرات' : 'Common Side Effects'}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{current.sideEffects}</p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <h3 className={`text-xs font-semibold text-amber-700 mb-1 ${isUrdu ? 'text-right' : ''}`}>
                    {isUrdu ? 'احتیاطی تدابیر' : 'Precautions'}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{current.precautions}</p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <h3 className={`text-xs font-semibold text-[#0D9488] mb-1 ${isUrdu ? 'text-right' : ''}`}>
                    {isUrdu ? 'ذخیرہ کرنے کا طریقہ' : 'Storage'}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{current.storage}</p>
                </div>
              </div>

              {/* Citations */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-700">Retrieved Medical References</p>
                <div className="flex flex-wrap gap-4">
                  {(current.sources || []).map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      {s.name}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Enter a medicine above to generate an evidence-grounded explanation in English or Urdu.
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden h-fit">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="font-display text-sm font-bold text-[#0B1221]">Recent Explanations</h3>
          </div>
          {history.length === 0 ? (
            <p className="p-5 text-xs text-slate-500">Your saved explanations will appear here.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrent(item)}
                  className={`w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                    current?.id === item.id ? 'bg-blue-50/60' : ''
                  }`}
                >
                  <p className="text-sm font-semibold text-[#0B1221]">{item.medicineName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.language === 'ur' ? 'Urdu (اردو)' : 'English'} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  UploadCloud,
  AlertTriangle,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  FileImage,
  FileText,
} from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type { ExtractedOcrMedication, PageRoute } from '../shared/types.ts';

interface PrescriptionScannerProps {
  onSaved: (prescriptionId: number) => void;
  onNavigate: (page: PageRoute) => void;
}

const EMPTY_ROW: ExtractedOcrMedication = {
  rawName: '',
  strength: '',
  dosageForm: 'Tablet',
  frequency: '',
  timing: '',
  duration: '',
  ocrUncertain: false,
  uncertaintyNote: '',
};

export const PrescriptionScanner: React.FC<PrescriptionScannerProps> = ({
  onSaved,
  onNavigate,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [patientLabel, setPatientLabel] = useState('Self');
  const [prescriberName, setPrescriberName] = useState('');
  const [issuedDate, setIssuedDate] = useState(new Date().toISOString().slice(0, 10));
  const [ocrConfidence, setOcrConfidence] = useState(100);
  const [rawSummary, setRawSummary] = useState('');
  const [rows, setRows] = useState<ExtractedOcrMedication[]>([{ ...EMPTY_ROW }]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const loadSamplePrescription = async (sampleIdx: number) => {
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/reference/demo-samples');
      const data = await res.json();
      const sample = data.samples?.[sampleIdx];
      if (!sample) return;
      setFileName(`${sample.id}_synthetic_sample.pdf`);
      setMimeType('application/pdf');
      setPreviewUrl('');
      setPatientLabel(sample.label);
      setPrescriberName(sample.prescriberName);
      setIssuedDate(sample.issuedDate);
      setOcrConfidence(sample.ocrConfidence);
      setRawSummary(sample.rawSummary);
      setRows(sample.medications);
      setNotice(
        `Loaded synthetic demo prescription (${sample.medications.length} medicines). Review confidence indicators before saving.`,
      );
    } catch {
      setError('Could not load sample synthetic prescription.');
    }
  };

  const handleFile = async (file: File) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setError('Unsupported file format. Please upload a JPEG, PNG, WebP image, or PDF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File is too large. Maximum size is 10 MB.');
      return;
    }

    setError('');
    setNotice('');
    setFileName(file.name);
    setMimeType(file.type);
    if (file.type.startsWith('image/')) {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
    } else {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
    }

    setScanning(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Could not read uploaded file.'));
        reader.readAsDataURL(file);
      });

      const res = await authFetch('/api/prescriptions/scan', {
        method: 'POST',
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OCR extraction failed.');

      const ext = data.extracted;
      setPrescriberName(ext.prescriberName || '');
      if (ext.issuedDate) setIssuedDate(ext.issuedDate);
      setOcrConfidence(ext.ocrConfidence ?? 65);
      setRawSummary(ext.rawSummary || '');
      if (Array.isArray(ext.medications) && ext.medications.length > 0) {
        setRows(ext.medications);
        setNotice(
          `Extracted ${ext.medications.length} item(s). Review every field carefully—highlighted items need manual confirmation.`,
        );
      } else {
        setRows([{ ...EMPTY_ROW }]);
        setNotice('No readable medicine rows were detected. You can add them manually below.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not transcribe prescription. You can still enter medicines manually.',
      );
    } finally {
      setScanning(false);
    }
  };

  const updateRow = (idx: number, patch: Partial<ExtractedOcrMedication>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const handleSave = async () => {
    const validRows = rows.filter((r) => r.rawName.trim().length > 0);
    if (validRows.length === 0) {
      setError('Add at least one medicine name before saving.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await authFetch('/api/prescriptions', {
        method: 'POST',
        body: JSON.stringify({
          patientLabel: patientLabel.trim() || 'Self',
          sourceFileName: fileName || 'Manual entry',
          fileMimeType: mimeType || 'text/plain',
          prescriberName,
          issuedDate,
          ocrConfidence,
          rawSummary,
          medications: validRows.map((r) => ({
            ...r,
            userConfirmed: !r.ocrUncertain,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save prescription.');
      onSaved(data.prescription.id);
      onNavigate('analysis');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save prescription.');
    } finally {
      setSaving(false);
    }
  };

  const uncertainCount = rows.filter((r) => r.ocrUncertain).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1221]">
          Smart Prescription Scanner
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload an image or PDF prescription for structured transcription, or enter medicines
          manually. Ambiguous handwriting is flagged rather than guessed.
        </p>
      </div>

      {/* Upload Zone */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className="rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] p-8 text-center"
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
            className="hidden"
          />

          {scanning ? (
            <div className="space-y-2 py-4">
              <Loader2 className="w-7 h-7 animate-spin text-[#2563EB] mx-auto" />
              <p className="text-sm font-semibold text-[#0B1221]">
                Transcribing prescription document...
              </p>
              <p className="text-xs text-slate-500">
                Checking legibility and highlighting any uncertain entries for your review.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <UploadCloud className="w-8 h-8 text-[#2563EB] mx-auto" />
              <div>
                <p className="text-sm font-semibold text-[#0B1221]">
                  Drag and drop prescription image or PDF here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports JPEG, PNG, WebP, or PDF up to 10 MB
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1221] hover:bg-[#13203A] rounded-lg transition-colors cursor-pointer"
                >
                  Choose File
                </button>
                <button
                  onClick={() => loadSamplePrescription(0)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Load Synthetic Case A
                </button>
                <button
                  onClick={() => loadSamplePrescription(1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Load Synthetic Case B
                </button>
              </div>
              {fileName && (
                <p className="text-xs text-[#0D9488] font-medium flex items-center justify-center gap-1.5">
                  <FileImage className="w-3.5 h-3.5" />
                  Selected: {fileName}
                </p>
              )}
            </div>
          )}
        </div>

        {previewUrl && (
          <div className="mt-4 flex items-center gap-4 p-3 rounded-lg border border-slate-200 bg-slate-50">
            <img
              src={previewUrl}
              alt="Uploaded prescription preview"
              className="w-20 h-20 object-cover rounded-md border border-slate-200"
            />
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-[#0B1221]">{fileName}</p>
              <p className="tabular-nums">Reported OCR Confidence: {ocrConfidence}%</p>
              {rawSummary && <p>{rawSummary}</p>}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 p-3.5 rounded-lg border border-teal-200 bg-teal-50 text-sm text-teal-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}
      </section>

      {/* Confirmation & Manual Correction Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1221]">
              Review &amp; Confirm Extracted Medicines
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit any field directly before running deterministic safety checks.
              {uncertainCount > 0 && (
                <span className="text-amber-700 font-semibold ml-1">
                  {uncertainCount} uncertain reading(s) highlighted below.
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => setRows((prev) => [...prev, { ...EMPTY_ROW }])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1221] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Row
          </button>
        </div>

        {/* Metadata inputs */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Prescription Label
            </label>
            <input
              type="text"
              value={patientLabel}
              onChange={(e) => setPatientLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Prescriber Name (Optional)
            </label>
            <input
              type="text"
              value={prescriberName}
              onChange={(e) => setPrescriberName(e.target.value)}
              placeholder="Dr. ..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Issued Date</label>
            <input
              type="date"
              value={issuedDate}
              onChange={(e) => setIssuedDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className={`p-5 space-y-3 ${row.ocrUncertain ? 'bg-amber-50/70' : 'bg-white'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {row.ocrUncertain ? (
                  <div className="flex items-start gap-2 text-xs text-amber-800 font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>
                      Uncertain OCR reading:{' '}
                      {row.uncertaintyNote ||
                        'Verify this medicine name and strength against the original prescription.'}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">Row #{idx + 1}</span>
                )}
                {typeof row.confidence === 'number' && (
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      row.confidence < 75 ? 'text-amber-700' : 'text-[#0D9488]'
                    }`}
                  >
                    OCR Confidence: {row.confidence}%
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                <div className="lg:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Medicine Name *
                  </label>
                  <input
                    type="text"
                    value={row.rawName}
                    onChange={(e) => updateRow(idx, { rawName: e.target.value })}
                    placeholder="e.g. Metformin or Panadol Extra"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Strength
                  </label>
                  <input
                    type="text"
                    value={row.strength}
                    onChange={(e) => updateRow(idx, { strength: e.target.value })}
                    placeholder="e.g. 500 mg"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Frequency
                  </label>
                  <input
                    type="text"
                    value={row.frequency}
                    onChange={(e) => updateRow(idx, { frequency: e.target.value })}
                    placeholder="e.g. Twice daily"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Timing
                  </label>
                  <input
                    type="text"
                    value={row.timing}
                    onChange={(e) => updateRow(idx, { timing: e.target.value })}
                    placeholder="e.g. After meals"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={row.duration}
                    onChange={(e) => updateRow(idx, { duration: e.target.value })}
                    placeholder="e.g. 14 days"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="lg:col-span-1 flex justify-end">
                  <button
                    onClick={() =>
                      setRows((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ ...EMPTY_ROW }],
                      )
                    }
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                    aria-label="Remove row"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!row.ocrUncertain}
                  onChange={(e) => updateRow(idx, { ocrUncertain: !e.target.checked })}
                  className="rounded border-slate-300 text-[#0D9488]"
                />
                I confirm this medicine name and strength match the original prescription.
              </label>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Saving normalizes active ingredients via RxNorm and executes deterministic safety checks.
          </p>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save &amp; Run Safety Analysis
          </button>
        </div>
      </section>
    </div>
  );
};

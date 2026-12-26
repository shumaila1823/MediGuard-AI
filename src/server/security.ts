import path from 'path';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB decoded payload limit
export const MAX_BASE64_LENGTH = Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 128; // allow minor whitespace/padding
export const MAX_PG_INT = 2_147_483_647;

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export type AllowedUploadMimeType = (typeof ALLOWED_UPLOAD_MIME_TYPES)[number];

export const ALLOWED_PRESCRIPTION_METADATA_MIME_TYPES = [
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  '',
] as const;

const MIME_TO_EXTENSIONS: Record<AllowedUploadMimeType, readonly string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

const VALID_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export { VALID_WEEKDAYS };

export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num <= 0 || num > MAX_PG_INT) return null;
  return num;
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function isValidTimeOfDay(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [h, m] = value.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function sanitizePromptText(value: string, maxLength: number): string {
  return value
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeUploadFileName(
  rawFileName: string,
  mimeType: AllowedUploadMimeType,
): { ok: true; fileName: string } | { ok: false; error: string } {
  const trimmed = rawFileName.trim();
  if (!trimmed || trimmed.length > 200) {
    return { ok: false, error: 'Please provide a valid filename (1 to 200 characters).' };
  }

  // Reject control chars, null bytes, path separators, or traversal tokens outright
  if (/[\x00-\x1f\x7f/\\]/.test(trimmed) || trimmed.includes('..')) {
    return { ok: false, error: 'Invalid filename. Remove path characters and try again.' };
  }

  const base = path.posix.basename(trimmed);
  if (!base || base === '.' || base === '..') {
    return { ok: false, error: 'Invalid filename.' };
  }

  // Keep only safe printable filename characters
  const safeBase = base.replace(/[^a-zA-Z0-9._\- ()]/g, '_').replace(/\s+/g, ' ').trim();
  if (!safeBase) {
    return { ok: false, error: 'Invalid filename.' };
  }

  // Reject unexpected extensions (including disguised executable/script extensions like .jpg.php)
  const ext = path.posix.extname(safeBase).toLowerCase();
  const allowedExts = MIME_TO_EXTENSIONS[mimeType];
  if (!allowedExts) {
    return {
      ok: false,
      error: `Unsupported file type (${String(mimeType)}).`,
    };
  }
  if (ext && !allowedExts.includes(ext)) {
    return {
      ok: false,
      error: `File extension "${ext}" does not match the declared file type (${mimeType}).`,
    };
  }

  return { ok: true, fileName: safeBase };
}

export function matchesFileMagicBytes(buffer: Buffer, mimeType: AllowedUploadMimeType): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
}

export function validatePdfStructure(buffer: Buffer): { ok: true } | { ok: false; error: string } {
  const header = buffer.subarray(0, 16).toString('latin1');
  if (!/^%PDF-(?:1\.[0-7]|2\.0)\b/.test(header)) {
    return { ok: false, error: 'Unsupported or malformed PDF header.' };
  }

  // Legitimate PDFs must contain an %%EOF trailer near the end of the file
  const tailWindow = buffer.subarray(Math.max(0, buffer.length - 4096)).toString('latin1');
  if (!tailWindow.includes('%%EOF')) {
    return { ok: false, error: 'The uploaded PDF appears truncated or malformed.' };
  }

  const body = buffer.toString('latin1');

  // Block active/executable PDF constructs and embedded files while allowing benign
  // viewer destination arrays such as jsPDF's "/OpenAction [3 0 R /FitH null]".
  if (
    /\/(?:JavaScript|JS|Launch|EmbeddedFile|RichMedia|AA)\b/.test(body) ||
    /\/OpenAction\s*<</.test(body)
  ) {
    return {
      ok: false,
      error: 'PDF contains unsupported active scripts or embedded files and cannot be scanned.',
    };
  }

  return { ok: true };
}

export function validateUploadedPrescription(params: {
  fileName: string;
  mimeType: AllowedUploadMimeType;
  base64Data: string;
}):
  | { ok: true; fileName: string; base64Data: string; byteLength: number }
  | { ok: false; error: string; status: number } {
  const fileNameCheck = sanitizeUploadFileName(params.fileName, params.mimeType);
  if (!fileNameCheck.ok) {
    return { ok: false, error: fileNameCheck.error, status: 400 };
  }

  const compactBase64 = params.base64Data.replace(/\s+/g, '');
  if (!compactBase64) {
    return { ok: false, error: 'Uploaded file is empty.', status: 400 };
  }

  // Reject data URL prefixes or non-base64 characters
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compactBase64) || compactBase64.length % 4 !== 0) {
    return { ok: false, error: 'Uploaded file encoding is invalid.', status: 400 };
  }

  const decoded = Buffer.from(compactBase64, 'base64');
  if (decoded.length === 0) {
    return { ok: false, error: 'Uploaded file is empty.', status: 400 };
  }
  if (decoded.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Uploaded file exceeds the 10 MB limit.', status: 413 };
  }

  // Confirm round-trip integrity against malformed trailing padding
  if (decoded.toString('base64') !== compactBase64) {
    return { ok: false, error: 'Uploaded file encoding is malformed.', status: 400 };
  }

  if (!matchesFileMagicBytes(decoded, params.mimeType)) {
    return {
      ok: false,
      error: 'Uploaded file contents do not match the declared image or PDF format.',
      status: 400,
    };
  }

  if (params.mimeType === 'application/pdf') {
    const pdfCheck = validatePdfStructure(decoded);
    if (!pdfCheck.ok) {
      return { ok: false, error: pdfCheck.error, status: 400 };
    }
  }

  return {
    ok: true,
    fileName: fileNameCheck.fileName,
    base64Data: compactBase64,
    byteLength: decoded.length,
  };
}

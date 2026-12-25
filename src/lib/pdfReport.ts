import { jsPDF } from 'jspdf';
import type { SafetyReportRecord } from '../shared/types.ts';

function safeText(val: unknown, fallback = ''): string {
  if (val === null || val === undefined) return fallback;
  return String(val);
}

export function downloadSafetyReportPdf(report: SafetyReportRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 50;
    }
  };

  // Header Banner
  doc.setFillColor(11, 18, 33);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MediGuard AI', margin, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(186, 230, 253);
  doc.text('Medication Safety & Clinical Review Report', margin, 58);

  const createdDate = new Date(report.createdAt);
  const formattedDate = Number.isNaN(createdDate.getTime())
    ? 'N/A'
    : createdDate.toLocaleString();

  doc.setTextColor(226, 232, 240);
  doc.setFontSize(9);
  doc.text(`Generated: ${formattedDate}`, pageWidth - margin, 40, { align: 'right' });
  doc.text(`Status: ${safeText(report.reviewStatus, 'pending').toUpperCase()}`, pageWidth - margin, 58, {
    align: 'right',
  });

  y = 114;

  // Report Metadata
  const snap = report.snapshotJson || {};
  doc.setTextColor(11, 18, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(safeText(report.title, 'Medication Safety Report'), contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 16 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const metaLine = [
    `Patient Label: ${safeText(snap.patientLabel, 'Self')}`,
    snap.prescriberName ? `Prescriber: ${safeText(snap.prescriberName)}` : null,
    snap.issuedDate ? `Rx Date: ${safeText(snap.issuedDate)}` : null,
    snap.isDemo ? 'SYNTHETIC DEMO DATA' : null,
  ]
    .filter(Boolean)
    .join('   |   ');
  doc.text(metaLine, margin, y, { maxWidth: contentWidth });
  y += 18;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Summary Disclaimer Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 42, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Decision-Support Notice:', margin + 12, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(
    'This report supports informed conversations with licensed clinicians. Never start, stop, or alter any medication without professional approval.',
    margin + 12,
    y + 30,
    { maxWidth: contentWidth - 24 },
  );
  y += 60;

  // Identified Medicines
  const medicines = Array.isArray(snap.medicines) ? snap.medicines : [];
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(11, 18, 33);
  doc.text(`Identified Medicines (${medicines.length})`, margin, y);
  y += 16;

  for (const med of medicines) {
    ensureSpace(46);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 38, 3, 3, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 18, 33);
    const title = `${safeText(med.name, 'Unnamed medicine')}${med.strength ? ` — ${safeText(med.strength)}` : ''}${med.ocrUncertain ? ' [UNCERTAIN OCR]' : ''}`;
    doc.text(title, margin + 10, y + 15, { maxWidth: contentWidth - 20 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Active Ingredient: ${safeText(med.activeIngredient, 'Unverified')}  |  RxCUI: ${med.rxCui ? safeText(med.rxCui) : 'Unavailable (verify)'}  |  Frequency: ${safeText(med.frequency, 'Confirm on Rx')}`,
      margin + 10,
      y + 29,
      { maxWidth: contentWidth - 20 },
    );
    y += 45;
  }

  const unmatchedCount = medicines.filter((m) => !m.rxCui).length;
  if (unmatchedCount > 0) {
    ensureSpace(34);
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(252, 211, 77);
    doc.roundedRect(margin, y, contentWidth, 28, 3, 3, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(146, 64, 14);
    doc.text(
      `Coverage Note: ${unmatchedCount} ${unmatchedCount === 1 ? 'medicine lacks' : 'medicines lack'} a structured RxCUI match. Unavailable data is NOT a negative safety finding.`,
      margin + 10,
      y + 17,
      { maxWidth: contentWidth - 20 },
    );
    y += 38;
  } else {
    y += 10;
  }

  // Safety Findings
  const flags = Array.isArray(snap.flags) ? snap.flags : [];
  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(11, 18, 33);
  doc.text(`Safety Findings & Evidence (${flags.length})`, margin, y);
  y += 16;

  if (flags.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    if (unmatchedCount > 0) {
      doc.setTextColor(146, 64, 14);
      doc.text(
        'No rule-based flags triggered, but some medicines lack structured reference coverage. Verify with a pharmacist.',
        margin,
        y,
        { maxWidth: contentWidth },
      );
    } else {
      doc.setTextColor(13, 148, 136);
      doc.text(
        'No duplicate ingredients or interaction flags detected from current structured rules.',
        margin,
        y,
        { maxWidth: contentWidth },
      );
    }
    y += 20;
  } else {
    for (const flag of flags) {
      const descLines = doc.splitTextToSize(safeText(flag.description), contentWidth - 22);
      const evLines = doc.splitTextToSize(
        `Evidence: ${safeText(flag.evidence)}  |  Source: ${safeText(flag.sourceRef)}`,
        contentWidth - 22,
      );
      const noteLines = flag.reviewerNote
        ? doc.splitTextToSize(`Clinician Note: ${safeText(flag.reviewerNote)}`, contentWidth - 22)
        : [];
      const boxHeight = 30 + descLines.length * 11 + evLines.length * 10 + noteLines.length * 11;

      ensureSpace(boxHeight + 10);
      doc.setFillColor(
        flag.severity === 'high' ? 254 : 248,
        flag.severity === 'high' ? 242 : 250,
        flag.severity === 'high' ? 242 : 252,
      );
      doc.setDrawColor(
        flag.severity === 'high' ? 252 : 226,
        flag.severity === 'high' ? 165 : 232,
        flag.severity === 'high' ? 165 : 240,
      );
      doc.roundedRect(margin, y, contentWidth, boxHeight, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(
        flag.severity === 'high' ? 153 : 15,
        flag.severity === 'high' ? 27 : 23,
        flag.severity === 'high' ? 27 : 42,
      );
      const label = `[${safeText(flag.severity, 'info').toUpperCase()}] ${safeText(flag.title)} — ${flag.isConfirmedEvidence ? 'Confirmed Match' : 'Uncertain / Verify'}`;
      doc.text(label, margin + 10, y + 14, { maxWidth: contentWidth - 20 });

      let innerY = y + 27;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(descLines, margin + 10, innerY);
      innerY += descLines.length * 11 + 2;

      doc.setTextColor(71, 85, 105);
      doc.setFontSize(8);
      doc.text(evLines, margin + 10, innerY);
      innerY += evLines.length * 10 + 2;

      if (noteLines.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(13, 148, 136);
        doc.text(noteLines, margin + 10, innerY);
      }

      y += boxHeight + 10;
    }
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `MediGuard AI · Every Prescription. Every Medicine. A Safer Tomorrow. · Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 24,
      { align: 'center' },
    );
  }

  const safeSlug = safeText(report.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 48);
  doc.save(`${safeSlug || 'mediguard-safety-report'}.pdf`);
}

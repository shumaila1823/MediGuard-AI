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
  doc.roundedRect(margin, y, contentWidth, 56, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Decision-Support & Coverage Limitation Notice:', margin + 12, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  doc.text(
    'Screening uses an 18-core-drug / 15-curated-interaction-rule registry paired with RxNorm name lookup. Medicine identification does NOT guarantee interaction screening, and absence of a flagged rule never proves safety. Never start, stop, or alter any medication without licensed clinician approval.',
    margin + 12,
    y + 28,
    { maxWidth: contentWidth - 24 },
  );
  y += 72;

  // Identified Medicines
  const medicines = Array.isArray(snap.medicines) ? snap.medicines : [];
  type MedCoverageKind =
    | 'uncertain_ocr'
    | 'unmatched'
    | 'partial_combo'
    | 'rxnorm_only'
    | 'legacy_unconfirmed'
    | 'curated';
  const classifyMed = (med: NonNullable<typeof snap.medicines>[number]): MedCoverageKind => {
    if (med.ocrUncertain) return 'uncertain_ocr';
    if (!med.rxCui) return 'unmatched';
    if (med.ingredientCoverageStatus === 'partial') return 'partial_combo';
    if (med.interactionRuleCovered === false) {
      return med.sourceRef && /Partial Curated Coverage/i.test(med.sourceRef)
        ? 'partial_combo'
        : 'rxnorm_only';
    }
    if (med.interactionRuleCovered === true) return 'curated';
    if (med.sourceRef) {
      if (/Partial Curated Coverage/i.test(med.sourceRef)) return 'partial_combo';
      return /RxNorm Public API|Uncertain RxNorm|No database match/i.test(med.sourceRef) &&
        !/Verified Curated Combination/i.test(med.sourceRef)
        ? 'rxnorm_only'
        : 'curated';
    }
    return 'legacy_unconfirmed';
  };

  ensureSpace(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(11, 18, 33);
  doc.text(`Identified Medicines (${medicines.length})`, margin, y);
  y += 16;

  let uncertainOcrCount = 0;
  let unmatchedCount = 0;
  let partialComboCount = 0;
  let rxNormOnlyCount = 0;
  let legacyUnconfirmedCount = 0;

  for (const med of medicines) {
    const kind = classifyMed(med);
    if (kind === 'uncertain_ocr') uncertainOcrCount++;
    else if (kind === 'unmatched') unmatchedCount++;
    else if (kind === 'partial_combo') partialComboCount++;
    else if (kind === 'rxnorm_only') rxNormOnlyCount++;
    else if (kind === 'legacy_unconfirmed') legacyUnconfirmedCount++;

    const statusTag =
      kind === 'uncertain_ocr'
        ? ' [UNCERTAIN OCR — VERIFY]'
        : kind === 'unmatched'
          ? ' [UNMATCHED — VERIFY]'
          : kind === 'partial_combo'
            ? ' [PARTIAL COVERAGE — COMPANION INGREDIENT(S) UNASSESSED]'
            : kind === 'rxnorm_only'
              ? ' [RXNORM ONLY — NOT ASSESSED BY CURATED ENGINE]'
              : kind === 'legacy_unconfirmed'
                ? ' [COVERAGE UNCONFIRMED — LEGACY SNAPSHOT]'
                : '';

    ensureSpace(48);
    if (kind === 'curated') {
      doc.setDrawColor(226, 232, 240);
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setDrawColor(252, 211, 77);
      doc.setFillColor(255, 251, 235);
    }
    doc.roundedRect(margin, y, contentWidth, 40, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(kind === 'curated' ? 11 : 146, kind === 'curated' ? 18 : 64, kind === 'curated' ? 33 : 14);
    const title = `${safeText(med.name, 'Unnamed medicine')}${med.strength ? ` — ${safeText(med.strength)}` : ''}${statusTag}`;
    doc.text(title, margin + 10, y + 15, { maxWidth: contentWidth - 20 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Active Ingredient: ${safeText(med.activeIngredient, 'Unverified')}  |  RxCUI: ${med.rxCui ? safeText(med.rxCui) : 'Unavailable (verify)'}  |  Frequency: ${safeText(med.frequency, 'Confirm on Rx')}`,
      margin + 10,
      y + 30,
      { maxWidth: contentWidth - 20 },
    );
    y += 47;
  }

  const coverageIncomplete =
    medicines.length === 0 ||
    unmatchedCount > 0 ||
    uncertainOcrCount > 0 ||
    partialComboCount > 0 ||
    rxNormOnlyCount > 0 ||
    legacyUnconfirmedCount > 0 ||
    (snap.coverage ? snap.coverage.status !== 'complete_coverage' : false);

  const warningParts: string[] = [];
  if (uncertainOcrCount > 0) {
    warningParts.push(`${uncertainOcrCount} uncertain OCR item(s) require manual verification`);
  }
  if (unmatchedCount > 0) {
    warningParts.push(`${unmatchedCount} unmatched medicine(s) lack an RxCUI match and were NOT screened`);
  }
  if (partialComboCount > 0) {
    warningParts.push(
      `${partialComboCount} combination medicine(s) have companion active ingredient(s) outside the 18-core-drug / 15-curated-interaction-rule registry (partially assessed only)`,
    );
  }
  if (rxNormOnlyCount > 0) {
    warningParts.push(
      `${rxNormOnlyCount} RxNorm-identified medicine(s) are outside the 18-core-drug / 15-curated-interaction-rule registry and were NOT fully assessed`,
    );
  }
  if (legacyUnconfirmedCount > 0) {
    warningParts.push(
      `${legacyUnconfirmedCount} medicine(s) come from a legacy snapshot without saved interaction-rule coverage metadata`,
    );
  }

  if (warningParts.length > 0) {
    const warnText = `Incomplete Screening Coverage: ${warningParts.join('; ')}. Unavailable interaction data is NOT a negative safety finding — confirm with a licensed doctor or pharmacist.`;
    const warnLines = doc.splitTextToSize(warnText, contentWidth - 20);
    const warnHeight = 16 + warnLines.length * 10.5;
    ensureSpace(warnHeight + 12);
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(252, 211, 77);
    doc.roundedRect(margin, y, contentWidth, warnHeight, 3, 3, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(146, 64, 14);
    doc.text(warnLines, margin + 10, y + 14);
    y += warnHeight + 12;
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
    doc.setFontSize(9.2);
    if (coverageIncomplete) {
      doc.setTextColor(146, 64, 14);
      const msg =
        medicines.length === 0
          ? 'No medicines were present in this report snapshot. No safety screening conclusion can be drawn.'
          : 'No rule-based flags triggered, BUT screening coverage is incomplete (unmatched, uncertain OCR, RxNorm-only, or unconfirmed legacy entries). Do NOT interpret zero flags as a clean safety result — verify all medicines with a licensed pharmacist.';
      const lines = doc.splitTextToSize(msg, contentWidth);
      doc.text(lines, margin, y);
      y += lines.length * 12 + 8;
    } else {
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(
        'No duplicate ingredients or curated interaction flags detected within MediGuard AI\'s 18-core-drug / 15-curated-interaction-rule registry. Absence of a flagged rule does NOT prove safety — confirm allergies, dosages, lab values, and unlisted products with a licensed pharmacist.',
        contentWidth,
      );
      doc.text(lines, margin, y);
      y += lines.length * 12 + 8;
    }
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

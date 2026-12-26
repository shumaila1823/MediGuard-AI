import { createHash } from 'crypto';

export interface FlagIdentityFields {
  flagType: string;
  severity: string;
  isConfirmedEvidence: boolean;
  involvedMeds: string[];
  sourceRef: string;
  title: string;
}

export interface PriorFlagWithReview extends FlagIdentityFields {
  id: number;
  prescriptionId?: number;
  userId?: number;
  reviewStatus: string;
  reviewerNote: string;
  reviewedByEmail: string;
  reviewedAt: Date | null;
}

function normalizeFlagToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Computes a deterministic identity key for a safety flag from existing fields
 * without requiring any database schema changes.
 *
 * The key is order-independent for involvedMeds and normalized for case/whitespace,
 * while strictly separating flags that differ in type, severity, evidence status,
 * medication set, source reference, or finding title.
 */
export function computeSafetyFlagKey(flag: FlagIdentityFields): string {
  const canonicalMeds = Array.from(
    new Set((Array.isArray(flag.involvedMeds) ? flag.involvedMeds : []).map(normalizeFlagToken).filter(Boolean)),
  ).sort();

  const canonicalPayload = JSON.stringify({
    flagType: normalizeFlagToken(flag.flagType),
    severity: normalizeFlagToken(flag.severity),
    isConfirmedEvidence: Boolean(flag.isConfirmedEvidence),
    involvedMeds: canonicalMeds,
    sourceRef: normalizeFlagToken(flag.sourceRef),
    title: normalizeFlagToken(flag.title),
  });

  return createHash('sha256').update(canonicalPayload).digest('hex');
}

/**
 * Matches freshly recomputed flags to prior flags belonging to the same
 * prescription and user strictly one-to-one using deterministic identity keys.
 *
 * If a key is ambiguous (multiple prior flags or multiple fresh flags share it),
 * no review metadata is transferred so a note is never attached to the wrong finding.
 */
export function matchPriorFlagsByIdentity<T extends PriorFlagWithReview>(
  priorFlags: T[],
  freshFlags: FlagIdentityFields[],
): Array<T | undefined> {
  const priorByKey = new Map<string, T[]>();
  for (const prior of priorFlags) {
    const key = computeSafetyFlagKey(prior);
    const list = priorByKey.get(key);
    if (list) {
      list.push(prior);
    } else {
      priorByKey.set(key, [prior]);
    }
  }

  const freshCountByKey = new Map<string, number>();
  const freshKeys = freshFlags.map((flag) => {
    const key = computeSafetyFlagKey(flag);
    freshCountByKey.set(key, (freshCountByKey.get(key) ?? 0) + 1);
    return key;
  });

  const usedPriorIds = new Set<number>();
  return freshKeys.map((key) => {
    if ((freshCountByKey.get(key) ?? 0) !== 1) return undefined;
    const candidates = priorByKey.get(key);
    if (!candidates || candidates.length !== 1) return undefined;
    const candidate = candidates[0];
    if (usedPriorIds.has(candidate.id)) return undefined;
    usedPriorIds.add(candidate.id);
    return candidate;
  });
}

/**
 * Single source of truth for parent prescription status derived from its flags.
 */
export function derivePrescriptionStatusFromFlags(
  flags: Array<{ flagType: string; severity: string; reviewStatus: string }>,
): 'reviewed' | 'flagged' | 'confirmed' {
  if (flags.length > 0 && flags.every((f) => f.reviewStatus === 'reviewed')) {
    return 'reviewed';
  }
  if (flags.some((f) => f.reviewStatus === 'unresolved')) {
    return 'flagged';
  }
  if (
    flags.some(
      (f) => f.reviewStatus !== 'reviewed' && (f.severity === 'high' || f.flagType === 'uncertain_ocr'),
    )
  ) {
    return 'flagged';
  }
  return 'confirmed';
}

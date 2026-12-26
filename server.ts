import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';

import { db } from './src/db/index.ts';
import {
  doseLogs,
  explanationHistory,
  medications,
  prescriptions,
  safetyFlags,
  safetyReports,
  schedules,
  users,
} from './src/db/schema.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  computeSafetyCoverage,
  fetchOpenFdaLabel,
  findCuratedDrug,
  getStoredMedIngredientCoverage,
  normalizeMedication,
  runDeterministicSafetyChecks,
} from './src/server/safetyEngine.ts';
import { searchDrugReference } from './src/server/drugDb.ts';
import {
  extractPrescriptionWithGemini,
  generateGroundedExplanation,
} from './src/server/gemini.ts';
import { seedSyntheticDemoForUser } from './src/server/seedDemo.ts';
import {
  ALLOWED_PRESCRIPTION_METADATA_MIME_TYPES,
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_BASE64_LENGTH,
  VALID_WEEKDAYS,
  isValidIsoDate,
  isValidTimeOfDay,
  parsePositiveIntId,
  validateUploadedPrescription,
} from './src/server/security.ts';
import {
  derivePrescriptionStatusFromFlags,
  matchPriorFlagsByIdentity,
} from './src/server/flagIdentity.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Trust only the immediate reverse-proxy hop by default (Cloud Run / AI Studio).
// Never enable permissive `trust proxy: true`, which would allow X-Forwarded-For spoofing.
const trustProxyHopsRaw = process.env.TRUST_PROXY_HOPS;
const trustProxyHops =
  trustProxyHopsRaw !== undefined && /^\d+$/.test(trustProxyHopsRaw)
    ? Number(trustProxyHopsRaw)
    : 1;
app.set('trust proxy', trustProxyHops);

app.disable('x-powered-by');

// HTTP security headers tuned for AI Studio preview iframe compatibility and Firebase Google Sign-In
app.use(
  helmet({
    // Preserve embedding in Google AI Studio previews; framing is controlled by CSP frame-ancestors below
    frameguard: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: [
          "'self'",
          'https://aistudio.google.com',
          'https://*.google.com',
          'https://*.googleusercontent.com',
          'https://*.run.app',
        ],
        scriptSrc: isProduction
          ? ["'self'", 'https://apis.google.com']
          : ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://apis.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.googleusercontent.com'],
        connectSrc: isProduction
          ? [
              "'self'",
              'https://*.googleapis.com',
              'https://*.firebaseio.com',
              'https://*.firebaseapp.com',
              'https://identitytoolkit.googleapis.com',
              'https://securetoken.googleapis.com',
            ]
          : [
              "'self'",
              'https://*.googleapis.com',
              'https://*.firebaseio.com',
              'https://*.firebaseapp.com',
              'https://identitytoolkit.googleapis.com',
              'https://securetoken.googleapis.com',
              'ws:',
              'wss:',
            ],
        frameSrc: [
          "'self'",
          'https://*.firebaseapp.com',
          'https://*.google.com',
          'https://accounts.google.com',
        ],
        formAction: ["'self'"],
        upgradeInsecureRequests: isProduction ? [] : null,
      },
    },
  }),
);

app.use((_req: Request, res: Response, next: express.NextFunction) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Scoped JSON body parsing: keep normal routes small (512 KB) and reserve 15 MB strictly
// for authenticated, rate-limited POST /api/prescriptions/scan requests.
const defaultJsonParser = express.json({ limit: '512kb' });
const scanJsonParser = express.json({ limit: '15mb' });

app.use((req: Request, res: Response, next: express.NextFunction) => {
  if (req.path === '/api/prescriptions/scan' && req.method === 'POST') {
    next();
    return;
  }
  defaultJsonParser(req, res, next);
});

// ---------- Rate Limiters (Tamper-resistant keys; verified UID for auth routes) ----------

function getIpRateLimitKey(req: Request): string {
  return ipKeyGenerator(req.ip || 'unknown');
}

function getAuthenticatedRateLimitKey(req: AuthRequest): string {
  const uid = req.user?.uid;
  if (uid) return `uid:${uid}`;
  return `ip:${getIpRateLimitKey(req)}`;
}

function createLimiter(options: {
  windowMs: number;
  limit: number;
  keyGenerator: (req: Request) => string;
  message?: string;
}) {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: options.keyGenerator,
    handler: (_req: Request, res: Response) => {
      res.status(429).json({
        error: options.message || 'Too many requests. Please wait a moment and try again.',
      });
    },
  });
}

const publicRefLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 30,
  keyGenerator: getIpRateLimitKey,
});

const publicInteractionLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: getIpRateLimitKey,
  message: 'Too many interaction check requests. Please wait a minute and try again.',
});

const authGeneralLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  keyGenerator: (req) => getAuthenticatedRateLimitKey(req as AuthRequest),
});

const geminiScanLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => getAuthenticatedRateLimitKey(req as AuthRequest),
  message: 'Prescription scan limit reached. Please wait before uploading another document.',
});

const geminiExplainLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  keyGenerator: (req) => getAuthenticatedRateLimitKey(req as AuthRequest),
  message: 'Medication explanation limit reached. Please wait before submitting another question.',
});

const seedDemoLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => getAuthenticatedRateLimitKey(req as AuthRequest),
  message: 'Demo data seeding limit reached. Please wait before trying again.',
});

// Helper: safe error message extractor (never leaks DB internals, secrets, or stack traces)
function sendServerError(res: Response, label: string, err: unknown, status = 500): void {
  console.error(`[${label}]`, err);
  const unsafePattern =
    /sql|postgres|relation|constraint|\bpg\b|GEMINI_API_KEY|SQL_|ECONN|ENOTFOUND|ETIMEDOUT|syntax error|https?:\/\/|\bat\s+\S+\s*\(/i;
  const message =
    err instanceof Error &&
    err.message.length > 0 &&
    err.message.length <= 220 &&
    !unsafePattern.test(err.message)
      ? err.message
      : 'Something went wrong while processing your request.';
  res.status(status).json({ error: message });
}

// Helper: atomic claim so concurrent requests never double-seed demo prescriptions
async function ensureDemoSeeded(userId: number): Promise<boolean> {
  const claimed = await db
    .update(users)
    .set({ demoSeeded: true, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.demoSeeded, false)))
    .returning({ id: users.id });

  if (claimed.length === 0) {
    return false;
  }

  try {
    await seedSyntheticDemoForUser(userId);
    return true;
  } catch (err) {
    // Release claim so a later attempt can retry cleanly
    await db
      .update(users)
      .set({ demoSeeded: false, updatedAt: new Date() })
      .where(eq(users.id, userId));
    throw err;
  }
}

// Helper: atomic user sync from verified Firebase token
async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing[0]) {
      return existing[0];
    }
    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: displayName || email.split('@')[0] || 'MediGuard User',
        role: 'patient',
        preferredLanguage: 'en',
        demoSeeded: false,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Could not synchronize user account.', { cause: error });
  }
}

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type DbExecutor = typeof db | DbTransaction;

async function recomputeFlagsWithExecutor(
  executor: DbExecutor,
  prescriptionId: number,
  userId: number,
) {
  const meds = await executor
    .select()
    .from(medications)
    .where(and(eq(medications.prescriptionId, prescriptionId), eq(medications.userId, userId)));

  // Preserve clinician review metadata only for unambiguous deterministic matches
  const priorFlags = await executor
    .select()
    .from(safetyFlags)
    .where(and(eq(safetyFlags.prescriptionId, prescriptionId), eq(safetyFlags.userId, userId)));

  await executor
    .delete(safetyFlags)
    .where(and(eq(safetyFlags.prescriptionId, prescriptionId), eq(safetyFlags.userId, userId)));

  const freshFlags = runDeterministicSafetyChecks(meds);
  const matchedPriors = matchPriorFlagsByIdentity(priorFlags, freshFlags);
  const insertedFlagStates: Array<{ flagType: string; severity: string; reviewStatus: string }> = [];

  for (let i = 0; i < freshFlags.length; i++) {
    const f = freshFlags[i];
    const prev = matchedPriors[i];
    const reviewStatus = prev?.reviewStatus ?? 'pending';
    insertedFlagStates.push({
      flagType: f.flagType,
      severity: f.severity,
      reviewStatus,
    });
    await executor.insert(safetyFlags).values({
      prescriptionId,
      userId,
      flagType: f.flagType,
      severity: f.severity,
      title: f.title,
      description: f.description,
      involvedMeds: f.involvedMeds,
      evidenceSummary: f.evidenceSummary,
      sourceRef: f.sourceRef,
      sourceUrl: f.sourceUrl,
      isConfirmedEvidence: f.isConfirmedEvidence,
      reviewStatus,
      reviewerNote: prev?.reviewerNote ?? '',
      reviewedByEmail: prev?.reviewedByEmail ?? '',
      reviewedAt: prev?.reviewedAt ?? null,
    });
  }

  const nextStatus = derivePrescriptionStatusFromFlags(insertedFlagStates);
  await executor
    .update(prescriptions)
    .set({ status: nextStatus })
    .where(and(eq(prescriptions.id, prescriptionId), eq(prescriptions.userId, userId)));

  return freshFlags;
}

async function recomputeFlagsForPrescription(
  prescriptionId: number,
  userId: number,
  executor?: DbExecutor,
) {
  if (executor) {
    return recomputeFlagsWithExecutor(executor, prescriptionId, userId);
  }
  return db.transaction((tx) => recomputeFlagsWithExecutor(tx, prescriptionId, userId));
}

function getDateIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// ---------- Health & Public Non-PII Reference Routes ----------

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'MediGuard AI' });
});

app.get('/api/reference/drugs', publicRefLimiter, async (req: Request, res: Response) => {
  try {
    const rawQ = req.query.q;
    if (rawQ !== undefined && typeof rawQ !== 'string') {
      res.status(400).json({ error: 'Invalid search query parameter.' });
      return;
    }
    const q = (rawQ ?? '').trim();
    if (q.length > 120) {
      res.status(400).json({ error: 'Search query must be 120 characters or fewer.' });
      return;
    }
    const drugs = await searchDrugReference(q);
    res.json({
      drugs,
      total: drugs.length,
      source: 'PostgreSQL Structured Drug Reference (RxNorm & DailyMed)',
    });
  } catch (err) {
    sendServerError(res, 'GET /api/reference/drugs', err);
  }
});

app.get('/api/reference/demo-samples', publicRefLimiter, (_req: Request, res: Response) => {
  res.json({
    samples: [
      {
        id: 'cardiology-anticoag',
        label: 'Synthetic Case A — Cardiology & Pain Relief',
        prescriberName: 'Dr. Hina Siddiqui, MD (Synthetic)',
        issuedDate: getDateIso(-2),
        ocrConfidence: 88,
        rawSummary:
          'Synthetic demonstration slip featuring an anticoagulant-NSAID interaction, hidden duplicate acetaminophen/paracetamol, and one low-confidence handwritten dose.',
        medications: [
          {
            rawName: 'Warfarin',
            strength: '5 mg',
            dosageForm: 'Tablet',
            frequency: 'Once daily',
            timing: 'Evening',
            duration: '30 days',
            confidence: 97,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Brufen (Ibuprofen)',
            strength: '400 mg',
            dosageForm: 'Tablet',
            frequency: 'Twice daily',
            timing: 'After meals',
            duration: '5 days',
            confidence: 93,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Panadol Extra',
            strength: '500 mg / 65 mg',
            dosageForm: 'Tablet',
            frequency: 'As needed',
            timing: 'Max 3x/day',
            duration: '5 days',
            confidence: 91,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Tylenol (Acetaminophen)',
            strength: '500 mg',
            dosageForm: 'Caplet',
            frequency: 'Twice daily',
            timing: 'Morning & Night',
            duration: '7 days',
            confidence: 58,
            ocrUncertain: true,
            uncertaintyNote:
              'Handwritten dose digit was smudged near "500 mg" — confirm original slip before dispensing.',
          },
        ],
      },
      {
        id: 'cardiometabolic-ppi',
        label: 'Synthetic Case B — Cardiometabolic Clinic',
        prescriberName: 'Dr. Omar Farooq, FCPS (Synthetic)',
        issuedDate: getDateIso(-7),
        ocrConfidence: 95,
        rawSummary:
          'Synthetic chronic care prescription demonstrating CYP2C19 interaction screening between Clopidogrel and Omeprazole.',
        medications: [
          {
            rawName: 'Metformin',
            strength: '500 mg',
            dosageForm: 'Tablet',
            frequency: 'Twice daily',
            timing: 'With breakfast & dinner',
            duration: '90 days',
            confidence: 98,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Lisinopril',
            strength: '10 mg',
            dosageForm: 'Tablet',
            frequency: 'Once daily',
            timing: 'Morning',
            duration: '90 days',
            confidence: 96,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Clopidogrel',
            strength: '75 mg',
            dosageForm: 'Tablet',
            frequency: 'Once daily',
            timing: 'Morning',
            duration: '90 days',
            confidence: 95,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
          {
            rawName: 'Omeprazole (Risek)',
            strength: '20 mg',
            dosageForm: 'Capsule',
            frequency: 'Once daily',
            timing: 'Before breakfast',
            duration: '30 days',
            confidence: 92,
            ocrUncertain: false,
            uncertaintyNote: '',
          },
        ],
      },
    ],
  });
});

const interactionPreviewSchema = z.object({
  medicines: z.array(z.string().trim().min(1).max(120)).min(1).max(20),
});

app.post('/api/reference/check-interactions', publicInteractionLimiter, async (req: Request, res: Response) => {
  try {
    const parsed = interactionPreviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide 1 to 20 medicine names.' });
      return;
    }

    const normalizedList = [];
    for (const raw of parsed.data.medicines) {
      const norm = await normalizeMedication(raw);
      normalizedList.push({
        rawName: raw,
        normalizedName: norm.normalizedName,
        genericName: norm.genericName,
        activeIngredient: norm.activeIngredientDisplay,
        rxCui: norm.rxCui,
        sourceRef: norm.sourceRef,
        sourceUrl: norm.sourceUrl,
        matchConfidence: norm.matchConfidence,
        productIdentified: norm.productIdentified,
        ingredientsIdentified: norm.ingredientsIdentified,
        interactionRuleCovered: norm.interactionRuleCovered,
        ingredientCoverageStatus: norm.ingredientCoverageStatus,
        coveredIngredients: norm.coveredIngredients,
        uncoveredIngredients: norm.uncoveredIngredients,
        matchReason: norm.matchReason,
      });
    }

    const flags = runDeterministicSafetyChecks(
      normalizedList.map((m) => ({
        rawName: m.rawName,
        genericName: m.genericName,
        activeIngredient: m.activeIngredient,
        rxCui: m.rxCui,
        sourceRef: m.sourceRef,
        interactionRuleCovered: m.interactionRuleCovered,
        ingredientsIdentified: m.ingredientsIdentified,
        ingredientCoverageStatus: m.ingredientCoverageStatus,
        matchReason: m.matchReason,
      })),
    );

    const coverage = computeSafetyCoverage(normalizedList);

    res.json({
      medications: normalizedList,
      flags,
      coverage,
      checkedAt: new Date().toISOString(),
      disclaimer:
        'Deterministic decision-support screening based on an 18-drug / 15-rule curated interaction registry paired with RxNorm name lookup. Medicine identification does not guarantee interaction screening. Absence of a flagged rule never proves safety—always confirm with a licensed doctor or pharmacist.',
    });
  } catch (err) {
    sendServerError(res, 'reference/check-interactions', err);
  }
});

// Shared RAG reference lookup helper for Medication Explainer
async function retrieveMedicationContext(medicineName: string) {
  const curated = findCuratedDrug(medicineName);
  const fdaLabel = await fetchOpenFdaLabel(curated?.genericName || medicineName);
  const sources: Array<{ name: string; url: string; note: string }> = [];
  const contextParts: string[] = [];

  if (curated) {
    contextParts.push(
      `Curated Core Monograph (${curated.genericName}, RxCUI ${curated.rxCui}, Class: ${curated.drugClass}):\n` +
        `- Purpose: ${curated.summaryPurpose}\n` +
        `- Common Side Effects: ${curated.commonSideEffects}\n` +
        `- Precautions: ${curated.precautions}\n` +
        `- Storage: ${curated.storage}`,
    );
    sources.push({
      name: curated.sourceRef,
      url: curated.sourceUrl,
      note: `RxCUI ${curated.rxCui} · Verified reference summary`,
    });
  }

  if (fdaLabel) {
    contextParts.push(
      `Live openFDA / DailyMed Structured Product Label Excerpts:\n` +
        (fdaLabel.indications ? `- Indications: ${fdaLabel.indications}\n` : '') +
        (fdaLabel.adverseReactions ? `- Adverse Reactions: ${fdaLabel.adverseReactions}\n` : '') +
        (fdaLabel.warnings ? `- Warnings: ${fdaLabel.warnings}\n` : '') +
        (fdaLabel.drugInteractions ? `- Drug Interactions: ${fdaLabel.drugInteractions}\n` : '') +
        (fdaLabel.storage ? `- Storage: ${fdaLabel.storage}\n` : ''),
    );
    sources.push({
      name: 'openFDA / DailyMed Live Label',
      url: fdaLabel.sourceUrl,
      note: 'Retrieved live during this request',
    });
  }

  if (contextParts.length === 0) {
    contextParts.push(
      `No matching FDA/DailyMed structured record was retrieved for "${medicineName}". State clearly what is unavailable and advise consulting a licensed pharmacist or doctor.`,
    );
    sources.push({
      name: 'No Reference Match Found',
      url: 'https://dailymed.nlm.nih.gov/dailymed/',
      note: 'Search DailyMed directly or verify spelling with your pharmacist',
    });
  }

  return {
    referenceContext: contextParts.join('\n\n'),
    sources,
  };
}

// ---------- Authenticated Profile & Account Routes ----------

app.get('/api/me', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    let user = await getOrCreateUser(uid, email, name);

    if (!user.demoSeeded) {
      await ensureDemoSeeded(user.id);
      const refreshed = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
      if (refreshed[0]) user = refreshed[0];
    }

    res.json({
      user: {
        id: user.id,
        uid: user.uid,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        demoSeeded: user.demoSeeded,
      },
    });
  } catch (err) {
    sendServerError(res, 'GET /api/me', err);
  }
});

const updateMeSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  preferredLanguage: z.enum(['en', 'ur']).optional(),
});

app.patch('/api/me', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    if (req.body && typeof req.body === 'object' && 'role' in req.body && req.body.role !== undefined) {
      res.status(403).json({
        error: 'Account roles are managed server-side and cannot be changed through profile settings.',
      });
      return;
    }

    const parsed = updateMeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update payload.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const updates: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
    if (parsed.data.fullName !== undefined) updates.fullName = parsed.data.fullName;
    if (parsed.data.preferredLanguage !== undefined) {
      updates.preferredLanguage = parsed.data.preferredLanguage;
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, user.id))
      .returning();

    res.json({
      user: {
        id: updated.id,
        uid: updated.uid,
        email: updated.email,
        fullName: updated.fullName,
        role: updated.role,
        preferredLanguage: updated.preferredLanguage,
        demoSeeded: updated.demoSeeded,
      },
    });
  } catch (err) {
    sendServerError(res, 'PATCH /api/me', err);
  }
});

app.post('/api/me/seed-demo', requireAuth, seedDemoLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    await seedSyntheticDemoForUser(user.id);
    res.json({ ok: true });
  } catch (err) {
    sendServerError(res, 'POST /api/me/seed-demo', err);
  }
});

app.delete('/api/me/data', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    await db.transaction(async (tx) => {
      await tx.delete(doseLogs).where(eq(doseLogs.userId, user.id));
      await tx.delete(schedules).where(eq(schedules.userId, user.id));
      await tx.delete(safetyReports).where(eq(safetyReports.userId, user.id));
      await tx.delete(explanationHistory).where(eq(explanationHistory.userId, user.id));
      await tx.delete(safetyFlags).where(eq(safetyFlags.userId, user.id));
      await tx.delete(medications).where(eq(medications.userId, user.id));
      await tx.delete(prescriptions).where(eq(prescriptions.userId, user.id));
      await tx
        .update(users)
        .set({ demoSeeded: true, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    });
    res.json({ ok: true });
  } catch (err) {
    sendServerError(res, 'DELETE /api/me/data', err);
  }
});

// ---------- Dashboard Summary ----------

app.get('/api/dashboard', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    if (!user.demoSeeded) {
      await ensureDemoSeeded(user.id);
    }

    const [rxRows, medRows, flagRows, schedRows, logRows, reportRows] = await Promise.all([
      db.select().from(prescriptions).where(eq(prescriptions.userId, user.id)).orderBy(desc(prescriptions.createdAt)),
      db.select().from(medications).where(eq(medications.userId, user.id)),
      db.select().from(safetyFlags).where(eq(safetyFlags.userId, user.id)),
      db.select().from(schedules).where(and(eq(schedules.userId, user.id), eq(schedules.active, true))),
      db.select().from(doseLogs).where(eq(doseLogs.userId, user.id)),
      db.select().from(safetyReports).where(eq(safetyReports.userId, user.id)).orderBy(desc(safetyReports.createdAt)).limit(5),
    ]);

    const today = getDateIso(0);
    const todayMap = new Map<number, string>();
    for (const l of logRows) {
      if (l.logDate === today) todayMap.set(l.scheduleId, l.status);
    }

    let takenToday = 0;
    let skippedToday = 0;
    let pendingToday = 0;
    for (const s of schedRows) {
      const st = todayMap.get(s.id) || 'pending';
      if (st === 'taken') takenToday++;
      else if (st === 'skipped') skippedToday++;
      else pendingToday++;
    }

    // Build 7-day adherence trend
    const adherenceTrend = [];
    let totalTakenWeek = 0;
    let totalTrackedWeek = 0;
    for (let offset = -6; offset <= 0; offset++) {
      const dateStr = getDateIso(offset);
      const dayLogs = logRows.filter((l) => l.logDate === dateStr);
      const taken = dayLogs.filter((l) => l.status === 'taken').length;
      const skipped = dayLogs.filter((l) => l.status === 'skipped').length;
      const tracked = taken + skipped;
      totalTakenWeek += taken;
      totalTrackedWeek += tracked;
      const label = new Date(dateStr + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short' });
      adherenceTrend.push({
        date: dateStr,
        day: label,
        taken,
        skipped,
        pending: Math.max(0, schedRows.length - tracked),
      });
    }

    const adherencePercent =
      totalTrackedWeek > 0 ? Math.round((totalTakenWeek / totalTrackedWeek) * 100) : 0;

    const safetyCoverage = computeSafetyCoverage(
      medRows.map((m) => {
        const cov = getStoredMedIngredientCoverage(m);
        return {
          rawName: m.rawName,
          rxCui: m.rxCui,
          matchConfidence: cov.productIdentified ? 'confirmed' : 'uncertain',
          interactionRuleCovered: cov.interactionRuleCovered,
          ingredientsIdentified: cov.ingredientsIdentified,
          ingredientCoverageStatus: cov.ingredientCoverageStatus,
        };
      }),
    );

    res.json({
      stats: {
        totalMedicines: medRows.length,
        activeSchedules: schedRows.length,
        totalPrescriptions: rxRows.length,
        highFlags: flagRows.filter((f) => f.severity === 'high').length,
        moderateFlags: flagRows.filter((f) => f.severity === 'moderate').length,
        pendingReview: flagRows.filter((f) => f.reviewStatus === 'pending' || f.reviewStatus === 'unresolved').length,
        adherencePercent,
        todayDoses: { taken: takenToday, skipped: skippedToday, pending: pendingToday },
      },
      safetyCoverage,
      adherenceTrend,
      flagBreakdown: [
        { name: 'Duplicates', count: flagRows.filter((f) => f.flagType === 'duplicate_ingredient').length },
        { name: 'Interactions', count: flagRows.filter((f) => f.flagType === 'drug_interaction').length },
        { name: 'Uncertain OCR', count: flagRows.filter((f) => f.flagType === 'uncertain_ocr').length },
      ],
      recentPrescriptions: rxRows.slice(0, 5),
      upcomingSchedules: schedRows
        .map((s) => ({
          ...s,
          todayStatus: todayMap.get(s.id) || 'pending',
        }))
        .sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay))
        .slice(0, 5),
      recentFlags: flagRows.slice(0, 6),
      recentReports: reportRows,
    });
  } catch (err) {
    sendServerError(res, 'GET /api/dashboard', err);
  }
});

// ---------- Prescriptions & OCR Scanner ----------

app.get('/api/prescriptions', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const rxRows = await db
      .select()
      .from(prescriptions)
      .where(eq(prescriptions.userId, user.id))
      .orderBy(desc(prescriptions.createdAt));

    if (rxRows.length === 0) {
      res.json({ prescriptions: [] });
      return;
    }

    const rxIds = rxRows.map((r) => r.id);
    const [medRows, flagRows] = await Promise.all([
      db
        .select()
        .from(medications)
        .where(and(inArray(medications.prescriptionId, rxIds), eq(medications.userId, user.id))),
      db
        .select()
        .from(safetyFlags)
        .where(and(inArray(safetyFlags.prescriptionId, rxIds), eq(safetyFlags.userId, user.id))),
    ]);

    const result = rxRows.map((rx) => ({
      ...rx,
      medications: medRows.filter((m) => m.prescriptionId === rx.id),
      safetyFlags: flagRows.filter((f) => f.prescriptionId === rx.id),
    }));

    res.json({ prescriptions: result });
  } catch (err) {
    sendServerError(res, 'GET /api/prescriptions', err);
  }
});

const scanSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.enum(ALLOWED_UPLOAD_MIME_TYPES),
  base64Data: z.string().min(16).max(MAX_BASE64_LENGTH),
});

app.post(
  '/api/prescriptions/scan',
  requireAuth,
  geminiScanLimiter,
  scanJsonParser,
  async (req: AuthRequest, res: Response) => {
    try {
      const parsed = scanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please upload a valid JPEG, PNG, WebP, or PDF prescription under 10 MB.' });
        return;
      }

      const validated = validateUploadedPrescription(parsed.data);
      if (!validated.ok) {
        res.status(validated.status).json({ error: validated.error });
        return;
      }

      const extracted = await extractPrescriptionWithGemini({
        base64Data: validated.base64Data,
        mimeType: parsed.data.mimeType,
        fileName: validated.fileName,
      });

      res.json({ extracted });
    } catch (err) {
      sendServerError(res, 'POST /api/prescriptions/scan', err);
    }
  },
);

const savePrescriptionSchema = z.object({
  patientLabel: z.string().trim().min(1).max(120).default('Self'),
  sourceFileName: z.string().trim().max(200).default('Manual entry'),
  fileMimeType: z.enum(ALLOWED_PRESCRIPTION_METADATA_MIME_TYPES).default('text/plain'),
  prescriberName: z.string().trim().max(120).default(''),
  issuedDate: z.string().trim().max(40).default(''),
  ocrConfidence: z.number().finite().min(0).max(100).default(100),
  rawSummary: z.string().trim().max(1000).default(''),
  medications: z
    .array(
      z.object({
        rawName: z.string().trim().min(1).max(150),
        strength: z.string().trim().max(80).default(''),
        dosageForm: z.string().trim().max(80).default(''),
        frequency: z.string().trim().max(120).default(''),
        timing: z.string().trim().max(120).default(''),
        duration: z.string().trim().max(80).default(''),
        ocrUncertain: z.boolean().default(false),
        uncertaintyNote: z.string().trim().max(400).default(''),
        userConfirmed: z.boolean().default(true),
      }),
    )
    .min(1)
    .max(30),
});

app.post('/api/prescriptions', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = savePrescriptionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide at least one valid medicine entry.' });
      return;
    }

    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const data = parsed.data;

    // Complete all external RxNorm/reference normalization BEFORE opening a DB transaction
    const normalizedMeds: Array<{
      input: (typeof data.medications)[number];
      norm: Awaited<ReturnType<typeof normalizeMedication>>;
    }> = [];
    for (const m of data.medications) {
      const norm = await normalizeMedication(m.rawName);
      normalizedMeds.push({ input: m, norm });
    }

    const { finalRx, insertedMeds, finalFlags } = await db.transaction(async (tx) => {
      const [createdRx] = await tx
        .insert(prescriptions)
        .values({
          userId: user.id,
          patientLabel: data.patientLabel,
          sourceFileName: data.sourceFileName,
          fileMimeType: data.fileMimeType,
          prescriberName: data.prescriberName,
          issuedDate: data.issuedDate || getDateIso(0),
          status: 'confirmed',
          ocrConfidence: Math.round(data.ocrConfidence),
          rawSummary: data.rawSummary,
          isDemo: false,
        })
        .returning();

      const medsInserted = [];
      for (const { input: m, norm } of normalizedMeds) {
        const [row] = await tx
          .insert(medications)
          .values({
            prescriptionId: createdRx.id,
            userId: user.id,
            rawName: m.rawName,
            normalizedName: norm.normalizedName,
            genericName: norm.genericName,
            brandName: norm.brandName,
            activeIngredient: norm.activeIngredientDisplay,
            rxCui: norm.rxCui,
            strength: m.strength,
            dosageForm: m.dosageForm,
            frequency: m.frequency,
            timing: m.timing,
            duration: m.duration,
            ocrUncertain: m.ocrUncertain,
            uncertaintyNote: m.uncertaintyNote,
            userConfirmed: m.userConfirmed,
            sourceRef: norm.sourceRef,
          })
          .returning();
        medsInserted.push(row);
      }

      await recomputeFlagsForPrescription(createdRx.id, user.id, tx);

      const [rxAfter] = await tx
        .select()
        .from(prescriptions)
        .where(and(eq(prescriptions.id, createdRx.id), eq(prescriptions.userId, user.id)));
      const flagsAfter = await tx
        .select()
        .from(safetyFlags)
        .where(and(eq(safetyFlags.prescriptionId, createdRx.id), eq(safetyFlags.userId, user.id)));

      return { finalRx: rxAfter, insertedMeds: medsInserted, finalFlags: flagsAfter };
    });

    res.status(201).json({
      prescription: {
        ...finalRx,
        medications: insertedMeds,
        safetyFlags: finalFlags,
      },
    });
  } catch (err) {
    sendServerError(res, 'POST /api/prescriptions', err);
  }
});

app.delete('/api/prescriptions/:id', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    if (id === null) {
      res.status(400).json({ error: 'Invalid prescription ID.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const deleted = await db
      .delete(prescriptions)
      .where(and(eq(prescriptions.id, id), eq(prescriptions.userId, user.id)))
      .returning();

    if (!deleted.length) {
      res.status(404).json({ error: 'Prescription not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    sendServerError(res, 'DELETE /api/prescriptions/:id', err);
  }
});

const patchMedicationSchema = z.object({
  rawName: z.string().trim().min(1).max(150).optional(),
  strength: z.string().trim().max(80).optional(),
  frequency: z.string().trim().max(120).optional(),
  timing: z.string().trim().max(120).optional(),
  duration: z.string().trim().max(80).optional(),
  ocrUncertain: z.boolean().optional(),
  userConfirmed: z.boolean().optional(),
});

app.patch('/api/medications/:id', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    const parsed = patchMedicationSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      res.status(400).json({ error: 'Invalid medication update payload.' });
      return;
    }
    if (Object.keys(parsed.data).length === 0) {
      res.status(400).json({ error: 'No medication fields provided to update.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const [existing] = await db
      .select()
      .from(medications)
      .where(and(eq(medications.id, id), eq(medications.userId, user.id)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: 'Medication not found.' });
      return;
    }

    const updates: Partial<typeof medications.$inferInsert> = {};
    // Perform external RxNorm normalization before opening the DB transaction
    if (parsed.data.rawName && parsed.data.rawName !== existing.rawName) {
      const norm = await normalizeMedication(parsed.data.rawName);
      updates.rawName = parsed.data.rawName;
      updates.normalizedName = norm.normalizedName;
      updates.genericName = norm.genericName;
      updates.brandName = norm.brandName;
      updates.activeIngredient = norm.activeIngredientDisplay;
      updates.rxCui = norm.rxCui;
      updates.sourceRef = norm.sourceRef;
    }
    if (parsed.data.strength !== undefined) updates.strength = parsed.data.strength;
    if (parsed.data.frequency !== undefined) updates.frequency = parsed.data.frequency;
    if (parsed.data.timing !== undefined) updates.timing = parsed.data.timing;
    if (parsed.data.duration !== undefined) updates.duration = parsed.data.duration;
    if (parsed.data.ocrUncertain !== undefined) updates.ocrUncertain = parsed.data.ocrUncertain;
    if (parsed.data.userConfirmed !== undefined) updates.userConfirmed = parsed.data.userConfirmed;

    if (Object.keys(updates).length === 0) {
      res.json({ medication: existing });
      return;
    }

    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(medications)
        .set(updates)
        .where(and(eq(medications.id, id), eq(medications.userId, user.id)))
        .returning();

      if (!row) {
        return null;
      }

      await recomputeFlagsForPrescription(row.prescriptionId, user.id, tx);
      return row;
    });

    if (!updated) {
      res.status(404).json({ error: 'Medication not found.' });
      return;
    }

    res.json({ medication: updated });
  } catch (err) {
    sendServerError(res, 'PATCH /api/medications/:id', err);
  }
});

// ---------- Professional Review ----------

const reviewFlagSchema = z.object({
  reviewStatus: z.enum(['pending', 'reviewed', 'unresolved']),
  reviewerNote: z.string().trim().max(1000).optional(),
});

app.patch('/api/flags/:id/review', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    const parsed = reviewFlagSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      res.status(400).json({ error: 'Invalid review payload.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    if (user.role !== 'doctor' && user.role !== 'pharmacist') {
      res.status(403).json({
        error: 'Only verified doctor or pharmacist accounts may review safety flags.',
      });
      return;
    }

    const result = await db.transaction(async (tx) => {
      const flagUpdates: Partial<typeof safetyFlags.$inferInsert> = {
        reviewStatus: parsed.data.reviewStatus,
        reviewedByEmail: user.email,
        reviewedAt: new Date(),
      };
      if (parsed.data.reviewerNote !== undefined) {
        flagUpdates.reviewerNote = parsed.data.reviewerNote;
      }

      const [updated] = await tx
        .update(safetyFlags)
        .set(flagUpdates)
        .where(and(eq(safetyFlags.id, id), eq(safetyFlags.userId, user.id)))
        .returning();

      if (!updated) {
        return null;
      }

      const siblingFlags = await tx
        .select()
        .from(safetyFlags)
        .where(and(eq(safetyFlags.prescriptionId, updated.prescriptionId), eq(safetyFlags.userId, user.id)));

      const newRxStatus = derivePrescriptionStatusFromFlags(siblingFlags);
      await tx
        .update(prescriptions)
        .set({ status: newRxStatus })
        .where(and(eq(prescriptions.id, updated.prescriptionId), eq(prescriptions.userId, user.id)));

      return { flag: updated, prescriptionStatus: newRxStatus };
    });

    if (!result) {
      res.status(404).json({ error: 'Safety flag not found.' });
      return;
    }

    res.json(result);
  } catch (err) {
    sendServerError(res, 'PATCH /api/flags/:id/review', err);
  }
});

// ---------- Medication Schedules & Dose Logs ----------

app.get('/api/schedules', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const [schedRows, logRows] = await Promise.all([
      db.select().from(schedules).where(eq(schedules.userId, user.id)).orderBy(schedules.timeOfDay),
      db.select().from(doseLogs).where(eq(doseLogs.userId, user.id)),
    ]);

    const today = getDateIso(0);
    const weekDates = Array.from({ length: 7 }, (_, i) => getDateIso(i - 6));

    const enriched = schedRows.map((s) => {
      const weekLogs: Record<string, string> = {};
      for (const wd of weekDates) {
        const hit = logRows.find((l) => l.scheduleId === s.id && l.logDate === wd);
        weekLogs[wd] = hit?.status || 'pending';
      }
      return {
        ...s,
        todayStatus: weekLogs[today] || 'pending',
        weekLogs,
      };
    });

    res.json({ schedules: enriched, weekDates });
  } catch (err) {
    sendServerError(res, 'GET /api/schedules', err);
  }
});

const createScheduleSchema = z.object({
  medicationId: z.number().int().positive().max(2_147_483_647).nullable().optional(),
  medicineName: z.string().trim().min(1).max(150),
  strength: z.string().trim().max(80).default(''),
  timeOfDay: z.string().refine(isValidTimeOfDay, { message: 'Invalid HH:MM time.' }),
  daysOfWeek: z.array(z.enum(VALID_WEEKDAYS)).min(1).max(7).default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
  instructions: z.string().trim().max(300).default(''),
});

app.post('/api/schedules', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = createScheduleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete the medicine name and valid HH:MM reminder time.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    if (parsed.data.medicationId !== undefined && parsed.data.medicationId !== null) {
      const [ownedMed] = await db
        .select({ id: medications.id })
        .from(medications)
        .where(and(eq(medications.id, parsed.data.medicationId), eq(medications.userId, user.id)))
        .limit(1);
      if (!ownedMed) {
        res.status(404).json({ error: 'Medication not found.' });
        return;
      }
    }

    const [created] = await db
      .insert(schedules)
      .values({
        medicationId: parsed.data.medicationId ?? null,
        userId: user.id,
        medicineName: parsed.data.medicineName,
        strength: parsed.data.strength,
        timeOfDay: parsed.data.timeOfDay,
        daysOfWeek: parsed.data.daysOfWeek,
        instructions: parsed.data.instructions,
        active: true,
      })
      .returning();

    res.status(201).json({ schedule: created });
  } catch (err) {
    sendServerError(res, 'POST /api/schedules', err);
  }
});

const patchScheduleSchema = z.object({
  timeOfDay: z.string().refine(isValidTimeOfDay, { message: 'Invalid HH:MM time.' }).optional(),
  instructions: z.string().trim().max(300).optional(),
  active: z.boolean().optional(),
});

app.patch('/api/schedules/:id', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    const parsed = patchScheduleSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      res.status(400).json({ error: 'Invalid schedule update.' });
      return;
    }
    if (Object.keys(parsed.data).length === 0) {
      res.status(400).json({ error: 'No schedule fields provided to update.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const [updated] = await db
      .update(schedules)
      .set(parsed.data)
      .where(and(eq(schedules.id, id), eq(schedules.userId, user.id)))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Schedule not found.' });
      return;
    }
    res.json({ schedule: updated });
  } catch (err) {
    sendServerError(res, 'PATCH /api/schedules/:id', err);
  }
});

app.delete('/api/schedules/:id', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    if (id === null) {
      res.status(400).json({ error: 'Invalid schedule ID.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const deleted = await db
      .delete(schedules)
      .where(and(eq(schedules.id, id), eq(schedules.userId, user.id)))
      .returning({ id: schedules.id });
    if (!deleted.length) {
      res.status(404).json({ error: 'Schedule not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    sendServerError(res, 'DELETE /api/schedules/:id', err);
  }
});

const doseLogSchema = z.object({
  logDate: z.string().refine(isValidIsoDate, { message: 'Invalid calendar date.' }),
  status: z.enum(['taken', 'skipped', 'pending']),
});

app.post('/api/schedules/:id/log', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const scheduleId = parsePositiveIntId(String(req.params.id));
    const parsed = doseLogSchema.safeParse(req.body);
    if (scheduleId === null || !parsed.success) {
      res.status(400).json({ error: 'Invalid dose log entry.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const [sched] = await db
      .select()
      .from(schedules)
      .where(and(eq(schedules.id, scheduleId), eq(schedules.userId, user.id)))
      .limit(1);
    if (!sched) {
      res.status(404).json({ error: 'Schedule not found.' });
      return;
    }

    const [log] = await db
      .insert(doseLogs)
      .values({
        scheduleId,
        userId: user.id,
        logDate: parsed.data.logDate,
        status: parsed.data.status,
      })
      .onConflictDoUpdate({
        target: [doseLogs.scheduleId, doseLogs.userId, doseLogs.logDate],
        set: { status: parsed.data.status, updatedAt: new Date() },
        setWhere: eq(doseLogs.userId, user.id),
      })
      .returning();

    res.json({ log });
  } catch (err) {
    sendServerError(res, 'POST /api/schedules/:id/log', err);
  }
});

// ---------- Medication Explainer (RAG + Gemini English/Urdu) ----------

app.get('/api/explainer/history', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const rows = await db
      .select()
      .from(explanationHistory)
      .where(eq(explanationHistory.userId, user.id))
      .orderBy(desc(explanationHistory.createdAt))
      .limit(20);
    res.json({ history: rows });
  } catch (err) {
    sendServerError(res, 'GET /api/explainer/history', err);
  }
});

const explainSchema = z.object({
  medicineName: z.string().trim().min(1).max(150),
  language: z.enum(['en', 'ur']).default('en'),
  question: z.string().trim().max(400).default(''),
});

app.post('/api/explainer/explain', requireAuth, geminiExplainLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = explainSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid medicine name.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const { referenceContext, sources } = await retrieveMedicationContext(parsed.data.medicineName);
    const explained = await generateGroundedExplanation({
      medicineName: parsed.data.medicineName,
      language: parsed.data.language,
      question: parsed.data.question,
      referenceContext,
    });

    const [saved] = await db
      .insert(explanationHistory)
      .values({
        userId: user.id,
        medicineName: parsed.data.medicineName,
        language: parsed.data.language,
        question: parsed.data.question,
        purpose: explained.purpose,
        sideEffects: explained.sideEffects,
        precautions: explained.precautions,
        storage: explained.storage,
        sources,
      })
      .returning();

    res.status(201).json({ explanation: saved });
  } catch (err) {
    sendServerError(res, 'POST /api/explainer/explain', err);
  }
});

// ---------- Safety Reports ----------

app.get('/api/reports', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const rows = await db
      .select()
      .from(safetyReports)
      .where(eq(safetyReports.userId, user.id))
      .orderBy(desc(safetyReports.createdAt));
    res.json({ reports: rows });
  } catch (err) {
    sendServerError(res, 'GET /api/reports', err);
  }
});

const createReportSchema = z.object({
  prescriptionId: z.number().int().positive().max(2_147_483_647),
});

app.post('/api/reports', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Select a valid prescription to generate a report.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const [rx] = await db
      .select()
      .from(prescriptions)
      .where(and(eq(prescriptions.id, parsed.data.prescriptionId), eq(prescriptions.userId, user.id)))
      .limit(1);
    if (!rx) {
      res.status(404).json({ error: 'Prescription not found.' });
      return;
    }

    const [meds, flags] = await Promise.all([
      db
        .select()
        .from(medications)
        .where(and(eq(medications.prescriptionId, rx.id), eq(medications.userId, user.id))),
      db
        .select()
        .from(safetyFlags)
        .where(and(eq(safetyFlags.prescriptionId, rx.id), eq(safetyFlags.userId, user.id))),
    ]);

    const reviewStatus =
      flags.length > 0 && flags.every((f) => f.reviewStatus === 'reviewed')
        ? 'reviewed'
        : flags.some((f) => f.reviewStatus === 'unresolved')
          ? 'unresolved'
          : 'pending';

    const reportMeds = meds.map((m) => {
      const cov = getStoredMedIngredientCoverage(m);
      const matchConfidence: 'confirmed' | 'uncertain' = cov.productIdentified
        ? 'confirmed'
        : 'uncertain';
      return {
        name: m.rawName,
        genericName: m.genericName,
        activeIngredient: m.activeIngredient,
        rxCui: m.rxCui,
        strength: m.strength,
        frequency: m.frequency,
        ocrUncertain: m.ocrUncertain,
        sourceRef: m.sourceRef,
        interactionRuleCovered: cov.interactionRuleCovered,
        matchConfidence,
        productIdentified: cov.productIdentified,
        ingredientsIdentified: cov.ingredientsIdentified,
        ingredientCoverageStatus: cov.ingredientCoverageStatus,
      };
    });

    const coverage = computeSafetyCoverage(
      reportMeds.map((m) => ({
        rawName: m.name,
        rxCui: m.rxCui,
        matchConfidence: m.matchConfidence,
        interactionRuleCovered: m.interactionRuleCovered,
        ingredientsIdentified: m.ingredientsIdentified,
        ingredientCoverageStatus: m.ingredientCoverageStatus,
      })),
    );

    const coverageSummaryNote =
      coverage.status === 'complete_coverage'
        ? `All ${meds.length} medicine(s) matched the curated ${coverage.ruleSetSize.curatedDrugs}-drug / ${coverage.ruleSetSize.interactionRules}-rule registry.`
        : `Incomplete screening coverage: ${coverage.ruleCoveredCount} of ${meds.length} medicine(s) covered by the curated ${coverage.ruleSetSize.curatedDrugs}-drug / ${coverage.ruleSetSize.interactionRules}-rule interaction engine.`;

    const [created] = await db
      .insert(safetyReports)
      .values({
        prescriptionId: rx.id,
        userId: user.id,
        title: `Medication Safety Report — ${rx.patientLabel}`,
        summary: `Identified ${meds.length} medicine(s) and ${flags.length} safety finding(s). ${coverageSummaryNote} Professional review status: ${reviewStatus}.`,
        medicineCount: meds.length,
        flagCount: flags.length,
        reviewStatus,
        snapshotJson: {
          patientLabel: rx.patientLabel,
          prescriberName: rx.prescriberName,
          issuedDate: rx.issuedDate,
          generatedAt: new Date().toISOString(),
          isDemo: rx.isDemo,
          coverage,
          medicines: reportMeds,
          flags: flags.map((f) => ({
            type: f.flagType,
            severity: f.severity,
            title: f.title,
            description: f.description,
            evidence: f.evidenceSummary,
            sourceRef: f.sourceRef,
            reviewStatus: f.reviewStatus,
            reviewerNote: f.reviewerNote,
            isConfirmedEvidence: f.isConfirmedEvidence,
          })),
        },
      })
      .returning();

    res.status(201).json({ report: created });
  } catch (err) {
    sendServerError(res, 'POST /api/reports', err);
  }
});

app.delete('/api/reports/:id', requireAuth, authGeneralLimiter, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveIntId(String(req.params.id));
    if (id === null) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }
    const user = await getOrCreateUser(req.user!.uid, req.user!.email || '');
    const deleted = await db
      .delete(safetyReports)
      .where(and(eq(safetyReports.id, id), eq(safetyReports.userId, user.id)))
      .returning({ id: safetyReports.id });
    if (!deleted.length) {
      res.status(404).json({ error: 'Safety report not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    sendServerError(res, 'DELETE /api/reports/:id', err);
  }
});

// Consistent JSON 404 for unknown API endpoints
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Consistent JSON error handling for malformed JSON or oversized payloads
app.use(
  (
    err: { status?: number; type?: string; message?: string },
    req: Request,
    res: Response,
    _next: express.NextFunction,
  ) => {
    if (err?.type === 'entity.too.large') {
      const isScanRoute = req.path === '/api/prescriptions/scan' && req.method === 'POST';
      res.status(413).json({
        error: isScanRoute
          ? 'Uploaded file exceeds the 10 MB limit.'
          : 'Request payload exceeds the maximum allowed size (512 KB).',
      });
      return;
    }
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    console.error('[Express Error]', err);
    res.status(err?.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      error: 'Something went wrong while processing your request.',
    });
  },
);

// ---------- Vite Middleware / Static Serving ----------

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediGuard AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});

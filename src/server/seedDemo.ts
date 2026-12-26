import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  doseLogs,
  explanationHistory,
  medications,
  prescriptions,
  safetyFlags,
  safetyReports,
  schedules,
  users,
} from '../db/schema.ts';
import { normalizeMedication, runDeterministicSafetyChecks } from './safetyEngine.ts';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDateOffsetIso(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export async function seedSyntheticDemoForUser(userId: number): Promise<void> {
  // Synthetic Case 1: Cardiology + Pain Relief (shows Warfarin + Ibuprofen interaction AND duplicate Acetaminophen/paracetamol!)
  const rx1MedsInput = [
    { rawName: 'Warfarin', strength: '5 mg', dosageForm: 'Tablet', frequency: 'Once daily', timing: 'Evening', duration: '30 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Brufen (Ibuprofen)', strength: '400 mg', dosageForm: 'Tablet', frequency: 'Twice daily', timing: 'After meals', duration: '5 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Panadol Extra', strength: '500 mg / 65 mg', dosageForm: 'Tablet', frequency: 'As needed', timing: 'Max 3 times/day', duration: '5 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Tylenol (Acetaminophen)', strength: '500 mg', dosageForm: 'Caplet', frequency: 'Twice daily', timing: 'Morning & Night', duration: '7 days', ocrUncertain: true, uncertaintyNote: 'Handwritten strength appeared smudged near "500 mg"; confirm original slip before dispensing.', userConfirmed: false },
  ];

  // Synthetic Case 2: Cardiometabolic Chronic Care (shows Lisinopril + Metformin + Clopidogrel + Omeprazole)
  const rx2MedsInput = [
    { rawName: 'Metformin', strength: '500 mg', dosageForm: 'Tablet', frequency: 'Twice daily', timing: 'With breakfast & dinner', duration: '90 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Lisinopril', strength: '10 mg', dosageForm: 'Tablet', frequency: 'Once daily', timing: 'Morning', duration: '90 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Clopidogrel', strength: '75 mg', dosageForm: 'Tablet', frequency: 'Once daily', timing: 'Morning', duration: '90 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
    { rawName: 'Omeprazole (Risek)', strength: '20 mg', dosageForm: 'Capsule', frequency: 'Once daily', timing: 'Before breakfast', duration: '30 days', ocrUncertain: false, uncertaintyNote: '', userConfirmed: true },
  ];

  // Complete all external RxNorm/reference normalization BEFORE opening a DB transaction
  const rx1Normalized: Array<{
    input: (typeof rx1MedsInput)[number];
    norm: Awaited<ReturnType<typeof normalizeMedication>>;
  }> = [];
  for (const m of rx1MedsInput) {
    const norm = await normalizeMedication(m.rawName);
    rx1Normalized.push({ input: m, norm });
  }
  const rx2Normalized: Array<{
    input: (typeof rx2MedsInput)[number];
    norm: Awaited<ReturnType<typeof normalizeMedication>>;
  }> = [];
  for (const m of rx2MedsInput) {
    const norm = await normalizeMedication(m.rawName);
    rx2Normalized.push({ input: m, norm });
  }

  const today = getTodayIso();

  await db.transaction(async (tx) => {
    const [rx1] = await tx
      .insert(prescriptions)
      .values({
        userId,
        patientLabel: 'Demo Case A — Cardiology Follow-Up (Synthetic)',
        sourceFileName: 'synthetic_rx_cardiology_01.pdf',
        fileMimeType: 'application/pdf',
        prescriberName: 'Dr. Hina Siddiqui, MD (Synthetic)',
        issuedDate: getDateOffsetIso(-3),
        status: 'flagged',
        ocrConfidence: 91,
        rawSummary: 'Synthetic demonstration prescription illustrating a major anticoagulant-NSAID interaction, duplicate acetaminophen/paracetamol ingredient, and one handwritten item flagged for verification.',
        isDemo: true,
      })
      .returning();

    const insertedRx1Meds = [];
    for (const { input: m, norm } of rx1Normalized) {
      const [row] = await tx
        .insert(medications)
        .values({
          prescriptionId: rx1.id,
          userId,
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
      insertedRx1Meds.push(row);
    }

    const rx1Flags = runDeterministicSafetyChecks(insertedRx1Meds);
    for (const f of rx1Flags) {
      await tx.insert(safetyFlags).values({
        prescriptionId: rx1.id,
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
        reviewStatus: 'pending',
      });
    }

    const [rx2] = await tx
      .insert(prescriptions)
      .values({
        userId,
        patientLabel: 'Demo Case B — Chronic Care Clinic (Synthetic)',
        sourceFileName: 'synthetic_rx_chronic_02.jpg',
        fileMimeType: 'image/jpeg',
        prescriberName: 'Dr. Omar Farooq, FCPS (Synthetic)',
        issuedDate: getDateOffsetIso(-9),
        status: 'confirmed',
        ocrConfidence: 96,
        rawSummary: 'Synthetic demonstration prescription for cardiometabolic management showing CYP2C19 interaction screening between Clopidogrel and Omeprazole.',
        isDemo: true,
      })
      .returning();

    const insertedRx2Meds = [];
    for (const { input: m, norm } of rx2Normalized) {
      const [row] = await tx
        .insert(medications)
        .values({
          prescriptionId: rx2.id,
          userId,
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
      insertedRx2Meds.push(row);
    }

    const rx2Flags = runDeterministicSafetyChecks(insertedRx2Meds);
    for (const f of rx2Flags) {
      await tx.insert(safetyFlags).values({
        prescriptionId: rx2.id,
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
        reviewStatus: 'pending',
      });
    }

    // Create realistic active medication schedules + past 6 days logs
    const schedItems = [
      { med: insertedRx2Meds[3], timeOfDay: '07:30', instructions: 'Before breakfast with water (per Rx)' },
      { med: insertedRx2Meds[0], timeOfDay: '08:00', instructions: 'With breakfast meal (per Rx)' },
      { med: insertedRx2Meds[1], timeOfDay: '08:30', instructions: 'Morning dose (per Rx)' },
      { med: insertedRx1Meds[0], timeOfDay: '18:00', instructions: 'Same time every evening (per Rx)' },
      { med: insertedRx2Meds[0], timeOfDay: '20:00', instructions: 'With dinner meal (per Rx)' },
    ];

    for (let idx = 0; idx < schedItems.length; idx++) {
      const s = schedItems[idx];
      const [createdSched] = await tx
        .insert(schedules)
        .values({
          medicationId: s.med.id,
          userId,
          medicineName: s.med.normalizedName || s.med.rawName,
          strength: s.med.strength,
          timeOfDay: s.timeOfDay,
          daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          instructions: s.instructions,
          active: true,
        })
        .returning();

      // Past 5 days logs for adherence chart
      for (let d = -5; d <= 0; d++) {
        const logDate = getDateOffsetIso(d);
        const status =
          d === 0
            ? idx < 2
              ? 'taken'
              : 'pending'
            : (d + idx) % 7 === 0
              ? 'skipped'
              : 'taken';
        await tx.insert(doseLogs).values({
          scheduleId: createdSched.id,
          userId,
          logDate: d === 0 ? today : logDate,
          status,
        });
      }
    }

    // Create initial sample report snapshot
    await tx.insert(safetyReports).values({
      prescriptionId: rx1.id,
      userId,
      title: 'Medication Safety Report — Demo Case A (Synthetic)',
      summary: `Identified ${insertedRx1Meds.length} medicines and ${rx1Flags.length} safety flags requiring clinical verification.`,
      medicineCount: insertedRx1Meds.length,
      flagCount: rx1Flags.length,
      reviewStatus: 'pending',
      snapshotJson: {
        patientLabel: rx1.patientLabel,
        prescriberName: rx1.prescriberName,
        issuedDate: rx1.issuedDate,
        generatedAt: new Date().toISOString(),
        isDemo: true,
        medicines: insertedRx1Meds.map((m) => ({
          name: m.rawName,
          genericName: m.genericName,
          activeIngredient: m.activeIngredient,
          rxCui: m.rxCui,
          strength: m.strength,
          frequency: m.frequency,
          ocrUncertain: m.ocrUncertain,
        })),
        flags: rx1Flags.map((f) => ({
          type: f.flagType,
          severity: f.severity,
          title: f.title,
          description: f.description,
          evidence: f.evidenceSummary,
          sourceRef: f.sourceRef,
          reviewStatus: 'pending',
          reviewerNote: '',
          isConfirmedEvidence: f.isConfirmedEvidence,
        })),
      },
    });

    // Sample saved explanation (English)
    await tx.insert(explanationHistory).values({
      userId,
      medicineName: 'Metformin',
      language: 'en',
      question: 'Why should Metformin be taken with meals?',
      purpose: 'Metformin helps lower blood sugar levels in adults with type 2 diabetes by improving how the body responds to insulin and lowering excess sugar produced by the liver.',
      sideEffects: 'Common side effects include mild nausea, stomach upset, metallic taste, or loose stools—especially when beginning treatment. Taking it with meals helps ease stomach discomfort.',
      precautions: 'Periodic kidney function monitoring is standard. Let your clinician know before imaging scans using iodinated contrast dye, and avoid excessive alcohol intake. Never change your dose without medical guidance.',
      storage: 'Store at room temperature (20°C–25°C) in a tightly closed, moisture-free container away from heat.',
      sources: [
        {
          name: 'DailyMed / FDA Metformin Labeling',
          url: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=metformin',
          note: 'Official US FDA Structured Product Label',
        },
      ],
    });

    await tx
      .update(users)
      .set({ demoSeeded: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  });
}

import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  role: text('role').notNull().default('patient'), // 'patient' | 'doctor' | 'pharmacist'
  preferredLanguage: text('preferred_language').notNull().default('en'), // 'en' | 'ur'
  demoSeeded: boolean('demo_seeded').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const prescriptions = pgTable('prescriptions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  patientLabel: text('patient_label').notNull().default('Self'),
  sourceFileName: text('source_file_name').notNull().default('Manual entry'),
  fileMimeType: text('file_mime_type').notNull().default('text/plain'),
  prescriberName: text('prescriber_name').notNull().default(''),
  issuedDate: text('issued_date').notNull().default(''),
  status: text('status').notNull().default('draft'), // 'draft' | 'confirmed' | 'reviewed' | 'flagged'
  ocrConfidence: integer('ocr_confidence').notNull().default(100),
  rawSummary: text('raw_summary').notNull().default(''),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('prescriptions_user_created_at_idx').on(table.userId, table.createdAt),
]);

export const medications = pgTable('medications', {
  id: serial('id').primaryKey(),
  prescriptionId: integer('prescription_id')
    .references(() => prescriptions.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  rawName: text('raw_name').notNull(),
  normalizedName: text('normalized_name').notNull().default(''),
  genericName: text('generic_name').notNull().default(''),
  brandName: text('brand_name').notNull().default(''),
  activeIngredient: text('active_ingredient').notNull().default(''),
  rxCui: text('rxcui').notNull().default(''),
  strength: text('strength').notNull().default(''),
  dosageForm: text('dosage_form').notNull().default(''),
  frequency: text('frequency').notNull().default(''),
  timing: text('timing').notNull().default(''),
  duration: text('duration').notNull().default(''),
  ocrUncertain: boolean('ocr_uncertain').notNull().default(false),
  uncertaintyNote: text('uncertainty_note').notNull().default(''),
  userConfirmed: boolean('user_confirmed').notNull().default(false),
  sourceRef: text('source_ref').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('medications_prescription_id_idx').on(table.prescriptionId),
  index('medications_user_id_idx').on(table.userId),
]);

export const safetyFlags = pgTable('safety_flags', {
  id: serial('id').primaryKey(),
  prescriptionId: integer('prescription_id')
    .references(() => prescriptions.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  flagType: text('flag_type').notNull(), // 'duplicate_ingredient' | 'drug_interaction' | 'uncertain_ocr' | 'contraindication'
  severity: text('severity').notNull(), // 'high' | 'moderate' | 'low' | 'info'
  title: text('title').notNull(),
  description: text('description').notNull(),
  involvedMeds: jsonb('involved_meds').$type<string[]>().notNull().default([]),
  evidenceSummary: text('evidence_summary').notNull().default(''),
  sourceRef: text('source_ref').notNull().default(''),
  sourceUrl: text('source_url').notNull().default(''),
  isConfirmedEvidence: boolean('is_confirmed_evidence').notNull().default(true),
  reviewStatus: text('review_status').notNull().default('pending'), // 'pending' | 'reviewed' | 'unresolved'
  reviewerNote: text('reviewer_note').notNull().default(''),
  reviewedByEmail: text('reviewed_by_email').notNull().default(''),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('safety_flags_prescription_id_idx').on(table.prescriptionId),
  index('safety_flags_user_id_idx').on(table.userId),
]);

export const schedules = pgTable('schedules', {
  id: serial('id').primaryKey(),
  medicationId: integer('medication_id').references(() => medications.id, {
    onDelete: 'set null',
  }),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  medicineName: text('medicine_name').notNull(),
  strength: text('strength').notNull().default(''),
  timeOfDay: text('time_of_day').notNull(), // e.g. '08:00'
  daysOfWeek: jsonb('days_of_week').$type<string[]>().notNull().default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
  instructions: text('instructions').notNull().default(''),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('schedules_user_id_idx').on(table.userId),
  index('schedules_medication_id_idx').on(table.medicationId),
]);

export const doseLogs = pgTable('dose_logs', {
  id: serial('id').primaryKey(),
  scheduleId: integer('schedule_id')
    .references(() => schedules.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  logDate: text('log_date').notNull(), // YYYY-MM-DD
  status: text('status').notNull().default('pending'), // 'taken' | 'skipped' | 'pending'
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('dose_logs_schedule_user_date_uidx').on(table.scheduleId, table.userId, table.logDate),
  index('dose_logs_user_log_date_idx').on(table.userId, table.logDate),
]);

export const safetyReports = pgTable('safety_reports', {
  id: serial('id').primaryKey(),
  prescriptionId: integer('prescription_id').references(() => prescriptions.id, {
    onDelete: 'set null',
  }),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull().default(''),
  medicineCount: integer('medicine_count').notNull().default(0),
  flagCount: integer('flag_count').notNull().default(0),
  reviewStatus: text('review_status').notNull().default('pending'),
  snapshotJson: jsonb('snapshot_json').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('safety_reports_user_created_at_idx').on(table.userId, table.createdAt),
  index('safety_reports_prescription_id_idx').on(table.prescriptionId),
]);

export const explanationHistory = pgTable('explanation_history', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  medicineName: text('medicine_name').notNull(),
  language: text('language').notNull().default('en'), // 'en' | 'ur'
  question: text('question').notNull().default(''),
  purpose: text('purpose').notNull(),
  sideEffects: text('side_effects').notNull(),
  precautions: text('precautions').notNull(),
  storage: text('storage').notNull(),
  sources: jsonb('sources').$type<Array<{ name: string; url: string; note: string }>>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('explanation_history_user_created_at_idx').on(table.userId, table.createdAt),
]);

export const drugReference = pgTable('drug_reference', {
  id: serial('id').primaryKey(),
  rxCui: text('rxcui').notNull().unique(),
  genericName: text('generic_name').notNull(),
  drugClass: text('drug_class').notNull(),
  activeIngredients: jsonb('active_ingredients').$type<string[]>().notNull().default([]),
  commonBrands: jsonb('common_brands').$type<string[]>().notNull().default([]),
  aliases: jsonb('aliases').$type<string[]>().notNull().default([]),
  sourceRef: text('source_ref').notNull(),
  sourceUrl: text('source_url').notNull(),
  summaryPurpose: text('summary_purpose').notNull(),
  commonSideEffects: text('common_side_effects').notNull(),
  precautions: text('precautions').notNull(),
  storage: text('storage').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

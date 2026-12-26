export type UserRole = 'patient' | 'doctor' | 'pharmacist';
export type AppLanguage = 'en' | 'ur';
export type SeverityLevel = 'high' | 'moderate' | 'low' | 'info';
export type ReviewStatus = 'pending' | 'reviewed' | 'unresolved';
export type DoseStatus = 'taken' | 'skipped' | 'pending';

export type PageRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'scanner'
  | 'analysis'
  | 'interactions'
  | 'explainer'
  | 'reminders'
  | 'clinician'
  | 'reports'
  | 'settings'
  | 'about';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: AppLanguage;
  demoSeeded: boolean;
}

export interface MedicationItem {
  id: number;
  prescriptionId: number;
  rawName: string;
  normalizedName: string;
  genericName: string;
  brandName: string;
  activeIngredient: string;
  rxCui: string;
  strength: string;
  dosageForm: string;
  frequency: string;
  timing: string;
  duration: string;
  ocrUncertain: boolean;
  uncertaintyNote: string;
  userConfirmed: boolean;
  sourceRef: string;
}

export interface SafetyFlagItem {
  id: number;
  prescriptionId: number;
  flagType: 'duplicate_ingredient' | 'drug_interaction' | 'uncertain_ocr' | 'contraindication';
  severity: SeverityLevel;
  title: string;
  description: string;
  involvedMeds: string[];
  evidenceSummary: string;
  sourceRef: string;
  sourceUrl: string;
  isConfirmedEvidence: boolean;
  reviewStatus: ReviewStatus;
  reviewerNote: string;
  reviewedByEmail: string;
  reviewedAt: string | null;
  createdAt: string;
}

export interface PrescriptionRecord {
  id: number;
  patientLabel: string;
  sourceFileName: string;
  fileMimeType: string;
  prescriberName: string;
  issuedDate: string;
  status: 'draft' | 'confirmed' | 'reviewed' | 'flagged';
  ocrConfidence: number;
  rawSummary: string;
  isDemo: boolean;
  createdAt: string;
  medications: MedicationItem[];
  safetyFlags: SafetyFlagItem[];
}

export interface ScheduleItem {
  id: number;
  medicationId: number | null;
  medicineName: string;
  strength: string;
  timeOfDay: string;
  daysOfWeek: string[];
  instructions: string;
  active: boolean;
  todayStatus: DoseStatus;
  weekLogs: Record<string, DoseStatus>;
}

export interface SafetyReportRecord {
  id: number;
  prescriptionId: number | null;
  title: string;
  summary: string;
  medicineCount: number;
  flagCount: number;
  reviewStatus: string;
  snapshotJson: {
    patientLabel?: string;
    prescriberName?: string;
    issuedDate?: string;
    generatedAt?: string;
    isDemo?: boolean;
    coverage?: SafetyCoverageSummary;
    medicines?: Array<{
      name: string;
      genericName: string;
      activeIngredient: string;
      rxCui: string;
      strength: string;
      frequency: string;
      ocrUncertain: boolean;
      sourceRef?: string;
      interactionRuleCovered?: boolean;
      matchConfidence?: 'confirmed' | 'uncertain';
      productIdentified?: boolean;
      ingredientsIdentified?: boolean;
      ingredientCoverageStatus?: 'full' | 'partial' | 'none';
      coveredIngredients?: string[];
      uncoveredIngredients?: string[];
    }>;
    flags?: Array<{
      type: string;
      severity: string;
      title: string;
      description: string;
      evidence: string;
      sourceRef: string;
      reviewStatus: string;
      reviewerNote: string;
      isConfirmedEvidence: boolean;
    }>;
  };
  createdAt: string;
}

export interface ExplanationRecord {
  id: number;
  medicineName: string;
  language: AppLanguage;
  question: string;
  purpose: string;
  sideEffects: string;
  precautions: string;
  storage: string;
  sources: Array<{ name: string; url: string; note: string }>;
  createdAt: string;
}

export interface ExtractedOcrMedication {
  rawName: string;
  strength: string;
  dosageForm: string;
  frequency: string;
  timing: string;
  duration: string;
  confidence?: number;
  ocrUncertain: boolean;
  uncertaintyNote: string;
}

export interface DrugReferenceItem {
  rxCui: string;
  genericName: string;
  drugClass: string;
  activeIngredients: string[];
  commonBrands: string[];
  sourceRef: string;
  sourceUrl: string;
  summaryPurpose: string;
  commonSideEffects: string;
  precautions: string;
  storage: string;
}

export interface SafetyCoverageSummary {
  totalChecked: number;
  verifiedCount: number;
  unverifiedCount: number;
  unverifiedMeds: string[];
  identifiedCount: number;
  unidentifiedCount: number;
  unidentifiedMeds: string[];
  identificationStatus: 'complete' | 'partial' | 'none';
  ingredientsIdentifiedCount?: number;
  ingredientsUnidentifiedCount?: number;
  ingredientsUnidentifiedMeds?: string[];
  ingredientIdentificationStatus?: 'complete' | 'partial' | 'none';
  partialRuleCoveredCount?: number;
  partialRuleCoveredMeds?: string[];
  ruleCoveredCount: number;
  ruleUncoveredCount: number;
  ruleUncoveredMeds: string[];
  interactionCoverageStatus: 'complete_rules' | 'partial_rules' | 'no_rules';
  ruleSetSize: {
    curatedDrugs: number;
    interactionRules: number;
  };
  status:
    | 'complete_coverage'
    | 'limited_interaction_coverage'
    | 'partial_coverage'
    | 'no_verified_data';
  message: string;
  interactionMessage: string;
}

export interface DashboardStats {
  totalMedicines: number;
  activeSchedules: number;
  totalPrescriptions: number;
  highFlags: number;
  moderateFlags: number;
  pendingReview: number;
  adherencePercent: number;
  todayDoses: { taken: number; skipped: number; pending: number };
}

import React from 'react';
import {
  ArrowRight,
  FileCheck2,
  Languages,
  ShieldCheck,
  Stethoscope,
  CalendarClock,
  FileDown,
} from 'lucide-react';
import type { PageRoute } from '../shared/types.ts';

const HERO_IMG = '/src/assets/images/hero_mediguard_clinical_1798188070709.jpg';
const SCAN_IMG = '/src/assets/images/feature_prescription_scan_1798188071147.jpg';
const MOLECULE_IMG = '/src/assets/images/feature_molecular_safety_1798188070913.jpg';
const CLINICIAN_IMG = '/src/assets/images/avatar_clinician_review_1798188070764.jpg';

interface LandingPageProps {
  isAuthenticated: boolean;
  onNavigate: (page: PageRoute) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isAuthenticated,
  onNavigate,
}) => {
  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0B1221]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            onClick={() => onNavigate('landing')}
            className="font-display text-lg font-bold tracking-tight text-[#0B1221] whitespace-nowrap shrink-0 cursor-pointer"
          >
            MediGuard AI
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#capabilities" className="hover:text-[#0B1221] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#safety" className="hover:text-[#0B1221] transition-colors whitespace-nowrap shrink-0">
              Safety
            </a>
            <button
              onClick={() => onNavigate('interactions')}
              className="hover:text-[#0B1221] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Interactions
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="hover:text-[#0B1221] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'auth')}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0B1221] rounded-lg hover:bg-[#13203A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAuthenticated ? 'Open Dashboard' : 'Open Platform'}
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#0D9488] mb-3">
              Medication Intelligence &amp; Decision-Support Platform
            </p>
            <h1
              className="font-display font-bold tracking-tight text-[#0B1221] leading-[1.08] mb-5"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
            >
              Every Prescription. Every Medicine. A Safer Tomorrow.
            </h1>
            <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Verify handwritten and printed prescriptions, uncover duplicate active ingredients
              and evidence-backed drug interactions, and receive clear bilingual explanations in
              English and Urdu—built around clinician oversight.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigate(isAuthenticated ? 'scanner' : 'auth')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Scan a Prescription
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('interactions')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Check Drug Interactions
              </button>
            </div>
            <p className="mt-6 text-xs text-slate-500 max-w-lg leading-relaxed">
              Clinical decision-support software only. MediGuard AI does not issue prescriptions or
              recommend starting, stopping, or altering any medication without a licensed clinician.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] lg:min-h-[440px] rounded-2xl overflow-hidden bg-[#0B1221] border border-slate-200">
              <img
                src={HERO_IMG}
                alt="Modern clinical pharmacy workstation for medication verification"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1221]/80 via-[#0B1221]/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xs font-medium text-teal-200 mb-1">
                  Structured Reference Screening · RxNorm &amp; DailyMed
                </p>
                <p className="font-display text-lg font-semibold leading-snug">
                  Deterministic rules flag risks. Grounded explanations translate medical labels
                  for patients and families.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero split */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1221] tabular-nums">Rule-Based</p>
            <p className="text-sm text-slate-600 mt-1">18 core drugs · 15 curated interaction rules</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1221] tabular-nums">2 Languages</p>
            <p className="text-sm text-slate-600 mt-1">Simple English &amp; Urdu explanations</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1221] tabular-nums">RxNorm + FDA</p>
            <p className="text-sm text-slate-600 mt-1">Live public drug nomenclature &amp; labels</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1221] tabular-nums">3 Roles</p>
            <p className="text-sm text-slate-600 mt-1">Patient, Doctor, &amp; Pharmacist workflows</p>
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Bento */}
      <section id="capabilities" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#2563EB] mb-2">Core Capabilities</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1221]">
              Built from prescription intake to pharmacist sign-off
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Wide Card 1: Prescription Scanner */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden flex flex-col">
              <div className="p-7 flex-1">
                <p className="text-xs font-medium text-slate-500 mb-2">01. Intake &amp; Verification</p>
                <h3 className="font-display text-xl font-bold text-[#0B1221] mb-2">
                  Smart Prescription Scanner
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                  Upload prescription photos or PDFs. Uncertain handwriting or smudged dosages are
                  explicitly highlighted for human confirmation—MediGuard AI never guesses an
                  unreadable medicine name.
                </p>
              </div>
              <div className="h-56 w-full overflow-hidden border-t border-slate-200 bg-slate-100">
                <img
                  src={SCAN_IMG}
                  alt="Overhead view of medical chart and smartphone scanning optics"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Narrow Card 2: Medication Intelligence Engine */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden flex flex-col">
              <div className="p-7 flex-1">
                <p className="text-xs font-medium text-slate-500 mb-2">02. Active Ingredient Engine</p>
                <h3 className="font-display text-xl font-bold text-[#0B1221] mb-2">
                  Duplicate &amp; Interaction Detection
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Maps brand names like Panadol Extra or Brufen to active ingredients, flags
                  duplicate dosing, and checks evidence-backed interactions with DailyMed citations.
                </p>
              </div>
              <div className="h-56 w-full overflow-hidden border-t border-slate-200 bg-slate-100">
                <img
                  src={MOLECULE_IMG}
                  alt="Scientific rendering of pharmaceutical active ingredient molecular structures"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Lower Row — 3 clean single-elevation modules */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-7">
              <Languages className="w-5 h-5 text-[#0D9488] mb-4" />
              <p className="text-xs font-medium text-slate-500 mb-1">03. Patient Literacy</p>
              <h3 className="font-display text-lg font-bold text-[#0B1221] mb-2">
                English &amp; Urdu Explainer
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Retrieves structured label excerpts first, then translates medicine purpose, side
                effects, precautions, and storage guidance into plain English or Urdu script.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-7">
              <CalendarClock className="w-5 h-5 text-[#2563EB] mb-4" />
              <p className="text-xs font-medium text-slate-500 mb-1">04. Daily Adherence</p>
              <h3 className="font-display text-lg font-bold text-[#0B1221] mb-2">
                Smart Medication Schedule
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Build daily and weekly reminders from confirmed instructions and log taken,
                skipped, or pending doses without ever altering prescribed strengths.
              </p>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-7">
              <FileDown className="w-5 h-5 text-[#0B1221] mb-4" />
              <p className="text-xs font-medium text-slate-500 mb-1">05. Clinical Handoff</p>
              <h3 className="font-display text-lg font-bold text-[#0B1221] mb-2">
                Downloadable Safety Reports
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Export structured PDF summaries containing identified medicines, active ingredients,
                interaction evidence, uncertain findings, and clinician review notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Architecture & Clinician Oversight */}
      <section id="safety" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#0D9488] mb-2">Safety Architecture</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1221] mb-4">
              AI assists language understanding—never clinical safety decisions
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-8">
              Every safety flag in MediGuard AI originates from deterministic ingredient matching
              and structured interaction rules referencing RxNorm and FDA DailyMed product labels.
              Language models are restricted to OCR transcription and reference-grounded patient
              explanations.
            </p>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              <div className="py-4 flex items-start gap-4">
                <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1221]">
                    Confirmed matches vs. uncertain OCR readings
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Ambiguous or unmatched names are visibly separated and escalated for manual
                    verification rather than silently substituted.
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-4">
                <Stethoscope className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1221]">
                    Doctor &amp; Pharmacist review queue
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Clinicians inspect source references, record review notes, and mark safety flags
                    as reviewed or unresolved with latest reviewer notes and timestamp.
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-4">
                <FileCheck2 className="w-5 h-5 text-[#0B1221] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1221]">
                    PostgreSQL persistence &amp; user-controlled deletion
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Authenticated accounts isolate records per user, and patients can clear all
                    stored prescriptions, schedules, and reports in one step from Settings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#0B1221] text-white p-8">
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={CLINICIAN_IMG}
                  alt="Clinical pharmacist reviewing medication safety report"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border border-white/20"
                />
                <div>
                  <p className="font-display font-semibold text-base">Clinician-in-the-Loop</p>
                  <p className="text-xs text-slate-300">
                    Pharmacy &amp; outpatient review workflow
                  </p>
                </div>
              </div>
              <blockquote className="text-sm text-slate-200 leading-relaxed mb-6">
                &ldquo;Catching hidden acetaminophen across combination products or an NSAID beside
                warfarin before a patient goes home transforms medication counseling from reactive to
                preventive.&rdquo;
              </blockquote>
              <button
                onClick={() => onNavigate('about')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B1221] bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                View Architecture &amp; Pitch Deck
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="bg-[#0B1221] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight mb-2">
              Experience the working MediGuard AI platform
            </h2>
            <p className="text-sm text-slate-300">
              Sign in with Google to inspect synthetic demonstration prescriptions, upload your own
              file, generate PDF safety reports, and test the clinician review queue.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'auth')}
              className="px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Sign In to Workspace'}
            </button>
            <button
              onClick={() => onNavigate('interactions')}
              className="px-5 py-3 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try Public Checker
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#0B1221]">MediGuard AI</span>
            <span aria-hidden="true">·</span>
            <span>Every Prescription. Every Medicine. A Safer Tomorrow.</span>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => onNavigate('interactions')} className="hover:text-[#0B1221] cursor-pointer">
              Interactions
            </button>
            <button onClick={() => onNavigate('about')} className="hover:text-[#0B1221] cursor-pointer">
              Architecture &amp; Pitch
            </button>
            <span>Decision-support only · Not medical advice</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

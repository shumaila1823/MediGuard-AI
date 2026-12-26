import React from 'react';
import {
  ArrowRight,
  Database,
  FileText,
  Layers,
  ShieldCheck,
  TrendingUp,
  Users,
  Cpu,
} from 'lucide-react';
import type { PageRoute } from '../shared/types.ts';

interface AboutDeckViewProps {
  onNavigate: (page: PageRoute) => void;
}

const ARCH_LAYERS = [
  {
    step: '01',
    title: 'Client & Intake',
    detail: 'React + TypeScript + Tailwind UI for patients, doctors, and pharmacists. Responsive desktop & mobile workflows.',
  },
  {
    step: '02',
    title: 'Auth & Security Boundary',
    detail: 'Firebase Google Sign-In ID tokens verified server-side on every protected Express route with strict user-scoped ownership.',
  },
  {
    step: '03',
    title: 'OCR & Grounded Language Layer',
    detail: 'Server-side Gemini multimodal prescription transcription with uncertainty flags, plus English/Urdu RAG explanations.',
  },
  {
    step: '04',
    title: 'Deterministic Safety Engine',
    detail: 'RxNorm name lookup, DailyMed/openFDA label retrieval, duplicate active-ingredient rules, and a curated 18-drug / 15-rule interaction engine.',
  },
  {
    step: '05',
    title: 'PostgreSQL Data Layer',
    detail: 'Cloud SQL PostgreSQL with Drizzle ORM storing prescriptions, medications, safety flags, clinician reviews, schedules, and reports.',
  },
];

const ROADMAP = [
  {
    phase: 'Phase 1 · Current MVP',
    items: [
      'Multimodal prescription OCR with uncertainty highlighting and manual correction',
      'Deterministic duplicate ingredient & interaction rules tied to RxNorm / DailyMed',
      'Bilingual English & Urdu RAG-grounded medication explanations',
      'Daily/weekly reminders, clinician review queue, and downloadable PDF safety reports',
    ],
  },
  {
    phase: 'Phase 2 · Clinical Pilots',
    items: [
      'Pakistan & regional national drug registry / brand formulary expansion',
      'Pharmacy dispensing integration and doctor-to-patient verified prescription sharing',
      'WhatsApp & SMS dose reminder delivery with caregiver notifications',
      'pgvector semantic indexing over verified national formularies & multilingual leaflets',
    ],
  },
  {
    phase: 'Phase 3 · Enterprise Scale',
    items: [
      'HL7 FHIR R4 interoperability with hospital EHR/EMR systems',
      'Dedicated Python FastAPI & PaddleOCR microservice deployment option',
      'Institutional analytics for polypharmacy safety monitoring across clinics',
      'ISO 27001 / HIPAA-aligned compliance audits and regional clinical governance',
    ],
  },
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/reference/drugs', desc: 'Public curated pharmacology catalog' },
  { method: 'POST', path: '/api/reference/check-interactions', desc: 'Deterministic screening (18 core drugs / 15 rules + RxNorm name lookup)' },
  { method: 'POST', path: '/api/prescriptions/scan', desc: 'Authenticated OCR extraction with uncertainty flags' },
  { method: 'POST', path: '/api/prescriptions', desc: 'Save confirmed medicines & persist safety flags' },
  { method: 'PATCH', path: '/api/medications/:id', desc: 'Manual edit & automatic safety re-evaluation' },
  { method: 'PATCH', path: '/api/flags/:id/review', desc: 'Clinician review status & audit notes' },
  { method: 'POST', path: '/api/explainer/explain', desc: 'RAG lookup + English / Urdu grounded explanation' },
  { method: 'POST', path: '/api/reports', desc: 'Create snapshot for downloadable PDF safety report' },
];

export const AboutDeckView: React.FC<AboutDeckViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      {/* Header Banner */}
      <section className="rounded-2xl bg-[#0B1221] text-white p-8 lg:p-10">
        <p className="text-xs font-medium text-teal-300 mb-2">
          HealthaCon Startup Brief &amp; System Architecture
        </p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold tracking-tight mb-3">
          MediGuard AI
        </h1>
        <p className="text-base lg:text-lg text-slate-200 max-w-2xl leading-relaxed mb-6">
          Every Prescription. Every Medicine. A Safer Tomorrow. — Closing the medication-safety gap
          between handwritten prescriptions, complex drug labels, and everyday patient care.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('interactions')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1221] bg-white rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            Test Interaction Engine
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('scanner')}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            Open Prescription Scanner
          </button>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-7">
          <p className="text-xs font-medium text-red-700 mb-2">The Problem</p>
          <h2 className="font-display text-xl font-bold text-[#0B1221] mb-3">
            Preventable medication errors thrive in fragmented care
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Patients frequently receive multi-drug prescriptions under different brand names from
            multiple clinics. Handwritten slips, hidden duplicate ingredients (such as paracetamol
            across cold and pain tablets), unscreened drug interactions, and English-only leaflets
            create serious preventable harm.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-7">
          <p className="text-xs font-medium text-[#0D9488] mb-2">The MediGuard Approach</p>
          <h2 className="font-display text-xl font-bold text-[#0B1221] mb-3">
            Deterministic safety paired with accessible literacy
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Instead of letting an LLM guess medical safety, MediGuard AI enforces rule-based active
            ingredient matching and verified DailyMed/RxNorm citations. Language models handle only
            uncertain-flagged transcription and grounded English/Urdu patient explanations.
          </p>
        </div>
      </section>

      {/* System Architecture Diagram */}
      <section className="rounded-xl border border-slate-200 bg-white p-7">
        <div className="flex items-center gap-2.5 mb-6">
          <Layers className="w-5 h-5 text-[#2563EB]" />
          <h2 className="font-display text-xl font-bold text-[#0B1221]">
            Production System Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {ARCH_LAYERS.map((layer) => (
            <div
              key={layer.step}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col"
            >
              <span className="font-mono text-xs font-semibold text-[#2563EB] mb-1">
                Layer {layer.step}
              </span>
              <h3 className="font-display text-sm font-bold text-[#0B1221] mb-2">
                {layer.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{layer.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>Runtime: React + Express + Node</span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#0D9488] shrink-0" />
            <span>Database: Cloud SQL PostgreSQL</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0B1221] shrink-0" />
            <span>Auth: Firebase Verified Tokens</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>Sources: RxNorm &amp; openFDA</span>
          </div>
        </div>
      </section>

      {/* Market Opportunity & Business Model */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-7 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#0D9488]" />
            <h2 className="font-display text-lg font-bold text-[#0B1221]">
              Market Opportunity
            </h2>
          </div>
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              <strong className="text-[#0B1221]">High-volume polypharmacy:</strong> Chronic
              diabetes, hypertension, and cardiac patients routinely manage 4–8 concurrent
              medicines across multiple prescribers.
            </p>
            <p>
              <strong className="text-[#0B1221]">Underserved local languages:</strong> Hundreds of
              millions of patients across South Asia need trusted medication explanations in Urdu
              and regional languages—not dense English inserts.
            </p>
            <p>
              <strong className="text-[#0B1221]">Pharmacy &amp; clinic digitization:</strong>
              Independent pharmacies and outpatient clinics seek lightweight decision-support
              verification without multi-year hospital EHR replacements.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-7">
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-5 h-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold text-[#0B1221]">Business Model</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 pr-4">Segment</th>
                  <th className="py-2.5 px-3">Offering</th>
                  <th className="py-2.5 pl-3">Revenue Model</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B1221]">Patients &amp; Caregivers</td>
                  <td className="py-3 px-3">Scans, EN/UR explanations, reminders, PDF reports</td>
                  <td className="py-3 pl-3">Freemium / Family plan</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B1221]">Clinics &amp; Doctors</td>
                  <td className="py-3 px-3">Clinician review queue &amp; latest review status/notes</td>
                  <td className="py-3 pl-3">Monthly SaaS per seat</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B1221]">Pharmacies</td>
                  <td className="py-3 px-3">Dispensing-counter duplicate &amp; interaction check</td>
                  <td className="py-3 pl-3">Branch subscription / API</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B1221]">Hospitals &amp; Insurers</td>
                  <td className="py-3 px-3">Polypharmacy governance &amp; FHIR integration</td>
                  <td className="py-3 pl-3">Enterprise annual license</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="rounded-xl border border-slate-200 bg-white p-7">
        <h2 className="font-display text-xl font-bold text-[#0B1221] mb-6">
          Development Roadmap
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROADMAP.map((r) => (
            <div key={r.phase} className="space-y-3">
              <h3 className="font-display text-sm font-bold text-[#2563EB] pb-2 border-b border-slate-200">
                {r.phase}
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                {r.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[#0D9488] font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* API Documentation Summary */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-7 py-5 border-b border-slate-200">
          <h2 className="font-display text-lg font-bold text-[#0B1221]">
            Live API Reference Summary
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Express backend mounted alongside React client. Authenticated routes require Firebase ID
            token Bearer headers.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-6 w-24">Method</th>
                <th className="py-2.5 px-4">Endpoint</th>
                <th className="py-2.5 px-6">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {API_ENDPOINTS.map((ep) => (
                <tr key={ep.path}>
                  <td className="py-2.5 px-6 font-mono text-xs font-semibold text-[#2563EB]">
                    {ep.method}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-[#0B1221]">{ep.path}</td>
                  <td className="py-2.5 px-6 text-slate-600">{ep.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

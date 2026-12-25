# MediGuard AI

**Tagline:** Every Prescription. Every Medicine. A Safer Tomorrow.

MediGuard AI is a full-stack medication intelligence and clinical decision-support platform designed for patients, caregivers, doctors, and pharmacists.

> **Clinical Safety Notice:** MediGuard AI is decision-support and patient-education software. It never issues prescriptions and never recommends starting, stopping, or changing any medication dose independently. Always confirm significant or uncertain concerns with a licensed physician or pharmacist.

## Key Features

- **Smart Prescription Scanner:** Upload JPEG, PNG, WebP, or PDF prescriptions for multimodal OCR extraction. Ambiguous handwriting is explicitly highlighted and never silently guessed. Every field is editable before confirmation.
- **Medication Intelligence Engine:** Normalizes brand and generic names using live **RxNorm** public API lookups paired with a structured core drug registry, detects duplicate active ingredients (including hidden combination products like Panadol Extra + Tylenol), and flags evidence-backed drug-drug interactions referencing **DailyMed / openFDA**.
- **Deterministic Clinical Safety Boundary:** The language model is restricted to OCR transcription and reference-grounded patient explanations. It **never** determines clinical safety severity or interaction status.
- **Bilingual AI Medication Explainer (English & Urdu):** Retrieves DailyMed / openFDA label excerpts before generating simple, plain-language English or Urdu (`اردو`) explanations covering purpose, common side effects, precautions, and storage.
- **Smart Medication Schedule:** Daily and weekly reminders linked to confirmed prescription directions with persistent taken, skipped, and pending dose tracking.
- **Healthcare Professional Review Queue:** Clinicians inspect supporting citations, add review notes, and mark safety flags as `Reviewed` or `Unresolved`.
- **Patient Dashboard:** Live metrics, 7-day adherence and finding breakdown charts, upcoming reminders, prescription history, and recent reports.
- **Downloadable PDF Medication Safety Reports:** Generates multi-section PDF reports containing medicines, active ingredients, duplicates, interactions, evidence sources, uncertain items, and clinician review status.
- **About & HealthaCon Pitch Deck:** Built-in architecture diagram, problem/solution, market opportunity, business model, roadmap, and API reference.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, jsPDF, Lucide Icons
- **Backend:** Node.js, Express (`server.ts`), Zod validation
- **Database:** Cloud SQL for PostgreSQL + Drizzle ORM (`src/db/schema.ts`)
- **Authentication:** Firebase Authentication (Google Sign-In) with server-side ID token verification (`firebase-admin`)
- **AI & Drug Reference APIs:** Server-side `@google/genai` (`gemini-helium` via Interactions API), NLM RxNorm Public API, US FDA openFDA / DailyMed Drug Label API

## Core API Endpoints

- `GET /api/health` — Service health check
- `GET /api/reference/drugs` — Public curated pharmacology catalog
- `POST /api/reference/check-interactions` — Public deterministic interaction & duplicate screening
- `GET /api/me`, `PATCH /api/me` — Account profile, role (`patient` | `doctor` | `pharmacist`), language (`en` | `ur`)
- `POST /api/me/seed-demo`, `DELETE /api/me/data` — Reload clearly labeled synthetic demo cases or permanently erase user records
- `GET /api/dashboard` — Aggregated patient metrics and 7-day adherence data
- `GET /api/prescriptions`, `POST /api/prescriptions`, `DELETE /api/prescriptions/:id` — Prescription CRUD & normalization
- `POST /api/prescriptions/scan` — Authenticated multimodal OCR extraction
- `PATCH /api/medications/:id` — Manual correction & live safety re-evaluation
- `PATCH /api/flags/:id/review` — Clinician review status & audit notes
- `GET /api/schedules`, `POST /api/schedules`, `PATCH /api/schedules/:id`, `DELETE /api/schedules/:id`, `POST /api/schedules/:id/log`
- `GET /api/explainer/history`, `POST /api/explainer/explain`
- `GET /api/reports`, `POST /api/reports`, `DELETE /api/reports/:id`

## Local Setup

1. Install dependencies: `npm install`
2. Configure environment variables (`GEMINI_API_KEY`, `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`). Never expose server keys to the frontend.
3. Push database schema: `npx drizzle-kit push --config=src/db/drizzle.config.ts`
4. Run development server: `npm run dev`
5. Build production frontend: `npm run build`
6. Start production server: `npm start`

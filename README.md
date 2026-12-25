# ArthaTax — AI-Powered Tax Planning & Optimisation System (FY 2025–26)

An AI-powered Indian income tax planning web application designed to help taxpayers calculate income tax for **FY 2025–26 (AY 2026–27)**, compare the **Old and New Tax Regimes**, understand statutory deductions, evaluate AI-generated recommendations, and follow a structured 5-module course curriculum.

## Live Application

- **Working Frontend URL:** [https://ais-pre-dbyx6mdayq6wud4m3ide37-1044603819693.asia-southeast1.run.app](https://ais-pre-dbyx6mdayq6wud4m3ide37-1044603819693.asia-southeast1.run.app)

---

## Problem Statement

Indian taxpayers often struggle to compare the Old and New Tax Regimes, track statutory deduction ceilings (Sections 80C, 80D, 80CCD(1B)/(2), 24(b), HRA, LTA, 80E, 80G), and apply updated Finance Act 2025 provisions such as enhanced Section 87A rebate and marginal relief. **ArthaTax** pairs a deterministic tax calculation engine with Gemini-powered explanations, natural-language parsing, personalised optimisation advice, and compliance evaluation.

---

## 5-Module Curriculum & Features

| Module | Feature Area | Targeted Skills | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **01** | **Tax Concepts** | Generative AI, LLMs, AI Solution Design | FY 2025–26 New vs Old Regime slab schedules, concept reference cards, and a profile-aware AI Concept Explainer |
| **02** | **Income & Deductions** | Prompt Engineering, NLP, Critical Thinking | Plain-English natural-language profile parser, live HRA exemption calculator, and statutory cap utilisation trackers |
| **03** | **Regime Comparator** | Full-Stack Computation & Visualization | Exact Old vs New tax computation, slab-by-slab breakdown, Section 87A rebate & marginal relief, surcharge relief, breakeven solver, and interactive Recharts graphs |
| **04** | **AI Optimisation** | Tax Evaluation & Model Rubric Scoring | Personalised Gemini tax-saving recommendations plus an independent compliance evaluator scoring relevance, practicality, and liquidity fit |
| **05** | **Reports & Ethics** | Financial Reporting, AI Ethics & Governance | Local browser scenario vault (save/load/delete/compare), CSV & JSON export, printable FY 2025–26 report, curriculum stack mapping, and AI ethics checklist |

---

## FY 2025–26 Tax Engine Summary

- **New Tax Regime (Default):**
  - Slabs: ₹0–4L (Nil), ₹4–8L (5%), ₹8–12L (10%), ₹12–16L (15%), ₹16–20L (20%), ₹20–24L (25%), Above ₹24L (30%)
  - Standard Deduction: **₹75,000** (salaried / pensioners)
  - Section 87A Rebate: up to **₹60,000** for taxable income up to ₹12,00,000 (effective zero tax up to ₹12,75,000 for salaried), plus **marginal relief** just above ₹12L
  - Employer NPS (Sec 80CCD(2)): up to **14%** of basic salary
- **Old Tax Regime (Optional):**
  - Age-based basic exemptions (₹2.5L under 60, ₹3L senior 60–80, ₹5L super senior 80+)
  - Standard Deduction: **₹50,000**
  - Section 87A Rebate: up to **₹12,500** for taxable income up to ₹5,00,000
  - Full exemptions & Chapter VI-A deductions: HRA (Sec 10(13A)), LTA, Professional Tax, Sec 24(b), 80C, 80CCD(1B), 80CCD(2), 80D, 80E, 80G, 80TTA/80TTB
- **Both Regimes:** Surcharge with marginal relief (above ₹50L; New Regime capped at 25%) and **4% Health & Education Cess**.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend:** Express 4, Node.js 22 (`tsx`), `@google/genai` (server-side Interactions API with `gemini-helium`)
- **Persistence:** Browser `localStorage` (profiles, saved scenarios, curriculum checklist progress, and latest AI recommendations)

---

## Backend API Endpoints

All AI calls run securely on the server—no API keys are ever sent to the browser:

- `POST /api/tax/explain` — Tailored FY 2025–26 concept explainer
- `POST /api/tax/parse-nl` — Extracts structured `TaxInput` fields from a plain-English description using JSON Schema output
- `POST /api/tax/advise` — Generates personalised, regime-aware tax-saving recommendations grounded in deterministic calculations
- `POST /api/tax/evaluate` — Audits recommendations for statutory relevance, practicality, liquidity trade-offs, and compliance caveats

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   APP_URL="http://localhost:3000"
   ```

3. **Run the development server (Express + Vite on port 3000):**
   ```bash
   npm run dev
   ```

4. **Type-check and build for production:**
   ```bash
   npm run lint
   npm run build
   npm start
   ```

---

## Privacy, Ethics & Disclaimer

- **Deterministic math first:** All rupee calculations, slabs, rebates, and marginal relief are computed by a pure rule engine (`src/lib/taxEngine.ts`), never guessed by an LLM.
- **No sensitive PII collected:** Do not enter PAN, Aadhaar, bank account numbers, or employer IDs. Saved scenarios stay local in your browser.
- **Educational use only:** Estimates are based on Finance Act 2025 provisions for FY 2025–26 (AY 2026–27). Always verify final ITR filings with Form 16, AIS/TIS, and a qualified Chartered Accountant.

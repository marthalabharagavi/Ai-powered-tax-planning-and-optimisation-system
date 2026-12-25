import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function safeNum(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(Math.round(n), 1000000000);
}

function safeStr(value: unknown, maxLen = 1200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 503,
      message: 'Please check your GEMINI_API_KEY in Settings > Secrets and try again.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI quota limit reached. Please wait a moment or check your billing tier in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI advisory service right now. Please try again.',
  };
}

function buildContextSummary(body: Record<string, unknown>): string {
  const input = (body.input && typeof body.input === 'object' ? body.input : {}) as Record<string, unknown>;
  const comparison = (body.comparison && typeof body.comparison === 'object'
    ? body.comparison
    : {}) as Record<string, unknown>;
  const newR = (comparison.newRegime && typeof comparison.newRegime === 'object'
    ? comparison.newRegime
    : {}) as Record<string, unknown>;
  const oldR = (comparison.oldRegime && typeof comparison.oldRegime === 'object'
    ? comparison.oldRegime
    : {}) as Record<string, unknown>;

  return JSON.stringify({
    financialYear: 'FY 2025-26 (AY 2026-27)',
    ageGroup: safeStr(input.ageGroup, 30),
    employerType: safeStr(input.employerType, 20),
    isSalaried: Boolean(input.isSalaried),
    cityType: safeStr(input.cityType, 20),
    basicSalary: safeNum(input.basicSalary),
    hraReceived: safeNum(input.hraReceived),
    specialAllowance: safeNum(input.specialAllowance),
    bonusOrVariable: safeNum(input.bonusOrVariable),
    rentalIncome: safeNum(input.rentalIncome),
    savingsInterest: safeNum(input.savingsInterest),
    fdInterest: safeNum(input.fdInterest),
    otherIncome: safeNum(input.otherIncome),
    annualRentPaid: safeNum(input.annualRentPaid),
    homeLoanInterestSelf: safeNum(input.homeLoanInterestSelf),
    sec80C: safeNum(input.sec80C),
    sec80CCD1B: safeNum(input.sec80CCD1B),
    sec80CCD2: safeNum(input.sec80CCD2),
    sec80DSelf: safeNum(input.sec80DSelf),
    sec80DParents: safeNum(input.sec80DParents),
    parentsAreSenior: Boolean(input.parentsAreSenior),
    sec80E: safeNum(input.sec80E),
    sec80G: safeNum(input.sec80G),
    lta: safeNum(input.lta),
    professionalTax: safeNum(input.professionalTax),
    computedSummary: {
      grossTotalIncome: safeNum(newR.grossTotalIncome),
      newRegimeTaxableIncome: safeNum(newR.taxableIncome),
      newRegimeTax: safeNum(newR.totalTax),
      newRegimeDeductions: safeNum(newR.totalDeductions),
      oldRegimeTaxableIncome: safeNum(oldR.taxableIncome),
      oldRegimeTax: safeNum(oldR.totalTax),
      oldRegimeDeductions: safeNum(oldR.totalDeductions),
      recommendedRegime: safeStr(comparison.recommended, 10),
      savingsAmount: safeNum(comparison.savingsAmount),
      additionalOldDeductionsNeededForBreakeven: safeNum(comparison.additionalOldDeductionsNeeded),
    },
  });
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Route 1: Explain Indian Tax Concepts tailored to the taxpayer's profile
app.post('/api/tax/explain', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to use the AI Concept Explainer.',
    });
    return;
  }

  const question = safeStr(req.body?.question, 800);
  if (!question) {
    res.status(400).json({ error: 'Please enter a tax concept or question to explain.' });
    return;
  }

  const contextJson = buildContextSummary(req.body ?? {});

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an expert Indian income tax educator for FY 2025-26 (AY 2026-27). ' +
        'Key FY 2025-26 rules: New Regime slabs are 0-4L:0%, 4-8L:5%, 8-12L:10%, 12-16L:15%, 16-20L:20%, 20-24L:25%, >24L:30%; ' +
        'Standard Deduction Rs 75,000; Section 87A rebate up to Rs 60,000 for taxable income <= Rs 12,00,000 (with marginal relief just above Rs 12L); ' +
        'Employer NPS 80CCD(2) up to 14% of basic allowed in New Regime. ' +
        'Old Regime: Standard Deduction Rs 50,000, basic exemption 2.5L (<60)/3L (60-80)/5L (>80), 87A rebate up to Rs 12,500 if <= Rs 5L. ' +
        'Answer clearly in plain prose using Indian rupee formatting (₹), citing relevant Income Tax Act sections, and briefly tie the answer to the user profile numbers provided. ' +
        'Keep the answer concise (150-240 words), structured into short paragraphs or bullets with plain text (no markdown tables).',
      input: `Taxpayer profile context:\n${contextJson}\n\nQuestion: ${question}`,
      store: false,
    });

    res.json({ answer: interaction.output_text ?? 'No explanation returned.' });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Route 2: NLP natural-language parser to extract structured TaxInput fields
app.post('/api/tax/parse-nl', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to use natural-language parsing.',
    });
    return;
  }

  const description = safeStr(req.body?.description, 1500);
  if (!description) {
    res.status(400).json({ error: 'Please describe your income, rent, and deductions in plain English.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You extract Indian income tax profile fields (annual amounts in INR) from natural-language user descriptions for FY 2025-26. ' +
        'Convert monthly figures (like "30k rent per month") to annual (360000). Convert lakhs/crores accurately (1 lakh = 100000). ' +
        'If total salary/CTC is mentioned without a breakdown, set basicSalary to 50% of salary, hraReceived to 20% of salary (if renting or unspecified), and specialAllowance to the remainder. ' +
        'Only set fields clearly mentioned or reasonably implied; leave unmentioned optional deductions as 0. ' +
        'Never invent PAN, names, or employer IDs. Set extractionNotes explaining any assumptions made (e.g., salary split or city metro classification).',
      input: description,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ageGroup: { type: 'string', enum: ['under60', 'senior60to80', 'super80plus'] },
            employerType: { type: 'string', enum: ['private', 'government'] },
            isSalaried: { type: 'boolean' },
            cityType: { type: 'string', enum: ['metro', 'non_metro'] },
            basicSalary: { type: 'number' },
            hraReceived: { type: 'number' },
            specialAllowance: { type: 'number' },
            bonusOrVariable: { type: 'number' },
            rentalIncome: { type: 'number' },
            savingsInterest: { type: 'number' },
            fdInterest: { type: 'number' },
            otherIncome: { type: 'number' },
            annualRentPaid: { type: 'number' },
            homeLoanInterestSelf: { type: 'number' },
            sec80C: { type: 'number' },
            sec80CCD1B: { type: 'number' },
            sec80CCD2: { type: 'number' },
            sec80DSelf: { type: 'number' },
            sec80DParents: { type: 'number' },
            parentsAreSenior: { type: 'boolean' },
            sec80E: { type: 'number' },
            sec80G: { type: 'number' },
            lta: { type: 'number' },
            professionalTax: { type: 'number' },
            extractionNotes: { type: 'string' },
          },
          required: ['basicSalary', 'hraReceived', 'specialAllowance', 'extractionNotes'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    res.json({ parsed });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Route 3: Personalised AI tax-saving recommendations (with structured JSON)
app.post('/api/tax/advise', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to generate AI tax recommendations.',
    });
    return;
  }

  const focusGoal = safeStr(req.body?.focusGoal, 300) || 'Minimize total FY 2025-26 tax legally while keeping good liquidity';
  const contextJson = buildContextSummary(req.body ?? {});

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a rigorous Indian tax planning strategist advising strictly for FY 2025-26 (AY 2026-27). ' +
        'Ground EVERY number in the provided computedSummary JSON — do not contradict the deterministic tax calculation. ' +
        'Statutory caps: Sec 80C = ₹1,50,000 (Old only), Sec 80CCD(1B) = ₹50,000 (Old only), Sec 80CCD(2) = 14% of basic (New) / 10% private or 14% govt (Old), ' +
        'Sec 80D = ₹25,000 self (₹50,000 senior) + ₹25,000 parents (₹50,000 senior) (Old only), Sec 24(b) = ₹2,00,000 (Old only). ' +
        'Note: New Regime Section 87A gives zero tax up to ₹12,00,000 taxable income (₹12,75,000 salary). ' +
        'Produce 4 to 5 actionable, realistic recommendations ranked by priority, clearly indicating whether each applies to New, Old, or Both regimes, ' +
        'exact rupee headroom/investment needed, realistic estimated tax saving (never exceeding total current tax), and lock-in/liquidity horizon.',
      input: `Taxpayer FY 2025-26 snapshot:\n${contextJson}\n\nUser goal: ${focusGoal}\nReturn structured recommendations in JSON.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            executiveSummary: { type: 'string' },
            recommendedStrategy: { type: 'string' },
            potentialTotalExtraSaving: { type: 'number' },
            governanceNote: { type: 'string' },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  section: { type: 'string' },
                  regimeApplicability: { type: 'string', enum: ['New', 'Old', 'Both'] },
                  actionSummary: { type: 'string' },
                  estimatedTaxSaving: { type: 'number' },
                  additionalInvestmentNeeded: { type: 'number' },
                  priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
                  lockInOrLiquidity: { type: 'string' },
                  rationale: { type: 'string' },
                },
                required: [
                  'id',
                  'title',
                  'section',
                  'regimeApplicability',
                  'actionSummary',
                  'estimatedTaxSaving',
                  'additionalInvestmentNeeded',
                  'priority',
                  'lockInOrLiquidity',
                  'rationale',
                ],
              },
            },
          },
          required: ['executiveSummary', 'recommendedStrategy', 'recommendations', 'potentialTotalExtraSaving', 'governanceNote'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const data = JSON.parse(raw) as Record<string, unknown>;
    res.json({
      ...data,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Route 4: Objective 4 — Evaluate AI recommendations with statutory relevance & practicality rubric
app.post('/api/tax/evaluate', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to evaluate AI recommendations.',
    });
    return;
  }

  const recommendations = Array.isArray(req.body?.recommendations) ? req.body.recommendations.slice(0, 8) : [];
  if (recommendations.length === 0) {
    res.status(400).json({ error: 'Generate recommendations first before running the evaluator.' });
    return;
  }

  const contextJson = buildContextSummary(req.body ?? {});

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an independent Indian Tax Compliance Reviewer auditing AI-generated recommendations for FY 2025-26. ' +
        'Score each recommendation rigorously from 1 to 5 on relevanceScore (tax impact given the user regime/headroom) and practicalityScore (liquidity, effort, employer dependency). ' +
        'Flag any recommendation that would fail in the New Regime, exceed statutory caps, or lock up disproportionate cash flow. ' +
        'Assign verdict as "Strong Fit", "Situational", or "Verify First", with a crisp one-sentence complianceNote.',
      input: `Taxpayer snapshot:\n${contextJson}\n\nRecommendations to evaluate:\n${JSON.stringify(recommendations)}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overallAuditSummary: { type: 'string' },
            evaluations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  relevanceScore: { type: 'number' },
                  practicalityScore: { type: 'number' },
                  complianceNote: { type: 'string' },
                  verdict: { type: 'string', enum: ['Strong Fit', 'Situational', 'Verify First'] },
                },
                required: ['id', 'relevanceScore', 'practicalityScore', 'complianceNote', 'verdict'],
              },
            },
          },
          required: ['overallAuditSummary', 'evaluations'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    const data = JSON.parse(raw) as Record<string, unknown>;
    res.json(data);
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Vite dev middleware or production static assets
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArthaTax server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

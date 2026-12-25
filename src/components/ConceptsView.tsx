import { useState } from 'react';
import { Send, Loader2, ArrowRight, BookOpen } from 'lucide-react';
import {
  ComparisonResult,
  TaxInput,
  getNewRegimeSlabs,
  getOldRegimeSlabs,
  formatINR,
} from '../lib/taxEngine';
import { TAX_CONCEPT_TOPICS } from '../lib/curriculum';

interface ConceptsViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  onMarkComplete: (checklistId: string) => void;
  onNavigateNext: () => void;
}

const SAMPLE_QUESTIONS = [
  'How does Section 87A marginal relief apply to my current income?',
  'When is the Old Tax Regime better than the New Tax Regime in FY 2025–26?',
  'Explain how HRA exemption is calculated for my salary and rent.',
  'How does employer NPS under Section 80CCD(2) save tax in the New Regime?',
];

export function ConceptsView({
  input,
  comparison,
  onMarkComplete,
  onNavigateNext,
}: ConceptsViewProps) {
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [answer, setAnswer] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const newSlabs = getNewRegimeSlabs();
  const oldSlabs = getOldRegimeSlabs(input.ageGroup);

  async function handleAsk(promptText?: string) {
    const q = (promptText ?? question).trim();
    if (!q) return;
    setQuestion(q);
    setLoading(true);
    setError('');
    try {
      const resp = await fetch('/api/tax/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, input, comparison }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not fetch explanation.');
      }
      setAnswer(data.answer || 'No explanation returned.');
      onMarkComplete('c1-2');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Module 01 · Generative AI · LLMs · AI Solution Design
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Indian Tax Planning Concepts (FY 2025–26)
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Side-by-side statutory slab schedules, core deduction concepts, and a tailored AI educator grounded in your current income profile.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onMarkComplete('c1-1');
            onNavigateNext();
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Next: Income & Deductions
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Slab Comparison Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">New Tax Regime (Default)</h2>
              <p className="text-xs text-slate-500">Standard deduction ₹75,000 · Rebate u/s 87A up to ₹12L</p>
            </div>
            <span className="text-xs font-medium text-emerald-700">FY 2025–26</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                  <th className="px-5 py-2.5 text-left font-medium">Taxable Income Slab</th>
                  <th className="px-5 py-2.5 text-right font-medium">Tax Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {newSlabs.map((slab) => (
                  <tr key={slab.label} className="hover:bg-slate-50/70">
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-800 tabular-nums">{slab.label}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {slab.rate === 0 ? 'Nil' : `${slab.rate}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Old Tax Regime (Optional)</h2>
              <p className="text-xs text-slate-500">
                Standard deduction ₹50,000 ·{' '}
                {input.ageGroup === 'super80plus'
                  ? 'Super Senior (80+)'
                  : input.ageGroup === 'senior60to80'
                    ? 'Senior (60–80)'
                    : 'Individual (< 60)'}
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">Full Exemptions</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                  <th className="px-5 py-2.5 text-left font-medium">Taxable Income Slab</th>
                  <th className="px-5 py-2.5 text-right font-medium">Tax Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {oldSlabs.map((slab) => (
                  <tr key={slab.label} className="hover:bg-slate-50/70">
                    <td className="px-5 py-2.5 font-mono text-xs text-slate-800 tabular-nums">{slab.label}</td>
                    <td className="px-5 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {slab.rate === 0 ? 'Nil' : `${slab.rate}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
            Rebate u/s 87A up to ₹12,500 if taxable income is up to ₹5,00,000. 4% Health & Education Cess applies in both regimes.
          </div>
        </div>
      </div>

      {/* Core Concept Reference Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Key Rules & Deduction Pillars</h2>
          <button
            type="button"
            onClick={() => onMarkComplete('c1-1')}
            className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
          >
            Mark slab review complete
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TAX_CONCEPT_TOPICS.map((topic) => (
            <div key={topic.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">{topic.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{topic.summary}</p>
                <p className="pt-1 text-xs leading-relaxed text-slate-800">{topic.keyFact}</p>
              </div>
              <button
                type="button"
                onClick={() => handleAsk(`Explain "${topic.title}" simply and tell me how it affects my income of ${formatINR(comparison.newRegime.grossTotalIncome)}.`)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Ask AI about this
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* AI Concept Explainer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">AI Tax Concept Explainer</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Powered by Gemini on the server · Automatically references your current gross income of{' '}
            <span className="font-mono text-slate-800 tabular-nums">
              {formatINR(comparison.newRegime.grossTotalIncome)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleAsk(sample)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer text-left"
            >
              {sample}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about FY 2025–26 slabs, rebates, deductions, or tax rules..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Explain Concept
          </button>
        </form>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {answer && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-2">
            <p className="text-xs font-medium text-emerald-700">Explanation tailored to your profile</p>
            <div className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">{answer}</div>
          </div>
        )}
      </section>
    </div>
  );
}

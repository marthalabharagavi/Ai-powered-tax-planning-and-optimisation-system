import { useState } from 'react';
import { ArrowRight, Loader2, ClipboardCheck, Sparkles } from 'lucide-react';
import {
  AIAdvisoryResponse,
  AIRecommendation,
  ComparisonResult,
  TaxInput,
  formatINR,
} from '../lib/taxEngine';

interface AdvisoryViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  advisory: AIAdvisoryResponse | null;
  onAdvisoryChange: (next: AIAdvisoryResponse | null) => void;
  onMarkComplete: (checklistId: string) => void;
  onNavigateNext: () => void;
}

const FOCUS_GOALS = [
  'Minimize total FY 2025–26 tax legally while preserving liquidity',
  'Maximize long-term retirement wealth (NPS & PPF) alongside tax savings',
  'Check whether structuring employer NPS makes New Regime unbeatable',
  'Optimize family health insurance & housing deductions before March 31',
];

export function AdvisoryView({
  input,
  comparison,
  advisory,
  onAdvisoryChange,
  onMarkComplete,
  onNavigateNext,
}: AdvisoryViewProps) {
  const [focusGoal, setFocusGoal] = useState(FOCUS_GOALS[0]);
  const [loading, setLoading] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [auditSummary, setAuditSummary] = useState('');
  const [error, setError] = useState('');

  async function handleGenerate() {
    setLoading(true);
    setError('');
    setAuditSummary('');
    try {
      const resp = await fetch('/api/tax/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, comparison, focusGoal }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not generate tax-saving recommendations.');
      }
      onAdvisoryChange(data as AIAdvisoryResponse);
      onMarkComplete('c4-1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate advice.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEvaluate() {
    if (!advisory || advisory.recommendations.length === 0) return;
    setEvalLoading(true);
    setError('');
    try {
      const resp = await fetch('/api/tax/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          comparison,
          recommendations: advisory.recommendations,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not evaluate recommendations.');
      }
      const evalList: Array<{
        id: string;
        relevanceScore: number;
        practicalityScore: number;
        complianceNote: string;
        verdict: 'Strong Fit' | 'Situational' | 'Verify First';
      }> = Array.isArray(data.evaluations) ? data.evaluations : [];

      const byId = new Map(evalList.map((e) => [e.id, e]));
      const updatedRecs: AIRecommendation[] = advisory.recommendations.map((rec, idx) => {
        const match = byId.get(rec.id) ?? evalList[idx];
        return match
          ? {
              ...rec,
              rubric: {
                relevanceScore: Math.max(1, Math.min(5, Math.round(match.relevanceScore))),
                practicalityScore: Math.max(1, Math.min(5, Math.round(match.practicalityScore))),
                complianceNote: match.complianceNote,
                verdict: match.verdict,
              },
            }
          : rec;
      });

      onAdvisoryChange({
        ...advisory,
        recommendations: updatedRecs,
      });
      setAuditSummary(typeof data.overallAuditSummary === 'string' ? data.overallAuditSummary : '');
      onMarkComplete('c4-2');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate advice.');
    } finally {
      setEvalLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Module 04 · Tax Optimisation · AI Recommendation Evaluation
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            AI Optimisation & Recommendation Evaluator
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Generate tailored FY 2025–26 deduction strategies grounded in your deterministic tax calculation, then run the compliance evaluator to inspect relevance and liquidity trade-offs.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateNext}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Next: Reports & Ethics
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-medium text-slate-700">Planning Priority</label>
            <select
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {FOCUS_GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate Recommendations
            </button>
            {advisory && (
              <button
                type="button"
                onClick={handleEvaluate}
                disabled={evalLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {evalLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
                Evaluate Fit
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Current snapshot passed to AI: Gross{' '}
          <span className="font-mono text-slate-800 tabular-nums">{formatINR(comparison.newRegime.grossTotalIncome)}</span>
          {' · '}New Tax{' '}
          <span className="font-mono text-slate-800 tabular-nums">{formatINR(comparison.newRegime.totalTax)}</span>
          {' · '}Old Tax{' '}
          <span className="font-mono text-slate-800 tabular-nums">{formatINR(comparison.oldRegime.totalTax)}</span>
          {' · '}Recommended:{' '}
          <span className="font-medium text-slate-800">
            {comparison.recommended === 'new' ? 'New Regime' : comparison.recommended === 'old' ? 'Old Regime' : 'Tie'}
          </span>
        </p>
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {!advisory && !loading && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center space-y-3">
          <p className="text-base font-medium text-slate-900">No AI recommendations generated yet</p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Click Generate Recommendations to analyse your FY 2025–26 income profile and uncover legal deduction headroom across both regimes.
          </p>
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="h-5 w-1/3 rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
          <div className="h-24 w-full rounded bg-slate-100" />
          <div className="h-24 w-full rounded bg-slate-100" />
        </div>
      )}

      {advisory && !loading && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2 max-w-3xl">
                <p className="text-xs font-medium text-emerald-700">Personalised Tax Strategy Summary</p>
                <p className="text-sm leading-relaxed text-slate-800">{advisory.executiveSummary}</p>
                <p className="text-xs leading-relaxed text-slate-600">{advisory.recommendedStrategy}</p>
              </div>
              <div className="shrink-0 md:text-right">
                <p className="text-xs text-slate-500">Potential Extra Tax Saving</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                  {formatINR(advisory.potentialTotalExtraSaving)}
                </p>
              </div>
            </div>
          </section>

          {auditSummary && (
            <section className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 space-y-1">
              <p className="text-xs font-semibold text-slate-900">Independent Compliance Evaluation Summary</p>
              <p className="text-sm text-slate-700">{auditSummary}</p>
            </section>
          )}

          {/* Recommendation List */}
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {advisory.recommendations.map((rec, idx) => (
              <div key={rec.id || idx} className="p-6 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-900">{rec.section}</span>
                      <span aria-hidden="true">·</span>
                      <span>Applies to {rec.regimeApplicability} Regime</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          rec.priority === 'High'
                            ? 'font-medium text-emerald-700'
                            : rec.priority === 'Medium'
                              ? 'font-medium text-amber-700'
                              : 'text-slate-600'
                        }
                      >
                        {rec.priority} Priority
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{rec.title}</h3>
                    <p className="text-sm text-slate-700">{rec.actionSummary}</p>
                  </div>
                  <div className="flex sm:flex-col items-baseline sm:items-end gap-4 sm:gap-1 shrink-0">
                    <div className="sm:text-right">
                      <p className="text-[11px] text-slate-500">Est. Tax Saving</p>
                      <p className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
                        {formatINR(rec.estimatedTaxSaving)}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-[11px] text-slate-500">Action Amount</p>
                      <p className="font-mono text-xs text-slate-700 tabular-nums">
                        {formatINR(rec.additionalInvestmentNeeded)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
                  <p>
                    <span className="font-medium text-slate-800">Why it matters:</span> {rec.rationale}
                  </p>
                  <p>
                    <span className="font-medium text-slate-800">Liquidity / lock-in:</span> {rec.lockInOrLiquidity}
                  </p>
                </div>

                {rec.rubric && (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5 text-xs">
                      <span
                        className={`font-semibold ${
                          rec.rubric.verdict === 'Strong Fit'
                            ? 'text-emerald-700'
                            : rec.rubric.verdict === 'Situational'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        Evaluator Verdict: {rec.rubric.verdict}
                      </span>
                      <p className="text-slate-600">{rec.rubric.complianceNote}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 font-mono text-xs text-slate-700 tabular-nums">
                      <span>Relevance {rec.rubric.relevanceScore}/5</span>
                      <span>Practicality {rec.rubric.practicalityScore}/5</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500">{advisory.governanceNote}</p>
        </div>
      )}
    </div>
  );
}

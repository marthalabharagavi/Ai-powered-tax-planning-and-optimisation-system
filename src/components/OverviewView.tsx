import { ArrowRight, CheckSquare, Square, RotateCcw } from 'lucide-react';
import {
  ComparisonResult,
  TAX_PRESETS,
  TaxInput,
  formatINR,
  formatINRCompact,
} from '../lib/taxEngine';
import { CURRICULUM_MODULES, CurriculumModule } from '../lib/curriculum';

interface OverviewViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  completedChecklist: Record<string, boolean>;
  onToggleChecklist: (id: string) => void;
  onNavigate: (route: CurriculumModule['routeKey']) => void;
  onApplyPreset: (preset: TaxInput) => void;
  onResetProgress: () => void;
}

export function OverviewView({
  input,
  comparison,
  completedChecklist,
  onToggleChecklist,
  onNavigate,
  onApplyPreset,
  onResetProgress,
}: OverviewViewProps) {
  const totalTasks = CURRICULUM_MODULES.reduce((sum, m) => sum + m.checklist.length, 0);
  const doneTasks = CURRICULUM_MODULES.reduce(
    (sum, m) => sum + m.checklist.filter((c) => Boolean(completedChecklist[c.id])).length,
    0
  );
  const progressPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const recommendedTax =
    comparison.recommended === 'old' ? comparison.oldRegime.totalTax : comparison.newRegime.totalTax;
  const recommendedLabel =
    comparison.recommended === 'new'
      ? 'New Regime'
      : comparison.recommended === 'old'
        ? 'Old Regime'
        : 'Tie (Both Equal)';

  return (
    <div className="space-y-10">
      {/* Header / Focal Anchor */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-slate-500">
            FY 2025–26 · AY 2026–27 · Indian Income Tax Planning System
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Compare tax regimes and optimise deductions step by step
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Work through the five curriculum modules to understand FY 2025–26 tax slabs, analyse statutory deductions, compare Old vs New Regimes deterministically, evaluate Gemini-generated advice, and export your financial report.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('income')}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enter Income Details
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comparator')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Comparison
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Gross Total Income</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatINR(comparison.newRegime.grossTotalIncome)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {input.isSalaried ? 'Salaried taxpayer' : 'Non-salaried'} · {input.profileName}
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Recommended Regime</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-emerald-700">
            {recommendedLabel}
          </p>
          <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
            Tax payable: {formatINR(recommendedTax)}
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Estimated Regime Savings</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatINR(comparison.savingsAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {comparison.recommended === 'new'
              ? `Over Old (${formatINRCompact(comparison.oldRegime.totalTax)})`
              : comparison.recommended === 'old'
                ? `Over New (${formatINRCompact(comparison.newRegime.totalTax)})`
                : 'Identical liability in both'}
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Curriculum Progress</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {doneTasks} / {totalTasks}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-emerald-700 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">{progressPct}%</span>
          </div>
        </div>
      </div>

      {/* Quick Taxpayer Presets */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Try a Sample Taxpayer Profile</h2>
          <p className="text-xs text-slate-500">One click loads realistic FY 2025–26 figures across all modules</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TAX_PRESETS.map((preset) => {
            const active = input.profileName === preset.input.profileName;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.input)}
                className={`rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-50/50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{preset.label}</span>
                  {active && <span className="text-xs font-medium text-emerald-700">Active</span>}
                </div>
                <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">{preset.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5-Module Step-by-Step Course Curriculum */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Course Curriculum Roadmap</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Five structured objectives covering Indian tax concepts, NLP analysis, computation, AI evaluation, and governance
            </p>
          </div>
          {doneTasks > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset progress
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {CURRICULUM_MODULES.map((mod) => {
            const moduleDoneCount = mod.checklist.filter((c) => Boolean(completedChecklist[c.id])).length;
            const isComplete = moduleDoneCount === mod.checklist.length;
            return (
              <div key={mod.id} className="p-6 transition-colors hover:bg-slate-50/60">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-900">Module {mod.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.skills.join(' / ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isComplete ? 'font-medium text-emerald-700' : 'text-slate-500'}>
                        {isComplete ? 'Completed' : `${moduleDoneCount} of ${mod.checklist.length} done`}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {mod.number}. {mod.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">{mod.objective}</p>

                    <div className="pt-2 space-y-2">
                      {mod.checklist.map((item) => {
                        const checked = Boolean(completedChecklist[item.id]);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onToggleChecklist(item.id)}
                            className="flex items-start gap-2.5 text-left text-sm text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                            ) : (
                              <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <span className={checked ? 'line-through text-slate-400' : ''}>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 lg:items-end shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(mod.routeKey)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-900 hover:text-white hover:border-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open {mod.shortTitle}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <p className="text-xs text-slate-500 lg:text-right max-w-xs">
                      {mod.stackMapping.courseTool} → {mod.stackMapping.appImplementation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

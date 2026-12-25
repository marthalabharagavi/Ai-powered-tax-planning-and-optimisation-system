import { useState } from 'react';
import { Download, Printer, Save, Trash2, Upload } from 'lucide-react';
import {
  AIAdvisoryResponse,
  ComparisonResult,
  SavedScenario,
  TaxInput,
  formatINR,
} from '../lib/taxEngine';
import { CURRICULUM_MODULES, ETHICS_CHECKLIST } from '../lib/curriculum';

interface ReportsViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  advisory: AIAdvisoryResponse | null;
  scenarios: SavedScenario[];
  onSaveScenario: (name: string) => void;
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  onMarkComplete: (checklistId: string) => void;
}

export function ReportsView({
  input,
  comparison,
  advisory,
  scenarios,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  onMarkComplete,
}: ReportsViewProps) {
  const [scenarioName, setScenarioName] = useState(input.profileName);

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportCSV() {
    const rows = [
      ['Metric', 'New Regime (FY 2025-26)', 'Old Regime (FY 2025-26)'],
      ['Gross Total Income', comparison.newRegime.grossTotalIncome, comparison.oldRegime.grossTotalIncome],
      ['Standard Deduction', comparison.newRegime.standardDeduction, comparison.oldRegime.standardDeduction],
      ['Total Deductions & Exemptions', comparison.newRegime.totalDeductions, comparison.oldRegime.totalDeductions],
      ['Taxable Income', comparison.newRegime.taxableIncome, comparison.oldRegime.taxableIncome],
      ['Tax Before Rebate', comparison.newRegime.taxBeforeRebate, comparison.oldRegime.taxBeforeRebate],
      ['Rebate u/s 87A', comparison.newRegime.rebate87A, comparison.oldRegime.rebate87A],
      ['Marginal Relief u/s 87A', comparison.newRegime.marginalRelief87A, comparison.oldRegime.marginalRelief87A],
      ['Surcharge', comparison.newRegime.surcharge, comparison.oldRegime.surcharge],
      ['Health & Education Cess (4%)', comparison.newRegime.cess, comparison.oldRegime.cess],
      ['Total Tax Payable', comparison.newRegime.totalTax, comparison.oldRegime.totalTax],
      ['Annual Take-Home', comparison.newRegime.takeHomeAnnual, comparison.oldRegime.takeHomeAnnual],
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadFile('arthatax-fy2025-26-report.csv', csv, 'text/csv;charset=utf-8;');
    onMarkComplete('c5-1');
  }

  function handleExportJSON() {
    const payload = {
      exportedAt: new Date().toISOString(),
      financialYear: 'FY 2025-26 (AY 2026-27)',
      input,
      comparison,
      advisory,
    };
    downloadFile('arthatax-fy2025-26-report.json', JSON.stringify(payload, null, 2), 'application/json');
    onMarkComplete('c5-1');
  }

  function handlePrint() {
    onMarkComplete('c5-1');
    window.print();
  }

  return (
    <div className="space-y-8 print-container">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between no-print">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Module 05 · Financial Reporting · AI Ethics & Governance
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Reports, Saved Scenarios & Governance
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Save scenarios locally in your browser, compare multiple tax plans side by side, export CSV/JSON reports, and review AI ethics safeguards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Save Current Scenario */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Save Current Tax Plan</h2>
            <p className="text-xs text-slate-500">
              Stored privately in your browser&apos;s local storage so you can compare scenarios anytime
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {scenarios.length} saved
          </span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = scenarioName.trim() || input.profileName || 'Untitled Plan';
            onSaveScenario(trimmed);
            onMarkComplete('c5-1');
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="e.g.,FY 25-26 With Employer NPS"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Scenario
          </button>
        </form>
      </section>

      {/* Saved Scenarios Comparison Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden no-print">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Saved Scenarios</h2>
        </div>
        {scenarios.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-1">
            <p className="text-sm font-medium text-slate-800">No saved scenarios yet</p>
            <p className="text-xs text-slate-500">
              Save your current FY 2025–26 configuration above to compare alternative deduction mixes side by side.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                  <th className="px-6 py-2.5 text-left font-medium">Scenario</th>
                  <th className="px-6 py-2.5 text-right font-medium">Gross Income</th>
                  <th className="px-6 py-2.5 text-right font-medium">New Tax</th>
                  <th className="px-6 py-2.5 text-right font-medium">Old Tax</th>
                  <th className="px-6 py-2.5 text-left font-medium">Best Option</th>
                  <th className="px-6 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scenarios.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(s.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-800">
                      {formatINR(s.comparison.newRegime.grossTotalIncome)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-800">
                      {formatINR(s.comparison.newRegime.totalTax)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-xs tabular-nums text-slate-800">
                      {formatINR(s.comparison.oldRegime.totalTax)}
                    </td>
                    <td className="px-6 py-3 text-xs font-medium text-emerald-700">
                      {s.comparison.recommended === 'new'
                        ? `New (saves ${formatINR(s.comparison.savingsAmount)})`
                        : s.comparison.recommended === 'old'
                          ? `Old (saves ${formatINR(s.comparison.savingsAmount)})`
                          : 'Tie'}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadScenario(s)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-emerald-700 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(s.id)}
                          aria-label={`Delete ${s.name}`}
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Printable Financial Summary Sheet */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">ArthaTax · Financial Summary Report</p>
            <h2 className="text-xl font-semibold text-slate-900">{input.profileName}</h2>
            <p className="text-xs text-slate-500">FY 2025–26 (AY 2026–27) · Generated {new Date().toLocaleDateString('en-IN')}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Optimal Regime</p>
            <p className="text-lg font-semibold text-emerald-700">
              {comparison.recommended === 'new'
                ? 'New Tax Regime'
                : comparison.recommended === 'old'
                  ? 'Old Tax Regime'
                  : 'Both Equal'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs">
          <div>
            <p className="text-slate-500">Gross Total Income</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatINR(comparison.newRegime.grossTotalIncome)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">New Regime Tax</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatINR(comparison.newRegime.totalTax)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Old Regime Tax</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatINR(comparison.oldRegime.totalTax)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Net Regime Saving</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
              {formatINR(comparison.savingsAmount)}
            </p>
          </div>
        </div>

        {advisory && (
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <p className="text-xs font-semibold text-slate-900">AI Optimisation Highlights</p>
            <p className="text-xs leading-relaxed text-slate-700">{advisory.executiveSummary}</p>
            <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
              {advisory.recommendations.map((rec) => (
                <li key={rec.id}>
                  <span className="font-medium text-slate-800">{rec.title} ({rec.section}):</span>{' '}
                  Estimated saving {formatINR(rec.estimatedTaxSaving)} ({rec.regimeApplicability} regime)
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          Disclaimer: Educational tax planning estimate based on Finance Act 2025 (FY 2025–26 / AY 2026–27). Reconcile actual filing figures with Form 16, AIS/TIS, and a qualified Chartered Accountant.
        </p>
      </section>

      {/* Curriculum Stack Mapping & AI Ethics Governance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 no-print">
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">AI Ethics & Governance</h2>
            <button
              type="button"
              onClick={() => onMarkComplete('c5-2')}
              className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              Mark reviewed
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {ETHICS_CHECKLIST.map((item) => (
              <div key={item.title} className="py-3 space-y-1">
                <h3 className="text-sm font-medium text-slate-900">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Curriculum Architecture Mapping</h2>
          <p className="text-xs text-slate-500">
            How each course curriculum concept maps cleanly to this live web application
          </p>
          <div className="divide-y divide-slate-100">
            {CURRICULUM_MODULES.map((mod) => (
              <div key={mod.id} className="py-3 space-y-1">
                <p className="text-xs font-mono text-slate-500">Module {mod.number} · {mod.shortTitle}</p>
                <p className="text-xs text-slate-800">
                  <span className="font-medium">{mod.stackMapping.courseTool}</span> → {mod.stackMapping.appImplementation}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

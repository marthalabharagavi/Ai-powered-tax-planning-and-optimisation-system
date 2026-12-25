import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  ComparisonResult,
  TaxInput,
  buildIncomeCurveData,
  formatINR,
  formatINRCompact,
} from '../lib/taxEngine';

interface ComparatorViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  onMarkComplete: (checklistId: string) => void;
  onNavigateNext: () => void;
}

export function ComparatorView({
  input,
  comparison,
  onMarkComplete,
  onNavigateNext,
}: ComparatorViewProps) {
  const [slabTab, setSlabTab] = useState<'new' | 'old'>('new');
  const { newRegime, oldRegime, recommended, savingsAmount } = comparison;

  const barData = [
    {
      metric: 'Deductions',
      'New Regime': newRegime.totalDeductions,
      'Old Regime': oldRegime.totalDeductions,
    },
    {
      metric: 'Taxable Income',
      'New Regime': newRegime.taxableIncome,
      'Old Regime': oldRegime.taxableIncome,
    },
    {
      metric: 'Total Tax',
      'New Regime': newRegime.totalTax,
      'Old Regime': oldRegime.totalTax,
    },
  ];

  const curveData = useMemo(() => buildIncomeCurveData(input), [input]);

  const activeSlabRegime = slabTab === 'new' ? newRegime : oldRegime;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Module 03 · Deterministic Tax Computation · Data Visualization
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Old vs New Regime Comparator
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Exact FY 2025–26 liability calculation with slab-by-slab breakdown, Section 87A rebate and marginal relief, surcharge, and deduction breakeven analysis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onMarkComplete('c3-1');
            onMarkComplete('c3-2');
            onNavigateNext();
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Next: AI Optimisation
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Verdict Summary Banner (clean hairline border, no thick left bar) */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-800">Recommended Option for FY 2025–26</p>
          <h2 className="text-xl font-semibold text-slate-900">
            {recommended === 'new'
              ? `New Tax Regime saves you ${formatINR(savingsAmount)} per year`
              : recommended === 'old'
                ? `Old Tax Regime saves you ${formatINR(savingsAmount)} per year`
                : 'Both regimes produce the exact same tax liability'}
          </h2>
          <p className="text-xs text-slate-600">
            {recommended === 'new' && comparison.additionalOldDeductionsNeeded > 0
              ? `You would need ${formatINR(comparison.additionalOldDeductionsNeeded)} in additional Old Regime deductions (total ${formatINR(comparison.breakevenOldDeductions)}) just to break even with the New Regime.`
              : recommended === 'old'
                ? `Your current deductions of ${formatINR(oldRegime.totalDeductions)} exceed the Old Regime breakeven threshold of ${formatINR(comparison.breakevenOldDeductions)}.`
                : `Adjust your deductions in Module 02 to see which regime becomes more favourable.`}
          </p>
        </div>
        <div className="flex items-center gap-6 shrink-0 border-t border-emerald-200 pt-3 md:border-t-0 md:pt-0">
          <div>
            <p className="text-[11px] text-slate-500">New Take-Home / mo</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatINR(newRegime.takeHomeMonthly)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Old Take-Home / mo</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatINR(oldRegime.takeHomeMonthly)}
            </p>
          </div>
        </div>
      </div>

      {/* Head-to-Head Ledger Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Computation Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <th className="px-6 py-3 text-left font-medium">Component</th>
                <th className="px-6 py-3 text-right font-medium">
                  New Regime {recommended === 'new' ? '(Recommended)' : ''}
                </th>
                <th className="px-6 py-3 text-right font-medium">
                  Old Regime {recommended === 'old' ? '(Recommended)' : ''}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Gross Total Income</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-900">
                  {formatINR(newRegime.grossTotalIncome)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-900">
                  {formatINR(oldRegime.grossTotalIncome)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Standard Deduction</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  − {formatINR(newRegime.standardDeduction)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  − {formatINR(oldRegime.standardDeduction)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">HRA & Other Exemptions / Chapter VI-A</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  − {formatINR(newRegime.totalDeductions - newRegime.standardDeduction)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  − {formatINR(oldRegime.totalDeductions - oldRegime.standardDeduction)}
                </td>
              </tr>
              <tr className="bg-slate-50/70 font-medium">
                <td className="px-6 py-2.5 text-slate-900">Net Taxable Income</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-900">
                  {formatINR(newRegime.taxableIncome)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-900">
                  {formatINR(oldRegime.taxableIncome)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Income Tax Before Rebate</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(newRegime.taxBeforeRebate)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(oldRegime.taxBeforeRebate)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Rebate u/s 87A</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                  − {formatINR(newRegime.rebate87A)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                  − {formatINR(oldRegime.rebate87A)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Marginal Relief u/s 87A</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-emerald-700">
                  − {formatINR(newRegime.marginalRelief87A)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-500">
                  ₹0
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Surcharge (after marginal relief)</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(newRegime.surcharge)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(oldRegime.surcharge)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-slate-700">Health & Education Cess (4%)</td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(newRegime.cess)}
                </td>
                <td className="px-6 py-2.5 text-right font-mono tabular-nums text-slate-700">
                  {formatINR(oldRegime.cess)}
                </td>
              </tr>
              <tr className="bg-slate-50 font-semibold">
                <td className="px-6 py-3.5 text-slate-900">Total Tax Payable</td>
                <td className={`px-6 py-3.5 text-right font-mono tabular-nums ${recommended === 'new' ? 'text-emerald-700' : 'text-slate-900'}`}>
                  {formatINR(newRegime.totalTax)}
                </td>
                <td className={`px-6 py-3.5 text-right font-mono tabular-nums ${recommended === 'old' ? 'text-emerald-700' : 'text-slate-900'}`}>
                  {formatINR(oldRegime.totalTax)}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-2.5 text-xs text-slate-500">Effective Tax Rate (% of Gross)</td>
                <td className="px-6 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                  {newRegime.effectiveRate.toFixed(2)}%
                </td>
                <td className="px-6 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                  {oldRegime.effectiveRate.toFixed(2)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Regime Structure Comparison</h2>
            <p className="text-xs text-slate-500">Deductions, taxable base, and final tax payable (INR)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  formatter={(value) => formatINR(Number(value))}
                  contentStyle={{ borderRadius: 8, borderColor: '#cbd5e1', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="New Regime" fill="#047857" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Old Regime" fill="#475569" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Tax Liability Curve (₹6L – ₹40L)</h2>
            <p className="text-xs text-slate-500">
              Holding your current deduction profile steady as gross salary rises
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curveData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  formatter={(value) => formatINR(Number(value))}
                  contentStyle={{ borderRadius: 8, borderColor: '#cbd5e1', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="newTax" name="New Regime Tax" stroke="#047857" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="oldTax" name="Old Regime Tax" stroke="#475569" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Slab-by-Slab Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Slab-by-Slab Tax Breakdown</h2>
            <p className="text-xs text-slate-500">
              Taxable income of{' '}
              <span className="font-mono text-slate-800 tabular-nums">
                {formatINR(activeSlabRegime.taxableIncome)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSlabTab('new')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                slabTab === 'new' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              New Regime Slabs
            </button>
            <button
              type="button"
              onClick={() => setSlabTab('old')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                slabTab === 'old' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Old Regime Slabs
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                <th className="px-6 py-2.5 text-left font-medium">Income Slab</th>
                <th className="px-6 py-2.5 text-right font-medium">Rate</th>
                <th className="px-6 py-2.5 text-right font-medium">Amount in Slab</th>
                <th className="px-6 py-2.5 text-right font-medium">Tax Computed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeSlabRegime.slabBreakdown.map((row) => (
                <tr key={row.rangeLabel} className={row.taxableAmount > 0 ? '' : 'opacity-45'}>
                  <td className="px-6 py-2.5 font-mono text-xs text-slate-800 tabular-nums">{row.rangeLabel}</td>
                  <td className="px-6 py-2.5 text-right font-mono text-xs text-slate-700 tabular-nums">{row.rate}%</td>
                  <td className="px-6 py-2.5 text-right font-mono text-xs text-slate-800 tabular-nums">
                    {formatINR(row.taxableAmount)}
                  </td>
                  <td className="px-6 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {formatINR(row.taxAmount)}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-semibold">
                <td className="px-6 py-3 text-xs text-slate-900" colSpan={3}>
                  Total Tax Before Rebate & Cess
                </td>
                <td className="px-6 py-3 text-right font-mono text-xs text-slate-900 tabular-nums">
                  {formatINR(activeSlabRegime.taxBeforeRebate)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

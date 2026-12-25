import { useState } from 'react';
import { ArrowRight, Loader2, Wand2 } from 'lucide-react';
import {
  AgeGroup,
  CityType,
  ComparisonResult,
  EmployerType,
  TaxInput,
  computeHRAExemption,
  formatINR,
} from '../lib/taxEngine';

interface IncomeDeductionsViewProps {
  input: TaxInput;
  comparison: ComparisonResult;
  onChange: (next: TaxInput) => void;
  onMarkComplete: (checklistId: string) => void;
  onNavigateNext: () => void;
}

const NL_EXAMPLES = [
  'I am a 31-year-old private salaried engineer in Bangalore earning ₹18 lakh CTC with ₹8.5L basic, ₹3.4L HRA, paying ₹28k/month rent. I invest ₹1.5L in PPF/ELSS, ₹50k in NPS, and pay ₹25k self + ₹40k senior parents health insurance.',
  'Government employee earning ₹14.5 lakh total salary with ₹7L basic in a non-metro city, ₹90k employer NPS, ₹1.2L 80C, and ₹15k bank savings interest.',
  'Senior citizen aged 66 with ₹9L pension, ₹2.2L rental income, ₹1.8L FD interest, ₹1.5L in 80C, and ₹48k health insurance.',
];

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  hint?: string;
  cap?: number;
}

function NumberField({ label, value, onChange, hint, cap }: NumberFieldProps) {
  const overCap = cap !== undefined && value > cap;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-slate-700">{label}</label>
        {cap !== undefined && (
          <span className={`font-mono text-[11px] tabular-nums ${overCap ? 'text-amber-700 font-medium' : 'text-slate-400'}`}>
            Cap {formatINR(cap)}
          </span>
        )}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
          ₹
        </span>
        <input
          type="number"
          min={0}
          step={1000}
          value={value || ''}
          placeholder="0"
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0);
          }}
          className={`w-full rounded-lg border bg-white py-2 pl-7 pr-3 font-mono text-sm text-slate-900 tabular-nums focus:outline-none ${
            overCap
              ? 'border-amber-400 focus:border-amber-600'
              : 'border-slate-300 focus:border-emerald-700'
          }`}
        />
      </div>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
      {overCap && (
        <p className="text-[11px] text-amber-700">
          Excess above {formatINR(cap!)} will be automatically capped in calculations.
        </p>
      )}
    </div>
  );
}

export function IncomeDeductionsView({
  input,
  comparison,
  onChange,
  onMarkComplete,
  onNavigateNext,
}: IncomeDeductionsViewProps) {
  const [nlText, setNlText] = useState('');
  const [nlLoading, setNlLoading] = useState(false);
  const [nlError, setNlError] = useState('');
  const [nlNotes, setNlNotes] = useState('');

  const hraDetails = computeHRAExemption(input);
  const max80CCD2New = input.isSalaried ? Math.round(input.basicSalary * 0.14) : 0;
  const max80CCD2Old = input.isSalaried
    ? Math.round(input.basicSalary * (input.employerType === 'government' ? 0.14 : 0.1))
    : 0;
  const self80DCap = input.ageGroup === 'under60' ? 25000 : 50000;
  const parents80DCap = input.parentsAreSenior ? 50000 : 25000;

  function update<K extends keyof TaxInput>(key: K, value: TaxInput[K]) {
    onChange({ ...input, [key]: value });
  }

  async function handleParseNL(textToParse?: string) {
    const desc = (textToParse ?? nlText).trim();
    if (!desc) return;
    setNlText(desc);
    setNlLoading(true);
    setNlError('');
    setNlNotes('');
    try {
      const resp = await fetch('/api/tax/parse-nl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not parse description.');
      }
      const p = data.parsed ?? {};
      const numOrPrev = (k: keyof TaxInput) =>
        typeof p[k] === 'number' && Number.isFinite(p[k]) && p[k] >= 0 ? Math.round(p[k]) : (input[k] as number);

      onChange({
        ...input,
        profileName: 'Parsed NLP Profile',
        ageGroup: (['under60', 'senior60to80', 'super80plus'].includes(p.ageGroup)
          ? p.ageGroup
          : input.ageGroup) as AgeGroup,
        employerType: (['private', 'government'].includes(p.employerType)
          ? p.employerType
          : input.employerType) as EmployerType,
        isSalaried: typeof p.isSalaried === 'boolean' ? p.isSalaried : input.isSalaried,
        cityType: (['metro', 'non_metro'].includes(p.cityType)
          ? p.cityType
          : input.cityType) as CityType,
        basicSalary: numOrPrev('basicSalary'),
        hraReceived: numOrPrev('hraReceived'),
        specialAllowance: numOrPrev('specialAllowance'),
        bonusOrVariable: numOrPrev('bonusOrVariable'),
        rentalIncome: numOrPrev('rentalIncome'),
        savingsInterest: numOrPrev('savingsInterest'),
        fdInterest: numOrPrev('fdInterest'),
        otherIncome: numOrPrev('otherIncome'),
        annualRentPaid: numOrPrev('annualRentPaid'),
        homeLoanInterestSelf: numOrPrev('homeLoanInterestSelf'),
        sec80C: numOrPrev('sec80C'),
        sec80CCD1B: numOrPrev('sec80CCD1B'),
        sec80CCD2: numOrPrev('sec80CCD2'),
        sec80DSelf: numOrPrev('sec80DSelf'),
        sec80DParents: numOrPrev('sec80DParents'),
        parentsAreSenior:
          typeof p.parentsAreSenior === 'boolean' ? p.parentsAreSenior : input.parentsAreSenior,
        sec80E: numOrPrev('sec80E'),
        sec80G: numOrPrev('sec80G'),
        lta: numOrPrev('lta'),
        professionalTax: numOrPrev('professionalTax'),
      });
      setNlNotes(typeof p.extractionNotes === 'string' ? p.extractionNotes : 'Profile fields updated from your description.');
      onMarkComplete('c2-1');
    } catch (err) {
      setNlError(err instanceof Error ? err.message : 'Unable to parse profile.');
    } finally {
      setNlLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Module 02 · Prompt Engineering · NLP · Critical Thinking
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Income & Deduction Requirements
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Describe your salary and investments in plain English using NLP extraction, or fine-tune each statutory component directly below.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onMarkComplete('c2-2');
            onNavigateNext();
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Next: Regime Comparator
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* NLP Natural-Language Input Parser */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Natural-Language Profile Parser</h2>
            <p className="text-xs text-slate-500">
              Extracts structured FY 2025–26 income & deduction fields via Gemini JSON Schema
            </p>
          </div>
          <span className="text-xs text-slate-400">No PAN or personal IDs required</span>
        </div>

        <textarea
          rows={3}
          value={nlText}
          onChange={(e) => setNlText(e.target.value)}
          placeholder="Example: I earn ₹18 lakh salary in Mumbai with ₹9L basic and pay ₹30k rent/month. I invest ₹1.5L in ELSS/PPF and ₹25k in health insurance..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {NL_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setNlText(ex)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Sample {i + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={nlLoading || !nlText.trim()}
            onClick={() => handleParseNL()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {nlLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Extract into Form
          </button>
        </div>

        {nlError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
            {nlError}
          </div>
        )}
        {nlNotes && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900">
            <span className="font-semibold">Extraction notes:</span> {nlNotes}
          </div>
        )}
      </section>

      {/* Live Sticky Summary Strip inside workbench */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:grid-cols-4">
        <div className="bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Gross Total Income</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
            {formatINR(comparison.newRegime.grossTotalIncome)}
          </p>
        </div>
        <div className="bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Allowed Deductions (Old)</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
            {formatINR(comparison.oldRegime.totalDeductions)}
          </p>
        </div>
        <div className="bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">New Regime Tax</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
            {formatINR(comparison.newRegime.totalTax)}
          </p>
        </div>
        <div className="bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Old Regime Tax</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
            {formatINR(comparison.oldRegime.totalTax)}
          </p>
        </div>
      </div>

      {/* Main Two-Column Input Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Taxpayer Profile & Income Sources */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900">Taxpayer Profile</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-slate-700">Scenario Label</label>
                <input
                  type="text"
                  value={input.profileName}
                  onChange={(e) => update('profileName', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Age Category</label>
                <select
                  value={input.ageGroup}
                  onChange={(e) => update('ageGroup', e.target.value as AgeGroup)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="under60">Below 60 years</option>
                  <option value="senior60to80">Senior (60–80 years)</option>
                  <option value="super80plus">Super Senior (80+ years)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">Employer Sector</label>
                <select
                  value={input.employerType}
                  onChange={(e) => update('employerType', e.target.value as EmployerType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="private">Private Sector</option>
                  <option value="government">Central / State Govt</option>
                </select>
              </div>

              <div className="flex items-center gap-3 sm:col-span-2 pt-1">
                <input
                  id="salaried-toggle"
                  type="checkbox"
                  checked={input.isSalaried}
                  onChange={(e) => update('isSalaried', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                />
                <label htmlFor="salaried-toggle" className="text-xs text-slate-700">
                  Salaried or pensioner (eligible for Standard Deduction: ₹75K New / ₹50K Old)
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900">Annual Income Sources</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                label="Basic Salary / Pension"
                value={input.basicSalary}
                onChange={(v) => update('basicSalary', v)}
              />
              <NumberField
                label="HRA Received"
                value={input.hraReceived}
                onChange={(v) => update('hraReceived', v)}
              />
              <NumberField
                label="Special & Other Allowances"
                value={input.specialAllowance}
                onChange={(v) => update('specialAllowance', v)}
              />
              <NumberField
                label="Bonus / Variable Pay"
                value={input.bonusOrVariable}
                onChange={(v) => update('bonusOrVariable', v)}
              />
              <NumberField
                label="Net Rental Income"
                value={input.rentalIncome}
                onChange={(v) => update('rentalIncome', v)}
                hint="After municipal tax & 30% standard deduction"
              />
              <NumberField
                label="Savings Bank Interest"
                value={input.savingsInterest}
                onChange={(v) => update('savingsInterest', v)}
              />
              <NumberField
                label="Fixed Deposit / Bond Interest"
                value={input.fdInterest}
                onChange={(v) => update('fdInterest', v)}
              />
              <NumberField
                label="Other Income"
                value={input.otherIncome}
                onChange={(v) => update('otherIncome', v)}
              />
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Housing & HRA Calculator (Old Regime)</h2>
              <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                Exemption: {formatINR(hraDetails.exemption)}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                label="Annual Rent Paid"
                value={input.annualRentPaid}
                onChange={(v) => update('annualRentPaid', v)}
              />
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">City Classification</label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => update('cityType', 'metro')}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      input.cityType === 'metro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Metro (50%)
                  </button>
                  <button
                    type="button"
                    onClick={() => update('cityType', 'non_metro')}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      input.cityType === 'non_metro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Non-Metro (40%)
                  </button>
                </div>
              </div>
              <div className="sm:col-span-2">
                <NumberField
                  label="Home Loan Interest — Sec 24(b) (Self-Occupied)"
                  value={input.homeLoanInterestSelf}
                  onChange={(v) => update('homeLoanInterestSelf', v)}
                  cap={200000}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-xs">
              <div>
                <p className="text-slate-500">Actual HRA</p>
                <p className="font-mono font-medium text-slate-800 tabular-nums">{formatINR(hraDetails.actualHRA)}</p>
              </div>
              <div>
                <p className="text-slate-500">Rent − 10% Basic</p>
                <p className="font-mono font-medium text-slate-800 tabular-nums">{formatINR(hraDetails.rentMinus10Percent)}</p>
              </div>
              <div>
                <p className="text-slate-500">{input.cityType === 'metro' ? '50%' : '40%'} of Basic</p>
                <p className="font-mono font-medium text-slate-800 tabular-nums">{formatINR(hraDetails.metroLimit)}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Deductions & Exemptions */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Statutory Deductions (Chapter VI-A)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Only Section 80CCD(2) (Employer NPS) applies under the New Regime; others apply under the Old Regime.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                label="Section 80C (EPF, PPF, ELSS, LIC)"
                value={input.sec80C}
                onChange={(v) => update('sec80C', v)}
                cap={150000}
              />
              <NumberField
                label="Section 80CCD(1B) (Self NPS)"
                value={input.sec80CCD1B}
                onChange={(v) => update('sec80CCD1B', v)}
                cap={50000}
              />
              <div className="sm:col-span-2">
                <NumberField
                  label="Section 80CCD(2) (Employer NPS — Both Regimes)"
                  value={input.sec80CCD2}
                  onChange={(v) => update('sec80CCD2', v)}
                  cap={max80CCD2New}
                  hint={`Allowed up to ${formatINR(max80CCD2New)} (14% basic) in New Regime and ${formatINR(max80CCD2Old)} in Old Regime.`}
                />
              </div>
              <NumberField
                label="Section 80D (Self & Family)"
                value={input.sec80DSelf}
                onChange={(v) => update('sec80DSelf', v)}
                cap={self80DCap}
              />
              <NumberField
                label="Section 80D (Parents)"
                value={input.sec80DParents}
                onChange={(v) => update('sec80DParents', v)}
                cap={parents80DCap}
              />
              <div className="sm:col-span-2 flex items-center gap-3">
                <input
                  id="parents-senior"
                  type="checkbox"
                  checked={input.parentsAreSenior}
                  onChange={(e) => update('parentsAreSenior', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                />
                <label htmlFor="parents-senior" className="text-xs text-slate-700">
                  Parents are senior citizens (60+ years — raises parents 80D cap to ₹50,000)
                </label>
              </div>
              <NumberField
                label="Section 80E (Education Loan Interest)"
                value={input.sec80E}
                onChange={(v) => update('sec80E', v)}
              />
              <NumberField
                label="Section 80G (Eligible Donations)"
                value={input.sec80G}
                onChange={(v) => update('sec80G', v)}
              />
              <NumberField
                label="LTA Exemption (Sec 10(5))"
                value={input.lta}
                onChange={(v) => update('lta', v)}
              />
              <NumberField
                label="Professional Tax (Sec 16(iii))"
                value={input.professionalTax}
                onChange={(v) => update('professionalTax', v)}
                cap={2500}
              />
            </div>
          </section>

          {/* Statutory Deduction Utilization Table */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">Deduction Utilization (Old Regime)</h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Total {formatINR(comparison.oldRegime.totalDeductions)}
              </span>
            </div>
            <div className="divide-y divide-slate-100 px-5 py-2">
              {comparison.oldRegime.deductionBreakdown
                .filter((d) => d.cap !== null && d.cap > 0)
                .map((d) => {
                  const pct = Math.min(100, Math.round((d.allowed / (d.cap || 1)) * 100));
                  return (
                    <div key={d.section + d.label} className="py-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="text-slate-700 truncate">
                          <span className="font-mono text-slate-500 mr-1.5">{d.section}</span>
                          {d.label}
                        </span>
                        <span className="font-mono text-slate-900 tabular-nums shrink-0">
                          {formatINR(d.allowed)} / {formatINR(d.cap!)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-transform duration-200 origin-left ${
                            pct >= 100 ? 'bg-emerald-700' : 'bg-slate-600'
                          }`}
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

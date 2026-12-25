export type AgeGroup = 'under60' | 'senior60to80' | 'super80plus';
export type EmployerType = 'private' | 'government';
export type CityType = 'metro' | 'non_metro';

export interface TaxInput {
  profileName: string;
  ageGroup: AgeGroup;
  employerType: EmployerType;
  isSalaried: boolean;
  // Income components (annual INR)
  basicSalary: number;
  hraReceived: number;
  specialAllowance: number;
  bonusOrVariable: number;
  rentalIncome: number; // net annual value of let-out house property
  savingsInterest: number;
  fdInterest: number;
  otherIncome: number;
  // Housing & Rent (for HRA / 24b)
  annualRentPaid: number;
  cityType: CityType;
  homeLoanInterestSelf: number; // Sec 24(b), max ₹2,00,000 (Old)
  // Deductions & Exemptions (annual INR)
  sec80C: number; // EPF, PPF, ELSS, LIC, tuition, max ₹1,50,000 (Old)
  sec80CCD1B: number; // Self NPS Tier-1, max ₹50,000 (Old)
  sec80CCD2: number; // Employer NPS, max 14% basic (New) / 10% private or 14% govt (Old)
  sec80DSelf: number; // Health insurance self/family (max ₹25k, or ₹50k if senior)
  sec80DParents: number; // Health insurance parents (max ₹25k, or ₹50k if senior parents)
  parentsAreSenior: boolean;
  sec80E: number; // Education loan interest (no upper cap, Old)
  sec80G: number; // Eligible donations (Old)
  lta: number; // Leave Travel Allowance exemption (Old)
  professionalTax: number; // max ₹2,500 (Old)
}

export interface SlabRow {
  rangeLabel: string;
  from: number;
  to: number | null;
  rate: number; // percentage e.g. 5, 10, 30
  taxableAmount: number;
  taxAmount: number;
}

export interface DeductionItem {
  section: string;
  label: string;
  claimed: number;
  allowed: number;
  cap: number | null;
  note: string;
}

export interface RegimeResult {
  regime: 'new' | 'old';
  grossTotalIncome: number;
  grossSalary: number;
  otherSourcesIncome: number;
  standardDeduction: number;
  hraExemption: number;
  otherExemptions: number; // LTA + Professional Tax
  totalDeductions: number;
  deductionBreakdown: DeductionItem[];
  taxableIncome: number;
  slabBreakdown: SlabRow[];
  taxBeforeRebate: number;
  rebate87A: number;
  marginalRelief87A: number;
  taxAfterRebate: number;
  surcharge: number;
  surchargeMarginalRelief: number;
  cess: number;
  totalTax: number;
  effectiveRate: number; // percentage of grossTotalIncome
  marginalRate: number; // top slab rate including cess
  takeHomeAnnual: number;
  takeHomeMonthly: number;
}

export interface ComparisonResult {
  newRegime: RegimeResult;
  oldRegime: RegimeResult;
  recommended: 'new' | 'old' | 'tie';
  savingsAmount: number;
  breakevenOldDeductions: number; // Extra deductions needed in Old to match New
  additionalOldDeductionsNeeded: number;
}

export interface SavedScenario {
  id: string;
  name: string;
  createdAt: string;
  input: TaxInput;
  comparison: ComparisonResult;
}

export interface AIRecommendation {
  id: string;
  title: string;
  section: string;
  regimeApplicability: 'New' | 'Old' | 'Both';
  actionSummary: string;
  estimatedTaxSaving: number;
  additionalInvestmentNeeded: number;
  priority: 'High' | 'Medium' | 'Low';
  lockInOrLiquidity: string;
  rationale: string;
  rubric?: {
    relevanceScore: number; // 1-5
    practicalityScore: number; // 1-5
    complianceNote: string;
    verdict: 'Strong Fit' | 'Situational' | 'Verify First';
  };
}

export interface AIAdvisoryResponse {
  executiveSummary: string;
  recommendedStrategy: string;
  recommendations: AIRecommendation[];
  potentialTotalExtraSaving: number;
  governanceNote: string;
  generatedAt: string;
}

export const DEFAULT_TAX_INPUT: TaxInput = {
  profileName: 'Mid-Career Salaried (FY 2025–26)',
  ageGroup: 'under60',
  employerType: 'private',
  isSalaried: true,
  basicSalary: 900000,
  hraReceived: 360000,
  specialAllowance: 340000,
  bonusOrVariable: 0,
  rentalIncome: 0,
  savingsInterest: 18000,
  fdInterest: 12000,
  otherIncome: 0,
  annualRentPaid: 360000,
  cityType: 'metro',
  homeLoanInterestSelf: 0,
  sec80C: 150000,
  sec80CCD1B: 50000,
  sec80CCD2: 0,
  sec80DSelf: 25000,
  sec80DParents: 35000,
  parentsAreSenior: true,
  sec80E: 0,
  sec80G: 0,
  lta: 0,
  professionalTax: 2400,
};

export const TAX_PRESETS: { id: string; label: string; subtitle: string; input: TaxInput }[] = [
  {
    id: 'early-career',
    label: 'Early Career',
    subtitle: '₹9.5L · Zero Tax in New',
    input: {
      ...DEFAULT_TAX_INPUT,
      profileName: 'Early Career Salaried',
      basicSalary: 500000,
      hraReceived: 200000,
      specialAllowance: 250000,
      savingsInterest: 12000,
      fdInterest: 0,
      annualRentPaid: 180000,
      sec80C: 60000,
      sec80CCD1B: 0,
      sec80DSelf: 15000,
      sec80DParents: 0,
      parentsAreSenior: false,
      professionalTax: 2400,
    },
  },
  {
    id: 'mid-career',
    label: 'Mid-Career',
    subtitle: '₹16.3L · Close Regime Duel',
    input: DEFAULT_TAX_INPUT,
  },
  {
    id: 'senior-tech',
    label: 'Senior Professional',
    subtitle: '₹28.5L · High Deductions',
    input: {
      ...DEFAULT_TAX_INPUT,
      profileName: 'Senior Professional',
      basicSalary: 1400000,
      hraReceived: 560000,
      specialAllowance: 540000,
      bonusOrVariable: 300000,
      savingsInterest: 25000,
      fdInterest: 40000,
      annualRentPaid: 540000,
      cityType: 'metro',
      homeLoanInterestSelf: 180000,
      sec80C: 150000,
      sec80CCD1B: 50000,
      sec80CCD2: 140000,
      sec80DSelf: 25000,
      sec80DParents: 50000,
      parentsAreSenior: true,
      lta: 40000,
      professionalTax: 2500,
    },
  },
  {
    id: 'senior-citizen',
    label: 'Senior Citizen',
    subtitle: '₹14.0L · Pension + FD',
    input: {
      ...DEFAULT_TAX_INPUT,
      profileName: 'Senior Citizen (60–80)',
      ageGroup: 'senior60to80',
      isSalaried: true,
      basicSalary: 850000,
      hraReceived: 0,
      specialAllowance: 0,
      bonusOrVariable: 0,
      rentalIncome: 250000,
      savingsInterest: 45000,
      fdInterest: 255000,
      annualRentPaid: 0,
      sec80C: 150000,
      sec80CCD1B: 0,
      sec80DSelf: 50000,
      sec80DParents: 0,
      parentsAreSenior: false,
      sec80CCD2: 0,
      professionalTax: 0,
    },
  },
];

function nonNeg(val: number): number {
  return Number.isFinite(val) && val > 0 ? Math.round(val) : 0;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(abs);
  return `${rounded < 0 ? '-' : ''}₹${formatted}`;
}

export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs)}`;
}

interface SlabDef {
  from: number;
  to: number | null;
  rate: number;
  label: string;
}

export function getNewRegimeSlabs(): SlabDef[] {
  return [
    { from: 0, to: 400000, rate: 0, label: 'Up to ₹4,00,000' },
    { from: 400000, to: 800000, rate: 5, label: '₹4,00,001 – ₹8,00,000' },
    { from: 800000, to: 1200000, rate: 10, label: '₹8,00,001 – ₹12,00,000' },
    { from: 1200000, to: 1600000, rate: 15, label: '₹12,00,001 – ₹16,00,000' },
    { from: 1600000, to: 2000000, rate: 20, label: '₹16,00,001 – ₹20,00,000' },
    { from: 2000000, to: 2400000, rate: 25, label: '₹20,00,001 – ₹24,00,000' },
    { from: 2400000, to: null, rate: 30, label: 'Above ₹24,00,000' },
  ];
}

export function getOldRegimeSlabs(ageGroup: AgeGroup): SlabDef[] {
  if (ageGroup === 'super80plus') {
    return [
      { from: 0, to: 500000, rate: 0, label: 'Up to ₹5,00,000' },
      { from: 500000, to: 1000000, rate: 20, label: '₹5,00,001 – ₹10,00,000' },
      { from: 1000000, to: null, rate: 30, label: 'Above ₹10,00,000' },
    ];
  }
  if (ageGroup === 'senior60to80') {
    return [
      { from: 0, to: 300000, rate: 0, label: 'Up to ₹3,00,000' },
      { from: 300000, to: 500000, rate: 5, label: '₹3,00,001 – ₹5,00,000' },
      { from: 500000, to: 1000000, rate: 20, label: '₹5,00,001 – ₹10,00,000' },
      { from: 1000000, to: null, rate: 30, label: 'Above ₹10,00,000' },
    ];
  }
  return [
    { from: 0, to: 250000, rate: 0, label: 'Up to ₹2,50,000' },
    { from: 250000, to: 500000, rate: 5, label: '₹2,50,001 – ₹5,00,000' },
    { from: 500000, to: 1000000, rate: 20, label: '₹5,00,001 – ₹10,00,000' },
    { from: 1000000, to: null, rate: 30, label: 'Above ₹10,00,000' },
  ];
}

function computeSlabs(taxableIncome: number, defs: SlabDef[]): { rows: SlabRow[]; total: number; topRate: number } {
  const rows: SlabRow[] = [];
  let total = 0;
  let topRate = 0;

  for (const d of defs) {
    if (taxableIncome <= d.from) {
      rows.push({
        rangeLabel: d.label,
        from: d.from,
        to: d.to,
        rate: d.rate,
        taxableAmount: 0,
        taxAmount: 0,
      });
      continue;
    }
    const upper = d.to === null ? taxableIncome : Math.min(taxableIncome, d.to);
    const span = Math.max(0, upper - d.from);
    const tax = (span * d.rate) / 100;
    if (span > 0) topRate = d.rate;
    total += tax;
    rows.push({
      rangeLabel: d.label,
      from: d.from,
      to: d.to,
      rate: d.rate,
      taxableAmount: Math.round(span),
      taxAmount: Math.round(tax),
    });
  }

  return { rows, total: Math.round(total), topRate };
}

function calculateSurcharge(
  taxAfterRebate: number,
  taxableIncome: number,
  regime: 'new' | 'old',
  ageGroup: AgeGroup
): { surcharge: number; relief: number } {
  if (taxAfterRebate <= 0 || taxableIncome <= 5000000) {
    return { surcharge: 0, relief: 0 };
  }

  let rate = 0;
  let threshold = 5000000;
  let prevRate = 0;

  if (taxableIncome > 50000000) {
    rate = regime === 'new' ? 0.25 : 0.37;
    threshold = 50000000;
    prevRate = 0.25;
  } else if (taxableIncome > 20000000) {
    rate = 0.25;
    threshold = 20000000;
    prevRate = 0.15;
  } else if (taxableIncome > 10000000) {
    rate = 0.15;
    threshold = 10000000;
    prevRate = 0.1;
  } else {
    rate = 0.1;
    threshold = 5000000;
    prevRate = 0;
  }

  const rawSurcharge = taxAfterRebate * rate;
  const defs = regime === 'new' ? getNewRegimeSlabs() : getOldRegimeSlabs(ageGroup);
  const taxAtThreshold = computeSlabs(threshold, defs).total;
  const totalAtThreshold = taxAtThreshold * (1 + prevRate);
  const excessIncome = taxableIncome - threshold;
  const maxAllowedTotal = totalAtThreshold + excessIncome;
  const actualTotal = taxAfterRebate + rawSurcharge;

  if (actualTotal > maxAllowedTotal) {
    const relief = Math.round(actualTotal - maxAllowedTotal);
    return { surcharge: Math.max(0, Math.round(rawSurcharge - relief)), relief };
  }

  return { surcharge: Math.round(rawSurcharge), relief: 0 };
}

export function computeHRAExemption(input: TaxInput): {
  actualHRA: number;
  rentMinus10Percent: number;
  metroLimit: number;
  exemption: number;
} {
  if (!input.isSalaried) {
    return { actualHRA: 0, rentMinus10Percent: 0, metroLimit: 0, exemption: 0 };
  }
  const basic = nonNeg(input.basicSalary);
  const actualHRA = nonNeg(input.hraReceived);
  const rent = nonNeg(input.annualRentPaid);
  if (actualHRA === 0 || rent === 0) {
    return { actualHRA, rentMinus10Percent: 0, metroLimit: Math.round(basic * (input.cityType === 'metro' ? 0.5 : 0.4)), exemption: 0 };
  }
  const rentMinus10Percent = Math.max(0, Math.round(rent - basic * 0.1));
  const metroLimit = Math.round(basic * (input.cityType === 'metro' ? 0.5 : 0.4));
  const exemption = Math.min(actualHRA, rentMinus10Percent, metroLimit);
  return { actualHRA, rentMinus10Percent, metroLimit, exemption };
}

export function computeNewRegime(input: TaxInput): RegimeResult {
  const grossSalary = input.isSalaried
    ? nonNeg(input.basicSalary) + nonNeg(input.hraReceived) + nonNeg(input.specialAllowance) + nonNeg(input.bonusOrVariable)
    : 0;
  const otherSourcesIncome =
    nonNeg(input.rentalIncome) +
    nonNeg(input.savingsInterest) +
    nonNeg(input.fdInterest) +
    nonNeg(input.otherIncome);
  const grossTotalIncome = grossSalary + otherSourcesIncome;

  const standardDeduction = input.isSalaried ? Math.min(75000, grossSalary) : 0;
  const max80CCD2 = input.isSalaried ? Math.round(nonNeg(input.basicSalary) * 0.14) : 0;
  const allowed80CCD2 = Math.min(nonNeg(input.sec80CCD2), max80CCD2);

  const deductionBreakdown: DeductionItem[] = [
    {
      section: 'Sec 16(ia)',
      label: 'Standard Deduction (Salaried / Pensioner)',
      claimed: input.isSalaried ? 75000 : 0,
      allowed: standardDeduction,
      cap: 75000,
      note: 'Enhanced to ₹75,000 under New Regime for FY 2025–26.',
    },
    {
      section: 'Sec 80CCD(2)',
      label: 'Employer NPS Contribution',
      claimed: nonNeg(input.sec80CCD2),
      allowed: allowed80CCD2,
      cap: max80CCD2,
      note: 'Up to 14% of basic salary eligible under New Regime.',
    },
  ];

  const totalDeductions = standardDeduction + allowed80CCD2;
  const taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);
  const slabDefs = getNewRegimeSlabs();
  const { rows: slabBreakdown, total: taxBeforeRebate, topRate } = computeSlabs(taxableIncome, slabDefs);

  let rebate87A = 0;
  let marginalRelief87A = 0;
  if (taxableIncome <= 1200000) {
    rebate87A = Math.min(taxBeforeRebate, 60000);
  } else {
    const excessOver12L = taxableIncome - 1200000;
    if (taxBeforeRebate > excessOver12L) {
      marginalRelief87A = taxBeforeRebate - excessOver12L;
    }
  }

  const taxAfterRebate = Math.max(0, taxBeforeRebate - rebate87A - marginalRelief87A);
  const { surcharge, relief: surchargeMarginalRelief } = calculateSurcharge(
    taxAfterRebate,
    taxableIncome,
    'new',
    input.ageGroup
  );
  const cess = Math.round((taxAfterRebate + surcharge) * 0.04);
  const totalTax = taxAfterRebate + surcharge + cess;
  const effectiveRate = grossTotalIncome > 0 ? (totalTax / grossTotalIncome) * 100 : 0;

  return {
    regime: 'new',
    grossTotalIncome,
    grossSalary,
    otherSourcesIncome,
    standardDeduction,
    hraExemption: 0,
    otherExemptions: 0,
    totalDeductions,
    deductionBreakdown,
    taxableIncome,
    slabBreakdown,
    taxBeforeRebate,
    rebate87A,
    marginalRelief87A,
    taxAfterRebate,
    surcharge,
    surchargeMarginalRelief,
    cess,
    totalTax,
    effectiveRate,
    marginalRate: taxableIncome <= 1200000 ? 0 : Number((topRate * 1.04).toFixed(2)),
    takeHomeAnnual: Math.max(0, grossTotalIncome - totalTax),
    takeHomeMonthly: Math.max(0, Math.round((grossTotalIncome - totalTax) / 12)),
  };
}

export function computeOldRegime(input: TaxInput): RegimeResult {
  const grossSalary = input.isSalaried
    ? nonNeg(input.basicSalary) + nonNeg(input.hraReceived) + nonNeg(input.specialAllowance) + nonNeg(input.bonusOrVariable)
    : 0;
  const otherSourcesIncome =
    nonNeg(input.rentalIncome) +
    nonNeg(input.savingsInterest) +
    nonNeg(input.fdInterest) +
    nonNeg(input.otherIncome);
  const grossTotalIncome = grossSalary + otherSourcesIncome;

  const standardDeduction = input.isSalaried ? Math.min(50000, grossSalary) : 0;
  const hraCalc = computeHRAExemption(input);
  const hraExemption = hraCalc.exemption;
  const allowedLTA = input.isSalaried ? nonNeg(input.lta) : 0;
  const allowedPT = input.isSalaried ? Math.min(nonNeg(input.professionalTax), 2500) : 0;
  const allowed24b = Math.min(nonNeg(input.homeLoanInterestSelf), 200000);
  const allowed80C = Math.min(nonNeg(input.sec80C), 150000);
  const allowed80CCD1B = Math.min(nonNeg(input.sec80CCD1B), 50000);

  const ccd2Percent = input.employerType === 'government' ? 0.14 : 0.1;
  const max80CCD2 = input.isSalaried ? Math.round(nonNeg(input.basicSalary) * ccd2Percent) : 0;
  const allowed80CCD2 = Math.min(nonNeg(input.sec80CCD2), max80CCD2);

  const selfCap = input.ageGroup === 'under60' ? 25000 : 50000;
  const parentCap = input.parentsAreSenior ? 50000 : 25000;
  const allowed80DSelf = Math.min(nonNeg(input.sec80DSelf), selfCap);
  const allowed80DParents = Math.min(nonNeg(input.sec80DParents), parentCap);
  const allowed80E = nonNeg(input.sec80E);
  const allowed80G = nonNeg(input.sec80G);

  const savingsCap = input.ageGroup === 'under60' ? 10000 : 50000;
  const savingsEligible =
    input.ageGroup === 'under60'
      ? nonNeg(input.savingsInterest)
      : nonNeg(input.savingsInterest) + nonNeg(input.fdInterest);
  const allowed80TTA = Math.min(savingsEligible, savingsCap);

  const deductionBreakdown: DeductionItem[] = [
    {
      section: 'Sec 16(ia)',
      label: 'Standard Deduction',
      claimed: input.isSalaried ? 50000 : 0,
      allowed: standardDeduction,
      cap: 50000,
      note: '₹50,000 flat deduction for salaried and pensioners.',
    },
    {
      section: 'Sec 10(13A)',
      label: 'HRA Exemption',
      claimed: nonNeg(input.hraReceived),
      allowed: hraExemption,
      cap: hraCalc.metroLimit,
      note: `Min of actual HRA, rent − 10% basic, and ${input.cityType === 'metro' ? '50%' : '40%'} of basic.`,
    },
    {
      section: 'Sec 10(5) & 16(iii)',
      label: 'LTA & Professional Tax',
      claimed: nonNeg(input.lta) + nonNeg(input.professionalTax),
      allowed: allowedLTA + allowedPT,
      cap: null,
      note: 'Professional tax capped at ₹2,500.',
    },
    {
      section: 'Sec 24(b)',
      label: 'Home Loan Interest (Self-Occupied)',
      claimed: nonNeg(input.homeLoanInterestSelf),
      allowed: allowed24b,
      cap: 200000,
      note: 'Max ₹2,00,000 per year for self-occupied property.',
    },
    {
      section: 'Sec 80C',
      label: 'PPF, EPF, ELSS, LIC, Tuition',
      claimed: nonNeg(input.sec80C),
      allowed: allowed80C,
      cap: 150000,
      note: 'Statutory aggregate ceiling of ₹1,50,000.',
    },
    {
      section: 'Sec 80CCD(1B)',
      label: 'Self NPS Contribution (Additional)',
      claimed: nonNeg(input.sec80CCD1B),
      allowed: allowed80CCD1B,
      cap: 50000,
      note: 'Over and above ₹1.5L Sec 80C limit.',
    },
    {
      section: 'Sec 80CCD(2)',
      label: 'Employer NPS Contribution',
      claimed: nonNeg(input.sec80CCD2),
      allowed: allowed80CCD2,
      cap: max80CCD2,
      note: `${input.employerType === 'government' ? '14%' : '10%'} of basic salary in Old Regime.`,
    },
    {
      section: 'Sec 80D',
      label: 'Health Insurance (Self + Parents)',
      claimed: nonNeg(input.sec80DSelf) + nonNeg(input.sec80DParents),
      allowed: allowed80DSelf + allowed80DParents,
      cap: selfCap + parentCap,
      note: `Self cap ${formatINR(selfCap)} + Parents cap ${formatINR(parentCap)}.`,
    },
    {
      section: 'Sec 80E',
      label: 'Education Loan Interest',
      claimed: nonNeg(input.sec80E),
      allowed: allowed80E,
      cap: null,
      note: 'No monetary cap (available up to 8 years).',
    },
    {
      section: 'Sec 80G',
      label: 'Eligible Charitable Donations',
      claimed: nonNeg(input.sec80G),
      allowed: allowed80G,
      cap: null,
      note: 'Enter eligible 50%/100% qualifying amount.',
    },
    {
      section: input.ageGroup === 'under60' ? 'Sec 80TTA' : 'Sec 80TTB',
      label: input.ageGroup === 'under60' ? 'Savings Bank Interest' : 'Bank & FD Interest (Senior)',
      claimed: savingsEligible,
      allowed: allowed80TTA,
      cap: savingsCap,
      note: `Capped at ${formatINR(savingsCap)} for your age group.`,
    },
  ];

  const totalDeductions =
    standardDeduction +
    hraExemption +
    allowedLTA +
    allowedPT +
    allowed24b +
    allowed80C +
    allowed80CCD1B +
    allowed80CCD2 +
    allowed80DSelf +
    allowed80DParents +
    allowed80E +
    allowed80G +
    allowed80TTA;

  const taxableIncome = Math.max(0, grossTotalIncome - totalDeductions);
  const slabDefs = getOldRegimeSlabs(input.ageGroup);
  const { rows: slabBreakdown, total: taxBeforeRebate, topRate } = computeSlabs(taxableIncome, slabDefs);

  const rebate87A = taxableIncome <= 500000 ? Math.min(taxBeforeRebate, 12500) : 0;
  const taxAfterRebate = Math.max(0, taxBeforeRebate - rebate87A);
  const { surcharge, relief: surchargeMarginalRelief } = calculateSurcharge(
    taxAfterRebate,
    taxableIncome,
    'old',
    input.ageGroup
  );
  const cess = Math.round((taxAfterRebate + surcharge) * 0.04);
  const totalTax = taxAfterRebate + surcharge + cess;
  const effectiveRate = grossTotalIncome > 0 ? (totalTax / grossTotalIncome) * 100 : 0;

  return {
    regime: 'old',
    grossTotalIncome,
    grossSalary,
    otherSourcesIncome,
    standardDeduction,
    hraExemption,
    otherExemptions: allowedLTA + allowedPT,
    totalDeductions,
    deductionBreakdown,
    taxableIncome,
    slabBreakdown,
    taxBeforeRebate,
    rebate87A,
    marginalRelief87A: 0,
    taxAfterRebate,
    surcharge,
    surchargeMarginalRelief,
    cess,
    totalTax,
    effectiveRate,
    marginalRate: taxableIncome <= 500000 ? 0 : Number((topRate * 1.04).toFixed(2)),
    takeHomeAnnual: Math.max(0, grossTotalIncome - totalTax),
    takeHomeMonthly: Math.max(0, Math.round((grossTotalIncome - totalTax) / 12)),
  };
}

function findOldBreakevenDeductions(input: TaxInput, targetNewTax: number): number {
  const gross = computeOldRegime(input).grossTotalIncome;
  if (gross <= 0) return 0;

  const evalWithTotalDeduction = (ded: number): number => {
    const taxable = Math.max(0, gross - ded);
    const slabDefs = getOldRegimeSlabs(input.ageGroup);
    const { total } = computeSlabs(taxable, slabDefs);
    const rebate = taxable <= 500000 ? Math.min(total, 12500) : 0;
    const afterRebate = Math.max(0, total - rebate);
    const { surcharge } = calculateSurcharge(afterRebate, taxable, 'old', input.ageGroup);
    return afterRebate + surcharge + Math.round((afterRebate + surcharge) * 0.04);
  };

  if (targetNewTax === 0) {
    return Math.max(0, gross - 500000);
  }
  if (evalWithTotalDeduction(0) <= targetNewTax) return 0;

  let lo = 0;
  let hi = gross;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (evalWithTotalDeduction(mid) > targetNewTax) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.round(hi / 500) * 500;
}

export function compareRegimes(input: TaxInput): ComparisonResult {
  const newRegime = computeNewRegime(input);
  const oldRegime = computeOldRegime(input);
  const diff = oldRegime.totalTax - newRegime.totalTax;

  const recommended: 'new' | 'old' | 'tie' =
    diff > 0 ? 'new' : diff < 0 ? 'old' : 'tie';
  const savingsAmount = Math.abs(diff);

  const breakevenOldDeductions = findOldBreakevenDeductions(input, newRegime.totalTax);
  const additionalOldDeductionsNeeded = Math.max(0, breakevenOldDeductions - oldRegime.totalDeductions);

  return {
    newRegime,
    oldRegime,
    recommended,
    savingsAmount,
    breakevenOldDeductions,
    additionalOldDeductionsNeeded,
  };
}

export function buildIncomeCurveData(input: TaxInput): { label: string; gross: number; newTax: number; oldTax: number }[] {
  const points = [600000, 900000, 1200000, 1275000, 1500000, 1800000, 2200000, 2500000, 3000000, 4000000];
  return points.map((gross) => {
    const basic = Math.round(gross * 0.5);
    const hra = Math.round(gross * 0.2);
    const special = gross - basic - hra;
    const sample: TaxInput = {
      ...input,
      basicSalary: basic,
      hraReceived: hra,
      specialAllowance: special,
      bonusOrVariable: 0,
      rentalIncome: 0,
      savingsInterest: 0,
      fdInterest: 0,
      otherIncome: 0,
    };
    const res = compareRegimes(sample);
    return {
      label: formatINRCompact(gross),
      gross,
      newTax: res.newRegime.totalTax,
      oldTax: res.oldRegime.totalTax,
    };
  });
}

export function generateScenarioId(): string {
  return `scn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

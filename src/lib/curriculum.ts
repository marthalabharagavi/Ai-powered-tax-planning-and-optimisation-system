export interface CurriculumModule {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  objective: string;
  skills: string[];
  routeKey: 'concepts' | 'income' | 'comparator' | 'advisory' | 'reports';
  checklist: { id: string; label: string }[];
  stackMapping: { courseTool: string; appImplementation: string };
}

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 'mod-1',
    number: '01',
    title: 'Understand Indian Tax Planning Concepts',
    shortTitle: 'Tax Concepts',
    objective:
      'Explain the differences between the Old and New Tax Regimes, income categories, FY 2025–26 tax slabs, and eligible deduction sections.',
    skills: ['Generative AI', 'Large Language Models (LLMs)', 'AI Solution Design'],
    routeKey: 'concepts',
    checklist: [
      { id: 'c1-1', label: 'Review New vs Old Regime slab schedules for FY 2025–26' },
      { id: 'c1-2', label: 'Ask the AI Concept Explainer about Section 87A Marginal Relief or HRA' },
    ],
    stackMapping: {
      courseTool: 'LLM Concepts & Domain Primer',
      appImplementation: 'Structured FY 2025–26 Slab Guide + Server-side Gemini Concept Explainer',
    },
  },
  {
    id: 'mod-2',
    number: '02',
    title: 'Analyze Income and Deduction Requirements',
    shortTitle: 'Income & Deductions',
    objective:
      'Analyze different income sources, deduction details, statutory limits, and tax calculation requirements to determine tax liability.',
    skills: ['Prompt Engineering', 'Natural Language Processing (NLP)', 'Critical Thinking'],
    routeKey: 'income',
    checklist: [
      { id: 'c2-1', label: 'Test the natural-language profile parser with a plain-English description' },
      { id: 'c2-2', label: 'Verify statutory deduction caps (80C, 80D, HRA, 80CCD(1B)/(2), 24b)' },
    ],
    stackMapping: {
      courseTool: 'NLP Extraction & Prompt Engineering',
      appImplementation: 'Gemini Structured JSON Parser + Real-time Statutory Cap Engine',
    },
  },
  {
    id: 'mod-3',
    number: '03',
    title: 'Apply Tax Calculation and Web Development Concepts',
    shortTitle: 'Regime Comparator',
    objective:
      'Apply full-stack computation, API integration, and persistence concepts to develop accurate tax calculation and planning modules.',
    skills: ['Google Cloud Platform (GCP)', 'Vertex AI', 'Cloud Computing'],
    routeKey: 'comparator',
    checklist: [
      { id: 'c3-1', label: 'Compare slab-by-slab Old vs New Regime liabilities and effective rates' },
      { id: 'c3-2', label: 'Inspect the Old Regime deduction breakeven threshold and income curve' },
    ],
    stackMapping: {
      courseTool: 'Python / Flask / JS / SQLite / APIs',
      appImplementation: 'TypeScript Tax Engine + Express API + Browser Local Storage + Recharts',
    },
  },
  {
    id: 'mod-4',
    number: '04',
    title: 'Evaluate Tax Optimisation and AI Recommendations',
    shortTitle: 'AI Optimisation',
    objective:
      'Evaluate tax calculation results, compare regime-wise tax liabilities, and assess AI-generated deduction recommendations for usefulness and relevance.',
    skills: ['Python Programming', 'Machine Learning'],
    routeKey: 'advisory',
    checklist: [
      { id: 'c4-1', label: 'Generate personalised FY 2025–26 tax-saving recommendations via Gemini' },
      { id: 'c4-2', label: 'Run the AI Recommendation Evaluator rubric for relevance and compliance' },
    ],
    stackMapping: {
      courseTool: 'Model Output Evaluation & Scoring',
      appImplementation: 'Personalised Gemini Advisory + Automated Fit & Compliance Rubric',
    },
  },
  {
    id: 'mod-5',
    number: '05',
    title: 'Create an AI-Powered Tax Planning Application',
    shortTitle: 'Reports & Ethics',
    objective:
      'Integrate tax computation, deduction optimisation, AI advisory, taxpayer profiles, financial reporting, and AI ethics governance.',
    skills: ['AI Ethics and Governance'],
    routeKey: 'reports',
    checklist: [
      { id: 'c5-1', label: 'Save a tax planning scenario and export a CSV or printable report' },
      { id: 'c5-2', label: 'Review the AI Ethics, Transparency & Compliance governance checklist' },
    ],
    stackMapping: {
      courseTool: 'End-to-End App, Auth, Reports & Ethics',
      appImplementation: 'Scenario Vault + Printable FY Report + CSV/JSON Export + Ethics Framework',
    },
  },
];

export const TAX_CONCEPT_TOPICS = [
  {
    id: 'new-vs-old',
    title: 'New vs Old Regime (FY 2025–26)',
    summary: 'Default regime with lower slab rates vs legacy regime with broad Section VI-A deductions.',
    keyFact: 'Zero tax up to ₹12.75L for salaried taxpayers in the New Regime (₹12L rebate + ₹75K standard deduction).',
  },
  {
    id: 'marginal-relief',
    title: 'Section 87A Marginal Relief',
    summary: 'Prevents a cliff jump in tax when taxable income slightly exceeds ₹12,00,000 in the New Regime.',
    keyFact: 'Tax before cess cannot exceed the income amount earned above ₹12,00,000.',
  },
  {
    id: 'hra-rule',
    title: 'HRA Exemption Formula (Sec 10(13A))',
    summary: 'Minimum of actual HRA, rent paid minus 10% of basic salary, and 50% (metro) or 40% (non-metro) of basic.',
    keyFact: 'Available only under the Old Tax Regime for salaried individuals paying rent.',
  },
  {
    id: 'nps-80ccd2',
    title: 'Employer NPS (Sec 80CCD(2))',
    summary: 'One of the few deductions allowed under both New and Old Tax Regimes.',
    keyFact: 'Up to 14% of basic salary allowed under the New Regime for both private and government employees.',
  },
  {
    id: 'sec-80c-80d',
    title: 'Section 80C & 80D Caps',
    summary: 'Statutory ceilings covering EPF/PPF/ELSS/LIC (₹1.5L) and medical insurance for self and parents.',
    keyFact: 'Health insurance limit rises to ₹50,000 each for senior citizens (self/parents).',
  },
  {
    id: 'surcharge-cess',
    title: 'Surcharge & 4% Health & Education Cess',
    summary: 'Additional surcharge applies above ₹50L taxable income; 4% cess applies on tax + surcharge.',
    keyFact: 'New Regime caps maximum surcharge at 25% (Old Regime reaches 37% above ₹5Cr).',
  },
];

export const ETHICS_CHECKLIST = [
  {
    title: 'Deterministic Math First, AI Advisory Second',
    detail:
      'All rupee tax calculations, slab splits, Section 87A rebates, and surcharge marginal relief are computed by a pure deterministic rule engine—never guessed by an LLM.',
  },
  {
    title: 'Mandatory Human-in-the-Loop & CA Disclaimer',
    detail:
      'AI recommendations are educational planning aids. Final ITR filing should be reconciled with Form 16, AIS/TIS, and a qualified Chartered Accountant.',
  },
  {
    title: 'Data Minimisation & Local Privacy',
    detail:
      'Taxpayer profiles and saved scenarios remain strictly in browser local storage. No PAN, Aadhaar, bank account numbers, or employer IDs are requested or sent to the AI model.',
  },
  {
    title: 'Liquidity & Lock-in Fairness',
    detail:
      'Every suggested deduction clearly discloses statutory lock-in horizons (e.g., 3-year ELSS, 15-year PPF, NPS till retirement) so users do not sacrifice cash flow solely for tax arbitrage.',
  },
];

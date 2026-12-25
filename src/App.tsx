import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  SlidersHorizontal,
  Scale,
  Sparkles,
  FileBarChart2,
  Menu,
  X,
  Save,
} from 'lucide-react';
import {
  AIAdvisoryResponse,
  DEFAULT_TAX_INPUT,
  SavedScenario,
  TaxInput,
  compareRegimes,
  formatINRCompact,
  generateScenarioId,
} from './lib/taxEngine';
import { CURRICULUM_MODULES } from './lib/curriculum';
import { OverviewView } from './components/OverviewView';
import { ConceptsView } from './components/ConceptsView';
import { IncomeDeductionsView } from './components/IncomeDeductionsView';
import { ComparatorView } from './components/ComparatorView';
import { AdvisoryView } from './components/AdvisoryView';
import { ReportsView } from './components/ReportsView';

type ViewKey = 'overview' | 'concepts' | 'income' | 'comparator' | 'advisory' | 'reports';

const STORAGE_KEYS = {
  input: 'arthatax_input_v1',
  checklist: 'arthatax_checklist_v1',
  scenarios: 'arthatax_scenarios_v1',
  advisory: 'arthatax_advisory_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { key: ViewKey; label: string; moduleTag?: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'concepts', label: 'Tax Concepts', moduleTag: '01', icon: BookOpen },
  { key: 'income', label: 'Income & Deductions', moduleTag: '02', icon: SlidersHorizontal },
  { key: 'comparator', label: 'Regime Comparator', moduleTag: '03', icon: Scale },
  { key: 'advisory', label: 'AI Optimisation', moduleTag: '04', icon: Sparkles },
  { key: 'reports', label: 'Reports & Ethics', moduleTag: '05', icon: FileBarChart2 },
];

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  const [taxInput, setTaxInput] = useState<TaxInput>(() =>
    readStorage<TaxInput>(STORAGE_KEYS.input, DEFAULT_TAX_INPUT)
  );
  const [completedChecklist, setCompletedChecklist] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.checklist, {})
  );
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() =>
    readStorage<SavedScenario[]>(STORAGE_KEYS.scenarios, [])
  );
  const [advisory, setAdvisory] = useState<AIAdvisoryResponse | null>(() =>
    readStorage<AIAdvisoryResponse | null>(STORAGE_KEYS.advisory, null)
  );

  const comparison = useMemo(() => compareRegimes(taxInput), [taxInput]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.input, JSON.stringify(taxInput));
    } catch {
      // ignore storage quota failures
    }
  }, [taxInput]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(completedChecklist));
    } catch {
      // ignore storage quota failures
    }
  }, [completedChecklist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.scenarios, JSON.stringify(scenarios));
    } catch {
      // ignore storage quota failures
    }
  }, [scenarios]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.advisory, JSON.stringify(advisory));
    } catch {
      // ignore storage quota failures
    }
  }, [advisory]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  function handleNavigate(view: ViewKey) {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleChecklist(id: string) {
    setCompletedChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleMarkComplete(id: string) {
    setCompletedChecklist((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }

  function handleSaveScenario(name?: string) {
    const label = (name ?? taxInput.profileName).trim() || 'Saved Tax Plan';
    const next: SavedScenario = {
      id: generateScenarioId(),
      name: label,
      createdAt: new Date().toISOString(),
      input: { ...taxInput, profileName: label },
      comparison,
    };
    setScenarios((prev) => [next, ...prev].slice(0, 20));
    handleMarkComplete('c5-1');
    notify(`Saved "${label}" to local scenarios.`);
  }

  function handleLoadScenario(scenario: SavedScenario) {
    setTaxInput(scenario.input);
    setAdvisory(null);
    notify(`Loaded "${scenario.name}".`);
    handleNavigate('comparator');
  }

  function handleDeleteScenario(id: string) {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    notify('Scenario removed.');
  }

  function handleApplyPreset(preset: TaxInput) {
    setTaxInput(preset);
    setAdvisory(null);
    notify(`Loaded preset: ${preset.profileName}.`);
  }

  const totalChecklistItems = CURRICULUM_MODULES.reduce((sum, m) => sum + m.checklist.length, 0);
  const doneChecklistItems = CURRICULUM_MODULES.reduce(
    (sum, m) => sum + m.checklist.filter((c) => Boolean(completedChecklist[c.id])).length,
    0
  );

  const currentNav = NAV_ITEMS.find((n) => n.key === activeView) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white no-print">
        <div className="flex h-16 items-center px-6 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ArthaTax
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-medium text-slate-400">Workspace & Curriculum</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavigate(item.key)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.moduleTag && (
                  <span className={`font-mono text-[11px] shrink-0 ${active ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {item.moduleTag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Course progress</span>
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              {doneChecklistItems}/{totalChecklistItems}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-700 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${totalChecklistItems ? doneChecklistItems / totalChecklistItems : 0})` }}
            />
          </div>
          <div className="pt-1 text-[11px] text-slate-500 flex items-center justify-between">
            <span>FY 2025–26 · Local vault</span>
            <span className="font-mono tabular-nums">{formatINRCompact(comparison.newRegime.grossTotalIncome)}</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 flex flex-col">
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                ArthaTax
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavigate(item.key)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.moduleTag && (
                      <span className="font-mono text-[11px] text-slate-400">{item.moduleTag}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 sm:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">ArthaTax</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 truncate whitespace-nowrap">
                {currentNav.moduleTag ? `${currentNav.moduleTag}. ${currentNav.label}` : currentNav.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSaveScenario()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Plan
          </button>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
          {activeView === 'overview' && (
            <OverviewView
              input={taxInput}
              comparison={comparison}
              completedChecklist={completedChecklist}
              onToggleChecklist={handleToggleChecklist}
              onNavigate={handleNavigate}
              onApplyPreset={handleApplyPreset}
              onResetProgress={() => {
                setCompletedChecklist({});
                notify('Curriculum checklist reset.');
              }}
            />
          )}

          {activeView === 'concepts' && (
            <ConceptsView
              input={taxInput}
              comparison={comparison}
              onMarkComplete={handleMarkComplete}
              onNavigateNext={() => handleNavigate('income')}
            />
          )}

          {activeView === 'income' && (
            <IncomeDeductionsView
              input={taxInput}
              comparison={comparison}
              onChange={setTaxInput}
              onMarkComplete={handleMarkComplete}
              onNavigateNext={() => handleNavigate('comparator')}
            />
          )}

          {activeView === 'comparator' && (
            <ComparatorView
              input={taxInput}
              comparison={comparison}
              onMarkComplete={handleMarkComplete}
              onNavigateNext={() => handleNavigate('advisory')}
            />
          )}

          {activeView === 'advisory' && (
            <AdvisoryView
              input={taxInput}
              comparison={comparison}
              advisory={advisory}
              onAdvisoryChange={setAdvisory}
              onMarkComplete={handleMarkComplete}
              onNavigateNext={() => handleNavigate('reports')}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView
              input={taxInput}
              comparison={comparison}
              advisory={advisory}
              scenarios={scenarios}
              onSaveScenario={handleSaveScenario}
              onLoadScenario={handleLoadScenario}
              onDeleteScenario={handleDeleteScenario}
              onMarkComplete={handleMarkComplete}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-8 text-xs text-slate-500 no-print">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>ArthaTax · FY 2025–26 (AY 2026–27) Indian Income Tax Planning Assistant</span>
            <span>Educational planning tool · Verify final returns with Form 16 & a Chartered Accountant</span>
          </div>
        </footer>
      </div>

      {/* Transient Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-sm no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

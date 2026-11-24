import { Wifi, WifiOff } from 'lucide-react';

export type WorkspaceTabId =
  | 'prototyp'
  | 'przeglad'
  | 'sciezki'
  | 'plan-prac'
  | 'architektura'
  | 'sejm';

export const WORKSPACE_TABS: Array<{ id: WorkspaceTabId; label: string }> = [
  { id: 'prototyp', label: 'Prototyp' },
  { id: 'przeglad', label: 'Przegląd' },
  { id: 'sciezki', label: 'Ścieżki S1–S5' },
  { id: 'plan-prac', label: 'Plan prac' },
  { id: 'architektura', label: 'Architektura i prawo' },
  { id: 'sejm', label: 'Prezentacja w Sejmie' },
];

interface WorkspaceHeaderProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
}

/**
 * Przyklejony pasek nawigacji panelu projektu w układzie inspirowanym układem roboczym Nova,
 * w biało-karmazynowo-granatowej palecie zgodnej z WCAG 2.2 AA.
 */
export function WorkspaceHeader({
  activeTab,
  onSelectTab,
  isOffline,
  onToggleOffline,
}: WorkspaceHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('prototyp')}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-[#0F172A] shadow-xs"
          >
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
              <rect x="4" y="7" width="24" height="9" rx="1.5" fill="#FFFFFF" />
              <rect x="4" y="16" width="24" height="9" rx="1.5" fill="#B91C1C" />
              <circle
                cx="24"
                cy="9"
                r="4"
                fill="#1E3A8A"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </svg>
          </span>
          <span>
            <span className="block font-display text-sm font-bold tracking-tight text-slate-900">
              mObywatel-PL
            </span>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-600">
              Panel projektu · Zgłoszenie konkursowe
            </span>
          </span>
        </button>

        <nav
          aria-label="Sekcje panelu projektu"
          className="flex flex-wrap items-center gap-1"
        >
          {WORKSPACE_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  isActive
                    ? 'border border-red-200 bg-red-50 text-[#991B1B]'
                    : 'border border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleOffline}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
            isOffline
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
          }`}
          title="Przełącz symulację awarii sieci lub serwerów centralnych"
        >
          {isOffline ? (
            <>
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tryb offline (awaria sieci)</span>
            </>
          ) : (
            <>
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Połączenie aktywne</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}

import { useEffect, useState } from 'react';
import { WorkspaceHeader, type WorkspaceTabId } from './components/WorkspaceHeader';
import { PrototypeTab } from './components/prototype/PrototypeTab';
import { ArchitectureTab } from './components/workspace/ArchitectureTab';
import { BacklogTab } from './components/workspace/BacklogTab';
import { JourneysTab } from './components/workspace/JourneysTab';
import { OverviewTab } from './components/workspace/OverviewTab';
import { PitchTab } from './components/workspace/PitchTab';
import { PERSONAS, type PersonaId } from './lib/personas';
import type { PillarRoute, PolishModelId } from './lib/scenarios-a2ui';

const VALID_TABS: WorkspaceTabId[] = [
  'prototyp',
  'przeglad',
  'sciezki',
  'plan-prac',
  'architektura',
  'sejm',
];

const TAB_TITLES: Record<WorkspaceTabId, string> = {
  prototyp: 'mObywatel-PL: odporny, suwerenny, dla wszystkich – panel projektu',
  przeglad: 'Przegląd i przewagi · mObywatel-PL',
  sciezki: 'Ścieżki testowe S1–S5 · mObywatel-PL',
  'plan-prac': 'Plan prac i projekty ustaw · mObywatel-PL',
  architektura: 'Architektura i prawo · mObywatel-PL',
  sejm: 'Prezentacja w Sejmie i zgłoszenie · mObywatel-PL',
};

function getInitialTab(): WorkspaceTabId {
  const params = new URLSearchParams(window.location.search);
  const queryTab = params.get('tab') as WorkspaceTabId | null;
  if (queryTab && VALID_TABS.includes(queryTab)) {
    return queryTab;
  }
  const hash = window.location.hash.replace(/^#/, '') as WorkspaceTabId;
  return VALID_TABS.includes(hash) ? hash : 'prototyp';
}

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>(getInitialTab);
  const [personaId, setPersonaId] = useState<PersonaId>('anna');
  const [pillar, setPillar] = useState<PillarRoute>('home');
  const [isOffline, setIsOffline] = useState(false);
  const [seniorMode, setSeniorMode] = useState(false);
  const [activeProxyMode, setActiveProxyMode] = useState(false);
  const [proxyRevoked, setProxyRevoked] = useState(false);
  const [showXrayExternal, setShowXrayExternal] = useState(true);
  const [selectedModel, setSelectedModel] = useState<PolishModelId>(
    'speakleash/Bielik-11B-v3.0-Instruct'
  );

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getInitialTab());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = TAB_TITLES[activeTab];
  }, [activeTab]);

  const handleSelectTab = (tab: WorkspaceTabId) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#${tab}`);
  };

  const handleSelectPersona = (id: PersonaId) => {
    setPersonaId(id);
    setSeniorMode(PERSONAS[id].isSeniorDefault);
    if (id === 'halina') {
      setActiveProxyMode(false);
    }
  };

  const handleLaunchJourney = (targetPillar: PillarRoute) => {
    setPillar(targetPillar);
    if (targetPillar === 's1-offline') {
      setIsOffline(true);
    }
    if (targetPillar === 's4-senior-pelnomocnik') {
      setActiveProxyMode(true);
    }
    handleSelectTab('prototyp');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <WorkspaceHeader
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isOffline={isOffline}
        onToggleOffline={() => setIsOffline((prev) => !prev)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'prototyp' && (
          <PrototypeTab
            personaId={personaId}
            persona={PERSONAS[personaId]}
            pillar={pillar}
            isOffline={isOffline}
            seniorMode={seniorMode}
            activeProxyMode={activeProxyMode}
            proxyRevoked={proxyRevoked}
            showXrayExternal={showXrayExternal}
            selectedModel={selectedModel}
            onSelectPersona={handleSelectPersona}
            onSelectPillar={setPillar}
            onToggleOffline={() => setIsOffline((prev) => !prev)}
            onToggleSeniorMode={() => setSeniorMode((prev) => !prev)}
            onToggleProxyMode={() => setActiveProxyMode((prev) => !prev)}
            onRevokeProxy={setProxyRevoked}
            onToggleXray={() => setShowXrayExternal((prev) => !prev)}
            onSelectModel={setSelectedModel}
          />
        )}

        {activeTab === 'przeglad' && <OverviewTab onNavigateTab={handleSelectTab} />}

        {activeTab === 'sciezki' && <JourneysTab onLaunchJourney={handleLaunchJourney} />}

        {activeTab === 'plan-prac' && <BacklogTab />}

        {activeTab === 'architektura' && <ArchitectureTab />}

        {activeTab === 'sejm' && <PitchTab />}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong>mObywatel-PL</strong> – otwarty demonstrator obywatelski bez logowania (licencja
            MIT), opracowany w odpowiedzi na mObywatel Challenge 2026. Dane osób są fikcyjne.
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            Architektura i realizacja: Marcin Orocz ·{' '}
            <a
              href="https://orocz.com/ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-800"
            >
              orocz.com/ai
            </a>{' '}
            ·{' '}
            <a
              href="https://github.com/marcinorocz/mobywatel-PL"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-800"
            >
              github.com/marcinorocz/mobywatel-PL
            </a>{' '}
            (kod otwarty MIT)
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

import { ArrowLeft, Home, Shield, Wifi, WifiOff } from 'lucide-react';
import type { PersonaProfile } from '../../lib/personas';
import type { PillarRoute, PolishModelId } from '../../lib/scenarios-a2ui';
import { AssistantPiiView } from './AssistantPiiView';
import { AutoAndOneWindowView } from './AutoAndOneWindowView';
import { OfflinePkiView } from './OfflinePkiView';
import { PrivacyEudiView } from './PrivacyEudiView';
import { SeniorProxyView } from './SeniorProxyView';
import { WalletHomeView } from './WalletHomeView';

interface PhoneAppProps {
  persona: PersonaProfile;
  pillar: PillarRoute;
  isOffline: boolean;
  seniorMode: boolean;
  activeProxyMode: boolean;
  proxyRevoked: boolean;
  showXrayExternal: boolean;
  selectedModel: PolishModelId;
  onSelectPillar: (pillar: PillarRoute) => void;
  onToggleSeniorMode: () => void;
  onToggleProxyMode: () => void;
  onRevokeProxy: (revoked: boolean) => void;
}

/**
 * Ramka interaktywnego smartfona mieszcząca pełną aplikację mObywatel-PL.
 */
export function PhoneApp({
  persona,
  pillar,
  isOffline,
  seniorMode,
  activeProxyMode,
  proxyRevoked,
  showXrayExternal,
  selectedModel,
  onSelectPillar,
  onToggleSeniorMode,
  onToggleProxyMode,
  onRevokeProxy,
}: PhoneAppProps) {
  return (
    <div className="mx-auto w-full max-w-[392px] overflow-hidden rounded-[36px] border-[8px] border-slate-900 bg-[#F8FAFC] shadow-xl">
      {/* Pasek statusu telefonu */}
      <div className="flex items-center justify-between bg-white px-5 pb-2 pt-3 font-mono text-[11px] font-semibold text-slate-800">
        <span>19:40</span>
        <span className="h-4 w-20 rounded-full bg-slate-900" aria-hidden="true" />
        <span className="inline-flex items-center gap-1">
          {isOffline ? (
            <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
          ) : (
            <Wifi className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          )}
          <span>{isOffline ? 'Brak sieci' : 'Połączono'}</span>
        </span>
      </div>

      {/* Górna belka aplikacji */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
        {pillar !== 'home' ? (
          <button
            type="button"
            onClick={() => onSelectPillar('home')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Portfel</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
            <span className="font-display text-sm font-bold text-slate-900">mObywatel-PL</span>
          </div>
        )}

        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-700">
          {persona.firstName} {persona.lastName[0]}.
        </span>
      </div>

      {/* Obszar roboczy telefonu */}
      <div className="phone-scroll h-[620px] overflow-y-auto p-3.5">
        {pillar === 'home' && (
          <WalletHomeView
            persona={persona}
            isOffline={isOffline}
            seniorMode={seniorMode}
            activeProxyMode={activeProxyMode}
            proxyRevoked={proxyRevoked}
            onSelectPillar={onSelectPillar}
            onEnableSeniorMode={onToggleSeniorMode}
          />
        )}

        {pillar === 's1-offline' && <OfflinePkiView persona={persona} isOffline={isOffline} />}

        {pillar === 's2-asystent' && (
          <AssistantPiiView
            persona={persona}
            isOffline={isOffline}
            activeProxyMode={activeProxyMode}
            showXrayExternal={showXrayExternal}
            selectedModel={selectedModel}
            onSelectPillar={onSelectPillar}
          />
        )}

        {pillar === 's3-auto-okienko' && (
          <AutoAndOneWindowView persona={persona} isOffline={isOffline} />
        )}

        {pillar === 's4-senior-pelnomocnik' && (
          <SeniorProxyView
            persona={persona}
            isOffline={isOffline}
            seniorMode={seniorMode}
            activeProxyMode={activeProxyMode}
            proxyRevoked={proxyRevoked}
            selectedModel={selectedModel}
            onToggleProxyMode={onToggleProxyMode}
            onRevokeProxy={onRevokeProxy}
            onToggleSeniorMode={onToggleSeniorMode}
          />
        )}

        {pillar === 's5-prywatnosc-eudi' && <PrivacyEudiView persona={persona} />}
      </div>

      {/* Dolna nawigacja aplikacji */}
      <nav
        aria-label="Nawigacja w aplikacji mobilnej"
        className="grid grid-cols-4 border-t border-slate-200 bg-white py-2 text-[10px] font-semibold"
      >
        {[
          { route: 'home' as const, label: 'Portfel', Icon: Home },
          { route: 's2-asystent' as const, label: 'Asystent', Icon: Shield },
          { route: 's3-auto-okienko' as const, label: 'Sprawy', Icon: Shield },
          { route: 's5-prywatnosc-eudi' as const, label: 'Prywatność', Icon: Shield },
        ].map((item) => {
          const active = pillar === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onSelectPillar(item.route)}
              className={`flex flex-col items-center gap-0.5 py-1 ${
                active ? 'text-[#991B1B]' : 'text-slate-600'
              }`}
            >
              <span
                className={`h-1 w-6 rounded-full ${active ? 'bg-[#991B1B]' : 'bg-transparent'}`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

import { ArrowRight, ChevronDown, ChevronUp, SlidersHorizontal, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { PERSONAS, type PersonaId, type PersonaProfile } from '../../lib/personas';
import { POLISH_MODELS, type PillarRoute, type PolishModelId } from '../../lib/scenarios-a2ui';
import { JOURNEYS } from '../../lib/workspace-data';
import { PhoneApp } from './PhoneApp';

interface PrototypeTabProps {
  personaId: PersonaId;
  persona: PersonaProfile;
  pillar: PillarRoute;
  isOffline: boolean;
  seniorMode: boolean;
  activeProxyMode: boolean;
  proxyRevoked: boolean;
  showXrayExternal: boolean;
  selectedModel: PolishModelId;
  onSelectPersona: (id: PersonaId) => void;
  onSelectPillar: (pillar: PillarRoute) => void;
  onToggleOffline: () => void;
  onToggleSeniorMode: () => void;
  onToggleProxyMode: () => void;
  onRevokeProxy: (revoked: boolean) => void;
  onToggleXray: () => void;
  onSelectModel: (model: PolishModelId) => void;
}

export function PrototypeTab(props: PrototypeTabProps) {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const juryControls = (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div>
        <p className="font-mono text-[11px] font-semibold text-[#991B1B]">
          Przewodnik dla jury (test w 3 minuty)
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
          mObywatel-PL: odporny, suwerenny, dla wszystkich
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
          Klikaj bezpośrednio w ramkę telefonu obok albo użyj skrótów poniżej, aby przetestować
          pięć przewag względem prototypu referencyjnego mobywatel.ai.
        </p>
      </div>

      {/* Wybór persony */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700">
          <UserCheck className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
          Osoba w pokazie (dane fikcyjne)
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(Object.values(PERSONAS) as PersonaProfile[]).map((p) => {
            const active = p.id === props.personaId;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`persona-${p.id}`}
                onClick={() => props.onSelectPersona(p.id)}
                className={`rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'border-[#991B1B] bg-red-50 font-bold text-[#991B1B]'
                    : 'border-slate-200 bg-slate-50 font-medium text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="block">{p.shortLabel}</span>
                <span className="block font-mono text-[10px] opacity-80">{p.city}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Globalne przełączniki symulatora */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
          Przełączniki scenariuszy
        </span>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            data-testid="toggle-offline-panel"
            onClick={props.onToggleOffline}
            className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
              props.isOffline
                ? 'border-amber-400 bg-amber-50 text-amber-950'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            Symuluj awarię sieci / COI: {props.isOffline ? 'włączone' : 'wyłączone'}
          </button>

          <button
            type="button"
            data-testid="toggle-senior-mode"
            onClick={props.onToggleSeniorMode}
            className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
              props.seniorMode
                ? 'border-[#991B1B] bg-red-50 text-[#991B1B]'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            Tryb seniora (kontrast AAA): {props.seniorMode ? 'włączony' : 'wyłączony'}
          </button>

          <button
            type="button"
            data-testid="toggle-proxy-mode"
            onClick={props.onToggleProxyMode}
            className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
              props.activeProxyMode
                ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            Pełnomocnictwo mamy: {props.activeProxyMode ? 'aktywne' : 'wyłączone'}
          </button>

          <button
            type="button"
            data-testid="toggle-xray-panel"
            onClick={() => {
              props.onToggleXray();
              props.onSelectPillar('s2-asystent');
            }}
            className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
              props.showXrayExternal
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            Podgląd pseudonimizacji PII: {props.showXrayExternal ? 'otwarty' : 'zwinięty'}
          </button>
        </div>
      </div>

      {/* Wybór silnika językowego dla komisji */}
      <div className="space-y-2">
        <span className="block font-mono text-xs font-semibold text-slate-700">
          Silnik językowy dla komisji (CloudFerro Sherlock UE)
        </span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Wybór polskiego modelu AI">
          {POLISH_MODELS.map((m) => {
            const active = m.id === props.selectedModel;
            return (
              <button
                key={m.id}
                type="button"
                data-testid={m.id.includes('Bielik') ? 'model-bielik' : 'model-pllum'}
                onClick={() => {
                  props.onSelectModel(m.id);
                  if (props.pillar !== 's2-asystent') {
                    props.onSelectPillar('s2-asystent');
                  }
                }}
                className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border-[#991B1B] bg-red-50 text-[#991B1B]'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="block text-xs font-bold">{m.shortName}</span>
                <span className="block font-mono text-[10px] opacity-80">{m.providerLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Skróty do pięciu ścieżek S1–S5 */}
      <div className="space-y-2">
        <span className="block font-mono text-xs font-semibold text-slate-700">
          Przetestuj pięć przewag jednym kliknięciem
        </span>
        <div className="space-y-2">
          {JOURNEYS.map((j) => {
            const active = props.pillar === j.pillar;
            return (
              <button
                key={j.code}
                type="button"
                data-testid={`journey-${j.code.toLowerCase()}`}
                onClick={() => props.onSelectPillar(j.pillar)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#991B1B] bg-red-50/70'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-400'
                }`}
              >
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#991B1B]">{j.code}</span>
                  <strong className="block text-xs text-slate-900">{j.title}</strong>
                  <span className="block text-[11px] text-slate-600">{j.advantageVsReference}</span>
                  <span className="mt-1 block font-mono text-[10px] text-[#1E3A8A]">
                    Wzorzec: {j.benchmarkSource}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Zwijany pasek sterowania na ekranach mobilnych */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePanelOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-xs"
        >
          <span>Panel przewodnika dla jury i przełączniki testowe</span>
          {mobilePanelOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        {mobilePanelOpen && <div className="mt-3">{juryControls}</div>}
      </div>

      {/* Główny układ: po lewej klikalny smartfon, po prawej panel w stylu Nova */}
      <div className="grid items-start gap-8 lg:grid-cols-[410px_1fr]">
        <div className="flex justify-center">
          <PhoneApp
            persona={props.persona}
            pillar={props.pillar}
            isOffline={props.isOffline}
            seniorMode={props.seniorMode}
            activeProxyMode={props.activeProxyMode}
            proxyRevoked={props.proxyRevoked}
            showXrayExternal={props.showXrayExternal}
            selectedModel={props.selectedModel}
            onSelectPillar={props.onSelectPillar}
            onToggleSeniorMode={props.onToggleSeniorMode}
            onToggleProxyMode={props.onToggleProxyMode}
            onRevokeProxy={props.onRevokeProxy}
          />
        </div>

        <div className="hidden lg:block">{juryControls}</div>
      </div>
    </div>
  );
}

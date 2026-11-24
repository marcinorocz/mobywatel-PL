import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Eye,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';
import {
  assertNoRawPIILeak,
  detokenizePII,
  tokenizePII,
  type TokenizationResult,
} from '../../lib/pii-vault';
import {
  POLISH_MODELS,
  routeAssistantIntent,
  type A2UIResponseBundle,
  type PillarRoute,
  type PolishModelId,
} from '../../lib/scenarios-a2ui';

interface AssistantPiiViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
  activeProxyMode: boolean;
  showXrayExternal: boolean;
  onSelectPillar: (pillar: PillarRoute) => void;
}

interface LiveAssistantMeta {
  mode: 'live_llm' | 'deterministic_fallback';
  model: string;
  latencyMs?: number;
  reply?: string | null;
  reason?: string;
  serverScrubbedCount?: number;
}

const DRAFT_STORAGE_KEY = 'mobywatel_pl_draft_s2';

export function AssistantPiiView({
  persona,
  isOffline,
  activeProxyMode,
  showXrayExternal,
  onSelectPillar,
}: AssistantPiiViewProps) {
  const [selectedModel, setSelectedModel] = useState<PolishModelId>(
    'speakleash/Bielik-11B-v3.0-Instruct'
  );
  const [query, setQuery] = useState(
    `Jestem ${persona.fullName}${persona.pesel ? `, PESEL ${persona.pesel}` : ''}. Chcę kupić używane auto i wyliczyć podatek PCC-3 od 62 000 zł.`
  );
  const [showXray, setShowXray] = useState(showXrayExternal);
  const [loading, setLoading] = useState(false);
  const [tokenResult, setTokenResult] = useState<TokenizationResult | null>(null);
  const [bundle, setBundle] = useState<A2UIResponseBundle | null>(null);
  const [liveMeta, setLiveMeta] = useState<LiveAssistantMeta | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [gateConfirmed, setGateConfirmed] = useState(false);
  const [resumedDraftQuery, setResumedDraftQuery] = useState<string | null>(null);

  useEffect(() => {
    setShowXray(showXrayExternal);
  }, [showXrayExternal]);

  useEffect(() => {
    setQuery(
      `Jestem ${persona.fullName}${persona.pesel ? `, PESEL ${persona.pesel}` : ''}. Chcę kupić używane auto i wyliczyć podatek PCC-3 od 62 000 zł.`
    );
  }, [persona]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { query?: string; gateConfirmed?: boolean };
        if (parsed.query && !parsed.gateConfirmed) {
          setResumedDraftQuery(parsed.query);
        }
      }
    } catch {
      // Brak dostępu do localStorage.
    }
  }, []);

  const runAssistant = async (overrideQuery?: string) => {
    const activeText = (overrideQuery ?? query).trim();
    if (!activeText) {
      return;
    }

    setLoading(true);
    setGateConfirmed(false);

    // Krok 1: Tokenizacja PII w przeglądarce przed jakimkolwiek wyjściem do sieci.
    const extraNames = [
      persona.fullName,
      persona.firstName,
      persona.lastName,
      persona.city,
      'Halina Kowalczyk',
    ];
    const masked = tokenizePII(activeText, extraNames);

    const rawSecretsToVerify = [
      persona.fullName,
      persona.email,
      persona.phone,
      ...(persona.pesel ? [persona.pesel] : []),
    ];
    assertNoRawPIILeak(masked.sanitizedText, rawSecretsToVerify);
    setTokenResult(masked);

    // Zapis szkicu pod Trwałe wznawianie sprawy.
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ query: activeText, gateConfirmed: false })
      );
      setResumedDraftQuery(null);
    } catch {
      // Ignorujemy błąd zapisu.
    }

    // Krok 2: Budowa kart deklaratywnych A2UI.
    const routed = routeAssistantIntent({
      query: activeText,
      persona,
      isOffline,
      activeProxyMode,
    });
    setBundle(routed);

    const stepState: Record<string, boolean> = {};
    for (const s of routed.planSteps) {
      stepState[s.id] = s.enabled;
    }
    setCheckedSteps(stepState);

    if (isOffline) {
      setLiveMeta({
        mode: 'deterministic_fallback',
        model: 'Silnik lokalny offline',
        reason: 'Tryb offline — zapytanie obsłużono lokalnie bez łączenia z chmurą.',
      });
      setLoading(false);
      return;
    }

    // Krok 3: Próba wywołania polskiego modelu na CloudFerro Sherlock przez bezpiecznego pośrednika PHP.
    try {
      const resp = await fetch('./api/assistant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sanitized_prompt: masked.sanitizedText,
          intent_hint: routed.intentId,
          model: selectedModel,
        }),
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const json = (await resp.json()) as {
        mode?: 'live_llm' | 'deterministic_fallback';
        model?: string;
        latency_ms?: number;
        reply?: string | null;
        reason?: string;
        server_scrubbed_count?: number;
      };

      const restoredReply =
        json.reply && json.reply.trim() !== ''
          ? detokenizePII(json.reply, masked.tokenMap)
          : null;

      setLiveMeta({
        mode: json.mode ?? 'deterministic_fallback',
        model: json.model ?? selectedModel,
        latencyMs: json.latency_ms,
        reply: restoredReply,
        reason: json.reason,
        serverScrubbedCount: json.server_scrubbed_count,
      });
    } catch {
      setLiveMeta({
        mode: 'deterministic_fallback',
        model: 'Silnik deterministyczny PL',
        reason:
          'Środowisko lokalne bez serwera PHP — użyto deterministycznego silnika kart (po wdrożeniu na home.pl odpowiada żywy CloudFerro Sherlock).',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmGate = () => {
    setGateConfirmed(true);
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignorujemy błąd.
    }
  };

  return (
    <div className="space-y-4">
      {resumedDraftQuery && (
        <div className="flex items-start justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-[#1E3A8A]">
          <div>
            <p className="font-bold">Trwałe wznawianie sprawy</p>
            <p className="mt-0.5 text-slate-800">
              Wykryto niedokończoną sprawę zapisaną lokalnie przed zamknięciem karty.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery(resumedDraftQuery);
              void runAssistant(resumedDraftQuery);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1E3A8A] px-2.5 py-1.5 font-semibold text-white"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Wznów</span>
          </button>
        </div>
      )}

      {/* Wybór polskiego modelu na CloudFerro Sherlock */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase text-[#991B1B]">
              Ścieżka S2 · Polskie modele + Sejf PII
            </span>
            <h2 className="font-display text-base font-bold text-slate-900">
              Sprawczy asystent za Sejfem danych osobowych
            </h2>
          </div>
          <Bot className="h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Wybór polskiego modelu AI">
          {POLISH_MODELS.map((m) => {
            const active = m.id === selectedModel;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`rounded-lg border p-2 text-left transition-colors ${
                  active
                    ? 'border-[#991B1B] bg-red-50 text-[#991B1B]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="block text-xs font-bold">{m.shortName}</span>
                <span className="block font-mono text-[10px] opacity-80">{m.providerLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Gotowe przykłady */}
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              label: 'Auto i PCC-3 (z PESEL)',
              text: `Jestem ${persona.fullName}${persona.pesel ? `, PESEL ${persona.pesel}` : ''}, tel. ${persona.phone}. Kupuję auto KR 8N412 za 62 000 zł — co mam zrobić?`,
            },
            {
              label: 'Pismo mamy z e-Doręczeń',
              text: `Pomóż obsłużyć pismo mamy Halina Kowalczyk (PESEL 42090531448) w trybie pełnomocnika rodzinnego.`,
            },
            {
              label: 'Kto pytał o moje dane',
              text: `Sprawdź kto pytał o dane osoby ${persona.fullName} i przygotuj zgłoszenie do UODO.`,
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setQuery(preset.text);
                void runAssistant(preset.text);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-800 hover:border-[#1E3A8A]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAssistant();
          }}
          className="space-y-2"
        >
          <label htmlFor="assistant-query-input" className="sr-only">
            Wpisz sprawę urzędową po polsku
          </label>
          <textarea
            id="assistant-query-input"
            rows={3}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
            placeholder="Napisz sprawę (możesz wpisać fikcyjny PESEL, adres lub tablicę, by zobaczyć Sejf PII)…"
          />

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowXray((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
              <span>{showXray ? 'Ukryj podgląd anonimizacji' : 'Podgląd anonimizacji'}</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#991B1B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loading ? 'Maskowanie i wysyłka…' : 'Zapytaj przez Sejf PII'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Podgląd anonimizacji (X-Ray Sejfu danych osobowych) */}
      {showXray && tokenResult && (
        <section
          aria-label="Podgląd anonimizacji w Sejfie danych osobowych"
          className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display text-xs font-bold text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Podgląd anonimizacji (Sejf PII)</span>
            </div>
            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 border border-emerald-200">
              0 wycieków · ukryto pól: {tokenResult.maskedCount}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                1. Wejście na urządzeniu obywatela
              </span>
              <p className="mt-0.5 text-slate-800">{tokenResult.originalText}</p>
            </div>

            <div className="rounded-lg border border-emerald-300 bg-white p-2">
              <span className="block font-mono text-[10px] uppercase text-emerald-800">
                2. Treść wysłana poza urządzenie (CloudFerro Sherlock)
              </span>
              <p className="mt-0.5 font-mono text-emerald-950">{tokenResult.sanitizedText}</p>
            </div>
          </div>
        </section>
      )}

      {/* Wynik z modelu (live lub fallback) + karty deklaratywne */}
      {bundle && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-mono text-[10px] font-semibold uppercase text-[#1E3A8A]">
                {liveMeta?.mode === 'live_llm'
                  ? `Na żywo: ${liveMeta.model} (${liveMeta.latencyMs ?? 0} ms)`
                  : `Tryb deterministyczny (${liveMeta?.model ?? 'lokalny'})`}
              </span>
              <Lock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            </div>

            <p className="text-xs leading-relaxed text-slate-900">
              {liveMeta?.reply ? liveMeta.reply : bundle.summaryText}
            </p>

            {liveMeta?.reason && liveMeta.mode !== 'live_llm' && (
              <p className="font-mono text-[10px] text-slate-500">{liveMeta.reason}</p>
            )}
          </div>

          {/* Trzyczęściowy ekran błędu przy offline */}
          {bundle.error3Part && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Brak połączenia z rejestrami — zapisano szkic</span>
              </div>
              <p>
                <strong>Co zaszło: </strong>
                {bundle.error3Part.whatFailed}
              </p>
              <p>
                <strong>Dlaczego: </strong>
                {bundle.error3Part.whyItHappened}
              </p>
              <p>
                <strong>Co zrobić teraz: </strong>
                {bundle.error3Part.whatToDoNow}
              </p>
            </div>
          )}

          {/* Podgląd planu działań przed startem */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wide text-slate-700">
              Podgląd planu działań (możesz odznaczyć krok)
            </h3>
            <div className="space-y-1.5">
              {bundle.planSteps.map((step) => (
                <label
                  key={step.id}
                  className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2 text-xs text-slate-800"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedSteps[step.id])}
                    onChange={(e) =>
                      setCheckedSteps((prev) => ({
                        ...prev,
                        [step.id]: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-3.5 w-3.5 accent-[#991B1B]"
                  />
                  <span>{step.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Oddzielny dziennik wywołań rejestrów */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
              <h3 className="font-display text-xs font-bold uppercase tracking-wide text-slate-700">
                Dziennik wywołań rejestrów (poza czatem)
              </h3>
            </div>
            <div className="space-y-1">
              {bundle.activities.map((act) => (
                <div
                  key={`${act.registry}-${act.action}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px]"
                >
                  <div>
                    <strong className="block text-slate-900">{act.registry}</strong>
                    <span className="text-slate-600">{act.action}</span>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[10px] font-semibold ${
                      act.status === 'ok' ? 'text-emerald-700' : 'text-amber-800'
                    }`}
                  >
                    {act.status === 'ok' ? `${act.durationMs} ms` : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bramka zatwierdzenia skutku prawnego */}
          {bundle.gate && (
            <div className="rounded-xl border-2 border-[#991B1B]/30 bg-red-50/40 p-3.5 space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#991B1B]">
                Bramka zatwierdzenia skutku prawnego
              </h3>
              <p className="text-xs font-semibold text-slate-900">{bundle.gate.title}</p>
              <p className="text-[11px] text-slate-700">{bundle.gate.consequence}</p>
              <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-2.5 text-[11px]">
                {bundle.gate.rows.map((r) => (
                  <div key={r.label} className="flex justify-between gap-2">
                    <span className="text-slate-500">{r.label}</span>
                    <strong className="text-right text-slate-900">{r.value}</strong>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10px] text-slate-600">
                Podstawa: {bundle.gate.legalBasis}
              </p>

              {!gateConfirmed ? (
                <button
                  type="button"
                  onClick={() => {
                    handleConfirmGate();
                    if (bundle.recommendedPillar) {
                      onSelectPillar(bundle.recommendedPillar);
                    }
                  }}
                  className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                >
                  {bundle.gate.confirmLabel} (biometria)
                </button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Potwierdzono biometrycznie i zapisano w sprawach.</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

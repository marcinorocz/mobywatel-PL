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
  selectedModel: PolishModelId;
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
  selectedModel,
  onSelectPillar,
}: AssistantPiiViewProps) {
  const [query, setQuery] = useState(
    `Jestem ${persona.fullName}${persona.pesel ? `, mój numer PESEL to ${persona.pesel}` : ''}. Chcę kupić używany samochód i obliczyć podatek od zakupu od 62 000 zł.`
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
      `Jestem ${persona.fullName}${persona.pesel ? `, mój numer PESEL to ${persona.pesel}` : ''}. Chcę kupić używany samochód i obliczyć podatek od zakupu od 62 000 zł.`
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
      persona.address,
      'Halina Kowalczyk',
      'Halina',
      'Kowalczyk',
      'Tarnów',
    ];
    const masked = tokenizePII(activeText, extraNames);

    const rawSecretsToVerify = [
      persona.fullName,
      persona.address,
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
        model: 'Tryb lokalny',
        reason:
          'Pracujesz bez dostępu do sieci – przygotowaliśmy odpowiedź oraz plan działań na podstawie danych zapisanych w telefonie.',
      });
      setLoading(false);
      return;
    }

    // Krok 3: Próba wywołania wybranego w panelu modelu przez pośrednika serwera.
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
        reason:
          json.mode === 'live_llm'
            ? json.reason
            : 'Odpowiedź przygotowana lokalnie na Twoim urządzeniu.',
        serverScrubbedCount: json.server_scrubbed_count,
      });
    } catch {
      setLiveMeta({
        mode: 'deterministic_fallback',
        model: 'Tryb lokalny',
        reason: 'Odpowiedź przygotowana lokalnie na podstawie spraw zapisanych w telefonie.',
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

      {/* Formularz asystenta spraw urzędowych */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold text-[#991B1B]">
              Asystent spraw urzędowych
            </span>
            <h2 className="font-display text-base font-bold text-slate-900">
              Pomoc z automatyczną ochroną danych osobowych
            </h2>
          </div>
          <Bot className="h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
        </div>

        {/* Gotowe przykłady */}
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              label: 'Zakup auta i podatek',
              text: `Jestem ${persona.fullName}${persona.pesel ? `, mój numer PESEL to ${persona.pesel}` : ''}, telefon ${persona.phone}. Kupuję używany samochód o numerze rejestracyjnym KR 8N412 za 62 000 zł – co mam zrobić?`,
            },
            {
              label: 'Pismo mamy z urzędu',
              text: `Pomóż obsłużyć pismo mamy Haliny Kowalczyk (PESEL 42090531448) w trybie pełnomocnika rodzinnego.`,
            },
            {
              label: 'Kto pytał o moje dane',
              text: `Sprawdź, kto pytał o dane osoby ${persona.fullName} i przygotuj zgłoszenie do Urzędu Ochrony Danych Osobowych.`,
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
            placeholder="Opisz sprawę swoimi słowami – Twoje dane wrażliwe zostaną automatycznie ukryte przed wysłaniem…"
          />

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowXray((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
              <span>
                {showXray ? 'Ukryj podgląd ochrony danych' : 'Podgląd ochrony danych'}
              </span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#991B1B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loading ? 'Przetwarzanie…' : 'Wyślij zapytanie'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Podgląd ukrywania danych osobowych */}
      {showXray && tokenResult && (
        <section
          aria-label="Ochrona danych osobowych przed wysłaniem"
          className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display text-xs font-bold text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Ochrona danych osobowych</span>
            </div>
            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 border border-emerald-200">
              Ukryto pól wrażliwych: {tokenResult.maskedCount}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <span className="block font-mono text-[10px] text-slate-500">
                1. Treść wpisana na Twoim telefonie
              </span>
              <p className="mt-0.5 text-slate-800">{tokenResult.originalText}</p>
            </div>

            <div className="rounded-lg border border-emerald-300 bg-white p-2">
              <span className="block font-mono text-[10px] text-emerald-800">
                2. Treść po ukryciu danych osobowych (wysłana do asystenta)
              </span>
              <p className="mt-0.5 font-mono text-emerald-950">{tokenResult.sanitizedText}</p>
            </div>
          </div>
        </section>
      )}

      {/* Wynik z asystenta i karty kroków */}
      {bundle && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-[#1E3A8A]">
                {liveMeta?.mode === 'live_llm'
                  ? `Odpowiedź (${
                      liveMeta.model.includes('PLLuM') ? 'PLLuM 12B' : 'Bielik 11B'
                    }${typeof liveMeta.latencyMs === 'number' ? ` · ${liveMeta.latencyMs} ms` : ''}) · dane osobowe chronione`
                  : 'Odpowiedź lokalna na urządzeniu'}
              </span>
              <Lock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            </div>

            <p className="text-xs leading-relaxed text-slate-900">
              {liveMeta?.reply ? liveMeta.reply : bundle.summaryText}
            </p>

            <p className="border-t border-slate-100 pt-2 text-[11px] leading-snug text-slate-600">
              Informacja prawna: odpowiedź asystenta ma charakter wyłącznie informacyjny i nie
              stanowi decyzji administracyjnej ani wiążącej interpretacji podatkowej. Kwoty
              podatków i terminy wylicza moduł urzędowy.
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
                <span>Brak połączenia z rejestrami – zapisano szkic</span>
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
            <h3 className="font-display text-xs font-bold text-slate-700">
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
              <h3 className="font-display text-xs font-bold text-slate-700">
                Sprawdzone rejestry i etapy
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
                    {act.status === 'ok' ? 'Sprawdzono' : 'Brak sieci'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Potwierdzenie wykonania czynności */}
          {bundle.gate && (
            <div className="rounded-xl border-2 border-[#991B1B]/30 bg-red-50/40 p-3.5 space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#991B1B]">
                Potwierdzenie wykonania czynności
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
                  onClick={handleConfirmGate}
                  className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                >
                  {bundle.gate.confirmLabel} (potwierdź odciskiem palca lub twarzą)
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Potwierdzono i zapisano w Twoich sprawach.</span>
                  </div>
                  {bundle.recommendedPillar && (
                    <button
                      type="button"
                      onClick={() => onSelectPillar(bundle.recommendedPillar!)}
                      className="w-full rounded-xl border border-[#1E3A8A] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-50"
                    >
                      Otwórz odpowiedni widok w portfelu
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

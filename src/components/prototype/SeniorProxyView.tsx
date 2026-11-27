import { CheckCircle2, FileText, ShieldOff, Sparkles, Square, Users, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PERSONAS, type PersonaProfile } from '../../lib/personas';
import { detokenizePII, tokenizePII } from '../../lib/pii-vault';
import type { PolishModelId } from '../../lib/scenarios-a2ui';

interface SeniorProxyViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
  seniorMode: boolean;
  activeProxyMode: boolean;
  proxyRevoked: boolean;
  selectedModel: PolishModelId;
  onToggleProxyMode: () => void;
  onRevokeProxy: (revoked: boolean) => void;
  onToggleSeniorMode: () => void;
}

export function SeniorProxyView({
  persona,
  isOffline,
  seniorMode,
  activeProxyMode,
  proxyRevoked,
  selectedModel,
  onToggleProxyMode,
  onRevokeProxy,
  onToggleSeniorMode,
}: SeniorProxyViewProps) {
  const [simplifiedReply, setSimplifiedReply] = useState<string | null>(null);
  const [simplifying, setSimplifying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [letterConfirmation, setLetterConfirmation] = useState<{
    referenceNumber: string;
    timestamp: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleReadAloud = (textToRead: string) => {
    setSpeechNote(null);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNote('Ta przeglądarka nie obsługuje czytania tekstu na głos.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'pl-PL';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const halina = PERSONAS.halina;
  const targetLetter =
    activeProxyMode || persona.id === 'halina'
      ? halina.inboxLetters[0]
      : persona.inboxLetters[0];

  const handleSimplifyWithPolishAI = async () => {
    if (!targetLetter) {
      return;
    }
    setSimplifying(true);
    const rawPrompt = `Przetłumacz poniższe pismo urzędowe na 2 proste zdania po polsku, mówiące wprost co i do kiedy trzeba zrobić: ${targetLetter.bureaucraticText}`;
    const masked = tokenizePII(rawPrompt, [halina.fullName, persona.fullName, 'Tarnów', 'Kraków']);

    if (isOffline) {
      setSimplifiedReply(targetLetter.plainLanguageSummary);
      setSimplifying(false);
      return;
    }

    try {
      const resp = await fetch('./api/assistant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sanitized_prompt: masked.sanitizedText,
          intent_hint: 'uproszczenie_pisma_senior',
          model: selectedModel,
        }),
      });
      if (!resp.ok) {
        throw new Error('HTTP error');
      }
      const data = (await resp.json()) as { mode?: string; reply?: string | null };
      if (data.mode === 'live_llm' && data.reply) {
        setSimplifiedReply(detokenizePII(data.reply, masked.tokenMap));
      } else {
        setSimplifiedReply(targetLetter.plainLanguageSummary);
      }
    } catch {
      setSimplifiedReply(targetLetter.plainLanguageSummary);
    } finally {
      setSimplifying(false);
    }
  };

  return (
    <div
      className={
        seniorMode
          ? 'space-y-4 text-[15px] [&_h2]:text-lg [&_h3]:text-base [&_p]:text-sm [&_button]:py-2.5 [&_button]:text-sm'
          : 'space-y-4'
      }
    >
      <div
        className={`rounded-xl border bg-white p-3.5 space-y-2.5 ${
          seniorMode ? 'border-2 border-slate-900 text-slate-950' : 'border-slate-200'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold text-[#991B1B]">
              Bliscy i seniorzy
            </span>
            <h2 className="font-display text-base font-bold text-slate-900">
              Uniwersalne pełnomocnictwo rodzinne
            </h2>
          </div>
          <Users className="h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
        </div>

        <p className="text-xs leading-relaxed text-slate-700">
          Jedno upoważnienie rodzinne dla pism urzędowych, recept, spraw emerytalnych oraz urzędów
          gminnych – z natychmiastowym odwołaniem przez seniora.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleSeniorMode}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 hover:border-[#991B1B]"
          >
            Przełącz tryb seniora
          </button>

          {!proxyRevoked && persona.id !== 'halina' && (
            <button
              type="button"
              onClick={onToggleProxyMode}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                activeProxyMode
                  ? 'bg-[#1E3A8A] text-white'
                  : 'border border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]'
              }`}
            >
              {activeProxyMode
                ? 'Wróć na własne konto'
                : 'Przełącz w kontekst mamy (Halina, 84 lata)'}
            </button>
          )}
        </div>
      </div>

      {/* Status pełnomocnictwa i 1-klikowe odwołanie */}
      <div
        className={`rounded-xl border p-3.5 text-xs space-y-2 ${
          proxyRevoked
            ? 'border-red-300 bg-red-50 text-red-950'
            : 'border-emerald-200 bg-emerald-50 text-emerald-950'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <strong>
            {proxyRevoked
              ? 'Pełnomocnictwo odwołane natychmiast'
              : 'Pełnomocnictwo aktywne: Halina Kowalczyk (dla: Anna Nowak)'}
          </strong>
          {!proxyRevoked ? (
            <button
              type="button"
              onClick={() => onRevokeProxy(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2 py-1 text-[11px] font-semibold text-[#991B1B]"
            >
              <ShieldOff className="h-3 w-3" aria-hidden="true" />
              <span>Odwołaj natychmiast</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRevokeProxy(false)}
              className="rounded-lg border border-emerald-400 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-900"
            >
              Przywróć do testu
            </button>
          )}
        </div>
        <p className="text-[11px]">
          {proxyRevoked
            ? 'Dostęp córki do skrzynki pism urzędowych i e-recept mamy został natychmiast zablokowany w historii dostępów.'
            : 'Zakres obejmuje skrzynkę pism urzędowych, e-recepty oraz sprawy gminne i ubezpieczenia społeczne.'}
        </p>
      </div>

      {/* Obsługa pisma z e-Doręczeń w imieniu mamy (lub bezpośrednio jako Halina) */}
      {proxyRevoked && activeProxyMode && persona.id !== 'halina' ? (
        <div className="rounded-xl border border-red-200 bg-white p-4 text-xs text-slate-700">
          Dostęp do spraw Haliny Kowalczyk zablokowany po odwołaniu pełnomocnictwa.
        </div>
      ) : (
        targetLetter && (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {targetLetter.subject}
                </h3>
                <p className="text-[11px] text-slate-600">
                  {targetLetter.sender} · termin: {targetLetter.deadlineDate}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
              <span className="mb-1 block font-mono text-[10px] text-slate-600">
                Oryginał z e-Doręczeń (język urzędniczy)
              </span>
              {targetLetter.bureaucraticText}
            </div>

            <button
              type="button"
              disabled={simplifying}
              onClick={() => void handleSimplifyWithPolishAI()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E3A8A] bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-100"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {simplifying
                  ? 'Upraszczanie treści pisma…'
                  : 'Wyjaśnij prostym językiem (bez wysyłania danych wrażliwych)'}
              </span>
            </button>

            {simplifiedReply && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-950 space-y-2">
                <div>
                  <strong className="block">Proste wyjaśnienie dla seniora:</strong>
                  <p className="mt-1">{simplifiedReply}</p>
                </div>
                <button
                  type="button"
                  data-testid="read-aloud-button"
                  onClick={() => handleReadAloud(simplifiedReply)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  {speaking ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Zatrzymaj czytanie</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Przeczytaj to wyjaśnienie na głos</span>
                    </>
                  )}
                </button>
                {speechNote && <p className="text-[11px] font-medium text-emerald-900">{speechNote}</p>}
              </div>
            )}

            {!letterConfirmation ? (
              <button
                type="button"
                disabled={isOffline}
                onClick={() =>
                  setLetterConfirmation({
                    referenceNumber: `SPRAWA/2026/${Math.floor(1000 + Math.random() * 9000)}`,
                    timestamp: new Date().toLocaleString('pl-PL'),
                  })
                }
                className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
              >
                {persona.id === 'halina' || !activeProxyMode
                  ? 'Potwierdź treść i wyślij odpowiedź do urzędu'
                  : 'Potwierdź źródło ogrzewania i wyślij odpowiedź w imieniu mamy'}
              </button>
            ) : (
              <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-900 space-y-1">
                <div className="flex items-start gap-1.5 font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>
                    Urzędowe potwierdzenie odbioru (numer: {letterConfirmation.referenceNumber} ·{' '}
                    {letterConfirmation.timestamp}).
                  </span>
                </div>
                {activeProxyMode && persona.id !== 'halina' && (
                  <p className="pl-5 text-[11px] font-medium text-emerald-800">
                    Halina Kowalczyk otrzymała automatyczne powiadomienie na swój telefon o czynności
                    wykonanej przez pełnomocnika.
                  </p>
                )}
              </div>
            )}
          </div>
        )
      )}

      {/* E-recepty mamy przy aktywnym pełnomocnictwie */}
      {!(proxyRevoked && activeProxyMode && persona.id !== 'halina') && (
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Aktywne e-recepty ({activeProxyMode ? halina.fullName : persona.fullName})
          </h3>
          {(activeProxyMode ? halina.prescriptions : persona.prescriptions).map((rx) => (
            <div
              key={rx.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
            >
              <div>
                <strong className="block text-slate-900">{rx.medication}</strong>
                <span className="text-[11px] text-slate-600">Ważna do {rx.validUntil}</span>
              </div>
              <span className="rounded-md bg-white px-2 py-1 font-mono text-xs font-bold text-[#991B1B] border border-slate-200">
                Kod: {rx.accessCode}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

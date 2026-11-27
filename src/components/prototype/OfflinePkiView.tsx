import { AlertTriangle, CheckCircle2, KeyRound, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';

interface OfflinePkiViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
}

const OFFLINE_DRAFT_KEY = 'mobywatel_pl_offline_draft';

export function OfflinePkiView({ persona, isOffline }: OfflinePkiViewProps) {
  const [verifiedAction, setVerifiedAction] = useState<string | null>(null);
  const [registryTestState, setRegistryTestState] = useState<'idle' | 'offline_error' | 'online_ok'>(
    'idle'
  );
  const [savedDraftTask, setSavedDraftTask] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { personaId?: string; pendingTask?: string };
        if (parsed.pendingTask && (!parsed.personaId || parsed.personaId === persona.id)) {
          setSavedDraftTask(parsed.pendingTask);
          return;
        }
      }
      setSavedDraftTask(null);
    } catch {
      setSavedDraftTask(null);
    }
  }, [isOffline, persona.id]);

  const handleLiveRegistryCheck = () => {
    if (isOffline) {
      const taskLabel = 'Zapytanie o aktualne punkty karne z rejestru kierowców';
      try {
        localStorage.setItem(
          OFFLINE_DRAFT_KEY,
          JSON.stringify({
            personaId: persona.id,
            pendingTask: taskLabel,
            savedAt: new Date().toISOString(),
          })
        );
        setSavedDraftTask(taskLabel);
      } catch {
        // Ignorujemy ograniczenia pamięci prywatnej.
      }
      setRegistryTestState('offline_error');
    } else {
      try {
        localStorage.removeItem(OFFLINE_DRAFT_KEY);
      } catch {
        // Ignorujemy ograniczenia pamięci prywatnej.
      }
      setSavedDraftTask(null);
      setRegistryTestState('online_ok');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold text-[#991B1B]">
              Dokumenty i praca bez sieci
            </span>
            <h2 className="mt-0.5 font-display text-base font-bold text-slate-900">
              Dokumenty gotowe bez dostępu do internetu
            </h2>
          </div>
          <KeyRound className="h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-700">
          Twoje dokumenty zapisane na urządzeniu odnawiają się automatycznie w tle, dzięki czemu
          możesz je okazać także przy braku zasięgu lub przerwie technicznej.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-[11px]">
          <div>
            <span className="block text-slate-500">Stan dokumentów w telefonie</span>
            <strong className="text-emerald-800">Ważne przez 29 dni (odnowienie w tle)</strong>
          </div>
          <div>
            <span className="block text-slate-500">Gotowość do okazania</span>
            <strong className="text-slate-900">Aktywna bez internetu</strong>
          </div>
        </div>

        <div
          className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
            isOffline
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
          }`}
        >
          {isOffline ? (
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {isOffline
              ? 'Brak połączenia z internetem – dokumenty na telefonie działają'
              : 'Połączenie aktywne'}
          </span>
        </div>
      </div>

      {/* Usługi lokalne działające zawsze bez sieci */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Działają bez internetu na tym urządzeniu:
        </h3>
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() =>
              setVerifiedAction(
                `Okazano mDowód bez dostępu do internetu (${persona.documents[0]?.number ?? 'dokument elektroniczny'}).`
              )
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:border-[#1E3A8A]"
          >
            1. Okaż mDowód bez zasięgu w oddziale lub kontroli
          </button>

          <button
            type="button"
            onClick={() =>
              setVerifiedAction(
                persona.prescriptions.length > 0
                  ? `Kod e-recepty gotowy do okazania: ${persona.prescriptions[0].accessCode} (${persona.prescriptions[0].medication}).`
                  : 'Brak aktywnych recept w bieżącym profilu.'
              )
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:border-[#1E3A8A]"
          >
            2. Wyświetl kod e-recepty w aptece bez internetu
          </button>

          <button
            type="button"
            onClick={() =>
              setVerifiedAction(
                'Potwierdzono pełnoletność bez ujawniania numeru PESEL ani adresu zamieszkania.'
              )
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:border-[#1E3A8A]"
          >
            3. Potwierdź pełnoletność przy kasie bez sieci
          </button>
        </div>

        {verifiedAction && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{verifiedAction}</span>
          </div>
        )}
      </div>

      {/* Sprawdzenie rejestru kierowców z obsługą braku połączenia */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Sprawdzenie punktów karnych
        </h3>
        <button
          type="button"
          onClick={handleLiveRegistryCheck}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sprawdź aktualne punkty karne w rejestrze kierowców</span>
        </button>

        {!isOffline && savedDraftTask && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-slate-900 space-y-2">
            <p className="font-semibold text-[#1E3A8A]">
              Masz zapisany szkic z trybu bez sieci: {savedDraftTask}
            </p>
            <button
              type="button"
              onClick={handleLiveRegistryCheck}
              className="w-full rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-900"
            >
              Wznów i wyślij zapytanie teraz
            </button>
          </div>
        )}

        {registryTestState === 'offline_error' && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-950">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Brak połączenia – zapisaliśmy Twój szkic</span>
            </div>
            <div>
              <strong className="text-slate-900">1. Co się nie powiodło:</strong>
              <p className="text-slate-800">
                Nie pobrano aktualnej liczby punktów karnych z rejestru kierowców.
              </p>
            </div>
            <div>
              <strong className="text-slate-900">2. Dlaczego tak się stało:</strong>
              <p className="text-slate-800">
                Telefon nie ma teraz dostępu do internetu albo trwa chwilowa przerwa po stronie
                serwerów urzędowych.
              </p>
            </div>
            <div>
              <strong className="text-slate-900">3. Co możesz zrobić teraz:</strong>
              <p className="text-slate-800">
                Twoje dokumenty w telefonie pozostają ważne, a szkic sprawy został zapisany. Po
                odzyskaniu połączenia ponowisz sprawdzenie jednym dotknięciem.
              </p>
            </div>
          </div>
        )}

        {registryTestState === 'online_ok' && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
            <p className="font-semibold">
              Połączenie z rejestrem kierowców powiodło się (0 punktów karnych).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

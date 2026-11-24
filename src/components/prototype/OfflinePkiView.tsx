import { AlertTriangle, CheckCircle2, KeyRound, RefreshCw, WifiOff } from 'lucide-react';
import { useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';

interface OfflinePkiViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
  onToggleOffline: () => void;
}

export function OfflinePkiView({
  persona,
  isOffline,
  onToggleOffline,
}: OfflinePkiViewProps) {
  const [verifiedAction, setVerifiedAction] = useState<string | null>(null);
  const [registryTestState, setRegistryTestState] = useState<'idle' | 'offline_error' | 'online_ok'>(
    'idle'
  );

  const handleLiveRegistryCheck = () => {
    if (isOffline) {
      try {
        localStorage.setItem(
          'mobywatel_pl_offline_draft',
          JSON.stringify({
            personaId: persona.id,
            pendingTask: 'Zapytanie o aktualne punkty karne z CEPiK',
            savedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignorujemy ograniczenia pamięci prywatnej.
      }
      setRegistryTestState('offline_error');
    } else {
      setRegistryTestState('online_ok');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase text-[#991B1B]">
              Ścieżka S1 · Odporność offline
            </span>
            <h2 className="mt-0.5 font-display text-base font-bold text-slate-900">
              Ciągła odnowa certyfikatów offline
            </h2>
          </div>
          <KeyRound className="h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-700">
          Zamiast jednego terminu wygasania dla 13,5 mln użytkowników (jak 5 sierpnia i 16–17
          listopada 2026 r.) certyfikaty odnawiają się krocząco w tle w bezpiecznym module
          sprzętowym telefonu.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-[11px]">
          <div>
            <span className="block text-slate-500">Status klucza urządzenia</span>
            <strong className="text-emerald-800">Aktywny (ważny jeszcze 28 dni)</strong>
          </div>
          <div>
            <span className="block text-slate-500">Kolejne ciche odnowienie</span>
            <strong className="text-slate-900">Kohorta 14 · okno w tle</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleOffline}
          className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
            isOffline
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isOffline
              ? 'Wyłącz symulację awarii (wróć online)'
              : 'Symuluj awarię serwerów COI / brak internetu'}
          </span>
        </button>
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
                `Okazano mDowód offline (${persona.documents[0]?.number ?? 'EUDI'}) z podpisem sprzętowym.`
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
                  ? `Kod e-recepty offline: ${persona.prescriptions[0].accessCode} (${persona.prescriptions[0].medication}).`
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
                'Wygenerowano kryptograficzny dowód offline (SD-JWT): „Wiek >= 18 lat” bez ujawniania numeru PESEL.'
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

      {/* Test żywego rejestru -> trzyczęściowa naprawa błędu */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Żywy rejestr zewnętrzny (przykład naprawy błędów)
        </h3>
        <button
          type="button"
          onClick={handleLiveRegistryCheck}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Odpytaj żywy rejestr CEPiK o aktualne punkty karne</span>
        </button>

        {registryTestState === 'offline_error' && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-950">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Trzyczęściowa informacja o błędzie (zamiast „Brak internetu”)</span>
            </div>
            <div>
              <strong className="text-slate-900">1. Co się nie powiodło:</strong>
              <p className="text-slate-800">
                Nie pobrano bieżącej liczby punktów karnych z rejestru CEPiK.
              </p>
            </div>
            <div>
              <strong className="text-slate-900">2. Dlaczego tak się stało:</strong>
              <p className="text-slate-800">
                Urządzenie znajduje się w trybie offline lub trwa chwilowa przerwa serwerów COI.
              </p>
            </div>
            <div>
              <strong className="text-slate-900">3. Co możesz zrobić teraz:</strong>
              <p className="text-slate-800">
                Twoje zapytanie zostało zapisane lokalnie. Dokumenty w portfelu działają normalnie,
                a po przywróceniu połączenia ponowisz sprawdzenie jednym kliknięciem.
              </p>
            </div>
          </div>
        )}

        {registryTestState === 'online_ok' && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
            <p className="font-semibold">Połączenie z CEPiK powiodło się (0 punktów karnych).</p>
            <p className="mt-1">
              Wskazówka: kliknij przycisk symulacji awarii wyżej i ponów próbę, aby zobaczyć
              trzyczęściowy ekran naprawy błędów.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

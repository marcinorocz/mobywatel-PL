import {
  ArrowRight,
  Bot,
  Car,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mic,
  ShieldAlert,
  Users,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';
import type { PillarRoute } from '../../lib/scenarios-a2ui';

interface WalletHomeViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
  seniorMode: boolean;
  activeProxyMode: boolean;
  proxyRevoked: boolean;
  onSelectPillar: (pillar: PillarRoute) => void;
  onEnableSeniorMode: () => void;
}

export function WalletHomeView({
  persona,
  isOffline,
  seniorMode,
  activeProxyMode,
  proxyRevoked,
  onSelectPillar,
  onEnableSeniorMode,
}: WalletHomeViewProps) {
  const [revealSensitive, setRevealSensitive] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const handleVoiceCommand = (spokenText?: string) => {
    if (spokenText) {
      setVoiceFeedback(`Rozpoznano polecenie głosowe: „${spokenText}”. Przechodzę do usługi.`);
      if (spokenText.includes('recept')) {
        onSelectPillar('s4-senior-pelnomocnik');
      } else if (spokenText.includes('dowód')) {
        setRevealSensitive(true);
      } else {
        onSelectPillar('s2-asystent');
      }
      return;
    }

    type SpeechCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceFeedback(
        'Twoja przeglądarka nie obsługuje rozpoznawania mowy w czasie rzeczywistym – wybierz jedną z gotowych komend głosowych poniżej.'
      );
      return;
    }

    try {
      const rec = new Recognition();
      rec.lang = 'pl-PL';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setIsListening(true);
      setVoiceFeedback('Słucham polecenia…');
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        setIsListening(false);
        if (transcript) {
          setVoiceFeedback(`Rozpoznano: „${transcript}”`);
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceFeedback('Nie udało się odczytać mikrofonu – użyj gotowych komend poniżej.');
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback('Mikrofon niedostępny w tym kontekście – użyj gotowych komend poniżej.');
    }
  };

  // Widok uproszczony o wysokim kontraście dla Trybu Seniora (WCAG 2.2 AA/AAA).
  if (seniorMode) {
    return (
      <div className="space-y-4 text-slate-950">
        <div className="rounded-2xl border-2 border-slate-900 bg-white p-4">
          <p className="font-mono text-xs font-bold text-[#991B1B]">
            Tryb seniora – wysoki kontrast i duży tekst
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold leading-snug text-slate-950">
            Dzień dobry, {persona.firstName}
          </h2>
          <p className="mt-1 text-base leading-relaxed text-slate-800">
            Widzisz tylko cztery najważniejsze sprawy dużymi przyciskami. Możesz też powiedzieć, co
            chcesz załatwić.
          </p>
        </div>

        {isOffline && (
          <div className="rounded-xl border-2 border-amber-700 bg-amber-50 p-3 text-sm font-semibold text-amber-950">
            Brak internetu – Twój dowód oraz e-recepty działają nadal na tym telefonie.
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setRevealSensitive((prev) => !prev)}
            className="flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-left text-lg font-bold text-slate-950 hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3A8A]"
          >
            <span>{revealSensitive ? 'Ukryj dane dowodu' : 'Pokaż mój dowód osobisty'}</span>
            <FileText className="h-6 w-6 shrink-0 text-[#991B1B]" aria-hidden="true" />
          </button>

          {revealSensitive && (
            <div className="rounded-2xl border-2 border-[#1E3A8A] bg-blue-50 p-4 text-base">
              <p className="font-bold text-slate-950">{persona.fullName}</p>
              <p className="mt-1 font-mono text-base text-slate-900">
                Dokument: {persona.documents[0]?.number}
              </p>
              <p className="font-mono text-base text-slate-900">
                {persona.pesel
                  ? `Numer PESEL: ${persona.pesel}`
                  : 'Mieszkaniec z kraju Unii Europejskiej'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => onSelectPillar('s4-senior-pelnomocnik')}
            className="flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-left text-lg font-bold text-slate-950 hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3A8A]"
          >
            <span>Moje e-recepty i lekarz ({persona.prescriptions.length})</span>
            <ArrowRight className="h-6 w-6 shrink-0 text-slate-900" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectPillar('s4-senior-pelnomocnik')}
            className="flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-left text-lg font-bold text-slate-950 hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3A8A]"
          >
            <span>Pisma i pełnomocnik rodzinny</span>
            <Users className="h-6 w-6 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => handleVoiceCommand()}
            className="flex min-h-[64px] w-full items-center justify-between rounded-2xl border-2 border-[#991B1B] bg-[#991B1B] px-4 py-3 text-left text-lg font-bold text-white hover:bg-[#7F1D1D] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3A8A]"
          >
            <span>{isListening ? 'Słucham polecenia…' : 'Powiedz głosowo, czego potrzebujesz'}</span>
            <Mic className="h-6 w-6 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-3 space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Volume2 className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
            Przykładowe komendy głosowe do przetestowania:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              'Pokaż moje e-recepty',
              'Przeczytaj pismo z urzędu prostym językiem',
              'Pokaż mój dowód',
            ].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => handleVoiceCommand(cmd)}
                className="rounded-lg border border-slate-900 bg-white px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-slate-100"
              >
                {cmd}
              </button>
            ))}
          </div>
          {voiceFeedback && (
            <p className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm font-medium text-slate-900">
              {voiceFeedback}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Tryb standardowy portfela.
  const mainDoc = persona.documents[0];

  return (
    <div className="space-y-4">
      {isOffline && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              Brak połączenia z siecią – dokumenty zapisane w telefonie działają
            </p>
            <p className="mt-0.5 text-amber-900">
              mDowód, prawo jazdy, e-recepty oraz potwierdzenie pełnoletności działają nadal mimo
              braku połączenia z serwerami urzędowymi.
            </p>
          </div>
        </div>
      )}

      {activeProxyMode && !proxyRevoked && (
        <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-[#1E3A8A]">
          <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Działasz w imieniu: Halina Kowalczyk (84 lata)</p>
            <p className="mt-0.5">
              Działasz na podstawie uniwersalnego pełnomocnictwa rodzinnego.
            </p>
          </div>
        </div>
      )}

      {/* Autorska karta dokumentu wektorowego (bez godła RP i bez grafik z mobywatel.ai). */}
      {mainDoc && (
        <section
          aria-label="Główna karta tożsamości"
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-red-50/60 p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Dokument ważny bez internetu
              </span>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                {mainDoc.name}
              </h2>
            </div>

            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white font-display text-sm font-bold text-[#991B1B]"
            >
              {persona.firstName[0]}
              {persona.lastName[0]}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-white/90 p-3 text-xs">
            <div>
              <span className="block text-[10px] text-slate-500">
                Posiadacz
              </span>
              <strong className="text-slate-900">{persona.fullName}</strong>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">
                Numer dokumentu
              </span>
              <strong className="font-mono text-slate-900">{mainDoc.number}</strong>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">
                Identyfikator PESEL
              </span>
              <strong className="font-mono text-slate-900">
                {persona.pesel
                  ? revealSensitive
                    ? persona.pesel
                    : `${persona.pesel.slice(0, 4)}•••••${persona.pesel.slice(-2)}`
                  : 'Nie wymagany (mieszkaniec Unii Europejskiej)'}
              </strong>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">
                Ważność
              </span>
              <strong className="text-slate-900">{mainDoc.validUntil}</strong>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setRevealSensitive((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              {revealSensitive ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ukryj numer</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pokaż numer</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectPillar('s5-prywatnosc-eudi')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-900"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Potwierdź tylko pełnoletność</span>
            </button>
          </div>
        </section>
      )}

      {/* Pięć usług obywatelskich na ekranie głównym */}
      <section aria-label="Usługi obywatelskie" className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Twoje usługi
          </h3>
          <button
            type="button"
            onClick={onEnableSeniorMode}
            className="text-xs font-semibold text-[#991B1B] underline"
          >
            Włącz tryb seniora
          </button>
        </div>

        <div className="space-y-2">
          {[
            {
              pillar: 's2-asystent' as const,
              icon: Bot,
              badge: 'Asystent',
              title: 'Asystent spraw urzędowych',
              subtitle: 'Pomoc krok po kroku z ochroną Twoich danych przed wysłaniem.',
            },
            {
              pillar: 's3-auto-okienko' as const,
              icon: Car,
              badge: 'Pojazdy i urzędy',
              title: 'Zakup pojazdu i sprawy urzędowe',
              subtitle:
                'Skan dowodu, podatek od zakupu, rejestracja z kurierem, lekarz, gmina i ubezpieczenia.',
            },
            {
              pillar: 's4-senior-pelnomocnik' as const,
              icon: Users,
              badge: 'Bliscy i seniorzy',
              title: 'Pełnomocnictwo rodzinne i prosty język',
              subtitle:
                'Odbiór pism i e-recept bliskiej osoby z możliwością natychmiastowego cofnięcia.',
            },
            {
              pillar: 's5-prywatnosc-eudi' as const,
              icon: ShieldAlert,
              badge: 'Prywatność i dane',
              title: 'Dziennik dostępu i ukrywanie danych',
              subtitle: 'Sprawdź, kto pytał o Twoje dane, oraz okazuj tylko wybrane informacje.',
            },
            {
              pillar: 's1-offline' as const,
              icon: WifiOff,
              badge: 'Bez internetu',
              title: 'Dokumenty bez dostępu do sieci',
              subtitle: 'Okazywanie dokumentów i e-recept bez internetu oraz zapis szkiców spraw.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.pillar}
                type="button"
                onClick={() => onSelectPillar(item.pillar)}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-[#991B1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#991B1B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] font-semibold text-slate-500">
                    {item.badge}
                  </span>
                  <span className="block text-sm font-bold text-slate-900">{item.title}</span>
                  <span className="block text-xs text-slate-600">{item.subtitle}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

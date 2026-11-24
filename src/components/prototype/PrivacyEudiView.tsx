import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Flag,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';

interface PrivacyEudiViewProps {
  persona: PersonaProfile;
}

type DisclosureScenarioId = 'kasa18' | 'wypozyczalnia' | 'urzad';

export function PrivacyEudiView({ persona }: PrivacyEudiViewProps) {
  const [subTab, setSubTab] = useState<'eudi' | 'tracker'>('eudi');
  const [scenario, setScenario] = useState<DisclosureScenarioId>('kasa18');
  const [showTokenJson, setShowTokenJson] = useState(false);
  const [filterOnlySuspicious, setFilterOnlySuspicious] = useState(false);
  const [actionsTaken, setActionsTaken] = useState<Record<string, string>>({});

  const scenarios: Record<
    DisclosureScenarioId,
    {
      title: string;
      requester: string;
      disclosed: Array<{ label: string; value: string }>;
      hidden: string[];
    }
  > = {
    kasa18: {
      title: 'Kasa samoobsługowa (tylko wiek >= 18 lat)',
      requester: 'Sieć sklepów spożywczych · Weryfikacja wieku',
      disclosed: [{ label: 'Potwierdzenie wieku', value: 'Ukończono 18 lat (TAK)' }],
      hidden: ['Imię i nazwisko', 'Numer PESEL / identyfikator eIDAS', 'Adres zamieszkania', 'Zdjęcie'],
    },
    wypozyczalnia: {
      title: 'Wypożyczalnia auta w UE',
      requester: 'Wypożyczalnia Samochodów Lotnisko · eIDAS 2.0',
      disclosed: [
        { label: 'Imię i nazwisko', value: persona.fullName },
        { label: 'Uprawnienia kierowcy', value: 'Kategoria B — aktywne' },
      ],
      hidden: ['Numer PESEL', 'Adres zameldowania', 'Historia punktów karnych'],
    },
    urzad: {
      title: 'Urząd lub bank (pełny zakres)',
      requester: 'Zaufany podmiot publiczny (lista eIDAS)',
      disclosed: [
        { label: 'Imię i nazwisko', value: persona.fullName },
        { label: 'Identyfikator', value: persona.pesel ?? persona.eudiPid },
        { label: 'Adres', value: persona.address },
      ],
      hidden: ['Dane medyczne IKP', 'Saldo składek ZUS'],
    },
  };

  const currentScenario = scenarios[scenario];

  const logs = persona.accessLogs.filter((item) =>
    filterOnlySuspicious ? item.status === 'do_weryfikacji' : true
  );

  const handleRodoAction = (logId: string, kind: 'rodo17' | 'uodo') => {
    const refNumber = `${kind === 'rodo17' ? 'RODO17' : 'UODO'}/2026/${Math.floor(1000 + Math.random() * 8999)}`;
    const message =
      kind === 'rodo17'
        ? `Wysłano żądanie usunięcia danych na podstawie art. 17 RODO (nr sprawy: ${refNumber}).`
        : `Złożono zgłoszenie podejrzenia nieuprawnionego wglądu do UODO (nr sprawy: ${refNumber}).`;
    setActionsTaken((prev) => ({ ...prev, [logId]: message }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setSubTab('eudi')}
          className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${
            subTab === 'eudi'
              ? 'bg-[#1E3A8A] text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          EUDI (SD-JWT)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('tracker')}
          className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${
            subTab === 'tracker'
              ? 'bg-[#991B1B] text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          Dziennik dostępu ({persona.accessLogs.length})
        </button>
      </div>

      {subTab === 'eudi' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-[#1E3A8A]">
              Ścieżka S5 · eIDAS 2.0 i tryb bez-PESEL
            </span>
            <h2 className="font-display text-base font-bold text-slate-900">
              Selektywne ujawnianie danych (SD-JWT)
            </h2>
            <p className="text-xs leading-relaxed text-slate-700">
              {persona.pesel === null
                ? 'Profil rezydenta UE (Lukas Weber): pełne korzystanie z portfela na podstawie europejskiego PID bez wymogu posiadania numeru PESEL.'
                : 'Zamiast ujawniać cały dowód osobisty i PESEL, aplikacja przekazuje kryptograficznie wyłącznie wymagany atrybut.'}
            </p>

            <div className="grid gap-1.5">
              {(Object.keys(scenarios) as DisclosureScenarioId[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                    scenario === key
                      ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {scenarios[key].title}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <p className="font-mono text-[11px] font-semibold text-slate-600">
              Odbiorca: {currentScenario.requester}
            </p>

            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <Eye className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Pola przekazane weryfikatorowi</span>
              </p>
              <div className="space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs">
                {currentScenario.disclosed.map((row) => (
                  <div key={row.label} className="flex justify-between gap-2">
                    <span className="text-emerald-900">{row.label}</span>
                    <strong className="text-emerald-950">{row.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Lock className="h-3.5 w-3.5 text-[#991B1B]" aria-hidden="true" />
                <span>Pola kryptograficznie ukryte na telefonie</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {currentScenario.hidden.map((h) => (
                  <span
                    key={h}
                    className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTokenJson((prev) => !prev)}
              className="text-xs font-semibold text-[#1E3A8A] underline"
            >
              {showTokenJson ? 'Ukryj przykład poświadczenia SD-JWT' : 'Pokaż strukturę dc+sd-jwt'}
            </button>

            {showTokenJson && (
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-[10px] leading-relaxed text-slate-100">
                {JSON.stringify(
                  {
                    vct: 'urn:eu:europa:ec:eudi:pid:1',
                    iss: persona.pesel ? 'https://eudi.gov.pl' : 'https://eudi.bund.de',
                    disclosed_claims: Object.fromEntries(
                      currentScenario.disclosed.map((d) => [d.label, d.value])
                    ),
                    _sd_alg: 'sha-256',
                    hidden_hashes_count: currentScenario.hidden.length,
                  },
                  null,
                  2
                )}
              </pre>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase text-[#991B1B]">
                  Wzorzec estońskiego Data Trackera
                </span>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Polski Dziennik dostępu do danych
                </h2>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={filterOnlySuspicious}
                onChange={(e) => setFilterOnlySuspicious(e.target.checked)}
                className="accent-[#991B1B]"
              />
              <span>Pokaż tylko wpisy wymagające weryfikacji</span>
            </label>
          </div>

          <div className="space-y-2.5">
            {logs.map((entry) => {
              const suspicious = entry.status === 'do_weryfikacji';
              const actionDone = actionsTaken[entry.id];
              return (
                <article
                  key={entry.id}
                  className={`rounded-xl border p-3 text-xs space-y-2 ${
                    suspicious
                      ? 'border-red-300 bg-red-50/50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <strong className="block text-slate-900">{entry.entity}</strong>
                      <span className="font-mono text-[10px] text-slate-500">{entry.date}</span>
                    </div>
                    {suspicious ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#991B1B]">
                        <AlertCircle className="h-3 w-3" aria-hidden="true" />
                        Do weryfikacji
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                        Uzasadnione
                      </span>
                    )}
                  </div>

                  <p className="text-slate-800">{entry.scope}</p>
                  <p className="font-mono text-[10px] text-slate-600">
                    Podstawa: {entry.legalBasis}
                  </p>

                  {!actionDone ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleRodoAction(entry.id, 'rodo17')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:border-[#1E3A8A]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Żądanie usunięcia (art. 17 RODO)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRodoAction(entry.id, 'uodo')}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#991B1B] hover:bg-red-50"
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
                        <span>Zgłoś do UODO</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] font-medium text-emerald-950">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <span>{actionDone}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { calculatePCC3 } from '../../lib/tax-engine';
import {
  AUDIT_COMPARISON_ROWS,
  DEMO_LIMITATIONS,
  HALLUCINATION_AUDIT_CASES,
  SAMPLE_SD_JWT_PAYLOAD,
  SOURCES_LIST,
  TECHNICAL_GLOSSARY,
} from '../../lib/workspace-data';

function formatPln(amount: number): string {
  const formatted = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} zł`;
}

export function ArchitectureTab() {
  const [selectedAuditId, setSelectedAuditId] = useState(HALLUCINATION_AUDIT_CASES[0].id);
  const activeAuditCase =
    HALLUCINATION_AUDIT_CASES.find((item) => item.id === selectedAuditId) ??
    HALLUCINATION_AUDIT_CASES[0];
  const deterministicResult = calculatePCC3(activeAuditCase.input);
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="font-mono text-xs text-[#991B1B]">
          mObywatel-PL · architektura i prawo
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Ochrona danych przed AI, obliczenia poza modelem i dowody jakości
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Projekt oddziela warstwę językową od obliczeń prawno-podatkowych oraz izoluje dane osobowe
          obywatela w dwuetapowym sejfie danych osobowych przed każdym wywołaniem modelu
          Bielik lub PLLuM.
        </p>
      </section>

      <div className="h-px bg-slate-200" />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Schemat przepływu danych i bramek bezpieczeństwa
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              step: 'Krok 1',
              name: 'Przeglądarka (WCAG 2.2 AA)',
              desc: 'Tokenizacja PESEL, adresu, dowodu, VIN, tablic i nazwisk przed opuszczeniem urządzenia.',
            },
            {
              step: 'Krok 2',
              name: 'Pośrednik PHP i druga warstwa ochrony',
              desc: 'Ponowne czyszczenie wzorców PII, blokada obcych źródeł i limit 60 zapytań na 10 min.',
            },
            {
              step: 'Krok 3',
              name: 'CloudFerro Sherlock (UE)',
              desc: 'Wyłącznie znaczniki [PESEL_1], [OSOBA_1] wysyłane do modeli Bielik 11B lub PLLuM 12B.',
            },
            {
              step: 'Krok 4',
              name: 'Silnik poza AI (PCC-3)',
              desc: 'Stawki podatkowe, zwolnienia i terminy ustawowe wyliczane deterministycznie w TypeScript.',
            },
            {
              step: 'Krok 5',
              name: 'Bramka skutku i RODO',
              desc: 'Skutek prawny dopiero po potwierdzeniu biometrią oraz zapis w dzienniku dostępu do danych.',
            },
          ].map((box) => (
            <div
              key={box.step}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="font-mono text-xs font-semibold text-[#1E3A8A]">{box.step}</p>
              <h3 className="mt-1 font-display text-sm font-bold text-slate-900">{box.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{box.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-800" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Karta dowodów jakości inżynierskiej
          </h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="font-mono text-xs text-slate-600">Sejf danych osobowych</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-900">
              Brak wycieków w testach PII
            </p>
            <p className="mt-1 text-xs text-slate-700">
              Dwuwarstwowe maskowanie (przeglądarka + PHP) zweryfikowane w testach Vitest i PHP dla
              wzorców PESEL, dowodów, VIN, tablic, adresów, telefonów, kodów pocztowych, e-maili oraz kwot.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="font-mono text-xs text-slate-500">Kalkulator PCC-3 poza AI</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-900">5/5 reguł ustawowych</p>
            <p className="mt-1 text-xs text-slate-700">
              Stawka 2%, zwolnienia VAT, limit 1 000 zł, ulga z tytułu niepełnosprawności oraz
              przesunięcie terminu z weekendu na poniedziałek.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="font-mono text-xs text-slate-500">Higiena i standard repozytorium</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-900">Czysty audyt CI</p>
            <p className="mt-1 text-xs text-slate-700">
              Ścisły TypeScript, kontrola PHP i Python, brak emotikon, brak ukrytych sekretów w szablonach i pełna
              polszczyzna UTF-8.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="hallucination-audit-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
              <h2
                id="hallucination-audit-heading"
                className="font-display text-xl font-bold text-slate-900"
              >
                Audyt halucynacji: dlaczego podatek liczy kod, a nie model językowy
              </h2>
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
              Wybierz jeden z trzech przypadków granicznych PCC-3, aby porównać typową pomyłkę
              czystego modelu językowego z wynikiem wyliczanym na żywo przez moduł{' '}
              <code className="font-mono text-xs">tax-engine.ts</code>.
            </p>
          </div>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-mono text-xs font-medium text-[#1E3A8A]">
            Run A vs Run B · ADR-02
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Przypadki audytu halucynacji">
          {HALLUCINATION_AUDIT_CASES.map((item) => {
            const isSelected = item.id === activeAuditCase.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                data-testid={`hallucination-case-${item.id}`}
                onClick={() => setSelectedAuditId(item.id)}
                className={`rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  isSelected
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-[#1E3A8A] hover:bg-white'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800">
          <span className="font-mono text-[11px] font-semibold text-[#1E3A8A]">
            Dane wejściowe scenariusza:
          </span>{' '}
          <span>{activeAuditCase.scenario}</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-amber-300 bg-amber-50/50 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-amber-950">
                  Run A – typowy błąd czatu LLM bez kalkulatora
                </h3>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-amber-300 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900">
                Ryzyko błędu
              </span>
            </div>
            <dl className="space-y-1.5 rounded-lg border border-amber-200 bg-white p-3 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-600">Błędny podatek:</dt>
                <dd className="font-mono font-semibold text-amber-950">
                  {activeAuditCase.runAWrongTaxLabel}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-600">Błędny termin:</dt>
                <dd className="font-mono font-semibold text-amber-950">
                  {activeAuditCase.runAWrongDeadline}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-amber-950">{activeAuditCase.trapSummary}</p>
          </article>

          <article className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-800" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-emerald-950">
                  Run B – deterministyczny moduł tax-engine.ts na żywo
                </h3>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-900">
                100% powtarzalny
              </span>
            </div>
            <dl className="space-y-1.5 rounded-lg border border-emerald-200 bg-white p-3 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-600">Wyliczony podatek:</dt>
                <dd
                  data-testid="hallucination-runb-tax"
                  className="font-mono font-semibold text-emerald-900"
                >
                  {formatPln(deterministicResult.taxPln)} (stawka {deterministicResult.ratePercent}%,{' '}
                  {deterministicResult.exempt ? 'zwolnienie ustawowe' : 'należny'})
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-600">Termin ustawowy:</dt>
                <dd
                  data-testid="hallucination-runb-deadline"
                  className="font-mono font-semibold text-emerald-900"
                >
                  {deterministicResult.deadlineIso}
                  {deterministicResult.shiftedFromWeekend
                    ? ' (przesunięto z weekendu na poniedziałek)'
                    : ' (14 dni od umowy)'}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-emerald-950">{deterministicResult.reason}</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Scale className="h-5 w-5 text-[#1E3A8A]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Zestawienie porównawcze: stan obecny, mobywatel.ai i mObywatel-PL
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-4 font-display font-bold text-slate-900">Obszar oceny</th>
                <th className="p-4 font-display font-bold text-slate-700">Obecny mObywatel 2.x</th>
                <th className="p-4 font-display font-bold text-slate-700">
                  Prototyp mobywatel.ai
                </th>
                <th className="p-4 font-display font-bold text-[#991B1B]">
                  mObywatel-PL (nasza propozycja)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {AUDIT_COMPARISON_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="p-4 font-semibold text-slate-900">{row.dimension}</td>
                  <td className="p-4 text-slate-700">{row.currentApp}</td>
                  <td className="p-4 text-slate-700">{row.referenceProto}</td>
                  <td className="p-4 font-medium text-slate-900">{row.ourProposal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="demo-limitations-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
          <h2
            id="demo-limitations-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            Granice demonstracji – czego ten prototyp świadomie nie robi
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {DEMO_LIMITATIONS.map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-1.5"
            >
              <h3 className="font-display text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs leading-relaxed text-slate-700">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#1E3A8A]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Źródła danych i analiz porównawczych
            </h2>
          </div>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            {SOURCES_LIST.map((src) => (
              <li key={src.label}>
                {src.label}{' '}
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-medium text-[#1E3A8A] underline"
                  >
                    ({src.urlLabel ?? src.url})
                  </a>
                )}
              </li>
            ))}
          </ol>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Nota prawna i czystość praw autorskich
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
            <p>
              Niniejszy projekt nie jest oficjalną aplikacją rządową ani usługą administracji
              publicznej. Wszystkie przedstawione osoby, numery PESEL, dokumenty, pojazdy oraz
              pisma urzędowe są fikcyjne i służą wyłącznie demonstracji koncepcji architektonicznej.
            </p>
            <p>
              W trosce o pełną zgodność z wymogami konkursu mObywatel Challenge projekt nie korzysta
              z zastrzeżonego godła RP, logotypów mObywatela, obrazów kart ani zdjęć z paczki
              referencyjnej. Wszystkie komponenty wizualne i ikony są autorskie.
            </p>
            <p>
              Prawa autorskie do koncepcji pozostają przy autorze (Marcin Orocz). Kod źródłowy w
              repozytorium{' '}
              <a
                href="https://github.com/marcinorocz/mobywatel-PL"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1E3A8A] underline"
              >
                github.com/marcinorocz/mobywatel-PL
              </a>{' '}
              jest dostępny publicznie na licencji MIT do otwartego wykorzystania i dalszych prac.
            </p>
          </div>
        </article>
      </section>

      <section aria-labelledby="glossary-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Code2 className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
          <h2 id="glossary-heading" className="font-display text-xl font-bold text-slate-900">
            Dokumentacja techniczna: skróty, standardy i nazwy systemów
          </h2>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          W samej makiecie aplikacji mobilnej obywatel nie widzi skrótów technicznych ani
          urzędowych – pełną specyfikację techniczną, nazwy rejestrów, standardów kryptograficznych
          oraz przykład struktury poświadczenia <code className="font-mono text-xs">dc+sd-jwt</code>{' '}
          przenieśliśmy do poniższej dokumentacji projektowej.
        </p>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {TECHNICAL_GLOSSARY.map((item) => (
            <article
              key={item.term}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-1.5"
            >
              <span className="font-mono text-[11px] font-semibold text-[#1E3A8A]">
                {item.category}
              </span>
              <h3 className="font-display text-sm font-bold text-slate-900">{item.term}</h3>
              <p className="text-xs leading-relaxed text-slate-700">{item.description}</p>
            </article>
          ))}
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Przykładowa struktura selektywnego poświadczenia (dc+sd-jwt)
            </h3>
            <p className="mt-1 text-xs text-slate-700">
              Przy weryfikacji wieku obywatela urządzenie ujawnia wyłącznie potwierdzenie
              pełnoletności (<code className="font-mono">age_over_18</code>), podczas gdy pozostałe
              pola pozostają ukryte w postaci skrótów kryptograficznych SHA-256.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            {JSON.stringify(SAMPLE_SD_JWT_PAYLOAD, null, 2)}
          </pre>
        </article>
      </section>
    </div>
  );
}

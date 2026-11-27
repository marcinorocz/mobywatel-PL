import { BookOpen, CheckCircle2, Code2, Lock, Scale } from 'lucide-react';
import {
  AUDIT_COMPARISON_ROWS,
  SAMPLE_SD_JWT_PAYLOAD,
  SOURCES_LIST,
  TECHNICAL_GLOSSARY,
} from '../../lib/workspace-data';

export function ArchitectureTab() {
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
              zostanie udostępniony publicznie na licencji MIT po zakończeniu naboru konkursowego
              (1 grudnia 2026 r.).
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

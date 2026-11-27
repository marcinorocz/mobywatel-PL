import { ArrowRight, Globe2, ShieldCheck, Users } from 'lucide-react';
import { BENCHMARK_CARDS } from '../../lib/workspace-data';
import type { WorkspaceTabId } from '../WorkspaceHeader';

interface OverviewTabProps {
  onNavigateTab: (tab: WorkspaceTabId) => void;
}

export function OverviewTab({ onNavigateTab }: OverviewTabProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <p className="font-mono text-xs text-[#991B1B]">
          mObywatel-PL · przegląd projektu
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Ewolucja bez rewolucji dla 13,5 miliona użytkowników.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Obywatele wysoko cenią obecnego mObywatela i odrzucają wizję zastępowania go nową
          aplikacją. Projekt mObywatel-PL usuwa pięć udokumentowanych wąskich gardeł: awarie
          certyfikatów offline, brak bezpiecznego połączenia polskich modeli AI z rejestrami,
          rozdrobnienie na cztery osobne aplikacje, barierę e-administracji dla 72% osób w wieku
          65–74 lat oraz brak przejrzystego wglądu w to, kto pyta o dane obywatela.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 font-mono text-xs font-medium text-[#991B1B]">
            5 przewag nad mobywatel.ai
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700">
            Bielik 11B v3.0 + PLLuM 12B (CloudFerro UE)
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700">
            WCAG 2.2 AA (widok seniora: AAA)
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700">
            Poświadczenia EUDI (eIDAS 2.0)
          </span>
        </div>
      </section>

      <div className="h-px bg-slate-200" />

      <section aria-labelledby="overview-pillars-heading" className="grid gap-5 md:grid-cols-3">
        <h2 id="overview-pillars-heading" className="sr-only">
          Kluczowe obszary projektu
        </h2>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-[#991B1B]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">Dla kogo projektujemy</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="text-slate-900">Anna Nowak (52 l., Kraków):</strong> zakup pojazdu między
              obywatelami, podatek gminny bez prowizji oraz obsługa spraw 84-letniej mamy.
            </li>
            <li>
              <strong className="text-slate-900">Halina Kowalczyk (84 l., Tarnów):</strong> tryb
              seniora (podwyższony kontrast AAA), czytanie na głos oraz odczyt pism przez córkę bez
              papierowego druku PPO-1 / OPO-1.
            </li>
            <li>
              <strong className="text-slate-900">Lukas Weber (31 l., rezydent UE):</strong> pełna
              obsługa tożsamości EUDI bez polskiego numeru PESEL.
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1E3A8A]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Co przewyższa mobywatel.ai
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="text-slate-900">Odporność offline:</strong> ciągłe klucze SD-JWT
              zamiast wylogowań przy rotacji certyfikatów.
            </li>
            <li>
              <strong className="text-slate-900">Prywatność przed AI:</strong> jawny sejf danych
              osobowych zamiast wysyłania surowego PESEL do chmury.
            </li>
            <li>
              <strong className="text-slate-900">Koniec odsyłania:</strong> auto 2027, lekarz, gmina
              i ZUS działają w jednym oknie, z kontrolą dostępów RODO i UODO.
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">Twarde dane z badań</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="text-slate-900">28% seniorów (65–74 l.)</strong> korzysta z
              e-administracji w Polsce wobec 97% w Danii (Eurostat / PIE).
            </li>
            <li>
              <strong className="text-slate-900">0,46 w OECD:</strong> bardzo niska proaktywność
              usług przy wyniku ogólnym 0,56 wobec średniej OECD 0,70.
            </li>
            <li>
              <strong className="text-slate-900">139 JST</strong> w ePłatnościach na koniec 2025 r.
              (ok. 305 JST jesienią 2026 r.) oraz 16,4% samorządów używających AI wobec 50,9% w
              rządzie (GUS).
            </li>
          </ul>
        </article>
      </section>

      <section aria-labelledby="benchmark-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="benchmark-heading" className="font-display text-2xl font-bold text-slate-900">
            Pięć światowych wzorców wdrożonych w jednym prototypie
          </h2>
          <span className="font-mono text-xs text-slate-600">
            Źródła: OECD 2025, Eurostat / PIE, GUS, COI (2026)
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {BENCHMARK_CARDS.map((card) => (
            <article
              key={card.country}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <p className="font-mono text-xs font-semibold text-[#1E3A8A]">
                {card.country}
              </p>
              <p className="mt-1 font-display text-base font-bold text-slate-900">{card.metric}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{card.lesson}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="workspace-nav-grid" className="space-y-4">
        <h2 id="workspace-nav-grid" className="font-display text-2xl font-bold text-slate-900">
          Struktura panelu projektu
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              tab: 'prototyp' as const,
              title: 'Klikalny prototyp',
              desc: 'Interaktywny smartfon i panel przewodnika dla jury ze wszystkimi ścieżkami S1–S5.',
            },
            {
              tab: 'sciezki' as const,
              title: 'Ścieżki S1–S5',
              desc: 'Pięć scenariuszy testowych krok po kroku z bezpośrednim uruchomieniem w aplikacji.',
            },
            {
              tab: 'plan-prac' as const,
              title: 'Plan prac',
              desc: 'Zrealizowane moduły, etapy wdrożenia przez COI oraz cztery kierunki regulacyjne i dwa projekty ustaw.',
            },
            {
              tab: 'sejm' as const,
              title: 'Prezentacja w Sejmie RP',
              desc: 'Pięciominutowy scenariusz wystąpienia oraz gotowy opis zgłoszenia na platformę mobywatel.ai.',
            },
          ].map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#991B1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#991B1B] group-hover:underline">
                Otwórz sekcję
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

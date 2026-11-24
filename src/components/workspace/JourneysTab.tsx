import { ArrowRight, Layers } from 'lucide-react';
import type { PillarRoute } from '../../lib/scenarios-a2ui';
import { JOURNEYS } from '../../lib/workspace-data';

interface JourneysTabProps {
  onLaunchJourney: (pillar: PillarRoute) => void;
}

export function JourneysTab({ onLaunchJourney }: JourneysTabProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-[#991B1B]">
          mObywatel-PL · Ścieżki S1–S5
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Pięć ścieżek weryfikujących przewagę nad mobywatel.ai
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Zamiast powierzchownej listy kilkudziesięciu kafelków projekt koncentruje się na pięciu
          białych plamach, których nie rozwiązał ani obecny mObywatel, ani prototyp referencyjny
          mobywatel.ai. Każdą ścieżkę uruchomisz jednym kliknięciem w działającym telefonie.
        </p>
      </section>

      <div className="h-px bg-slate-200" />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {JOURNEYS.map((journey) => (
          <article
            key={journey.code}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#991B1B]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {journey.code}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {journey.stepsCount} kroków
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                {journey.title}
              </h2>

              <p className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700">
                {journey.chain}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">Przewaga: </strong>
                {journey.advantageVsReference}
              </p>

              <p className="mt-2 font-mono text-[11px] text-slate-500">
                Źródło: {journey.benchmarkSource}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onLaunchJourney(journey.pillar)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7F1D1D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <span>Uruchom w prototypie</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

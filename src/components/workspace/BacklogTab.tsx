import { CheckCircle2, Clock, HelpCircle } from 'lucide-react';
import {
  BACKLOG_DONE,
  BACKLOG_LEGISLATIVE,
  BACKLOG_NEXT,
  type BacklogItem,
} from '../../lib/workspace-data';

function BacklogSection({
  title,
  subtitle,
  items,
  tone,
}: {
  title: string;
  subtitle: string;
  items: BacklogItem[];
  tone: 'done' | 'next' | 'question';
}) {
  const icon =
    tone === 'done' ? (
      <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
    ) : tone === 'next' ? (
      <Clock className="h-5 w-5 text-[#1E3A8A]" aria-hidden="true" />
    ) : (
      <HelpCircle className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
    );

  const badgeStyle =
    tone === 'done'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : tone === 'next'
        ? 'border-blue-200 bg-blue-50 text-[#1E3A8A]'
        : 'border-red-200 bg-red-50 text-[#991B1B]';

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {icon}
          <h2 className="font-display text-xl font-bold text-slate-900">{title}</h2>
        </div>
        <span className={`rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${badgeStyle}`}>
          Pozycji: {items.length}
        </span>
      </div>
      <p className="text-sm text-slate-600">{subtitle}</p>

      <div className="space-y-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-slate-500">{item.id}</span>
                <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
              </div>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                {item.tag}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function BacklogTab() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[#991B1B]">
            mObywatel-PL · Plan prac
          </p>
          <span className="font-mono text-xs text-slate-500">Stan na dzień: 24.11.2026</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Co działa w prototypie, co czeka na COI i o czym zdecydować w Sejmie
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Po analizie ok. 30 publicznych repozytoriów konkursowych świadomie nie kopiowaliśmy
          zatłoczonych katalogów dziesięciu zdarzeń życiowych ani funkcji pobocznych, przenosząc
          rozszerzenia wtórne do fazy drugiej oraz skupiając całą energię na pięciu kluczowych
          lukach systemowych.
        </p>
      </section>

      <div className="h-px bg-slate-200" />

      <BacklogSection
        title="Zrobione w prototypie (zakres konkursowy)"
        subtitle="Funkcje w pełni klikalne i weryfikowane testami automatycznymi."
        items={BACKLOG_DONE}
        tone="done"
      />

      <BacklogSection
        title="Kolejne etapy wdrożenia COI (Faza 2–3 / 2027)"
        subtitle="Pozycje wymagające integracji po stronie rejestrów centralnych, wybrane po analizie rynku i konkurencji."
        items={BACKLOG_NEXT}
        tone="next"
      />

      <BacklogSection
        title="Otwarte pytania ustawowe i architektoniczne (dla Sejmu RP)"
        subtitle="Decyzje wymagające zmian prawnych lub porozumienia międzyresortowego, bez których technologia nie rozwiąże problemu sama."
        items={BACKLOG_LEGISLATIVE}
        tone="question"
      />
    </div>
  );
}

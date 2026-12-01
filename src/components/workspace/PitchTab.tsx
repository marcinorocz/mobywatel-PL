import { Check, Copy, ExternalLink, Mic, PlaySquare } from 'lucide-react';
import { useState } from 'react';
import {
  CONTEST_POLISH_TECH_DRAFT,
  CONTEST_SUBMISSION_DRAFT,
  PITCH_AGENDA,
} from '../../lib/workspace-data';

export function PitchTab() {
  const [copied, setCopied] = useState(false);
  const [copiedTech, setCopiedTech] = useState(false);

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(CONTEST_SUBMISSION_DRAFT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyTechDraft = async () => {
    try {
      await navigator.clipboard.writeText(CONTEST_POLISH_TECH_DRAFT);
      setCopiedTech(true);
      setTimeout(() => setCopiedTech(false), 2500);
    } catch {
      setCopiedTech(false);
    }
  };

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="font-mono text-xs text-[#991B1B]">
          mObywatel-PL · prezentacja i otwarty wkład obywatelski (MIT)
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Pięciominutowe wystąpienie oraz otwarta synteza projektu
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          Plan wystąpienia dla parlamentarzystów i zespołów wdrożeniowych oraz synteza projektu
          udostępniona publicznie na licencji MIT poza trybem konkursowym – do wykorzystania w
          dalszych pracach nad ewolucją mObywatela.
        </p>
      </section>

      <div className="h-px bg-slate-200" />

      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Mic className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Scenariusz wystąpienia w Sejmie (5 minut na żywo)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {PITCH_AGENDA.map((block) => (
            <article
              key={block.slot}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <p className="font-mono text-xs font-semibold text-[#991B1B]">{block.slot}</p>
              <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                {block.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{block.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Teza produktowa</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Nie zastępujemy mObywatela, z którego korzysta 13,5 mln Polaków. Usuwamy pojedynczy punkt
            awarii przy certyfikatach i łączymy rozproszone aplikacje w jedno okno.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Dowody liczbowe</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            72% osób w wieku 65–74 lat w Polsce nie korzysta z e-administracji (wobec ok. 97% adopcji
            w Danii); ePłatności działały w 139 JST na koniec 2025 r. (ok. 305 JST jesienią 2026 r.),
            a wynik proaktywności Polski w indeksie OECD to 0,46.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">
            Cztery kierunki i dwa projekty ustaw
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Ustawa o uniwersalnym pełnomocnictwie cyfrowym (zastępującym wąskie CRPO) oraz
            obowiązek raportowania zapytań rejestrów do polskiego dziennika dostępu.
          </p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Pełna synteza projektu (otwarty wkład MIT)
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-600">
              Długość: {CONTEST_SUBMISSION_DRAFT.length.toLocaleString('pl-PL')} / 4 000 znaków
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyDraft}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Skopiowano syntezę</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Kopiuj syntezę projektu</span>
              </>
            )}
          </button>
        </div>

        <pre className="mt-4 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800">
          {CONTEST_SUBMISSION_DRAFT}
        </pre>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Zestawienie polskich modeli i technologii
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-600">
              Długość: {CONTEST_POLISH_TECH_DRAFT.length} / 300 znaków (streszczenie techniczne)
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyTechDraft}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            {copiedTech ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Skopiowano technologie</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Kopiuj polskie technologie</span>
              </>
            )}
          </button>
        </div>

        <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800">
          {CONTEST_POLISH_TECH_DRAFT}
        </pre>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <PlaySquare className="mt-0.5 h-5 w-5 text-[#991B1B]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Nagranie demonstracyjne prototypu (YouTube)
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Przejście krok po kroku po wersji produkcyjnej na orocz.com/ai/mobywatel: tryb
                offline, dwuwarstwowy sejf PII dla Bielika i PLLuM, zakup auta z 3-krokową bramką
                płatności bez prowizji, tryb seniora oraz dziennik RODO.
              </p>
            </div>
          </div>
          <a
            href="https://youtu.be/ApmNqPM9v74"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <span>Otwórz na YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <a
          href="https://youtu.be/ApmNqPM9v74"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Otwórz nagranie demonstracyjne mObywatel-PL w serwisie YouTube"
          className="group relative block aspect-video min-h-[220px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
        >
          <img
            src="/ai/mobywatel/og-image.png"
            alt="Podgląd nagrania demonstracyjnego prototypu mObywatel-PL (YouTube)"
            loading="lazy"
            className="h-full w-full object-cover opacity-95 transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30 p-3 sm:p-6 transition-colors group-hover:bg-slate-950/20">
            <div className="flex max-w-md flex-col items-center gap-2 rounded-2xl border border-white/20 bg-slate-950/88 px-4 py-3 text-center shadow-xl backdrop-blur-xs sm:gap-2.5 sm:px-6 sm:py-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-[#991B1B] text-white shadow-md transition-transform group-hover:scale-105 sm:h-12 sm:w-12">
                <PlaySquare className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-bold leading-snug text-white sm:text-base">
                Obejrzyj nagranie demonstracyjne (90 s)
              </span>
              <span className="font-mono text-[11px] text-slate-200 sm:text-xs">
                youtu.be/ApmNqPM9v74 · otwórz na YouTube
              </span>
            </div>
          </div>
        </a>
      </section>
    </div>
  );
}

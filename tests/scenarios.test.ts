import { describe, expect, it } from 'vitest';
import { PERSONAS, isValidPesel } from '../src/lib/personas';
import { POLISH_MODELS, routeAssistantIntent } from '../src/lib/scenarios-a2ui';
import {
  CONTEST_POLISH_TECH_DRAFT,
  CONTEST_SUBMISSION_DRAFT,
  JOURNEYS,
} from '../src/lib/workspace-data';

describe('Persony demonstracyjne i routing scenariuszy', () => {
  it('zapewnia matematycznie poprawne numery PESEL dla Anny i Haliny oraz brak PESEL dla Lukasa', () => {
    expect(PERSONAS.anna.pesel).not.toBeNull();
    expect(isValidPesel(PERSONAS.anna.pesel ?? '')).toBe(true);

    expect(PERSONAS.halina.pesel).not.toBeNull();
    expect(isValidPesel(PERSONAS.halina.pesel ?? '')).toBe(true);

    expect(PERSONAS.lukas.pesel).toBeNull();
  });

  it('w trybie offline przy pytaniu o żywy rejestr zwraca 3-częściową kartę naprawy błędu', () => {
    const out = routeAssistantIntent({
      query: 'Chcę kupić używany samochód i sprawdzić CEPiK',
      persona: PERSONAS.anna,
      isOffline: true,
      activeProxyMode: false,
    });

    expect(out.intentId).toBe('offline_registry_guard');
    expect(out.error3Part).not.toBeNull();
    expect(out.error3Part?.draftSavedLocally).toBe(true);
    expect(out.error3Part?.whatFailed.length).toBeGreaterThan(10);
    expect(out.error3Part?.whyItHappened.length).toBeGreaterThan(10);
    expect(out.error3Part?.whatToDoNow.length).toBeGreaterThan(10);
  });

  it('w trybie online kieruje pytania na właściwe ścieżki i generuje karty deklaratywne', () => {
    const autoOut = routeAssistantIntent({
      query: 'Kupuję auto używane i muszę zapłacić PCC',
      persona: PERSONAS.anna,
      isOffline: false,
      activeProxyMode: false,
    });
    expect(autoOut.recommendedPillar).toBe('s3-auto-okienko');
    expect(autoOut.gate).not.toBeNull();

    const proxyOut = routeAssistantIntent({
      query: 'Pokaż pismo mamy w e-Doręczeniach',
      persona: PERSONAS.anna,
      isOffline: false,
      activeProxyMode: true,
    });
    expect(proxyOut.recommendedPillar).toBe('s4-senior-pelnomocnik');
  });

  it('utrzymuje konfigurację obu polskich modeli oraz szkic zgłoszenia w limicie 4000 znaków', () => {
    expect(POLISH_MODELS.map((m) => m.id)).toEqual([
      'speakleash/Bielik-11B-v3.0-Instruct',
      'CYFRAGOVPL/PLLuM-12B-instruct',
    ]);
    expect(JOURNEYS).toHaveLength(5);
    expect(CONTEST_SUBMISSION_DRAFT.length).toBeLessThanOrEqual(4000);
    expect(CONTEST_POLISH_TECH_DRAFT.length).toBeGreaterThan(50);
    expect(CONTEST_POLISH_TECH_DRAFT.length).toBeLessThanOrEqual(300);
  });
});

import { describe, expect, it } from 'vitest';
import { calculatePCC3 } from '../src/lib/tax-engine';
import { HALLUCINATION_AUDIT_CASES } from '../src/lib/workspace-data';

describe('Deterministyczny silnik podatkowy PCC-3 (tax-engine)', () => {
  it('wylicza dokładnie 2% od zakupu pojazdu od osoby prywatnej', () => {
    const result = calculatePCC3({
      marketValuePln: 62000,
      boughtFromCompanyVat: false,
      disabilityExempt: false,
      contractDateIso: '2026-11-24',
    });

    expect(result.exempt).toBe(false);
    expect(result.ratePercent).toBe(2);
    expect(result.taxPln).toBe(1240);
    expect(result.deadlineIso).toBe('2026-12-08');
    expect(result.shiftedFromWeekend).toBe(false);
  });

  it('stosuje zwolnienie przy zakupie na fakturę VAT od firmy', () => {
    const result = calculatePCC3({
      marketValuePln: 89000,
      boughtFromCompanyVat: true,
      disabilityExempt: false,
      contractDateIso: '2026-11-24',
    });

    expect(result.exempt).toBe(true);
    expect(result.taxPln).toBe(0);
  });

  it('stosuje zwolnienie przy wartości do 1 000 zł włącznie', () => {
    const result = calculatePCC3({
      marketValuePln: 1000,
      boughtFromCompanyVat: false,
      disabilityExempt: false,
      contractDateIso: '2026-11-24',
    });

    expect(result.exempt).toBe(true);
    expect(result.taxPln).toBe(0);
  });

  it('stosuje zwolnienie dla osoby z orzeczoną niepełnosprawnością', () => {
    const result = calculatePCC3({
      marketValuePln: 45000,
      boughtFromCompanyVat: false,
      disabilityExempt: true,
      contractDateIso: '2026-11-24',
    });

    expect(result.exempt).toBe(true);
    expect(result.taxPln).toBe(0);
  });

  it('przesuwa termin 14 dni z soboty lub niedzieli na najbliższy poniedziałek', () => {
    // 2026-11-14 (sobota) + 14 dni = 2026-11-28 (sobota) -> poniedziałek 2026-11-30
    const satResult = calculatePCC3({
      marketValuePln: 30000,
      boughtFromCompanyVat: false,
      disabilityExempt: false,
      contractDateIso: '2026-11-14',
    });
    expect(satResult.deadlineIso).toBe('2026-11-30');
    expect(satResult.shiftedFromWeekend).toBe(true);

    // 2026-11-15 (niedziela) + 14 dni = 2026-11-29 (niedziela) -> poniedziałek 2026-11-30
    const sunResult = calculatePCC3({
      marketValuePln: 30000,
      boughtFromCompanyVat: false,
      disabilityExempt: false,
      contractDateIso: '2026-11-15',
    });
    expect(sunResult.deadlineIso).toBe('2026-11-30');
    expect(sunResult.shiftedFromWeekend).toBe(true);
  });

  it('zwraca deterministyczny wynik zgodny z przypadkami audytu halucynacji (Run B)', () => {
    expect(HALLUCINATION_AUDIT_CASES).toHaveLength(3);

    for (const item of HALLUCINATION_AUDIT_CASES) {
      const result = calculatePCC3(item.input);
      expect(result.taxPln).toBe(item.expectedTaxPln);
      expect(result.deadlineIso).toBe(item.expectedDeadlineIso);
      expect(item.runAWrongTaxLabel.startsWith(`${result.taxPln} zł`)).toBe(false);
    }
  });
});

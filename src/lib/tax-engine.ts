/**
 * Deterministyczny moduł obliczeń podatkowych PCC-3 wykonywany w 100% poza modelem AI.
 *
 * Zasada architektoniczna (ADR-02): model językowy jedynie tłumaczy kontekst i kieruje procesem,
 * natomiast stawka, zwolnienia ustawowe oraz termin 14 dni są wyliczane deterministycznie w kodzie.
 */

export interface Pcc3Input {
  marketValuePln: number;
  boughtFromCompanyVat: boolean;
  disabilityExempt: boolean;
  contractDateIso: string;
}

export interface Pcc3Result {
  marketValuePln: number;
  taxPln: number;
  ratePercent: number;
  exempt: boolean;
  reason: string;
  deadlineIso: string;
  shiftedFromWeekend: boolean;
}

/**
 * Dodaje określoną liczbę dni do daty YYYY-MM-DD w czasie UTC i przesuwa weekend na poniedziałek.
 */
export function computeStatutoryDeadline(
  contractDateIso: string,
  days = 14
): { deadlineIso: string; shiftedFromWeekend: boolean } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(contractDateIso.trim());
  if (!match) {
    throw new Error('Nieprawidłowy format daty umowy (wymagany RRRR-MM-DD).');
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Podana data umowy nie istnieje w kalendarzu.');
  }

  date.setUTCDate(date.getUTCDate() + days);
  const weekday = date.getUTCDay(); // 0 = niedziela, 6 = sobota
  let shiftedFromWeekend = false;
  if (weekday === 6) {
    date.setUTCDate(date.getUTCDate() + 2);
    shiftedFromWeekend = true;
  } else if (weekday === 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    shiftedFromWeekend = true;
  }

  const outYear = date.getUTCFullYear();
  const outMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
  const outDay = String(date.getUTCDate()).padStart(2, '0');
  return {
    deadlineIso: `${outYear}-${outMonth}-${outDay}`,
    shiftedFromWeekend,
  };
}

/**
 * Wylicza podatek od czynności cywilnoprawnych (PCC-3, stawka 2%) przy zakupie pojazdu.
 */
export function calculatePCC3(input: Pcc3Input): Pcc3Result {
  const cleanValue = Math.max(0, Math.round(input.marketValuePln));
  const { deadlineIso, shiftedFromWeekend } = computeStatutoryDeadline(
    input.contractDateIso,
    14
  );

  if (input.boughtFromCompanyVat) {
    return {
      marketValuePln: cleanValue,
      taxPln: 0,
      ratePercent: 0,
      exempt: true,
      reason:
        'Zakup pojazdu od przedsiębiorcy na fakturę jest zwolniony z podatku od zakupu samochodu.',
      deadlineIso,
      shiftedFromWeekend,
    };
  }

  if (input.disabilityExempt) {
    return {
      marketValuePln: cleanValue,
      taxPln: 0,
      ratePercent: 0,
      exempt: true,
      reason:
        'Przysługuje zwolnienie z podatku na zakup samochodu przez osobę z niepełnosprawnością na potrzeby własne.',
      deadlineIso,
      shiftedFromWeekend,
    };
  }

  if (cleanValue <= 1000) {
    return {
      marketValuePln: cleanValue,
      taxPln: 0,
      ratePercent: 0,
      exempt: true,
      reason:
        'Wartość rynkowa pojazdu nie przekracza 1 000 zł (zwolnienie ustawowe bez obowiązku składania deklaracji).',
      deadlineIso,
      shiftedFromWeekend,
    };
  }

  const taxPln = Math.round(cleanValue * 0.02);
  return {
    marketValuePln: cleanValue,
    taxPln,
    ratePercent: 2,
    exempt: false,
    reason:
      'Standardowa stawka 2% od wartości rynkowej pojazdu nabytego od osoby prywatnej (zaokrąglenie do pełnych złotych).',
    deadlineIso,
    shiftedFromWeekend,
  };
}

/**
 * Sejf danych osobowych (PII) – deterministyczna pseudonimizacja po stronie przeglądarki
 * przed wysłaniem zapytania do chmurowych modeli językowych (Bielik / PLLuM).
 *
 * Wzorzec inspirowany architekturą ochronną nagrodzoną przez Komisję Europejską w Diia.AI.
 */

export interface MaskedEntity {
  token: string;
  category:
    | 'osoba'
    | 'pesel'
    | 'dowod'
    | 'vin'
    | 'pojazd'
    | 'email'
    | 'telefon'
    | 'adres'
    | 'kwota';
  original: string;
}

export interface TokenizationResult {
  originalText: string;
  sanitizedText: string;
  tokenMap: Record<string, string>;
  entities: MaskedEntity[];
  maskedCount: number;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Zamienia dane osobowe i wrażliwe identyfikatory na deterministyczne znaczniki
 * zastępcze przed wysłaniem zapytania poza urządzenie obywatela.
 */
export function tokenizePII(
  input: string,
  extraSensitiveNames: string[] = []
): TokenizationResult {
  let working = input;
  const tokenMap: Record<string, string> = {};
  const reverseMap = new Map<string, string>();
  const entities: MaskedEntity[] = [];
  const counters: Record<MaskedEntity['category'], number> = {
    osoba: 0,
    pesel: 0,
    dowod: 0,
    vin: 0,
    pojazd: 0,
    email: 0,
    telefon: 0,
    adres: 0,
    kwota: 0,
  };

  const labels: Record<MaskedEntity['category'], string> = {
    osoba: 'OSOBA',
    pesel: 'PESEL',
    dowod: 'DOWOD',
    vin: 'VIN',
    pojazd: 'POJAZD',
    email: 'EMAIL',
    telefon: 'TELEFON',
    adres: 'ADRES',
    kwota: 'KWOTA',
  };

  function allocateToken(category: MaskedEntity['category'], original: string): string {
    const normalizedKey = `${category}:${original.trim()}`;
    const existing = reverseMap.get(normalizedKey);
    if (existing) {
      return existing;
    }
    counters[category] += 1;
    const token = `[${labels[category]}_${counters[category]}]`;
    reverseMap.set(normalizedKey, token);
    tokenMap[token] = original;
    entities.push({ token, category, original });
    return token;
  }

  function replacePattern(
    regex: RegExp,
    category: MaskedEntity['category'],
    guard?: (match: string) => boolean
  ): void {
    working = working.replace(regex, (match) => {
      if (match.startsWith('[') && match.endsWith(']')) {
        return match;
      }
      if (guard && !guard(match)) {
        return match;
      }
      return allocateToken(category, match);
    });
  }

  // 1. Adresy e-mail (najpierw, aby imiona w adresie nie rozbijały tokenizacji całego e-maila).
  replacePattern(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    'email'
  );

  // 2. Adresy ulic i kodów pocztowych (przed nazwami własnymi, by ulice od nazwisk były spójnym adresem).
  replacePattern(
    /(?:ul\.|al\.|os\.|pl\.)\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźżA-ZĄĆĘŁŃÓŚŹŻ0-9.\-/ ]{1,45}?\d+[a-zA-Z]?(?:\s*(?:m\.|lok\.|\/)\s*\d+)?(?:\s*,\s*\d{2}-\d{3}\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż-]+)?/g,
    'adres'
  );

  // 3. Jawnie znane imiona i nazwiska z kontekstu osoby (sortowane od najdłuższych).
  const uniqueNames = Array.from(
    new Set(extraSensitiveNames.map((n) => n.trim()).filter((n) => n.length >= 2))
  ).sort((a, b) => b.length - a.length);

  for (const name of uniqueNames) {
    const nameRegex = new RegExp(
      `(?<![\\p{L}\\p{N}_])${escapeRegExp(name)}(?![\\p{L}\\p{N}_])`,
      'giu'
    );
    replacePattern(nameRegex, 'osoba');
  }

  // 4. Numery VIN (17 znaków bez I, O, Q, wymagające zarówno cyfr, jak i liter).
  replacePattern(
    /(?<![A-Za-z0-9])[A-HJ-NPR-Z0-9]{17}(?![A-Za-z0-9])/g,
    'vin',
    (m) => /[A-Z]/.test(m) && /\d/.test(m)
  );

  // 5. Numery PESEL (dokładnie 11 cyfr).
  replacePattern(/(?<!\d)\d{11}(?!\d)/g, 'pesel');

  // 6. Serie i numery dowodów osobistych (3 wielkie litery + spacja opcjonalna + 6 cyfr).
  replacePattern(/(?<![A-Za-z0-9])[A-Z]{3}\s?\d{6}(?![A-Za-z0-9])/g, 'dowod');

  // 7. Polskie tablice rejestracyjne (np. KR 8N412, WX 4521K, KR7102M).
  replacePattern(
    /(?<![A-Za-z0-9\-])[A-Z]{2,3}(?:\s[A-Z0-9]{4,5}|[A-Z0-9]{4,5})(?![A-Za-z0-9\-])/g,
    'pojazd',
    (m) => {
      const compact = m.replace(/\s+/g, '');
      const digitCount = (compact.match(/\d/g) || []).length;
      if (m.includes(' ')) {
        return digitCount >= 2;
      }
      return digitCount >= 3;
    }
  );

  // 8. Polskie numery telefonów (+48 lub 9 cyfr w grupach).
  replacePattern(
    /(?:\+48[\s-]?)?(?<!\d)\d{3}[\s-]?\d{3}[\s-]?\d{3}(?!\d)/g,
    'telefon'
  );

  // 9. Kwoty w złotych polskich (zł / PLN) – granica Unicode zamiast \b, ponieważ „ł” nie należy do \w.
  replacePattern(
    /(?<!\d)\d{1,3}(?:[\s\u00A0]\d{3})*(?:[.,]\d{2})?\s?(?:zł|PLN)(?![\p{L}\p{N}_])/giu,
    'kwota'
  );

  return {
    originalText: input,
    sanitizedText: working,
    tokenMap,
    entities,
    maskedCount: entities.length,
  };
}

/**
 * Zamienia ewentualne niezmapowane znaczniki w nawiasach kwadratowych wygenerowane przez LLM.
 */
const UNMAPPED_TOKEN_FALLBACKS: Array<[RegExp, string]> = [
  [/\[KWOTA_\d+\]/g, 'wyliczoną kwotę'],
  [/\[POJAZD_\d+\]/g, 'wybrany pojazd'],
  [/\[OSOBA_\d+\]/g, 'wskazaną osobę'],
  [/\[PESEL_(\d+|CHRONIONY)\]/g, 'numer PESEL'],
  [/\[DOWOD_(\d+|CHRONIONY)\]/g, 'numer dokumentu'],
  [/\[VIN_(\d+|CHRONIONY)\]/g, 'numer VIN'],
  [/\[ADRES_\d+\]/g, 'wskazany adres'],
  [/\[EMAIL_(\d+|CHRONIONY)\]/g, 'adres e-mail'],
  [/\[TELEFON_(\d+|CHRONIONY)\]/g, 'numer telefonu'],
  [/\[KOD_POCZTOWY_CHRONIONY\]/g, 'kod pocztowy'],
  [/\[REJESTRACJA_CHRONIONA\]/g, 'numer rejestracyjny'],
  [/\[[A-Z_]+_CHRONION[AY]\]/g, 'wskazane dane'],
  [/\[[A-Z]+_\d+\]/g, 'wskazane dane'],
];

/**
 * Odtwarza oryginalne dane osobowe lokalnie w przeglądarce na podstawie mapy znaczników
 * oraz usuwa ewentualne niepowiązane tokeny wyemitowane przez model językowy.
 */
export function detokenizePII(
  text: string,
  tokenMap: Record<string, string>
): string {
  let restored = text;
  const tokens = Object.keys(tokenMap).sort((a, b) => b.length - a.length);
  for (const token of tokens) {
    restored = restored.split(token).join(tokenMap[token]);
  }
  for (const [pattern, replacement] of UNMAPPED_TOKEN_FALLBACKS) {
    restored = restored.replace(pattern, replacement);
  }
  return restored;
}

/**
 * Wyszukuje niepożądane pozostałości surowych danych osobowych w tekście wyjściowym.
 */
export function findRawPIILeaks(
  sanitized: string,
  rawSecrets: string[]
): string[] {
  const leaks: string[] = [];
  const lowerSanitized = sanitized.toLowerCase();
  for (const raw of rawSecrets) {
    const trimmed = raw.trim();
    if (!trimmed) {
      continue;
    }
    if (lowerSanitized.includes(trimmed.toLowerCase())) {
      leaks.push(trimmed);
    }
  }
  return leaks;
}

/**
 * Asercja bezpieczeństwa gwarantująca zerowy wyciek przekazanych danych wrażliwych.
 */
export function assertNoRawPIILeak(
  sanitized: string,
  rawSecrets: string[]
): void {
  const leaks = findRawPIILeaks(sanitized, rawSecrets);
  if (leaks.length > 0) {
    throw new Error(
      `Wykryto wyciek surowych danych osobowych po pseudonimizacji: ${leaks.join(', ')}`
    );
  }
}

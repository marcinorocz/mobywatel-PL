import { describe, expect, it } from 'vitest';
import {
  assertNoRawPIILeak,
  detokenizePII,
  findRawPIILeaks,
  tokenizePII,
} from '../src/lib/pii-vault';

describe('Sejf danych osobowych (pii-vault)', () => {
  it('maskuje wszystkie kategorie wrażliwe przed wyjściem do modelu AI i nie dopuszcza do wycieków', () => {
    const rawPrompt = [
      'Jestem Anna Nowak, mój PESEL to 74041812326, dowód KRA 482910.',
      'Mieszkam przy ul. Słoneczna 14 m. 8, 30-112 Kraków.',
      'Kontakt: anna.nowak@example.com oraz +48 000 100 001.',
      'Kupuję auto KR 8N412 o numerze VIN WVWZZZ3CZWE123456 za 62 000 zł.',
    ].join(' ');

    const res = tokenizePII(rawPrompt, ['Anna Nowak', 'Anna', 'Nowak']);

    const secrets = [
      'Anna',
      'Nowak',
      '74041812326',
      'KRA 482910',
      'Słoneczna 14',
      'anna.nowak@example.com',
      '000 100 001',
      'KR 8N412',
      'WVWZZZ3CZWE123456',
      '62 000 zł',
    ];

    expect(findRawPIILeaks(res.sanitizedText, secrets)).toEqual([]);
    expect(() => assertNoRawPIILeak(res.sanitizedText, secrets)).not.toThrow();
    expect(res.sanitizedText).toContain('[OSOBA_1]');
    expect(res.sanitizedText).toContain('[PESEL_1]');
    expect(res.sanitizedText).toContain('[DOWOD_1]');
    expect(res.sanitizedText).toContain('[ADRES_1]');
    expect(res.sanitizedText).toContain('[EMAIL_1]');
    expect(res.sanitizedText).toContain('[TELEFON_1]');
    expect(res.sanitizedText).toContain('[POJAZD_1]');
    expect(res.sanitizedText).toContain('[VIN_1]');
    expect(res.sanitizedText).toContain('[KWOTA_1]');
  });

  it('bezstratnie odtwarza oryginalny tekst po powrocie odpowiedzi z modelu', () => {
    const original =
      'Proszę sprawdzić pojazd KR 7102M dla Anna Nowak (PESEL 74041812326).';
    const masked = tokenizePII(original, ['Anna Nowak']);
    const modelReply = `Sprawdziłem pojazd ${Object.keys(masked.tokenMap).find((k) => k.startsWith('[POJAZD'))} przypisany do ${Object.keys(masked.tokenMap).find((k) => k.startsWith('[OSOBA'))} (identyfikator ${Object.keys(masked.tokenMap).find((k) => k.startsWith('[PESEL'))}).`;
    const restored = detokenizePII(modelReply, masked.tokenMap);

    expect(restored).toContain('KR 7102M');
    expect(restored).toContain('Anna Nowak');
    expect(restored).toContain('74041812326');
  });

  it('nie uszkadza nazw własnych modeli językowych ani standardów technicznych', () => {
    const text =
      'Użyj modelu Bielik-11B-v3.0-Instruct lub PLLuM-12B oraz formatu SD-JWT i WCAG 2.2 AA.';
    const res = tokenizePII(text);
    expect(res.sanitizedText).toBe(text);
    expect(res.maskedCount).toBe(0);
  });

  it('zgłasza błąd w asercji, jeśli przekazano niezamaskowaną daną wrażliwą', () => {
    expect(() =>
      assertNoRawPIILeak('Tekst z numerem 74041812326', ['74041812326'])
    ).toThrow(/Wyciek|wyciek/i);
  });

  it('odtwarza zmapowany [KWOTA_1] i oczyszcza niezmapowane znaczniki wygenerowane przez LLM', () => {
    const modelReply =
      'Podatek PCC-3 dla pojazdu [POJAZD_1] wynosi [KWOTA_1], a opłata dodatkowa to [KWOTA_2].';
    const restored = detokenizePII(modelReply, {
      '[KWOTA_1]': '900 zł',
    });

    expect(restored).toContain('900 zł');
    expect(restored).toContain('wybrany pojazd');
    expect(restored).toContain('wyliczoną kwotę');
    expect(restored).not.toMatch(/\[[A-Z]+_\d+\]/);
  });

  it('zastępuje niezmapowane znaczniki serwerowe z PHP czytelnym opisem polskim', () => {
    const modelReply =
      'Zweryfikowano dokument [DOWOD_CHRONIONY] powiązany z identyfikatorem [PESEL_CHRONIONY] i adresem [EMAIL_CHRONIONY].';
    const restored = detokenizePII(modelReply, {});

    expect(restored).toContain('numer dokumentu');
    expect(restored).toContain('numer PESEL');
    expect(restored).toContain('adres e-mail');
    expect(restored).not.toContain('CHRONIONY');
  });
});

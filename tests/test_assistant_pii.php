<?php

declare(strict_types=1);

$assistantPath = __DIR__ . '/../public/api/assistant.php';
$src = file_get_contents($assistantPath);
if ($src === false) {
    fwrite(STDERR, "Nie można odczytać pliku assistant.php\n");
    exit(1);
}

if (!preg_match('/function scrubServerPII\(string \$text\): array\s*\{.*?\n\}/s', $src, $match)) {
    fwrite(STDERR, "Nie znaleziono definicji scrubServerPII w assistant.php\n");
    exit(1);
}

if (!preg_match('/function sanitizeModelReply\(string \$rawReply\): string\s*\{.*?\n\}/s', $src, $sanitizeMatch)) {
    fwrite(STDERR, "Nie znaleziono definicji sanitizeModelReply w assistant.php\n");
    exit(1);
}

eval($match[0]);
eval($sanitizeMatch[0]);

/**
 * Pomocnicza asercja testowa PHP CLI.
 */
function assertTrue(bool $condition, string $message): void
{
    if (!$condition) {
        fwrite(STDERR, "BŁĄD ASERCJI: {$message}\n");
        exit(1);
    }
}

// 1. Przypadki pozytywne – wszystkie wrażliwe dane muszą zostać zamaskowane.
$positiveSample = 'PESEL 74031501234, e-mail anna@example.pl, dowód ABC123456, VIN WBA3A5C51DF357901, tel +48 601 234 567 i 601-234-567, kod 31-150, auto KR 8N412 oraz WX 12345.';
[$maskedOut, $maskedCount] = scrubServerPII($positiveSample);

assertTrue($maskedCount === 9, "Oczekiwano 9 zamaskowanych wartości, otrzymano {$maskedCount}. Wyjście: {$maskedOut}");
assertTrue(!str_contains($maskedOut, '74031501234'), 'Surowy PESEL wyciekł.');
assertTrue(!str_contains($maskedOut, 'anna@example.pl'), 'Surowy e-mail wyciekł.');
assertTrue(!str_contains($maskedOut, 'ABC123456'), 'Numer dowodu wyciekł.');
assertTrue(!str_contains($maskedOut, 'WBA3A5C51DF357901'), 'Numer VIN wyciekł.');
assertTrue(!str_contains($maskedOut, '601 234 567'), 'Telefon (+48) wyciekł.');
assertTrue(!str_contains($maskedOut, '601-234-567'), 'Telefon z myślnikami wyciekł.');
assertTrue(!str_contains($maskedOut, '31-150'), 'Kod pocztowy wyciekł.');
assertTrue(!str_contains($maskedOut, 'KR 8N412'), 'Tablica KR wyciekła.');
assertTrue(!str_contains($maskedOut, 'WX 12345'), 'Tablica WX wyciekła.');

// 2. Przypadki negatywne – waluty, normy, lata, skróty prawne oraz tokeny zastępcze nie mogą być naruszone.
$negativeSamples = [
    'Kwota PLN 62000 i podatek 2% wynosi 1240 zł',
    'Norma ISO 18013 i VAT 2026 oraz PCC 2026',
    'Rok 2026, art. 17 RODO i data 2026-11-24',
    'Mam 123 456 789 zł na rachunku oraz 100 200 300 PLN budżetu',
    'Klient [OSOBA_1] z tokenem [PESEL_1] i [POJAZD_1]',
];

foreach ($negativeSamples as $sample) {
    [$out, $count] = scrubServerPII($sample);
    assertTrue($count === 0 && $out === $sample, "Fałszywe trafienie PII w: '{$sample}' -> '{$out}' (count={$count})");
}

// 3. Oczyszczanie bloków rozumowania (<think>...</think>) w odpowiedzi modelu.
$plainReply = 'Sprawę należy zgłosić w terminie 14 dni od zawarcia umowy.';
assertTrue(sanitizeModelReply($plainReply) === $plainReply, 'Poprawna odpowiedź polska została zmieniona.');

$closedThinkReply = "<think>Analiza wewnętrzna kroku 1.\nKrok 2.</think>\nZakup na fakturę VAT jest zwolniony z PCC-3.";
assertTrue(
    sanitizeModelReply($closedThinkReply) === 'Zakup na fakturę VAT jest zwolniony z PCC-3.',
    'Nie wycięto zamkniętego bloku <think>.'
);

$unclosedThinkReply = "<think>Model zaczął rozumowanie i przekroczył limit tokenów...";
assertTrue(
    sanitizeModelReply($unclosedThinkReply) === '',
    'Niedomknięty blok <think> powinien zostać wycięty do pustego ciągu.'
);

echo "Testy ochrony PII i sanityzacji odpowiedzi w assistant.php zaliczone (przypadki pozytywne: {$maskedCount}, negatywne: " . count($negativeSamples) . "/0 trafień, sanityzacja think: 3/3).\n";

# Zasady publikowania i standardy jakości w repozytorium mobywatel-PL

Repozytorium stanowi publiczną wizytówkę inżynierską. Każda zmiana w kodzie, dokumentacji oraz historii zatwierdzeń podlega poniższym zasadom bez wyjątków.

---

## 1. Język i higiena redakcyjna

- **Poprawna polszczyzna z pełnymi znakami diakrytycznymi:** wszystkie komentarze w kodzie (`TypeScript`, `PHP`, `Python`), opisy testów, komunikaty interfejsu, dokumentacja `Markdown` oraz opisy zatwierdzeń muszą być pisane poprawnym językiem polskim (kodowanie `UTF-8`).
- **Polski sentence case w nagłówkach i etykietach:** wielką literą zapisujemy wyłącznie pierwszy wyraz nagłówka, nazwy własne oraz akronimy (np. `AI`, `API`, `EUDI`, `SD-JWT`, `WCAG 2.2 AA`, `RODO`, `UODO`, `PCC-3`, `CEPiK`, `ZUS`). Niedozwolone jest stosowanie klasy CSS `uppercase` w komponentach `src/components/**/*.tsx` (weryfikowane automatycznie przez `scripts/check_repo_standards.py`).
- **Całkowity zakaz emotek i piktogramów Unicode:** w kodzie źródłowym, testach, logach, komunikatach błędów oraz w dokumentacji dopuszczamy wyłącznie czytelny tekst i wektorowe ikony biblioteki `lucide-react`.
- **Czysto polskie nazewnictwo interfejsu:** nie przenosimy surowych anglicyzmów do nazw zakładek i komponentów widocznych dla obywatela (zamiast żargonu stosujemy nazwy opisowe, jak `Sejf danych osobowych`, `Dziennik dostępu do danych`, `Bramka zatwierdzenia skutku prawnego`).

---

## 2. Standardy inżynierskie i bezpieczeństwo

- **Ścisłe typowanie:** obowiązuje `strict: true` w TypeScript (zakaz użycia `any`) oraz `declare(strict_types=1);` w plikach PHP.
- **Ochrona sekretów i czystość repozytorium:** klucze API oraz dane dostępowe FTP mogą znajdować się wyłącznie w ignorowanym przez Git pliku `.env` oraz w chronionym na serwerze `api/storage/config.php`. Plik `.env.example` musi zawsze zawierać puste wartości wrażliwe. Zabronione jest zatwierdzanie plików tymczasowych systemu macOS (`._*`, `.DS_Store`).
- **Separacja domeny od modelu językowego:** logika finansowa, podatkowa i walidacja terminów muszą być deterministyczne, odseparowane od modelu AI i pokryte testami jednostkowymi.
- **Weryfikacja przed zatwierdzeniem:** przed wysłaniem zmian do repozytorium muszą przejść wszystkie kroki potoku kontrolnego:
  1. `php -l public/api/assistant.php`
  2. `python3 -m py_compile scripts/deploy_ftps.py scripts/check_repo_standards.py scripts/bielik_review.py`
  3. `python3 scripts/check_repo_standards.py`
  4. `npm run typecheck`
  5. `npm test`
  6. `npm run build`

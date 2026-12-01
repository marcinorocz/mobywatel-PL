# mObywatel-PL: odporny, suwerenny, dla wszystkich

> Ewolucja architektury dla 13,5 miliona użytkowników – bez rewolucji, bez zbędnych aplikacji resortowych i bez utraty kontroli nad prywatnością obywatela.  
> Otwarty wkład obywatelski na licencji MIT, opracowany w odpowiedzi na **mObywatel Challenge 2026** (udostępniony publicznie Sejmowi RP, Ministerstwu Cyfryzacji i COI poza trybem konkursowym).  
> Panel projektu i klikalny prototyp na żywo (bez logowania): [orocz.com/ai/mobywatel](https://orocz.com/ai/mobywatel/)  
> Nagranie demonstracyjne wideo: [youtu.be/ApmNqPM9v74](https://youtu.be/ApmNqPM9v74)

---

## Teza ponadpartyjna

Obywatele wysoko oceniają samego mObywatela, natomiast odrzucają pomysły jego zastępowania nową aplikacją oraz spory polityczne wokół cyfryzacji państwa. Dlatego **mObywatel-PL** nie proponuje wymiany istniejącego produktu, lecz usunięcie **pięciu udokumentowanych wąskich gardeł**, potwierdzonych w raportach OECD, Eurostatu, GUS, ONZ oraz podczas awarii produkcyjnych w 2026 roku:

1. **Ciągła odnowa certyfikatów offline:** eliminacja pojedynczego punktu awarii po masowych kryzysach rotacji certyfikatów (5 sierpnia oraz 16–17 listopada 2026 r.) i sprawne działanie mDowodu, e-recept oraz weryfikacji wieku `>= 18 lat` bez sieci.
2. **Sejf danych osobowych przed polskimi modelami AI (Bielik 11B v3.0 i PLLuM 12B):** deterministyczne maskowanie danych osobowych w przeglądarce i druga linia ochrony w PHP przed wysłaniem zapytania do polskiej chmury CloudFerro Sherlock, połączone z jawnym podglądem pseudonimizacji oraz bramką zatwierdzenia skutku prawnego.
3. **Koniec czterech osobnych aplikacji i zakup pojazdu 2027:** pełny proces zakupu i rejestracji pojazdu z umową o spójnej cenie, deterministycznym kalkulatorem podatku PCC-3 poza modelem językowym, 3-krokową bramką płatności bez prowizji, urzędowym potwierdzeniem odbioru (UPO), dostawą tablic kurierem oraz jednym oknem dla zdrowia, podatków lokalnych (ponad barierę 139 JST z końca 2025 r.) i świadczeń ZUS.
4. **Wsparcie 72 procent seniorów poza e-administracją:** uruchamiany jednym kliknięciem tryb seniora (WCAG 2.2 AA oraz podwyższony kontrast AAA w widoku seniora, czytanie na głos `pl-PL`) oraz uniwersalne pełnomocnictwo rodzinne zastępujące wąski rejestr podatkowy CRPO i formularze PPO-1/OPO-1 (wzorzec duńskiego Digital Post).
5. **Selektywne ujawnianie EUDI (SD-JWT) oraz polski dziennik dostępu do danych:** pełny rejestr zapytań urzędów i instytucji finansowych z natychmiastowym żądaniem usunięcia danych (art. 17 RODO) lub zgłoszeniem do UODO, a także obsługa rezydentów UE nieposiadających numeru PESEL.

---

## Architektura przepływu danych

```mermaid
flowchart LR
    U["Obywatel lub pełnomocnik"] --> UI["Interfejs WCAG 2.2 AA/AAA"]
    UI --> OFF{"Dostępność sieci"}
    OFF -- "Tryb offline" --> PKI["Lokalny sejf certyfikatów (SD-JWT / mDowód)"]
    OFF -- "Połączenie aktywne" --> PII["Sejf danych osobowych (tokenizacja w przeglądarce)"]
    PII -- "Wyłącznie znaczniki [PESEL_1], [OSOBA_1]" --> PHP["Pośrednik PHP i druga warstwa ochrony PII"]
    PHP --> LLM["Bielik 11B v3.0 / PLLuM 12B (CloudFerro Sherlock EU)"]
    LLM --> A2UI["Karty deklaratywne i kalkulator podatkowy poza AI"]
    A2UI --> GATE["Bramka zatwierdzenia skutku prawnego (biometria)"]
    GATE --> LOG["Polski dziennik dostępu do danych (RODO / UODO)"]
```

---

## Stos technologiczny

- **Warstwa prezentacji:** React 19, Vite, TypeScript (`strict: true`), Tailwind CSS v4, ikony wektorowe `lucide-react` (zero emotek i zero zastrzeżonych znaków państwowych).
- **Warstwa serwerowa:** lekki punkt końcowy PHP 8.3 (`public/api/assistant.php`, `declare(strict_types=1);`) z ogranicznikiem zapytań i dwuwarstwowym czyszczeniem danych osobowych.
- **Polskie modele językowe:** `speakleash/Bielik-11B-v3.0-Instruct` oraz `CYFRAGOVPL/PLLuM-12B-instruct` uruchamiane na suwerennej chmurze europejskiej CloudFerro Sherlock, z natychmiastowym trybem awaryjnym deterministycznego silnika kart.
- **Jakość i testy:** Vitest (`pii-vault`, `tax-engine`, `scenarios`, 15 testów jednostkowych i integracyjnych oraz zestaw testów PHP maskowania PII), automatyczna kontrola składni PHP i Python, pliki maszynowe `llms.txt` / `llms-full.txt` / JSON-LD oraz skrypt `scripts/check_repo_standards.py` weryfikowany w GitHub Actions.

---

## Uruchomienie lokalne

```bash
npm install
cp .env.example .env
npm run typecheck
npm test
npm run build
npm run dev
```

Aby aktywować wywołania polskich modeli na własnym serwerze lokalnym lub podczas wdrożenia FTPS na `home.pl`, uzupełnij zmienne w ignorowanym przez Git pliku `.env` (nigdy w `.env.example`).

---

## Prawa autorskie i charakter demonstracyjny

Kod źródłowy aplikacji i panelu projektu jest udostępniany na licencji MIT (plik [LICENSE](LICENSE)). Wszystkie osoby prezentowane w prototypie (Anna Nowak, Halina Kowalczyk, Lukas Weber), numery PESEL, dowody, pojazdy i pisma urzędowe są całkowicie fikcyjne. Projekt ma charakter obywatelskiej koncepcji inżynierskiej i nie wykorzystuje oficjalnych znaków graficznych mObywatela ani godła RP.

---

## Architektura i realizacja

**Marcin Orocz** – doradztwo strategiczne i architektura systemów AI  
Serwis ekspercki: [orocz.com/ai](https://orocz.com/ai) | Kontakt: `or@orocz.com`

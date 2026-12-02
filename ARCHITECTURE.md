# Decyzje architektoniczne (ADR) w projekcie mobywatel-PL

Dokument rejestruje kluczowe wybory techniczne podjęte w trakcie budowy prototypu konkursowego oraz ich uzasadnienie inżynierskie i prawne.

---

## ADR-01: Sejf danych osobowych przed wywołaniem modelu językowego

- **Kontekst:** Obecny Wirtualny Asystent w mObywatelu (PLLuM) został odcięty od rejestrów państwowych ze względu na ryzyko przetwarzania danych osobowych w chmurze, przez co nie załatwia żadnych indywidualnych spraw obywatela.
- **Decyzja:** Wdrażamy dwuetapowy Sejf danych osobowych (`src/lib/pii-vault.ts` w przeglądarce oraz druga linia w `public/api/assistant.php`), wzorowany na architekturze nagrodzonej przez Komisję Europejską w ukraińskiej aplikacji Diia.AI.
- **Konsekwencja:** Przed opuszczeniem urządzenia imiona, nazwiska, numery PESEL, adresy, numery dowodów, numery VIN, tablice rejestracyjne, telefony, e-maile i kwoty są zamieniane na deterministyczne znaczniki (`[PESEL_1]`, `[OSOBA_1]`, `[POJAZD_1]`). Model językowy nigdy nie widzi surowych danych obywatela, a po powrocie odpowiedzi warstwa lokalna bezpiecznie podstawia dane w kartach potwierdzenia.

---

## ADR-02: Izolacja obliczeń prawno-podatkowych od modelu językowego

- **Kontekst:** Modele językowe bywają niestabilne przy liczeniu podatków, progów zwolnień oraz przesunięć terminów ustawowych na dni robocze.
- **Decyzja:** Wyliczenia podatku PCC-3 (stawka 2%, zwolnienie do 1 000 zł, zwolnienie przy zakupie na fakturę VAT oraz dla osób z niepełnosprawnością, 14-dniowy termin z przesunięciem z soboty i niedzieli na poniedziałek) realizuje wyłącznie deterministyczny moduł `src/lib/tax-engine.ts` pokryty testami jednostkowymi.
- **Konsekwencja:** Model językowy pełni wyłącznie rolę interfejsu językowego i tłumacza urzędniczej polszczyzny, bez prawa do samodzielnego wyliczania kwot zobowiązań.

---

## ADR-03: Ciągła odnowa certyfikatów offline zamiast masowych terminów wygasania

- **Kontekst:** Awarie z 5 sierpnia i 16–17 listopada 2026 roku wynikające ze sztywnej rotacji certyfikatów i jednoczesnego przeciążenia serwerów COI pozbawiły obywateli dostępu do mDowodu i recept.
- **Decyzja:** Projektujemy architekturę pod kroczące odnawianie krótkookresowych poświadczeń (SD-JWT / mdoc) w tle oraz lokalny magazyn odporny na brak sieci. Gdy wymagana usługa potrzebuje połączenia z rejestrem (np. aktualne punkty karne), interfejs prezentuje trzyczęściowy ekran naprawy błędu (co zaszło, dlaczego, co możesz zrobić teraz) i zachowuje stan sprawy lokalnie.

---

## ADR-04: Lekki stos React + Vite + PHP 8.3 i izolacja wdrożenia na home.pl

- **Kontekst:** Środowisko produkcyjne pod adresem `https://orocz.com/ai/` obsługuje statyczne zasoby oraz PHP 8.x, bez środowiska uruchomieniowego Node.js po stronie serwera.
- **Decyzja:** Budujemy w 100% statyczny interfejs w React 19 + Vite + TypeScript ze ścieżką bazową `/ai/mobywatel/` oraz izolowany punkt końcowy `public/api/assistant.php` obsługujący oba polskie modele na platformie CloudFerro Sherlock (`Bielik-11B-v3.0-Instruct` oraz `PLLuM-12B-instruct`), z automatycznym przejściem w tryb deterministyczny przy braku sieci lub limicie czasu.
- **Konsekwencja:** Wdrożenie przez `scripts/deploy_ftps.py` trafia wyłącznie do podkatalogu `mobywatel/`, nie ingerując w istniejącą platformę produkcyjną `orocz.com/ai`.

---

## ADR-05: Czysty język obywatelski w makiecie i izolacja żargonu technicznego w dokumentacji

- **Kontekst:** Skróty urzędowe i nazwy standardów (np. `SD-JWT`, `eIDAS 2.0`, `CEPiK`, `PCC-3`, `CRPO`, `OPO-1`, `PII`) utrudniają odbiór interfejsu użytkownikom końcowym, szczególnie seniorom i osobom korzystającym okazjonalnie z usług publicznych.
- **Decyzja:** Z ekranów makiety aplikacji mobilnej usunięto wszystkie skróty techniczne, nazwy modeli językowych, kody wdrożeniowe oraz odwołania do benchmarków zagranicznych, zastępując je naturalną polszczyzną opisową. Pełny wykaz skrótów, rejestrów, przykładowa struktura `dc+sd-jwt` oraz wybór silnika AI dla komisji zostały przeniesione do panelu na stronie oraz zakładki `Architektura i prawo`.

---

## ADR-06: Pilotaż w trybie cienia (Shadow Mode), otwarty protokół AG-UI i suwerenny stos dokumentowy w Fazie 2 COI

- **Kontekst:** Wdrożenie sejfu PII, kart deklaratywnych i kroczącej rotacji certyfikatów w aplikacji obsługującej 13,5 mln obywateli wymaga bezpiecznego etapu przejściowego bez ryzyka regresji w rejestrach państwowych oraz bez przywiązania do zamkniętych formatów komunikacji agentowej czy chmurowych usług OCR spoza UE.
- **Decyzja:** Rozdzielamy lekki demonstrator przeglądarkowy na licencji MIT (uruchamiany statycznie z pośrednikiem PHP 8.3 na `home.pl`) od docelowej serwerowej Fazy 2 po stronie COI:
  1. **Pilotaż w trybie cienia (Shadow Mode):** nowe moduły startują na kohorcie `1%` użytkowników równolegle z mObywatelem 2.x wyłącznie w trybie odczytu i porównywania wyników, bez uprawnień zapisu w rejestrach (czysty wzorzec architektoniczny, bez kopiowania kodu z projektów objętych licencją AGPL).
  2. **Otwarty protokół AG-UI:** w warstwie docelowej karty deklaratywne i bramki HITL wykorzystują otwarty standard strumieniowania zdarzeń `AG-UI`.
  3. **Suwerenny stos dokumentowy on-premise:** przetwarzanie skanów dokumentów i pism e-Doręczeń na serwerach COI opiera się na lokalnych komponentach bez wysyłania danych poza infrastrukturę krajową (`granite-docling-v2-2b` na licencji Apache-2.0 – zweryfikowany w benchmarku na poziomie 95,6% dokładności liczb i 100% na uchwałach BIP – oraz warstwa semantycznej anonimizacji nad regułami przeglądarkowymi).
- **Konsekwencja:** Demonstrator zachowuje zerowy koszt utrzymania i natychmiastową dostępność w przeglądarce bez backendu GPU, a jednocześnie dokumentuje jawną, audytowalną ścieżkę wdrożenia produkcyjnego dla COI oraz granice obecnego prototypu.

/**
 * Zweryfikowane dane merytoryczne dla zakładek Panelu projektu mobywatel-PL.
 *
 * Wszystkie wskaźniki liczbowe pochodzą z analizy UX (OECD, Eurostat, GUS, ONZ),
 * audytu kodu referencyjnego mobywatel.ai oraz skanu publicznych repozytoriów GitHub (24.11.2026).
 */

import type { PillarRoute } from './scenarios-a2ui';

export interface JourneyDefinition {
  code: 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
  pillar: PillarRoute;
  title: string;
  chain: string;
  stepsCount: number;
  advantageVsReference: string;
  benchmarkSource: string;
}

export const JOURNEYS: JourneyDefinition[] = [
  {
    code: 'S1',
    pillar: 's1-offline',
    title: 'Awaria sieci i ciągła odnowa certyfikatów offline',
    chain:
      'Wykrycie braku sieci -> lokalny sejf SD-JWT -> okazanie mDowodu, e-recepty i wieku 18+ -> próba żywego rejestru -> trzyczęściowy ekran naprawy z zapisem szkicu',
    stepsCount: 4,
    advantageVsReference:
      'Prototyp referencyjny mobywatel.ai nie ma trybu offline i odpytuje serwer co 1,2 s. My eliminujemy kryzysy z 5 sierpnia i 16–17 listopada 2026 r.',
    benchmarkSource: 'Raport awarii COI 2026 + architektura EUDI Wallet ARF',
  },
  {
    code: 'S2',
    pillar: 's2-asystent',
    title: 'Polskie modele AI za Sejfem danych osobowych',
    chain:
      'Intencja obywatela -> tokenizacja PII w przeglądarce -> pośrednik PHP -> Bielik 11B lub PLLuM 12B (CloudFerro UE) -> podgląd planu działań -> bramka skutku prawnego',
    stepsCount: 5,
    advantageVsReference:
      'Wersja przeglądarkowa mobywatel.ai działa na skryptach bez AI, a wersja serwerowa wysyła surowe dane do chmury. U nas 0 wycieków PII potwierdzają testy i podgląd na żywo.',
    benchmarkSource: 'Ukraina (Diia.AI — 4-etapowa ochrona PII) + UK (GOV.UK Chat)',
  },
  {
    code: 'S3',
    pillar: 's3-auto-okienko',
    title: 'Kupno-sprzedaż auta 2027 oraz Jedno Okienko',
    chain:
      'Skan aparatem dowodu rejestracyjnego -> CEPiK i UFG (flaga licznika) -> umowa QR -> deterministyczny PCC-3 poza AI -> rejestracja z kurierem + cyfrowe użyczenie auta',
    stepsCount: 6,
    advantageVsReference:
      'Koniec z odsyłaniem przez narzędzie gdzie_zalatwic poza aplikację i koniec z 4 osobnymi apkami (mojeIKP, mZUS z 2-minutowym kodem, e-US).',
    benchmarkSource: 'Ukraina (Diia P2P + Share Car) + Singapur (LifeSG)',
  },
  {
    code: 'S4',
    pillar: 's4-senior-pelnomocnik',
    title: 'Tryb Seniora (WCAG 2.2 AA/AAA) i Pełnomocnictwo Rodzinne',
    chain:
      '1-klikowy Tryb Seniora -> obsługa głosowa i duży kontrast -> przełączenie w kontekst 84-letniej mamy -> uproszczenie pisma z e-Doręczeń -> 1-klikowe odwołanie pełnomocnictwa',
    stepsCount: 4,
    advantageVsReference:
      'Adresuje 72-procentowe wykluczenie seniorów 65–74 lata w Polsce oraz zastępuje wąskie podatkowe pełnomocnictwo CRPO i papierowy druk OPO-1.',
    benchmarkSource: 'Dania (Digital Post — 97% adopcji seniorów dzięki delegacji)',
  },
  {
    code: 'S5',
    pillar: 's5-prywatnosc-eudi',
    title: 'EUDI SD-JWT, Rezydent UE bez PESEL i Dziennik dostępu',
    chain:
      'Wybór scenariusza (kasa 18+, wypożyczalnia UE, urząd) -> kryptograficzne ukrycie PESEL i adresu -> Dziennik dostępu do danych -> żądanie art. 17 RODO lub zgłoszenie do UODO',
    stepsCount: 4,
    advantageVsReference:
      'Rozszerza śladową historię zapytań bankowych o PESEL do pełnego monitora urzędów i służb oraz otwiera portfel dla ekspatów bez polskiego PESEL.',
    benchmarkSource: 'Estonia (Data Tracker na szynie X-Road) + eIDAS 2.0 SD-JWT',
  },
];

export const BENCHMARK_CARDS = [
  {
    country: 'Ukraina (Diia + Diia.AI)',
    metric: 'Ponad 24 mln użytkowników i 25 000 podmiotów prywatnych',
    lesson:
      '4-etapowa anonimizacja PII przed LLM (Diia.AI), kupno-sprzedaż auta przez kod QR oraz cyfrowe użyczenie auta (Share Car).',
  },
  {
    country: 'Singapur (LifeSG + Singpass)',
    metric: '400 usług zorganizowanych wokół zdarzeń życiowych',
    lesson:
      'Obywatel nie musi znać podziału na ministerstwa — jedno okienko i zasada jednorazowego podawania danych (Once-Only).',
  },
  {
    country: 'Estonia (X-Road + Data Tracker)',
    metric: '99% usług dostępnych online oraz 2,2 mld transakcji rocznie',
    lesson:
      'Pełna przejrzystość: obywatel widzi, który urząd i kiedy pytał o jego dane, i może zgłosić nadużycie organowi ochrony danych.',
  },
  {
    country: 'Dania (Digital Post + MitID)',
    metric: '97% adopcji wśród seniorów w wieku 65–75 lat',
    lesson:
      'Oficjalna delegacja odczytu korespondencji bliskiej osobie i minimalistyczny ekran bez przeładowania kafelkami.',
  },
  {
    country: 'Wielka Brytania (GOV.UK)',
    metric: '18 miesięcy pilotażu AI (wzrost trafności z 76% do 90%)',
    lesson:
      'Twarda bramka dostępności WCAG 2.2 AA przed wyjściem z wersji próbnej oraz jawne źródła pod każdą podpowiedzią AI.',
  },
];

export interface BacklogItem {
  id: string;
  title: string;
  detail: string;
  tag: string;
}

export const BACKLOG_DONE: BacklogItem[] = [
  {
    id: 'MVP-01',
    title: 'Lokalny sejf certyfikatów i symulacja awarii COI / trybu offline',
    detail:
      'Okazywanie mDowodu, mPrawa jazdy, e-recept i potwierdzenia wieku 18+ bez sieci oraz trzyczęściowa naprawa błędu przy próbie wejścia w żywy rejestr.',
    tag: 'Filar 1',
  },
  {
    id: 'MVP-02',
    title: 'Dwuetapowy Sejf danych osobowych przed Bielikiem 11B i PLLuM 12B',
    detail:
      'Deterministyczna tokenizacja w przeglądarce + druga linia ochrony w PHP przed chmurą CloudFerro Sherlock, podgląd anonimizacji na żywo oraz testy zero-wycieków.',
    tag: 'Filar 2',
  },
  {
    id: 'MVP-03',
    title: 'Karty deklaratywne z bramką skutku prawnego i trwałym wznawianiem',
    detail:
      'Podgląd planu przed startem, oddzielny dziennik wywołań rejestrów, biometria przed skutkiem prawnym i wznowienie po odświeżeniu karty przeglądarki.',
    tag: 'Filar 2',
  },
  {
    id: 'MVP-04',
    title: 'Proces zakupu auta 2027 (Skan aparatem, QR, PCC-3 poza AI, Użyczenie)',
    detail:
      'Wykrywanie cofniętego licznika w CEPiK, deterministyczne wyliczanie podatku PCC-3 (2% oraz zwolnienia ustawowe), rejestracja z kurierem i cyfrowe użyczenie auta.',
    tag: 'Filar 3',
  },
  {
    id: 'MVP-05',
    title: 'Jedno Okienko dla zdrowia, powszechnych ePłatności gminnych i ZUS',
    detail:
      'Rezerwacja do kardiologa bez mojeIKP, bezprowizyjna płatność podatku w gminie oraz wgląd w ZUS bez 2-minutowego parowania kodem z komputera.',
    tag: 'Filar 3',
  },
  {
    id: 'MVP-06',
    title: 'Tryb Seniora WCAG 2.2 AA/AAA oraz Uniwersalne Pełnomocnictwo Rodzinne',
    detail:
      'Duży kontrast, powiększona czcionka, obsługa głosowa, przełączanie kontekstu na 84-letnią mamę, uproszczenie pisma przez AI oraz 1-klikowe odwołanie.',
    tag: 'Filar 4',
  },
  {
    id: 'MVP-07',
    title: 'EUDI Selective Disclosure (SD-JWT), Rezydent UE i Dziennik dostępu',
    detail:
      'Kryptograficzne ukrywanie PESEL i adresu przy weryfikacji wieku, obsługa Lukasa bez PESEL oraz działające żądania art. 17 RODO i zgłoszenia do UODO.',
    tag: 'Filar 5',
  },
];

export const BACKLOG_NEXT: BacklogItem[] = [
  {
    id: 'COI-01',
    title: 'Krocząca rotacja certyfikatów w tle na prawdziwym HSM i Secure Enclave',
    detail:
      'Rozłożenie odnowień na kohorty godzinowe zamiast jednego terminu ogólnopolskiego (eliminacja powtórki awarii z 5.08 i 16–17.11.2026).',
    tag: 'Infrastruktura COI',
  },
  {
    id: 'COI-02',
    title: 'Weryfikacja połączeń z banku i urzędu (tarcza przeciw spoofingowi)',
    detail:
      'Dodane po analizie inicjatyw na GitHubie: weryfikacja w czasie rzeczywistym, czy dzwoniący pracownik banku lub urzędu jest autentyczny (integracja z wykazem UKE).',
    tag: 'Faza 2 · Z analizy rynku',
  },
  {
    id: 'COI-03',
    title: 'Tryb kryzysowy offline (alerty RCB oraz mapa schronów KG PSP)',
    detail:
      'Dodane po analizie konkurencji na GitHubie: rozszerzenie lokalnego silnika offline o powiadomienia alarmowe i pamięć podręczną najbliższych schronów.',
    tag: 'Faza 2 · Odporność',
  },
  {
    id: 'COI-04',
    title: 'Otwarte API B2B dla podmiotów prywatnych (wzorzec Multisharing / Myinfo)',
    detail:
      'Ustandaryzowane udostępnianie paczek poświadczeń bankom, ubezpieczycielom i notariuszom z jednorazowym kodem zamiast zrzutów ekranu.',
    tag: 'Faza 3 · Ekosystem',
  },
  {
    id: 'COI-05',
    title: 'Integracja ePłatności ze wszystkimi 2 477 gminami w Polsce',
    detail:
      'Przełamanie obecnej granicy 139 JST poprzez centralny moduł rozliczeniowy i wsparcie wdrożeniowe dla mniejszych urzędów gmin (gdzie tylko 15,2% używa AI).',
    tag: 'Samorządy',
  },
];

export const BACKLOG_LEGISLATIVE: BacklogItem[] = [
  {
    id: 'SEJM-01',
    title: 'Ustawa o Uniwersalnym Pełnomocnictwie Cyfrowym',
    detail:
      'Zastąpienie obecnego wąskiego Centralnego Rejestru Pełnomocnictw Ogólnych (CRPO, ograniczonego tylko do podatków i sztywnego druku OPO-1) prostym pełnomocnictwem rodzinnym obejmującym ZUS, e-Doręczenia, gminy i zdrowie.',
    tag: 'Inicjatywa ustawodawcza',
  },
  {
    id: 'SEJM-02',
    title: 'Ustawowy obowiązek raportowania rejestrów do Polskiego Dziennika dostępu',
    detail:
      'Rozszerzenie dzisiejszego logu zapytań bankowych o PESEL na urzędy, placówki medyczne, rejestry sądowe i komornicze, na wzór estońskiego Data Trackera (postulat RPO i NIK).',
    tag: 'Prywatność i kontrola',
  },
  {
    id: 'SEJM-03',
    title: 'Model finansowania bezprowizyjnych ePłatności lokalnych w małych gminach',
    detail:
      'Ustalenie zasad refundacji kosztów międzybankowych dla gmin wiejskich i miejsko-wiejskich, aby mieszkaniec każdej gminy miał płatność bez prowizji.',
    tag: 'Finanse publiczne',
  },
  {
    id: 'SEJM-04',
    title: 'Standard prawny wtórnej i pełnej anonimizacji danych przed polskim LLM',
    detail:
      'Określenie progu prawnego, przy którym zanonimizowany przez Sejf danych osobowych strumień zapytań może bezpiecznie współpracować z polskimi modelami Bielik i PLLuM na chmurze krajowej.',
    tag: 'Suwerenność AI',
  },
];

export const AUDIT_COMPARISON_ROWS = [
  {
    dimension: 'Działanie podczas awarii sieci lub serwerów',
    currentApp: 'Wylogowania przy rotacji certyfikatów (5.08 i 16–17.11.2026), częsta blokada mDowodu.',
    referenceProto: 'Brak trybu offline; brak obsługi przerwanej sesji.',
    ourProposal: 'Lokalny sejf SD-JWT dla dokumentów i wieku 18+ oraz trzyczęściowa naprawa błędu z zapisem szkicu.',
  },
  {
    dimension: 'Sztuczna inteligencja i dane osobowe',
    currentApp: 'PLLuM wyłącznie informacyjny, bez dostępu do rejestrów, limit 10 pytań.',
    referenceProto: 'W sieci tylko skrypt bez AI; lokalnie surowe dane wysyłane do chmury.',
    ourProposal: 'Bielik 11B v3.0 oraz PLLuM 12B na polskiej chmurze CloudFerro za Sejfem danych osobowych (0 wycieków PII).',
  },
  {
    dimension: 'Seniorzy (65–74 lata) i wsparcie bliskich',
    currentApp: 'Tylko 28% adopcji seniorów (72% poza systemem); wąski rejestr podatkowy CRPO.',
    referenceProto: 'Brak Trybu Seniora i brak systemowego pełnomocnictwa rodzinnego.',
    ourProposal: '1-klikowy Tryb Seniora WCAG 2.2 AA/AAA z obsługą głosową i Uniwersalne Pełnomocnictwo Rodzinne.',
  },
  {
    dimension: 'Rozdrobnienie usług i rejestracja auta',
    currentApp: '4 osobne aplikacje (mObywatel, mojeIKP, mZUS, e-US); tylko 139 gmin w ePłatnościach.',
    referenceProto: 'Odsyłanie poza aplikację narzędziem gdzie_zalatwic; brak rejestracji auta.',
    ourProposal: 'Jedno Okienko oraz pełny proces zakupu i rejestracji auta 2027 (QR, PCC-3 poza AI, użyczenie auta).',
  },
  {
    dimension: 'Kontrola prywatności i rezydenci bez PESEL',
    currentApp: 'Log ograniczony do sprawdzeń PESEL w bankach; brak ścieżki dla ekspatów.',
    referenceProto: 'Brak wglądu w zapytania urzędów; wszystkie persony mają PESEL.',
    ourProposal: 'Polski Dziennik dostępu z art. 17 RODO i UODO, EUDI SD-JWT oraz persona rezydenta UE bez PESEL.',
  },
];

export const SOURCES_LIST = [
  'OECD Digital Government Index 2025 oraz Digital Government Outlook 2026 (Polska: wynik ogólny 0,56 wobec średniej 0,70; proaktywność 0,46).',
  'Eurostat / Polski Instytut Ekonomiczny (dane za 2025 r.: 61% korzystających z e-administracji w Polsce, zaledwie 28% wśród osób 65–74 lata).',
  'GUS — informacja sygnalna o cyfryzacji administracji (18 maja 2026 r.: AI w 50,9% urzędów rządowych wobec 16,4% w samorządach).',
  'COI / Ministerstwo Cyfryzacji (2026 r.: 13,5 mln użytkowników mObywatela, 139 JST w ePłatnościach na koniec 2025 r., zapowiedź rejestracji aut od 01.2027).',
  'Dokumentacja incydentów rotacji certyfikatów z 5 sierpnia oraz 16–17 listopada 2026 r. i niezależne testy asystenta PLLuM.',
  'Benchmark międzynarodowy: Ukraina (Diia / Diia.AI — SEMIC 2025), Singapur (LifeSG / Singpass), Estonia (X-Road / Data Tracker), Dania (Digital Post), Wielka Brytania (GOV.UK Chat / WCAG 2.2 AA).',
  'Skan 417 publicznych repozytoriów GitHub (w tym ok. 30 zgłoszeń mObywatel Challenge z X–XI 2026) oraz analiza sentymentu na platformie X.',
];

export const PITCH_AGENDA = [
  {
    slot: '0:00 – 0:45',
    title: 'Otwarcie ponadpartyjne',
    summary:
      '13,5 miliona obywateli chwali mObywatela i nie chce jego wymiany na nową aplikację. Chcą, żeby nie zawodził przy awarii certyfikatów i nie wykluczał ich rodziców.',
  },
  {
    slot: '0:45 – 1:45',
    title: 'Uderzenie 1: Odporność offline (awarie 08 i 11/2026)',
    summary:
      'Przełączamy prototyp w tryb offline na żywo: mDowód, e-recepta i weryfikacja wieku 18+ działają lokalnie, a próba wejścia w rejestr bezpiecznie zapisuje szkic.',
  },
  {
    slot: '1:45 – 2:45',
    title: 'Uderzenie 2: Bielik i PLLuM za Sejfem danych osobowych',
    summary:
      'Wysyłamy zapytanie z PESEL do polskiej chmury CloudFerro Sherlock i odsłaniamy Podgląd anonimizacji: do modelu trafiają wyłącznie znaczniki zastępcze, a PCC-3 liczy kod poza AI.',
  },
  {
    slot: '2:45 – 3:45',
    title: 'Uderzenie 3: Seniorzy (72% luki) i jedno okienko',
    summary:
      'Jednym kliknięciem włączamy Tryb Seniora oraz Uniwersalne Pełnomocnictwo Rodzinne (wzorzec Danii — 97% adopcji), tłumacząc pismo 84-letniej mamy na prosty język.',
  },
  {
    slot: '3:45 – 5:00',
    title: 'Uderzenie 4 i dwa postulaty ustawowe dla Sejmu RP',
    summary:
      'Pokaz Polskiego Dziennika dostępu do danych (RODO/UODO) oraz dwa konkretne projekty ustaw: Uniwersalne Pełnomocnictwo Cyfrowe (zamiast wąskiego CRPO) i ustawowy Dziennik dostępu.',
  },
];

export const CONTEST_SUBMISSION_DRAFT = `mObywatel-PL: Odporny, Suwerenny, Dla Wszystkich

1. Teza ponadpartyjna (ewolucja bez rewolucji)
mObywatel ma dziś około 13,5 miliona użytkowników i bardzo dobrą ocenę codziennej użyteczności. Obywatele nie oczekują pisania nowej aplikacji od zera, lecz usunięcia konkretnych barier, które ujawniają się przy awariach, w relacji z kilkoma aplikacjami resortowymi oraz wśród osób starszych. Nasz prototyp pokazuje gotową ewolucję systemu, przekraczającą poprzeczkę referencyjną mobywatel.ai w pięciu obszarach potwierdzonych badaniami OECD, Eurostatu, GUS i analizą opinii użytkowników.

2. Co rozwiązujemy i co przewyższa prototyp referencyjny
[1] Ciągła odnowa certyfikatów offline: po masowych problemach z rotacją certyfikatów z 5 sierpnia i 16-17 listopada 2026 r. oraz głównej skardze na brak działania bez internetu, prototyp udostępnia lokalny tryb awaryjny dla mDowodu, mPrawa jazdy, e-recept i weryfikacji wieku 18+ (SD-JWT) wraz z trzyczęściowym ekranem naprawy błędów i trwałym zapisem szkicu.
[2] Polskie modele Bielik 11B v3.0 oraz PLLuM 12B za Sejfem danych osobowych: obecny asystent państwowy nie ma dostępu do rejestrów i ucina wątek po 10 pytaniach, a prototyp mobywatel.ai w przeglądarce działa wyłącznie na skryptach bez AI. Wdrożyliśmy dwuwarstwowe maskowanie danych (przeglądarka + pośrednik PHP) przed wywołaniem polskich modeli na suwerennej chmurze CloudFerro Sherlock w UE, z jawnym podglądem anonimizacji (zero wycieków PESEL, adresów i VIN), kartami deklaratywnymi, bramką zatwierdzenia skutku prawnego oraz deterministycznymi obliczeniami podatkowymi poza modelem AI.
[3] Koniec czterech osobnych aplikacji oraz proces auta P2P 2027: łączymy w jednym oknie rejestrację do lekarza (zamiast mojeIKP), bezprowizyjne ePłatności gminne (wyjście poza obecne 139 gmin) oraz podgląd ZUS (bez 2-minutowego kodu z mZUS), dodając pełny proces zakupu i rejestracji auta z dostawą tablic kurierem, wykryciem cofniętego licznika w CEPiK, umową przez kod QR, wyliczeniem PCC-3 i cyfrowym użyczeniem pojazdu.
[4] Włączenie 72 procent wykluczonych seniorów (65-74 lata): w Polsce z e-administracji korzysta tylko 28% osób w tym wieku (w Danii 97% dzięki delegacji odczytu korespondencji). W prototypie działa 1-klikowy Tryb Seniora zgodny z WCAG 2.2 AA/AAA (wysoki kontrast, duży tekst, obsługa głosowa) oraz Uniwersalne Pełnomocnictwo Rodzinne zastępujące wąski podatkowy rejestr CRPO i formularz OPO-1.
[5] Selektywne ujawnianie EUDI (SD-JWT), rezydent UE bez PESEL oraz Polski Dziennik dostępu do danych: obywatel przekazuje wyłącznie minimalne atrybuty (np. sam wiek >= 18 lat bez PESEL i adresu), może korzystać z portfela jako rezydent UE bez polskiego PESEL oraz przegląda w jednym miejscu zapytania urzędów i firm do swoich rejestrów z przyciskami żądania usunięcia danych (art. 17 RODO) i zgłoszenia do UODO.

3. Polskie technologie i szybka ścieżka weryfikacji dla jury
Projekt integruje na żywo polskie modele Bielik 11B v3.0 i PLLuM 12B na infrastrukturze CloudFerro Sherlock (UE), używa otwartych standardów WCAG 2.2 AA oraz EUDI SD-JWT, a cały kod zostanie udostępniony publicznie po zakończeniu naboru. Po wejściu na link prototyp otwiera się natychmiast bez logowania wraz z panelem przewodnika pozwalającym przetestować wszystkie pięć ścieżek w mniej niż 3 minuty.`;

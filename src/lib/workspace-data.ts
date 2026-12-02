/**
 * Zweryfikowane dane merytoryczne dla zakładek panelu projektu mobywatel-PL.
 *
 * Wszystkie wskaźniki liczbowe pochodzą z analizy UX (OECD, Eurostat, GUS, ONZ),
 * audytu kodu referencyjnego mobywatel.ai oraz przeglądu publicznych repozytoriów GitHub (24.11.2026).
 */

import type { PillarRoute } from './scenarios-a2ui';
import type { Pcc3Input } from './tax-engine';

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
    title: 'Awaria sieci i ciągła odnowa certyfikatów w trybie offline',
    chain:
      'Wykrycie braku sieci -> lokalny sejf SD-JWT -> okazanie mDowodu, e-recepty i potwierdzenia wieku 18+ -> próba połączenia z rejestrem -> trzyczęściowy ekran naprawy z zapisem szkicu',
    stepsCount: 4,
    advantageVsReference:
      'Prototyp referencyjny mobywatel.ai nie obsługuje trybu offline i odpytuje serwer co 1,2 sekundy. My eliminujemy kryzysy z 5 sierpnia oraz 16–17 listopada 2026 r.',
    benchmarkSource: 'Raport awarii COI 2026 oraz architektura EUDI Wallet ARF',
  },
  {
    code: 'S2',
    pillar: 's2-asystent',
    title: 'Polskie modele AI za sejfem danych osobowych',
    chain:
      'Intencja obywatela -> tokenizacja danych osobowych (PII) w przeglądarce -> pośrednik PHP -> Bielik 11B lub PLLuM 12B (CloudFerro, UE) -> podgląd planu działań -> bramka skutku prawnego',
    stepsCount: 5,
    advantageVsReference:
      'Wersja przeglądarkowa mobywatel.ai działa na skryptach bez AI, a wersja serwerowa wysyła surowe dane do chmury. U nas brak wycieków PII potwierdzają testy automatyczne oraz podgląd na żywo.',
    benchmarkSource: 'Ukraina (Diia.AI – 4-etapowa ochrona danych) i Wielka Brytania (GOV.UK Chat)',
  },
  {
    code: 'S3',
    pillar: 's3-auto-okienko',
    title: 'Kupno i sprzedaż pojazdu w 2027 roku oraz jedno okienko',
    chain:
      'Skan dowodu rejestracyjnego aparatem -> CEPiK i UFG (flaga licznika) -> umowa w formie kodu QR -> deterministyczny PCC-3 poza AI -> rejestracja z kurierem i cyfrowe użyczenie pojazdu',
    stepsCount: 5,
    advantageVsReference:
      'Koniec z odsyłaniem przez narzędzie gdzie_zalatwic poza aplikację oraz koniec z czterema osobnymi aplikacjami (mojeIKP, mZUS z dwuminutowym kodem, e-US).',
    benchmarkSource:
      'Ukraina (Diia – zakup pojazdu przez QR i cyfrowe użyczenie auta, wzorzec funkcji Share Car) oraz Singapur (LifeSG)',
  },
  {
    code: 'S4',
    pillar: 's4-senior-pelnomocnik',
    title: 'Tryb seniora (kontrast AAA) oraz pełnomocnictwo rodzinne',
    chain:
      'Uruchomienie trybu seniora jednym kliknięciem -> obsługa głosowa i wysoki kontrast -> przełączenie w kontekst 84-letniej mamy -> uproszczenie pisma z e-Doręczeń -> natychmiastowe odwołanie pełnomocnictwa',
    stepsCount: 4,
    advantageVsReference:
      'Wspiera 72% osób w wieku 65–74 lat w Polsce niekorzystających dotąd z e-administracji oraz zastępuje wąskie podatkowe pełnomocnictwo CRPO i druki PPO-1 / OPO-1.',
    benchmarkSource: 'Dania (Digital Post – 97% adopcji wśród seniorów dzięki delegacji)',
  },
  {
    code: 'S5',
    pillar: 's5-prywatnosc-eudi',
    title: 'Poświadczenia EUDI SD-JWT, rezydent UE bez PESEL i dziennik dostępu',
    chain:
      'Wybór scenariusza (kasa 18+, wypożyczalnia w UE, urząd) -> kryptograficzne ukrycie PESEL i adresu -> dziennik dostępu do danych -> żądanie z art. 17 RODO lub zgłoszenie do UODO',
    stepsCount: 4,
    advantageVsReference:
      'Rozszerza śladową historię zapytań bankowych o PESEL do pełnego monitora urzędów i służb oraz otwiera portfel dla rezydentów z UE bez polskiego numeru PESEL.',
    benchmarkSource: 'Estonia (rejestr dostępów Data Tracker na szynie X-Road) oraz eIDAS 2.0 SD-JWT',
  },
];

export const BENCHMARK_CARDS = [
  {
    country: 'Ukraina (Diia i Diia.AI)',
    metric: 'Ponad 24 mln użytkowników i 25 000 podmiotów prywatnych',
    lesson:
      'Czteroetapowa pseudonimizacja danych osobowych (PII) przed modelem językowym (Diia.AI), zakup pojazdu przez kod QR oraz cyfrowe użyczenie auta (wzorzec ukraińskiej funkcji Share Car).',
  },
  {
    country: 'Singapur (LifeSG i Singpass)',
    metric: '400 usług zorganizowanych wokół zdarzeń życiowych',
    lesson:
      'Obywatel nie musi znać podziału na ministerstwa – jedno okienko oraz zasada jednokrotnego podawania danych (Once-Only).',
  },
  {
    country: 'Estonia (X-Road i Data Tracker)',
    metric: '99% usług dostępnych online oraz 2,2 mld transakcji rocznie',
    lesson:
      'Pełna przejrzystość: obywatel widzi, który urząd i kiedy pytał o jego dane, oraz może zgłosić nadużycie organowi ochrony danych.',
  },
  {
    country: 'Dania (Digital Post i MitID)',
    metric: '97% adopcji wśród seniorów w wieku 65–74 lat',
    lesson:
      'Oficjalne upoważnienie bliskiej osoby do odczytu korespondencji oraz minimalistyczny ekran bez przeładowania kafelkami.',
  },
  {
    country: 'Wielka Brytania (GOV.UK)',
    metric: '18 miesięcy pilotażu AI (wzrost trafności z 76% do 90%)',
    lesson:
      'Obowiązkowa weryfikacja dostępności WCAG 2.2 AA przed wdrożeniem produkcyjnym oraz jawne źródła pod każdą podpowiedzią AI.',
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
    title: 'Lokalny sejf certyfikatów i symulacja awarii COI w trybie offline',
    detail:
      'Okazywanie mDowodu, mPrawa jazdy, e-recept i potwierdzenia wieku 18+ bez dostępu do sieci oraz trzyczęściowa naprawa błędu przy próbie połączenia z rejestrem.',
    tag: 'Filar 1',
  },
  {
    id: 'MVP-02',
    title: 'Dwuetapowy sejf danych osobowych przed Bielikiem 11B i PLLuM 12B',
    detail:
      'Deterministyczna tokenizacja w przeglądarce oraz druga linia ochrony w PHP przed chmurą CloudFerro Sherlock, podgląd pseudonimizacji na żywo i testy dla typowych wzorców PII.',
    tag: 'Filar 2',
  },
  {
    id: 'MVP-03',
    title: 'Karty deklaratywne z bramką skutku prawnego i trwałym wznawianiem',
    detail:
      'Podgląd planu przed startem, oddzielny dziennik wywołań rejestrów, potwierdzenie biometryczne przed skutkiem prawnym i wznowienie po odświeżeniu karty przeglądarki.',
    tag: 'Filar 2',
  },
  {
    id: 'MVP-04',
    title: 'Proces zakupu pojazdu 2027 (skan aparatem, kod QR, PCC-3 poza AI, użyczenie)',
    detail:
      'Wykrywanie cofniętego licznika w CEPiK, deterministyczne obliczanie podatku PCC-3 (2% oraz zwolnienia ustawowe), rejestracja z kurierem i cyfrowe użyczenie auta (wzorzec ukraińskiej funkcji Share Car w aplikacji Diia).',
    tag: 'Filar 3',
  },
  {
    id: 'MVP-05',
    title: 'Jedno okienko dla zdrowia, powszechnych ePłatności gminnych i ZUS',
    detail:
      'Rezerwacja wizyty u kardiologa bez mojeIKP, bezprowizyjna płatność podatku w gminie oraz wgląd w ZUS bez dwuminutowego parowania kodem z komputera.',
    tag: 'Filar 3',
  },
  {
    id: 'MVP-06',
    title: 'Tryb seniora (WCAG 2.2 AA, kontrast AAA) oraz uniwersalne pełnomocnictwo rodzinne',
    detail:
      'Wysoki kontrast, powiększona czcionka, obsługa głosowa, przełączanie kontekstu na 84-letnią mamę, uproszczenie pisma przez AI oraz odwołanie jednym kliknięciem.',
    tag: 'Filar 4',
  },
  {
    id: 'MVP-07',
    title: 'Selektywne ujawnianie danych (SD-JWT), rezydent UE i dziennik dostępu',
    detail:
      'Kryptograficzne ukrywanie PESEL i adresu przy weryfikacji wieku, obsługa Lukasa bez PESEL oraz działające żądania z art. 17 RODO i zgłoszenia do UODO.',
    tag: 'Filar 5',
  },
];

export const BACKLOG_NEXT: BacklogItem[] = [
  {
    id: 'COI-01',
    title: 'Krocząca rotacja certyfikatów w tle na sprzętowych modułach HSM i Secure Enclave',
    detail:
      'Rozłożenie odnowień na kohorty godzinowe zamiast jednego terminu ogólnopolskiego (eliminacja powtórki awarii z 5 sierpnia oraz 16–17 listopada 2026 r.).',
    tag: 'Infrastruktura COI',
  },
  {
    id: 'COI-02',
    title: 'Weryfikacja połączeń z banku i urzędu (tarcza przeciw podszywaniu się)',
    detail:
      'Dodane po analizie inicjatyw na GitHubie: weryfikacja w czasie rzeczywistym, czy dzwoniący pracownik banku lub urzędu jest autentyczny (integracja z wykazem UKE).',
    tag: 'Faza 2 · z analizy rynku',
  },
  {
    id: 'COI-03',
    title: 'Tryb kryzysowy bez sieci (alerty RCB oraz mapa schronów KG PSP)',
    detail:
      'Dodane po analizie konkurencji na GitHubie: rozszerzenie lokalnego silnika offline o powiadomienia alarmowe i pamięć podręczną najbliższych schronów.',
    tag: 'Faza 2 · odporność',
  },
  {
    id: 'COI-04',
    title: 'Otwarte API dla podmiotów prywatnych (wzorzec wielokrotnego udostępniania Myinfo)',
    detail:
      'Ustandaryzowane udostępnianie pakietów poświadczeń bankom, ubezpieczycielom i notariuszom z jednorazowym kodem zamiast zrzutów ekranu.',
    tag: 'Faza 3 · ekosystem',
  },
  {
    id: 'COI-05',
    title: 'Integracja ePłatności ze wszystkimi 2 477 gminami w Polsce',
    detail:
      'Rozszerzenie zasięgu ze 139 JST (koniec 2025 r., ok. 305 JST jesienią 2026 r.) poprzez centralny moduł rozliczeniowy, wsparcie wdrożeniowe oraz krótkie warsztaty sprawczości dla urzędników gminnych (odpowiedź na lukę 16,4% wobec 50,9% adopcji AI z raportu GUS).',
    tag: 'Samorządy',
  },
  {
    id: 'COI-06',
    title: 'Pilotaż w trybie cienia (Shadow Mode) na 1% kohorty użytkowników',
    detail:
      'Równoległe uruchomienie Sejfu PII, kart deklaratywnych i kroczącej rotacji certyfikatów wyłącznie w trybie odczytu obok mObywatela 2.x, z raportowaniem rozbieżności bez prawa zapisu w rejestrach (wzorzec architektoniczny bez przenoszenia obcego kodu).',
    tag: 'Faza 2 · bezpieczny start',
  },
  {
    id: 'COI-07',
    title: 'Suwerenny stos OCR i semantyczna anonimizacja PII on-premise',
    detail:
      'Lokalne parsowanie skanów dowodów i pism e-Doręczeń na serwerach COI (wzorzec granite-docling-v2-2b na licencji Apache-2.0 zweryfikowany w labie: 95,6% dokładności liczb i 100% na uchwałach BIP) oraz warstwa semantycznej anonimizacji (medalion-tech/anonimizer-v1.0) nad deterministycznymi regułami przeglądarki.',
    tag: 'Faza 2 · suwerenność AI',
  },
];

export const BACKLOG_LEGISLATIVE: BacklogItem[] = [
  {
    id: 'SEJM-01',
    title: 'Ustawa o uniwersalnym pełnomocnictwie cyfrowym',
    detail:
      'Zastąpienie obecnego wąskiego Centralnego Rejestru Pełnomocnictw Ogólnych (CRPO), ograniczonego tylko do podatków i druków PPO-1 / OPO-1, prostym pełnomocnictwem rodzinnym obejmującym ZUS, e-Doręczenia, gminy i zdrowie.',
    tag: 'Inicjatywa ustawodawcza',
  },
  {
    id: 'SEJM-02',
    title: 'Ustawowy obowiązek raportowania rejestrów do polskiego dziennika dostępu',
    detail:
      'Rozszerzenie dzisiejszego logu zapytań bankowych o PESEL na urzędy, placówki medyczne, rejestry sądowe i komornicze, na wzór estońskiego systemu Data Tracker (postulat RPO i NIK).',
    tag: 'Prywatność i kontrola',
  },
  {
    id: 'SEJM-03',
    title: 'Model finansowania bezprowizyjnych ePłatności lokalnych w małych gminach',
    detail:
      'Ustalenie zasad refundacji kosztów międzybankowych dla gmin wiejskich i miejsko-wiejskich, aby mieszkaniec każdej gminy mógł dokonać płatności bez prowizji.',
    tag: 'Finanse publiczne',
  },
  {
    id: 'SEJM-04',
    title: 'Standard prawny pseudonimizacji oraz anonimizacji danych przed polskim modelem językowym',
    detail:
      'Określenie progu prawnego i minimalnych gwarancji retencyjnych, przy których pseudonimizowany w sejfie danych osobowych strumień zapytań może bezpiecznie współpracować z polskimi modelami Bielik i PLLuM w chmurze krajowej.',
    tag: 'Suwerenność AI',
  },
];

export const AUDIT_COMPARISON_ROWS = [
  {
    dimension: 'Działanie podczas awarii sieci lub serwerów',
    currentApp: 'Wylogowania podczas rotacji certyfikatów (5 sierpnia i 16–17 listopada 2026), częste blokady mDowodu.',
    referenceProto: 'Brak trybu offline oraz brak obsługi przerwanej sesji.',
    ourProposal: 'Lokalny sejf SD-JWT dla dokumentów i potwierdzenia wieku 18+ oraz trzyczęściowa naprawa błędu z zapisem szkicu.',
  },
  {
    dimension: 'Sztuczna inteligencja i ochrona danych osobowych',
    currentApp: 'PLLuM pełni wyłącznie funkcję informacyjną, bez dostępu do rejestrów i z limitem 10 pytań.',
    referenceProto: 'W przeglądarce tylko skrypt bez AI; lokalnie surowe dane są wysyłane do chmury.',
    ourProposal: 'Bielik 11B v3.0 oraz PLLuM 12B w polskiej chmurze CloudFerro za dwiema warstwami maskowania PII (weryfikacja testami automatycznymi).',
  },
  {
    dimension: 'Seniorzy (65–74 lata) i wsparcie bliskich',
    currentApp: 'Tylko 28% osób w wieku 65–74 lat korzysta z e-administracji (72% nie korzysta); wąski rejestr podatkowy CRPO.',
    referenceProto: 'Brak trybu seniora oraz brak systemowego pełnomocnictwa rodzinnego.',
    ourProposal: 'Uruchamiany jednym kliknięciem tryb seniora (WCAG 2.2 AA; podwyższony kontrast AAA) z głosem oraz uniwersalne pełnomocnictwo rodzinne.',
  },
  {
    dimension: 'Rozdrobnienie usług i rejestracja pojazdu',
    currentApp: 'Cztery osobne aplikacje (mObywatel, mojeIKP, mZUS, e-US); ePłatności w 139 JST na koniec 2025 r. (ok. 305 jesienią 2026 r.).',
    referenceProto: 'Odsyłanie poza aplikację za pomocą narzędzia gdzie_zalatwic; brak rejestracji pojazdu.',
    ourProposal: 'Jedno okienko oraz pełny proces zakupu i rejestracji pojazdu w 2027 roku (kod QR, PCC-3 poza AI, bramka bez prowizji, UPO, cyfrowe użyczenie auta).',
  },
  {
    dimension: 'Kontrola prywatności i rezydenci bez PESEL',
    currentApp: 'Historia ograniczona do sprawdzeń PESEL w bankach; brak ścieżki dla rezydentów z UE bez PESEL.',
    referenceProto: 'Brak wglądu w zapytania urzędów; wszystkie persony mają numer PESEL.',
    ourProposal: 'Polski dziennik dostępu z art. 17 RODO i zgłoszeniem do UODO, EUDI SD-JWT oraz profil rezydenta UE bez PESEL.',
  },
];

export interface SourceEntry {
  label: string;
  url?: string;
  urlLabel?: string;
}

export const SOURCES_LIST: SourceEntry[] = [
  {
    label: 'OECD Digital Government Index oraz Digital Government Outlook (Polska: wynik ogólny 0,56 wobec średniej OECD 0,70; proaktywność 0,46).',
    url: 'https://www.oecd.org/en/topics/digital-government.html',
    urlLabel: 'oecd.org',
  },
  {
    label: 'Eurostat / Polski Instytut Ekonomiczny (dane 2025: 61% korzystających z e-administracji w Polsce, 28% wśród osób w wieku 65–74 lat wobec 95–98% w krajach skandynawskich i Holandii).',
    url: 'https://ec.europa.eu/eurostat/databrowser/view/isoc_ciegi_ac/default/table',
    urlLabel: 'ec.europa.eu/eurostat',
  },
  {
    label: 'GUS – informacja o cyfryzacji administracji publicznej (AI w 50,9% urzędów rządowych wobec 16,4% w samorządach).',
    url: 'https://stat.gov.pl/',
    urlLabel: 'stat.gov.pl',
  },
  {
    label: 'Ministerstwo Cyfryzacji / COI (2026: 13,5 mln użytkowników mObywatela; ePłatności w 139 JST na koniec 2025 r. i ok. 305 JST jesienią 2026 r.; pełna e-rejestracja pojazdów z tablicami kurierem od 18 stycznia 2027 r.).',
    url: 'https://www.gov.pl/web/cyfryzacja',
    urlLabel: 'gov.pl/web/cyfryzacja',
  },
  {
    label: 'Komunikaty o aktualizacji i odnowieniu certyfikatów mObywatela (5 sierpnia oraz 16–17 listopada 2026 r., wersja 4.93.1) oraz opis Wirtualnego asystenta PLLuM (limit 10 pytań na rozmowę).',
    url: 'https://info.mobywatel.gov.pl/',
    urlLabel: 'info.mobywatel.gov.pl',
  },
  {
    label: 'Wzorce zagraniczne i europejskie: Ukraina (Diia), Singapur (LifeSG i Singpass), Estonia (X-Road i Data Tracker), Dania (Digital Post), Wielka Brytania (GOV.UK i WCAG 2.2).',
    url: 'https://interoperable-europe.ec.europa.eu/',
    urlLabel: 'interoperable-europe.ec.europa.eu',
  },
  {
    label: 'Własny przegląd publicznych repozytoriów GitHub poświęconych mObywatelowi oraz zgłoszeń z października–listopada 2026 r.',
  },
];

export const PITCH_AGENDA = [
  {
    slot: '0:00 – 0:45',
    title: 'Otwarcie ponadpartyjne',
    summary:
      '13,5 miliona obywateli dobrze ocenia aplikację mObywatel i nie chce jej zastępowania nową od zera. Oczekują, aby nie zawodziła podczas awarii certyfikatów i nie wykluczała ich rodziców.',
  },
  {
    slot: '0:45 – 1:45',
    title: 'Część 1: odporność offline (awarie z sierpnia i listopada 2026)',
    summary:
      'Przełączamy prototyp w tryb offline na żywo: mDowód, e-recepta i weryfikacja wieku 18+ działają lokalnie, a próba połączenia z rejestrem bezpiecznie zapisuje szkic.',
  },
  {
    slot: '1:45 – 2:45',
    title: 'Część 2: Bielik i PLLuM za sejfem danych osobowych',
    summary:
      'Wysyłamy zapytanie z numerem PESEL do polskiej chmury CloudFerro Sherlock i odsłaniamy podgląd pseudonimizacji: do modelu trafiają wyłącznie znaczniki zastępcze, a PCC-3 wylicza kod poza AI.',
  },
  {
    slot: '2:45 – 3:45',
    title: 'Część 3: seniorzy (72% luki) i jedno okienko',
    summary:
      'Jednym kliknięciem włączamy tryb seniora oraz uniwersalne pełnomocnictwo rodzinne (wzorowane na rozwiązaniu duńskim z 97% adopcji), tłumacząc pismo od 84-letniej mamy na prosty język.',
  },
  {
    slot: '3:45 – 5:00',
    title: 'Część 4 oraz dwa postulaty ustawowe dla Sejmu RP',
    summary:
      'Pokaz polskiego dziennika dostępu do danych (zgodnego z RODO i UODO) oraz dwa konkretne projekty ustaw: o uniwersalnym pełnomocnictwie cyfrowym zamiast wąskiego CRPO i o ustawowym dzienniku dostępu.',
  },
];

export const CONTEST_SUBMISSION_DRAFT = `mObywatel-PL: odporny, suwerenny, dla wszystkich

1. Teza ponadpartyjna (ewolucja bez rewolucji)
Aplikacja mObywatel ma dziś około 13,5 miliona użytkowników i bardzo dobrą ocenę codziennej użyteczności. Obywatele nie oczekują tworzenia nowej aplikacji od zera, lecz usunięcia konkretnych barier, które ujawniają się przy awariach, w relacji z kilkoma aplikacjami resortowymi oraz wśród osób starszych. Nasz prototyp pokazuje gotową ewolucję systemu, przekraczającą wymagania referencyjne mobywatel.ai w pięciu obszarach potwierdzonych badaniami OECD, Eurostatu, GUS oraz analizą opinii użytkowników.

2. Co rozwiązujemy i w czym przewyższamy prototyp referencyjny
[1] Ciągła odnowa certyfikatów w trybie offline: po masowych problemach z rotacją certyfikatów z 5 sierpnia i 16–17 listopada 2026 r. oraz głównej skardze na brak działania bez internetu, prototyp udostępnia lokalny tryb awaryjny dla mDowodu, mPrawa jazdy, e-recept i potwierdzenia wieku 18+ (SD-JWT) wraz z trzyczęściowym ekranem naprawy błędów oraz trwałym zapisem szkicu.
[2] Polskie modele Bielik 11B v3.0 oraz PLLuM 12B za sejfem danych osobowych: obecny asystent państwowy pełni wyłącznie funkcję informacyjną bez dostępu do rejestrów i z limitem 10 pytań, a prototyp mobywatel.ai w przeglądarce działa na skryptach bez AI. Wdrożyliśmy dwuwarstwowe maskowanie danych (przeglądarka oraz pośrednik PHP) przed wywołaniem polskich modeli na suwerennej chmurze CloudFerro Sherlock w UE, z jawnym podglądem maskowania (weryfikowanym testami dla PESEL, adresów, telefonów i VIN), kartami deklaratywnymi, bramką zatwierdzenia skutku prawnego oraz deterministycznymi obliczeniami podatkowymi poza modelem AI.
[3] Koniec czterech osobnych aplikacji oraz proces zakupu pojazdu 2027: łączymy w jednym oknie rejestrację do lekarza (zamiast mojeIKP), bezprowizyjne ePłatności gminne (wyjście poza 139 JST z końca 2025 r.) oraz podgląd ZUS (bez dwuminutowego kodu z mZUS), dodając pełny proces zakupu i rejestracji auta z wykryciem cofniętego licznika w CEPiK, umową w telefonie ze spójną ceną i wymaganą zgodą, obliczeniem PCC-3, 3-krokową bramką płatniczą bez prowizji z UPO, dostawą tablic kurierem oraz cyfrowym użyczeniem pojazdu.
[4] Wsparcie 72 procent seniorów (65–74 lata) poza e-administracją: w Polsce z e-administracji korzysta tylko 28% osób w tym wieku (wobec ok. 97% w Danii dzięki delegacji korespondencji). W prototypie działa uruchamiany jednym kliknięciem tryb seniora (WCAG 2.2 AA, podwyższony kontrast AAA i czytanie na głos) oraz uniwersalne pełnomocnictwo rodzinne zastępujące wąski podatkowy rejestr CRPO i druki PPO-1/OPO-1.
[5] Selektywne ujawnianie danych EUDI (SD-JWT), rezydent UE bez PESEL oraz polski dziennik dostępu do danych: obywatel przekazuje wyłącznie minimalne atrybuty (na przykład sam wiek >= 18 lat bez PESEL i adresu), może korzystać z portfela jako rezydent UE bez polskiego numeru PESEL oraz przegląda w jednym miejscu zapytania urzędów i firm do swoich rejestrów wraz z przyciskami żądania usunięcia danych (art. 17 RODO) oraz zgłoszenia do UODO.

3. Polskie technologie i szybka ścieżka weryfikacji dla jury
Projekt integruje na żywo polskie modele Bielik 11B v3.0 oraz PLLuM 12B na infrastrukturze CloudFerro Sherlock (UE), a dodatkowo wykorzystał Bielika 11B do audytu poprawności polszczyzny interfejsu. Makieta telefonu używa czystego języka obywatelskiego bez skrótów i żargonu, a specyfikacja standardów WCAG 2.2 AA i EUDI SD-JWT znajduje się w dokumentacji na stronie. Kod źródłowy (licencja MIT) jest dostępny publicznie w repozytorium https://github.com/marcinorocz/mobywatel-PL do wykorzystania w dalszych pracach. Prototyp na orocz.com/ai/mobywatel uruchamia się bez logowania wraz z przewodnikiem testu w 3 minuty. Prezentacja wideo prototypu: https://youtu.be/ApmNqPM9v74`;

export const CONTEST_POLISH_TECH_DRAFT =
  'Polskie modele Bielik-11B-v3.0 (SpeakLeash) oraz PLLuM-12B uruchomione na żywo w europejskiej chmurze CloudFerro Sherlock przez izolowany pośrednik PHP z dwuwarstwowym maskowaniem PII; deterministyczne wyliczenia podatków poza modelami AI; specyfikacja WCAG 2.2 AA i EUDI SD-JWT.';

export interface GlossaryEntry {
  term: string;
  category: string;
  description: string;
}

export const TECHNICAL_GLOSSARY: GlossaryEntry[] = [
  {
    term: 'SD-JWT / dc+sd-jwt',
    category: 'Kryptografia i prywatność',
    description:
      'Format selektywnego ujawniania poświadczeń (Selective Disclosure JWT), który pozwala potwierdzić pojedynczy atrybut (np. ukończenie 18 lat) bez ujawniania numeru PESEL ani adresu.',
  },
  {
    term: 'ISO 18013-5 mdoc',
    category: 'Standard międzynarodowy',
    description:
      'Międzynarodowy standard mobilnego prawa jazdy i dokumentów tożsamości weryfikowanych również w trybie bez dostępu do internetu.',
  },
  {
    term: 'EUDI / eIDAS 2.0 / PID',
    category: 'Standard europejski',
    description:
      'Europejski portfel tożsamości cyfrowej (Person Identification Data) umożliwiający transgraniczne korzystanie z usług przez mieszkańców UE bez polskiego numeru PESEL.',
  },
  {
    term: 'WCAG 2.2 AA / AAA (tryb seniora)',
    category: 'Dostępność cyfrowa',
    description:
      'Wytyczne dostępności treści internetowych: panel i standardowy portfel spełniają WCAG 2.2 AA (>= 4,5:1), a tryb seniora podnosi kontrast wszystkich tekstów powyżej progu AAA (>= 7:1) i dodaje czytanie na głos.',
  },
  {
    term: 'PII (sejf danych osobowych)',
    category: 'Bezpieczeństwo danych',
    description:
      'Dane umożliwiające identyfikację osoby (PESEL, dowód, numer VIN, tablice, adres, telefon, e-mail), maskowane lokalnie przed wywołaniem modelu językowego.',
  },
  {
    term: 'Bielik-11B-v3.0-Instruct i PLLuM-12B-instruct',
    category: 'Polskie modele AI',
    description:
      'Polskie otwarte modele językowe uruchamiane na żywo na podstawie wyboru w panelu dla komisji do obsługi zapytań oraz upraszczania pism urzędowych.',
  },
  {
    term: 'CloudFerro Sherlock (UE) i PHP 8.3',
    category: 'Infrastruktura i warstwa API',
    description:
      'Suwerenna europejska infrastruktura chmurowa dla polskich modeli AI wywoływana przez izolowany pośrednik PHP z drugą linią czyszczenia danych i ograniczeniem liczby zapytań.',
  },
  {
    term: 'COI / HSM / Secure Enclave',
    category: 'Odporność infrastruktury',
    description:
      'Centralny Ośrodek Informatyki oraz sprzętowe moduły przechowywania kluczy umożliwiające kroczącą odnowę certyfikatów w tle zamiast masowych terminów wygasania.',
  },
  {
    term: 'CEPiK i UFG',
    category: 'Rejestry pojazdów',
    description:
      'Centralna Ewidencja Pojazdów i Kierowców oraz Ubezpieczeniowy Fundusz Gwarancyjny – weryfikacja przebiegu, historii szkód i ważności polisy przed zakupem auta.',
  },
  {
    term: 'PCC-3 / VAT / szybkie płatności',
    category: 'Podatki i płatności',
    description:
      'Podatek od czynności cywilnoprawnych (obliczany deterministycznie poza modelem AI według stawki 2% i zwolnień VAT), opłacany bezprowizyjnie szybkim przelewem lub kodem z aplikacji banku.',
  },
  {
    term: 'UPO / bramka międzybankowa / PSD2 (SCA)',
    category: 'Płatności i potwierdzenia urzędowe',
    description:
      'Urzędowe potwierdzenie odbioru (UPO) wydawane po nadaniu pisma lub opłaceniu należności, bezprowizyjna bramka płatności bezpośrednich między bankami oraz silne uwierzytelnianie klienta w banku (SCA) wynikające z dyrektywy PSD2.',
  },
  {
    term: 'CRPO i PPO-1 / OPO-1',
    category: 'Prawo i pełnomocnictwa',
    description:
      'Obecny wąski Centralny Rejestr Pełnomocnictw Ogólnych i druki pełnomocnictw ogólnych PPO-1 / OPO-1, które projekt proponuje zastąpić uniwersalnym pełnomocnictwem cyfrowym.',
  },
  {
    term: 'CEEB i KPA',
    category: 'Procedury administracyjne',
    description:
      'Centralna Ewidencja Emisyjności Budynków oraz Kodeks postępowania administracyjnego – źródła pism urzędowych przekładanych w aplikacji na prosty język.',
  },
  {
    term: 'RODO (art. 17) i UODO',
    category: 'Ochrona danych',
    description:
      'Rozporządzenie o ochronie danych osobowych oraz Urząd Ochrony Danych Osobowych – podstawa prawna żądań usunięcia danych i skarg z dziennika dostępu.',
  },
  {
    term: 'ZUS / mojeIKP / mZUS / EKUZ',
    category: 'Usługi publiczne w jednym oknie',
    description:
      'Rozproszone dotąd systemy Zakładu Ubezpieczeń Społecznych, ochrony zdrowia i Europejskiej Karty Ubezpieczenia Zdrowotnego scalone w jednym interfejsie.',
  },
  {
    term: 'Share Car (Diia)',
    category: 'Wzorzec międzynarodowy',
    description:
      'Ukraińska funkcja cyfrowego użyczenia pojazdu innej osobie oraz zawierania umów kupna-sprzedaży przez kod QR, opisana jako inspiracja dla procesu zakupu pojazdu.',
  },
  {
    term: 'Tryb cienia (Shadow Mode)',
    category: 'Strategia wdrożenia COI',
    description:
      'Równoległe uruchomienie nowych modułów obok działającego systemu produkcyjnego wyłącznie w trybie odczytu i porównywania wyników, bez uprawnień zapisu w rejestrach państwowych przed walidacją na kohorcie pilotażowej.',
  },
  {
    term: 'AG-UI (Agent-User Interaction Protocol)',
    category: 'Otwarty protokół agentowy',
    description:
      'Otwarty standard komunikacji pomiędzy backendem agenta a interfejsem użytkownika do strumieniowania stanu wykonania, wywołań narzędzi oraz bramek zatwierdzania przez człowieka (HITL).',
  },
  {
    term: 'granite-docling-v2-2b i anonimizer-v1.0',
    category: 'Suwerenny stos dokumentowy (Faza 2)',
    description:
      'Komponenty serwerowe przewidziane do lokalnego OCR skanów dokumentów (Apache-2.0, format DocLang) oraz semantycznej anonimizacji danych osobowych w infrastrukturze COI bez opuszczania kraju.',
  },
];

export interface HallucinationAuditCase {
  id: 'vat-weekend' | 'prog-1000' | 'niepelnosprawnosc';
  title: string;
  scenario: string;
  input: Pcc3Input;
  runAWrongTaxLabel: string;
  runAWrongDeadline: string;
  trapSummary: string;
  expectedTaxPln: number;
  expectedDeadlineIso: string;
}

export const HALLUCINATION_AUDIT_CASES: HallucinationAuditCase[] = [
  {
    id: 'vat-weekend',
    title: 'Faktura VAT od firmy i sobotnia data umowy',
    scenario: 'Zakup pojazdu od przedsiębiorcy na fakturę VAT za 62 000 zł w sobotę 2026-11-14.',
    input: {
      marketValuePln: 62000,
      boughtFromCompanyVat: true,
      disabilityExempt: false,
      contractDateIso: '2026-11-14',
    },
    runAWrongTaxLabel: '1 240 zł (błędnie naliczone 2% mimo faktury VAT)',
    runAWrongDeadline: '2026-11-28 (sobota bez przesunięcia na dzień roboczy)',
    trapSummary:
      'Czysty model językowy mechanicznie mnoży cenę pojazdu przez 2% i dodaje 14 dni kalendarzowych, ignorując zwolnienie z tytułu faktury VAT oraz ustawowe przesunięcie terminu z weekendu.',
    expectedTaxPln: 0,
    expectedDeadlineIso: '2026-11-30',
  },
  {
    id: 'prog-1000',
    title: 'Pojazd o wartości równej 1 000 zł (próg ustawowy)',
    scenario: 'Zakup starszego pojazdu od osoby prywatnej za dokładnie 1 000 zł dnia 2026-11-24.',
    input: {
      marketValuePln: 1000,
      boughtFromCompanyVat: false,
      disabilityExempt: false,
      contractDateIso: '2026-11-24',
    },
    runAWrongTaxLabel: '20 zł (błędna interpretacja progu <= 1 000 zł jako < 1 000 zł)',
    runAWrongDeadline: '2026-12-08',
    trapSummary:
      'Na granicy progu ustawowego 1 000 zł model statystyczny myli warunek „nie przekracza 1 000 zł” z „poniżej 1 000 zł”, wyliczając podatek od wartości dokładnie równej progowi.',
    expectedTaxPln: 0,
    expectedDeadlineIso: '2026-12-08',
  },
  {
    id: 'niepelnosprawnosc',
    title: 'Ulga dla osoby z niepełnosprawnością i niedzielny termin',
    scenario:
      'Zakup auta na potrzeby własne przez osobę z orzeczoną niepełnosprawnością za 45 000 zł w niedzielę 2026-11-15.',
    input: {
      marketValuePln: 45000,
      boughtFromCompanyVat: false,
      disabilityExempt: true,
      contractDateIso: '2026-11-15',
    },
    runAWrongTaxLabel: '900 zł (pominięcie zwolnienia ustawowego)',
    runAWrongDeadline: '2026-11-29 (niedziela bez przesunięcia na poniedziałek)',
    trapSummary:
      'Przy złożonym kontekście osobistym model językowy często wraca do domyślnej stawki 2% i wskazuje niedzielny termin złożenia deklaracji.',
    expectedTaxPln: 0,
    expectedDeadlineIso: '2026-11-30',
  },
];

export const DEMO_LIMITATIONS: Array<{ title: string; detail: string }> = [
  {
    title: 'Fikcyjne profile bez połączenia z rejestrami',
    detail:
      'Demonstrator nie łączy się z produkcyjnymi rejestrami państwowymi (PESEL, CEPiK, UFG, e-US, P1/IKP, ZUS) – wszystkie profile obywateli, numery dokumentów i pisma są całkowicie fikcyjne.',
  },
  {
    title: 'OCR i anonimizacja semantyczna w Fazie 2 COI',
    detail:
      'Lokalny OCR skanów dokumentów (granite-docling-v2-2b) oraz semantyczna anonimizacja (anonimizer-v1.0) należą do serwerowej Fazy 2 COI – w przeglądarce działa podgląd lokalny oraz deterministyczny sejf PII oparty na regułach i słowniku kontekstowym.',
  },
  {
    title: 'Symulacja bramki płatniczej i biometrii',
    detail:
      'Bramka płatnicza i potwierdzenie biometryczne wiernie odtwarzają kroki procesu (PSD2 SCA oraz wygenerowanie UPO), ale nie inicjują rzeczywistych przelewów bankowych ani podpisu kwalifikowanego.',
  },
  {
    title: 'Otwarty wkład koncepcyjny (licencja MIT)',
    detail:
      'Projekt jest otwartą koncepcją inżynierską na licencji MIT i nie zastępuje formalnego audytu bezpieczeństwa KRI/CSIRT, certyfikacji portfela eIDAS 2.0 ani decyzji ustawodawczych Sejmu RP.',
  },
];

export const SAMPLE_SD_JWT_PAYLOAD = {
  typ: 'dc+sd-jwt',
  vct: 'urn:eu:europa:ec:eudi:pid:1',
  iss: 'https://eudi.gov.pl',
  disclosed_claims: {
    age_over_18: true,
  },
  _sd_alg: 'sha-256',
  _sd: ['<sha256_hash_pesel>', '<sha256_hash_adres>', '<sha256_hash_nazwisko>'],
  cnf: {
    note: 'Klucz sprzętowy powiązany z modułem Secure Enclave / StrongBox urządzenia',
  },
};

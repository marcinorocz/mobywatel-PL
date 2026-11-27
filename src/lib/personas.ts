/**
 * Fikcyjne persony demonstracyjne dla prototypu mObywatel-PL.
 *
 * Wszystkie osoby, numery PESEL, dokumenty, pojazdy i pisma są zmyślone
 * i nie pochodzą z żadnego rejestru publicznego ani z paczki mobywatel.ai.
 */

export type PersonaId = 'anna' | 'halina' | 'lukas';

export interface DocumentSummary {
  id: string;
  name: string;
  number: string;
  validUntil: string;
  issuer: string;
  category: 'tozsamosc' | 'prawo_jazdy' | 'eudi' | 'recepta';
  offlineReady: boolean;
  details: Array<{ label: string; value: string }>;
}

export interface PrescriptionItem {
  id: string;
  patientName: string;
  medication: string;
  accessCode: string;
  validUntil: string;
}

export interface RegistryAccessLogEntry {
  id: string;
  date: string;
  entity: string;
  category: 'urzad' | 'zdrowie' | 'bank' | 'podejrzany';
  scope: string;
  legalBasis: string;
  status: 'uzasadnione' | 'do_weryfikacji';
}

export interface VehicleRecord {
  registration: string;
  brandModel: string;
  year: number;
  vin: string;
  ocUntil: string;
  insurer: string;
  inspectionUntil: string;
  mileage: string;
}

export interface OfficialLetter {
  id: string;
  sender: string;
  subject: string;
  receivedDate: string;
  deadlineDate: string;
  bureaucraticText: string;
  plainLanguageSummary: string;
}

export interface PersonaProfile {
  id: PersonaId;
  shortLabel: string;
  fullName: string;
  firstName: string;
  lastName: string;
  age: number;
  birthDate: string;
  city: string;
  address: string;
  email: string;
  phone: string;
  pesel: string | null;
  eudiPid: string;
  citizenship: string;
  roleSummary: string;
  isSeniorDefault: boolean;
  documents: DocumentSummary[];
  prescriptions: PrescriptionItem[];
  vehicles: VehicleRecord[];
  localTaxBill: {
    title: string;
    municipality: string;
    amountPln: number;
    dueDate: string;
    commissionPln: number;
  } | null;
  zusSummary: {
    status: string;
    nextBenefit: string;
    accumulatedCapital: string;
  };
  healthAppointment: {
    specialty: string;
    facility: string;
    availableSlot: string;
  };
  inboxLetters: OfficialLetter[];
  accessLogs: RegistryAccessLogEntry[];
  proxyGrantedToName?: string;
  proxyScope?: string[];
}

/**
 * Oblicza cyfrę kontrolną numeru PESEL na podstawie pierwszych 10 cyfr.
 */
export function computePeselCheckDigit(tenDigits: string): string {
  if (!/^\d{10}$/.test(tenDigits)) {
    throw new Error('Oczekiwano dokładnie 10 cyfr przed wyliczeniem sumy kontrolnej PESEL.');
  }
  const weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  let sum = 0;
  for (let i = 0; i < 10; i += 1) {
    sum += Number(tenDigits[i]) * weights[i];
  }
  const check = (10 - (sum % 10)) % 10;
  return String(check);
}

/**
 * Weryfikuje poprawność strukturalną i matematyczną sumę kontrolną numeru PESEL.
 */
export function isValidPesel(pesel: string): boolean {
  if (!/^\d{11}$/.test(pesel)) {
    return false;
  }
  return computePeselCheckDigit(pesel.slice(0, 10)) === pesel[10];
}

export const PERSONAS: Record<PersonaId, PersonaProfile> = {
  anna: {
    id: 'anna',
    shortLabel: 'Anna (52 l.)',
    fullName: 'Anna Nowak',
    firstName: 'Anna',
    lastName: 'Nowak',
    age: 52,
    birthDate: '18.04.1974',
    city: 'Kraków',
    address: 'ul. Słoneczna 14 m. 8, 30-112 Kraków',
    email: 'anna.nowak@example.com',
    phone: '+48 000 100 001',
    pesel: '74041812326',
    eudiPid: 'PL-49102-AN',
    citizenship: 'Polska',
    roleSummary: 'Kierowca, podatniczka w gminie, pełnomocniczka 84-letniej mamy Haliny',
    isSeniorDefault: false,
    documents: [
      {
        id: 'mdowod-anna',
        name: 'mDowód osobisty',
        number: 'KRA 482910',
        validUntil: '18.04.2032',
        issuer: 'Prezydent Miasta Krakowa',
        category: 'tozsamosc',
        offlineReady: true,
        details: [
          { label: 'Seria i numer', value: 'KRA 482910' },
          { label: 'Data urodzenia', value: '18.04.1974' },
          { label: 'PESEL', value: '74041812326' },
          { label: 'Ochrona na telefonie', value: 'Dostępny bez internetu' },
        ],
      },
      {
        id: 'mpj-anna',
        name: 'mPrawo jazdy',
        number: '04118/19/1261',
        validUntil: '18.04.2034',
        issuer: 'Prezydent Miasta Krakowa',
        category: 'prawo_jazdy',
        offlineReady: true,
        details: [
          { label: 'Kategorie', value: 'B' },
          { label: 'Status uprawnień', value: 'Aktywne (0 punktów karnych)' },
          { label: 'Numer blankietu', value: '04118/19/1261' },
        ],
      },
      {
        id: 'eudi-anna',
        name: 'Europejska karta tożsamości',
        number: 'PL-49102-AN',
        validUntil: '20.12.2026',
        issuer: 'Krajowy węzeł tożsamości',
        category: 'eudi',
        offlineReady: true,
        details: [
          { label: 'Ochrona prywatności', value: 'Przekazywanie tylko wybranych danych' },
          { label: 'Zakres minimalny', value: 'Potwierdzenie pełnoletności (bez PESEL)' },
          { label: 'Zasięg', value: 'Polska oraz wszystkie kraje Unii Europejskiej' },
        ],
      },
    ],
    prescriptions: [
      {
        id: 'rx-anna-1',
        patientName: 'Anna Nowak',
        medication: 'Magne B6 Forte, 60 tabletek',
        accessCode: '6194',
        validUntil: '20.01.2027',
      },
    ],
    vehicles: [
      {
        registration: 'KR 7102M',
        brandModel: 'Toyota Yaris 1.5 Hybrid',
        year: 2020,
        vin: 'VNKKL3D320A314582',
        ocUntil: '14.03.2027',
        insurer: 'Ubezpieczyciel demonstracyjny',
        inspectionUntil: '11.03.2027',
        mileage: '64 320 km',
      },
    ],
    localTaxBill: {
      title: 'Podatek od nieruchomości, IV rata 2026',
      municipality: 'Gmina Miejska Kraków (ePłatności bez prowizji)',
      amountPln: 184,
      dueDate: '30.11.2026',
      commissionPln: 0,
    },
    zusSummary: {
      status: 'Ubezpieczenie aktywne (umowa o pracę)',
      nextBenefit: 'Brak oczekujących wniosków',
      accumulatedCapital: '418 900 zł',
    },
    healthAppointment: {
      specialty: 'Poradnia kardiologiczna (pierwsza wizyta)',
      facility: 'Szpital Specjalistyczny im. Stefana Żeromskiego, Kraków',
      availableSlot: '09.12.2026, godz. 10:20',
    },
    inboxLetters: [
      {
        id: 'pismo-anna-1',
        sender: 'Urząd Miasta Krakowa',
        subject: 'Potwierdzenie włączenia gminy do powszechnych ePłatności',
        receivedDate: '20.11.2026',
        deadlineDate: '30.11.2026',
        bureaucraticText:
          'Zawiadamia się stronę o uruchomieniu bezprowizyjnego kanału regulowania zobowiązań z tytułu podatku od nieruchomości bezpośrednio w aplikacji mObywatel.',
        plainLanguageSummary:
          'Możesz zapłacić 184 zł podatku od mieszkania jednym szybkim przelewem bez prowizji do 30 listopada.',
      },
    ],
    accessLogs: [
      {
        id: 'log-a-1',
        date: '24.11.2026, 09:14',
        entity: 'Centralna Ewidencja Pojazdów',
        category: 'urzad',
        scope: 'Dane pojazdu KR 7102M oraz ważność badania technicznego',
        legalBasis: 'Art. 80c ustawy Prawo o ruchu drogowym',
        status: 'uzasadnione',
      },
      {
        id: 'log-a-2',
        date: '19.11.2026, 16:42',
        entity: 'Centrum e-Zdrowia',
        category: 'zdrowie',
        scope: 'Weryfikacja wystawionej e-recepty nr 6194',
        legalBasis: 'Ustawa o systemie informacji w ochronie zdrowia',
        status: 'uzasadnione',
      },
      {
        id: 'log-a-3',
        date: '12.11.2026, 11:05',
        entity: 'Bank demonstracyjny A',
        category: 'bank',
        scope: 'Sprawdzenie statusu zastrzeżenia numeru PESEL przed aneksem do karty',
        legalBasis: 'Art. 105b Prawa bankowego',
        status: 'uzasadnione',
      },
      {
        id: 'log-a-4',
        date: '04.11.2026, 21:18',
        entity: 'Kancelaria Windykacyjna Delta Sp. z o.o.',
        category: 'podejrzany',
        scope: 'Zapytanie o aktualny adres zameldowania w rejestrze PESEL',
        legalBasis: 'Brak potwierdzonego tytułu wykonawczego w metadanych zapytania',
        status: 'do_weryfikacji',
      },
    ],
  },

  halina: {
    id: 'halina',
    shortLabel: 'Halina (84 l. · senior)',
    fullName: 'Halina Kowalczyk',
    firstName: 'Halina',
    lastName: 'Kowalczyk',
    age: 84,
    birthDate: '05.09.1942',
    city: 'Tarnów',
    address: 'ul. Wałowa 22 m. 4, 33-100 Tarnów',
    email: 'halina.kowalczyk@example.com',
    phone: '+48 000 100 002',
    pesel: '42090531448',
    eudiPid: 'PL-11209-HK',
    citizenship: 'Polska',
    roleSummary: 'Seniorka korzystająca z trybu seniora oraz uniwersalnego pełnomocnictwa rodzinnego',
    isSeniorDefault: true,
    proxyGrantedToName: 'Anna Nowak (córka)',
    proxyScope: ['Pisma z urzędów', 'E-recepty i wizyty lekarskie', 'Sprawy gminne i ubezpieczenia'],
    documents: [
      {
        id: 'mdowod-halina',
        name: 'mDowód osobisty',
        number: 'TRN 901442',
        validUntil: 'Bezterminowo',
        issuer: 'Prezydent Miasta Tarnowa',
        category: 'tozsamosc',
        offlineReady: true,
        details: [
          { label: 'Seria i numer', value: 'TRN 901442' },
          { label: 'Data urodzenia', value: '05.09.1942' },
          { label: 'PESEL', value: '42090531448' },
          { label: 'Pełnomocnik rodzinny', value: 'Anna Nowak (aktywne)' },
        ],
      },
    ],
    prescriptions: [
      {
        id: 'rx-halina-1',
        patientName: 'Halina Kowalczyk',
        medication: 'Bisocard 5 mg, 30 tabletek',
        accessCode: '3841',
        validUntil: '18.12.2026',
      },
      {
        id: 'rx-halina-2',
        patientName: 'Halina Kowalczyk',
        medication: 'Atoris 20 mg, 60 tabletek',
        accessCode: '7920',
        validUntil: '29.12.2026',
      },
    ],
    vehicles: [],
    localTaxBill: null,
    zusSummary: {
      status: 'Świadczenie emerytalne wypłacane co miesiąc',
      nextBenefit: 'Dodatek pielęgnacyjny aktywny automatycznie',
      accumulatedCapital: 'Emerytura w wypłacie',
    },
    healthAppointment: {
      specialty: 'Poradnia kardiologiczna (wizyta kontrolna)',
      facility: 'Szpital Wojewódzki im. św. Łukasza, Tarnów',
      availableSlot: '04.12.2026, godz. 09:15',
    },
    inboxLetters: [
      {
        id: 'pismo-halina-1',
        sender: 'Urząd Miasta Tarnowa – Wydział Świadczeń',
        subject: 'Wezwanie do uzupełnienia oświadczenia w sprawie dodatku ciepłowniczego',
        receivedDate: '21.11.2026',
        deadlineDate: '05.12.2026',
        bureaucraticText:
          'Na podstawie art. 64 par. 2 Kodeksu postępowania administracyjnego wzywa się wnioskodawczynię do przedłożenia w terminie 14 dni od daty doręczenia niniejszego wezwania skorygowanego oświadczenia o źródle ogrzewania lokalu mieszkalnego wpisanym do Centralnej Ewidencji Emisyjności Budynków pod rygorem pozostawienia wniosku o wypłatę świadczenia bez rozpoznania.',
        plainLanguageSummary:
          'Urząd prosi o potwierdzenie do 5 grudnia, czym ogrzewasz mieszkanie w Tarnowie (dane z ewidencji źródeł ogrzewania). Jeśli potwierdzimy to tutaj jednym przyciskiem, otrzymasz dopłatę do ogrzewania i wniosek nie przepadnie.',
      },
    ],
    accessLogs: [
      {
        id: 'log-h-1',
        date: '22.11.2026, 10:02',
        entity: 'Zakład Ubezpieczeń Społecznych',
        category: 'urzad',
        scope: 'Potwierdzenie uprawnienia do świadczenia emerytalnego',
        legalBasis: 'Art. 50 ustawy o systemie ubezpieczeń społecznych',
        status: 'uzasadnione',
      },
      {
        id: 'log-h-2',
        date: '21.11.2026, 08:40',
        entity: 'Urząd Miasta Tarnowa',
        category: 'urzad',
        scope: 'Weryfikacja adresu przy rozpatrywaniu dodatku ciepłowniczego',
        legalBasis: 'Art. 32 i 33 Kodeksu postępowania administracyjnego',
        status: 'uzasadnione',
      },
    ],
  },

  lukas: {
    id: 'lukas',
    shortLabel: 'Lukas (UE · bez PESEL)',
    fullName: 'Lukas Weber',
    firstName: 'Lukas',
    lastName: 'Weber',
    age: 31,
    birthDate: '12.06.1995',
    city: 'Warszawa (pobyt czasowy)',
    address: 'ul. Mokotowska 49 m. 12, 00-542 Warszawa',
    email: 'lukas.weber@example.org',
    phone: '+48 000 100 003',
    pesel: null,
    eudiPid: 'DE-77401-LW',
    citizenship: 'Niemcy (rezydent UE bez numeru PESEL)',
    roleSummary: 'Ekspat z Unii Europejskiej – weryfikacja transgraniczna eIDAS 2.0 bez wymogu PESEL',
    isSeniorDefault: false,
    documents: [
      {
        id: 'eudi-lukas',
        name: 'Europejska karta tożsamości (Niemcy)',
        number: 'DE-77401-LW',
        validUntil: '12.06.2031',
        issuer: 'Niemiecki urząd rejestracji dokumentów',
        category: 'eudi',
        offlineReady: true,
        details: [
          { label: 'Numer identyfikacyjny', value: 'DE-77401-LW' },
          { label: 'Numer PESEL', value: 'Nie wymagany dla mieszkańca Unii Europejskiej' },
          { label: 'Data urodzenia', value: '12.06.1995' },
          { label: 'Weryfikacja w Polsce', value: 'Honorowany w urzędach, bankach i kolejach' },
        ],
      },
      {
        id: 'mpj-lukas',
        name: 'Europejskie mPrawo jazdy (Niemcy)',
        number: 'DE-B-9940218',
        validUntil: '12.06.2035',
        issuer: 'Urząd komunikacji w Berlinie',
        category: 'prawo_jazdy',
        offlineReady: true,
        details: [
          { label: 'Kategorie', value: 'B' },
          { label: 'Rodzaj dokumentu', value: 'Elektroniczne prawo jazdy Unii Europejskiej' },
          { label: 'Status w Polsce', value: 'Ważne bez wymiany blankietu' },
        ],
      },
    ],
    prescriptions: [],
    vehicles: [],
    localTaxBill: null,
    zusSummary: {
      status: 'Konto ubezpieczenia transgranicznego w Unii Europejskiej',
      nextBenefit: 'Europejska Karta Ubezpieczenia Zdrowotnego aktywna w portfelu',
      accumulatedCapital: 'Składki rozliczane transgranicznie',
    },
    healthAppointment: {
      specialty: 'Rejestracja na wizytę podstawowej opieki zdrowotnej',
      facility: 'Przychodnia Śródmieście, Warszawa',
      availableSlot: '27.11.2026, godz. 14:40',
    },
    inboxLetters: [
      {
        id: 'pismo-lukas-1',
        sender: 'Mazowiecki Urząd Wojewódzki',
        subject: 'Potwierdzenie rejestracji pobytu obywatela Unii Europejskiej',
        receivedDate: '18.11.2026',
        deadlineDate: 'Brak wymaganych działań',
        bureaucraticText:
          'Zaświadczenie o zarejestrowaniu pobytu obywatela Unii Europejskiej powiązano z europejskim identyfikatorem tożsamości DE-77401-LW.',
        plainLanguageSummary:
          'Twój pobyt w Polsce jest zarejestrowany na podstawie europejskiego portfela tożsamości – możesz potwierdzać tożsamość i wynająć auto bez polskiego numeru PESEL.',
      },
    ],
    accessLogs: [
      {
        id: 'log-l-1',
        date: '23.11.2026, 13:20',
        entity: 'Wypożyczalnia samochodów – Lotnisko Chopina',
        category: 'bank',
        scope: 'Selektywne sprawdzenie atrybutów: imię oraz kategoria prawa jazdy B',
        legalBasis: 'Zgoda na przekazanie wybranych danych (ukryto adres i identyfikator)',
        status: 'uzasadnione',
      },
    ],
  },
};

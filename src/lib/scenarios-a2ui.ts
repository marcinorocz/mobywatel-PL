/**
 * Deklaratywne karty interfejsu (A2UI), polskie modele na CloudFerro Sherlock
 * oraz deterministyczny router intencji używany w trybie offline i awaryjnym.
 */

import type { PersonaProfile } from './personas';

export type PillarRoute =
  | 'home'
  | 's1-offline'
  | 's2-asystent'
  | 's3-auto-okienko'
  | 's4-senior-pelnomocnik'
  | 's5-prywatnosc-eudi';

export type PolishModelId =
  | 'speakleash/Bielik-11B-v3.0-Instruct'
  | 'CYFRAGOVPL/PLLuM-12B-instruct';

export interface PolishModelOption {
  id: PolishModelId;
  shortName: string;
  fullName: string;
  providerLabel: string;
}

export const POLISH_MODELS: PolishModelOption[] = [
  {
    id: 'speakleash/Bielik-11B-v3.0-Instruct',
    shortName: 'Bielik 11B v3.0',
    fullName: 'speakleash/Bielik-11B-v3.0-Instruct',
    providerLabel: 'CloudFerro Sherlock (UE)',
  },
  {
    id: 'CYFRAGOVPL/PLLuM-12B-instruct',
    shortName: 'PLLuM 12B',
    fullName: 'CYFRAGOVPL/PLLuM-12B-instruct',
    providerLabel: 'CloudFerro Sherlock (UE)',
  },
];

export interface A2UIPlanStep {
  id: string;
  label: string;
  enabled: boolean;
}

export interface A2UIActivityItem {
  registry: string;
  action: string;
  durationMs: number;
  status: 'ok' | 'offline_blocked';
}

export interface A2UIGatePayload {
  title: string;
  legalBasis: string;
  consequence: string;
  rows: Array<{ label: string; value: string }>;
  confirmLabel: string;
}

export interface A2UIErrorRecovery3Part {
  whatFailed: string;
  whyItHappened: string;
  whatToDoNow: string;
  draftSavedLocally: boolean;
}

export interface A2UIResponseBundle {
  intentId: string;
  summaryText: string;
  planSteps: A2UIPlanStep[];
  activities: A2UIActivityItem[];
  gate: A2UIGatePayload | null;
  error3Part: A2UIErrorRecovery3Part | null;
  recommendedPillar: PillarRoute | null;
}

export interface AssistantRouterInput {
  query: string;
  persona: PersonaProfile;
  isOffline: boolean;
  activeProxyMode: boolean;
}

const normalizePl = (text: string): string =>
  text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/**
 * Deterministycznie rozpoznaje intencję obywatela i buduje zestaw kart A2UI.
 * Zapewnia bezawaryjne działanie w trybie offline oraz jako struktura towarzysząca odpowiedzi Bielika/PLLuM.
 */
export function routeAssistantIntent(
  input: AssistantRouterInput
): A2UIResponseBundle {
  const norm = normalizePl(input.query);

  const asksLocalWalletOnly =
    /(pokaz|mdowod|dowod|recept|wiek|18|eudi|offline)/.test(norm) &&
    !/(kup|pcc|auto|samochod|pojazd|rejestrac|kardiolog|wizyt|lekarz|podatek|zus|pismo|doreczen|kto sprawdzal|audyt)/.test(
      norm
    );

  // Scenariusz 1: Brak sieci przy próbie wejścia do żywych rejestrów -> 3-częściowy ekran naprawy błędów.
  if (input.isOffline && !asksLocalWalletOnly) {
    return {
      intentId: 'offline_registry_guard',
      summaryText:
        'Wykryto brak połączenia z rejestrami państwowymi. Twój mDowód, e-recepty i potwierdzenie pełnoletności działają nadal w telefonie, a bieżący szkic sprawy został bezpiecznie zapisany na urządzeniu.',
      planSteps: [
        {
          id: 'step-save',
          label: 'Zapisz stan sprawy na telefonie do późniejszego dokończenia',
          enabled: true,
        },
        {
          id: 'step-offline-docs',
          label: 'Utrzymaj ważność mDowodu i e-recept bez dostępu do sieci',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Dokumenty zapisane w telefonie',
          action: 'Sprawdzenie ważności lokalnych dokumentów',
          durationMs: 14,
          status: 'ok',
        },
        {
          registry: 'Usługi administracji publicznej',
          action: 'Próba połączenia z rejestrem zewnętrznym',
          durationMs: 120,
          status: 'offline_blocked',
        },
      ],
      gate: null,
      error3Part: {
        whatFailed:
          'Nie udało się połączyć z zewnętrznym rejestrem państwowym (rejestrem pojazdów, systemem ubezpieczeń lub skrzynką pism).',
        whyItHappened:
          'Telefon nie ma obecnie dostępu do internetu albo trwa chwilowa przerwa po stronie serwerów centralnych.',
        whatToDoNow:
          'Dokumenty zapisane na telefonie pozostają ważne. Twój wniosek został zapisany lokalnie — po odzyskaniu sieci wznowisz go jednym dotknięciem od tego samego kroku.',
        draftSavedLocally: true,
      },
      recommendedPillar: 's1-offline',
    };
  }

  // Scenariusz 2: Kupno używanego auta między obywatelami / podatek od zakupu / rejestracja.
  if (/(auto|samochod|pojazd|pcc|cepik|rejestrac|umow|kupuj)/.test(norm)) {
    return {
      intentId: 'car_p2p_2027',
      summaryText:
        'Przygotowałem plan zakupu i rejestracji samochodu między obywatelami. Sprawdzę historię pojazdu i ubezpieczenia, obliczę podatek od zakupu samochodu według przepisów i przygotuję umowę na ekranie telefonu.',
      planSteps: [
        {
          id: 'car-1',
          label: 'Odczytaj numer nadwozia i datę pierwszej rejestracji (skan dowodu aparatem)',
          enabled: true,
        },
        {
          id: 'car-2',
          label: 'Zweryfikuj historię przebiegu oraz aktualne ubezpieczenie pojazdu',
          enabled: true,
        },
        {
          id: 'car-3',
          label: 'Oblicz podatek od zakupu samochodu (2%) i przygotuj umowę do podpisu na telefonie',
          enabled: true,
        },
        {
          id: 'car-4',
          label: 'Zamów rejestrację pojazdu z dostawą tablic rejestracyjnych kurierem',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Ochrona danych osobowych',
          action: 'Ukrycie danych kupującego i pojazdu przed wysłaniem zapytania',
          durationMs: 9,
          status: 'ok',
        },
        {
          registry: 'Rejestr pojazdów i ubezpieczeń',
          action: 'Weryfikacja statusu prawnego pojazdu i historii badań technicznych',
          durationMs: 148,
          status: 'ok',
        },
        {
          registry: 'Kalkulator podatku od zakupu',
          action: 'Obliczenie 2% wartości pojazdu i terminu 14 dni',
          durationMs: 4,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Zlecenie sprawdzenia pojazdu i przejście do umowy',
        legalBasis:
          'Art. 78 ustawy Prawo o ruchu drogowym oraz ustawa o podatku od czynności cywilnoprawnych',
        consequence:
          'Otwiera pełny kreator zakupu pojazdu z zapisem postępu na wypadek przerwania sesji.',
        rows: [
          { label: 'Wnioskodawca', value: input.persona.fullName },
          { label: 'Obliczanie podatku', value: 'Wyliczenie ustawowe na podstawie przepisów' },
          { label: 'Podpis stron', value: 'Potwierdzenie na telefonach obu stron' },
        ],
        confirmLabel: 'Otwórz proces zakupu pojazdu',
      },
      error3Part: null,
      recommendedPillar: 's3-auto-okienko',
    };
  }

  // Scenariusz 3: Mama / senior / pełnomocnictwo / e-Doręczenia / e-recepty.
  if (/(mama|halin|senior|pelnomoc|upowazn|pismo|doreczen|recept)/.test(norm)) {
    const isProxy = input.activeProxyMode || input.persona.id === 'halina';
    return {
      intentId: 'family_proxy_senior',
      summaryText: isProxy
        ? 'Działasz w kontekście Haliny Kowalczyk (84 lata). W skrzynce pism urzędowych czeka pismo o dodatku ciepłowniczym z terminem do 5 grudnia oraz dwie aktywne e-recepty.'
        : 'Możesz obsłużyć sprawy swojej mamy, Haliny Kowalczyk, przez uniwersalne pełnomocnictwo rodzinne bez składania wniosków papierowych ani odrębnego logowania.',
      planSteps: [
        {
          id: 'prox-1',
          label: 'Sprawdź zakres uniwersalnego pełnomocnictwa rodzinnego',
          enabled: true,
        },
        {
          id: 'prox-2',
          label: 'Pobierz pismo ze skrzynki urzędowej i uprość jego treść na prosty język',
          enabled: true,
        },
        {
          id: 'prox-3',
          label: 'Przygotuj odpowiedź do urzędu z potwierdzeniem na telefonie',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Rejestr pełnomocnictw rodzinnych',
          action: 'Weryfikacja ważności upoważnienia córki, Anny',
          durationMs: 36,
          status: 'ok',
        },
        {
          registry: 'Skrzynka pism (Urząd Miasta Tarnowa)',
          action: 'Pobranie i ukrycie danych wrażliwych wezwania przed uproszczeniem',
          durationMs: 112,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Wysłanie potwierdzenia źródła ogrzewania w imieniu Haliny Kowalczyk',
        legalBasis:
          'Art. 64 par. 2 Kodeksu postępowania administracyjnego — uniwersalne pełnomocnictwo rodzinne',
        consequence:
          'Wniosek o dodatek ciepłowniczy zostanie uzupełniony w terminie, a pełnomocnik i senior zobaczą wpis w historii.',
        rows: [
          { label: 'Mocodawczyni', value: 'Halina Kowalczyk (84 lata)' },
          { label: 'Pełnomocnik', value: 'Anna Nowak (córka)' },
          { label: 'Odwołanie', value: 'Natychmiastowe, jednym przyciskiem' },
        ],
        confirmLabel: 'Potwierdź i otwórz tryb pełnomocnika',
      },
      error3Part: null,
      recommendedPillar: 's4-senior-pelnomocnik',
    };
  }

  // Scenariusz 4: Jedno okienko — kardiolog, podatki gminne, ubezpieczenia.
  if (/(kardiolog|lekarz|wizyt|zdrow|podatek|gmin|platnos|zus|emeryt)/.test(norm)) {
    return {
      intentId: 'one_window_services',
      summaryText:
        'Wszystkie sprawy urzędowe i zdrowotne załatwisz w jednej aplikacji, bez instalowania osobnych programów. Wskazałem najwcześniejszy termin u kardiologa, podatek gminny bez prowizji oraz stan składek emerytalnych.',
      planSteps: [
        {
          id: 'one-1',
          label: 'Sprawdź wolne terminy w poradni kardiologicznej',
          enabled: true,
        },
        {
          id: 'one-2',
          label: 'Pobierz saldo podatków lokalnych (0 zł prowizji)',
          enabled: true,
        },
        {
          id: 'one-3',
          label: 'Zweryfikuj status ubezpieczenia społecznego bez kodów z komputera',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Centralna e-Rejestracja (ochrona zdrowia)',
          action: 'Odczyt najbliższego terminu bez ponownego logowania',
          durationMs: 94,
          status: 'ok',
        },
        {
          registry: 'System płatności gminnych',
          action: 'Pobranie zobowiązania 184 zł (prowizja 0 zł)',
          durationMs: 68,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Rezerwacja wizyty lub opłata podatku gminnego',
        legalBasis: 'Zintegrowane usługi publiczne (zasada jednego okienka)',
        consequence:
          'Zatwierdzenie rezerwuje termin w poradni kardiologicznej lub realizuje bezprowizyjną płatność szybkim przelewem.',
        rows: [
          { label: 'Pacjent / podatnik', value: input.persona.fullName },
          { label: 'Termin kardiologiczny', value: input.persona.healthAppointment.availableSlot },
          {
            label: 'Podatek lokalny',
            value: input.persona.localTaxBill
              ? `${input.persona.localTaxBill.amountPln} zł (0 zł prowizji)`
              : 'Brak zaległości',
          },
        ],
        confirmLabel: 'Przejdź do jednego okienka',
      },
      error3Part: null,
      recommendedPillar: 's3-auto-okienko',
    };
  }

  // Scenariusz 5: Prywatność, kto sprawdzał dane, ochrona danych, rezydent bez PESEL.
  if (/(kto|sprawdzal|rodo|uodo|prywatn|eudi|wiek|wyciek|ekspat|windyk)/.test(norm)) {
    return {
      intentId: 'privacy_data_tracker',
      summaryText:
        'W Twoim dzienniku dostępu do danych widoczne są ostatnie zapytania z urzędów, placówek zdrowia i banków. Dla podmiotu windykacyjnego z 4 listopada możesz od razu wysłać żądanie usunięcia danych lub zawiadomić Urząd Ochrony Danych Osobowych.',
      planSteps: [
        {
          id: 'priv-1',
          label: 'Pokaż pełny wykaz zapytań do rejestrów (historia dostępów do danych)',
          enabled: true,
        },
        {
          id: 'priv-2',
          label: 'Przygotuj kartę potwierdzającą wiek lub uprawnienia bez ujawniania numeru PESEL',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Dziennik dostępu do danych',
          action: 'Odczyt historii zapytań urzędów i podmiotów prywatnych',
          durationMs: 42,
          status: 'ok',
        },
        {
          registry: 'Ochrona przekazywanych danych',
          action: 'Weryfikacja minimalnego zakresu informacji na telefonie',
          durationMs: 18,
          status: 'ok',
        },
      ],
      gate: null,
      error3Part: null,
      recommendedPillar: 's5-prywatnosc-eudi',
    };
  }

  // Domyślna odpowiedź z podglądem portfela na urządzeniu (działa także bez dostępu do sieci).
  return {
    intentId: 'wallet_overview',
    summaryText:
      input.isOffline
        ? `Jesteś poza zasięgiem sieci jako ${input.persona.fullName}. Dokumenty w portfelu pozostają ważne bezpośrednio na Twoim urządzeniu. Zapytaj na przykład o mDowód, zakup auta, pismo mamy lub kto sprawdzał Twoje dane.`
        : `Witaj, ${input.persona.firstName}. Twoje dane osobowe zostały automatycznie ukryte przed wysłaniem zapytania. Możesz zapytać o zakup samochodu i podatek, pismo mamy z urzędu, termin do kardiologa albo historię zapytań o Twoje dane.`,
    planSteps: [
      {
        id: 'def-1',
        label: 'Zweryfikuj status dokumentów oraz ważność uprawnień w telefonie',
        enabled: true,
      },
      {
        id: 'def-2',
        label: 'Dobierz odpowiedni proces bez opuszczania jednej aplikacji',
        enabled: true,
      },
    ],
    activities: [
      {
        registry: 'Ochrona danych osobowych',
        action: 'Ukryto dane identyfikujące obywatela przed wysłaniem zapytania',
        durationMs: 7,
        status: 'ok',
      },
    ],
    gate: null,
    error3Part: null,
    recommendedPillar: input.isOffline ? 's1-offline' : null,
  };
}

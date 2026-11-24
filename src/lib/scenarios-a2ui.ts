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
        'Wykryto brak połączenia z rejestrami państwowymi. Twój mDowód, e-recepty i potwierdzenie wieku 18+ działają nadal w trybie lokalnym, a bieżący szkic sprawy został bezpiecznie zapisany na urządzeniu.',
      planSteps: [
        {
          id: 'step-save',
          label: 'Zapisz lokalny stan sprawy do trwałego wznowienia',
          enabled: true,
        },
        {
          id: 'step-offline-docs',
          label: 'Utrzymaj lokalną ważność mDowodu i e-recept',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Lokalny sejf certyfikatów (SD-JWT)',
          action: 'Weryfikacja klucza sprzętowego offline',
          durationMs: 14,
          status: 'ok',
        },
        {
          registry: 'Szyna usług państwowych (COI)',
          action: 'Próba odpytania żywego rejestru',
          durationMs: 120,
          status: 'offline_blocked',
        },
      ],
      gate: null,
      error3Part: {
        whatFailed:
          'Nie udało się połączyć z zewnętrznym rejestrem państwowym (CEPiK / ZUS / e-Doręczenia).',
        whyItHappened:
          'Urządzenie pracuje obecnie w symulowanym trybie offline lub trwa chwilowa przerwa po stronie serwerów centralnych.',
        whatToDoNow:
          'Dokumenty zapisane na telefonie pozostają ważne. Twój wniosek został zapisany lokalnie — po odzyskaniu sieci wznowisz go jednym dotknięciem od tego samego kroku.',
        draftSavedLocally: true,
      },
      recommendedPillar: 's1-offline',
    };
  }

  // Scenariusz 2: Kupno używanego auta między obywatelami / PCC-3 / rejestracja 2027.
  if (/(auto|samochod|pojazd|pcc|cepik|rejestrac|umow|kupuj)/.test(norm)) {
    return {
      intentId: 'car_p2p_2027',
      summaryText:
        'Przygotowałem plan zakupu i rejestracji samochodu między obywatelami. Sprawdzę historię pojazdu w CEPiK oraz UFG, obliczę podatek PCC-3 w module deterministycznym i przygotuję umowę przez kod QR.',
      planSteps: [
        {
          id: 'car-1',
          label: 'Odczytaj numer VIN i datę pierwszej rejestracji (skan dowodu aparatem)',
          enabled: true,
        },
        {
          id: 'car-2',
          label: 'Zweryfikuj historię przebiegu w CEPiK oraz polisę OC w UFG',
          enabled: true,
        },
        {
          id: 'car-3',
          label: 'Oblicz podatek PCC-3 (2%) poza modelem językowym i wygeneruj umowę w formie kodu QR',
          enabled: true,
        },
        {
          id: 'car-4',
          label: 'Zamów rejestrację pojazdu z dostawą tablic rejestracyjnych kurierem (standard 2027)',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Sejf danych osobowych',
          action: 'Anonimizacja danych kupującego i pojazdu przed modelem językowym',
          durationMs: 9,
          status: 'ok',
        },
        {
          registry: 'CEPiK + UFG (symulacja)',
          action: 'Weryfikacja statusu prawnego pojazdu i historii badań technicznych',
          durationMs: 148,
          status: 'ok',
        },
        {
          registry: 'Kalkulator podatku PCC-3',
          action: 'Deterministyczne obliczenie 2% wartości i terminu 14 dni',
          durationMs: 4,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Zlecenie sprawdzenia pojazdu i przejście do umowy QR',
        legalBasis: 'Art. 78 ustawy Prawo o ruchu drogowym oraz ustawa o podatku od czynności cywilnoprawnych (PCC)',
        consequence:
          'Otwiera pełny kreator zakupu pojazdu z zapisem postępu na wypadek przerwania sesji.',
        rows: [
          { label: 'Wnioskodawca', value: input.persona.fullName },
          { label: 'Obliczanie podatku', value: 'Moduł deterministyczny poza AI' },
          { label: 'Podpis stron', value: 'Potwierdzenie biometryczne obu stron' },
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
        ? 'Działasz w kontekście Haliny Kowalczyk (84 lata). W skrzynce e-Doręczeń czeka pismo o dodatku ciepłowniczym z terminem do 5 grudnia oraz dwie aktywne e-recepty.'
        : 'Możesz obsłużyć sprawy swojej mamy, Haliny Kowalczyk, przez uniwersalne pełnomocnictwo rodzinne bez korzystania z papierowego formularza OPO-1 ani odrębnego logowania.',
      planSteps: [
        {
          id: 'prox-1',
          label: 'Sprawdź zakres uniwersalnego pełnomocnictwa rodzinnego',
          enabled: true,
        },
        {
          id: 'prox-2',
          label: 'Pobierz pismo z e-Doręczeń i uprość urzędniczy język',
          enabled: true,
        },
        {
          id: 'prox-3',
          label: 'Przygotuj odpowiedź do urzędu z potwierdzeniem biometrycznym',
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
          registry: 'Skrzynka e-Doręczeń (Urząd Miasta Tarnowa)',
          action: 'Pobranie i zanonimizowanie treści wezwania przed uproszczeniem',
          durationMs: 112,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Wysłanie potwierdzenia wpisu CEEB w imieniu Haliny Kowalczyk',
        legalBasis: 'Art. 64 par. 2 KPA — uniwersalne pełnomocnictwo rodzinne',
        consequence:
          'Wniosek o dodatek ciepłowniczy zostanie uzupełniony w terminie, a pełnomocnik i senior zobaczą wpis w historii.',
        rows: [
          { label: 'Mocodawczyni', value: 'Halina Kowalczyk (84 l.)' },
          { label: 'Pełnomocnik', value: 'Anna Nowak (córka)' },
          { label: 'Odwołanie', value: 'Natychmiastowe, jednym przyciskiem' },
        ],
        confirmLabel: 'Potwierdź i otwórz tryb pełnomocnika',
      },
      error3Part: null,
      recommendedPillar: 's4-senior-pelnomocnik',
    };
  }

  // Scenariusz 4: Jedno okienko — kardiolog, podatki gminne, ZUS.
  if (/(kardiolog|lekarz|wizyt|zdrow|podatek|gmin|platnos|zus|emeryt)/.test(norm)) {
    return {
      intentId: 'one_window_services',
      summaryText:
        'Wszystkie sprawy resortowe załatwisz bez instalowania mojeIKP, mZUS czy e-Urzędu Skarbowego. Wskazałem najwcześniejszy termin u kardiologa, podatek gminny bez prowizji oraz stan składek ZUS.',
      planSteps: [
        {
          id: 'one-1',
          label: 'Sprawdź wolne terminy w Centralnej e-Rejestracji (kardiologia)',
          enabled: true,
        },
        {
          id: 'one-2',
          label: 'Pobierz saldo podatków lokalnych z powszechnych ePłatności (0 zł prowizji)',
          enabled: true,
        },
        {
          id: 'one-3',
          label: 'Zweryfikuj status ubezpieczenia w ZUS bez kodu parowania z komputera',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Centralna e-Rejestracja (Centrum e-Zdrowia)',
          action: 'Odczyt najbliższego terminu bez ponownego logowania',
          durationMs: 94,
          status: 'ok',
        },
        {
          registry: 'System powszechnych ePłatności gminnych',
          action: 'Pobranie zobowiązania 184 zł (prowizja 0 zł)',
          durationMs: 68,
          status: 'ok',
        },
      ],
      gate: {
        title: 'Rezerwacja wizyty lub opłata podatku gminnego',
        legalBasis: 'Zintegrowane API usług publicznych (zasada jednego okienka)',
        consequence:
          'Zatwierdzenie rezerwuje termin w poradni kardiologicznej lub realizuje bezprowizyjną płatność BLIK.',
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

  // Scenariusz 5: Prywatność, kto sprawdzał dane, RODO, EUDI, rezydent UE.
  if (/(kto|sprawdzal|rodo|uodo|prywatn|eudi|wiek|wyciek|ekspat|windyk)/.test(norm)) {
    return {
      intentId: 'privacy_data_tracker',
      summaryText:
        'W Twoim dzienniku dostępu do danych widoczne są ostatnie zapytania z urzędów, placówek zdrowia i banków. Dla podmiotu windykacyjnego z 4 listopada możesz od razu wysłać żądanie z art. 17 RODO lub zawiadomić UODO.',
      planSteps: [
        {
          id: 'priv-1',
          label: 'Pokaż pełny wykaz zapytań do rejestrów (polski dziennik dostępu do danych)',
          enabled: true,
        },
        {
          id: 'priv-2',
          label: 'Przygotuj selektywne poświadczenie EUDI SD-JWT bez PESEL',
          enabled: true,
        },
      ],
      activities: [
        {
          registry: 'Polski dziennik dostępu do danych',
          action: 'Odczyt historii zapytań urzędów i podmiotów prywatnych',
          durationMs: 42,
          status: 'ok',
        },
        {
          registry: 'Moduł EUDI (SD-JWT)',
          action: 'Weryfikacja konfiguracji atrybutów minimalnych',
          durationMs: 18,
          status: 'ok',
        },
      ],
      gate: null,
      error3Part: null,
      recommendedPillar: 's5-prywatnosc-eudi',
    };
  }

  // Domyślna odpowiedź z podglądem lokalnego portfela (działa także w trybie offline).
  return {
    intentId: 'wallet_overview',
    summaryText:
      input.isOffline
        ? `Jesteś w trybie offline jako ${input.persona.fullName}. Dokumenty w portfelu są aktywne dzięki lokalnemu sejfowi kluczy SD-JWT. Zapytaj na przykład o mDowód, zakup auta, pismo mamy lub kto sprawdzał Twoje dane.`
        : `Witaj, ${input.persona.firstName}. Twoje dane osobowe przed wysłaniem do modelu językowego zostały zamaskowane w sejfie danych osobowych. Możesz zapytać o zakup auta i PCC-3, pismo mamy z e-Doręczeń, termin do kardiologa albo historię zapytań o Twoje dane.`,
    planSteps: [
      {
        id: 'def-1',
        label: 'Zweryfikuj lokalny status dokumentów i poświadczeń EUDI',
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
        registry: 'Sejf danych osobowych',
        action: 'Zanonimizowano kontekst obywatela przed przetwarzaniem',
        durationMs: 7,
        status: 'ok',
      },
    ],
    gate: null,
    error3Part: null,
    recommendedPillar: input.isOffline ? 's1-offline' : null,
  };
}

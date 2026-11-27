import {
  AlertTriangle,
  Camera,
  Car,
  CheckCircle2,
  CreditCard,
  HeartPulse,
  Landmark,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PersonaProfile } from '../../lib/personas';
import { calculatePCC3 } from '../../lib/tax-engine';
import { PaymentGatewaySheet, type PaymentReceipt } from './PaymentGatewaySheet';

interface AutoAndOneWindowViewProps {
  persona: PersonaProfile;
  isOffline: boolean;
}

const CAR_STORAGE_KEY = 'mobywatel_pl_car_p2p_state';

export function AutoAndOneWindowView({
  persona,
  isOffline,
}: AutoAndOneWindowViewProps) {
  const [subTab, setSubTab] = useState<'auto' | 'okienko'>('auto');

  // Stan procesu kupna-sprzedaży auta 2027 (z trwałym wznawianiem w localStorage).
  const [carStep, setCarStep] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(CAR_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { carStep?: number };
        if (typeof parsed.carStep === 'number') {
          return parsed.carStep;
        }
      }
    } catch {
      // Ignorujemy brak localStorage.
    }
    return 1;
  });
  const [selectedCarMode, setSelectedCarMode] = useState<'podejrzane' | 'zweryfikowane'>(
    'zweryfikowane'
  );
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [marketValuePln, setMarketValuePln] = useState(62000);
  const [boughtFromCompanyVat, setBoughtFromCompanyVat] = useState(false);
  const [disabilityExempt, setDisabilityExempt] = useState(false);
  const [contractAgreed, setContractAgreed] = useState(false);
  const [contractError, setContractError] = useState<string | null>(null);
  const [showPccGateway, setShowPccGateway] = useState(false);
  const [pccReceipt, setPccReceipt] = useState<PaymentReceipt | null>(null);
  const [pccExemptRef, setPccExemptRef] = useState<string | null>(null);
  const [pccPaid, setPccPaid] = useState(false);
  const [courierOrdered, setCourierOrdered] = useState(false);
  const [sharedToFamily, setSharedToFamily] = useState<string | null>(null);

  // Stan Jednego Okienka (zdrowie, podatki gminne, ubezpieczenia społeczne).
  const [cardioBooked, setCardioBooked] = useState(false);
  const [showTaxGateway, setShowTaxGateway] = useState(false);
  const [taxReceipt, setTaxReceipt] = useState<PaymentReceipt | null>(null);
  const [taxPaid, setTaxPaid] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CAR_STORAGE_KEY, JSON.stringify({ carStep }));
    } catch {
      // Ignorujemy błąd zapisu.
    }
  }, [carStep]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCameraScan = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Brak dostępu do aparatu w tym środowisku – użyj przycisku przykładowego skanu poniżej.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError(
        'Nie udzielono zgody na aparat lub brak kamery – kliknij przykładowy skan dowodu rejestracyjnego.'
      );
    }
  };

  const pccResult = calculatePCC3({
    marketValuePln,
    boughtFromCompanyVat,
    disabilityExempt,
    contractDateIso: '2026-11-24',
  });

  return (
    <div className="space-y-4">
      {/* Przełącznik podwidoków Filaru 3 */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setSubTab('auto')}
          className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${
            subTab === 'auto'
              ? 'bg-[#991B1B] text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          Zakup auta 2027
        </button>
        <button
          type="button"
          onClick={() => setSubTab('okienko')}
          className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${
            subTab === 'okienko'
              ? 'bg-[#991B1B] text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          Jedno okienko (3 usługi)
        </button>
      </div>

      {subTab === 'auto' ? (
        <div className="space-y-3">
          {/* Pasek postępu i wznawiania */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-[#991B1B]">
                Krok {carStep} / 5 (zapis trwały aktywny)
              </span>
              {carStep > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setCarStep(1);
                    setContractAgreed(false);
                    setContractError(null);
                    setShowPccGateway(false);
                    setPccReceipt(null);
                    setPccExemptRef(null);
                    setPccPaid(false);
                    setCourierOrdered(false);
                    setSharedToFamily(null);
                  }}
                  className="text-[11px] font-medium text-slate-600 underline"
                >
                  Zacznij od nowa
                </button>
              )}
            </div>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={`h-1.5 rounded-full ${
                    n <= carStep ? 'bg-[#991B1B]' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {carStep === 1 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  1. Skan dowodu rejestracyjnego aparatem
                </h2>
              </div>
              <p className="text-xs text-slate-700">
                Zeskanuj dowód rejestracyjny kupowanego samochodu, aby pobrać numer nadwozia, numer
                rejestracyjny oraz datę pierwszej rejestracji bez ręcznego przepisywania.
              </p>

              {cameraActive && (
                <div className="space-y-2">
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="h-36 w-full rounded-lg border border-slate-300 bg-slate-950 object-cover"
                  />
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="w-full rounded-lg border border-slate-300 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    Zatrzymaj kamerę
                  </button>
                </div>
              )}

              {cameraError && (
                <p className="rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900">{cameraError}</p>
              )}

              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => void startCameraScan()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Uruchom aparat urządzenia</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setCarStep(2);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                >
                  <span>Użyj przykładowego skanu dowodu rejestracyjnego</span>
                </button>
              </div>
            </div>
          )}

          {carStep === 2 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  2. Sprawdzenie historii pojazdu i ubezpieczenia
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCarMode('podejrzane')}
                  className={`rounded-lg border p-2 text-left text-xs ${
                    selectedCarMode === 'podejrzane'
                      ? 'border-amber-500 bg-amber-50 font-bold text-amber-950'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  Auto z anomalią przebiegu
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCarMode('zweryfikowane')}
                  className={`rounded-lg border p-2 text-left text-xs ${
                    selectedCarMode === 'zweryfikowane'
                      ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-950'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  Skoda Octavia KR 8N412
                </button>
              </div>

              {selectedCarMode === 'podejrzane' ? (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-amber-950">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <span>Ostrzeżenie z rejestru pojazdów: możliwa ingerencja w licznik</span>
                  </div>
                  <p className="text-slate-800">Audi A4 · numer nadwozia WAUZZZ8K9FA091244</p>
                  <p className="text-amber-950">
                    Badanie techniczne 2025: <strong>148 200 km</strong> – badanie 2026:{' '}
                    <strong>119 400 km</strong> (spadek o 28 800 km).
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-950">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Pojazd zweryfikowany: Skoda Octavia 1.5 TSI (2022)</span>
                  </div>
                  <p className="text-slate-800">
                    Numer rejestracyjny: <strong>KR 8N412</strong> · przebieg spójny:{' '}
                    <strong>68 410 km</strong>
                  </p>
                  <p className="text-slate-700">
                    Ubezpieczenie komunikacyjne w towarzystwie demonstracyjnym ważne do 18.08.2027 · brak zgłoszeń
                    kradzieży i szkód całkowitych.
                  </p>
                </div>
              )}

              <button
                type="button"
                disabled={isOffline || selectedCarMode === 'podejrzane'}
                onClick={() => setCarStep(3)}
                className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
              >
                {isOffline
                  ? 'Brak sieci – zapisano stan, przejdź po połączeniu'
                  : selectedCarMode === 'podejrzane'
                    ? 'Wybierz zweryfikowany pojazd (Skoda Octavia), aby przejść do umowy'
                    : 'Przejdź do umowy między obywatelami'}
              </button>
            </div>
          )}

          {carStep === 3 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  3. Umowa kupna-sprzedaży w telefonie
                </h2>
              </div>
              <p className="text-xs text-slate-700">
                Obie strony podpisują umowę na swoich telefonach po zeskanowaniu kodu na ekranie, bez
                drukowania papieru.
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Kupująca</span>
                  <strong className="text-slate-900">{persona.fullName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sprzedający</span>
                  <strong className="text-slate-900">Tomasz Zieliński (zweryfikowany)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pojazd</span>
                  <strong className="text-slate-900">Skoda Octavia KR 8N412</strong>
                </div>
                <label className="block border-t border-slate-200 pt-2">
                  <span className="text-slate-600">Cena sprzedaży z umowy (zł)</span>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={marketValuePln}
                    onChange={(e) => setMarketValuePln(Math.max(1000, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900"
                  />
                </label>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5">
                <svg
                  viewBox="0 0 64 64"
                  className="h-14 w-14 shrink-0 text-slate-900"
                  role="img"
                  aria-label="Kod do zeskanowania przez sprzedającego"
                >
                  <rect x="4" y="4" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="10" y="10" width="8" height="8" fill="currentColor" />
                  <rect x="40" y="4" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="46" y="10" width="8" height="8" fill="currentColor" />
                  <rect x="4" y="40" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="10" y="46" width="8" height="8" fill="currentColor" />
                  <rect x="30" y="10" width="5" height="5" fill="currentColor" />
                  <rect x="30" y="22" width="5" height="10" fill="currentColor" />
                  <rect x="14" y="30" width="12" height="5" fill="currentColor" />
                  <rect x="34" y="34" width="10" height="6" fill="currentColor" />
                  <rect x="48" y="32" width="10" height="6" fill="currentColor" />
                  <rect x="32" y="46" width="8" height="12" fill="currentColor" />
                  <rect x="46" y="46" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="4" />
                </svg>
                <div className="text-[11px] leading-snug text-slate-600">
                  <strong className="block text-slate-900">
                    Kod do zeskanowania przez sprzedającego
                  </strong>
                  <span>
                    Sprzedający skanuje ten kod w swoim telefonie, aby jednocześnie złożyć podpis
                    pod ceną {marketValuePln.toLocaleString('pl-PL')} zł.
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] leading-snug text-slate-800">
                <input
                  type="checkbox"
                  checked={contractAgreed}
                  onChange={(e) => {
                    setContractAgreed(e.target.checked);
                    if (e.target.checked) setContractError(null);
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#991B1B]"
                />
                <span>
                  Potwierdzam zgodność danych pojazdu, ceny sprzedaży oraz zapoznanie się ze skutkami
                  prawnymi zawarcia umowy.
                </span>
              </label>

              {contractError && (
                <p className="rounded-lg bg-red-50 px-2.5 py-2 text-[11px] font-medium text-red-800">
                  {contractError}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!contractAgreed) {
                    setContractError(
                      'Zaznacz powyższe potwierdzenie przed podpisaniem umowy i przejściem do podatku.'
                    );
                    return;
                  }
                  setContractError(null);
                  setCarStep(4);
                }}
                className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
              >
                Podpisz umowę i oblicz podatek
              </button>
            </div>
          )}

          {carStep === 4 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  4. Obliczenie podatku od zakupu pojazdu
                </h2>
              </div>

              <div className="space-y-2 text-xs">
                <label className="block">
                  <span className="font-medium text-slate-700">Wartość rynkowa z umowy (zł)</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={marketValuePln}
                    onChange={(e) => setMarketValuePln(Number(e.target.value) || 0)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-slate-900"
                  />
                </label>

                <label className="flex items-center gap-2 text-slate-800">
                  <input
                    type="checkbox"
                    checked={boughtFromCompanyVat}
                    onChange={(e) => setBoughtFromCompanyVat(e.target.checked)}
                    className="accent-[#991B1B]"
                  />
                  <span>Zakup od firmy na fakturę (zwolnienie z podatku)</span>
                </label>

                <label className="flex items-center gap-2 text-slate-800">
                  <input
                    type="checkbox"
                    checked={disabilityExempt}
                    onChange={(e) => setDisabilityExempt(e.target.checked)}
                    className="accent-[#991B1B]"
                  />
                  <span>Zwolnienie dla osoby z niepełnosprawnością</span>
                </label>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-700">
                    Podatek od zakupu pojazdu ({pccResult.ratePercent}%)
                  </span>
                  <strong className="font-mono text-base text-[#1E3A8A]">
                    {pccResult.taxPln.toLocaleString('pl-PL')} zł
                  </strong>
                </div>
                <div className="flex justify-between text-[11px] text-slate-700">
                  <span>Ustawowy termin 14 dni</span>
                  <strong className="font-mono">{pccResult.deadlineIso}</strong>
                </div>
                <p className="text-[11px] text-slate-700">{pccResult.reason}</p>
              </div>

              {!pccPaid ? (
                pccResult.exempt ? (
                  <button
                    type="button"
                    onClick={() => {
                      const code = `ZWOL/2026/${Math.floor(1000 + Math.random() * 9000)}`;
                      setPccExemptRef(code);
                      setPccPaid(true);
                      setCarStep(5);
                    }}
                    className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                  >
                    Złóż zgłoszenie zwolnienia (0 zł)
                  </button>
                ) : showPccGateway ? (
                  <PaymentGatewaySheet
                    title="Podatek od zakupu samochodu"
                    recipientName="Urząd Skarbowy w Krakowie (rachunek podatkowy)"
                    recipientAccount="00 0000 0000 0000 0000 0000 0001 (rachunek demonstracyjny)"
                    amountPln={pccResult.taxPln}
                    onCancel={() => setShowPccGateway(false)}
                    onSuccess={(receipt) => {
                      setPccReceipt(receipt);
                      setPccPaid(true);
                      setShowPccGateway(false);
                      setCarStep(5);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPccGateway(true)}
                    className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                  >
                    Przejdź do bramki płatności ({pccResult.taxPln.toLocaleString('pl-PL')} zł bez prowizji)
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setCarStep(5)}
                  className="w-full rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white"
                >
                  Przejdź do kroku 5
                </button>
              )}
            </div>
          )}

          {carStep === 5 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  5. Rejestracja pojazdu i cyfrowe użyczenie
                </h2>
              </div>

              {pccPaid && (
                <div className="rounded-lg bg-emerald-50 p-2.5 text-xs font-medium text-emerald-900 space-y-0.5">
                  <p>
                    Deklaracja podatkowa rozliczona (kwota: {pccResult.taxPln.toLocaleString('pl-PL')} zł, prowizja: 0 zł).
                  </p>
                  {pccReceipt ? (
                    <p className="text-[11px] text-emerald-800">
                      Urzędowe potwierdzenie odbioru: <strong>{pccReceipt.referenceNumber}</strong>{' '}
                      · {pccReceipt.timestamp}
                    </p>
                  ) : pccExemptRef ? (
                    <p className="text-[11px] text-emerald-800">
                      Numer potwierdzenia zwolnienia: <strong>{pccExemptRef}</strong>
                    </p>
                  ) : null}
                </div>
              )}

              {!courierOrdered ? (
                <button
                  type="button"
                  onClick={() => setCourierOrdered(true)}
                  className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
                >
                  Zamów rejestrację i dostawę tablic kurierem
                </button>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-950">
                  <strong>Zlecono rejestrację nr 2027/8142:</strong> tymczasowy dowód rejestracyjny
                  jest już w portfelu, a tablice dotrą kurierem w 48 godzin.
                </div>
              )}

              <div className="border-t border-slate-200 pt-2.5 space-y-2">
                <p className="text-xs font-bold text-slate-900">
                  Cyfrowe użyczenie pojazdu
                </p>
                <div className="flex flex-wrap gap-2">
                  {['7 dni dla członka rodziny', '30 dni dla współmałżonka'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSharedToFamily(opt)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-[#1E3A8A]"
                    >
                      Przekaż na {opt}
                    </button>
                  ))}
                </div>
                {sharedToFamily && (
                  <p className="rounded-lg bg-blue-50 p-2 text-xs text-[#1E3A8A]">
                    Karta pojazdu została cyfrowo udostępniona ({sharedToFamily}).
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Jedno okienko: likwidacja rozbicia na mojeIKP, mZUS, e-US i barierę 139 gmin */
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900">
                Centralna e-Rejestracja
              </h2>
            </div>
            <p className="text-xs text-slate-700">
              {persona.healthAppointment.specialty} · {persona.healthAppointment.facility}
            </p>
            <p className="font-mono text-xs font-semibold text-[#1E3A8A]">
              Wolny termin: {persona.healthAppointment.availableSlot}
            </p>
            {!cardioBooked ? (
              <button
                type="button"
                disabled={isOffline}
                onClick={() => setCardioBooked(true)}
                className="w-full rounded-xl bg-[#991B1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
              >
                Zarezerwuj wizytę bez ponownego logowania
              </button>
            ) : (
              <p className="rounded-lg bg-emerald-50 p-2 text-xs font-semibold text-emerald-900">
                Wizyta zarezerwowana na {persona.healthAppointment.availableSlot}.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900">
                ePłatności gminne
              </h2>
            </div>
            {persona.localTaxBill ? (
              <>
                <p className="text-xs text-slate-700">
                  {persona.localTaxBill.title} · {persona.localTaxBill.municipality}
                </p>
                <p className="font-mono text-xs font-bold text-slate-900">
                  Do zapłaty: {persona.localTaxBill.amountPln} zł (prowizja: 0 zł, termin:{' '}
                  {persona.localTaxBill.dueDate})
                </p>
                {!taxPaid ? (
                  showTaxGateway ? (
                    <PaymentGatewaySheet
                      title="Podatek od nieruchomości · opłata gminna"
                      recipientName="Gmina Miejska Kraków (rachunek budżetowy)"
                      recipientAccount="00 0000 0000 0000 0000 0000 0002 (rachunek demonstracyjny)"
                      amountPln={persona.localTaxBill.amountPln}
                      onCancel={() => setShowTaxGateway(false)}
                      onSuccess={(receipt) => {
                        setTaxReceipt(receipt);
                        setTaxPaid(true);
                        setShowTaxGateway(false);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      disabled={isOffline}
                      onClick={() => setShowTaxGateway(true)}
                      className="w-full rounded-xl bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
                    >
                      Przejdź do bramki płatności ({persona.localTaxBill.amountPln} zł)
                    </button>
                  )
                ) : (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900 space-y-0.5">
                    <p>Podatek gminny opłacony bez prowizji. Potwierdzenie w skrzynce doręczeń.</p>
                    {taxReceipt && (
                      <p className="text-[11px] font-normal text-emerald-800">
                        Numer potwierdzenia: <strong>{taxReceipt.referenceNumber}</strong> ·{' '}
                        {taxReceipt.methodLabel} · {taxReceipt.timestamp}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-600">
                Brak zaległych opłat gminnych dla wybranej osoby (możesz przełączyć na Annę Nowak,
                aby przetestować płatność 184 zł).
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5 text-xs">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Twoje konto ubezpieczeń społecznych
            </h2>
            <p className="text-slate-700">
              <strong>Status: </strong>
              {persona.zusSummary.status}
            </p>
            <p className="text-slate-700">
              <strong>Kapitał / świadczenia: </strong>
              {persona.zusSummary.accumulatedCapital} ({persona.zusSummary.nextBenefit})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

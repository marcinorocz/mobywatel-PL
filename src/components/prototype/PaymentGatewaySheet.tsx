import { useState } from 'react';
import { Building2, CheckCircle2, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';

export interface PaymentReceipt {
  referenceNumber: string;
  methodLabel: string;
  amountPln: number;
  recipientName: string;
  recipientAccount: string;
  timestamp: string;
}

interface PaymentGatewaySheetProps {
  title: string;
  recipientName: string;
  recipientAccount: string;
  amountPln: number;
  onSuccess: (receipt: PaymentReceipt) => void;
  onCancel: () => void;
}

type GatewayStep = 'metoda' | 'autoryzacja' | 'potwierdzenie';
type MethodKind = 'kod' | 'przelew';

const DEMO_BANKS = [
  { id: 'bank-a', name: 'Twój bank A (aplikacja mobilna)' },
  { id: 'bank-b', name: 'Twój bank B (bankowość internetowa)' },
  { id: 'bank-c', name: 'Twój bank C (bank spółdzielczy)' },
  { id: 'bank-d', name: 'Twój bank D (konto osobiste)' },
] as const;

function buildReferenceNumber(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `POTW/2026/${randomDigits}`;
}

export function PaymentGatewaySheet({
  title,
  recipientName,
  recipientAccount,
  amountPln,
  onSuccess,
  onCancel,
}: PaymentGatewaySheetProps) {
  const [step, setStep] = useState<GatewayStep>('metoda');
  const [method, setMethod] = useState<MethodKind>('kod');
  const [sixDigitCode, setSixDigitCode] = useState('482916');
  const [selectedBankId, setSelectedBankId] = useState<string>('bank-a');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);

  const selectedBankName =
    DEMO_BANKS.find((b) => b.id === selectedBankId)?.name ?? DEMO_BANKS[0].name;

  const activeMethodLabel =
    method === 'kod'
      ? 'Kod 6-cyfrowy z aplikacji banku (symulacja)'
      : `Szybki przelew z banku (${selectedBankName})`;

  function handleContinueToAuth() {
    if (method === 'kod') {
      const cleaned = sixDigitCode.replace(/\s+/g, '');
      if (!/^\d{6}$/.test(cleaned)) {
        setCodeError('Wpisz dokładnie 6 cyfr z aplikacji swojego banku.');
        return;
      }
      setSixDigitCode(cleaned);
    }
    setCodeError(null);
    setStep('autoryzacja');
  }

  function handleAuthorizePayment() {
    const now = new Date().toLocaleString('pl-PL');
    const generated: PaymentReceipt = {
      referenceNumber: buildReferenceNumber(),
      methodLabel: activeMethodLabel,
      amountPln,
      recipientName,
      recipientAccount,
      timestamp: now,
    };
    setReceipt(generated);
    setStep('potwierdzenie');
  }

  return (
    <div
      className="rounded-xl border-2 border-[#1E3A8A] bg-white p-3.5 shadow-sm space-y-3"
      role="region"
      aria-label="Bezpieczna bramka płatności publicznych"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-start gap-2">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Bezpieczna płatność bez prowizji
            </h3>
            <p className="text-[11px] text-slate-600">{title}</p>
          </div>
        </div>
        {step !== 'potwierdzenie' && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Zamknij bramkę płatności"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1">
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Odbiorca</span>
          <strong className="text-right text-slate-900">{recipientName}</strong>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Rachunek</span>
          <span className="font-mono text-[11px] text-slate-700">{recipientAccount}</span>
        </div>
        <div className="flex justify-between gap-2 border-t border-slate-200 pt-1">
          <span className="text-slate-600">Kwota do zapłaty (prowizja 0 zł)</span>
          <strong className="text-sm text-[#1E3A8A]">
            {amountPln.toLocaleString('pl-PL')} zł
          </strong>
        </div>
        <p className="text-[10px] text-slate-500">
          Symulacja demonstracyjna – nie wykonano prawdziwego przelewu bankowego.
        </p>
      </div>

      {step === 'metoda' && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-900">1. Wybierz sposób płatności</p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMethod('kod');
                setCodeError(null);
              }}
              className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                method === 'kod'
                  ? 'border-[#1E3A8A] bg-blue-50/70 text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="mb-1 h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
              <div className="font-semibold">Kod 6-cyfrowy</div>
              <div className="text-[10px] text-slate-500">Z aplikacji banku</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setMethod('przelew');
                setCodeError(null);
              }}
              className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                method === 'przelew'
                  ? 'border-[#1E3A8A] bg-blue-50/70 text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Building2 className="mb-1 h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
              <div className="font-semibold">Szybki przelew</div>
              <div className="text-[10px] text-slate-500">Logowanie do banku</div>
            </button>
          </div>

          {method === 'kod' ? (
            <div className="space-y-1.5">
              <label
                htmlFor="gateway-six-digit-code"
                className="block text-[11px] font-medium text-slate-700"
              >
                Wpisz kod 6-cyfrowy z aplikacji banku
              </label>
              <input
                id="gateway-six-digit-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={sixDigitCode}
                onChange={(e) => {
                  setSixDigitCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6));
                  if (codeError) setCodeError(null);
                }}
                placeholder="np. 482916"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-mono text-sm font-semibold tracking-widest text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
              />
              {codeError && <p className="text-[11px] font-medium text-red-700">{codeError}</p>}
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-slate-700">Wybierz swój bank</p>
              <div className="grid grid-cols-2 gap-1.5">
                {DEMO_BANKS.map((bank) => (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => setSelectedBankId(bank.id)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium ${
                      selectedBankId === bank.id
                        ? 'border-[#1E3A8A] bg-blue-50 font-semibold text-[#1E3A8A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {bank.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Anuluj
            </button>
            <button
              type="button"
              onClick={handleContinueToAuth}
              className="flex-1 rounded-xl bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900"
            >
              Przejdź do potwierdzenia
            </button>
          </div>
        </div>
      )}

      {step === 'autoryzacja' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>2. Potwierdzenie płatności w aplikacji banku</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              Sprawdź szczegóły zlecenia i potwierdź transakcję kodem bezpieczeństwa lub biometrią w
              aplikacji swojego banku.
            </p>
            <p className="text-[11px] font-medium text-slate-600">
              Wybrana metoda: <span className="text-slate-900">{activeMethodLabel}</span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep('metoda')}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Wróć do wyboru metody
            </button>
            <button
              type="button"
              onClick={handleAuthorizePayment}
              className="flex-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Zatwierdź płatność w banku
            </button>
          </div>
        </div>
      )}

      {step === 'potwierdzenie' && receipt && (
        <div className="space-y-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>3. Płatność zaksięgowana · urzędowe potwierdzenie odbioru</span>
            </div>
            <div className="space-y-1 text-[11px] text-emerald-950">
              <div className="flex justify-between gap-2">
                <span className="text-emerald-800">Numer potwierdzenia</span>
                <strong className="font-mono">{receipt.referenceNumber}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-emerald-800">Data i godzina</span>
                <strong>{receipt.timestamp}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-emerald-800">Sposób płatności</span>
                <span className="text-right font-medium">{receipt.methodLabel}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-emerald-800">Zapłacono</span>
                <strong>{receipt.amountPln.toLocaleString('pl-PL')} zł (bez prowizji)</strong>
              </div>
              <p className="pt-1 text-[10px] text-emerald-800">
                Symulacja demonstracyjna – nie wykonano prawdziwego przelewu bankowego.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSuccess(receipt)}
            className="w-full rounded-xl bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900"
          >
            Zakończ i wróć do sprawy
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useAuth } from '@/features/auth/AuthContext';
import { useUiStore } from '@/stores/uiStore';
import { formatRupees } from '@/lib/money';
import { topupAction } from './actions';

const PAYMENT_METHODS = [
  { id: 'phonepe', name: 'PhonePe', detail: 'UPI app', mark: 'Pe', markClass: 'bg-purple-700 text-white' },
  { id: 'google_pay', name: 'Google Pay', detail: 'UPI app', mark: 'G', markClass: 'bg-white text-blue-700' },
  { id: 'paytm', name: 'Paytm', detail: 'UPI app', mark: 'paytm', markClass: 'bg-sky-100 text-sky-700' },
  { id: 'bhim_upi', name: 'BHIM UPI', detail: 'Any UPI app', mark: 'UPI', markClass: 'bg-green-light text-green-deep' },
  { id: 'card', name: 'Debit / credit card', detail: 'Visa, Mastercard, RuPay', mark: '•••', markClass: 'bg-cream-dark text-gray-700' },
  { id: 'netbanking', name: 'Net banking', detail: 'Choose your bank', mark: '₹', markClass: 'bg-cream-dark text-green-deep' },
];

export default function PaymentCheckout({ amount }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const addToast = useUiStore((state) => state.addToast);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const selectedProvider = PAYMENT_METHODS.find((method) => method.id === selectedMethod);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    if (!selectedProvider) {
      setError('Choose a payment method to continue.');
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.set('amount', String(amount));
      formData.set('paymentMethod', selectedProvider.id);
      const result = await topupAction(null, formData);

      if (!result.success) {
        setError(result.error || 'The demo checkout could not be completed.');
        return;
      }

      addToast(`Demo top-up via ${selectedProvider.name} complete. ${formatRupees(amount)} added to your wallet.`, 'success');
      await Promise.all([
        refreshUser(),
        queryClient.invalidateQueries({ queryKey: ['wallet'] }),
      ]);
      router.replace('/dashboard/wallet');
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/dashboard/wallet" className="inline-flex text-sm font-semibold text-green-deep hover:underline">
        ← Back to wallet
      </Link>

      <header className="dw-page-heading">
        <span className="dw-eyebrow">Wallet checkout</span>
        <h1>Choose how to pay</h1>
        <p>Select a payment option for your wallet top-up of {formatRupees(amount)}.</p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,.8fr)]">
        <form onSubmit={handleSubmit}>
          <Card className="p-5 sm:p-6">
            <fieldset>
              <legend className="font-serif text-xl font-semibold text-gray-900">Payment method</legend>
              <p className="mt-1 text-sm text-gray-600">Pick an app or another demo payment option.</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`flex min-w-0 cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors sm:p-4 ${
                        isSelected
                          ? 'border-green-mid bg-green-light/50 ring-2 ring-green-mid/20'
                          : 'border-gray-200 bg-white hover:border-green-mid/60'
                      }`}
                    >
                      <input
                        className="h-4 w-4 shrink-0 accent-green-deep"
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={isSelected}
                        onChange={() => setSelectedMethod(method.id)}
                      />
                      <span className={`grid h-10 w-12 shrink-0 place-items-center rounded-xl text-xs font-bold ${method.markClass}`}>
                        {method.mark}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-gray-900">{method.name}</span>
                        <span className="mt-0.5 block text-xs text-gray-500">{method.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-red-soft bg-red-light p-3 text-sm text-red-soft">
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              variant="primary"
              disabled={isPending || !selectedProvider}
              className="mt-6 w-full"
            >
              {isPending ? 'Completing demo checkout…' : selectedProvider ? `Complete demo top-up with ${selectedProvider.name}` : 'Choose a payment option'}
            </Button>
          </Card>
        </form>

        <Card className="p-5 sm:p-6">
          <span className="dw-eyebrow">Order summary</span>
          <div className="mt-5 flex items-center justify-between gap-3 border-b border-gray-200 pb-4 text-sm">
            <span className="text-gray-600">Wallet top-up</span>
            <span className="font-semibold text-gray-900">{formatRupees(amount)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 pt-4">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="font-serif text-2xl font-bold text-green-deep">{formatRupees(amount)}</span>
          </div>
          <p className="mt-5 rounded-xl border border-gray-200 bg-cream-dark p-3 text-xs leading-5 text-gray-700">
            Demo checkout only. No UPI app, bank, or card is contacted and no real payment is charged. Completing this demo adds the selected amount to the sample wallet balance.
          </p>
          <p className="mt-3 text-xs leading-5 text-gray-500">
            Live payments require a configured payment provider and verified payment confirmation.
          </p>
        </Card>
      </div>
    </div>
  );
}

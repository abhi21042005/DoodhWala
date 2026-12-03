'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { topupSchema } from '@/lib/schemas';

const PRESET_AMOUNTS = [500, 1000, 2000, 5000];

export default function TopUpForm() {
  const router = useRouter();
  const [amount, setAmount] = useState('1000');
  const [error, setError] = useState('');

  const handleSelectPreset = (value) => {
    setAmount(String(value));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const parsed = topupSchema.safeParse({ amount: Number(amount) });
    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message || 'Enter a valid top-up amount.');
      return;
    }

    router.push(`/dashboard/wallet/payment?amount=${encodeURIComponent(parsed.data.amount)}`);
  };

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="mb-1 font-serif text-lg font-bold text-gray-900">
        Add Money to Wallet
      </h2>
      <p className="mb-4 text-xs text-gray-600">
        Choose an amount, then select a payment method on the next page. Demo checkout only; no real payment is charged.
      </p>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-soft bg-red-light p-3 text-sm text-red-soft">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Quick Select Amount
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                aria-pressed={amount === String(preset)}
                className={`rounded-lg border px-2 py-2 font-mono text-xs font-bold transition-colors ${
                  amount === String(preset)
                    ? 'border-green-deep bg-green-deep text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-cream-dark'
                }`}
              >
                ₹{preset}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Custom Amount (₹)"
          id="amount"
          type="number"
          min="100"
          max="10000"
          step="50"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setError('');
          }}
          placeholder="Enter amount between 100 and 10,000"
          error={error}
          required
        />

        <Button type="submit" size="lg" variant="primary" className="mt-2 w-full">
          Pay ₹{amount || 0}
        </Button>
      </form>
    </Card>
  );
}

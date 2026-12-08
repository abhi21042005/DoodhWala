'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import PostalCodeLookup from '@/components/PostalCodeLookup';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import { createDairyProductOrderAction } from './actions';

const productName = (category) => category === 'GHEE' ? 'Ghee' : 'Paneer';

export default function ProductOrderForm({ options, minDate, defaultAddress, initialOptionId }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [optionId, setOptionId] = useState(
    options.some((option) => option.id === initialOptionId) ? initialOptionId : options[0]?.id || ''
  );
  const [quantity, setQuantity] = useState('1');
  const [deliveryDate, setDeliveryDate] = useState(minDate);
  const [address, setAddress] = useState(defaultAddress || '');
  const [postalLocation, setPostalLocation] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const selectedOption = options.find((option) => option.id === optionId);
  const total = (selectedOption?.price || 0) * Number(quantity || 0);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.currentTarget);
    if (!postalLocation?.serviceable) {
      setError('Find and select a delivery PIN before continuing to payment.');
      return;
    }
    formData.set('pinCode', postalLocation.pinCode);
    if (postalLocation) {
      const locality = `${postalLocation.postOffice}, ${postalLocation.district}, ${postalLocation.state} · PIN ${postalLocation.pinCode}`;
      const fullAddress = `${address.trim()}\n${locality}`.trim();
      if (fullAddress.length > 250) {
        setError('Please shorten the street address so it fits with the postal location.');
        return;
      }
      formData.set('address', fullAddress);
    }

    startTransition(async () => {
      const result = await createDairyProductOrderAction(formData);
      if (!result.success) {
        setError(result.error || 'Could not place your order.');
        addToast(result.error || 'Could not place your order.', 'error');
        return;
      }

      setNote('');
      router.push(`/dashboard/wallet/payment?orderId=${encodeURIComponent(result.orderId)}`);
    });
  };

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold font-serif text-gray-900">Place a ghee or paneer order</h2>
      <p className="mt-1 mb-5 text-xs text-gray-600">
        Choose a dairy-listed pack, verify your delivery PIN, and continue to checkout.
      </p>

      {error && <div role="alert" className="mb-4 rounded-lg border border-red-soft bg-red-light p-3 text-sm text-red-soft">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="dairyOptionId" className="block text-sm font-medium text-gray-700">Product and pack</label>
          <select
            id="dairyOptionId"
            name="optionId"
            value={optionId}
            onChange={(event) => setOptionId(event.target.value)}
            className="dw-input w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            required
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.displayName || productName(option.category)} · {option.packLabel} — {formatRupees(option.price)} each
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Number of packs" id="quantity" name="quantity" type="number" min="1" max="20" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
          <Input label="Delivery date" id="deliveryDate" name="deliveryDate" type="date" min={minDate} value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} required />
        </div>

        <PostalCodeLookup id="dairy-order-pin" onLocationResolved={setPostalLocation} />
        <input type="hidden" name="pinCode" value={postalLocation?.pinCode || ''} />
        <Input label="House / flat, street, and landmark" id="dairyAddress" name="address" value={address} onChange={(event) => setAddress(event.target.value)} required maxLength={250} />
        {postalLocation && <p className="-mt-2 text-xs text-gray-500">The post office, district, state, and PIN will be included with this delivery address.</p>}
        <Input label="Delivery note (optional)" id="dairyNote" name="note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Gate code or delivery instructions" maxLength={300} />

        <div className="flex flex-col justify-between gap-3 rounded-lg bg-cream-dark p-3 sm:flex-row sm:items-center">
          <span className="text-xs text-gray-600">{selectedOption ? `${selectedOption.displayName || productName(selectedOption.category)} · ${selectedOption.packLabel}` : 'Select a product'} × {quantity || 0}</span>
          <span className="font-mono font-bold text-green-deep">Estimated total: {formatRupees(total)}</span>
        </div>

        <p className="text-[11px] text-gray-500">Book at least one day ahead. Changes are available before 10:00 PM IST on the previous day.</p>
        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? 'Preparing checkout…' : 'Continue to payment'}
        </Button>
      </form>
    </Card>
  );
}


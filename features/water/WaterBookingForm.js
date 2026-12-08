'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import PostalCodeLookup from '@/components/PostalCodeLookup';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import { createWaterOrderAction } from './actions';

export default function WaterBookingForm({ options, minDate, defaultAddress }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [optionId, setOptionId] = useState(options[0]?.id || '');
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
      const result = await createWaterOrderAction(formData);
      if (!result.success) {
        setError(result.error || 'Could not create the booking.');
        addToast(result.error || 'Could not create the booking.', 'error');
        return;
      }

      setNote('');
      addToast('Water delivery booked. The dairy will confirm your order.', 'success');
      router.refresh();
    });
  };

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold font-serif text-gray-900">Book drinking water</h2>
      <p className="text-xs text-gray-600 mt-1 mb-5">
        Choose a container size, quantity, and delivery date. Orders are confirmed by the dairy.
      </p>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-light border border-red-soft text-sm text-red-soft">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="waterOptionId" className="block text-sm font-medium text-gray-700">
            Container size
          </label>
          <select
            id="waterOptionId"
            name="waterOptionId"
            value={optionId}
            onChange={(event) => setOptionId(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-green-mid focus:ring-green-mid"
            required
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.sizeLabel} — {formatRupees(option.price)} each
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Number of containers"
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            max="20"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            required
          />
          <Input
            label="Delivery date"
            id="deliveryDate"
            name="deliveryDate"
            type="date"
            min={minDate}
            value={deliveryDate}
            onChange={(event) => setDeliveryDate(event.target.value)}
            required
          />
        </div>

        <PostalCodeLookup id="water-order-pin" onLocationResolved={setPostalLocation} />

        <Input
          label="House / flat, street, and landmark"
          id="waterAddress"
          name="address"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          required
          maxLength={250}
        />
        {postalLocation && <p className="-mt-2 text-xs text-gray-500">The post office, district, state, and PIN will be included with this delivery address.</p>}

        <Input
          label="Delivery note (optional)"
          id="waterNote"
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Gate code or delivery instructions"
          maxLength={300}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-cream-dark p-3">
          <span className="text-xs text-gray-600">
            {selectedOption?.sizeLabel || 'Select a size'} × {quantity || 0}
          </span>
          <span className="font-mono font-bold text-green-deep">Estimated total: {formatRupees(total)}</span>
        </div>

        <p className="text-[11px] text-gray-500">
          Book at least one day ahead. Changes are available before 10:00 PM IST on the previous day.
        </p>

        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? 'Submitting booking…' : 'Book water delivery'}
        </Button>
      </form>
    </Card>
  );
}

'use client';

import { useRef, useState } from 'react';

function toPlace(lookup, office) {
  if (!lookup || !office) return null;
  return {
    pinCode: lookup.pinCode,
    postOffice: office.name,
    district: office.district,
    state: office.state,
    deliveryStatus: office.deliveryStatus,
    serviceable: lookup.serviceable,
    serviceabilityChecked: lookup.serviceabilityChecked,
    serviceAreaName: lookup.serviceAreaName,
  };
}

export default function PostalCodeLookup({ onLocationResolved, id = 'postal-code' }) {
  const [pinCode, setPinCode] = useState('');
  const [lookup, setLookup] = useState(null);
  const [selectedOfficeIndex, setSelectedOfficeIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  async function findLocation(code, currentRequestId) {
    if (!/^\d{6}$/.test(code)) return;

    setLoading(true);
    setLookup(null);
    onLocationResolved?.(null);

    try {
      const response = await fetch(`/api/serviceability?pin=${encodeURIComponent(code)}`);
      const data = await response.json();
      if (currentRequestId !== requestId.current) return;

      if (!response.ok || !data.valid || !data.postOffices?.length) {
        setLookup({ error: data.error || 'No postal location was found for this PIN code.' });
        return;
      }

      const firstDeliveryOffice = data.postOffices.findIndex(
        (office) => office.deliveryStatus?.toLowerCase() === 'delivery'
      );
      const officeIndex = firstDeliveryOffice >= 0 ? firstDeliveryOffice : 0;
      setLookup(data);
      setSelectedOfficeIndex(officeIndex);
      onLocationResolved?.(toPlace(data, data.postOffices[officeIndex]));
    } catch {
      if (currentRequestId === requestId.current) {
        setLookup({ error: 'Location lookup is temporarily unavailable. Please try again.' });
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }

  function handlePinChange(event) {
    const nextPin = event.target.value.replace(/\D/g, '').slice(0, 6);
    setPinCode(nextPin);
    setLookup(null);
    setLoading(false);
    requestId.current += 1;
    onLocationResolved?.(null);

    if (nextPin.length === 6) {
      findLocation(nextPin, requestId.current);
    }
  }

  function handleOfficeChange(event) {
    const officeIndex = Number(event.target.value);
    setSelectedOfficeIndex(officeIndex);
    onLocationResolved?.(toPlace(lookup, lookup.postOffices[officeIndex]));
  }

  const selectedOffice = lookup?.postOffices?.[selectedOfficeIndex];

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">PIN code</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          className="dw-input min-w-0 flex-1"
          inputMode="numeric"
          autoComplete="postal-code"
          pattern="[0-9]{6}"
          maxLength={6}
          value={pinCode}
          onChange={handlePinChange}
          placeholder="Enter six-digit PIN"
          aria-describedby={`${id}-help`}
        />
        <button
          type="button"
          className="dw-button dw-button-secondary whitespace-nowrap"
          onClick={() => {
            requestId.current += 1;
            findLocation(pinCode, requestId.current);
          }}
          disabled={loading || pinCode.length !== 6}
        >
          {loading ? 'Finding place…' : 'Find place'}
        </button>
      </div>
      <p id={`${id}-help`} className="text-xs text-gray-500">
        We’ll identify the post office, district, and state when you enter all six digits.
      </p>

      {lookup?.error && (
        <p className="rounded-lg border border-red-soft bg-red-light p-3 text-sm text-red-soft" role="status">
          {lookup.error}
        </p>
      )}

      {lookup?.valid && selectedOffice && (
        <div className="rounded-xl border border-green-light bg-green-light/40 p-3 text-sm" role="status">
          {lookup.postOffices.length > 1 && (
            <label className="mb-2 block text-xs font-semibold text-gray-700" htmlFor={`${id}-post-office`}>
              Choose your post office
              <select
                id={`${id}-post-office`}
                className="dw-input mt-1 w-full"
                value={selectedOfficeIndex}
                onChange={handleOfficeChange}
              >
                {lookup.postOffices.map((office, index) => (
                  <option key={`${office.name}-${index}`} value={index}>
                    {office.name}{office.deliveryStatus ? ` · ${office.deliveryStatus}` : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="font-semibold text-green-deep">{selectedOffice.name}</p>
          <p className="text-gray-700">
            {selectedOffice.district}, {selectedOffice.state} · PIN {lookup.pinCode}
          </p>
          {lookup.serviceabilityChecked ? (
            lookup.serviceable ? (
              <p className="mt-2 text-green-deep">DoodhWala delivery is enabled for this PIN{lookup.serviceAreaName ? ` (${lookup.serviceAreaName})` : ''}.</p>
            ) : (
              <p className="mt-2 text-amber-800">This is a valid postal location, but DoodhWala has not enabled delivery here yet.</p>
            )
          ) : (
            <p className="mt-2 text-gray-600">Location found. Delivery coverage could not be checked right now.</p>
          )}
        </div>
      )}
    </div>
  );
}


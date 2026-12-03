'use client';

import { useState } from 'react';

export default function ServiceabilityChecker() {
  const [pin, setPin] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function check(event) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch(`/api/serviceability?pin=${encodeURIComponent(pin)}`);
      const data = await response.json();
      setResult({ ...data, status: response.status });
    } catch {
      setResult({ error: 'Could not check right now. Try again shortly.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="dw-workspace-panel mx-auto max-w-3xl p-5 sm:p-7" aria-labelledby="serviceability-title">
      <div className="dw-eyebrow">Local delivery areas</div>
      <h2 id="serviceability-title" className="mt-2 font-serif text-2xl text-gray-900 sm:text-3xl">Check your PIN code</h2>
      <p className="mt-2 text-sm text-gray-600">The dairy team maintains the list of PIN codes where delivery is currently available.</p>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={check}>
        <label className="sr-only" htmlFor="service-pin">Six-digit PIN code</label>
        <input className="dw-input flex-1" id="service-pin" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" minLength="6" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter six-digit PIN" required />
        <button className="dw-button dw-button-primary" disabled={loading || pin.length !== 6}>{loading ? 'Checking…' : 'Check availability'}</button>
      </form>
      {result && <p className={`mt-3 text-sm ${result.serviceable ? 'text-green-deep' : 'text-gray-600'}`} role="status">{result.serviceable ? `Delivery is available in ${result.areaName}.` : result.error || 'This PIN code is not currently listed. Contact the dairy to ask about new areas.'}</p>}
    </section>
  );
}

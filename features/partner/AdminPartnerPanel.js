'use client';

import { useState } from 'react';
import { assignDeliveryAction, createDeliveryPartnerAction } from '@/features/partner/actions';

export default function AdminPartnerPanel({ partners, deliveries }) {
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);

  async function createPartner(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    const result = await createDeliveryPartnerAction(new FormData(form));
    setMessage(result.success ? `Delivery partner created (${result.partnerId}). Share the login details securely with that person.` : result.error);
    if (result.success) form.reset();
    setWorking(false);
  }

  async function assign(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    const result = await assignDeliveryAction(new FormData(form));
    setMessage(result.success ? 'Delivery added to the partner route.' : result.error);
    setWorking(false);
  }

  return (
    <div className="space-y-6">
      <section className="dw-workspace-panel p-5 sm:p-6"><h2 className="font-serif text-2xl text-gray-900">Add a delivery partner</h2><p className="mt-1 text-sm text-gray-600">The account receives access only to deliveries explicitly assigned by an administrator.</p>
        <form onSubmit={createPartner} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="dw-field">Full name<input className="dw-input" name="name" required minLength="2" maxLength="100" /></label>
          <label className="dw-field">Phone<input className="dw-input" name="phone" inputMode="numeric" pattern="[6-9][0-9]{9}" required /></label>
          <label className="dw-field">Email<input className="dw-input" name="email" type="email" required /></label>
          <label className="dw-field">Delivery area<input className="dw-input" name="area" required minLength="2" maxLength="100" /></label>
          <label className="dw-field sm:col-span-2">Temporary password<input className="dw-input" name="password" type="password" minLength="8" maxLength="100" autoComplete="new-password" required /><span className="text-xs text-gray-500">Share the temporary password directly and ask the partner to change it after the first sign-in.</span></label>
          <button className="dw-button dw-button-primary sm:col-span-2" disabled={working}>Create partner account</button>
        </form>
      </section>

      <section className="dw-workspace-panel p-5 sm:p-6"><h2 className="font-serif text-2xl text-gray-900">Assign a prepared delivery</h2>
        {deliveries.length === 0 || partners.length === 0 ? <p className="mt-2 text-sm text-gray-600">Prepare today’s route and create a partner account before assigning stops.</p> : <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={assign}>
          <label className="dw-field">Scheduled stop<select className="dw-input" name="deliveryId" required defaultValue=""><option value="" disabled>Select a delivery</option>{deliveries.map((delivery) => <option key={delivery.id} value={delivery.id}>{delivery.date.toISOString().slice(0, 10)} · {delivery.subscription.user.name} · {delivery.litres} L · {delivery.subscription.user.area || 'Area not set'}</option>)}</select></label>
          <label className="dw-field">Delivery partner<select className="dw-input" name="driverId" required defaultValue=""><option value="" disabled>Select a partner</option>{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.name} · {partner.area}</option>)}</select></label>
          <button className="dw-button dw-button-primary" disabled={working}>Assign stop</button>
        </form>}
      </section>

      {message && <p className="text-sm text-gray-700" role="status">{message}</p>}

      <section className="space-y-3"><h2 className="font-serif text-2xl text-gray-900">Delivery partner accounts</h2>{partners.length === 0 ? <div className="dw-empty-state">No delivery partner accounts have been created.</div> : partners.map((partner) => <article className="dw-workspace-panel flex flex-wrap justify-between gap-3 p-4" key={partner.id}><div><h3 className="font-semibold text-gray-900">{partner.name}</h3><p className="text-sm text-gray-600">{partner.area} · {partner.phone}</p></div><span className="text-xs font-medium text-gray-500">{partner._count.deliveryAssignments} assigned stops</span></article>)}</section>
    </div>
  );
}

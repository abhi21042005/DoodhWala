'use client';

import { useState } from 'react';
import {
  createServiceAreaAction,
  toggleServiceAreaAction,
  updateBottleReturnStatusAction,
  updateSupportTicketStatusAction,
} from '@/features/customer-services/actions';

export function AdminSupportQueue({ tickets }) {
  const [message, setMessage] = useState('');
  async function change(ticketId, status) {
    const result = await updateSupportTicketStatusAction(ticketId, status);
    setMessage(result.success ? 'Ticket updated.' : result.error);
  }
  return <section className="space-y-4">{message && <p role="status" className="text-sm text-gray-600">{message}</p>}{tickets.length === 0 ? <div className="dw-empty-state">There are no support requests.</div> : tickets.map((ticket) => <article key={ticket.id} className="dw-workspace-panel grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-start"><div><p className="text-xs text-gray-500">{ticket.user.name} · {ticket.user.phone} · {ticket.createdAt.toISOString().slice(0, 10)}</p><h2 className="mt-1 font-semibold text-gray-900">{ticket.subject}</h2><p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{ticket.message}</p></div><select className="dw-input !min-h-9" value={ticket.status} onChange={(event) => change(ticket.id, event.target.value)} aria-label={`Status for ${ticket.subject}`}>{['OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => <option key={status}>{status}</option>)}</select></article>)}</section>;
}

export function AdminBottleQueue({ returns }) {
  const [message, setMessage] = useState('');
  async function change(returnId, status) {
    const result = await updateBottleReturnStatusAction(returnId, status);
    setMessage(result.success ? 'Bottle return updated.' : result.error);
  }
  return <section className="space-y-4">{message && <p role="status" className="text-sm text-gray-600">{message}</p>}{returns.length === 0 ? <div className="dw-empty-state">There are no bottle collection requests.</div> : returns.map((item) => <article key={item.id} className="dw-workspace-panel grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center"><div><h2 className="font-semibold text-gray-900">{item.bottleCount} bottles · {item.user.name}</h2><p className="text-sm text-gray-600">{item.user.area} · {item.user.address}</p><p className="text-xs text-gray-500">{item.user.phone} · {item.requestedAt.toISOString().slice(0, 10)}{item.note ? ` · ${item.note}` : ''}</p></div><select className="dw-input !min-h-9" value={item.status} onChange={(event) => change(item.id, event.target.value)} aria-label={`Status for return from ${item.user.name}`}>{['REQUESTED', 'COLLECTED', 'RECEIVED'].map((status) => <option key={status}>{status}</option>)}</select></article>)}</section>;
}

export function ServiceAreasPanel({ areas }) {
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);
  async function addArea(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    const result = await createServiceAreaAction(new FormData(form));
    setMessage(result.success ? 'PIN code added to the service area list.' : result.error);
    if (result.success) form.reset();
    setWorking(false);
  }
  async function setActive(pinCode, active) {
    const result = await toggleServiceAreaAction(pinCode, active);
    setMessage(result.success ? 'Serviceability settings saved.' : result.error);
  }
  return <div className="space-y-5">
    <p className="dw-empty-state">All valid six-digit PINs are enabled automatically. Use this list only for local area labels or to temporarily pause a PIN.</p>
    <form onSubmit={addArea} className="dw-workspace-panel grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-end sm:p-6">
      <label className="dw-field">Six-digit PIN code<input className="dw-input" name="pinCode" required inputMode="numeric" pattern="[0-9]{6}" maxLength="6" placeholder="e.g. 140406" /></label>
      <label className="dw-field">Area name<input className="dw-input" name="areaName" required minLength="2" maxLength="120" placeholder="Neighbourhood or town" /></label>
      <button className="dw-button dw-button-primary w-full whitespace-nowrap px-5 py-3 sm:w-auto" disabled={working}>{working ? 'Adding…' : 'Add area'}</button>
      {message && <p className="text-sm text-gray-600 sm:col-span-3" role="status">{message}</p>}
    </form>
    <section className="space-y-3">{areas.length === 0 ? <div className="dw-empty-state">No custom PIN rules yet. All valid postal locations are enabled automatically.</div> : areas.map((area) => <article key={area.pinCode} className="dw-workspace-panel flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5"><div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1"><strong className="font-mono text-gray-900">{area.pinCode}</strong><span className="text-sm text-gray-600">{area.areaName}</span></div><label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={area.active} onChange={(event) => setActive(area.pinCode, event.target.checked)} /> Delivery enabled for this PIN</label></article>)}</section>
  </div>;
}


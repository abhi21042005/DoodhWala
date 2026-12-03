'use client';

import { useState } from 'react';
import {
  createBottleReturnAction,
  createSupportTicketAction,
  markNotificationsReadAction,
} from '@/features/customer-services/actions';

export function SupportPanel({ tickets }) {
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    const result = await createSupportTicketAction(new FormData(form));
    setMessage(result.success ? 'Your support request has been recorded.' : result.error);
    if (result.success) form.reset();
    setWorking(false);
  }

  return (
    <div className="space-y-5">
      <form className="dw-workspace-panel grid gap-4 p-5" onSubmit={submit}>
        <h2 className="font-serif text-2xl text-gray-900">Send a support request</h2>
        <label className="dw-field">Subject<input className="dw-input" name="subject" required minLength="4" maxLength="120" /></label>
        <label className="dw-field">What do you need help with?<textarea className="dw-input min-h-32" name="message" required minLength="10" maxLength="2000" /></label>
        <button className="dw-button dw-button-primary justify-self-start" disabled={working}>{working ? 'Sending…' : 'Send request'}</button>
        {message && <p className="text-sm text-gray-700" role="status">{message}</p>}
      </form>
      <section className="space-y-3"><h2 className="font-serif text-2xl text-gray-900">Your requests</h2>
        {tickets.length === 0 ? <div className="dw-empty-state">You have not contacted support yet.</div> : tickets.map((ticket) => <article key={ticket.id} className="dw-workspace-panel p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-gray-900">{ticket.subject}</h3><span className="text-xs font-semibold uppercase text-green-deep">{ticket.status.replaceAll('_', ' ')}</span></div><p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{ticket.message}</p><p className="mt-2 text-xs text-gray-500">Opened {ticket.createdAt.toISOString().slice(0, 10)}</p></article>)}
      </section>
    </div>
  );
}

export function BottleReturnPanel({ returns }) {
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    const result = await createBottleReturnAction(new FormData(form));
    setMessage(result.success ? 'Your bottle collection request is in the queue.' : result.error);
    if (result.success) form.reset();
    setWorking(false);
  }

  return (
    <div className="space-y-5">
      <form className="dw-workspace-panel grid gap-4 p-5 sm:grid-cols-[1fr_2fr_auto] sm:items-end" onSubmit={submit}>
        <label className="dw-field">Reusable bottles to return<input className="dw-input" name="bottleCount" type="number" min="1" max="100" defaultValue="1" required /></label>
        <label className="dw-field">Collection note (optional)<input className="dw-input" name="note" maxLength="300" placeholder="Where should the driver collect them?" /></label>
        <button className="dw-button dw-button-primary" disabled={working}>{working ? 'Saving…' : 'Request collection'}</button>
        {message && <p className="text-sm text-gray-700 sm:col-span-3" role="status">{message}</p>}
      </form>
      <section className="space-y-3"><h2 className="font-serif text-2xl text-gray-900">Return history</h2>
        {returns.length === 0 ? <div className="dw-empty-state">No bottle return requests yet.</div> : returns.map((item) => <article key={item.id} className="dw-workspace-panel flex flex-wrap items-center justify-between gap-3 p-4"><div><h3 className="font-semibold text-gray-900">{item.bottleCount} reusable bottle{item.bottleCount === 1 ? '' : 's'}</h3><p className="text-xs text-gray-500">Requested {item.requestedAt.toISOString().slice(0, 10)}{item.note ? ` · ${item.note}` : ''}</p></div><span className="rounded-full bg-green-light px-3 py-1 text-xs font-semibold text-green-deep">{item.status}</span></article>)}
      </section>
    </div>
  );
}

export function NotificationsPanel({ notifications }) {
  const unread = notifications.some((item) => !item.readAt);
  const [message, setMessage] = useState('');

  async function markRead() {
    const result = await markNotificationsReadAction();
    setMessage(result.success ? 'All notifications are marked as read.' : result.error);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-gray-600">Updates about support and reusable bottle returns.</p><button className="dw-button dw-button-secondary" type="button" disabled={!unread} onClick={markRead}>Mark all read</button></div>
      {message && <p className="text-sm text-gray-600" role="status">{message}</p>}
      {notifications.length === 0 ? <div className="dw-empty-state">You are all caught up. New updates will appear here.</div> : notifications.map((item) => <article key={item.id} className={`dw-workspace-panel p-4 ${item.readAt ? 'opacity-75' : 'border-l-4 border-l-green-mid'}`}><div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-semibold text-gray-900">{item.title}</h2><time className="text-xs text-gray-500" dateTime={item.createdAt.toISOString()}>{item.createdAt.toISOString().slice(0, 10)}</time></div><p className="mt-2 text-sm text-gray-600">{item.message}</p></article>)}
    </section>
  );
}

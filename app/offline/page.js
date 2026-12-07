import Link from 'next/link';

export const metadata = { title: 'You are offline' };

export default function OfflinePage() {
  return <main className="mx-auto max-w-2xl px-5 py-20 text-center"><span className="text-xs font-bold uppercase tracking-[.18em] text-green-deep">DoodhWala · Offline</span><h1 className="mt-3 font-serif text-4xl">We could not reach the dairy.</h1><p className="mt-4 text-gray-600">Reconnect to the internet to view current subscriptions, wallet balances and delivery information.</p><Link className="dw-button dw-button-primary mt-6 inline-flex" href="/">Try again</Link></main>;
}

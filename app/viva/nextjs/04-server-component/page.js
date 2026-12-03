import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export default function ServerComponentPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  const renderedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return <><VivaConcept slug="04-server-component" group="Next.js" /><p className="mx-auto max-w-6xl px-4 pb-8 text-sm text-gray-600">Rendered by the server page component at build or request time: <strong>{renderedAt} IST</strong>. A Server Component is not automatically request-time SSR.</p></>;
}

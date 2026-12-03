import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export const dynamic = 'force-dynamic';

export default function SsrPracticalPage() {
  if (process.env.NODE_ENV === 'production') return <main className="mx-auto max-w-4xl px-5 py-16"><h1 className="font-serif text-4xl">Curated SSR example</h1><p className="mt-4">Generated at request time: <strong>{new Date().toISOString()}</strong></p></main>;
  return <><VivaConcept slug="06-ssr" group="Next.js" /><p className="mx-auto max-w-6xl px-4 pb-8 text-sm">Request-time server render generated at {new Date().toISOString()}.</p></>;
}

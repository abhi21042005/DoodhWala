import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export const revalidate = 30;

export default function IsrPracticalPage() {
  if (process.env.NODE_ENV === 'production') return <main className="mx-auto max-w-4xl px-5 py-16"><h1 className="font-serif text-4xl">Curated ISR example</h1><p className="mt-4">This generated timestamp refreshes after a 30 second revalidation interval: <strong>{new Date().toISOString()}</strong>.</p></main>;
  return <><VivaConcept slug="09-isr" group="Next.js" /><p className="mx-auto max-w-6xl px-4 pb-8 text-sm">This generated page has a 30 second revalidation interval. Verify under production build and start. Generated at {new Date().toISOString()}.</p></>;
}

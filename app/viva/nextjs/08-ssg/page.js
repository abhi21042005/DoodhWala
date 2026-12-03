import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export const dynamic = 'force-static';

export default function SsgPracticalPage() {
  if (process.env.NODE_ENV === 'production') return <main className="mx-auto max-w-4xl px-5 py-16"><h1 className="font-serif text-4xl">Curated static generation example</h1><p className="mt-4">This timestamp was generated at build time: <strong>{new Date().toISOString()}</strong>.</p></main>;
  return <><VivaConcept slug="08-ssg" group="Next.js" /><p className="mx-auto max-w-6xl px-4 pb-8 text-sm">This route is configured for static rendering. Confirm generated output with <code>npm run build</code> and <code>npm run start</code>. Generated at {new Date().toISOString()}.</p></>;
}

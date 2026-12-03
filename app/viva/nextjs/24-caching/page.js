import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export const revalidate = 30;

export default function Page() {
  if (process.env.NODE_ENV === 'production') return <main className="mx-auto max-w-4xl px-5 py-16"><h1 className="font-serif text-4xl">Curated cache revalidation example</h1><p className="mt-4">Generated at {new Date().toISOString()} · revalidation window 30 seconds.</p></main>;
  return <VivaConcept slug="24-caching" group="Next.js" />;
}

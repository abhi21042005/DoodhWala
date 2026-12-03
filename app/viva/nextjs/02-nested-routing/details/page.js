import { notFound } from 'next/navigation';
import Link from 'next/link';

export default function NestedDetailsPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <main className="mx-auto max-w-3xl px-4 py-12"><Link href="/viva/nextjs/02-nested-routing" className="text-green-deep underline">← Parent route</Link><h1 className="mt-5 font-serif text-4xl">Nested route details</h1><p className="mt-3">This page lives in app/viva/nextjs/02-nested-routing/details/page.js.</p></main>;
}

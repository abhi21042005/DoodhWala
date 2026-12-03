import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export const metadata = { title: 'Metadata API Practical', description: 'A route-specific metadata demonstration in the DoodhWala Next.js App Router.' };

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaConcept slug="20-metadata" group="Next.js" />;
}

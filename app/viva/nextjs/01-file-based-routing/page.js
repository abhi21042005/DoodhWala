import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaConcept slug="01-file-based-routing" group="Next.js" />;
}

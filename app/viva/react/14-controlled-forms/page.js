import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaConcept slug="14-controlled-forms" group="React.js" />;
}

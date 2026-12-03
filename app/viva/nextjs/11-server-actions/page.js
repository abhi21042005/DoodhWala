import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';
import ServerActionForm from '@/features/viva/ServerActionForm';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <><VivaConcept slug="11-server-actions" group="Next.js" /><ServerActionForm /></>;
}

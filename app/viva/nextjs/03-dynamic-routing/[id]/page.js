import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export default async function Page({ params }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { id } = await params;
  return <VivaConcept slug="03-dynamic-routing" group="Next.js" dynamicValue={id} />;
}

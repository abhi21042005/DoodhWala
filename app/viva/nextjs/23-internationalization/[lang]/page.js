import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';

export default async function Page({ params }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { lang } = await params;
  if (!['en', 'hi', 'pa'].includes(lang)) notFound();
  return <VivaConcept slug="23-internationalization" group="Next.js" dynamicValue={lang} />;
}

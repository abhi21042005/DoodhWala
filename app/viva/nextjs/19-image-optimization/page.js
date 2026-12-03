import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';
import Image from 'next/image';

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <><VivaConcept slug="19-image-optimization" group="Next.js" /><div className="mx-auto max-w-6xl px-4 pb-10"><Image src="/images/viva/milk-bottle.svg" alt="Glass milk bottle on a green farm illustration" width={480} height={360} priority className="max-w-full rounded-2xl" /></div></>;
}

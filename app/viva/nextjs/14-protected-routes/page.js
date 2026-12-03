import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function ProtectedRoutesPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  const session = await getSession();
  return <><VivaConcept slug="14-protected-routes" group="Next.js" /><div className="mx-auto max-w-6xl px-4 pb-8"><p className="rounded-xl bg-cream-dark p-4">Current role: <strong>{session?.role || 'Guest'}</strong> · Customer, admin and delivery partner routes are authorized in Proxy and checked again in sensitive server operations.</p></div></>;
}

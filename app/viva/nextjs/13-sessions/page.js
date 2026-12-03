import { notFound } from 'next/navigation';
import VivaConcept from '@/features/viva/VivaConcept';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function SessionsPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  const session = await getSession();
  return <><VivaConcept slug="13-sessions" group="Next.js" /><p className="mx-auto max-w-6xl px-4 pb-8 text-sm">Current signed-in role: <strong>{session?.role || 'No active session'}</strong>. The signed cookie token is never rendered.</p></>;
}

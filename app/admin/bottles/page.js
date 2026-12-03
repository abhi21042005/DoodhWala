import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { AdminBottleQueue } from '@/features/customer-services/AdminPanels';

export const metadata = { title: 'Bottle Collection Queue' };

export default async function AdminBottleReturnsPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');
  const returns = await prisma.bottleReturn.findMany({ include: { user: { select: { name: true, phone: true, area: true, address: true } } }, orderBy: { requestedAt: 'asc' }, take: 100 });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Reusable packaging</span><h1>Bottle Collection</h1></div><p>Track requested collections, pickups and returns received at the dairy.</p></header><AdminBottleQueue returns={returns} /></section>;
}

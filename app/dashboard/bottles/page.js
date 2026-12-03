import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { BottleReturnPanel } from '@/features/customer-services/CustomerPanels';

export const metadata = { title: 'Reusable Bottle Returns' };

export default async function BottleReturnsPage() {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') redirect('/login');
  const returns = await prisma.bottleReturn.findMany({ where: { userId: session.userId }, orderBy: { requestedAt: 'desc' }, take: 50 });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Reusable packaging</span><h1>Bottle Returns</h1></div><p>Request a pickup for reusable glass bottles and follow the collection status.</p></header><BottleReturnPanel returns={returns} /></section>;
}

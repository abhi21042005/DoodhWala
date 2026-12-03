import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { SupportPanel } from '@/features/customer-services/CustomerPanels';

export const metadata = { title: 'Customer Support' };

export default async function SupportPage() {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') redirect('/login');
  const tickets = await prisma.supportTicket.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">We are here to help</span><h1>Customer Support</h1></div><p>Send a support request and follow its status from this page.</p></header><SupportPanel tickets={tickets} /></section>;
}

import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { AdminSupportQueue } from '@/features/customer-services/AdminPanels';

export const metadata = { title: 'Support Queue' };

export default async function AdminSupportPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');
  const tickets = await prisma.supportTicket.findMany({ include: { user: { select: { name: true, phone: true } } }, orderBy: { createdAt: 'desc' }, take: 100 });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Customer care</span><h1>Support Queue</h1></div><p>Review customer messages and send status updates through their saved notifications.</p></header><AdminSupportQueue tickets={tickets} /></section>;
}

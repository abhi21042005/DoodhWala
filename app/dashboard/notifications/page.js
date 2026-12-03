import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { NotificationsPanel } from '@/features/customer-services/CustomerPanels';

export const metadata = { title: 'Notifications' };

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  const notifications = await prisma.notification.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' }, take: 100 });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Account updates</span><h1>Notifications</h1></div><p>Your saved support and delivery updates.</p></header><NotificationsPanel notifications={notifications} /></section>;
}

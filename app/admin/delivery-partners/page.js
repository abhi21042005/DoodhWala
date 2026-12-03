import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import AdminPartnerPanel from '@/features/partner/AdminPartnerPanel';

export const metadata = { title: 'Delivery Partner Portal' };

export default async function AdminDeliveryPartnersPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');
  const [partners, deliveries] = await Promise.all([
    prisma.user.findMany({ where: { role: 'DELIVERY_PARTNER' }, select: { id: true, name: true, phone: true, area: true, _count: { select: { deliveryAssignments: true } } }, orderBy: { name: 'asc' } }),
    prisma.delivery.findMany({ where: { status: { in: ['SCHEDULED', 'OUT_FOR_DELIVERY'] } }, include: { subscription: { include: { user: { select: { name: true, area: true } }, product: { select: { name: true } } } }, assignment: true }, orderBy: { date: 'asc' }, take: 300 }),
  ]);
  const availableDeliveries = deliveries.filter((delivery) => !delivery.assignment || delivery.assignment.status === 'ASSIGNED');
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Route access</span><h1>Delivery Partners</h1></div><p>Create partner accounts and assign prepared delivery stops. Partners can see only their own assigned customer details.</p></header><AdminPartnerPanel partners={partners} deliveries={availableDeliveries} /></section>;
}

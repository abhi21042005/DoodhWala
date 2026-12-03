import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import PartnerPortal from '@/features/partner/PartnerPortal';

export const metadata = { title: 'Delivery Partner Route' };

export default async function DeliveryPartnerPage() {
  const session = await getSession();
  if (!session || session.role !== 'DELIVERY_PARTNER') redirect('/login');
  const assignments = await prisma.deliveryAssignment.findMany({
    where: { driverId: session.userId },
    include: {
      delivery: {
        include: {
          subscription: {
            include: {
              user: { select: { name: true, phone: true, area: true, address: true } },
              product: { select: { name: true } },
            },
          },
        },
      },
    },
    orderBy: [{ status: 'asc' }, { delivery: { date: 'asc' } }],
    take: 100,
  });
  return <main className="dw-workspace space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Assigned route</span><h1>Delivery Partner Portal</h1></div><p>Customer contact and address information appears only for stops assigned to your account.</p></header><PartnerPortal assignments={assignments} /></main>;
}

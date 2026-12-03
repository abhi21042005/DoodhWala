// Admin catalog and drinking-water order management page.
import prisma from '@/lib/prisma';
import AdminWaterPanel from '@/features/water/AdminWaterPanel';

export const metadata = {
  title: 'Water Orders & Catalog',
  description: 'Manage water container sizes, prices, and customer bookings.',
};

export default async function AdminWaterPage() {
  const [options, orders] = await Promise.all([
    prisma.waterOption.findMany({ orderBy: [{ active: 'desc' }, { price: 'asc' }] }),
    prisma.waterOrder.findMany({
      include: { user: { select: { name: true, phone: true } } },
      orderBy: [{ deliveryDate: 'asc' }, { createdAt: 'desc' }],
      take: 100,
    }),
  ]);

  return <AdminWaterPanel options={options} orders={orders} />;
}

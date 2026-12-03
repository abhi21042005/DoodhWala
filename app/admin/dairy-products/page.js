// Admin catalog and order management for ghee and paneer.
import prisma from '@/lib/prisma';
import AdminDairyProductsPanel from '@/features/dairy-products/AdminDairyProductsPanel';

export const metadata = {
  title: 'Ghee & Paneer Catalog',
  description: 'Manage ghee and paneer pack prices and customer orders.',
};

export default async function AdminDairyProductsPage() {
  const [options, orders] = await Promise.all([
    prisma.dairyProductOption.findMany({ orderBy: [{ category: 'asc' }, { active: 'desc' }, { price: 'asc' }] }),
    prisma.dairyProductOrder.findMany({
      include: { user: { select: { name: true, phone: true } } },
      orderBy: [{ deliveryDate: 'asc' }, { createdAt: 'desc' }],
      take: 100,
    }),
  ]);

  return <AdminDairyProductsPanel options={options} orders={orders} />;
}

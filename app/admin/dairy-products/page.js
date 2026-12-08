// Admin catalog and order management for ghee and paneer.
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import AdminDairyProductsPanel from '@/features/dairy-products/AdminDairyProductsPanel';

export const metadata = {
  title: 'Ghee & Paneer Catalog',
  description: 'Manage ghee and paneer pack prices and customer orders.',
};

export default async function AdminDairyProductsPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/dashboard');

  const [options, orders] = await Promise.all([
    prisma.dairyProductOption.findMany({ orderBy: [{ archived: 'asc' }, { category: 'asc' }, { active: 'desc' }, { price: 'asc' }] }),
    prisma.dairyProductOrder.findMany({
      include: { user: { select: { name: true, phone: true } } },
      orderBy: [{ deliveryDate: 'asc' }, { createdAt: 'desc' }],
      take: 100,
    }),
  ]);

  return <AdminDairyProductsPanel options={options} orders={orders} />;
}


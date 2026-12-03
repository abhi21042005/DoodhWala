// Customer ordering page for admin-configured ghee and paneer packs.
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { addDays, format, startOfDay } from '@/lib/dates';
import Card from '@/components/ui/Card';
import ProductOrderForm from '@/features/dairy-products/ProductOrderForm';
import ProductOrderHistory from '@/features/dairy-products/ProductOrderHistory';

export const metadata = {
  title: 'Ghee & Paneer Orders',
  description: 'Order dairy-listed ghee and paneer packs for delivery.',
};

export default async function DairyProductsPage() {
  const session = await getSession();
  if (!session) return null;

  const [options, orders, user] = await Promise.all([
    prisma.dairyProductOption.findMany({
      where: { active: true },
      orderBy: [{ category: 'asc' }, { price: 'asc' }],
    }),
    prisma.dairyProductOrder.findMany({
      where: { userId: session.userId },
      orderBy: [{ deliveryDate: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    }),
    prisma.user.findUnique({ where: { id: session.userId }, select: { address: true } }),
  ]);

  const minDate = format(addDays(startOfDay(new Date()), 1), 'yyyy-MM-dd');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-gray-900">Ghee & paneer</h1>
        <p className="mt-1 text-sm text-gray-600">Order the packs currently offered by your dairy and choose a delivery date.</p>
      </div>

      {options.length > 0 ? (
        <ProductOrderForm options={options} minDate={minDate} defaultAddress={user?.address || ''} />
      ) : (
        <Card className="p-6 text-sm text-gray-600">Ghee and paneer pack sizes and prices are being set up. Please check back after the dairy adds its catalog.</Card>
      )}

      <ProductOrderHistory orders={orders} />
    </div>
  );
}

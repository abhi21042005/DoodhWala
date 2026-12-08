// Customer ordering page for admin-configured ghee and paneer packs.
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { addDays, format, startOfDay } from '@/lib/dates';
import Card from '@/components/ui/Card';
import ProductOrderForm from '@/features/dairy-products/ProductOrderForm';
import ProductOrderHistory from '@/features/dairy-products/ProductOrderHistory';
import CatalogProductImage from '@/components/CatalogProductImage';

export const metadata = {
  title: 'Ghee & Paneer Orders',
  description: 'Choose ghee and paneer for everyday cooking, with pack sizes and prices set by your dairy.',
};

export default async function DairyProductsPage({ searchParams }) {
  const session = await getSession();
  if (!session) return null;
  const params = await searchParams;

  const [options, orders, user] = await Promise.all([
    prisma.dairyProductOption.findMany({
      where: {
        active: true,
        archived: false,
        deliveryAvailable: true,
        OR: [{ stockQuantity: null }, { stockQuantity: { gt: 0 } }],
      },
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
  const gheeDescription = options.find((option) => option.category === 'GHEE')?.description;
  const paneerDescription = options.find((option) => option.category === 'PANEER')?.description;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-gray-900">Ghee & paneer</h1>
        <p className="mt-1 text-sm text-gray-600">Everyday dairy favourites for cooking, sharing, and quick family meals.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-l-4 border-l-amber-500 p-5">
          <CatalogProductImage kind="ghee" src={options.find((option) => option.category === 'GHEE')?.imageUrl} alt="Golden ghee jar for everyday cooking" className="mb-4" aspectRatio="16 / 9" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green-deep">Ghee · everyday cooking</span>
          <h2 className="mt-2 font-serif text-xl font-bold text-gray-900">A classic finish for your table</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {gheeDescription || 'Stir a spoon into dal and tadka, spread it over warm rotis, or use it to bring a rich finish to traditional sweets.'}
          </p>
          <p className="mt-3 text-xs font-medium text-gray-500">Try it with: dal · parathas · sweets</p>
        </Card>

        <Card className="border-l-4 border-l-green-mid p-5">
          <CatalogProductImage kind="paneer" src={options.find((option) => option.category === 'PANEER')?.imageUrl} alt="Fresh paneer cubes ready for cooking" className="mb-4" aspectRatio="16 / 9" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green-deep">Paneer · easy meals</span>
          <h2 className="mt-2 font-serif text-xl font-bold text-gray-900">From curries to the grill</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {paneerDescription || 'Cube paneer into curries, grill it for tikka, or add it to wraps and quick lunches. Choose an available pack and delivery date below.'}
          </p>
          <p className="mt-3 text-xs font-medium text-gray-500">Try it in: curries · tikka · wraps</p>
        </Card>
      </div>

      {options.length > 0 ? (
        <ProductOrderForm options={options} minDate={minDate} defaultAddress={user?.address || ''} initialOptionId={params?.optionId} />
      ) : (
        <Card className="p-6 text-sm text-gray-600">Ghee and paneer pack sizes and prices are being set up. Please check back after the dairy adds its catalog.</Card>
      )}

      <ProductOrderHistory orders={orders} />
    </div>
  );
}


// Customer booking page for drinking water deliveries.
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { addDays, format, startOfDay } from '@/lib/dates';
import Card from '@/components/ui/Card';
import WaterBookingForm from '@/features/water/WaterBookingForm';
import WaterOrderHistory from '@/features/water/WaterOrderHistory';
import CatalogProductImage from '@/components/CatalogProductImage';

export const metadata = {
  title: 'Water Delivery',
  description: 'Choose a drinking-water container size and book a delivery date.',
};

export default async function WaterDeliveryPage() {
  const session = await getSession();
  if (!session) return null;

  const [options, orders, user] = await Promise.all([
    prisma.waterOption.findMany({
      where: { active: true },
      orderBy: { price: 'asc' },
    }),
    prisma.waterOrder.findMany({
      where: { userId: session.userId },
      orderBy: [{ deliveryDate: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    }),
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { address: true },
    }),
  ]);

  const minDate = format(addDays(startOfDay(new Date()), 1), 'yyyy-MM-dd');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-gray-900">Drinking water delivery</h1>
        <p className="mt-1 text-sm text-gray-600">
          Choose a container size from the dairy catalog and schedule a delivery.
        </p>
      </div>

      <Card className="grid items-center gap-4 p-4 sm:grid-cols-[12rem_1fr] sm:gap-6 sm:p-5">
        <CatalogProductImage kind="water" alt="Clear reusable drinking-water container and glass" aspectRatio="16 / 10" />
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green-deep">Household essentials</span>
          <h2 className="mt-2 font-serif text-xl font-bold text-gray-900">Fresh water, planned for home</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">Choose an available container size and schedule a delivery with your other dairy orders.</p>
        </div>
      </Card>

      {options.length > 0 ? (
        <WaterBookingForm options={options} minDate={minDate} defaultAddress={user?.address || ''} />
      ) : (
        <Card className="p-6 text-sm text-gray-600">
          Water sizes and prices are being set up. Please check back after the dairy adds its catalog.
        </Card>
      )}

      <WaterOrderHistory orders={orders} />
    </div>
  );
}


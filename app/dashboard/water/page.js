// Customer booking page for drinking water deliveries.
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { addDays, format, startOfDay } from '@/lib/dates';
import Card from '@/components/ui/Card';
import WaterBookingForm from '@/features/water/WaterBookingForm';
import WaterOrderHistory from '@/features/water/WaterOrderHistory';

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

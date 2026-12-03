import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import BatchManager from '@/features/passport/BatchManager';

export const metadata = { title: 'Milk Passport & Batches' };

export default async function AdminMilkPassportPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');

  const [batches, products, deliveries] = await Promise.all([
    prisma.milkBatch.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.milkProduct.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
    prisma.delivery.findMany({
      where: { milkBatchId: null },
      include: { subscription: { include: { user: { select: { name: true } }, product: true } } },
      orderBy: { date: 'desc' },
      take: 100,
    }),
  ]);

  return (
    <div className="dw-workspace space-y-6">
      <header className="dw-section-heading"><div><span className="dw-eyebrow">Batch traceability</span><h1>Milk Passport</h1></div><p>Manage batch records and connect them to deliveries so customers can trace the milk associated with an order.</p></header>
      <BatchManager batches={batches} products={products} deliveries={deliveries} />
    </div>
  );
}

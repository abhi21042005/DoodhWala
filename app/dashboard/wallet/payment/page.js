import { redirect } from 'next/navigation';
import PaymentCheckout from '@/features/wallet/PaymentCheckout';
import { topupSchema } from '@/lib/schemas';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export const metadata = { title: 'Wallet Payment' };

export default async function WalletPaymentPage({ searchParams }) {
  const params = await searchParams;

  if (params?.orderId) {
    const session = await getSession();
    if (!session || session.role !== 'CUSTOMER') redirect('/login');

    const order = await prisma.dairyProductOrder.findFirst({
      where: { id: String(params.orderId), userId: session.userId, status: 'PENDING' },
      select: {
        id: true,
        productName: true,
        packLabel: true,
        quantity: true,
        total: true,
        address: true,
        pinCode: true,
        deliveryDate: true,
        paymentStatus: true,
      },
    });
    if (!order || order.paymentStatus !== 'UNPAID') redirect('/dashboard/dairy-products');

    return <PaymentCheckout amount={order.total} dairyOrder={order} />;
  }

  const parsed = topupSchema.safeParse({ amount: Number(params?.amount) });

  if (!parsed.success) redirect('/dashboard/wallet');

  return <PaymentCheckout amount={parsed.data.amount} />;
}


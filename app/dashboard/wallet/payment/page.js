import { redirect } from 'next/navigation';
import PaymentCheckout from '@/features/wallet/PaymentCheckout';
import { topupSchema } from '@/lib/schemas';

export const metadata = { title: 'Wallet Payment' };

export default async function WalletPaymentPage({ searchParams }) {
  const params = await searchParams;
  const parsed = topupSchema.safeParse({ amount: Number(params?.amount) });

  if (!parsed.success) redirect('/dashboard/wallet');

  return <PaymentCheckout amount={parsed.data.amount} />;
}

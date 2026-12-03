import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { endOfMonth, format, parseISO, startOfMonth } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import Card from '@/components/ui/Card';
import PrintInvoiceButton from '@/features/billing/PrintInvoiceButton';

export async function generateMetadata({ params }) {
  const { month } = await params;
  return { title: `Milk delivery statement · ${month}` };
}

export default async function MonthlyInvoicePage({ params }) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') redirect('/login');
  const { month } = await params;
  if (!/^\d{4}-\d{2}$/.test(month)) notFound();
  const target = parseISO(`${month}-01`);
  if (format(target, 'yyyy-MM') !== month) notFound();
  const [user, deliveries] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.userId }, select: { name: true, email: true, phone: true, address: true, area: true } }),
    prisma.delivery.findMany({ where: { subscription: { userId: session.userId }, status: 'DELIVERED', date: { gte: startOfMonth(target), lte: endOfMonth(target) } }, include: { subscription: { include: { product: { select: { name: true, pricePerLitre: true } } } } }, orderBy: { date: 'asc' } }),
  ]);
  if (!user) notFound();
  const total = deliveries.reduce((sum, delivery) => sum + delivery.amount, 0);

  return <section className="dw-narrow-wrap py-8 sm:py-12"><div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden"><Link className="text-sm font-semibold text-green-deep underline" href="/dashboard/invoices">← All statements</Link><PrintInvoiceButton /></div><Card className="dw-invoice p-5 sm:p-8"><header className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row"><div><div className="dw-eyebrow">DoodhWala · Delivery statement</div><h1 className="mt-2 font-serif text-3xl text-gray-900">{new Date(`${month}-01T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h1><p className="mt-2 text-sm text-gray-600">Statement based on completed delivery records.</p></div><div className="sm:text-right"><p className="text-xs uppercase tracking-wider text-gray-500">Reference</p><p className="mt-1 font-mono text-sm text-gray-900">DW-{month.replace('-', '')}-{session.userId.slice(-6).toUpperCase()}</p></div></header>
    <section className="grid gap-2 border-b border-gray-200 py-5 sm:grid-cols-2"><p className="text-sm text-gray-700"><strong>Customer:</strong> {user.name}</p><p className="text-sm text-gray-700"><strong>Phone:</strong> {user.phone}</p><p className="text-sm text-gray-700"><strong>Delivery area:</strong> {user.area || 'Not recorded'}</p><p className="text-sm text-gray-700"><strong>Address:</strong> {user.address || 'Not recorded'}</p></section>
    <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase text-gray-500"><th className="py-3 pr-3">Date</th><th className="py-3 pr-3">Milk</th><th className="py-3 pr-3">Quantity</th><th className="py-3 pr-3">Rate</th><th className="py-3 text-right">Amount</th></tr></thead><tbody>{deliveries.map((delivery) => <tr className="border-b border-gray-100" key={delivery.id}><td className="py-3 pr-3">{format(delivery.date, 'dd MMM yyyy')}</td><td className="py-3 pr-3">{delivery.subscription.product.name}</td><td className="py-3 pr-3">{delivery.litres} L</td><td className="py-3 pr-3">{formatRupees(delivery.subscription.product.pricePerLitre)}/L</td><td className="py-3 text-right">{formatRupees(delivery.amount)}</td></tr>)}</tbody><tfoot><tr><th className="pt-4 text-left text-base" colSpan="4">Recorded delivery total</th><td className="pt-4 text-right text-base font-bold">{formatRupees(total)}</td></tr></tfoot></table></div>
    <p className="mt-6 border-t border-gray-200 pt-4 text-xs leading-6 text-gray-500">This statement reflects delivery and wallet records stored by the application. Taxes, GST, payments for water, ghee, paneer, or other products are not included.</p>
  </Card></section>;
}

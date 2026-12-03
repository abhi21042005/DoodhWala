import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { format } from '@/lib/dates';

export const metadata = { title: 'Monthly Invoices' };

export default async function InvoiceListPage() {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') redirect('/login');
  const deliveries = await prisma.delivery.findMany({ where: { subscription: { userId: session.userId }, status: 'DELIVERED' }, select: { date: true }, orderBy: { date: 'desc' }, take: 500 });
  const months = [...new Set(deliveries.map((delivery) => format(delivery.date, 'yyyy-MM')))];

  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Billing history</span><h1>Monthly Invoices</h1></div><p>Review your recorded milk deliveries by month and print a statement to save as a PDF.</p></header>
    {months.length === 0 ? <div className="dw-empty-state">Delivered milk records will appear here when available.</div> : <div className="grid gap-3 sm:grid-cols-2">{months.map((month) => <Link className="dw-workspace-panel p-5 transition-transform hover:-translate-y-0.5" href={`/dashboard/invoices/${month}`} key={month}><span className="dw-eyebrow">Delivery statement</span><h2 className="mt-2 font-serif text-2xl text-gray-900">{new Date(`${month}-01T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><span className="mt-3 inline-block text-sm font-semibold text-green-deep underline">View statement →</span></Link>)}</div>}
  </section>;
}

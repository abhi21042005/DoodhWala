import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import MilkCalculator from '@/features/calculator/MilkCalculator';

export const metadata = { title: 'Smart Milk Requirement Calculator' };

export default async function MilkCalculatorPage() {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') redirect('/login');
  const products = await prisma.milkProduct.findMany({ where: { active: true }, select: { id: true, name: true, pricePerLitre: true }, orderBy: { pricePerLitre: 'asc' } });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Planning guide · not nutritional advice</span><h1>Milk Calculator</h1></div><p>Estimate a household’s weekly and monthly milk use with an editable, transparent formula.</p></header><MilkCalculator products={products} /></section>;
}

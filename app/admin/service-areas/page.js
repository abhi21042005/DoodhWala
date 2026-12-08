import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { ServiceAreasPanel } from '@/features/customer-services/AdminPanels';

export const metadata = { title: 'Delivery Service Areas' };

export default async function ServiceAreasPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');
  const areas = await prisma.serviceArea.findMany({ orderBy: { pinCode: 'asc' } });
  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Delivery configuration</span><h1>Service Areas</h1></div><p>Valid postal PIN codes are enabled automatically. Add a PIN here only to set a local area label or temporarily pause delivery.</p></header><ServiceAreasPanel areas={areas} /></section>;
}

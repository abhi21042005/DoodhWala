import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import AdminPortalShell from '@/features/admin/AdminPortalShell';

export default async function AdminLayout({ children }) {
  const session = await getSession();
  if (!session?.userId) redirect('/admin-login');

  const account = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, role: true },
  });

  if (!account || account.role !== 'ADMIN') {
    redirect(account?.role === 'DELIVERY_PARTNER' ? '/delivery-partner' : '/dashboard');
  }

  return <AdminPortalShell userName={account.name}>{children}</AdminPortalShell>;
}


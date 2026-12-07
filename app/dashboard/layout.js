import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import DashboardWorkspace from './DashboardWorkspace';

export default async function DashboardLayout({ children }) {
  const session = await getSession();
  if (!session?.userId) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true },
  });

  if (!user) redirect('/login?session=expired');

  return <DashboardWorkspace>{children}</DashboardWorkspace>;
}


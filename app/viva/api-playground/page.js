import { notFound } from 'next/navigation';
import VivaApiPlayground from '@/features/viva/VivaApiPlayground';

export const metadata = { title: 'Safe API & CRUD Playground' };

export default function VivaApiPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaApiPlayground />;
}

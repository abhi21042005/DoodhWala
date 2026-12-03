import { notFound } from 'next/navigation';
import VivaIndex from '@/features/viva/VivaIndex';

export default function NextPracticalsPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaIndex initialGroup="Next.js" />;
}

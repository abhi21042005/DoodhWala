import { notFound } from 'next/navigation';
import VivaIndex from '@/features/viva/VivaIndex';

export default function ReactPracticalsPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaIndex initialGroup="React.js" />;
}

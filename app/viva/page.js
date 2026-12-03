import { notFound } from 'next/navigation';
import VivaIndex from '@/features/viva/VivaIndex';

export const metadata = { title: 'DoodhWala DevLab', description: 'Interactive React and Next.js practical demonstrations.' };

export default function VivaHomePage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <VivaIndex />;
}

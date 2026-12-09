import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Today’s Dispatch | DoodhWala Admin',
  description: 'Prepare and manage today’s DoodhWala milk delivery rounds.',
};

export default function AdminHomePage() {
  redirect('/admin/deliveries');
}


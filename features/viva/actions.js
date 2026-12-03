'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import prisma from '@/lib/prisma';

export async function saveVivaNote(previousState, formData) {
  if (process.env.NODE_ENV === 'production') return { error: 'This demonstration is disabled in production.' };
  const parsed = z.object({ title: z.string().trim().min(2).max(80), details: z.string().trim().max(500) }).safeParse({ title: formData.get('title'), details: formData.get('details') || '' });
  if (!parsed.success) return { error: 'Enter a title with at least 2 characters.' };
  await prisma.vivaDemoRecord.create({ data: parsed.data });
  revalidatePath('/viva/api-playground');
  return { success: true, message: 'Saved to the isolated VivaDemoRecord table.' };
}

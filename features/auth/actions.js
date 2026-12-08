'use server';

// Server actions for registration, login, and logout.
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { createSession, destroySession } from '@/lib/session';
import { registerSchema, loginSchema } from '@/lib/schemas';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function toFieldErrors(parsed) {
  const errors = {};
  parsed.error.issues.forEach((issue) => {
    const field = issue.path[0];
    if (field && !errors[field]) errors[field] = issue.message;
  });
  return errors;
}

export async function registerAction(_prevState, formData) {
  const raw = {
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    password: formData.get('password'),
    area: formData.get('area'),
    address: formData.get('address'),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: toFieldErrors(parsed), values: raw };
  }

  const { name, phone, email, password, area, address } = parsed.data;

  try {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ phone }, { email }] },
      select: { phone: true, email: true },
    });

    if (existing) {
      return {
        success: false,
        errors: {
          form: existing.phone === phone
            ? 'This phone number is already registered. Try logging in.'
            : 'This email is already in use.',
        },
        values: raw,
      };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const defaultProduct = await prisma.milkProduct.findFirst({
      where: { active: true },
      orderBy: { pricePerLitre: 'asc' },
      select: { id: true },
    });

    const user = await prisma.user.create({
      data: {
        name,
        phone,
        email,
        passwordHash,
        role: 'CUSTOMER',
        area,
        address,
        walletBalance: 0,
        subscriptions: defaultProduct
          ? {
              create: {
                productId: defaultProduct.id,
                status: 'ACTIVE',
                days: {
                  create: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
                    weekday,
                    litres: 1,
                  })),
                },
              },
            }
          : undefined,
      },
    });

    await createSession(user);
  } catch (error) {
    if (error?.code === 'P2002') {
      const fields = error.meta?.target;
      const message = Array.isArray(fields) && fields.includes('phone')
        ? 'This phone number is already registered. Try logging in.'
        : 'This email is already in use.';
      return { success: false, errors: { form: message }, values: raw };
    }
    console.error('Registration failed:', error?.code || error?.name || 'Unknown error');
    return {
      success: false,
      errors: { form: 'We could not complete registration right now. Please try again.' },
      values: raw,
    };
  }

  revalidatePath('/', 'layout');
  redirect('/dashboard?registered=1');
}

export async function loginAction(_prevState, formData) {
  const raw = {
    phone: formData.get('phone'),
    password: formData.get('password'),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: toFieldErrors(parsed), values: raw };
  }

  const { phone, password } = parsed.data;
  let role;

  try {
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      return {
        success: false,
        errors: { form: 'No account found with this phone number.' },
        values: raw,
      };
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return {
        success: false,
        errors: { form: 'Incorrect password. Please try again.' },
        values: raw,
      };
    }

    await createSession(user);
    role = user.role;
  } catch (error) {
    console.error('Login failed:', error?.code || error?.name || 'Unknown error');
    return {
      success: false,
      errors: { form: 'We could not sign you in right now. Please try again.' },
      values: raw,
    };
  }

  revalidatePath('/', 'layout');
  redirect(role === 'ADMIN' ? '/admin' : role === 'DELIVERY_PARTNER' ? '/delivery-partner' : '/dashboard');
}

export async function adminLoginAction(_prevState, formData) {
  const raw = {
    phone: formData.get('phone'),
    password: formData.get('password'),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: toFieldErrors(parsed), values: raw };
  }

  let admin;
  try {
    const user = await prisma.user.findUnique({ where: { phone: parsed.data.phone } });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return {
        success: false,
        errors: { form: 'Unable to sign in with those details. Check your phone number and password.' },
      };
    }
    if (user.role !== 'ADMIN') {
      return {
        success: false,
        errors: { form: 'This account does not have administrator access. Use the customer login instead.' },
      };
    }

    await createSession(user);
    admin = user;
  } catch (error) {
    console.error('Admin login failed:', error?.code || error?.name || 'Unknown error');
    return {
      success: false,
      errors: { form: 'Admin sign-in could not be completed right now. Please try again.' },
    };
  }

  revalidatePath('/', 'layout');
  redirect(admin ? '/admin' : '/admin-login');
}

export async function logoutAction() {
  await destroySession();
  revalidatePath('/', 'layout');
  redirect('/login');
}


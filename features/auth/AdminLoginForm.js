'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { loginSchema } from '@/lib/schemas';
import { adminLoginAction } from './actions';

export default function AdminLoginForm() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrors({});
    const parsed = loginSchema.safeParse({ phone, password });
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0] && !fieldErrors[issue.path[0]]) fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const formData = new FormData();
    formData.set('phone', parsed.data.phone);
    formData.set('password', parsed.data.password);
    startTransition(async () => {
      try {
        const result = await adminLoginAction(null, formData);
        if (result && !result.success) setErrors(result.errors || {});
      } catch {
        setErrors({ form: 'Admin sign-in could not be completed. Please try again.' });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errors.form && (
        <div role="alert" className="rounded-xl border border-red-soft bg-red-light p-3 text-sm text-red-soft">
          {errors.form}
        </div>
      )}
      <Input
        label="Administrator phone number"
        id="admin-phone"
        type="tel"
        placeholder="Enter your 10-digit mobile number"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        error={errors.phone}
        autoComplete="username"
        required
      />
      <Input
        label="Password"
        id="admin-password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
        autoComplete="current-password"
        required
      />
      <Button type="submit" size="lg" className="mt-2 w-full" disabled={isPending}>
        {isPending ? 'Signing in to Admin Portal…' : 'Sign In to Admin Portal'}
      </Button>
      <p className="pt-2 text-center text-sm text-gray-600">
        Customer account? <Link href="/login" className="font-semibold text-green-deep hover:underline">Customer Log In</Link>
      </p>
    </form>
  );
}


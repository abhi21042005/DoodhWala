'use client';

// global error boundary for app router
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';

export default function GlobalError({ error, reset }) {
  const router = useRouter();

  useEffect(() => {
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <div className="dw-state">
      <div className="w-12 h-12 rounded-full bg-red-light text-red-soft flex items-center justify-center font-bold text-lg mb-4">
        !
      </div>
      <h2 className="text-xl font-bold font-serif text-gray-900 mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-gray-600 mb-6">
        {error?.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <div className="flex gap-3">
        <Button onClick={() => reset()} variant="primary">
          Try Again
        </Button>
        <Button onClick={() => router.push('/')} variant="secondary">
          Go Home
        </Button>
      </div>
    </div>
  );
}

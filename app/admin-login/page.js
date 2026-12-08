import Link from 'next/link';
import Card from '@/components/ui/Card';
import AdminLoginForm from '@/features/auth/AdminLoginForm';

export const metadata = {
  title: 'Admin Login | DoodhWala',
  description: 'Sign in to the DoodhWala dairy administration portal.',
};

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-[78vh] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-xl shadow-green-deep/5 lg:grid-cols-[.9fr_1.1fr]">
        <section className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-green-deep p-7 text-white sm:p-10 lg:min-h-[34rem]">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em]">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-warm" /> DoodhWala operations
            </span>
            <h1 className="mt-8 max-w-md font-serif text-4xl font-bold leading-tight sm:text-5xl">A clearer view of every dairy day.</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/75 sm:text-base">
              Review customer subscriptions, daily milk quantities, delivery plans, product orders, and account balances in one portal.
            </p>
          </div>
          <div className="relative z-10 mt-10 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/60">Dairy owner access</p>
              <p className="mt-1 font-serif text-lg font-semibold">Punjab Dairy Network</p>
            </div>
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10 font-serif text-2xl font-bold">D</span>
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full border-[36px] border-white/5" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 top-12 h-40 w-40 rounded-full bg-yellow-warm/10 blur-2xl" />
        </section>

        <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <Link href="/" className="mb-8 text-xs font-semibold text-green-deep hover:underline">← Back to DoodhWala</Link>
          <span className="dw-eyebrow">Separate administrator sign-in</span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-gray-900">Admin Portal</h2>
          <p className="mt-2 mb-6 max-w-lg text-sm leading-6 text-gray-600">
            Sign in with an administrator account to manage subscribers, milk plans, deliveries, and dairy products.
          </p>
          <Card className="p-5 sm:p-7">
            <AdminLoginForm />
          </Card>
          <p className="mt-5 text-center text-[11px] text-gray-500">Administrator access is checked securely before the portal opens.</p>
        </section>
      </div>
    </main>
  );
}


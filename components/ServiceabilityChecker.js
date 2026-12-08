import PostalCodeLookup from '@/components/PostalCodeLookup';

export default function ServiceabilityChecker() {
  return (
    <section className="dw-workspace-panel mx-auto max-w-3xl p-5 sm:p-7" aria-labelledby="serviceability-title">
      <div className="dw-eyebrow">Local delivery areas</div>
      <h2 id="serviceability-title" className="mt-2 font-serif text-2xl text-gray-900 sm:text-3xl">Check your PIN code</h2>
      <p className="mt-2 text-sm text-gray-600">Enter a six-digit PIN to see its postal locality and whether the dairy currently delivers there.</p>
      <div className="mt-4">
        <PostalCodeLookup id="service-pin" />
      </div>
    </section>
  );
}


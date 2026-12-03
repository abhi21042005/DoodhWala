'use client';

export default function Error({ reset }) {
  return <div className="mx-auto max-w-3xl px-4 py-12"><h1 className="font-serif text-3xl">This practical had a rendering error.</h1><p className="mt-2 text-gray-600">The route-level error boundary kept the rest of DoodhWala available.</p><button className="dw-button dw-button-primary mt-4" onClick={() => reset()}>Try again</button></div>;
}

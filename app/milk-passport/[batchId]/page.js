import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Card from '@/components/ui/Card';

export async function generateMetadata({ params }) {
  const { batchId } = await params;
  return { title: `Milk Passport ${batchId.slice(-8)}`, robots: { index: false, follow: false } };
}

export default async function MilkPassportPage({ params }) {
  const { batchId } = await params;
  const batch = await prisma.milkBatch.findUnique({ where: { id: batchId } });
  if (!batch) notFound();

  return (
    <section className="dw-public-page dw-page-wrap py-12 sm:py-16">
      <div className="dw-narrow-wrap">
        <div className="dw-eyebrow">Batch traceability {batch.isDemonstration && '· Demonstration record'}</div>
        <h1 className="mt-3 font-serif text-4xl text-gray-900 sm:text-5xl">Milk Passport</h1>
        <p className="mt-3 max-w-2xl text-gray-600">Recorded batch information associated with DoodhWala milk. This page contains no customer details.</p>
        <Card className="mt-8 space-y-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-gray-500">Batch ID</p><p className="mt-1 break-all font-mono text-sm text-gray-900">{batch.id}</p></div><span className="rounded-full bg-green-light px-3 py-1 text-xs font-semibold text-green-deep">{batch.status.replaceAll('_', ' ')}</span></div>
          <div className="grid gap-4 border-t border-gray-200 pt-5 sm:grid-cols-2">
            <PassportFact label="Milk variety" value={batch.milkVariety} />
            <PassportFact label="Source farm" value={batch.sourceFarm} />
            <PassportFact label="Collection date" value={batch.collectionDate.toISOString().slice(0, 10)} />
            <PassportFact label="Packaging date" value={batch.packagingDate.toISOString().slice(0, 10)} />
            <PassportFact label="Recorded temperature" value={batch.temperatureC === null ? 'Not recorded' : `${batch.temperatureC} °C`} />
            <PassportFact label="Quality information" value={batch.qualityInfo || 'No notes recorded'} />
          </div>
        </Card>
        <Link href="/" className="mt-6 inline-flex text-sm font-semibold text-green-deep underline">Return to DoodhWala</Link>
      </div>
    </section>
  );
}

function PassportFact({ label, value }) {
  return <div><p className="text-xs uppercase tracking-wider text-gray-500">{label}</p><p className="mt-1 text-sm font-medium text-gray-900">{value}</p></div>;
}

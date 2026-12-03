'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import ConceptPlayground from './ConceptPlayground';
import { findConcept } from './catalog';

export default function VivaConcept({ slug, group, dynamicValue }) {
  const [copied, setCopied] = useState(false);
  const concept = findConcept(slug, group);
  const source = `// ${concept?.title || 'DoodhWala practical'}\n// Live implementation: features/viva/ConceptPlayground.js\n// Dedicated route: app/viva/${group === 'React.js' ? 'react' : 'nextjs'}/${slug}/page.js\n\nexport default function PracticalPage() {\n  return <VivaConcept slug="${slug}" group="${group}" />;\n}`;
  const questions = useMemo(() => [
    [`What is ${concept?.title}?`, concept?.definition],
    [`Why use ${concept?.title} in DoodhWala?`, concept?.useCase],
    ['Where can I demonstrate it?', `Open ${concept?.path}; the interactive example is isolated from customer and wallet data.`],
  ], [concept]);
  if (!concept) return <p className="p-8">This practical was not found.</p>;

  async function copyCode() {
    await navigator.clipboard.writeText(source);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/viva" className="text-sm font-semibold text-green-deep">← DevLab index</Link><Link href={concept.group === 'React.js' ? '/viva/react' : '/viva/nextjs'} className="text-sm underline">All {concept.group} practicals</Link></div>
    <header className="dw-workspace-panel space-y-3 p-5 sm:p-8"><span className="text-xs font-bold uppercase tracking-[.18em] text-green-deep">{concept.group} practical</span><h1 className="font-serif text-3xl text-gray-950 sm:text-4xl">{concept.title}{dynamicValue ? `: ${dynamicValue}` : ''}</h1><p className="max-w-3xl text-gray-600">{concept.definition} {concept.useCase}</p><p className="text-sm"><strong>Related production feature:</strong> {concept.group === 'React.js' ? 'The DoodhWala customer and admin interface' : 'Next.js App Router, server actions and API modules'}</p></header>
    <ConceptPlayground slug={slug} group={concept.group} />
    <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><article className="dw-workspace-panel p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-serif text-2xl">Source code</h2><p className="mt-1 text-xs text-gray-500">app/viva/{concept.group === 'React.js' ? 'react' : 'nextjs'}/{slug}/page.js · features/viva/ConceptPlayground.js</p></div><button className="dw-button dw-button-secondary" onClick={copyCode}>{copied ? 'Copied' : 'Copy example'}</button></div><pre className="mt-4 overflow-auto rounded-xl bg-gray-950 p-4 text-xs leading-6 text-green-100">{source}</pre></article><article className="dw-workspace-panel p-5"><h2 className="font-serif text-2xl">Viva questions</h2><div className="mt-4 space-y-4">{questions.map(([question, answer]) => <div key={question}><h3 className="font-semibold">{question}</h3><p className="mt-1 text-sm text-gray-600">{answer}</p></div>)}</div></article></section>
  </div>;
}

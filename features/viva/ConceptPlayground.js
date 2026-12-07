'use client';

import Link from 'next/link';
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import VivaErrorBoundary from './VivaErrorBoundary';
import { useDemoMilkCost } from './useDemoMilkCost';

const LazyMilkPreview = lazy(() => import('./SuspenseMilkPreview'));
const PRODUCTS = [
  { name: 'Desi Cow Milk', price: 62, note: 'Rich native whole milk' },
  { name: 'A2 Gir Cow Milk', price: 85, note: 'Gir breed milk' },
  { name: 'Fresh Paneer', price: 420, note: 'Made to order' },
];

function StableQuantityButton({ onAdd }) {
  return <button className="dw-button dw-button-secondary" onClick={onAdd}>Add 0.5 L</button>;
}
const MemoQuantityButton = memo(StableQuantityButton);

function stateReducer(state, action) {
  switch (action.type) {
    case 'add': return { ...state, litres: Math.min(5, state.litres + 0.5) };
    case 'remove': return { ...state, litres: Math.max(0.5, state.litres - 0.5) };
    case 'pause': return { ...state, status: 'Paused' };
    case 'resume': return { ...state, status: 'Active' };
    default: return state;
  }
}

function DemoError({ shouldThrow }) {
  if (shouldThrow) throw new Error('Intentional isolated Viva Lab error');
  return <p className="rounded-xl bg-green-light p-4 text-sm text-green-deep">The child component rendered successfully.</p>;
}

export default function ConceptPlayground({ slug, group }) {
  const [litres, setLitres] = useState(1);
  const [theme, setTheme] = useState('Morning Pasture');
  const [status, setStatus] = useState('Active');
  const [apiResult, setApiResult] = useState({ slug: null, status: 'Not requested yet', records: null });
  const [contextName, setContextName] = useState('Farm green');
  const [formName, setFormName] = useState('');
  const [formNote, setFormNote] = useState('');
  const [errorDemo, setErrorDemo] = useState(false);
  const [reducerState, dispatch] = useReducer(stateReducer, { litres: 1, status: 'Active' });
  const pinInput = useRef(null);
  const cost = useDemoMilkCost(litres);
  const memoCost = useMemo(() => Number((litres * 62 * 30).toFixed(2)), [litres]);
  const addHalfLitre = useCallback(() => setLitres((value) => Math.min(5, value + 0.5)), []);
  const shouldAutoLoadApi = ['05-useeffect', '17-api-fetching'].includes(slug);
  const currentApiResult = apiResult.slug === slug ? apiResult : null;
  const apiData = currentApiResult?.records ?? null;
  const apiState = currentApiResult?.status ?? (shouldAutoLoadApi ? 'Loading demonstration records…' : 'Not requested yet');

  useEffect(() => {
    if (!['05-useeffect', '17-api-fetching'].includes(slug)) return;
    let active = true;
    fetch('/api/viva/demo')
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || 'Request failed');
        return json;
      })
      .then((json) => { if (active) setApiResult({ slug, records: json.records, status: 'HTTP 200 · Loaded from the isolated demo table' }); })
      .catch((error) => { if (active) setApiResult({ slug, records: null, status: error.message }); });
    return () => { active = false; };
  }, [slug]);

  async function reloadDemoApi() {
    setApiResult({ slug, records: null, status: 'Loading…' });
    try {
      const response = await fetch('/api/viva/demo');
      const json = await response.json();
      setApiResult({ slug, records: json.records || [], status: `HTTP ${response.status} · ${json.records?.length ?? 0} safe demo records` });
    } catch { setApiResult({ slug, records: null, status: 'The demo API is unavailable.' }); }
  }

  function submitDemoForm(event) {
    event.preventDefault();
    setFormNote(formName.trim() ? `Subscription preview saved locally for ${formName.trim()}.` : 'Enter a name first.');
  }

  const demo = (() => {
    if (slug === '01-components' || slug === '02-jsx' || slug === '03-props') return <div className="grid gap-3 sm:grid-cols-2">{PRODUCTS.slice(0, slug === '01-components' ? 2 : 1).map((product) => <article key={product.name} className="rounded-xl border border-gray-200 bg-white p-4"><span className="text-xs uppercase tracking-wide text-green-deep">{slug === '03-props' ? 'Child received props' : 'Reusable product card'}</span><h3 className="mt-2 font-serif text-xl">{product.name}</h3><p className="mt-1 text-sm text-gray-600">{product.note}</p><strong className="mt-3 block">₹{product.price} / litre</strong></article>)}</div>;
    if (slug === '04-usestate' || slug === '08-usememo' || slug === '15-custom-hooks' || slug === '16-lifting-state') return <div className="space-y-4"><div className="flex flex-wrap items-center gap-3"><button className="dw-button dw-button-secondary" onClick={() => setLitres((value) => Math.max(0.5, value - 0.5))}>−</button><strong className="min-w-20 text-center text-2xl">{litres.toFixed(1)} L</strong><button className="dw-button dw-button-primary" onClick={addHalfLitre}>+</button></div><div className="grid gap-3 sm:grid-cols-2"><p className="rounded-xl bg-cream-dark p-4">Daily cost <strong className="block text-xl">₹{cost.toFixed(2)}</strong></p><p className="rounded-xl bg-cream-dark p-4">30-day estimate (useMemo) <strong className="block text-xl">₹{memoCost.toFixed(2)}</strong></p></div><p className="text-xs text-gray-500">State value: <code>{litres}</code> · Shared parent value: <code>{litres}</code></p></div>;
    if (slug === '05-useeffect' || slug === '17-api-fetching') return <div className="space-y-3"><div className="flex items-center justify-between gap-3"><p className="text-sm">{apiState}</p><button className="dw-button dw-button-secondary" onClick={reloadDemoApi}>Fetch again</button></div><pre className="max-h-52 overflow-auto rounded-xl bg-gray-950 p-4 text-xs text-green-100">{JSON.stringify(apiData || [], null, 2)}</pre></div>;
    if (slug === '06-usecontext') return <div className="space-y-3"><p>Shared preference read by the child panel:</p><div className={`rounded-xl p-6 ${theme === 'Morning Pasture' ? 'bg-green-deep text-white' : 'bg-gray-950 text-white'}`}>{contextName} · {theme}</div><button className="dw-button dw-button-secondary" onClick={() => { const next = theme === 'Morning Pasture' ? 'Midnight Farm' : 'Morning Pasture'; setTheme(next); setContextName(next === 'Morning Pasture' ? 'Farm green' : 'Night green'); }}>Change shared preference</button></div>;
    if (slug === '07-useref') return <div className="flex flex-wrap gap-3"><input ref={pinInput} inputMode="numeric" maxLength={6} className="dw-input max-w-52" aria-label="PIN code" placeholder="Six digit PIN" /><button className="dw-button dw-button-primary" onClick={() => pinInput.current?.focus()}>Focus PIN input</button></div>;
    if (slug === '09-usecallback') return <div className="space-y-3"><p>Stable callback reference is passed to a memoized child.</p><MemoQuantityButton onAdd={addHalfLitre} /><p>Parent quantity: <strong>{litres.toFixed(1)} L</strong></p></div>;
    if (slug === '10-usereducer') return <div className="space-y-3"><p>Plan: <strong>{reducerState.litres.toFixed(1)} L · {reducerState.status}</strong></p><div className="flex flex-wrap gap-2"><button className="dw-button dw-button-secondary" onClick={() => dispatch({ type: 'add' })}>Add quantity</button><button className="dw-button dw-button-secondary" onClick={() => dispatch({ type: 'remove' })}>Reduce quantity</button><button className="dw-button dw-button-secondary" onClick={() => dispatch({ type: 'pause' })}>Pause</button><button className="dw-button dw-button-primary" onClick={() => dispatch({ type: 'resume' })}>Resume</button></div></div>;
    if (slug === '11-event-handling') return <div className="space-y-3"><div className="flex flex-wrap gap-2"><button className="dw-button dw-button-primary" onClick={addHalfLitre}>Add half litre</button><button className="dw-button dw-button-secondary" onClick={() => setFormNote('Demo recharge preview only — no payment or wallet was changed.')}>Try simulated recharge</button></div><p className="text-sm">Quantity: {litres.toFixed(1)} L {formNote && `· ${formNote}`}</p></div>;
    if (slug === '12-conditional-rendering') return <div className="space-y-3"><label className="dw-field">Subscription status<select className="dw-input" value={status} onChange={(event) => setStatus(event.target.value)}><option>Active</option><option>Paused</option><option>Cancelled</option></select></label><p className="rounded-xl bg-cream-dark p-4">{status === 'Active' ? 'Your daily delivery is on.' : status === 'Paused' ? 'Deliveries are temporarily paused.' : 'This subscription is cancelled.'}</p></div>;
    if (slug === '13-list-rendering') return <ul className="grid gap-2 sm:grid-cols-2">{PRODUCTS.map((product) => <li className="flex justify-between rounded-xl bg-cream-dark p-3" key={product.name}><span>{product.name}</span><strong>₹{product.price}/L</strong></li>)}</ul>;
    if (slug === '14-controlled-forms' || slug === '18-form-validation') return <form onSubmit={submitDemoForm} className="grid gap-3 sm:grid-cols-[1fr_auto]"><label className="dw-field">Customer name<input className="dw-input" value={formName} onChange={(event) => setFormName(event.target.value)} required minLength={2} /></label><label className="dw-field">Daily quantity<select className="dw-input" value={litres} onChange={(event) => setLitres(Number(event.target.value))}><option value="0.5">0.5 L</option><option value="1">1 L</option><option value="1.5">1.5 L</option><option value="2">2 L</option></select></label><button className="dw-button dw-button-primary sm:col-span-2 sm:justify-self-start" type="submit">Validate preview</button>{formNote && <p className="text-sm sm:col-span-2" role="status">{formNote}</p>}</form>;
    if (slug === '19-suspense') return <div className="space-y-3"><p className="text-sm">React lazy loading displays the fallback until the child module is ready.</p><Suspense fallback={<div className="animate-pulse rounded-xl bg-cream-dark p-6">Loading milk preview…</div>}><LazyMilkPreview /></Suspense></div>;
    if (slug === '20-error-boundary' || slug === '18-error-handling') return <div className="space-y-3"><button className="dw-button dw-button-secondary" onClick={() => setErrorDemo(true)}>Trigger contained error</button><VivaErrorBoundary><DemoError shouldThrow={errorDemo} /></VivaErrorBoundary></div>;
    if (group === 'Next.js') return <NextDemo slug={slug} onReload={reloadDemoApi} apiState={apiState} apiData={apiData} />;
    return null;
  })();

  return <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-2xl text-gray-900">Live practical</h2><span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold">Safe local demo</span></div><div className="dw-workspace-panel min-h-48 p-4 sm:p-6">{demo}</div></section>;
}

function NextDemo({ slug, onReload, apiState, apiData }) {
  const [counter, setCounter] = useState(0);
  const [cookieValue, setCookieValue] = useState('');
  const [locale, setLocale] = useState('en');
  const [loading, setLoading] = useState(false);
  const [edgeData, setEdgeData] = useState(null);
  async function cookieAction(method, value) {
    const result = await fetch('/api/viva/cookie', {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({ value }) : undefined,
    });
    const json = await result.json();
    if (result.ok) setCookieValue(json.value || (json.saved ? value : ''));
  }
  if (slug === '02-nested-routing') return <div className="space-y-3"><p>This is a child view under a nested App Router segment.</p><Link className="dw-button dw-button-primary inline-flex" href="/viva/nextjs/02-nested-routing/details">Open nested details</Link></div>;
  if (slug === '03-dynamic-routing') return <p>Dynamic product ID from the URL is rendered by the route segment. Try <Link className="underline" href="/viva/nextjs/03-dynamic-routing/A2-GIR">A2-GIR</Link>.</p>;
  if (slug === '05-client-component' || slug === '07-csr') return <div className="space-y-3"><p>Browser state: <strong>{counter}</strong></p><button className="dw-button dw-button-primary" onClick={() => setCounter((value) => value + 1)}>Update in browser</button>{slug === '07-csr' && <><button className="dw-button dw-button-secondary ml-2" onClick={onReload}>Fetch API</button><p>{apiState}</p><pre className="max-h-40 overflow-auto rounded-xl bg-gray-950 p-3 text-xs text-green-100">{JSON.stringify(apiData || [], null, 2)}</pre></>}</div>;
  if (slug === '12-cookies') return <div className="space-y-3"><p>Preference: <strong>{cookieValue || 'not read yet'}</strong></p><div className="flex flex-wrap gap-2"><button className="dw-button dw-button-primary" onClick={() => cookieAction('POST', 'milk-green')}>Set demo cookie</button><button className="dw-button dw-button-secondary" onClick={async () => { const result = await fetch('/api/viva/cookie'); const json = await result.json(); setCookieValue(json.value || 'not set'); }}>Read cookie</button><button className="dw-button dw-button-secondary" onClick={() => cookieAction('DELETE')}>Delete cookie</button></div><p className="text-xs text-gray-500">The server sets an HttpOnly preference cookie. It contains no authentication or customer data.</p></div>;
  if (slug === '17-loading') return <div className="space-y-3"><button className="dw-button dw-button-primary" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 800); }}>{loading ? 'Loading…' : 'Show loading state'}</button>{loading && <div className="animate-pulse rounded-xl bg-cream-dark p-5">Loading route data…</div>}</div>;
  if (slug === '23-internationalization') return <div className="space-y-3"><label className="dw-field">Locale<select className="dw-input max-w-48" value={locale} onChange={(event) => setLocale(event.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="pa">ਪੰਜਾਬੀ</option></select></label><p>{locale === 'hi' ? 'ताज़ा दूध हर सुबह' : locale === 'pa' ? 'ਹਰ ਸਵੇਰ ਤਾਜ਼ਾ ਦੁੱਧ' : 'Fresh milk each morning'}</p></div>;
  if (slug === '21-edge-runtime') return <div className="space-y-3"><button className="dw-button dw-button-primary" onClick={async () => { const response = await fetch('/api/viva/edge'); setEdgeData({ status: response.status, ...(await response.json()) }); }}>Call Edge route</button><pre className="overflow-auto rounded-xl bg-gray-950 p-3 text-xs text-green-100">{JSON.stringify(edgeData || { endpoint: '/api/viva/edge', method: 'GET' }, null, 2)}</pre><p className="text-xs text-gray-500">This handler uses web-standard Response APIs and no Node-only modules.</p></div>;
  if (slug === '25-environment-variables') return <p>Safe public label: <code>{process.env.NEXT_PUBLIC_DEMO_LABEL || 'Local DevLab'}</code>. Private values are only read by server code and are never displayed.</p>;
  if (slug === '10-api-routes' || slug === '22-prisma-crud') return <div className="space-y-3"><p>GET /api/viva/demo · {apiState}</p><button className="dw-button dw-button-primary" onClick={onReload}>Read safe demo records</button><pre className="max-h-44 overflow-auto rounded-xl bg-gray-950 p-3 text-xs text-green-100">{JSON.stringify(apiData || [], null, 2)}</pre><Link className="text-sm font-semibold underline" href="/viva/api-playground">Open CRUD playground</Link></div>;
  return <div className="rounded-xl bg-cream-dark p-4"><p className="font-semibold">{slug === '14-protected-routes' ? 'Server authorization' : slug === '15-proxy-middleware' ? 'Next.js 16 Proxy' : 'Next.js App Router'}</p><p className="mt-2 text-sm">This practical is tied to the installed application’s actual route and server behavior. Its source path and related production module are listed above.</p></div>;
}

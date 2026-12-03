'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function VivaApiPlayground() {
  const [records, setRecords] = useState([]);
  const [title, setTitle] = useState('Morning milk reminder');
  const [details, setDetails] = useState('Demo data only');
  const [response, setResponse] = useState(null);
  const [working, setWorking] = useState(false);

  async function run(method, url = '/api/viva/demo', body) {
    setWorking(true);
    try {
      const result = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
      const json = await result.json();
      setResponse({ method, endpoint: url, status: result.status, json });
      if (result.ok || method === 'DELETE') await readRecords();
    } catch (error) {
      setResponse({ method, endpoint: url, status: 'Network error', json: { error: error.message } });
    } finally { setWorking(false); }
  }

  async function readRecords() {
    const result = await fetch('/api/viva/demo', { cache: 'no-store' });
    const json = await result.json();
    setRecords(json.records || []);
  }

  useEffect(() => { void readRecords(); }, []);

  return <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6"><Link href="/viva" className="text-sm font-semibold text-green-deep">← DevLab</Link><header className="dw-workspace-panel p-6"><span className="text-xs font-bold uppercase tracking-widest text-green-deep">Development only · isolated table</span><h1 className="mt-2 font-serif text-4xl">API & CRUD playground</h1><p className="mt-3 text-gray-600">These operations can only read and change <code>VivaDemoRecord</code>. Production returns 404; customer, subscription and wallet data are not reachable here.</p></header><div className="grid gap-6 lg:grid-cols-2"><section className="dw-workspace-panel space-y-4 p-5"><h2 className="font-serif text-2xl">Execute HTTP methods</h2><label className="dw-field">Title<input className="dw-input" value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} /></label><label className="dw-field">Details<textarea className="dw-input min-h-20" value={details} maxLength={500} onChange={(event) => setDetails(event.target.value)} /></label><div className="flex flex-wrap gap-2"><button disabled={working} className="dw-button dw-button-primary" onClick={() => run('GET')}>GET</button><button disabled={working} className="dw-button dw-button-secondary" onClick={() => run('POST', '/api/viva/demo', { title, details })}>POST</button>{records[0] && <><button disabled={working} className="dw-button dw-button-secondary" onClick={() => run('PUT', '/api/viva/demo', { id: records[0].id, title, details })}>PUT first</button><button disabled={working} className="dw-button dw-button-secondary" onClick={() => run('PATCH', '/api/viva/demo', { id: records[0].id, details })}>PATCH first</button><button disabled={working} className="dw-button dw-button-secondary" onClick={() => run('DELETE', `/api/viva/demo?id=${encodeURIComponent(records[0].id)}`)}>DELETE first</button></>}</div><p className="text-xs text-gray-500">PUT/PATCH use the first row; DELETE removes only that demo row.</p>{response && <div><h3 className="font-semibold">{response.method} {response.endpoint} · HTTP {response.status}</h3><pre className="mt-2 max-h-60 overflow-auto rounded-xl bg-gray-950 p-4 text-xs text-green-100">{JSON.stringify(response.json, null, 2)}</pre></div>}</section><section className="dw-workspace-panel p-5"><h2 className="font-serif text-2xl">Database demo records ({records.length})</h2><ul className="mt-4 space-y-2">{records.map((record) => <li key={record.id} className="rounded-xl bg-cream-dark p-3"><strong>{record.title}</strong><p className="mt-1 text-sm text-gray-600">{record.details}</p><code className="text-xs">{record.id}</code></li>)}</ul>{records.length === 0 && <p className="mt-3 text-sm text-gray-500">Create a demo record with POST.</p>}</section></div></div>;
}

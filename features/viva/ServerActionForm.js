'use client';

import { useActionState } from 'react';
import { saveVivaNote } from './actions';

export default function ServerActionForm() {
  const [state, action, pending] = useActionState(saveVivaNote, null);
  return <form action={action} className="dw-workspace-panel mx-auto mt-6 max-w-4xl space-y-3 p-5"><h2 className="font-serif text-2xl">Server Action form</h2><label className="dw-field">Demo note title<input className="dw-input" name="title" minLength={2} maxLength={80} required defaultValue="Server Action practical" /></label><label className="dw-field">Details<textarea className="dw-input" name="details" maxLength={500} defaultValue="This entry is isolated Viva demo data." /></label><button disabled={pending} className="dw-button dw-button-primary" type="submit">{pending ? 'Saving…' : 'Save with Server Action'}</button>{state?.message && <p role="status" className="text-sm text-green-deep">{state.message}</p>}{state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}</form>;
}

'use client';

import { useState } from 'react';
import { completeAssignedDeliveryAction } from '@/features/partner/actions';

export default function PartnerPortal({ assignments }) {
  return <section className="space-y-4">{assignments.length === 0 ? <div className="dw-empty-state">No deliveries are assigned to your route. Contact the dairy administrator if you expected a stop.</div> : assignments.map((assignment) => <AssignmentCard key={assignment.id} assignment={assignment} />)}</section>;
}

function AssignmentCard({ assignment }) {
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);
  const delivery = assignment.delivery;
  const customer = delivery.subscription.user;

  async function finish(status) {
    setWorking(true);
    const formData = new FormData();
    formData.set('assignmentId', assignment.id);
    formData.set('status', status);
    formData.set('failureReason', reason);
    const result = await completeAssignedDeliveryAction(formData);
    setMessage(result.success ? (status === 'DELIVERED' ? 'Delivery completed and wallet charged.' : 'Failure reason recorded. The delivery was not billed.') : result.error);
    setWorking(false);
  }

  return <article className="dw-workspace-panel space-y-4 p-4 sm:p-5"><header className="flex flex-wrap justify-between gap-3"><div><span className="text-xs uppercase tracking-wider text-gray-500">{delivery.date.toISOString().slice(0, 10)}</span><h2 className="mt-1 font-serif text-2xl text-gray-900">{delivery.subscription.product.name} · {delivery.litres} L</h2></div><span className="h-fit rounded-full bg-green-light px-3 py-1 text-xs font-semibold text-green-deep">{assignment.status.replaceAll('_', ' ')}</span></header><div className="grid gap-3 rounded-xl bg-cream-dark p-4 text-sm sm:grid-cols-2"><p><strong>Customer</strong><br />{customer.name} · {customer.phone}</p><p><strong>Area</strong><br />{customer.area || 'Not recorded'}</p><p className="sm:col-span-2"><strong>Delivery address</strong><br />{customer.address || 'Not recorded'}</p></div>{assignment.status === 'ASSIGNED' && <div className="flex flex-col gap-3 sm:flex-row sm:items-end"><button className="dw-button dw-button-primary" type="button" disabled={working} onClick={() => finish('DELIVERED')}>{working ? 'Saving…' : 'Mark delivered'}</button><label className="dw-field flex-1">If delivery failed, enter a reason<input className="dw-input" value={reason} onChange={(event) => setReason(event.target.value)} maxLength="300" placeholder="Required to mark a failed delivery" /></label><button className="dw-button dw-button-secondary" type="button" disabled={working || reason.trim().length < 3} onClick={() => finish('FAILED')}>Mark failed</button></div>}{message && <p className="text-sm text-gray-700" role="status">{message}</p>}</article>;
}

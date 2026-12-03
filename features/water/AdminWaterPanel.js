'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatDateFull } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import {
  createWaterOptionAction,
  updateWaterOptionAction,
  updateWaterOrderStatusAction,
} from './actions';

const ORDER_ACTIONS = {
  PENDING: [
    { status: 'CONFIRMED', label: 'Confirm', style: 'bg-green-deep text-white hover:bg-green-mid' },
    { status: 'CANCELLED', label: 'Cancel', style: 'border border-red-soft text-red-soft hover:bg-red-light' },
  ],
  CONFIRMED: [
    { status: 'OUT_FOR_DELIVERY', label: 'Start delivery', style: 'bg-green-deep text-white hover:bg-green-mid' },
    { status: 'CANCELLED', label: 'Cancel', style: 'border border-red-soft text-red-soft hover:bg-red-light' },
  ],
  OUT_FOR_DELIVERY: [
    { status: 'DELIVERED', label: 'Mark delivered', style: 'bg-green-deep text-white hover:bg-green-mid' },
    { status: 'CANCELLED', label: 'Cancel', style: 'border border-red-soft text-red-soft hover:bg-red-light' },
  ],
  DELIVERED: [],
  CANCELLED: [],
};

function WaterOptionForm({ option }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateWaterOptionAction(option.id, formData);
      if (!result.success) {
        setError(result.error || 'Could not update this size.');
        return;
      }
      addToast(`${formData.get('sizeLabel')} saved.`, 'success');
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-[1fr_10rem_auto_auto] items-end gap-3 rounded-lg border border-gray-200 p-3">
      <label className="dw-field">
        Size label
        <input
          name="sizeLabel"
          defaultValue={option.sizeLabel}
          required
          maxLength={80}
          className="dw-input"
        />
      </label>
      <label className="dw-field">
        Price per container (₹)
        <input
          name="price"
          type="number"
          defaultValue={option.price}
          min="1"
          max="100000"
          step="0.01"
          required
          className="dw-input font-mono"
        />
      </label>
      <label className="flex items-center gap-2 pb-2 text-xs text-gray-700">
        <input name="active" type="checkbox" defaultChecked={option.active} className="accent-green-deep" />
        Available
      </label>
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Saving…' : 'Save size'}
      </Button>
      {error && <p role="alert" className="sm:col-span-4 text-xs text-red-soft">{error}</p>}
    </form>
  );
}

function WaterOrderRow({ order }) {
  const addToast = useUiStore((state) => state.addToast);
  const [isPending, startTransition] = useTransition();
  const actions = ORDER_ACTIONS[order.status] || [];

  const updateStatus = (status) => {
    startTransition(async () => {
      const result = await updateWaterOrderStatusAction(order.id, status);
      if (!result.success) {
        addToast(result.error || 'Could not update the order.', 'error');
        return;
      }
      addToast(`Water order marked ${status.replaceAll('_', ' ').toLowerCase()}.`, 'success');
    });
  };

  return (
    <tr className="align-top hover:bg-cream-dark/30">
      <td className="px-4 py-3">
        <strong className="block text-gray-900">{order.user.name}</strong>
        <span className="text-xs font-mono text-gray-500">{order.user.phone}</span>
      </td>
      <td className="px-4 py-3 text-xs text-gray-600 min-w-48">{order.address}</td>
      <td className="px-4 py-3 text-xs">
        <strong className="block text-gray-900">{order.optionLabel} × {order.quantity}</strong>
        <span className="font-mono text-gray-600">{formatRupees(order.unitPrice)} each</span>
      </td>
      <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateFull(order.deliveryDate)}</td>
      <td className="px-4 py-3 text-right font-mono text-xs font-bold">{formatRupees(order.total)}</td>
      <td className="px-4 py-3">
        <span className="block text-[10px] font-semibold uppercase text-gray-600 mb-2">
          {order.status.replaceAll('_', ' ')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {actions.map((action) => (
            <button
              key={action.status}
              type="button"
              disabled={isPending}
              onClick={() => updateStatus(action.status)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold disabled:opacity-50 ${action.style}`}
            >
              {action.label}
            </button>
          ))}
          {actions.length === 0 && <span className="text-[11px] text-gray-400">No further actions</span>}
        </div>
        {order.note && <p className="mt-2 text-[11px] text-gray-500">Note: {order.note}</p>}
      </td>
    </tr>
  );
}

export default function AdminWaterPanel({ options, orders }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [createError, setCreateError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleCreateOption = (event) => {
    event.preventDefault();
    setCreateError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await createWaterOptionAction(formData);
      if (!result.success) {
        setCreateError(result.error || 'Could not add this size.');
        return;
      }
      form.reset();
      addToast('Water size added to the customer catalog.', 'success');
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-serif text-gray-900">Drinking water orders</h2>
        <p className="mt-1 text-xs text-gray-600">
          Set the sizes and prices customers can order, then confirm bookings and track delivery status.
        </p>
      </div>

      <Card className="p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-serif font-bold text-gray-900">Customer size and price catalog</h3>
          <p className="mt-1 text-xs text-gray-500">Enter your actual prices per container; customers only see active options.</p>
        </div>

        <form onSubmit={handleCreateOption} className="grid grid-cols-1 sm:grid-cols-[1fr_12rem_auto] items-end gap-3 rounded-lg bg-cream-dark p-3">
          <label className="dw-field">
            New size (for example, 20 L jar)
            <input
              name="sizeLabel"
              required
              minLength={2}
              maxLength={80}
              placeholder="20 L jar"
              className="dw-input"
            />
          </label>
          <label className="dw-field">
            Price per container (₹)
            <input
              name="price"
              type="number"
              min="1"
              max="100000"
              step="0.01"
              required
              placeholder="Enter price"
              className="dw-input font-mono"
            />
          </label>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Adding…' : 'Add size'}
          </Button>
        </form>
        {createError && <p role="alert" className="text-xs text-red-soft">{createError}</p>}

        {options.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            Add at least one size and price before customers can book water.
          </p>
        ) : (
          <div className="space-y-2">
            {options.map((option) => <WaterOptionForm key={option.id} option={option} />)}
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-serif font-bold text-gray-900">Customer bookings ({orders.length})</h3>
        </div>
        {orders.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">New water orders will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-semibold uppercase text-gray-500">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Delivery date</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status / actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => <WaterOrderRow key={order.id} order={order} />)}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

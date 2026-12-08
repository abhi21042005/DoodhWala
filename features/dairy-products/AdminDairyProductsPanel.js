'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatDateFull } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import { PAYMENT_METHODS } from '@/features/wallet/paymentMethods';
import {
  createDairyProductOptionAction,
  updateDairyProductOptionAction,
  updateDairyProductOrderStatusAction,
} from './actions';

const PRODUCT_NAMES = { GHEE: 'Ghee', PANEER: 'Paneer' };
const ORDER_ACTIONS = {
  PENDING: [
    { status: 'CONFIRMED', label: 'Confirm', style: 'bg-green-deep text-white hover:bg-green-mid' },
    { status: 'CANCELLED', label: 'Cancel', style: 'border border-red-soft text-red-soft hover:bg-red-light' },
  ],
  CONFIRMED: [
    { status: 'PACKED', label: 'Mark packed', style: 'bg-green-deep text-white hover:bg-green-mid' },
    { status: 'CANCELLED', label: 'Cancel', style: 'border border-red-soft text-red-soft hover:bg-red-light' },
  ],
  PACKED: [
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

function ProductOptionForm({ option }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateDairyProductOptionAction(option.id, formData);
      if (!result.success) {
        setError(result.error || 'Could not update this pack.');
        return;
      }
      addToast('Product pack saved.', 'success');
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-200 p-4 md:grid-cols-2 xl:grid-cols-4">
      <label className="dw-field">
        Product
        <select name="category" defaultValue={option.category} className="dw-input">
          <option value="GHEE">Ghee</option>
          <option value="PANEER">Paneer</option>
        </select>
      </label>
      <label className="dw-field">
        Product name
        <input name="displayName" defaultValue={option.displayName || PRODUCT_NAMES[option.category]} required minLength={2} maxLength={100} className="dw-input" />
      </label>
      <label className="dw-field">
        Pack label
        <input name="packLabel" defaultValue={option.packLabel} required maxLength={80} className="dw-input" />
      </label>
      <label className="dw-field">
        Price per pack (₹)
        <input name="price" type="number" defaultValue={option.price} min="1" max="100000" step="0.01" required className="dw-input font-mono" />
      </label>
      <label className="dw-field md:col-span-2 xl:col-span-4">
        Description
        <textarea name="description" defaultValue={option.description} rows="2" maxLength={800} className="dw-input min-h-20 resize-y" />
      </label>
      <label className="dw-field">
        Product image
        <select name="imageUrl" defaultValue={option.imageUrl || ''} className="dw-input">
          <option value="">Use the standard product image</option>
          <option value="/images/products/ghee.webp">Ghee image</option>
          <option value="/images/products/paneer.webp">Paneer image</option>
        </select>
      </label>
      <label className="dw-field">
        Stock on hand (blank = unlimited)
        <input name="stockQuantity" type="number" defaultValue={option.stockQuantity ?? ''} min="0" max="100000" step="1" className="dw-input" />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-xs font-medium text-gray-700">
        <input name="active" type="checkbox" defaultChecked={option.active && !option.archived} className="accent-green-deep" /> Published in catalog
      </label>
      <label className="flex min-h-11 items-center gap-2 text-xs font-medium text-gray-700">
        <input name="deliveryAvailable" type="checkbox" defaultChecked={option.deliveryAvailable} className="accent-green-deep" /> Available for delivery
      </label>
      <label className="flex min-h-11 items-center gap-2 text-xs font-medium text-gray-700">
        <input name="archived" type="checkbox" defaultChecked={option.archived} className="accent-green-deep" /> Archived
      </label>
      <Button type="submit" size="sm" disabled={isPending}>{isPending ? 'Saving…' : 'Save pack'}</Button>
      {error && <p role="alert" className="text-xs text-red-soft md:col-span-2 xl:col-span-4">{error}</p>}
    </form>
  );
}

function DairyProductOrderRow({ order }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [isPending, startTransition] = useTransition();
  const actions = ORDER_ACTIONS[order.status] || [];

  const updateStatus = (status) => {
    startTransition(async () => {
      const result = await updateDairyProductOrderStatusAction(order.id, status);
      if (!result.success) {
        addToast(result.error || 'Could not update the order.', 'error');
        return;
      }
      addToast(`Order marked ${status.replaceAll('_', ' ').toLowerCase()}.`, 'success');
      router.refresh();
    });
  };

  return (
    <tr className="align-top hover:bg-cream-dark/30">
      <td className="px-4 py-3"><strong className="block text-gray-900">{order.user.name}</strong><span className="font-mono text-xs text-gray-500">{order.user.phone}</span></td>
      <td className="min-w-48 px-4 py-3 text-xs text-gray-600">{order.address}</td>
      <td className="px-4 py-3 text-xs"><strong className="block text-gray-900">{order.productName} · {order.packLabel} × {order.quantity}</strong><span className="font-mono text-gray-600">{formatRupees(order.unitPrice)} each</span><span className="mt-1 block text-gray-500">PIN {order.pinCode || '—'}</span></td>
      <td className="whitespace-nowrap px-4 py-3 text-xs">{formatDateFull(order.deliveryDate)}</td>
      <td className="px-4 py-3 text-right font-mono text-xs font-bold">{formatRupees(order.total)}</td>
      <td className="px-4 py-3 text-xs">
        <strong className="block text-gray-800">{PAYMENT_METHODS.find((method) => method.id === order.paymentMethod)?.name || 'Not selected'}</strong>
        <span className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${order.paymentStatus === 'SIMULATED' ? 'bg-amber-100 text-amber-900' : 'bg-gray-100 text-gray-600'}`}>
          {order.paymentStatus === 'SIMULATED' ? 'Demo checkout · no real charge' : 'Awaiting checkout'}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="mb-2 block text-[10px] font-semibold uppercase text-gray-600">{order.status.replaceAll('_', ' ')}</span>
        <div className="flex flex-wrap gap-1.5">
          {actions.map((action) => (
            <button key={action.status} type="button" disabled={isPending} onClick={() => updateStatus(action.status)} className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-50 ${action.style}`}>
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

export default function AdminDairyProductsPanel({ options, orders }) {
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
      const result = await createDairyProductOptionAction(formData);
      if (!result.success) {
        setCreateError(result.error || 'Could not add this pack.');
        return;
      }
      form.reset();
      addToast('Pack added to the customer catalog.', 'success');
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-serif text-gray-900">Ghee & paneer orders</h2>
          <p className="mt-1 text-xs text-gray-600">Manage product details, pack sizes, prices, stock, and delivery availability, then review customer checkouts.</p>
      </div>

      <Card className="space-y-4 p-5 sm:p-6">
        <div>
          <h3 className="font-serif font-bold text-gray-900">Product catalog</h3>
          <p className="mt-1 text-xs text-gray-500">Set the published details and prices. Blank stock means inventory is not tracked.</p>
        </div>
        <form onSubmit={handleCreateOption} className="grid grid-cols-1 items-end gap-3 rounded-xl bg-cream-dark p-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="dw-field">
            Product
            <select name="category" defaultValue="GHEE" className="dw-input">
              <option value="GHEE">Ghee</option>
              <option value="PANEER">Paneer</option>
            </select>
          </label>
          <label className="dw-field">
            Product name
            <input name="displayName" required minLength={2} maxLength={100} placeholder="Ghee or Paneer" className="dw-input" />
          </label>
          <label className="dw-field">
            Pack label (e.g. 500 g jar)
            <input name="packLabel" required minLength={2} maxLength={80} placeholder="Enter a pack size" className="dw-input" />
          </label>
          <label className="dw-field">
            Price per pack (₹)
            <input name="price" type="number" min="1" max="100000" step="0.01" required placeholder="Enter price" className="dw-input font-mono" />
          </label>
          <label className="dw-field md:col-span-2 xl:col-span-4">
            Description
            <textarea name="description" rows="2" maxLength={800} placeholder="Describe this dairy product" className="dw-input min-h-20 resize-y" />
          </label>
          <label className="dw-field">
            Product image
            <select name="imageUrl" defaultValue="" className="dw-input">
              <option value="">Use the standard product image</option>
              <option value="/images/products/ghee.webp">Ghee image</option>
              <option value="/images/products/paneer.webp">Paneer image</option>
            </select>
          </label>
          <label className="dw-field">
            Stock on hand (blank = unlimited)
            <input name="stockQuantity" type="number" min="0" max="100000" step="1" placeholder="Not tracked" className="dw-input" />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-xs font-medium text-gray-700">
            <input name="deliveryAvailable" type="checkbox" defaultChecked className="accent-green-deep" /> Available for delivery
          </label>
          <Button type="submit" disabled={isPending}>{isPending ? 'Adding…' : 'Add pack'}</Button>
        </form>
        {createError && <p role="alert" className="text-xs text-red-soft">{createError}</p>}

        {options.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 p-4 text-sm text-gray-500">Add a pack and price to make ghee or paneer available for customer orders.</p>
        ) : (
          <div className="space-y-2">{options.map((option) => <ProductOptionForm key={option.id} option={option} />)}</div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-4">
          <h3 className="font-serif font-bold text-gray-900">Customer orders ({orders.length})</h3>
        </div>
        {orders.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">New ghee and paneer orders will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[1160px] text-left text-sm">
              <thead><tr className="border-b border-gray-200 bg-gray-50 text-[10px] font-semibold uppercase text-gray-500">
                <th className="px-4 py-3">Customer</th><th className="px-4 py-3">Address</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Delivery date</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status / actions</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">{orders.map((order) => <DairyProductOrderRow key={order.id} order={order} />)}</tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}


'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatDateFull } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import { PAYMENT_METHODS } from '@/features/wallet/paymentMethods';
import { cancelDairyProductOrderAction } from './actions';

const STATUS_STYLES = {
  PENDING: 'bg-cream-dark text-gray-700',
  CONFIRMED: 'bg-blue-milk-light text-gray-700',
  PACKED: 'bg-amber-100 text-amber-900',
  OUT_FOR_DELIVERY: 'bg-terracotta-light text-terracotta',
  DELIVERED: 'bg-green-light text-green-deep',
  CANCELLED: 'bg-red-light text-red-soft',
};

export default function ProductOrderHistory({ orders }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [pendingId, setPendingId] = useState(null);
  const [isPending, startTransition] = useTransition();

  const cancelOrder = (orderId) => {
    if (!window.confirm('Cancel this pending ghee or paneer order?')) return;
    setPendingId(orderId);
    startTransition(async () => {
      const result = await cancelDairyProductOrderAction(orderId);
      setPendingId(null);
      if (!result.success) {
        addToast(result.error || 'Could not cancel this order.', 'error');
        return;
      }
      addToast('Order cancelled.', 'success');
      router.refresh();
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4">
        <h2 className="font-serif font-bold text-gray-900">Your ghee & paneer orders</h2>
      </div>
      {orders.length === 0 ? (
        <p className="p-6 text-sm text-gray-500">Your product orders will appear here.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
              <div className="space-y-1">
                <p className="font-semibold text-gray-900">{order.productName} · {order.packLabel} × {order.quantity}</p>
                <p className="text-xs text-gray-600">Delivery: {formatDateFull(order.deliveryDate)}</p>
                {order.pinCode && <p className="text-xs text-gray-600">PIN: {order.pinCode}</p>}
                <p className="text-xs text-gray-600">{order.address}</p>
                {order.note && <p className="text-xs text-gray-500">Note: {order.note}</p>}
                <p className="font-mono text-xs text-gray-700">{formatRupees(order.unitPrice)} each · Total {formatRupees(order.total)}</p>
                <p className="text-xs text-gray-600">
                  Payment: {PAYMENT_METHODS.find((method) => method.id === order.paymentMethod)?.name || 'Not selected'} · {order.paymentStatus === 'SIMULATED' ? 'Demo checkout recorded (no real charge)' : 'Awaiting checkout'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${STATUS_STYLES[order.status] || STATUS_STYLES.PENDING}`}>
                  {order.status.replaceAll('_', ' ')}
                </span>
                {order.status === 'PENDING' && (
                  <Button type="button" variant="secondary" size="sm" disabled={isPending && pendingId === order.id} onClick={() => cancelOrder(order.id)}>
                    {isPending && pendingId === order.id ? 'Cancelling…' : 'Cancel'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}


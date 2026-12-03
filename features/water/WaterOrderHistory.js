'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { formatDateFull } from '@/lib/dates';
import { formatRupees } from '@/lib/money';
import { useUiStore } from '@/stores/uiStore';
import { cancelWaterOrderAction } from './actions';

const STATUS_STYLES = {
  PENDING: 'bg-cream-dark text-gray-700',
  CONFIRMED: 'bg-blue-milk-light text-gray-700',
  OUT_FOR_DELIVERY: 'bg-terracotta-light text-terracotta',
  DELIVERED: 'bg-green-light text-green-deep',
  CANCELLED: 'bg-red-light text-red-soft',
};

export default function WaterOrderHistory({ orders }) {
  const router = useRouter();
  const addToast = useUiStore((state) => state.addToast);
  const [pendingId, setPendingId] = useState(null);
  const [isPending, startTransition] = useTransition();

  const cancelOrder = (orderId) => {
    if (!window.confirm('Cancel this pending water booking?')) return;
    setPendingId(orderId);
    startTransition(async () => {
      const result = await cancelWaterOrderAction(orderId);
      setPendingId(null);
      if (!result.success) {
        addToast(result.error || 'Could not cancel this booking.', 'error');
        return;
      }
      addToast('Water booking cancelled.', 'success');
      router.refresh();
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="font-serif font-bold text-gray-900">Your water bookings</h2>
      </div>

      {orders.length === 0 ? (
        <p className="p-6 text-sm text-gray-500">Your water delivery bookings will appear here.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {orders.map((order) => (
            <div key={order.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-gray-900">
                  {order.optionLabel} × {order.quantity}
                </p>
                <p className="text-xs text-gray-600">Delivery: {formatDateFull(order.deliveryDate)}</p>
                <p className="text-xs text-gray-600">{order.address}</p>
                {order.note && <p className="text-xs text-gray-500">Note: {order.note}</p>}
                <p className="text-xs font-mono text-gray-700">
                  {formatRupees(order.unitPrice)} each · Total {formatRupees(order.total)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${STATUS_STYLES[order.status] || STATUS_STYLES.PENDING}`}>
                  {order.status.replaceAll('_', ' ')}
                </span>
                {order.status === 'PENDING' && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isPending && pendingId === order.id}
                    onClick={() => cancelOrder(order.id)}
                  >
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

import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/format';

export const ReturnsRefundsPage: React.FC = () => {
  const { orders, returns, createReturn } = useDukaan();
  const { showToast } = useToast();

  const [orderId, setOrderId] = useState(orders[0]?.id ?? '');
  const selectedOrder = orders.find((o) => o.id === orderId) ?? orders[0];
  const [productName, setProductName] = useState(selectedOrder?.items[0]?.productName ?? '');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !reason.trim()) {
      showToast('Please enter a return reason', { type: 'error' });
      return;
    }
    const item = selectedOrder.items.find((i) => i.productName === productName) || selectedOrder.items[0];
    const qty = Math.max(1, Number(quantity) || 1);
    const refundAmount = (item?.price ?? 40) * qty;
    createReturn({
      orderId: selectedOrder.id,
      productName: item?.productName ?? productName,
      quantity: qty,
      refundAmount,
      reason: reason.trim(),
    });
    setReason('');
    showToast('Return request logged', { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns & Refunds"
        subtitle="Manage customer product returns, exchange requests, and refund statuses."
        backTo="/app/sales"
        backLabel="Back to Sales & Orders"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 h-fit">
          <h2 className="text-base font-semibold text-ink-primary mb-4 flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-brand" />
            Log Return Request
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <Select
              label="Select Order"
              value={orderId}
              onChange={(e) => {
                setOrderId(e.target.value);
                const ord = orders.find((o) => o.id === e.target.value);
                if (ord?.items[0]) setProductName(ord.items[0].productName);
              }}
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} — {o.customerName}
                </option>
              ))}
            </Select>
            <Select label="Returned Product" value={productName} onChange={(e) => setProductName(e.target.value)}>
              {(selectedOrder?.items ?? []).map((item) => (
                <option key={item.productId} value={item.productName}>
                  {item.productName} (Qty: {item.quantity})
                </option>
              ))}
            </Select>
            <Input label="Quantity Returned" type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            <Input label="Return Reason" required placeholder="e.g. Damaged seal or wrong variant" value={reason} onChange={(e) => setReason(e.target.value)} />
            <Button type="submit" className="w-full">Submit Return</Button>
          </form>
        </Card>

        <Card padding="none" className="lg:col-span-8">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-base font-semibold text-ink-primary">Return & Refund History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Return #</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Refund</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {returns.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-ink-primary">{r.returnNumber}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{r.orderNumber}</td>
                    <td className="px-4 py-3 text-ink-primary">{r.customerName}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {r.productName} (×{r.quantity})
                      <span className="block text-[11px]">{r.reason}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink-primary">{formatINR(r.refundAmount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={r.status === 'Refunded' ? 'success' : r.status === 'Approved' ? 'info' : 'warning'}>
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

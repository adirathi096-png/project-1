import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Printer, ShoppingCart, XCircle } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Modal, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, formatINR } from '@/utils/format';

export const OrderDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrderStatus, shop } = useDukaan();
  const { showToast } = useToast();
  const [cancelOpen, setCancelOpen] = useState(false);

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-6 w-6" />}
        title="Order not found"
        description="The requested order could not be located."
        action={<Button onClick={() => navigate('/app/sales')}>Back to Sales</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        subtitle={`${formatDateTime(order.date)} • ${order.customerName}`}
        backTo="/app/sales"
        backLabel="Back to Sales & Orders"
        badge={
          <Badge variant={order.orderStatus === 'Completed' ? 'success' : order.orderStatus === 'Cancelled' ? 'error' : 'info'}>
            {order.orderStatus}
          </Badge>
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => window.print()} icon={<Printer className="h-3.5 w-3.5" />}>
              Print Receipt
            </Button>
            {order.orderStatus !== 'Cancelled' && (
              <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)} icon={<XCircle className="h-3.5 w-3.5" />}>
                Cancel Order
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print-area">
        <Card padding="none" className="lg:col-span-8">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary">Product Breakdown</h2>
            <span className="text-xs text-ink-secondary">{shop.shopName}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Unit Price</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-5 py-3 font-medium text-ink-primary">{item.productName}</td>
                    <td className="px-5 py-3 text-ink-secondary">{item.quantity}</td>
                    <td className="px-5 py-3 text-ink-secondary">{formatINR(item.price)}</td>
                    <td className="px-5 py-3 text-right font-semibold text-ink-primary">{formatINR(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line p-5 space-y-1.5 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Discount</span>
              <span>-{formatINR(order.discount)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Tax</span>
              <span>{formatINR(order.tax)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-ink-primary pt-2 border-t border-line">
              <span>Grand Total</span>
              <span className="text-brand">{formatINR(order.total)}</span>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-4 space-y-4">
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-ink-primary">Customer & Payment</h2>
            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Customer</span>
                <span className="font-semibold text-ink-primary">{order.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Method</span>
                <span className="font-semibold text-ink-primary">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Status</span>
                <Badge variant={order.paymentStatus === 'Paid' ? 'success' : 'warning'}>{order.paymentStatus}</Badge>
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-ink-primary">Order Timeline</h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink-primary">Order Created</p>
                  <p className="text-ink-secondary">{formatDateTime(order.date)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink-primary">Inventory Deducted & Billed</p>
                  <p className="text-ink-secondary">Status: {order.orderStatus}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel Order">
        <div className="space-y-4">
          <p className="text-sm text-ink-secondary">
            Cancel <strong className="text-ink-primary">{order.orderNumber}</strong> and mark payment as refunded?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Keep Order</Button>
            <Button
              variant="danger"
              onClick={() => {
                updateOrderStatus(order.id, 'Cancelled');
                setCancelOpen(false);
                showToast(`${order.orderNumber} cancelled`, { type: 'info' });
              }}
            >
              Confirm Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

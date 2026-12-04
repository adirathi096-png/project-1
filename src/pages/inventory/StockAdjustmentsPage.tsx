import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { StockAdjustment } from '@/types';
import { formatDateTime } from '@/utils/format';

export const StockAdjustmentsPage: React.FC = () => {
  const { products, adjustments, adjustStock } = useDukaan();
  const { showToast } = useToast();

  const activeProducts = products.filter((p) => !p.archived);
  const [productId, setProductId] = useState(activeProducts[0]?.id ?? '');
  const [type, setType] = useState<StockAdjustment['type']>('add');
  const [quantity, setQuantity] = useState('10');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!productId || !qty || qty <= 0 || !reason.trim()) {
      showToast('Please select a product, positive quantity, and reason', { type: 'error' });
      return;
    }
    adjustStock({ productId, type, quantity: qty, reason: reason.trim() });
    showToast('Stock adjusted successfully', { type: 'success' });
    setReason('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Adjustments"
        subtitle="Log manual stock additions, damages, or physical shelf audit corrections."
        backTo="/app/inventory"
        backLabel="Back to Inventory"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 h-fit">
          <h2 className="text-base font-semibold text-ink-primary mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-brand" />
            Record Adjustment
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Select Product" value={productId} onChange={(e) => setProductId(e.target.value)}>
              {activeProducts.length === 0 ? (
                <option value="">No products in Inventory yet</option>
              ) : (
                activeProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.stock})
                  </option>
                ))
              )}
            </Select>
            <Select
              label="Adjustment Type"
              value={type}
              onChange={(e) => setType(e.target.value as StockAdjustment['type'])}
            >
              <option value="add">Add Stock (+)</option>
              <option value="remove">Remove Stock (-)</option>
              <option value="damage">Damaged / Expired (-)</option>
              <option value="audit">Shelf Audit Correction (-)</option>
            </Select>
            <Input
              label="Quantity"
              type="number"
              required
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <Input
              label="Reason"
              required
              placeholder="e.g. Morning delivery or damaged pack"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Apply Stock Adjustment
            </Button>
          </form>
        </Card>

        <Card padding="none" className="lg:col-span-8">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-base font-semibold text-ink-primary">Adjustment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {adjustments.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-medium text-ink-primary">{a.productName}</td>
                    <td className="px-4 py-3">
                      <Badge variant={a.type === 'add' ? 'success' : a.type === 'damage' ? 'error' : 'warning'}>
                        {a.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink-primary">
                      {a.type === 'add' ? `+${a.quantity}` : `-${a.quantity}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{a.reason}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">{formatDateTime(a.date)}</td>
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

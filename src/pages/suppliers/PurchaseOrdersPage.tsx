import React, { useState } from 'react';
import { PackageCheck, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Input, PageHeader, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/format';

export const PurchaseOrdersPage: React.FC = () => {
  const { suppliers, products, purchaseOrders, createPurchaseOrder, receivePurchaseOrder } = useDukaan();
  const { showToast } = useToast();

  const activeProducts = products.filter((p) => !p.archived);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '');
  const [expectedDate, setExpectedDate] = useState('2026-12-06');
  const [selectedProdId, setSelectedProdId] = useState(activeProducts[2]?.id ?? activeProducts[0]?.id ?? '');
  const [qty, setQty] = useState('30');
  const [items, setItems] = useState<{ productId: string; quantity: number }[]>(() =>
    activeProducts[2] ? [{ productId: activeProducts[2].id, quantity: 30 }] : []
  );

  const addLine = () => {
    const q = Math.max(1, Number(qty) || 10);
    setItems((prev) => {
      const exists = prev.find((i) => i.productId === selectedProdId);
      if (exists) {
        return prev.map((i) => (i.productId === selectedProdId ? { ...i, quantity: i.quantity + q } : i));
      }
      return [...prev, { productId: selectedProdId, quantity: q }];
    });
  };

  const totalCost = items.reduce((sum, item) => {
    const p = products.find((x) => x.id === item.productId);
    return sum + (p ? p.purchasePrice * item.quantity : 0);
  }, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Add at least one product to the PO', { type: 'error' });
      return;
    }
    const po = createPurchaseOrder({ supplierId, expectedDate, items });
    showToast(`Purchase Order ${po.poNumber} created`, { type: 'success' });
    setItems([]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        subtitle="Create supplier purchase orders and receive stock directly into inventory."
        backTo="/app/suppliers"
        backLabel="Back to Suppliers"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 h-fit space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Create Purchase Order</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Supplier" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <Input label="Expected Delivery Date" type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />

            <div className="border-t border-line pt-3 space-y-2">
              <div className="grid grid-cols-12 gap-2 items-end">
                <Select
                  label="Product"
                  className="col-span-7"
                  value={selectedProdId}
                  onChange={(e) => setSelectedProdId(e.target.value)}
                >
                  {activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatINR(p.purchasePrice)})
                    </option>
                  ))}
                </Select>
                <Input label="Qty" type="number" min={1} className="col-span-3" value={qty} onChange={(e) => setQty(e.target.value)} />
                <div className="col-span-2">
                  <Button type="button" variant="secondary" className="w-full" onClick={addLine} aria-label="Add product">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                {items.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  return (
                    <div key={item.productId} className="flex items-center justify-between text-xs rounded-lg border border-line bg-surface-secondary/50 px-3 py-2">
                      <span className="font-medium text-ink-primary truncate flex-1">{p.name}</span>
                      <span className="px-2 text-ink-secondary">×{item.quantity}</span>
                      <span className="font-semibold text-ink-primary">{formatINR(p.purchasePrice * item.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((i) => i.productId !== item.productId))}
                        className="ml-2 text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3 text-sm font-bold">
              <span>PO Total Cost</span>
              <span className="text-brand">{formatINR(totalCost)}</span>
            </div>

            <Button type="submit" className="w-full">
              Place Purchase Order
            </Button>
          </form>
        </Card>

        <Card padding="none" className="lg:col-span-7">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-base font-semibold text-ink-primary">Purchase Orders List</h2>
          </div>
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-line">
            {purchaseOrders.map((po) => (
              <div key={po.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink-primary">{po.poNumber}</p>
                    <p className="text-xs text-ink-secondary">{po.supplierName} • {po.items.length} item(s)</p>
                  </div>
                  <Badge variant={po.status === 'Received' ? 'success' : po.status === 'In Transit' ? 'info' : 'warning'}>
                    {po.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">Expected: {po.expectedDate}</span>
                  <span className="text-sm font-bold text-ink-primary">{formatINR(po.total)}</span>
                </div>
                {po.status !== 'Received' && (
                  <div className="flex justify-end pt-1">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => {
                        receivePurchaseOrder(po.id);
                        showToast(`Stock received for ${po.poNumber}`, {
                          type: 'success',
                          description: 'Inventory quantities updated automatically.',
                        });
                      }}
                      icon={<PackageCheck className="h-3.5 w-3.5" />}
                    >
                      Receive Stock
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">PO #</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {purchaseOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="px-4 py-3 font-semibold text-ink-primary">{po.poNumber}</td>
                    <td className="px-4 py-3 text-xs text-ink-primary">
                      {po.supplierName}
                      <span className="block text-ink-secondary">{po.items.length} item(s)</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{po.expectedDate}</td>
                    <td className="px-4 py-3 font-semibold text-ink-primary">{formatINR(po.total)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={po.status === 'Received' ? 'success' : po.status === 'In Transit' ? 'info' : 'warning'}>
                        {po.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {po.status !== 'Received' ? (
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => {
                            receivePurchaseOrder(po.id);
                            showToast(`Stock received for ${po.poNumber}`, {
                              type: 'success',
                              description: 'Inventory quantities updated automatically.',
                            });
                          }}
                          icon={<PackageCheck className="h-3.5 w-3.5" />}
                        >
                          Receive Stock
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-secondary">Completed</span>
                      )}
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

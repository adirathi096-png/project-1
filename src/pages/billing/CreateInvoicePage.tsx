import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Save, Trash2 } from 'lucide-react';
import { Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { Invoice, OrderItem, PaymentMethod } from '@/types';
import { formatINR } from '@/utils/format';

export const CreateInvoicePage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invoices, customers, products, businessPrefs, createInvoice, updateInvoice } = useDukaan();
  const { showToast } = useToast();

  const existing = id ? invoices.find((i) => i.id === id) : undefined;
  const activeProducts = products.filter((p) => !p.archived);

  const [customerId, setCustomerId] = useState(existing?.customerId ?? customers[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(existing?.paymentMethod ?? 'UPI');
  const [status, setStatus] = useState<Invoice['status']>(existing?.status ?? 'Paid');
  const [discount, setDiscount] = useState(String(existing?.discount ?? 0));
  const [taxRate, setTaxRate] = useState(String(existing?.taxRate ?? businessPrefs.defaultTaxRate));
  const [notes, setNotes] = useState(existing?.notes ?? 'Thank you for shopping with us!');
  const [selectedProductId, setSelectedProductId] = useState(activeProducts[0]?.id ?? '');
  const [items, setItems] = useState<OrderItem[]>(
    existing?.items ??
      (activeProducts[0]
        ? [
            {
              productId: activeProducts[0].id,
              productName: activeProducts[0].name,
              quantity: 2,
              price: activeProducts[0].sellingPrice,
              total: activeProducts[0].sellingPrice * 2,
            },
          ]
        : [])
  );

  const handleAddLine = () => {
    const prod = activeProducts.find((p) => p.id === selectedProductId);
    if (!prod) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === prod.id);
      if (idx >= 0) {
        return prev.map((i, k) =>
          k === idx ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price } : i
        );
      }
      return [
        ...prev,
        { productId: prod.id, productName: prod.name, quantity: 1, price: prod.sellingPrice, total: prod.sellingPrice },
      ];
    });
  };

  const updateLineQty = (idx: number, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((_, k) => k !== idx));
      return;
    }
    setItems((prev) => prev.map((i, k) => (k === idx ? { ...i, quantity: qty, total: qty * i.price } : i)));
  };

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const discNum = Math.max(0, Number(discount) || 0);
  const taxNum = Math.max(0, Number(taxRate) || 0);
  const taxable = Math.max(0, subtotal - discNum);
  const taxAmount = Math.round(((taxable * taxNum) / 100) * 100) / 100;
  const total = Math.round((taxable + taxAmount) * 100) / 100;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Add at least one item to the invoice', { type: 'error' });
      return;
    }
    if (existing) {
      updateInvoice(existing.id, {
        customerId,
        dueDate,
        paymentMethod,
        status,
        discount: discNum,
        taxRate: taxNum,
        taxAmount,
        subtotal,
        total,
        items,
        notes,
      });
      showToast(`Updated ${existing.invoiceNumber}`, { type: 'success' });
      navigate(`/app/billing/${existing.id}`);
    } else {
      const created = createInvoice({
        customerId,
        items,
        discount: discNum,
        taxRate: taxNum,
        paymentMethod,
        dueDate,
        status,
        notes,
      });
      showToast(`Created ${created.invoiceNumber}`, { type: 'success' });
      navigate(`/app/billing/${created.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={existing ? `Edit ${existing.invoiceNumber}` : 'Create Invoice'}
        subtitle="Build an itemized GST invoice with live preview."
        backTo="/app/billing"
        backLabel="Back to Billing"
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="walkin">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </Select>
            <Input label="Due Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <Select label="Payment Method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Udhaar / Credit">Udhaar / Credit</option>
            </Select>
            <Select label="Invoice Status" value={status} onChange={(e) => setStatus(e.target.value as Invoice['status'])}>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Draft">Draft</option>
            </Select>
          </div>

          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex gap-2 items-end">
              <Select
                label="Add Product"
                className="flex-1"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                {activeProducts.length === 0 ? (
                  <option value="">No products in Inventory yet</option>
                ) : (
                  activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatINR(p.sellingPrice)}
                    </option>
                  ))
                )}
              </Select>
              <Button type="button" variant="secondary" onClick={handleAddLine} icon={<Plus className="h-4 w-4" />}>
                Add Item
              </Button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-secondary/40 px-3 py-2 text-sm">
                  <span className="font-medium text-ink-primary flex-1 truncate">{item.productName}</span>
                  <input
                    type="number"
                    min={1}
                    aria-label={`Quantity for ${item.productName}`}
                    value={item.quantity}
                    onChange={(e) => updateLineQty(idx, Number(e.target.value))}
                    className="w-16 h-8 rounded border border-line bg-surface-main px-2 text-center text-xs"
                  />
                  <span className="w-20 text-right font-semibold text-ink-primary">{formatINR(item.total)}</span>
                  <button
                    type="button"
                    onClick={() => updateLineQty(idx, 0)}
                    aria-label="Remove line"
                    className="text-red-500 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-line pt-4">
            <Input label="Discount (₹)" type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
            <Select label="GST Rate (%)" value={taxRate} onChange={(e) => setTaxRate(e.target.value)}>
              <option value="0">0%</option>
              <option value="5">5% GST</option>
              <option value="12">12% GST</option>
              <option value="18">18% GST</option>
            </Select>
          </div>

          <Textarea label="Invoice Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Card>

        {/* Live Invoice Preview */}
        <Card className="lg:col-span-5 h-fit space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Live Invoice Preview</h2>
          <div className="rounded-xl border border-line bg-surface-secondary/40 p-4 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Customer</span>
              <span className="font-semibold text-ink-primary">
                {customers.find((c) => c.id === customerId)?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Line Items</span>
              <span className="font-semibold text-ink-primary">{items.length}</span>
            </div>
            <div className="border-t border-line pt-2 space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Discount</span>
                <span>-{formatINR(discNum)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>GST ({taxNum}%)</span>
                <span>{formatINR(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-ink-primary pt-2 border-t border-line">
                <span>Total</span>
                <span className="text-brand">{formatINR(total)}</span>
              </div>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" icon={<Save className="h-4 w-4" />}>
            {existing ? 'Update Invoice' : 'Save & View Invoice'}
          </Button>
        </Card>
      </form>
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Button, Card, Input, PageHeader, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { PaymentMethod } from '@/types';
import { formatINR } from '@/utils/format';

export const CreateSalePage: React.FC = () => {
  const navigate = useNavigate();
  const { products, customers, createSale } = useDukaan();
  const { showToast } = useToast();

  const availableProducts = products.filter((p) => !p.archived && p.stock > 0);
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [discount, setDiscount] = useState('0');
  const [taxRate, setTaxRate] = useState('0');
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>(() =>
    availableProducts[0] ? [{ productId: availableProducts[0].id, quantity: 2 }] : []
  );

  const addItem = (productId: string) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === productId);
      if (exists) {
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.productId);
    return sum + (prod ? prod.sellingPrice * item.quantity : 0);
  }, 0);

  const discNum = Math.max(0, Number(discount) || 0);
  const taxNum = Math.max(0, Number(taxRate) || 0);
  const taxable = Math.max(0, subtotal - discNum);
  const taxAmount = Math.round((taxable * taxNum) / 100);
  const total = taxable + taxAmount;

  const handleConfirmSale = () => {
    if (cart.length === 0) {
      showToast('Add at least one product to the sale', { type: 'error' });
      return;
    }
    try {
      const order = createSale({
        customerId,
        items: cart,
        discount: discNum,
        taxRate: taxNum,
        paymentMethod,
      });
      showToast(`Sale ${order.orderNumber} recorded!`, {
        type: 'success',
        description: `${formatINR(order.total)} • Stock updated automatically.`,
      });
      navigate(`/app/sales/${order.id}`);
    } catch (err) {
      showToast('Sale validation failed', {
        type: 'error',
        description: err instanceof Error ? err.message : 'Invalid sale quantities or stock.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create New Sale (POS)"
        subtitle="Select items, adjust quantities, and record a counter sale. Inventory updates immediately."
        backTo="/app/sales"
        backLabel="Back to Sales"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Product Selector */}
        <Card className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Select Products</h2>
          {availableProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line p-6 text-center space-y-2">
              <p className="text-sm font-medium text-ink-primary">No in-stock products yet</p>
              <p className="text-xs text-ink-secondary">Add your store products in Inventory before creating a sale.</p>
              <Button size="sm" onClick={() => navigate('/app/inventory/new')} icon={<Plus className="h-3.5 w-3.5" />}>
                Add Product
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {availableProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addItem(p.id)}
                className="text-left rounded-xl border border-line bg-surface-secondary/40 p-3 hover:border-brand hover:bg-brand-light/30 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-primary truncate">{p.name}</p>
                  <p className="text-xs text-ink-secondary">
                    {formatINR(p.sellingPrice)} • {p.stock} {p.unit} left
                  </p>
                </div>
                <span className="h-7 w-7 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            ))}
            </div>
          )}
        </Card>

        {/* Cart & Checkout Summary */}
        <Card className="lg:col-span-5 space-y-4 h-fit">
          <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-brand" />
            Current Bill ({cart.length} items)
          </h2>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-xs text-ink-secondary py-6 text-center">Click products on the left to add them.</p>
            ) : (
              cart.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-secondary/40 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink-primary truncate">{prod.name}</p>
                      <p className="text-ink-secondary">{formatINR(prod.sellingPrice)} each</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -1)}
                        aria-label="Decrease quantity"
                        className="h-6 w-6 rounded border border-line bg-surface-card flex items-center justify-center"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 1)}
                        aria-label="Increase quantity"
                        className="h-6 w-6 rounded border border-line bg-surface-card flex items-center justify-center"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -item.quantity)}
                        aria-label="Remove item"
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line">
            <Select label="Customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="walkin">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Select
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            >
              <option value="UPI">UPI (GPay / PhonePe)</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Udhaar / Credit">Udhaar / Credit</option>
            </Select>
            <Input label="Discount (₹)" type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
            <Select label="GST Tax (%)" value={taxRate} onChange={(e) => setTaxRate(e.target.value)}>
              <option value="0">0% (Included / Exempt)</option>
              <option value="5">5% GST</option>
              <option value="12">12% GST</option>
              <option value="18">18% GST</option>
            </Select>
          </div>

          <div className="border-t border-line pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Discount</span>
              <span>-{formatINR(discNum)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Tax ({taxNum}%)</span>
              <span>{formatINR(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-ink-primary pt-2 border-t border-line">
              <span>Payable Total</span>
              <span className="text-brand">{formatINR(total)}</span>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handleConfirmSale} icon={<Check className="h-4 w-4" />}>
            Confirm & Record Sale
          </Button>
        </Card>
      </div>
    </div>
  );
};

import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit3, Package, SlidersHorizontal } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatDateTime, formatINR } from '@/utils/format';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, orders, adjustments, purchaseOrders } = useDukaan();

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <EmptyState
        icon={<Package className="h-6 w-6" />}
        title="Product not found"
        description="This product may have been archived or removed."
        action={<Button onClick={() => navigate('/app/inventory')}>Back to Inventory</Button>}
      />
    );
  }

  const productOrders = orders.filter((o) => o.items.some((i) => i.productId === product.id));
  const productAdjustments = adjustments.filter((a) => a.productId === product.id);
  const productPOs = purchaseOrders.filter((po) => po.items.some((i) => i.productId === product.id));

  const margin = product.sellingPrice - product.purchasePrice;
  const marginPct = Math.round((margin / product.sellingPrice) * 100);

  const chartData = [
    { week: 'Wk 1', units: Math.max(8, Math.round(product.soldThisMonth * 0.2)) },
    { week: 'Wk 2', units: Math.max(10, Math.round(product.soldThisMonth * 0.24)) },
    { week: 'Wk 3', units: Math.max(12, Math.round(product.soldThisMonth * 0.26)) },
    { week: 'Wk 4', units: Math.max(14, Math.round(product.soldThisMonth * 0.3)) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        subtitle={`SKU: ${product.sku} • Barcode: ${product.barcode} • ${product.category}`}
        backTo="/app/inventory"
        backLabel="Inventory"
        badge={
          <Badge variant={product.status === 'out_of_stock' ? 'error' : product.status === 'low_stock' ? 'warning' : 'success'}>
            {product.status === 'out_of_stock' ? 'Out of Stock' : product.status === 'low_stock' ? 'Low Stock' : 'In Stock'}
          </Badge>
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/inventory/adjustments')} icon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
              Adjust Stock
            </Button>
            <Button size="sm" onClick={() => navigate(`/app/inventory/${product.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
              Edit Product
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Current Stock</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{product.stock} {product.unit}</p>
          <p className="text-[11px] text-ink-secondary">Min level: {product.minStock}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Selling Price</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(product.sellingPrice)}</p>
          <p className="text-[11px] text-ink-secondary">Purchase: {formatINR(product.purchasePrice)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Profit Margin</p>
          <p className="text-2xl font-bold text-brand mt-1">{formatINR(margin)}</p>
          <p className="text-[11px] text-ink-secondary">{marginPct}% per {product.unit}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Sold This Month</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{product.soldThisMonth}</p>
          <p className="text-[11px] text-ink-secondary">Rev: {formatINR(product.soldThisMonth * product.sellingPrice)}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <h2 className="text-base font-semibold text-ink-primary mb-1">Product Weekly Demand</h2>
          <p className="text-xs text-ink-secondary mb-4">Units sold per week (sample performance trend)</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="units" name="Units Sold" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-ink-primary">Product Information</h2>
          <p className="text-sm text-ink-secondary">{product.description}</p>
          <div className="divide-y divide-line text-xs pt-2">
            <div className="py-2 flex justify-between">
              <span className="text-ink-secondary">Category</span>
              <span className="font-medium text-ink-primary">{product.category}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-ink-secondary">Stock Valuation</span>
              <span className="font-medium text-ink-primary">{formatINR(product.stock * product.purchasePrice)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-ink-secondary">Last Updated</span>
              <span className="font-medium text-ink-primary">{formatDateTime(product.lastUpdated)}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <h2 className="text-base font-semibold text-ink-primary mb-3">Sales History</h2>
          {productOrders.length === 0 ? (
            <p className="text-xs text-ink-secondary">No recent orders recorded for this SKU.</p>
          ) : (
            <div className="divide-y divide-line text-sm">
              {productOrders.map((ord) => {
                const line = ord.items.find((i) => i.productId === product.id);
                return (
                  <div key={ord.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink-primary">{ord.orderNumber} • {ord.customerName}</p>
                      <p className="text-xs text-ink-secondary">{formatDateTime(ord.date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-ink-primary">{line?.quantity} {product.unit}</p>
                      <p className="text-xs text-brand">{formatINR(line?.total ?? 0)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-ink-primary mb-3">Purchase & Stock Adjustments</h2>
          <div className="space-y-2.5 text-sm">
            {productAdjustments.map((adj) => (
              <div key={adj.id} className="rounded-lg border border-line bg-surface-secondary/50 p-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink-primary capitalize">{adj.type} adjustment</p>
                  <p className="text-xs text-ink-secondary">{adj.reason}</p>
                </div>
                <Badge variant={adj.type === 'add' ? 'success' : 'warning'}>
                  {adj.type === 'add' ? `+${adj.quantity}` : `-${adj.quantity}`}
                </Badge>
              </div>
            ))}
            {productPOs.map((po) => (
              <div key={po.id} className="rounded-lg border border-line bg-surface-secondary/50 p-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink-primary">{po.poNumber} • {po.supplierName}</p>
                  <p className="text-xs text-ink-secondary">Expected: {po.expectedDate}</p>
                </div>
                <Badge variant={po.status === 'Received' ? 'success' : 'info'}>{po.status}</Badge>
              </div>
            ))}
            {productAdjustments.length === 0 && productPOs.length === 0 && (
              <p className="text-xs text-ink-secondary">No recent stock adjustments or POs.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

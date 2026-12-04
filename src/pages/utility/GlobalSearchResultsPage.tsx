import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BarChart3, FileText, Package, Search, ShoppingCart, Truck, Users } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

const REPORT_SHORTCUTS = [
  { name: 'Daily Sales Report', to: '/app/reports' },
  { name: 'Profit & Finance Overview', to: '/app/finance' },
  { name: 'AI Business Insights', to: '/app/insights' },
  { name: 'Sales Forecasting', to: '/app/forecasting' },
];

export const GlobalSearchResultsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') || '';
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState('all');

  const { products, customers, orders, invoices, suppliers } = useDukaan();

  const q = query.trim().toLowerCase();

  const matches = useMemo(() => {
    const prods = products.filter(
      (p) => !p.archived && (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );
    const custs = customers.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
    const ords = orders.filter(
      (o) => !q || o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)
    );
    const invs = invoices.filter(
      (i) => !q || i.invoiceNumber.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q)
    );
    const sups = suppliers.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
    const reps = REPORT_SHORTCUTS.filter((r) => !q || r.name.toLowerCase().includes(q));
    return { prods, custs, ords, invs, sups, reps };
  }, [q, products, customers, orders, invoices, suppliers]);

  const totalCount =
    matches.prods.length +
    matches.custs.length +
    matches.ords.length +
    matches.invs.length +
    matches.sups.length +
    matches.reps.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Search Results"
        subtitle={q ? `Showing ${totalCount} matching results for "${query}"` : 'Search across products, customers, orders, invoices, suppliers, and reports.'}
      />

      <Card padding="sm" className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Type to search across your entire shop..."
            className="w-full h-10 rounded-control border border-line bg-surface-main pl-9 pr-4 text-sm text-ink-primary focus:outline-none focus:border-brand"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'products', label: `Products (${matches.prods.length})` },
            { id: 'customers', label: `Customers (${matches.custs.length})` },
            { id: 'orders', label: `Orders (${matches.ords.length})` },
            { id: 'invoices', label: `Invoices (${matches.invs.length})` },
            { id: 'suppliers', label: `Suppliers (${matches.sups.length})` },
            { id: 'reports', label: `Reports (${matches.reps.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                category === tab.id
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-surface-secondary text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {totalCount === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No matches found"
          description={`Nothing matched "${query}". Try searching for Parle-G, Amul, Ramesh, or INV-2026.`}
        />
      ) : (
        <div className="space-y-5">
          {(category === 'all' || category === 'products') && matches.prods.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <Package className="h-4 w-4 text-brand" /> Products
              </h2>
              <div className="divide-y divide-line">
                {matches.prods.map((p) => (
                  <Link key={p.id} to={`/app/inventory/${p.id}`} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-ink-secondary">{p.sku} • {p.category}</p>
                    </div>
                    <Badge variant={p.stock === 0 ? 'error' : 'success'}>{formatINR(p.sellingPrice)} • {p.stock} left</Badge>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {(category === 'all' || category === 'customers') && matches.custs.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <Users className="h-4 w-4 text-brand" /> Customers
              </h2>
              <div className="divide-y divide-line">
                {matches.custs.map((c) => (
                  <Link key={c.id} to={`/app/customers/${c.id}`} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <div>
                      <p className="text-sm font-semibold">{c.name}</p>
                      <p className="text-xs text-ink-secondary">{c.phone}</p>
                    </div>
                    <span className="text-xs font-semibold text-ink-primary">{formatINR(c.totalPurchases)} spent</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {(category === 'all' || category === 'orders') && matches.ords.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-brand" /> Orders
              </h2>
              <div className="divide-y divide-line">
                {matches.ords.map((o) => (
                  <Link key={o.id} to={`/app/sales/${o.id}`} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <div>
                      <p className="text-sm font-semibold">{o.orderNumber} — {o.customerName}</p>
                      <p className="text-xs text-ink-secondary">{o.paymentMethod}</p>
                    </div>
                    <span className="text-sm font-bold">{formatINR(o.total)}</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {(category === 'all' || category === 'invoices') && matches.invs.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <FileText className="h-4 w-4 text-brand" /> Invoices
              </h2>
              <div className="divide-y divide-line">
                {matches.invs.map((inv) => (
                  <Link key={inv.id} to={`/app/billing/${inv.id}`} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <div>
                      <p className="text-sm font-semibold">{inv.invoiceNumber} — {inv.customerName}</p>
                      <p className="text-xs text-ink-secondary">Due {inv.dueDate}</p>
                    </div>
                    <Badge variant={inv.status === 'Paid' ? 'success' : 'warning'}>{formatINR(inv.total)}</Badge>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {(category === 'all' || category === 'suppliers') && matches.sups.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand" /> Suppliers
              </h2>
              <div className="divide-y divide-line">
                {matches.sups.map((s) => (
                  <Link key={s.id} to={`/app/suppliers/${s.id}`} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <div>
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-ink-secondary">{s.category}</p>
                    </div>
                    <span className="text-xs text-ink-secondary">{s.phone}</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {(category === 'all' || category === 'reports') && matches.reps.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-brand" /> Reports & Analytics
              </h2>
              <div className="divide-y divide-line">
                {matches.reps.map((r) => (
                  <Link key={r.name} to={r.to} className="py-2.5 flex items-center justify-between hover:text-brand">
                    <span className="text-sm font-semibold">{r.name}</span>
                    <span className="text-xs text-brand">Open →</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

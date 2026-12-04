import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  FileText,
  Package,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const RECENT_KEY = 'dukaanos_recent_searches';

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { products, customers, orders, invoices, suppliers } = useDukaan();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const saveRecent = (term: string) => {
    if (!term.trim()) return;
    const next = [term.trim(), ...recent.filter((r) => r !== term.trim())].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const go = (path: string, term?: string) => {
    if (term) saveRecent(term);
    onClose();
    navigate(path);
  };

  const quickActions = [
    { label: 'Add Product', icon: Plus, path: '/app/inventory/new', shortcut: 'Inventory' },
    { label: 'Create New Sale', icon: ShoppingCart, path: '/app/sales/new', shortcut: 'POS' },
    { label: 'Create Invoice', icon: Receipt, path: '/app/billing/new', shortcut: 'Billing' },
    { label: 'Add Expense', icon: Wallet, path: '/app/expenses/new', shortcut: 'Expenses' },
    { label: 'Open AI Assistant', icon: Bot, path: '/app/assistant', shortcut: 'AI' },
    { label: 'Open Reports', icon: BarChart3, path: '/app/reports', shortcut: 'Analytics' },
  ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      products: products
        .filter((p) => !p.archived && (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)))
        .slice(0, 4),
      customers: customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
        .slice(0, 3),
      orders: orders
        .filter((o) => o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q))
        .slice(0, 3),
      invoices: invoices
        .filter((i) => i.invoiceNumber.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
        .slice(0, 3),
      suppliers: suppliers
        .filter((s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, products, customers, orders, invoices, suppliers]);

  const hasMatches =
    results &&
    (results.products.length > 0 ||
      results.customers.length > 0 ||
      results.orders.length > 0 ||
      results.invoices.length > 0 ||
      results.suppliers.length > 0);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global search and command palette"
    >
      <div
        className="w-full max-w-2xl rounded-card border border-line bg-surface-card shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 text-ink-secondary shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                go(`/app/search?q=${encodeURIComponent(query.trim())}`, query);
              }
            }}
            placeholder="Search products, customers, orders, invoices, or run an action..."
            className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-secondary focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-ink-secondary hover:bg-surface-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {!results && (
            <>
              <div>
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                  Quick Actions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {quickActions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => go(act.path)}
                      className="flex items-center justify-between rounded-control px-3 py-2 text-left text-sm text-ink-primary hover:bg-surface-secondary transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="h-7 w-7 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                          <act.icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-medium">{act.label}</span>
                      </span>
                      <span className="text-[11px] text-ink-secondary">{act.shortcut}</span>
                    </button>
                  ))}
                </div>
              </div>

              {recent.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                    Recent Searches
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-line bg-surface-secondary px-3 py-1 text-xs text-ink-primary hover:border-brand/50"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {results && !hasMatches && (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-ink-primary">No results found for "{query}"</p>
              <p className="text-xs text-ink-secondary mt-1">
                Try searching by product name, SKU, order #, invoice #, or customer name.
              </p>
            </div>
          )}

          {results && hasMatches && (
            <div className="space-y-3">
              {results.products.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                    Products
                  </p>
                  {results.products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => go(`/app/inventory/${p.id}`, p.name)}
                      className="w-full flex items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-secondary"
                    >
                      <span className="flex items-center gap-2.5">
                        <Package className="h-4 w-4 text-brand" />
                        <span className="font-medium text-ink-primary">{p.name}</span>
                        <span className="text-xs text-ink-secondary">{p.sku}</span>
                      </span>
                      <span className="text-xs font-medium text-ink-primary">
                        {formatINR(p.sellingPrice)} • {p.stock} left
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.customers.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                    Customers
                  </p>
                  {results.customers.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => go(`/app/customers/${c.id}`, c.name)}
                      className="w-full flex items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-secondary"
                    >
                      <span className="flex items-center gap-2.5">
                        <Users className="h-4 w-4 text-brand" />
                        <span className="font-medium text-ink-primary">{c.name}</span>
                      </span>
                      <span className="text-xs text-ink-secondary">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.orders.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                    Orders
                  </p>
                  {results.orders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => go(`/app/sales/${o.id}`, o.orderNumber)}
                      className="w-full flex items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-secondary"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShoppingCart className="h-4 w-4 text-brand" />
                        <span className="font-medium text-ink-primary">{o.orderNumber}</span>
                        <span className="text-xs text-ink-secondary">{o.customerName}</span>
                      </span>
                      <span className="text-xs font-medium text-ink-primary">{formatINR(o.total)}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.invoices.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                    Invoices
                  </p>
                  {results.invoices.map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => go(`/app/billing/${inv.id}`, inv.invoiceNumber)}
                      className="w-full flex items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-secondary"
                    >
                      <span className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-brand" />
                        <span className="font-medium text-ink-primary">{inv.invoiceNumber}</span>
                        <span className="text-xs text-ink-secondary">{inv.customerName}</span>
                      </span>
                      <span className="text-xs font-medium text-ink-primary">{formatINR(inv.total)}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.suppliers.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                    Suppliers
                  </p>
                  {results.suppliers.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go(`/app/suppliers/${s.id}`, s.name)}
                      className="w-full flex items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-secondary"
                    >
                      <span className="flex items-center gap-2.5">
                        <Truck className="h-4 w-4 text-brand" />
                        <span className="font-medium text-ink-primary">{s.name}</span>
                      </span>
                      <span className="text-xs text-ink-secondary">{s.category}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-line px-2">
                <button
                  type="button"
                  onClick={() => go(`/app/search?q=${encodeURIComponent(query.trim())}`, query)}
                  className="w-full text-center text-xs font-medium text-brand hover:underline py-1"
                >
                  View all search results for "{query}" →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-secondary/70 px-4 py-2 text-[11px] text-ink-secondary">
          <span>Press Enter for full search results</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};

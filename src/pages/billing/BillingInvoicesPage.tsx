import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Eye, Plus, Receipt, Search } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatIndianDate, formatINR } from '@/utils/format';

export const BillingInvoicesPage: React.FC = () => {
  const navigate = useNavigate();
  const { invoices, duplicateInvoice } = useDukaan();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return invoices.filter((inv) => {
      const matchQ = !q || inv.invoiceNumber.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || inv.status === statusFilter;
      return matchQ && matchS;
    });
  }, [invoices, search, statusFilter]);

  const statusBadge = (s: string) => {
    if (s === 'Paid') return <Badge variant="success">Paid</Badge>;
    if (s === 'Overdue') return <Badge variant="error">Overdue</Badge>;
    if (s === 'Unpaid') return <Badge variant="warning">Unpaid</Badge>;
    return <Badge variant="neutral">Draft</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Invoices"
        subtitle="Create GST-ready invoices, track unpaid bills, and print clean customer receipts."
        actions={
          <Button size="sm" onClick={() => navigate('/app/billing/new')} icon={<Plus className="h-3.5 w-3.5" />}>
            Create Invoice
          </Button>
        }
      />

      <Card padding="none">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or customer..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-9 pr-3 text-sm text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>
          <select
            aria-label="Filter invoice status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Overdue">Overdue</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Receipt className="h-6 w-6" />}
              title="No invoices found"
              description="Create your first GST invoice or adjust the filter."
              action={<Button size="sm" onClick={() => navigate('/app/billing/new')}>Create Invoice</Button>}
            />
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-line">
              {filtered.map((inv) => (
                <div key={inv.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/app/billing/${inv.id}`} className="text-sm font-bold text-ink-primary hover:text-brand">
                        {inv.invoiceNumber}
                      </Link>
                      <p className="text-xs text-ink-secondary">{inv.customerName}</p>
                    </div>
                    {statusBadge(inv.status)}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-secondary">
                      Issued {formatIndianDate(inv.issueDate)} • Due {formatIndianDate(inv.dueDate)}
                    </span>
                    <span className="text-sm font-bold text-ink-primary">{formatINR(inv.total)}</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        const copy = duplicateInvoice(inv.id);
                        if (copy) showToast(`Duplicated as ${copy.invoiceNumber}`, { type: 'success' });
                      }}
                      icon={<Copy className="h-3.5 w-3.5" />}
                    >
                      Duplicate
                    </Button>
                    <Button variant="outline" size="xs" onClick={() => navigate(`/app/billing/${inv.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Issue Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-surface-secondary/40">
                    <td className="px-4 py-3 font-semibold text-ink-primary">
                      <Link to={`/app/billing/${inv.id}`} className="hover:text-brand">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-primary">{inv.customerName}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{formatIndianDate(inv.issueDate)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{formatIndianDate(inv.dueDate)}</td>
                    <td className="px-4 py-3 font-bold text-ink-primary">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3">{statusBadge(inv.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="xs" onClick={() => navigate(`/app/billing/${inv.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            const copy = duplicateInvoice(inv.id);
                            if (copy) {
                              showToast(`Duplicated as ${copy.invoiceNumber}`, { type: 'success' });
                            }
                          }}
                          icon={<Copy className="h-3.5 w-3.5" />}
                        >
                          Duplicate
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

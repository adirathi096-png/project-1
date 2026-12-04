import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Plus, RotateCcw, Search, ShoppingCart } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader, Pagination } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatDateTime, formatINR } from '@/utils/format';

export const SalesOrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const { orders, kpis } = useDukaan();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return orders.filter((o) => {
      const matchQ = !q || o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
      return matchQ && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const avgOrderValue = orders.length ? Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Orders"
        subtitle="Track customer orders, counter POS bills, payment methods, and returns."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/sales/returns')} icon={<RotateCcw className="h-3.5 w-3.5" />}>
              Returns & Refunds
            </Button>
            <Button size="sm" onClick={() => navigate('/app/sales/new')} icon={<Plus className="h-3.5 w-3.5" />}>
              Create New Sale
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Sales (Monthly)</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(kpis.totalRevenue)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Orders</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{kpis.totalOrders}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Avg Order Value</p>
          <p className="text-2xl font-bold text-brand mt-1">{formatINR(avgOrderValue)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Pending Udhaar</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatINR(kpis.pendingReceivables)}</p>
        </Card>
      </div>

      <Card padding="none">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Order ID or customer..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-9 pr-3 text-sm text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>

          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
          >
            <option value="All">All Order Status</option>
            <option value="Completed">Completed</option>
            <option value="Processing">Processing</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ShoppingCart className="h-6 w-6" />}
              title="No matching orders"
              description="Try another search query or record a new counter sale."
              action={<Button size="sm" onClick={() => navigate('/app/sales/new')}>Create Sale</Button>}
            />
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-line">
              {paginated.map((o) => (
                <div key={o.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/app/sales/${o.id}`} className="text-sm font-bold text-ink-primary hover:text-brand">
                        {o.orderNumber} • {o.customerName}
                      </Link>
                      <p className="text-xs text-ink-secondary">{formatDateTime(o.date)}</p>
                    </div>
                    <Badge variant={o.orderStatus === 'Completed' ? 'success' : o.orderStatus === 'Cancelled' ? 'error' : 'info'}>
                      {o.orderStatus}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-secondary">
                      {o.items.length} item(s) • {o.paymentMethod}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant={o.paymentStatus === 'Paid' ? 'success' : o.paymentStatus === 'Refunded' ? 'neutral' : 'warning'}>
                        {o.paymentStatus}
                      </Badge>
                      <span className="text-sm font-bold text-ink-primary">{formatINR(o.total)}</span>
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <Button variant="outline" size="xs" onClick={() => navigate(`/app/sales/${o.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                      Order Details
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
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Pay Status</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {paginated.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-secondary/40">
                    <td className="px-4 py-3 font-semibold text-ink-primary">
                      <Link to={`/app/sales/${o.id}`} className="hover:text-brand">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-primary">{o.customerName}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">{formatDateTime(o.date)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{o.items.length} items</td>
                    <td className="px-4 py-3 font-bold text-ink-primary">{formatINR(o.total)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{o.paymentMethod}</td>
                    <td className="px-4 py-3">
                      <Badge variant={o.paymentStatus === 'Paid' ? 'success' : o.paymentStatus === 'Refunded' ? 'neutral' : 'warning'}>
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={o.orderStatus === 'Completed' ? 'success' : o.orderStatus === 'Cancelled' ? 'error' : 'info'}>
                        {o.orderStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="xs" onClick={() => navigate(`/app/sales/${o.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} />
      </Card>
    </div>
  );
};

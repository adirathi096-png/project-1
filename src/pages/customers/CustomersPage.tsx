import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit3, Eye, Plus, Search, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatIndianDate, formatINR } from '@/utils/format';

export const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const { customers, kpis, analytics } = useDukaan();
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('All');

  const { customerIntel } = analytics;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return customers.filter((c) => {
      const intel = customerIntel.find((ci) => ci.customerId === c.id);
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q);
      const matchSeg = segmentFilter === 'All' || intel?.segment === segmentFilter;
      return matchQ && matchSeg;
    });
  }, [customers, customerIntel, search, segmentFilter]);

  const segmentCounts = {
    'High-Value': customerIntel.filter((c) => c.segment === 'High-Value').length,
    Regular: customerIntel.filter((c) => c.segment === 'Regular').length,
    New: customerIntel.filter((c) => c.segment === 'New').length,
    Inactive: customerIntel.filter((c) => c.segment === 'Inactive').length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers & AI Intelligence"
        subtitle="Track purchase frequency, segments, estimated lifetime value, and Udhaar balances."
        actions={
          <Button size="sm" onClick={() => navigate('/app/customers/new')} icon={<Plus className="h-3.5 w-3.5" />}>
            Add Customer
          </Button>
        }
      />

      {/* AI Customer Segments */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">High-Value Buyers</p>
          <p className="text-2xl font-bold text-brand mt-1">{segmentCounts['High-Value']}</p>
          <p className="text-[11px] text-ink-secondary">₹15,000+ or 20+ orders</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Regular Customers</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{segmentCounts.Regular}</p>
          <p className="text-[11px] text-ink-secondary">Active within 21 days</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">New / Inactive</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">
            {segmentCounts.New} / {segmentCounts.Inactive}
          </p>
          <p className="text-[11px] text-ink-secondary">Target for welcome/winback</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Outstanding Udhaar</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatINR(kpis.pendingReceivables)}</p>
          <p className="text-[11px] text-ink-secondary">Across {customers.filter((c) => c.outstandingBalance > 0).length} accounts</p>
        </Card>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-xl border border-line bg-surface-card px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs text-ink-secondary">
        <span className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-brand shrink-0" />
          Privacy-first AI Customer Intelligence: phone numbers are masked in analytics views; CLV is only estimated when ≥3 orders exist.
        </span>
        <Link to="/app/marketing" className="text-brand font-semibold hover:underline flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5" /> Create Segment Promo →
        </Link>
      </div>

      <Card padding="none">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, or email..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-9 pr-3 text-sm text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'High-Value', 'Regular', 'New', 'Inactive'].map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegmentFilter(seg)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  segmentFilter === seg
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-surface-secondary text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No customers match"
              description="Add a new customer or switch segment filters."
              action={<Button size="sm" onClick={() => navigate('/app/customers/new')}>Add Customer</Button>}
            />
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-line">
              {filtered.map((c) => {
                const intel = customerIntel.find((ci) => ci.customerId === c.id);
                return (
                  <div key={c.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link to={`/app/customers/${c.id}`} className="text-sm font-bold text-ink-primary hover:text-brand">
                          {c.name}
                        </Link>
                        <p className="text-xs text-ink-secondary">{intel?.maskedPhone}</p>
                      </div>
                      <Badge
                        variant={
                          intel?.segment === 'High-Value'
                            ? 'success'
                            : intel?.segment === 'Inactive'
                            ? 'error'
                            : intel?.segment === 'New'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {intel?.segment || 'Regular'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-ink-secondary block">Total Purchases</span>
                        <span className="font-semibold text-ink-primary">{formatINR(c.totalPurchases)} ({c.ordersCount} orders)</span>
                      </div>
                      <div className="text-right">
                        <span className="text-ink-secondary block">Udhaar Balance</span>
                        {c.outstandingBalance > 0 ? (
                          <Badge variant="warning">{formatINR(c.outstandingBalance)}</Badge>
                        ) : (
                          <Badge variant="success">Settled</Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-[11px] text-ink-secondary">Promo: {intel?.recommendedPromo}</p>
                    <div className="flex justify-end gap-2 pt-1">
                      <Button variant="ghost" size="xs" onClick={() => navigate(`/app/customers/${c.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                        Edit
                      </Button>
                      <Button variant="outline" size="xs" onClick={() => navigate(`/app/customers/${c.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                        View
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Name & Privacy ID</th>
                  <th className="px-4 py-3">AI Segment</th>
                  <th className="px-4 py-3">Total / Est. CLV</th>
                  <th className="px-4 py-3">Last Purchase</th>
                  <th className="px-4 py-3">Recommended Promo</th>
                  <th className="px-4 py-3">Outstanding</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((c) => {
                  const intel = customerIntel.find((ci) => ci.customerId === c.id);
                  return (
                    <tr key={c.id} className="hover:bg-surface-secondary/40">
                      <td className="px-4 py-3">
                        <Link to={`/app/customers/${c.id}`} className="font-semibold text-ink-primary hover:text-brand">
                          {c.name}
                        </Link>
                        <span className="block text-[11px] text-ink-secondary">{intel?.maskedPhone}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            intel?.segment === 'High-Value'
                              ? 'success'
                              : intel?.segment === 'Inactive'
                              ? 'error'
                              : intel?.segment === 'New'
                              ? 'info'
                              : 'neutral'
                          }
                        >
                          {intel?.segment || 'Regular'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="font-semibold text-ink-primary block">{formatINR(c.totalPurchases)} ({c.ordersCount} orders)</span>
                        <span className="text-ink-secondary">
                          CLV: {intel?.estimatedCLV ? formatINR(intel.estimatedCLV) : 'Insufficient data'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">{formatIndianDate(c.lastPurchase)}</td>
                      <td className="px-4 py-3 text-xs text-ink-secondary max-w-[200px]">{intel?.recommendedPromo}</td>
                      <td className="px-4 py-3">
                        {c.outstandingBalance > 0 ? (
                          <Badge variant="warning">{formatINR(c.outstandingBalance)}</Badge>
                        ) : (
                          <Badge variant="success">Settled</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button variant="ghost" size="xs" onClick={() => navigate(`/app/customers/${c.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                            View
                          </Button>
                          <Button variant="ghost" size="xs" onClick={() => navigate(`/app/customers/${c.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

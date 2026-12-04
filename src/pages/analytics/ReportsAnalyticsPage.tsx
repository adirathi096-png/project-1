import React, { useMemo, useState } from 'react';
import { BarChart3, Download, FileText, Printer, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { downloadCSV, formatINR } from '@/utils/format';

const REPORT_TYPES = [
  'Daily Sales Report',
  'Weekly Sales Report',
  'Monthly Sales Report',
  'Revenue Report',
  'Profit Report',
  'Product Performance Report',
  'Category Performance Report',
  'Customer Report',
  'Expense Report',
  'Inventory Report',
] as const;

const PIE_COLORS = ['#059669', '#0284C7', '#D97706', '#7C3AED', '#DC2626', '#0D9488'];

export const ReportsAnalyticsPage: React.FC = () => {
  const { products, categories, orders, customers, expenses, isDemoMode } = useDukaan();
  const { showToast } = useToast();

  const [reportType, setReportType] = useState<(typeof REPORT_TYPES)[number]>('Daily Sales Report');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const filteredOrders = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return orders.filter((o) => {
      if (o.orderStatus === 'Cancelled') return false;
      const day = o.date.slice(0, 10);
      if (dateRange === 'Today (04 Dec 2026)' && day !== '2026-12-04' && day !== todayIso) return false;
      if (dateRange === 'Last 7 Days' && day < '2026-11-28') return false;
      if (dateRange === 'Last 30 Days' && day < '2026-11-05') return false;
      if (paymentFilter !== 'All' && !o.paymentMethod.toLowerCase().includes(paymentFilter.toLowerCase())) return false;
      if (categoryFilter !== 'All') {
        const hasCat = o.items.some((it) => products.find((p) => p.id === it.productId)?.category === categoryFilter);
        if (!hasCat) return false;
      }
      return true;
    });
  }, [orders, dateRange, paymentFilter, categoryFilter, products]);

  const filteredTrend = useMemo(() => {
    const dayMap = new Map<string, { revenue: number; profit: number }>();
    for (const ord of [...filteredOrders].reverse()) {
      const dayKey = ord.date.slice(0, 10);
      const ordCost = ord.items.reduce((s, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return s + (prod ? prod.purchasePrice : item.price * 0.8) * item.quantity;
      }, 0);
      const curr = dayMap.get(dayKey) ?? { revenue: 0, profit: 0 };
      curr.revenue += ord.total;
      curr.profit += Math.round(ord.total - ordCost);
      dayMap.set(dayKey, curr);
    }
    return Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, val]) => ({ day: day.slice(5), ...val }));
  }, [filteredOrders, products]);

  const filteredMonthly = useMemo(() => {
    const monthMap = new Map<string, { month: string; revenue: number; expenses: number }>();
    for (const ord of filteredOrders) {
      const mk = ord.date.slice(0, 7);
      const curr = monthMap.get(mk) ?? { month: mk, revenue: 0, expenses: 0 };
      curr.revenue += ord.total;
      monthMap.set(mk, curr);
    }
    for (const exp of expenses) {
      const mk = exp.date.slice(0, 7);
      if (monthMap.has(mk)) {
        monthMap.get(mk)!.expenses += exp.amount;
      }
    }
    return Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredOrders, expenses]);

  const filteredRevTotal = useMemo(() => filteredOrders.reduce((s, o) => s + o.total, 0), [filteredOrders]);
  const filteredAov = filteredOrders.length > 0 ? Math.round(filteredRevTotal / filteredOrders.length) : 0;
  const filteredUnitsSold = useMemo(
    () => filteredOrders.reduce((s, o) => s + o.items.reduce((is, it) => is + it.quantity, 0), 0),
    [filteredOrders]
  );

  const weekendAvg =
    filteredTrend.length >= 2
      ? Math.round((filteredTrend[filteredTrend.length - 1].revenue + filteredTrend[filteredTrend.length - 2].revenue) / 2)
      : 0;
  const weekdayAvg =
    filteredTrend.length > 2
      ? Math.round(filteredTrend.slice(0, -2).reduce((s, d) => s + d.revenue, 0) / (filteredTrend.length - 2))
      : filteredRevTotal;

  const categoryData = useMemo(() => {
    const revByCat = new Map<string, number>();
    for (const ord of filteredOrders) {
      for (const it of ord.items) {
        const cat = products.find((p) => p.id === it.productId)?.category || 'Other';
        if (categoryFilter === 'All' || cat === categoryFilter) {
          revByCat.set(cat, (revByCat.get(cat) || 0) + it.total);
        }
      }
    }
    return categories
      .filter((c) => categoryFilter === 'All' || c.name === categoryFilter)
      .map((cat) => {
        const catProds = products.filter((p) => !p.archived && p.category === cat.name);
        return { name: cat.name, revenue: revByCat.get(cat.name) ?? 0, count: catProds.length };
      });
  }, [categories, products, filteredOrders, categoryFilter]);

  const topProducts = useMemo(() => {
    const qtyMap = new Map<string, { sold: number; rev: number }>();
    for (const ord of filteredOrders) {
      for (const it of ord.items) {
        const prev = qtyMap.get(it.productId) ?? { sold: 0, rev: 0 };
        qtyMap.set(it.productId, { sold: prev.sold + it.quantity, rev: prev.rev + it.total });
      }
    }
    return [...products]
      .filter((p) => !p.archived && (categoryFilter === 'All' || p.category === categoryFilter))
      .map((p) => {
        const scoped = qtyMap.get(p.id);
        return {
          ...p,
          scopedSold: scoped?.sold ?? 0,
          scopedRev: scoped?.rev ?? 0,
        };
      })
      .sort((a, b) => b.scopedRev - a.scopedRev || b.soldThisMonth - a.soldThisMonth)
      .slice(0, 6);
  }, [products, categoryFilter, filteredOrders]);

  const filteredInsights = useMemo(() => {
    if (filteredOrders.length === 0) {
      return [
        `No orders match the current filters (${dateRange}, ${categoryFilter}, ${paymentFilter}).`,
        'Switch Date Range or clear Category / Payment filters to inspect store history.',
        'All report metrics derive strictly from your stored sales orders.',
      ];
    }
    const leader = topProducts[0];
    return [
      leader
        ? `${leader.name.split(' (')[0]} leads filtered revenue (${formatINR(leader.scopedRev)} across ${leader.scopedSold} units).`
        : `${filteredOrders.length} orders recorded in ${dateRange}.`,
      filteredTrend.length > 2
        ? `Recent days average ${formatINR(weekendAvg)} vs ${formatINR(weekdayAvg)} on earlier days in ${dateRange}.`
        : `${filteredOrders.length} order(s) totaling ${formatINR(filteredRevTotal)} in ${dateRange}.`,
      `Average order value is ${formatINR(filteredAov)} (${paymentFilter === 'All' ? 'all payment methods' : paymentFilter}).`,
    ];
  }, [filteredOrders.length, topProducts, filteredTrend.length, weekendAvg, weekdayAvg, dateRange, filteredRevTotal, filteredAov, categoryFilter, paymentFilter]);

  const handleExportCSV = () => {
    downloadCSV(
      `dukaanos-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Product', 'Category', 'Units Sold (Filtered)', 'Revenue (INR)'],
      topProducts.map((p) => [p.name, p.category, p.scopedSold, p.scopedRev])
    );
    showToast(`${reportType} exported as CSV`, { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title="AI Sales Analysis & Reports"
          subtitle="All metrics calculated from the unified store dataset with automated AI sales explanations."
          actions={
            <>
              <Button variant="outline" size="sm" onClick={handleExportCSV} icon={<Download className="h-3.5 w-3.5" />}>
                Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                icon={<FileText className="h-3.5 w-3.5" />}
              >
                Save PDF
              </Button>
              <Button size="sm" variant="secondary" onClick={() => window.print()} icon={<Printer className="h-3.5 w-3.5" />}>
                Print Report
              </Button>
            </>
          }
        />
      </div>

      {/* AI Sales Analysis Insights Banner */}
      <Card className="border-brand/25 bg-brand-light/30 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold text-brand flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            AI Sales Intelligence Summary ({isDemoMode ? 'DEMO DATA' : 'LIVE STORE DATA'})
          </h2>
          <div className="flex gap-2 text-xs">
            <Badge variant="success">Filtered Revenue: {formatINR(filteredRevTotal)}</Badge>
            <Badge variant="info">AOV: {formatINR(filteredAov)}</Badge>
            <Badge variant="neutral">{filteredUnitsSold} Units Sold</Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {filteredInsights.map((text, idx) => (
            <div key={idx} className="rounded-xl border border-line bg-surface-card p-3 text-ink-primary leading-relaxed">
              {text}
            </div>
          ))}
        </div>
      </Card>

      {/* Report Type Tabs + Filters */}
      <Card padding="sm" className="space-y-4 no-print">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt}
              type="button"
              onClick={() => setReportType(rt)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                reportType === rt
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-surface-secondary text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {rt}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-line">
          <select
            aria-label="Date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
          >
            <option>Today (04 Dec 2026)</option>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last 6 Months</option>
          </select>
          <select
            aria-label="Category filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Payment method filter"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
          >
            <option value="All">All Payment Methods</option>
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Udhaar">Udhaar / Credit</option>
          </select>
          <Button
            size="sm"
            onClick={() => showToast(`Refreshed ${reportType} (${dateRange})`, { type: 'success' })}
            icon={<BarChart3 className="h-3.5 w-3.5" />}
          >
            Generate Report
          </Button>
        </div>
      </Card>

      {/* Active Report Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">{reportType}</h2>
          <p className="text-xs text-ink-secondary">
            Range: {dateRange} • Category: {categoryFilter} • Payment: {paymentFilter} • Recent Avg: {formatINR(weekendAvg)} vs Earlier Avg: {formatINR(weekdayAvg)}
          </p>
        </div>
        <Badge variant="success">Consistent Store Dataset</Badge>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 print-area">
        <Card className="lg:col-span-6">
          <h3 className="text-sm font-semibold text-ink-primary mb-3">Sales & Profit Trajectory</h3>
          <div className="h-64 w-full">
            {filteredTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Record sales or adjust filters to visualize daily revenue & profit.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#059669" strokeWidth={2} />
                  <Line type="monotone" dataKey="profit" name="Profit (₹)" stroke="#0284C7" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <h3 className="text-sm font-semibold text-ink-primary mb-3">Monthly Comparison</h3>
          <div className="h-64 w-full">
            {filteredMonthly.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Add sales and expenses to view monthly comparison.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredMonthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#059669" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses (₹)" fill="#D97706" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <h3 className="text-sm font-semibold text-ink-primary mb-3">Revenue Share by Category</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="revenue" nameKey="name" innerRadius={45} outerRadius={78} paddingAngle={3}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {categoryData.map((c, i) => (
              <div key={c.name} className="flex justify-between">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {c.name}
                </span>
                <span className="font-semibold text-ink-primary">{formatINR(c.revenue)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none" className="lg:col-span-7">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-primary">Ranking Table ({reportType})</h3>
            <span className="text-xs text-ink-secondary">
              {customers.length} customers • {expenses.length} expenses
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Units Sold</th>
                  <th className="px-4 py-3 text-right">Est. Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topProducts.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-xs font-bold text-ink-secondary">#{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-ink-primary">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{p.category}</td>
                    <td className="px-4 py-3 text-ink-primary">{p.scopedSold}</td>
                    <td className="px-4 py-3 text-right font-semibold text-brand">
                      {formatINR(p.scopedRev)}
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

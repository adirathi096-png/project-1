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
  const { products, categories, customers, expenses, kpis, analytics } = useDukaan();
  const { showToast } = useToast();
  const { salesAnalysis, revenueTrend, monthlyFinance } = analytics;

  const [reportType, setReportType] = useState<(typeof REPORT_TYPES)[number]>('Daily Sales Report');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const categoryData = useMemo(() => {
    return categories.map((cat) => {
      const catProds = products.filter((p) => !p.archived && p.category === cat.name);
      const rev = catProds.reduce((s, p) => s + p.soldThisMonth * p.sellingPrice, 0);
      return { name: cat.name, revenue: rev, count: catProds.length };
    });
  }, [categories, products]);

  const topProducts = useMemo(() => {
    return [...products]
      .filter((p) => !p.archived && (categoryFilter === 'All' || p.category === categoryFilter))
      .sort((a, b) => b.soldThisMonth * b.sellingPrice - a.soldThisMonth * a.sellingPrice)
      .slice(0, 6);
  }, [products, categoryFilter]);

  const handleExportCSV = () => {
    downloadCSV(
      `dukaanos-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Product', 'Category', 'Units Sold', 'Revenue'],
      topProducts.map((p) => [p.name, p.category, p.soldThisMonth, p.soldThisMonth * p.sellingPrice])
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
                onClick={() => showToast(`Simulated PDF generated for ${reportType}`, { type: 'info' })}
                icon={<FileText className="h-3.5 w-3.5" />}
              >
                Download PDF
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
            AI Sales Intelligence Summary (DEMO DATA)
          </h2>
          <div className="flex gap-2 text-xs">
            <Badge variant="success">Monthly: {formatINR(kpis.totalRevenue)}</Badge>
            <Badge variant="info">AOV: {formatINR(salesAnalysis.aov)}</Badge>
            <Badge variant="neutral">{salesAnalysis.totalUnitsSold} Units Sold</Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {salesAnalysis.insights.map((text, idx) => (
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
            Range: {dateRange} • Category: {categoryFilter} • Payment: {paymentFilter} • Weekend Avg: {formatINR(salesAnalysis.weekendAvg)} vs Earlier Avg: {formatINR(salesAnalysis.weekdayAvg)}
          </p>
        </div>
        <Badge variant="success">Consistent Store Dataset</Badge>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 print-area">
        <Card className="lg:col-span-6">
          <h3 className="text-sm font-semibold text-ink-primary mb-3">Sales & Profit Trajectory</h3>
          <div className="h-64 w-full">
            {revenueTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Record sales to visualize daily revenue & profit.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueTrend}>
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
            {monthlyFinance.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Add sales and expenses to view monthly comparison.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyFinance}>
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
                    <td className="px-4 py-3 text-ink-primary">{p.soldThisMonth}</td>
                    <td className="px-4 py-3 text-right font-semibold text-brand">
                      {formatINR(p.soldThisMonth * p.sellingPrice)}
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

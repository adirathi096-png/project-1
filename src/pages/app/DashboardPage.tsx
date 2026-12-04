import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  IndianRupee,
  Lightbulb,
  PackageCheck,
  Plus,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AICenterPanel } from '@/components/ai/AICenterPanel';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { kpis, products, orders, shop, user, analytics, isDemoMode, dateRange } = useDukaan();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const { stockPredictions, profitIntel, salesAnalysis, healthScore, intelligentAlerts, revenueTrend, monthlyFinance } = analytics;
  const highRiskPredictions = stockPredictions.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'medium');
  const topSelling = salesAnalysis.bestSelling;

  const sparkRev = revenueTrend.length > 0 ? revenueTrend.map((d, i) => ({ i, v: d.revenue })) : [{ i: 0, v: 0 }, { i: 1, v: 0 }];
  const sparkProfit = revenueTrend.length > 0 ? revenueTrend.map((d, i) => ({ i, v: d.profit })) : [{ i: 0, v: 0 }, { i: 1, v: 0 }];

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(kpis.totalRevenue),
      change: kpis.totalOrders > 0 ? 'Live' : 'No sales',
      comparison: `Today: ${formatINR(salesAnalysis.todaysRevenue)} (${salesAnalysis.todaysOrdersCount} bills)`,
      icon: IndianRupee,
      spark: sparkRev,
      color: '#059669',
    },
    {
      label: 'Total Orders',
      value: String(kpis.totalOrders),
      change: kpis.totalOrders > 0 ? `${products.length} SKUs` : '0 orders',
      comparison: `Avg Order Value: ${formatINR(salesAnalysis.aov)}`,
      icon: ShoppingBag,
      spark: sparkRev,
      color: '#0284C7',
    },
    {
      label: 'Net Profit',
      value: formatINR(kpis.netProfit),
      change: `${profitIntel.profitMarginPct}% margin`,
      comparison: `Gross: ${formatINR(profitIntel.grossProfit)} − Opex`,
      icon: TrendingUp,
      spark: sparkProfit,
      color: '#059669',
    },
    {
      label: 'Business Health Score',
      value: `${healthScore.overallScore}/100`,
      change: healthScore.grade,
      comparison: `Inventory Health: ${kpis.inventoryHealth}%`,
      icon: Activity,
      spark: [{ i: 0, v: healthScore.overallScore }, { i: 1, v: healthScore.overallScore }],
      color: '#059669',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">{greeting}, {user.name}</h1>
            <Badge variant="neutral" className="text-[11px]">
              {shop.shopName}
            </Badge>
            <Badge variant="info" className="text-[11px]">
              {dateRange}
            </Badge>
            {isDemoMode && (
              <Badge variant="warning" className="text-[11px]">
                Sample Demo Data
              </Badge>
            )}
          </div>
          <p className="text-sm text-ink-secondary mt-1">
            {kpis.totalOrders > 0 || products.length > 0
              ? `Daily AI Summary: ${formatINR(salesAnalysis.todaysRevenue)} today • ${highRiskPredictions.length} stock risk alerts • ${profitIntel.profitMarginPct}% net margin.`
              : 'Your store is clean and ready — add your first products or record a sale to see live insights.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm" onClick={() => navigate('/app/sales/new')} icon={<ShoppingCart className="h-3.5 w-3.5" />}>
            Record Sale
          </Button>
          <Button size="sm" variant="secondary" onClick={() => navigate('/app/billing/new')} icon={<Receipt className="h-3.5 w-3.5" />}>
            Create Bill
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/inventory/new')} icon={<Plus className="h-3.5 w-3.5" />}>
            Add Product
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/expenses/new')} icon={<Wallet className="h-3.5 w-3.5" />}>
            Add Expense
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} padding="md" className="flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-ink-secondary">{kpi.label}</p>
                <p className="text-2xl font-bold tracking-tight text-ink-primary mt-1">{kpi.value}</p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
                <kpi.icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  {kpi.change}
                </span>
                <p className="text-[11px] text-ink-secondary mt-0.5">{kpi.comparison}</p>
              </div>
              <div className="h-10 w-20 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={kpi.spark}>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke={kpi.color}
                      fill={kpi.color}
                      fillOpacity={0.14}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Signature Center Layout: Central AI Assistant + Intelligence Widgets */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Stock Prediction Widget + Priority Alerts */}
        <div className="xl:col-span-3 space-y-4 order-2 xl:order-1">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-amber-500" />
                Stock-Out Predictions
              </h2>
              <Link to="/app/forecasting" className="text-xs font-medium text-brand hover:underline">
                Full Engine
              </Link>
            </div>
            <div className="space-y-2">
              {highRiskPredictions.length === 0 ? (
                <p className="text-xs text-ink-secondary py-2">
                  {products.length === 0 ? 'Add products in Inventory to track stock-out predictions.' : 'No stock-out risks detected.'}
                </p>
              ) : (
                highRiskPredictions.slice(0, 4).map((pred) => (
                  <Link
                    key={pred.productId}
                    to={`/app/inventory/${pred.productId}`}
                    className="flex items-center justify-between rounded-lg border border-line bg-surface-secondary/50 px-3 py-2 hover:border-brand/40 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-medium text-ink-primary truncate">{pred.productName.split(' (')[0]}</p>
                      <p className="text-[11px] text-ink-secondary">
                        {pred.currentStock} left • {pred.avgDailySales}/day
                      </p>
                    </div>
                    <Badge variant={pred.riskLevel === 'high' ? 'error' : 'warning'} className="shrink-0">
                      {pred.currentStock === 0
                        ? '0 left'
                        : pred.estimatedDaysRemaining !== null
                        ? `~${pred.estimatedDaysRemaining}d`
                        : 'Low'}
                    </Badge>
                  </Link>
                ))
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Priority AI Alerts
              </h2>
              <Link to="/app/notifications" className="text-xs font-medium text-brand hover:underline">
                All Alerts
              </Link>
            </div>
            <div className="space-y-2">
              {intelligentAlerts.length === 0 ? (
                <p className="text-xs text-ink-secondary py-2">No active alerts right now.</p>
              ) : (
                intelligentAlerts.slice(0, 3).map((alert) => (
                  <Link
                    key={alert.id}
                    to={alert.link || '/app/notifications'}
                    className="block rounded-lg border border-line bg-surface-secondary/40 p-2.5 hover:border-brand/40"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-ink-primary truncate">{alert.title}</span>
                      <Badge
                        variant={alert.severity === 'critical' ? 'error' : alert.severity === 'warning' ? 'warning' : 'info'}
                        className="text-[9px] px-1.5 py-0"
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-ink-secondary mt-0.5 line-clamp-2">{alert.recommendedAction}</p>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Centerpiece AI Assistant */}
        <div className="xl:col-span-6 order-1 xl:order-2">
          <AICenterPanel compact onExpandFull={() => navigate('/app/assistant')} />
        </div>

        {/* Right: Profit Intelligence Widget + Health Score + Recent Sales */}
        <div className="xl:col-span-3 space-y-4 order-3">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-brand" />
                Profit Intelligence
              </h2>
              <Link to="/app/finance" className="text-xs font-medium text-brand hover:underline">
                Optimizer
              </Link>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-brand/25 bg-brand-light/40 p-2.5">
                <div className="flex justify-between font-semibold text-ink-primary">
                  <span>Top Margin SKU</span>
                  <span className="text-brand">{profitIntel.highMargin[0] ? `${profitIntel.highMargin[0].marginPct}%` : '—'}</span>
                </div>
                <p className="text-ink-secondary mt-0.5 truncate">
                  {profitIntel.highMargin[0]?.name || 'Add products to calculate margins'}
                </p>
              </div>
              <div className="rounded-lg border border-line bg-surface-secondary/50 p-2.5">
                <div className="flex justify-between font-semibold text-ink-primary">
                  <span>Health Score</span>
                  <span className="text-brand">{healthScore.overallScore}/100 ({healthScore.grade})</span>
                </div>
                <p className="text-[11px] text-ink-secondary mt-0.5">
                  <Link to="/app/insights" className="text-brand hover:underline">
                    View formula & category breakdown →
                  </Link>
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-primary">Top-Selling SKUs</h2>
              <Link to="/app/reports" className="text-xs font-medium text-brand hover:underline">
                Sales AI
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              {topSelling.length === 0 ? (
                <p className="text-ink-secondary py-1">No products added yet.</p>
              ) : (
                topSelling.map((prod, idx) => (
                  <div key={prod.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-5 w-5 rounded-md bg-surface-secondary text-ink-secondary font-semibold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <Link to={`/app/inventory/${prod.id}`} className="font-medium text-ink-primary truncate hover:text-brand">
                        {prod.name.split(' (')[0]}
                      </Link>
                    </div>
                    <span className="font-semibold text-ink-primary shrink-0">{prod.soldThisMonth} sold</span>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink-primary">Recent Orders</h2>
              <Link to="/app/sales" className="text-xs font-medium text-brand hover:underline">
                All
              </Link>
            </div>
            <div className="space-y-2">
              {orders.length === 0 ? (
                <p className="text-xs text-ink-secondary py-1">No orders recorded yet.</p>
              ) : (
                orders.slice(0, 3).map((ord) => (
                  <Link
                    key={ord.id}
                    to={`/app/sales/${ord.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-secondary/40 px-2.5 py-2 hover:border-brand/40"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink-primary truncate">{ord.customerName}</p>
                      <p className="text-[10px] text-ink-secondary">{ord.orderNumber} • {ord.paymentMethod}</p>
                    </div>
                    <span className="text-xs font-bold text-ink-primary shrink-0">{formatINR(ord.total)}</span>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Sales Trend Analysis</h2>
              <p className="text-xs text-ink-secondary">{salesAnalysis.insights[1]}</p>
            </div>
            <Badge variant={revenueTrend.length > 0 ? 'success' : 'neutral'}>
              {revenueTrend.length > 0 ? `${revenueTrend.length} day(s)` : 'Empty'}
            </Badge>
          </div>
          <div className="h-64 w-full">
            {revenueTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Record your first sale to plot daily revenue trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#059669" fill="#059669" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Revenue vs Net Profit</h2>
              <p className="text-xs text-ink-secondary">Monthly revenue compared against actual net profit</p>
            </div>
            <Link to="/app/finance" className="text-xs font-medium text-brand hover:underline inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" /> Profit Optimizer →
            </Link>
          </div>
          <div className="h-64 w-full">
            {monthlyFinance.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Add sales and expenses to visualize monthly profit vs revenue.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyFinance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#059669" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="netProfit" name="Net Profit (₹)" fill="#34D399" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

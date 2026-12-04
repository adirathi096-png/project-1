import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Calculator, ClipboardPlus, Info, TrendingUp } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, Input, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { computeBudgetRestockPlan, StockPrediction } from '@/services/analyticsEngine';
import { formatIndianDate, formatINR } from '@/utils/format';

export const SalesForecastingPage: React.FC = () => {
  const navigate = useNavigate();
  const { analytics, createPurchaseOrder, addAuditLog, isDemoMode } = useDukaan();
  const { showToast } = useToast();

  const [horizon, setHorizon] = useState<'2w' | '4w' | '8w'>('4w');
  const [budget, setBudget] = useState('5000');

  const predictions = analytics.stockPredictions;
  const highRisks = predictions.filter((p) => p.riskLevel === 'high');
  const medRisks = predictions.filter((p) => p.riskLevel === 'medium');
  const insufficientItems = predictions.filter((p) => p.riskLevel === 'insufficient_data');

  const budgetPlan = computeBudgetRestockPlan(predictions, Number(budget) || 0);
  const multiplier = horizon === '2w' ? 14 : horizon === '8w' ? 56 : 28;
  const avgDailyRev =
    analytics.revenueTrend.length > 0
      ? analytics.revenueTrend.reduce((s, d) => s + d.revenue, 0) / analytics.revenueTrend.length
      : 0;

  const forecastSeries = React.useMemo(() => {
    const base = analytics.revenueTrend.map((d) => ({
      period: d.day,
      actual: d.revenue as number | null,
      forecast: null as number | null,
      upper: null as number | null,
    }));
    if (avgDailyRev <= 0 || base.length < 2) return base;
    const steps = horizon === '2w' ? 2 : horizon === '4w' ? 4 : 6;
    for (let i = 1; i <= steps; i += 1) {
      const growthFactor = 1 + i * 0.03;
      const est = Math.round(avgDailyRev * growthFactor);
      base.push({
        period: `+${i}w Est`,
        actual: null,
        forecast: est,
        upper: Math.round(est * 1.18),
      });
    }
    return base;
  }, [analytics.revenueTrend, avgDailyRev, horizon]);

  const handleCreatePOFromSuggestion = (pred: StockPrediction) => {
    const qty = pred.suggestedReorderQty > 0 ? pred.suggestedReorderQty : 20;
    const po = createPurchaseOrder({
      supplierId: pred.preferredSupplierId,
      expectedDate: new Date(Date.now() + pred.leadTimeDays * 86400000).toISOString().slice(0, 10),
      items: [{ productId: pred.productId, quantity: qty }],
    });
    addAuditLog({
      actor: 'User',
      action: 'PO from Stock Prediction',
      details: `${po.poNumber}: ${qty} × ${pred.productName} (${formatINR(po.total)})`,
      status: 'Executed',
    });
    showToast(`Purchase Order ${po.poNumber} created!`, {
      type: 'success',
      description: `${qty} units of ${pred.productName} ordered from ${pred.preferredSupplierName}.`,
    });
    navigate('/app/suppliers/purchase-orders');
  };

  const riskBadge = (risk: StockPrediction['riskLevel']) => {
    if (risk === 'high') return <Badge variant="error">High Risk</Badge>;
    if (risk === 'medium') return <Badge variant="warning">Medium Risk</Badge>;
    if (risk === 'insufficient_data') return <Badge variant="info">Insufficient Data</Badge>;
    return <Badge variant="success">Low Risk</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Stock Prediction & Forecasting"
        subtitle="Deterministic velocity math: Avg Daily Sales = Units Sold ÷ Days | Reorder Point = (Daily Sales × Lead Time) + Safety Stock."
        actions={
          <div className="inline-flex rounded-control border border-line bg-surface-card p-1">
            {[
              { id: '2w', label: 'Next 2 Weeks' },
              { id: '4w', label: 'Next 4 Weeks' },
              { id: '8w', label: 'Next 8 Weeks' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setHorizon(opt.id as '2w' | '4w' | '8w')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  horizon === opt.id ? 'bg-brand text-white' : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="rounded-card border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex items-start gap-3 text-xs text-ink-primary">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Methodology & Limitations ({isDemoMode ? 'DEMO DATA' : 'LIVE STORE DATA'}):</strong> Products with fewer than 7 days of tracked history are flagged{' '}
          <strong>Insufficient Data</strong>. Zero-sales items report 0.00/day velocity without division errors. Predictions are estimates, not guarantees.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">High Stock-Out Risk</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{highRisks.length} SKUs</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Below reorder point or 0 stock</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Medium Risk (≤7 Days)</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{medRisks.length} SKUs</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Monitor closely this week</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Insufficient History</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{insufficientItems.length} SKU</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">&lt; 7 days sales tracked</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Projected Revenue ({horizon.toUpperCase()})</p>
          <p className="text-2xl font-bold text-brand mt-1">{formatINR(Math.round(avgDailyRev * multiplier))}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">
            {avgDailyRev > 0 ? 'Based on your daily sales average' : 'Record sales to project revenue'}
          </p>
        </Card>
      </div>

      {/* Budget-Constrained Restock Planner */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
              <Calculator className="h-4 w-4 text-brand" />
              AI Budget Restocking Planner
            </h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Prioritizes high-risk and fast-moving SKUs within your available cash budget.
            </p>
          </div>
          <div className="w-full sm:w-52">
            <Input
              label="Restock Budget (₹)"
              type="number"
              min={500}
              step={500}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {budgetPlan.items.map((item) => (
            <div key={item.productId} className="rounded-xl border border-line bg-surface-secondary/50 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink-primary truncate">{item.productName}</span>
                <Badge variant={item.riskLevel === 'high' ? 'error' : 'warning'}>{item.quantity} units</Badge>
              </div>
              <p className="text-ink-secondary">{item.reason}</p>
              <p className="font-bold text-brand">Est. Cost: {formatINR(item.lineCost)} ({formatINR(item.unitCost)}/unit)</p>
            </div>
          ))}
        </div>
        <div className="text-xs text-ink-secondary flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex items-center gap-4">
            <span>Planned Spend: <strong className="text-ink-primary">{formatINR(budgetPlan.totalCost)}</strong></span>
            <span>Remaining Budget: <strong className="text-brand">{formatINR(budgetPlan.remainingBudget)}</strong></span>
          </div>
          {budgetPlan.items.length > 0 && (
            <Button
              size="xs"
              variant="secondary"
              icon={<ClipboardPlus className="h-3.5 w-3.5" />}
              onClick={() => {
                const topItem = budgetPlan.items[0];
                const pred = predictions.find((p) => p.productId === topItem.productId);
                if (pred) handleCreatePOFromSuggestion({ ...pred, suggestedReorderQty: topItem.quantity });
              }}
            >
              Order Top Priority PO ({budgetPlan.items[0].productName.split(' ')[0]})
            </Button>
          )}
        </div>
      </Card>

      {/* Critical Stock Prediction Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Ranked Inventory Risk & Reorder Suggestions
            </h2>
            <p className="text-xs text-ink-secondary">Sorted by stock-out urgency with transparent formulas & confidence</p>
          </div>
        </div>
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-line">
          {predictions.map((pred) => (
            <div key={pred.productId} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-ink-primary">{pred.productName}</p>
                {riskBadge(pred.riskLevel)}
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">{pred.explanation}</p>
              <div className="grid grid-cols-3 gap-2 text-xs bg-surface-secondary/50 rounded-lg p-2.5">
                <div>
                  <span className="text-ink-secondary block">Stock / ROP</span>
                  <strong className="text-ink-primary">{pred.currentStock} / {pred.reorderPoint}</strong>
                </div>
                <div>
                  <span className="text-ink-secondary block">Daily Avg</span>
                  <strong className="text-ink-primary">{pred.avgDailySales}/d</strong>
                </div>
                <div>
                  <span className="text-ink-secondary block">Days Left</span>
                  <strong className="text-ink-primary">
                    {pred.estimatedDaysRemaining !== null ? `${pred.estimatedDaysRemaining}d` : 'N/A'}
                  </strong>
                </div>
              </div>
              {pred.suggestedReorderQty > 0 && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-brand">
                    Reorder +{pred.suggestedReorderQty} ({formatINR(pred.estimatedReorderCost)})
                  </span>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => handleCreatePOFromSuggestion(pred)}
                    icon={<ClipboardPlus className="h-3.5 w-3.5" />}
                  >
                    Create PO
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Stock / ROP</th>
                <th className="px-4 py-3">Avg Daily Sales</th>
                <th className="px-4 py-3">Days Left / Date</th>
                <th className="px-4 py-3">Risk & Confidence</th>
                <th className="px-4 py-3">Suggested Reorder</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {predictions.map((pred) => (
                <tr key={pred.productId} className="hover:bg-surface-secondary/30 align-top">
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-semibold text-ink-primary">{pred.productName}</p>
                    <p className="text-[11px] text-ink-secondary mt-0.5">{pred.explanation}</p>
                    <p className="text-[10px] text-ink-secondary/80 italic mt-0.5">{pred.dataLimitation}</p>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    <span className="font-bold text-ink-primary">{pred.currentStock} {pred.unit}</span>
                    <span className="block text-ink-secondary">ROP: {pred.reorderPoint} ({pred.leadTimeDays}d lead)</span>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    <span className="font-semibold text-ink-primary">{pred.avgDailySales}/day</span>
                    <span className="block text-ink-secondary">{pred.unitsSold} in {pred.historyDays}d</span>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {pred.estimatedDaysRemaining !== null ? (
                      <>
                        <span className="font-bold text-ink-primary">{pred.estimatedDaysRemaining} days</span>
                        <span className="block text-ink-secondary">
                          {pred.estimatedStockOutDate ? formatIndianDate(pred.estimatedStockOutDate) : ''}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-secondary">No sales velocity</span>
                    )}
                  </td>
                  <td className="px-4 py-3 space-y-1">
                    {riskBadge(pred.riskLevel)}
                    <span className="block text-[10px] text-ink-secondary">{pred.confidenceLabel}</span>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {pred.suggestedReorderQty > 0 ? (
                      <>
                        <span className="font-bold text-brand">+{pred.suggestedReorderQty} {pred.unit}</span>
                        <span className="block text-ink-secondary">Cost: {formatINR(pred.estimatedReorderCost)}</span>
                      </>
                    ) : (
                      <span className="text-ink-secondary">Not needed</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {pred.suggestedReorderQty > 0 && (
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => handleCreatePOFromSuggestion(pred)}
                        icon={<ClipboardPlus className="h-3.5 w-3.5" />}
                      >
                        Create PO
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Historical vs Forecast Chart */}
      <Card>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-brand" />
              Historical Weekly Sales vs Estimated Forecast
            </h2>
            <p className="text-xs text-ink-secondary">Actual weekly revenue (solid) vs estimated range (dashed + shaded)</p>
          </div>
        </div>
        <div className="h-64 w-full">
          {forecastSeries.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
              Record at least 2 days of sales to generate a forecast curve.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={forecastSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="upper" name="Upper Confidence (₹)" stroke="none" fill="#3B82F6" fillOpacity={0.12} />
                <Line type="monotone" dataKey="actual" name="Actual Sales (₹)" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="forecast" name="Estimated Forecast (₹)" stroke="#2563EB" strokeWidth={2.5} strokeDasharray="6 4" dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
};

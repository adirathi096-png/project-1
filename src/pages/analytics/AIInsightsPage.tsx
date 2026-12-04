import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Lightbulb,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Card, Modal, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

interface InsightCardData {
  id: string;
  section: string;
  title: string;
  explanation: string;
  metrics: { label: string; value: string }[];
  period: string;
  confidence: string;
  recommendedAction: string;
  route: string;
  variant: 'success' | 'warning' | 'info' | 'error';
}

export const AIInsightsPage: React.FC = () => {
  const navigate = useNavigate();
  const { kpis, analytics } = useDukaan();
  const [selected, setSelected] = useState<InsightCardData | null>(null);

  const { healthScore, stockPredictions, salesAnalysis, profitIntel } = analytics;
  const highRiskCount = stockPredictions.filter((p) => p.riskLevel === 'high').length;
  const elecExpense = profitIntel.recommendations.find((r) => r.category === 'Expense Spike');

  const insights: InsightCardData[] = [
    {
      id: 'ins-1',
      section: 'Sales Performance Insights',
      title:
        salesAnalysis.bestSelling.length > 0
          ? `${salesAnalysis.bestSelling[0].name.split(' (')[0]}${salesAnalysis.bestSelling[1] ? ` and ${salesAnalysis.bestSelling[1].name.split(' (')[0]}` : ''} lead your product volume.`
          : 'No product sales recorded yet.',
      explanation: `${salesAnalysis.insights[0]} ${salesAnalysis.insights[1]}`,
      metrics: [
        { label: 'Top SKU Units', value: `${salesAnalysis.bestSelling[0]?.soldThisMonth ?? 0}` },
        { label: 'Today Sales', value: formatINR(salesAnalysis.todaysRevenue) },
        { label: 'Avg Order', value: formatINR(salesAnalysis.aov) },
      ],
      period: '30-Day Active Dataset',
      confidence: 'Calculated from Store Order & SKU Records',
      recommendedAction: 'Create a weekend combo offer in AI Marketing Studio.',
      route: '/app/marketing',
      variant: 'success',
    },
    {
      id: 'ins-2',
      section: 'Inventory Recommendations',
      title: `${highRiskCount} product(s) are at high stock-out risk based on daily velocity.`,
      explanation: `Calculated using Avg Daily Sales = Units Sold ÷ History Days and Reorder Point = (Daily Sales × Lead Time) + Safety Stock.`,
      metrics: [
        { label: 'Out of Stock', value: `${kpis.outOfStockCount} SKU` },
        { label: 'Low Stock', value: `${kpis.lowStockCount} SKUs` },
        { label: 'High Risk', value: `${highRiskCount} SKUs` },
      ],
      period: 'Real-Time Prediction Engine',
      confidence: 'Deterministic Velocity Formula',
      recommendedAction: 'Review Stock-Out Predictions & create Purchase Orders.',
      route: '/app/forecasting',
      variant: 'warning',
    },
    {
      id: 'ins-3',
      section: 'Profit & Expense Intelligence',
      title: elecExpense?.title || `Net Profit Margin is ${profitIntel.profitMarginPct}%`,
      explanation: elecExpense?.supportingData || `Gross Profit ${formatINR(profitIntel.grossProfit)} minus Operating Expenses ${formatINR(profitIntel.operatingExpenses)}.`,
      metrics: [
        { label: 'Gross Profit', value: formatINR(profitIntel.grossProfit) },
        { label: 'Op. Expenses', value: formatINR(profitIntel.operatingExpenses) },
        { label: 'Net Profit', value: formatINR(profitIntel.netProfit) },
      ],
      period: 'Current Month',
      confidence: 'Calculated from Revenue, COGS & Expense Ledger',
      recommendedAction: 'Open AI Profit Optimizer for SKU margin breakdown.',
      route: '/app/finance',
      variant: 'error',
    },
    {
      id: 'ins-4',
      section: 'Customer & Udhaar Insights',
      title: `Pending Udhaar balance stands at ${formatINR(kpis.pendingReceivables)}.`,
      explanation: 'Follow up with credit-account customers before monthly settlement dates and re-engage inactive buyers.',
      metrics: [
        { label: 'Pending Udhaar', value: formatINR(kpis.pendingReceivables) },
        { label: 'Health Score', value: `${healthScore.overallScore}/100` },
      ],
      period: 'Active Customer Ledger',
      confidence: 'Verified Customer Balances',
      recommendedAction: 'View AI Customer Segments & Promo Suggestions.',
      route: '/app/customers',
      variant: 'info',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Business Insights & Health Score"
        subtitle="Explainable business health scoring and automated recommendations derived from your unified store dataset."
        actions={
          <Button size="sm" onClick={() => navigate('/app/forecasting')} icon={<TrendingUp className="h-3.5 w-3.5" />}>
            Stock Prediction Engine
          </Button>
        }
      />

      {/* Explainable Business Health Score Card (0–100) */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-brand" />
              <h2 className="text-lg font-bold text-ink-primary">AI Business Health Score (DEMO DATA)</h2>
              <Badge variant={healthScore.overallScore >= 75 ? 'success' : 'warning'}>{healthScore.grade}</Badge>
            </div>
            <p className="text-xs text-ink-secondary max-w-2xl">{healthScore.formulaDisclosure}</p>
          </div>
          <div className="flex items-baseline gap-1 shrink-0 bg-brand-light/60 border border-brand/30 rounded-2xl px-5 py-3">
            <span className="text-4xl font-extrabold text-brand">{healthScore.overallScore}</span>
            <span className="text-sm font-semibold text-ink-secondary">/ 100</span>
          </div>
        </div>

        {/* 5 Category Score Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {healthScore.categories.map((cat) => (
            <div key={cat.name} className="rounded-xl border border-line bg-surface-secondary/50 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-primary">{cat.name}</span>
                <span className="text-ink-secondary">{cat.weight}% wt</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold text-ink-primary">{cat.score}</span>
                <span className="text-[11px] text-brand font-medium">+{cat.weightedContribution} pts</span>
              </div>
              <div className="h-1.5 rounded-full bg-line overflow-hidden">
                <div className="h-full rounded-full bg-brand" style={{ width: `${cat.score}%` }} />
              </div>
              <p className="text-[11px] text-ink-secondary leading-snug">{cat.summary}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Positive Indicators
            </p>
            <ul className="space-y-1 text-xs text-ink-primary">
              {healthScore.positiveIndicators.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1.5">
            <p className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" /> Risk Indicators
            </p>
            <ul className="space-y-1 text-xs text-ink-primary">
              {healthScore.riskIndicators.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-surface-secondary/50 p-3.5 space-y-1.5">
            <p className="text-xs font-bold text-brand flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Top Recommendations
            </p>
            <ul className="space-y-1 text-xs text-ink-primary">
              {healthScore.recommendations.map((rec) => (
                <li key={rec}>• {rec}</li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-[11px] text-ink-secondary flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0" />
          {healthScore.dataScopeNote}
        </p>
      </Card>

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {insights.map((ins) => (
          <Card key={ins.id} className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
                  {ins.variant === 'warning' || ins.variant === 'error' ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  ) : ins.variant === 'success' ? (
                    <Lightbulb className="h-3.5 w-3.5 text-brand" />
                  ) : (
                    <Wallet className="h-3.5 w-3.5 text-blue-500" />
                  )}
                  {ins.section}
                </span>
                <Badge variant={ins.variant}>{ins.period}</Badge>
              </div>

              <h3 className="text-base font-bold text-ink-primary leading-snug">{ins.title}</h3>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">{ins.explanation}</p>

              <div className="grid grid-cols-3 gap-2 pt-1">
                {ins.metrics.map((m) => (
                  <div key={m.label} className="rounded-lg border border-line bg-surface-secondary/50 px-2.5 py-2">
                    <p className="text-[10px] text-ink-secondary truncate">{m.label}</p>
                    <p className="text-xs sm:text-sm font-bold text-ink-primary mt-0.5">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-line space-y-2.5">
              <div className="text-[11px] text-ink-secondary">{ins.confidence}</div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs font-medium text-brand flex-1">{ins.recommendedAction}</p>
                <div className="flex gap-2">
                  <Button size="xs" variant="outline" onClick={() => setSelected(ins)}>
                    View Details
                  </Button>
                  <Button size="xs" onClick={() => navigate(ins.route)} icon={<ArrowRight className="h-3 w-3" />}>
                    Act Now
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.section || 'Insight Details'}>
        {selected && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-ink-primary">{selected.title}</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">{selected.explanation}</p>
            <div className="rounded-xl border border-line bg-surface-secondary/60 p-3 text-xs space-y-1">
              <p className="font-semibold text-ink-primary">Recommended Action</p>
              <p className="text-brand">{selected.recommendedAction}</p>
              <p className="text-ink-secondary pt-1">Basis: {selected.confidence}</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              <Button
                onClick={() => {
                  const route = selected.route;
                  setSelected(null);
                  navigate(route);
                }}
              >
                Open Module
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

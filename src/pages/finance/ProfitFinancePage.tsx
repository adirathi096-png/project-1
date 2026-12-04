import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { downloadCSV, formatINR } from '@/utils/format';

export const ProfitFinancePage: React.FC = () => {
  const navigate = useNavigate();
  const { analytics } = useDukaan();
  const { showToast } = useToast();
  const [period, setPeriod] = useState('Dec 2026');

  const { profitIntel, monthlyFinance } = analytics;

  const handleExport = () => {
    downloadCSV(
      'dukaanos-profit-finance.csv',
      ['Month', 'Revenue', 'COGS', 'Operating Expenses', 'Net Profit'],
      monthlyFinance.map((m) => [m.month, m.revenue, m.cogs, m.expenses, m.netProfit])
    );
    showToast('Financial summary exported', { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Profit Optimizer & Finance Overview"
        subtitle="Gross Profit = Revenue − COGS | Net Profit = Gross Profit − Operating Expenses | Margin = (Net Profit ÷ Revenue) × 100."
        actions={
          <>
            <select
              aria-label="Select financial period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="h-9 rounded-control border border-line bg-surface-card px-3 text-xs text-ink-primary"
            >
              <option>Dec 2026 (Current)</option>
              <option>Last 6 Months</option>
              <option>FY 2026–27</option>
            </select>
            <Button variant="outline" size="sm" onClick={handleExport} icon={<Download className="h-3.5 w-3.5" />}>
              Export Financial Report
            </Button>
          </>
        }
      />

      {/* 6 Financial Definition Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Revenue</p>
          <p className="text-xl font-bold text-ink-primary mt-1">{formatINR(profitIntel.totalRevenue)}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Total billed sales</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Cost of Goods (COGS)</p>
          <p className="text-xl font-bold text-ink-primary mt-1">{formatINR(profitIntel.cogs)}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Wholesale stock cost</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Gross Profit</p>
          <p className="text-xl font-bold text-ink-primary mt-1">{formatINR(profitIntel.grossProfit)}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Revenue − COGS</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Operating Expenses</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{formatINR(profitIntel.operatingExpenses)}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Rent, staff, bills</p>
        </Card>
        <Card padding="sm" className="border-brand/30 bg-brand-light/30">
          <p className="text-xs text-brand font-semibold">Net Profit</p>
          <p className="text-xl font-extrabold text-brand mt-1">{formatINR(profitIntel.netProfit)}</p>
          <p className="text-[11px] text-ink-secondary mt-0.5">Gross − Expenses</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Net Profit Margin</p>
          <p className="text-xl font-bold text-ink-primary mt-1">{profitIntel.profitMarginPct}%</p>
          <Badge variant="success" className="mt-1">Calculated</Badge>
        </Card>
      </div>

      {/* AI Profit Optimizer Recommendations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink-primary flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand" />
            AI Profit Optimization Recommendations
          </h2>
          <Badge variant="info">DEMO DATA • Estimates only</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {profitIntel.recommendations.map((rec) => (
            <Card key={rec.id} className="flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={rec.category === 'High Margin' ? 'success' : rec.category === 'Expense Spike' ? 'error' : 'warning'}>
                    {rec.category}
                  </Badge>
                  <span className="text-[11px] text-ink-secondary">Confidence: {rec.confidence}</span>
                </div>
                <h3 className="text-sm font-bold text-ink-primary leading-snug">{rec.title}</h3>
                <p className="text-xs text-ink-secondary">{rec.supportingData}</p>
                <p className="text-xs text-ink-primary leading-relaxed">{rec.explanation}</p>
                <div className="rounded-lg bg-surface-secondary/60 border border-line p-2.5 text-[11px]">
                  <span className="font-semibold text-ink-primary block">Potential Impact:</span>
                  <span className="text-ink-secondary">{rec.potentialImpact}</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line gap-2">
                <span className="text-[11px] font-medium text-brand">{rec.suggestedAction}</span>
                <Button size="xs" variant="outline" onClick={() => navigate(rec.route)} icon={<ArrowRight className="h-3 w-3" />}>
                  Open
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Product-Level Margins Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="none">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary">Top High-Margin SKUs</h2>
            <Badge variant="success">Best % Margin</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Unit Margin</th>
                  <th className="px-4 py-3">Margin %</th>
                  <th className="px-4 py-3 text-right">Monthly Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {profitIntel.highMargin.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-ink-primary">{p.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{formatINR(p.unitMargin)}</td>
                    <td className="px-4 py-3 font-bold text-brand">{p.marginPct}%</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(p.monthlyProfit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding="none">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary">Thin / Low-Margin SKUs</h2>
            <Badge variant="warning">Review Pricing</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Unit Margin</th>
                  <th className="px-4 py-3">Margin %</th>
                  <th className="px-4 py-3 text-right">Monthly Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {profitIntel.lowMargin.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-ink-primary">{p.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{formatINR(p.unitMargin)}</td>
                    <td className="px-4 py-3 font-bold text-amber-600">{p.marginPct}%</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(p.monthlyProfit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-semibold text-ink-primary mb-1">Revenue vs Expenses & COGS</h2>
          <p className="text-xs text-ink-secondary mb-4">Monthly breakdown from your entered records</p>
          <div className="h-64 w-full">
            {monthlyFinance.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                Record sales or expenses to populate monthly financial charts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyFinance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#059669" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="cogs" name="COGS (₹)" fill="#94A3B8" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses (₹)" fill="#D97706" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-ink-primary mb-1">Net Profit Trend</h2>
          <p className="text-xs text-ink-secondary mb-4">Monthly net profit growth trajectory</p>
          <div className="h-64 w-full">
            {monthlyFinance.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-ink-secondary border border-dashed border-line rounded-xl">
                No profit trend available until sales or expenses are logged.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyFinance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', borderRadius: '10px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="netProfit" name="Net Profit (₹)" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Edit3, Plus, Trash2 } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { ExpenseCategory } from '@/types';
import { downloadCSV, formatIndianDate, formatINR } from '@/utils/format';

const CATEGORIES: ExpenseCategory[] = ['Rent', 'Electricity', 'Transport', 'Staff', 'Maintenance', 'Miscellaneous'];
const COLORS = ['#059669', '#0284C7', '#D97706', '#7C3AED', '#DC2626', '#64748B'];

export const ExpensesPage: React.FC = () => {
  const navigate = useNavigate();
  const { expenses, deleteExpense } = useDukaan();
  const { showToast } = useToast();
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(
    () => expenses.filter((e) => catFilter === 'All' || e.category === catFilter),
    [expenses, catFilter]
  );

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const highestCat = [...byCategory].sort((a, b) => b.value - a.value)[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expense Management"
        subtitle="Track shop rent, electricity bills, staff wages, transport, and maintenance."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                downloadCSV(
                  'dukaanos-expenses.csv',
                  ['Title', 'Category', 'Amount', 'Date', 'Payment Mode', 'Notes'],
                  filtered.map((e) => [e.title, e.category, e.amount, e.date, e.paymentMethod, e.notes || ''])
                );
                showToast('Expenses exported to CSV', { type: 'success' });
              }}
              icon={<Download className="h-3.5 w-3.5" />}
            >
              Export CSV
            </Button>
            <Button size="sm" onClick={() => navigate('/app/expenses/new')} icon={<Plus className="h-3.5 w-3.5" />}>
              Add Expense
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Recorded Expenses</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(totalExpenses)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Monthly Expenses (Dec)</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(totalExpenses)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Highest Category</p>
          <p className="text-xl font-bold text-brand mt-1">{highestCat?.name || 'Rent'}</p>
          <p className="text-[11px] text-ink-secondary">{highestCat ? formatINR(highestCat.value) : ''}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Expense Trend</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">+4.2%</p>
          <p className="text-[11px] text-ink-secondary">Slightly higher electricity</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 space-y-3">
          <h2 className="text-base font-semibold text-ink-primary">Category Breakdown</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {byCategory.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-ink-secondary">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {item.name}
                </span>
                <span className="font-semibold text-ink-primary">{formatINR(item.value)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none" className="lg:col-span-8">
          <div className="p-4 border-b border-line flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink-primary">Expense Ledger</h2>
            <select
              aria-label="Filter expense category"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-line">
            {filtered.map((exp) => (
              <div key={exp.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink-primary">{exp.title}</p>
                    <p className="text-xs text-ink-secondary">{formatIndianDate(exp.date)} • {exp.paymentMethod}</p>
                  </div>
                  <span className="text-sm font-bold text-ink-primary shrink-0">{formatINR(exp.amount)}</span>
                </div>
                {exp.notes && <p className="text-xs text-ink-secondary">{exp.notes}</p>}
                <div className="flex items-center justify-between pt-1">
                  <Badge variant="neutral">{exp.category}</Badge>
                  <div className="inline-flex gap-1">
                    <Button variant="ghost" size="xs" onClick={() => navigate(`/app/expenses/${exp.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        deleteExpense(exp.id);
                        showToast('Expense deleted', { type: 'info' });
                      }}
                      icon={<Trash2 className="h-3.5 w-3.5 text-red-500" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3">Expense Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-surface-secondary/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink-primary">{exp.title}</p>
                      {exp.notes && <p className="text-[11px] text-ink-secondary">{exp.notes}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{exp.category}</Badge>
                    </td>
                    <td className="px-4 py-3 font-bold text-ink-primary">{formatINR(exp.amount)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">{formatIndianDate(exp.date)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{exp.paymentMethod}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/app/expenses/${exp.id}/edit`)}
                          aria-label={`Edit ${exp.title}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-brand"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteExpense(exp.id);
                            showToast('Expense deleted', { type: 'info' });
                          }}
                          aria-label={`Delete ${exp.title}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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

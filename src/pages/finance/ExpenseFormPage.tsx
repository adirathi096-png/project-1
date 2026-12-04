import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { Expense, ExpenseCategory } from '@/types';

export const ExpenseFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expenses, addExpense, updateExpense } = useDukaan();
  const { showToast } = useToast();

  const existing = id ? expenses.find((e) => e.id === id) : undefined;
  const isEdit = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<ExpenseCategory>(existing?.category ?? 'Electricity');
  const [amount, setAmount] = useState(String(existing?.amount ?? ''));
  const [date, setDate] = useState(existing?.date ?? new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<Expense['paymentMethod']>(existing?.paymentMethod ?? 'UPI');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) {
      showToast('Enter a valid expense title and amount', { type: 'error' });
      return;
    }
    const payload = {
      title: title.trim(),
      category,
      amount: Number(amount),
      date,
      paymentMethod,
      notes: notes.trim(),
    };
    if (isEdit && existing) {
      updateExpense(existing.id, payload);
      showToast('Expense updated', { type: 'success' });
    } else {
      addExpense(payload);
      showToast('Expense recorded', { type: 'success' });
    }
    navigate('/app/expenses');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Expense' : 'Add New Expense'}
        subtitle="Log store operating expenses accurately to calculate true net profit."
        backTo="/app/expenses"
        backLabel="Back to Expenses"
      />
      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Expense Title" required placeholder="e.g. Shop Electricity Bill" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
              <option value="Rent">Rent</option>
              <option value="Electricity">Electricity</option>
              <option value="Transport">Transport</option>
              <option value="Staff">Staff</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Miscellaneous">Miscellaneous</option>
            </Select>
            <Input label="Amount (₹)" type="number" required min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Select
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as Expense['paymentMethod'])}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
            </Select>
          </div>
          <Textarea label="Description / Notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <Button type="button" variant="outline" onClick={() => navigate('/app/expenses')}>Cancel</Button>
            <Button type="submit" icon={<Save className="h-4 w-4" />}>
              {isEdit ? 'Save Expense' : 'Add Expense'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

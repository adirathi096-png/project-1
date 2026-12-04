import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { SettingsLayout } from './SettingsNav';

export const BusinessPreferencesPage: React.FC = () => {
  const { businessPrefs, updateBusinessPrefs } = useDukaan();
  const { showToast } = useToast();
  const [form, setForm] = useState(businessPrefs);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessPrefs(form);
    showToast('Business preferences updated', { type: 'success' });
  };

  return (
    <SettingsLayout title="Business Preferences" subtitle="Regional currency, timezone, language, and GST billing defaults.">
      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Currency" value="INR (₹ Indian Rupee)" disabled />
            <Select
              label="Timezone"
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            >
              <option>Asia/Kolkata (IST, UTC+5:30)</option>
            </Select>
            <Select
              label="Interface Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value as typeof form.language })}
            >
              <option value="Hinglish">Hinglish</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </Select>
            <Input
              label="Invoice Number Prefix"
              value={form.invoicePrefix}
              onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
            />
            <Select
              label="Default GST Tax Rate (%)"
              value={String(form.defaultTaxRate)}
              onChange={(e) => setForm({ ...form, defaultTaxRate: Number(e.target.value) })}
            >
              <option value="0">0% (Exempt)</option>
              <option value="5">5% GST</option>
              <option value="12">12% GST</option>
              <option value="18">18% GST</option>
            </Select>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-ink-primary cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.gstEnabled}
              onChange={(e) => setForm({ ...form, gstEnabled: e.target.checked })}
              className="rounded border-line text-brand focus:ring-brand"
            />
            Enable automatic GST tax line on newly created invoices
          </label>

          <div className="flex justify-end pt-3 border-t border-line">
            <Button type="submit" icon={<Save className="h-4 w-4" />}>Save Preferences</Button>
          </div>
        </form>
      </Card>
    </SettingsLayout>
  );
};

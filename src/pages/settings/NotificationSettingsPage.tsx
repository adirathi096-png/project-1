import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Button, Card } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { SettingsLayout } from './SettingsNav';

export const NotificationSettingsPage: React.FC = () => {
  const { notifPrefs, updateNotifPrefs } = useDukaan();
  const { showToast } = useToast();
  const [form, setForm] = useState(notifPrefs);

  const toggle = (key: keyof typeof form) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateNotifPrefs(form);
    showToast('Notification preferences saved', { type: 'success' });
  };

  const items: { key: keyof typeof form; title: string; desc: string }[] = [
    { key: 'inAppLowStock', title: 'Low-Stock In-App Alerts', desc: 'Alert immediately when any SKU drops below minimum threshold.' },
    { key: 'inAppSales', title: 'New Sale Alerts', desc: 'Show notification badge when counter or AI sales are confirmed.' },
    { key: 'inAppPayments', title: 'Pending Udhaar & Overdue Invoices', desc: 'Remind about overdue customer invoices and supplier dues.' },
    { key: 'inAppInsights', title: 'Weekly AI Business Insights', desc: 'Receive automated category growth and expense insights.' },
    { key: 'emailLowStock', title: 'Email Low-Stock Digest', desc: 'Simulated daily email alert for out-of-stock products.' },
    { key: 'emailDailySummary', title: 'Daily Evening Closing Email', desc: 'Simulated 9 PM summary of revenue, orders, and cash vs UPI split.' },
  ];

  return (
    <SettingsLayout title="Notification Settings" subtitle="Choose which alerts appear in your app and email digests.">
      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="divide-y divide-line">
            {items.map((item) => (
              <label key={item.key} className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-ink-primary">{item.title}</p>
                  <p className="text-xs text-ink-secondary">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={() => toggle(item.key)}
                  className="h-4 w-4 rounded border-line text-brand focus:ring-brand"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end pt-3 border-t border-line">
            <Button type="submit" icon={<Save className="h-4 w-4" />}>Save Notification Settings</Button>
          </div>
        </form>
      </Card>
    </SettingsLayout>
  );
};

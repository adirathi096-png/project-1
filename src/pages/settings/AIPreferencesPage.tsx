import React, { useState } from 'react';
import { History, Save, ShieldCheck, Wifi } from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/format';
import { SettingsLayout } from './SettingsNav';

export const AIPreferencesPage: React.FC = () => {
  const { aiPrefs, updateAIPrefs, auditLogs } = useDukaan();
  const { showToast } = useToast();
  const [form, setForm] = useState(aiPrefs);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.providerMode === 'proxy' && !/^https?:\/\//i.test(form.proxyEndpoint.trim())) {
      showToast('Proxy endpoint must start with https:// or http://localhost', { type: 'error' });
      return;
    }
    updateAIPrefs(form);
    showToast('AI Provider & Assistant preferences saved', { type: 'success' });
  };

  const handleTestProxy = async () => {
    if (!form.proxyEndpoint.trim()) {
      setTestResult('Enter a backend AI proxy URL first (e.g., http://localhost:8787/api/ai).');
      return;
    }
    setTesting(true);
    setTestResult(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(1500, form.timeoutMs || 5000));
    try {
      const res = await fetch(form.proxyEndpoint.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ ping: true }),
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTestResult('Connection succeeded! Backend proxy responded.');
    } catch (err) {
      clearTimeout(timer);
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setTestResult(`Proxy unreachable (${msg}). Demo Deterministic Mode remains available safely.`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <SettingsLayout
      title="AI Preferences & Provider Configuration"
      subtitle="Configure language, provider mode (Demo Deterministic Engine vs Backend Proxy), safety confirmations, and audit logs."
    >
      <div className="space-y-6">
        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="AI Response Language"
                value={form.responseLanguage}
                onChange={(e) => setForm({ ...form, responseLanguage: e.target.value as typeof form.responseLanguage })}
              >
                <option value="Hinglish">Hinglish (Natural Shopkeeper Mix)</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </Select>
              <Select
                label="Response Style"
                value={form.responseStyle}
                onChange={(e) => setForm({ ...form, responseStyle: e.target.value as typeof form.responseStyle })}
              >
                <option value="Friendly">Friendly & Helpful</option>
                <option value="Concise">Short & Direct</option>
                <option value="Detailed">Detailed with Metrics</option>
              </Select>
            </div>

            {/* Configurable LLM Provider Section */}
            <div className="rounded-xl border border-line bg-surface-secondary/50 p-4 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-brand" />
                    AI Provider Mode (Zero Frontend Secrets)
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    API keys are never stored in browser code. Connect a secure backend proxy endpoint or run Demo Mode.
                  </p>
                </div>
                <Badge variant={form.providerMode === 'demo' ? 'success' : 'info'}>
                  {form.providerMode === 'demo' ? 'Demo Deterministic Engine' : 'Custom Backend Proxy'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Provider Mode"
                  value={form.providerMode}
                  onChange={(e) => setForm({ ...form, providerMode: e.target.value as 'demo' | 'proxy' })}
                >
                  <option value="demo">Demo Mode (Deterministic Business Logic)</option>
                  <option value="proxy">Custom Backend AI Proxy (BYO Server)</option>
                </Select>
                <Input
                  label="Model Name"
                  value={form.modelName}
                  onChange={(e) => setForm({ ...form, modelName: e.target.value })}
                  placeholder="dukaanos-deterministic-v2"
                />
              </div>

              {form.providerMode === 'proxy' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <Input
                    label="Backend Proxy Endpoint URL"
                    className="sm:col-span-2"
                    value={form.proxyEndpoint}
                    onChange={(e) => setForm({ ...form, proxyEndpoint: e.target.value })}
                    placeholder="https://your-backend.example.com/api/ai"
                  />
                  <Input
                    label="Timeout (ms)"
                    type="number"
                    min={1500}
                    max={30000}
                    value={String(form.timeoutMs)}
                    onChange={(e) => setForm({ ...form, timeoutMs: Number(e.target.value) || 8000 })}
                  />
                  <div className="sm:col-span-3 flex items-center gap-3 flex-wrap">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={testing}
                      onClick={handleTestProxy}
                      icon={<Wifi className="h-3.5 w-3.5" />}
                    >
                      {testing ? 'Testing...' : 'Test Proxy Connection'}
                    </Button>
                    {testResult && <span className="text-xs text-ink-secondary">{testResult}</span>}
                  </div>
                </div>
              )}
            </div>

            <div className="divide-y divide-line pt-1">
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-ink-primary">Enable Voice Input & Speech Readback</p>
                  <p className="text-xs text-ink-secondary">Uses browser Web Speech API where available, with editable transcript fallback.</p>
                </div>
                <input
                  type="checkbox"
                  checked={form.voiceEnabled}
                  onChange={(e) => setForm({ ...form, voiceEnabled: e.target.checked })}
                  className="h-4 w-4 rounded border-line text-brand focus:ring-brand"
                />
              </label>
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-ink-primary">Always Require Action Confirmation</p>
                  <p className="text-xs text-ink-secondary">
                    Enforces Confirm / Cancel preview before executing any inventory, sale, or expense mutation.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.requireActionConfirmation}
                  onChange={(e) => setForm({ ...form, requireActionConfirmation: e.target.checked })}
                  className="h-4 w-4 rounded border-line text-brand focus:ring-brand"
                />
              </label>
            </div>

            <div className="flex justify-end pt-3 border-t border-line">
              <Button type="submit" icon={<Save className="h-4 w-4" />}>Save AI Preferences</Button>
            </div>
          </form>
        </Card>

        {/* Audit Trail */}
        <Card padding="none">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
              <History className="h-4 w-4 text-brand" />
              AI & Sensitive Operations Audit Trail
            </h2>
            <Badge variant="neutral">{auditLogs.length} entries</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface-secondary/60 uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Details</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {auditLogs.slice(0, 12).map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-2.5 font-medium text-ink-primary">{log.actor}</td>
                    <td className="px-4 py-2.5 text-ink-primary">{log.action}</td>
                    <td className="px-4 py-2.5 text-ink-secondary">{log.details}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={log.status === 'Rejected' ? 'error' : log.status === 'Cancelled' ? 'neutral' : 'success'}>
                        {log.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-ink-secondary whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </SettingsLayout>
  );
};

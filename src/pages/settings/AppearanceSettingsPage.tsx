import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { Badge, Card } from '@/components/ui/Primitives';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { ThemeMode } from '@/types';
import { SettingsLayout } from './SettingsNav';

export const AppearanceSettingsPage: React.FC = () => {
  const { mode, resolvedTheme, setMode } = useTheme();
  const { showToast } = useToast();

  const options: { id: ThemeMode; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Light Mode', desc: 'Crisp white & soft mint-slate daylight workspace.', icon: Sun },
    { id: 'dark', label: 'Dark Mode', desc: 'Deep forest-charcoal (#101713) with emerald accents.', icon: Moon },
    { id: 'system', label: 'System Preference', desc: 'Automatically follows your device OS theme.', icon: Monitor },
  ];

  return (
    <SettingsLayout title="Theme & Appearance" subtitle="Customize your DukaanOS AI color theme and workspace preview.">
      <div className="space-y-6">
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary">Color Theme</h2>
            <Badge variant="success">Active: {resolvedTheme === 'dark' ? 'Dark' : 'Light'}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {options.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    showToast(`Theme set to ${opt.label}`, { type: 'success' });
                  }}
                  className={`text-left rounded-card border p-4 transition-all space-y-2 ${
                    active
                      ? 'border-brand bg-brand-light/40 ring-2 ring-brand/20'
                      : 'border-line bg-surface-main hover:border-brand/40'
                  }`}
                >
                  <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                    <opt.icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-bold text-ink-primary">{opt.label}</p>
                  <p className="text-xs text-ink-secondary">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Live Theme Preview Card */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Live Surface & Contrast Preview</h2>
          <div className="rounded-xl border border-line bg-surface-secondary p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-ink-primary">My Store • Preview</span>
              <Badge variant="success">Emerald Accent</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-surface-card p-3">
                <p className="text-xs text-ink-secondary">Sample Revenue</p>
                <p className="text-lg font-bold text-ink-primary">₹0</p>
              </div>
              <div className="rounded-lg border border-line bg-surface-card p-3">
                <p className="text-xs text-ink-secondary">Sample Profit</p>
                <p className="text-lg font-bold text-brand">₹0</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </SettingsLayout>
  );
};

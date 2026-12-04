import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Bot, Palette, ShieldCheck, Sliders, Store, User } from 'lucide-react';
import { cn } from '@/utils/format';

const SETTINGS_LINKS = [
  { label: 'User Profile', to: '/app/profile', icon: User },
  { label: 'Shop Settings', to: '/app/settings/shop', icon: Store },
  { label: 'Business Preferences', to: '/app/settings/business', icon: Sliders },
  { label: 'Theme & Appearance', to: '/app/settings/appearance', icon: Palette },
  { label: 'Notification Settings', to: '/app/settings/notifications', icon: Bell },
  { label: 'AI Preferences', to: '/app/settings/ai', icon: Bot },
  { label: 'Security & Privacy', to: '/app/settings/security', icon: ShieldCheck },
];

export const SettingsLayout: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-ink-primary">{title}</h1>
      <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <nav
        aria-label="Settings sections"
        className="lg:col-span-3 rounded-card border border-line bg-surface-card p-2 space-y-0.5 flex lg:flex-col overflow-x-auto"
      >
        {SETTINGS_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-control px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-brand-light text-brand font-semibold'
                  : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary'
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="lg:col-span-9">{children}</div>
    </div>
  </div>
);

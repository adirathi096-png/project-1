import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bot, CheckCircle2, Moon, ShieldCheck, Sun, TrendingUp } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useTheme } from '@/context/ThemeContext';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { shop, kpis, isAuthenticated } = useDukaan();
  const location = useLocation();
  const showAuthTabs = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface-main text-ink-primary">
      {/* Left Form Panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary hover:text-ink-primary flex items-center justify-center"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md py-8">
          {showAuthTabs && (
            <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-control border border-line bg-surface-secondary p-1">
              <Link
                to="/login"
                className={`rounded-lg py-2 text-center text-xs font-semibold transition-colors ${
                  location.pathname === '/login'
                    ? 'bg-surface-card text-ink-primary shadow-subtle'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className={`rounded-lg py-2 text-center text-xs font-semibold transition-colors ${
                  location.pathname === '/signup'
                    ? 'bg-surface-card text-ink-primary shadow-subtle'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Sign Up (New Shop)
              </Link>
            </div>
          )}
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary">{title}</h1>
            <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>
          </div>
          {children}
        </div>

        <div className="flex items-center justify-between text-xs text-ink-secondary">
          <span>DukaanOS AI Workspace</span>
          {isAuthenticated ? (
            <Link to="/app" className="font-medium text-brand hover:underline">
              Open Workspace →
            </Link>
          ) : (
            <Link to="/" className="font-medium text-brand hover:underline">
              ← Back to Home
            </Link>
          )}
        </div>
      </div>

      {/* Right Product Visual Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-surface-secondary border-l border-line p-12">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <Bot className="h-3.5 w-3.5" />
            AI-First Business OS
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-ink-primary pt-2">
            Your Business. One AI Assistant.
          </h2>
          <p className="text-sm text-ink-secondary max-w-md leading-relaxed">
            Built for Indian kirana stores and local retailers to track daily sales, prevent stockouts, and generate GST-ready bills effortlessly.
          </p>
        </div>

        {/* Clean product preview card */}
        <div className="rounded-card border border-line bg-surface-card p-6 shadow-elevated space-y-5 my-8">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-xs text-ink-secondary">{shop.shopName}</p>
              <p className="text-lg font-bold text-ink-primary">Store Live Snapshot</p>
            </div>
            <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand">
              {kpis.totalOrders > 0 ? 'Active' : 'Clean Slate'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-line bg-surface-secondary/60 p-3">
              <p className="text-[11px] text-ink-secondary">Revenue</p>
              <p className="text-base font-bold text-ink-primary mt-0.5">{formatINR(kpis.totalRevenue)}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface-secondary/60 p-3">
              <p className="text-[11px] text-ink-secondary">Orders</p>
              <p className="text-base font-bold text-ink-primary mt-0.5">{kpis.totalOrders}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface-secondary/60 p-3">
              <p className="text-[11px] text-ink-secondary">Net Profit</p>
              <p className="text-base font-bold text-brand mt-0.5">{formatINR(kpis.netProfit)}</p>
            </div>
          </div>

          <div className="rounded-xl border border-brand/25 bg-brand-light/50 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand">
              <Bot className="h-4 w-4" />
              DukaanOS AI Assistant
            </div>
            <p className="text-xs text-ink-primary leading-relaxed">
              “Add your products and daily sales to get instant Hinglish & English insights, stock-out alerts, and GST billing.”
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-xs text-ink-secondary">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
            <span>Hinglish Voice Ready</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-brand shrink-0" />
            <span>Real-time Profit Margin</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand shrink-0" />
            <span>Human Confirm Safety</span>
          </div>
        </div>
      </div>
    </div>
  );
};

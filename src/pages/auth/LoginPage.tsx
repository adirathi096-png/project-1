import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured, signInWithSupabase } from '@/lib/supabaseClient';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginLocal, enterDemoMode } = useDukaan();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError('Please enter a valid email and password (min 6 characters).');
      return;
    }
    setError('');
    if (isSupabaseConfigured) {
      setSubmitting(true);
      const res = await signInWithSupabase({ email, password });
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      showToast('Welcome back!', {
        type: 'success',
        description: 'Signed in via Supabase Auth and synced your workspace.',
      });
      navigate('/app');
      return;
    }
    loginLocal(email);
    showToast('Welcome back!', {
      type: 'success',
      description: 'Signed in to your DukaanOS AI workspace (local mode).',
    });
    navigate('/app');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your DukaanOS AI workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          className={`rounded-control border px-3 py-2 text-[11px] font-medium ${
            isSupabaseConfigured
              ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-amber-300 bg-amber-50/80 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
          }`}
        >
          {isSupabaseConfigured
            ? 'Supabase Connected — Login & store data will sync to your Supabase project.'
            : 'Local Mode — Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in Vercel/env and redeploy to store logins in Supabase.'}
        </div>
        {error && (
          <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@shopname.in"
        />

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-xs font-medium text-ink-primary">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-control border border-line bg-surface-main pl-3 pr-10 text-sm text-ink-primary focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink-primary p-1"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer text-ink-secondary">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-line text-brand focus:ring-brand"
            />
            Remember me on this device
          </label>
          <Link to="/forgot-password" className="font-medium text-brand hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting} icon={<LogIn className="h-4 w-4" />}>
          {submitting ? 'Signing in...' : 'Login to Workspace'}
        </Button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-line" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase">
            <span className="bg-surface-main px-2 text-ink-secondary">Or preview sample store</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          className="w-full"
          icon={<Sparkles className="h-4 w-4 text-brand" />}
          onClick={() => {
            enterDemoMode();
            showToast('Kirana Demo Mode loaded', {
              type: 'info',
              description: 'Loaded sample Indian kirana dataset (Sharma Kirana). Reset or exit anytime.',
            });
            navigate('/app');
          }}
        >
          Launch Kirana Demo (No Login Required)
        </Button>

        <p className="text-center text-xs text-ink-secondary pt-2">
          Don’t have a shop account?{' '}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create free account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

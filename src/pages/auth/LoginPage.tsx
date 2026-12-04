import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeOff, Sparkles } from 'lucide-react';
import { PortalIcon, ProAuthPortal } from '@/components/ui/pro-sign-in-animation';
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
  const [btnHover, setBtnHover] = useState(false);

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
    <ProAuthPortal
      mode="login"
      title="Welcome back."
      subtitle="Sign in to your DukaanOS AI workspace."
      hovering={btnHover}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div
          className={`rounded-control border px-3 py-2 text-[11px] font-medium rise ${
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

        <label className="field field-active rise">
          <PortalIcon name="mail" className="ic" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@shopname.in"
            aria-label="Email Address"
          />
        </label>

        <label className="field rise">
          <PortalIcon name="lock" className="ic" />
          <input
            id="login-password"
            type={showPass ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            aria-label="Password"
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            className="text-ink-secondary hover:text-ink-primary p-0.5 shrink-0"
          >
            {showPass ? <EyeOff className="h-4 w-4" /> : <PortalIcon name="eye" className="ic eye" />}
          </button>
        </label>

        <div className="flex items-center justify-between text-xs rise">
          <label className="inline-flex items-center gap-2 cursor-pointer text-ink-secondary">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-line text-brand focus:ring-brand"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="forgot">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          onPointerEnter={() => setBtnHover(true)}
          onPointerLeave={() => setBtnHover(false)}
          className="primary rise"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
          <PortalIcon name="arrow" />
        </button>

        <div className="or rise">
          <i />
          or
          <i />
        </div>

        <button
          type="button"
          className="soc rise"
          onClick={() => {
            enterDemoMode();
            showToast('Kirana Demo Mode loaded', {
              type: 'info',
              description: 'Loaded sample Indian kirana dataset (Sharma Kirana). Reset or exit anytime.',
            });
            navigate('/app');
          }}
        >
          <Sparkles className="h-4 w-4 text-brand" />
          Launch Kirana Demo (No Login)
        </button>

        <p className="text-center text-xs text-ink-secondary pt-1 rise">
          Don’t have a shop account?{' '}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create free account
          </Link>
        </p>
      </form>
    </ProAuthPortal>
  );
};

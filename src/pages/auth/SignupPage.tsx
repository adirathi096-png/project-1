import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured, signUpWithSupabase } from '@/lib/supabaseClient';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateUser, updateShop, loginLocal } = useDukaan();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [accepted, setAccepted] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.includes('@') || !shopName.trim()) {
      setError('Please fill in your name, valid email, and shop name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!accepted) {
      setError('Please accept the Terms & Privacy Policy.');
      return;
    }

    setError('');
    const initials = fullName
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join('');

    if (isSupabaseConfigured) {
      setSubmitting(true);
      const res = await signUpWithSupabase({
        email,
        password,
        fullName,
        shopName,
        avatarInitials: initials || 'SO',
      });
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }

      updateUser({ name: fullName.trim(), email: email.trim(), avatarInitials: initials || 'SO' });
      updateShop({ shopName: shopName.trim() });

      if (res.needsEmailConfirmation) {
        setConfirmationEmail(email.trim());
        showToast('Account created in Supabase!', {
          type: 'success',
          description: 'Please verify your email link before logging in.',
        });
        return;
      }

      showToast('Account created & saved to Supabase!', {
        type: 'success',
        description: 'Completing your store setup...',
      });
      navigate('/onboarding');
      return;
    }

    loginLocal(email, fullName);
    updateUser({ name: fullName.trim(), email: email.trim(), avatarInitials: initials || 'SO' });
    updateShop({ shopName: shopName.trim() });

    showToast('Account created (Local Mode)', {
      type: 'success',
      description: 'Please verify your email code to continue.',
    });
    navigate('/verify-email');
  };

  if (confirmationEmail) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="Your account has been created in Supabase."
      >
        <div className="rounded-card border border-brand/30 bg-brand-light/40 p-6 text-center space-y-3">
          <div className="h-11 w-11 rounded-full bg-brand text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-ink-primary">Confirmation Email Sent</h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            We sent a confirmation link to <strong className="text-ink-primary">{confirmationEmail}</strong>. Click the link in your inbox, then sign in.
          </p>
          <div className="pt-2">
            <Link to="/login">
              <Button className="w-full">Go to Login</Button>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your shop account"
      subtitle="Start managing inventory, billing, and AI insights in minutes."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div
          className={`rounded-control border px-3 py-2 text-[11px] font-medium ${
            isSupabaseConfigured
              ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-amber-300 bg-amber-50/80 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
          }`}
        >
          {isSupabaseConfigured
            ? 'Supabase Connected — New account & store details will be saved to Supabase.'
            : 'Local Mode — Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in Vercel/env and redeploy to save accounts in Supabase.'}
        </div>
        {error && (
          <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <Input
          label="Full Name"
          required
          placeholder="Your Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label="Shop / Business Name"
          required
          placeholder="Your Store Name"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
        />
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="owner@yourstore.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="signup-pass" className="block text-xs font-medium text-ink-primary">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="signup-pass"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full h-10 rounded-control border border-line bg-surface-main pl-3 pr-9 text-sm text-ink-primary focus:outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-secondary p-1"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Input
            label="Confirm Password"
            type={showPass ? 'text' : 'password'}
            required
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-ink-secondary cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 rounded border-line text-brand focus:ring-brand"
          />
          <span>
            I agree to the DukaanOS AI <span className="text-ink-primary font-medium">Terms of Service</span> and{' '}
            <span className="text-ink-primary font-medium">Privacy Policy</span> (prototype mode).
          </span>
        </label>

        <Button type="submit" size="lg" className="w-full" disabled={submitting} icon={<UserPlus className="h-4 w-4" />}>
          {submitting ? 'Creating Account...' : 'Create Free Account'}
        </Button>

        <p className="text-center text-xs text-ink-secondary pt-1">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

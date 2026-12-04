import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button, Input } from '@/components/ui/Primitives';
import { isSupabaseConfigured, sendPasswordResetSupabase } from '@/lib/supabaseClient';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setError('');
    if (isSupabaseConfigured) {
      setSubmitting(true);
      const res = await sendPasswordResetSupabase(email);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Failed to send reset instructions.');
        return;
      }
    }
    setSent(true);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered shop email and we’ll simulate a reset link."
    >
      {sent ? (
        <div className="rounded-card border border-brand/30 bg-brand-light/40 p-6 text-center space-y-3">
          <div className="h-11 w-11 rounded-full bg-brand text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-ink-primary">
            {isSupabaseConfigured ? 'Password Reset Email Sent' : 'Reset Link Sent (Local Preview)'}
          </h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            {isSupabaseConfigured
              ? 'Check your inbox for the Supabase password reset link sent to '
              : 'In local mode, email delivery is unavailable for '}
            <strong className="text-ink-primary">{email}</strong>.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link to="/reset-password">
              <Button className="w-full">Open Reset Password Screen</Button>
            </Link>
            <Link to="/login" className="text-xs font-medium text-brand hover:underline py-1">
              Back to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          <Input
            label="Registered Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@yourstore.in"
          />
          <Button type="submit" size="lg" className="w-full" disabled={submitting} icon={<Mail className="h-4 w-4" />}>
            {submitting ? 'Sending...' : 'Send Reset Instructions'}
          </Button>
          <p className="text-center text-xs text-ink-secondary">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Back to Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};

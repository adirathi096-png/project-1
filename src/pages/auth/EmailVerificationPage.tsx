import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Primitives';
import { useToast } from '@/context/ToastContext';

export const EmailVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [digits, setDigits] = useState(['4', '8', '2', '9', '1', '0']);
  const [status, setStatus] = useState<'idle' | 'verified' | 'error'>('idle');

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setStatus('idle');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      setStatus('error');
      return;
    }
    if (code === '000000') {
      setStatus('error');
      return;
    }
    setStatus('verified');
    showToast('Email verified successfully!', { type: 'success' });
    setTimeout(() => navigate('/onboarding'), 900);
  };

  const handleResend = () => {
    setDigits(['4', '8', '2', '9', '1', '0']);
    setStatus('idle');
    showToast('Verification code resent (Demo: 482910)', { type: 'info' });
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit verification code (Demo code 482910 pre-filled; enter 000000 to test error state)."
    >
      <form onSubmit={handleVerify} className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          {digits.map((d, idx) => (
            <input
              key={idx}
              aria-label={`Verification digit ${idx + 1}`}
              value={d}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              maxLength={1}
              className="h-12 w-12 text-center text-lg font-bold rounded-control border border-line bg-surface-main text-ink-primary focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          ))}
        </div>

        {status === 'error' && (
          <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            Invalid verification code. Please enter 6 digits (try 482910).
          </div>
        )}

        {status === 'verified' && (
          <div className="rounded-control border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Verified! Launching business onboarding wizard...
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" icon={<ShieldCheck className="h-4 w-4" />}>
          Verify & Continue
        </Button>

        <div className="flex items-center justify-between text-xs text-ink-secondary">
          <span>Didn’t receive the code?</span>
          <button
            type="button"
            onClick={handleResend}
            className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Resend Code
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateUser, updateShop } = useDukaan();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [accepted, setAccepted] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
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

    const initials = fullName
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join('');
    updateUser({ name: fullName.trim(), email: email.trim(), avatarInitials: initials || 'SO' });
    updateShop({ shopName: shopName.trim() });

    showToast('Account created (Demo)', {
      type: 'success',
      description: 'Please verify your email code to continue.',
    });
    navigate('/verify-email');
  };

  return (
    <AuthLayout
      title="Create your shop account"
      subtitle="Start managing inventory, billing, and AI insights in minutes."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <Input
          label="Full Name"
          required
          placeholder="Rajesh Sharma"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label="Shop / Business Name"
          required
          placeholder="Sharma Kirana & General Store"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
        />
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="rajesh@sharmakirana.in"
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

        <Button type="submit" size="lg" className="w-full" icon={<UserPlus className="h-4 w-4" />}>
          Create Free Account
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

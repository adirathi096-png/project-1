import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button, Input } from '@/components/ui/Primitives';
import { useToast } from '@/context/ToastContext';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    showToast('Password updated (Simulated)', {
      type: 'success',
      description: 'You can now login with your new password.',
    });
    navigate('/login');
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your DukaanOS AI account."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-control border border-red-300 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
        <Input
          label="New Password"
          type="password"
          required
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          label="Confirm New Password"
          type="password"
          required
          placeholder="Re-enter new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <Button type="submit" size="lg" className="w-full" icon={<KeyRound className="h-4 w-4" />}>
          Reset Password
        </Button>
        <p className="text-center text-xs text-ink-secondary">
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Return to Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

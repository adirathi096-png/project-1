import React, { useState } from 'react';
import { Cloud, KeyRound, Laptop, RefreshCw, RotateCcw, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured, updatePasswordSupabase } from '@/lib/supabaseClient';
import { SettingsLayout } from './SettingsNav';

export const SecurityPrivacyPage: React.FC = () => {
  const { resetDemoData, supabaseStatus, syncNow, authUser } = useDukaan();
  const { showToast } = useToast();
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [updatingPass, setUpdatingPass] = useState(false);
  const [twoFactor, setTwoFactor] = useState(true);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6 || newPass !== confirmPass) {
      showToast('Passwords must match and be at least 6 characters', { type: 'error' });
      return;
    }
    if (isSupabaseConfigured && authUser) {
      setUpdatingPass(true);
      const res = await updatePasswordSupabase(newPass);
      setUpdatingPass(false);
      if (!res.ok) {
        showToast(res.error || 'Could not update password', { type: 'error' });
        return;
      }
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
      showToast('Password updated in Supabase Auth', { type: 'success' });
      return;
    }
    showToast('Sign in with a Supabase account to change your real password.', { type: 'info' });
  };

  return (
    <SettingsLayout title="Security & Privacy" subtitle="Manage password, active sessions, privacy controls, and local demo storage.">
      <div className="space-y-6">
        <Card padding="lg">
          <h2 className="text-base font-semibold text-ink-primary mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-brand" />
            Change Account Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <Input label="Current Password" type="password" value={currPass} onChange={(e) => setCurrPass(e.target.value)} />
            <Input label="New Password" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
            <Input label="Confirm New Password" type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} />
            <Button type="submit" disabled={updatingPass}>
              {updatingPass ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
            <Laptop className="h-4 w-4 text-brand" />
            Active Sessions
          </h2>
          <div className="divide-y divide-line text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-medium text-ink-primary">Chrome on Windows • Counter PC</p>
                <p className="text-xs text-ink-secondary">New Delhi, India • Active now</p>
              </div>
              <Badge variant="success">Current Session</Badge>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-medium text-ink-primary">Mobile Browser • Android</p>
                <p className="text-xs text-ink-secondary">Last active 2 hours ago</p>
              </div>
              <Button size="xs" variant="outline" onClick={() => showToast('Session revoked (Demo)', { type: 'info' })}>
                Sign Out
              </Button>
            </div>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
                <Cloud className="h-4 w-4 text-brand" />
                Supabase Cloud Sync
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                {supabaseStatus.configured
                  ? `Connected • ${supabaseStatus.lastSyncedAt ? `Last synced at ${supabaseStatus.lastSyncedAt}` : 'Ready to sync'}`
                  : 'Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env (or src/lib/supabaseClient.ts) and run supabase/schema.sql.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={supabaseStatus.configured ? 'success' : 'neutral'}>
                {supabaseStatus.configured ? 'Configured' : 'Local Only'}
              </Badge>
              {supabaseStatus.configured && (
                <Button
                  size="xs"
                  variant="outline"
                  disabled={supabaseStatus.syncing}
                  onClick={async () => {
                    const ok = await syncNow();
                    showToast(ok ? 'Synced store data to Supabase!' : 'Supabase sync failed', {
                      type: ok ? 'success' : 'error',
                    });
                  }}
                  icon={<RefreshCw className={`h-3.5 w-3.5 ${supabaseStatus.syncing ? 'animate-spin' : ''}`} />}
                >
                  {supabaseStatus.syncing ? 'Syncing...' : 'Sync Now'}
                </Button>
              )}
            </div>
          </div>
          {supabaseStatus.error && (
            <p className="text-xs text-red-600 dark:text-red-400">
              Supabase Error: {supabaseStatus.error}
            </p>
          )}
        </Card>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand" />
                Privacy & Store Data Storage
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Store data is saved in your browser locally and optionally synced to your Supabase project.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetDemoData();
                showToast('All store data cleared', { type: 'success' });
              }}
              icon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Clear Store Data
            </Button>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-ink-primary cursor-pointer">
            <input
              type="checkbox"
              checked={twoFactor}
              onChange={(e) => setTwoFactor(e.target.checked)}
              className="rounded border-line text-brand focus:ring-brand"
            />
            Require OTP confirmation for high-value invoice exports (Simulated)
          </label>
        </Card>
      </div>
    </SettingsLayout>
  );
};

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, LogOut, Save, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured } from '@/lib/supabaseClient';
import { SettingsLayout } from './SettingsNav';

export const UserProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser, authUser, logout } = useDukaan();
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [role, setRole] = useState(user.role);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setRole(user.role);
  }, [user.name, user.email, user.phone, user.role]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join('');
    updateUser({ name: name.trim(), email: email.trim(), phone: phone.trim(), role, avatarInitials: initials || 'SO' });
    showToast('Profile updated', { type: 'success' });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    showToast('Signed out successfully', { type: 'info' });
    navigate('/login');
  };

  return (
    <SettingsLayout title="User Profile" subtitle="Manage your personal merchant profile and contact details.">
      <div className="space-y-4">
        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-brand text-white text-xl font-bold flex items-center justify-center">
                {user.avatarInitials}
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-ink-primary">{user.name}</p>
                <p className="text-xs text-ink-secondary">{user.role} • {authUser?.email || user.email}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => showToast('Avatar uses your profile initials automatically.', { type: 'info' })}
                  icon={<Camera className="h-3.5 w-3.5" />}
                >
                  Change Photo
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} />
              <Input label="Email Address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            <div className="flex justify-end pt-3 border-t border-line">
              <Button type="submit" icon={<Save className="h-4 w-4" />}>Save Profile</Button>
            </div>
          </form>
        </Card>

        <Card padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand" />
                <h3 className="text-sm font-semibold text-ink-primary">Account Session</h3>
                <Badge variant={isSupabaseConfigured && authUser ? 'success' : 'neutral'}>
                  {isSupabaseConfigured && authUser ? 'Supabase Auth Active' : 'Local Session'}
                </Badge>
              </div>
              <p className="text-xs text-ink-secondary">
                Signed in as <strong className="text-ink-primary">{authUser?.email || user.email}</strong>. Logging out will end this session and return you to the Sign In page.
              </p>
            </div>
            <Button
              type="button"
              variant="danger"
              onClick={handleLogout}
              disabled={loggingOut}
              icon={<LogOut className="h-4 w-4" />}
              className="shrink-0"
            >
              {loggingOut ? 'Signing Out...' : 'Logout'}
            </Button>
          </div>
        </Card>
      </div>
    </SettingsLayout>
  );
};

import React, { useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { SettingsLayout } from './SettingsNav';

export const UserProfilePage: React.FC = () => {
  const { user, updateUser } = useDukaan();
  const { showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [role, setRole] = useState(user.role);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join('');
    updateUser({ name: name.trim(), email: email.trim(), phone: phone.trim(), role, avatarInitials: initials || 'RS' });
    showToast('Profile updated', { type: 'success' });
  };

  return (
    <SettingsLayout title="User Profile" subtitle="Manage your personal merchant profile and contact details.">
      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-brand text-white text-xl font-bold flex items-center justify-center">
              {user.avatarInitials}
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-ink-primary">{user.name}</p>
              <p className="text-xs text-ink-secondary">{user.role} • {user.email}</p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => showToast('Avatar upload simulated', { type: 'info' })}
                icon={<Camera className="h-3.5 w-3.5" />}
              >
                Change Photo (Demo)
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
    </SettingsLayout>
  );
};

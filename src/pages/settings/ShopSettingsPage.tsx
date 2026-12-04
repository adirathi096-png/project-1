import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { SettingsLayout } from './SettingsNav';

export const ShopSettingsPage: React.FC = () => {
  const { shop, updateShop } = useDukaan();
  const { showToast } = useToast();
  const [form, setForm] = useState(shop);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateShop(form);
    showToast('Shop settings saved', { type: 'success' });
  };

  return (
    <SettingsLayout title="Shop Settings" subtitle="Configure your store identity, GSTIN, and invoice header address.">
      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Shop Name"
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            />
            <Select
              label="Business Type"
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
            >
              <option>Kirana & Grocery Retail</option>
              <option>Dairy & Bakery Outlet</option>
              <option>Medical & General Store</option>
              <option>Mini Supermarket</option>
            </Select>
            <Input
              label="GSTIN Number"
              value={form.gstNumber}
              onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
            />
            <Input
              label="Shop Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Billing Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Pincode"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            />
            <Input
              label="Street Address"
              className="sm:col-span-2"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>

          <div className="flex justify-end pt-3 border-t border-line">
            <Button type="submit" icon={<Save className="h-4 w-4" />}>Save Shop Settings</Button>
          </div>
        </form>
      </Card>
    </SettingsLayout>
  );
};

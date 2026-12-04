import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { Button, Card, Input, PageHeader, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';

export const CustomerFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, addCustomer, updateCustomer } = useDukaan();
  const { showToast } = useToast();

  const existing = id ? customers.find((c) => c.id === id) : undefined;
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '+91 ');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [outstandingBalance, setOutstandingBalance] = useState(String(existing?.outstandingBalance ?? 0));
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast('Customer name and phone number are required', { type: 'error' });
      return;
    }
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      outstandingBalance: Number(outstandingBalance) || 0,
      notes: notes.trim(),
    };
    if (isEdit && existing) {
      updateCustomer(existing.id, payload);
      showToast('Customer updated', { type: 'success' });
      navigate(`/app/customers/${existing.id}`);
    } else {
      const created = addCustomer(payload);
      showToast('Customer added', { type: 'success' });
      navigate(`/app/customers/${created.id}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Store contact details, address, and Udhaar preferences."
        backTo="/app/customers"
        backLabel="Back to Customers"
      />
      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer Full Name" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Phone Number" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98104 33210" />
            <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="customer@gmail.com" />
          </div>
          <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House / Street / Locality" />
          <Input label="Opening Outstanding Udhaar (₹)" type="number" min={0} value={outstandingBalance} onChange={(e) => setOutstandingBalance(e.target.value)} />
          <Textarea label="Notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <Button type="button" variant="outline" onClick={() => navigate('/app/customers')}>Cancel</Button>
            <Button type="submit" icon={<Save className="h-4 w-4" />}>
              {isEdit ? 'Save Changes' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

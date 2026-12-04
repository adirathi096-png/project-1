import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Eye, Plus, Search } from 'lucide-react';
import { Badge, Button, Card, Input, Modal, PageHeader, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/format';

export const SuppliersPage: React.FC = () => {
  const navigate = useNavigate();
  const { suppliers, addSupplier } = useDukaan();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('FMCG & Packaged Foods');
  const [address, setAddress] = useState('');

  const filtered = suppliers.filter(
    (s) =>
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalPurchaseVal = suppliers.reduce((sum, s) => sum + s.totalPurchases, 0);
  const pendingPay = suppliers.reduce((sum, s) => sum + s.outstandingBalance, 0);

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addSupplier({
      name: name.trim(),
      contactPerson: contactPerson.trim() || 'Dispatch Desk',
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      category,
      totalPurchases: 0,
      outstandingBalance: 0,
      status: 'Active',
    });
    setModalOpen(false);
    setName('');
    showToast('Supplier added', { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        subtitle="Manage wholesale distributors, pending supplier dues, and purchase orders."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/suppliers/purchase-orders')} icon={<ClipboardList className="h-3.5 w-3.5" />}>
              Purchase Orders
            </Button>
            <Button size="sm" onClick={() => setModalOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>
              Add Supplier
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Suppliers</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{suppliers.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Active Suppliers</p>
          <p className="text-2xl font-bold text-brand mt-1">{suppliers.filter((s) => s.status === 'Active').length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Pending Payments</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatINR(pendingPay)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Purchase Value</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(totalPurchaseVal)}</p>
        </Card>
      </div>

      <Card padding="none">
        <div className="p-4 border-b border-line">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search supplier or category..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-9 pr-3 text-sm text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>
        </div>
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-line">
          {filtered.map((s) => (
            <div key={s.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/app/suppliers/${s.id}`} className="text-sm font-bold text-ink-primary hover:text-brand block">
                    {s.name}
                  </Link>
                  <p className="text-xs text-ink-secondary">{s.category}</p>
                </div>
                <Badge variant={s.status === 'Active' ? 'success' : 'neutral'} className="shrink-0">{s.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-ink-secondary block">Contact</span>
                  <span className="font-medium text-ink-primary">{s.contactPerson}</span>
                  <span className="block text-ink-secondary">{s.phone}</span>
                </div>
                <div className="text-right">
                  <span className="text-ink-secondary block">Purchases / Due</span>
                  <span className="font-bold text-ink-primary">{formatINR(s.totalPurchases)}</span>
                  <span className="block mt-0.5">
                    {s.outstandingBalance > 0 ? (
                      <Badge variant="warning">{formatINR(s.outstandingBalance)}</Badge>
                    ) : (
                      <Badge variant="success">Paid</Badge>
                    )}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-ink-secondary truncate">{s.email}</span>
                <Button variant="outline" size="xs" onClick={() => navigate(`/app/suppliers/${s.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                  View
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
              <tr>
                <th className="px-4 py-3">Supplier Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Total Purchases</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-surface-secondary/40">
                  <td className="px-4 py-3 font-semibold text-ink-primary">
                    <Link to={`/app/suppliers/${s.id}`} className="hover:text-brand">
                      {s.name}
                    </Link>
                    <span className="block text-[11px] font-normal text-ink-secondary">{s.category}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-secondary">
                    {s.contactPerson}
                    <span className="block">{s.phone}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-secondary">{s.email}</td>
                  <td className="px-4 py-3 font-semibold text-ink-primary">{formatINR(s.totalPurchases)}</td>
                  <td className="px-4 py-3">
                    {s.outstandingBalance > 0 ? (
                      <Badge variant="warning">{formatINR(s.outstandingBalance)}</Badge>
                    ) : (
                      <Badge variant="success">Paid</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={s.status === 'Active' ? 'success' : 'neutral'}>{s.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="xs" onClick={() => navigate(`/app/suppliers/${s.id}`)} icon={<Eye className="h-3.5 w-3.5" />}>
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Wholesale Supplier">
        <form onSubmit={handleAddSupplier} className="space-y-4">
          <Input label="Supplier Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Metro Wholesale" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Contact Person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <Textarea label="Address" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Supplier</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

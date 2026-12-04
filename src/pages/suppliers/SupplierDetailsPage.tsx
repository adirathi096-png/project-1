import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ClipboardList, Truck } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

export const SupplierDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { suppliers, purchaseOrders } = useDukaan();

  const supplier = suppliers.find((s) => s.id === id);

  if (!supplier) {
    return (
      <EmptyState
        icon={<Truck className="h-6 w-6" />}
        title="Supplier not found"
        description="The requested supplier record could not be found."
        action={<Button onClick={() => navigate('/app/suppliers')}>Back to Suppliers</Button>}
      />
    );
  }

  const supPOs = purchaseOrders.filter((p) => p.supplierId === supplier.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={supplier.name}
        subtitle={`${supplier.contactPerson} • ${supplier.phone} • ${supplier.email}`}
        backTo="/app/suppliers"
        backLabel="Back to Suppliers"
        badge={<Badge variant="success">{supplier.status}</Badge>}
        actions={
          <Button size="sm" onClick={() => navigate('/app/suppliers/purchase-orders')} icon={<ClipboardList className="h-3.5 w-3.5" />}>
            Create Purchase Order
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Purchases</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(supplier.totalPurchases)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Outstanding Balance</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatINR(supplier.outstandingBalance)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Purchase Orders</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{supPOs.length}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 space-y-3 h-fit">
          <h2 className="text-base font-semibold text-ink-primary">Supplier Information</h2>
          <div className="text-xs space-y-2">
            <div>
              <span className="text-ink-secondary block">Category</span>
              <span className="font-medium text-ink-primary">{supplier.category}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Warehouse / Office</span>
              <span className="font-medium text-ink-primary">{supplier.address}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Notes</span>
              <span className="font-medium text-ink-primary">{supplier.notes || 'Standard wholesale partner.'}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-8 space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Purchase History</h2>
          {supPOs.length === 0 ? (
            <p className="text-xs text-ink-secondary">No purchase orders recorded for this supplier yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {supPOs.map((po) => (
                <div key={po.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">{po.poNumber}</p>
                    <p className="text-xs text-ink-secondary">
                      Ordered: {po.date} • {po.items.length} SKU(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink-primary">{formatINR(po.total)}</p>
                    <Badge variant={po.status === 'Received' ? 'success' : 'info'}>{po.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

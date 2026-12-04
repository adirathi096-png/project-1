import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Edit3, Users } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, formatIndianDate, formatINR } from '@/utils/format';

export const CustomerDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, orders, updateCustomer } = useDukaan();
  const { showToast } = useToast();

  const customer = customers.find((c) => c.id === id);

  if (!customer) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Customer not found"
        description="This customer profile does not exist."
        action={<Button onClick={() => navigate('/app/customers')}>Back to Customers</Button>}
      />
    );
  }

  const custOrders = orders.filter((o) => o.customerId === customer.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        subtitle={`${customer.phone} • ${customer.email}`}
        backTo="/app/customers"
        backLabel="Back to Customers"
        actions={
          <>
            {customer.outstandingBalance > 0 && (
              <Button
                size="sm"
                onClick={() => {
                  updateCustomer(customer.id, { outstandingBalance: 0 });
                  showToast('Udhaar balance marked settled (Demo)', { type: 'success' });
                }}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
              >
                Mark Udhaar Paid
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate(`/app/customers/${customer.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
              Edit Customer
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Spending</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(customer.totalPurchases)}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Orders</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{customer.ordersCount}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Outstanding Udhaar</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatINR(customer.outstandingBalance)}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 space-y-3 h-fit">
          <h2 className="text-base font-semibold text-ink-primary">Personal Information</h2>
          <div className="text-xs space-y-2">
            <div>
              <span className="text-ink-secondary block">Address</span>
              <span className="font-medium text-ink-primary">{customer.address}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Customer Since</span>
              <span className="font-medium text-ink-primary">{formatIndianDate(customer.joinedDate)}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Notes</span>
              <span className="font-medium text-ink-primary">{customer.notes || 'No notes recorded.'}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-8 space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">Purchase History & Activity Timeline</h2>
          {custOrders.length === 0 ? (
            <p className="text-xs text-ink-secondary">No recent orders in current view.</p>
          ) : (
            <div className="divide-y divide-line">
              {custOrders.map((o) => (
                <div key={o.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <Link to={`/app/sales/${o.id}`} className="text-sm font-semibold text-ink-primary hover:text-brand">
                      {o.orderNumber}
                    </Link>
                    <p className="text-xs text-ink-secondary">
                      {formatDateTime(o.date)} • {o.items.length} item(s) • {o.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink-primary">{formatINR(o.total)}</p>
                    <Badge variant={o.paymentStatus === 'Paid' ? 'success' : 'warning'}>{o.paymentStatus}</Badge>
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

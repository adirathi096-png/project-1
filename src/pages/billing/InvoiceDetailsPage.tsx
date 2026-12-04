import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Copy, Download, Edit3, Printer, Receipt, Share2 } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Badge, Button, Card, EmptyState, Modal, PageHeader } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatIndianDate, formatINR } from '@/utils/format';

export const InvoiceDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invoices, shop, updateInvoice, duplicateInvoice } = useDukaan();
  const { showToast } = useToast();
  const [shareOpen, setShareOpen] = useState(false);

  const invoice = invoices.find((i) => i.id === id);

  if (!invoice) {
    return (
      <EmptyState
        icon={<Receipt className="h-6 w-6" />}
        title="Invoice not found"
        description="The invoice you requested could not be found."
        action={<Button onClick={() => navigate('/app/billing')}>Back to Billing</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title={`Invoice ${invoice.invoiceNumber}`}
          subtitle={`${invoice.customerName} • Issued ${formatIndianDate(invoice.issueDate)}`}
          backTo="/app/billing"
          backLabel="Back to Billing"
          badge={
            <Badge variant={invoice.status === 'Paid' ? 'success' : invoice.status === 'Overdue' ? 'error' : 'warning'}>
              {invoice.status}
            </Badge>
          }
          actions={
            <>
              {invoice.status !== 'Paid' && (
                <Button
                  size="sm"
                  onClick={() => {
                    updateInvoice(invoice.id, { status: 'Paid' });
                    showToast(`${invoice.invoiceNumber} marked as Paid`, { type: 'success' });
                  }}
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  Mark Paid
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => navigate(`/app/billing/${invoice.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                Edit Draft
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const copy = duplicateInvoice(invoice.id);
                  if (copy) {
                    showToast(`Created duplicate ${copy.invoiceNumber}`, { type: 'success' });
                    navigate(`/app/billing/${copy.id}`);
                  }
                }}
                icon={<Copy className="h-3.5 w-3.5" />}
              >
                Duplicate
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShareOpen(true)} icon={<Share2 className="h-3.5 w-3.5" />}>
                Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => showToast('Simulated PDF download ready', { type: 'info', description: `${invoice.invoiceNumber}.pdf` })}
                icon={<Download className="h-3.5 w-3.5" />}
              >
                Download PDF
              </Button>
              <Button size="sm" variant="secondary" onClick={() => window.print()} icon={<Printer className="h-3.5 w-3.5" />}>
                Print Invoice
              </Button>
            </>
          }
        />
      </div>

      {/* Printable Invoice Template */}
      <Card padding="lg" className="max-w-4xl mx-auto print-area space-y-8">
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-line pb-6">
          <div className="space-y-2">
            <BrandLogo size="md" />
            <div className="text-xs text-ink-secondary space-y-0.5 pt-2">
              <p className="font-semibold text-ink-primary text-sm">{shop.shopName}</p>
              <p>{shop.address}, {shop.city}, {shop.state} - {shop.pincode}</p>
              <p>Phone: {shop.phone} • GSTIN: {shop.gstNumber}</p>
            </div>
          </div>

          <div className="sm:text-right space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Tax Invoice</p>
            <p className="text-2xl font-extrabold text-ink-primary">{invoice.invoiceNumber}</p>
            <p className="text-xs text-ink-secondary">Issue Date: {formatIndianDate(invoice.issueDate)}</p>
            <p className="text-xs text-ink-secondary">Due Date: {formatIndianDate(invoice.dueDate)}</p>
            <div className="pt-1">
              <Badge variant={invoice.status === 'Paid' ? 'success' : 'warning'}>{invoice.status}</Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="rounded-xl border border-line bg-surface-secondary/40 p-4 space-y-1">
            <p className="font-semibold uppercase tracking-wider text-ink-secondary">Billed To</p>
            <p className="text-sm font-bold text-ink-primary">{invoice.customerName}</p>
            <p className="text-ink-secondary">{invoice.customerAddress}</p>
            <p className="text-ink-secondary">Phone: {invoice.customerPhone}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface-secondary/40 p-4 space-y-1">
            <p className="font-semibold uppercase tracking-wider text-ink-secondary">Payment Details</p>
            <p className="text-sm font-bold text-ink-primary">Mode: {invoice.paymentMethod}</p>
            <p className="text-ink-secondary">GST Rate Applied: {invoice.taxRate}%</p>
            <p className="text-ink-secondary">Currency: INR (₹)</p>
          </div>
        </div>

        <div className="overflow-x-auto border border-line rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Item Description</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Rate</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-3 text-xs text-ink-secondary">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-ink-primary">{item.productName}</td>
                  <td className="px-4 py-3 text-ink-secondary">{item.quantity}</td>
                  <td className="px-4 py-3 text-ink-secondary">{formatINR(item.price)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-ink-primary">{formatINR(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-6 items-start">
          <div className="text-xs text-ink-secondary max-w-sm space-y-1">
            <p className="font-semibold text-ink-primary">Notes & Terms</p>
            <p>{invoice.notes || 'Thank you for your business!'}</p>
            <p className="pt-2 italic">Computer-generated prototype invoice via DukaanOS AI.</p>
          </div>

          <div className="w-full sm:w-64 space-y-2 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span>{formatINR(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Discount</span>
              <span>-{formatINR(invoice.discount)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>GST ({invoice.taxRate}%)</span>
              <span>{formatINR(invoice.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-ink-primary pt-2 border-t border-line">
              <span>Grand Total</span>
              <span className="text-brand">{formatINR(invoice.total)}</span>
            </div>
          </div>
        </div>
      </Card>

      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title="Share Invoice Preview (Simulated)">
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-line bg-surface-secondary/50 p-3.5 text-xs text-ink-primary leading-relaxed">
            Namaste {invoice.customerName} ji, here is your digital bill <strong>{invoice.invoiceNumber}</strong> from{' '}
            <strong>{shop.shopName}</strong> for <strong>{formatINR(invoice.total)}</strong> (Status: {invoice.status}).
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShareOpen(false)}>Close</Button>
            <Button
              onClick={() => {
                navigator.clipboard?.writeText(
                  `Invoice ${invoice.invoiceNumber} from ${shop.shopName}: ${formatINR(invoice.total)}`
                );
                showToast('Invoice message copied to clipboard', { type: 'success' });
                setShareOpen(false);
              }}
            >
              Copy Share Message
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

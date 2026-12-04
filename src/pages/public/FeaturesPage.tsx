import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  FileText,
  Megaphone,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';

const FEATURE_GROUPS = [
  {
    icon: Bot,
    badge: 'Signature AI',
    title: 'AI Business Assistant & Voice Commands',
    desc: 'Ask business questions in Hinglish, English, or Hindi. Preview and confirm sales, bills, and stock reorders safely.',
    route: '/app/assistant',
  },
  {
    icon: Package,
    badge: 'Inventory',
    title: 'Real-Time Inventory & Stock Adjustments',
    desc: 'Monitor purchase vs selling price, low-stock thresholds, categories, barcodes, and audit logs.',
    route: '/app/inventory',
  },
  {
    icon: ShoppingCart,
    badge: 'Sales POS',
    title: 'Fast Counter Sales & Returns',
    desc: 'Create bills in seconds with UPI, Cash, Card, or Udhaar credit, plus structured return & refund tracking.',
    route: '/app/sales',
  },
  {
    icon: Receipt,
    badge: 'GST Billing',
    title: 'Professional Invoices & Print Templates',
    desc: 'Generate clean itemized invoices, calculate GST automatically, duplicate drafts, and print or download PDFs.',
    route: '/app/billing',
  },
  {
    icon: Users,
    badge: 'CRM & Udhaar',
    title: 'Customer & Supplier Ledgers',
    desc: 'Track repeat customers, pending Udhaar receivables, wholesale suppliers, and incoming purchase orders.',
    route: '/app/customers',
  },
  {
    icon: Wallet,
    badge: 'Finance',
    title: 'Expenses & True Net Profit',
    desc: 'Separate COGS and operating costs (rent, electricity, staff) from gross revenue to know real profit.',
    route: '/app/finance',
  },
  {
    icon: BarChart3,
    badge: 'Analytics',
    title: 'Reports, Insights & Sales Forecasting',
    desc: 'Compare historical vs forecasted demand with confidence ranges and AI-generated weekly recommendations.',
    route: '/app/forecasting',
  },
  {
    icon: Megaphone,
    badge: 'Growth',
    title: 'AI Marketing Studio',
    desc: 'Create WhatsApp festival offers, discount campaigns, and product descriptions in English, Hindi, or Hinglish.',
    route: '/app/marketing',
  },
  {
    icon: Truck,
    badge: 'Supply Chain',
    title: 'Purchase Orders & Stock Receiving',
    desc: 'Create POs for wholesale depots and receive stock directly into live inventory with one click.',
    route: '/app/suppliers/purchase-orders',
  },
];

export const FeaturesPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useDukaan();

  return (
    <PublicLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-3">
            <Badge variant="success">Complete Platform Capabilities</Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
              Every tool a modern Indian merchant needs.
            </h1>
            <p className="text-base text-ink-secondary">
              Explore all modules inside our interactive frontend prototype — click any feature to jump straight into that live screen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_GROUPS.map((f) => (
              <Card key={f.title} className="flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <Badge variant="neutral">{f.badge}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-ink-primary">{f.title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{f.desc}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate(f.route)}>
                  Preview Module →
                </Button>
              </Card>
            ))}
          </div>

          <div className="mt-14 rounded-2xl border border-line bg-surface-secondary p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-brand font-semibold text-sm">
                <ShieldCheck className="h-4 w-4" />
                Zero-risk Confirmation Workflow
              </div>
              <h3 className="text-xl font-bold text-ink-primary">Want to see the AI Dashboard in action?</h3>
              <p className="text-sm text-ink-secondary">
                Launch the prototype and try creating a bill or restocking low inventory via chat.
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate(isAuthenticated ? '/app' : '/signup')}>
                {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
              </Button>
              <Button variant="outline" onClick={() => navigate('/pricing')}>View Pricing</Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

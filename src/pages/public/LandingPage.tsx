import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  FileText,
  Layers,
  Mic,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { formatINR } from '@/utils/format';

const FAQS = [
  {
    q: 'Do I need technical or accounting knowledge to use DukaanOS AI?',
    a: 'Not at all. DukaanOS AI is designed specifically for Indian shopkeepers. You can type or speak in simple English or Hinglish like "Aaj kitni sale hui?" or "Create a bill for 5 Parle-G".',
  },
  {
    q: 'Does the AI automatically change my stock or bills without asking?',
    a: 'No. Every transaction command shows a clear structured Action Preview with product, quantity, and stock check. Nothing is committed until you click Confirm.',
  },
  {
    q: 'Can I manage Udhaar (credit balances) and GST invoices?',
    a: 'Yes! Every customer profile tracks purchase history and pending Udhaar balance, and you can generate print-ready GST invoices in seconds.',
  },
  {
    q: 'Where is my store data stored?',
    a: 'Your products, sales, customers, invoices, and expenses are stored locally in your browser. Nothing is pre-filled with fake bot data—you control everything you enter, and you can optionally connect a backend AI proxy in Settings.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { kpis, products, shop, analytics, isAuthenticated, enterDemoMode } = useDukaan();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroPrompt, setHeroPrompt] = useState('Aaj meri total sale kitni hui?');

  const atRisk = analytics.stockPredictions.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'medium');

  const heroResponses: Record<string, string> = {
    'Aaj meri total sale kitni hui?':
      kpis.totalOrders > 0
        ? `Aapki total recorded revenue ${formatINR(kpis.totalRevenue)} (${kpis.totalOrders} orders) aur net profit ${formatINR(kpis.netProfit)} hai.`
        : 'Abhi koi sale record nahi hui hai. Dashboard par jakar apna pehla product add karein aur billing start karein!',
    'Low stock dikhao':
      atRisk.length > 0
        ? `${atRisk.length} product(s) low stock par hain: ${atRisk.slice(0, 3).map((p) => `${p.productName} (${p.currentStock} left)`).join(', ')}.`
        : products.length > 0
        ? 'Saare products healthy stock levels par hain.'
        : 'Abhi Inventory khali hai. Products add karne par low-stock alerts automatically dikhenge.',
    'Mere profit mein kitna improvement hua?':
      kpis.totalRevenue > 0
        ? `Net Profit ${formatINR(kpis.netProfit)} hai (${analytics.profitIntel.profitMarginPct}% margin) after ${formatINR(kpis.totalExpenses)} expenses.`
        : 'Sales aur expenses record karne ke baad AI aapka Gross Profit, Net Profit aur Margin % live calculate karega.',
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line bg-surface-main pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <Badge variant="success" className="px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Indian Kirana Stores & Local Merchants
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-ink-primary leading-[1.1]">
              Your Business.{' '}
              <span className="text-brand">One AI Assistant.</span>
            </h1>

            <p className="text-base sm:text-lg text-ink-secondary max-w-2xl mx-auto leading-relaxed">
              Manage inventory, track sales, generate bills and grow your business with one intelligent AI-powered platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                size="lg"
                onClick={() => navigate(isAuthenticated ? '/app' : '/signup')}
                icon={<ArrowRight className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                {isAuthenticated ? 'Open Workspace' : 'Get Started Free'}
              </Button>
              {!isAuthenticated && (
                <>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate('/login')}
                    className="w-full sm:w-auto"
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      enterDemoMode();
                      navigate('/app');
                    }}
                    icon={<Sparkles className="h-4 w-4 text-brand" />}
                    className="w-full sm:w-auto"
                  >
                    Try Kirana Demo
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/features')}
                className="w-full sm:w-auto"
              >
                Explore Features
              </Button>
            </div>
            <p className="text-xs text-ink-secondary">
              Clean workspace • Add your own store data • Light & Dark Mode
            </p>
          </div>

          {/* Signature Dashboard Preview */}
          <div id="product" className="mt-14 mx-auto max-w-6xl">
            <div className="rounded-2xl border border-line bg-surface-card shadow-elevated overflow-hidden">
              {/* Mock Browser Chrome */}
              <div className="flex items-center justify-between border-b border-line bg-surface-secondary px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="rounded-md border border-line bg-surface-main px-3 py-1 text-[11px] text-ink-secondary">
                  {shop.shopName} • Live Workspace
                </div>
                <Link to={isAuthenticated ? '/app' : '/login'} className="text-xs font-semibold text-brand hover:underline">
                  {isAuthenticated ? 'Open Live App →' : 'Sign In / Sign Up →'}
                </Link>
              </div>

              {/* Workspace Interior */}
              <div className="grid grid-cols-1 lg:grid-cols-12 bg-surface-secondary/50 p-4 sm:p-6 gap-4">
                {/* Mini KPI Column */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="rounded-xl border border-line bg-surface-card p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-ink-secondary">Total Revenue</span>
                      <Badge variant="success">{kpis.totalOrders > 0 ? 'Live' : 'Ready'}</Badge>
                    </div>
                    <p className="text-2xl font-bold text-ink-primary mt-1">{formatINR(kpis.totalRevenue)}</p>
                    <p className="text-[11px] text-ink-secondary mt-0.5">Calculated from your recorded sales</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-line bg-surface-card p-3.5">
                      <span className="text-xs text-ink-secondary">Orders</span>
                      <p className="text-lg font-bold text-ink-primary mt-0.5">{kpis.totalOrders}</p>
                      <span className="text-[11px] text-ink-secondary">{products.length} SKUs</span>
                    </div>
                    <div className="rounded-xl border border-line bg-surface-card p-3.5">
                      <span className="text-xs text-ink-secondary">Net Profit</span>
                      <p className="text-lg font-bold text-brand mt-0.5">{formatINR(kpis.netProfit)}</p>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        {analytics.profitIntel.profitMarginPct}% margin
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-surface-card p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink-primary">Low Stock Alerts</span>
                      <span className="text-amber-600 font-medium">{atRisk.length} item(s)</span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {atRisk.length === 0 ? (
                        <p className="text-ink-secondary">No stock alerts yet. Add products to monitor inventory.</p>
                      ) : (
                        atRisk.slice(0, 2).map((item) => (
                          <div key={item.productId} className="flex justify-between text-ink-secondary">
                            <span className="truncate pr-2">{item.productName}</span>
                            <span className="text-amber-600 font-medium shrink-0">{item.currentStock} left</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Central Interactive AI Preview */}
                <div className="lg:col-span-8 rounded-xl border border-line bg-surface-card p-4 sm:p-5 flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-brand text-white flex items-center justify-center">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink-primary">DukaanOS AI Assistant</p>
                        <p className="text-[11px] text-ink-secondary">Try clicking a sample Hinglish/English prompt below</p>
                      </div>
                    </div>
                    <Badge variant="success">Live Preview</Badge>
                  </div>

                  <div className="space-y-3 py-1">
                    <div className="flex justify-end">
                      <div className="rounded-2xl rounded-br-sm bg-brand text-white px-3.5 py-2 text-xs sm:text-sm">
                        {heroPrompt}
                      </div>
                    </div>
                    <div className="flex gap-2.5 items-start">
                      <div className="h-7 w-7 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <div className="rounded-2xl rounded-bl-sm border border-line bg-surface-secondary px-3.5 py-2.5 text-xs sm:text-sm text-ink-primary leading-relaxed">
                        {heroResponses[heroPrompt]}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {Object.keys(heroResponses).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setHeroPrompt(p)}
                          className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                            heroPrompt === p
                              ? 'border-brand bg-brand-light text-brand'
                              : 'border-line bg-surface-secondary text-ink-secondary hover:text-ink-primary'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <Button size="sm" onClick={() => navigate(isAuthenticated ? '/app' : '/signup')}>
                      {isAuthenticated ? 'Launch Full Workspace' : 'Get Started Free'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Trusted Business Management Intro */}
      <section className="border-b border-line bg-surface-secondary py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-6">
            Designed for Bharat’s Everyday Businesses
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { label: 'Kirana & Grocery Stores', metric: '15,000+ SKUs ready' },
              { label: 'Medical & General Marts', metric: 'Batch & stock alerts' },
              { label: 'Bakery & Dairy Outlets', metric: 'Daily reorder AI' },
              { label: 'Mini Supermarkets', metric: 'GST billing & Udhaar' },
            ].map((item) => (
              <div key={item.label} className="rounded-card border border-line bg-surface-card p-4">
                <p className="text-sm font-semibold text-ink-primary">{item.label}</p>
                <p className="text-xs text-brand font-medium mt-1">{item.metric}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Core Platform Capabilities */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <Badge variant="info">One Unified Platform</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-ink-primary mt-3">
              Everything your shop needs, connected by one AI brain.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Replace scattered paper registers, Excel sheets, and separate billing apps with one calm, intelligent workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Bot,
                title: 'AI Business Assistant',
                desc: 'Ask questions in English or Hinglish, trigger voice commands, and confirm transactions safely.',
                cta: 'Explore AI Business Assistant',
              },
              {
                icon: Package,
                title: 'Smart Inventory Control',
                desc: 'Track stock levels, SKUs, purchase vs selling prices, and instant low-stock reorder alerts.',
                cta: 'Explore Smart Inventory Control',
              },
              {
                icon: Receipt,
                title: 'GST Billing & Invoices',
                desc: 'Create professional itemized bills, apply discounts, track paid/unpaid status, and print receipts.',
                cta: 'Explore GST Billing & Invoices',
              },
              {
                icon: Users,
                title: 'Customer & Udhaar Ledger',
                desc: 'Maintain customer purchase histories, phone contacts, and pending credit balances cleanly.',
                cta: 'Explore Customer & Udhaar Ledger',
              },
              {
                icon: TrendingUp,
                title: 'Profit & Expense Clarity',
                desc: 'Separate revenue from COGS and operating expenses like rent, electricity, and staff salaries.',
                cta: 'Explore Profit & Expense Clarity',
              },
              {
                icon: Sparkles,
                title: 'AI Marketing Studio',
                desc: 'Generate festival WhatsApp offers and product promos in English, Hindi, and Hinglish.',
                cta: 'Explore AI Marketing Studio',
              },
            ].map((cap) => (
              <Card key={cap.title} className="flex flex-col justify-between space-y-4">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-brand-light text-brand flex items-center justify-center mb-4">
                    <cap.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-ink-primary">{cap.title}</h3>
                  <p className="text-sm text-ink-secondary mt-1.5 leading-relaxed">{cap.desc}</p>
                </div>
                <Link to="/features" className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1">
                  {cap.cta} <ArrowRight className="h-3 w-3" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3, 4, 5, 6. Focused Module Showcases */}
      <section className="border-y border-line bg-surface-secondary py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <Badge variant="success">AI Assistant Showcase</Badge>
              <h3 className="text-2xl sm:text-3xl font-bold text-ink-primary">
                Talk to your shop in plain Hinglish or voice.
              </h3>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                No complex menus to hunt through during rush hours. Ask “Aaj kitni sale hui?” or say “5 Parle-G ka bill banao” — DukaanOS AI prepares an action preview for your 1-tap confirmation.
              </p>
              <ul className="space-y-2 text-sm text-ink-primary">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-brand" /> Structured Confirm / Cancel safety previews</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-brand" /> Voice command support for hands-free counter billing</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-brand" /> Instant stock & profit calculations</li>
              </ul>
            </div>
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand flex items-center gap-1.5">
                  <Mic className="h-4 w-4" /> Voice & Text Copilot
                </span>
                <Badge variant="neutral">Hinglish Mode</Badge>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="rounded-xl bg-surface-secondary p-3 border border-line">
                  <span className="text-xs text-ink-secondary block">Shopkeeper:</span>
                  “Amul Milk ka stock kam ho gaya, 40 litre reorder preview banao.”
                </div>
                <div className="rounded-xl bg-brand-light/60 p-3 border border-brand/25">
                  <span className="text-xs text-brand font-semibold block">DukaanOS AI:</span>
                  “Amul Taaza Toned Milk (1L) ke 40 units add karne ka preview ready hai (Cost: ₹1,920). Confirm karein?”
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="space-y-3">
              <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                <Layers className="h-4 w-4" />
              </div>
              <h4 className="text-base font-semibold text-ink-primary">Inventory Showcase</h4>
              <p className="text-sm text-ink-secondary">
                SKU tracking, barcode support, stock adjustments, and category-wise valuation at a glance.
              </p>
              <Link to="/app/inventory" className="text-xs font-semibold text-brand hover:underline block pt-1">
                Explore Inventory →
              </Link>
            </Card>

            <Card className="space-y-3">
              <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                <ShoppingCart className="h-4 w-4" />
              </div>
              <h4 className="text-base font-semibold text-ink-primary">Billing & Sales Showcase</h4>
              <p className="text-sm text-ink-secondary">
                Fast POS sale creation, UPI/Cash/Udhaar tracking, returns, and printable GST invoices.
              </p>
              <Link to="/app/billing" className="text-xs font-semibold text-brand hover:underline block pt-1">
                Explore Billing →
              </Link>
            </Card>

            <Card className="space-y-3">
              <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                <BarChart3 className="h-4 w-4" />
              </div>
              <h4 className="text-base font-semibold text-ink-primary">Business Analytics Showcase</h4>
              <p className="text-sm text-ink-secondary">
                Revenue vs profit charts, demand forecasting, and actionable weekly AI business insights.
              </p>
              <Link to="/app/reports" className="text-xs font-semibold text-brand hover:underline block pt-1">
                Explore Analytics →
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* 7. How DukaanOS AI Works + 8. Benefits */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-ink-primary">How DukaanOS AI Works</h2>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Go from paper registers to an AI-powered retail command center in under 3 minutes.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: Store,
                title: 'Set Up Your Shop Profile',
                desc: 'Add your shop name, preferred language (English/Hinglish), and initial inventory items.',
              },
              {
                step: '02',
                icon: Zap,
                title: 'Bill, Track & Ask AI',
                desc: 'Record daily sales, track supplier purchase orders, and ask the AI assistant anything anytime.',
              },
              {
                step: '03',
                icon: ShieldCheck,
                title: 'Grow With Clear Insights',
                desc: 'Spot fast-moving items, prevent stockouts, control expenses, and send WhatsApp festival promos.',
              },
            ].map((s) => (
              <Card key={s.step} className="relative space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-ink-secondary/25">{s.step}</span>
                </div>
                <h3 className="text-base font-semibold text-ink-primary">{s.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Feature Comparison */}
      <section className="border-y border-line bg-surface-secondary py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-primary text-center mb-8">
            Why Merchants Switch to DukaanOS AI
          </h2>
          <div className="overflow-x-auto rounded-card border border-line bg-surface-card shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/70 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Capability</th>
                  <th className="px-5 py-3.5 font-semibold">Paper / Traditional Register</th>
                  <th className="px-5 py-3.5 font-semibold text-brand">DukaanOS AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  ['Daily Sales & Profit Summary', 'Manual evening tally (30+ mins)', 'Instant real-time KPI & AI summary'],
                  ['Low Stock Detection', 'Realized when shelf is empty', 'Proactive alerts & reorder preview'],
                  ['Customer Bills & GST', 'Handwritten slips', '1-click printable & shareable PDF'],
                  ['Hinglish / Voice Commands', 'Not available', 'Built-in AI copilot with confirmation'],
                  ['Festival Marketing', 'Manual typing on phone', 'AI-generated WhatsApp offers in 5s'],
                ].map(([cap, trad, os]) => (
                  <tr key={cap}>
                    <td className="px-5 py-3.5 font-medium text-ink-primary">{cap}</td>
                    <td className="px-5 py-3.5 text-ink-secondary">{trad}</td>
                    <td className="px-5 py-3.5 font-medium text-brand">{os}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 10. Pricing Cards */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-ink-primary">Simple, Kirana-Friendly Pricing</h2>
            <p className="text-sm text-ink-secondary mt-2">Start free. Upgrade only as your business grows.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Starter Kirana',
                price: '₹0',
                period: 'Free forever',
                desc: 'For single-counter neighbourhood shops.',
                features: ['Up to 250 products', 'Basic billing & Udhaar', '50 AI queries / month', 'Light & Dark mode'],
                featured: false,
              },
              {
                name: 'Growth Dukaan',
                price: '₹499',
                period: '/ month',
                desc: 'Full AI assistant, analytics & marketing studio.',
                features: [
                  'Unlimited products & invoices',
                  'Unlimited AI Assistant + Voice',
                  'Sales forecasting & insights',
                  'WhatsApp Marketing Studio',
                ],
                featured: true,
              },
              {
                name: 'Supermart Pro',
                price: '₹1,299',
                period: '/ month',
                desc: 'For multi-staff retail & wholesale stores.',
                features: ['Multi-staff permissions', 'Supplier PO automation', 'Priority support', 'Custom GST reports'],
                featured: false,
              },
            ].map((plan) => (
              <Card
                key={plan.name}
                className={plan.featured ? 'border-2 border-brand ring-4 ring-brand/10 flex flex-col justify-between' : 'flex flex-col justify-between'}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink-primary">{plan.name}</h3>
                    {plan.featured && <Badge variant="success">Most Popular</Badge>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-ink-primary">{plan.price}</span>
                    <span className="text-xs text-ink-secondary">{plan.period}</span>
                  </div>
                  <p className="text-xs text-ink-secondary mt-2">{plan.desc}</p>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-ink-primary">
                        <Check className="h-4 w-4 text-brand shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant={plan.featured ? 'primary' : 'outline'}
                  className="w-full mt-6"
                  onClick={() => navigate('/signup')}
                >
                  Start with {plan.name}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 11. FAQ Section */}
      <section className="border-t border-line bg-surface-secondary py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink-primary text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="rounded-card border border-line bg-surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink-primary hover:bg-surface-secondary/50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-ink-secondary shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-sm text-ink-secondary leading-relaxed border-t border-line pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Final CTA */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-brand/25 bg-brand-light/60 p-8 sm:p-12 text-center space-y-5">
            <h2 className="text-2xl sm:text-4xl font-bold text-ink-primary">
              Ready to run your dukaan with AI clarity?
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary max-w-xl mx-auto">
              Launch the interactive DukaanOS AI dashboard now or walk through our 6-step shop onboarding wizard.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                size="lg"
                onClick={() => navigate(isAuthenticated ? '/app' : '/signup')}
                icon={<Sparkles className="h-4 w-4" />}
              >
                {isAuthenticated ? 'Open Your Workspace' : 'Create Free Account'}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  enterDemoMode();
                  navigate('/app');
                }}
              >
                Launch Kirana Demo (No Login)
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate(isAuthenticated ? '/onboarding' : '/login')}
              >
                {isAuthenticated ? 'Open Onboarding Wizard' : 'Sign In to Existing Store'}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

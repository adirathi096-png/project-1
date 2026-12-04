import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: 'Starter Kirana',
      monthly: 0,
      annual: 0,
      desc: 'Ideal for small neighbourhood stores moving off paper registers.',
      features: [
        'Up to 250 inventory SKUs',
        'Daily sales & Udhaar ledger',
        'GST & non-GST invoice printing',
        '50 AI Assistant queries / month',
      ],
      popular: false,
    },
    {
      name: 'Growth Dukaan',
      monthly: 599,
      annual: 499,
      desc: 'Complete AI business copilot, forecasting & WhatsApp marketing.',
      features: [
        'Unlimited products, orders & invoices',
        'Unlimited AI Assistant (Hinglish & Voice)',
        'Sales forecasting & AI insights',
        'Marketing Studio promo generator',
        'Supplier Purchase Orders',
      ],
      popular: true,
    },
    {
      name: 'Supermart Pro',
      monthly: 1499,
      annual: 1299,
      desc: 'For multi-counter retail stores and wholesale distributors.',
      features: [
        'Everything in Growth Dukaan',
        'Up to 10 staff accounts',
        'Multi-warehouse stock adjustments',
        'Dedicated onboarding support',
      ],
      popular: false,
    },
  ];

  return (
    <PublicLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
            <Badge variant="success">Transparent Pricing</Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
              Plans built for Indian small businesses
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary">
              Start free with zero credit card required. All prototype features are unlocked in the demo.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-secondary p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  !annual ? 'bg-surface-card text-ink-primary shadow-subtle' : 'text-ink-secondary'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  annual ? 'bg-brand text-white shadow-subtle' : 'text-ink-secondary'
                }`}
              >
                Annual (Save 17%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((p) => (
              <Card
                key={p.name}
                className={p.popular ? 'border-2 border-brand flex flex-col justify-between' : 'flex flex-col justify-between'}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-ink-primary">{p.name}</h2>
                    {p.popular && <Badge variant="success">Recommended</Badge>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-ink-primary">
                      ₹{annual ? p.annual : p.monthly}
                    </span>
                    <span className="text-xs text-ink-secondary">/ month</span>
                  </div>
                  <p className="text-xs text-ink-secondary mt-2">{p.desc}</p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-ink-primary">
                        <Check className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant={p.popular ? 'primary' : 'outline'}
                  className="w-full mt-8"
                  onClick={() => navigate('/signup')}
                >
                  Get Started
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

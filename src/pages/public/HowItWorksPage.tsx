import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, CheckCircle2, FileSpreadsheet, Mic, Sparkles, Store } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export const HowItWorksPage: React.FC = () => {
  const navigate = useNavigate();

  const steps = [
    {
      num: 'Step 01',
      icon: Store,
      title: 'Quick Shop Onboarding',
      desc: 'Enter your shop name, city, GST preference, and preferred language (English, Hindi, or Hinglish). Add your first products or start with our Kirana starter catalog.',
      cta: 'Try Onboarding Wizard',
      to: '/onboarding',
    },
    {
      num: 'Step 02',
      icon: FileSpreadsheet,
      title: 'Daily Billing & Stock Sync',
      desc: 'Whenever you create a sale or invoice, inventory levels, customer Udhaar balances, and profit margins update automatically in real time.',
      cta: 'Try Create Sale',
      to: '/app/sales/new',
    },
    {
      num: 'Step 03',
      icon: Mic,
      title: 'Ask or Speak to DukaanOS AI',
      desc: 'Need to know today’s earnings, low-stock items, or generate a customer bill? Type or use the simulated mic in Hinglish — no complex filters needed.',
      cta: 'Open AI Assistant',
      to: '/app/assistant',
    },
    {
      num: 'Step 04',
      icon: CheckCircle2,
      title: 'Review & Confirm Safely',
      desc: 'For any action that changes stock or creates a bill, DukaanOS AI shows a structured Action Preview card with Confirm and Cancel buttons.',
      cta: 'See Main Dashboard',
      to: '/app',
    },
  ];

  return (
    <PublicLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge variant="success">Simple 4-Step Flow</Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
              How DukaanOS AI Works
            </h1>
            <p className="text-base text-ink-secondary">
              Built so any local shopkeeper can manage their entire dukaan without training.
            </p>
          </div>

          <div className="space-y-6">
            {steps.map((s) => (
              <Card key={s.num} padding="lg" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand">{s.num}</span>
                    <h2 className="text-lg font-bold text-ink-primary">{s.title}</h2>
                    <p className="text-sm text-ink-secondary max-w-xl leading-relaxed">{s.desc}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate(s.to)} className="shrink-0">
                  {s.cta} →
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

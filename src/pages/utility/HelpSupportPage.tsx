import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, LifeBuoy, MessageSquare, Send } from 'lucide-react';
import { Button, Card, Input, PageHeader, Textarea } from '@/components/ui/Primitives';
import { useToast } from '@/context/ToastContext';

const HELP_FAQS = [
  {
    q: 'How do I confirm an AI-suggested sale or stock reorder?',
    a: 'Whenever you ask DukaanOS AI to create a bill or restock an item, it displays a structured Action Preview card. Click "Confirm Action" to apply the update to demo inventory and orders, or "Cancel" to discard.',
  },
  {
    q: 'How do I switch between Light Mode and Dark Mode?',
    a: 'Click the Sun/Moon icon in the top navigation bar or visit Settings → Theme & Appearance to choose Light, Dark, or System Preference.',
  },
  {
    q: 'How do I reset the prototype demo data?',
    a: 'Click your user avatar in the top-right corner and select "Reset Demo Data", or visit Settings → Security & Privacy.',
  },
  {
    q: 'Can I print GST invoices?',
    a: 'Yes! Open any invoice under Billing & Invoices and click "Print Invoice" to open your browser print layout with clean invoice formatting.',
  },
];

export const HelpSupportPage: React.FC = () => {
  const { showToast } = useToast();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const handleSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) {
      showToast('Please enter a subject and description', { type: 'error' });
      return;
    }
    setSubject('');
    setDetails('');
    showToast('Support ticket logged (Simulated)', { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        subtitle="Browse documentation guides, merchant FAQs, or contact our support desk."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: BookOpen, title: 'Getting Started Guide', desc: 'Learn how to run the 6-step onboarding wizard.', to: '/onboarding' },
          { icon: MessageSquare, title: 'AI Hinglish Prompts', desc: 'Try sample voice and chat queries in the assistant.', to: '/app/assistant' },
          { icon: LifeBuoy, title: 'Public Contact Desk', desc: 'Reach our onboarding team for store setup help.', to: '/contact' },
        ].map((doc) => (
          <Card key={doc.title} className="space-y-2">
            <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center">
              <doc.icon className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-ink-primary">{doc.title}</h2>
            <p className="text-xs text-ink-secondary">{doc.desc}</p>
            <Link to={doc.to} className="text-xs font-semibold text-brand hover:underline inline-block pt-1">
              Open Guide →
            </Link>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-semibold text-ink-primary">Frequently Asked Questions</h2>
          <div className="divide-y divide-line">
            {HELP_FAQS.map((item, i) => (
              <div key={item.q} className="py-2">
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 py-2 text-left text-sm font-medium text-ink-primary"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 text-ink-secondary shrink-0 transition-transform ${openIdx === i ? 'rotate-180' : ''}`} />
                </button>
                {openIdx === i && <p className="text-xs text-ink-secondary pb-2 leading-relaxed">{item.a}</p>}
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <h2 className="text-base font-semibold text-ink-primary mb-4">Contact Support (Simulated)</h2>
          <form onSubmit={handleSupport} className="space-y-4">
            <Input label="Subject" required placeholder="e.g. GST invoice prefix question" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Textarea label="Describe your question" required rows={4} placeholder="Share details..." value={details} onChange={(e) => setDetails(e.target.value)} />
            <Button type="submit" className="w-full" icon={<Send className="h-4 w-4" />}>
              Submit Support Ticket
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

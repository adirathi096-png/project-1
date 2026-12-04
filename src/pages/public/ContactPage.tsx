import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/Primitives';
import { useToast } from '@/context/ToastContext';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast('Please fill all required fields', { type: 'error' });
      return;
    }
    setSubmitted(true);
    showToast('Message received (Demo)', {
      type: 'success',
      description: 'Our merchant onboarding team will reach out shortly.',
    });
  };

  return (
    <PublicLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <Badge variant="success">Get in Touch</Badge>
              <h1 className="text-3xl font-extrabold text-ink-primary">
                Questions about DukaanOS AI?
              </h1>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Whether you run a neighbourhood kirana store or manage multiple retail counters, our team is happy to walk you through the platform.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">Merchant Helpline</p>
                    <p className="text-sm text-ink-secondary">+91 1800 120 4567 (Mon–Sat, 9 AM–8 PM)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">Email Support</p>
                    <p className="text-sm text-ink-secondary">namaste@dukaanos.ai</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">Office</p>
                    <p className="text-sm text-ink-secondary">HSR Layout Sector 2, Bengaluru, Karnataka 560102</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card padding="lg">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <Badge variant="success">Submitted (Simulated)</Badge>
                    <h2 className="text-xl font-bold text-ink-primary">Dhanyavaad, {name}!</h2>
                    <p className="text-sm text-ink-secondary max-w-md mx-auto">
                      Your inquiry has been logged in this frontend demo. You can continue exploring the live dashboard.
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Full Name"
                        required
                        placeholder="Rajesh Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        required
                        placeholder="rajesh@sharmakirana.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <Input
                      label="Shop / Business Name"
                      placeholder="Sharma Kirana & General Store"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                    />
                    <Textarea
                      label="How can we help?"
                      required
                      rows={4}
                      placeholder="Tell us about your store or request a guided demo..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <Button type="submit" size="lg" className="w-full" icon={<Send className="h-4 w-4" />}>
                      Send Message
                    </Button>
                  </form>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Package,
  Plus,
  Save,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Badge, Button, Card, Input, Select } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { useTheme } from '@/context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

interface OnboardingWizardProps {
  initialStep?: number;
}

const STEPS = [
  { num: 1, label: 'Personal Info', icon: User },
  { num: 2, label: 'Shop Profile', icon: Store },
  { num: 3, label: 'Preferences', icon: Save },
  { num: 4, label: 'Initial Inventory', icon: Package },
  { num: 5, label: 'AI Assistant', icon: Bot },
  { num: 6, label: 'Ready', icon: CheckCircle2 },
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ initialStep = 1 }) => {
  const navigate = useNavigate();
  const { user, shop, businessPrefs, products, updateUser, updateShop, updateBusinessPrefs, addProduct, completeOnboarding } =
    useDukaan();
  const { showToast } = useToast();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [step, setStep] = useState(initialStep);
  useEffect(() => {
    setStep(initialStep);
  }, [initialStep]);

  // Step 1
  const [ownerName, setOwnerName] = useState(user.name);
  const [ownerPhone, setOwnerPhone] = useState(user.phone);
  const [ownerEmail, setOwnerEmail] = useState(user.email);

  // Step 2
  const [shopName, setShopName] = useState(shop.shopName);
  const [businessType, setBusinessType] = useState(shop.businessType);
  const [address, setAddress] = useState(shop.address);
  const [city, setCity] = useState(shop.city);
  const [shopPhone, setShopPhone] = useState(shop.phone);

  // Step 3
  const [language, setLanguage] = useState(businessPrefs.language);
  const [timezone, setTimezone] = useState(businessPrefs.timezone);
  const [gstEnabled, setGstEnabled] = useState(businessPrefs.gstEnabled);
  const [taxRate, setTaxRate] = useState(String(businessPrefs.defaultTaxRate));

  // Step 4: Quick initial product addition
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Biscuits & Snacks');
  const [prodPurchase, setProdPurchase] = useState('');
  const [prodSelling, setProdSelling] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [addedItems, setAddedItems] = useState<string[]>([]);

  const handleSaveProgress = () => {
    updateUser({ name: ownerName, phone: ownerPhone, email: ownerEmail });
    updateShop({ shopName, businessType, address, city, phone: shopPhone });
    updateBusinessPrefs({ language, timezone, gstEnabled, defaultTaxRate: Number(taxRate) || 5 });
    showToast('Onboarding progress saved locally', { type: 'success' });
  };

  const handleAddStarterProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodSelling || !prodPurchase) {
      showToast('Enter product name, purchase price & selling price', { type: 'error' });
      return;
    }
    const created = addProduct({
      name: prodName.trim(),
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: `890${Math.floor(1000000000 + Math.random() * 8999999999)}`,
      description: 'Added during business setup wizard',
      category: prodCategory,
      unit: 'unit',
      purchasePrice: Number(prodPurchase),
      sellingPrice: Number(prodSelling),
      stock: Number(prodStock) || 10,
      minStock: 10,
    });
    setAddedItems((prev) => [created.name, ...prev]);
    setProdName('');
    setProdPurchase('');
    setProdSelling('');
    setProdStock('');
    showToast(`Added "${created.name}" to inventory`, { type: 'success' });
  };

  const nextStep = () => {
    if (step === 1 && (!ownerName.trim() || !ownerEmail.includes('@'))) {
      showToast('Please enter your name and valid email', { type: 'error' });
      return;
    }
    if (step === 2 && !shopName.trim()) {
      showToast('Shop name is required', { type: 'error' });
      return;
    }
    handleSaveProgress();
    if (step === 5) {
      completeOnboarding();
    }
    setStep((s) => Math.min(6, s + 1));
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col">
      {/* Header */}
      <header className="border-b border-line bg-surface-main px-4 sm:px-8 h-16 flex items-center justify-between">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleSaveProgress} icon={<Save className="h-3.5 w-3.5" />}>
            Save Progress
          </Button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary flex items-center justify-center"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
        {/* Stepper */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex items-center justify-between min-w-[540px] gap-2">
            {STEPS.map((s) => {
              const done = step > s.num;
              const current = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className="flex flex-col items-center gap-1.5 flex-1 group"
                >
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      done
                        ? 'bg-brand border-brand text-white'
                        : current
                        ? 'bg-brand-light border-brand text-brand ring-4 ring-brand/15'
                        : 'bg-surface-card border-line text-ink-secondary'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </div>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      current ? 'text-brand font-semibold' : 'text-ink-secondary'
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Card padding="lg" className="space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <Badge variant="success">Step 1 of 6</Badge>
                <h1 className="text-xl font-bold text-ink-primary mt-2">Personal Information</h1>
                <p className="text-sm text-ink-secondary">Tell us who manages this store.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Owner Full Name" required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
                <Input label="Mobile Number" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} />
                <Input
                  label="Email Address"
                  type="email"
                  required
                  className="sm:col-span-2"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <Badge variant="success">Step 2 of 6 • Shop Profile Setup</Badge>
                <h1 className="text-xl font-bold text-ink-primary mt-2">Shop Information</h1>
                <p className="text-sm text-ink-secondary">Appears on your customer invoices and receipts.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Shop Name" required value={shopName} onChange={(e) => setShopName(e.target.value)} />
                <Select label="Business Type" value={businessType} onChange={(e) => setBusinessType(e.target.value)}>
                  <option>Kirana & Grocery Retail</option>
                  <option>Dairy & Bakery Outlet</option>
                  <option>Medical & Wellness Store</option>
                  <option>Electronics & Mobile Shop</option>
                  <option>Mini Supermarket</option>
                </Select>
                <Input label="Shop Address" className="sm:col-span-2" value={address} onChange={(e) => setAddress(e.target.value)} />
                <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="Shop Contact Number" value={shopPhone} onChange={(e) => setShopPhone(e.target.value)} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <Badge variant="success">Step 3 of 6</Badge>
                <h1 className="text-xl font-bold text-ink-primary mt-2">Business Preferences</h1>
                <p className="text-sm text-ink-secondary">Configure currency, language, and GST defaults.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Currency" value="INR (₹ Indian Rupee)" disabled />
                <Select label="Timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option>Asia/Kolkata (IST, UTC+5:30)</option>
                </Select>
                <Select
                  label="Preferred Assistant Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'English' | 'Hindi' | 'Hinglish')}
                >
                  <option value="Hinglish">Hinglish (Hindi + English)</option>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </Select>
                <Select label="Default GST Tax Rate" value={taxRate} onChange={(e) => setTaxRate(e.target.value)}>
                  <option value="0">0% (Exempt / Composition)</option>
                  <option value="5">5% (Essential Packaged Food)</option>
                  <option value="12">12% (Standard FMCG)</option>
                  <option value="18">18% (Personal Care & Beverages)</option>
                </Select>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-ink-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={gstEnabled}
                  onChange={(e) => setGstEnabled(e.target.checked)}
                  className="rounded border-line text-brand focus:ring-brand"
                />
                Enable GST calculation on customer invoices by default
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <Badge variant="success">Step 4 of 6 • Initial Inventory Setup</Badge>
                  <h1 className="text-xl font-bold text-ink-primary mt-2">Add Your First Products</h1>
                  <p className="text-sm text-ink-secondary">
                    You already have {products.length} pre-loaded Indian Kirana demo items, or add custom ones below.
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setStep(5)}>
                  Skip Optional Step →
                </Button>
              </div>

              <form onSubmit={handleAddStarterProduct} className="rounded-xl border border-line bg-surface-secondary/60 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Product Name"
                    placeholder="e.g. Dabur Honey 500g"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                  />
                  <Select label="Category" value={prodCategory} onChange={(e) => setProdCategory(e.target.value)}>
                    <option>Biscuits & Snacks</option>
                    <option>Dairy & Bakery</option>
                    <option>Staples & Grains</option>
                    <option>Beverages</option>
                    <option>Instant Food</option>
                    <option>Home & Personal Care</option>
                  </Select>
                  <Input
                    label="Initial Stock"
                    type="number"
                    placeholder="25"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                  />
                  <Input
                    label="Purchase Price (₹)"
                    type="number"
                    placeholder="180"
                    value={prodPurchase}
                    onChange={(e) => setProdPurchase(e.target.value)}
                  />
                  <Input
                    label="Selling Price (₹)"
                    type="number"
                    placeholder="215"
                    value={prodSelling}
                    onChange={(e) => setProdSelling(e.target.value)}
                  />
                  <div className="flex items-end">
                    <Button type="submit" variant="secondary" className="w-full" icon={<Plus className="h-4 w-4" />}>
                      Add Product
                    </Button>
                  </div>
                </div>
              </form>

              {addedItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-ink-secondary">Added in this session:</p>
                  <div className="flex flex-wrap gap-2">
                    {addedItems.map((name) => (
                      <Badge key={name} variant="success">
                        {name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <Badge variant="success">Step 5 of 6 • AI Assistant Introduction</Badge>
                <h1 className="text-xl font-bold text-ink-primary mt-2">Meet Your DukaanOS AI Assistant</h1>
                <p className="text-sm text-ink-secondary">
                  Your central copilot for instant sales answers, low-stock alerts, and voice-driven billing.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Ask in Hinglish',
                    example: '“Aaj kitni sale hui?”',
                    desc: 'Instant revenue, order count & top-selling items.',
                  },
                  {
                    title: 'Smart Action Previews',
                    example: '“Create bill for 5 Parle-G”',
                    desc: 'Shows stock availability & lets you Confirm or Cancel.',
                  },
                  {
                    title: 'AI Insights & Promos',
                    example: '“Weekend WhatsApp offer likho”',
                    desc: 'Generates ready-to-share customer offers.',
                  },
                ].map((c) => (
                  <div key={c.title} className="rounded-xl border border-line bg-surface-secondary/60 p-4 space-y-2">
                    <Sparkles className="h-5 w-5 text-brand" />
                    <h3 className="text-sm font-bold text-ink-primary">{c.title}</h3>
                    <p className="text-xs font-medium text-brand">{c.example}</p>
                    <p className="text-xs text-ink-secondary">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-8 text-center space-y-4"
            >
              <div className="h-16 w-16 rounded-2xl bg-brand text-white flex items-center justify-center mx-auto shadow-elevated">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-ink-primary">
                {shopName || 'Your Shop'} is Ready on DukaanOS AI!
              </h1>
              <p className="text-sm text-ink-secondary max-w-md mx-auto">
                Your shop profile, {products.length} inventory SKUs, and AI assistant in {language} mode are all configured.
              </p>
              <div className="pt-2">
                <Button
                  size="lg"
                  onClick={() => {
                    completeOnboarding();
                    navigate('/app');
                  }}
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Go to Dashboard
                </Button>
              </div>
            </motion.div>
          )}

          {step < 6 && (
            <div className="flex items-center justify-between pt-4 border-t border-line">
              <Button
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                icon={<ArrowLeft className="h-4 w-4" />}
              >
                Back
              </Button>
              <Button onClick={nextStep}>
                {step === 5 ? 'Finish Setup' : 'Continue'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

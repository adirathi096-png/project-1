import React, { useEffect, useState } from 'react';
import { Copy, Download, Megaphone, RefreshCw, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/format';

type ContentType =
  | 'WhatsApp Promotional Text'
  | 'Festival Promotion'
  | 'Seasonal Promotion'
  | 'New Product Announcement'
  | 'Customer Re-engagement'
  | 'Instagram Caption'
  | 'Facebook Post'
  | 'Product Description'
  | 'Short Advertising Slogan';

export const MarketingStudioPage: React.FC = () => {
  const { products, shop } = useDukaan();
  const { showToast } = useToast();

  const activeProducts = products.filter((p) => !p.archived);
  const [contentType, setContentType] = useState<ContentType>('WhatsApp Promotional Text');
  const [productId, setProductId] = useState(activeProducts[0]?.id ?? '');
  const [segment, setSegment] = useState('Regular & High-Value Customers');
  const [tone, setTone] = useState<'Friendly' | 'Formal' | 'Festive'>('Friendly');
  const [language, setLanguage] = useState<'Hinglish' | 'English' | 'Hindi'>('Hinglish');
  const [includeOffer, setIncludeOffer] = useState(false);
  const [customDiscountPct, setCustomDiscountPct] = useState('10');
  const [variantIdx, setVariantIdx] = useState(0);
  const [editedText, setEditedText] = useState('');

  const prod = activeProducts.find((p) => p.id === productId) ?? activeProducts[0];

  const buildGeneratedText = () => {
    if (!prod) {
      return `Add at least one product in Inventory first so ${shop.shopName} can generate real product-based promotional copy.`;
    }
    const pct = Math.min(50, Math.max(1, Number(customDiscountPct) || 10));
    const discounted = Math.round(prod.sellingPrice * (1 - pct / 100));
    const priceLine = includeOffer
      ? `${formatINR(discounted)} (Draft Offer: ${pct}% off MRP ${formatINR(prod.sellingPrice)})`
      : `${formatINR(prod.sellingPrice)} (${prod.stock > 0 ? `${prod.stock} ${prod.unit} in stock` : 'Fresh batch arriving soon'})`;

    if (language === 'Hindi') {
      if (contentType === 'Short Advertising Slogan') {
        return `“${shop.shopName} — हर दिन ताज़ा ${prod.name}, सही दाम ${formatINR(prod.sellingPrice)} में!”`;
      }
      const greeting = tone === 'Formal' ? 'सादर नमस्ते!' : 'नमस्ते जी!';
      return `${greeting} ${shop.shopName} की ओर से ${contentType}:\n\n${prod.name} अब उपलब्ध है ${priceLine} पर।\n\nविशेष रूप से हमारे ${segment} के लिए। आज ही स्टोर पर आएं या WhatsApp पर अपना ऑर्डर भेजें!`;
    }

    if (language === 'English') {
      if (contentType === 'Short Advertising Slogan') {
        return `"${shop.shopName}: Everyday freshness with ${prod.name} at ${formatINR(prod.sellingPrice)}."`;
      }
      const intro =
        tone === 'Formal'
          ? `Dear Valued Customer, ${shop.shopName} presents our ${contentType}:`
          : variantIdx % 2 === 0
          ? `Fresh shelf update from ${shop.shopName}!`
          : `Neighbourhood favourite at ${shop.shopName}!`;
      return `${intro}\n\n${prod.name} — ${priceLine}.\n\nCrafted for ${segment}. Visit us at ${shop.address}, ${shop.city} or reply here to reserve your order.`;
    }

    // Hinglish
    if (contentType === 'Short Advertising Slogan') {
      return `“${shop.shopName} — Asli bachat aur taaza ${prod.name} sirf ${formatINR(prod.sellingPrice)} mein!”`;
    }
    const opener =
      tone === 'Festive'
        ? `Tyohar Special Update from ${shop.shopName}!`
        : tone === 'Formal'
        ? `Namaste! ${shop.shopName} ki taraf se ${contentType}:`
        : variantIdx % 2 === 0
        ? `Namaste! ${shop.shopName} par taaza stock aa gaya hai:`
        : `Aapki apni dukaan ${shop.shopName} par available:`;

    return `${opener}\n\n${prod.name} — ${priceLine}.\n\nSegment: ${segment}.\n1 km ke andar quick delivery ke liye WhatsApp par reply karein!`;
  };

  useEffect(() => {
    setEditedText(buildGeneratedText());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentType, productId, segment, tone, language, includeOffer, customDiscountPct, variantIdx, prod?.id, prod?.sellingPrice, prod?.stock]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(editedText);
    showToast('Marketing copy copied to clipboard', { type: 'success' });
  };

  const handleDownload = () => {
    const blob = new Blob([editedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dukaanos-campaign-${language.toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded campaign text file', { type: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Marketing Studio"
        subtitle="Uses real product names, selling prices, and live stock from your inventory. Never fabricates unapproved discounts."
        badge={<Badge variant="info">Editable Drafts • No Auto-Send</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-brand" />
            Campaign Parameters
          </h2>

          <Select label="Content Format" value={contentType} onChange={(e) => setContentType(e.target.value as ContentType)}>
            <option value="WhatsApp Promotional Text">WhatsApp Promotional Text</option>
            <option value="Festival Promotion">Festival Promotion</option>
            <option value="Seasonal Promotion">Seasonal Promotion</option>
            <option value="New Product Announcement">New Product Announcement</option>
            <option value="Customer Re-engagement">Customer Re-engagement</option>
            <option value="Instagram Caption">Instagram Caption</option>
            <option value="Facebook Post">Facebook Post</option>
            <option value="Product Description">Product Description</option>
            <option value="Short Advertising Slogan">Short Advertising Slogan</option>
          </Select>

          <Select label="Actual Store Product" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {activeProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {formatINR(p.sellingPrice)} ({p.stock} in stock)
              </option>
            ))}
          </Select>

          <Select label="Customer Segment" value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option>Regular & High-Value Customers</option>
            <option>Inactive Customers (Win-Back)</option>
            <option>New Neighbourhood Buyers</option>
            <option>Local Families & Tea-Time Shoppers</option>
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Select label="Tone" value={tone} onChange={(e) => setTone(e.target.value as 'Friendly' | 'Formal' | 'Festive')}>
              <option value="Friendly">Friendly</option>
              <option value="Formal">Formal</option>
              <option value="Festive">Festive</option>
            </Select>
            <Select label="Language" value={language} onChange={(e) => setLanguage(e.target.value as 'Hinglish' | 'English' | 'Hindi')}>
              <option value="Hinglish">Hinglish</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="English">English</option>
            </Select>
          </div>

          <div className="rounded-xl border border-line bg-surface-secondary/50 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-medium text-ink-primary cursor-pointer">
              <input
                type="checkbox"
                checked={includeOffer}
                onChange={(e) => setIncludeOffer(e.target.checked)}
                className="rounded border-line text-brand focus:ring-brand"
              />
              Include custom promotional discount (off by default — never invented)
            </label>
            {includeOffer && (
              <Input
                label="Custom Discount (%)"
                type="number"
                min={1}
                max={50}
                value={customDiscountPct}
                onChange={(e) => setCustomDiscountPct(e.target.value)}
              />
            )}
          </div>

          <Button
            className="w-full"
            onClick={() => {
              setVariantIdx((v) => v + 1);
              showToast('Regenerated marketing draft', { type: 'success' });
            }}
            icon={<Sparkles className="h-4 w-4" />}
          >
            Generate Fresh Draft
          </Button>
        </Card>

        <Card className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base font-semibold text-ink-primary">Editable Promotional Preview</h2>
              <div className="flex gap-1.5">
                <Badge variant="success">{language}</Badge>
                <Badge variant="neutral">{tone}</Badge>
                <Badge variant="info">{prod ? formatINR(prod.sellingPrice) : ''}</Badge>
              </div>
            </div>

            <Textarea
              label="Edit content directly before copying"
              rows={9}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
            />

            <div className="rounded-xl border border-line bg-surface-secondary/50 p-3.5 text-xs space-y-1">
              <p className="font-semibold text-ink-primary">WhatsApp Message Bubble Preview</p>
              <p className="text-ink-secondary whitespace-pre-line">{editedText}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-line">
            <Button variant="outline" size="sm" onClick={() => setVariantIdx((v) => v + 1)} icon={<RefreshCw className="h-3.5 w-3.5" />}>
              Regenerate
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload} icon={<Download className="h-3.5 w-3.5" />}>
              Download .TXT
            </Button>
            <Button size="sm" onClick={handleCopy} icon={<Copy className="h-3.5 w-3.5" />}>
              Copy Text
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

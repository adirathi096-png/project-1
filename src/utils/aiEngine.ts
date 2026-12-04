import { ChatMessage, Product } from '@/types';
import { formatINR } from '@/utils/format';

interface AIQueryContext {
  products: Product[];
  totalRevenue: number;
  totalOrders: number;
  netProfit: number;
  totalExpenses: number;
  pendingReceivables: number;
  language: 'English' | 'Hindi' | 'Hinglish';
}

export function generateAIResponse(query: string, ctx: AIQueryContext): ChatMessage {
  const q = query.toLowerCase();
  const timestamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const id = `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

  const lowStock = ctx.products.filter((p) => !p.archived && p.status === 'low_stock');
  const outStock = ctx.products.filter((p) => !p.archived && p.status === 'out_of_stock');
  const topSelling = [...ctx.products]
    .filter((p) => !p.archived)
    .sort((a, b) => b.soldThisMonth - a.soldThisMonth)
    .slice(0, 3);

  // Transaction command: record a sale or bill
  if (q.includes('sell') || q.includes('sold') || q.includes('bill') || q.includes('invoice') || q.includes('bech')) {
    const matchedProduct =
      ctx.products.find((p) => q.includes(p.name.split(' ')[0].toLowerCase())) || ctx.products[0];
    const qtyMatch = q.match(/(\d+)/);
    const qty = qtyMatch ? Math.min(Math.max(1, parseInt(qtyMatch[1], 10)), 50) : 5;
    const isInvoice = q.includes('bill') || q.includes('invoice');

    return {
      id,
      sender: 'ai',
      timestamp,
      text: isInvoice
        ? `Maine ${qty} × ${matchedProduct.name} ke liye customer bill preview taiyar kar diya hai. Confirm karne par invoice save ho jayega.`
        : `Maine ${qty} × ${matchedProduct.name} ki sale record karne ke liye preview ready kiya hai. Stock aur revenue update karne ke liye Confirm dabayein.`,
      actionPreview: {
        id: `act-${Date.now()}`,
        actionType: isInvoice ? 'create_invoice' : 'record_sale',
        title: isInvoice ? 'Create Customer Bill Preview' : 'Record Sale Transaction Preview',
        productId: matchedProduct.id,
        productName: matchedProduct.name,
        quantity: qty,
        unitPrice: matchedProduct.sellingPrice,
        currentStock: matchedProduct.stock,
        totalAmount: matchedProduct.sellingPrice * qty,
        customerName: 'Ramesh Verma',
        status: 'pending',
        summary: `${qty} ${matchedProduct.unit}(s) @ ${formatINR(matchedProduct.sellingPrice)} = ${formatINR(matchedProduct.sellingPrice * qty)}`,
      },
    };
  }

  // Reorder / restock command
  if (q.includes('reorder') || q.includes('restock') || q.includes('mangwa') || q.includes('order stock')) {
    const target = outStock[0] || lowStock[0] || ctx.products[2];
    const qty = 30;
    return {
      id,
      sender: 'ai',
      timestamp,
      text: `${target.name} ka current stock ${target.stock} ${target.unit}(s) hai (minimum level ${target.minStock}). Kya main ${qty} units stock add karne ki entry confirm karoon?`,
      actionPreview: {
        id: `act-${Date.now()}`,
        actionType: 'restock_product',
        title: 'Restock Inventory Preview',
        productId: target.id,
        productName: target.name,
        quantity: qty,
        unitPrice: target.purchasePrice,
        currentStock: target.stock,
        totalAmount: target.purchasePrice * qty,
        status: 'pending',
        summary: `Add +${qty} ${target.unit}(s) • Estimated cost ${formatINR(target.purchasePrice * qty)}`,
      },
    };
  }

  // Today's earnings / revenue query
  if (q.includes('earn') || q.includes('sale') || q.includes('aaj') || q.includes('revenue') || q.includes('profit')) {
    return {
      id,
      sender: 'ai',
      timestamp,
      text:
        ctx.language === 'English'
          ? `Your simulated monthly revenue stands at ${formatINR(ctx.totalRevenue)} across ${ctx.totalOrders} orders, with an estimated net profit of ${formatINR(ctx.netProfit)}. Today's morning counter sales are ₹2,892 across 4 bills.`
          : `Aaj aapki total counter sales ₹2,892 rahi hain (4 orders). Iss mahine ka total revenue ${formatINR(ctx.totalRevenue)} (${ctx.totalOrders} orders) aur net profit ${formatINR(ctx.netProfit)} hai.`,
      metrics: [
        { label: 'Monthly Revenue', value: formatINR(ctx.totalRevenue) },
        { label: 'Total Orders', value: String(ctx.totalOrders) },
        { label: 'Net Profit', value: formatINR(ctx.netProfit) },
      ],
    };
  }

  // Low stock query
  if (q.includes('low') || q.includes('stock') || q.includes('kam') || q.includes('inventory')) {
    const names = [...outStock, ...lowStock].map((p) => `${p.name} (${p.stock} left)`).join(', ');
    return {
      id,
      sender: 'ai',
      timestamp,
      text:
        outStock.length + lowStock.length > 0
          ? `Abhi ${outStock.length} item out-of-stock aur ${lowStock.length} items low-stock hain: ${names}. Aap chahein toh "Reorder low stock" bolkar seedha restock preview bana sakte hain.`
          : 'Badhiya! Saare products healthy stock levels par hain.',
      metrics: [
        { label: 'Out of Stock', value: String(outStock.length) },
        { label: 'Low Stock', value: String(lowStock.length) },
        { label: 'Healthy SKUs', value: String(ctx.products.length - outStock.length - lowStock.length) },
      ],
    };
  }

  // Best-selling products
  if (q.includes('best') || q.includes('top') || q.includes('zyada') || q.includes('report')) {
    return {
      id,
      sender: 'ai',
      timestamp,
      text: `Iss mahine ke top-selling products hain: 1) ${topSelling[0]?.name} (${topSelling[0]?.soldThisMonth} units), 2) ${topSelling[1]?.name} (${topSelling[1]?.soldThisMonth} units), aur 3) ${topSelling[2]?.name} (${topSelling[2]?.soldThisMonth} units). Biscuits & Dairy categories total volume ka 54% drive kar rahi hain.`,
      metrics: topSelling.map((p) => ({
        label: p.name.split(' (')[0],
        value: `${p.soldThisMonth} sold`,
      })),
    };
  }

  // Expenses / Udhaar
  if (q.includes('expense') || q.includes('kharcha') || q.includes('udhaar') || q.includes('pending')) {
    return {
      id,
      sender: 'ai',
      timestamp,
      text: `Iss mahine ke recorded operating expenses ${formatINR(ctx.totalExpenses)} hain (Rent ₹14,000 aur Staff ₹12,500 sabse bade hisse hain). Customers par pending Udhaar ${formatINR(ctx.pendingReceivables)} hai.`,
      metrics: [
        { label: 'Total Expenses', value: formatINR(ctx.totalExpenses) },
        { label: 'Pending Udhaar', value: formatINR(ctx.pendingReceivables) },
      ],
    };
  }

  // Marketing / WhatsApp
  if (q.includes('marketing') || q.includes('offer') || q.includes('whatsapp') || q.includes('promo')) {
    return {
      id,
      sender: 'ai',
      timestamp,
      text: `Yeh raha aapki dukaan ke liye WhatsApp promo draft (Hinglish): "Namaste! Sharma Kirana Store par iss hafte Parle-G, Amul Milk aur Atta par special family savings! Free delivery 1 km ke andar. Abhi order bhejein!" — Aap Marketing Studio mein aur templates generate kar sakte hain.`,
    };
  }

  return {
    id,
    sender: 'ai',
    timestamp,
    text: `Samajh gaya! Demo mode mein main aapki dukaan ke live sample data se madad kar sakta hoon — jaise aaj ki sales (${formatINR(ctx.totalRevenue)} monthly), low-stock alerts (${lowStock.length + outStock.length} items), ya "Create a customer bill for 5 Parle-G" jaise action commands.`,
  };
}

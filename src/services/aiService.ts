import {
  AIPreferences,
  ChatMessage,
  Customer,
  Expense,
  ExpenseCategory,
  Product,
  SaleOrder,
  ShopSettings,
  Supplier,
} from '@/types';
import {
  BusinessHealthScore,
  computeBudgetRestockPlan,
  computeProfitIntelligence,
  computeSalesAnalysis,
  computeStockPredictions,
  StockPrediction,
  validateSaleTransaction,
} from './analyticsEngine';
import { formatINR } from '@/utils/format';

export interface AIExecutionContext {
  products: Product[];
  orders: SaleOrder[];
  customers: Customer[];
  suppliers: Supplier[];
  expenses: Expense[];
  shop: ShopSettings;
  aiPrefs: AIPreferences;
  totalRevenue: number;
  totalOrders: number;
  netProfit: number;
  inventoryHealth: number;
  lastProductId?: string;
  healthScore?: BusinessHealthScore;
}

export interface ParsedIntent {
  intent:
    | 'sales_today'
    | 'sales_summary'
    | 'top_products'
    | 'slow_products'
    | 'product_stock'
    | 'stock_prediction'
    | 'budget_restock'
    | 'profit_analysis'
    | 'expense_analysis'
    | 'pending_payments'
    | 'customer_insights'
    | 'health_score'
    | 'marketing_promo'
    | 'compare_products'
    | 'action_record_sale'
    | 'action_create_invoice'
    | 'action_restock'
    | 'action_create_po'
    | 'action_add_expense'
    | 'action_add_product'
    | 'action_create_customer'
    | 'help'
    | 'unknown';
  matchedProduct?: Product;
  matchedProducts?: Product[];
  quantity?: number;
  amountINR?: number;
  customerName?: string;
  languageDetected: 'Hindi' | 'Hinglish' | 'English';
}

const requestTimestamps: number[] = [];

export function checkRateLimit(maxPerMin = 30): boolean {
  const now = Date.now();
  while (requestTimestamps.length > 0 && now - requestTimestamps[0] > 60_000) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= maxPerMin) return false;
  requestTimestamps.push(now);
  return true;
}

function detectLanguage(text: string): 'Hindi' | 'Hinglish' | 'English' {
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  const hinglishWords = [
    'aaj', 'kitni', 'kitna', 'kaunsa', 'kaunse', 'bik', 'bacha', 'khatam',
    'meri', 'mere', 'mein', 'banao', 'karo', 'dikhao', 'andar', 'liye', 'kya',
    'sabse', 'zyada', 'kam', 'becho', 'kharcha', 'udhaar', 'dukaan', 'hafta', 'hafte',
  ];
  const lower = text.toLowerCase();
  if (hinglishWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower))) {
    return 'Hinglish';
  }
  return 'English';
}

const HINGLISH_SYNONYMS: Record<string, string> = {
  dudh: 'amul taaza milk',
  doodh: 'amul taaza milk',
  aata: 'aashirvaad atta',
  namak: 'tata salt',
  tel: 'fortune oil',
  chai: 'red label tea',
  patti: 'red label tea',
  sabun: 'surf excel',
  detergent: 'surf excel',
  coke: 'coca-cola',
  cola: 'coca-cola',
  colddrink: 'coca-cola',
  chocolate: 'cadbury silk',
  namkeen: 'haldiram bhujia',
  bhujia: 'haldiram bhujia',
  magi: 'maggi',
  noodle: 'maggi',
  parle: 'parle-g',
  biscuit: 'parle-g',
  double: 'britannia bread',
  roti: 'britannia bread',
  toothpaste: 'colgate',
  manjan: 'colgate',
  jam: 'kissan jam',
  oats: 'mtr oats',
};

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function normalizeQuerySynonyms(query: string): string {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((word) => {
      const clean = word.replace(/[^a-z0-9-]/g, '');
      return HINGLISH_SYNONYMS[clean] ? `${clean} ${HINGLISH_SYNONYMS[clean]}` : word;
    })
    .join(' ');
}

function extractMatchingProducts(query: string, products: Product[], lastProductId?: string): Product[] {
  const q = normalizeQuerySynonyms(query);
  const queryWords = q.replace(/[^a-z0-9-\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
  const active = products.filter((p) => !p.archived);

  const scored: { prod: Product; score: number }[] = [];
  for (const prod of active) {
    const tokens = prod.name
      .toLowerCase()
      .replace(/[()]/g, '')
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    let score = 0;
    for (const tok of tokens) {
      if (q.includes(tok)) {
        score += tok.length * 2;
      } else if (tok.length >= 4 && queryWords.some((qw) => levenshtein(qw, tok) <= 1)) {
        score += tok.length;
      }
    }
    if (q.includes(prod.sku.toLowerCase())) score += 25;
    if (score > 0) scored.push({ prod, score });
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 0) return scored.map((s) => s.prod);

  if (lastProductId && /\b(iska|iske|isko|this|it|same)\b/i.test(q)) {
    const found = active.find((p) => p.id === lastProductId);
    return found ? [found] : [];
  }
  return [];
}

function extractProduct(query: string, products: Product[], lastProductId?: string): Product | undefined {
  return extractMatchingProducts(query, products, lastProductId)[0];
}

function extractAmountAndQty(query: string): { quantity?: number; amountINR?: number } {
  const rupeeMatch = query.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*)/i) || query.match(/(\d[\d,]*)\s*(?:rupees?|rupaye|ke andar|budget)/i);
  const amountINR = rupeeMatch ? Number(rupeeMatch[1].replace(/,/g, '')) : undefined;

  // Extract standalone integer for quantity (excluding the rupee amount)
  const cleaned = rupeeMatch ? query.replace(rupeeMatch[0], '') : query;
  const qtyMatch = cleaned.match(/\b(\d+)\b/);
  const quantity = qtyMatch ? Number(qtyMatch[1]) : undefined;

  return { quantity, amountINR };
}

export function parseBusinessIntent(
  query: string,
  products: Product[],
  lastProductId?: string
): ParsedIntent {
  const q = query.trim().toLowerCase();
  const languageDetected = detectLanguage(query);
  const matchedProducts = extractMatchingProducts(query, products, lastProductId);
  const matchedProduct = matchedProducts[0];
  const { quantity, amountINR } = extractAmountAndQty(query);

  // Product comparison query (e.g. "Parle-G aur Maggi mein kaun zyada profit deta hai?")
  if (matchedProducts.length >= 2 && /\b(compare|vs|versus|mein kaun|kaun zyada|better|aur)\b/i.test(q)) {
    return {
      intent: 'compare_products',
      matchedProduct,
      matchedProducts: matchedProducts.slice(0, 3),
      languageDetected,
    };
  }

  // Action intents first (sensitive operations)
  if (/\b(purchase order|create po|order from supplier)\b/i.test(q)) {
    return { intent: 'action_create_po', matchedProduct, quantity, amountINR, languageDetected };
  }
  if (/\b(add customer|new customer|create customer|customer jodo)\b/i.test(q)) {
    return { intent: 'action_create_customer', languageDetected };
  }
  if (/\b(add product|new product|create product|naya product)\b/i.test(q)) {
    return { intent: 'action_add_product', quantity, amountINR, languageDetected };
  }
  if (/\b(add expense|log expense|record expense|kharcha add)\b/i.test(q)) {
    return { intent: 'action_add_expense', amountINR: amountINR ?? quantity, languageDetected };
  }
  if (/\b(create.*bill|generate.*bill|create.*invoice|generate.*invoice|bill banao|invoice banao)\b/i.test(q)) {
    return { intent: 'action_create_invoice', matchedProduct, quantity, languageDetected };
  }
  if (/\b(sell|record sale|becho|becha|sold)\b/i.test(q) && !/\b(best|top|sabse|least|slow|kitni|how much)\b/i.test(q)) {
    return { intent: 'action_record_sale', matchedProduct, quantity, languageDetected };
  }
  if (/\b(restock|add stock|stock add|stock badhao|mangwao|reorder)\b/i.test(q) && !/\b(suggest|under|ke andar|budget|kaunsa|which)\b/i.test(q)) {
    return { intent: 'action_restock', matchedProduct, quantity, languageDetected };
  }

  // Budget restock suggestion (e.g. "₹5000 ke andar restocking suggest karo")
  if ((amountINR !== undefined || /\b(budget|ke andar|under)\b/i.test(q)) && /\b(restock|reorder|stock|suggest)\b/i.test(q)) {
    return { intent: 'budget_restock', amountINR: amountINR ?? 5000, languageDetected };
  }

  // Stock-out prediction (e.g. "Next week kaunsa product khatam ho sakta hai?" or "Agle 7 din mein...")
  if (/\b(khatam|run out|stock.?out|next week|agle hafte|agle \d+ din|next \d+ days|predict|forecast|risk)\b/i.test(q)) {
    return { intent: 'stock_prediction', matchedProduct, languageDetected };
  }

  // Marketing / Promo generator
  if (/\b(promotional|promo|marketing|offer|whatsapp|caption|slogan|प्रचार|ऑफर|संदेश)\b/i.test(q)) {
    return { intent: 'marketing_promo', matchedProduct, languageDetected };
  }

  // Specific product stock query (e.g. "Maggi ka stock kitna bacha hai?")
  if (matchedProduct && /\b(stock|bacha|left|available|kitna|inventory|how many|price)\b/i.test(q)) {
    return { intent: 'product_stock', matchedProduct, languageDetected };
  }

  // Today's sales (Hindi/Hinglish/English)
  if ((/\b(aaj|today|आज)\b/i.test(q) || /बिक्री|सेल/.test(query)) && /\b(sale|sales|earn|revenue|bikri|kamai)\b|बिक्री|सेल/i.test(q)) {
    return { intent: 'sales_today', languageDetected };
  }

  // Best-selling products
  if (/\b(best.?sell|top.?sell|sabse zyada|most sold|popular|zyada bik)\b/i.test(q)) {
    return { intent: 'top_products', languageDetected };
  }

  // Slow-moving / zero-sales products
  if (/\b(slow|least|kam bik|zero sale|dead stock|nahi bik)\b/i.test(q)) {
    return { intent: 'slow_products', languageDetected };
  }

  // Profit analysis
  if (/\b(profit(?:able|ability|s)?|margins?|improvement|munafa|faayda|net|gross|cogs)\b/i.test(q)) {
    return { intent: 'profit_analysis', languageDetected };
  }

  // Expense analysis
  if (/\b(expense|expenses|kharcha|kharch|rent|electricity|bijli)\b/i.test(q)) {
    return { intent: 'expense_analysis', languageDetected };
  }

  // Pending payments / Udhaar
  if (/\b(pending|udhaar|credit|due|overdue|receivable|baaki)\b/i.test(q)) {
    return { intent: 'pending_payments', languageDetected };
  }

  // Customer insights
  if (/\b(customer|customers|repeat|inactive|grahak|retention)\b/i.test(q)) {
    return { intent: 'customer_insights', languageDetected };
  }

  // Business health score
  if (/\b(health|score|rating|dukaan kaisi)\b/i.test(q)) {
    return { intent: 'health_score', languageDetected };
  }

  // Generic low stock / inventory query
  if (/\b(low|stock|inventory|shortage|reorder)\b/i.test(q)) {
    return { intent: 'stock_prediction', languageDetected };
  }

  // Generic sales / revenue query
  if (/\b(sale|sales|revenue|orders|report|earn)\b/i.test(q)) {
    return { intent: 'sales_summary', languageDetected };
  }

  if (/\b(help|madad|kya kar sakte|capabilities)\b/i.test(q)) {
    return { intent: 'help', languageDetected };
  }

  return { intent: 'unknown', matchedProduct, languageDetected };
}

function buildDeterministicResponse(query: string, ctx: AIExecutionContext): { message: ChatMessage; lastProductId?: string } {
  const parsed = parseBusinessIntent(query, ctx.products, ctx.lastProductId);
  const timestamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const id = `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const providerLabel = 'Demo Mode • Deterministic Business Engine';

  const predictions: StockPrediction[] = computeStockPredictions(ctx.products, ctx.suppliers);
  const salesAnalysis = computeSalesAnalysis(ctx.products, ctx.orders, []);
  const profitIntel = computeProfitIntelligence(ctx.products, ctx.totalRevenue, ctx.expenses, ctx.netProfit);

  const lang = parsed.languageDetected === 'Hindi' ? 'Hindi' : ctx.aiPrefs.responseLanguage === 'English' && parsed.languageDetected === 'English' ? 'English' : 'Hinglish';

  switch (parsed.intent) {
    case 'sales_today': {
      const text =
        lang === 'Hindi'
          ? `आज (${salesAnalysis.todaysOrdersCount} ऑर्डर) आपकी कुल काउंटर बिक्री ${formatINR(salesAnalysis.todaysRevenue)} रही है। इस महीने का कुल रेवेन्यू ${formatINR(ctx.totalRevenue)} (${ctx.totalOrders} ऑर्डर) और औसत ऑर्डर वैल्यू ${formatINR(salesAnalysis.aov)} है।`
          : lang === 'English'
          ? `Today's recorded sales total ${formatINR(salesAnalysis.todaysRevenue)} across ${salesAnalysis.todaysOrdersCount} orders. Monthly revenue stands at ${formatINR(ctx.totalRevenue)} (${ctx.totalOrders} orders) with an average order value of ${formatINR(salesAnalysis.aov)}.`
          : `Aaj (${salesAnalysis.todaysOrdersCount} orders) aapki total counter sale ${formatINR(salesAnalysis.todaysRevenue)} rahi hai. Iss mahine ka total revenue ${formatINR(ctx.totalRevenue)} (${ctx.totalOrders} orders) aur average order value ${formatINR(salesAnalysis.aov)} hai.`;

      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text,
          metrics: [
            { label: "Today's Sales", value: formatINR(salesAnalysis.todaysRevenue) },
            { label: "Today's Orders", value: String(salesAnalysis.todaysOrdersCount) },
            { label: 'Monthly Revenue', value: formatINR(ctx.totalRevenue) },
          ],
          followUps: ['Kaunsa product sabse zyada bik raha hai?', 'Mere profit mein kitna improvement hua?'],
        },
      };
    }

    case 'sales_summary': {
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Iss mahine aapne ${ctx.totalOrders} orders mein ${formatINR(ctx.totalRevenue)} revenue generate kiya hai (${salesAnalysis.totalUnitsSold} total units sold). ${salesAnalysis.insights[1]}`,
          metrics: [
            { label: 'Monthly Revenue', value: formatINR(ctx.totalRevenue) },
            { label: 'Net Profit', value: formatINR(ctx.netProfit) },
            { label: 'Avg Order Value', value: formatINR(salesAnalysis.aov) },
          ],
          followUps: ['Next week kaunsa product khatam ho sakta hai?', 'Slow-moving items dikhao'],
        },
      };
    }

    case 'top_products': {
      const top = salesAnalysis.bestSelling;
      if (top.length === 0) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Abhi Inventory mein koi product add nahi hai. Pehle Inventory page se apna stock add karein.',
          },
        };
      }
      const text =
        lang === 'English'
          ? `Your top-selling products by volume are ${top.map((p, i) => `${i + 1}) ${p.name} (${p.soldThisMonth} ${p.unit}s)`).join(', ')}.`
          : `Sabse zyada bikne wale products hain: ${top.map((p, i) => `${i + 1}) ${p.name} (${p.soldThisMonth} ${p.unit}s)`).join(', ')}.`;

      return {
        lastProductId: top[0]?.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text,
          metrics: top.map((p) => ({
            label: p.name.split(' (')[0],
            value: `${p.soldThisMonth} sold`,
          })),
          followUps: [`${top[0]?.name.split(' ')[0]} ka stock kitna bacha hai?`, 'Customers ke liye promotional message banao'],
        },
      };
    }

    case 'slow_products': {
      const slow = salesAnalysis.leastSelling;
      if (slow.length === 0) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Abhi koi products inventory mein nahi hain. Products add karne ke baad slow-moving items dikhenge.',
          },
        };
      }
      return {
        lastProductId: slow[0]?.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Sabse kam bikne wale products: ${slow.map((p) => `${p.name} (${p.soldThisMonth} sold, ${p.stock} in stock)`).join('; ')}. Zero-sales items ke liye bundle offer ya shelf placement check karein.`,
          dataTable: {
            headers: ['Product', 'Sold (30d)', 'Stock Left', 'Price'],
            rows: slow.map((p) => [p.name.split(' (')[0], String(p.soldThisMonth), String(p.stock), formatINR(p.sellingPrice)]),
          },
          followUps: ['Customers ke liye promotional message banao'],
        },
      };
    }

    case 'product_stock': {
      const p = parsed.matchedProduct;
      if (!p) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Kripya product ka naam specify karein (jaise Maggi, Parle-G, Amul Milk, Atta) taaki main exact stock check kar sakoon.',
          },
        };
      }
      const pred = predictions.find((x) => x.productId === p.id);
      const daysText =
        pred?.estimatedDaysRemaining !== null && pred?.estimatedDaysRemaining !== undefined
          ? `Approx ${pred.estimatedDaysRemaining} days ka stock bacha hai (Avg ${pred.avgDailySales}/day).`
          : 'Recent daily sales velocity 0 hai.';

      return {
        lastProductId: p.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `${p.name} ka current stock ${p.stock} ${p.unit}(s) hai (minimum alert level: ${p.minStock}). ${daysText} ${pred?.riskLevel === 'high' ? 'High stock-out risk hai — reorder recommended!' : ''}`,
          metrics: [
            { label: 'Current Stock', value: `${p.stock} ${p.unit}` },
            { label: 'Avg Daily Sales', value: `${pred?.avgDailySales ?? 0}/day` },
            { label: 'Reorder Point', value: `${pred?.reorderPoint ?? p.minStock} ${p.unit}` },
          ],
          followUps: [`Restock 30 ${p.name.split(' ')[0]}`, `Create bill for 5 ${p.name.split(' ')[0]}`],
        },
      };
    }

    case 'stock_prediction': {
      const atRisk = predictions.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'medium').slice(0, 5);
      const insufficient = predictions.filter((p) => p.riskLevel === 'insufficient_data');
      const nextWeekRisk = predictions.filter(
        (p) => p.currentStock === 0 || (p.estimatedDaysRemaining !== null && p.estimatedDaysRemaining <= 7)
      );

      const summaryList = nextWeekRisk
        .slice(0, 4)
        .map((p) =>
          p.currentStock === 0
            ? `${p.productName.split(' (')[0]} (0 left — Out of stock)`
            : `${p.productName.split(' (')[0]} (${p.currentStock} left, ~${p.estimatedDaysRemaining} days)`
        )
        .join(', ');

      return {
        lastProductId: nextWeekRisk[0]?.productId,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `${nextWeekRisk.length} product(s) agle 7 din mein khatam ho sakte hain ya out of stock hain: ${summaryList || 'None'}. ${
            insufficient.length > 0
              ? `Note: ${insufficient[0].productName.split(' (')[0]} ka data abhi ${insufficient[0].historyDays} din ka hai (insufficient history).`
              : ''
          }`,
          dataTable: {
            headers: ['Product', 'Stock', 'Daily Avg', 'Est. Days', 'Risk'],
            rows: atRisk.map((p) => [
              p.productName.split(' (')[0],
              String(p.currentStock),
              String(p.avgDailySales),
              p.estimatedDaysRemaining !== null ? `${p.estimatedDaysRemaining}d` : 'N/A',
              p.riskLevel.toUpperCase(),
            ]),
          },
          followUps: ['₹5000 ke andar restocking suggest karo.', `Create purchase order for 30 ${nextWeekRisk[0]?.productName.split(' ')[0] || 'Maggi'}`],
        },
      };
    }

    case 'budget_restock': {
      const budget = parsed.amountINR ?? 5000;
      const plan = computeBudgetRestockPlan(predictions, budget);
      const topPick = plan.items[0];
      const topPred = topPick ? predictions.find((p) => p.productId === topPick.productId) : undefined;
      return {
        lastProductId: topPick?.productId,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `${formatINR(budget)} ke budget ke andar maine ${plan.items.length} high-priority items ka restock plan banaya hai. Total cost: ${formatINR(plan.totalCost)} (Remaining: ${formatINR(plan.remainingBudget)}).${topPick ? ` Sabse urgent ${topPick.productName.split(' (')[0]} (${topPick.quantity} units) ka PO preview niche ready hai — Confirm karne par Purchase Order create hoga.` : ''}`,
          dataTable: {
            headers: ['Product', 'Qty', 'Unit Cost', 'Total'],
            rows: plan.items.map((i) => [
              i.productName.split(' (')[0],
              String(i.quantity),
              formatINR(i.unitCost),
              formatINR(i.lineCost),
            ]),
          },
          actionPreview: topPick
            ? {
                id: `act-${Date.now()}`,
                actionType: 'create_purchase_order',
                title: `Restock PO Preview (Budget ${formatINR(budget)})`,
                productId: topPick.productId,
                productName: topPick.productName,
                quantity: topPick.quantity,
                unitPrice: topPick.unitCost,
                totalAmount: topPick.lineCost,
                supplierId: topPred?.preferredSupplierId || ctx.suppliers[0]?.id,
                supplierName: topPred?.preferredSupplierName || ctx.suppliers[0]?.name || 'Primary Wholesale Supplier',
                status: 'pending',
                summary: `PO for ${topPick.quantity} × ${topPick.productName} @ ${formatINR(topPick.unitCost)} = ${formatINR(topPick.lineCost)}`,
              }
            : undefined,
          followUps: topPick ? [`Restock ${topPick.quantity} ${topPick.productName.split(' ')[0]}`, 'Next week kaunsa product khatam ho sakta hai?'] : [],
        },
      };
    }

    case 'compare_products': {
      const items = (parsed.matchedProducts || []).slice(0, 3);
      const rows = items.map((p) => {
        const margin = p.sellingPrice - p.purchasePrice;
        const pct = p.sellingPrice > 0 ? Math.round((margin / p.sellingPrice) * 100) : 0;
        const monthlyProfit = margin * p.soldThisMonth;
        return [
          p.name.split(' (')[0],
          formatINR(p.sellingPrice),
          `${pct}% (${formatINR(margin)})`,
          `${p.soldThisMonth} sold`,
          formatINR(monthlyProfit),
        ];
      });
      const winner = [...items].sort(
        (a, b) => (b.sellingPrice - b.purchasePrice) * b.soldThisMonth - (a.sellingPrice - a.purchasePrice) * a.soldThisMonth
      )[0];
      return {
        lastProductId: winner?.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `${items.map((p) => p.name.split(' (')[0]).join(' vs ')} comparison: Monthly total profit ke hisaab se ${winner?.name.split(' (')[0]} aage hai (${formatINR((winner.sellingPrice - winner.purchasePrice) * winner.soldThisMonth)} monthly contribution).`,
          dataTable: {
            headers: ['Product', 'Price', 'Margin', '30d Sales', 'Est. Monthly Profit'],
            rows,
          },
          followUps: [`${winner?.name.split(' ')[0]} ka stock kitna bacha hai?`],
        },
      };
    }

    case 'profit_analysis': {
      const bestMargin = profitIntel.highMargin[0];
      const topProfitText = bestMargin
        ? ` Sabse profitable high-margin product ${bestMargin.name.split(' (')[0]} hai (${bestMargin.marginPct}% margin, ${formatINR(bestMargin.unitMargin)}/unit profit).`
        : '';
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text:
            ctx.totalRevenue === 0 && ctx.expenses.length === 0
              ? 'Abhi tak koi sales ya expenses record nahi hue hain. Sales aur expenses add karne par Net Profit aur Margin automatically calculate honge.'
              : `Aapka total Net Profit ${formatINR(ctx.netProfit)} hai (${profitIntel.profitMarginPct}% margin). Gross Profit = ${formatINR(profitIntel.grossProfit)} minus Operating Expenses ${formatINR(profitIntel.operatingExpenses)}.${topProfitText}`,
          metrics: [
            { label: 'Gross Profit', value: formatINR(profitIntel.grossProfit) },
            { label: 'Operating Expenses', value: formatINR(profitIntel.operatingExpenses) },
            { label: 'Net Profit', value: formatINR(ctx.netProfit) },
          ],
          followUps: ['Expenses ka breakdown dikhao', 'Customers ke liye Hindi promotional message banao'],
        },
      };
    }

    case 'expense_analysis': {
      const sortedExp = [...ctx.expenses].sort((a, b) => b.amount - a.amount);
      if (sortedExp.length === 0) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Abhi koi expense record nahi hai. Expenses page par jaakar rent, bijli ya staff kharcha add karein.',
            followUps: ['Add expense ₹500 for transport'],
          },
        };
      }
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Total recorded operating expenses ${formatINR(profitIntel.operatingExpenses)} hain. Sabse bada kharcha ${sortedExp[0].category} (${formatINR(sortedExp[0].amount)})${sortedExp[1] ? ` aur ${sortedExp[1].category} (${formatINR(sortedExp[1].amount)})` : ''} par hua hai.`,
          dataTable: {
            headers: ['Title', 'Category', 'Amount'],
            rows: sortedExp.slice(0, 4).map((e) => [e.title, e.category, formatINR(e.amount)]),
          },
          followUps: ['Add expense ₹650 for transport'],
        },
      };
    }

    case 'pending_payments': {
      const pendingCusts = ctx.customers.filter((c) => c.outstandingBalance > 0);
      const totalUdhaar = pendingCusts.reduce((s, c) => s + c.outstandingBalance, 0);
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `${pendingCusts.length} customers par kul ${formatINR(totalUdhaar)} Udhaar baaki hai: ${pendingCusts.map((c) => `${c.name} (${formatINR(c.outstandingBalance)})`).join(', ')}.`,
          metrics: [
            { label: 'Pending Udhaar', value: formatINR(totalUdhaar) },
            { label: 'Accounts', value: String(pendingCusts.length) },
          ],
        },
      };
    }

    case 'customer_insights': {
      if (ctx.customers.length === 0) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Abhi koi customer record nahi hai. Customers page par jakar apna pehla customer add karein.',
          },
        };
      }
      const repeatCount = ctx.customers.filter((c) => c.ordersCount > 5).length;
      const topCust = [...ctx.customers].sort((a, b) => b.totalPurchases - a.totalPurchases)[0];
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Aapke ${ctx.customers.length} tracked customers mein se ${repeatCount} repeat buyers hain. Top buyer ${topCust?.name} hain (${formatINR(topCust?.totalPurchases ?? 0)} across ${topCust?.ordersCount} orders).`,
          followUps: ['Customers ke liye ek promotional message banao.'],
        },
      };
    }

    case 'health_score': {
      const score = ctx.healthScore;
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: score
            ? `Aapki dukaan ka AI Business Health Score ${score.overallScore}/100 (${score.grade}) hai. Strong points: ${score.positiveIndicators[0]} Risk: ${score.riskIndicators[0]}`
            : 'Health score is available on the Dashboard & AI Insights page.',
          metrics: score
            ? score.categories.slice(0, 3).map((c) => ({ label: c.name, value: `${c.score}/100` }))
            : undefined,
        },
      };
    }

    case 'marketing_promo': {
      const targetProd =
        parsed.matchedProduct ||
        salesAnalysis.bestSelling[0] ||
        ctx.products[0];
      if (!targetProd) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            text: 'Promotional message banane ke liye pehle kam se kam ek product Inventory mein add karein.',
          },
        };
      }
      const promoLang = /\bhindi\b|हिंदी/i.test(query)
        ? 'Hindi'
        : /\benglish\b/i.test(query)
        ? 'English'
        : /\bhinglish\b/i.test(query)
        ? 'Hinglish'
        : lang;
      const text =
        promoLang === 'Hindi'
          ? `नमस्ते! ${ctx.shop.shopName} पर ताज़ा स्टॉक उपलब्ध है! हमारे लोकप्रिय ${targetProd.name} की कीमत केवल ${formatINR(targetProd.sellingPrice)} है (अभी ${targetProd.stock} ${targetProd.unit} स्टॉक में उपलब्ध)। 1 किमी के भीतर तेज़ डिलीवरी के लिए अभी WhatsApp पर ऑर्डर करें!`
          : promoLang === 'English'
          ? `Hello from ${ctx.shop.shopName}! Fresh stock of ${targetProd.name} is available at ${formatINR(targetProd.sellingPrice)} (${targetProd.stock} ${targetProd.unit}s in stock). Reply on WhatsApp for fast neighbourhood delivery!`
          : `Namaste! ${ctx.shop.shopName} par fresh ${targetProd.name} sirf ${formatINR(targetProd.sellingPrice)} mein available hai! Ghar baithe order karne ke liye WhatsApp par reply karein (1 km ke andar quick delivery).`;

      return {
        lastProductId: targetProd.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text,
          followUps: ['Open Marketing Studio for festival templates'],
        },
      };
    }

    case 'action_record_sale':
    case 'action_create_invoice': {
      const prod = parsed.matchedProduct || ctx.products.find((p) => !p.archived && p.stock > 0) || ctx.products[0];
      if (!prod) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            isError: true,
            text: 'Sale ya invoice preview banane ke liye pehle Inventory mein kam se kam ek product add karein.',
            followUps: ['Add product Dabur Honey ₹215'],
          },
        };
      }
      const qty = parsed.quantity ?? 5;
      const isInvoice = parsed.intent === 'action_create_invoice';

      const validation = validateSaleTransaction(ctx.products, [{ productId: prod.id, quantity: qty }], 0);
      if (!validation.valid) {
        return {
          lastProductId: prod.id,
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            isError: true,
            text: `Transaction preview blocked by validation: ${validation.error}`,
            followUps: [`Restock 30 ${prod.name.split(' ')[0]}`, `Create bill for ${Math.max(1, prod.stock)} ${prod.name.split(' ')[0]}`],
          },
        };
      }

      return {
        lastProductId: prod.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: isInvoice
            ? `Invoice preview ready for ${qty} × ${prod.name} (${formatINR(prod.sellingPrice * qty)}). Confirm karne par invoice generate ho jayega.`
            : `Sale preview ready for ${qty} × ${prod.name} (${formatINR(prod.sellingPrice * qty)}). Confirm karne par inventory aur revenue update ho jayenge.`,
          actionPreview: {
            id: `act-${Date.now()}`,
            actionType: isInvoice ? 'create_invoice' : 'record_sale',
            title: isInvoice ? 'Create Customer Invoice Preview' : 'Record Sale Transaction Preview',
            productId: prod.id,
            productName: prod.name,
            quantity: qty,
            unitPrice: prod.sellingPrice,
            currentStock: prod.stock,
            totalAmount: prod.sellingPrice * qty,
            customerId: ctx.customers[0]?.id,
            customerName: ctx.customers[0]?.name || 'Walk-in Customer',
            status: 'pending',
            summary: `${qty} × ${prod.name} @ ${formatINR(prod.sellingPrice)} = ${formatINR(prod.sellingPrice * qty)}`,
          },
        },
      };
    }

    case 'action_restock':
    case 'action_create_po': {
      const target =
        parsed.matchedProduct ||
        (predictions.find((p) => p.riskLevel === 'high')
          ? ctx.products.find((x) => x.id === predictions.find((p) => p.riskLevel === 'high')?.productId) || ctx.products[0]
          : ctx.products[0]);
      if (!target) {
        return {
          message: {
            id,
            sender: 'ai',
            timestamp,
            intent: parsed.intent,
            providerLabel,
            isError: true,
            text: 'Restock ya Purchase Order banane ke liye pehle Inventory mein product add karein.',
          },
        };
      }
      const qty = parsed.quantity ?? 30;
      const isPO = parsed.intent === 'action_create_po';
      const sup = ctx.suppliers.find((s) => s.id === target.preferredSupplierId) || ctx.suppliers[0];

      return {
        lastProductId: target.id,
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: isPO
            ? `Purchase Order preview ready for ${qty} × ${target.name} from ${sup?.name}. Confirm karne par PO place ho jayega.`
            : `Restock preview ready: +${qty} ${target.unit}(s) for ${target.name} (Cost: ${formatINR(target.purchasePrice * qty)}). Confirm karne par stock update hoga.`,
          actionPreview: {
            id: `act-${Date.now()}`,
            actionType: isPO ? 'create_purchase_order' : 'restock_product',
            title: isPO ? 'Create Purchase Order Preview' : 'Restock Inventory Preview',
            productId: target.id,
            productName: target.name,
            quantity: qty,
            unitPrice: target.purchasePrice,
            currentStock: target.stock,
            totalAmount: target.purchasePrice * qty,
            supplierId: sup?.id,
            supplierName: sup?.name,
            status: 'pending',
            summary: `${isPO ? `PO to ${sup?.name}: ` : 'Add +'}${qty} ${target.unit}(s) • Cost ${formatINR(target.purchasePrice * qty)}`,
          },
        },
      };
    }

    case 'action_add_expense': {
      const amt = parsed.amountINR && parsed.amountINR > 0 ? parsed.amountINR : 500;
      const cat: ExpenseCategory = /electri|bijli/i.test(query)
        ? 'Electricity'
        : /rent|kiraya/i.test(query)
        ? 'Rent'
        : /staff|salary/i.test(query)
        ? 'Staff'
        : /transport|delivery|tempo/i.test(query)
        ? 'Transport'
        : 'Miscellaneous';

      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Expense entry preview ready: ${formatINR(amt)} under ${cat}. Confirm karne par Expense Ledger mein add ho jayega.`,
          actionPreview: {
            id: `act-${Date.now()}`,
            actionType: 'add_expense',
            title: 'Add Expense Preview',
            expenseTitle: `${cat} Expense (AI Entry)`,
            expenseCategory: cat,
            totalAmount: amt,
            quantity: 1,
            status: 'pending',
            summary: `${cat}: ${formatINR(amt)}`,
          },
        },
      };
    }

    case 'action_add_product': {
      const price = parsed.amountINR && parsed.amountINR > 0 ? parsed.amountINR : 60;
      const cleanName =
        query
          .replace(/add product|new product|create product|naya product/gi, '')
          .replace(/(?:₹|rs\.?|inr)\s*\d+/gi, '')
          .trim() || 'New Kirana Item';
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `New product preview ready: "${cleanName}" at selling price ${formatINR(price)}. Confirm karein to add to Inventory.`,
          actionPreview: {
            id: `act-${Date.now()}`,
            actionType: 'add_product',
            title: 'Add New Product Preview',
            productName: cleanName,
            category: 'Biscuits & Snacks',
            purchasePrice: Math.round(price * 0.8),
            sellingPrice: price,
            quantity: parsed.quantity ?? 20,
            totalAmount: price,
            status: 'pending',
            summary: `${cleanName} • Sell ${formatINR(price)} • Init stock ${parsed.quantity ?? 20}`,
          },
        },
      };
    }

    case 'action_create_customer': {
      const phoneMatch = query.match(/(\+?\d[\d\s-]{8,14}\d)/);
      const cleanName =
        query
          .replace(/add customer|new customer|create customer|customer jodo/gi, '')
          .replace(phoneMatch?.[0] || '', '')
          .trim() || 'New Regular Customer';

      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Customer creation preview ready for "${cleanName}". Confirm karein to save in Customers.`,
          actionPreview: {
            id: `act-${Date.now()}`,
            actionType: 'create_customer',
            title: 'Create Customer Preview',
            customerName: cleanName,
            customerPhone: phoneMatch?.[0]?.trim() || '+91 98100 00000',
            status: 'pending',
            summary: `${cleanName} • ${phoneMatch?.[0]?.trim() || '+91 98100 00000'}`,
          },
        },
      };
    }

    default: {
      return {
        message: {
          id,
          sender: 'ai',
          timestamp,
          intent: parsed.intent,
          providerLabel,
          text: `Main aapki dukaan ke live data par business Q&A aur confirmed actions chala sakta hoon. Try poochhna: "Aaj meri total sale kitni hui?", "Next week kaunsa product khatam ho sakta hai?", "₹5000 ke andar restocking suggest karo.", ya "Create a bill for 5 Parle-G".`,
          followUps: [
            'Aaj meri total sale kitni hui?',
            'Next week kaunsa product khatam ho sakta hai?',
            'Mere profit mein kitna improvement hua?',
          ],
        },
      };
    }
  }
}

export async function executeAIQuery(
  query: string,
  ctx: AIExecutionContext
): Promise<{ message: ChatMessage; lastProductId?: string }> {
  const clean = query.trim();
  if (!clean) {
    return {
      message: {
        id: `m-err-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Now',
        isError: true,
        providerLabel: 'Validation',
        text: 'Please enter a valid question or command.',
      },
    };
  }

  if (clean.length > 600) {
    return {
      message: {
        id: `m-err-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Now',
        isError: true,
        providerLabel: 'Validation',
        text: 'Query is too long (maximum 600 characters allowed).',
      },
    };
  }

  if (!checkRateLimit(30)) {
    return {
      message: {
        id: `m-rl-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Now',
        isError: true,
        providerLabel: 'Rate Limit Guard',
        text: 'Too many requests in one minute. Please wait a few seconds before sending another AI query.',
      },
    };
  }

  // Optional custom backend proxy provider (never uses API keys in frontend code)
  if (ctx.aiPrefs.providerMode === 'proxy' && ctx.aiPrefs.proxyEndpoint.trim()) {
    const endpoint = ctx.aiPrefs.proxyEndpoint.trim();
    if (!/^https?:\/\//i.test(endpoint)) {
      return {
        message: {
          id: `m-err-${Date.now()}`,
          sender: 'ai',
          timestamp: 'Now',
          isError: true,
          providerLabel: 'Proxy Configuration Error',
          text: 'Invalid AI proxy endpoint URL. It must start with https:// or http://localhost. Check Settings → AI Preferences.',
        },
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(1500, ctx.aiPrefs.timeoutMs || 8000));
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          query: clean,
          model: ctx.aiPrefs.modelName,
          language: ctx.aiPrefs.responseLanguage,
          shopSummary: {
            revenue: ctx.totalRevenue,
            orders: ctx.totalOrders,
            netProfit: ctx.netProfit,
            skuCount: ctx.products.length,
          },
        }),
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`AI proxy returned HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data || typeof data.text !== 'string') {
        throw new Error('Malformed JSON response from AI proxy (expected { text: string }).');
      }
      return {
        message: {
          id: `m-proxy-${Date.now()}`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          text: data.text,
          providerLabel: `Live Proxy • ${ctx.aiPrefs.modelName}`,
        },
      };
    } catch (err) {
      clearTimeout(timer);
      const reason =
        err instanceof Error && err.name === 'AbortError'
          ? `Request timed out after ${ctx.aiPrefs.timeoutMs}ms`
          : err instanceof Error
          ? err.message
          : 'Network error';
      // Honest failure + deterministic fallback notice
      const fallback = buildDeterministicResponse(clean, ctx);
      return {
        lastProductId: fallback.lastProductId,
        message: {
          ...fallback.message,
          providerLabel: 'Demo Fallback (Proxy Unreachable)',
          text: `[Live Proxy Error: ${reason} — Showing Demo Deterministic Response]\n\n${fallback.message.text}`,
        },
      };
    }
  }

  return buildDeterministicResponse(clean, ctx);
}

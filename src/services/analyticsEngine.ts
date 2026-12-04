import { AppNotification, Customer, Expense, Product, SaleOrder, Supplier } from '@/types';
import { formatINR } from '@/utils/format';

export interface StockPrediction {
  productId: string;
  productName: string;
  sku: string;
  category: string;
  unit: string;
  currentStock: number;
  purchasePrice: number;
  sellingPrice: number;
  unitsSold: number;
  historyDays: number;
  avgDailySales: number;
  estimatedDaysRemaining: number | null;
  estimatedStockOutDate: string | null;
  leadTimeDays: number;
  safetyStock: number;
  reorderPoint: number;
  suggestedReorderQty: number;
  estimatedReorderCost: number;
  preferredSupplierId: string;
  preferredSupplierName: string;
  riskLevel: 'high' | 'medium' | 'low' | 'insufficient_data';
  confidenceLabel: 'High' | 'Moderate' | 'Low (Insufficient History)';
  explanation: string;
  dataLimitation: string;
}

export interface BudgetRestockPlan {
  budget: number;
  totalCost: number;
  remainingBudget: number;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitCost: number;
    lineCost: number;
    riskLevel: StockPrediction['riskLevel'];
    reason: string;
  }[];
}

export interface ProfitRecommendation {
  id: string;
  category: 'High Margin' | 'Low Margin' | 'Expense Spike' | 'Pricing Review';
  title: string;
  supportingData: string;
  explanation: string;
  potentialImpact: string;
  confidence: 'High' | 'Moderate' | 'Estimate';
  suggestedAction: string;
  route: string;
}

export interface CustomerSegmentProfile {
  customerId: string;
  name: string;
  maskedPhone: string;
  segment: 'High-Value' | 'Regular' | 'New' | 'Inactive';
  ordersCount: number;
  totalPurchases: number;
  avgOrderValue: number | null;
  estimatedCLV: number | null;
  daysSinceLastPurchase: number;
  outstandingBalance: number;
  recommendedPromo: string;
  dataNote: string;
}

export interface BusinessHealthScore {
  overallScore: number;
  grade: 'Strong' | 'Stable' | 'Needs Attention';
  formulaDisclosure: string;
  dataScopeNote: string;
  categories: {
    name: string;
    weight: number;
    score: number;
    weightedContribution: number;
    summary: string;
  }[];
  positiveIndicators: string[];
  riskIndicators: string[];
  recommendations: string[];
}

export function validateSaleTransaction(
  products: Product[],
  items: { productId: string; quantity: number }[],
  discount: number
): { valid: boolean; error?: string } {
  if (!items || items.length === 0) {
    return { valid: false, error: 'At least one product item is required for a sale.' };
  }
  if (discount < 0 || Number.isNaN(discount)) {
    return { valid: false, error: 'Discount cannot be negative.' };
  }
  for (const item of items) {
    if (!item.quantity || item.quantity <= 0 || !Number.isFinite(item.quantity)) {
      return { valid: false, error: 'Item quantity must be greater than zero.' };
    }
    const prod = products.find((p) => p.id === item.productId && !p.archived);
    if (!prod) {
      return { valid: false, error: `Selected product (${item.productId}) is unavailable or archived.` };
    }
    if (item.quantity > prod.stock) {
      return {
        valid: false,
        error: `Insufficient stock for ${prod.name}: requested ${item.quantity}, only ${prod.stock} ${prod.unit}(s) available.`,
      };
    }
  }
  return { valid: true };
}

export function computeStockPredictions(products: Product[], suppliers: Supplier[]): StockPrediction[] {
  const active = products.filter((p) => !p.archived);
  const now = new Date('2026-12-04T12:00:00');

  return active
    .map((p): StockPrediction => {
      const historyDays = Math.max(0, p.salesHistoryDays ?? 30);
      const unitsSold = Math.max(0, p.soldThisMonth);
      const avgDailySales = historyDays > 0 && unitsSold > 0 ? Number((unitsSold / historyDays).toFixed(2)) : 0;
      const leadTimeDays = p.supplierLeadTimeDays ?? 2;
      const safetyStock = p.safetyStock ?? Math.max(4, Math.round(p.minStock * 0.5));
      const reorderPoint = Math.ceil(avgDailySales * leadTimeDays + safetyStock);

      const insufficient = historyDays < 7;
      const estimatedDaysRemaining = avgDailySales > 0 ? Number((p.stock / avgDailySales).toFixed(1)) : null;

      let estimatedStockOutDate: string | null = null;
      if (estimatedDaysRemaining !== null) {
        const outDate = new Date(now.getTime() + estimatedDaysRemaining * 24 * 60 * 60 * 1000);
        estimatedStockOutDate = outDate.toISOString().slice(0, 10);
      }

      let riskLevel: StockPrediction['riskLevel'] = 'low';
      if (insufficient) {
        riskLevel = p.stock <= p.minStock ? 'medium' : 'insufficient_data';
      } else if (p.stock === 0) {
        riskLevel = 'high';
      } else if (avgDailySales > 0 && (estimatedDaysRemaining! <= leadTimeDays + 2 || p.stock <= reorderPoint)) {
        riskLevel = 'high';
      } else if (avgDailySales > 0 && estimatedDaysRemaining! <= 7) {
        riskLevel = 'medium';
      } else if (p.stock <= p.minStock) {
        riskLevel = 'medium';
      }

      // Target 14 days of cover + safety stock when active velocity exists, else minStock * 2
      const targetStock = avgDailySales > 0 ? Math.ceil(avgDailySales * 14 + safetyStock) : p.minStock * 2;
      const suggestedReorderQty = p.stock < reorderPoint || riskLevel === 'high' || riskLevel === 'medium'
        ? Math.max(10, targetStock - p.stock)
        : 0;

      const sup = suppliers.find((s) => s.id === p.preferredSupplierId) ?? suppliers[0];
      const confidenceLabel: StockPrediction['confidenceLabel'] = insufficient
        ? 'Low (Insufficient History)'
        : unitsSold === 0
        ? 'Moderate'
        : 'High';

      let explanation = '';
      if (insufficient) {
        explanation = `Only ${historyDays} day(s) of sales history recorded (${unitsSold} units). More days are needed for a reliable velocity forecast.`;
      } else if (unitsSold === 0) {
        explanation = `0 units sold over ${historyDays} days. Average daily sales is 0, so no stock-out is predicted based on recent velocity.`;
      } else {
        explanation = `Avg daily sales = ${unitsSold} / ${historyDays} days = ${avgDailySales}/day. Reorder point = (${avgDailySales} × ${leadTimeDays}d lead) + ${safetyStock} safety = ${reorderPoint} ${p.unit}s.`;
      }

      const dataLimitation = insufficient
        ? `Insufficient window (${historyDays} days < 7-day minimum). Estimate may shift significantly.`
        : unitsSold === 0
        ? 'Zero-sales item; check shelf visibility or expiry rather than velocity.'
        : `Assumes steady ${historyDays}-day velocity; festival spikes not modeled.`;

      return {
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        category: p.category,
        unit: p.unit,
        currentStock: p.stock,
        purchasePrice: p.purchasePrice,
        sellingPrice: p.sellingPrice,
        unitsSold,
        historyDays,
        avgDailySales,
        estimatedDaysRemaining,
        estimatedStockOutDate,
        leadTimeDays,
        safetyStock,
        reorderPoint,
        suggestedReorderQty,
        estimatedReorderCost: suggestedReorderQty * p.purchasePrice,
        preferredSupplierId: sup?.id ?? 'sup-1',
        preferredSupplierName: sup?.name ?? 'Metro Wholesale Distributors',
        riskLevel,
        confidenceLabel,
        explanation,
        dataLimitation,
      };
    })
    .sort((a, b) => {
      const rank = { high: 0, medium: 1, insufficient_data: 2, low: 3 };
      if (rank[a.riskLevel] !== rank[b.riskLevel]) return rank[a.riskLevel] - rank[b.riskLevel];
      return (a.estimatedDaysRemaining ?? 999) - (b.estimatedDaysRemaining ?? 999);
    });
}

export function computeBudgetRestockPlan(predictions: StockPrediction[], budgetINR: number): BudgetRestockPlan {
  const safeBudget = Math.max(0, budgetINR);
  let remaining = safeBudget;
  const items: BudgetRestockPlan['items'] = [];

  const candidates = predictions.filter(
    (p) => p.suggestedReorderQty > 0 || p.riskLevel === 'high' || p.riskLevel === 'medium'
  );

  for (const pred of candidates) {
    if (remaining < pred.purchasePrice) continue;
    const desiredQty = pred.suggestedReorderQty > 0 ? pred.suggestedReorderQty : 10;
    const maxAffordable = Math.floor(remaining / pred.purchasePrice);
    const qty = Math.min(desiredQty, maxAffordable);
    if (qty <= 0) continue;
    const lineCost = qty * pred.purchasePrice;
    remaining -= lineCost;
    items.push({
      productId: pred.productId,
      productName: pred.productName,
      quantity: qty,
      unitCost: pred.purchasePrice,
      lineCost,
      riskLevel: pred.riskLevel,
      reason:
        pred.currentStock === 0
          ? 'Out of stock — immediate refill'
          : `${pred.estimatedDaysRemaining ?? 'N/A'} days left (below reorder point ${pred.reorderPoint})`,
    });
  }

  return {
    budget: safeBudget,
    totalCost: safeBudget - remaining,
    remainingBudget: remaining,
    items,
  };
}

export function computeSalesAnalysis(
  products: Product[],
  orders: SaleOrder[],
  trendData: { day: string; revenue: number; profit: number }[]
) {
  const activeProducts = products.filter((p) => !p.archived);
  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalSampleOrderRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const aov = validOrders.length > 0 ? Math.round(totalSampleOrderRevenue / validOrders.length) : 0;

  // Today's orders (2026-12-04 in demo dataset or today's ISO date)
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysOrders = validOrders.filter((o) => o.date.startsWith('2026-12-04') || o.date.startsWith(todayStr));
  const todaysRevenue = todaysOrders.reduce((s, o) => s + o.total, 0);

  const totalUnitsSold = activeProducts.reduce((s, p) => s + p.soldThisMonth, 0);
  const sortedByUnits = [...activeProducts].sort((a, b) => b.soldThisMonth - a.soldThisMonth);
  const bestSelling = sortedByUnits.slice(0, 3);
  const leastSelling = [...sortedByUnits].reverse().slice(0, 3);

  // Weekday vs weekend from trendData
  const weekendAvg = trendData.length >= 2 ? Math.round((trendData[trendData.length - 1].revenue + trendData[trendData.length - 2].revenue) / 2) : 0;
  const weekdayAvg = trendData.length > 2 ? Math.round(trendData.slice(0, -2).reduce((s, d) => s + d.revenue, 0) / (trendData.length - 2)) : 0;

  const insights =
    activeProducts.length === 0 || validOrders.length === 0
      ? [
          activeProducts.length === 0
            ? 'No products added yet. Add your store items in Inventory to track unit velocity.'
            : `${activeProducts.length} product(s) in Inventory. Record sales to generate top-seller insights.`,
          trendData.length === 0
            ? 'No daily sales history recorded yet.'
            : `Daily sales average ${formatINR(weekdayAvg)} across ${trendData.length} tracked day(s).`,
          'Create your first sale in Sales & Orders to unlock best-selling and slow-moving analysis.',
        ]
      : [
          `${bestSelling[0]?.name.split(' (')[0]} leads your sales volume (${bestSelling[0]?.soldThisMonth ?? 0} units sold).`,
          weekendAvg > weekdayAvg
            ? `Recent days average ${formatINR(weekendAvg)} vs ${formatINR(weekdayAvg)} on earlier days in the tracked series.`
            : `Daily sales average ${formatINR(trendData.length ? Math.round(trendData.reduce((s, d) => s + d.revenue, 0) / trendData.length) : 0)} across ${trendData.length} day(s).`,
          leastSelling[0]?.soldThisMonth === 0
            ? `${leastSelling[0].name} recorded 0 units sold — consider bundle promotion or shelf placement review.`
            : `Slowest mover: ${leastSelling[0]?.name} (${leastSelling[0]?.soldThisMonth} units sold).`,
        ];

  return {
    todaysOrdersCount: todaysOrders.length,
    todaysRevenue,
    aov,
    totalUnitsSold,
    bestSelling,
    leastSelling,
    weekendAvg,
    weekdayAvg,
    weekendHigher: weekendAvg > weekdayAvg,
    insights,
  };
}

export function computeProfitIntelligence(
  products: Product[],
  totalRevenue: number,
  expenses: Expense[],
  netProfit: number
) {
  const active = products.filter((p) => !p.archived);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const cogs = Math.max(0, totalRevenue - netProfit - totalExpenses);
  const grossProfit = totalRevenue - cogs;
  const profitMarginPct = totalRevenue > 0 ? Number(((netProfit / totalRevenue) * 100).toFixed(1)) : 0;

  const productMargins = active.map((p) => {
    const unitMargin = p.sellingPrice - p.purchasePrice;
    const marginPct = p.sellingPrice > 0 ? Number(((unitMargin / p.sellingPrice) * 100).toFixed(1)) : 0;
    const monthlyProfit = unitMargin * p.soldThisMonth;
    return { ...p, unitMargin, marginPct, monthlyProfit };
  });

  const highMargin = [...productMargins].sort((a, b) => b.marginPct - a.marginPct).slice(0, 3);
  const lowMargin = [...productMargins].sort((a, b) => a.marginPct - b.marginPct).slice(0, 3);

  const elec = expenses.find((e) => e.category === 'Electricity');
  const recommendations: ProfitRecommendation[] = [];

  if (highMargin[0]) {
    recommendations.push({
      id: 'prof-1',
      category: 'High Margin',
      title: `Prioritize shelf visibility for ${highMargin[0].name.split(' (')[0]} (${highMargin[0].marginPct}% margin)`,
      supportingData: `Selling ${formatINR(highMargin[0].sellingPrice)} vs Purchase ${formatINR(highMargin[0].purchasePrice)} (${formatINR(highMargin[0].unitMargin)}/unit).`,
      explanation: 'High percentage margin items lift net profit faster without increasing counter traffic.',
      potentialImpact: 'Promoting high-margin items alongside daily staples increases overall basket profitability.',
      confidence: 'Moderate',
      suggestedAction: 'Feature in WhatsApp promos via Marketing Studio.',
      route: '/app/marketing',
    });
  }

  if (lowMargin[0] && lowMargin[0].id !== highMargin[0]?.id) {
    recommendations.push({
      id: 'prof-2',
      category: 'Low Margin',
      title: `${lowMargin[0].name.split(' (')[0]} runs on a ${lowMargin[0].marginPct}% margin`,
      supportingData: `Purchase ${formatINR(lowMargin[0].purchasePrice)} vs Selling ${formatINR(lowMargin[0].sellingPrice)} (${formatINR(lowMargin[0].unitMargin)}/unit).`,
      explanation: 'Lower-margin staples drive repeat footfall; pairing them with higher-margin items protects net profit.',
      potentialImpact: 'Review supplier bulk rates or cross-sell bundles.',
      confidence: 'High',
      suggestedAction: 'Review SKU pricing & supplier terms.',
      route: '/app/inventory',
    });
  }

  if (elec) {
    recommendations.push({
      id: 'prof-3',
      category: 'Expense Spike',
      title: `Electricity expense logged at ${formatINR(elec.amount)}`,
      supportingData: `${elec.title}: ${formatINR(elec.amount)} (${Math.round((elec.amount / Math.max(1, totalExpenses)) * 100)}% of tracked opex).`,
      explanation: 'Tracking utility costs against monthly revenue helps spot refrigeration or power inefficiencies early.',
      potentialImpact: 'Routine cooling maintenance helps control recurring electricity overhead.',
      confidence: 'Estimate',
      suggestedAction: 'Inspect Expense Ledger.',
      route: '/app/expenses',
    });
  }

  return {
    totalRevenue,
    cogs,
    grossProfit,
    operatingExpenses: totalExpenses,
    netProfit,
    profitMarginPct,
    highMargin,
    lowMargin,
    productMargins,
    recommendations,
  };
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `+91 ••••• ${digits.slice(-4)}`;
}

export function computeCustomerIntelligence(customers: Customer[]): CustomerSegmentProfile[] {
  const refDate = new Date('2026-12-04');
  return customers.map((c) => {
    const last = new Date(c.lastPurchase);
    const daysSince = Number.isNaN(last.getTime())
      ? 30
      : Math.max(0, Math.round((refDate.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)));

    let segment: CustomerSegmentProfile['segment'] = 'Regular';
    if (daysSince >= 21) segment = 'Inactive';
    else if (c.ordersCount <= 3) segment = 'New';
    else if (c.totalPurchases >= 15000 || c.ordersCount >= 20) segment = 'High-Value';

    const avgOrderValue = c.ordersCount > 0 ? Math.round(c.totalPurchases / c.ordersCount) : null;
    // Only estimate 12-month CLV when at least 3 orders exist
    const estimatedCLV = c.ordersCount >= 3 ? Math.round(c.totalPurchases * 1.35) : null;

    const recommendedPromo =
      segment === 'High-Value'
        ? 'VIP Monthly Staple Bundle (Atta + Oil priority delivery)'
        : segment === 'Inactive'
        ? 'We-miss-you free delivery coupon on orders above ₹300'
        : segment === 'New'
        ? 'Welcome tea-time combo suggestion (Parle-G + Red Label)'
        : 'Weekly dairy & breakfast subscription reminder';

    return {
      customerId: c.id,
      name: c.name,
      maskedPhone: maskPhone(c.phone),
      segment,
      ordersCount: c.ordersCount,
      totalPurchases: c.totalPurchases,
      avgOrderValue,
      estimatedCLV,
      daysSinceLastPurchase: daysSince,
      outstandingBalance: c.outstandingBalance,
      recommendedPromo,
      dataNote: c.ordersCount >= 3 ? `${c.ordersCount} orders analyzed` : 'Insufficient order count (<3) for CLV estimate',
    };
  });
}

export function computeBusinessHealthScore(params: {
  inventoryHealth: number;
  revenue: number;
  netProfit: number;
  totalExpenses: number;
  customers: Customer[];
  predictions: StockPrediction[];
  productsCount?: number;
  ordersCount?: number;
}): BusinessHealthScore {
  const hasProducts = (params.productsCount ?? params.predictions.length) > 0;
  const hasOrders = (params.ordersCount ?? (params.revenue > 0 ? 1 : 0)) > 0;

  if (!hasProducts && !hasOrders && params.totalExpenses === 0 && params.customers.length === 0) {
    return {
      overallScore: 0,
      grade: 'Needs Attention',
      formulaDisclosure:
        'Weighted Score = 0.20(Inventory) + 0.20(Sales Growth) + 0.25(Profitability) + 0.15(Expense Control) + 0.20(Customer Retention). Calculated from your live store records.',
      dataScopeNote: 'No store records added yet. Add products, sales, and expenses to calculate your Business Health Score.',
      categories: [
        { name: 'Inventory Health', weight: 20, score: 0, weightedContribution: 0, summary: 'No products added yet.' },
        { name: 'Sales Growth', weight: 20, score: 0, weightedContribution: 0, summary: 'No orders recorded yet.' },
        { name: 'Profitability', weight: 25, score: 0, weightedContribution: 0, summary: 'No revenue recorded yet.' },
        { name: 'Expense Management', weight: 15, score: 0, weightedContribution: 0, summary: 'No expenses recorded yet.' },
        { name: 'Customer Retention', weight: 20, score: 0, weightedContribution: 0, summary: 'No customers added yet.' },
      ],
      positiveIndicators: ['Store workspace is clean and ready for your real business data.'],
      riskIndicators: ['No inventory or sales data entered yet.'],
      recommendations: [
        'Add your first products in Inventory Management.',
        'Record your first counter sale or GST invoice.',
      ],
    };
  }

  const invScore = hasProducts ? Math.min(100, Math.max(0, params.inventoryHealth)) : 0;
  const salesScore = hasOrders ? Math.min(100, Math.max(40, Math.round(60 + Math.min(40, (params.revenue / 1000) * 2)))) : 0;
  const marginPct = params.revenue > 0 ? (params.netProfit / params.revenue) * 100 : 0;
  const profitScore = hasOrders ? Math.min(100, Math.max(0, Math.round((marginPct / 28) * 92))) : 0;
  const expRatio = params.revenue > 0 ? (params.totalExpenses / params.revenue) * 100 : params.totalExpenses > 0 ? 100 : 0;
  const expenseScore =
    params.revenue === 0 && params.totalExpenses === 0
      ? 0
      : Math.min(100, Math.max(20, Math.round(100 - Math.max(0, expRatio - 15) * 0.85)));

  const repeatRatio =
    params.customers.length > 0
      ? params.customers.filter((c) => c.ordersCount > 5).length / params.customers.length
      : 0;
  const retentionScore = params.customers.length > 0 ? Math.max(25, Math.round(repeatRatio * 100)) : 0;

  const categories = [
    {
      name: 'Inventory Health',
      weight: 20,
      score: invScore,
      weightedContribution: Number(((invScore * 20) / 100).toFixed(1)),
      summary: hasProducts ? `${invScore}% of active SKUs are above minimum stock levels.` : 'No products added yet.',
    },
    {
      name: 'Sales Growth',
      weight: 20,
      score: salesScore,
      weightedContribution: Number(((salesScore * 20) / 100).toFixed(1)),
      summary: hasOrders ? `${formatINR(params.revenue)} revenue recorded.` : 'No sales recorded yet.',
    },
    {
      name: 'Profitability',
      weight: 25,
      score: profitScore,
      weightedContribution: Number(((profitScore * 25) / 100).toFixed(1)),
      summary: hasOrders ? `Net profit margin at ${marginPct.toFixed(1)}% (${formatINR(params.netProfit)}).` : 'Record sales to compute margin.',
    },
    {
      name: 'Expense Management',
      weight: 15,
      score: expenseScore,
      weightedContribution: Number(((expenseScore * 15) / 100).toFixed(1)),
      summary: `${formatINR(params.totalExpenses)} recorded operating expenses.`,
    },
    {
      name: 'Customer Retention',
      weight: 20,
      score: retentionScore,
      weightedContribution: Number(((retentionScore * 20) / 100).toFixed(1)),
      summary: params.customers.length > 0 ? `${params.customers.length} tracked customer(s).` : 'No customers added yet.',
    },
  ];

  const overallScore = Math.round(categories.reduce((s, c) => s + c.weightedContribution, 0));
  const grade: BusinessHealthScore['grade'] =
    overallScore >= 75 ? 'Strong' : overallScore >= 55 ? 'Stable' : 'Needs Attention';

  const highRisks = params.predictions.filter((p) => p.riskLevel === 'high');
  const pendingUdhaar = params.customers.reduce((s, c) => s + c.outstandingBalance, 0);

  return {
    overallScore,
    grade,
    formulaDisclosure:
      'Weighted Score = 0.20(Inventory) + 0.20(Sales Growth) + 0.25(Profitability) + 0.15(Expense Control) + 0.20(Customer Retention). Calculated from your live store records.',
    dataScopeNote: `Derived from ${params.predictions.length} active SKU(s), ${params.customers.length} customer(s), and recorded orders & expenses.`,
    categories,
    positiveIndicators: [
      hasOrders ? `Total revenue recorded: ${formatINR(params.revenue)}.` : 'Ready to record your first sale.',
      hasProducts ? `${params.predictions.length} product(s) actively tracked.` : 'Inventory ready for product setup.',
      params.netProfit > 0 ? `Net profit positive at ${formatINR(params.netProfit)} (${marginPct.toFixed(1)}% margin).` : 'Add sales to grow net profit.',
    ],
    riskIndicators: [
      highRisks.length > 0
        ? `${highRisks.length} SKU(s) at high stock-out risk (${highRisks.map((h) => h.productName.split(' (')[0]).slice(0, 3).join(', ')}).`
        : 'No critical stock-out risks detected.',
      pendingUdhaar > 0 ? `${formatINR(pendingUdhaar)} pending Udhaar across customer accounts.` : 'No pending Udhaar balances.',
    ],
    recommendations: [
      highRisks.length > 0
        ? `Create a Purchase Order for ${highRisks[0].productName} (est. ${highRisks[0].estimatedDaysRemaining ?? 0} days remaining).`
        : 'Keep adding daily sales and restocking fast-moving items.',
      pendingUdhaar > 0 ? 'Follow up on pending Udhaar receivables.' : 'Continue tracking daily expenses and margins.',
    ],
  };
}

export function generateIntelligentAlerts(
  predictions: StockPrediction[],
  expenses: Expense[],
  customers: Customer[]
): AppNotification[] {
  const alerts: AppNotification[] = [];

  const outOfStock = predictions.filter((p) => p.currentStock === 0);
  if (outOfStock.length > 0) {
    alerts.push({
      id: `ai-alert-oos-${outOfStock.map((o) => o.productId).join('-')}`,
      type: 'low_stock',
      severity: 'critical',
      title: `Out of Stock: ${outOfStock.map((o) => o.productName.split(' (')[0]).join(', ')}`,
      message: `${outOfStock.length} active SKU(s) have 0 units left on shelf.`,
      supportingData: `Avg daily demand: ${outOfStock[0].avgDailySales}/day`,
      recommendedAction: 'Create a Purchase Order immediately',
      timestamp: 'Live Engine',
      read: false,
      link: '/app/forecasting',
    });
  }

  const highRisk = predictions.filter((p) => p.riskLevel === 'high' && p.currentStock > 0);
  if (highRisk.length > 0) {
    alerts.push({
      id: `ai-alert-risk-${highRisk.length}`,
      type: 'ai_insight',
      severity: 'warning',
      title: `Predicted Stock-Out Within ${Math.ceil(highRisk[0].estimatedDaysRemaining ?? 2)} Days`,
      message: `${highRisk.map((h) => `${h.productName.split(' (')[0]} (${h.currentStock} left)`).join(', ')}`,
      supportingData: `Below reorder point based on daily velocity`,
      recommendedAction: 'Review Smart Stock Prediction & reorder',
      timestamp: 'Live Engine',
      read: false,
      link: '/app/forecasting',
    });
  }

  const elec = expenses.find((e) => e.category === 'Electricity' && e.amount > 4000);
  if (elec) {
    const totalExp = Math.max(1, expenses.reduce((s, e) => s + e.amount, 0));
    const sharePct = Math.round((elec.amount / totalExp) * 100);
    alerts.push({
      id: `ai-alert-exp-${elec.id}`,
      type: 'ai_insight',
      severity: 'warning',
      title: 'High Electricity Expense Alert',
      message: `${elec.title} (${formatINR(elec.amount)}) accounts for ${sharePct}% of your recorded operating expenses.`,
      supportingData: `Tracked in Expense Ledger (${formatINR(totalExp)} total opex)`,
      recommendedAction: 'Check freezer maintenance & power usage',
      timestamp: 'Live Engine',
      read: false,
      link: '/app/finance',
    });
  }

  const udhaarTotal = customers.reduce((s, c) => s + c.outstandingBalance, 0);
  if (udhaarTotal > 0) {
    const overdueCount = customers.filter((c) => c.outstandingBalance > 0).length;
    alerts.push({
      id: 'ai-alert-udhaar',
      type: 'pending_payment',
      severity: 'info',
      title: `${formatINR(udhaarTotal)} Pending Udhaar Across ${overdueCount} Customers`,
      message: 'Follow up with customers carrying credit balances to keep cashflow healthy.',
      supportingData: `${overdueCount} accounts with balance > ₹0`,
      recommendedAction: 'Open Customers Ledger',
      timestamp: 'Live Engine',
      read: false,
      link: '/app/customers',
    });
  }

  return alerts;
}

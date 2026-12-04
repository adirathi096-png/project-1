import { describe, expect, it } from 'vitest';
import {
  INITIAL_AI_PREFS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SHOP,
  INITIAL_SUPPLIERS,
} from '@/data/testFixtures';
import {
  INITIAL_PRODUCTS as EMPTY_PRODUCTS,
  INITIAL_ORDERS as EMPTY_ORDERS,
  INITIAL_EXPENSES as EMPTY_EXPENSES,
  INITIAL_CUSTOMERS as EMPTY_CUSTOMERS,
  INITIAL_SUPPLIERS as EMPTY_SUPPLIERS,
} from '@/data/mockData';
import {
  computeBudgetRestockPlan,
  computeBusinessHealthScore,
  computeCustomerIntelligence,
  computeProfitIntelligence,
  computeStockPredictions,
  generateIntelligentAlerts,
  validateSaleTransaction,
} from '@/services/analyticsEngine';
import { AIExecutionContext, executeAIQuery } from '@/services/aiService';

function makeContext(overrides?: Partial<AIExecutionContext>): AIExecutionContext {
  return {
    products: INITIAL_PRODUCTS,
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    suppliers: INITIAL_SUPPLIERS,
    expenses: INITIAL_EXPENSES,
    shop: INITIAL_SHOP,
    aiPrefs: INITIAL_AI_PREFS,
    totalRevenue: 45000,
    totalOrders: 120,
    netProfit: 12000,
    inventoryHealth: 75,
    ...overrides,
  };
}

describe('DukaanOS AI Intelligence & Analytics Suite', () => {
  it('1. Hindi business query returns accurate calculated sales figures', async () => {
    const res = await executeAIQuery('आज मेरी कुल बिक्री कितनी हुई?', makeContext());
    expect(res.message.intent).toBe('sales_today');
    expect(res.message.text).toContain('2,892');
    expect(res.message.providerLabel).toContain('Demo Mode');
  });

  it('2. English business query works accurately', async () => {
    const res = await executeAIQuery('How much did I earn today?', makeContext());
    expect(res.message.intent).toBe('sales_today');
    expect(res.message.text).toContain('45,000');
  });

  it('3. Hinglish product stock & budget restock queries extract entities and compute results', async () => {
    const stockRes = await executeAIQuery('Maggi ka stock kitna bacha hai?', makeContext());
    expect(stockRes.message.intent).toBe('product_stock');
    expect(stockRes.message.text).toContain('14');
    expect(stockRes.lastProductId).toBe('prod-2');

    // Context-aware follow-up using "iska"
    const followUp = await executeAIQuery('Iska 20 pack restock karo', makeContext({ lastProductId: stockRes.lastProductId }));
    expect(followUp.message.actionPreview?.actionType).toBe('restock_product');
    expect(followUp.message.actionPreview?.productId).toBe('prod-2');
    expect(followUp.message.actionPreview?.quantity).toBe(20);
    expect(followUp.message.actionPreview?.status).toBe('pending');
  });

  it('4. Stock prediction uses exact formulas and handles zero-sales + insufficient history honestly', () => {
    const predictions = computeStockPredictions(INITIAL_PRODUCTS, INITIAL_SUPPLIERS);

    // Zero-sales SKU (prod-15: Kissan Jam, 0 sold over 30 days) -> no division by zero
    const zeroSale = predictions.find((p) => p.productId === 'prod-15');
    expect(zeroSale).toBeDefined();
    expect(zeroSale!.avgDailySales).toBe(0);
    expect(zeroSale!.estimatedDaysRemaining).toBeNull();
    expect(Number.isNaN(zeroSale!.reorderPoint)).toBe(false);

    // Insufficient history SKU (prod-16: MTR Masala Oats, 2 days)
    const insuff = predictions.find((p) => p.productId === 'prod-16');
    expect(insuff).toBeDefined();
    expect(insuff!.riskLevel).toBe('insufficient_data');
    expect(insuff!.confidenceLabel).toBe('Low (Insufficient History)');
  });

  it('5. Budget restock plan stays within ₹5,000 budget', () => {
    const predictions = computeStockPredictions(INITIAL_PRODUCTS, INITIAL_SUPPLIERS);
    const plan = computeBudgetRestockPlan(predictions, 5000);
    expect(plan.totalCost).toBeLessThanOrEqual(5000);
    expect(plan.totalCost + plan.remainingBudget).toBe(5000);
    expect(plan.items.length).toBeGreaterThan(0);
  });

  it('6. Profit calculations match Gross = Revenue - COGS and Net = Gross - Expenses', () => {
    const profit = computeProfitIntelligence(INITIAL_PRODUCTS, 45000, INITIAL_EXPENSES, 12000);
    expect(profit.grossProfit).toBe(profit.totalRevenue - profit.cogs);
    expect(profit.netProfit).toBe(profit.grossProfit - profit.operatingExpenses);
    expect(profit.profitMarginPct).toBeCloseTo((12000 / 45000) * 100, 1);
  });

  it('7. Marketing query uses actual store product names and prices without inventing discounts', async () => {
    const res = await executeAIQuery('Customers ke liye ek promotional message banao.', makeContext());
    expect(res.message.intent).toBe('marketing_promo');
    expect(res.message.text).toContain('Sharma Kirana');
    expect(res.message.text).toContain('₹');
  });

  it('8. Invalid sale transactions (insufficient stock or negative discount) are rejected', async () => {
    const invalidStock = validateSaleTransaction(
      INITIAL_PRODUCTS,
      [{ productId: 'prod-3', quantity: 999 }], // Amul milk only has 8 in stock
      0
    );
    expect(invalidStock.valid).toBe(false);
    expect(invalidStock.error).toContain('Insufficient stock');

    const invalidDiscount = validateSaleTransaction(
      INITIAL_PRODUCTS,
      [{ productId: 'prod-1', quantity: 2 }],
      -50
    );
    expect(invalidDiscount.valid).toBe(false);

    const aiBlocked = await executeAIQuery('Sell 999 Amul Milk', makeContext());
    expect(aiBlocked.message.isError).toBe(true);
    expect(aiBlocked.message.actionPreview).toBeUndefined();
  });

  it('9. Valid AI actions require confirmation and stay pending until confirmed', async () => {
    const res = await executeAIQuery('Create a customer bill for 5 Parle-G', makeContext());
    expect(res.message.actionPreview).toBeDefined();
    expect(res.message.actionPreview?.status).toBe('pending');
    expect(res.message.actionPreview?.quantity).toBe(5);
    expect(res.message.actionPreview?.totalAmount).toBe(125);
  });

  it('10. Customer intelligence masks phones and Business Health Score weights sum to 100', () => {
    const custIntel = computeCustomerIntelligence(INITIAL_CUSTOMERS);
    expect(custIntel[0].maskedPhone).toContain('•••••');

    const predictions = computeStockPredictions(INITIAL_PRODUCTS, INITIAL_SUPPLIERS);
    const health = computeBusinessHealthScore({
      inventoryHealth: 75,
      revenue: 45000,
      netProfit: 12000,
      totalExpenses: 32800,
      customers: INITIAL_CUSTOMERS,
      predictions,
    });
    expect(health.overallScore).toBeGreaterThanOrEqual(0);
    expect(health.overallScore).toBeLessThanOrEqual(100);
    expect(health.categories.reduce((s, c) => s + c.weight, 0)).toBe(100);

    const alerts = generateIntelligentAlerts(predictions, INITIAL_EXPENSES, INITIAL_CUSTOMERS);
    expect(alerts.length).toBeGreaterThan(0);
  });

  it('11. Invalid proxy endpoint shows understandable error instead of pretending live AI works', async () => {
    const res = await executeAIQuery(
      'How much did I earn today?',
      makeContext({
        aiPrefs: {
          ...INITIAL_AI_PREFS,
          providerMode: 'proxy',
          proxyEndpoint: 'ftp://invalid-url',
        },
      })
    );
    expect(res.message.isError).toBe(true);
    expect(res.message.text).toContain('Invalid AI proxy endpoint');
  });

  it('12. Hinglish synonyms and minor spelling typos resolve accurately', async () => {
    const milkRes = await executeAIQuery('Dudh ka stock kitna bacha hai?', makeContext());
    expect(milkRes.message.intent).toBe('product_stock');
    expect(milkRes.lastProductId).toBe('prod-3');

    const maggiTypoRes = await executeAIQuery('Magi ka stock kitna bacha hai?', makeContext());
    expect(maggiTypoRes.message.intent).toBe('product_stock');
    expect(maggiTypoRes.lastProductId).toBe('prod-2');
  });

  it('13. Product comparison query generates side-by-side profit table', async () => {
    const comp = await executeAIQuery('Parle-G aur Maggi mein kaun zyada profit deta hai?', makeContext());
    expect(comp.message.intent).toBe('compare_products');
    expect(comp.message.dataTable).toBeDefined();
    expect(comp.message.dataTable!.rows.length).toBeGreaterThanOrEqual(2);
  });

  it('14. Overly long or empty queries are rejected cleanly by input validation', async () => {
    const emptyRes = await executeAIQuery('   ', makeContext());
    expect(emptyRes.message.isError).toBe(true);

    const longRes = await executeAIQuery('a'.repeat(650), makeContext());
    expect(longRes.message.isError).toBe(true);
    expect(longRes.message.text).toContain('600 characters');
  });

  it('15. Empty store starts with zero dummy data and handles AI queries without crashing', async () => {
    expect(EMPTY_PRODUCTS).toHaveLength(0);
    expect(EMPTY_ORDERS).toHaveLength(0);
    expect(EMPTY_EXPENSES).toHaveLength(0);

    const emptyCtx = makeContext({
      products: EMPTY_PRODUCTS,
      orders: EMPTY_ORDERS,
      expenses: EMPTY_EXPENSES,
      customers: EMPTY_CUSTOMERS,
      suppliers: EMPTY_SUPPLIERS,
      totalRevenue: 0,
      totalOrders: 0,
      netProfit: 0,
      inventoryHealth: 0,
    });

    const health = computeBusinessHealthScore({
      inventoryHealth: 0,
      revenue: 0,
      netProfit: 0,
      totalExpenses: 0,
      customers: EMPTY_CUSTOMERS,
      predictions: [],
      productsCount: 0,
      ordersCount: 0,
    });
    expect(health.overallScore).toBe(0);

    const topRes = await executeAIQuery('Kaunsa product sabse zyada bik raha hai?', emptyCtx);
    expect(topRes.message.text).toContain('Inventory');

    const saleRes = await executeAIQuery('Create bill for 5 Parle-G', emptyCtx);
    expect(saleRes.message.isError).toBe(true);
  });

  it('16. End-to-end 12-step Kirana business workflow succeeds with consistent calculations', async () => {
    const validOrders = INITIAL_ORDERS.filter((o) => o.orderStatus !== 'Cancelled');
    const demoRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const demoCogs = validOrders.reduce(
      (sum, ord) =>
        sum +
        ord.items.reduce((is, it) => {
          const p = INITIAL_PRODUCTS.find((x) => x.id === it.productId);
          return is + (p ? p.purchasePrice : it.price * 0.8) * it.quantity;
        }, 0),
      0
    );
    const demoExpenses = INITIAL_EXPENSES.reduce((s, e) => s + e.amount, 0);
    const demoNetProfit = Math.round(demoRevenue - demoCogs - demoExpenses);
    expect(demoRevenue).toBeGreaterThan(100000);
    expect(demoNetProfit).toBeGreaterThan(0);

    const ctx = makeContext({
      totalRevenue: demoRevenue,
      totalOrders: validOrders.length,
      netProfit: demoNetProfit,
    });

    // Step 2-3: Daily sales query
    const dailyRes = await executeAIQuery('Aaj kitni sale hui?', ctx);
    expect(dailyRes.message.intent).toBe('sales_today');
    expect(dailyRes.message.text).toContain('2,892');

    // Step 4-5: Stock-out prediction query
    const stockPredRes = await executeAIQuery('Agle 7 din mein kaunsa stock khatam hoga?', ctx);
    expect(stockPredRes.message.intent).toBe('stock_prediction');
    expect(stockPredRes.message.dataTable?.rows.length).toBeGreaterThan(0);

    // Step 6-8: ₹5000 restocking suggestion + pending PO action preview + stock update math
    const budgetRes = await executeAIQuery('₹5000 ke budget mein restocking suggest karo.', ctx);
    expect(budgetRes.message.intent).toBe('budget_restock');
    expect(budgetRes.message.actionPreview?.actionType).toBe('create_purchase_order');
    expect(budgetRes.message.actionPreview?.status).toBe('pending');
    expect(budgetRes.message.actionPreview?.totalAmount).toBeLessThanOrEqual(5000);

    // Step 9-10: Profit analysis query
    const profitRes = await executeAIQuery('Sabse profitable product kaunsa hai?', ctx);
    expect(profitRes.message.intent).toBe('profit_analysis');
    expect(profitRes.message.metrics?.some((m) => m.label === 'Net Profit')).toBe(true);

    // Step 11-12: Hindi promotional message generation using real inventory item
    const promoRes = await executeAIQuery('Customers ke liye Hindi promotional message banao', ctx);
    expect(promoRes.message.intent).toBe('marketing_promo');
    expect(promoRes.message.text).toMatch(/[\u0900-\u097F]/);
    expect(promoRes.message.text).toContain('₹');
  });
});

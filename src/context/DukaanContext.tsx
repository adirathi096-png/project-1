import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AuthUserSummary,
  isSupabaseConfigured,
  loadStoreFromSupabase,
  mapSupabaseUser,
  saveStoreToSupabase,
  signOutFromSupabase,
  SUPABASE_STORE_ID,
  supabase,
  upsertUserProfile,
} from '@/lib/supabaseClient';
import {
  AIActionPreview,
  AIPreferences,
  AppNotification,
  AuditLogEntry,
  BusinessPreferences,
  Category,
  ChatMessage,
  ChatThread,
  Customer,
  Expense,
  Invoice,
  NotificationSettings,
  OrderItem,
  PaymentMethod,
  Product,
  PurchaseOrder,
  ReturnRequest,
  SaleOrder,
  ShopSettings,
  StockAdjustment,
  StockStatus,
  Supplier,
  UserProfile,
} from '@/types';
import {
  INITIAL_ADJUSTMENTS,
  INITIAL_AI_PREFS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CHAT_THREADS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_NOTIF_PREFS,
  INITIAL_ORDERS,
  INITIAL_PREFS,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_RETURNS,
  INITIAL_SHOP,
  INITIAL_SUPPLIERS,
  INITIAL_USER,
} from '@/data/mockData';
import {
  INITIAL_ADJUSTMENTS as DEMO_ADJUSTMENTS,
  INITIAL_AI_PREFS as DEMO_AI_PREFS,
  INITIAL_AUDIT_LOGS as DEMO_AUDIT_LOGS,
  INITIAL_CATEGORIES as DEMO_CATEGORIES,
  INITIAL_CHAT_THREADS as DEMO_CHAT_THREADS,
  INITIAL_CUSTOMERS as DEMO_CUSTOMERS,
  INITIAL_EXPENSES as DEMO_EXPENSES,
  INITIAL_INVOICES as DEMO_INVOICES,
  INITIAL_NOTIFICATIONS as DEMO_NOTIFICATIONS,
  INITIAL_NOTIF_PREFS as DEMO_NOTIF_PREFS,
  INITIAL_ORDERS as DEMO_ORDERS,
  INITIAL_PREFS as DEMO_PREFS,
  INITIAL_PRODUCTS as DEMO_PRODUCTS,
  INITIAL_PURCHASE_ORDERS as DEMO_PURCHASE_ORDERS,
  INITIAL_RETURNS as DEMO_RETURNS,
  INITIAL_SHOP as DEMO_SHOP,
  INITIAL_SUPPLIERS as DEMO_SUPPLIERS,
  INITIAL_USER as DEMO_USER,
} from '@/data/testFixtures';
import {
  BusinessHealthScore,
  computeBusinessHealthScore,
  computeCustomerIntelligence,
  computeProfitIntelligence,
  computeSalesAnalysis,
  computeStockPredictions,
  CustomerSegmentProfile,
  generateIntelligentAlerts,
  StockPrediction,
  validateSaleTransaction,
} from '@/services/analyticsEngine';

function computeStatus(stock: number, minStock: number): StockStatus {
  if (stock <= 0) return 'out_of_stock';
  if (stock <= minStock) return 'low_stock';
  return 'in_stock';
}

interface DukaanState {
  products: Product[];
  categories: Category[];
  adjustments: StockAdjustment[];
  orders: SaleOrder[];
  returns: ReturnRequest[];
  invoices: Invoice[];
  customers: Customer[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  expenses: Expense[];
  notifications: AppNotification[];
  chatThreads: ChatThread[];
  auditLogs: AuditLogEntry[];
  user: UserProfile;
  shop: ShopSettings;
  businessPrefs: BusinessPreferences;
  aiPrefs: AIPreferences;
  notifPrefs: NotificationSettings;
  onboardingCompleted: boolean;
}

const STORAGE_KEY = 'dukaanos_store_v4';
const LOCAL_AUTH_KEY = 'dukaanos_local_auth_v1';
const DEMO_MODE_KEY = 'dukaanos_demo_mode_v1';
const LEGACY_KEYS = ['dukaanos_demo_state_v1', 'dukaanos_demo_state_v2', 'dukaanos_user_state_v3'];

export type DashboardDateRange =
  | 'Today (04 Dec 2026)'
  | 'Last 7 Days'
  | 'This Month (Dec 2026)'
  | 'Last 30 Days';

function filterDateStrByRange(isoDate: string, range: DashboardDateRange): boolean {
  const day = isoDate.slice(0, 10);
  if (range === 'Today (04 Dec 2026)') {
    const today = new Date().toISOString().slice(0, 10);
    return day === '2026-12-04' || day === today;
  }
  if (range === 'Last 7 Days') return day >= '2026-11-28';
  if (range === 'This Month (Dec 2026)') return day >= '2026-12-01';
  return true;
}

const DEMO_STATE: DukaanState = {
  products: DEMO_PRODUCTS,
  categories: DEMO_CATEGORIES,
  adjustments: DEMO_ADJUSTMENTS,
  orders: DEMO_ORDERS,
  returns: DEMO_RETURNS,
  invoices: DEMO_INVOICES,
  customers: DEMO_CUSTOMERS,
  suppliers: DEMO_SUPPLIERS,
  purchaseOrders: DEMO_PURCHASE_ORDERS,
  expenses: DEMO_EXPENSES,
  notifications: DEMO_NOTIFICATIONS,
  chatThreads: DEMO_CHAT_THREADS,
  auditLogs: DEMO_AUDIT_LOGS,
  user: DEMO_USER,
  shop: DEMO_SHOP,
  businessPrefs: DEMO_PREFS,
  aiPrefs: DEMO_AI_PREFS,
  notifPrefs: DEMO_NOTIF_PREFS,
  onboardingCompleted: true,
};

const DEFAULT_STATE: DukaanState = {
  products: INITIAL_PRODUCTS,
  categories: INITIAL_CATEGORIES,
  adjustments: INITIAL_ADJUSTMENTS,
  orders: INITIAL_ORDERS,
  returns: INITIAL_RETURNS,
  invoices: INITIAL_INVOICES,
  customers: INITIAL_CUSTOMERS,
  suppliers: INITIAL_SUPPLIERS,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  expenses: INITIAL_EXPENSES,
  notifications: INITIAL_NOTIFICATIONS,
  chatThreads: INITIAL_CHAT_THREADS,
  auditLogs: INITIAL_AUDIT_LOGS,
  user: INITIAL_USER,
  shop: INITIAL_SHOP,
  businessPrefs: INITIAL_PREFS,
  aiPrefs: INITIAL_AI_PREFS,
  notifPrefs: INITIAL_NOTIF_PREFS,
  onboardingCompleted: false,
};

interface DukaanContextValue extends DukaanState {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    netProfit: number;
    inventoryHealth: number;
    inventoryValue: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalExpenses: number;
    pendingReceivables: number;
  };
  analytics: {
    stockPredictions: StockPrediction[];
    salesAnalysis: ReturnType<typeof computeSalesAnalysis>;
    profitIntel: ReturnType<typeof computeProfitIntelligence>;
    customerIntel: CustomerSegmentProfile[];
    healthScore: BusinessHealthScore;
    intelligentAlerts: AppNotification[];
    revenueTrend: { day: string; revenue: number; profit: number; expenses: number }[];
    monthlyFinance: { month: string; revenue: number; cogs: number; expenses: number; netProfit: number }[];
    forecastSeries: { period: string; actual: number | null; forecast: number | null; upper: number | null }[];
  };
  addProduct: (p: Omit<Product, 'id' | 'status' | 'lastUpdated' | 'soldThisMonth'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  archiveProduct: (id: string) => void;
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  adjustStock: (input: { productId: string; type: StockAdjustment['type']; quantity: number; reason: string }) => void;
  createSale: (input: {
    customerId: string;
    items: { productId: string; quantity: number }[];
    discount: number;
    taxRate: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => SaleOrder;
  updateOrderStatus: (orderId: string, status: SaleOrder['orderStatus']) => void;
  createReturn: (input: {
    orderId: string;
    productId?: string;
    productName: string;
    quantity: number;
    refundAmount: number;
    reason: string;
    restoreStock?: boolean;
  }) => void;
  createInvoice: (input: {
    customerId: string;
    items: OrderItem[];
    discount: number;
    taxRate: number;
    paymentMethod: PaymentMethod;
    dueDate: string;
    status: Invoice['status'];
    notes?: string;
  }) => Invoice;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  duplicateInvoice: (id: string) => Invoice | null;
  addCustomer: (c: Omit<Customer, 'id' | 'totalPurchases' | 'ordersCount' | 'lastPurchase' | 'joinedDate'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  addSupplier: (s: Omit<Supplier, 'id'>) => Supplier;
  createPurchaseOrder: (input: {
    supplierId: string;
    expectedDate: string;
    items: { productId: string; quantity: number }[];
  }) => PurchaseOrder;
  receivePurchaseOrder: (poId: string) => void;
  addExpense: (e: Omit<Expense, 'id'>) => Expense;
  updateExpense: (id: string, patch: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  addChatMessage: (threadId: string, msg: ChatMessage, lastProductId?: string) => void;
  createChatThread: (title?: string) => ChatThread;
  clearChatThread: (threadId: string) => void;
  confirmAIAction: (threadId: string | null, preview: AIActionPreview) => { ok: boolean; error?: string };
  cancelAIAction: (threadId: string | null, actionId: string) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  updateShop: (patch: Partial<ShopSettings>) => void;
  updateBusinessPrefs: (patch: Partial<BusinessPreferences>) => void;
  updateAIPrefs: (patch: Partial<AIPreferences>) => void;
  updateNotifPrefs: (patch: Partial<NotificationSettings>) => void;
  completeOnboarding: () => void;
  resetDemoData: () => void;
  supabaseStatus: {
    configured: boolean;
    syncing: boolean;
    lastSyncedAt: string | null;
    error: string | null;
  };
  syncNow: () => Promise<boolean>;
  authUser: AuthUserSummary | null;
  authChecked: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  dateRange: DashboardDateRange;
  setDateRange: (range: DashboardDateRange) => void;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  loginLocal: (email: string, name?: string) => void;
  logout: () => Promise<void>;
}

const DukaanContext = createContext<DukaanContextValue | undefined>(undefined);

export const DukaanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DukaanState>(() => {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          aiPrefs: { ...INITIAL_AI_PREFS, ...(parsed.aiPrefs || {}) },
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_STATE;
  });

  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [localSignedIn, setLocalSignedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_AUTH_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DEMO_MODE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [dateRange, setDateRange] = useState<DashboardDateRange>('Last 30 Days');

  const isAuthenticated = isDemoMode || (isSupabaseConfigured ? Boolean(authUser) : localSignedIn);
  const activeStoreId = authUser?.id || SUPABASE_STORE_ID;

  const [supabaseStatus, setSupabaseStatus] = useState<{
    configured: boolean;
    syncing: boolean;
    lastSyncedAt: string | null;
    error: string | null;
  }>({
    configured: isSupabaseConfigured,
    syncing: false,
    lastSyncedAt: null,
    error: null,
  });

  const remoteHydratedRef = useRef(!isSupabaseConfigured);

  // Track Supabase Auth session (login / signup / logout)
  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setAuthUser(mapSupabaseUser(data.session?.user ?? null));
      setAuthChecked(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setAuthUser(mapSupabaseUser(session?.user ?? null));
      setAuthChecked(true);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Hydrate from Supabase whenever authenticated user resolves (skip in local Demo Mode)
  useEffect(() => {
    if (!isSupabaseConfigured || !authChecked || !authUser || isDemoMode) {
      remoteHydratedRef.current = false;
      return;
    }
    let cancelled = false;
    remoteHydratedRef.current = false;
    setSupabaseStatus((s) => ({ ...s, syncing: true, error: null }));
    loadStoreFromSupabase<Partial<DukaanState>>(authUser.id).then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        setSupabaseStatus((s) => ({ ...s, syncing: false, error }));
      } else if (data && typeof data === 'object') {
        setState((prev) => ({
          ...prev,
          ...data,
          user: {
            ...prev.user,
            ...(data.user || {}),
            email: authUser.email,
          },
          aiPrefs: { ...INITIAL_AI_PREFS, ...(data.aiPrefs || {}) },
        }));
        setSupabaseStatus({
          configured: true,
          syncing: false,
          lastSyncedAt: new Date().toLocaleTimeString('en-IN'),
          error: null,
        });
      } else {
        setState((prev) => {
          const resolvedName =
            (prev.user.name && prev.user.name !== 'Shop Owner' ? prev.user.name : authUser.fullName) ||
            authUser.email.split('@')[0];
          const resolvedShop =
            (prev.shop.shopName && prev.shop.shopName !== 'My Store' ? prev.shop.shopName : authUser.shopName) ||
            'My Store';
          const resolvedInitials =
            resolvedName
              .trim()
              .split(/\s+/)
              .map((s) => s[0]?.toUpperCase())
              .slice(0, 2)
              .join('') || 'SO';
          return {
            ...prev,
            user: {
              ...prev.user,
              email: authUser.email,
              name: resolvedName,
              avatarInitials: resolvedInitials,
            },
            shop: {
              ...prev.shop,
              shopName: resolvedShop,
            },
          };
        });
        setSupabaseStatus((s) => ({ ...s, syncing: false, error: null }));
      }
      remoteHydratedRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, [authChecked, authUser?.id, isDemoMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    if (!isSupabaseConfigured || !authUser || isDemoMode || !remoteHydratedRef.current) return;
    const timer = setTimeout(() => {
      setSupabaseStatus((s) => ({ ...s, syncing: true }));
      saveStoreToSupabase(state, activeStoreId, {
        ownerId: authUser.id,
        shopName: state.shop.shopName,
      }).then(({ ok, error }) => {
        setSupabaseStatus({
          configured: true,
          syncing: false,
          lastSyncedAt: ok ? new Date().toLocaleTimeString('en-IN') : null,
          error,
        });
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [state, activeStoreId, authUser]);

  const syncNow = async () => {
    if (!isSupabaseConfigured) return false;
    setSupabaseStatus((s) => ({ ...s, syncing: true, error: null }));
    const res = await saveStoreToSupabase(state, activeStoreId, {
      ownerId: authUser?.id ?? null,
      shopName: state.shop.shopName,
    });
    setSupabaseStatus({
      configured: true,
      syncing: false,
      lastSyncedAt: res.ok ? new Date().toLocaleTimeString('en-IN') : null,
      error: res.error,
    });
    return res.ok;
  };

  const enterDemoMode = () => {
    try {
      localStorage.setItem(DEMO_MODE_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_STATE));
    } catch {
      // ignore
    }
    setIsDemoMode(true);
    setState(DEMO_STATE);
  };

  const exitDemoMode = () => {
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsDemoMode(false);
    setState(DEFAULT_STATE);
  };

  const loginLocal = (email: string, name?: string) => {
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
      localStorage.setItem(LOCAL_AUTH_KEY, '1');
    } catch {
      // ignore
    }
    setIsDemoMode(false);
    setLocalSignedIn(true);
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        email: email.trim(),
        ...(name ? { name: name.trim() } : {}),
      },
    }));
  };

  const logout = async () => {
    await signOutFromSupabase();
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
      localStorage.removeItem(LOCAL_AUTH_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsDemoMode(false);
    setLocalSignedIn(false);
    setAuthUser(null);
    setState(DEFAULT_STATE);
  };

  const kpis = useMemo(() => {
    const activeProducts = state.products.filter((p) => !p.archived);
    const lowStockCount = activeProducts.filter((p) => p.status === 'low_stock').length;
    const outOfStockCount = activeProducts.filter((p) => p.status === 'out_of_stock').length;
    const healthyCount = activeProducts.filter((p) => p.status === 'in_stock').length;
    const inventoryHealth =
      activeProducts.length > 0 ? Math.round((healthyCount / activeProducts.length) * 100) : 0;
    const inventoryValue = activeProducts.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0);

    const validOrders = state.orders.filter(
      (o) => o.orderStatus !== 'Cancelled' && filterDateStrByRange(o.date, dateRange)
    );
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const totalOrders = validOrders.length;

    const cogs = validOrders.reduce((orderSum, ord) => {
      const itemsCost = ord.items.reduce((itemSum, item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        const unitCost = prod ? prod.purchasePrice : item.price * 0.8;
        return itemSum + unitCost * item.quantity;
      }, 0);
      return orderSum + itemsCost;
    }, 0);

    const scopedExpenses = state.expenses.filter((e) => filterDateStrByRange(e.date, dateRange));
    const totalExpenses = scopedExpenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = Math.round(totalRevenue - cogs - totalExpenses);
    const pendingReceivables = state.customers.reduce((s, c) => s + c.outstandingBalance, 0);

    return {
      totalRevenue,
      totalOrders,
      netProfit,
      inventoryHealth,
      inventoryValue,
      lowStockCount,
      outOfStockCount,
      totalExpenses,
      pendingReceivables,
    };
  }, [state.products, state.orders, state.expenses, state.customers, dateRange]);

  const analytics = useMemo(() => {
    // Build dynamic trend series strictly from user-entered orders & expenses filtered by global dateRange
    const validOrders = state.orders.filter(
      (o) => o.orderStatus !== 'Cancelled' && filterDateStrByRange(o.date, dateRange)
    );
    const scopedExpenses = state.expenses.filter((e) => filterDateStrByRange(e.date, dateRange));
    const dayMap = new Map<string, { revenue: number; profit: number; expenses: number }>();

    for (const ord of [...validOrders].reverse()) {
      const dayKey = ord.date.slice(0, 10);
      const ordCost = ord.items.reduce((s, item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        return s + (prod ? prod.purchasePrice : item.price * 0.8) * item.quantity;
      }, 0);
      const curr = dayMap.get(dayKey) ?? { revenue: 0, profit: 0, expenses: 0 };
      curr.revenue += ord.total;
      curr.profit += Math.round(ord.total - ordCost);
      dayMap.set(dayKey, curr);
    }

    for (const exp of scopedExpenses) {
      const dayKey = exp.date.slice(0, 10);
      const curr = dayMap.get(dayKey) ?? { revenue: 0, profit: 0, expenses: 0 };
      curr.expenses += exp.amount;
      curr.profit -= exp.amount;
      dayMap.set(dayKey, curr);
    }

    const revenueTrend = Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, val]) => ({ day: day.slice(5), ...val }));

    const monthMap = new Map<string, { revenue: number; cogs: number; expenses: number; netProfit: number }>();
    for (const ord of validOrders) {
      const monthKey = ord.date.slice(0, 7);
      const ordCost = ord.items.reduce((s, item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        return s + (prod ? prod.purchasePrice : item.price * 0.8) * item.quantity;
      }, 0);
      const curr = monthMap.get(monthKey) ?? { revenue: 0, cogs: 0, expenses: 0, netProfit: 0 };
      curr.revenue += ord.total;
      curr.cogs += Math.round(ordCost);
      curr.netProfit = curr.revenue - curr.cogs - curr.expenses;
      monthMap.set(monthKey, curr);
    }
    for (const exp of state.expenses) {
      const monthKey = exp.date.slice(0, 7);
      const curr = monthMap.get(monthKey) ?? { revenue: 0, cogs: 0, expenses: 0, netProfit: 0 };
      curr.expenses += exp.amount;
      curr.netProfit = curr.revenue - curr.cogs - curr.expenses;
      monthMap.set(monthKey, curr);
    }
    const monthlyFinance = Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, val]) => ({ month, ...val }));

    const forecastSeries: { period: string; actual: number | null; forecast: number | null; upper: number | null }[] =
      revenueTrend.map((d) => ({
        period: d.day,
        actual: d.revenue,
        forecast: null,
        upper: null,
      }));
    if (revenueTrend.length >= 2) {
      const avgDaily = Math.round(revenueTrend.reduce((s, d) => s + d.revenue, 0) / revenueTrend.length);
      forecastSeries.push(
        { period: 'Next +1d (Est)', actual: null, forecast: Math.round(avgDaily * 1.05), upper: Math.round(avgDaily * 1.2) },
        { period: 'Next +2d (Est)', actual: null, forecast: Math.round(avgDaily * 1.08), upper: Math.round(avgDaily * 1.25) }
      );
    }

    const stockPredictions = computeStockPredictions(state.products, state.suppliers);
    const salesAnalysis = computeSalesAnalysis(state.products, state.orders, revenueTrend);
    const profitIntel = computeProfitIntelligence(
      state.products,
      kpis.totalRevenue,
      scopedExpenses,
      kpis.netProfit
    );
    const customerIntel = computeCustomerIntelligence(state.customers);
    const healthScore = computeBusinessHealthScore({
      inventoryHealth: kpis.inventoryHealth,
      revenue: kpis.totalRevenue,
      netProfit: kpis.netProfit,
      totalExpenses: kpis.totalExpenses,
      customers: state.customers,
      predictions: stockPredictions,
      productsCount: state.products.filter((p) => !p.archived).length,
      ordersCount: kpis.totalOrders,
    });
    const intelligentAlerts = generateIntelligentAlerts(stockPredictions, scopedExpenses, state.customers);
    return {
      stockPredictions,
      salesAnalysis,
      profitIntel,
      customerIntel,
      healthScore,
      intelligentAlerts,
      revenueTrend,
      monthlyFinance,
      forecastSeries,
    };
  }, [state.products, state.suppliers, state.orders, state.expenses, state.customers, kpis, dateRange]);

  const addAuditLog: DukaanContextValue['addAuditLog'] = (entry) => {
    const next: AuditLogEntry = {
      ...entry,
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, auditLogs: [next, ...prev.auditLogs].slice(0, 50) }));
  };

  const addProduct: DukaanContextValue['addProduct'] = (input) => {
    if (!input.name.trim() || input.sellingPrice <= 0 || input.purchasePrice < 0 || input.stock < 0) {
      throw new Error('Invalid product details: name, positive selling price, and non-negative stock are required.');
    }
    const newProd: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      lastUpdated: new Date().toISOString(),
      soldThisMonth: 0,
      salesHistoryDays: input.salesHistoryDays ?? 1,
      supplierLeadTimeDays: input.supplierLeadTimeDays ?? 2,
      safetyStock: input.safetyStock ?? Math.max(4, Math.round(input.minStock * 0.5)),
      status: computeStatus(input.stock, input.minStock),
    };
    setState((prev) => ({
      ...prev,
      products: [newProd, ...prev.products],
    }));
    return newProd;
  };

  const updateProduct: DukaanContextValue['updateProduct'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== id) return p;
        const nextStock = patch.stock !== undefined ? Math.max(0, patch.stock) : p.stock;
        const nextMin = patch.minStock !== undefined ? Math.max(0, patch.minStock) : p.minStock;
        return {
          ...p,
          ...patch,
          stock: nextStock,
          minStock: nextMin,
          status: computeStatus(nextStock, nextMin),
          lastUpdated: new Date().toISOString(),
        };
      }),
    }));
  };

  const archiveProduct: DukaanContextValue['archiveProduct'] = (id) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, archived: true } : p)),
    }));
  };

  const addCategory: DukaanContextValue['addCategory'] = (cat) => {
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, { ...cat, id: `cat-${Date.now()}` }],
    }));
  };

  const updateCategory: DukaanContextValue['updateCategory'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteCategory: DukaanContextValue['deleteCategory'] = (id) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
  };

  const adjustStock: DukaanContextValue['adjustStock'] = ({ productId, type, quantity, reason }) => {
    if (quantity <= 0) {
      throw new Error('Adjustment quantity must be greater than zero.');
    }
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      if (!target) return prev;
      const delta = type === 'add' ? quantity : -quantity;
      const nextStock = Math.max(0, target.stock + delta);
      const adj: StockAdjustment = {
        id: `adj-${Date.now()}`,
        productId,
        productName: target.name,
        type,
        quantity,
        reason,
        date: new Date().toISOString(),
        performedBy: prev.user.name,
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, stock: nextStock, status: computeStatus(nextStock, p.minStock), lastUpdated: new Date().toISOString() }
            : p
        ),
        adjustments: [adj, ...prev.adjustments],
      };
    });
  };

  const createSale: DukaanContextValue['createSale'] = (input) => {
    const check = validateSaleTransaction(state.products, input.items, input.discount);
    if (!check.valid) {
      throw new Error(check.error || 'Invalid sale transaction.');
    }

    const customer = state.customers.find((c) => c.id === input.customerId) ?? {
      id: 'walkin',
      name: 'Walk-in Customer',
    };
    const items: OrderItem[] = input.items
      .map((item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          quantity: item.quantity,
          price: prod.sellingPrice,
          total: prod.sellingPrice * item.quantity,
        };
      })
      .filter((x): x is OrderItem => Boolean(x));

    const subtotal = items.reduce((s, i) => s + i.total, 0);
    const taxable = Math.max(0, subtotal - input.discount);
    const tax = Math.round((taxable * input.taxRate) / 100);
    const total = taxable + tax;

    const newOrder: SaleOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${1001 + state.orders.length}`,
      customerId: customer.id,
      customerName: customer.name,
      date: new Date().toISOString(),
      items,
      subtotal,
      discount: input.discount,
      tax,
      total,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'Udhaar / Credit' ? 'Pending' : 'Paid',
      orderStatus: 'Completed',
      notes: input.notes,
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const sold = items.find((i) => i.productId === p.id);
        if (!sold) return p;
        const nextStock = Math.max(0, p.stock - sold.quantity);
        return {
          ...p,
          stock: nextStock,
          soldThisMonth: p.soldThisMonth + sold.quantity,
          status: computeStatus(nextStock, p.minStock),
          lastUpdated: new Date().toISOString(),
        };
      });

      const updatedCustomers = prev.customers.map((c) => {
        if (c.id !== customer.id) return c;
        return {
          ...c,
          totalPurchases: c.totalPurchases + total,
          ordersCount: c.ordersCount + 1,
          lastPurchase: new Date().toISOString().slice(0, 10),
          outstandingBalance:
            input.paymentMethod === 'Udhaar / Credit' ? c.outstandingBalance + total : c.outstandingBalance,
        };
      });

      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        type: 'new_sale',
        title: `New Sale ${newOrder.orderNumber} (₹${total})`,
        message: `${customer.name} • ${items.length} item(s) via ${input.paymentMethod}.`,
        timestamp: 'Just now',
        read: false,
        link: `/app/sales/${newOrder.id}`,
      };

      return {
        ...prev,
        products: updatedProducts,
        customers: updatedCustomers,
        orders: [newOrder, ...prev.orders],
        notifications: [notif, ...prev.notifications],
      };
    });

    return newOrder;
  };

  const updateOrderStatus: DukaanContextValue['updateOrderStatus'] = (orderId, orderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus,
              paymentStatus: orderStatus === 'Cancelled' ? 'Refunded' : o.paymentStatus,
            }
          : o
      ),
    }));
  };

  const createReturn: DukaanContextValue['createReturn'] = (input) => {
    if (input.quantity <= 0) {
      throw new Error('Return quantity must be positive.');
    }
    const order = state.orders.find((o) => o.id === input.orderId);
    const matchedProd =
      state.products.find((p) => p.id === input.productId) ||
      state.products.find((p) => p.name === input.productName);

    const ret: ReturnRequest = {
      id: `ret-${Date.now()}`,
      returnNumber: `RET-${101 + state.returns.length}`,
      orderId: input.orderId,
      orderNumber: order?.orderNumber ?? 'N/A',
      customerName: order?.customerName ?? 'Walk-in Customer',
      productId: matchedProd?.id,
      productName: input.productName,
      quantity: input.quantity,
      refundAmount: input.refundAmount,
      reason: input.reason,
      restoreStock: input.restoreStock ?? true,
      status: 'Approved',
      date: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => {
      let nextProducts = prev.products;
      let nextAdjs = prev.adjustments;
      if ((input.restoreStock ?? true) && matchedProd) {
        nextProducts = prev.products.map((p) => {
          if (p.id !== matchedProd.id) return p;
          const nextStock = p.stock + input.quantity;
          return {
            ...p,
            stock: nextStock,
            status: computeStatus(nextStock, p.minStock),
            lastUpdated: new Date().toISOString(),
          };
        });
        nextAdjs = [
          {
            id: `adj-ret-${Date.now()}`,
            productId: matchedProd.id,
            productName: matchedProd.name,
            type: 'add',
            quantity: input.quantity,
            reason: `Stock restored from Return ${ret.returnNumber}`,
            date: new Date().toISOString(),
            performedBy: prev.user.name,
          },
          ...prev.adjustments,
        ];
      }

      return {
        ...prev,
        products: nextProducts,
        adjustments: nextAdjs,
        returns: [ret, ...prev.returns],
      };
    });
  };

  const createInvoice: DukaanContextValue['createInvoice'] = (input) => {
    const customer = state.customers.find((c) => c.id === input.customerId);
    const subtotal = input.items.reduce((s, i) => s + i.total, 0);
    const taxable = Math.max(0, subtotal - input.discount);
    const taxAmount = Math.round(((taxable * input.taxRate) / 100) * 100) / 100;
    const total = Math.round((taxable + taxAmount) * 100) / 100;

    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `${state.businessPrefs.invoicePrefix}-${101 + state.invoices.length}`,
      customerId: input.customerId,
      customerName: customer?.name ?? 'Walk-in Customer',
      customerPhone: customer?.phone ?? '+91 98000 00000',
      customerAddress: customer?.address ?? 'Local Counter Sale',
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: input.dueDate,
      items: input.items,
      subtotal,
      discount: input.discount,
      taxRate: input.taxRate,
      taxAmount,
      total,
      paymentMethod: input.paymentMethod,
      status: input.status,
      notes: input.notes,
    };

    setState((prev) => ({
      ...prev,
      invoices: [inv, ...prev.invoices],
    }));
    return inv;
  };

  const updateInvoice: DukaanContextValue['updateInvoice'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv)),
    }));
  };

  const duplicateInvoice: DukaanContextValue['duplicateInvoice'] = (id) => {
    const orig = state.invoices.find((i) => i.id === id);
    if (!orig) return null;
    const copy: Invoice = {
      ...orig,
      id: `inv-${Date.now()}`,
      invoiceNumber: `${state.businessPrefs.invoicePrefix}-${101 + state.invoices.length}`,
      issueDate: new Date().toISOString().slice(0, 10),
      status: 'Draft',
    };
    setState((prev) => ({ ...prev, invoices: [copy, ...prev.invoices] }));
    return copy;
  };

  const addCustomer: DukaanContextValue['addCustomer'] = (c) => {
    if (!c.name.trim()) throw new Error('Customer name is required.');
    const next: Customer = {
      ...c,
      id: `cust-${Date.now()}`,
      totalPurchases: 0,
      ordersCount: 0,
      lastPurchase: new Date().toISOString().slice(0, 10),
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, customers: [next, ...prev.customers] }));
    return next;
  };

  const updateCustomer: DukaanContextValue['updateCustomer'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const addSupplier: DukaanContextValue['addSupplier'] = (s) => {
    const next: Supplier = { ...s, id: `sup-${Date.now()}` };
    setState((prev) => ({ ...prev, suppliers: [next, ...prev.suppliers] }));
    return next;
  };

  const createPurchaseOrder: DukaanContextValue['createPurchaseOrder'] = (input) => {
    if (!input.items.length) throw new Error('Purchase order needs at least one item.');
    const sup = state.suppliers.find((s) => s.id === input.supplierId) ?? state.suppliers[0];
    const items = input.items
      .map((item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod || item.quantity <= 0) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          quantity: item.quantity,
          purchasePrice: prod.purchasePrice,
          total: prod.purchasePrice * item.quantity,
        };
      })
      .filter((x): x is PurchaseOrder['items'][number] => Boolean(x));

    if (!items.length) throw new Error('No valid products selected for Purchase Order.');

    const total = items.reduce((s, i) => s + i.total, 0);
    const po: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${101 + state.purchaseOrders.length}`,
      supplierId: sup?.id ?? input.supplierId,
      supplierName: sup?.name ?? 'Wholesale Supplier',
      date: new Date().toISOString().slice(0, 10),
      expectedDate: input.expectedDate,
      items,
      total,
      status: 'Ordered',
    };
    setState((prev) => ({ ...prev, purchaseOrders: [po, ...prev.purchaseOrders] }));
    return po;
  };

  const receivePurchaseOrder: DukaanContextValue['receivePurchaseOrder'] = (poId) => {
    setState((prev) => {
      const po = prev.purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === 'Received') return prev;
      const updatedProducts = prev.products.map((prod) => {
        const item = po.items.find((i) => i.productId === prod.id);
        if (!item) return prod;
        const nextStock = prod.stock + item.quantity;
        return {
          ...prod,
          stock: nextStock,
          status: computeStatus(nextStock, prod.minStock),
          lastUpdated: new Date().toISOString(),
        };
      });
      const newAdjs: StockAdjustment[] = po.items.map((item, idx) => ({
        id: `adj-${Date.now()}-${idx}`,
        productId: item.productId,
        productName: item.productName,
        type: 'add',
        quantity: item.quantity,
        reason: `Received ${po.poNumber} from ${po.supplierName}`,
        date: new Date().toISOString(),
        performedBy: prev.user.name,
      }));
      return {
        ...prev,
        products: updatedProducts,
        adjustments: [...newAdjs, ...prev.adjustments],
        purchaseOrders: prev.purchaseOrders.map((p) => (p.id === poId ? { ...p, status: 'Received' } : p)),
      };
    });
  };

  const addExpense: DukaanContextValue['addExpense'] = (e) => {
    if (!e.title.trim() || e.amount <= 0) {
      throw new Error('Expense title and positive amount are required.');
    }
    const next: Expense = { ...e, id: `exp-${Date.now()}` };
    setState((prev) => ({ ...prev, expenses: [next, ...prev.expenses] }));
    return next;
  };

  const updateExpense: DukaanContextValue['updateExpense'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const deleteExpense: DukaanContextValue['deleteExpense'] = (id) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const markNotificationRead: DukaanContextValue['markNotificationRead'] = (id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const clearNotifications = () => {
    setState((prev) => ({ ...prev, notifications: [] }));
  };

  const addChatMessage: DukaanContextValue['addChatMessage'] = (threadId, msg, lastProductId) => {
    setState((prev) => ({
      ...prev,
      chatThreads: prev.chatThreads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: 'Just now',
              preview: msg.text.slice(0, 68),
              lastProductId: lastProductId ?? t.lastProductId,
              messages: [...t.messages, msg],
            }
          : t
      ),
    }));
  };

  const createChatThread: DukaanContextValue['createChatThread'] = (title) => {
    const t: ChatThread = {
      id: `thread-${Date.now()}`,
      title: title || 'New Business Query',
      updatedAt: 'Just now',
      preview: 'Ask about sales, stockouts, profits, or marketing...',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'ai',
          text: 'Namaste! Main DukaanOS AI hoon. Aap apni dukaan ke products, sales, stock ya profit ke baare mein kuch bhi poochh sakte hain.',
          timestamp: 'Just now',
          providerLabel: 'Deterministic Business Engine',
          followUps: ['Aaj meri total sale kitni hui?', 'Kaunsa product sabse zyada bik raha hai?'],
        },
      ],
    };
    setState((prev) => ({ ...prev, chatThreads: [t, ...prev.chatThreads] }));
    return t;
  };

  const clearChatThread: DukaanContextValue['clearChatThread'] = (threadId) => {
    setState((prev) => ({
      ...prev,
      chatThreads: prev.chatThreads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: 'Just now',
              preview: 'Conversation cleared',
              lastProductId: undefined,
              messages: [
                {
                  id: `m-reset-${Date.now()}`,
                  sender: 'ai',
                  text: 'Conversation cleared. Ask any sales, inventory, profit, or billing question to begin.',
                  timestamp: 'Just now',
                  providerLabel: 'Demo Mode • Deterministic Engine',
                },
              ],
            }
          : t
      ),
    }));
  };

  const confirmAIAction: DukaanContextValue['confirmAIAction'] = (threadId, preview) => {
    const updatePreviewStatus = (status: AIActionPreview['status'], errorMessage?: string) => {
      if (!threadId) return;
      setState((prev) => ({
        ...prev,
        chatThreads: prev.chatThreads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.actionPreview?.id === preview.id
                    ? { ...m, actionPreview: { ...m.actionPreview, status, errorMessage } }
                    : m
                ),
              }
            : t
        ),
      }));
    };

    try {
      if (preview.actionType === 'record_sale') {
        if (!preview.productId || !preview.quantity) throw new Error('Missing product or quantity.');
        const ord = createSale({
          customerId: preview.customerId || state.customers[0]?.id || 'cust-1',
          items: [{ productId: preview.productId, quantity: preview.quantity }],
          discount: 0,
          taxRate: 0,
          paymentMethod: 'UPI',
          notes: 'Recorded via DukaanOS AI Assistant',
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Record Sale',
          details: `${ord.orderNumber}: ${preview.quantity} × ${preview.productName} (₹${ord.total})`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'restock_product') {
        if (!preview.productId || !preview.quantity) throw new Error('Missing product or quantity.');
        adjustStock({
          productId: preview.productId,
          type: 'add',
          quantity: preview.quantity,
          reason: 'AI-assisted restock confirmation',
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Restock Product',
          details: `Added +${preview.quantity} units to ${preview.productName}`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'create_invoice') {
        const prod = state.products.find((p) => p.id === preview.productId);
        if (!prod || !preview.quantity || preview.quantity <= 0) throw new Error('Invalid product or quantity.');
        const inv = createInvoice({
          customerId: preview.customerId || state.customers[0]?.id || 'cust-1',
          items: [
            {
              productId: prod.id,
              productName: prod.name,
              quantity: preview.quantity,
              price: prod.sellingPrice,
              total: prod.sellingPrice * preview.quantity,
            },
          ],
          discount: 0,
          taxRate: state.businessPrefs.gstEnabled ? state.businessPrefs.defaultTaxRate : 0,
          paymentMethod: 'UPI',
          dueDate: new Date().toISOString().slice(0, 10),
          status: 'Paid',
          notes: 'Generated via DukaanOS AI Assistant',
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Generate Invoice',
          details: `${inv.invoiceNumber} for ${inv.customerName} (₹${inv.total})`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'add_expense') {
        const exp = addExpense({
          title: preview.expenseTitle || 'AI Logged Expense',
          category: preview.expenseCategory || 'Miscellaneous',
          amount: preview.totalAmount || 0,
          date: new Date().toISOString().slice(0, 10),
          paymentMethod: 'UPI',
          notes: 'Logged via DukaanOS AI Assistant',
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Add Expense',
          details: `${exp.title} — ₹${exp.amount} (${exp.category})`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'add_product') {
        const created = addProduct({
          name: preview.productName || 'New Retail Item',
          sku: `SKU-AI-${Math.floor(100 + Math.random() * 899)}`,
          barcode: `890${Math.floor(1000000000 + Math.random() * 8999999999)}`,
          description: 'Added via DukaanOS AI Assistant',
          category: preview.category || 'Biscuits & Snacks',
          unit: 'pack',
          purchasePrice: preview.purchasePrice || 40,
          sellingPrice: preview.sellingPrice || 50,
          stock: preview.quantity || 20,
          minStock: 10,
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Add Product',
          details: `${created.name} (₹${created.sellingPrice}, Stock: ${created.stock})`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'create_customer') {
        const cust = addCustomer({
          name: preview.customerName || 'New Customer',
          phone: preview.customerPhone || '+91 98000 12345',
          email: '',
          address: 'Local Neighbourhood',
          outstandingBalance: 0,
          notes: 'Created via DukaanOS AI Assistant',
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Create Customer',
          details: `${cust.name} (${cust.phone})`,
          status: 'Confirmed',
        });
      } else if (preview.actionType === 'create_purchase_order') {
        if (!preview.productId || !preview.quantity) throw new Error('Missing product or quantity for PO.');
        const po = createPurchaseOrder({
          supplierId: preview.supplierId || state.suppliers[0]?.id || 'sup-1',
          expectedDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
          items: [{ productId: preview.productId, quantity: preview.quantity }],
        });
        addAuditLog({
          actor: 'AI Assistant',
          action: 'Create Purchase Order',
          details: `${po.poNumber} to ${po.supplierName} (₹${po.total})`,
          status: 'Confirmed',
        });
      } else {
        throw new Error('Action is not in the allowlist.');
      }

      updatePreviewStatus('confirmed');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Action execution failed.';
      updatePreviewStatus('failed', msg);
      addAuditLog({
        actor: 'AI Assistant',
        action: preview.title,
        details: msg,
        status: 'Rejected',
      });
      return { ok: false, error: msg };
    }
  };

  const cancelAIAction: DukaanContextValue['cancelAIAction'] = (threadId, actionId) => {
    addAuditLog({
      actor: 'AI Assistant',
      action: 'Action Cancelled',
      details: `User cancelled action ${actionId}`,
      status: 'Cancelled',
    });
    if (!threadId) return;
    setState((prev) => ({
      ...prev,
      chatThreads: prev.chatThreads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.actionPreview?.id === actionId
                  ? { ...m, actionPreview: { ...m.actionPreview, status: 'cancelled' } }
                  : m
              ),
            }
          : t
      ),
    }));
  };

  const updateUser = (patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextUser = { ...prev.user, ...patch };
      if (authUser) {
        void upsertUserProfile({
          id: authUser.id,
          email: nextUser.email || authUser.email,
          fullName: nextUser.name,
          phone: nextUser.phone,
          role: nextUser.role,
          avatarInitials: nextUser.avatarInitials,
        });
      }
      return { ...prev, user: nextUser };
    });
  };
  const updateShop = (patch: Partial<ShopSettings>) => {
    setState((prev) => {
      const nextShop = { ...prev.shop, ...patch };
      if (authUser) {
        void upsertUserProfile({
          id: authUser.id,
          email: prev.user.email || authUser.email,
          shopName: nextShop.shopName,
        });
      }
      return { ...prev, shop: nextShop };
    });
  };
  const updateBusinessPrefs = (patch: Partial<BusinessPreferences>) =>
    setState((prev) => ({ ...prev, businessPrefs: { ...prev.businessPrefs, ...patch } }));
  const updateAIPrefs = (patch: Partial<AIPreferences>) =>
    setState((prev) => ({ ...prev, aiPrefs: { ...prev.aiPrefs, ...patch } }));
  const updateNotifPrefs = (patch: Partial<NotificationSettings>) =>
    setState((prev) => ({ ...prev, notifPrefs: { ...prev.notifPrefs, ...patch } }));
  const completeOnboarding = () => setState((prev) => ({ ...prev, onboardingCompleted: true }));
  const resetDemoData = () => {
    if (isDemoMode) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_STATE));
      setState(DEMO_STATE);
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return (
    <DukaanContext.Provider
      value={{
        ...state,
        kpis,
        analytics,
        addProduct,
        updateProduct,
        archiveProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        adjustStock,
        createSale,
        updateOrderStatus,
        createReturn,
        createInvoice,
        updateInvoice,
        duplicateInvoice,
        addCustomer,
        updateCustomer,
        addSupplier,
        createPurchaseOrder,
        receivePurchaseOrder,
        addExpense,
        updateExpense,
        deleteExpense,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        addChatMessage,
        createChatThread,
        clearChatThread,
        confirmAIAction,
        cancelAIAction,
        addAuditLog,
        updateUser,
        updateShop,
        updateBusinessPrefs,
        updateAIPrefs,
        updateNotifPrefs,
        completeOnboarding,
        resetDemoData,
        supabaseStatus,
        syncNow,
        authUser,
        authChecked,
        isAuthenticated,
        isDemoMode,
        dateRange,
        setDateRange,
        enterDemoMode,
        exitDemoMode,
        loginLocal,
        logout,
      }}
    >
      {children}
    </DukaanContext.Provider>
  );
};

export function useDukaan() {
  const ctx = useContext(DukaanContext);
  if (!ctx) throw new Error('useDukaan must be used within DukaanProvider');
  return ctx;
}

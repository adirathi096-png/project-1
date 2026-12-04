import {
  AIPreferences,
  AppNotification,
  AuditLogEntry,
  BusinessPreferences,
  Category,
  ChatThread,
  Customer,
  Expense,
  Invoice,
  NotificationSettings,
  Product,
  PurchaseOrder,
  ReturnRequest,
  SaleOrder,
  ShopSettings,
  StockAdjustment,
  Supplier,
  UserProfile,
} from '@/types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Biscuits & Snacks', description: 'Biscuits, namkeen, chips and tea-time snacks', color: '#059669' },
  { id: 'cat-2', name: 'Dairy & Bakery', description: 'Fresh milk, bread, butter, paneer and curd', color: '#0284C7' },
  { id: 'cat-3', name: 'Staples & Grains', description: 'Atta, rice, dal, salt, sugar and cooking oils', color: '#D97706' },
  { id: 'cat-4', name: 'Beverages', description: 'Soft drinks, juices, tea and coffee', color: '#7C3AED' },
  { id: 'cat-5', name: 'Instant Food', description: 'Noodles, pasta, ready-to-eat meals and sauces', color: '#DC2626' },
  { id: 'cat-6', name: 'Home & Personal Care', description: 'Detergents, toothpaste, soaps and cleaners', color: '#0D9488' },
];

export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_ADJUSTMENTS: StockAdjustment[] = [];
export const INITIAL_CUSTOMERS: Customer[] = [];
export const INITIAL_SUPPLIERS: Supplier[] = [];
export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [];
export const INITIAL_ORDERS: SaleOrder[] = [];
export const INITIAL_RETURNS: ReturnRequest[] = [];
export const INITIAL_INVOICES: Invoice[] = [];
export const INITIAL_EXPENSES: Expense[] = [];
export const INITIAL_NOTIFICATIONS: AppNotification[] = [];
export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-1',
    title: 'Store AI Assistant',
    updatedAt: 'Ready',
    preview: 'Add your products or sales, then ask me anything about your store.',
    messages: [
      {
        id: 'm-welcome',
        sender: 'ai',
        text: 'Namaste! Main aapka DukaanOS AI Assistant hoon. Abhi aapka store clean slate par hai — Inventory mein products add karein ya Create Sale se billing start karein, phir aap sales, stock prediction, profit aur marketing ke sawaal poochh sakte hain.',
        timestamp: 'Ready',
        providerLabel: 'Deterministic Business Engine',
      },
    ],
  },
];

export const REVENUE_TREND_DATA: { day: string; revenue: number; profit: number; expenses: number }[] = [];
export const MONTHLY_FINANCE_DATA: { month: string; revenue: number; cogs: number; expenses: number; netProfit: number }[] = [];
export const FORECAST_SERIES_DATA: {
  period: string;
  actual: number | null;
  forecast: number | null;
  lower: number | null;
  upper: number | null;
}[] = [];

export const INITIAL_USER: UserProfile = {
  name: 'Shop Owner',
  email: 'owner@mydukaan.in',
  phone: '',
  role: 'Owner',
  avatarInitials: 'SO',
};

export const INITIAL_SHOP: ShopSettings = {
  shopName: 'My Store',
  businessType: 'Kirana & Grocery Retail',
  gstNumber: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  email: '',
};

export const INITIAL_PREFS: BusinessPreferences = {
  currency: 'INR',
  timezone: 'Asia/Kolkata (IST, UTC+5:30)',
  language: 'Hinglish',
  gstEnabled: true,
  defaultTaxRate: 5,
  invoicePrefix: 'INV-2026',
};

export const INITIAL_AI_PREFS: AIPreferences = {
  responseLanguage: 'Hinglish',
  responseStyle: 'Friendly',
  voiceEnabled: true,
  requireActionConfirmation: true,
  providerMode: 'demo',
  proxyEndpoint: '',
  modelName: 'dukaanos-deterministic-v2',
  timeoutMs: 8000,
};

export const INITIAL_NOTIF_PREFS: NotificationSettings = {
  emailLowStock: true,
  emailDailySummary: true,
  inAppSales: true,
  inAppPayments: true,
  inAppLowStock: true,
  inAppInsights: true,
};

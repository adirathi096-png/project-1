export type ThemeMode = 'light' | 'dark' | 'system';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  category: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  lastUpdated: string;
  soldThisMonth: number;
  /** Number of days of historical sales tracked (e.g., 30 days, or < 5 days for newly added items) */
  salesHistoryDays?: number;
  /** Average supplier delivery lead time in days */
  supplierLeadTimeDays?: number;
  /** Safety stock buffer units */
  safetyStock?: number;
  preferredSupplierId?: string;
  status: StockStatus;
  archived?: boolean;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  type: 'add' | 'remove' | 'damage' | 'audit';
  quantity: number;
  reason: string;
  date: string;
  performedBy: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export type PaymentMethod = 'UPI' | 'Cash' | 'Card' | 'Udhaar / Credit';
export type PaymentStatus = 'Paid' | 'Pending' | 'Partial' | 'Refunded';
export type OrderStatus = 'Completed' | 'Processing' | 'Pending' | 'Cancelled' | 'Returned';

export interface SaleOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes?: string;
}

export interface ReturnRequest {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  productId?: string;
  productName: string;
  quantity: number;
  refundAmount: number;
  reason: string;
  restoreStock?: boolean;
  status: 'Approved' | 'Pending' | 'Refunded';
  date: string;
}

export type InvoiceStatus = 'Paid' | 'Unpaid' | 'Overdue' | 'Draft';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  totalPurchases: number;
  ordersCount: number;
  lastPurchase: string;
  outstandingBalance: number;
  notes?: string;
  joinedDate: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  totalPurchases: number;
  outstandingBalance: number;
  status: 'Active' | 'Inactive';
  notes?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  expectedDate: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    purchasePrice: number;
    total: number;
  }[];
  total: number;
  status: 'Ordered' | 'In Transit' | 'Received' | 'Cancelled';
}

export type ExpenseCategory = 'Rent' | 'Electricity' | 'Transport' | 'Staff' | 'Maintenance' | 'Miscellaneous';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMethod: 'UPI' | 'Cash' | 'Bank Transfer' | 'Card';
  notes?: string;
}

export type NotificationType = 'low_stock' | 'new_sale' | 'pending_payment' | 'supplier' | 'ai_insight' | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
  severity?: 'critical' | 'warning' | 'info';
  supportingData?: string;
  recommendedAction?: string;
}

export type AllowedAIActionType =
  | 'record_sale'
  | 'restock_product'
  | 'create_invoice'
  | 'add_expense'
  | 'add_product'
  | 'create_customer'
  | 'create_purchase_order';

export interface AIActionPreview {
  id: string;
  actionType: AllowedAIActionType;
  title: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  unitPrice?: number;
  currentStock?: number;
  totalAmount?: number;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  supplierId?: string;
  supplierName?: string;
  expenseTitle?: string;
  expenseCategory?: ExpenseCategory;
  category?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'failed';
  errorMessage?: string;
  summary: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  intent?: string;
  providerLabel?: string;
  isError?: boolean;
  actionPreview?: AIActionPreview;
  metrics?: { label: string; value: string }[];
  followUps?: string[];
  dataTable?: { headers: string[]; rows: string[][] };
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: string;
  preview: string;
  lastProductId?: string;
  messages: ChatMessage[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: 'AI Assistant' | 'User';
  action: string;
  details: string;
  status: 'Confirmed' | 'Cancelled' | 'Rejected' | 'Executed';
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarInitials: string;
}

export interface ShopSettings {
  shopName: string;
  businessType: string;
  gstNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
}

export interface BusinessPreferences {
  currency: 'INR';
  timezone: string;
  language: 'English' | 'Hindi' | 'Hinglish';
  gstEnabled: boolean;
  defaultTaxRate: number;
  invoicePrefix: string;
}

export interface AIPreferences {
  responseLanguage: 'English' | 'Hindi' | 'Hinglish';
  responseStyle: 'Concise' | 'Detailed' | 'Friendly';
  voiceEnabled: boolean;
  requireActionConfirmation: boolean;
  providerMode: 'demo' | 'proxy';
  proxyEndpoint: string;
  modelName: string;
  timeoutMs: number;
}

export interface NotificationSettings {
  emailLowStock: boolean;
  emailDailySummary: boolean;
  inAppSales: boolean;
  inAppPayments: boolean;
  inAppLowStock: boolean;
  inAppInsights: boolean;
}

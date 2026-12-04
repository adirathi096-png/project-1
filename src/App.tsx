import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { DukaanProvider, useDukaan } from '@/context/DukaanContext';
import { AppShell } from '@/components/layout/AppShell';

// Helper for named-export lazy loading
function lazyNamed<T extends Record<string, React.ComponentType<any>>, K extends keyof T>(
  loader: () => Promise<T>,
  key: K
) {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[key] };
  });
}

// Public Pages
const LandingPage = lazyNamed(() => import('@/pages/public/LandingPage'), 'LandingPage');
const FeaturesPage = lazyNamed(() => import('@/pages/public/FeaturesPage'), 'FeaturesPage');
const HowItWorksPage = lazyNamed(() => import('@/pages/public/HowItWorksPage'), 'HowItWorksPage');
const PricingPage = lazyNamed(() => import('@/pages/public/PricingPage'), 'PricingPage');
const ContactPage = lazyNamed(() => import('@/pages/public/ContactPage'), 'ContactPage');

// Auth Pages
const LoginPage = lazyNamed(() => import('@/pages/auth/LoginPage'), 'LoginPage');
const SignupPage = lazyNamed(() => import('@/pages/auth/SignupPage'), 'SignupPage');
const ForgotPasswordPage = lazyNamed(() => import('@/pages/auth/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyNamed(() => import('@/pages/auth/ResetPasswordPage'), 'ResetPasswordPage');
const EmailVerificationPage = lazyNamed(() => import('@/pages/auth/EmailVerificationPage'), 'EmailVerificationPage');

// Onboarding
const OnboardingWizard = lazyNamed(() => import('@/pages/onboarding/OnboardingWizard'), 'OnboardingWizard');

// App Core
const DashboardPage = lazyNamed(() => import('@/pages/app/DashboardPage'), 'DashboardPage');
const AIAssistantPage = lazyNamed(() => import('@/pages/app/AIAssistantPage'), 'AIAssistantPage');

// Inventory
const InventoryPage = lazyNamed(() => import('@/pages/inventory/InventoryPage'), 'InventoryPage');
const ProductDetailsPage = lazyNamed(() => import('@/pages/inventory/ProductDetailsPage'), 'ProductDetailsPage');
const ProductFormPage = lazyNamed(() => import('@/pages/inventory/ProductFormPage'), 'ProductFormPage');
const CategoriesPage = lazyNamed(() => import('@/pages/inventory/CategoriesPage'), 'CategoriesPage');
const StockAdjustmentsPage = lazyNamed(() => import('@/pages/inventory/StockAdjustmentsPage'), 'StockAdjustmentsPage');

// Sales & Orders
const SalesOrdersPage = lazyNamed(() => import('@/pages/sales/SalesOrdersPage'), 'SalesOrdersPage');
const OrderDetailsPage = lazyNamed(() => import('@/pages/sales/OrderDetailsPage'), 'OrderDetailsPage');
const CreateSalePage = lazyNamed(() => import('@/pages/sales/CreateSalePage'), 'CreateSalePage');
const ReturnsRefundsPage = lazyNamed(() => import('@/pages/sales/ReturnsRefundsPage'), 'ReturnsRefundsPage');

// Billing & Invoices
const BillingInvoicesPage = lazyNamed(() => import('@/pages/billing/BillingInvoicesPage'), 'BillingInvoicesPage');
const InvoiceDetailsPage = lazyNamed(() => import('@/pages/billing/InvoiceDetailsPage'), 'InvoiceDetailsPage');
const CreateInvoicePage = lazyNamed(() => import('@/pages/billing/CreateInvoicePage'), 'CreateInvoicePage');

// Customers & Suppliers
const CustomersPage = lazyNamed(() => import('@/pages/customers/CustomersPage'), 'CustomersPage');
const CustomerDetailsPage = lazyNamed(() => import('@/pages/customers/CustomerDetailsPage'), 'CustomerDetailsPage');
const CustomerFormPage = lazyNamed(() => import('@/pages/customers/CustomerFormPage'), 'CustomerFormPage');
const SuppliersPage = lazyNamed(() => import('@/pages/suppliers/SuppliersPage'), 'SuppliersPage');
const SupplierDetailsPage = lazyNamed(() => import('@/pages/suppliers/SupplierDetailsPage'), 'SupplierDetailsPage');
const PurchaseOrdersPage = lazyNamed(() => import('@/pages/suppliers/PurchaseOrdersPage'), 'PurchaseOrdersPage');

// Finance & Expenses
const ExpensesPage = lazyNamed(() => import('@/pages/finance/ExpensesPage'), 'ExpensesPage');
const ExpenseFormPage = lazyNamed(() => import('@/pages/finance/ExpenseFormPage'), 'ExpenseFormPage');
const ProfitFinancePage = lazyNamed(() => import('@/pages/finance/ProfitFinancePage'), 'ProfitFinancePage');

// Analytics, Insights, Marketing, Notifications
const ReportsAnalyticsPage = lazyNamed(() => import('@/pages/analytics/ReportsAnalyticsPage'), 'ReportsAnalyticsPage');
const AIInsightsPage = lazyNamed(() => import('@/pages/analytics/AIInsightsPage'), 'AIInsightsPage');
const SalesForecastingPage = lazyNamed(() => import('@/pages/analytics/SalesForecastingPage'), 'SalesForecastingPage');
const MarketingStudioPage = lazyNamed(() => import('@/pages/marketing/MarketingStudioPage'), 'MarketingStudioPage');
const NotificationsPage = lazyNamed(() => import('@/pages/notifications/NotificationsPage'), 'NotificationsPage');

// Settings & Profile
const UserProfilePage = lazyNamed(() => import('@/pages/settings/UserProfilePage'), 'UserProfilePage');
const ShopSettingsPage = lazyNamed(() => import('@/pages/settings/ShopSettingsPage'), 'ShopSettingsPage');
const BusinessPreferencesPage = lazyNamed(() => import('@/pages/settings/BusinessPreferencesPage'), 'BusinessPreferencesPage');
const AppearanceSettingsPage = lazyNamed(() => import('@/pages/settings/AppearanceSettingsPage'), 'AppearanceSettingsPage');
const NotificationSettingsPage = lazyNamed(() => import('@/pages/settings/NotificationSettingsPage'), 'NotificationSettingsPage');
const AIPreferencesPage = lazyNamed(() => import('@/pages/settings/AIPreferencesPage'), 'AIPreferencesPage');
const SecurityPrivacyPage = lazyNamed(() => import('@/pages/settings/SecurityPrivacyPage'), 'SecurityPrivacyPage');

// Utility
const HelpSupportPage = lazyNamed(() => import('@/pages/utility/HelpSupportPage'), 'HelpSupportPage');
const GlobalSearchResultsPage = lazyNamed(() => import('@/pages/utility/GlobalSearchResultsPage'), 'GlobalSearchResultsPage');
const NotFoundPage = lazyNamed(() => import('@/pages/utility/NotFoundPage'), 'NotFoundPage');

const RouteFallback: React.FC = () => (
  <div className="p-6 space-y-4 animate-pulse">
    <div className="h-7 w-56 rounded-lg bg-surface-secondary" />
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div className="h-24 rounded-card bg-surface-secondary" />
      <div className="h-24 rounded-card bg-surface-secondary" />
      <div className="h-24 rounded-card bg-surface-secondary" />
      <div className="h-24 rounded-card bg-surface-secondary" />
    </div>
    <div className="h-72 rounded-card bg-surface-secondary" />
  </div>
);

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { authChecked, isAuthenticated } = useDukaan();
  if (!authChecked) return <RouteFallback />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const DemoEntry: React.FC = () => {
  const { enterDemoMode } = useDukaan();
  React.useEffect(() => {
    enterDemoMode();
  }, [enterDemoMode]);
  return <Navigate to="/app" replace />;
};

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DukaanProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Pages (1-5) */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Authentication Pages (6-10) */}
                <Route path="/demo" element={<DemoEntry />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verify-email" element={<EmailVerificationPage />} />

                {/* Onboarding (11-14) */}
                <Route path="/onboarding" element={<RequireAuth><OnboardingWizard initialStep={1} /></RequireAuth>} />
                <Route path="/onboarding/shop-profile" element={<RequireAuth><OnboardingWizard initialStep={2} /></RequireAuth>} />
                <Route path="/onboarding/initial-inventory" element={<RequireAuth><OnboardingWizard initialStep={4} /></RequireAuth>} />
                <Route path="/onboarding/ai-intro" element={<RequireAuth><OnboardingWizard initialStep={5} /></RequireAuth>} />

                {/* Authenticated Application (15-52) */}
                <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
                  <Route index element={<DashboardPage />} />
                  <Route path="assistant" element={<AIAssistantPage />} />

                  {/* Inventory (17-21) */}
                  <Route path="inventory" element={<InventoryPage />} />
                  <Route path="inventory/new" element={<ProductFormPage />} />
                  <Route path="inventory/categories" element={<CategoriesPage />} />
                  <Route path="inventory/adjustments" element={<StockAdjustmentsPage />} />
                  <Route path="inventory/:id" element={<ProductDetailsPage />} />
                  <Route path="inventory/:id/edit" element={<ProductFormPage />} />

                  {/* Sales & Orders (22-25) */}
                  <Route path="sales" element={<SalesOrdersPage />} />
                  <Route path="sales/new" element={<CreateSalePage />} />
                  <Route path="sales/returns" element={<ReturnsRefundsPage />} />
                  <Route path="sales/:id" element={<OrderDetailsPage />} />

                  {/* Billing & Invoices (26-28) */}
                  <Route path="billing" element={<BillingInvoicesPage />} />
                  <Route path="billing/new" element={<CreateInvoicePage />} />
                  <Route path="billing/:id" element={<InvoiceDetailsPage />} />
                  <Route path="billing/:id/edit" element={<CreateInvoicePage />} />

                  {/* Customers (29-31) */}
                  <Route path="customers" element={<CustomersPage />} />
                  <Route path="customers/new" element={<CustomerFormPage />} />
                  <Route path="customers/:id" element={<CustomerDetailsPage />} />
                  <Route path="customers/:id/edit" element={<CustomerFormPage />} />

                  {/* Suppliers (32-34) */}
                  <Route path="suppliers" element={<SuppliersPage />} />
                  <Route path="suppliers/purchase-orders" element={<PurchaseOrdersPage />} />
                  <Route path="suppliers/:id" element={<SupplierDetailsPage />} />

                  {/* Expenses & Finance (35-37) */}
                  <Route path="expenses" element={<ExpensesPage />} />
                  <Route path="expenses/new" element={<ExpenseFormPage />} />
                  <Route path="expenses/:id/edit" element={<ExpenseFormPage />} />
                  <Route path="finance" element={<ProfitFinancePage />} />

                  {/* Reports, AI Insights, Forecasting, Marketing, Notifications (38-42) */}
                  <Route path="reports" element={<ReportsAnalyticsPage />} />
                  <Route path="insights" element={<AIInsightsPage />} />
                  <Route path="forecasting" element={<SalesForecastingPage />} />
                  <Route path="marketing" element={<MarketingStudioPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />

                  {/* User Profile & Settings (43-49) */}
                  <Route path="profile" element={<UserProfilePage />} />
                  <Route path="settings" element={<Navigate to="/app/settings/shop" replace />} />
                  <Route path="settings/shop" element={<ShopSettingsPage />} />
                  <Route path="settings/business" element={<BusinessPreferencesPage />} />
                  <Route path="settings/appearance" element={<AppearanceSettingsPage />} />
                  <Route path="settings/notifications" element={<NotificationSettingsPage />} />
                  <Route path="settings/ai" element={<AIPreferencesPage />} />
                  <Route path="settings/security" element={<SecurityPrivacyPage />} />

                  {/* Help & Search (50, 52) */}
                  <Route path="help" element={<HelpSupportPage />} />
                  <Route path="search" element={<GlobalSearchResultsPage />} />
                </Route>

                {/* 404 Page (51) */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </DukaanProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;

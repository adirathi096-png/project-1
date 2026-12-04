import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Bot,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Package,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  TrendingUp,
  Truck,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { CommandPalette } from '@/components/CommandPalette';
import { useDukaan, DashboardDateRange } from '@/context/DukaanContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/format';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'AI Assistant', to: '/app/assistant', icon: Bot },
  { label: 'Inventory', to: '/app/inventory', icon: Package },
  { label: 'Sales & Orders', to: '/app/sales', icon: ShoppingCart },
  { label: 'Billing', to: '/app/billing', icon: Receipt },
  { label: 'Customers', to: '/app/customers', icon: Users },
  { label: 'Suppliers', to: '/app/suppliers', icon: Truck },
  { label: 'Expenses', to: '/app/expenses', icon: Wallet },
  { label: 'Profit & Finance', to: '/app/finance', icon: TrendingUp },
  { label: 'Reports & Analytics', to: '/app/reports', icon: BarChart3 },
  { label: 'AI Insights', to: '/app/insights', icon: Lightbulb },
  { label: 'Sales Forecasting', to: '/app/forecasting', icon: TrendingUp },
  { label: 'Marketing Studio', to: '/app/marketing', icon: Megaphone },
  { label: 'Notifications', to: '/app/notifications', icon: Bell },
  { label: 'Settings', to: '/app/settings/shop', icon: Settings },
  { label: 'Help & Support', to: '/app/help', icon: HelpCircle },
];

export const AppShell: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, shop, notifications, resetDemoData, authUser, isAuthenticated, isDemoMode, exitDemoMode, dateRange, setDateRange, logout } = useDukaan();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setMobileDrawer(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-line">
          <Link to="/app" className="min-w-0">
            {collapsed && !isMobile ? (
              <div className="h-9 w-9 rounded-xl bg-brand text-white flex items-center justify-center font-bold">
                D
              </div>
            ) : (
              <BrandLogo size="sm" />
            )}
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileDrawer(false)}
              aria-label="Close navigation"
              className="p-1.5 rounded-lg text-ink-secondary hover:bg-surface-secondary"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface-main text-ink-secondary hover:text-ink-primary"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        <nav className="p-2.5 space-y-0.5 overflow-y-auto max-h-[calc(100vh-140px)]" aria-label="App navigation">
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between gap-2.5 rounded-control px-3 py-2 text-[13px] font-medium transition-colors',
                  isActive || (item.to === '/app/settings/shop' && location.pathname.startsWith('/app/settings'))
                    ? 'bg-brand-light text-brand font-semibold'
                    : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary'
                )
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <item.icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </span>
              {item.label === 'Notifications' && unreadCount > 0 && (!collapsed || isMobile) && (
                <span className="rounded-full bg-brand text-white px-1.5 py-0.5 text-[10px] font-bold leading-none">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Profile Section */}
      <div className="border-t border-line p-3">
        <Link
          to="/app/profile"
          className="flex items-center gap-2.5 rounded-control p-2 hover:bg-surface-secondary transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center shrink-0">
            {user.avatarInitials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink-primary truncate">{user.name}</p>
              <p className="text-[11px] text-ink-secondary truncate">{shop.shopName}</p>
            </div>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface-secondary text-ink-primary overflow-x-hidden">
      {/* Desktop/Tablet Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 border-r border-line bg-surface-card transition-all duration-200 sticky top-0 h-screen no-print',
          collapsed ? 'w-[72px]' : 'w-[244px]'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 md:hidden flex no-print">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawer(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-surface-card border-r border-line shadow-elevated">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 h-16 border-b border-line bg-surface-main/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              aria-label="Open navigation menu"
              className="md:hidden h-9 w-9 rounded-control border border-line bg-surface-card flex items-center justify-center text-ink-primary shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Search & Command Trigger */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchInput.trim()) {
                  navigate(`/app/search?q=${encodeURIComponent(searchInput.trim())}`);
                } else {
                  setPaletteOpen(true);
                }
              }}
              className="relative flex-1 max-w-md"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary pointer-events-none" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, bills..."
                className="w-full h-10 sm:h-9 rounded-control border border-line bg-surface-secondary/70 pl-9 pr-3 sm:pr-20 text-sm text-ink-primary placeholder:text-ink-secondary focus:outline-none focus:border-brand focus:bg-surface-main"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                title="Open Command Palette (Ctrl + K)"
                className="hidden sm:inline-flex items-center gap-1 absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-line bg-surface-card px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary hover:text-ink-primary"
              >
                <Command className="h-2.5 w-2.5" />K
              </button>
            </form>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Date Selector */}
            <div className="hidden lg:flex items-center gap-1.5 rounded-control border border-line bg-surface-card px-2.5 h-9 text-xs text-ink-primary">
              <Calendar className="h-3.5 w-3.5 text-ink-secondary" />
              <select
                aria-label="Select date range"
                value={dateRange}
                onChange={(e) => {
                  const next = e.target.value as DashboardDateRange;
                  setDateRange(next);
                  showToast(`Dashboard & charts filtered: ${next}`, { type: 'info' });
                }}
                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
              >
                <option value="Today (04 Dec 2026)">Today (04 Dec 2026)</option>
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="This Month (Dec 2026)">This Month (Dec 2026)</option>
                <option value="Last 30 Days">Last 30 Days</option>
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle color theme"
              className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary flex items-center justify-center"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                title="Notifications"
                className="relative h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary flex items-center justify-center"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-80 rounded-card border border-line bg-surface-card shadow-elevated overflow-hidden z-40">
                  <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                    <span className="text-xs font-semibold text-ink-primary">Recent Alerts</span>
                    <Link to="/app/notifications" className="text-xs font-medium text-brand hover:underline">
                      View All
                    </Link>
                  </div>
                  <div className="divide-y divide-line max-h-72 overflow-y-auto">
                    {notifications.slice(0, 4).map((n) => (
                      <Link
                        key={n.id}
                        to={n.link || '/app/notifications'}
                        className="block px-4 py-3 hover:bg-surface-secondary transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink-primary truncate">{n.title}</span>
                          {!n.read && <span className="h-2 w-2 rounded-full bg-brand shrink-0" />}
                        </div>
                        <p className="text-[11px] text-ink-secondary mt-0.5 line-clamp-2">{n.message}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-control border border-line bg-surface-card px-2 py-1.5 hover:bg-surface-secondary transition-colors"
              >
                <div className="h-6 w-6 rounded-full bg-brand text-white text-[11px] font-bold flex items-center justify-center">
                  {user.avatarInitials}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-ink-primary max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-secondary" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-card border border-line bg-surface-card shadow-elevated p-1.5 z-40 text-xs">
                  <div className="px-3 py-2 border-b border-line mb-1">
                    <p className="font-semibold text-ink-primary truncate">{user.name}</p>
                    <p className="text-ink-secondary truncate">{shop.shopName}</p>
                  </div>
                  <Link
                    to="/app/profile"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-ink-primary hover:bg-surface-secondary"
                  >
                    <User className="h-3.5 w-3.5" /> User Profile
                  </Link>
                  <Link
                    to="/app/settings/shop"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-ink-primary hover:bg-surface-secondary"
                  >
                    <Settings className="h-3.5 w-3.5" /> Shop Settings
                  </Link>
                  <Link
                    to="/"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-ink-primary hover:bg-surface-secondary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Public Website
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setProfileOpen(false);
                      showToast('All store data cleared', { type: 'info' });
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-amber-600 dark:text-amber-400 hover:bg-surface-secondary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Clear Store Data
                  </button>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        setProfileOpen(false);
                        showToast('Signed out', { type: 'info' });
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-red-600 dark:text-red-400 hover:bg-surface-secondary"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout ({authUser?.email || user.email})
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-brand hover:bg-surface-secondary"
                    >
                      <LogIn className="h-3.5 w-3.5" /> Sign In / Sync Account
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Demo Mode Transparency Banner */}
        {isDemoMode && (
          <div className="border-b border-amber-300/60 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/40 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs no-print">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
              <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                Demo Data
              </span>
              <span>
                Exploring sample Indian Kirana dataset (<strong>{shop.shopName}</strong>). Changes stay local in your browser.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  showToast('Demo Kirana dataset reset to initial state', { type: 'success' });
                }}
                className="rounded-md border border-amber-400/70 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-500/15"
              >
                Reset Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  exitDemoMode();
                  navigate('/login');
                }}
                className="rounded-md bg-brand px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-hover"
              >
                Sign In / Create Account
              </button>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto min-w-0">
          <Outlet />
        </main>

        {/* Android / Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface-card/95 backdrop-blur-md px-2 py-1.5 grid grid-cols-5 gap-1 no-print shadow-elevated"
        >
          {[
            { label: 'Home', to: '/app', icon: LayoutDashboard, end: true },
            { label: 'AI Chat', to: '/app/assistant', icon: Bot },
            { label: 'Stock', to: '/app/inventory', icon: Package },
            { label: 'Sales', to: '/app/sales', icon: ShoppingCart },
          ].map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-brand bg-brand-light/60 font-semibold' : 'text-ink-secondary'
                )
              }
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setMobileDrawer(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
          >
            <Menu className="h-4 w-4" />
            <span>More</span>
          </button>
        </nav>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
};

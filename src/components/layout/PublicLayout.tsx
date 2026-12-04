import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/Primitives';
import { useTheme } from '@/context/ThemeContext';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/format';

const NAV_LINKS = [
  { label: 'Product', to: '/#product' },
  { label: 'Features', to: '/features' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Contact', to: '/contact' },
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { isAuthenticated, logout } = useDukaan();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast('Signed out', { type: 'info' });
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-main text-ink-primary">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface-main/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_LINKS.map((item) =>
              item.to.startsWith('/#') ? (
                <Link
                  key={item.label}
                  to="/"
                  onClick={() => {
                    setTimeout(() => {
                      document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' });
                    }, 50);
                  }}
                  className="text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'text-sm font-medium transition-colors',
                      isActive ? 'text-brand font-semibold' : 'text-ink-secondary hover:text-ink-primary'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary flex items-center justify-center transition-colors"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {isAuthenticated ? (
              <>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/app')}>
                  Open Workspace
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
                  Get Started Free
                </Button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary flex items-center justify-center"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-primary flex items-center justify-center"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-line bg-surface-card px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to.startsWith('/#') ? '/' : item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-surface-secondary"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-line grid grid-cols-2 gap-2">
              {isAuthenticated ? (
                <>
                  <Button variant="outline" size="md" onClick={handleLogout}>
                    Logout
                  </Button>
                  <Button variant="primary" size="md" onClick={() => { setMobileOpen(false); navigate('/app'); }}>
                    Workspace
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="md" onClick={() => { setMobileOpen(false); navigate('/login'); }}>
                    Login
                  </Button>
                  <Button variant="primary" size="md" onClick={() => { setMobileOpen(false); navigate('/signup'); }}>
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-line bg-surface-secondary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <BrandLogo showTagline />
              <p className="text-xs text-ink-secondary leading-relaxed max-w-xs">
                AI-powered business operating system built for Indian kirana stores, local retailers, and growing merchants.
              </p>
              <p className="text-[11px] font-medium text-brand">AI-Powered Business Operating System</p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li><Link to="/features" className="hover:text-brand">Features</Link></li>
                <li><Link to="/how-it-works" className="hover:text-brand">How It Works</Link></li>
                <li><Link to="/pricing" className="hover:text-brand">Pricing</Link></li>
                <li><Link to="/app" className="hover:text-brand">Open Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary mb-3">Modules</h4>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li><Link to="/app/assistant" className="hover:text-brand">AI Business Assistant</Link></li>
                <li><Link to="/app/inventory" className="hover:text-brand">Inventory Management</Link></li>
                <li><Link to="/app/billing" className="hover:text-brand">GST Billing & Invoices</Link></li>
                <li><Link to="/app/marketing" className="hover:text-brand">Marketing Studio</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary mb-3">Company & Support</h4>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li><Link to="/contact" className="hover:text-brand">Contact Us</Link></li>
                <li><Link to="/onboarding" className="hover:text-brand">Business Onboarding</Link></li>
                <li><Link to="/login" className="hover:text-brand">Merchant Login</Link></li>
                <li><Link to="/app/help" className="hover:text-brand">Help & FAQs</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-secondary">
            <p>© {new Date().getFullYear()} DukaanOS AI. Crafted for Indian Small Businesses.</p>
            <div className="flex items-center gap-4">
              <Link to="/app/settings/security" className="hover:text-ink-primary">Privacy</Link>
              <Link to="/contact" className="hover:text-ink-primary">Terms</Link>
              <Link to="/app/help" className="hover:text-ink-primary">Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

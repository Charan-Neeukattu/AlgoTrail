import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Moon, Settings, Shield, Sun, X } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useAppStore } from '@/store/useAppStore';
import { logoutApi } from '@/services/authApi';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const BASE_NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/library', label: 'Practice', end: false },
  { to: '/dashboard', label: 'My Learning', end: false },
  { to: '/labs', label: 'Labs', end: false },
  { to: '/profile', label: 'Profile', end: false },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

export function Navbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme, authUser, clearAuth } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navLinks =
    authUser?.role === 'admin'
      ? [...BASE_NAV_LINKS, { to: '/admin', label: 'Admin', end: false }]
      : BASE_NAV_LINKS;

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    try {
      await logoutApi();
    } catch {
      // Continue local logout cleanup
    }
    clearAuth();
    navigate('/auth', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-elevated backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <BrandLogo size="md" />
          <span className="text-base font-bold tracking-tight">{BRAND.name}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to charcoal dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to charcoal dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {authUser && (
            <div ref={menuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-2 py-1 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-primary)] text-[11px] font-semibold text-white">
                  {getInitials(authUser.name)}
                </span>
                <span className="max-w-[120px] truncate">{authUser.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-border-subtle bg-bg-secondary p-1.5 shadow-lg"
                >
                  <div className="border-b border-border-subtle px-2.5 py-2">
                    <div className="truncate text-xs font-semibold text-text-primary">
                      {authUser.name}
                    </div>
                    <div className="truncate text-[11px] text-text-muted">{authUser.email}</div>
                  </div>
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Profile Settings
                  </Link>
                  {authUser.role === 'admin' && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleTheme();
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
                  >
                    {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    Theme: {theme === 'dark' ? 'Charcoal Dark' : 'Light'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-border-subtle px-2.5 py-1.5 pt-2 text-left text-xs font-medium text-accent-rose hover:bg-bg-tertiary"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-subtle bg-bg-secondary px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium',
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {authUser && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="mt-1 flex items-center gap-2 rounded-md border-t border-border-subtle px-3 py-2 pt-2.5 text-left text-sm font-medium text-accent-rose hover:bg-bg-tertiary"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({authUser.name})
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

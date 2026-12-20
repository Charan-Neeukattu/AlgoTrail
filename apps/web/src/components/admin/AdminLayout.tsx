import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  FileCode2,
  History,
  LayoutDashboard,
  Shield,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/cn';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/problems', label: 'Problems', icon: BookOpen, end: false },
  { to: '/admin/submissions', label: 'Submissions', icon: FileCode2, end: false },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, end: false },
  { to: '/admin/health', label: 'System Health', icon: Activity, end: false },
  { to: '/admin/audit', label: 'Audit Logs', icon: History, end: false },
];

export function AdminLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      {/* Dedicated Admin Sidebar */}
      <aside className="w-full shrink-0 lg:w-56">
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-3">
          <div className="mb-2.5 flex items-center gap-2 border-b border-border-subtle px-2 pb-2.5">
            <Shield className="h-4 w-4 text-[var(--accent-primary)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Admin Console
            </span>
          </div>

          <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto lg:flex-col">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                    )
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Admin Content */}
      <div className="min-w-0 flex-1 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              {title}
            </h1>
            {subtitle && <p className="mt-0.5 text-xs text-text-secondary">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>

        {children}
      </div>
    </div>
  );
}

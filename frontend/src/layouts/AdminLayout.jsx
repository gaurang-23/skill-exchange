import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Flag,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Repeat,
  Star,
  Users,
  X,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import ThemeToggle from '../components/layout/ThemeToggle';
import { APP_NAME } from '../utils/constants';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/categories', label: 'Skill Categories', icon: FolderTree },
  { to: '/admin/skills', label: 'Skill Listings', icon: BookOpen },
  { to: '/admin/exchanges', label: 'Exchanges', icon: Repeat },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm no-underline transition-colors ${
    isActive ? 'bg-accent-soft font-semibold text-accent' : 'text-muted hover:bg-surface-muted hover:text-fg'
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-4">
        <Link to="/" className="font-display text-base font-bold text-fg no-underline">
          {APP_NAME}
        </Link>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-coral">Administration</p>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-line p-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted no-underline hover:bg-surface-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Member Dashboard</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="hidden w-60 shrink-0 border-r border-line bg-surface md:block">{sidebar}</aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <aside className="relative z-10 w-64 border-r border-line bg-surface">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-fg md:hidden"
              aria-label={drawerOpen ? 'Close navigation' : 'Open navigation'}
            >
              {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="text-sm font-medium text-muted">Admin Workspace · {user?.name}</span>
          </div>
          <ThemeToggle />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

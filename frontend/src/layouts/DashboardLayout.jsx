import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Repeat,
  Settings,
  Shield,
  Star,
  User,
  X,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { fetchMyNotifications } from '../services/notificationService';
import ThemeToggle from '../components/layout/ThemeToggle';
import { APP_NAME } from '../utils/constants';

const SIDEBAR_LINKS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
  { to: '/dashboard/skills', label: 'My Skills', icon: BookOpen },
  { to: '/dashboard/exchanges', label: 'Exchanges', icon: Repeat },
  { to: '/dashboard/sessions', label: 'Sessions', icon: Calendar },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, showUnread: true },
  { to: '/dashboard/reviews', label: 'Reviews', icon: Star },
  { to: '/dashboard/settings', label: 'Account Settings', icon: Settings },
];

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm no-underline transition-colors ${
    isActive ? 'bg-accent-soft font-semibold text-accent' : 'text-muted hover:bg-surface-muted hover:text-fg'
  }`;

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetchMyNotifications(1)
      .then((data) => {
        if (active) setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-4">
        <Link to="/" className="font-display text-base font-bold text-fg no-underline">
          {APP_NAME}
        </Link>
        <p className="mt-1 truncate text-xs text-muted">{user?.name}</p>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard">
        {SIDEBAR_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={navLinkClass}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {item.showUnread && unreadCount > 0 && (
                <span className="text-xs font-semibold text-accent">{unreadCount}</span>
              )}
            </NavLink>
          );
        })}

        {isAdmin && (
          <NavLink to="/admin" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
            <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Admin Panel</span>
          </NavLink>
        )}
      </nav>

      <div className="space-y-1 border-t border-line p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted no-underline hover:bg-surface-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to public site</span>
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
      {/* Desktop compact sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-line bg-surface md:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <aside className="relative z-10 w-64 border-r border-line bg-surface">{sidebarContent}</aside>
        </div>
      )}

      {/* Main area */}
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
            <span className="text-sm font-medium text-muted">Member Workspace</span>
          </div>

          <div className="flex items-center gap-3">
            {user?.id && (
              <Link
                to={`/members/${user.id}`}
                className="hidden text-sm text-muted no-underline hover:text-fg sm:inline"
              >
                View public profile
              </Link>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

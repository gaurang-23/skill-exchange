import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LocationSelector from './LocationSelector';
import Button from '../ui/Button';
import useAuth from '../../hooks/useAuth';
import { APP_NAME } from '../../utils/constants';

const NAV_LINKS = [
  { to: '/skills', label: 'Browse Skills' },
  { to: '/members', label: 'Discover Members' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
];

const linkClass = ({ isActive }) =>
  `text-sm no-underline transition-colors ${isActive ? 'text-fg font-semibold' : 'text-muted hover:text-fg'}`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        {/* Plain text application name - no logo */}
        <Link to="/" className="font-display text-lg font-bold text-fg no-underline">
          {APP_NAME}
        </Link>

        <div className="hidden items-center gap-6 xl:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 xl:flex">
          <LocationSelector className="w-52" />
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Button as={Link} to="/dashboard" variant="ghost" size="sm">
                Dashboard
              </Button>
              {isAdmin && (
                <Button as={Link} to="/admin" variant="ghost" size="sm">
                  Admin
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button as={Link} to="/register" size="sm">
                Join
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-fg"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-line bg-surface xl:hidden">
          <div className="container-page flex flex-col gap-3 py-4">
            <LocationSelector id="mobile-city" />
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setMenuOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              {isAuthenticated ? (
                <>
                  <span className="w-full text-xs text-muted">Signed in as {user?.name}</span>
                  <Button as={Link} to="/dashboard" size="sm" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Button>
                  {isAdmin && (
                    <Button as={Link} to="/admin" variant="secondary" size="sm" onClick={() => setMenuOpen(false)}>
                      Admin
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="secondary" size="sm" onClick={() => setMenuOpen(false)}>
                    Log in
                  </Button>
                  <Button as={Link} to="/register" size="sm" onClick={() => setMenuOpen(false)}>
                    Join
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

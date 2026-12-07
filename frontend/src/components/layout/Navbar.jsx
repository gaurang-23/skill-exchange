import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import Button from '../ui/Button';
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

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        {/* Plain text application name - no logo */}
        <Link to="/" className="font-display text-lg font-bold text-fg no-underline">
          {APP_NAME}
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {/* The city selector (default: Wardha) is added here in Phase 4 */}
          <ThemeToggle />
          <Button as={Link} to="/login" variant="ghost" size="sm">
            Log in
          </Button>
          <Button as={Link} to="/register" size="sm">
            Join
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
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
        <div className="border-t border-line bg-surface md:hidden">
          <div className="container-page flex flex-col gap-3 py-4">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setMenuOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 flex gap-2 border-t border-line pt-4">
              <Button as={Link} to="/login" variant="secondary" size="sm" onClick={() => setMenuOpen(false)}>
                Log in
              </Button>
              <Button as={Link} to="/register" size="sm" onClick={() => setMenuOpen(false)}>
                Join
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

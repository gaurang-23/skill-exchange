import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="container-page flex flex-col gap-6 py-8 text-sm text-muted md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <p className="font-display text-base font-bold text-fg">{APP_NAME}</p>
          <p className="mt-1">
            A community where people teach what they know and learn from each other - no payments involved.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-2">
          <Link to="/skills" className="text-muted no-underline hover:text-fg">Browse Skills</Link>
          <Link to="/how-it-works" className="text-muted no-underline hover:text-fg">How It Works</Link>
          <Link to="/members" className="text-muted no-underline hover:text-fg">Discover Members</Link>
          <Link to="/about" className="text-muted no-underline hover:text-fg">About</Link>
          <Link to="/register" className="text-muted no-underline hover:text-fg">Join</Link>
          <Link to="/contact" className="text-muted no-underline hover:text-fg">Contact</Link>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-4 text-xs text-muted">
          &copy; {new Date().getFullYear()} {APP_NAME}. Built as a student full-stack project.
        </p>
      </div>
    </footer>
  );
}

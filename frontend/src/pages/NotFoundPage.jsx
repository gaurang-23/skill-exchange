import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="container-page py-20">
      <p className="text-sm font-semibold uppercase tracking-wider text-coral">Error 404</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Page not found</h1>
      <p className="mt-3 max-w-md text-muted">The page you are looking for does not exist or may have been moved.</p>
      <Button as={Link} to="/" className="mt-6">
        Go to home page
      </Button>
    </div>
  );
}

import { Loader2 } from 'lucide-react';

// Centered loading indicator for sections and pages
export default function Spinner({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-10 text-sm text-muted ${className}`} role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

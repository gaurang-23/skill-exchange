import { AlertCircle } from 'lucide-react';

// Inline error box used for failed API calls and form-level errors
export default function Alert({ title, children, variant = 'error' }) {
  const styles =
    variant === 'error'
      ? 'border-danger/40 bg-danger-soft text-danger'
      : 'border-accent/40 bg-accent-soft text-fg';

  return (
    <div className={`flex gap-3 rounded-md border px-4 py-3 text-sm ${styles}`} role="alert">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  );
}

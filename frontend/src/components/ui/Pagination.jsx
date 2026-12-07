import Button from './Button';

// Simple, accessible pagination bar driven by backend pagination metadata
export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;

  return (
    <nav
      className="flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm sm:flex-row"
      aria-label="Pagination"
    >
      <p className="text-muted">
        Page <span className="font-medium text-fg">{page}</span> of{' '}
        <span className="font-medium text-fg">{totalPages}</span> ({total} total)
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}

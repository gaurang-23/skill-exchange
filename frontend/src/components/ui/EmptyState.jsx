// Shown when a list or table has no records
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="border border-dashed border-line-strong px-6 py-12 text-center">
      {Icon && <Icon className="mx-auto mb-3 h-8 w-8 text-muted" aria-hidden="true" />}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

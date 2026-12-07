// Small coloured status label (e.g. PENDING, ACCEPTED). Used sparingly -
// most information is shown as plain text, not as labels.
const TONES = {
  neutral: 'text-muted border-line-strong',
  accent: 'text-accent border-accent/50',
  success: 'text-success border-success/50',
  warning: 'text-warning border-warning/50',
  danger: 'text-danger border-danger/50',
};

export default function StatusLabel({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-block rounded-sm border px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

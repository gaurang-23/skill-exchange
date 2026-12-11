import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { submitReport } from '../../services/reportService';
import { getErrorMessage } from '../../services/api';
import Button from '../ui/Button';
import Select from '../ui/Select';
import Alert from '../ui/Alert';

const REPORT_REASONS = [
  { value: 'Inaccurate or misleading listing', label: 'Inaccurate or misleading listing' },
  { value: 'Spam or commercial promotion', label: 'Spam or commercial promotion' },
  { value: 'Inappropriate or disrespectful behaviour', label: 'Inappropriate or disrespectful behaviour' },
  { value: 'No-show or uncooperative partner', label: 'No-show or uncooperative partner' },
  { value: 'Other', label: 'Other' },
];

export default function ReportModal({ isOpen, onClose, title = 'Report an issue', target = {} }) {
  const [reason, setReason] = useState(REPORT_REASONS[0].value);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setError('');
    setSubmitted(false);
    setDetails('');
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitReport({
        ...target,
        reason,
        details: details.trim() || null,
      });
      setSubmitted(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-md border border-line bg-surface shadow-lg">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="report-modal-title" className="font-display text-lg font-bold text-fg">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:text-fg"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="p-5">
          {error && (
            <div className="mb-4">
              <Alert title="Could not submit report">{error}</Alert>
            </div>
          )}

          {submitted ? (
            <div className="space-y-4">
              <Alert variant="info" title="Report received">
                Thank you. Administrators will review your report and take appropriate action.
              </Alert>
              <div className="flex justify-end">
                <Button size="sm" onClick={handleClose}>
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Reason"
                name="reportReason"
                options={REPORT_REASONS}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />

              <div>
                <label htmlFor="report-details" className="form-label">
                  Additional details (optional)
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  className="form-control"
                  placeholder="Provide any context that helps administrators review this."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button variant="secondary" size="sm" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submitting}>
                  Submit report
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

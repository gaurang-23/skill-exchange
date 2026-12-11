import { useCallback, useEffect, useState } from 'react';
import { fetchAdminReports, resolveAdminReport } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('OPEN');
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setReports(await fetchAdminReports({ status }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleResolve = async (report, nextStatus) => {
    setError('');
    setNotice('');
    try {
      await resolveAdminReport(report.id, {
        status: nextStatus,
        adminNote: notes[report.id] || report.adminNote || null,
      });
      setNotice(`Report #${report.id} marked as ${nextStatus}.`);
      await loadReports();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Reports & Moderation</h1>
          <p className="mt-1 text-sm text-muted">Review member reports and record resolution notes.</p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter reports by status"
            placeholder="All reports"
            options={[
              { value: 'OPEN', label: 'Open' },
              { value: 'RESOLVED', label: 'Resolved' },
              { value: 'DISMISSED', label: 'Dismissed' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </header>

      {error && <Alert title="Error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading reports..." />
      ) : reports.length === 0 ? (
        <p className="text-sm text-muted">No reports in this category.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <article key={rep.id} className="border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-fg">Report #{rep.id}: {rep.reason}</span>
                    <StatusLabel
                      tone={rep.status === 'OPEN' ? 'warning' : rep.status === 'RESOLVED' ? 'success' : 'neutral'}
                    >
                      {rep.status}
                    </StatusLabel>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Reported by {rep.reporter?.name} on {new Date(rep.createdAt).toLocaleDateString('en-IN')}
                    {rep.reportedUser ? ` · User: ${rep.reportedUser.name}` : ''}
                    {rep.skillListing ? ` · Listing: ${rep.skillListing.title}` : ''}
                    {rep.review ? ` · Review #${rep.review.id}` : ''}
                  </p>
                </div>
              </div>

              {rep.details && <p className="mt-3 text-sm text-fg">{rep.details}</p>}

              {rep.status === 'OPEN' ? (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    placeholder="Admin resolution note (optional)"
                    value={notes[rep.id] ?? ''}
                    onChange={(e) => setNotes((p) => ({ ...p, [rep.id]: e.target.value }))}
                    className="form-control flex-1"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleResolve(rep, 'RESOLVED')}>
                      Resolve
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleResolve(rep, 'DISMISSED')}>
                      Dismiss
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted">
                  Handled by {rep.resolver?.name || 'Admin'}
                  {rep.adminNote ? ` — Note: ${rep.adminNote}` : ''}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { fetchAdminExchanges } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function AdminExchangesPage() {
  const [exchanges, setExchanges] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExchanges = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setExchanges(await fetchAdminExchanges({ status }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadExchanges();
  }, [loadExchanges]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Exchange Monitoring</h1>
          <p className="mt-1 text-sm text-muted">Monitor skill exchange requests across the platform.</p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter exchanges by status"
            placeholder="All statuses"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </header>

      {error && <Alert title="Error">{error}</Alert>}

      {loading ? (
        <Spinner label="Loading exchanges..." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Sender → Receiver</th>
                <th>Skills</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {exchanges.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-muted">No exchanges found.</td>
                </tr>
              ) : (
                exchanges.map((ex) => (
                  <tr key={ex.id}>
                    <td className="font-mono text-xs">{ex.reference}</td>
                    <td>
                      {ex.sender?.name} → {ex.receiver?.name}
                    </td>
                    <td>
                      <p className="font-medium">{ex.requestedSkill?.title}</p>
                      {ex.offeredSkill && (
                        <p className="text-xs text-muted">In return: {ex.offeredSkill.title}</p>
                      )}
                    </td>
                    <td>
                      <StatusLabel
                        tone={
                          ex.status === 'COMPLETED'
                            ? 'success'
                            : ex.status === 'PENDING'
                              ? 'warning'
                              : ex.status === 'REJECTED'
                                ? 'danger'
                                : 'neutral'
                        }
                      >
                        {ex.status.replace('_', ' ')}
                      </StatusLabel>
                    </td>
                    <td className="text-xs text-muted">{new Date(ex.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

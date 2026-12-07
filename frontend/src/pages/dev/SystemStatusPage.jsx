import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchHealth } from '../../services/healthService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

// Development page: shows whether the React app can reach the API and
// whether the API can reach MySQL. Useful while setting up locally.
export default function SystemStatusPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setHealth(await fetchHealth());
    } catch (err) {
      setHealth(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  return (
    <div className="container-page py-12">
      <div className="flex items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">System status</h1>
          <p className="mt-1 text-muted">Local development check for the API and MySQL connection.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadHealth} loading={loading}>
          {!loading && <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      </div>

      <div className="mt-6 max-w-2xl">
        {loading && <Spinner label="Checking services..." />}

        {!loading && error && (
          <Alert title="API not reachable">
            {error} Start it with <code>npm run dev</code> inside the <code>backend</code> folder.
          </Alert>
        )}

        {!loading && health && (
          <table className="data-table border border-line bg-surface">
            <tbody>
              <tr>
                <th scope="row" className="w-48">Application</th>
                <td>{health.app}</td>
              </tr>
              <tr>
                <th scope="row">Express API</th>
                <td><StatusLabel tone="success">Running</StatusLabel></td>
              </tr>
              <tr>
                <th scope="row">MySQL</th>
                <td>
                  {health.database.connected ? (
                    <>
                      <StatusLabel tone="success">Connected</StatusLabel>
                      <span className="ml-2 text-muted">
                        {health.database.name} (MySQL {health.database.version})
                      </span>
                    </>
                  ) : (
                    <>
                      <StatusLabel tone="danger">Not connected</StatusLabel>
                      <p className="mt-1 text-muted">{health.database.error}</p>
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <th scope="row">Checked at</th>
                <td>{new Date(health.time).toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

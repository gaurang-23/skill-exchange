import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminStats } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminStats()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading platform statistics..." />;
  if (error) return <Alert title="Could not load admin overview">{error}</Alert>;

  const c = data.counts;

  const metrics = [
    { label: 'Total members', value: c.totalUsers, sub: `${c.activeUsers} active · ${c.suspendedUsers} suspended`, to: '/admin/users' },
    { label: 'Active skill listings', value: c.activeListings, sub: `${c.totalListings} total listings`, to: '/admin/skills' },
    { label: 'Skill categories', value: c.totalCategories, sub: 'Managed categories', to: '/admin/categories' },
    { label: 'Total exchanges', value: c.totalExchanges, sub: `${c.pendingExchanges} pending · ${c.completedExchanges} completed`, to: '/admin/exchanges' },
    { label: 'Open reports', value: c.openReports, sub: 'Awaiting review', to: '/admin/reports' },
    { label: 'Visible reviews', value: c.totalReviews, sub: 'Published ratings', to: '/admin/reviews' },
  ];

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Platform Overview</h1>
        <p className="mt-1 text-sm text-muted">Live statistics calculated directly from MySQL records.</p>
      </header>

      <section className="grid grid-cols-2 divide-x divide-y divide-line border border-line bg-surface lg:grid-cols-3">
        {metrics.map((m) => (
          <Link key={m.label} to={m.to} className="block p-5 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{m.label}</p>
            <p className="mt-1 font-display text-3xl font-bold">{m.value}</p>
            <p className="mt-1 text-xs text-muted">{m.sub}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent exchanges */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Recent exchanges</h2>
            <Link to="/admin/exchanges" className="text-xs font-medium">
              View all
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto border border-line bg-surface">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Participants</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentExchanges.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-muted">No exchanges yet.</td>
                  </tr>
                ) : (
                  data.recentExchanges.map((ex) => (
                    <tr key={ex.id}>
                      <td className="font-mono text-xs">{ex.reference}</td>
                      <td>
                        <p className="font-medium">{ex.requestedSkill?.title}</p>
                        <p className="text-xs text-muted">
                          {ex.sender?.name} → {ex.receiver?.name}
                        </p>
                      </td>
                      <td>
                        <StatusLabel tone={ex.status === 'COMPLETED' ? 'success' : 'neutral'}>
                          {ex.status}
                        </StatusLabel>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Open reports */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Open reports</h2>
            <Link to="/admin/reports" className="text-xs font-medium">
              Manage reports
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto border border-line bg-surface">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reason</th>
                  <th>Reporter</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentReports.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-muted">No open reports.</td>
                  </tr>
                ) : (
                  data.recentReports.map((rep) => (
                    <tr key={rep.id}>
                      <td className="font-medium">{rep.reason}</td>
                      <td className="text-muted">{rep.reporter?.name}</td>
                      <td className="text-xs text-muted">{new Date(rep.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

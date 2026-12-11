import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminUsers, updateAdminUserStatus } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await fetchAdminUsers({ q, status }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (target) => {
    const nextStatus = target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    if (!window.confirm(`Change ${target.name}'s account status to ${nextStatus}?`)) return;
    setError('');
    setNotice('');
    try {
      await updateAdminUserStatus(target.id, nextStatus);
      setNotice(`${target.name} is now ${nextStatus}.`);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">User Management</h1>
        <p className="mt-1 text-sm text-muted">Search registered accounts and manage account status.</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or email"
          className="form-control sm:max-w-sm"
          aria-label="Search users"
        />
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter by status"
            placeholder="All statuses"
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'SUSPENDED', label: 'Suspended' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </div>

      {error && <Alert title="Error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading users..." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>City</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <Link to={`/members/${u.id}`} className="font-semibold text-fg hover:text-accent">
                      {u.name}
                    </Link>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="text-muted">{u.profile?.city?.name || '—'}</td>
                  <td>
                    <StatusLabel tone={u.role === 'ADMIN' ? 'accent' : 'neutral'}>{u.role}</StatusLabel>
                  </td>
                  <td>
                    <StatusLabel tone={u.status === 'ACTIVE' ? 'success' : 'danger'}>{u.status}</StatusLabel>
                  </td>
                  <td className="text-xs text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="text-right">
                    {u.id === currentUser?.id ? (
                      <span className="text-xs text-muted">Current admin</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className={u.status === 'ACTIVE' ? 'text-danger hover:bg-danger-soft' : ''}
                        onClick={() => handleToggleStatus(u)}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

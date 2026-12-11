import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminSkills, moderateAdminSkill } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSkills(await fetchAdminSkills({ q, status }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const handleModerate = async (skill, nextStatus) => {
    setError('');
    setNotice('');
    try {
      await moderateAdminSkill(skill.id, nextStatus);
      setNotice(`"${skill.title}" marked as ${nextStatus}.`);
      await loadSkills();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Skill Listings Moderation</h1>
        <p className="mt-1 text-sm text-muted">Review and moderate skill listings across the platform.</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by skill title"
          className="form-control sm:max-w-sm"
          aria-label="Search skill listings"
        />
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter by status"
            placeholder="All statuses"
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
              { value: 'REMOVED', label: 'Removed' },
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
        <Spinner label="Loading skill listings..." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Owner</th>
                <th>City</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/skills/${s.id}`} className="font-semibold text-fg hover:text-accent">
                      {s.title}
                    </Link>
                    <p className="text-xs text-muted">{s.category?.name}</p>
                  </td>
                  <td className="text-muted">{s.owner?.name}</td>
                  <td className="text-muted">{s.city?.name || 'Online'}</td>
                  <td>
                    <StatusLabel
                      tone={s.status === 'ACTIVE' ? 'success' : s.status === 'REMOVED' ? 'danger' : 'neutral'}
                    >
                      {s.status}
                    </StatusLabel>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex gap-1">
                      {s.status !== 'ACTIVE' && (
                        <Button size="sm" variant="ghost" onClick={() => handleModerate(s, 'ACTIVE')}>
                          Restore
                        </Button>
                      )}
                      {s.status !== 'REMOVED' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-soft"
                          onClick={() => handleModerate(s, 'REMOVED')}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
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

import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import StatusLabel from '../../components/ui/StatusLabel';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const profile = user?.profile;

  const locationText = profile?.city
    ? [profile.locality?.name, profile.city.name, profile.city.state].filter(Boolean).join(', ')
    : 'Not set yet';

  const profileFields = [
    { label: 'Headline', done: Boolean(profile?.headline) },
    { label: 'Bio', done: Boolean(profile?.bio) },
    { label: 'City & locality', done: Boolean(profile?.cityId) },
    { label: 'Languages', done: Array.isArray(profile?.languages) && profile.languages.length > 0 },
    { label: 'Availability', done: Array.isArray(profile?.availability) && profile.availability.length > 0 },
  ];
  const completedCount = profileFields.filter((f) => f.done).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Welcome, {user?.name}</h1>
          <p className="mt-1 text-sm text-muted">
            Manage your profile and account settings. Skills and exchange statistics will appear here as Phases 3–5 are
            added.
          </p>
        </div>
        <Button as={Link} to="/dashboard/profile">
          Edit profile
        </Button>
      </header>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Account summary</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line bg-surface text-sm">
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Email</dt>
            <dd className="sm:col-span-2">{user?.email}</dd>
          </div>
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Role</dt>
            <dd className="sm:col-span-2">
              <StatusLabel tone={user?.role === 'ADMIN' ? 'accent' : 'neutral'}>{user?.role}</StatusLabel>
            </dd>
          </div>
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Location</dt>
            <dd className="sm:col-span-2">{locationText}</dd>
          </div>
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Profile completeness</dt>
            <dd className="sm:col-span-2">
              {completedCount} of {profileFields.length} details filled
            </dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Profile checklist</h2>
        <div className="mt-3 overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {profileFields.map((item) => (
                <tr key={item.label}>
                  <td>{item.label}</td>
                  <td>
                    <StatusLabel tone={item.done ? 'success' : 'warning'}>
                      {item.done ? 'Added' : 'Missing'}
                    </StatusLabel>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

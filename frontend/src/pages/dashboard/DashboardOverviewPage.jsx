import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { fetchMyOfferedSkills, fetchMyWantedSkills } from '../../services/skillService';
import { fetchMyExchangeStats } from '../../services/exchangeService';
import { fetchMyNotifications } from '../../services/notificationService';
import Button from '../../components/ui/Button';
import StatusLabel from '../../components/ui/StatusLabel';
import SuggestedMatches from '../../components/members/SuggestedMatches';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const profile = user?.profile;
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState({
    offered: 0,
    wanted: 0,
    incomingPending: 0,
    outgoingPending: 0,
    activeCount: 0,
    completedCount: 0,
    upcomingSessions: 0,
    loaded: false,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchMyOfferedSkills(),
      fetchMyWantedSkills(),
      fetchMyExchangeStats(),
      fetchMyNotifications(5),
    ])
      .then(([offered, wanted, exStats, notifData]) => {
        if (active) {
          setStats({
            offered: offered.length,
            wanted: wanted.length,
            incomingPending: exStats.incomingPending || 0,
            outgoingPending: exStats.outgoingPending || 0,
            activeCount: exStats.activeCount || 0,
            completedCount: exStats.completedCount || 0,
            upcomingSessions: exStats.upcomingSessions || 0,
            loaded: true,
          });
          setRecentActivity(notifData.notifications || []);
        }
      })
      .catch(() => {
        if (active) setStats((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      active = false;
    };
  }, []);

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
            Your skills, exchange activity, and suggested matches calculated from live database records.
          </p>
        </div>
        <Button as={Link} to="/dashboard/profile">
          Edit profile
        </Button>
      </header>

      {/* Database-driven stats summary */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Overview</h2>
        <div className="mt-3 grid grid-cols-2 divide-x divide-y divide-line border border-line bg-surface sm:grid-cols-4 lg:grid-cols-7 lg:divide-y-0">
          <Link to="/dashboard/skills" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Skills offered</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.offered : '—'}</p>
          </Link>
          <Link to="/dashboard/skills" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Skills wanted</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.wanted : '—'}</p>
          </Link>
          <Link to="/dashboard/exchanges?tab=incoming" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Incoming</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.incomingPending : '—'}</p>
          </Link>
          <Link to="/dashboard/exchanges?tab=outgoing" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Outgoing</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.outgoingPending : '—'}</p>
          </Link>
          <Link to="/dashboard/exchanges?tab=active" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Active</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.activeCount : '—'}</p>
          </Link>
          <Link to="/dashboard/sessions" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Upcoming sessions</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.upcomingSessions : '—'}</p>
          </Link>
          <Link to="/dashboard/exchanges?tab=completed" className="block p-4 text-fg no-underline hover:bg-surface-muted">
            <p className="text-xs text-muted">Completed</p>
            <p className="mt-1 font-display text-2xl font-bold">{stats.loaded ? stats.completedCount : '—'}</p>
          </Link>
        </div>
      </section>

      {recentActivity.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Recent activity</h2>
            <Link to="/dashboard/notifications" className="text-xs font-medium">
              View all
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-line border border-line bg-surface text-sm">
            {recentActivity.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <p className="font-medium text-fg">{item.title}</p>
                  <p className="text-xs text-muted">{item.message}</p>
                </div>
                <span className="shrink-0 text-xs text-muted">
                  {new Date(item.createdAt).toLocaleDateString('en-IN')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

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

      <section className="border border-line bg-surface p-5">
        <SuggestedMatches limit={4} />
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

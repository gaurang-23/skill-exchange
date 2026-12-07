import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { fetchPublicProfile } from '../../services/profileService';
import { getErrorMessage } from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { AVAILABILITY_SLOT_OPTIONS, TEACHING_FORMAT_OPTIONS } from '../../utils/constants';

const FORMAT_LABELS = Object.fromEntries(TEACHING_FORMAT_OPTIONS.map((o) => [o.value, o.label]));
const SLOT_LABELS = Object.fromEntries(AVAILABILITY_SLOT_OPTIONS.map((o) => [o.value, o.label]));

export default function PublicProfilePage() {
  const { userId } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchPublicProfile(userId);
        if (active) setMember(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <div className="container-page py-12">
        <Spinner label="Loading member profile..." />
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="container-page py-12">
        <Alert title="Profile unavailable">{error || 'Member not found.'}</Alert>
        <Button as={Link} to="/members" variant="secondary" className="mt-4">
          Back to Discover Members
        </Button>
      </div>
    );
  }

  const profile = member.profile || {};
  const locationText = profile.city
    ? [profile.locality?.name, profile.city.name, profile.city.state].filter(Boolean).join(', ')
    : 'Location not specified';

  const initials = member.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container-page py-12">
      <div className="max-w-3xl space-y-8">
        <header className="flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-center">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={member.name}
              className="h-20 w-20 rounded-md border border-line object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-2xl font-bold text-fg">
              {initials}
            </div>
          )}

          <div>
            <h1 className="font-display text-3xl font-bold">{member.name}</h1>
            {profile.headline && <p className="mt-1 text-base text-muted">{profile.headline}</p>}
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>{locationText}</span>
            </p>
          </div>
        </header>

        {profile.bio && (
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">About</h2>
            <p className="mt-2 whitespace-pre-line text-fg">{profile.bio}</p>
          </section>
        )}

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Teaching & Learning Details</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line bg-surface text-sm">
            <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
              <dt className="text-muted">Preferred format</dt>
              <dd className="sm:col-span-2">{FORMAT_LABELS[profile.preferredFormat] || 'Both'}</dd>
            </div>
            <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
              <dt className="text-muted">Languages</dt>
              <dd className="sm:col-span-2">
                {Array.isArray(profile.languages) && profile.languages.length > 0
                  ? profile.languages.join(', ')
                  : 'Not specified'}
              </dd>
            </div>
            <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
              <dt className="text-muted">Availability</dt>
              <dd className="sm:col-span-2">
                {Array.isArray(profile.availability) && profile.availability.length > 0
                  ? profile.availability.map((slot) => SLOT_LABELS[slot] || slot).join(', ')
                  : 'Not specified'}
              </dd>
            </div>
            {profile.learningPreferences && (
              <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
                <dt className="text-muted">Learning preferences</dt>
                <dd className="sm:col-span-2">{profile.learningPreferences}</dd>
              </div>
            )}
          </dl>
        </section>

        <p className="border-t border-line pt-6 text-sm text-muted">
          Offered skills, wanted skills, reviews, and the Request Exchange button will appear here once Phases 3, 5,
          and 7 are completed.
        </p>
      </div>
    </div>
  );
}

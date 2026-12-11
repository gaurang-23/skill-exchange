import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import Button from '../ui/Button';
import { FORMAT_LABELS } from '../../utils/constants';

const getInitials = (name = 'M') =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

// One row in Discover Members: profile summary on the left, skills in the middle.
export default function MemberListItem({ member }) {
  const profile = member.profile || {};
  const locationText = profile.city
    ? [profile.locality?.name, profile.city.name].filter(Boolean).join(', ')
    : 'Location not set';

  const offered = member.offeredSkills || [];
  const wanted = member.wantedSkills || [];

  return (
    <article className="grid gap-5 py-6 md:grid-cols-12">
      <div className="flex gap-4 md:col-span-5">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={member.name}
            className="h-14 w-14 shrink-0 rounded-md border border-line object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-lg font-bold">
            {getInitials(member.name)}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            <Link to={`/members/${member.id}`} className="text-fg no-underline hover:text-accent">
              {member.name}
            </Link>
          </h2>
          {profile.headline && <p className="text-sm text-muted">{profile.headline}</p>}
          <div className="mt-2 space-y-0.5 text-xs text-muted">
            <p className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {locationText}
            </p>
            <p className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
              {member.averageRating ? `${member.averageRating} (${member.reviewCount} reviews)` : 'No reviews yet'}
              <span className="mx-1">·</span>
              {member.completedExchanges} completed
            </p>
            <p>
              Prefers {FORMAT_LABELS[profile.preferredFormat] || 'Both'}
              {Array.isArray(profile.languages) && profile.languages.length > 0
                ? ` · ${profile.languages.join(', ')}`
                : ''}
            </p>
          </div>
        </div>
      </div>

      <dl className="space-y-2 text-sm md:col-span-5">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Teaches</dt>
          <dd className="mt-0.5">
            {offered.length > 0
              ? offered.slice(0, 4).map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && ', '}
                    <Link to={`/skills/${s.id}`} className="text-fg hover:text-accent">
                      {s.title}
                    </Link>
                  </span>
                ))
              : 'No skills listed'}
            {offered.length > 4 && <span className="text-muted"> +{offered.length - 4} more</span>}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Wants to learn</dt>
          <dd className="mt-0.5 text-muted">
            {wanted.length > 0 ? wanted.slice(0, 4).map((w) => w.title).join(', ') : 'Not specified'}
            {wanted.length > 4 && ` +${wanted.length - 4} more`}
          </dd>
        </div>
      </dl>

      <div className="flex items-start md:col-span-2 md:justify-end">
        <Button as={Link} to={`/members/${member.id}`} variant="secondary" size="sm">
          View Profile
        </Button>
      </div>
    </article>
  );
}

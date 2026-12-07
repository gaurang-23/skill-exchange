import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import Button from '../ui/Button';
import { FORMAT_LABELS, LEVEL_LABELS } from '../../utils/constants';

// Clean editorial row for a single skill listing (avoids pill clutter).
export default function SkillListItem({ skill }) {
  const ownerName = skill.owner?.name || 'Member';
  const avatarUrl = skill.owner?.profile?.avatarUrl;
  const initials = ownerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const locationText = skill.city
    ? [skill.locality?.name, skill.city.name].filter(Boolean).join(', ')
    : 'Online';

  const shortDescription =
    skill.description && skill.description.length > 180
      ? `${skill.description.slice(0, 177).trim()}...`
      : skill.description;

  return (
    <article className="flex flex-col justify-between gap-5 py-6 md:flex-row md:items-start">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="font-semibold uppercase tracking-wider text-accent">{skill.category?.name}</span>
          <span>·</span>
          <span>{LEVEL_LABELS[skill.experienceLevel] || skill.experienceLevel}</span>
          <span>·</span>
          <span>{FORMAT_LABELS[skill.teachingFormat] || skill.teachingFormat}</span>
          <span>·</span>
          <span>{skill.language}</span>
        </div>

        <h2 className="text-xl font-semibold text-fg">
          <Link to={`/skills/${skill.id}`} className="text-fg no-underline hover:text-accent">
            {skill.title}
          </Link>
        </h2>

        <p className="max-w-2xl text-sm text-muted">{shortDescription}</p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
          <Link to={`/members/${skill.owner?.id}`} className="inline-flex items-center gap-2 text-fg no-underline hover:text-accent">
            {avatarUrl ? (
              <img src={avatarUrl} alt={ownerName} className="h-7 w-7 rounded-sm border border-line object-cover" />
            ) : (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-line bg-surface-muted text-xs font-semibold text-fg">
                {initials}
              </span>
            )}
            <span className="font-medium">{ownerName}</span>
          </Link>

          <span className="inline-flex items-center gap-1 text-muted">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locationText}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-muted">
            <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
            <span>
              {skill.ownerRating ? `${skill.ownerRating} (${skill.ownerReviewCount})` : 'New member'}
            </span>
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 md:flex-col md:items-end">
        <Button as={Link} to={`/skills/${skill.id}`} size="sm">
          View Skill
        </Button>
        {skill.owner?.id && (
          <Button as={Link} to={`/members/${skill.owner.id}`} variant="ghost" size="sm">
            View Profile
          </Button>
        )}
      </div>
    </article>
  );
}

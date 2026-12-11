import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Star } from 'lucide-react';
import { fetchSkillById } from '../../services/skillService';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import ExchangeRequestModal from '../../components/exchanges/ExchangeRequestModal';
import ReportModal from '../../components/ui/ReportModal';
import { FORMAT_LABELS, LEVEL_LABELS, SLOT_LABELS } from '../../utils/constants';

export default function SkillDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchSkillById(id)
      .then((data) => {
        if (active) setSkill(data);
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
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-12">
        <Spinner label="Loading skill details..." />
      </div>
    );
  }

  if (error || !skill) {
    return (
      <div className="container-page py-12">
        <Alert title="Skill unavailable">{error || 'Skill listing not found.'}</Alert>
        <Button as={Link} to="/skills" variant="secondary" className="mt-4">
          Back to Browse Skills
        </Button>
      </div>
    );
  }

  const owner = skill.owner;
  const isOwnListing = isAuthenticated && user?.id === owner?.id;
  const locationText = skill.city
    ? [skill.locality?.name, skill.city.name, skill.city.state].filter(Boolean).join(', ')
    : 'Online (any location)';

  const initials = (owner?.name || 'M')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container-page py-10">
      <Link
        to="/skills"
        className="inline-flex items-center gap-1.5 text-sm text-muted no-underline hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Browse Skills</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Main skill info */}
        <article className="space-y-8 lg:col-span-8">
          <header className="border-b border-line pb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">{skill.category?.name}</p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{skill.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span>{LEVEL_LABELS[skill.experienceLevel] || skill.experienceLevel}</span>
              <span>·</span>
              <span>{FORMAT_LABELS[skill.teachingFormat] || skill.teachingFormat}</span>
              <span>·</span>
              <span>Language: {skill.language}</span>
            </div>
          </header>

          {skill.imageUrl && (
            <img
              src={skill.imageUrl}
              alt={skill.title}
              className="max-h-80 w-full rounded-md border border-line object-cover"
            />
          )}

          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">About this skill</h2>
            <p className="mt-3 whitespace-pre-line text-fg">{skill.description}</p>
          </section>

          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Details</h2>
            <dl className="mt-3 divide-y divide-line border-y border-line bg-surface text-sm">
              <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
                <dt className="text-muted">Location</dt>
                <dd className="inline-flex items-center gap-1.5 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
                  <span>{locationText}</span>
                </dd>
              </div>
              <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
                <dt className="text-muted">Availability</dt>
                <dd className="sm:col-span-2">
                  {Array.isArray(skill.availability) && skill.availability.length > 0
                    ? skill.availability.map((s) => SLOT_LABELS[s] || s).join(', ')
                    : 'Flexible / by mutual agreement'}
                  {skill.availabilityNote && <p className="mt-1 text-muted">{skill.availabilityNote}</p>}
                </dd>
              </div>
              {skill.portfolioUrl && (
                <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Sample / Portfolio</dt>
                  <dd className="sm:col-span-2">
                    <a
                      href={skill.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 break-all"
                    >
                      <span>{skill.portfolioUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
                <dt className="text-muted">Listed on</dt>
                <dd className="sm:col-span-2">{new Date(skill.createdAt).toLocaleDateString('en-IN')}</dd>
              </div>
            </dl>
          </section>
        </article>

        {/* Teacher sidebar & exchange action */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-line bg-surface p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Taught by</h2>

            <div className="mt-4 flex items-center gap-3">
              {owner?.profile?.avatarUrl ? (
                <img
                  src={owner.profile.avatarUrl}
                  alt={owner.name}
                  className="h-12 w-12 rounded-md border border-line object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-lg font-bold">
                  {initials}
                </div>
              )}
              <div>
                <Link to={`/members/${owner?.id}`} className="font-semibold text-fg no-underline hover:text-accent">
                  {owner?.name}
                </Link>
                {owner?.profile?.headline && <p className="text-xs text-muted">{owner.profile.headline}</p>}
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                  <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                  <span>
                    {skill.ownerRating
                      ? `${skill.ownerRating} (${skill.ownerReviewCount} reviews)`
                      : 'No reviews yet'}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-line pt-5">
              <p className="text-xs font-medium text-muted">Skill Exchange — No Payment Required</p>

              {isOwnListing ? (
                <Button as={Link} to="/dashboard/skills" variant="secondary" className="w-full">
                  Manage in My Skills
                </Button>
              ) : isAuthenticated ? (
                <Button onClick={() => setModalOpen(true)} className="w-full">
                  Request Skill Exchange
                </Button>
              ) : (
                <Button as={Link} to="/login" className="w-full">
                  Log in to request exchange
                </Button>
              )}

              <Button as={Link} to={`/members/${owner?.id}`} variant="secondary" className="w-full">
                View full profile
              </Button>

              {isAuthenticated && !isOwnListing && (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="mt-2 block w-full text-center text-xs text-muted hover:text-danger hover:underline"
                >
                  Report this listing
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ExchangeRequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        partner={owner}
        defaultRequestedSkill={skill}
      />

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report skill listing"
        target={{ skillListingId: skill.id, reportedUserId: owner?.id }}
      />
    </div>
  );
}

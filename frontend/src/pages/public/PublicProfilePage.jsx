import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import { fetchPublicProfile } from '../../services/profileService';
import { fetchUserReviews } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import ExchangeRequestModal from '../../components/exchanges/ExchangeRequestModal';
import ReportModal from '../../components/ui/ReportModal';
import { FORMAT_LABELS, LEVEL_LABELS, SLOT_LABELS } from '../../utils/constants';

export default function PublicProfilePage() {
  const { userId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [member, setMember] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [profileData, reviewList] = await Promise.all([
          fetchPublicProfile(userId),
          fetchUserReviews(userId).catch(() => []),
        ]);
        if (active) {
          setMember(profileData);
          setReviews(reviewList);
        }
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

  const isOwnProfile = isAuthenticated && user?.id === member.id;
  const hasOfferedSkills = Array.isArray(member.offeredSkills) && member.offeredSkills.length > 0;

  const openExchangeModal = (skill = null) => {
    setSelectedSkill(skill);
    setModalOpen(true);
  };

  return (
    <div className="container-page py-12">
      <div className="max-w-3xl space-y-8">
        <header className="flex flex-col justify-between gap-5 border-b border-line pb-8 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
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
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>{locationText}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 text-coral" aria-hidden="true" />
                  <span>
                    {member.averageRating
                      ? `${member.averageRating} (${member.reviewCount} reviews)`
                      : 'No reviews yet'}
                  </span>
                </span>
                <span>{member.completedExchanges || 0} completed exchanges</span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {isOwnProfile ? (
              <Button as={Link} to="/dashboard/profile" variant="secondary" size="sm">
                Edit my profile
              </Button>
            ) : hasOfferedSkills ? (
              isAuthenticated ? (
                <Button onClick={() => openExchangeModal(null)}>Request Skill Exchange</Button>
              ) : (
                <Button as={Link} to="/login">
                  Log in to request exchange
                </Button>
              )
            ) : null}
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

        {/* Skills offered */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Skills offered ({member.offeredSkills?.length || 0})
          </h2>
          {member.offeredSkills && member.offeredSkills.length > 0 ? (
            <ul className="mt-3 divide-y divide-line border-y border-line bg-surface">
              {member.offeredSkills.map((skill) => (
                <li key={skill.id} className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center">
                  <div>
                    <Link to={`/skills/${skill.id}`} className="font-semibold text-fg no-underline hover:text-accent">
                      {skill.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {skill.category?.name} · {LEVEL_LABELS[skill.experienceLevel] || skill.experienceLevel} ·{' '}
                      {FORMAT_LABELS[skill.teachingFormat] || skill.teachingFormat} · {skill.language}
                    </p>
                  </div>
                  <Button as={Link} to={`/skills/${skill.id}`} variant="secondary" size="sm">
                    View skill
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">No skills offered yet.</p>
          )}
        </section>

        {/* Skills wanted */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Skills wanted ({member.wantedSkills?.length || 0})
          </h2>
          {member.wantedSkills && member.wantedSkills.length > 0 ? (
            <ul className="mt-3 divide-y divide-line border-y border-line bg-surface">
              {member.wantedSkills.map((item) => (
                <li key={item.id} className="px-4 py-3 text-sm">
                  <p className="font-medium text-fg">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.category?.name} · Prefers {FORMAT_LABELS[item.preferredFormat] || item.preferredFormat}
                    {item.notes ? ` — ${item.notes}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">No wanted skills listed yet.</p>
          )}
        </section>

        {/* Reviews */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Reviews ({reviews.length})
          </h2>
          {reviews.length > 0 ? (
            <ul className="mt-3 divide-y divide-line border-y border-line bg-surface">
              {reviews.map((rev) => (
                <li key={rev.id} className="px-4 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <Link to={`/members/${rev.reviewer?.id}`} className="font-semibold text-fg hover:text-accent">
                      {rev.reviewer?.name}
                    </Link>
                    <span className="inline-flex items-center gap-1 font-semibold text-fg">
                      <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                      {rev.rating} / 5
                    </span>
                  </div>
                  {rev.comment && <p className="mt-1.5 text-sm text-fg">{rev.comment}</p>}
                  <p className="mt-1.5 text-xs text-muted">
                    {rev.exchange?.requestedSkill?.title ? `${rev.exchange.requestedSkill.title} · ` : ''}
                    {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">No reviews yet.</p>
          )}
        </section>

        {isAuthenticated && !isOwnProfile && (
          <div className="border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="text-xs text-muted hover:text-danger hover:underline"
            >
              Report this member
            </button>
          </div>
        )}
      </div>

      <ExchangeRequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        partner={member}
        partnerSkills={member.offeredSkills || []}
        defaultRequestedSkill={selectedSkill}
      />

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title={`Report ${member.name}`}
        target={{ reportedUserId: member.id }}
      />
    </div>
  );
}

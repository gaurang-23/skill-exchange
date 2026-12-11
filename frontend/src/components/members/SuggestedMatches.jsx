import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { fetchMyMatches } from '../../services/memberService';
import { getErrorMessage } from '../../services/api';
import useLocationFilter from '../../hooks/useLocationFilter';
import Spinner from '../ui/Spinner';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import { FORMAT_LABELS, LEVEL_LABELS } from '../../utils/constants';

// Shows rule-based matches for the logged-in user with the reasons behind each one.
export default function SuggestedMatches({ limit = 5, title = 'Suggested matches for you' }) {
  const { citySlug } = useLocationFilter();
  const [data, setData] = useState({ matches: [], reason: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchMyMatches({ city: citySlug, limit })
      .then((result) => {
        if (active) setData(result);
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
  }, [citySlug, limit]);

  return (
    <section>
      <div className="flex items-end justify-between gap-3 border-b border-line pb-2">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-xs text-muted">
            Rule-based suggestions from your wanted skills, preferred format, city, languages and availability.
          </p>
        </div>
      </div>

      {loading && <Spinner label="Finding matches..." />}
      {!loading && error && (
        <div className="mt-3">
          <Alert title="Could not load matches">{error}</Alert>
        </div>
      )}

      {!loading && !error && data.reason === 'NO_WANTED_SKILLS' && (
        <p className="mt-3 text-sm text-muted">
          Add the skills you want to learn and we will suggest members who teach them.{' '}
          <Link to="/dashboard/skills">Add wanted skills</Link>
        </p>
      )}

      {!loading && !error && data.reason === 'NO_MATCHES' && (
        <p className="mt-3 text-sm text-muted">
          No members currently teach the skills you want. Try changing the browsing city or adding more wanted skills.
        </p>
      )}

      {!loading && !error && data.matches.length > 0 && (
        <ol className="divide-y divide-line">
          {data.matches.map(({ listing, reasons, score }) => (
            <li key={listing.id} className="grid gap-3 py-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <Link to={`/skills/${listing.id}`} className="font-semibold text-fg no-underline hover:text-accent">
                  {listing.title}
                </Link>
                <p className="text-sm text-muted">
                  by{' '}
                  <Link to={`/members/${listing.owner?.id}`} className="text-fg">
                    {listing.owner?.name}
                  </Link>
                </p>
                <p className="mt-1 text-xs text-muted">
                  {listing.category?.name} · {LEVEL_LABELS[listing.experienceLevel]} ·{' '}
                  {FORMAT_LABELS[listing.teachingFormat]}
                  {listing.city ? ` · ${listing.city.name}` : ''}
                </p>
              </div>
              <ul className="space-y-1 text-sm md:col-span-5">
                {reasons.map((reason) => (
                  <li key={reason} className="flex gap-1.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-start justify-between gap-2 md:col-span-2 md:flex-col md:items-end">
                <span className="text-xs text-muted" title="Total points from the matching rules">
                  Match score {score}
                </span>
                <Button as={Link} to={`/skills/${listing.id}`} size="sm" variant="secondary">
                  View
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

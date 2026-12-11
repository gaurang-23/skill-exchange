import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { fetchMembers } from '../../services/memberService';
import { fetchCategories } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import useLocationFilter from '../../hooks/useLocationFilter';
import MemberListItem from '../../components/members/MemberListItem';
import SuggestedMatches from '../../components/members/SuggestedMatches';
import LocationSelector from '../../components/layout/LocationSelector';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { TEACHING_FORMAT_OPTIONS } from '../../utils/constants';

const MEMBER_SORT_OPTIONS = [
  { value: 'rating_desc', label: 'Highest rated' },
  { value: 'newest', label: 'Newest members' },
  { value: 'name_asc', label: 'Name (A–Z)' },
];

export default function DiscoverMembersPage() {
  const { isAuthenticated } = useAuth();
  const { citySlug, selectedCity, cityLabel, isAllCities } = useLocationFilter();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const format = searchParams.get('format') || '';
  const locality = searchParams.get('locality') || '';
  const sort = searchParams.get('sort') || 'rating_desc';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(q);
  useEffect(() => setSearchInput(q), [q]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  // A locality only makes sense inside its own city - clear it when the city changes
  useEffect(() => {
    if (!locality) return;
    const belongs = selectedCity?.localities?.some((l) => String(l.id) === locality);
    if (selectedCity && !belongs) {
      const next = new URLSearchParams(searchParams);
      next.delete('locality');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchMembers({ city: citySlug, locality, q, category, format, sort, page, limit: 10 })
      .then(({ members: rows, pagination: meta }) => {
        if (!active) return;
        setMembers(rows);
        setPagination(meta);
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
  }, [citySlug, locality, q, category, format, sort, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c.slug, label: c.name })),
    [categories]
  );
  const localityOptions = useMemo(
    () => (selectedCity?.localities || []).map((l) => ({ value: String(l.id), label: l.name })),
    [selectedCity]
  );

  const hasFilters = Boolean(q || category || format || locality);

  return (
    <div className="container-page py-10">
      <header className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Discover Members</h1>
        <p className="mt-2 max-w-2xl text-muted">
          People in <span className="font-medium text-fg">{cityLabel}</span> who are sharing their skills. Change the
          city to explore other parts of Maharashtra.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam({ q: searchInput.trim() });
          }}
          className="mt-6 grid gap-3 md:grid-cols-12"
          role="search"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or skill taught"
              className="form-control pl-9"
              aria-label="Search members"
            />
          </div>
          <LocationSelector id="members-city" className="md:col-span-3" />
          <div className="md:col-span-2">
            <Button type="submit" className="w-full">
              Search
            </Button>
          </div>
          <div className="md:col-span-2">
            <Select
              aria-label="Sort members"
              name="member-sort"
              options={MEMBER_SORT_OPTIONS}
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value })}
            />
          </div>
        </form>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Select
            aria-label="Filter by category"
            name="member-category"
            placeholder="Any category"
            options={categoryOptions}
            value={category}
            onChange={(e) => updateParam({ category: e.target.value })}
          />
          <Select
            aria-label="Filter by teaching format"
            name="member-format"
            placeholder="Any teaching format"
            options={TEACHING_FORMAT_OPTIONS}
            value={format}
            onChange={(e) => updateParam({ format: e.target.value })}
          />
          <Select
            aria-label="Filter by locality"
            name="member-locality"
            placeholder={isAllCities ? 'Choose a city to filter localities' : 'All localities'}
            options={localityOptions}
            value={locality}
            disabled={isAllCities || localityOptions.length === 0}
            onChange={(e) => updateParam({ locality: e.target.value })}
          />
        </div>
      </header>

      {isAuthenticated && (
        <div className="mt-8 border border-line bg-surface p-5">
          <SuggestedMatches limit={5} />
        </div>
      )}

      <section className="mt-8">
        {!loading && !error && pagination && (
          <div className="flex items-center justify-between border-b border-line pb-3 text-sm text-muted">
            <p>
              <span className="font-medium text-fg">{pagination.total}</span>{' '}
              {pagination.total === 1 ? 'member' : 'members'} found
            </p>
            {hasFilters && (
              <button
                type="button"
                className="text-xs font-medium text-accent hover:underline"
                onClick={() => setSearchParams({})}
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {loading && <Spinner label="Loading members..." />}
        {!loading && error && <Alert title="Could not load members">{error}</Alert>}

        {!loading && !error && members.length === 0 && (
          <div className="mt-4">
            <EmptyState
              icon={Users}
              title="No members found"
              description={
                hasFilters
                  ? 'Try removing some filters.'
                  : `No members with active skills in ${cityLabel} yet. Try another city or "All of Maharashtra".`
              }
            />
          </div>
        )}

        {!loading && !error && members.length > 0 && (
          <>
            <div className="divide-y divide-line">
              {members.map((member) => (
                <MemberListItem key={member.id} member={member} />
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={(p) => updateParam({ page: p })} />
          </>
        )}
      </section>
    </div>
  );
}

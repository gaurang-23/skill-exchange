import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { fetchSkills } from '../../services/skillService';
import { fetchCategories } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import useLocationFilter from '../../hooks/useLocationFilter';
import SkillListItem from '../../components/skills/SkillListItem';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import {
  ALL_CITIES_VALUE,
  COMMON_LANGUAGES,
  EXPERIENCE_LEVEL_OPTIONS,
  SKILL_SORT_OPTIONS,
  TEACHING_FORMAT_OPTIONS,
} from '../../utils/constants';

const RATING_OPTIONS = [
  { value: '4.5', label: '4.5 & up' },
  { value: '4', label: '4.0 & up' },
  { value: '3', label: '3.0 & up' },
];

export default function BrowseSkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  // The browsing city is shared app-wide (navbar selector, default Wardha)
  const { cities, citySlug: city, selectedCity: selectedCityObj, cityLabel, isAllCities, setCity } =
    useLocationFilter();

  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Read filters from URL so back/refresh preserves state
  const qParam = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const level = searchParams.get('level') || '';
  const format = searchParams.get('format') || '';
  const locality = searchParams.get('locality') || '';
  const language = searchParams.get('language') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const includeOnline = searchParams.get('includeOnline') !== 'false';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(qParam);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  // A shared link such as /skills?city=pune switches the browsing city once
  useEffect(() => {
    const urlCity = searchParams.get('city');
    if (urlCity) {
      setCity(urlCity);
      const next = new URLSearchParams(searchParams);
      next.delete('city');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear a locality that does not belong to the newly selected city
  useEffect(() => {
    if (!locality || !cities.length) return;
    const belongs = selectedCityObj?.localities?.some((l) => String(l.id) === locality);
    if (!belongs) {
      const next = new URLSearchParams(searchParams);
      next.delete('locality');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCityObj, cities.length]);

  // Load categories once from MySQL
  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((catList) => {
        if (active) setCategories(catList);
      })
      .catch(() => {
        // Main skills fetch will surface connectivity errors
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch filtered & paginated skills from the backend whenever query params change
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchSkills({
      q: qParam,
      category,
      level,
      format,
      city,
      locality,
      language,
      minRating,
      sort,
      includeOnline: includeOnline ? 'true' : 'false',
      page,
      limit: 10,
    })
      .then(({ skills: rows, pagination: meta }) => {
        if (!active) return;
        setSkills(rows);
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
  }, [qParam, category, level, format, city, locality, language, minRating, sort, includeOnline, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    // Reset to page 1 when any filter changes unless page itself was passed
    if (!('page' in updates)) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    updateParam({ q: searchInput.trim() });
  };

  const clearAllFilters = () => {
    // Keeps the browsing city - that is changed with the city selector
    setSearchInput('');
    setSearchParams({});
  };

  const cityOptions = useMemo(
    () => [
      ...cities.map((c) => ({ value: c.slug, label: c.name })),
      { value: ALL_CITIES_VALUE, label: 'All of Maharashtra' },
    ],
    [cities]
  );

  const localityOptions = useMemo(
    () => (selectedCityObj?.localities || []).map((l) => ({ value: String(l.id), label: l.name })),
    [selectedCityObj]
  );

  const languageOptions = useMemo(
    () => COMMON_LANGUAGES.map((l) => ({ value: l, label: l })),
    []
  );

  const hasActiveFilters = Boolean(qParam || category || level || format || locality || language || minRating);

  return (
    <div className="container-page py-10">
      <header className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Browse Skills</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Skills offered by members in <span className="font-medium text-fg">{cityLabel}</span>
          {!isAllCities && includeOnline ? ', plus online-only skills from anywhere' : ''}. Filter by category, level,
          format, language or rating.
        </p>

        {/* Search & sort bar */}
        <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row" role="search">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search skills by title or keyword (e.g. React, Tabla, Spoken English)"
              className="form-control pl-9"
              aria-label="Search skills"
            />
          </div>
          <Button type="submit">Search</Button>
          <div className="w-full sm:w-52">
            <Select
              aria-label="Sort skills"
              name="sort"
              options={SKILL_SORT_OPTIONS}
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value })}
            />
          </div>
        </form>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Filter sidebar */}
        <aside className="space-y-6 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-accent hover:underline"
              >
                Reset all
              </button>
            )}
          </div>

          {/* Categories list */}
          <div>
            <p className="form-label">Category</p>
            <ul className="max-h-56 space-y-1 overflow-y-auto border border-line bg-surface p-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => updateParam({ category: '' })}
                  className={`flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left ${
                    !category ? 'bg-accent-soft font-semibold text-accent' : 'text-fg hover:bg-surface-muted'
                  }`}
                >
                  <span>All categories</span>
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => updateParam({ category: cat.slug })}
                    className={`flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left ${
                      category === cat.slug
                        ? 'bg-accent-soft font-semibold text-accent'
                        : 'text-fg hover:bg-surface-muted'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="ml-2 text-xs text-muted">{cat.activeListingCount}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <Select
            label="City"
            name="filter-city"
            options={cityOptions}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              updateParam({ locality: '' });
            }}
          />

          {selectedCityObj && localityOptions.length > 0 && (
            <Select
              label="Locality"
              name="filter-locality"
              placeholder="All localities"
              options={localityOptions}
              value={locality}
              onChange={(e) => updateParam({ locality: e.target.value })}
            />
          )}

          {!isAllCities && (
            <label className="flex items-start gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={includeOnline}
                onChange={(e) => updateParam({ includeOnline: e.target.checked ? 'true' : 'false' })}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <span>Include online-only skills from other cities</span>
            </label>
          )}

          <Select
            label="Experience level"
            name="filter-level"
            placeholder="Any level"
            options={EXPERIENCE_LEVEL_OPTIONS}
            value={level}
            onChange={(e) => updateParam({ level: e.target.value })}
          />

          <Select
            label="Teaching format"
            name="filter-format"
            placeholder="Any format"
            options={TEACHING_FORMAT_OPTIONS}
            value={format}
            onChange={(e) => updateParam({ format: e.target.value })}
          />

          <Select
            label="Language"
            name="filter-language"
            placeholder="Any language"
            options={languageOptions}
            value={language}
            onChange={(e) => updateParam({ language: e.target.value })}
          />

          <Select
            label="Minimum teacher rating"
            name="filter-rating"
            placeholder="Any rating"
            options={RATING_OPTIONS}
            value={minRating}
            onChange={(e) => updateParam({ minRating: e.target.value })}
          />
        </aside>

        {/* Results list */}
        <section className="lg:col-span-9">
          {!loading && !error && pagination && (
            <p className="border-b border-line pb-3 text-sm text-muted">
              Showing <span className="font-medium text-fg">{skills.length}</span> of{' '}
              <span className="font-medium text-fg">{pagination.total}</span> skill listings
            </p>
          )}

          {loading && <Spinner label="Loading skill listings..." />}

          {!loading && error && <Alert title="Could not load skills">{error}</Alert>}

          {!loading && !error && skills.length === 0 && (
            <div className="mt-4">
              <EmptyState
                title="No matching skill listings"
                description={
                  hasActiveFilters
                    ? 'Try widening your filters or clearing the search query.'
                    : 'No skills have been published yet. Sign in to share the first skill.'
                }
                action={
                  hasActiveFilters ? (
                    <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                      Clear filters
                    </Button>
                  ) : null
                }
              />
            </div>
          )}

          {!loading && !error && skills.length > 0 && (
            <>
              <div className="divide-y divide-line">
                {skills.map((skill) => (
                  <SkillListItem key={skill.id} skill={skill} />
                ))}
              </div>
              <Pagination pagination={pagination} onPageChange={(nextPage) => updateParam({ page: nextPage })} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

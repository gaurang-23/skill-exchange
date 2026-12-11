import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Star } from 'lucide-react';
import Button from '../../components/ui/Button';
import SkillListItem from '../../components/skills/SkillListItem';
import LocationSelector from '../../components/layout/LocationSelector';
import { fetchCategories } from '../../services/categoryService';
import { fetchSkills } from '../../services/skillService';
import { fetchMembers } from '../../services/memberService';
import useLocationFilter from '../../hooks/useLocationFilter';
import { APP_NAME } from '../../utils/constants';

// Static explanation of the exchange flow (content, not data)
const STEPS = [
  {
    title: 'List what you can teach',
    text: 'Add the skills you are comfortable teaching - Java, spoken English, tabla, baking - along with your level and whether you teach online or in person.',
  },
  {
    title: 'Add what you want to learn',
    text: 'Tell the community which skills you are looking for. The platform uses this to point you towards people who teach them.',
  },
  {
    title: 'Send an exchange request',
    text: 'Pick a skill you want to learn, offer one of yours in return and suggest a schedule. The other member can accept or decline.',
  },
  {
    title: 'Learn, then leave a review',
    text: 'Plan sessions, keep in touch through exchange messages and, once you are done, rate each other to help the next learner.',
  },
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredSkills, setFeaturedSkills] = useState([]);
  const [nearbyMembers, setNearbyMembers] = useState([]);
  const { citySlug, cityLabel, selectedCity, isAllCities } = useLocationFilter();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((cats) => {
        if (active) setCategories(cats.slice(0, 10));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Skills and members for the selected browsing city (Wardha by default)
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchSkills({ limit: 4, sort: 'newest', city: citySlug }),
      fetchMembers({ limit: 4, city: citySlug }),
    ])
      .then(([skillsRes, membersRes]) => {
        if (!active) return;
        setFeaturedSkills(skillsRes.skills || []);
        setNearbyMembers(membersRes.members || []);
      })
      .catch(() => {
        // Keep the landing page usable if the backend is offline
      });
    return () => {
      active = false;
    };
  }, [citySlug]);

  const placeName = isAllCities ? 'Maharashtra' : selectedCity?.name || 'Wardha';

  const handleSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/skills?q=${encodeURIComponent(q)}` : '/skills');
  };

  return (
    <>
      {/* Editorial hero */}
      <section className="border-b border-line">
        <div className="container-page grid gap-10 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-wider text-coral">Teach one skill, learn another</p>
            <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
              Learn from people around you, and share what you already know.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              {APP_NAME} connects people who want to swap skills instead of paying for classes. A Java developer can
              learn UI design from a designer who wants to learn Java - starting with members in Wardha and across
              Maharashtra.
            </p>

            <form onSubmit={handleSearch} className="mt-8 max-w-xl space-y-2" role="search">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="hero-search" className="sr-only">
                  Search skills
                </label>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="hero-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try 'Spoken English', 'Guitar' or 'React'"
                    className="form-control py-2.5 pl-9"
                  />
                </div>
                <Button type="submit" size="lg">
                  Search skills
                </Button>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted">
                <span>Browsing in</span>
                <LocationSelector id="hero-city" className="w-60" />
              </div>
            </form>
          </div>

          <aside className="md:col-span-5 md:border-l md:border-line md:pl-10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">How a swap looks</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
              <div className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-muted">Member A</dt>
                <dd className="col-span-2">Teaches Java, wants to learn UI/UX design</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-muted">Member B</dt>
                <dd className="col-span-2">Teaches UI/UX design, wants to learn Java</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-muted">Result</dt>
                <dd className="col-span-2">Both learn something new. No money changes hands.</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-muted">
              Example for illustration. Real members and listings are loaded from the database.
            </p>
          </aside>
        </div>
      </section>

      {/* Popular categories from MySQL */}
      {categories.length > 0 && (
        <section className="border-b border-line bg-surface">
          <div className="container-page py-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold">Popular categories</h2>
                <p className="mt-1 text-sm text-muted">Explore what members are teaching across the platform.</p>
              </div>
              <Link to="/skills" className="inline-flex items-center gap-1 text-sm font-medium no-underline">
                Browse all skills <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ul className="mt-6 grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5">
              {categories.map((cat) => (
                <li key={cat.id} className="border-line sm:border-b sm:border-r sm:last:border-r-0">
                  <Link
                    to={`/skills?category=${encodeURIComponent(cat.slug)}`}
                    className="block px-4 py-3.5 text-fg no-underline transition-colors hover:bg-surface-muted"
                  >
                    <p className="font-medium">{cat.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {cat.activeListingCount} {cat.activeListingCount === 1 ? 'listing' : 'listings'}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Recent / featured skills for the selected city from MySQL */}
      {featuredSkills.length > 0 && (
        <section className="border-b border-line">
          <div className="container-page py-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold">Skills in {placeName}</h2>
                <p className="mt-1 text-sm text-muted">
                  Active listings in {cityLabel}
                  {!isAllCities ? ' and online-only skills available anywhere' : ''}.
                </p>
              </div>
              <Link to="/skills" className="inline-flex items-center gap-1 text-sm font-medium no-underline">
                View all listings <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-line border-t border-line">
              {featuredSkills.map((skill) => (
                <SkillListItem key={skill.id} skill={skill} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Members near the selected city from MySQL */}
      {nearbyMembers.length > 0 && (
        <section className="border-b border-line bg-surface">
          <div className="container-page py-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold">Members in {placeName}</h2>
                <p className="mt-1 text-sm text-muted">People teaching and learning in {cityLabel}.</p>
              </div>
              <Link to="/members" className="inline-flex items-center gap-1 text-sm font-medium no-underline">
                Discover all members <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {nearbyMembers.map((member) => {
                const profile = member.profile || {};
                const loc = profile.city
                  ? [profile.locality?.name, profile.city.name].filter(Boolean).join(', ')
                  : cityLabel;
                const initials = member.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <li key={member.id} className="border border-line bg-bg p-4">
                    <div className="flex items-center gap-3">
                      {profile.avatarUrl ? (
                        <img
                          src={profile.avatarUrl}
                          alt={member.name}
                          className="h-11 w-11 rounded-md border border-line object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-sm font-bold">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link
                          to={`/members/${member.id}`}
                          className="block truncate font-semibold text-fg no-underline hover:text-accent"
                        >
                          {member.name}
                        </Link>
                        <p className="inline-flex items-center gap-1 text-xs text-muted">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{loc}</span>
                        </p>
                      </div>
                    </div>

                    {member.offeredSkills?.length > 0 && (
                      <p className="mt-3 text-xs text-muted">
                        <span className="font-medium text-fg">Teaches:</span>{' '}
                        {member.offeredSkills
                          .slice(0, 2)
                          .map((s) => s.title)
                          .join(', ')}
                      </p>
                    )}

                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted">
                      <Star className="h-3 w-3 text-coral" aria-hidden="true" />
                      <span>
                        {member.averageRating ? `${member.averageRating} (${member.reviewCount})` : 'New member'}
                      </span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="border-b border-line bg-surface">
        <div className="container-page py-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display text-3xl font-bold">How it works</h2>
            <Link to="/how-it-works" className="inline-flex items-center gap-1 text-sm font-medium no-underline">
              Read the full guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ol className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="font-display text-3xl font-bold leading-none text-accent">{index + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1 text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Join the community */}
      <section>
        <div className="container-page flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold">Have a skill worth sharing?</h2>
            <p className="mt-2 text-muted">
              Create a free profile, list what you can teach and start exchanging with members in your city.
            </p>
          </div>
          <div className="flex gap-3">
            <Button as={Link} to="/register" size="lg">
              Create your profile
            </Button>
            <Button as={Link} to="/skills" variant="secondary" size="lg">
              Browse skills
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

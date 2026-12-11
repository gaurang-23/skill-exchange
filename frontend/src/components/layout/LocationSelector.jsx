import { MapPin } from 'lucide-react';
import useLocationFilter from '../../hooks/useLocationFilter';
import { ALL_CITIES_VALUE } from '../../utils/constants';

// City dropdown shown in the main navigation. Changing it updates the
// browsing location for Browse Skills, Discover Members and the home page.
export default function LocationSelector({ className = '', id = 'nav-city' }) {
  const { cities, citySlug, setCity } = useLocationFilter();

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Browsing city
      </label>
      <MapPin
        className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <select
        id={id}
        value={citySlug}
        onChange={(e) => setCity(e.target.value)}
        className="h-9 w-full rounded-md border border-line bg-surface py-1 pl-8 pr-7 text-sm text-fg focus:border-accent focus:outline-none"
        title="Choose the city you want to browse"
      >
        {cities.length === 0 && <option value={citySlug}>Wardha, Maharashtra</option>}
        {cities.map((city) => (
          <option key={city.id} value={city.slug}>
            {city.name}, {city.state}
          </option>
        ))}
        <option value={ALL_CITIES_VALUE}>All of Maharashtra</option>
      </select>
    </div>
  );
}

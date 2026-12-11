import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCities } from '../services/locationService';
import { ALL_CITIES_VALUE, CITY_STORAGE_KEY, DEFAULT_CITY_SLUG } from '../utils/constants';

export const LocationContext = createContext(null);

const getSavedCity = () => {
  try {
    return localStorage.getItem(CITY_STORAGE_KEY) || DEFAULT_CITY_SLUG;
  } catch {
    return DEFAULT_CITY_SLUG;
  }
};

// Holds the selected browsing city. Wardha is the default for first-time visitors.
// The value is a city slug (e.g. "wardha") or "all" for every Maharashtra city.
// Cities themselves are loaded from MySQL, never hardcoded.
export function LocationProvider({ children }) {
  const [cities, setCities] = useState([]);
  const [citySlug, setCitySlug] = useState(getSavedCity);
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCities()
      .then((list) => {
        if (!active) return;
        setCities(list);
        // If a saved slug no longer exists, fall back to the default city from the database
        setCitySlug((current) => {
          if (current === ALL_CITIES_VALUE || list.some((c) => c.slug === current)) return current;
          return list.find((c) => c.isDefault)?.slug || DEFAULT_CITY_SLUG;
        });
      })
      .catch(() => {
        // Keep the default slug; pages show their own API errors
      })
      .finally(() => {
        if (active) setLoadingCities(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CITY_STORAGE_KEY, citySlug);
    } catch {
      // ignore storage errors
    }
  }, [citySlug]);

  const setCity = useCallback((slug) => {
    setCitySlug(slug || DEFAULT_CITY_SLUG);
  }, []);

  const selectedCity = useMemo(
    () => (citySlug === ALL_CITIES_VALUE ? null : cities.find((c) => c.slug === citySlug) || null),
    [cities, citySlug]
  );

  const cityLabel = citySlug === ALL_CITIES_VALUE
    ? 'All of Maharashtra'
    : selectedCity
      ? `${selectedCity.name}, ${selectedCity.state}`
      : 'Wardha, Maharashtra';

  const value = useMemo(
    () => ({
      cities,
      loadingCities,
      citySlug,
      selectedCity,
      cityLabel,
      isAllCities: citySlug === ALL_CITIES_VALUE,
      setCity,
    }),
    [cities, loadingCities, citySlug, selectedCity, cityLabel, setCity]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

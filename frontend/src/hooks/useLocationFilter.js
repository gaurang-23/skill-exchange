import { useContext } from 'react';
import { LocationContext } from '../context/LocationContext';

// Usage: const { citySlug, selectedCity, setCity } = useLocationFilter();
export default function useLocationFilter() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationFilter must be used inside <LocationProvider>');
  }
  return context;
}

// Shared frontend constants. Keep the application name in one place.
export const APP_NAME = 'Skill Exchange Platform';

// localStorage keys (THEME_STORAGE_KEY is also used by the inline script in index.html)
export const THEME_STORAGE_KEY = 'sep-theme';
export const TOKEN_STORAGE_KEY = 'sep-token';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const TEACHING_FORMAT_OPTIONS = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'IN_PERSON', label: 'In person' },
  { value: 'BOTH', label: 'Both (Online & In person)' },
];

export const AVAILABILITY_SLOT_OPTIONS = [
  { value: 'WEEKDAY_MORNINGS', label: 'Weekday mornings' },
  { value: 'WEEKDAY_EVENINGS', label: 'Weekday evenings' },
  { value: 'WEEKEND_MORNINGS', label: 'Weekend mornings' },
  { value: 'WEEKEND_EVENINGS', label: 'Weekend evenings' },
];

export const COMMON_LANGUAGES = ['Marathi', 'Hindi', 'English', 'Gujarati', 'Urdu', 'Tamil', 'Telugu', 'Kannada'];

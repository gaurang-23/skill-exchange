// Shared frontend constants. Keep the application name in one place.
export const APP_NAME = 'Skill Exchange Platform';

// localStorage keys (THEME_STORAGE_KEY is also used by the inline script in index.html)
export const THEME_STORAGE_KEY = 'sep-theme';
export const TOKEN_STORAGE_KEY = 'sep-token';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

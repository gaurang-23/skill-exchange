import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { fetchMyProfile, updateMyProfile } from '../../services/profileService';
import { fetchCities } from '../../services/locationService';
import { getErrorMessage } from '../../services/api';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';
import {
  AVAILABILITY_SLOT_OPTIONS,
  COMMON_LANGUAGES,
  TEACHING_FORMAT_OPTIONS,
} from '../../utils/constants';

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cities, setCities] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    avatarUrl: '',
    cityId: '',
    localityId: '',
    languages: [],
    preferredFormat: 'BOTH',
    availability: [],
    learningPreferences: '',
  });
  const [customLanguage, setCustomLanguage] = useState('');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [profileUser, citiesList] = await Promise.all([fetchMyProfile(), fetchCities()]);
        if (!active) return;

        setCities(citiesList);
        const p = profileUser.profile || {};
        setForm({
          name: profileUser.name || '',
          headline: p.headline || '',
          bio: p.bio || '',
          avatarUrl: p.avatarUrl || '',
          cityId: p.cityId ? String(p.cityId) : '',
          localityId: p.localityId ? String(p.localityId) : '',
          languages: Array.isArray(p.languages) ? p.languages : [],
          preferredFormat: p.preferredFormat || 'BOTH',
          availability: Array.isArray(p.availability) ? p.availability : [],
          learningPreferences: p.learningPreferences || '',
        });
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const selectedCity = useMemo(
    () => cities.find((c) => String(c.id) === String(form.cityId)) || null,
    [cities, form.cityId]
  );

  const cityOptions = useMemo(
    () => cities.map((c) => ({ value: String(c.id), label: `${c.name}, ${c.state}` })),
    [cities]
  );

  const localityOptions = useMemo(
    () => (selectedCity?.localities || []).map((l) => ({ value: String(l.id), label: l.name })),
    [selectedCity]
  );

  const handleCityChange = (event) => {
    setForm((prev) => ({
      ...prev,
      cityId: event.target.value,
      localityId: '', // reset locality when city changes
    }));
  };

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== value) : [...prev[field], value],
      };
    });
  };

  const addCustomLanguage = () => {
    const trimmed = customLanguage.trim();
    if (!trimmed) return;
    if (!form.languages.includes(trimmed)) {
      setForm((prev) => ({ ...prev, languages: [...prev.languages, trimmed] }));
    }
    setCustomLanguage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setFieldErrors({});

    if (form.name.trim().length < 2) {
      setFieldErrors({ name: 'Name must be at least 2 characters' });
      return;
    }

    setSaving(true);
    try {
      const updatedUser = await updateMyProfile({
        name: form.name.trim(),
        headline: form.headline.trim() || null,
        bio: form.bio.trim() || null,
        avatarUrl: form.avatarUrl.trim() || null,
        cityId: form.cityId ? Number(form.cityId) : null,
        localityId: form.localityId ? Number(form.localityId) : null,
        languages: form.languages,
        preferredFormat: form.preferredFormat,
        availability: form.availability,
        learningPreferences: form.learningPreferences.trim() || null,
      });

      setUser(updatedUser);
      setSuccessMessage('Your profile has been saved.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const mapped = {};
        apiErrors.forEach((e) => {
          if (e.field) mapped[e.field] = e.message;
        });
        setFieldErrors(mapped);
      }
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading your profile..." />;

  const initials = (form.name || user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex flex-col justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">My Profile</h1>
          <p className="mt-1 text-sm text-muted">
            This information appears on your public profile when other members browse skills or send requests.
          </p>
        </div>
        {user?.id && (
          <Button as={Link} to={`/members/${user.id}`} variant="secondary" size="sm">
            View public profile
          </Button>
        )}
      </header>

      {error && <Alert title="Could not save profile">{error}</Alert>}
      {successMessage && (
        <Alert variant="info" title="Saved">
          {successMessage}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 border border-line bg-surface p-6">
        {/* Basic details */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Basic information</h2>

          <div className="flex items-center gap-4">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.name || 'Profile avatar'}
                className="h-16 w-16 rounded-md border border-line object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-xl font-bold text-fg">
                {initials}
              </div>
            )}
            <div className="flex-1">
              <Input
                label="Profile picture URL (optional)"
                name="avatarUrl"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={form.avatarUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                error={fieldErrors.avatarUrl}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              error={fieldErrors.name}
              required
            />
            <Input
              label="Short headline"
              name="headline"
              placeholder="e.g. Final-year CS student & guitar hobbyist"
              value={form.headline}
              onChange={(e) => setForm((prev) => ({ ...prev, headline: e.target.value }))}
              error={fieldErrors.headline}
            />
          </div>

          <div>
            <label htmlFor="bio" className="form-label">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={4}
              className="form-control"
              placeholder="Tell other members a bit about your background, what you enjoy teaching, and how you like to learn."
              value={form.bio}
              onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
            />
            {fieldErrors.bio && <p className="form-error">{fieldErrors.bio}</p>}
          </div>
        </section>

        {/* Location */}
        <section className="space-y-4 border-t border-line pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Location</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="City"
              name="cityId"
              placeholder="Select a city"
              options={cityOptions}
              value={form.cityId}
              onChange={handleCityChange}
              error={fieldErrors.cityId}
            />
            <Select
              label="Locality"
              name="localityId"
              placeholder={form.cityId ? 'Select a locality' : 'Choose a city first'}
              options={localityOptions}
              value={form.localityId}
              onChange={(e) => setForm((prev) => ({ ...prev, localityId: e.target.value }))}
              disabled={!form.cityId || localityOptions.length === 0}
              error={fieldErrors.localityId}
            />
          </div>
        </section>

        {/* Languages & Preferences */}
        <section className="space-y-4 border-t border-line pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Languages & Preferences</h2>

          <div>
            <p className="form-label">Preferred languages</p>
            <div className="flex flex-wrap gap-3">
              {COMMON_LANGUAGES.map((lang) => (
                <label key={lang} className="inline-flex items-center gap-2 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={form.languages.includes(lang)}
                    onChange={() => toggleArrayItem('languages', lang)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>{lang}</span>
                </label>
              ))}
            </div>

            {form.languages.filter((l) => !COMMON_LANGUAGES.includes(l)).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
                {form.languages
                  .filter((l) => !COMMON_LANGUAGES.includes(l))
                  .map((lang) => (
                    <span key={lang} className="inline-flex items-center gap-1 border border-line px-2 py-0.5">
                      {lang}
                      <button
                        type="button"
                        onClick={() => toggleArrayItem('languages', lang)}
                        className="text-danger hover:underline"
                        aria-label={`Remove ${lang}`}
                      >
                        x
                      </button>
                    </span>
                  ))}
              </div>
            )}

            <div className="mt-3 flex max-w-sm gap-2">
              <input
                type="text"
                value={customLanguage}
                onChange={(e) => setCustomLanguage(e.target.value)}
                placeholder="Add another language"
                className="form-control"
              />
              <Button variant="secondary" size="sm" onClick={addCustomLanguage}>
                Add
              </Button>
            </div>
          </div>

          <div className="max-w-sm">
            <Select
              label="Preferred teaching / learning format"
              name="preferredFormat"
              options={TEACHING_FORMAT_OPTIONS}
              value={form.preferredFormat}
              onChange={(e) => setForm((prev) => ({ ...prev, preferredFormat: e.target.value }))}
              error={fieldErrors.preferredFormat}
            />
          </div>

          <div>
            <p className="form-label">Usual availability</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {AVAILABILITY_SLOT_OPTIONS.map((slot) => (
                <label key={slot.value} className="inline-flex items-center gap-2 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={form.availability.includes(slot.value)}
                    onChange={() => toggleArrayItem('availability', slot.value)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>{slot.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="learningPreferences" className="form-label">
              Learning preferences
            </label>
            <textarea
              id="learningPreferences"
              name="learningPreferences"
              rows={3}
              className="form-control"
              placeholder="e.g. Prefer hands-on practice sessions, weekend meetups near Ramnagar, or 1-hour evening calls."
              value={form.learningPreferences}
              onChange={(e) => setForm((prev) => ({ ...prev, learningPreferences: e.target.value }))}
            />
          </div>
        </section>

        <div className="flex justify-end border-t border-line pt-5">
          <Button type="submit" loading={saving}>
            Save profile
          </Button>
        </div>
      </form>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { fetchCategories } from '../../services/categoryService';
import { fetchCities } from '../../services/locationService';
import {
  createOfferedSkill,
  createWantedSkill,
  deleteOfferedSkill,
  deleteWantedSkill,
  fetchMyOfferedSkills,
  fetchMyWantedSkills,
  updateOfferedSkill,
  updateOfferedSkillStatus,
  updateWantedSkill,
} from '../../services/skillService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';
import {
  AVAILABILITY_SLOT_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  FORMAT_LABELS,
  LEVEL_LABELS,
  TEACHING_FORMAT_OPTIONS,
} from '../../utils/constants';

const EMPTY_OFFERED = {
  title: '',
  categoryId: '',
  description: '',
  experienceLevel: 'INTERMEDIATE',
  teachingFormat: 'BOTH',
  language: 'English',
  cityId: '',
  localityId: '',
  availability: [],
  availabilityNote: '',
  imageUrl: '',
  portfolioUrl: '',
};

const EMPTY_WANTED = {
  title: '',
  categoryId: '',
  preferredFormat: 'BOTH',
  notes: '',
};

export default function MySkillsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('offered');

  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [offeredSkills, setOfferedSkills] = useState([]);
  const [wantedSkills, setWantedSkills] = useState([]);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Offered form state
  const [showOfferedForm, setShowOfferedForm] = useState(false);
  const [editingOfferedId, setEditingOfferedId] = useState(null);
  const [offeredForm, setOfferedForm] = useState(EMPTY_OFFERED);
  const [offeredErrors, setOfferedErrors] = useState({});
  const [savingOffered, setSavingOffered] = useState(false);

  // Wanted form state
  const [showWantedForm, setShowWantedForm] = useState(false);
  const [editingWantedId, setEditingWantedId] = useState(null);
  const [wantedForm, setWantedForm] = useState(EMPTY_WANTED);
  const [wantedErrors, setWantedErrors] = useState({});
  const [savingWanted, setSavingWanted] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, cityList, offered, wanted] = await Promise.all([
        fetchCategories(),
        fetchCities(),
        fetchMyOfferedSkills(),
        fetchMyWantedSkills(),
      ]);
      setCategories(cats);
      setCities(cityList);
      setOfferedSkills(offered);
      setWantedSkills(wanted);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: String(c.id), label: c.name })),
    [categories]
  );

  const cityOptions = useMemo(
    () => cities.map((c) => ({ value: String(c.id), label: `${c.name}, ${c.state}` })),
    [cities]
  );

  const selectedCity = useMemo(
    () => cities.find((c) => String(c.id) === String(offeredForm.cityId)) || null,
    [cities, offeredForm.cityId]
  );

  const localityOptions = useMemo(
    () => (selectedCity?.localities || []).map((l) => ({ value: String(l.id), label: l.name })),
    [selectedCity]
  );

  // --- Offered skill handlers ---

  const openAddOffered = () => {
    setEditingOfferedId(null);
    setOfferedErrors({});
    setNotice('');
    setError('');
    setOfferedForm({
      ...EMPTY_OFFERED,
      cityId: user?.profile?.cityId ? String(user.profile.cityId) : '',
      localityId: user?.profile?.localityId ? String(user.profile.localityId) : '',
      language: user?.profile?.languages?.[0] || 'English',
      availability: Array.isArray(user?.profile?.availability) ? user.profile.availability : [],
    });
    setShowOfferedForm(true);
  };

  const openEditOffered = (skill) => {
    setEditingOfferedId(skill.id);
    setOfferedErrors({});
    setNotice('');
    setError('');
    setOfferedForm({
      title: skill.title || '',
      categoryId: skill.categoryId ? String(skill.categoryId) : '',
      description: skill.description || '',
      experienceLevel: skill.experienceLevel || 'INTERMEDIATE',
      teachingFormat: skill.teachingFormat || 'BOTH',
      language: skill.language || 'English',
      cityId: skill.cityId ? String(skill.cityId) : '',
      localityId: skill.localityId ? String(skill.localityId) : '',
      availability: Array.isArray(skill.availability) ? skill.availability : [],
      availabilityNote: skill.availabilityNote || '',
      imageUrl: skill.imageUrl || '',
      portfolioUrl: skill.portfolioUrl || '',
    });
    setShowOfferedForm(true);
  };

  const toggleOfferedSlot = (slot) => {
    setOfferedForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleSaveOffered = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const errs = {};
    if (offeredForm.title.trim().length < 2) errs.title = 'Enter a skill title (at least 2 characters)';
    if (!offeredForm.categoryId) errs.categoryId = 'Select a category';
    if (offeredForm.description.trim().length < 20) {
      errs.description = 'Description must be at least 20 characters';
    }
    if (!offeredForm.language.trim()) errs.language = 'Preferred language is required';
    if (
      (offeredForm.teachingFormat === 'IN_PERSON' || offeredForm.teachingFormat === 'BOTH') &&
      !offeredForm.cityId
    ) {
      errs.cityId = 'Select a city for in-person or hybrid teaching';
    }

    setOfferedErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      title: offeredForm.title.trim(),
      categoryId: Number(offeredForm.categoryId),
      description: offeredForm.description.trim(),
      experienceLevel: offeredForm.experienceLevel,
      teachingFormat: offeredForm.teachingFormat,
      language: offeredForm.language.trim(),
      cityId: offeredForm.cityId ? Number(offeredForm.cityId) : null,
      localityId: offeredForm.localityId ? Number(offeredForm.localityId) : null,
      availability: offeredForm.availability,
      availabilityNote: offeredForm.availabilityNote.trim() || null,
      imageUrl: offeredForm.imageUrl.trim() || null,
      portfolioUrl: offeredForm.portfolioUrl.trim() || null,
    };

    setSavingOffered(true);
    try {
      if (editingOfferedId) {
        const updated = await updateOfferedSkill(editingOfferedId, payload);
        setOfferedSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        setNotice('Skill listing updated.');
      } else {
        const created = await createOfferedSkill(payload);
        setOfferedSkills((prev) => [created, ...prev]);
        setNotice('Skill listing created.');
      }
      setShowOfferedForm(false);
      setEditingOfferedId(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingOffered(false);
    }
  };

  const handleToggleStatus = async (skill) => {
    setError('');
    setNotice('');
    const nextStatus = skill.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateOfferedSkillStatus(skill.id, nextStatus);
      setOfferedSkills((prev) => prev.map((s) => (s.id === skill.id ? { ...s, status: nextStatus } : s)));
      setNotice(`"${skill.title}" marked as ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteOffered = async (skill) => {
    if (!window.confirm(`Delete "${skill.title}"? If it has exchange history, it will be deactivated instead.`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      const result = await deleteOfferedSkill(skill.id);
      if (result.data?.deactivatedOnly) {
        setOfferedSkills((prev) => prev.map((s) => (s.id === skill.id ? { ...s, status: 'INACTIVE' } : s)));
      } else {
        setOfferedSkills((prev) => prev.filter((s) => s.id !== skill.id));
      }
      setNotice(result.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // --- Wanted skill handlers ---

  const openAddWanted = () => {
    setEditingWantedId(null);
    setWantedErrors({});
    setNotice('');
    setError('');
    setWantedForm(EMPTY_WANTED);
    setShowWantedForm(true);
  };

  const openEditWanted = (item) => {
    setEditingWantedId(item.id);
    setWantedErrors({});
    setNotice('');
    setError('');
    setWantedForm({
      title: item.title || '',
      categoryId: item.categoryId ? String(item.categoryId) : '',
      preferredFormat: item.preferredFormat || 'BOTH',
      notes: item.notes || '',
    });
    setShowWantedForm(true);
  };

  const handleSaveWanted = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const errs = {};
    if (wantedForm.title.trim().length < 2) errs.title = 'Enter a skill title (at least 2 characters)';
    if (!wantedForm.categoryId) errs.categoryId = 'Select a category';
    setWantedErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      title: wantedForm.title.trim(),
      categoryId: Number(wantedForm.categoryId),
      preferredFormat: wantedForm.preferredFormat,
      notes: wantedForm.notes.trim() || null,
    };

    setSavingWanted(true);
    try {
      if (editingWantedId) {
        const updated = await updateWantedSkill(editingWantedId, payload);
        setWantedSkills((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
        setNotice('Wanted skill updated.');
      } else {
        const created = await createWantedSkill(payload);
        setWantedSkills((prev) => [created, ...prev]);
        setNotice('Wanted skill added.');
      }
      setShowWantedForm(false);
      setEditingWantedId(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingWanted(false);
    }
  };

  const handleDeleteWanted = async (item) => {
    if (!window.confirm(`Remove "${item.title}" from your wanted skills?`)) return;
    setError('');
    setNotice('');
    try {
      await deleteWantedSkill(item.id);
      setWantedSkills((prev) => prev.filter((w) => w.id !== item.id));
      setNotice('Wanted skill removed.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner label="Loading your skills..." />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">My Skills</h1>
          <p className="mt-1 text-sm text-muted">
            Manage the skills you can teach and the skills you want to learn from other members.
          </p>
        </div>

        {activeTab === 'offered' ? (
          <Button onClick={openAddOffered}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add skill I can teach
          </Button>
        ) : (
          <Button onClick={openAddWanted}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add skill I want to learn
          </Button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-line" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'offered'}
          onClick={() => setActiveTab('offered')}
          className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'offered'
              ? 'border-accent text-fg'
              : 'border-transparent text-muted hover:text-fg'
          }`}
        >
          Skills I Can Teach ({offeredSkills.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wanted'}
          onClick={() => setActiveTab('wanted')}
          className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'wanted'
              ? 'border-accent text-fg'
              : 'border-transparent text-muted hover:text-fg'
          }`}
        >
          Skills I Want to Learn ({wantedSkills.length})
        </button>
      </div>

      {error && <Alert title="Action failed">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {/* TAB 1: OFFERED SKILLS */}
      {activeTab === 'offered' && (
        <div className="space-y-6">
          {showOfferedForm && (
            <form onSubmit={handleSaveOffered} className="space-y-5 border border-line bg-surface p-6" noValidate>
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-lg font-semibold">
                  {editingOfferedId ? 'Edit skill listing' : 'Add a skill you can teach'}
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowOfferedForm(false)}>
                  Cancel
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Skill title"
                  name="title"
                  placeholder="e.g. Core Java & OOP Basics"
                  value={offeredForm.title}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, title: e.target.value }))}
                  error={offeredErrors.title}
                  required
                />
                <Select
                  label="Category"
                  name="categoryId"
                  placeholder="Select a category"
                  options={categoryOptions}
                  value={offeredForm.categoryId}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, categoryId: e.target.value }))}
                  error={offeredErrors.categoryId}
                  required
                />
              </div>

              <div>
                <label htmlFor="skill-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="skill-description"
                  rows={4}
                  className="form-control"
                  placeholder="Describe what topics you will cover, who this is best suited for, and how you like to teach."
                  value={offeredForm.description}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, description: e.target.value }))}
                />
                {offeredErrors.description && <p className="form-error">{offeredErrors.description}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Experience level"
                  name="experienceLevel"
                  options={EXPERIENCE_LEVEL_OPTIONS}
                  value={offeredForm.experienceLevel}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, experienceLevel: e.target.value }))}
                />
                <Select
                  label="Teaching format"
                  name="teachingFormat"
                  options={TEACHING_FORMAT_OPTIONS}
                  value={offeredForm.teachingFormat}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, teachingFormat: e.target.value }))}
                />
                <Input
                  label="Preferred language"
                  name="language"
                  placeholder="e.g. Marathi, Hindi, English"
                  value={offeredForm.language}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, language: e.target.value }))}
                  error={offeredErrors.language}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="City"
                  name="cityId"
                  placeholder={offeredForm.teachingFormat === 'ONLINE' ? 'Optional for online' : 'Select a city'}
                  options={cityOptions}
                  value={offeredForm.cityId}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, cityId: e.target.value, localityId: '' }))}
                  error={offeredErrors.cityId}
                />
                <Select
                  label="Locality"
                  name="localityId"
                  placeholder={offeredForm.cityId ? 'Select a locality' : 'Choose a city first'}
                  options={localityOptions}
                  value={offeredForm.localityId}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, localityId: e.target.value }))}
                  disabled={!offeredForm.cityId || localityOptions.length === 0}
                />
              </div>

              <div>
                <p className="form-label">Availability</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {AVAILABILITY_SLOT_OPTIONS.map((slot) => (
                    <label key={slot.value} className="inline-flex items-center gap-2 text-sm text-fg">
                      <input
                        type="checkbox"
                        checked={offeredForm.availability.includes(slot.value)}
                        onChange={() => toggleOfferedSlot(slot.value)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>{slot.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Availability note (optional)"
                  name="availabilityNote"
                  placeholder="e.g. Sat-Sun after 5 PM"
                  value={offeredForm.availabilityNote}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, availabilityNote: e.target.value }))}
                />
                <Input
                  label="Supporting image URL (optional)"
                  name="imageUrl"
                  type="url"
                  placeholder="https://..."
                  value={offeredForm.imageUrl}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, imageUrl: e.target.value }))}
                />
                <Input
                  label="Portfolio / sample link (optional)"
                  name="portfolioUrl"
                  type="url"
                  placeholder="https://github.com/..."
                  value={offeredForm.portfolioUrl}
                  onChange={(e) => setOfferedForm((p) => ({ ...p, portfolioUrl: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button variant="secondary" onClick={() => setShowOfferedForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={savingOffered}>
                  {editingOfferedId ? 'Save changes' : 'Publish skill'}
                </Button>
              </div>
            </form>
          )}

          {offeredSkills.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No offered skills yet"
              description="List a skill you know so other members can discover you and request an exchange."
              action={
                <Button size="sm" onClick={openAddOffered}>
                  Add your first skill
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Level & Format</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offeredSkills.map((skill) => (
                    <tr key={skill.id}>
                      <td>
                        <p className="font-semibold text-fg">{skill.title}</p>
                        <p className="text-xs text-muted">{skill.category?.name}</p>
                      </td>
                      <td>
                        <p>{LEVEL_LABELS[skill.experienceLevel] || skill.experienceLevel}</p>
                        <p className="text-xs text-muted">
                          {FORMAT_LABELS[skill.teachingFormat] || skill.teachingFormat} · {skill.language}
                        </p>
                      </td>
                      <td>
                        {skill.city
                          ? [skill.locality?.name, skill.city.name].filter(Boolean).join(', ')
                          : 'Online anywhere'}
                      </td>
                      <td>
                        <StatusLabel tone={skill.status === 'ACTIVE' ? 'success' : 'neutral'}>
                          {skill.status}
                        </StatusLabel>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEditOffered(skill)}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(skill)}>
                            {skill.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-soft"
                            onClick={() => handleDeleteOffered(skill)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WANTED SKILLS */}
      {activeTab === 'wanted' && (
        <div className="space-y-6">
          {showWantedForm && (
            <form onSubmit={handleSaveWanted} className="space-y-4 border border-line bg-surface p-6" noValidate>
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-lg font-semibold">
                  {editingWantedId ? 'Edit wanted skill' : 'Add a skill you want to learn'}
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowWantedForm(false)}>
                  Cancel
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Skill title"
                  name="wantedTitle"
                  placeholder="e.g. UI/UX Design with Figma"
                  value={wantedForm.title}
                  onChange={(e) => setWantedForm((p) => ({ ...p, title: e.target.value }))}
                  error={wantedErrors.title}
                  required
                />
                <Select
                  label="Category"
                  name="wantedCategoryId"
                  placeholder="Select a category"
                  options={categoryOptions}
                  value={wantedForm.categoryId}
                  onChange={(e) => setWantedForm((p) => ({ ...p, categoryId: e.target.value }))}
                  error={wantedErrors.categoryId}
                  required
                />
                <Select
                  label="Preferred format"
                  name="wantedFormat"
                  options={TEACHING_FORMAT_OPTIONS}
                  value={wantedForm.preferredFormat}
                  onChange={(e) => setWantedForm((p) => ({ ...p, preferredFormat: e.target.value }))}
                />
              </div>

              <Input
                label="Notes (optional)"
                name="wantedNotes"
                placeholder="e.g. Complete beginner, looking for practical weekend sessions"
                value={wantedForm.notes}
                onChange={(e) => setWantedForm((p) => ({ ...p, notes: e.target.value }))}
              />

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button variant="secondary" onClick={() => setShowWantedForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={savingWanted}>
                  {editingWantedId ? 'Save changes' : 'Add wanted skill'}
                </Button>
              </div>
            </form>
          )}

          {wantedSkills.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No wanted skills listed"
              description="Add skills you want to learn so the platform can suggest matching members."
              action={
                <Button size="sm" onClick={openAddWanted}>
                  Add a wanted skill
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Category</th>
                    <th>Preferred Format</th>
                    <th>Notes</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {wantedSkills.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-fg">{item.title}</td>
                      <td className="text-muted">{item.category?.name}</td>
                      <td>{FORMAT_LABELS[item.preferredFormat] || item.preferredFormat}</td>
                      <td className="text-muted">{item.notes || '—'}</td>
                      <td className="text-right">
                        <div className="inline-flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEditWanted(item)}>
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-soft"
                            onClick={() => handleDeleteWanted(item)}
                          >
                            Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

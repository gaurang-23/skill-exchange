import { useCallback, useEffect, useState } from 'react';
import {
  createAdminCategory,
  fetchAdminCategories,
  toggleAdminCategoryStatus,
  updateAdminCategory,
} from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await fetchAdminCategories());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('Category name must be at least 2 characters.');
      return;
    }
    setError('');
    setNotice('');
    setSaving(true);
    try {
      if (editingId) {
        await updateAdminCategory(editingId, { name: name.trim(), description: description.trim() || null });
        setNotice('Category updated.');
      } else {
        await createAdminCategory({ name: name.trim(), description: description.trim() || null });
        setNotice('Category created.');
      }
      setEditingId(null);
      setName('');
      setDescription('');
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
    setNotice('');
    setError('');
  };

  const handleToggle = async (cat) => {
    setError('');
    setNotice('');
    try {
      await toggleAdminCategoryStatus(cat.id, !cat.isActive);
      setNotice(`"${cat.name}" ${cat.isActive ? 'deactivated' : 'activated'}.`);
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Skill Categories</h1>
        <p className="mt-1 text-sm text-muted">Add, edit, or deactivate skill categories available on the platform.</p>
      </header>

      {error && <Alert title="Error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 border border-line bg-surface p-5 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <Input
            label={editingId ? 'Edit category name' : 'New category name'}
            name="catName"
            placeholder="e.g. Robotics"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-5">
          <Input
            label="Short description (optional)"
            name="catDesc"
            placeholder="What skills belong here?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex items-end gap-2 sm:col-span-3">
          <Button type="submit" loading={saving} className="flex-1">
            {editingId ? 'Save' : 'Add category'}
          </Button>
          {editingId && (
            <Button
              variant="secondary"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      {loading ? (
        <Spinner label="Loading categories..." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <p className="font-semibold text-fg">{cat.name}</p>
                    <p className="font-mono text-xs text-muted">{cat.slug}</p>
                  </td>
                  <td className="text-muted">{cat.description || '—'}</td>
                  <td>
                    <StatusLabel tone={cat.isActive ? 'success' : 'neutral'}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </StatusLabel>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(cat)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(cat)}>
                        {cat.isActive ? 'Deactivate' : 'Activate'}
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
  );
}

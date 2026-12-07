import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { changePassword } from '../../services/authService';
import { getErrorMessage } from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AccountSettingsPage() {
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const errors = {};
    if (!currentPassword) errors.currentPassword = 'Current password is required';
    if (newPassword.length < 8) errors.newPassword = 'New password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      errors.newPassword = 'Password must include at least one letter and one number';
    }
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setSuccess('Your password has been updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Account Settings</h1>
        <p className="mt-1 text-sm text-muted">Review your account details and update your password.</p>
      </header>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Account details</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line bg-surface text-sm">
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Email</dt>
            <dd className="sm:col-span-2">{user?.email}</dd>
          </div>
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Role</dt>
            <dd className="sm:col-span-2">
              <StatusLabel tone={user?.role === 'ADMIN' ? 'accent' : 'neutral'}>{user?.role}</StatusLabel>
            </dd>
          </div>
          <div className="grid gap-2 px-4 py-3 sm:grid-cols-3">
            <dt className="text-muted">Member since</dt>
            <dd className="sm:col-span-2">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '—'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="border border-line bg-surface p-6">
        <h2 className="text-base font-semibold">Change password</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          {error && <Alert title="Could not update password">{error}</Alert>}
          {success && (
            <Alert variant="info" title="Password updated">
              {success}
            </Alert>
          )}

          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={fieldErrors.currentPassword}
            required
          />

          <Input
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters with letters and numbers."
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={fieldErrors.newPassword}
            required
          />

          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldErrors.confirmPassword}
            required
          />

          <Button type="submit" loading={submitting}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}

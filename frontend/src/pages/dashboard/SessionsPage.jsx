import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { fetchMyExchanges } from '../../services/exchangeService';
import {
  createSession,
  fetchMySessions,
  updateSessionStatus,
} from '../../services/sessionService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';
import { FORMAT_LABELS, TEACHING_FORMAT_OPTIONS } from '../../utils/constants';

const SESSION_TONES = {
  SCHEDULED: 'accent',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
};

export default function SessionsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedExchangeId = searchParams.get('exchangeId') || '';

  const [sessions, setSessions] = useState([]);
  const [activeExchanges, setActiveExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [showForm, setShowForm] = useState(Boolean(preselectedExchangeId));
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [form, setForm] = useState({
    exchangeId: preselectedExchangeId,
    sessionDate: '',
    startTime: '18:00',
    endTime: '19:00',
    format: 'ONLINE',
    locationOrLink: '',
    agenda: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sessionList, exchangeList] = await Promise.all([
        fetchMySessions(),
        fetchMyExchanges('active'),
      ]);
      setSessions(sessionList);
      setActiveExchanges(exchangeList);
      if (preselectedExchangeId && exchangeList.some((e) => String(e.id) === preselectedExchangeId)) {
        setForm((prev) => ({ ...prev, exchangeId: preselectedExchangeId }));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [preselectedExchangeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const exchangeOptions = useMemo(
    () =>
      activeExchanges.map((ex) => {
        const partner = ex.senderId === user?.id ? ex.receiver : ex.sender;
        return {
          value: String(ex.id),
          label: `${ex.reference} — ${ex.requestedSkill?.title} with ${partner?.name}`,
        };
      }),
    [activeExchanges, user?.id]
  );

  const handleSchedule = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const errs = {};
    if (!form.exchangeId) errs.exchangeId = 'Select an active exchange';
    if (!form.sessionDate) errs.sessionDate = 'Choose a date';
    if (!form.startTime) errs.startTime = 'Enter a start time';
    if (!form.endTime) errs.endTime = 'Enter an end time';
    else if (form.startTime && form.endTime <= form.startTime) {
      errs.endTime = 'End time must be after start time';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await createSession({
        exchangeId: Number(form.exchangeId),
        sessionDate: form.sessionDate,
        startTime: form.startTime,
        endTime: form.endTime,
        format: form.format,
        locationOrLink: form.locationOrLink.trim() || null,
        agenda: form.agenda.trim() || null,
      });
      setNotice('Learning session scheduled.');
      setShowForm(false);
      setForm((prev) => ({ ...prev, sessionDate: '', locationOrLink: '', agenda: '' }));
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (session, status) => {
    const label = status === 'CANCELLED' ? 'cancel this session' : 'mark this session completed';
    if (!window.confirm(`Are you sure you want to ${label}?`)) return;
    setError('');
    setNotice('');
    setBusyId(session.id);
    try {
      await updateSessionStatus(session.id, status);
      setNotice(`Session marked as ${status.toLowerCase()}.`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading scheduled sessions..." />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Scheduled Sessions</h1>
          <p className="mt-1 text-sm text-muted">
            Coordinate dates, times, and meeting locations or links for your accepted skill exchanges.
          </p>
        </div>
        {activeExchanges.length > 0 && (
          <Button onClick={() => setShowForm((o) => !o)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showForm ? 'Close form' : 'Schedule session'}
          </Button>
        )}
      </header>

      {error && <Alert title="Session error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {/* Schedule new session form */}
      {showForm && activeExchanges.length > 0 && (
        <form onSubmit={handleSchedule} className="space-y-4 border border-line bg-surface p-6" noValidate>
          <h2 className="border-b border-line pb-3 text-lg font-semibold">Schedule a learning session</h2>

          <Select
            label="Active exchange"
            name="exchangeId"
            placeholder="Select an exchange"
            options={exchangeOptions}
            value={form.exchangeId}
            onChange={(e) => setForm((p) => ({ ...p, exchangeId: e.target.value }))}
            error={formErrors.exchangeId}
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Date"
              name="sessionDate"
              type="date"
              value={form.sessionDate}
              onChange={(e) => setForm((p) => ({ ...p, sessionDate: e.target.value }))}
              error={formErrors.sessionDate}
              required
            />
            <Input
              label="Start time"
              name="startTime"
              type="time"
              value={form.startTime}
              onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
              error={formErrors.startTime}
              required
            />
            <Input
              label="End time"
              name="endTime"
              type="time"
              value={form.endTime}
              onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))}
              error={formErrors.endTime}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Format"
              name="sessionFormat"
              options={TEACHING_FORMAT_OPTIONS}
              value={form.format}
              onChange={(e) => setForm((p) => ({ ...p, format: e.target.value }))}
            />
            <Input
              label="Meeting place or link (optional)"
              name="locationOrLink"
              placeholder="e.g. Ramnagar Public Library or Google Meet link"
              value={form.locationOrLink}
              onChange={(e) => setForm((p) => ({ ...p, locationOrLink: e.target.value }))}
            />
          </div>

          <Input
            label="Session agenda / topic (optional)"
            name="agenda"
            placeholder="e.g. Introduction to Java classes and first practice exercise"
            value={form.agenda}
            onChange={(e) => setForm((p) => ({ ...p, agenda: e.target.value }))}
          />

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Schedule session
            </Button>
          </div>
        </form>
      )}

      {sessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No sessions scheduled yet"
          description={
            activeExchanges.length > 0
              ? 'Schedule your first session for an active exchange above.'
              : 'Once an exchange request is accepted, you can schedule learning sessions here.'
          }
          action={
            activeExchanges.length === 0 ? (
              <Button as={Link} to="/dashboard/exchanges" variant="secondary" size="sm">
                View exchanges
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Exchange & Partner</th>
                <th>Format & Location</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const ex = s.exchange;
                const partner = ex?.senderId === user?.id ? ex?.receiver : ex?.sender;
                const isBusy = busyId === s.id;
                return (
                  <tr key={s.id}>
                    <td className="whitespace-nowrap">
                      <p className="font-semibold text-fg">{s.sessionDate}</p>
                      <p className="text-xs text-muted">
                        {String(s.startTime).slice(0, 5)} – {String(s.endTime).slice(0, 5)}
                      </p>
                    </td>
                    <td>
                      <p className="font-medium text-fg">{ex?.requestedSkill?.title}</p>
                      <p className="text-xs text-muted">
                        <span className="font-mono">{ex?.reference}</span> · with {partner?.name}
                      </p>
                      {s.agenda && <p className="mt-1 text-xs text-muted">Topic: {s.agenda}</p>}
                    </td>
                    <td>
                      <p>{FORMAT_LABELS[s.format] || s.format}</p>
                      {s.locationOrLink && <p className="text-xs text-muted break-all">{s.locationOrLink}</p>}
                    </td>
                    <td>
                      <StatusLabel tone={SESSION_TONES[s.status] || 'neutral'}>{s.status}</StatusLabel>
                    </td>
                    <td className="text-right">
                      {s.status === 'SCHEDULED' ? (
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => handleStatusUpdate(s, 'COMPLETED')}
                          >
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-danger hover:bg-danger-soft"
                            disabled={isBusy}
                            onClick={() => handleStatusUpdate(s, 'CANCELLED')}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

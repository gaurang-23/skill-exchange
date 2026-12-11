import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Repeat } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  fetchMyExchanges,
  fetchMyExchangeStats,
  updateExchangeStatus,
} from '../../services/exchangeService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';
import { FORMAT_LABELS } from '../../utils/constants';

const TABS = [
  { key: 'incoming', label: 'Incoming Requests', countKey: 'incomingPending' },
  { key: 'outgoing', label: 'Outgoing Requests', countKey: 'outgoingPending' },
  { key: 'active', label: 'Active Exchanges', countKey: 'activeCount' },
  { key: 'completed', label: 'Completed', countKey: 'completedCount' },
  { key: 'history', label: 'Declined & Cancelled' },
];

const STATUS_TONES = {
  PENDING: 'warning',
  ACCEPTED: 'accent',
  IN_PROGRESS: 'accent',
  COMPLETED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
};

export default function ExchangesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = TABS.some((t) => t.key === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'incoming';

  const [exchanges, setExchanges] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rows, counts] = await Promise.all([
        fetchMyExchanges(activeTab),
        fetchMyExchangeStats(),
      ]);
      setExchanges(rows);
      setStats(counts);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAction = async (exchange, action, confirmMessage = null) => {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setError('');
    setNotice('');
    setBusyId(exchange.id);
    try {
      const updated = await updateExchangeStatus(exchange.id, action);
      setNotice(`Exchange ${updated.reference} updated (${updated.status}).`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const setTab = (key) => {
    setNotice('');
    setSearchParams({ tab: key });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Exchanges</h1>
          <p className="mt-1 text-sm text-muted">
            Track incoming and outgoing skill exchange requests, active swaps, and completed exchanges.
          </p>
        </div>
        <Button as={Link} to="/skills" variant="secondary" size="sm">
          Browse skills
        </Button>
      </header>

      {/* Tabs */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line" role="tablist">
        {TABS.map((tab) => {
          const count = tab.countKey && stats ? stats[tab.countKey] : null;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setTab(tab.key)}
              className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-accent text-fg'
                  : 'border-transparent text-muted hover:text-fg'
              }`}
            >
              {tab.label}
              {count !== null && count !== undefined ? ` (${count})` : ''}
            </button>
          );
        })}
      </div>

      {error && <Alert title="Could not update exchange">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {loading && <Spinner label="Loading exchanges..." />}

      {!loading && exchanges.length === 0 && (
        <EmptyState
          icon={Repeat}
          title="No exchanges in this section"
          description={
            activeTab === 'incoming'
              ? 'When another member requests to learn one of your skills, it will appear here.'
              : activeTab === 'outgoing'
                ? 'Browse skills and send a request to start an exchange.'
                : 'Nothing to show here yet.'
          }
          action={
            activeTab === 'outgoing' ? (
              <Button as={Link} to="/skills" size="sm">
                Browse skills
              </Button>
            ) : null
          }
        />
      )}

      {!loading && exchanges.length > 0 && (
        <div className="space-y-4">
          {exchanges.map((ex) => {
            const isSender = ex.senderId === user?.id;
            const partner = isSender ? ex.receiver : ex.sender;
            const myCompleted = isSender ? ex.senderCompleted : ex.receiverCompleted;
            const partnerCompleted = isSender ? ex.receiverCompleted : ex.senderCompleted;
            const isBusy = busyId === ex.id;

            return (
              <article key={ex.id} className="border border-line bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-muted">{ex.reference}</span>
                      <StatusLabel tone={STATUS_TONES[ex.status] || 'neutral'}>
                        {ex.status.replace('_', ' ')}
                      </StatusLabel>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {isSender ? 'Sent to ' : 'Received from '}
                      <Link to={`/members/${partner?.id}`} className="font-semibold text-fg hover:text-accent">
                        {partner?.name}
                      </Link>
                      {' · '}
                      {new Date(ex.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2">
                    {ex.status === 'PENDING' && !isSender && (
                      <>
                        <Button size="sm" loading={isBusy} onClick={() => handleAction(ex, 'ACCEPT')}>
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() =>
                            handleAction(ex, 'REJECT', `Decline exchange request ${ex.reference}?`)
                          }
                        >
                          Decline
                        </Button>
                      </>
                    )}

                    {ex.status === 'PENDING' && isSender && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={isBusy}
                        onClick={() =>
                          handleAction(ex, 'CANCEL', `Cancel your pending request ${ex.reference}?`)
                        }
                      >
                        Cancel Request
                      </Button>
                    )}

                    {ex.status === 'ACCEPTED' && (
                      <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => handleAction(ex, 'START')}>
                        Mark In Progress
                      </Button>
                    )}

                    {ex.status === 'COMPLETED' && (
                      <Button as={Link} to="/dashboard/reviews" size="sm" variant="secondary">
                        Leave a Review
                      </Button>
                    )}

                    {['ACCEPTED', 'IN_PROGRESS'].includes(ex.status) && (
                      <>
                        <Button
                          as={Link}
                          to={`/dashboard/sessions?exchangeId=${ex.id}`}
                          size="sm"
                          variant="secondary"
                        >
                          Schedule Session
                        </Button>
                        <Button
                          as={Link}
                          to={`/dashboard/messages?exchangeId=${ex.id}`}
                          size="sm"
                          variant="secondary"
                        >
                          Message
                        </Button>
                        <Button
                          size="sm"
                          loading={isBusy}
                          disabled={myCompleted}
                          onClick={() =>
                            handleAction(
                              ex,
                              'COMPLETE',
                              'Mark this skill exchange as completed? Both participants must confirm to finish.'
                            )
                          }
                        >
                          {myCompleted ? 'You marked complete' : 'Mark Completed'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-soft"
                          disabled={isBusy}
                          onClick={() => handleAction(ex, 'CANCEL', `Cancel active exchange ${ex.reference}?`)}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Exchange details */}
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {isSender ? 'Skill you want to learn' : 'Skill requested from you'}
                    </dt>
                    <dd className="mt-0.5 font-medium text-fg">
                      <Link to={`/skills/${ex.requestedSkill?.id}`} className="text-fg hover:text-accent">
                        {ex.requestedSkill?.title}
                      </Link>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {isSender ? 'Skill you offered' : 'Skill offered in return'}
                    </dt>
                    <dd className="mt-0.5 text-fg">
                      {ex.offeredSkill ? (
                        <Link to={`/skills/${ex.offeredSkill.id}`} className="text-fg hover:text-accent">
                          {ex.offeredSkill.title}
                        </Link>
                      ) : (
                        <span className="text-muted">None specified</span>
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Format</dt>
                    <dd className="mt-0.5 text-fg">{FORMAT_LABELS[ex.preferredFormat] || ex.preferredFormat}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Preferred schedule</dt>
                    <dd className="mt-0.5 text-fg">{ex.preferredSchedule || 'Flexible'}</dd>
                  </div>
                </dl>

                {ex.message && (
                  <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                    <span className="font-medium text-fg">Message:</span> {ex.message}
                  </p>
                )}

                {['ACCEPTED', 'IN_PROGRESS'].includes(ex.status) && (myCompleted || partnerCompleted) && (
                  <p className="mt-3 text-xs font-medium text-accent">
                    {myCompleted && !partnerCompleted
                      ? `You marked this exchange complete. Waiting for ${partner?.name} to confirm.`
                      : `${partner?.name} marked this exchange complete. Click "Mark Completed" when you are finished too.`}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

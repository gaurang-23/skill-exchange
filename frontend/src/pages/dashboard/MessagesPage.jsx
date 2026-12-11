import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, RefreshCw, Send } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  fetchConversations,
  fetchExchangeMessages,
  sendExchangeMessage,
} from '../../services/messageService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedExchangeId = searchParams.get('exchangeId') ? Number(searchParams.get('exchangeId')) : null;

  const [conversations, setConversations] = useState([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [convoError, setConvoError] = useState('');

  const [thread, setThread] = useState({ exchange: null, messages: [] });
  const [loadingThread, setLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState('');

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(async () => {
    setLoadingConvos(true);
    setConvoError('');
    try {
      const list = await fetchConversations();
      setConversations(list);
      // Automatically select the first conversation if none is chosen
      if (!selectedExchangeId && list.length > 0) {
        setSearchParams({ exchangeId: String(list[0].exchangeId) }, { replace: true });
      }
    } catch (err) {
      setConvoError(getErrorMessage(err));
    } finally {
      setLoadingConvos(false);
    }
  }, [selectedExchangeId, setSearchParams]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadThread = useCallback(async (exchangeId) => {
    if (!exchangeId) return;
    setLoadingThread(true);
    setThreadError('');
    try {
      const data = await fetchExchangeMessages(exchangeId);
      setThread(data);
      // Clear local unread count for this conversation
      setConversations((prev) =>
        prev.map((c) => (c.exchangeId === exchangeId ? { ...c, unreadCount: 0 } : c))
      );
    } catch (err) {
      setThreadError(getErrorMessage(err));
    } finally {
      setLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    if (selectedExchangeId) {
      loadThread(selectedExchangeId);
    }
  }, [selectedExchangeId, loadThread]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!selectedExchangeId || !draft.trim()) return;
    setThreadError('');
    setSending(true);
    try {
      const created = await sendExchangeMessage(selectedExchangeId, draft.trim());
      setThread((prev) => ({ ...prev, messages: [...prev.messages, created] }));
      setConversations((prev) =>
        prev.map((c) =>
          c.exchangeId === selectedExchangeId
            ? { ...c, lastMessage: created, lastActivityAt: created.createdAt }
            : c
        )
      );
      setDraft('');
    } catch (err) {
      setThreadError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (loadingConvos) return <Spinner label="Loading conversations..." />;

  const activeConvo = conversations.find((c) => c.exchangeId === selectedExchangeId) || null;
  const canSend =
    thread.exchange && !['REJECTED', 'CANCELLED'].includes(thread.exchange.status);

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Messages</h1>
        <p className="mt-1 text-sm text-muted">
          Coordinate learning topics, schedules, and questions with your skill exchange partners.
        </p>
      </header>

      {convoError && <Alert title="Could not load conversations">{convoError}</Alert>}

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Exchange conversations appear here once you send or receive a skill exchange request."
          action={
            <Button as={Link} to="/skills" size="sm">
              Browse skills
            </Button>
          }
        />
      ) : (
        <div className="grid min-h-[480px] border border-line bg-surface md:grid-cols-12">
          {/* Conversation list */}
          <aside className="border-b border-line md:col-span-4 md:border-b-0 md:border-r">
            <div className="border-b border-line bg-surface-muted px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
              Exchanges ({conversations.length})
            </div>
            <ul className="divide-y divide-line">
              {conversations.map((convo) => {
                const isSelected = convo.exchangeId === selectedExchangeId;
                return (
                  <li key={convo.exchangeId}>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ exchangeId: String(convo.exchangeId) })}
                      className={`block w-full px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-accent-soft' : 'hover:bg-surface-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-fg">{convo.partner?.name}</span>
                        {convo.unreadCount > 0 && (
                          <StatusLabel tone="accent">{convo.unreadCount} new</StatusLabel>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {convo.skillTitle} · <span className="font-mono">{convo.reference}</span>
                      </p>
                      {convo.lastMessage && (
                        <p className="mt-1 truncate text-xs text-muted">{convo.lastMessage.body}</p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Active message thread */}
          <section className="flex flex-col md:col-span-8">
            {!activeConvo ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted">
                Select a conversation on the left to view messages.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                  <div>
                    <p className="font-semibold text-fg">{activeConvo.partner?.name}</p>
                    <p className="text-xs text-muted">
                      {activeConvo.skillTitle} · <span className="font-mono">{activeConvo.reference}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => loadThread(selectedExchangeId)}
                      title="Refresh messages"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Refresh
                    </Button>
                    <Button
                      as={Link}
                      to={`/dashboard/sessions?exchangeId=${activeConvo.exchangeId}`}
                      variant="secondary"
                      size="sm"
                    >
                      Sessions
                    </Button>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  {loadingThread && <Spinner label="Loading messages..." />}
                  {!loadingThread && threadError && <Alert title="Message error">{threadError}</Alert>}

                  {!loadingThread && !threadError && thread.messages.length === 0 && (
                    <p className="py-10 text-center text-sm text-muted">
                      No messages yet. Say hello to start coordinating your skill exchange.
                    </p>
                  )}

                  {!loadingThread &&
                    thread.messages.map((msg) => {
                      const isMine = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[82%] rounded-md border px-3.5 py-2.5 text-sm ${
                              isMine
                                ? 'border-accent/40 bg-accent-soft text-fg'
                                : 'border-line bg-bg text-fg'
                            }`}
                          >
                            <p className="whitespace-pre-line">{msg.body}</p>
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            {isMine ? 'You' : msg.sender?.name} ·{' '}
                            {new Date(msg.createdAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      );
                    })}
                </div>

                {canSend ? (
                  <form onSubmit={handleSend} className="flex gap-2 border-t border-line p-4">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a message..."
                      className="form-control flex-1"
                      aria-label="Write a message"
                    />
                    <Button type="submit" loading={sending} disabled={!draft.trim()}>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send
                    </Button>
                  </form>
                ) : (
                  <p className="border-t border-line px-5 py-3 text-xs text-muted">
                    Messaging is closed because this exchange was declined or cancelled.
                  </p>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

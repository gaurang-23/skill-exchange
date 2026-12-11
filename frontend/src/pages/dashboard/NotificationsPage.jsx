import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import {
  deleteNotification,
  fetchMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyNotifications(60);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleOpen = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationRead(item.id);
        setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Still allow navigation
      }
    }
    if (item.link) navigate(item.link);
  };

  const handleMarkAllRead = async () => {
    setError('');
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (item) => {
    setError('');
    try {
      await deleteNotification(item.id);
      setNotifications((prev) => prev.filter((n) => n.id !== item.id));
      if (!item.isRead) setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner label="Loading notifications..." />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-muted">
            Updates about exchange requests, scheduled sessions, and messages ({unreadCount} unread).
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all as read
          </Button>
        )}
      </header>

      {error && <Alert title="Notification error">{error}</Alert>}

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will see notifications here when someone sends you an exchange request, schedules a session, or messages you."
        />
      ) : (
        <ul className="divide-y divide-line border border-line bg-surface">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={`flex items-start justify-between gap-4 px-5 py-4 ${
                item.isRead ? '' : 'bg-accent-soft/45'
              }`}
            >
              <button
                type="button"
                onClick={() => handleOpen(item)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-fg">{item.title}</span>
                  {!item.isRead && <StatusLabel tone="accent">Unread</StatusLabel>}
                </div>
                <p className="mt-1 text-sm text-muted">{item.message}</p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(item.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-danger-soft hover:text-danger"
                aria-label="Delete notification"
                title="Delete notification"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

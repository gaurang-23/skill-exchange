import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { fetchAdminReviews, moderateAdminReview } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import StatusLabel from '../../components/ui/StatusLabel';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setReviews(await fetchAdminReviews({ status }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleToggle = async (review) => {
    const nextStatus = review.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';
    setError('');
    setNotice('');
    try {
      await moderateAdminReview(review.id, nextStatus);
      setNotice(`Review #${review.id} marked as ${nextStatus}.`);
      await loadReviews();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold">Reviews Management</h1>
          <p className="mt-1 text-sm text-muted">Hide abusive reviews or restore hidden reviews.</p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter reviews by status"
            placeholder="All reviews"
            options={[
              { value: 'VISIBLE', label: 'Visible' },
              { value: 'HIDDEN', label: 'Hidden' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </header>

      {error && <Alert title="Error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Updated">
          {notice}
        </Alert>
      )}

      {loading ? (
        <Spinner label="Loading reviews..." />
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reviewer → Reviewee</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-muted">No reviews found.</td>
                </tr>
              ) : (
                reviews.map((rev) => (
                  <tr key={rev.id}>
                    <td>
                      <p className="font-medium">
                        {rev.reviewer?.name} → {rev.reviewee?.name}
                      </p>
                      <p className="font-mono text-xs text-muted">{rev.exchange?.reference}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                        {rev.rating}/5
                      </span>
                    </td>
                    <td className="max-w-md text-muted">{rev.comment || '—'}</td>
                    <td>
                      <StatusLabel tone={rev.status === 'VISIBLE' ? 'success' : 'neutral'}>
                        {rev.status}
                      </StatusLabel>
                    </td>
                    <td className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(rev)}>
                        {rev.status === 'VISIBLE' ? 'Hide' : 'Restore'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

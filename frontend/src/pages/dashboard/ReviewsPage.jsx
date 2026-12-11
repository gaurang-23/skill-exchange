import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { fetchMyReviews, submitReview } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';

export default function ReviewsPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ received: [], written: [], pendingReviewExchanges: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [activeExchangeId, setActiveExchangeId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fetchMyReviews());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    if (!activeExchangeId) return;
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await submitReview({
        exchangeId: activeExchangeId,
        rating,
        comment: comment.trim() || null,
      });
      setNotice('Thank you! Your review has been published.');
      setActiveExchangeId(null);
      setRating(5);
      setComment('');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading reviews..." />;

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-5">
        <h1 className="font-display text-3xl font-bold">Reviews & Ratings</h1>
        <p className="mt-1 text-sm text-muted">
          Submit feedback after completed exchanges and see what other members have written about learning with you.
        </p>
      </header>

      {error && <Alert title="Review error">{error}</Alert>}
      {notice && (
        <Alert variant="info" title="Review saved">
          {notice}
        </Alert>
      )}

      {/* Pending reviews for completed exchanges */}
      {data.pendingReviewExchanges.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Ready to review ({data.pendingReviewExchanges.length})
          </h2>

          <div className="space-y-4">
            {data.pendingReviewExchanges.map((ex) => {
              const partner = ex.senderId === user?.id ? ex.receiver : ex.sender;
              const isOpen = activeExchangeId === ex.id;
              return (
                <div key={ex.id} className="border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-fg">
                        {ex.requestedSkill?.title} with {partner?.name}
                      </p>
                      <p className="text-xs text-muted">
                        <span className="font-mono">{ex.reference}</span> · Completed{' '}
                        {ex.completedAt ? new Date(ex.completedAt).toLocaleDateString('en-IN') : ''}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={isOpen ? 'secondary' : 'primary'}
                      onClick={() => {
                        setActiveExchangeId(isOpen ? null : ex.id);
                        setRating(5);
                        setComment('');
                      }}
                    >
                      {isOpen ? 'Cancel' : 'Write a review'}
                    </Button>
                  </div>

                  {isOpen && (
                    <form onSubmit={handleSubmitReview} className="mt-4 space-y-4 border-t border-line pt-4">
                      <div>
                        <p className="form-label">Rating</p>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((value) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setRating(value)}
                              className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm font-medium ${
                                rating === value
                                  ? 'border-accent bg-accent-soft text-accent'
                                  : 'border-line text-muted hover:text-fg'
                              }`}
                            >
                              <Star className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                              <span>{value}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="review-comment" className="form-label">
                          Comment (optional)
                        </label>
                        <textarea
                          id="review-comment"
                          rows={3}
                          className="form-control"
                          placeholder="Share how the sessions went and what you learned."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit" size="sm" loading={submitting}>
                          Submit review
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Reviews received */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
          Reviews received ({data.received.length})
        </h2>

        {data.received.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews received yet"
            description="Reviews left by your exchange partners after completed exchanges will appear here."
          />
        ) : (
          <ul className="divide-y divide-line border border-line bg-surface">
            {data.received.map((rev) => (
              <li key={rev.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link to={`/members/${rev.reviewer?.id}`} className="font-semibold text-fg hover:text-accent">
                      {rev.reviewer?.name}
                    </Link>
                    <span className="ml-2 text-xs text-muted">
                      for {rev.exchange?.requestedSkill?.title} ({rev.exchange?.reference})
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-fg">
                    <Star className="h-4 w-4 text-coral" aria-hidden="true" />
                    {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && <p className="mt-2 text-sm text-fg">{rev.comment}</p>}
                <p className="mt-2 text-xs text-muted">{new Date(rev.createdAt).toLocaleDateString('en-IN')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Reviews written */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
          Reviews you wrote ({data.written.length})
        </h2>

        {data.written.length === 0 ? (
          <p className="text-sm text-muted">You have not written any reviews yet.</p>
        ) : (
          <ul className="divide-y divide-line border border-line bg-surface">
            {data.written.map((rev) => (
              <li key={rev.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm text-muted">To </span>
                    <Link to={`/members/${rev.reviewee?.id}`} className="font-semibold text-fg hover:text-accent">
                      {rev.reviewee?.name}
                    </Link>
                    <span className="ml-2 text-xs text-muted">({rev.exchange?.reference})</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-fg">
                    <Star className="h-4 w-4 text-coral" aria-hidden="true" />
                    {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && <p className="mt-2 text-sm text-fg">{rev.comment}</p>}
                <p className="mt-2 text-xs text-muted">{new Date(rev.createdAt).toLocaleDateString('en-IN')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

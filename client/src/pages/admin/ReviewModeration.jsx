import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { MessageSquare, Star, Check, X } from 'lucide-react';
import {
  AdminPageHeader,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatShortDate } from './adminUtils';

const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = () => {
    setIsLoading(true);
    api
      .get('/admin/reviews')
      .then(({ data }) => setReviews(data.data || []))
      .catch(() => toast.error('Could not load pending reviews'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    api
      .get('/admin/reviews')
      .then(({ data }) => setReviews(data.data || []))
      .catch(() => toast.error('Could not load pending reviews'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpdateStatus = async (id, status) => {
    if (
      !window.confirm(
        `Are you sure you want to ${status.toLowerCase()} this review?`
      )
    )
      return;

    try {
      await api.patch(`/admin/reviews/${id}/status`, { status });
      toast.success(`Review ${status.toLowerCase()}`);
      fetchReviews();
    } catch {
      toast.error('Could not update review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Review Moderation"
        subtitle="Approve or reject customer reviews before they appear on product pages."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-amber eva-tabular">
              {reviews.length} pending
            </span>
          )
        }
      />

      {isLoading ? (
        <div className="eva-card overflow-hidden">
          <AdminTableSkeleton rows={4} />
        </div>
      ) : reviews.length === 0 ? (
        <div className="eva-card">
          <AdminEmptyState
            icon={MessageSquare}
            title="No pending reviews"
            description="All submitted customer reviews have been moderated."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((review) => (
            <article key={review.id} className="eva-card p-6 flex flex-col">
              <div className="mb-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? 'fill-eva-primary text-eva-primary'
                            : 'text-eva-outline-variant'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-eva-on-surface-variant eva-tabular">
                    {formatShortDate(review.createdAt)}
                  </span>
                </div>
                <h2 className="font-serif text-lg font-medium text-eva-on-surface">
                  {review.productName}
                </h2>
                <p className="text-eva-on-surface-variant text-xs font-sans mt-0.5">
                  By {review.customerName}
                </p>
              </div>

              <blockquote className="text-eva-on-surface font-sans text-sm border-l-2 border-eva-outline-variant pl-3 py-1 mb-6 flex-grow break-words">
                "{review.comment}"
              </blockquote>

              <div className="flex gap-3 pt-4 border-t border-eva-outline-variant/50 mt-auto">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(review.id, 'APPROVED')}
                  className="eva-btn-primary flex-1 py-2 text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(review.id, 'REJECTED')}
                  className="eva-btn-danger flex-1 py-2 text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewModeration;

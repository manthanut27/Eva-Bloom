import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = () => {
    setIsLoading(true);
    api.get('/admin/reviews')
      .then(({ data }) => setReviews(data.data || []))
      .catch((err) => toast.error('Failed to load pending reviews'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status.toLowerCase()} this review?`)) return;

    try {
      await api.patch(`/admin/reviews/${id}/status`, { status });
      toast.success(`Review ${status.toLowerCase()} successfully`);
      fetchReviews();
    } catch (err) {
      toast.error('Failed to moderate review');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Review Moderation</h1>
        {!isLoading && (
          <span className="px-3 py-1 bg-eva-primary-fixed text-eva-on-surface-variant text-xs font-sans tracking-widest uppercase">
            {reviews.length} Pending
          </span>
        )}
      </div>

      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 flex flex-col items-center justify-center py-16 px-4 text-center">
            <p className="text-eva-on-surface-variant font-sans">No pending reviews require moderation.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map(review => (
              <div key={review.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-eva-primary text-sm mb-1 font-sans">
                      {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
                    </p>
                    <p className="font-serif text-eva-on-surface">{review.productName}</p>
                    <p className="text-eva-on-surface-variant text-xs font-sans">{review.customerName} • {formatDate(review.createdAt)}</p>
                  </div>
                </div>
                
                <p className="text-eva-on-surface font-sans text-sm italic border-l-2 border-eva-outline-variant/50 pl-3 py-1 mb-6 flex-grow break-words">
                  "{review.comment}"
                </p>

                <div className="flex space-x-3 pt-4 border-t border-eva-outline-variant/30 mt-auto">
                   <button 
                      onClick={() => handleUpdateStatus(review.id, 'APPROVED')}
                      className="flex-1 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest"
                   >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(review.id, 'REJECTED')}
                      className="flex-1 py-2 text-xs font-sans font-medium text-eva-error border border-eva-error/50 hover:bg-eva-error/5 transition-colors uppercase tracking-widest"
                    >
                      Reject
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewModeration;

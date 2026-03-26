import React from 'react';

const reviews = [
  { id: 1, product: 'Lumina Gold Ring', customer: 'Jane D.', rating: 5, text: 'Absolutely stunning quality. The packaging was beautiful and it feels so premium.', date: 'Oct 14, 2026' },
  { id: 2, product: 'Aura Pearl Earrings', customer: 'Anita S.', rating: 4, text: 'Beautiful but took one extra day to arrive than expected.', date: 'Oct 13, 2026' },
];

const ReviewModeration = () => {
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Review Moderation</h1>
        <span className="px-3 py-1 bg-eva-primary-fixed text-eva-on-surface-variant text-xs font-sans tracking-widest uppercase">
          {reviews.length} Pending
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map(review => (
          <div key={review.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-eva-primary text-sm mb-1 font-sans">
                   {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
                </p>
                <p className="font-serif text-eva-on-surface">{review.product}</p>
                <p className="text-eva-on-surface-variant text-xs font-sans">{review.customer} • {review.date}</p>
              </div>
            </div>
            
            <p className="text-eva-on-surface font-sans text-sm italic border-l-2 border-eva-outline-variant/50 pl-3 py-1 mb-6 flex-grow">
              "{review.text}"
            </p>

            <div className="flex space-x-3 pt-4 border-t border-eva-outline-variant/30 mt-auto">
               <button className="flex-1 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest">
                  Approve
                </button>
                <button className="flex-1 py-2 text-xs font-sans font-medium text-eva-error border border-eva-error/50 hover:bg-eva-error/5 transition-colors uppercase tracking-widest">
                  Reject
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewModeration;

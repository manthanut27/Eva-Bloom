import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { RotateCcw, Check, X } from 'lucide-react';
import {
  AdminPageHeader,
  AdminStatusBadge,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatINR, formatShortDate } from './adminUtils';

const RETURN_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];

const ReturnRequests = () => {
  const [filter, setFilter] = useState('PENDING');
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === filter) return;
    setIsLoading(true);
    setFilter(nextFilter);
  };

  const fetchReturns = (targetFilter = filter) => {
    setIsLoading(true);
    const statusParam = targetFilter === 'ALL' ? '' : `?status=${targetFilter}`;
    api
      .get(`/admin/returns${statusParam}`)
      .then(({ data }) => setReturns(data.data || []))
      .catch(() => toast.error('Could not load return requests'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    const statusParam = filter === 'ALL' ? '' : `?status=${filter}`;
    api
      .get(`/admin/returns${statusParam}`)
      .then(({ data }) => setReturns(data.data || []))
      .catch(() => toast.error('Could not load return requests'))
      .finally(() => setIsLoading(false));
  }, [filter]);

  const handleStatusUpdate = async (id, status) => {
    const actionStr =
      status === 'APPROVED'
        ? 'approve and restock inventory for'
        : 'reject';
    if (!window.confirm(`Are you sure you want to ${actionStr} this return?`))
      return;

    try {
      await api.patch(`/admin/returns/${id}/status`, { status });
      toast.success(`Return ${status.toLowerCase()}`);
      fetchReturns();
    } catch {
      toast.error('Could not update return');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Return Requests"
        subtitle="Review customer return claims, issue refunds, and restock items."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-neutral eva-tabular">
              {returns.length} {filter.toLowerCase()}
            </span>
          )
        }
        actions={
          <div
            role="tablist"
            aria-label="Filter returns by status"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0"
          >
            {RETURN_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => handleFilterChange(f)}
                className={`px-3 py-1.5 rounded text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filter === f
                    ? 'bg-eva-primary-fixed text-eva-primary border border-eva-primary/30'
                    : 'bg-eva-surface-container-low text-eva-on-surface-variant hover:text-eva-on-surface'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-4">
        {isLoading ? (
          <div className="eva-card overflow-hidden">
            <AdminTableSkeleton rows={4} />
          </div>
        ) : returns.length === 0 ? (
          <div className="eva-card">
            <AdminEmptyState
              icon={RotateCcw}
              title={`No ${filter === 'ALL' ? '' : filter.toLowerCase() + ' '}returns`}
              description="Return requests submitted by customers will appear here."
            />
          </div>
        ) : (
          returns.map((request) => (
            <div key={request.id} className="eva-card p-6">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-6">
                <div className="space-y-2.5 font-sans text-sm min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-lg font-medium text-eva-on-surface eva-tabular">
                      #{request.id.slice(-6).toUpperCase()}
                    </h3>
                    <span className="eva-badge eva-badge-neutral eva-tabular">
                      Order {request.orderNumber}
                    </span>
                    <AdminStatusBadge status={request.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-eva-on-surface-variant pt-1">
                    <div>
                      <span className="block uppercase tracking-wider text-[10px]">
                        Requested
                      </span>
                      <span className="text-eva-on-surface font-medium eva-tabular">
                        {formatShortDate(request.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block uppercase tracking-wider text-[10px]">
                        Customer
                      </span>
                      <span className="text-eva-on-surface font-medium">
                        {request.customerName}
                      </span>{' '}
                      <span className="text-eva-on-surface-variant">
                        ({request.customerEmail})
                      </span>
                    </div>
                    <div>
                      <span className="block uppercase tracking-wider text-[10px]">
                        Refund Amount
                      </span>
                      <span className="text-eva-on-surface font-semibold eva-tabular">
                        {formatINR(request.refundAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="eva-eyebrow text-eva-on-surface-variant mb-1">
                      Reason
                    </p>
                    <p className="text-eva-on-surface border-l-2 border-eva-primary/40 pl-3 py-1 bg-eva-surface-container-low/50 rounded-r">
                      {request.reason}
                    </p>
                  </div>
                </div>

                {request.status === 'PENDING' && (
                  <div className="flex sm:flex-row md:flex-col gap-2.5 shrink-0 md:min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                      className="eva-btn-primary text-xs uppercase tracking-wider px-4 py-2.5 inline-flex items-center justify-center gap-1.5 flex-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve & Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                      className="eva-btn-danger text-xs uppercase tracking-wider px-4 py-2.5 inline-flex items-center justify-center gap-1.5 flex-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReturnRequests;

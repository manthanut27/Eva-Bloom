import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import DataTable from '../../components/DataTable';
import {
  AdminPageHeader,
  AdminStatusBadge,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatINR, formatShortDate } from './adminUtils';

const ORDER_FILTERS = ['All', 'Pending', 'Confirmed', 'Dispatched', 'Delivered'];

const AllOrders = () => {
  const [filter, setFilter] = useState('All');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === filter) return;
    setIsLoading(true);
    setFilter(nextFilter);
  };

  useEffect(() => {
    const statusParam =
      filter === 'All' ? '' : `?status=${filter.toUpperCase()}`;

    api
      .get(`/admin/orders${statusParam}`)
      .then(({ data }) => setOrders(data.data || []))
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setIsLoading(false));
  }, [filter]);

  const columns = [
    {
      key: 'orderNumber',
      label: 'Order',
      render: (val, row) => (
        <Link
          to={`/admin/orders/${row.id}`}
          className="font-medium text-eva-on-surface hover:text-eva-primary transition-colors eva-tabular"
        >
          #{val}
        </Link>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (_, row) => (
        <div>
          <div className="text-eva-on-surface font-medium">
            {row.customerName}
          </div>
          <div className="text-xs text-eva-on-surface-variant">
            {row.customerEmail}
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (val) => (
        <span className="text-eva-on-surface-variant eva-tabular">
          {formatShortDate(val)}
        </span>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (val) => (
        <span className="font-medium text-eva-on-surface eva-tabular">
          {formatINR(val)}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Payment',
      render: (_, row) => (
        <div>
          <span className="inline-flex items-center gap-1.5 text-eva-on-surface font-medium">
            {row.paymentMethod === 'COD' && (
              <span
                className="w-2 h-2 rounded-full bg-eva-warning"
                title="Cash on Delivery"
              />
            )}
            {row.paymentMethod}
          </span>
          <div className="text-xs text-eva-on-surface-variant mt-0.5">
            {row.paymentStatus}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <AdminStatusBadge status={val} />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Orders"
        subtitle="Track order fulfillment, payment status, and dispatch updates."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-neutral eva-tabular">
              {orders.length} {filter === 'All' ? 'total' : filter.toLowerCase()}
            </span>
          )
        }
        actions={
          <div
            role="tablist"
            aria-label="Filter orders by status"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0"
          >
            {ORDER_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => handleFilterChange(f)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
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

      {isLoading ? (
        <div className="eva-card overflow-hidden">
          <AdminTableSkeleton rows={6} />
        </div>
      ) : orders.length === 0 ? (
        <div className="eva-card">
          <AdminEmptyState
            icon={ShoppingBag}
            title="No orders found"
            description={
              filter === 'All'
                ? 'Customer orders will appear here once placed.'
                : `No ${filter.toLowerCase()} orders right now.`
            }
            action={
              filter !== 'All' && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('All')}
                  className="eva-btn-secondary text-xs uppercase tracking-wider px-4 py-2"
                >
                  Show all orders
                </button>
              )
            }
          />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={orders}
          keyExtractor={(row) => row.id}
          renderActions={(row) => (
            <Link
              to={`/admin/orders/${row.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
            >
              Manage
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        />
      )}
    </div>
  );
};

export default AllOrders;

import React, { useState, useEffect, useMemo } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Search, Users, Mail, CheckCircle2 } from 'lucide-react';
import DataTable from '../../components/DataTable';
import {
  AdminPageHeader,
  AdminStatusBadge,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatShortDate } from './adminUtils';

const Customers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/customers')
      .then(({ data }) => setCustomers(data.data || []))
      .catch(() => toast.error('Could not load customers'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleToggleBan = async (customer) => {
    const action = customer.isBanned ? 'unban' : 'ban';
    if (!window.confirm(`Are you sure you want to ${action} ${customer.name}?`))
      return;

    try {
      await api.patch(`/admin/customers/${customer.id}/ban`, {
        isBanned: !customer.isBanned,
      });
      toast.success(`Customer ${action}ned`);
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id ? { ...c, isBanned: !c.isBanned } : c
        )
      );
    } catch (err) {
      toast.error(
        err.response?.data?.error?.message || `Could not ${action} customer`
      );
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
    );
  }, [customers, searchTerm]);

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (val, row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-eva-on-surface">{val}</span>
          {row.isVerified && (
            <CheckCircle2
              className="w-3.5 h-3.5 text-eva-sage shrink-0"
              title="Verified Account"
            />
          )}
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      render: (val) => (
        <span className="text-eva-on-surface-variant">{val}</span>
      ),
    },
    {
      key: 'ordersCount',
      label: 'Orders',
      render: (val) => (
        <span className="eva-tabular">
          <span className="font-medium text-eva-on-surface">{val}</span>{' '}
          <span className="text-eva-on-surface-variant">total</span>
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (val) => (
        <span className="text-eva-on-surface-variant eva-tabular">
          {formatShortDate(val)}
        </span>
      ),
    },
    {
      key: 'isBanned',
      label: 'Status',
      render: (val) => (
        <AdminStatusBadge status={!val ? 'ACTIVE' : 'BANNED'} />
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Customers"
        subtitle="View customer accounts, order counts, and access status."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-neutral eva-tabular">
              {customers.length} total
            </span>
          )
        }
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-eva-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search name or email"
              aria-label="Search customers"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="eva-input pl-9 py-2 text-sm"
            />
          </div>
        }
      />

      {isLoading ? (
        <div className="eva-card overflow-hidden">
          <AdminTableSkeleton rows={6} />
        </div>
      ) : customers.length === 0 ? (
        <div className="eva-card">
          <AdminEmptyState
            icon={Users}
            title="No customers yet"
            description="Registered customer accounts will appear here."
          />
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="eva-card">
          <AdminEmptyState
            icon={Search}
            title="No matching customers"
            description={`No customers matched "${searchTerm}".`}
            action={
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="eva-btn-secondary text-xs uppercase tracking-wider px-4 py-2"
              >
                Clear search
              </button>
            }
          />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredCustomers}
          keyExtractor={(row) => row.id}
          renderActions={(customer) => (
            <div className="inline-flex items-center gap-3 text-xs font-medium">
              <a
                href={`mailto:${customer.email}`}
                className="inline-flex items-center gap-1 text-eva-primary hover:text-eva-primary-hover transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                Email
              </a>
              <button
                type="button"
                onClick={() => handleToggleBan(customer)}
                className={`cursor-pointer transition-colors ${
                  !customer.isBanned
                    ? 'text-eva-error hover:opacity-80'
                    : 'text-eva-sage hover:opacity-80'
                }`}
              >
                {!customer.isBanned ? 'Ban' : 'Unban'}
              </button>
            </div>
          )}
        />
      )}
    </div>
  );
};

export default Customers;

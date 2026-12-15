import React, { useState, useEffect, useMemo } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Lock, Search, ShieldCheck } from 'lucide-react';
import {
  AdminPageHeader,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatDateTime } from './adminUtils';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api
      .get('/admin/audit-logs?limit=100')
      .then(({ data }) => setLogs(data.data || []))
      .catch(() => toast.error('Could not load audit logs'))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (log) =>
        log.adminEmail?.toLowerCase().includes(q) ||
        log.action?.toLowerCase().includes(q) ||
        log.entityType?.toLowerCase().includes(q)
    );
  }, [logs, searchTerm]);

  const renderDiff = (diff) => {
    if (!diff)
      return (
        <span className="text-eva-on-surface-variant">No details recorded.</span>
      );
    if (typeof diff === 'string')
      return <span className="text-eva-on-surface">{diff}</span>;
    if (Object.keys(diff).length === 0)
      return <span className="text-eva-on-surface-variant">Empty payload</span>;

    return (
      <pre className="text-eva-on-surface">
        {JSON.stringify(diff, null, 2)}
      </pre>
    );
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Audit Logs"
        subtitle="Last 100 recorded admin actions."
        badge={
          <span className="eva-badge eva-badge-neutral inline-flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Read-only
          </span>
        }
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-eva-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by admin, action, target"
              aria-label="Filter audit logs"
              className="eva-input pl-9 py-2 text-sm"
            />
          </div>
        }
      />

      <div className="space-y-4">
        {isLoading ? (
          <div className="eva-card overflow-hidden">
            <AdminTableSkeleton rows={5} />
          </div>
        ) : logs.length === 0 ? (
          <div className="eva-card">
            <AdminEmptyState
              icon={ShieldCheck}
              title="No audit logs yet"
              description="Admin actions will appear here once recorded."
            />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="eva-card">
            <AdminEmptyState
              icon={Search}
              title="No matching log entries"
              description={`No entries matched "${searchTerm}".`}
              action={
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="eva-btn-secondary text-xs uppercase tracking-wider px-4 py-2"
                >
                  Clear filter
                </button>
              }
            />
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="eva-card p-5 sm:p-6 flex flex-col md:flex-row gap-5"
            >
              <div className="md:w-1/3 space-y-2 md:border-r md:border-eva-outline-variant/50 md:pr-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="eva-badge eva-badge-primary"
                    title={log.adminName}
                  >
                    {log.adminEmail.split('@')[0]}
                  </span>
                  <span className="text-eva-on-surface-variant text-xs font-sans eva-tabular">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
                <p className="text-eva-on-surface font-medium font-sans text-sm">
                  {log.action}
                </p>
                <p className="text-eva-on-surface-variant font-sans text-xs">
                  Target:{' '}
                  <span className="text-eva-on-surface font-medium">
                    {log.entityType}
                  </span>{' '}
                  <span className="font-mono">({log.entityId.slice(0, 8)})</span>
                </p>
                <p className="text-eva-on-surface-variant font-mono text-[11px] pt-1">
                  IP: {log.ipAddress}
                </p>
              </div>
              <div className="md:w-2/3 bg-eva-surface-container-low border border-eva-outline-variant/50 rounded p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {renderDiff(log.diff)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AuditLogs;

import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // We could add state here for filters later, keeping it simple for now
  
  const fetchLogs = () => {
    setIsLoading(true);
    api.get('/admin/audit-logs?limit=100')
      .then(({ data }) => setLogs(data.data || []))
      .catch((err) => toast.error('Failed to load audit logs'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const renderDiff = (diff) => {
    if (!diff) return <span className="text-eva-on-surface-variant italic">No details provided.</span>;
    if (typeof diff === 'string') return <span className="text-eva-on-surface">{diff}</span>;
    if (Object.keys(diff).length === 0) return <span className="text-eva-on-surface-variant">Empty payload</span>;
    
    // Attempt to pretty print JSON changes
    return (
       <pre className="text-eva-on-surface">
         {JSON.stringify(diff, null, 2)}
       </pre>
    );
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface">Audit Logs</h1>
          <p className="text-eva-error text-xs font-sans uppercase tracking-widest mt-2 flex items-center">
             <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
             Read Only Access - Top 100 Recent
          </p>
        </div>
      </div>

      <div className="space-y-4 min-h-[400px]">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 flex flex-col items-center justify-center py-16 px-4 text-center">
            <p className="text-eva-on-surface-variant font-sans">No audit logs found. The system has not recorded any secure admin actions yet.</p>
          </div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 flex flex-col md:flex-row gap-6">
              <div className="md:w-1/3 space-y-2 border-r border-eva-outline-variant/30 pr-6">
                 <div className="flex items-center space-x-2">
                   <span className="bg-eva-primary-fixed/30 text-eva-primary text-xs px-2 py-0.5 uppercase tracking-widest font-sans font-medium" title={log.adminName}>
                     {log.adminEmail.split('@')[0]}
                   </span>
                   <span className="text-eva-on-surface-variant text-xs font-sans">{formatDate(log.createdAt)}</span>
                 </div>
                 <p className="text-eva-on-surface font-medium font-sans text-sm">{log.action}</p>
                 <p className="text-eva-on-surface-variant font-sans text-sm">Target: <span className="text-eva-on-surface">{log.entityType}</span> <span className="text-xs">({log.entityId.slice(0, 8)})</span></p>
                 <p className="text-eva-on-surface-variant font-sans text-xs pt-2">IP: {log.ipAddress}</p>
              </div>
              <div className="md:w-2/3 bg-eva-surface-container-low p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">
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

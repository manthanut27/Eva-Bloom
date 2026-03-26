import React from 'react';

const logs = [
  { id: 'LOG-991', admin: 'superadmin', action: 'Update Product Price', entity: 'Lumina Gold Ring (101)', date: 'Oct 14, 2026 14:30', ip: '192.168.1.1', diff: '- Price: ₹ 42,000\\n+ Price: ₹ 45,000' },
  { id: 'LOG-990', admin: 'staff_alice', action: 'Approve Return', entity: 'RET-8920', date: 'Oct 13, 2026 09:15', ip: '192.168.1.5', diff: '+ Status: Approved\\n+ Note: Processed via Razorpay' },
  { id: 'LOG-989', admin: 'staff_bob', action: 'Add Coupon', entity: 'WELCOME10', date: 'Oct 10, 2026 11:00', ip: '192.168.1.12', diff: '+ Code: WELCOME10\\n+ Type: 10%\\n+ Uses: 142' },
];

const AuditLogs = () => {
  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <div>
          <h1 className="text-3xl font-serif text-eva-on-surface">Audit Logs</h1>
          <p className="text-eva-error text-xs font-sans uppercase tracking-widest mt-2 flex items-center">
             <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
             Read Only Access
          </p>
        </div>
        <div className="flex gap-4 font-sans text-sm">
           <select className="bg-transparent border border-eva-outline-variant py-1 px-3 focus:ring-0 focus:border-eva-primary cursor-pointer text-eva-on-surface">
            <option>All Staff</option>
            <option>superadmin</option>
            <option>staff_alice</option>
          </select>
          <select className="bg-transparent border border-eva-outline-variant py-1 px-3 focus:ring-0 focus:border-eva-primary cursor-pointer text-eva-on-surface">
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {logs.map(log => (
          <div key={log.id} className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 flex flex-col md:flex-row gap-6">
            <div className="md:w-1/3 space-y-2 border-r border-eva-outline-variant/30 pr-6">
               <div className="flex items-center space-x-2">
                 <span className="bg-eva-primary-fixed/30 text-eva-primary text-xs px-2 py-0.5 uppercase tracking-widest font-sans font-medium">{log.admin}</span>
                 <span className="text-eva-on-surface-variant text-xs font-sans">{log.date}</span>
               </div>
               <p className="text-eva-on-surface font-medium font-sans text-sm">{log.action}</p>
               <p className="text-eva-on-surface-variant font-sans text-sm">Target: <span className="text-eva-on-surface">{log.entity}</span></p>
               <p className="text-eva-on-surface-variant font-sans text-xs pt-2">IP: {log.ip}</p>
            </div>
            <div className="md:w-2/3 bg-eva-surface-container-low p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed text-eva-on-surface shadow-inner">
              {log.diff.split('\\n').map((line, i) => (
                <div key={i} className={`\${line.startsWith('+') ? 'text-green-700 bg-green-500/10' : line.startsWith('-') ? 'text-red-700 bg-red-500/10' : ''}`}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditLogs;

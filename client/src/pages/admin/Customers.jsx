import React, { useState } from 'react';

const customers = [
  { id: 'CUS-102', name: 'Jane Doe', email: 'jane.doe@example.com', orders: 4, joined: 'Jan 22, 2026', status: 'Active' },
  { id: 'CUS-205', name: 'Arjun Mehta', email: 'arjun.m@example.com', orders: 1, joined: 'Oct 11, 2026', status: 'Active' },
  { id: 'CUS-048', name: 'Priya S', email: 'priya_s@example.com', orders: 12, joined: 'Mar 15, 2025', status: 'Banned' },
];

const Customers = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row justify-between md:items-end mb-8 border-b border-eva-outline-variant/30 pb-4 gap-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Customers</h1>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 bg-transparent border-0 border-b border-eva-outline py-2 pl-8 text-eva-on-surface placeholder:text-eva-on-surface-variant focus:ring-0 focus:border-eva-primary text-sm font-sans" 
          />
          <svg className="w-4 h-4 absolute left-1 top-2.5 text-eva-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6">Customer</th>
              <th className="font-medium p-4">Email</th>
              <th className="font-medium p-4">Orders</th>
              <th className="font-medium p-4">Joined</th>
              <th className="font-medium p-4">Status</th>
              <th className="font-medium p-4 pr-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/20">
            {filteredCustomers.map(customer => (
              <tr key={customer.id} className="hover:bg-eva-surface-container-low/50 transition-colors">
                <td className="p-4 pl-6 font-medium text-eva-on-surface">{customer.name}</td>
                <td className="p-4 text-eva-on-surface-variant">{customer.email}</td>
                <td className="p-4 text-eva-on-surface-variant"><span className="text-eva-on-surface">{customer.orders}</span> total</td>
                <td className="p-4 text-eva-on-surface-variant">{customer.joined}</td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase ${customer.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {customer.status}
                  </span>
                </td>
                <td className="p-4 pr-6 text-right space-x-3">
                  <button className="text-eva-primary hover:text-eva-primary-container transition-colors">View Details</button>
                  {customer.status === 'Active' ? (
                    <button className="text-eva-error hover:text-red-700 transition-colors">Ban</button>
                  ) : (
                    <button className="text-green-600 hover:text-green-700 transition-colors">Unban</button>
                  )}
                </td>
              </tr>
            ))}
            {filteredCustomers.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-eva-on-surface-variant">No customers found matching that search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Customers;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const Customers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = () => {
    setIsLoading(true);
    api.get('/admin/customers')
      .then(({ data }) => setCustomers(data.data || []))
      .catch((err) => toast.error('Failed to load customers'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleToggleBan = async (customer) => {
    const action = customer.isBanned ? 'unban' : 'ban';
    if (!window.confirm(`Are you sure you want to ${action} ${customer.name}?`)) return;

    try {
      await api.patch(`/admin/customers/${customer.id}/ban`, { isBanned: !customer.isBanned });
      toast.success(`Customer ${action}ned successfully`);
      setCustomers(customers.map(c => c.id === customer.id ? { ...c, isBanned: !c.isBanned } : c));
    } catch (err) {
      toast.error(err.response?.data?.error?.message || `Failed to ${action} customer`);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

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

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto min-h-[400px]">
        {isLoading ? (
           <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : customers.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-12 text-center text-eva-on-surface-variant font-sans">
             <p className="mb-2">No customers found.</p>
          </div>
        ) : (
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
                  <td className="p-4 pl-6 font-medium text-eva-on-surface">
                    {customer.name}
                    {customer.isVerified && <span className="text-green-600 ml-2" title="Verified Account">✓</span>}
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">{customer.email}</td>
                  <td className="p-4 text-eva-on-surface-variant overflow-hidden"><span className="text-eva-on-surface font-medium">{customer.ordersCount}</span> total</td>
                  <td className="p-4 text-eva-on-surface-variant">{formatDate(customer.createdAt)}</td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase ${!customer.isBanned ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {!customer.isBanned ? 'Active' : 'Banned'}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right space-x-3">
                    <a href={`mailto:${customer.email}`} className="text-eva-primary hover:text-eva-primary-container transition-colors">Email</a>
                    {!customer.isBanned ? (
                      <button onClick={() => handleToggleBan(customer)} className="text-eva-error hover:text-red-700 transition-colors">Ban</button>
                    ) : (
                      <button onClick={() => handleToggleBan(customer)} className="text-green-600 hover:text-green-700 transition-colors">Unban</button>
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
        )}
      </div>
    </div>
  );
};

export default Customers;

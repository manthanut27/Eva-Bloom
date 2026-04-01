import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const AllOrders = () => {
  const [filter, setFilter] = useState('All');
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // filter mapping
    const statusParam = filter === 'All' ? '' : `?status=${filter.toUpperCase()}`;
    
    api.get(`/admin/orders${statusParam}`)
      .then(({ data }) => setOrders(data.data || []))
      .catch((err) => toast.error('Failed to load orders'))
      .finally(() => setIsLoading(false));
  }, [filter]);

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">All Orders</h1>
        
        <div className="flex space-x-2 font-sans text-sm">
          {['All', 'Pending', 'Confirmed', 'Dispatched', 'Delivered'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 transition-colors ${filter === f ? 'bg-eva-primary-fixed text-eva-on-surface' : 'bg-transparent text-eva-on-surface-variant hover:text-eva-on-surface'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto min-h-[400px]">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-eva-on-surface-variant font-sans">
             <p className="mb-2">No orders found for the selected filter.</p>
          </div>
        ) : (
          <table className="w-full text-left font-sans text-sm whitespace-nowrap">
            <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
              <tr>
                <th className="font-medium p-4 pl-6">Order Number</th>
                <th className="font-medium p-4">Customer</th>
                <th className="font-medium p-4">Date</th>
                <th className="font-medium p-4">Total</th>
                <th className="font-medium p-4">Payment</th>
                <th className="font-medium p-4">Status</th>
                <th className="font-medium p-4 pr-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-eva-outline-variant/20">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-eva-surface-container-low/50 transition-colors group">
                  <td className="p-4 pl-6 font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors">#{order.orderNumber}</td>
                  <td className="p-4">
                    <div className="text-eva-on-surface-variant">{order.customerName}</div>
                    <div className="text-xs text-eva-on-surface-variant/70">{order.customerEmail}</div>
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">{formatDate(order.createdAt)}</td>
                  <td className="p-4 text-eva-on-surface font-medium">{fmt(order.totalAmount)}</td>
                  <td className="p-4">
                    <span className="flex items-center text-eva-on-surface">
                      {order.paymentMethod === 'COD' && <span className="w-2 h-2 rounded-full bg-amber-500 mr-2" title="Pending Confirmation"></span>}
                      {order.paymentMethod}
                    </span>
                    <div className="text-xs text-eva-on-surface-variant mt-0.5">{order.paymentStatus}</div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase bg-eva-surface-container-highest text-eva-on-surface`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <Link to={`/admin/orders/${order.id}`} className="text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary pb-0.5 transition-all">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AllOrders;

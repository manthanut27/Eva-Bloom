import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const allOrders = [
  { id: 'ORD-682910', customer: 'Jane Doe', date: 'Oct 12, 2026', total: '₹ 45,000', method: 'Razorpay', status: 'Pending' },
  { id: 'ORD-553198', customer: 'Arjun Mehta', date: 'Oct 11, 2026', total: '₹ 1,20,000', method: 'COD', status: 'Confirmed' },
  { id: 'ORD-441029', customer: 'Priya S', date: 'Oct 10, 2026', total: '₹ 32,500', method: 'Razorpay', status: 'Delivered' },
];

const AllOrders = () => {
  const [filter, setFilter] = useState('All');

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

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
            <tr>
              <th className="font-medium p-4 pl-6">Order ID</th>
              <th className="font-medium p-4">Customer</th>
              <th className="font-medium p-4">Date</th>
              <th className="font-medium p-4">Total</th>
              <th className="font-medium p-4">Payment</th>
              <th className="font-medium p-4">Status</th>
              <th className="font-medium p-4 pr-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/20">
            {allOrders.map(order => (
              <tr key={order.id} className="hover:bg-eva-surface-container-low/50 transition-colors group">
                <td className="p-4 pl-6 font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors">#{order.id}</td>
                <td className="p-4 text-eva-on-surface-variant">{order.customer}</td>
                <td className="p-4 text-eva-on-surface-variant">{order.date}</td>
                <td className="p-4 text-eva-on-surface font-medium">{order.total}</td>
                <td className="p-4">
                  <span className="flex items-center text-eva-on-surface">
                    {order.method === 'COD' && <span className="w-2 h-2 rounded-full bg-amber-500 mr-2" title="Pending Confirmation"></span>}
                    {order.method}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : order.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}`}>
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
      </div>
    </div>
  );
};

export default AllOrders;

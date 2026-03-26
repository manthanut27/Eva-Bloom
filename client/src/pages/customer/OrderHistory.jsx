import { useState } from 'react';
import { Link } from 'react-router-dom';

const ordersData = [
  { id: 'ORD-682910', date: 'Oct 12, 2026', total: '₹ 45,000', status: 'Pending', items: 1 },
  { id: 'ORD-553198', date: 'Sep 05, 2026', total: '₹ 1,20,000', status: 'Delivered', items: 2 },
  { id: 'ORD-441029', date: 'Jan 22, 2026', total: '₹ 32,500', status: 'Delivered', items: 1 },
];

const OrderHistory = () => {
  const [filter, setFilter] = useState('All');

  const filteredOrders = filter === 'All' ? ordersData : ordersData.filter(o => o.status === filter);

  return (
    <>
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-4xl font-serif text-eva-on-surface">Order History</h1>
        
        <div className="flex space-x-2 font-sans text-sm">
          {['All', 'Pending', 'Delivered'].map(f => (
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

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
        {filteredOrders.length > 0 ? (
          <table className="w-full text-left font-sans text-sm whitespace-nowrap">
            <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
              <tr>
                <th className="font-medium p-4 pl-6">Order</th>
                <th className="font-medium p-4">Date</th>
                <th className="font-medium p-4">Status</th>
                <th className="font-medium p-4">Total</th>
                <th className="font-medium p-4 pr-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-eva-outline-variant/20">
              {filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-eva-surface-container-low/50 transition-colors group">
                  <td className="p-4 pl-6 font-medium text-eva-on-surface group-hover:text-eva-primary transition-colors">#{order.id}</td>
                  <td className="p-4 text-eva-on-surface-variant">{order.date}</td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-1 text-xs tracking-wider uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-eva-on-surface">{order.total} <span className="text-eva-on-surface-variant text-xs ml-1">({order.items} item)</span></td>
                  <td className="p-4 pr-6 text-right">
                    <Link to={`/account/orders/${order.id}`} className="text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary pb-0.5 transition-all">
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-eva-on-surface-variant font-sans">
            No orders found.
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default OrderHistory;

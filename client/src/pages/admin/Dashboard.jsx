import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-eva-surface p-4 outline outline-1 outline-eva-outline-variant/30 shadow-lg text-sm font-sans rounded-sm">
        <p className="font-semibold text-eva-on-surface mb-2">{label}</p>
        <p className="text-eva-primary mb-1">
          Revenue: <span className="font-bold tracking-wide">₹{payload[0].value.toLocaleString('en-IN')}</span>
        </p>
        <p className="text-eva-on-surface-variant font-medium">
          Orders: {payload[0].payload.orders}
        </p>
      </div>
    );
  }
  return null;
}

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error('Failed to load dashboard metrics'))
      .finally(() => setIsLoading(false));
  }, []);

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

  if (isLoading || !data) {
     return (
        <div className="flex h-[70vh] items-center justify-center">
          <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
        </div>
      );
  }

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <h1 className="text-3xl font-serif text-eva-on-surface mb-8">Dashboard Overview</h1>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Total Orders Today</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">{data.totalOrdersToday}</h3>
            {data.totalOrdersPercent >= 0 ? (
              <span className="text-green-600 text-sm font-sans font-medium">+{data.totalOrdersPercent}% vs Yesterday</span>
            ) : (
                <span className="text-eva-error text-sm font-sans font-medium">{data.totalOrdersPercent}% vs Yesterday</span>
            )}
          </div>
        </div>
        
        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-primary/40">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2 tracking-wide text-eva-primary">Total Revenue</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-primary tracking-wide" title={fmt(data.totalRevenue)}>
              {data.totalRevenue >= 100000 
                ? '₹' + (data.totalRevenue / 100000).toFixed(2) + 'L' 
                : fmt(data.totalRevenue)}
            </h3>
            <span className="text-eva-on-surface-variant text-sm font-sans font-medium">Lifetime</span>
          </div>
        </div>

        <div className={`bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline ${data.pendingOrders > 0 ? 'outline-2 outline-amber-500/50 hover:outline-amber-500' : 'outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/40'} transition-colors cursor-pointer`} onClick={() => window.location.href='/admin/orders'}>
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Pending Orders</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">{data.pendingOrders}</h3>
            {data.pendingOrders > 0 && (
               <span className="text-amber-600 text-sm font-sans font-medium flex items-center">
                 <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></span> Action Required
               </span>
            )}
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
          <p className="text-eva-on-surface-variant font-sans text-sm mb-2">Pending Returns</p>
          <div className="flex items-end justify-between">
            <h3 className="text-3xl font-serif text-eva-on-surface tracking-wide">{data.pendingReturns}</h3>
            {data.pendingReturns > 0 ? (
                <span className="text-eva-on-surface-variant text-sm font-sans"><Link to="/admin/returns" className="text-eva-primary hover:underline underline-offset-4">Review now</Link></span>
            ) : (
                <span className="text-eva-on-surface-variant text-sm font-sans"><Link to="/admin/returns" className="text-eva-primary hover:underline underline-offset-4">View All</Link></span>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mb-10 bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 rounded-sm">
        <h2 className="text-xl font-serif text-eva-on-surface mb-6">Revenue Trends (Last 7 Days)</h2>
        <div className="h-80 w-full font-sans">
          {data.chartData && data.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4e6543" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4e6543" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#75786b', fontSize: 13 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#75786b', fontSize: 13 }}
                  tickFormatter={(val) => `₹${val}`}
                  dx={-10}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#4e6543', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#4e6543" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
             <div className="h-full flex items-center justify-center text-eva-on-surface-variant text-sm italic">
               No chart data available yet.
             </div>
          )}
        </div>
      </div>

      {/* Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif text-eva-on-surface">Low Stock Alerts</h2>
            <Link to="/admin/products" className="text-xs font-sans text-eva-primary uppercase tracking-widest hover:text-eva-primary-container">View Inventory</Link>
          </div>
          <div className="space-y-4">
            {data.lowStockAlerts.length === 0 ? (
               <div className="p-4 border border-green-500/20 bg-green-500/5 text-sm font-sans flex items-center text-green-700">
                  <span className="w-2 h-2 rounded-full bg-green-500 mr-3"></span>
                  Inventory is fully stocked.
               </div>
            ) : (
                data.lowStockAlerts.map(alert => (
                    <div key={alert.id} className="flex items-center justify-between p-4 border border-eva-error/20 bg-eva-error/5 text-sm font-sans">
                      <div className="flex items-center">
                        <span className="w-2 h-2 rounded-full bg-eva-error mr-3"></span>
                        <span className="text-eva-on-surface font-medium">{alert.productName} ({alert.variantSize})</span>
                      </div>
                      <span className="text-eva-error font-medium">{alert.stockQty} left</span>
                    </div>
                ))
            )}
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif text-eva-on-surface">Recent Reviews</h2>
            <Link to="/product/lumina-gold-ring" className="text-xs font-sans text-eva-primary uppercase tracking-widest hover:text-eva-primary-container flex items-center">
              View Store
            </Link>
          </div>
          <div className="space-y-4 divide-y divide-eva-outline-variant/20">
             {data.recentReviews.length === 0 ? (
                <div className="p-4 text-sm font-sans text-eva-on-surface-variant italic">
                    No pending reviews available.
                </div>
             ) : (
                data.recentReviews.map(review => (
                    <div key={review.id} className="pt-4 pb-2 text-sm font-sans">
                      <div className="flex text-eva-primary mb-1">
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </div>
                      <p className="text-eva-on-surface mb-1">"{review.comment}"</p>
                      <p className="text-eva-on-surface-variant text-xs">{review.customerName} - {review.productName}</p>
                    </div>
                ))
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

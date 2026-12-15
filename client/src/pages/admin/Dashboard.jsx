import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ShoppingBag,
  IndianRupee,
  Clock,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Star,
  ArrowUpRight,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { AdminPageHeader } from './adminShared';
import { formatINR } from './adminUtils';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-eva-surface-container-lowest p-3.5 border border-eva-outline-variant shadow-soft-lift text-xs font-sans rounded">
        <p className="font-semibold text-eva-on-surface mb-1.5">{label}</p>
        <p className="text-eva-primary font-medium eva-tabular mb-0.5">
          Revenue: <span className="font-bold">{formatINR(payload[0].value)}</span>
        </p>
        <p className="text-eva-on-surface-variant eva-tabular">
          Orders: {payload[0].payload.orders}
        </p>
      </div>
    );
  }
  return null;
}

const DashboardSkeleton = () => (
  <div className="max-w-7xl mx-auto pb-12">
    <AdminPageHeader
      title="Dashboard"
      subtitle="Daily orders, revenue, and items needing attention."
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="eva-card p-6 space-y-3">
          <div className="eva-skeleton h-4 w-28 rounded" />
          <div className="eva-skeleton h-8 w-24 rounded" />
        </div>
      ))}
    </div>
    <div className="eva-card p-6 mb-8">
      <div className="eva-skeleton h-5 w-48 rounded mb-6" />
      <div className="eva-skeleton h-72 w-full rounded" />
    </div>
  </div>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => toast.error('Could not load dashboard metrics'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !data) {
    return <DashboardSkeleton />;
  }

  const compactRevenue =
    data.totalRevenue >= 100000
      ? `₹${(data.totalRevenue / 100000).toFixed(2)}L`
      : formatINR(data.totalRevenue);

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <AdminPageHeader
        title="Dashboard"
        subtitle="Daily orders, revenue, and items needing attention."
        actions={
          <>
            <Link
              to="/admin/audit-logs"
              className="eva-btn-ghost text-xs uppercase tracking-wider px-3 py-2 inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Audit Logs
            </Link>
            <Link
              to="/admin/products/new"
              className="eva-btn-primary text-xs uppercase tracking-wider px-4 py-2 inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </Link>
          </>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="eva-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="eva-eyebrow text-eva-on-surface-variant">Orders Today</span>
            <ShoppingBag className="w-4 h-4 text-eva-on-surface-variant" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-3xl font-serif font-medium text-eva-on-surface eva-tabular">
              {data.totalOrdersToday}
            </h3>
            <span
              className={`text-xs font-medium eva-tabular ${
                data.totalOrdersPercent >= 0 ? 'text-eva-sage' : 'text-eva-error'
              }`}
            >
              {data.totalOrdersPercent >= 0 ? `+${data.totalOrdersPercent}%` : `${data.totalOrdersPercent}%`} vs yesterday
            </span>
          </div>
        </div>

        <div className="eva-card p-5 border-eva-primary/35">
          <div className="flex items-center justify-between mb-3">
            <span className="eva-eyebrow text-eva-primary">Lifetime Revenue</span>
            <IndianRupee className="w-4 h-4 text-eva-primary" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <h3
              className="text-3xl font-serif font-medium text-eva-primary eva-tabular"
              title={formatINR(data.totalRevenue)}
            >
              {compactRevenue}
            </h3>
            <span className="text-xs text-eva-on-surface-variant">All paid orders</span>
          </div>
        </div>

        <Link
          to="/admin/orders"
          className={`eva-card-interactive p-5 block ${
            data.pendingOrders > 0 ? 'border-eva-warning/50' : ''
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="eva-eyebrow text-eva-on-surface-variant">Pending Orders</span>
            <Clock className="w-4 h-4 text-eva-warning" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-3xl font-serif font-medium text-eva-on-surface eva-tabular">
              {data.pendingOrders}
            </h3>
            {data.pendingOrders > 0 ? (
              <span className="eva-badge eva-badge-amber">Needs review</span>
            ) : (
              <span className="text-xs text-eva-on-surface-variant inline-flex items-center gap-1">
                View orders <ArrowUpRight className="w-3 h-3" />
              </span>
            )}
          </div>
        </Link>

        <Link to="/admin/returns" className="eva-card-interactive p-5 block">
          <div className="flex items-center justify-between mb-3">
            <span className="eva-eyebrow text-eva-on-surface-variant">Pending Returns</span>
            <RotateCcw className="w-4 h-4 text-eva-on-surface-variant" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-3xl font-serif font-medium text-eva-on-surface eva-tabular">
              {data.pendingReturns}
            </h3>
            <span className="text-xs text-eva-primary font-medium inline-flex items-center gap-1">
              {data.pendingReturns > 0 ? 'Review queue' : 'View all'}
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </Link>
      </div>

      {/* Revenue Chart */}
      <section className="eva-card p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl font-serif font-medium text-eva-on-surface">
              Revenue (Last 7 Days)
            </h2>
            <p className="text-xs text-eva-on-surface-variant mt-0.5">
              Daily gross order volume and revenue
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-medium uppercase tracking-wider text-eva-primary hover:underline underline-offset-4"
          >
            All Orders
          </Link>
        </div>

        <div className="h-72 sm:h-80 w-full font-sans">
          {data.chartData && data.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.chartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#775a19" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#775a19" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d9d1c3" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#575044', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#575044', fontSize: 12 }}
                  tickFormatter={(val) => `₹${val}`}
                  width={68}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: '#775a19', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#775a19"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-eva-on-surface-variant text-sm">
              No revenue data for the past 7 days.
            </div>
          )}
        </div>
      </section>

      {/* Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <section className="eva-card p-6">
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-eva-outline-variant/60">
            <h2 className="text-lg font-serif font-medium text-eva-on-surface">
              Low Stock Alerts
            </h2>
            <Link
              to="/admin/products"
              className="text-xs font-medium uppercase tracking-wider text-eva-primary hover:underline underline-offset-4"
            >
              Inventory
            </Link>
          </div>

          <div className="space-y-3">
            {data.lowStockAlerts.length === 0 ? (
              <div className="p-4 rounded bg-eva-sage-soft text-eva-sage text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>No low-stock variants.</span>
              </div>
            ) : (
              data.lowStockAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded bg-eva-error-soft/60 border border-eva-error/15 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-eva-error shrink-0" />
                    <span className="text-eva-on-surface font-medium truncate">
                      {alert.productName}{' '}
                      {alert.variantSize ? (
                        <span className="text-eva-on-surface-variant font-normal">
                          ({alert.variantSize})
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <span className="text-eva-error font-semibold text-xs eva-tabular shrink-0">
                    {alert.stockQty} left
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Reviews */}
        <section className="eva-card p-6">
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-eva-outline-variant/60">
            <h2 className="text-lg font-serif font-medium text-eva-on-surface">
              Recent Reviews
            </h2>
            <div className="flex items-center gap-4">
              <Link
                to="/admin/reviews"
                className="text-xs font-medium uppercase tracking-wider text-eva-primary hover:underline underline-offset-4"
              >
                Moderation
              </Link>
              <Link
                to="/product/lumina-gold-ring"
                className="text-xs font-medium uppercase tracking-wider text-eva-on-surface-variant hover:text-eva-primary"
              >
                Storefront
              </Link>
            </div>
          </div>

          <div className="divide-y divide-eva-outline-variant/50">
            {data.recentReviews.length === 0 ? (
              <p className="py-6 text-sm text-eva-on-surface-variant text-center">
                No recent reviews.
              </p>
            ) : (
              data.recentReviews.map((review) => (
                <div key={review.id} className="py-3.5 first:pt-0 last:pb-0 text-sm">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-0.5 text-eva-primary">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? 'fill-eva-primary text-eva-primary' : 'text-eva-outline-variant'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-eva-on-surface-variant">
                      {review.productName}
                    </span>
                  </div>
                  <p className="text-eva-on-surface line-clamp-2 mb-1">"{review.comment}"</p>
                  <p className="text-eva-on-surface-variant text-xs">{review.customerName}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;

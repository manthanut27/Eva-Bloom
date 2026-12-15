import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, Ticket, Trash2, X } from 'lucide-react';
import {
  AdminPageHeader,
  AdminTableSkeleton,
  AdminEmptyState,
} from './adminShared';
import { formatINR, formatShortDate } from './adminUtils';

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [now] = useState(() => Date.now());

  const [code, setCode] = useState('');
  const [type, setType] = useState('PERCENT');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [expiry, setExpiry] = useState('');

  const fetchCoupons = () => {
    setIsLoading(true);
    api
      .get('/admin/coupons')
      .then(({ data }) => setCoupons(data.data || []))
      .catch(() => toast.error('Could not load coupons'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    api
      .get('/admin/coupons')
      .then(({ data }) => setCoupons(data.data || []))
      .catch(() => toast.error('Could not load coupons'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code || !value) {
      toast.error('Code and discount value are required');
      return;
    }

    try {
      await api.post('/admin/coupons', {
        code,
        type,
        value: Number(value),
        minOrderValue: minOrder ? Number(minOrder) : null,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiry ? new Date(expiry).toISOString() : null,
        isActive: true,
      });
      toast.success('Coupon created');
      setShowModal(false);

      setCode('');
      setType('PERCENT');
      setValue('');
      setMinOrder('');
      setMaxUses('');
      setExpiry('');

      fetchCoupons();
    } catch (err) {
      toast.error(
        err.response?.data?.error?.message || 'Could not create coupon'
      );
    }
  };

  const handleToggle = async (coupon) => {
    try {
      await api.patch(`/admin/coupons/${coupon.id}/toggle`, {
        isActive: !coupon.isActive,
      });
      toast.success(coupon.isActive ? 'Coupon disabled' : 'Coupon enabled');
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === coupon.id ? { ...c, isActive: !c.isActive } : c
        )
      );
    } catch {
      toast.error('Could not update coupon');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon permanently?')) return;
    try {
      await api.delete(`/admin/coupons/${id}`);
      toast.success('Coupon deleted');
      fetchCoupons();
    } catch {
      toast.error('Could not delete coupon');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 relative">
      <AdminPageHeader
        title="Coupons"
        subtitle="Create discount codes, set minimum spend, and track redemptions."
        badge={
          !isLoading && (
            <span className="eva-badge eva-badge-neutral eva-tabular">
              {coupons.length} total
            </span>
          )
        }
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="eva-btn-primary text-xs uppercase tracking-wider px-4 py-2.5 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Coupon
          </button>
        }
      />

      <div className="eva-card overflow-hidden">
        {isLoading ? (
          <AdminTableSkeleton rows={5} />
        ) : coupons.length === 0 ? (
          <AdminEmptyState
            icon={Ticket}
            title="No coupons yet"
            description="Create a discount code to offer percentage or flat-amount promotions."
            action={
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="eva-btn-primary text-xs uppercase tracking-wider px-5 py-2.5 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Coupon
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm whitespace-nowrap">
              <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/60">
                <tr>
                  <th className="font-medium py-3.5 px-4 pl-6 text-xs uppercase tracking-wider">
                    Code
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Discount
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Min Order
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Uses
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider">
                    Expiry
                  </th>
                  <th className="font-medium py-3.5 px-4 text-xs uppercase tracking-wider text-center">
                    Active
                  </th>
                  <th className="font-medium py-3.5 px-4 pr-6 text-xs uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-eva-outline-variant/40">
                {coupons.map((coupon) => {
                  const isExpired =
                    coupon.expiresAt &&
                    new Date(coupon.expiresAt).getTime() < now;
                  return (
                    <tr
                      key={coupon.id}
                      className="hover:bg-eva-surface-container-low/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 pl-6 font-medium text-eva-on-surface tracking-widest">
                        {coupon.code}
                      </td>
                      <td className="py-3.5 px-4 text-eva-primary font-medium eva-tabular">
                        {coupon.type === 'PERCENT'
                          ? `${coupon.value}%`
                          : formatINR(coupon.value)}
                      </td>
                      <td className="py-3.5 px-4 text-eva-on-surface-variant eva-tabular">
                        {coupon.minOrderValue
                          ? formatINR(coupon.minOrderValue)
                          : 'None'}
                      </td>
                      <td className="py-3.5 px-4 text-eva-on-surface-variant eva-tabular">
                        {coupon.usedCount} / {coupon.maxUses || '∞'}
                      </td>
                      <td className="py-3.5 px-4 eva-tabular">
                        {coupon.expiresAt ? (
                          <span
                            className={
                              isExpired
                                ? 'text-eva-error font-medium'
                                : 'text-eva-on-surface-variant'
                            }
                          >
                            {formatShortDate(coupon.expiresAt)}
                          </span>
                        ) : (
                          <span className="text-eva-on-surface-variant">
                            No expiry
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={coupon.isActive}
                          aria-label={`Toggle coupon ${coupon.code}`}
                          onClick={() => handleToggle(coupon)}
                          className={`w-10 h-5 rounded-full relative transition-colors inline-flex items-center cursor-pointer ${
                            coupon.isActive
                              ? 'bg-eva-primary'
                              : 'bg-eva-outline-variant'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform ${
                              coupon.isActive ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="py-3.5 px-4 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(coupon.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-eva-on-surface-variant hover:text-eva-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-coupon-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div className="eva-card w-full max-w-md p-6 sm:p-8 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-eva-on-surface-variant hover:text-eva-on-surface p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2
              id="create-coupon-title"
              className="text-2xl font-serif font-medium text-eva-on-surface mb-5 pb-3 border-b border-eva-outline-variant/60"
            >
              Create Coupon
            </h2>

            <form onSubmit={handleCreate} className="space-y-4 font-sans text-sm">
              <div>
                <label htmlFor="coupon-code" className="eva-label">
                  Coupon Code *
                </label>
                <input
                  id="coupon-code"
                  required
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="eva-input uppercase tracking-wider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="coupon-type" className="eva-label">
                    Discount Type *
                  </label>
                  <select
                    id="coupon-type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="eva-select"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="coupon-value" className="eva-label">
                    Value *
                  </label>
                  <input
                    id="coupon-value"
                    required
                    type="number"
                    min="1"
                    step={type === 'PERCENT' ? '1' : '10'}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={type === 'PERCENT' ? '10' : '500'}
                    className="eva-input eva-tabular"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="coupon-min" className="eva-label">
                  Minimum Order (₹)
                </label>
                <input
                  id="coupon-min"
                  type="number"
                  min="0"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  placeholder="No minimum"
                  className="eva-input eva-tabular"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="coupon-max" className="eva-label">
                    Max Uses
                  </label>
                  <input
                    id="coupon-max"
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    placeholder="Unlimited"
                    className="eva-input eva-tabular"
                  />
                </div>
                <div>
                  <label htmlFor="coupon-expiry" className="eva-label">
                    Expiry Date
                  </label>
                  <input
                    id="coupon-expiry"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="eva-input eva-tabular"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="eva-btn-secondary flex-1 py-2.5 text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="eva-btn-primary flex-1 py-2.5 text-xs uppercase tracking-wider"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;

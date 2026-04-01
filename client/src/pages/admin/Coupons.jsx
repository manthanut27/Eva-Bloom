import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [code, setCode] = useState('');
  const [type, setType] = useState('PERCENT');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [expiry, setExpiry] = useState('');

  const fetchCoupons = () => {
    setIsLoading(true);
    api.get('/admin/coupons')
      .then(({ data }) => setCoupons(data.data || []))
      .catch((err) => toast.error('Failed to load coupons'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code || !value) {
      toast.error('Code and Value are required');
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
        isActive: true
      });
      toast.success('Coupon created successfully');
      setShowModal(false);
      
      // Reset form
      setCode('');
      setType('PERCENT');
      setValue('');
      setMinOrder('');
      setMaxUses('');
      setExpiry('');
      
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to create coupon');
    }
  };

  const handleToggle = async (coupon) => {
    try {
      await api.patch(`/admin/coupons/${coupon.id}/toggle`, { isActive: !coupon.isActive });
      toast.success(coupon.isActive ? 'Coupon Disabled' : 'Coupon Enabled');
      setCoupons(coupons.map(c => c.id === coupon.id ? { ...c, isActive: !c.isActive } : c));
    } catch (err) {
      toast.error('Failed to toggle coupon');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this coupon?')) return;
    try {
      await api.delete(`/admin/coupons/${id}`);
      toast.success('Coupon deleted');
      fetchCoupons();
    } catch (err) {
      toast.error('Failed to delete coupon');
    }
  };

  const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 relative">
      <div className="flex justify-between items-end mb-8 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-3xl font-serif text-eva-on-surface">Manage Coupons</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="px-6 py-2 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm"
        >
          + Create Coupon
        </button>
      </div>

      <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto min-h-[400px]">
        {isLoading ? (
           <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
          </div>
        ) : coupons.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-12 text-center text-eva-on-surface-variant font-sans">
             <p className="mb-2">No coupons created yet.</p>
             <button onClick={() => setShowModal(true)} className="text-eva-primary hover:underline">Create your first coupon</button>
          </div>
        ) : (
          <table className="w-full text-left font-sans text-sm whitespace-nowrap">
            <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
              <tr>
                <th className="font-medium p-4 pl-6">Code</th>
                <th className="font-medium p-4">Discount</th>
                <th className="font-medium p-4">Min Order</th>
                <th className="font-medium p-4">Uses</th>
                <th className="font-medium p-4">Expiry</th>
                <th className="font-medium p-4 text-center">Active</th>
                <th className="font-medium p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-eva-outline-variant/20">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-eva-surface-container-low/50 transition-colors">
                  <td className="p-4 pl-6 font-medium text-eva-on-surface tracking-widest">{coupon.code}</td>
                  <td className="p-4 text-eva-primary">
                    {coupon.type === 'PERCENT' ? `${coupon.value}%` : fmt(coupon.value)}
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">
                    {coupon.minOrderValue ? fmt(coupon.minOrderValue) : 'None'}
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">
                    {coupon.usedCount} / {coupon.maxUses || '∞'}
                  </td>
                  <td className="p-4 text-eva-on-surface-variant">
                     <span className={coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now() ? 'text-eva-error font-medium' : ''}>
                       {formatDate(coupon.expiresAt)}
                     </span>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleToggle(coupon)}
                      className={`w-10 h-5 rounded-full relative transition-colors ${coupon.isActive ? 'bg-eva-primary' : 'bg-eva-outline-variant/50'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${coupon.isActive ? 'translate-x-5' : 'translate-x-0'}`}></span>
                    </button>
                  </td>
                  <td className="p-4 pr-6 text-right space-x-3">
                    <button onClick={() => handleDelete(coupon.id)} className="text-eva-on-surface-variant hover:text-eva-error transition-colors">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-eva-surface-container-lowest w-full max-w-md p-8 shadow-2xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-eva-on-surface-variant hover:text-eva-on-surface">✕</button>
            <h2 className="text-2xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Create Coupon</h2>
            
            <form onSubmit={handleCreate} className="space-y-4 font-sans text-sm">
              <div className="space-y-1">
                <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Coupon Code *</label>
                <input required type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME10" className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface uppercase" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                  <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Discount Type *</label>
                  <select value={type} onChange={e => setType(e.target.value)} className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface">
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Discount Value *</label>
                  <input required type="number" min="1" step={type === 'PERCENT' ? '1' : '10'} value={value} onChange={e => setValue(e.target.value)} placeholder={type === 'PERCENT' ? '10' : '500'} className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Minimum Order Value (₹) (Optional)</label>
                <input type="number" min="0" value={minOrder} onChange={e => setMinOrder(e.target.value)} placeholder="Leave blank for no minimum" className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                  <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Max Total Uses (Optional)</label>
                  <input type="number" min="1" value={maxUses} onChange={e => setMaxUses(e.target.value)} placeholder="∞" className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface" />
                </div>
                <div className="space-y-1">
                  <label className="text-eva-on-surface-variant text-xs uppercase tracking-wider">Expiry Date (Optional)</label>
                  <input type="date" min={new Date().toISOString().split('T')[0]} value={expiry} onChange={e => setExpiry(e.target.value)} className="w-full bg-transparent border border-eva-outline p-2 focus:border-eva-primary focus:ring-0 text-eva-on-surface" />
                </div>
              </div>

              <button type="submit" className="w-full py-3 mt-4 text-xs font-sans font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
                Save Coupon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;

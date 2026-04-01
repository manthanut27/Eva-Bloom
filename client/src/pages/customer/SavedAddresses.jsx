import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const emptyForm = {
  label: '',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

const SavedAddresses = () => {
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = add mode, string = edit mode
  const [formData, setFormData] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  // Load addresses
  const fetchAddresses = async () => {
    try {
      const { data } = await api.get('/users/addresses');
      setAddresses(data.data ?? []);
    } catch {
      toast.error('Could not load addresses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAddresses(); }, []);

  const openAddForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (addr) => {
    setFormData({
      label: addr.label ?? '',
      fullName: addr.fullName ?? '',
      phone: addr.phone ?? '',
      line1: addr.line1 ?? '',
      line2: addr.line2 ?? '',
      city: addr.city ?? '',
      state: addr.state ?? '',
      pincode: addr.pincode ?? '',
      isDefault: addr.isDefault ?? false,
    });
    setEditingId(addr.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        label: formData.label || null,
        fullName: formData.fullName,
        phone: formData.phone,
        line1: formData.line1,
        line2: formData.line2 || null,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        isDefault: formData.isDefault,
      };

      if (editingId) {
        await api.patch(`/users/addresses/${editingId}`, payload);
        toast.success('Address updated');
      } else {
        await api.post('/users/addresses', payload);
        toast.success('Address saved');
      }

      setShowForm(false);
      setEditingId(null);
      await fetchAddresses();
    } catch (err) {
      const errData = err.response?.data?.error;
      // Zod validation errors live in `details`, not `message`
      const msg =
        errData?.message ||
        (errData?.details ? Object.values(errData.details).flat().join(', ') : null) ||
        'Could not save address';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.delete(`/users/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.success('Address removed');
    } catch {
      toast.error('Could not delete address');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.patch(`/users/addresses/${id}`, { isDefault: true });
      await fetchAddresses();
      toast.success('Default address updated');
    } catch {
      toast.error('Could not update default address');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-4xl font-serif text-eva-on-surface">Saved Addresses</h1>
        {!showForm && (
          <button
            onClick={openAddForm}
            className="flex items-center text-sm font-sans font-medium text-eva-primary hover:text-eva-primary-container transition-colors"
          >
            + Add New Address
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 mb-10">
          <h2 className="text-2xl font-serif text-eva-on-surface mb-6">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h2>
          <form className="space-y-6 font-sans" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="relative">
                <input name="fullName" type="text" required value={formData.fullName} onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                  placeholder="Full Name" />
                <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                  Full Name *
                </label>
              </div>
              {/* Phone */}
              <div className="relative">
                <input name="phone" type="tel" required value={formData.phone} onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                  placeholder="Phone" />
                <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                  Phone *
                </label>
              </div>
            </div>

            {/* Label */}
            <div className="relative">
              <input name="label" type="text" value={formData.label} onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                placeholder="Label" />
              <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary tracking-wide">
                Label (e.g. Home, Office)
              </label>
            </div>

            {/* Line 1 */}
            <div className="relative">
              <input name="line1" type="text" required value={formData.line1} onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                placeholder="Address Line 1" />
              <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                Address Line 1 *
              </label>
            </div>

            {/* Line 2 */}
            <div className="relative">
              <input name="line2" type="text" value={formData.line2} onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                placeholder="Address Line 2" />
              <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary tracking-wide">
                Address Line 2
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* City */}
              <div className="relative">
                <input name="city" type="text" required value={formData.city} onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                  placeholder="City" />
                <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                  City *
                </label>
              </div>
              {/* State */}
              <div className="relative">
                <input name="state" type="text" required value={formData.state} onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                  placeholder="State" />
                <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                  State *
                </label>
              </div>
              {/* Pincode */}
              <div className="relative">
                <input name="pincode" type="text" required value={formData.pincode} onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                  placeholder="Pincode" />
                <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                  Pincode *
                </label>
              </div>
            </div>

            {/* Default toggle */}
            <div className="flex items-center">
              <input id="is-default" name="isDefault" type="checkbox" checked={formData.isDefault} onChange={handleChange}
                className="h-4 w-4 bg-transparent border-eva-outline text-eva-primary focus:ring-eva-primary-fixed focus:ring-offset-eva-surface" />
              <label htmlFor="is-default" className="ml-2 block text-eva-on-surface-variant font-sans text-sm">
                Set as default address
              </label>
            </div>

            <div className="flex space-x-4 pt-4">
              <button type="submit" disabled={isSaving}
                className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm disabled:opacity-50">
                {isSaving ? 'Saving…' : editingId ? 'Update Address' : 'Save Address'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }}
                className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Address Cards */}
      {isLoading ? (
        <div className="flex justify-center pt-16">
          <div className="w-8 h-8 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="text-center pt-16 text-eva-on-surface-variant font-sans">
          <p className="mb-4">No saved addresses yet.</p>
          {!showForm && (
            <button onClick={openAddForm} className="text-eva-primary hover:underline">
              + Add your first address
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 relative transition-colors ${
                addr.isDefault ? 'outline-eva-primary/40' : 'outline-eva-outline-variant/15 hover:outline-eva-outline'
              }`}
            >
              {addr.isDefault && (
                <div className="absolute top-6 right-6 px-2 py-1 bg-eva-primary-fixed/30 text-eva-primary text-xs font-medium uppercase tracking-widest font-sans">
                  Default
                </div>
              )}
              <h3 className="font-serif text-lg text-eva-on-surface mb-1">{addr.label || 'Address'}</h3>
              <p className="text-eva-on-surface text-sm font-sans mb-1">{addr.fullName}</p>
              <p className="text-eva-on-surface-variant text-sm font-sans leading-relaxed mb-1">{addr.phone}</p>
              <p className="text-eva-on-surface-variant text-sm font-sans leading-relaxed mb-6">
                {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}<br />
                {addr.city}, {addr.state} {addr.pincode}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-sans">
                <button onClick={() => openEditForm(addr)}
                  className="text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary transition-colors">
                  Edit
                </button>
                <button onClick={() => handleDelete(addr.id)}
                  className="text-eva-on-surface-variant hover:text-eva-error border-b border-transparent hover:border-eva-error transition-colors">
                  Delete
                </button>
                {!addr.isDefault && (
                  <>
                    <span className="text-eva-outline-variant text-xs flex items-center">|</span>
                    <button onClick={() => handleSetDefault(addr.id)}
                      className="text-eva-on-surface hover:text-eva-primary transition-colors">
                      Set as Default
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedAddresses;

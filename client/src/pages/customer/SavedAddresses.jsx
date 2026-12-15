import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MapPin, Plus } from 'lucide-react';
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
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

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

  useEffect(() => {
    fetchAddresses();
  }, []);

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
    try {
      await api.delete(`/users/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setConfirmDeleteId(null);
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
    <div className="min-h-screen pt-24 pb-20 bg-eva-surface">
      <div className="eva-container max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-eva-outline-variant/60">
          <div>
            <Link
              to="/account/profile"
              className="text-xs font-medium text-eva-on-surface-variant hover:text-eva-primary transition-colors inline-block mb-2"
            >
              &larr; Back to account
            </Link>
            <h1 className="eva-h1">Saved addresses</h1>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={openAddForm}
              className="eva-btn-primary py-2 px-4 text-xs self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Add address
            </button>
          )}
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="eva-card p-5 sm:p-8 mb-8">
            <h2 className="eva-h3 mb-6">
              {editingId ? 'Edit address' : 'Add a new address'}
            </h2>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="addr-fullName" className="eva-label">
                    Full name *
                  </label>
                  <input
                    id="addr-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    className="eva-input"
                    placeholder="Aarav Sharma"
                  />
                </div>
                <div>
                  <label htmlFor="addr-phone" className="eva-label">
                    Phone number *
                  </label>
                  <input
                    id="addr-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="eva-input"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="addr-label" className="eva-label">
                  Label (optional)
                </label>
                <input
                  id="addr-label"
                  name="label"
                  type="text"
                  value={formData.label}
                  onChange={handleChange}
                  className="eva-input"
                  placeholder="Home, Office, etc."
                />
              </div>

              <div>
                <label htmlFor="addr-line1" className="eva-label">
                  Address line 1 *
                </label>
                <input
                  id="addr-line1"
                  name="line1"
                  type="text"
                  autoComplete="address-line1"
                  required
                  value={formData.line1}
                  onChange={handleChange}
                  className="eva-input"
                  placeholder="House or flat number, street"
                />
              </div>

              <div>
                <label htmlFor="addr-line2" className="eva-label">
                  Address line 2 (optional)
                </label>
                <input
                  id="addr-line2"
                  name="line2"
                  type="text"
                  autoComplete="address-line2"
                  value={formData.line2}
                  onChange={handleChange}
                  className="eva-input"
                  placeholder="Apartment, landmark, or floor"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="addr-city" className="eva-label">
                    City *
                  </label>
                  <input
                    id="addr-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="eva-input"
                  />
                </div>
                <div>
                  <label htmlFor="addr-state" className="eva-label">
                    State *
                  </label>
                  <input
                    id="addr-state"
                    name="state"
                    type="text"
                    autoComplete="address-level1"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    className="eva-input"
                  />
                </div>
                <div>
                  <label htmlFor="addr-pincode" className="eva-label">
                    Pincode *
                  </label>
                  <input
                    id="addr-pincode"
                    name="pincode"
                    type="text"
                    autoComplete="postal-code"
                    required
                    value={formData.pincode}
                    onChange={handleChange}
                    className="eva-input eva-tabular"
                  />
                </div>
              </div>

              <div className="flex items-center pt-1">
                <input
                  id="is-default"
                  name="isDefault"
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-eva-outline-variant text-eva-primary accent-eva-primary focus:ring-eva-primary/20"
                />
                <label
                  htmlFor="is-default"
                  className="ml-2.5 text-sm text-eva-on-surface-variant cursor-pointer select-none"
                >
                  Use as default shipping address
                </label>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button type="submit" disabled={isSaving} className="eva-btn-primary">
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? 'Saving…' : editingId ? 'Update address' : 'Save address'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="eva-btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Address Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="eva-skeleton h-44 w-full rounded-xl" />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <div className="eva-card p-12 sm:p-16 text-center">
            <MapPin className="w-10 h-10 mx-auto text-eva-outline/60 mb-4" strokeWidth={1.25} />
            <h2 className="eva-h3 mb-2">No saved addresses</h2>
            <p className="text-sm text-eva-on-surface-variant mb-6">
              Add a shipping address for faster checkout.
            </p>
            {!showForm && (
              <button type="button" onClick={openAddForm} className="eva-btn-primary">
                <Plus className="w-4 h-4" />
                Add your first address
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`eva-card p-6 flex flex-col justify-between transition-colors ${
                  addr.isDefault ? 'border-eva-primary/60' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-serif text-lg font-medium text-eva-on-surface">
                      {addr.label || 'Address'}
                    </h3>
                    {addr.isDefault && <span className="eva-badge eva-badge-primary">Default</span>}
                  </div>
                  <p className="text-eva-on-surface text-sm font-medium">{addr.fullName}</p>
                  <p className="text-eva-on-surface-variant text-sm leading-relaxed mt-1">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}
                    <br />
                    {addr.city}, {addr.state} {addr.pincode}
                  </p>
                  <p className="text-eva-on-surface-variant text-xs mt-2 eva-tabular">
                    {addr.phone}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm mt-6 pt-4 border-t border-eva-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => openEditForm(addr)}
                    className="font-medium text-eva-primary hover:text-eva-primary-hover transition-colors"
                  >
                    Edit
                  </button>

                  {confirmDeleteId === addr.id ? (
                    <span className="inline-flex items-center gap-2 text-xs">
                      <span className="text-eva-on-surface-variant">Remove?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(addr.id)}
                        className="font-semibold text-eva-error hover:underline"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-eva-on-surface-variant hover:text-eva-on-surface"
                      >
                        No
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(addr.id)}
                      className="text-eva-on-surface-variant hover:text-eva-error transition-colors"
                    >
                      Delete
                    </button>
                  )}

                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="ml-auto text-xs font-medium text-eva-on-surface-variant hover:text-eva-primary transition-colors"
                    >
                      Set as default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedAddresses;

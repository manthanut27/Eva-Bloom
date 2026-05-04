import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, ShieldCheck, ShieldAlert, Calendar,
  Package, Heart, MapPin, RotateCcw, Lock, LogOut, Trash2,
  CheckCircle2, Eye, EyeOff, AlertTriangle,
} from 'lucide-react';
import api from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';

/* ─── helpers ──────────────────────────────────────────────────── */
const fmt = (date) =>
  new Date(date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

const ROLE_LABEL = { CUSTOMER: 'Customer', STAFF: 'Staff', ADMIN: 'Admin' };

/* ─── sub-components ────────────────────────────────────────────── */
function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 shadow-[0_4px_24px_rgba(27,28,25,0.05)] p-8 rounded-sm">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-eva-outline-variant/20">
        <Icon className="w-5 h-5 text-eva-primary" strokeWidth={1.5} />
        <h2 className="text-xl font-serif text-eva-on-surface">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function FloatingInput({ id, label, type = 'text', value, onChange, disabled, required, rightEl }) {
  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        disabled={disabled}
        value={value}
        onChange={onChange}
        placeholder={label}
        className={`w-full bg-transparent border-0 border-b py-2 pr-10 text-eva-on-surface placeholder:text-transparent focus:ring-0 peer transition-colors outline-none
          ${disabled ? 'border-eva-outline/30 text-eva-on-surface-variant cursor-not-allowed' : 'border-eva-outline focus:border-eva-primary'}`}
      />
      <label
        htmlFor={id}
        className="absolute left-0 top-2 text-eva-on-surface-variant/60 text-sm transition-all
          peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary
          peer-[&:not(:placeholder-shown)]:-top-4 peer-[&:not(:placeholder-shown)]:text-xs
          tracking-wide pointer-events-none"
      >
        {label}
      </label>
      {rightEl && <div className="absolute right-0 top-2">{rightEl}</div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, count, to }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2 p-5 bg-eva-surface-container-low 
        outline outline-1 outline-eva-outline-variant/10 hover:outline-eva-primary/30 
        hover:shadow-md transition-all group"
    >
      <Icon className="w-5 h-5 text-eva-primary group-hover:scale-110 transition-transform" strokeWidth={1.5} />
      <span className="text-2xl font-serif text-eva-on-surface">{count ?? '—'}</span>
      <span className="text-xs font-sans uppercase tracking-widest text-eva-on-surface-variant">{label}</span>
    </Link>
  );
}

/* ─── main component ─────────────────────────────────────────────── */
const ProfileSettings = () => {
  const { logout, checkSession } = useAuth();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Personal info form
  const [personalForm, setPersonalForm] = useState({ fullName: '', phone: '', wantsMarketingEmails: true });
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);

  // Password change form
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [isSavingPw, setIsSavingPw] = useState(false);

  // Delete account modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Avatar Upload
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.get('/users/me');
        const u = data.data.user;
        setUser(u);
        setPersonalForm({ fullName: u.fullName || '', phone: u.phone || '', wantsMarketingEmails: u.wantsMarketingEmails ?? true });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  /* save personal info */
  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setIsSavingPersonal(true);
    try {
      const { data } = await api.patch('/users/me', {
        fullName: personalForm.fullName,
        phone: personalForm.phone || null,
        wantsMarketingEmails: personalForm.wantsMarketingEmails,
      });
      setUser((prev) => ({ ...prev, ...data.data.user }));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to save');
    } finally {
      setIsSavingPersonal(false);
    }
  };

  /* change password via custom backend */
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.next.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setIsSavingPw(true);
    try {
      await api.patch('/auth/password', { 
        currentPassword: pwForm.current,
        newPassword: pwForm.next 
      });
      toast.success('Password updated successfully');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to update password');
    } finally {
      setIsSavingPw(false);
    }
  };

  /* delete account */
  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') { toast.error('Type DELETE to confirm'); return; }
    setIsDeleting(true);
    try {
      await api.delete('/users/me');
      await logout();
    } catch (err) {
      // Even if backend fails, log out client-side
      toast.error(err.response?.data?.error?.message || 'Could not delete account');
      setIsDeleting(false);
    }
  };

  /* upload avatar */
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      // 1. Upload to storage
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const avatarUrl = uploadRes.data.data.url;

      // 2. Save URL to profile
      const patchRes = await api.patch('/users/me', { avatarUrl });
      setUser((prev) => ({ ...prev, avatarUrl: patchRes.data.data.user.avatarUrl }));
      await checkSession();
      toast.success('Avatar updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to upload avatar');
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = null; // reset input
    }
  };

  /* loading skeleton */
  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-eva-surface">
        <div className="max-w-2xl mx-auto space-y-8">
          
          <div className="flex items-center gap-6">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>

          <div className="bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/15 shadow-[0_4px_24px_rgba(27,28,25,0.05)] p-8 rounded-sm">
            <div className="space-y-8">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </div>
          
        </div>
      </div>
    );
  }

  const isGoogleUser = !!user?.supabaseUid && !user?.passwordHash;
  const initials = (user?.fullName || user?.email || 'U')
    .split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-eva-surface">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* ── Header / Avatar ───────────────────────────────────── */}
        <div className="flex items-center gap-6">
          <label className="relative block group cursor-pointer w-16 h-16 rounded-full overflow-hidden rng-2 ring-eva-primary/20">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-eva-primary-fixed flex items-center justify-center">
                <span className="text-lg font-serif text-eva-on-primary-fixed font-semibold">{initials}</span>
              </div>
            )}
            
            {/* Hover overlay with plus icon */}
            <div className={`absolute inset-0 bg-black/40 flex items-center justify-center text-white transition-opacity ${isUploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              {isUploadingAvatar ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="text-2xl mb-1">+</span>
              )}
            </div>
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/webp" 
              className="hidden" 
              onChange={handleAvatarChange}
              disabled={isUploadingAvatar}
            />
          </label>
          <div>
            <h1 className="text-3xl font-serif text-eva-on-surface">{user?.fullName || 'My Account'}</h1>
            <p className="text-eva-on-surface-variant font-sans text-sm mt-0.5">{user?.email}</p>
            <p className="text-eva-on-surface-variant/60 font-sans text-xs mt-0.5">
              Member since {fmt(user?.createdAt)}
            </p>
          </div>
        </div>

        {/* ── Section 4 — Quick Stats ───────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={Package}    label="Orders"    count={user?.stats?.orderCount}    to="/account/orders" />
          <StatCard icon={Heart}      label="Wishlist"  count={user?.stats?.wishlistCount}  to="/account/wishlist" />
          <StatCard icon={RotateCcw}  label="Returns"   count={user?.stats?.returnCount}    to="/account/returns" />
          <StatCard icon={MapPin}     label="Addresses" count={user?.stats?.addressCount}   to="/account/addresses" />
        </div>

        {/* ── Section 1 — Personal Information ─────────────────── */}
        <SectionCard title="Personal Information" icon={User}>
          <form onSubmit={handleSavePersonal} className="space-y-8">
            <FloatingInput
              id="fullName"
              label="Full Name"
              required
              value={personalForm.fullName}
              onChange={(e) => setPersonalForm({ ...personalForm, fullName: e.target.value })}
            />
            <FloatingInput
              id="phone"
              label="Phone Number"
              type="tel"
              value={personalForm.phone}
              onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
            />
            {/* Email — locked */}
            <div className="relative">
              <div className="border-b border-eva-outline/30 py-2 text-eva-on-surface-variant font-sans flex items-center justify-between">
                <span>{user?.email}</span>
                <Lock className="w-4 h-4 text-eva-on-surface-variant/40" strokeWidth={1.5} />
              </div>
              <span className="text-xs text-eva-on-surface-variant/50 font-sans mt-1 block">
                Email cannot be changed here
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="wantsMarketingEmails"
                checked={personalForm.wantsMarketingEmails}
                onChange={(e) => setPersonalForm({ ...personalForm, wantsMarketingEmails: e.target.checked })}
                className="w-4 h-4 text-eva-primary focus:ring-eva-primary border-eva-outline-variant/30 text-eva-primary accent-eva-primary"
              />
              <label htmlFor="wantsMarketingEmails" className="text-sm font-sans text-eva-on-surface-variant">
                Receive marketing emails and promotional offers
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSavingPersonal}
                className="px-10 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest disabled:opacity-50"
              >
                {isSavingPersonal ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </SectionCard>

        {/* ── Section 2 — Account Info ──────────────────────────── */}
        <SectionCard title="Account Information" icon={ShieldCheck}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 font-sans text-sm">
            <div>
              <p className="text-eva-on-surface-variant/60 text-xs uppercase tracking-widest mb-1">Member Since</p>
              <p className="text-eva-on-surface">{fmt(user?.createdAt)}</p>
            </div>
            <div>
              <p className="text-eva-on-surface-variant/60 text-xs uppercase tracking-widest mb-1">Account Type</p>
              <p className="text-eva-on-surface">{ROLE_LABEL[user?.role] || user?.role}</p>
            </div>
            <div>
              <p className="text-eva-on-surface-variant/60 text-xs uppercase tracking-widest mb-1">Login Method</p>
              <p className="text-eva-on-surface">{user?.supabaseUid ? 'Google (OAuth)' : 'Email & Password'}</p>
            </div>
            <div>
              <p className="text-eva-on-surface-variant/60 text-xs uppercase tracking-widest mb-1">Email Verified</p>
              <div className="flex items-center gap-2">
                {user?.isVerified
                  ? <><CheckCircle2 className="w-4 h-4 text-green-600" strokeWidth={2} /><span className="text-green-700">Verified</span></>
                  : <><ShieldAlert className="w-4 h-4 text-amber-500" strokeWidth={2} /><span className="text-amber-600">Not verified</span></>
                }
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── Section 3 — Password Change (email users only) ───── */}
        {!isGoogleUser && (
          <SectionCard title="Change Password" icon={Lock}>
            <form onSubmit={handleChangePassword} className="space-y-8">
              {[
                { key: 'current', label: 'Current Password' },
                { key: 'next',    label: 'New Password (min 8 characters)' },
                { key: 'confirm', label: 'Confirm New Password' },
              ].map(({ key, label }) => (
                <FloatingInput
                  key={key}
                  id={`pw_${key}`}
                  label={label}
                  type={showPw[key] ? 'text' : 'password'}
                  required
                  value={pwForm[key]}
                  onChange={(e) => setPwForm({ ...pwForm, [key]: e.target.value })}
                  rightEl={
                    <button type="button" onClick={() => setShowPw({ ...showPw, [key]: !showPw[key] })} className="text-eva-on-surface-variant/50 hover:text-eva-on-surface transition-colors">
                      {showPw[key] ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                    </button>
                  }
                />
              ))}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingPw}
                  className="px-10 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest disabled:opacity-50"
                >
                  {isSavingPw ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </SectionCard>
        )}

        {/* ── Section 6 — Danger Zone ───────────────────────────── */}
        <div className="bg-eva-surface-container-lowest outline outline-1 outline-red-200/40 shadow-[0_4px_24px_rgba(27,28,25,0.05)] p-8 rounded-sm">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-red-200/30">
            <AlertTriangle className="w-5 h-5 text-red-500" strokeWidth={1.5} />
            <h2 className="text-xl font-serif text-eva-on-surface">Danger Zone</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={logout}
              className="flex items-center justify-center gap-2 px-8 py-3 border border-eva-outline/30 text-sm font-sans text-eva-on-surface hover:border-eva-primary hover:text-eva-primary transition-colors uppercase tracking-widest"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              Sign Out
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center justify-center gap-2 px-8 py-3 border border-red-300/50 text-sm font-sans text-red-500 hover:bg-red-50/50 transition-colors uppercase tracking-widest"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              Delete Account
            </button>
          </div>
        </div>

      </div>

      {/* ── Delete Confirmation Modal ─────────────────────────────── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-eva-surface-container-lowest outline outline-1 outline-eva-outline-variant/20 shadow-2xl p-8 max-w-md w-full rounded-sm">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" strokeWidth={1.5} />
              <h3 className="text-xl font-serif text-eva-on-surface">Delete Account</h3>
            </div>
            <p className="text-eva-on-surface-variant font-sans text-sm mb-6 leading-relaxed">
              This action is <strong>permanent and irreversible</strong>. All your orders, addresses, and wishlist items will be deleted. You cannot undo this.
            </p>
            <p className="text-sm font-sans text-eva-on-surface-variant mb-2">
              Type <strong className="text-eva-on-surface">DELETE</strong> to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="w-full border-b border-eva-outline py-2 bg-transparent text-eva-on-surface font-sans focus:outline-none focus:border-red-400 mb-6"
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); }}
                className="flex-1 py-3 border border-eva-outline/30 text-sm font-sans text-eva-on-surface hover:border-eva-primary transition-colors uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirm !== 'DELETE'}
                className="flex-1 py-3 text-sm font-sans text-white bg-red-500 hover:bg-red-600 transition-colors uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? 'Deleting…' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSettings;

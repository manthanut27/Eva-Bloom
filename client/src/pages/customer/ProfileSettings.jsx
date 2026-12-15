import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Heart,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Package,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
  Eye,
  EyeOff,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* ─── helpers ──────────────────────────────────────────────────── */
const fmt = (date) =>
  new Date(date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

const ROLE_LABEL = { CUSTOMER: 'Customer', STAFF: 'Staff', ADMIN: 'Admin' };

/* ─── sub-components ────────────────────────────────────────────── */
function SectionCard({ title, icon, children, danger = false }) {
  return (
    <section
      className={`eva-card p-6 sm:p-8 ${
        danger ? 'border-eva-error/30' : ''
      }`}
    >
      <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-eva-outline-variant/50">
        {React.createElement(icon, {
          className: `w-4 h-4 ${danger ? 'text-eva-error' : 'text-eva-primary'}`,
          strokeWidth: 1.75,
        })}
        <h2 className="eva-h3">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function StatCard({ icon, label, count, to }) {
  return (
    <Link
      to={to}
      className="eva-card-interactive flex flex-col items-center gap-1.5 p-4 sm:p-5 text-center group"
    >
      {React.createElement(icon, {
        className: 'w-5 h-5 text-eva-primary group-hover:scale-110 transition-transform',
        strokeWidth: 1.5,
      })}
      <span className="text-2xl font-serif text-eva-on-surface eva-tabular">{count ?? '—'}</span>
      <span className="text-xs font-medium uppercase tracking-wider text-eva-on-surface-variant">
        {label}
      </span>
    </Link>
  );
}

/* ─── main component ─────────────────────────────────────────────── */
const ProfileSettings = () => {
  const { logout, checkSession } = useAuth();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [personalForm, setPersonalForm] = useState({
    fullName: '',
    phone: '',
    wantsMarketingEmails: true,
  });
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [isSavingPw, setIsSavingPw] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.get('/users/me');
        const u = data.data.user;
        setUser(u);
        setPersonalForm({
          fullName: u.fullName || '',
          phone: u.phone || '',
          wantsMarketingEmails: u.wantsMarketingEmails ?? true,
        });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!showDeleteModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowDeleteModal(false);
        setDeleteConfirm('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showDeleteModal]);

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
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Could not save changes');
    } finally {
      setIsSavingPersonal(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.next.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setIsSavingPw(true);
    try {
      await api.patch('/auth/password', {
        currentPassword: pwForm.current,
        newPassword: pwForm.next,
      });
      toast.success('Password updated');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Could not update password');
    } finally {
      setIsSavingPw(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      toast.error('Type DELETE to confirm');
      return;
    }
    setIsDeleting(true);
    try {
      await api.delete('/users/me');
      await logout();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Could not delete account');
      setIsDeleting(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const avatarUrl = uploadRes.data.data.url;
      const patchRes = await api.patch('/users/me', { avatarUrl });
      setUser((prev) => ({ ...prev, avatarUrl: patchRes.data.data.user.avatarUrl }));
      await checkSession();
      toast.success('Photo updated');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Could not upload photo');
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-eva-surface">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-5">
            <div className="eva-skeleton h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <div className="eva-skeleton h-6 w-44" />
              <div className="eva-skeleton h-4 w-32" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="eva-skeleton h-24 w-full rounded-xl" />
            ))}
          </div>

          <div className="eva-skeleton h-72 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const isGoogleUser = !!user?.supabaseUid && !user?.passwordHash;
  const initials = (user?.fullName || user?.email || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-eva-surface">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header / Avatar */}
        <div className="eva-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
          <label
            className="relative group cursor-pointer w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden ring-2 ring-eva-outline-variant/60 shrink-0"
            title="Change profile photo"
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-eva-primary-fixed flex items-center justify-center">
                <span className="text-xl font-serif text-eva-primary font-semibold">{initials}</span>
              </div>
            )}

            <div
              className={`absolute inset-0 bg-black/45 flex items-center justify-center text-white transition-opacity ${
                isUploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {isUploadingAvatar ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
            </div>
            <input
              type="file"
              accept="image/png, image/jpeg, image/webp"
              className="sr-only"
              aria-label="Upload profile photo"
              onChange={handleAvatarChange}
              disabled={isUploadingAvatar}
            />
          </label>

          <div className="min-w-0">
            <p className="eva-eyebrow mb-1">Account</p>
            <h1 className="eva-h1 truncate">{user?.fullName || 'My account'}</h1>
            <p className="text-sm text-eva-on-surface-variant truncate mt-0.5">{user?.email}</p>
            {user?.createdAt && (
              <p className="text-xs text-eva-on-surface-variant/80 mt-1">
                Member since {fmt(user.createdAt)}
              </p>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={Package} label="Orders" count={user?.stats?.orderCount} to="/account/orders" />
          <StatCard icon={Heart} label="Wishlist" count={user?.stats?.wishlistCount} to="/account/wishlist" />
          <StatCard icon={RotateCcw} label="Returns" count={user?.stats?.returnCount} to="/account/returns" />
          <StatCard icon={MapPin} label="Addresses" count={user?.stats?.addressCount} to="/account/addresses" />
        </div>

        {/* Personal Information */}
        <SectionCard title="Personal details" icon={User}>
          <form onSubmit={handleSavePersonal} className="space-y-5">
            <div>
              <label htmlFor="fullName" className="eva-label">
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                className="eva-input"
                value={personalForm.fullName}
                onChange={(e) => setPersonalForm({ ...personalForm, fullName: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="phone" className="eva-label">
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className="eva-input"
                placeholder="+91 98765 43210"
                value={personalForm.phone}
                onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
              />
            </div>

            <div>
              <span className="eva-label">Email address</span>
              <div className="eva-input bg-eva-surface-low text-eva-on-surface-variant flex items-center justify-between">
                <span className="truncate">{user?.email}</span>
                <Lock className="w-4 h-4 text-eva-outline shrink-0 ml-2" strokeWidth={1.5} />
              </div>
              <p className="text-xs text-eva-on-surface-variant mt-1.5">
                Email address cannot be changed here.
              </p>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="wantsMarketingEmails"
                checked={personalForm.wantsMarketingEmails}
                onChange={(e) =>
                  setPersonalForm({ ...personalForm, wantsMarketingEmails: e.target.checked })
                }
                className="mt-0.5 w-4 h-4 rounded border-eva-outline-variant text-eva-primary accent-eva-primary focus:ring-eva-primary/20"
              />
              <label
                htmlFor="wantsMarketingEmails"
                className="text-sm text-eva-on-surface-variant cursor-pointer select-none"
              >
                Send me emails about new arrivals and seasonal offers
              </label>
            </div>

            <div className="pt-2">
              <button type="submit" disabled={isSavingPersonal} className="eva-btn-primary">
                {isSavingPersonal && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSavingPersonal ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </SectionCard>

        {/* Account Info */}
        <SectionCard title="Account status" icon={ShieldCheck}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <p className="eva-eyebrow mb-1">Member since</p>
              <p className="text-eva-on-surface">{user?.createdAt ? fmt(user.createdAt) : '—'}</p>
            </div>
            <div>
              <p className="eva-eyebrow mb-1">Account type</p>
              <p className="text-eva-on-surface">{ROLE_LABEL[user?.role] || user?.role}</p>
            </div>
            <div>
              <p className="eva-eyebrow mb-1">Sign-in method</p>
              <p className="text-eva-on-surface">
                {user?.supabaseUid ? 'Google' : 'Email and password'}
              </p>
            </div>
            <div>
              <p className="eva-eyebrow mb-1">Email status</p>
              {user?.isVerified ? (
                <span className="eva-badge eva-badge-sage">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                  Verified
                </span>
              ) : (
                <span className="eva-badge eva-badge-amber">
                  <ShieldAlert className="w-3.5 h-3.5" strokeWidth={2} />
                  Not verified
                </span>
              )}
            </div>
          </div>
        </SectionCard>

        {/* Password Change */}
        {!isGoogleUser && (
          <SectionCard title="Password" icon={Lock}>
            <form onSubmit={handleChangePassword} className="space-y-5">
              {[
                { key: 'current', label: 'Current password', autoComplete: 'current-password' },
                { key: 'next', label: 'New password (at least 8 characters)', autoComplete: 'new-password' },
                { key: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
              ].map(({ key, label, autoComplete }) => (
                <div key={key}>
                  <label htmlFor={`pw_${key}`} className="eva-label">
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      id={`pw_${key}`}
                      type={showPw[key] ? 'text' : 'password'}
                      autoComplete={autoComplete}
                      required
                      value={pwForm[key]}
                      onChange={(e) => setPwForm({ ...pwForm, [key]: e.target.value })}
                      className="eva-input pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw({ ...showPw, [key]: !showPw[key] })}
                      aria-label={showPw[key] ? `Hide ${label}` : `Show ${label}`}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-on-surface transition-colors p-1"
                    >
                      {showPw[key] ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
              <div className="pt-2">
                <button type="submit" disabled={isSavingPw} className="eva-btn-primary">
                  {isSavingPw && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSavingPw ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          </SectionCard>
        )}

        {/* Account Actions */}
        <SectionCard title="Account actions" icon={AlertTriangle} danger>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={logout} className="eva-btn-secondary">
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              Sign out
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="eva-btn-secondary border-eva-error/40 text-eva-error hover:bg-eva-error-soft hover:border-eva-error hover:text-eva-error"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              Delete account
            </button>
          </div>
        </SectionCard>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs px-4"
          onClick={() => {
            setShowDeleteModal(false);
            setDeleteConfirm('');
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="eva-card p-6 sm:p-8 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-eva-error shrink-0" strokeWidth={1.75} />
              <h3 id="delete-account-title" className="eva-h3">
                Delete account
              </h3>
            </div>
            <p className="text-sm text-eva-on-surface-variant mb-5 leading-relaxed">
              This is permanent and cannot be undone. Your orders, saved addresses, and wishlist will
              all be deleted.
            </p>
            <label htmlFor="delete-confirm-input" className="eva-label">
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirm-input"
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="eva-input mb-6"
            />
            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirm('');
                }}
                className="eva-btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirm !== 'DELETE'}
                className="eva-btn-danger flex-1"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isDeleting ? 'Deleting…' : 'Delete account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSettings;

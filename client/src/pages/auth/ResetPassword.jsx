import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import api from '../../lib/api';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing reset token');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setIsSuccess(true);
      toast.success('Password updated');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Could not reset password. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-eva-surface">
        <div className="w-full max-w-md eva-card p-6 sm:p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-eva-sage-soft text-eva-sage flex items-center justify-center mx-auto mb-5">
            <Check className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <h1 className="eva-h1 mb-2">Password updated</h1>
          <p className="text-sm text-eva-on-surface-variant mb-7">
            Your password has been changed. Taking you back to sign in…
          </p>
          <Link to="/login" className="eva-btn-primary w-full py-3">
            Sign in now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-eva-surface">
      <div className="w-full max-w-md eva-card p-6 sm:p-10">
        <div className="mb-8 text-center">
          <p className="eva-eyebrow mb-2">Password help</p>
          <h1 className="eva-h1 mb-2">Choose a new password</h1>
          <p className="text-sm text-eva-on-surface-variant">
            Use at least 8 characters.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleReset}>
          <div>
            <label htmlFor="password" className="eva-label">
              New password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                className="eva-input pr-11"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPw((prev) => !prev)}
                aria-label={showPw ? 'Hide new password' : 'Show new password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-on-surface transition-colors p-1"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="eva-label">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPw ? 'text' : 'password'}
                autoComplete="new-password"
                required
                className="eva-input pr-11"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((prev) => !prev)}
                aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-on-surface transition-colors p-1"
              >
                {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="mt-1.5 text-xs text-eva-error">Passwords do not match.</p>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
              className="eva-btn-primary w-full py-3"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? 'Saving…' : 'Save new password'}
            </button>

            <Link to="/login" className="eva-btn-secondary w-full py-3">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

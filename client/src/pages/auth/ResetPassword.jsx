import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';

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
    // If no token is present in the URL, redirect they out
    if (!token) {
      toast.error('Invalid or missing reset token');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setIsSuccess(true);
      toast.success('Password updated successfully');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative overflow-hidden">
        <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 text-center">
          <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-serif text-eva-on-surface mb-2">Password Reset</h2>
          <p className="text-eva-on-surface-variant font-sans mb-8 text-sm">Your password has been successfully updated. Redirecting you to login...</p>
          <Link to="/login" className="inline-block border-b border-eva-primary text-eva-primary hover:text-eva-primary-container pb-1 transition-colors uppercase tracking-widest text-sm font-medium">
            Sign In Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative overflow-hidden">
      <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
        
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-serif text-eva-on-surface tracking-wide mb-2">New Password</h2>
          <p className="text-eva-on-surface-variant font-sans text-sm">Enter a strong new password for your account.</p>
        </div>

        <form className="space-y-8" onSubmit={handleReset}>
          <div className="space-y-6">
            <div className="relative">
              <input
                id="password"
                type={showPw ? "text" : "password"}
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 pr-10 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label 
                htmlFor="password" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide pointer-events-none"
              >
                New Password
              </label>
              <button 
                type="button" 
                onClick={() => setShowPw(!showPw)} 
                className="absolute right-0 top-2 text-eva-on-surface-variant/50 hover:text-eva-on-surface transition-colors"
                tabIndex="-1"
              >
                {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="relative">
               <input
                id="confirmPassword"
                type={showConfirmPw ? "text" : "password"}
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 pr-10 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <label 
                htmlFor="confirmPassword" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide pointer-events-none"
              >
                Confirm Password
              </label>
              <button 
                type="button" 
                onClick={() => setShowConfirmPw(!showConfirmPw)} 
                className="absolute right-0 top-2 text-eva-on-surface-variant/50 hover:text-eva-on-surface transition-colors"
                tabIndex="-1"
              >
                {showConfirmPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <button
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-none shadow-sm text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eva-primary tracking-widest uppercase disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Reset Password'}
            </button>
            
            <Link
              to="/login"
              className="w-full flex justify-center py-3 px-4 border border-eva-outline/30 rounded-none bg-transparent hover:bg-eva-surface-container-low transition-colors text-sm font-medium text-eva-on-surface tracking-wide"
            >
              Cancel
            </Link>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ResetPassword;

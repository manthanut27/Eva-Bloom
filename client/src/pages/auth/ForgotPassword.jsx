import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../lib/api';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setIsSubmitted(true);
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Could not process request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative overflow-hidden">
      <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
        
        {isSubmitted ? (
          <div className="text-center">
            <h2 className="text-3xl font-serif text-eva-on-surface mb-4">Check Your Inbox</h2>
            <p className="text-eva-on-surface-variant font-sans mb-8">
              If an account exists for <span className="text-eva-on-surface font-medium">{email}</span>, you will receive password reset instructions shortly.
            </p>
            <Link to="/login" className="inline-block border-b border-eva-primary text-eva-primary hover:text-eva-primary-container pb-1 transition-colors uppercase tracking-widest text-sm font-medium">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-serif text-eva-on-surface tracking-wide mb-2">Reset Password</h2>
              <p className="text-eva-on-surface-variant font-sans text-sm">Enter your email address to receive a reset link.</p>
            </div>

            <form className="space-y-8" onSubmit={handleReset}>
              <div className="relative">
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  required
                  className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <label 
                  htmlFor="email-address" 
                  className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide"
                >
                  Email Address
                </label>
              </div>

              <div className="flex flex-col space-y-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-none shadow-sm text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eva-primary tracking-widest uppercase disabled:opacity-50"
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
                
                <Link
                  to="/login"
                  className="w-full flex justify-center py-3 px-4 border border-eva-outline/30 rounded-none bg-transparent hover:bg-eva-surface-container-low transition-colors text-sm font-medium text-eva-on-surface tracking-wide"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;

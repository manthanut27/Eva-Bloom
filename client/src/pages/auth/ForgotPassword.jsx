import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Loader2, Mail } from 'lucide-react';
import api from '../../lib/api';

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
      toast.error(error.response?.data?.error?.message || 'Could not send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-eva-surface">
      <div className="w-full max-w-md eva-card p-6 sm:p-10">
        {isSubmitted ? (
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-eva-primary-fixed text-eva-primary flex items-center justify-center mb-5">
              <Mail className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <h1 className="eva-h1 mb-3">Check your inbox</h1>
            <p className="text-sm text-eva-on-surface-variant mb-7 leading-relaxed">
              If an account exists for <span className="font-medium text-eva-on-surface">{email}</span>, a
              password reset link is on its way.
            </p>
            <Link to="/login" className="eva-btn-secondary w-full py-3">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <p className="eva-eyebrow mb-2">Password help</p>
              <h1 className="eva-h1 mb-2">Reset your password</h1>
              <p className="text-sm text-eva-on-surface-variant">
                We&apos;ll send a reset link to the email address on your account.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleReset}>
              <div>
                <label htmlFor="email-address" className="eva-label">
                  Email address
                </label>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="eva-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="eva-btn-primary w-full py-3"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLoading ? 'Sending…' : 'Send reset link'}
                </button>

                <Link to="/login" className="eva-btn-secondary w-full py-3">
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

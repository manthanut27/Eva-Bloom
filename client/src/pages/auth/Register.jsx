import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading: isCheckingAuth } = useAuth();

  if (!isCheckingAuth && isAuthenticated) {
    return <Navigate to="/account/profile" replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setIsLoading(true);
    try {
      await register(formData.name, formData.email, formData.password);
      toast.success('Account created');
      setIsSubmitted(true);
      setTimeout(() => navigate('/account/profile'), 2500);
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Could not create account');
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-eva-surface">
        <div className="w-full max-w-md eva-card p-6 sm:p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-eva-sage-soft text-eva-sage flex items-center justify-center mb-5">
            <Check className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <h1 className="eva-h1 mb-3">Check your email</h1>
          <p className="text-sm text-eva-on-surface-variant mb-7 leading-relaxed">
            Thanks, {formData.name}. We sent a verification link to{' '}
            <span className="font-medium text-eva-on-surface">{formData.email}</span>. Open it to
            verify your account.
          </p>
          <Link to="/login" className="eva-btn-secondary w-full py-3">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-eva-surface">
      <div className="w-full max-w-md eva-card p-6 sm:p-10">
        <div className="mb-8 text-center">
          <p className="eva-eyebrow mb-2">New account</p>
          <h1 className="eva-h1 mb-2">Create an account</h1>
          <p className="text-sm text-eva-on-surface-variant">
            Save your addresses, track orders, and keep a wishlist.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleRegister}>
          <div>
            <label htmlFor="name" className="eva-label">
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              className="eva-input"
              placeholder="Aarav Sharma"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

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
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="password" className="eva-label">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                className="eva-input pr-11"
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-eva-on-surface-variant hover:text-eva-on-surface transition-colors p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-eva-on-surface-variant">
              Must be at least 8 characters.
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="eva-btn-primary w-full py-3 mt-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-eva-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-eva-primary hover:text-eva-primary-hover underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

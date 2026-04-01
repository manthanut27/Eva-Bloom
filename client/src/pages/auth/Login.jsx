import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading: isCheckingAuth } = useAuth();

  // If already logged in → go straight to profile
  if (!isCheckingAuth && isAuthenticated) {
    return <Navigate to="/account/profile" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast.success('Signed in successfully');
      navigate('/account/profile');
    } catch (error) {
       toast.error(error.response?.data?.error?.message || 'Invalid email or password');
    } finally {
       setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      toast.error(error.message || 'Could not start Google sign-in');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-eva-surface relative overflow-hidden">
      
      {/* Decorative Blur */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-eva-primary-fixed opacity-20 blur-[100px] pointer-events-none rounded-full" />

      <div className="w-full max-w-md relative z-10 bg-eva-surface-container-lowest p-10 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
        
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-serif text-eva-on-surface tracking-wide mb-2">Welcome Back</h2>
          <p className="text-eva-on-surface-variant font-sans text-sm">Sign in to your private atelier experience.</p>
        </div>

        <form className="space-y-8" onSubmit={handleLogin}>
          <div className="space-y-6">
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
            
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors font-sans"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label 
                htmlFor="password" 
                className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide"
              >
                Password
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 bg-transparent border-eva-outline text-eva-primary focus:ring-eva-primary-fixed focus:ring-offset-eva-surface"
              />
              <label htmlFor="remember-me" className="ml-2 block text-eva-on-surface-variant font-sans">
                Remember me
              </label>
            </div>

            <Link to="/forgot-password" className="font-sans text-eva-primary hover:text-eva-primary-container transition-colors underline-offset-4 hover:underline">
              Forgot password?
            </Link>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-none shadow-sm text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eva-primary tracking-widest uppercase disabled:opacity-50"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="pt-8 mt-8 border-t border-eva-outline-variant/30">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center py-3 px-4 border border-eva-outline/30 rounded-none bg-transparent hover:bg-eva-surface-container-low transition-colors text-sm font-medium text-eva-on-surface tracking-wide"
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              <path d="M1 1h22v22H1z" fill="none"/>
            </svg>
            Continue with Google
          </button>
        </div>

        <div className="mt-8 text-center text-sm font-sans text-eva-on-surface-variant">
          Don't have an account?{' '}
          <Link to="/register" className="text-eva-primary hover:underline underline-offset-4 transition-all">
            Request Access
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

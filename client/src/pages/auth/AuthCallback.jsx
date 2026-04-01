import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabase';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

/**
 * Landing page for the Supabase OAuth redirect.
 * Supabase sets the session in the URL hash; we grab the access token,
 * exchange it with our own backend for a custom JWT, then redirect.
 */
const AuthCallback = () => {
  const navigate = useNavigate();
  const called = useRef(false);
  const { setUserFromToken } = useAuth();

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    async function exchangeToken() {
      try {
        // Supabase automatically parses the hash and sets the session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error || !session?.access_token) {
          throw new Error(error?.message || 'No session found after OAuth redirect');
        }

        // Exchange Supabase token for our custom JWT
        const { data } = await api.post('/auth/google', {
          supabaseToken: session.access_token,
        });

        setUserFromToken(data.data.user, data.data.token);
        toast.success('Signed in with Google!');
        navigate('/account/profile', { replace: true });
      } catch (err) {
        const msg = err.response?.data?.error?.message || err.message || 'Google sign-in failed';
        toast.error(msg);
        navigate('/login', { replace: true });
      }
    }

    exchangeToken();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-eva-surface">
      <div className="text-center space-y-4">
        {/* Subtle spinner */}
        <div className="w-10 h-10 border-2 border-eva-outline border-t-eva-primary rounded-full animate-spin mx-auto" />
        <p className="text-eva-on-surface-variant font-sans text-sm tracking-wide">
          Completing sign-in…
        </p>
      </div>
    </div>
  );
};

export default AuthCallback;

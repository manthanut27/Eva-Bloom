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

    async function handleAuth() {
      try {
        console.log('AuthCallback: Checking session...');
        
        // Try getting session immediately
        let { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        // If session is null, wait for onAuthStateChange as fallback
        if (!session) {
          console.log('AuthCallback: No session found, waiting for auth state change...');
          const { data: authListener } = supabase.auth.onAuthStateChange((event, s) => {
            if (event === 'SIGNED_IN' && s) {
              authListener.subscription.unsubscribe();
              exchangeToken(s);
            }
          });
          return;
        }

        if (sessionError) throw sessionError;
        await exchangeToken(session);
      } catch (err) {
        console.error('AuthCallback error:', err);
        toast.error('Authentication failed');
        navigate('/login', { replace: true });
      }
    }

    async function exchangeToken(session) {
      console.log('=== AUTH CALLBACK DEBUG ===');
      console.log('Session exists:', !!session);
      console.log('Access token:', session?.access_token?.substring(0, 20) + '...');
      console.log('Token type:', typeof session?.access_token);
      console.log('User:', session?.user?.email);

      try {
        console.log('AuthCallback: Exchanging token...');
        const { data } = await api.post('/auth/google', {
          supabaseToken: session.access_token,
        });

        console.log('Backend response:', data);
        setUserFromToken(data.data.user, data.data.token);
        toast.success('Signed in with Google!');
        navigate('/account/profile', { replace: true });
      } catch (err) {
        console.log('Backend error status:', err.response?.status);
        console.log('Backend error data:', err.response?.data);
        console.log('Full error:', err.message);
        console.error('Exchange error:', err);
        const msg = err.response?.data?.error?.message || err.message || 'Google sign-in failed';
        toast.error(msg);
        navigate('/login', { replace: true });
      }
    }

    handleAuth();
  }, [navigate, setUserFromToken]);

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

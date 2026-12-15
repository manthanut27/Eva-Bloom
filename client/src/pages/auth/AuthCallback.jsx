import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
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
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (!session) {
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
      try {
        const { data } = await api.post('/auth/google', {
          supabaseToken: session.access_token,
        });

        setUserFromToken(data.data.user, data.data.token);
        toast.success('Signed in with Google');
        navigate('/account/profile', { replace: true });
      } catch (err) {
        console.error('Exchange error:', err);
        const msg = err.response?.data?.error?.message || err.message || 'Google sign-in failed';
        toast.error(msg);
        navigate('/login', { replace: true });
      }
    }

    handleAuth();
  }, [navigate, setUserFromToken]);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-eva-surface">
      <div className="eva-card p-8 sm:p-10 max-w-sm w-full text-center space-y-3">
        <Loader2 className="w-7 h-7 animate-spin text-eva-primary mx-auto" />
        <h1 className="eva-h3">Signing you in…</h1>
        <p className="text-sm text-eva-on-surface-variant">
          Just a moment while we connect your Google account.
        </p>
      </div>
    </div>
  );
};

export default AuthCallback;

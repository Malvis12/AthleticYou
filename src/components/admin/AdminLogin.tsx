import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle, ExternalLink } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigation } from '../../context/NavigationContext';
import { auth, db } from '../../lib/firebase';

const PRIMARY_OWNER_EMAIL = 'obadonimalvis89@gmail.com';

interface AdminLoginProps {
  onLogin: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showOpenInBrowser, setShowOpenInBrowser] = useState(
    typeof window !== 'undefined' && window.self !== window.top
  );
  const { navigateToHome } = useNavigation();

  const standaloneUrl = (() => {
    if (typeof window === 'undefined') return '';
    const u = new URL(window.location.href);
    if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
    return u.toString();
  })();

  const handleGoogleSignIn = async () => {
    setError(null);

    if (typeof window !== 'undefined' && window.location.hostname === '127.0.0.1') {
      window.location.replace(standaloneUrl);
      return;
    }

    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const email = cred.user.email?.toLowerCase() || '';

      if (!email || !cred.user.emailVerified) {
        await signOut(auth);
        setError('Your Google account email must be verified to access the admin portal.');
        return;
      }

      if (email !== PRIMARY_OWNER_EMAIL) {
        const adminSnap = await getDoc(doc(db, 'admins', email));
        if (!adminSnap.exists()) {
          await signOut(auth);
          setError(`Access denied: ${email} is not registered as an admin.`);
          return;
        }
      }

      onLogin();
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowOpenInBrowser(true);
      }
      setError(err?.message || 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-onyx flex items-center justify-center px-4 py-20 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-purple/15 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="w-full max-w-md">
        <div className="p-8 sm:p-10 rounded-3xl bg-onyx-surface/90 border border-white/10 shadow-2xl backdrop-blur-xl">
          {/* Brand & Icon */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-brand-purple/20 border border-brand-purple/40 text-brand-purple-light mx-auto flex items-center justify-center mb-4">
              <Lock className="w-7 h-7" />
            </div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-brand-purple-light font-bold">
              PORTAL ACCESS
            </span>
            <h1 className="text-2xl sm:text-3xl font-heading font-black text-white mt-1">
              ATHLETIC YOU CMS
            </h1>
            <p className="text-xs text-zinc-400 mt-2">
              Sign in with an authorized admin Google account
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full py-4 rounded-xl bg-brand-purple hover:bg-brand-purple-light disabled:opacity-50 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-xl shadow-brand-purple/30 flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98]"
            >
              <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>

            {showOpenInBrowser && standaloneUrl && (
              <a
                href={standaloneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-xs font-mono flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open in Browser to Sign In</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-xs text-zinc-500 font-mono">
            <button
              onClick={navigateToHome}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              ← Back to Storefront
            </button>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Firebase Auth</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

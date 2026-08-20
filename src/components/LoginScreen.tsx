import React, { useState } from 'react';
import { Shield, Loader2 } from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { db, auth } from '../lib/firebase';

interface LoginScreenProps {
  onLoginSuccess: (userData: { phone: string; name?: string; email?: string }) => void;
  customization: any;
}

export function LoginScreen({ onLoginSuccess, customization }: LoginScreenProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const appTitle = customization?.name || 'SOS Mulher';

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const cleanPhone = user.phoneNumber ? user.phoneNumber.replace(/\D/g, '') : user.uid;
      const userRef = doc(db, 'users', cleanPhone);
      const existingUser = await getDoc(userRef).catch(() => null);

      await setDoc(userRef, {
        phoneNumber: user.phoneNumber || null,
        formattedPhone: user.phoneNumber || null,
        name: user.displayName || 'Usuária Protegida',
        email: user.email || null,
        isVerified: true,
        authProvider: 'google',
        lastLoginAt: new Date().toISOString(),
        createdAt: existingUser?.exists() ? existingUser.data()?.createdAt : new Date().toISOString(),
      }, { merge: true }).catch((err) => console.warn('Firestore write warning:', err));

      const session = {
        phone: cleanPhone,
        formattedPhone: user.phoneNumber || 'Não informado',
        name: user.displayName || 'Usuária Protegida',
        email: user.email || undefined,
        verifiedAt: new Date().toISOString(),
      };

      localStorage.setItem('sos_user_session', JSON.stringify(session));
      onLoginSuccess(session);
    } catch (err: any) {
      console.error('Google login error:', err);
      setError('Não foi possível fazer login com o Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#f4f6fb] text-slate-800 flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-pink-200">
      {/* Main Login Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 text-center relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-pink-100/70 rounded-full blur-3xl opacity-60 pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#701a75]/10 rounded-full blur-3xl opacity-50 pointer-events-none" />

        <div className="relative z-10">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#701a75] to-[#db2777] text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-pink-900/20 mx-auto mb-6">
            <Shield className="w-8 h-8 fill-white/20" />
          </div>

          <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
            {appTitle}
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 font-medium mb-8">
            Acesse sua conta de forma rápida e segura para ativar a proteção em tempo real.
          </p>

          {error && (
            <div className="p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-3 shadow-sm transition active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Continuar com o Google</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-8 text-center max-w-xs space-y-1">
        <p className="text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1.5">
          <Shield className="w-3 h-3 text-[#db2777]" />
          <span>Acesso Seguro e Criptografado</span>
        </p>
        <p className="text-[10px] text-slate-400">
          Seus dados e contatos estão protegidos com total sigilo.
        </p>
      </div>
    </div>
  );
}

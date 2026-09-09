import React, { useState, useEffect } from 'react';
import { AppCustomization, AppUser } from '../types';
import { auth, googleProvider } from '../lib/firebase';
import { 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult, 
  signInAnonymously 
} from 'firebase/auth';
import {
  Shield,
  Heart,
  Lock,
  ArrowRight,
  UserCheck,
  Eye,
  EyeOff,
  Sparkles,
  PhoneCall
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (session: any) => void;
  customization: AppCustomization;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  customization
}) => {
  const [mode, setMode] = useState<'LOGIN' | 'PIN_ENTRY' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuthError = (err: any) => {
    const code = err?.code || '';
    // Log safe diagnostic code without exposing credentials, keys or tokens
    console.error('[SOS Mulher Auth Diagnostic] Error code:', code);

    switch (code) {
      case 'auth/popup-blocked':
        setErrorMsg(
          'Janela pop-up bloqueada pelo navegador. Permita pop-ups para este site ou abra o aplicativo em uma nova aba.'
        );
        break;
      case 'auth/popup-closed-by-user':
        setErrorMsg('Janela de login fechada antes da conclusão da autenticação.');
        break;
      case 'auth/cancelled-popup-request':
        setErrorMsg('Tentativa anterior cancelada. Por favor, clique novamente para entrar.');
        break;
      case 'auth/unauthorized-domain':
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
        setErrorMsg(
          `Domínio não autorizado no Firebase (${currentHost}). Adicione este domínio no Firebase Console (Authentication > Configurações > Domínios Autorizados).`
        );
        break;
      case 'auth/operation-not-allowed':
        setErrorMsg('Provedor Google desativado no Firebase Authentication. Ative o provedor Google no Firebase Console.');
        break;
      case 'auth/network-request-failed':
        setErrorMsg('Falha de conexão com a rede. Verifique sua conexão com a internet.');
        break;
      case 'auth/account-exists-with-different-credential':
        setErrorMsg('Já existe uma conta cadastrada com este e-mail através de outro método de login.');
        break;
      case 'auth/operation-not-supported-in-this-environment':
        setErrorMsg('Ambiente restrito (iframe ou navegador sem suporte a pop-ups/redirecionamento). Abra o aplicativo diretamente em uma nova aba.');
        break;
      case 'auth/invalid-api-key':
      case 'auth/app-deleted':
      case 'auth/invalid-credential':
        setErrorMsg('Erro de configuração do Firebase Authentication. Verifique as credenciais do projeto.');
        break;
      case 'auth/user-disabled':
        setErrorMsg('Esta conta foi desativada pelo administrador.');
        break;
      default:
        setErrorMsg(
          code
            ? `Erro na autenticação (${code}). Tente novamente.`
            : 'Erro inesperado na autenticação. Tente novamente.'
        );
        break;
    }
  };

  // Process redirect result if page returned from Google redirect flow
  useEffect(() => {
    let isMounted = true;
    getRedirectResult(auth)
      .then((result) => {
        if (result && isMounted) {
          const isSuper =
            result.user.email === 'maria190505d@gmail.com' ||
            result.user.email === 'maria190505ef@gmail.com';
          const session = {
            id: result.user.uid,
            uid: result.user.uid,
            name: result.user.displayName || 'Usuária Protegida',
            email: result.user.email || '',
            photoURL: result.user.photoURL,
            role: isSuper ? 'superadmin' : 'user',
            status: 'active',
            isGuest: false,
          };
          localStorage.setItem('sos_user_session', JSON.stringify(session));
          onLoginSuccess(session);
        }
      })
      .catch((err: any) => {
        if (isMounted) {
          handleAuthError(err);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [onLoginSuccess]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isSuper =
        result.user.email === 'maria190505d@gmail.com' ||
        result.user.email === 'maria190505ef@gmail.com';
      const session = {
        id: result.user.uid,
        uid: result.user.uid,
        name: result.user.displayName || 'Usuária Protegida',
        email: result.user.email || '',
        photoURL: result.user.photoURL,
        role: isSuper ? 'superadmin' : 'user',
        status: 'active',
        isGuest: false,
      };
      localStorage.setItem('sos_user_session', JSON.stringify(session));
      onLoginSuccess(session);
    } catch (err: any) {
      if (err?.code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: any) {
          handleAuthError(redirectErr);
          return;
        }
      }
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAccess = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await signInAnonymously(auth);
      const uid = result.user.uid;
      
      const encoder = new TextEncoder();
      const data = encoder.encode(pin.trim() || '190');
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashedPin = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      const session: AppUser = {
        id: uid,
        uid: uid,
        name: name.trim() || 'Acesso Rápido',
        email: 'anonimo@sosmulher.app',
        pin: hashedPin,
        isGuest: true,
        role: 'user',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('sos_user_session', JSON.stringify(session));
      onLoginSuccess(session);
    } catch (err: any) {
      console.error('Erro no Acesso Rápido Firebase:', err);
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        setErrorMsg('O login anônimo (Acesso Rápido) precisa estar ativado no Firebase Console (Authentication > Sign-in method > Anônimo).');
      } else {
        handleAuthError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#fdf4ff] via-[#f5f3ff] to-[#f0fdf4] flex flex-col justify-between p-5 max-w-md mx-auto font-sans text-slate-800 selection:bg-pink-200">
      {/* Header */}
      <div className="pt-6 text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#701a75] to-[#db2777] flex items-center justify-center text-white mx-auto shadow-lg shadow-pink-200/60">
          <Shield className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {customization.name || 'SOS Mulher'}
          </h1>
          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
            {customization.subtitle || 'Rede de Proteção & Apoio de Emergência'}
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-pink-100 shadow-xl shadow-pink-100/40 space-y-4 my-auto">
        <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setMode('LOGIN')}
            className={`flex-1 py-2 rounded-xl transition ${
              mode === 'LOGIN' ? 'bg-white text-[#701a75] shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            Acesso Rápido
          </button>
          <button
            onClick={() => setMode('REGISTER')}
            className={`flex-1 py-2 rounded-xl transition ${
              mode === 'REGISTER' ? 'bg-white text-[#701a75] shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            Configurar PIN
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 text-rose-700 text-xs p-3 rounded-xl border border-rose-200">
            {errorMsg}
          </div>
        )}

        {mode === 'LOGIN' ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Seu Primeiro Nome ou Apelido:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Maria"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#701a75] focus:bg-white transition"
              />
            </div>

            <button
              onClick={handleQuickAccess}
              className="w-full bg-gradient-to-r from-[#701a75] to-[#be185d] hover:opacity-95 text-white font-bold py-3.5 px-4 rounded-2xl text-sm shadow-md shadow-pink-200 flex items-center justify-center gap-2 transition"
            >
              <span>Entrar no Modo Protegido</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="relative py-2 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <span className="relative bg-white px-3 text-[11px] text-slate-400">ou com Google</span>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{loading ? 'Conectando...' : 'Entrar com Conta Google'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleQuickAccess} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nome de Usuária:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como quer ser chamada"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#701a75]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                PIN Secreto para Desbloqueio (ex: 190):
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="190"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#701a75]"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Usado na Calculadora Discreta para reabrir o app de emergência.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-3.5 px-4 rounded-2xl text-sm shadow-md transition"
            >
              Salvar e Continuar
            </button>
          </form>
        )}
      </div>

      {/* Footer info */}
      <div className="text-center space-y-1 pb-2">
        <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-700 font-semibold">
          <Lock className="w-3.5 h-3.5" />
          <span>Criptografia ponta a ponta e dados 100% confidenciais</span>
        </div>
        <p className="text-[10px] text-slate-400">
          SOS Mulher Brasil • Em caso de socorro imediato, ligue 190
        </p>
      </div>
    </div>
  );
};

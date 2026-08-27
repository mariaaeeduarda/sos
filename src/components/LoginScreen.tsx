import React, { useState } from 'react';
import { Shield, Loader2, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../lib/firebase';

interface LoginScreenProps {
  onLoginSuccess: (userData: { phone: string; name?: string; email?: string }) => void;
  customization: any;
}

export function LoginScreen({ onLoginSuccess, customization }: LoginScreenProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const appTitle = customization?.name || 'SOS Mulher';

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let user;
      if (isRegistering) {
        if (!name.trim()) throw new Error('Por favor, informe seu nome.');
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        user = result.user;
      } else {
        const result = await signInWithEmailAndPassword(auth, email.trim(), password);
        user = result.user;
      }

      // Usando o UID como identificador único para compatibilidade com o resto do app
      const userRef = doc(db, 'users', user.uid);
      const existingUser = await getDoc(userRef).catch(() => null);

      const finalName = isRegistering ? name.trim() : (existingUser?.exists() ? existingUser.data()?.name : 'Usuária Protegida');

      await setDoc(userRef, {
        phoneNumber: user.uid,
        formattedPhone: 'Conta de E-mail',
        name: finalName,
        email: user.email,
        isVerified: true,
        authProvider: 'email',
        lastLoginAt: new Date().toISOString(),
        createdAt: existingUser?.exists() ? existingUser.data()?.createdAt : new Date().toISOString(),
      }, { merge: true }).catch((err) => console.warn('Firestore write warning:', err));

      const session = {
        phone: user.uid, // Usando UID como substituto para o número de telefone no estado global
        formattedPhone: 'Conta de E-mail',
        name: finalName,
        email: user.email || undefined,
        verifiedAt: new Date().toISOString(),
      };

      localStorage.setItem('sos_user_session', JSON.stringify(session));
      onLoginSuccess(session);

    } catch (err: any) {
      console.error('Auth error:', err);
      if (err.message === 'Por favor, informe seu nome.') {
        setError(err.message);
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está cadastrado. Por favor, insira sua senha para entrar.');
        setIsRegistering(false); // Alterna automaticamente para a tela de login
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('E-mail ou senha incorretos.');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres.');
      } else {
        setError('Ocorreu um erro. Verifique seus dados e tente novamente.');
      }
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

          <p className="text-xs sm:text-sm text-slate-500 font-medium mb-6">
            {isRegistering 
              ? 'Crie sua conta segura para ativar a proteção em tempo real.'
              : 'Acesse sua conta para ativar a proteção em tempo real.'}
          </p>

          <form onSubmit={handleAuth} className="space-y-4 text-left">
            {isRegistering && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 ml-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#db2777]" />
                  <span>Seu Nome ou Apelido</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Maria"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-hidden focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition"
                  disabled={loading}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 ml-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#db2777]" />
                <span>Seu E-mail</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: maria@email.com"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-hidden focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition"
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 ml-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#db2777]" />
                <span>Senha Segura</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-hidden focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition"
                disabled={loading}
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password || (isRegistering && !name)}
              className="w-full bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-pink-900/15 transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>{isRegistering ? 'Criar Conta Segura' : 'Entrar no Aplicativo'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              disabled={loading}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium transition"
            >
              {isRegistering 
                ? 'Já tem uma conta? Clique aqui para entrar.' 
                : 'Ainda não tem conta? Clique aqui para criar.'}
            </button>
          </div>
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

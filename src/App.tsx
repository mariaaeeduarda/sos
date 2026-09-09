import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DisguiseScreens } from './components/DisguiseScreens';
import { HomeSafetyHub } from './components/HomeSafetyHub';
import { CirclesView } from './components/CirclesView';
import { PanicButtonSection } from './components/PanicButtonSection';
import { EmergencyCalls } from './components/EmergencyCalls';
import { DelegaciasView } from './components/DelegaciasView';
import { RightsAndGuides } from './components/RightsAndGuides';
import { ContactsManager } from './components/ContactsManager';
import { AIAssistantModal } from './components/AIAssistantModal';
import { AppCustomizerModal } from './components/AppCustomizerModal';
import { LoginScreen } from './components/LoginScreen';
import { EmergencyContact, DisguiseMode, AppCustomization, AppUser } from './types';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  Home,
  Users,
  Compass,
  Asterisk,
  Settings,
  Sparkles,
  Shield,
  Trash2,
  Lock,
  PhoneCall,
  ArrowRight,
  AlertTriangle,
  Flame,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Building2
} from 'lucide-react';

const LOCAL_STORAGE_CUSTOMIZATION_KEY = 'sos_mulher_custom_app_config';

export type MainTabType = 'HOME' | 'CIRCLES' | 'DELEGACIAS' | 'SAFEMAP' | 'SOS' | 'SETTINGS';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('sos_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  // Auth & Firestore real-time profile synchronization
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Listen for Firestore real-time updates (e.g. if an admin blocks or changes role)
        const unsubDoc = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as AppUser;
            setCurrentUserProfile(data);
            localStorage.setItem('sos_user_session', JSON.stringify(data));
          } else {
            const isSuper =
              user.email === 'maria190505d@gmail.com' ||
              user.email === 'maria190505ef@gmail.com';
            const userProfile: AppUser = {
              id: user.uid,
              uid: user.uid,
              name: user.displayName || 'Usuária Protegida',
              email: user.email || '',
              role: isSuper ? 'superadmin' : 'user',
              status: 'active',
              isGuest: false,
              createdAt: new Date().toISOString(),
            };
            setCurrentUserProfile(userProfile);
            localStorage.setItem('sos_user_session', JSON.stringify(userProfile));
            setDoc(doc(db, 'users', user.uid), userProfile).catch((err) => {
              console.warn('[SOS Mulher] User profile creation deferred/offline:', err);
            });
          }
        });

        setAuthLoading(false);
        return () => unsubDoc();
      } else {
        // Only clear session if it's NOT a local guest session
        const savedStr = localStorage.getItem('sos_user_session');
        let isGuest = false;
        if (savedStr) {
          try { isGuest = JSON.parse(savedStr).isGuest; } catch(e){}
        }
        if (!isGuest) {
          localStorage.removeItem('sos_user_session');
          setCurrentUserProfile(null);
        }
        setAuthLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Saved App Customization (Name & Icon)
  const [appCustomization, setAppCustomization] = useState<AppCustomization>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CUSTOMIZATION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name && parsed.name !== 'Serene') return parsed;
      }
    } catch {
      // fallback
    }
    return {
      name: 'SOS Mulher',
      subtitle: 'Rede de Proteção & Apoio de Emergência',
      icon: 'shield',
    };
  });

  // Saved Emergency Contacts state
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const saved = localStorage.getItem('sos_trusted_contacts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Active Tab state
  const [activeTab, setActiveTab] = useState<MainTabType>('HOME');

  // Disguise mode state
  const [disguiseMode, setDisguiseMode] = useState<DisguiseMode>('NONE');

  // Modals state
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCustomizerModal, setShowCustomizerModal] = useState(false);
  const [aiInitialTopic, setAiInitialTopic] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (appCustomization.name) {
      document.title = appCustomization.name;
    }
  }, [appCustomization]);

  const handleSaveCustomization = (updated: AppCustomization) => {
    setAppCustomization(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_CUSTOMIZATION_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSaveContacts = (updated: EmergencyContact[]) => {
    setContacts(updated);
    try {
      localStorage.setItem('sos_trusted_contacts', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const openAiWithTopic = (topic?: string) => {
    setAiInitialTopic(topic);
    setShowAiModal(true);
  };

  const clearSessionData = () => {
    if (currentUserProfile) {
      localStorage.removeItem(`sos_user_incidents_${currentUserProfile.id}`);
    }
    localStorage.removeItem('sos_panic_logs');
    setDisguiseMode('CALCULATOR');
  };

  const handleLogout = async () => {
    if (currentUserProfile) {
      // Clear sensitive local cache on logout
      localStorage.removeItem(`sos_user_incidents_${currentUserProfile.id}`);
    }
    try {
      await auth.signOut();
    } catch {}
    localStorage.removeItem('sos_user_session');
    localStorage.removeItem('sos_trusted_contacts');
    localStorage.removeItem('sos_panic_logs');
    setCurrentUserProfile(null);
    setFirebaseUser(null);
  };

  // Loading state
  if (authLoading && !currentUserProfile) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-pink-200 border-t-[#701a75] rounded-full animate-spin"></div>
      </div>
    );
  }

  // Not logged in: Show Login / Register
  if (!currentUserProfile) {
    return (
      <LoginScreen
        onLoginSuccess={(profile) => {
          setCurrentUserProfile(profile);
        }}
        customization={appCustomization}
      />
    );
  }

  // If user account is BLOCKED: Show polite suspended access screen
  if (currentUserProfile.status === 'blocked') {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-bold text-rose-600">Acesso Suspenso</h1>
        <p className="text-slate-600">Sua conta foi suspensa por motivos de segurança.</p>
        <button onClick={handleLogout} className="px-4 py-2 bg-slate-200 rounded-xl font-medium">Sair</button>
      </div>
    );
  }

  const isSuperOrAdmin =
    currentUserProfile.role === 'superadmin' || currentUserProfile.role === 'admin';

  // Render Cover / Disguise App if active
  if (disguiseMode !== 'NONE') {
    return (
      <DisguiseScreens
        mode={disguiseMode}
        onExitDisguise={() => setDisguiseMode('NONE')}
        customUnlockPin={appCustomization.unlockPin || currentUserProfile?.pin}
      />
    );
  }

  return (
    <div className="h-[100dvh] bg-[#f4f6fb] text-slate-800 font-sans flex flex-col selection:bg-pink-200 selection:text-pink-950 overflow-hidden">
      {/* Top Navbar */}
      {activeTab !== 'HOME' && activeTab !== 'CIRCLES' && (
        <Navbar
          onActivateDisguise={(mode) => setDisguiseMode(mode)}
          onOpenContactsModal={() => setShowContactsModal(true)}
          onQuickPanic={() => {
            setActiveTab('SOS');
            const mainBtn = document.getElementById('panic-main-btn');
            if (mainBtn) mainBtn.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenCustomizer={() => setShowCustomizerModal(true)}
          disguiseMode={disguiseMode}
          customization={appCustomization}
        />
      )}

      {/* Main Container */}
      <main
        className={`w-full flex-1 overflow-y-auto ${
          activeTab === 'HOME'
            ? 'p-0 pb-[calc(88px+env(safe-area-inset-bottom,16px))] flex flex-col'
            : activeTab === 'CIRCLES'
            ? 'max-w-md sm:max-w-xl mx-auto px-4 sm:px-6 pt-3 pb-[calc(92px+env(safe-area-inset-bottom,16px))]'
            : 'max-w-md sm:max-w-2xl mx-auto px-4 sm:px-6 pt-3 pb-[calc(92px+env(safe-area-inset-bottom,16px))] space-y-4'
        }`}
      >
        {/* TAB 0: HOME / INÍCIO */}
        {activeTab === 'HOME' && (
          <HomeSafetyHub
            contacts={contacts}
            customization={appCustomization}
            onActivateDisguise={(mode) => setDisguiseMode(mode)}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenAi={(topic) => openAiWithTopic(topic)}
            onTriggerPanic={() => {
              setActiveTab('SOS');
              const mainBtn = document.getElementById('panic-main-btn');
              if (mainBtn) mainBtn.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {/* TAB 1: CIRCLES (REDE DE CONFIANÇA) */}
        {activeTab === 'CIRCLES' && (
          <CirclesView
            contacts={contacts}
            onUpdateContacts={handleSaveContacts}
          />
        )}

        {/* TAB 2: DELEGACIAS DA MULHER (DEDICADA E DESPOLUÍDA) */}
        {(activeTab === 'DELEGACIAS' || activeTab === 'SAFEMAP') && (
          <DelegaciasView />
        )}

        {/* TAB 3: SOS (BOTÃO DE PÂNICO E ACIONAMENTO IMEDIATO) */}
        {activeTab === 'SOS' && (
          <div className="space-y-4">
            <PanicButtonSection
              contacts={contacts}
              onOpenContactsModal={() => setShowContactsModal(true)}
              onActivateDisguise={() => setDisguiseMode('CALCULATOR')}
              onSaveContacts={handleSaveContacts}
              userId={currentUserProfile.id}
              userEmail={currentUserProfile.email}
            />
          </div>
        )}

        {/* TAB 4: SETTINGS (CONFIGURAÇÕES, GUIAS, IA E DISFARCE) */}
        {activeTab === 'SETTINGS' && (
          <div className="space-y-4">
            {/* User Account / Profile Card */}
            {currentUserProfile && (
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-semibold text-sm text-slate-800">
                          {currentUserProfile.name || 'Usuária Protegida'}
                        </h3>
                        {currentUserProfile.role === 'superadmin' ? (
                          <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full border border-purple-200 uppercase">
                            SUPER ADMIN
                          </span>
                        ) : currentUserProfile.role === 'admin' ? (
                          <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200 uppercase">
                            ADMIN
                          </span>
                        ) : (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                            Verificada
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {currentUserProfile.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs text-slate-500 hover:text-rose-600 font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:border-rose-200 transition"
                  >
                    Sair
                  </button>
                </div>
              </div>
            )}

            {/* Quick App Customization Tile */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-slate-800">Configurações & Disfarce</h3>
                  <p className="text-xs text-slate-500">Altere o nome e ícone exibidos na tela</p>
                </div>
                <button
                  onClick={() => setShowCustomizerModal(true)}
                  className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 text-xs font-semibold px-3.5 py-2 rounded-2xl transition"
                >
                  Personalizar
                </button>
              </div>
            </div>

            {/* AI Assistant Callout */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-[#701a75] border border-pink-200/60 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-slate-800">
                    Dúvidas sobre Medidas Protetivas?
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Converse em sigilo com a Aura, assistente de proteção.
                  </p>
                </div>
              </div>
              <button
                onClick={() => openAiWithTopic()}
                className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 font-medium py-2 px-3.5 rounded-2xl text-xs whitespace-nowrap transition"
              >
                Falar com IA
              </button>
            </div>

            {/* Telefones Oficiais de Emergência */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
              <EmergencyCalls />
            </div>

            {/* Guides & Laws */}
            <RightsAndGuides onOpenAi={openAiWithTopic} />

            {/* Quick stealth exit */}
            <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Lock className="w-4 h-4 text-slate-400" />
                <span>Privacidade & Histórico Seguro</span>
              </div>
              <button
                onClick={clearSessionData}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1.5 transition underline underline-offset-2"
              >
                <Trash2 className="w-3.5 h-3.5" /> Sair Disfarçado
              </button>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navegação Principal"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pt-1 pb-[max(0.625rem,env(safe-area-inset-bottom,10px))] px-2 shadow-lg select-none"
      >
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          {/* 1. Home */}
          <button
            onClick={() => setActiveTab('HOME')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 transition-all touch-manipulation active:scale-95 ${
              activeTab === 'HOME'
                ? 'text-[#701a75] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-center px-3 py-1 rounded-full transition ${
                activeTab === 'HOME' ? 'bg-[#fbcfe8] text-[#701a75]' : ''
              }`}
            >
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">Início</span>
          </button>

          {/* 2. Circles */}
          <button
            onClick={() => setActiveTab('CIRCLES')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 transition-all touch-manipulation active:scale-95 ${
              activeTab === 'CIRCLES'
                ? 'text-[#701a75] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-center px-3 py-1 rounded-full transition ${
                activeTab === 'CIRCLES' ? 'bg-[#fbcfe8] text-[#701a75]' : ''
              }`}
            >
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">Círculos</span>
          </button>

          {/* 3. SOS */}
          <div className="flex-1 flex flex-col items-center justify-center -mt-5 relative z-10">
            <button
              onClick={() => setActiveTab('SOS')}
              className="relative group flex flex-col items-center focus:outline-hidden transition active:scale-90 touch-manipulation min-w-[56px] min-h-[56px]"
              title="Botão de Pânico SOS"
            >
              <span className="animate-ping absolute inline-flex h-13 w-13 rounded-full bg-rose-400 opacity-30"></span>
              <div
                className={`relative w-13 h-13 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 ${
                  activeTab === 'SOS'
                    ? 'bg-gradient-to-tr from-rose-600 to-[#be185d] ring-4 ring-rose-200 scale-105 shadow-rose-900/30 text-white'
                    : 'bg-gradient-to-tr from-[#9f1239] via-[#be123c] to-[#e11d48] hover:scale-105 ring-4 ring-rose-100/90 shadow-rose-900/25 text-white'
                }`}
              >
                <Asterisk className="w-7 h-7 text-white stroke-[2.5] animate-pulse" />
              </div>
              <span className="text-[11px] font-black text-rose-600 tracking-wider mt-0.5">
                SOS
              </span>
            </button>
          </div>

          {/* 4. Delegacias */}
          <button
            onClick={() => setActiveTab('DELEGACIAS')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 transition-all touch-manipulation active:scale-95 ${
              activeTab === 'DELEGACIAS' || activeTab === 'SAFEMAP'
                ? 'text-[#701a75] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Delegacias da Mulher (DEAM/DDM)"
          >
            <div
              className={`flex items-center justify-center px-3 py-1 rounded-full transition ${
                activeTab === 'DELEGACIAS' || activeTab === 'SAFEMAP' ? 'bg-[#fbcfe8] text-[#701a75]' : ''
              }`}
            >
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium truncate max-w-full">
              Delegacias
            </span>
          </button>

          {/* 5. Settings */}
          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center py-1 transition-all touch-manipulation active:scale-95 ${
              activeTab === 'SETTINGS'
                ? 'text-[#701a75] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-center px-3 py-1 rounded-full transition ${
                activeTab === 'SETTINGS' ? 'bg-[#fbcfe8] text-[#701a75]' : ''
              }`}
            >
              <Settings className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">Ajustes</span>
          </button>
        </div>
      </nav>

      {/* Contacts Modal */}
      {showContactsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-lg">
            <ContactsManager
              contacts={contacts}
              onSaveContacts={handleSaveContacts}
              onClose={() => setShowContactsModal(false)}
            />
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <AIAssistantModal
            onClose={() => setShowAiModal(false)}
            initialTopic={aiInitialTopic}
          />
        </div>
      )}

      {/* App Customizer Modal */}
      {showCustomizerModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <AppCustomizerModal
            customization={appCustomization}
            onSaveCustomization={handleSaveCustomization}
            onLogout={handleLogout}
            onClose={() => setShowCustomizerModal(false)}
          />
        </div>
      )}
    </div>
  );
}

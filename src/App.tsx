import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DisguiseScreens } from './components/DisguiseScreens';
import { HomeSafetyHub } from './components/HomeSafetyHub';
import { CirclesView } from './components/CirclesView';
import { PanicButtonSection } from './components/PanicButtonSection';
import { EmergencyCalls } from './components/EmergencyCalls';
import { SupportLocator } from './components/SupportLocator';
import { RightsAndGuides } from './components/RightsAndGuides';
import { ContactsManager } from './components/ContactsManager';
import { AIAssistantModal } from './components/AIAssistantModal';
import { AppCustomizerModal } from './components/AppCustomizerModal';
import { LoginScreen } from './components/LoginScreen';
import { useDeviceBattery } from './hooks/useDeviceBattery';
import { EmergencyContact, DisguiseMode, AppCustomization } from './types';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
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
  ShieldAlert
} from 'lucide-react';

const LOCAL_STORAGE_CUSTOMIZATION_KEY = 'sos_mulher_custom_app_config';

export type MainTabType = 'HOME' | 'CIRCLES' | 'SAFEMAP' | 'SOS' | 'SETTINGS';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userSession, setUserSession] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('sos_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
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

  // Saved Emergency Contacts state from localStorage (Defaults match the screenshots)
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

  // Active Tab state: starts directly on HOME (Serene Home Map)
  const [activeTab, setActiveTab] = useState<MainTabType>('HOME');

  // Disguise mode state
  const [disguiseMode, setDisguiseMode] = useState<DisguiseMode>('NONE');

  // Modals state
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCustomizerModal, setShowCustomizerModal] = useState(false);
  const [aiInitialTopic, setAiInitialTopic] = useState<string | undefined>(undefined);

  // Update document title dynamically based on app name for discretion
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

  // Save contacts to localStorage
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
    setDisguiseMode('CALCULATOR');
  };

  const handleLogout = () => {
    try {
      auth.signOut();
    } catch {}
    localStorage.removeItem('sos_user_session');
    setUserSession(null);
    setUser(null);
  };

  if (authLoading && !userSession) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#f8fafc]">
        <div className="w-8 h-8 border-4 border-pink-200 border-t-[#701a75] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!userSession) {
    return (
      <LoginScreen
        onLoginSuccess={(session) => setUserSession(session)}
        customization={appCustomization}
      />
    );
  }

  // Render Cover / Disguise App if active
  if (disguiseMode !== 'NONE') {
    return (
      <DisguiseScreens
        mode={disguiseMode}
        onExitDisguise={() => setDisguiseMode('NONE')}
      />
    );
  }

  return (
    <div className="h-[100dvh] bg-[#f4f6fb] text-slate-800 font-sans flex flex-col selection:bg-pink-200 selection:text-pink-950 overflow-hidden">
      {/* Top Navbar only shown on tabs without integrated header */}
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
      <main className={`w-full flex-1 overflow-y-auto ${
        activeTab === 'HOME'
          ? 'p-0 pb-[70px] flex flex-col'
          : activeTab === 'CIRCLES'
          ? 'max-w-md sm:max-w-xl mx-auto px-4 sm:px-6 pt-4 pb-[85px]'
          : 'max-w-md sm:max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-[85px] space-y-4'
      }`}>
        {/* TAB 0: HOME / INÍCIO */}
        {activeTab === 'HOME' && (
          <HomeSafetyHub
            contacts={contacts}
            onOpenContactsModal={() => setShowContactsModal(true)}
            onGoToSOS={() => setActiveTab('SOS')}
            onGoToCalls={() => setActiveTab('SAFEMAP')}
            onActivateDisguise={() => setDisguiseMode('CALCULATOR')}
            onGoToSettings={() => setActiveTab('SETTINGS')}
            customization={appCustomization}
          />
        )}

        {/* TAB 1: CIRCLES (REDE DE CONFIANÇA - TELA IDÊNTICA AOS SCREENSHOTS NA PALETA LIGHT DO APP) */}
        {activeTab === 'CIRCLES' && (
          <CirclesView
            contacts={contacts}
            onSaveContacts={handleSaveContacts}
            onActivateDisguise={() => setDisguiseMode('CALCULATOR')}
            onNavigateToMap={() => setActiveTab('HOME')}
            customization={appCustomization}
          />
        )}

        {/* TAB 2: LISTA DE CONTATOS DE EMERGÊNCIA (REDE DE APOIO, DEAMS E DELEGACIAS) */}
        {activeTab === 'SAFEMAP' && (
          <div className="space-y-4">
            <SupportLocator />
            <EmergencyCalls
              onOpenGuides={() => setActiveTab('SETTINGS')}
            />
          </div>
        )}

        {/* TAB 3: SOS (BOTÃO DE PÂNICO E ACIONAMENTO IMEDIATO) */}
        {activeTab === 'SOS' && (
          <div className="space-y-4">
            <PanicButtonSection
              contacts={contacts}
              onOpenContactsModal={() => setShowContactsModal(true)}
              onActivateDisguise={() => setDisguiseMode('CALCULATOR')}
              onSaveContacts={handleSaveContacts}
            />
          </div>
        )}

        {/* TAB 4: SETTINGS (CONFIGURAÇÕES, GUIAS, IA E DISFARCE) */}
        {activeTab === 'SETTINGS' && (
          <div className="space-y-4">
            {/* User Account / WhatsApp Number Tile */}
            {userSession && (
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-semibold text-sm text-slate-800">{userSession.name || 'Usuária Protegida'}</h3>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Verificada</span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">WhatsApp: {userSession.formattedPhone || userSession.phone}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs text-slate-500 hover:text-rose-600 font-semibold px-3 py-1.5 rounded-xl border border-slate-200 hover:border-rose-200 transition"
                  >
                    Trocar Conta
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
                  <h4 className="font-semibold text-sm text-slate-800">Dúvidas sobre Medidas Protetivas?</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Converse em sigilo com a Aura, assistente de proteção.</p>
                </div>
              </div>
              <button
                onClick={() => openAiWithTopic()}
                className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 font-medium py-2 px-3.5 rounded-2xl text-xs whitespace-nowrap transition"
              >
                Falar com IA
              </button>
            </div>

            {/* Guides & Laws */}
            <RightsAndGuides onOpenAiAssistant={openAiWithTopic} />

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

      {/* BOTTOM NAVIGATION BAR WITH SOS IN THE CENTER */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] px-2.5 shadow-lg">
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          {/* 1. Home */}
          <button
            onClick={() => setActiveTab('HOME')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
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
            className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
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

          {/* 3. SOS (CENTER EMERGENCY BUTTON - NO MEIO) */}
          <div className="flex-1 flex flex-col items-center justify-center -mt-5 relative z-10">
            <button
              onClick={() => setActiveTab('SOS')}
              className={`relative group flex flex-col items-center focus:outline-hidden transition active:scale-95`}
              title="Botão de Pânico SOS"
            >
              {/* Pulsing ring around center button */}
              <span className="animate-ping absolute inline-flex h-13 w-13 rounded-full bg-rose-400 opacity-30"></span>

              {/* Elevated Round SOS Button */}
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

          {/* 4. Lista de Contatos de Emergência */}
          <button
            onClick={() => setActiveTab('SAFEMAP')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
              activeTab === 'SAFEMAP'
                ? 'text-[#701a75] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Lista de Contatos de Emergência"
          >
            <div
              className={`flex items-center justify-center px-3 py-1 rounded-full transition ${
                activeTab === 'SAFEMAP' ? 'bg-[#fbcfe8] text-[#701a75]' : ''
              }`}
            >
              <PhoneCall className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium truncate max-w-full">
              Emergência
            </span>
          </button>

          {/* 5. Settings */}
          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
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
      </div>

      {/* Contacts Modal overlay */}
      {showContactsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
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
      <AIAssistantModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        initialTopic={aiInitialTopic}
      />

      {/* App Customizer Modal */}
      <AppCustomizerModal
        isOpen={showCustomizerModal}
        onClose={() => setShowCustomizerModal(false)}
        currentCustomization={appCustomization}
        onSave={handleSaveCustomization}
      />
    </div>
  );
}

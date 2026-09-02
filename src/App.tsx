import React, { useState, useEffect } from 'react';
import { auth } from './lib/firebase';
import {
  DisguiseMode,
  EmergencyContact,
  AppCustomization
} from './types';
import { Navbar } from './components/Navbar';
import { LoginScreen } from './components/LoginScreen';
import { HomeSafetyHub } from './components/HomeSafetyHub';
import { PanicButtonSection } from './components/PanicButtonSection';
import { CirclesView } from './components/CirclesView';
import { ContactsManager } from './components/ContactsManager';
import { SupportLocator } from './components/SupportLocator';
import { RightsAndGuides } from './components/RightsAndGuides';
import { DisguiseScreens } from './components/DisguiseScreens';
import { AIAssistantModal } from './components/AIAssistantModal';
import { AppCustomizerModal } from './components/AppCustomizerModal';
import {
  Shield,
  Home,
  AlertTriangle,
  Users,
  MapPin,
  BookOpen,
  Sparkles
} from 'lucide-react';

type NavigationTab = 'HOME' | 'SOS' | 'CIRCLES' | 'SAFEMAP' | 'GUIDES';

export const App: React.FC = () => {
  // Session State
  const [userSession, setUserSession] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('sos_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Disguise State
  const [disguiseMode, setDisguiseMode] = useState<DisguiseMode>('NONE');

  // App Customization
  const [customization, setCustomization] = useState<AppCustomization>(() => {
    try {
      const saved = localStorage.getItem('sos_customization');
      return saved
        ? JSON.parse(saved)
        : {
            name: 'SOS Mulher',
            subtitle: 'Rede de Proteção & Apoio',
            icon: 'shield',
            unlockPin: '2397346b45823e070f6fc72ac94c0a999d234c472479f0e26b30cdf5942db854', // Hash de '190'
          };
    } catch {
      return {
        name: 'SOS Mulher',
        subtitle: 'Rede de Proteção & Apoio',
        icon: 'shield',
        unlockPin: '2397346b45823e070f6fc72ac94c0a999d234c472479f0e26b30cdf5942db854',
      };
    }
  });

  // Migrate plain-text PINs to hash
  useEffect(() => {
    const migratePin = async () => {
      if (customization.unlockPin && customization.unlockPin.length < 64) {
        const encoder = new TextEncoder();
        const data = encoder.encode(customization.unlockPin);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashedPin = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        
        const newCustomization = { ...customization, unlockPin: hashedPin };
        setCustomization(newCustomization);
        localStorage.setItem('sos_customization', JSON.stringify(newCustomization));
      }
    };
    migratePin();
  }, [customization]);

  // Navigation Tab
  const [currentTab, setCurrentTab] = useState<NavigationTab>('HOME');

  // Trusted Contacts List
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const saved = localStorage.getItem('sos_contacts');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'c1',
              name: 'Mãe',
              phone: '(11) 98765-4321',
              relationship: 'Mãe / Família',
              isPrimary: true,
              batteryLevel: 92,
              lastSeen: 'Ativa agora',
              statusColor: 'emerald',
            },
            {
              id: 'c2',
              name: 'Mariana (Amiga)',
              phone: '(11) 91234-5678',
              relationship: 'Amiga de Confiança',
              isPrimary: false,
              batteryLevel: 78,
              lastSeen: 'Ativa agora',
              statusColor: 'emerald',
            },
          ];
    } catch {
      return [];
    }
  });

  // Modals
  const [showContactsManager, setShowContactsManager] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiTopic, setAiTopic] = useState<string | undefined>(undefined);

  // Save contacts
  const handleUpdateContacts = (updated: EmergencyContact[]) => {
    setContacts(updated);
    try {
      localStorage.setItem('sos_contacts', JSON.stringify(updated));
    } catch {}
  };

  // Save customization
  const handleSaveCustomization = (updated: AppCustomization) => {
    setCustomization(updated);
    try {
      localStorage.setItem('sos_customization', JSON.stringify(updated));
    } catch {}
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.error(e);
    }
    setUserSession(null);
    localStorage.removeItem('sos_user_session');
    setShowCustomizer(false);
  };

  const openAiWithTopic = (topic?: string) => {
    setAiTopic(topic);
    setShowAiModal(true);
  };

  // 1. If in disguise mode, render the chosen disguise screen immediately
  if (disguiseMode !== 'NONE') {
    return (
      <DisguiseScreens
        mode={disguiseMode}
        onExitDisguise={() => setDisguiseMode('NONE')}
        customUnlockPin={customization.unlockPin || '190'}
      />
    );
  }

  // 2. If not logged in, show login/setup screen
  if (!userSession) {
    return (
      <LoginScreen
        onLoginSuccess={(session) => setUserSession(session)}
        customization={customization}
      />
    );
  }

  // 3. Main Protected App
  return (
    <div className="min-h-[100dvh] bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-pink-200">
      {/* Top Navbar */}
      <Navbar
        onActivateDisguise={(m) => setDisguiseMode(m)}
        onOpenContactsModal={() => setShowContactsManager(true)}
        onQuickPanic={() => setCurrentTab('SOS')}
        onOpenCustomizer={() => setShowCustomizer(true)}
        disguiseMode={disguiseMode}
        customization={customization}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-md sm:max-w-xl w-full mx-auto p-4 pb-24">
        {currentTab === 'HOME' && (
          <HomeSafetyHub
            onActivateDisguise={(m) => setDisguiseMode(m)}
            onNavigateTab={(t) => setCurrentTab(t)}
            onOpenAi={openAiWithTopic}
            contacts={contacts}
            customization={customization}
            onTriggerPanic={() => setCurrentTab('SOS')}
          />
        )}

        {currentTab === 'SOS' && (
          <PanicButtonSection
            contacts={contacts}
            onOpenContacts={() => setShowContactsManager(true)}
          />
        )}

        {currentTab === 'CIRCLES' && (
          <CirclesView
            contacts={contacts}
            onUpdateContacts={handleUpdateContacts}
          />
        )}

        {currentTab === 'SAFEMAP' && <SupportLocator />}

        {currentTab === 'GUIDES' && (
          <RightsAndGuides onOpenAi={openAiWithTopic} />
        )}
      </main>

      {/* Floating AI Bubble */}
      <button
        onClick={() => openAiWithTopic()}
        className="fixed bottom-20 right-4 z-30 bg-gradient-to-tr from-[#701a75] to-[#db2777] hover:opacity-95 text-white p-3.5 rounded-full shadow-xl shadow-pink-900/30 flex items-center gap-1.5 transition active:scale-95"
        title="Ajuda Confidencial IA"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        <span className="text-xs font-bold hidden xs:inline pr-1">Dúvidas Jurídicas</span>
      </button>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2">
        <div className="max-w-md sm:max-w-xl mx-auto grid grid-cols-5 gap-1 text-center">
          <button
            onClick={() => setCurrentTab('HOME')}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl transition ${
              currentTab === 'HOME' ? 'text-[#701a75] font-black' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Início</span>
          </button>

          <button
            onClick={() => setCurrentTab('SOS')}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl transition ${
              currentTab === 'SOS' ? 'text-rose-600 font-black scale-105' : 'text-rose-500 hover:text-rose-700'
            }`}
          >
            <div className="relative">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-600 rounded-full animate-ping"></span>
            </div>
            <span className="text-[10px] font-bold text-rose-600">SOS Pânico</span>
          </button>

          <button
            onClick={() => setCurrentTab('CIRCLES')}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl transition ${
              currentTab === 'CIRCLES' ? 'text-[#701a75] font-black' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Users className="w-5 h-5" />
              {contacts.length > 0 && (
                <span className="absolute -top-1 -right-2 bg-pink-100 text-[#701a75] text-[9px] font-bold px-1 rounded-full border border-pink-200">
                  {contacts.length}
                </span>
              )}
            </div>
            <span className="text-[10px]">Círculo</span>
          </button>

          <button
            onClick={() => setCurrentTab('SAFEMAP')}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl transition ${
              currentTab === 'SAFEMAP' ? 'text-[#701a75] font-black' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px]">DEAM & Apoio</span>
          </button>

          <button
            onClick={() => setCurrentTab('GUIDES')}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl transition ${
              currentTab === 'GUIDES' ? 'text-[#701a75] font-black' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px]">Direitos</span>
          </button>
        </div>
      </nav>

      {/* Contacts Manager Modal */}
      {showContactsManager && (
        <ContactsManager
          contacts={contacts}
          onSaveContacts={handleUpdateContacts}
          onClose={() => setShowContactsManager(false)}
        />
      )}

      {/* App Customizer Modal */}
      {showCustomizer && (
        <AppCustomizerModal
          customization={customization}
          onSaveCustomization={handleSaveCustomization}
          onLogout={handleLogout}
          onClose={() => setShowCustomizer(false)}
        />
      )}

      {/* AI Assistant Modal */}
      {showAiModal && (
        <AIAssistantModal
          initialTopic={aiTopic}
          onClose={() => {
            setShowAiModal(false);
            setAiTopic(undefined);
          }}
        />
      )}
    </div>
  );
};

export default App;

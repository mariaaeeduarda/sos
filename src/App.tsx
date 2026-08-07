import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DisguiseScreens } from './components/DisguiseScreens';
import { PanicButtonSection } from './components/PanicButtonSection';
import { EmergencyCalls } from './components/EmergencyCalls';
import { SupportLocator } from './components/SupportLocator';
import { RightsAndGuides } from './components/RightsAndGuides';
import { ContactsManager } from './components/ContactsManager';
import { AIAssistantModal } from './components/AIAssistantModal';
import { AppCustomizerModal } from './components/AppCustomizerModal';
import { EmergencyContact, DisguiseMode, ServiceCategory, AppCustomization } from './types';
import { Phone, Building2, BookOpen, Users, Sparkles, Shield, Trash2, Palette } from 'lucide-react';

const LOCAL_STORAGE_CUSTOMIZATION_KEY = 'sos_mulher_custom_app_config';

export default function App() {
  // Saved App Customization (Name & Icon)
  const [appCustomization, setAppCustomization] = useState<AppCustomization>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CUSTOMIZATION_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      name: 'SOS Mulher • Nova Serrana & Região',
      subtitle: 'Apoio discreto, contatos de emergência e botão de pânico GPS',
      icon: 'shield',
    };
  });

  // Saved Emergency Contacts state from localStorage
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const saved = localStorage.getItem('sos_trusted_contacts');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [
      {
        id: 'default-1',
        name: 'Contato de Confiança',
        phone: '11999999999',
        relationship: 'Família / Amigo',
        isPrimary: true,
      },
    ];
  });

  // Active Tab state: 'CALLS' | 'LOCATOR' | 'GUIDES' | 'CONTACTS'
  const [activeTab, setActiveTab] = useState<'CALLS' | 'LOCATOR' | 'GUIDES' | 'CONTACTS'>('CALLS');

  // Disguise mode state
  const [disguiseMode, setDisguiseMode] = useState<DisguiseMode>('NONE');

  // Modals state
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showCustomizerModal, setShowCustomizerModal] = useState(false);
  const [aiInitialTopic, setAiInitialTopic] = useState<string | undefined>(undefined);
  const [initialLocatorCategory, setInitialLocatorCategory] = useState<ServiceCategory | null>(null);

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

  const handleSelectLocatorCategory = (category: string) => {
    setInitialLocatorCategory(category as ServiceCategory);
    setActiveTab('LOCATOR');
  };

  const clearSessionData = () => {
    setDisguiseMode('CALCULATOR');
  };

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
    <div className="min-h-screen bg-[#1a0f1d] text-white font-sans flex flex-col justify-between selection:bg-pink-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onActivateDisguise={(mode) => setDisguiseMode(mode)}
        onOpenContactsModal={() => setShowContactsModal(true)}
        onQuickPanic={() => {
          const mainBtn = document.getElementById('panic-main-btn');
          if (mainBtn) mainBtn.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenCustomizer={() => setShowCustomizerModal(true)}
        disguiseMode={disguiseMode}
        customization={appCustomization}
      />


      {/* Main Container */}
      <main className="max-w-4xl mx-auto w-full px-3 sm:px-6 py-5 sm:py-6 space-y-6 flex-1">
        {/* Panic Button Hero */}
        <section>
          <PanicButtonSection
            contacts={contacts}
            onOpenContactsModal={() => setShowContactsModal(true)}
            onActivateDisguise={() => setDisguiseMode('CALCULATOR')}
          />
        </section>

        {/* Tab Navigation Menu */}
        <div className="bg-[#25162a] p-1.5 rounded-2xl shadow-lg border border-white/5 flex items-center justify-between overflow-x-auto text-xs font-semibold gap-1.5 scrollbar-none">
          <button
            onClick={() => setActiveTab('CALLS')}
            className={`flex-1 py-3 px-3.5 rounded-xl flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeTab === 'CALLS'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-pink-200/70 hover:bg-white/5'
            }`}
          >
            <Phone className="w-4 h-4 text-pink-300" />
            <span>Canais 180 / 190</span>
          </button>

          <button
            onClick={() => setActiveTab('LOCATOR')}
            className={`flex-1 py-3 px-3.5 rounded-xl flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeTab === 'LOCATOR'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-pink-200/70 hover:bg-white/5'
            }`}
          >
            <Building2 className="w-4 h-4 text-pink-300" />
            <span>Nova Serrana & Região</span>
          </button>

          <button
            onClick={() => setActiveTab('GUIDES')}
            className={`flex-1 py-3 px-3.5 rounded-xl flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeTab === 'GUIDES'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-pink-200/70 hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4 text-pink-300" />
            <span>Medidas Protetivas</span>
          </button>

          <button
            onClick={() => setActiveTab('CONTACTS')}
            className={`flex-1 py-3 px-3.5 rounded-xl flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeTab === 'CONTACTS'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-pink-200/70 hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4 text-pink-300" />
            <span>Contatos ({contacts.length})</span>
          </button>
        </div>

        {/* Tab Content Rendering */}
        <section className="animate-fade-in">
          {activeTab === 'CALLS' && (
            <EmergencyCalls
              onSelectCategory={handleSelectLocatorCategory}
              onOpenGuides={() => setActiveTab('GUIDES')}
            />
          )}

          {activeTab === 'LOCATOR' && (
            <SupportLocator initialCategory={initialLocatorCategory} />
          )}

          {activeTab === 'GUIDES' && (
            <RightsAndGuides onOpenAiAssistant={openAiWithTopic} />
          )}

          {activeTab === 'CONTACTS' && (
            <ContactsManager
              contacts={contacts}
              onSaveContacts={handleSaveContacts}
            />
          )}
        </section>

        {/* Floating AI Orientation Button */}
        <div className="bg-[#2d1b36] hover:bg-[#3a2245] transition text-white rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl border border-white/5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-pink-500/20 text-pink-400 rounded-2xl border border-pink-500/30">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white">Dúvidas Jurídicas ou de Segurança?</h4>
              <p className="text-xs text-pink-200/60 mt-0.5">Converse em sigilo com a Aura, assistente virtual de apoio à mulher.</p>
            </div>
          </div>
          <button
            onClick={() => openAiWithTopic()}
            className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2.5 px-5 rounded-2xl text-xs whitespace-nowrap transition shadow-lg"
          >
            Falar com a IA Aura
          </button>
        </div>
      </main>

      {/* Footer & Quick Clear */}
      <footer className="bg-[#25162a] border-t border-white/5 py-4 px-6 text-pink-200/50 text-xs text-center mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-pink-200/80 font-medium">
            <Shield className="w-4 h-4 text-pink-400" />
            <span>Rede de Proteção Nova Serrana & Apoio à Mulher (180 / 190)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearSessionData}
              className="text-pink-200/60 hover:text-white underline flex items-center gap-1.5 transition"
              title="Disfarça imediatamente como uma calculadora"
            >
              <Trash2 className="w-3.5 h-3.5" /> Sair Discretamente
            </button>
          </div>
        </div>
      </footer>

      {/* Contacts Modal overlay if triggered */}
      {showContactsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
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

      {/* App Customizer Modal (Name & Icon customization) */}
      <AppCustomizerModal
        isOpen={showCustomizerModal}
        onClose={() => setShowCustomizerModal(false)}
        currentCustomization={appCustomization}
        onSave={handleSaveCustomization}
      />
    </div>
  );
}


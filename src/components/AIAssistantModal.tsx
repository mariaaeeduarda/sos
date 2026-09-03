import React, { useState, useEffect, useRef } from 'react';
import { auth } from '../lib/firebase';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Shield,
  Phone,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface AIAssistantModalProps {
  initialTopic?: string;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  initialTopic,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Olá! Sou sua assistente confidencial da Rede de Proteção. Posso te ajudar com dúvidas sobre a Lei Maria da Penha, como pedir Medida Protetiva de Urgência, direitos legais e orientações de segurança. Em caso de perigo imediato, disque 190.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (initialTopic) {
      handleSendMessage(initialTopic);
    }
  }, [initialTopic]);

  const handleSendMessage = async (customText?: string) => {
    const text = (customText || inputText).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const userToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(userToken ? { 'Authorization': `Bearer ${userToken}` } : {})
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            content: m.text,
          })),
        }),
      });

      const data = await response.json();
      const botReply =
        data.reply ||
        'Estamos com você. Para orientação oficial, a Central de Atendimento à Mulher atende 24h gratuitamente pelo 180.';

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: botReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: 'Você tem direito à segurança, proteção integral e medida protetiva imediata através do 180 ou 190. Como posso te auxiliar com seus direitos?',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl max-w-md w-full h-[90dvh] sm:h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-pink-100 pb-[env(safe-area-inset-bottom,0px)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#701a75] to-[#9d174d] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm leading-tight">
                Orientação Confidencial
              </h3>
              <p className="text-[10px] text-pink-200">
                Assistente de Direitos & Lei Maria da Penha
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-pink-200 hover:text-white rounded-xl transition min-w-[36px] min-h-[36px] flex items-center justify-center touch-manipulation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Emergency Warning */}
        <div className="bg-rose-50 px-4 py-2 border-b border-rose-100 flex items-center justify-between text-[11px] text-rose-800 font-semibold">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>Risco físico em andamento?</span>
          </div>
          <a
            href="tel:190"
            className="bg-rose-600 text-white px-2.5 py-0.5 rounded-full font-bold text-[10px]"
          >
            Ligar 190
          </a>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf5ff]/40">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'bot' && (
                <div className="w-7 h-7 rounded-full bg-[#701a75] text-white flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl p-3 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#701a75] text-white rounded-tr-xs shadow-xs'
                    : 'bg-white text-slate-800 rounded-tl-xs border border-purple-100 shadow-xs whitespace-pre-wrap'
                }`}
              >
                {m.text}
                <div
                  className={`text-[9px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-pink-200' : 'text-slate-400'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl w-fit border border-slate-100">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#701a75]" />
              <span>Consultando jurisprudência e diretrizes seguras...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Question Chips */}
        <div className="p-2.5 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto no-scrollbar text-xs overscroll-x-contain">
          {[
            'Como pedir medida protetiva?',
            'O agressor não sai de casa, o que fazer?',
            'O que é violência psicológica?',
            'Como funciona a Central 180?',
          ].map((chip) => (
            <button
              key={chip}
              onClick={() => handleSendMessage(chip)}
              className="bg-slate-100 hover:bg-pink-50 text-slate-700 hover:text-[#701a75] px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition min-h-[34px] touch-manipulation active:scale-95 text-xs flex items-center justify-center shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Footer */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Digite sua dúvida confidencial..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-[16px] sm:text-xs focus:outline-none focus:border-[#701a75]"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || loading}
            className="w-11 h-11 rounded-2xl bg-[#701a75] hover:bg-[#58135c] text-white flex items-center justify-center transition disabled:opacity-50 shadow-xs touch-manipulation active:scale-95 shrink-0"
            title="Enviar"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

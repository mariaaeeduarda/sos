import React, { useState } from 'react';
import { Sparkles, Send, X, Bot, RefreshCw, AlertTriangle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Olá! Sou a Aura, assistente de orientação sobre Direitos da Mulher, Medidas Protetivas e Segurança. Como posso te orientar hoje? (Suas perguntas são privadas e anônimas).',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    'Como pedir Medida Protetiva urgente?',
    'O que fazer se o agressor descumprir a medida?',
    'Quais documentos ter no Plano de Segurança?',
    'Como comprovar violência psicológica?',
  ];

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/assistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });

      const data = await res.json();
      const replyText = data.reply || data.fallback || 'Desculpe, tente novamente em alguns instantes.';

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: 'Não foi possível conectar ao servidor no momento. Se precisar de socorro imediato, ligue 190 (Polícia Militar) ou 180 (Central da Mulher).',
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl border border-slate-200 flex flex-col h-[85vh] max-h-[600px] overflow-hidden text-slate-800 shadow-2xl">
        {/* Modal Header */}
        <div className="bg-slate-50 p-4 flex items-center justify-between border-b border-slate-150">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#fce7f3] text-[#701a75] rounded-2xl border border-pink-200">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Aura - Assistente de Orientação
              </h3>
              <p className="text-[11px] text-slate-500">
                Orientação jurídica e de segurança sigilosa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Emergency Alert Bar inside Assistant */}
        <div className="bg-rose-50 border-b border-rose-100 px-4 py-2 text-[11px] text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>Em perigo imediato?</span>
          </div>
          <a
            href="tel:190"
            className="font-bold text-white bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded-xl text-xs transition shadow-xs"
          >
            Ligar 190
          </a>
        </div>

        {/* Chat Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8fafc]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-[#fce7f3] text-[#701a75] flex items-center justify-center shrink-0 text-xs mt-0.5 border border-pink-200 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 rounded-3xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#701a75] text-white rounded-br-none shadow-xs'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div
                  className={`text-[9px] mt-1.5 text-right ${
                    m.sender === 'user' ? 'text-pink-200' : 'text-slate-400'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2 items-center text-xs text-slate-600 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs max-w-[200px]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#701a75]" />
              <span>Buscando resposta...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-200/80 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="bg-white hover:bg-pink-50 text-slate-700 hover:text-[#701a75] px-3 py-1.5 rounded-xl whitespace-nowrap border border-slate-200 transition shrink-0 shadow-xs"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            placeholder="Digite sua dúvida de segurança ou direitos..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 focus:bg-white transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 bg-[#fce7f3] hover:bg-pink-200 disabled:opacity-40 text-[#831843] border border-pink-200 rounded-2xl transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Sparkles, Send, X, Shield, Bot, User, RefreshCw, AlertTriangle } from 'lucide-react';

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
  initialTopic,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Olá. Sou a Aura, sua assistente virtual de orientação sobre Direitos da Mulher, Medidas Protetivas e Segurança Pessoal. Como posso te orientar hoje? (Suas perguntas são privadas e não ficam salvas no servidor).',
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="bg-[#25162a] w-full max-w-lg rounded-3xl shadow-2xl border border-white/10 flex flex-col h-[90vh] max-h-[650px] overflow-hidden text-white">
        {/* Modal Header */}
        <div className="bg-[#2d1b36] p-4 text-white flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-pink-500/20 text-pink-300 rounded-2xl border border-pink-500/30">
              <Sparkles className="w-5 h-5 text-pink-400 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                <span>Aura - Orientação Segura IA</span>
              </h3>
              <p className="text-[11px] text-pink-200/60">
                Respostas informativas e confidenciais
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-pink-200/60 hover:text-white rounded-full hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Emergency Alert Bar inside Assistant */}
        <div className="bg-rose-500/10 border-b border-rose-500/20 p-2.5 text-[11px] text-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>Em risco de agressão física imediata?</span>
          </div>
          <a
            href="tel:190"
            className="font-bold text-white bg-rose-600 hover:bg-rose-500 px-3 py-1 rounded-full text-xs transition"
          >
            Ligar 190
          </a>
        </div>

        {/* Chat Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg.1a0f1d bg-[#1a0f1d]/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 text-white flex items-center justify-center flex-shrink-0 text-xs mt-1 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] p-4 rounded-3xl text-xs sm:text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-br-none shadow-md'
                    : 'bg-[#2d1b36] text-pink-100 border border-white/5 rounded-bl-none shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div
                  className={`text-[10px] mt-2 text-right ${
                    m.sender === 'user' ? 'text-pink-200' : 'text-pink-200/40'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2.5 items-center text-xs text-pink-200 bg-[#2d1b36] p-3.5 rounded-2xl border border-white/5 max-w-[220px]">
              <RefreshCw className="w-4 h-4 animate-spin text-pink-400" />
              <span>Consultando normas legais...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-3.5 py-2.5 bg-[#2d1b36] border-t border-white/5 flex items-center gap-2 overflow-x-auto text-[11px] scrollbar-none">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="bg-[#25162a] hover:bg-[#3a2245] text-pink-200/80 hover:text-white px-3 py-1.5 rounded-xl whitespace-nowrap border border-white/5 transition font-medium flex-shrink-0"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-[#25162a] border-t border-white/5 flex items-center gap-2">
          <input
            type="text"
            placeholder="Digite sua dúvida legal ou de segurança..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 px-4 py-2.5 bg-[#2d1b36] border border-white/10 rounded-2xl text-xs text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500/60 transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-40 text-white rounded-2xl transition shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

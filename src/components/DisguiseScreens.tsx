import React, { useState } from 'react';
import { DisguiseMode } from '../types';
import {
  Lock,
  Utensils,
  Sun,
  FileText,
  ArrowLeft,
  Search,
  Cloud,
  Wind,
  Droplets,
  Plus,
  Trash2,
  Check,
  X
} from 'lucide-react';

interface DisguiseScreensProps {
  mode: DisguiseMode;
  onExitDisguise: () => void;
  customUnlockPin?: string;
}

export const DisguiseScreens: React.FC<DisguiseScreensProps> = ({
  mode,
  onExitDisguise,
  customUnlockPin = '190'
}) => {
  // Calculator State
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<string | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [rawInputSeq, setRawInputSeq] = useState('');

  // Discreet Unlock Dialog State
  const [showPinModal, setShowPinModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Recipes State
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

  // Notes State
  const [notes, setNotes] = useState<{ id: string; title: string; text: string; date: string }[]>([
    { id: '1', title: 'Lista do Supermercado', text: 'Arroz, feijão, azeite, sabão em pó, frutas', date: 'Hoje' },
    { id: '2', title: 'Ideias de Presente', text: 'Livro de culinária, caneca térmica', date: 'Ontem' },
  ]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  const hashString = async (text: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const getTargetHash = async (target?: string): Promise<string> => {
    if (target && target.length === 64 && /^[0-9a-fA-F]+$/.test(target)) {
      return target.toLowerCase();
    }
    return hashString(target || '190');
  };

  const handleVerifyPromptPin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const target = await getTargetHash(customUnlockPin);
    const current = await hashString(enteredPin.trim());
    if (current === target) {
      setShowPinModal(false);
      setEnteredPin('');
      setPinError(false);
      onExitDisguise();
    } else {
      setPinError(true);
    }
  };

  // Calculator Logic
  const handleCalcClick = async (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
      setCalcPrev(null);
      setCalcOp(null);
      setRawInputSeq('');
      return;
    }

    if (val === '=') {
      // Secret PIN trigger
      const targetHash = await getTargetHash(customUnlockPin);
      const rawHash = await hashString(rawInputSeq.trim());
      const displayHash = await hashString(calcDisplay.trim());

      // Checa se o hash bate com o pin esperado
      if (rawHash === targetHash || displayHash === targetHash) {
        onExitDisguise();
        return;
      }

      if (calcOp && calcPrev !== null) {
        const a = parseFloat(calcPrev);
        const b = parseFloat(calcDisplay);
        let res = 0;
        if (calcOp === '+') res = a + b;
        if (calcOp === '-') res = a - b;
        if (calcOp === '×') res = a * b;
        if (calcOp === '÷') res = b !== 0 ? a / b : 0;
        setCalcDisplay(String(Number(res.toFixed(6))));
        setCalcPrev(null);
        setCalcOp(null);
        setRawInputSeq('');
      }
      return;
    }

    if (['+', '-', '×', '÷'].includes(val)) {
      setCalcPrev(calcDisplay);
      setCalcOp(val);
      setCalcDisplay('0');
      setRawInputSeq(rawInputSeq + val);
      return;
    }

    // Number or decimal
    setRawInputSeq((prev) => prev + val);
    if (calcDisplay === '0' && val !== '.') {
      setCalcDisplay(val);
    } else {
      setCalcDisplay(calcDisplay + val);
    }
  };

  const renderPinModal = () => {
    if (!showPinModal) return null;
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-xs w-full text-slate-100 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Desbloqueio de Segurança</span>
            <button
              onClick={() => {
                setShowPinModal(false);
                setEnteredPin('');
                setPinError(false);
              }}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleVerifyPromptPin} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              placeholder="Digite o PIN..."
              value={enteredPin}
              onChange={(e) => {
                setEnteredPin(e.target.value);
                setPinError(false);
              }}
              className="w-full bg-slate-800 border border-slate-700 focus:border-amber-400 text-center text-lg font-mono tracking-widest text-white py-2.5 px-3 rounded-2xl outline-none"
            />
            {pinError && (
              <p className="text-[11px] text-rose-400 text-center font-medium">
                PIN incorreto. Tente novamente.
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowPinModal(false);
                  setEnteredPin('');
                  setPinError(false);
                }}
                className="flex-1 py-2 text-xs bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
              >
                Confirmar
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // 1. CALCULATOR MODE
  if (mode === 'CALCULATOR') {
    return (
      <div className="h-[100dvh] bg-slate-950 text-slate-100 flex flex-col justify-between p-4 pt-[max(0.75rem,env(safe-area-inset-top,8px))] pb-[max(1rem,env(safe-area-inset-bottom,12px))] max-w-md mx-auto select-none relative">
        {renderPinModal()}
        {/* Top hidden header with subtle restore option */}
        <div className="flex justify-between items-center pt-1 px-2">
          <span className="text-xs font-mono text-slate-600">Calculadora</span>
          <button
            onClick={() => setShowPinModal(true)}
            title="Opções"
            className="p-2 text-slate-700 hover:text-slate-400 rounded-full transition opacity-40 hover:opacity-100 min-w-[36px] min-h-[36px] flex items-center justify-center touch-manipulation"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>

        {/* Display */}
        <div className="flex-1 flex flex-col justify-end px-4 pb-6 text-right">
          {calcPrev && calcOp && (
            <div className="text-sm font-mono text-slate-500 mb-1">
              {calcPrev} {calcOp}
            </div>
          )}
          <div className="text-5xl font-light tracking-tight font-mono overflow-x-auto whitespace-nowrap text-white">
            {calcDisplay}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3 pb-4">
          <button
            onClick={() => handleCalcClick('C')}
            className="h-16 rounded-2xl bg-slate-800 text-amber-400 text-xl font-bold active:bg-slate-700 transition shadow-xs"
          >
            C
          </button>
          <button
            onClick={() => handleCalcClick('±')}
            className="h-16 rounded-2xl bg-slate-800 text-slate-300 text-xl font-medium active:bg-slate-700 transition"
          >
            ±
          </button>
          <button
            onClick={() => handleCalcClick('%')}
            className="h-16 rounded-2xl bg-slate-800 text-slate-300 text-xl font-medium active:bg-slate-700 transition"
          >
            %
          </button>
          <button
            onClick={() => handleCalcClick('÷')}
            className="h-16 rounded-2xl bg-amber-600 text-white text-2xl font-bold active:bg-amber-500 transition"
          >
            ÷
          </button>

          {['7', '8', '9'].map((n) => (
            <button
              key={n}
              onClick={() => handleCalcClick(n)}
              className="h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-2xl font-medium active:bg-slate-800 transition"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => handleCalcClick('×')}
            className="h-16 rounded-2xl bg-amber-600 text-white text-2xl font-bold active:bg-amber-500 transition"
          >
            ×
          </button>

          {['4', '5', '6'].map((n) => (
            <button
              key={n}
              onClick={() => handleCalcClick(n)}
              className="h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-2xl font-medium active:bg-slate-800 transition"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => handleCalcClick('-')}
            className="h-16 rounded-2xl bg-amber-600 text-white text-2xl font-bold active:bg-amber-500 transition"
          >
            -
          </button>

          {['1', '2', '3'].map((n) => (
            <button
              key={n}
              onClick={() => handleCalcClick(n)}
              className="h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-2xl font-medium active:bg-slate-800 transition"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => handleCalcClick('+')}
            className="h-16 rounded-2xl bg-amber-600 text-white text-2xl font-bold active:bg-amber-500 transition"
          >
            +
          </button>

          <button
            onClick={() => handleCalcClick('0')}
            className="col-span-2 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-2xl font-medium active:bg-slate-800 transition pl-6 text-left"
          >
            0
          </button>
          <button
            onClick={() => handleCalcClick('.')}
            className="h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-2xl font-medium active:bg-slate-800 transition"
          >
            .
          </button>
          <button
            onClick={() => handleCalcClick('=')}
            className="h-16 rounded-2xl bg-emerald-600 text-white text-2xl font-bold active:bg-emerald-500 transition shadow-lg shadow-emerald-950"
          >
            =
          </button>
        </div>
      </div>
    );
  }

  // 2. RECIPES MODE
  if (mode === 'RECIPES') {
    return (
      <div className="min-h-[100dvh] bg-[#fdfbf7] text-stone-800 flex flex-col max-w-md mx-auto font-sans p-4 pt-[max(0.75rem,env(safe-area-inset-top,8px))] pb-[max(1rem,env(safe-area-inset-bottom,12px))] relative">
        {renderPinModal()}
        <header className="flex justify-between items-center border-b border-amber-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 font-bold">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-lg font-serif font-bold text-stone-900">Caderno de Receitas</h1>
              <p className="text-[11px] text-stone-500">Minhas receitas de família</p>
            </div>
          </div>
          <button
            onClick={() => setShowPinModal(true)}
            className="opacity-30 hover:opacity-100 p-2 rounded-full text-stone-600 transition"
            title="Opções"
          >
            <Lock className="w-4 h-4" />
          </button>
        </header>

        {selectedRecipe ? (
          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-4">
            <button
              onClick={() => setSelectedRecipe(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar às Receitas
            </button>

            {selectedRecipe === 'bolo' && (
              <div>
                <h2 className="text-xl font-serif font-bold text-stone-900 mb-1">Bolo de Cenoura com Brigadeiro</h2>
                <div className="text-xs text-amber-800 mb-3 font-medium">Tempo: 45 min • 10 porções</div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">Ingredientes:</h3>
                <ul className="text-xs text-stone-700 space-y-1 list-disc list-inside mb-4">
                  <li>3 cenouras médias picadas</li>
                  <li>4 ovos inteiros</li>
                  <li>1 xícara de óleo de girassol</li>
                  <li>2 xícaras de açúcar</li>
                  <li>2 xícaras de farinha de trigo</li>
                  <li>1 colher (sopa) de fermento em pó</li>
                </ul>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Modo de Preparo:</h3>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Bata no liquidificador a cenoura, ovos e óleo. Em uma tigela, misture a farinha e açúcar. Junte o creme batido e por último o fermento. Asse em forno pré-aquecido a 180°C por 40 min.
                </p>
              </div>
            )}

            {selectedRecipe === 'pao' && (
              <div>
                <h2 className="text-xl font-serif font-bold text-stone-900 mb-1">Pão de Queijo Mineiro</h2>
                <div className="text-xs text-amber-800 mb-3 font-medium">Tempo: 30 min • 20 porções</div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">Ingredientes:</h3>
                <ul className="text-xs text-stone-700 space-y-1 list-disc list-inside mb-4">
                  <li>500g de polvilho azedo</li>
                  <li>1 copo de leite e 1/2 copo de óleo</li>
                  <li>2 ovos grandes</li>
                  <li>200g de queijo minas curado ralado</li>
                  <li>1 colher de chá de sal</li>
                </ul>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Modo de Preparo:</h3>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Ferva o leite com o óleo e sal. Escalde o polvilho. Espere amornar, acrescente os ovos e queijo. Sove bem, molde em bolinhas e asse a 200°C até dourar.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div
              onClick={() => setSelectedRecipe('bolo')}
              className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs cursor-pointer hover:border-amber-400 transition"
            >
              <h3 className="font-serif font-bold text-stone-900 text-base">Bolo de Cenoura com Brigadeiro</h3>
              <p className="text-xs text-stone-500 mt-1">Receita fofinha com calda crocante de chocolate.</p>
              <div className="text-[10px] text-amber-700 font-semibold mt-2">Favorita ★★★★☆</div>
            </div>

            <div
              onClick={() => setSelectedRecipe('pao')}
              className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs cursor-pointer hover:border-amber-400 transition"
            >
              <h3 className="font-serif font-bold text-stone-900 text-base">Pão de Queijo da Canastra</h3>
              <p className="text-xs text-stone-500 mt-1">Tradição mineira com queijo meia cura.</p>
              <div className="text-[10px] text-amber-700 font-semibold mt-2">Rápida ★★★★★</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-amber-200/60 shadow-xs opacity-75">
              <h3 className="font-serif font-bold text-stone-900 text-base">Torta de Limão com Merengue</h3>
              <p className="text-xs text-stone-500 mt-1">Massa crocante de biscoito e creme de leite condensado.</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. WEATHER MODE
  if (mode === 'WEATHER') {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-b from-sky-500 to-blue-700 text-white flex flex-col p-5 pt-[max(0.75rem,env(safe-area-inset-top,8px))] pb-[max(1rem,env(safe-area-inset-bottom,12px))] max-w-md mx-auto relative">
        {renderPinModal()}
        <div className="flex justify-between items-center pt-2">
          <div className="flex items-center gap-1.5 text-xs text-sky-100 font-medium">
            <Cloud className="w-4 h-4" /> Previsão do Tempo
          </div>
          <button
            onClick={() => setShowPinModal(true)}
            className="opacity-30 hover:opacity-100 p-2 text-white transition"
            title="Opções"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center my-6 text-center">
          <Sun className="w-20 h-20 text-yellow-300 animate-pulse mb-2" />
          <div className="text-6xl font-light tracking-tighter">26°</div>
          <div className="text-lg font-medium text-sky-100 mt-1">Ensolarado com Poucas Nuvens</div>
          <div className="text-xs text-sky-200 mt-1">Previsão Local • Máx 28° Mín 19°</div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-xs mt-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center gap-3">
              <Droplets className="w-5 h-5 text-sky-200" />
              <div className="text-left">
                <div className="text-[10px] text-sky-200 uppercase">Umidade</div>
                <div className="text-sm font-bold">58%</div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 flex items-center gap-3">
              <Wind className="w-5 h-5 text-sky-200" />
              <div className="text-left">
                <div className="text-[10px] text-sky-200 uppercase">Vento</div>
                <div className="text-sm font-bold">14 km/h</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 text-xs">
          <div className="font-semibold text-sky-100 mb-2">Próximos Dias:</div>
          <div className="flex justify-between text-center">
            <div>
              <div className="text-sky-200">Amanhã</div>
              <div className="font-bold my-1">27°</div>
              <div className="text-[10px] text-sky-300">Sol</div>
            </div>
            <div>
              <div className="text-sky-200">Quarta</div>
              <div className="font-bold my-1">25°</div>
              <div className="text-[10px] text-sky-300">Chuva</div>
            </div>
            <div>
              <div className="text-sky-200">Quinta</div>
              <div className="font-bold my-1">24°</div>
              <div className="text-[10px] text-sky-300">Nuvens</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. NOTES MODE (FALLBACK)
  return (
    <div className="min-h-[100dvh] bg-[#f8fafc] text-slate-800 flex flex-col p-4 pt-[max(0.75rem,env(safe-area-inset-top,8px))] pb-[max(1rem,env(safe-area-inset-bottom,12px))] max-w-md mx-auto font-sans relative">
      {renderPinModal()}
      <header className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Bloco de Notas</h1>
            <p className="text-[11px] text-slate-400">{notes.length} anotações salvas</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowAddNote(true)}
            className="p-2 bg-amber-500 text-white rounded-full shadow-xs hover:bg-amber-600 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowPinModal(true)}
            className="opacity-30 hover:opacity-100 p-2 text-slate-500 transition"
            title="Opções"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {showAddNote && (
        <div className="bg-white p-4 rounded-2xl border border-amber-300 shadow-sm mb-4 space-y-2">
          <input
            type="text"
            placeholder="Título..."
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            className="w-full text-sm font-bold focus:outline-none border-b border-slate-100 pb-1"
          />
          <textarea
            placeholder="Escreva algo..."
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            className="w-full text-xs text-slate-600 focus:outline-none resize-none h-20"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowAddNote(false)}
              className="text-xs text-slate-500 px-3 py-1.5"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                if (newNoteTitle.trim() || newNoteText.trim()) {
                  setNotes([{
                    id: Date.now().toString(),
                    title: newNoteTitle || 'Sem título',
                    text: newNoteText,
                    date: 'Hoje'
                  }, ...notes]);
                  setNewNoteTitle('');
                  setNewNoteText('');
                  setShowAddNote(false);
                }
              }}
              className="text-xs bg-amber-600 text-white font-bold px-4 py-1.5 rounded-xl shadow-xs"
            >
              Salvar Nota
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3 flex-1 overflow-y-auto">
        {notes.map((note) => (
          <div key={note.id} className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-sm font-bold text-slate-900">{note.title}</h3>
              <span className="text-[10px] text-slate-400">{note.date}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{note.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

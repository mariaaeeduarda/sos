import React, { useState } from 'react';
import { Calculator, Utensils, CloudSun, FileText, Lock, ArrowLeft } from 'lucide-react';
import { DisguiseMode } from '../types';

interface DisguiseScreensProps {
  mode: DisguiseMode;
  onExitDisguise: () => void;
}

export const DisguiseScreens: React.FC<DisguiseScreensProps> = ({ mode, onExitDisguise }) => {
  // Calculator state
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcMemory, setCalcMemory] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcSecretInput, setCalcSecretInput] = useState('');

  // Recipes state
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);

  // Notes state
  const [notes, setNotes] = useState([
    { id: '1', title: 'Lista de Compras', text: 'Leite, ovos, farinha de trigo, açúcar, café em pó e manteiga.' },
    { id: '2', title: 'Lembretes da Semana', text: 'Pagar conta de luz quinta-feira, agendar consulta dentista.' }
  ]);
  const [activeNoteText, setActiveNoteText] = useState('');

  // Handle calculator button click
  const handleCalcClick = (val: string) => {
    // Secret code sequence check: typing 190 or 180 and '=' unlocks
    const updatedSecret = (calcSecretInput + val).slice(-4);
    setCalcSecretInput(updatedSecret);

    if (val === 'C') {
      setCalcDisplay('0');
      setCalcMemory(null);
      setCalcOp(null);
      if (updatedSecret === 'CCCC') {
        onExitDisguise();
      }
      return;
    }

    if (val === '=' || val === 'UNLOCK') {
      if (calcSecretInput.includes('190') || calcSecretInput.includes('180') || val === 'UNLOCK') {
        onExitDisguise();
        return;
      }
      try {
        if (calcMemory !== null && calcOp) {
          const current = parseFloat(calcDisplay);
          let res = 0;
          if (calcOp === '+') res = calcMemory + current;
          if (calcOp === '-') res = calcMemory - current;
          if (calcOp === '×') res = calcMemory * current;
          if (calcOp === '÷') res = current !== 0 ? calcMemory / current : 0;
          setCalcDisplay(String(res));
          setCalcMemory(null);
          setCalcOp(null);
        }
      } catch {
        setCalcDisplay('Erro');
      }
      return;
    }

    if (['+', '-', '×', '÷'].includes(val)) {
      setCalcMemory(parseFloat(calcDisplay));
      setCalcOp(val);
      setCalcDisplay('0');
      return;
    }

    if (calcDisplay === '0') {
      setCalcDisplay(val);
    } else {
      setCalcDisplay(calcDisplay + val);
    }
  };

  // Render Calculator Mode
  if (mode === 'CALCULATOR') {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-between p-4 max-w-md mx-auto relative select-none font-sans">
        {/* Discrete unlock button in top right corner */}
        <div className="flex justify-between items-center text-slate-400 text-xs py-2 px-1">
          <span>Calculadora Padrão v2.4</span>
          <button 
            onClick={onExitDisguise}
            title="Sair do modo disfarce"
            className="opacity-20 hover:opacity-100 p-1 rounded text-slate-300 transition-opacity"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>

        {/* Display */}
        <div className="bg-slate-950 rounded-2xl p-6 text-right mb-4 shadow-inner">
          <div className="text-slate-400 text-sm h-6">
            {calcMemory !== null ? `${calcMemory} ${calcOp || ''}` : ''}
          </div>
          <div className="text-4xl sm:text-5xl font-mono tracking-tight text-emerald-400 overflow-x-auto">
            {calcDisplay}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3">
          {['C', '+/-', '%', '÷'].map((btn) => (
            <button
              key={btn}
              onClick={() => handleCalcClick(btn)}
              className="h-16 rounded-2xl bg-slate-800 text-slate-200 text-xl font-medium active:bg-slate-700 transition"
            >
              {btn}
            </button>
          ))}
          {['7', '8', '9', '×'].map((btn) => (
            <button
              key={btn}
              onClick={() => handleCalcClick(btn)}
              className={`h-16 rounded-2xl text-xl font-medium active:opacity-80 transition ${
                btn === '×' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-100'
              }`}
            >
              {btn}
            </button>
          ))}
          {['4', '5', '6', '-'].map((btn) => (
            <button
              key={btn}
              onClick={() => handleCalcClick(btn)}
              className={`h-16 rounded-2xl text-xl font-medium active:opacity-80 transition ${
                btn === '-' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-100'
              }`}
            >
              {btn}
            </button>
          ))}
          {['1', '2', '3', '+'].map((btn) => (
            <button
              key={btn}
              onClick={() => handleCalcClick(btn)}
              className={`h-16 rounded-2xl text-xl font-medium active:opacity-80 transition ${
                btn === '+' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-100'
              }`}
            >
              {btn}
            </button>
          ))}
          <button
            onClick={() => handleCalcClick('0')}
            className="col-span-2 h-16 rounded-2xl bg-slate-800 text-slate-100 text-xl font-medium active:bg-slate-700 transition"
          >
            0
          </button>
          <button
            onClick={() => handleCalcClick('.')}
            className="h-16 rounded-2xl bg-slate-800 text-slate-100 text-xl font-medium active:bg-slate-700 transition"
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

        <div className="text-center text-[10px] text-slate-600 mt-4">
          Dica: Digite 190 e aperte = para voltar
        </div>
      </div>
    );
  }

  // Render Recipe Book Mode
  if (mode === 'RECIPES') {
    return (
      <div className="min-h-screen bg-amber-50 text-stone-800 p-4 max-w-md mx-auto font-sans">
        <header className="flex justify-between items-center border-b border-amber-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-6 h-6 text-amber-700" />
            <h1 className="text-xl font-serif font-bold text-amber-900">Caderno de Receitas</h1>
          </div>
          <button 
            onClick={onExitDisguise} 
            className="opacity-20 hover:opacity-100 p-2 rounded-full text-stone-500 transition"
            title="Restaurar aplicativo"
          >
            <Lock className="w-5 h-5" />
          </button>
        </header>

        {selectedRecipe ? (
          <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-sm">
            <button 
              onClick={() => setSelectedRecipe(null)}
              className="flex items-center gap-1 text-sm text-amber-700 font-medium mb-3"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar às receitas
            </button>

            {selectedRecipe === 'bolo' && (
              <div>
                <h2 className="text-2xl font-serif font-bold text-amber-900 mb-2">Bolo de Cenoura com Fofinho</h2>
                <div className="text-xs text-amber-700 mb-4">Tempo: 45 min • Rendimento: 10 porções</div>
                <h3 className="font-semibold text-amber-900 mb-1">Ingredientes:</h3>
                <ul className="list-disc list-inside text-sm text-stone-700 space-y-1 mb-4">
                  <li>3 cenouras médias raladas</li>
                  <li>4 ovos inteiros</li>
                  <li>1 xícara de óleo de girassol</li>
                  <li>2 xícaras de açúcar</li>
                  <li>2.5 xícaras de farinha de trigo</li>
                  <li>1 colher (sopa) de fermento em pó</li>
                </ul>
                <h3 className="font-semibold text-amber-900 mb-1">Modo de Preparo:</h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Bata no liquidificador as cenouras, os ovos e o óleo até obter um creme liso. Transfira para uma tigela, adicione o açúcar e a farinha. Misture bem e por último coloque o fermento. Asse a 180°C por 40 minutos.
                </p>
              </div>
            )}

            {selectedRecipe === 'pao' && (
              <div>
                <h2 className="text-2xl font-serif font-bold text-amber-900 mb-2">Pão de Queijo Tradicional</h2>
                <div className="text-xs text-amber-700 mb-4">Tempo: 35 min • Rendimento: 25 unidades</div>
                <h3 className="font-semibold text-amber-900 mb-1">Ingredientes:</h3>
                <ul className="list-disc list-inside text-sm text-stone-700 space-y-1 mb-4">
                  <li>500g de polvilho azedo</li>
                  <li>1 xícara de leite integral</li>
                  <li>1/2 xícara de óleo</li>
                  <li>2 ovos grandes</li>
                  <li>200g de queijo meia cura ralado</li>
                  <li>1 colher (chá) de sal</li>
                </ul>
                <h3 className="font-semibold text-amber-900 mb-1">Modo de Preparo:</h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  Ferva o leite com o óleo e o sal. Escalde o polvilho em uma tigela grande. Deixe esfriar, adicione os ovos e o queijo. Sove bem a massa, molde as bolinhas e asse a 200°C até dourar.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div 
              onClick={() => setSelectedRecipe('bolo')}
              className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm cursor-pointer hover:border-amber-400 transition"
            >
              <h3 className="font-serif font-bold text-amber-900 text-lg">Bolo de Cenoura Fofinho</h3>
              <p className="text-xs text-stone-500 mt-1">Com cobertura cremosa de chocolate amargo.</p>
            </div>
            <div 
              onClick={() => setSelectedRecipe('pao')}
              className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm cursor-pointer hover:border-amber-400 transition"
            >
              <h3 className="font-serif font-bold text-amber-900 text-lg">Pão de Queijo Mineiro</h3>
              <p className="text-xs text-stone-500 mt-1">Receita caseira com queijo meia cura.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm opacity-80">
              <h3 className="font-serif font-bold text-amber-900 text-lg">Torta Doce de Limão</h3>
              <p className="text-xs text-stone-500 mt-1">Massa crocante com merengue suíço.</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render Weather Mode
  if (mode === 'WEATHER') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-600 text-white p-5 max-w-md mx-auto font-sans">
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <CloudSun className="w-7 h-7" />
            <span className="font-bold text-lg">Clima & Tempo</span>
          </div>
          <button 
            onClick={onExitDisguise}
            className="opacity-20 hover:opacity-100 p-2 text-white transition"
          >
            <Lock className="w-5 h-5" />
          </button>
        </header>

        <div className="text-center my-8">
          <div className="text-xl font-medium tracking-wide">São Paulo, BR</div>
          <div className="text-6xl font-light my-3">23°C</div>
          <div className="text-sm font-medium opacity-90">Parcialmente Nublado</div>
          <div className="text-xs opacity-75 mt-1">Máx: 26° • Mín: 18°</div>
        </div>

        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-3 opacity-80">Previsão 5 Dias</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Hoje</span><span>⛅ 23°</span></div>
            <div className="flex justify-between"><span>Amanhã</span><span>☀️ 26°</span></div>
            <div className="flex justify-between"><span>Sexta</span><span>🌧️ 20°</span></div>
            <div className="flex justify-between"><span>Sábado</span><span>⛅ 22°</span></div>
          </div>
        </div>
      </div>
    );
  }

  // Render Notes Mode (default fallback for disguise)
  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-800 p-4 max-w-md mx-auto font-sans">
      <header className="flex justify-between items-center border-b border-neutral-300 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-neutral-700" />
          <h1 className="text-xl font-bold text-neutral-900">Bloco de Notas</h1>
        </div>
        <button 
          onClick={onExitDisguise}
          className="opacity-20 hover:opacity-100 p-2 rounded text-neutral-500 transition"
          title="Sair"
        >
          <Lock className="w-5 h-5" />
        </button>
      </header>

      <div className="space-y-3">
        {notes.map((n) => (
          <div key={n.id} className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
            <h3 className="font-semibold text-neutral-900">{n.title}</h3>
            <p className="text-xs text-neutral-600 mt-1 leading-relaxed">{n.text}</p>
          </div>
        ))}

        <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
          <input
            type="text"
            placeholder="Título da nova nota..."
            className="w-full text-sm font-semibold border-none focus:outline-none mb-2"
          />
          <textarea
            value={activeNoteText}
            onChange={(e) => setActiveNoteText(e.target.value)}
            placeholder="Digite algo aqui..."
            className="w-full text-xs text-neutral-600 border-none focus:outline-none resize-none h-20"
          />
        </div>
      </div>
    </div>
  );
};

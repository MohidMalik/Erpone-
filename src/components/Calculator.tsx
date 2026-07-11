// src/components/Calculator.tsx
import React, { useState } from 'react';
import { Calculator as CalcIcon, Percent, Delete, HelpCircle, DollarSign, ArrowLeftRight } from 'lucide-react';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  
  // Quick Business Stats Helper states
  const [calcType, setCalcType] = useState<'standard' | 'markup'>('standard');
  const [cost, setCost] = useState('');
  const [markup, setMarkup] = useState('');
  const [sellingPrice, setSellingPrice] = useState<number | null>(null);
  const [margin, setMargin] = useState<number | null>(null);
  const [profit, setProfit] = useState<number | null>(null);

  const handleDigit = (digit: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(digit);
    } else {
      setDisplay(display + digit);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleCalculate = () => {
    try {
      const fullEq = equation + display;
      // Sanitize equation
      const sanitized = fullEq.replace(/[^-()\d/*+.]/g, '');
      // Evaluate safely
      const result = Function(`"use strict"; return (${sanitized})`)();
      const formattedResult = Number(result.toFixed(4)).toString();
      
      setHistory(prev => [fullEq + ' = ' + formattedResult, ...prev.slice(0, 4)]);
      setDisplay(formattedResult);
      setEquation('');
    } catch {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handlePercent = () => {
    try {
      const val = parseFloat(display);
      setDisplay((val / 100).toString());
    } catch {
      setDisplay('Error');
    }
  };

  const calculateMarkupPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const costVal = parseFloat(cost);
    const markupVal = parseFloat(markup);
    if (!isNaN(costVal) && !isNaN(markupVal)) {
      const profitVal = costVal * (markupVal / 100);
      const sellVal = costVal + profitVal;
      const marginVal = (profitVal / sellVal) * 100;

      setSellingPrice(sellVal);
      setProfit(profitVal);
      setMargin(marginVal);
    }
  };

  return (
    <div className="space-y-6" id="calculator-view">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="calc-header">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalcIcon className="w-5 h-5 text-emerald-500" /> Professional Accountant's Desk
          </h2>
          <p className="text-xs text-slate-400 mt-1">Sleek multi-mode numeric processor and profit estimator for financial audit prep.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCalcType('standard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              calcType === 'standard'
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Standard Calculator
          </button>
          <button
            onClick={() => setCalcType('markup')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              calcType === 'markup'
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Margin & Profit Estimator
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="calc-grid">
        {calcType === 'standard' ? (
          <>
            {/* Standard Calculator Body */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between max-w-[380px] mx-auto w-full" id="calc-body">
              {/* Display Area */}
              <div className="mb-6 text-right">
                <div className="h-6 text-slate-500 font-mono text-[10px] tracking-wide truncate">
                  {equation || '\u00A0'}
                </div>
                <div className="text-3xl font-extrabold font-mono text-white tracking-tight break-all overflow-x-auto select-all">
                  {display}
                </div>
              </div>

              {/* Numpad Grid */}
              <div className="grid grid-cols-4 gap-2.5 text-xs font-bold font-mono">
                {/* Clear Row */}
                <button onClick={handleClear} className="h-12 rounded-xl bg-slate-800 hover:bg-slate-750 text-red-400 transition-colors cursor-pointer">AC</button>
                <button onClick={handleBackspace} className="h-12 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-350 transition-colors cursor-pointer flex items-center justify-center"><Delete className="w-4 h-4" /></button>
                <button onClick={handlePercent} className="h-12 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-350 transition-colors cursor-pointer flex items-center justify-center"><Percent className="w-4 h-4" /></button>
                <button onClick={() => handleOperator('/')} className="h-12 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 text-emerald-400 transition-colors cursor-pointer">÷</button>

                {/* row 1 */}
                <button onClick={() => handleDigit('7')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">7</button>
                <button onClick={() => handleDigit('8')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">8</button>
                <button onClick={() => handleDigit('9')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">9</button>
                <button onClick={() => handleOperator('*')} className="h-12 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 text-emerald-400 transition-colors cursor-pointer">×</button>

                {/* row 2 */}
                <button onClick={() => handleDigit('4')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">4</button>
                <button onClick={() => handleDigit('5')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">5</button>
                <button onClick={() => handleDigit('6')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">6</button>
                <button onClick={() => handleOperator('-')} className="h-12 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 text-emerald-400 transition-colors cursor-pointer">-</button>

                {/* row 3 */}
                <button onClick={() => handleDigit('1')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">1</button>
                <button onClick={() => handleDigit('2')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">2</button>
                <button onClick={() => handleDigit('3')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">3</button>
                <button onClick={() => handleOperator('+')} className="h-12 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 text-emerald-400 transition-colors cursor-pointer">+</button>

                {/* row 4 */}
                <button onClick={() => handleDigit('0')} className="col-span-2 h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">0</button>
                <button onClick={() => handleDigit('.')} className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-white transition-colors cursor-pointer">.</button>
                <button onClick={handleCalculate} className="h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-all cursor-pointer shadow-lg shadow-emerald-500/10 text-base font-extrabold">=</button>
              </div>
            </div>

            {/* Calculator History Panel */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm" id="calc-history">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                Audit Trail Log
              </h3>
              
              <div className="space-y-3 font-mono">
                {history.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl">
                    <span className="text-slate-400">Step #{history.length - idx}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{item}</span>
                  </div>
                ))}

                {history.length === 0 && (
                  <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl">
                    <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs">No active calculations recorded in the current desktop session.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Profit Markup / Margin Calculator Mode */
          <div className="lg:col-span-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm" id="margin-calc-mode">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">Markup Calculator</h3>
                <form onSubmit={calculateMarkupPrice} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Production Cost Amount ($)</label>
                    <input
                      type="number"
                      required
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Expected Markup Rate (%)</label>
                    <input
                      type="number"
                      required
                      value={markup}
                      onChange={(e) => setMarkup(e.target.value)}
                      placeholder="e.g. 40"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                  >
                    Estimate Margins
                  </button>
                </form>
              </div>

              {/* Estimate Results cards */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-3xl p-6 flex flex-col justify-center">
                {sellingPrice !== null ? (
                  <div className="space-y-5 text-xs">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest text-[10px]">Estimated Price Matrix</h4>
                    
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">PROFIT ACCRUED</span>
                        <span className="text-sm font-extrabold text-emerald-500 font-mono">${profit?.toFixed(2)}</span>
                      </div>
                      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">SELLING PRICE</span>
                        <span className="text-sm font-extrabold text-blue-500 font-mono">${sellingPrice?.toFixed(2)}</span>
                      </div>
                      <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">GROSS MARGIN</span>
                        <span className="text-sm font-extrabold text-purple-500 font-mono">{margin?.toFixed(2)}%</span>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 italic leading-relaxed">
                      To gain a gross profit of <strong>${profit?.toFixed(2)}</strong> over a production cost of <strong>${parseFloat(cost).toFixed(2)}</strong>, set the customer invoice rate to <strong>${sellingPrice?.toFixed(2)}</strong> (gross margin of <strong>{margin?.toFixed(2)}%</strong>).
                    </p>
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-6">
                    <ArrowLeftRight className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs">Fill in your production cost and markup percentage, then click "Estimate Margins" to view pricing analytics.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

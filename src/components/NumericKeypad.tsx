import React, { useEffect } from 'react';
import { Check, Delete } from 'lucide-react';

interface NumericKeypadProps {
  enteredDigits: string;
  onDigit: (digit: string) => void;
  onClearAll: () => void;
  onConfirm: () => void;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const NumericKeypad: React.FC<NumericKeypadProps> = ({
  enteredDigits,
  onDigit,
  onClearAll,
  onConfirm,
}) => {
  // Support physical keyboard input for desktop play as well
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        onDigit(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        onClearAll();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onDigit, onClearAll, onConfirm]);

  return (
    <div
      className="w-full max-w-[1040px] mx-auto bg-slate-900/95 border-2 border-fuchsia-400/80 rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3 shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
      data-testid="numeric-keypad"
    >
      <div className="flex flex-col md:flex-row items-center justify-center gap-3 sm:gap-5">
        {/* Digits 1-9 + 0 in a crisp single row on desktop (5x2 on small screens) */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
          {DIGITS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDigit(d)}
              aria-label={`Número ${d}`}
              className="w-11 h-12 sm:w-12 sm:h-14 rounded-xl bg-slate-700 hover:bg-slate-600 active:translate-y-0.5 text-white font-monitor text-2xl font-extrabold border-2 border-slate-500 shadow-[0_4px_0_#1e293b] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              {d}
            </button>
          ))}
        </div>

        {/* Clear All + Green Confirm */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClearAll}
            aria-label="Borrar"
            data-testid="keypad-clear"
            className="h-12 sm:h-14 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:translate-y-0.5 text-white font-display font-bold text-base border-2 border-rose-300/70 shadow-[0_4px_0_#881337] flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <Delete className="w-5 h-5" />
            <span>Borrar</span>
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={enteredDigits.length === 0}
            aria-label="Confirmar"
            data-testid="keypad-confirm"
            className={`h-12 sm:h-14 px-4 rounded-xl font-display font-bold text-base border-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
              enteredDigits.length > 0
                ? 'bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-slate-950 border-emerald-200 shadow-[0_4px_0_#166534] cursor-pointer'
                : 'bg-emerald-950/60 text-emerald-500/60 border-emerald-800/60 cursor-not-allowed'
            }`}
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Confirmar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

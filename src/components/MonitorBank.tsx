import React from 'react';
import { ActiveStepOverlay, GamePhase, MonitorState, SchwozMood } from '../game/types';
import { SchwozCharacter } from './Characters';

interface MonitorBankProps {
  monitors: MonitorState[];
  schwozIndex: number;
  schwozMood: SchwozMood;
  phase: GamePhase;
  selectedMonitorIndex: number | null;
  activeStepOverlay: ActiveStepOverlay | null;
  wrongFlashMonitorIndex: number | null;
  stepAnimationKey: number;
  onMonitorClick: (index: number) => void;
}

export const MonitorBank: React.FC<MonitorBankProps> = ({
  monitors,
  schwozIndex,
  schwozMood,
  phase,
  selectedMonitorIndex,
  activeStepOverlay,
  wrongFlashMonitorIndex,
  stepAnimationKey,
  onMonitorClick,
}) => {
  const isGuessing = phase === 'GUESSING';
  const schwozLeftPercent = ((schwozIndex + 0.5) / monitors.length) * 100;

  return (
    <div className="relative w-full max-w-[1360px] mx-auto px-2 sm:px-4">
      {/* Catwalk Rail where Schwoz stands directly over his current monitor */}
      <div className="relative h-24 sm:h-28 w-full mb-1 pointer-events-none">
        <div
          className="absolute bottom-0 -translate-x-1/2 w-20 sm:w-24 h-24 sm:h-28 transition-all duration-300 ease-out z-20"
          style={{ left: `${schwozLeftPercent}%` }}
          data-testid="schwoz-actor"
          data-monitor-index={schwozIndex}
        >
          {/* Huge Signed Step Number Badge (+1, +2, -1, -2) floating cleanly above Schwoz */}
          {activeStepOverlay && activeStepOverlay.monitorIndex === schwozIndex && (
            <div
              key={stepAnimationKey}
              data-testid="step-overlay-badge"
              className="absolute -top-16 sm:-top-18 left-1/2 animate-step-pop z-30 pointer-events-none"
            >
              <div
                className={`font-display text-4xl sm:text-5xl font-bold px-4 py-1 rounded-2xl border-3 border-white text-slate-950 shadow-[0_8px_20px_rgba(0,0,0,0.55)] whitespace-nowrap ${
                  activeStepOverlay.label.startsWith('+')
                    ? 'bg-emerald-400'
                    : 'bg-amber-300'
                }`}
              >
                {activeStepOverlay.label}
              </div>
            </div>
          )}

          <div
            key={`schwoz-pose-${stepAnimationKey}-${schwozMood}`}
            className={`w-full h-full ${
              schwozMood === 'happy'
                ? 'animate-schwoz-cheer'
                : schwozMood === 'walking'
                ? 'animate-schwoz-hop'
                : ''
            }`}
          >
            <SchwozCharacter
              pose={schwozMood === 'happy' ? 'happy' : 'idle'}
              className="w-full h-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)]"
            />
          </div>
        </div>

        {/* Metallic rail track bar */}
        <div className="absolute bottom-0 left-1 right-1 h-2 rounded-full bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700 border border-slate-400/40" />
      </div>

      {/* 13 Monitors Steel Console Housing */}
      <div
        className="w-full bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-slate-600/80 rounded-2xl p-2 sm:p-3 shadow-[0_14px_30px_rgba(0,0,0,0.55)]"
        data-testid="monitor-bank"
      >
        <div className="grid grid-cols-13 gap-1 sm:gap-1.5 md:gap-2">
          {monitors.map((monitor) => {
            const isSelected = selectedMonitorIndex === monitor.index;
            const isSchwozHere = schwozIndex === monitor.index;
            const isWrongFlash = wrongFlashMonitorIndex === monitor.index;
            const monitorNumber1Based = monitor.index + 1;

            const isClickable =
              isGuessing &&
              (monitor.status === 'illuminated' ||
                (monitor.status === 'dimmed' && !monitor.revealedDimmed));

            let screenClasses = '';
            let displayContent: React.ReactNode = '';
            let ariaLabel = `Monitor ${monitorNumber1Based}`;

            if (monitor.status === 'center') {
              screenClasses =
                'border-2 bg-cyan-300 border-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.45)]';
              displayContent = monitor.value;
              ariaLabel = `Monitor ${monitorNumber1Based}, número inicial ${monitor.value}`;
            } else if (monitor.status === 'solved') {
              screenClasses =
                'border-2 bg-emerald-400 border-emerald-200 text-emerald-950 shadow-[0_0_18px_rgba(34,197,94,0.6)]';
              displayContent = monitor.value;
              ariaLabel = `Monitor ${monitorNumber1Based}, resuelto con el número ${monitor.value}`;
            } else if (monitor.status === 'illuminated') {
              screenClasses = isSelected
                ? 'border-4 border-fuchsia-500 bg-white text-slate-950 ring-4 ring-white shadow-[0_0_32px_rgba(217,70,239,0.95)] scale-110 -translate-y-1.5 z-20'
                : 'border-2 border-amber-500 bg-amber-300 text-slate-950 animate-pulse-beacon hover:brightness-110';
              displayContent =
                monitor.enteredDigits.length > 0 ? monitor.enteredDigits : '?';
              ariaLabel = `Monitor ${monitorNumber1Based}, iluminado${
                monitor.enteredDigits
                  ? `, número escrito ${monitor.enteredDigits}`
                  : ', toca para escribir la contraseña'
              }`;
            } else {
              // dimmed monitor
              screenClasses = monitor.revealedDimmed
                ? 'border-2 bg-slate-800/85 border-slate-600/70 text-slate-400'
                : isGuessing
                ? 'border-2 bg-slate-900/95 border-slate-700/80 text-slate-600 hover:border-slate-500 hover:bg-slate-800/80'
                : 'border-2 bg-slate-900/95 border-slate-800 text-slate-700';
              displayContent = monitor.revealedDimmed ? monitor.value : '·';
              ariaLabel = monitor.revealedDimmed
                ? `Monitor ${monitorNumber1Based}, atenuado, número ${monitor.value}`
                : `Monitor ${monitorNumber1Based}, atenuado${
                    isGuessing ? ', toca para ver su número' : ''
                  }`;
            }

            return (
              <button
                key={monitor.index}
                type="button"
                onClick={() => onMonitorClick(monitor.index)}
                disabled={!isClickable}
                aria-label={ariaLabel}
                data-testid={`monitor-${monitor.index}`}
                data-status={monitor.status}
                data-selected={isSelected ? 'true' : 'false'}
                data-revealed={monitor.revealedDimmed ? 'true' : 'false'}
                className={`relative flex flex-col items-center justify-center rounded-xl p-1 sm:p-1.5 h-20 sm:h-24 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 ${screenClasses} ${
                  isWrongFlash ? 'animate-shake-wrong border-rose-500 bg-rose-200' : ''
                } ${
                  isClickable ? 'cursor-pointer active:scale-95' : 'cursor-default'
                }`}
              >
                {/* Main Digit Display */}
                <span
                  className={`font-monitor font-extrabold leading-none ${
                    monitor.status === 'dimmed'
                      ? 'text-xl sm:text-2xl opacity-75'
                      : 'text-2xl sm:text-3xl md:text-4xl'
                  }`}
                >
                  {displayContent}
                </span>

                {/* Subtle Bottom Indicator (checkmark when solved or Schwoz walking marker) */}
                {monitor.status === 'solved' && (
                  <span className="absolute bottom-1 text-xs font-black text-emerald-950">
                    ✓
                  </span>
                )}
                {isSchwozHere && phase === 'WALKING' && monitor.status !== 'solved' && (
                  <span className="absolute bottom-1.5 w-3 h-1.5 rounded-full bg-cyan-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

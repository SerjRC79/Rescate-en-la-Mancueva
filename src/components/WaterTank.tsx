import React from 'react';
import { getWaterFillPercent, MAX_WATER_ERRORS } from '../game/engine';
import { FriendId } from '../game/types';
import { FriendCharacter, FriendMood } from './Characters';

interface WaterTankProps {
  friendId: FriendId;
  waterErrors: number;
  isEscaping: boolean;
  isDrowned: boolean;
}

const BUBBLE_SEEDS = [
  { left: '16%', size: 10, delay: '0s', duration: '2.1s' },
  { left: '34%', size: 14, delay: '0.4s', duration: '1.8s' },
  { left: '52%', size: 9, delay: '0.8s', duration: '2.4s' },
  { left: '68%', size: 16, delay: '0.2s', duration: '1.9s' },
  { left: '82%', size: 11, delay: '1.0s', duration: '2.2s' },
  { left: '25%', size: 12, delay: '1.3s', duration: '1.7s' },
  { left: '60%', size: 15, delay: '0.6s', duration: '2.0s' },
];

export const WaterTank: React.FC<WaterTankProps> = ({
  friendId,
  waterErrors,
  isEscaping,
  isDrowned,
}) => {
  const fillPercent = isEscaping ? 4 : getWaterFillPercent(waterErrors);

  const mood: FriendMood = isEscaping
    ? 'running'
    : isDrowned
    ? 'drowning'
    : 'trapped';

  return (
    <div
      className="relative flex flex-col items-center justify-end h-full select-none"
      data-testid="water-tank"
      data-errors={waterErrors}
    >
      {/* Tank Header Steel Cap + 3 Water Level Gauge Pips */}
      <div className="relative z-20 w-52 sm:w-60 h-9 bg-gradient-to-b from-slate-600 via-slate-700 to-slate-800 border-2 border-slate-400/60 rounded-t-2xl flex items-center justify-center px-3 shadow-lg">
        {/* 3 Discrete Water-Level Danger Pips */}
        <div
          className="flex items-center gap-2.5"
          aria-label={`Nivel de agua: ${waterErrors} de ${MAX_WATER_ERRORS}`}
        >
          {[1, 2, 3].map((step) => {
            const filled = waterErrors >= step;
            return (
              <span
                key={step}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-colors duration-300 ${
                  filled
                    ? step === 3
                      ? 'bg-rose-500 border-rose-200 shadow-[0_0_8px_#f43f5e]'
                      : 'bg-cyan-400 border-cyan-100 shadow-[0_0_8px_#22d3ee]'
                    : 'bg-slate-900 border-slate-500'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Transparent Airtight Cylinder */}
      <div className="relative w-48 sm:w-56 h-48 sm:h-56 bg-gradient-to-r from-sky-950/60 via-cyan-950/35 to-sky-950/60 border-x-4 border-cyan-300/60 overflow-visible shadow-[inset_0_0_30px_rgba(56,189,248,0.22)]">
        {/* Internal clipped water & glass reflection container */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Vertical glass specular highlights */}
          <div className="pointer-events-none absolute inset-y-0 left-2 w-3 bg-gradient-to-r from-white/25 to-transparent z-30" />
          <div className="pointer-events-none absolute inset-y-0 right-3 w-1.5 bg-white/15 z-30" />

          {/* Measurement tick lines on tank glass */}
          <div className="pointer-events-none absolute inset-y-3 right-1.5 flex flex-col justify-between z-30 opacity-50">
            {[0, 1, 2, 3].map((tick) => (
              <div key={tick} className="w-3 h-0.5 bg-cyan-200" />
            ))}
          </div>

          {/* Rising Water Column */}
          <div
            className="absolute bottom-0 left-0 right-0 z-20 transition-all duration-700 ease-out"
            style={{ height: `${fillPercent}%` }}
            data-testid="water-level"
          >
            {/* Animated SVG Wave Surface */}
            <div className="absolute -top-3 left-0 w-[200%] h-4 overflow-hidden animate-wave-shift">
              <svg
                viewBox="0 0 400 24"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <path
                  d="M0 12 Q 25 2, 50 12 T 100 12 T 150 12 T 200 12 T 250 12 T 300 12 T 350 12 T 400 12 L 400 24 L 0 24 Z"
                  fill="rgba(34, 211, 238, 0.78)"
                />
              </svg>
            </div>
            {/* Translucent Water Body */}
            <div className="w-full h-full bg-gradient-to-b from-cyan-400/70 via-sky-500/75 to-blue-700/85" />

            {/* Rising Bubbles (extra intense when submerged/drowned or waterErrors >= 1) */}
            {(waterErrors > 0 || isDrowned) &&
              BUBBLE_SEEDS.map((b, idx) => (
                <span
                  key={idx}
                  className="absolute bottom-2 rounded-full border border-white/80 bg-cyan-100/45"
                  style={{
                    left: b.left,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    animationName: 'bubbleRise',
                    animationDuration: isDrowned ? '1.2s' : b.duration,
                    animationTimingFunction: 'ease-in',
                    animationIterationCount: 'infinite',
                    animationDelay: b.delay,
                  }}
                />
              ))}
          </div>
        </div>

        {/* Friend Character inside tank (runs out right when escaping!) */}
        <div
          className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-32 sm:w-36 h-40 sm:h-48 z-10 flex items-end justify-center ${
            isEscaping
              ? 'animate-friend-escape z-40'
              : isDrowned
              ? 'animate-friend-float'
              : ''
          }`}
        >
          <FriendCharacter friendId={friendId} mood={mood} />
        </div>

        {/* Airtight Glass Hatch Door on the right side that swings open when friend is saved */}
        <div
          className={`pointer-events-none absolute top-3 bottom-3 right-0 w-4 origin-right transition-transform duration-500 z-30 border-l-2 border-cyan-200/80 bg-cyan-200/20 ${
            isEscaping ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
          }`}
        />
      </div>

      {/* Heavy Steel Tank Base */}
      <div className="relative z-20 w-56 sm:w-64 h-8 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 border-2 border-slate-500/70 rounded-b-2xl flex items-center justify-center gap-4 shadow-xl">
        <span className="w-2.5 h-2.5 rounded-full bg-slate-500/70" />
        <span className="w-20 h-1.5 rounded-full bg-slate-600/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-slate-500/70" />
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { playSfx, speak } from '../game/audio';
import { CinematicSequence } from '../game/types';
import { FrankiniCharacter, FrankiniRat, SchwozCharacter } from './Characters';

interface CinematicEndingProps {
  sequence: CinematicSequence;
  onComplete: () => void;
}

const SEQUENCE_NARRATION: Record<CinematicSequence, string> = {
  A: 'Frankini pide perdón, pero tú lo conviertes en una rata de alcantarilla',
  B: 'Frankini intenta sobornarte con dinero, pero... Oh, vaya, has aceptado',
  C: 'Saca tu guitarra y sacude la melena',
};

const SEQUENCE_TITLE: Record<CinematicSequence, string> = {
  A: '¡Rayo Transforma-Ratas!',
  B: '¡El Soborno de Frankini!',
  C: '¡Concierto de Heavy Metal!',
};

export const CinematicEnding: React.FC<CinematicEndingProps> = ({
  sequence,
  onComplete,
}) => {
  const [beat, setBeat] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    const timers: number[] = [];

    if (sequence === 'A') {
      speak(SEQUENCE_NARRATION.A);
      timers.push(
        window.setTimeout(() => {
          setBeat(1);
          playSfx('schwoz_giggle');
        }, 1200)
      );
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          playSfx('ray_zap');
        }, 2500)
      );
      timers.push(
        window.setTimeout(() => {
          setBeat(3);
          playSfx('rat_squeak');
        }, 3300)
      );
      timers.push(window.setTimeout(() => onComplete(), 6500));
    } else if (sequence === 'B') {
      speak(SEQUENCE_NARRATION.B);
      timers.push(
        window.setTimeout(() => {
          setBeat(1);
          playSfx('cash_bribe');
        }, 1600)
      );
      timers.push(
        window.setTimeout(() => {
          setBeat(2);
          playSfx('schwoz_giggle');
        }, 3000)
      );
      timers.push(
        window.setTimeout(() => {
          setBeat(3);
        }, 3800)
      );
      timers.push(window.setTimeout(() => onComplete(), 6500));
    } else {
      // Sequence C: First voice says "Saca tu guitarra y sacude la melena", THEN heavy metal music plays!
      speak(SEQUENCE_NARRATION.C, () => {
        setBeat(1);
        playSfx('heavy_metal');
        timers.push(
          window.setTimeout(() => {
            setBeat(2);
            playSfx('heavy_metal');
          }, 2400)
        );
        timers.push(window.setTimeout(() => onComplete(), 5400));
      });
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [sequence, onComplete]);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-between py-6 px-4 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 overflow-hidden"
      data-testid="cinematic-stage"
      data-sequence={sequence}
    >
      {/* Top Banner */}
      <div className="text-center max-w-3xl z-20">
        <h2 className="font-display text-3xl sm:text-5xl font-bold text-amber-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
          {SEQUENCE_TITLE[sequence]}
        </h2>
      </div>

      {/* Main Animated Theater Stage */}
      <div className="relative w-full max-w-5xl flex-1 my-4 rounded-3xl border-2 border-slate-600/80 bg-gradient-to-b from-[#16203b] via-[#1c2848] to-[#0e1529] overflow-hidden shadow-2xl flex items-end justify-around pb-10 px-6">
        {/* Lab floor stripe */}
        <div className="absolute bottom-0 inset-x-0 h-14 bg-gradient-to-b from-slate-700 to-slate-900 border-t-2 border-slate-500/70" />

        {/* ===== SEQUENCE A: Ray Gun -> Sewer Rat ===== */}
        {sequence === 'A' && (
          <>
            <div className="relative z-20 w-44 sm:w-56 h-52 sm:h-64">
              <SchwozCharacter
                pose={beat >= 1 ? 'raygun' : 'happy'}
                className={`w-full h-full ${beat === 1 ? 'animate-schwoz-cheer' : ''}`}
              />
            </div>

            {beat === 2 && (
              <div
                className="absolute left-[34%] right-[28%] bottom-[44%] h-6 rounded-full bg-white shadow-[0_0_24px_10px_#38bdf8] origin-left z-30"
                style={{ animation: 'laserPulse 0.85s ease-out forwards' }}
              />
            )}

            <div className="relative z-20 w-44 sm:w-56 h-56 sm:h-68 flex items-end justify-center">
              {beat < 3 ? (
                <div className="relative w-full h-full">
                  <FrankiniCharacter
                    pose="kneeling"
                    className={`w-full h-full ${
                      beat === 2 ? 'brightness-150 scale-75 transition-transform duration-300' : ''
                    }`}
                  />
                </div>
              ) : (
                <div
                  className="w-40 h-28"
                  style={{ animation: 'ratScurry 2.4s ease-in forwards' }}
                >
                  <FrankiniRat />
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== SEQUENCE B: Cash Bribe -> Schwoz Accepts ===== */}
        {sequence === 'B' && (
          <>
            <div className="relative z-20 w-44 sm:w-56 h-52 sm:h-64">
              <SchwozCharacter
                pose={beat >= 1 ? 'cash' : 'idle'}
                className={`w-full h-full ${beat >= 2 ? 'animate-schwoz-cheer' : ''}`}
              />
            </div>

            {beat === 1 && (
              <div className="absolute left-[50%] bottom-[42%] z-30 flex gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 border-2 border-emerald-200 text-slate-950 font-monitor font-extrabold text-xl shadow-lg"
                    style={{
                      animationName: 'cashFloat',
                      animationDuration: '1.1s',
                      animationTimingFunction: 'ease-out',
                      animationFillMode: 'forwards',
                      animationDelay: `${i * 0.16}s`,
                    }}
                  >
                    $$$
                  </div>
                ))}
              </div>
            )}

            <div
              className="relative z-20 w-44 sm:w-56 h-56 sm:h-68 transition-all duration-1000"
              style={
                beat >= 3
                  ? { transform: 'translateX(420px)', opacity: 0 }
                  : undefined
              }
            >
              <FrankiniCharacter pose={beat < 2 ? 'bribe' : 'idle'} />
            </div>
          </>
        )}

        {/* ===== SEQUENCE C: Heavy Metal Guitar ===== */}
        {sequence === 'C' && (
          <>
            {beat >= 1 && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div
                  className="w-56 h-56 rounded-full border-4 border-rose-500/80"
                  style={{ animation: 'shockwaveRing 1.2s ease-out infinite' }}
                />
                <div
                  className="absolute w-56 h-56 rounded-full border-4 border-amber-400/80"
                  style={{
                    animationName: 'shockwaveRing',
                    animationDuration: '1.2s',
                    animationTimingFunction: 'ease-out',
                    animationIterationCount: 'infinite',
                    animationDelay: '0.55s',
                  }}
                />
              </div>
            )}

            <div className="relative z-20 w-48 sm:w-60 h-56 sm:h-68">
              <div className={beat >= 1 ? 'animate-metal-rock w-full h-full' : 'w-full h-full'}>
                <SchwozCharacter pose="guitar" />
              </div>
            </div>

            <div className="relative z-20 w-44 sm:w-56 h-56 sm:h-68">
              <div className={beat >= 1 ? 'animate-frankini-angry w-full h-full' : 'w-full h-full'}>
                <FrankiniCharacter pose="ears" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Narration Caption + Continue Button */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/90 border-2 border-amber-300/60 rounded-2xl px-5 py-3.5 z-20">
        <p className="font-display text-lg sm:text-2xl text-white text-center sm:text-left leading-snug">
          “{SEQUENCE_NARRATION[sequence]}”
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base shrink-0 cursor-pointer whitespace-nowrap"
        >
          Continuar
        </button>
      </div>
    </div>
  );
};

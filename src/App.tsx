import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Star,
  Droplets,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  FrankiniCharacter,
  FriendCharacter,
  SchwozCharacter,
} from './components/Characters';
import { CinematicEnding } from './components/CinematicEnding';
import { MonitorBank } from './components/MonitorBank';
import { NumericKeypad } from './components/NumericKeypad';
import { WaterTank } from './components/WaterTank';
import {
  getLastSpokenText,
  initAudio,
  playSfx,
  setSoundEnabled,
  speak,
  stopSpeech,
} from './game/audio';
import {
  appendKeypadDigit,
  applyStepMove,
  clearKeypadDigits,
  confirmKeypadEntry,
  createInitialMissionState,
  createRoundState,
  formatSignedNumber,
  formatWalkPrompt,
  getActiveChallenge,
  getCurrentFriendId,
  hideAllDimmedMonitors,
  pickCinematicEnding,
  revealAllDimmedMonitors,
  revealDimmedMonitor,
  selectIlluminatedMonitor,
} from './game/engine';
import { FRIENDS, MissionState, StepDirection } from './game/types';

export default function App() {
  const [mission, setMission] = useState<MissionState>(() =>
    createInitialMissionState()
  );
  const [isVoiceLocked, setIsVoiceLocked] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [hintsVisible, setHintsVisible] = useState(false);
  const [stepAnimKey, setStepAnimKey] = useState(0);

  const hintsVisibleRef = useRef(hintsVisible);
  hintsVisibleRef.current = hintsVisible;

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Sync document.body.dataset.state for testability & Game Shell contract
  useEffect(() => {
    const bodyState =
      mission.phase === 'TITLE'
        ? 'title'
        : mission.phase === 'VICTORY' || mission.phase === 'DROWNED'
        ? 'gameover'
        : 'playing';
    document.body.dataset.state = bodyState;
  }, [mission.phase]);

  // Cleanup timers and speech on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      stopSpeech();
    };
  }, [clearAllTimers]);

  const startMission = useCallback(
    (preserveSeenCinematics = true) => {
      clearAllTimers();
      stopSpeech();
      initAudio();
      setIsVoiceLocked(false);

      const nextRound = createRoundState();
      const firstChallenge = nextRound.challenges[0];

      setMission((prev) => {
        const next = createInitialMissionState(
          preserveSeenCinematics ? prev.seenCinematics : []
        );
        return {
          ...next,
          phase: 'WALKING',
          round: nextRound,
        };
      });

      if (firstChallenge) {
        speak(formatWalkPrompt(firstChallenge));
      }
    },
    [clearAllTimers]
  );

  // Support ?autostart=1 and Enter/Space on title screen
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startMission(false);
    }
  }, [startMission]);

  useEffect(() => {
    if (mission.phase !== 'TITLE') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startMission(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mission.phase, startMission]);

  const retryCurrentFriend = useCallback(() => {
    clearAllTimers();
    stopSpeech();
    initAudio();
    setIsVoiceLocked(false);

    const nextRound = createRoundState();
    const firstChallenge = nextRound.challenges[0];

    setMission((prev) => ({
      ...prev,
      phase: 'WALKING',
      round: nextRound,
      schwozMood: 'idle',
      frankiniMood: 'idle',
    }));

    if (firstChallenge) {
      speak(formatWalkPrompt(firstChallenge));
    }
  }, [clearAllTimers]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleToggleHints = () => {
    const next = !hintsVisible;
    setHintsVisible(next);
    hintsVisibleRef.current = next;
    setMission((prev) => {
      if (prev.phase !== 'GUESSING') return prev;
      return {
        ...prev,
        round: next
          ? revealAllDimmedMonitors(prev.round)
          : hideAllDimmedMonitors(prev.round),
      };
    });
  };

  const handleRepeatVoice = () => {
    initAudio();
    const last = getLastSpokenText();
    if (last) {
      speak(last);
    } else if (mission.phase === 'GUESSING') {
      speak('Muy bien, ahora adivina la contraseña');
    } else if (mission.phase === 'WALKING') {
      const ch = getActiveChallenge(mission.round);
      if (ch) {
        speak(formatWalkPrompt(ch, mission.round.currentChallengeIndex === 0));
      }
    }
  };

  // ==================== WALKING PHASE: ARROW STEP HANDLER ====================
  const handleStepArrow = useCallback(
    (direction: StepDirection) => {
      if (mission.phase !== 'WALKING' || isVoiceLocked) return;

      const stepRes = applyStepMove(mission.round, direction);
      if (!stepRes) return;

      initAudio();
      playSfx('step');
      setIsVoiceLocked(true);
      setStepAnimKey((k) => k + 1);

      setMission((prev) => ({
        ...prev,
        round: stepRes.round,
        schwozMood: stepRes.completedChallenge ? 'happy' : 'walking',
      }));

      // Read ONLY the number (ignoring "+" and "-") while locking the arrow!
      speak(
        stepRes.spokenWord,
        () => {
          if (stepRes.completedChallenge) {
            playSfx('illuminate');
            setMission((prev) => ({ ...prev, schwozMood: 'happy' }));

            if (stepRes.allThreeIlluminated) {
              schedule(() => {
                setMission((prev) => {
                  const baseRound = {
                    ...prev.round,
                    activeStepOverlay: null,
                  };
                  return {
                    ...prev,
                    phase: 'GUESSING',
                    schwozMood: 'idle',
                    round: hintsVisibleRef.current
                      ? revealAllDimmedMonitors(baseRound)
                      : baseRound,
                  };
                });
                setIsVoiceLocked(false);
                speak('Muy bien, ahora adivina la contraseña');
              }, 850);
            } else {
              const nextChallenge = getActiveChallenge(stepRes.round);
              schedule(() => {
                setMission((prev) => ({
                  ...prev,
                  schwozMood: 'idle',
                  round: {
                    ...prev.round,
                    activeStepOverlay: null,
                  },
                }));
                setIsVoiceLocked(false);
                if (nextChallenge) {
                  speak(formatWalkPrompt(nextChallenge, false));
                }
              }, 750);
            }
          } else {
            setMission((prev) => ({ ...prev, schwozMood: 'idle' }));
            setIsVoiceLocked(false);
          }
        },
        { shortLockMs: 700 }
      );
    },
    [mission.phase, mission.round, isVoiceLocked, schedule]
  );

  // Keyboard arrow support during WALKING phase
  useEffect(() => {
    if (mission.phase !== 'WALKING') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepArrow(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepArrow(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mission.phase, handleStepArrow]);

  // ==================== GUESSING PHASE: MONITOR & KEYPAD HANDLERS ====================
  const handleMonitorClick = useCallback(
    (index: number) => {
      if (mission.phase !== 'GUESSING') return;
      const mon = mission.round.monitors[index];
      if (!mon) return;

      initAudio();

      if (mon.status === 'dimmed' && !mon.revealedDimmed) {
        playSfx('reveal');
        setMission((prev) => ({
          ...prev,
          round: revealDimmedMonitor(prev.round, index),
        }));
      } else if (mon.status === 'illuminated') {
        playSfx('keypad');
        setMission((prev) => ({
          ...prev,
          round: selectIlluminatedMonitor(prev.round, index),
        }));
      }
    },
    [mission.phase, mission.round.monitors]
  );

  const handleKeypadDigit = useCallback((digit: string) => {
    initAudio();
    playSfx('keypad');
    setMission((prev) => ({
      ...prev,
      round: appendKeypadDigit(prev.round, digit),
    }));
  }, []);

  const handleKeypadClear = useCallback(() => {
    initAudio();
    playSfx('keypad');
    setMission((prev) => ({
      ...prev,
      round: clearKeypadDigits(prev.round),
    }));
  }, []);

  const handleKeypadConfirm = useCallback(() => {
    if (mission.phase !== 'GUESSING') return;
    const result = confirmKeypadEntry(mission.round);
    if (result.outcome === 'empty') return;

    initAudio();

    if (result.outcome === 'wrong') {
      playSfx('frankini_laugh');
      setMission((prev) => ({
        ...prev,
        totalErrors: prev.totalErrors + 1,
        frankiniMood: 'laughing',
        round: result.round,
      }));
      schedule(() => {
        setMission((prev) => ({
          ...prev,
          frankiniMood: 'idle',
          round: { ...prev.round, wrongFlashMonitorIndex: null },
        }));
      }, 1100);
      return;
    }

    if (result.outcome === 'drowned') {
      playSfx('frankini_laugh');
      schedule(() => playSfx('bubbles'), 450);

      setMission((prev) => ({
        ...prev,
        phase: 'DROWNED',
        totalErrors: prev.totalErrors + 1,
        frankiniMood: 'laughing',
        round: result.round,
      }));
      return;
    }

    if (result.outcome === 'correct') {
      playSfx('celebrate');
      setMission((prev) => ({
        ...prev,
        schwozMood: 'happy',
        frankiniMood: 'angry',
        round: result.round,
      }));
      schedule(() => {
        setMission((prev) => ({
          ...prev,
          schwozMood: 'idle',
          frankiniMood: 'idle',
        }));
      }, 1100);
      return;
    }

    if (result.outcome === 'friend_saved') {
      const savedFriendId = getCurrentFriendId(mission);
      const savedFriendInfo =
        FRIENDS.find((f) => f.id === savedFriendId) ?? FRIENDS[0];
      const nextRescued = [...mission.rescuedFriends, savedFriendId];
      const allFourSaved = nextRescued.length >= FRIENDS.length;

      playSfx('celebrate');
      schedule(() => playSfx('tank_open'), 240);
      speak(`Muy bien, has salvado a ${savedFriendInfo.name}`);

      setMission((prev) => ({
        ...prev,
        phase: 'FRIEND_ESCAPING',
        rescuedFriends: nextRescued,
        schwozMood: 'happy',
        frankiniMood: 'angry',
        round: result.round,
      }));

      // Let the voice finish announcing the rescue and the friend sprint off-screen
      schedule(() => {
        if (allFourSaved) {
          setMission((prev) => {
            const { sequence, nextSeen } = pickCinematicEnding(prev.seenCinematics);
            return {
              ...prev,
              phase: 'CINEMATIC',
              cinematic: sequence,
              seenCinematics: nextSeen,
              schwozMood: 'idle',
              frankiniMood: 'idle',
            };
          });
        } else {
          const nextRound = createRoundState();
          const firstChallenge = nextRound.challenges[0];
          setMission((prev) => ({
            ...prev,
            phase: 'WALKING',
            currentFriendCursor: prev.currentFriendCursor + 1,
            round: nextRound,
            schwozMood: 'idle',
            frankiniMood: 'idle',
          }));
          if (firstChallenge) {
            speak(formatWalkPrompt(firstChallenge));
          }
        }
      }, 2600);
    }
  }, [mission, schedule]);

  const handleCinematicComplete = useCallback(() => {
    stopSpeech();
    playSfx('victory');
    setMission((prev) => ({
      ...prev,
      phase: 'VICTORY',
    }));
  }, []);

  // Derived UI state
  const currentFriendId = getCurrentFriendId(mission);
  const currentFriendInfo =
    FRIENDS.find((f) => f.id === currentFriendId) ?? FRIENDS[0];
  const activeChallenge = getActiveChallenge(mission.round);
  const selectedMonitor =
    mission.round.selectedMonitorIndex !== null
      ? mission.round.monitors[mission.round.selectedMonitorIndex]
      : null;

  // ==================== RENDER: TITLE SCREEN ====================
  if (mission.phase === 'TITLE') {
    return (
      <main className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 bg-[radial-gradient(ellipse_at_top,#1e3a6d_0%,#0e172e_60%,#070c18_100%)] overflow-hidden">
        {/* Subtle lab steel grid backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        {/* Custom Inline SVG Emblem Title Lockup */}
        <header className="relative z-10 flex flex-col items-center text-center mt-2">
          <svg
            viewBox="0 0 680 128"
            className="w-[340px] sm:w-[540px] md:w-[640px] h-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
            role="img"
            aria-label="Rescate en la Mancueva"
          >
            <defs>
              <linearGradient id="plaqueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <rect
              x="14"
              y="10"
              width="652"
              height="108"
              rx="28"
              fill="url(#plaqueGrad)"
              stroke="#38bdf8"
              strokeWidth="5"
            />
            {/* Corner steel rivets */}
            <circle cx="38" cy="34" r="6" fill="#64748b" />
            <circle cx="642" cy="34" r="6" fill="#64748b" />
            <circle cx="38" cy="94" r="6" fill="#64748b" />
            <circle cx="642" cy="94" r="6" fill="#64748b" />
            <text
              x="340"
              y="76"
              textAnchor="middle"
              fill="url(#goldText)"
              stroke="#0f172a"
              strokeWidth="8"
              paintOrder="stroke fill"
              fontFamily="Fredoka, Nunito, sans-serif"
              fontSize="50"
              fontWeight="700"
            >
              Rescate en la Mancueva
            </text>
          </svg>
          <p className="mt-2 max-w-xl text-base sm:text-lg font-bold text-sky-100/90">
            Ayuda a Schwoz a descifrar las 4 contraseñas y liberar a sus colegas de las garras de Frankini
          </p>
        </header>

        {/* Hero Cast Showcase: Schwoz vs Frankini + the 4 Friends (no name labels) */}
        <section className="relative z-10 w-full max-w-5xl flex flex-col items-center gap-6 my-2">
          <div className="flex items-end justify-center gap-3 sm:gap-6 w-full">
            <div className="w-24 h-28 sm:w-32 sm:h-36">
              <SchwozCharacter pose="happy" />
            </div>

            {FRIENDS.map((f) => (
              <div key={f.id} className="w-20 h-24 sm:w-24 sm:h-32">
                <FriendCharacter friendId={f.id} mood="running" />
              </div>
            ))}

            <div className="w-24 h-28 sm:w-32 sm:h-36">
              <FrankiniCharacter pose="laughing" />
            </div>
          </div>

          {/* Primary Start CTA */}
          <button
            type="button"
            data-start="true"
            onClick={() => startMission(true)}
            className="mt-2 px-10 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-1 text-slate-950 font-display text-2xl sm:text-3xl font-bold border-4 border-emerald-200 shadow-[0_8px_0_#15803d,0_16px_30px_rgba(0,0,0,0.45)] transition-all cursor-pointer"
          >
            ¡A RESCATAR!
          </button>
        </section>

        <div className="h-4" />
      </main>
    );
  }

  // ==================== RENDER: CINEMATIC ENDING ====================
  if (mission.phase === 'CINEMATIC' && mission.cinematic) {
    return (
      <CinematicEnding
        sequence={mission.cinematic}
        onComplete={handleCinematicComplete}
      />
    );
  }

  // ==================== RENDER: MAIN GAME SHELL ====================
  return (
    <main
      className="relative w-full h-full flex flex-col justify-between bg-[radial-gradient(ellipse_at_top,#1b2b52_0%,#0f182e_60%,#090e1d_100%)] overflow-hidden"
      data-phase={mission.phase}
    >
      {/* Subtle lab wall grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* ==================== TOP COMPACT HUD: ONLY 4 STARS + UTILITY ICONS ==================== */}
      <header className="relative z-20 w-full px-3 sm:px-5 pt-3 pb-1.5 flex items-center justify-between gap-3">
        <div className="w-44 hidden sm:block" aria-hidden="true" />

        {/* Center: 4 Stars (fills 1 star per rescued character, no text) */}
        <div
          className="flex items-center justify-center gap-3 sm:gap-4"
          aria-label={`Estrellas conseguidas: ${mission.rescuedFriends.length} de 4`}
          data-testid="rescue-stars"
          data-rescued-count={mission.rescuedFriends.length}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < mission.rescuedFriends.length;
            return (
              <Star
                key={idx}
                className={`w-9 h-9 sm:w-11 sm:h-11 transition-all duration-300 ${
                  filled
                    ? 'text-amber-300 fill-amber-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.85)] scale-110'
                    : 'text-slate-600 fill-slate-900/60'
                }`}
                strokeWidth={2.2}
              />
            );
          })}
        </div>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleHints();
            }}
            aria-label={hintsVisible ? 'Pistas visibles' : 'Pistas ocultas'}
            aria-pressed={hintsVisible}
            title={hintsVisible ? 'Pistas visibles' : 'Pistas ocultas'}
            data-testid="toggle-hints"
            data-hints-visible={hintsVisible ? 'true' : 'false'}
            className={`w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border flex items-center justify-center cursor-pointer transition-colors ${
              hintsVisible
                ? 'border-emerald-400/80 text-emerald-300'
                : 'border-slate-600 text-slate-400'
            }`}
          >
            {hintsVisible ? (
              <Eye className="w-5 h-5" />
            ) : (
              <EyeOff className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              handleRepeatVoice();
            }}
            aria-label="Repetir voz"
            title="Repetir voz"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-sky-300 cursor-pointer transition-colors"
          >
            <Volume2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleSound();
            }}
            aria-label={soundOn ? 'Silenciar sonido' : 'Activar sonido'}
            title={soundOn ? 'Silenciar sonido' : 'Activar sonido'}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-amber-300 cursor-pointer transition-colors"
          >
            {soundOn ? (
              <Music className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              startMission(true);
            }}
            aria-label="Reiniciar misión"
            title="Reiniciar misión"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-200 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ==================== UPPER STAGE: FRANKINI + WATER TANK ==================== */}
      <section className="relative z-10 w-full max-w-[1320px] mx-auto px-4 flex items-end justify-between gap-4 flex-1 min-h-0 max-h-[275px]">
        {/* Diegetic Water Conduit Pipe connecting Frankini's valve to the Water Tank */}
        <div className="pointer-events-none hidden lg:block absolute left-56 right-64 bottom-12 h-3 rounded-full bg-gradient-to-b from-slate-600 via-slate-700 to-slate-800 border border-slate-500/50 z-0 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              mission.frankiniMood === 'laughing'
                ? 'w-full bg-cyan-400/80 shadow-[0_0_12px_#22d3ee]'
                : 'w-0 bg-cyan-400/0'
            }`}
          />
        </div>

        {/* Left: Frankini at his Villain Water-Valve Console (no name or speech bubbles) */}
        <div className="relative z-10 flex items-end gap-3 h-full pb-1">
          <div className="relative flex flex-col items-center">
            <div
              className={`w-32 sm:w-40 h-44 sm:h-52 ${
                mission.frankiniMood === 'laughing'
                  ? 'animate-frankini-laugh'
                  : mission.frankiniMood === 'angry'
                  ? 'animate-frankini-angry'
                  : ''
              }`}
              data-testid="frankini-actor"
              data-mood={mission.frankiniMood}
            >
              <FrankiniCharacter pose={mission.frankiniMood} />
            </div>
          </div>

          {/* Diegetic Water Valve Prop next to Frankini */}
          <div className="hidden lg:flex flex-col items-center justify-end pb-5 text-slate-400">
            <div className="w-16 h-24 rounded-xl bg-slate-800/95 border-2 border-slate-600 flex flex-col items-center justify-between p-2 shadow-lg">
              <Droplets
                className={`w-6 h-6 ${
                  mission.frankiniMood === 'laughing'
                    ? 'text-cyan-400 animate-bounce'
                    : 'text-slate-500'
                }`}
              />
              <div
                className={`w-2 h-10 rounded-full origin-bottom transition-transform duration-300 ${
                  mission.frankiniMood === 'laughing'
                    ? 'bg-rose-500 rotate-45'
                    : 'bg-amber-400 -rotate-12'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Right: Airtight Transparent Water Tank with Current Friend */}
        <div className="h-full flex items-end pr-2 sm:pr-4">
          <WaterTank
            friendId={currentFriendId}
            waterErrors={mission.round.waterErrors}
            isEscaping={mission.phase === 'FRIEND_ESCAPING'}
            isDrowned={mission.phase === 'DROWNED'}
          />
        </div>
      </section>

      {/* ==================== MIDDLE STAGE: SCHWOZ + 13 MONITORS ==================== */}
      <section className="relative z-20 w-full my-1">
        <MonitorBank
          monitors={mission.round.monitors}
          schwozIndex={mission.round.schwozIndex}
          schwozMood={mission.schwozMood}
          phase={mission.phase}
          selectedMonitorIndex={mission.round.selectedMonitorIndex}
          activeStepOverlay={mission.round.activeStepOverlay}
          wrongFlashMonitorIndex={mission.round.wrongFlashMonitorIndex}
          stepAnimationKey={stepAnimKey}
          onMonitorClick={handleMonitorClick}
        />
      </section>

      {/* ==================== BOTTOM ACTION DECK: ARROWS OR NUMERIC KEYPAD ==================== */}
      <section className="relative z-20 w-full px-3 sm:px-5 pb-3 pt-1 min-h-[104px] flex items-center justify-center">
        {mission.phase === 'WALKING' && activeChallenge && (
          <div
            className="flex items-center justify-center gap-8 sm:gap-14"
            data-testid="step-arrows-deck"
          >
            {/* Backward Arrow (icon-only + plain white step number) */}
            {(() => {
              const isTargetBackward = activeChallenge.direction === -1;
              const isDisabled = !isTargetBackward || isVoiceLocked;
              const badgeText = isTargetBackward
                ? formatSignedNumber(-1, activeChallenge.steps)
                : null;
              return (
                <div className="flex items-center gap-4">
                  {badgeText && (
                    <span
                      data-testid="step-target-badge"
                      className={`font-display text-4xl sm:text-5xl font-bold text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.7)] transition-opacity ${
                        isVoiceLocked ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      {badgeText}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStepArrow(-1)}
                    disabled={isDisabled}
                    aria-label={
                      badgeText
                        ? `Retroceder ${activeChallenge.steps} pasos (${badgeText})`
                        : 'Retroceder'
                    }
                    data-testid="arrow-back"
                    className={`h-16 sm:h-20 w-24 sm:w-28 rounded-2xl border-4 flex items-center justify-center transition-all ${
                      !isTargetBackward
                        ? 'bg-emerald-900/40 border-emerald-700/50 text-emerald-300/40 opacity-40 cursor-not-allowed'
                        : isVoiceLocked
                        ? 'bg-emerald-500/35 border-emerald-300/35 text-emerald-100/50 opacity-45 grayscale cursor-not-allowed'
                        : 'bg-emerald-400 hover:bg-emerald-300 active:translate-y-1 border-white text-slate-950 shadow-[0_7px_0_#15803d,0_12px_24px_rgba(0,0,0,0.4)] cursor-pointer'
                    }`}
                  >
                    <ArrowLeft className="w-10 h-10 sm:w-11 sm:h-11 stroke-[3.2]" />
                  </button>
                </div>
              );
            })()}

            {/* Forward Arrow (icon-only + plain white step number) */}
            {(() => {
              const isTargetForward = activeChallenge.direction === 1;
              const isDisabled = !isTargetForward || isVoiceLocked;
              const badgeText = isTargetForward
                ? formatSignedNumber(1, activeChallenge.steps)
                : null;
              return (
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleStepArrow(1)}
                    disabled={isDisabled}
                    aria-label={
                      badgeText
                        ? `Avanzar ${activeChallenge.steps} pasos (${badgeText})`
                        : 'Avanzar'
                    }
                    data-testid="arrow-forward"
                    className={`h-16 sm:h-20 w-24 sm:w-28 rounded-2xl border-4 flex items-center justify-center transition-all ${
                      !isTargetForward
                        ? 'bg-emerald-900/40 border-emerald-700/50 text-emerald-300/40 opacity-40 cursor-not-allowed'
                        : isVoiceLocked
                        ? 'bg-emerald-500/35 border-emerald-300/35 text-emerald-100/50 opacity-45 grayscale cursor-not-allowed'
                        : 'bg-emerald-400 hover:bg-emerald-300 active:translate-y-1 border-white text-slate-950 shadow-[0_7px_0_#15803d,0_12px_24px_rgba(0,0,0,0.4)] cursor-pointer'
                    }`}
                  >
                    <ArrowRight className="w-10 h-10 sm:w-11 sm:h-11 stroke-[3.2]" />
                  </button>
                  {badgeText && (
                    <span
                      data-testid="step-target-badge"
                      className={`font-display text-4xl sm:text-5xl font-bold text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.7)] transition-opacity ${
                        isVoiceLocked ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      {badgeText}
                    </span>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {mission.phase === 'GUESSING' && selectedMonitor && (
          <NumericKeypad
            enteredDigits={selectedMonitor.enteredDigits}
            onDigit={handleKeypadDigit}
            onClearAll={handleKeypadClear}
            onConfirm={handleKeypadConfirm}
          />
        )}
      </section>

      {/* ==================== MODAL: TANK FLOODED (ONLY "Reintentar rescate") ==================== */}
      {mission.phase === 'DROWNED' && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drowned-title"
          data-testid="drowned-modal"
        >
          <div className="w-full max-w-md bg-slate-900 border-4 border-cyan-400 rounded-3xl p-6 text-center shadow-2xl flex flex-col items-center gap-4">
            <div className="w-28 h-32">
              <FriendCharacter friendId={currentFriendId} mood="drowning" />
            </div>
            <h2
              id="drowned-title"
              className="font-display text-3xl font-bold text-cyan-300"
            >
              ¡Tanque lleno!
            </h2>
            <p className="text-slate-200 font-semibold text-base">
              El agua cubrió a <strong>{currentFriendInfo.name}</strong>. ¡Vacía el tanque e inténtalo de nuevo!
            </p>
            <div className="flex items-center justify-center mt-1">
              <button
                type="button"
                data-start="true"
                onClick={retryCurrentFriend}
                className="px-7 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-xl border-2 border-white shadow-[0_5px_0_#0e7490] cursor-pointer whitespace-nowrap"
              >
                Reintentar rescate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: VICTORY (NO STAT COUNTS) ==================== */}
      {mission.phase === 'VICTORY' && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
          data-testid="victory-modal"
        >
          <div className="w-full max-w-xl bg-slate-900 border-4 border-amber-300 rounded-3xl p-6 sm:p-8 text-center shadow-2xl flex flex-col items-center gap-5">
            <div className="flex items-end justify-center gap-2 sm:gap-4">
              <div className="w-20 h-24">
                <SchwozCharacter pose="happy" />
              </div>
              {FRIENDS.map((f) => (
                <div key={f.id} className="w-16 h-20 sm:w-20 sm:h-24">
                  <FriendCharacter friendId={f.id} mood="running" />
                </div>
              ))}
            </div>

            <h2
              id="victory-title"
              className="font-display text-3xl sm:text-4xl font-bold text-amber-300"
            >
              ¡Misión Cumplida!
            </h2>
            <p className="text-slate-200 font-semibold text-base sm:text-lg">
              Has salvado a Capitán Man, Henry Danger, Charlotte y Jasper y has vencido a Frankini.
            </p>

            <button
              type="button"
              data-start="true"
              onClick={() => startMission(true)}
              className="px-9 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-slate-950 font-display font-bold text-2xl border-4 border-emerald-200 shadow-[0_6px_0_#15803d] cursor-pointer whitespace-nowrap"
            >
              Jugar otra vez
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

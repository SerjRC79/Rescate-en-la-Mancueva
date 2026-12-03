import {
  CinematicSequence,
  FRIENDS,
  FriendId,
  MissionState,
  MonitorState,
  RoundState,
  StepChallenge,
  StepDirection,
} from './types';

export const MONITOR_COUNT = 13;
export const CENTER_MONITOR_INDEX = 6; // Monitor #7 (1-indexed)
export const MAX_WATER_ERRORS = 3;
export const ILLUMINATED_TARGETS_COUNT = 3;

export type Rng = () => number;

function randomInt(min: number, max: number, rng: Rng): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a center number for Monitor #7 such that every monitor from #1 to #13
 * stays strictly within [0, 99] (max 2 digits, no negative numbers).
 */
export function generateCenterNumber(rng: Rng = Math.random): number {
  // Monitor #1 is centerNumber - 6, Monitor #13 is centerNumber + 6
  return randomInt(6, 93, rng);
}

/**
 * Builds the 13 monitors with Monitor #7 (index 6) visible as the anchor
 * and all other 12 monitors dimmed.
 */
export function createMonitors(centerNumber: number): MonitorState[] {
  return Array.from({ length: MONITOR_COUNT }, (_, index) => ({
    index,
    value: centerNumber + (index - CENTER_MONITOR_INDEX),
    status: index === CENTER_MONITOR_INDEX ? 'center' : 'dimmed',
    revealedDimmed: false,
    enteredDigits: '',
  }));
}

/**
 * Generates sequential step challenges keeping the SAME step count and
 * the SAME direction starting from Monitor #7 (index 6).
 * - Steps 1 or 2 illuminate 3 monitors.
 * - Steps 3 illuminates 2 monitors (excursion 6, staying strictly within [0..12]).
 */
export function generateStepChallenges(rng: Rng = Math.random): StepChallenge[] {
  const direction: StepDirection = rng() < 0.5 ? 1 : -1;
  const stepOptions: readonly (1 | 2 | 3)[] = [1, 2, 3];
  const steps = stepOptions[Math.floor(rng() * stepOptions.length)];
  const targetCount = steps === 3 ? 2 : ILLUMINATED_TARGETS_COUNT;

  return Array.from({ length: targetCount }, (_, i) => {
    const multiplier = i + 1;
    return {
      direction,
      steps,
      targetIndex: CENTER_MONITOR_INDEX + direction * steps * multiplier,
    };
  });
}

export function createRoundState(rng: Rng = Math.random): RoundState {
  const centerNumber = generateCenterNumber(rng);
  return {
    centerNumber,
    monitors: createMonitors(centerNumber),
    schwozIndex: CENTER_MONITOR_INDEX,
    challenges: generateStepChallenges(rng),
    currentChallengeIndex: 0,
    stepsTakenInChallenge: 0,
    selectedMonitorIndex: null,
    waterErrors: 0,
    activeStepOverlay: null,
    wrongFlashMonitorIndex: null,
  };
}

export function createInitialMissionState(
  seenCinematics: CinematicSequence[] = [],
  rng: Rng = Math.random
): MissionState {
  const friendOrder = shuffleArray(
    FRIENDS.map((f) => f.id),
    rng
  );

  return {
    phase: 'TITLE',
    friendOrder,
    currentFriendCursor: 0,
    rescuedFriends: [],
    totalErrors: 0,
    round: createRoundState(rng),
    cinematic: null,
    seenCinematics,
    schwozMood: 'idle',
    frankiniMood: 'idle',
  };
}

export function getCurrentFriendId(state: MissionState): FriendId {
  return state.friendOrder[Math.min(state.currentFriendCursor, state.friendOrder.length - 1)];
}

export function getActiveChallenge(round: RoundState): StepChallenge | null {
  if (round.currentChallengeIndex >= round.challenges.length) {
    return null;
  }
  return round.challenges[round.currentChallengeIndex];
}

export function formatSignedNumber(direction: StepDirection, count: number): string {
  return direction === 1 ? `+${count}` : `-${count}`;
}

function getSpanishTimesPhrase(steps: number): string {
  switch (steps) {
    case 1:
      return 'una vez';
    case 2:
      return 'dos veces';
    case 3:
      return 'tres veces';
    default:
      return `${steps} veces`;
  }
}

export function formatWalkPrompt(
  challenge: Pick<StepChallenge, 'direction' | 'steps'>,
  isFirstInRound = true
): string {
  const times = getSpanishTimesPhrase(challenge.steps);
  if (!isFirstInRound) {
    return `Salta ${times}`;
  }
  const dirWord = challenge.direction === 1 ? 'delante' : 'atrás';
  return `Salta hacia ${dirWord} ${times}`;
}

export function getSpanishStepWord(stepNumber: number): string {
  switch (stepNumber) {
    case 1:
      return 'uno';
    case 2:
      return 'dos';
    case 3:
      return 'tres';
    default:
      return String(stepNumber);
  }
}

export interface StepResult {
  round: RoundState;
  stepLabel: string;
  spokenWord: string;
  completedChallenge: boolean;
  allThreeIlluminated: boolean;
}

/**
 * Applies a single arrow click during the WALKING phase.
 * Only accepts clicks matching the active challenge's direction.
 */
export function applyStepMove(
  round: RoundState,
  direction: StepDirection
): StepResult | null {
  const challenge = getActiveChallenge(round);
  if (!challenge) return null;
  if (challenge.direction !== direction) return null;
  if (round.stepsTakenInChallenge >= challenge.steps) return null;

  const nextPos = round.schwozIndex + direction;
  if (nextPos < 0 || nextPos >= MONITOR_COUNT) return null;

  const nextStepsTaken = round.stepsTakenInChallenge + 1;
  const stepLabel = formatSignedNumber(direction, nextStepsTaken);
  const spokenWord = getSpanishStepWord(nextStepsTaken);
  const completedChallenge = nextStepsTaken === challenge.steps;

  const updatedMonitors = round.monitors.map((m) => {
    if (completedChallenge && m.index === nextPos) {
      return { ...m, status: 'illuminated' as const };
    }
    return m;
  });

  const nextChallengeIndex = completedChallenge
    ? round.currentChallengeIndex + 1
    : round.currentChallengeIndex;

  const allThreeIlluminated =
    completedChallenge && nextChallengeIndex >= round.challenges.length;

  return {
    round: {
      ...round,
      monitors: updatedMonitors,
      schwozIndex: nextPos,
      currentChallengeIndex: nextChallengeIndex,
      stepsTakenInChallenge: completedChallenge ? 0 : nextStepsTaken,
      activeStepOverlay: {
        monitorIndex: nextPos,
        label: stepLabel,
        spokenNumber: nextStepsTaken,
      },
    },
    stepLabel,
    spokenWord,
    completedChallenge,
    allThreeIlluminated,
  };
}

/**
 * Reveals a dimmed monitor's number so the child can orient themselves on the number line.
 * Dimmed monitor remains visually dimmed.
 */
export function revealDimmedMonitor(
  round: RoundState,
  monitorIndex: number
): RoundState {
  const target = round.monitors[monitorIndex];
  if (!target || target.status !== 'dimmed' || target.revealedDimmed) {
    return round;
  }

  return {
    ...round,
    monitors: round.monitors.map((m) =>
      m.index === monitorIndex ? { ...m, revealedDimmed: true } : m
    ),
  };
}

/**
 * Reveals all dimmed monitors at once (used in "pistas visibles" mode once all 3 targets are illuminated).
 */
export function revealAllDimmedMonitors(round: RoundState): RoundState {
  return {
    ...round,
    monitors: round.monitors.map((m) =>
      m.status === 'dimmed' ? { ...m, revealedDimmed: true } : m
    ),
  };
}

/**
 * Hides all dimmed monitors again (used when switching back to "pistas ocultas" mode).
 */
export function hideAllDimmedMonitors(round: RoundState): RoundState {
  return {
    ...round,
    monitors: round.monitors.map((m) =>
      m.status === 'dimmed' ? { ...m, revealedDimmed: false } : m
    ),
  };
}

/**
 * Selects an illuminated monitor to open the numeric keypad.
 */
export function selectIlluminatedMonitor(
  round: RoundState,
  monitorIndex: number
): RoundState {
  const target = round.monitors[monitorIndex];
  if (!target || target.status !== 'illuminated') {
    return round;
  }

  return {
    ...round,
    selectedMonitorIndex: monitorIndex,
    wrongFlashMonitorIndex: null,
  };
}

/**
 * Appends a single digit (0-9) to the currently selected illuminated monitor.
 * Maximum of 2 digits allowed.
 */
export function appendKeypadDigit(round: RoundState, digit: string): RoundState {
  if (round.selectedMonitorIndex === null) return round;
  if (!/^[0-9]$/.test(digit)) return round;

  const monitor = round.monitors[round.selectedMonitorIndex];
  if (!monitor || monitor.status !== 'illuminated') return round;
  if (monitor.enteredDigits.length >= 2) return round;

  return {
    ...round,
    wrongFlashMonitorIndex: null,
    monitors: round.monitors.map((m) =>
      m.index === round.selectedMonitorIndex
        ? { ...m, enteredDigits: m.enteredDigits + digit }
        : m
    ),
  };
}

/**
 * Clears ALL entered digits from the currently selected illuminated monitor.
 */
export function clearKeypadDigits(round: RoundState): RoundState {
  if (round.selectedMonitorIndex === null) return round;

  return {
    ...round,
    wrongFlashMonitorIndex: null,
    monitors: round.monitors.map((m) =>
      m.index === round.selectedMonitorIndex ? { ...m, enteredDigits: '' } : m
    ),
  };
}

export interface ConfirmResult {
  round: RoundState;
  outcome: 'empty' | 'correct' | 'wrong' | 'friend_saved' | 'drowned';
}

/**
 * Validates the entered digits on the selected illuminated monitor.
 */
export function confirmKeypadEntry(round: RoundState): ConfirmResult {
  if (round.selectedMonitorIndex === null) {
    return { round, outcome: 'empty' };
  }

  const monitor = round.monitors[round.selectedMonitorIndex];
  if (!monitor || monitor.status !== 'illuminated' || monitor.enteredDigits.length === 0) {
    return { round, outcome: 'empty' };
  }

  const parsed = parseInt(monitor.enteredDigits, 10);

  if (parsed === monitor.value) {
    const updatedMonitors = round.monitors.map((m) =>
      m.index === monitor.index
        ? { ...m, status: 'solved' as const, enteredDigits: String(m.value) }
        : m
    );

    const remainingIlluminated = updatedMonitors.filter(
      (m) => m.status === 'illuminated'
    );
    const friendSaved = remainingIlluminated.length === 0;

    return {
      round: {
        ...round,
        monitors: updatedMonitors,
        selectedMonitorIndex: null,
        wrongFlashMonitorIndex: null,
      },
      outcome: friendSaved ? 'friend_saved' : 'correct',
    };
  }

  // Wrong answer -> water rises!
  const nextErrors = Math.min(MAX_WATER_ERRORS, round.waterErrors + 1);
  const drowned = nextErrors >= MAX_WATER_ERRORS;

  const updatedMonitors = round.monitors.map((m) =>
    m.index === monitor.index ? { ...m, enteredDigits: '' } : m
  );

  return {
    round: {
      ...round,
      monitors: updatedMonitors,
      waterErrors: nextErrors,
      selectedMonitorIndex: drowned ? null : round.selectedMonitorIndex,
      wrongFlashMonitorIndex: monitor.index,
    },
    outcome: drowned ? 'drowned' : 'wrong',
  };
}

/**
 * Picks one of the 3 cinematic endings (A, B, C) at random without repeating
 * until all 3 have been seen.
 */
export function pickCinematicEnding(
  seen: CinematicSequence[],
  rng: Rng = Math.random
): { sequence: CinematicSequence; nextSeen: CinematicSequence[] } {
  const all: CinematicSequence[] = ['A', 'B', 'C'];
  let available = all.filter((seq) => !seen.includes(seq));
  let baseSeen = [...seen];
  if (available.length === 0) {
    available = all;
    baseSeen = [];
  }
  const sequence = available[Math.floor(rng() * available.length)];
  return { sequence, nextSeen: [...baseSeen, sequence] };
}

/**
 * Computes tank water percentage (0..100) from error count (0..3).
 */
export function getWaterFillPercent(waterErrors: number): number {
  switch (waterErrors) {
    case 0:
      return 8;
    case 1:
      return 40;
    case 2:
      return 72;
    default:
      return 100;
  }
}

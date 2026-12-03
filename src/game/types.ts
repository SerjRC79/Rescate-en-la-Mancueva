export type FriendId = 'capitan-man' | 'henry-danger' | 'charlotte' | 'jasper';

export type CharacterId = FriendId | 'schwoz' | 'frankini';

export interface FriendInfo {
  id: FriendId;
  name: string;
  accentColor: string;
  badgeColor: string;
}

export const FRIENDS: FriendInfo[] = [
  { id: 'capitan-man', name: 'Capitán Man', accentColor: '#ef4444', badgeColor: '#1d4ed8' },
  { id: 'henry-danger', name: 'Henry Danger', accentColor: '#dc2626', badgeColor: '#94a3b8' },
  { id: 'charlotte', name: 'Charlotte', accentColor: '#eab308', badgeColor: '#ca8a04' },
  { id: 'jasper', name: 'Jasper', accentColor: '#f97316', badgeColor: '#0284c7' },
];

export type StepDirection = 1 | -1;

export interface StepChallenge {
  direction: StepDirection; // +1 forward, -1 backward
  steps: 1 | 2 | 3;
  targetIndex: number;
}

export type MonitorStatus = 'center' | 'dimmed' | 'illuminated' | 'solved';

export interface MonitorState {
  index: number; // 0..12 (display #1..#13, center is index 6 -> #7)
  value: number; // 0..99
  status: MonitorStatus;
  revealedDimmed: boolean; // true when child tapped a dimmed monitor to orient themselves
  enteredDigits: string; // max 2 digits while illuminated
}

export type GamePhase =
  | 'TITLE'
  | 'WALKING' // Schwoz stepping to illuminate 3 monitors
  | 'GUESSING' // Child revealing dimmed monitors & entering 3 illuminated passwords
  | 'FRIEND_ESCAPING' // Tank opens & rescued friend runs off screen
  | 'DROWNED' // 3 errors reached, tank full, bubbles sound
  | 'CINEMATIC' // All 4 friends saved -> random sequence A, B, or C
  | 'VICTORY'; // Mission complete summary screen

export type CinematicSequence = 'A' | 'B' | 'C';

export type SchwozMood = 'idle' | 'happy' | 'walking';
export type FrankiniMood = 'idle' | 'laughing' | 'angry';

export interface ActiveStepOverlay {
  monitorIndex: number;
  label: string; // "+1", "+2", "+3", "-1", "-2", "-3"
  spokenNumber: number; // 1, 2, or 3
}

export interface RoundState {
  centerNumber: number;
  monitors: MonitorState[];
  schwozIndex: number;
  challenges: StepChallenge[];
  currentChallengeIndex: number; // 0, 1, or 2
  stepsTakenInChallenge: number; // 0..challenge.steps
  selectedMonitorIndex: number | null;
  waterErrors: number; // 0..3
  activeStepOverlay: ActiveStepOverlay | null;
  wrongFlashMonitorIndex: number | null;
}

export interface MissionState {
  phase: GamePhase;
  friendOrder: FriendId[];
  currentFriendCursor: number; // 0..3
  rescuedFriends: FriendId[];
  totalErrors: number;
  round: RoundState;
  cinematic: CinematicSequence | null;
  seenCinematics: CinematicSequence[];
  schwozMood: SchwozMood;
  frankiniMood: FrankiniMood;
}

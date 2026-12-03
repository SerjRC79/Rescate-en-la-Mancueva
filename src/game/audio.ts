/**
 * Audio & Spanish Speech Synthesis Engine
 * Uses the exact same es-ES speech voice settings as the reference HTML
 * (lang: 'es-ES', rate: 0.94, pitch: 1.08) + procedural Web Audio API sound effects.
 */

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let lastSpokenText = '';

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function getLastSpokenText(): string {
  return lastSpokenText;
}

export function initAudio(): void {
  if (typeof window === 'undefined') return;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

/**
 * Exact Spanish voice configuration matching the reference HTML code.
 * Fires onEndCallback reliably even if the browser/headless engine doesn't fire onend.
 */
export function speak(
  text: string,
  onEndCallback?: () => void,
  options?: { shortLockMs?: number }
): void {
  lastSpokenText = text;
  const fallbackMs = options?.shortLockMs ?? Math.max(900, Math.min(3500, text.length * 72));

  if (
    !soundEnabled ||
    typeof window === 'undefined' ||
    !('speechSynthesis' in window)
  ) {
    if (onEndCallback) {
      window.setTimeout(onEndCallback, options?.shortLockMs ?? 650);
    }
    return;
  }

  let finished = false;
  let safetyTimer: number | null = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (onEndCallback) onEndCallback();
  };

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.94;
    utterance.pitch = 1.08;

    const voices = window.speechSynthesis.getVoices();
    const esVoice =
      voices.find((v) => v.lang.startsWith('es-ES')) ||
      voices.find((v) => v.lang.startsWith('es'));
    if (esVoice) {
      utterance.voice = esVoice;
    }

    if (onEndCallback) {
      utterance.onend = finish;
      utterance.onerror = finish;
      // Safety timer guarantees arrows never get stuck in headless/silent browsers
      safetyTimer = window.setTimeout(finish, fallbackMs);
    }

    window.speechSynthesis.speak(utterance);

    // If headless browser has zero voices and never triggers onstart/onend, ensure timely unlock
    if (onEndCallback && voices.length === 0) {
      if (safetyTimer !== null) window.clearTimeout(safetyTimer);
      safetyTimer = window.setTimeout(finish, options?.shortLockMs ?? 750);
    }
  } catch {
    if (onEndCallback) {
      window.setTimeout(finish, options?.shortLockMs ?? 650);
    }
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export type SoundEffectType =
  | 'step'
  | 'illuminate'
  | 'celebrate'
  | 'keypad'
  | 'reveal'
  | 'frankini_laugh'
  | 'frankini_angry'
  | 'bubbles'
  | 'tank_open'
  | 'schwoz_giggle'
  | 'ray_zap'
  | 'rat_squeak'
  | 'cash_bribe'
  | 'heavy_metal'
  | 'victory';

export function playSfx(type: SoundEffectType): void {
  if (!soundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  const ctx = audioCtx;
  const now = ctx.currentTime;

  switch (type) {
    case 'step': {
      // Snappy laboratory footstep pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      break;
    }

    case 'illuminate': {
      // Brief bright success chime when monitor lights up
      const notes = [587.33, 880, 1174.66];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
      break;
    }

    case 'celebrate': {
      // Joyful celebratory fanfare chime when guessing a monitor number correctly
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
      break;
    }

    case 'keypad': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.05);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      break;
    }

    case 'reveal': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      break;
    }

    case 'frankini_laugh': {
      // Playful cartoon villain "Bwa-ha-ha-ha!" descending staccato laugh
      const haNotes = [560, 490, 440, 380, 330];
      haNotes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.13;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 1.12, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.84, t + 0.1);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
      break;
    }

    case 'frankini_angry': {
      // Grumpy villain complaint ("Grrrr-aaargh!") + upbeat mini confirmation ping
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(784, now);
      ping.frequency.exponentialRampToValueAtTime(1046.5, now + 0.12);
      pingGain.gain.setValueAtTime(0.18, now);
      pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.19);

      // Frankini complaint groan right after
      const groan = ctx.createOscillator();
      const groanGain = ctx.createGain();
      groan.type = 'sawtooth';
      groan.frequency.setValueAtTime(240, now + 0.16);
      groan.frequency.linearRampToValueAtTime(170, now + 0.34);
      groan.frequency.linearRampToValueAtTime(205, now + 0.48);
      groan.frequency.linearRampToValueAtTime(125, now + 0.65);
      groanGain.gain.setValueAtTime(0.14, now + 0.16);
      groanGain.gain.exponentialRampToValueAtTime(0.001, now + 0.67);
      groan.connect(groanGain);
      groanGain.connect(ctx.destination);
      groan.start(now + 0.16);
      groan.stop(now + 0.68);
      break;
    }

    case 'bubbles': {
      // Underwater bubbling sound when a friend gets completely submerged
      for (let i = 0; i < 12; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.11 + (i % 3) * 0.025;
        const baseFreq = 220 + (i % 5) * 85;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.1, t + 0.09);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.11);
      }
      break;
    }

    case 'tank_open': {
      // Heroic rescue fanfare + pneumatic tank door release
      const melody = [523.25, 659.25, 783.99, 1046.5];
      melody.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.09;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
      break;
    }

    case 'schwoz_giggle': {
      // Cheeky high-pitched Schwoz giggle ("ji-ji-ji-ji!")
      const notes = [620, 740, 660, 790, 700, 840];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.095;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.06);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.09);
      });
      break;
    }

    case 'ray_zap': {
      // Sci-fi transmogrifier ray gun blast
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.55);
      lfo.frequency.setValueAtTime(28, now);
      lfoGain.gain.setValueAtTime(110, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.6);
      lfo.stop(now + 0.6);
      break;
    }

    case 'rat_squeak': {
      // Tiny rapid rat squeaks
      [0, 0.14, 0.28].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1600, now + offset);
        osc.frequency.exponentialRampToValueAtTime(2400, now + offset + 0.06);
        osc.frequency.exponentialRampToValueAtTime(1400, now + offset + 0.11);
        gain.gain.setValueAtTime(0.14, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.125);
      });
      break;
    }

    case 'cash_bribe': {
      // Cha-ching cash register bell!
      [1318.5, 2093].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.08;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
      break;
    }

    case 'heavy_metal': {
      // Distorted electric guitar power-chord heavy metal riff!
      const riff = [
        { f: 110, d: 0.18, t: 0.0 },
        { f: 110, d: 0.14, t: 0.2 },
        { f: 130.81, d: 0.18, t: 0.36 },
        { f: 146.83, d: 0.22, t: 0.56 },
        { f: 110, d: 0.14, t: 0.82 },
        { f: 164.81, d: 0.18, t: 0.98 },
        { f: 155.56, d: 0.22, t: 1.18 },
        { f: 146.83, d: 0.18, t: 1.42 },
        { f: 130.81, d: 0.18, t: 1.62 },
        { f: 110, d: 0.55, t: 1.82 },
      ];
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 7);
      }
      shaper.curve = curve;
      shaper.connect(ctx.destination);

      riff.forEach(({ f, d, t }) => {
        // Power chord: root + fifth
        [f, f * 1.498].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + t);
          gain.gain.setValueAtTime(0.14, now + t);
          gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
          osc.connect(gain);
          gain.connect(shaper);
          osc.start(now + t);
          osc.stop(now + t + d + 0.02);
        });
      });
      break;
    }

    case 'victory': {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.12;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.35);
      });
      break;
    }
  }
}

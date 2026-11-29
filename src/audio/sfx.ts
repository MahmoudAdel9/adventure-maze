export type SfxName =
  | 'step'
  | 'wait'
  | 'bump'
  | 'collect'
  | 'key'
  | 'unlock'
  | 'teleport'
  | 'switch'
  | 'slide'
  | 'fall'
  | 'golden'
  | 'victory'
  | 'blocked'
  | 'blockSlide'
  | 'blockInvalid'
  | 'escape'
  | 'levelComplete'
  | 'achievement'
  | 'patternSelect'
  | 'patternCorrect'
  | 'patternWrong'
  | 'hint'
  | 'examine'
  | 'clueFound'
  | 'evidenceUnlock'
  | 'deductionCorrect'
  | 'deductionWrong'
  | 'caseSolved'
  | 'pourSelect'
  | 'pour'
  | 'pourInvalid'
  | 'bottleDone'
  | 'boxStep'
  | 'boxPush'
  | 'boxBlocked'
  | 'boxOnTarget'
  | 'allTargets';

type Tone = { freq: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number };

const PATTERNS: Record<SfxName, Tone[]> = {
  step: [{ freq: 320, dur: 0.05, type: 'triangle', gain: 0.08 }],
  wait: [{ freq: 220, dur: 0.06, type: 'sine', gain: 0.05 }],
  bump: [{ freq: 120, dur: 0.08, type: 'square', gain: 0.06, slideTo: 80 }],
  blocked: [{ freq: 100, dur: 0.1, type: 'sawtooth', gain: 0.05, slideTo: 60 }],
  collect: [
    { freq: 660, dur: 0.07, type: 'sine', gain: 0.1 },
    { freq: 880, dur: 0.09, type: 'sine', gain: 0.08 },
  ],
  key: [
    { freq: 520, dur: 0.06, type: 'triangle', gain: 0.09 },
    { freq: 780, dur: 0.1, type: 'triangle', gain: 0.08 },
  ],
  unlock: [
    { freq: 400, dur: 0.05, type: 'square', gain: 0.06 },
    { freq: 600, dur: 0.12, type: 'triangle', gain: 0.08 },
  ],
  teleport: [
    { freq: 900, dur: 0.12, type: 'sine', gain: 0.09, slideTo: 200 },
  ],
  switch: [{ freq: 440, dur: 0.08, type: 'square', gain: 0.07, slideTo: 550 }],
  slide: [{ freq: 500, dur: 0.15, type: 'sine', gain: 0.06, slideTo: 280 }],
  fall: [{ freq: 300, dur: 0.14, type: 'triangle', gain: 0.07, slideTo: 90 }],
  golden: [
    { freq: 523, dur: 0.08, type: 'sine', gain: 0.1 },
    { freq: 659, dur: 0.08, type: 'sine', gain: 0.1 },
    { freq: 784, dur: 0.08, type: 'sine', gain: 0.1 },
    { freq: 1046, dur: 0.2, type: 'sine', gain: 0.12 },
  ],
  victory: [
    { freq: 523, dur: 0.1, type: 'triangle', gain: 0.1 },
    { freq: 659, dur: 0.1, type: 'triangle', gain: 0.1 },
    { freq: 784, dur: 0.1, type: 'triangle', gain: 0.1 },
    { freq: 1046, dur: 0.25, type: 'triangle', gain: 0.12 },
  ],
  blockSlide: [{ freq: 280, dur: 0.07, type: 'triangle', gain: 0.07, slideTo: 360 }],
  blockInvalid: [{ freq: 140, dur: 0.09, type: 'square', gain: 0.05, slideTo: 90 }],
  escape: [
    { freq: 440, dur: 0.08, type: 'sine', gain: 0.09 },
    { freq: 660, dur: 0.12, type: 'sine', gain: 0.1, slideTo: 880 },
  ],
  levelComplete: [
    { freq: 523, dur: 0.09, type: 'triangle', gain: 0.1 },
    { freq: 659, dur: 0.09, type: 'triangle', gain: 0.1 },
    { freq: 784, dur: 0.18, type: 'triangle', gain: 0.11 },
  ],
  achievement: [
    { freq: 660, dur: 0.07, type: 'sine', gain: 0.09 },
    { freq: 880, dur: 0.07, type: 'sine', gain: 0.09 },
    { freq: 1175, dur: 0.16, type: 'sine', gain: 0.11 },
  ],
  patternSelect: [{ freq: 480, dur: 0.05, type: 'triangle', gain: 0.07 }],
  patternCorrect: [
    { freq: 523, dur: 0.07, type: 'sine', gain: 0.1 },
    { freq: 784, dur: 0.12, type: 'sine', gain: 0.1 },
  ],
  patternWrong: [{ freq: 180, dur: 0.1, type: 'square', gain: 0.05, slideTo: 110 }],
  hint: [
    { freq: 600, dur: 0.06, type: 'triangle', gain: 0.07 },
    { freq: 720, dur: 0.1, type: 'triangle', gain: 0.06 },
  ],
  examine: [{ freq: 420, dur: 0.06, type: 'triangle', gain: 0.07 }],
  clueFound: [
    { freq: 560, dur: 0.06, type: 'sine', gain: 0.1 },
    { freq: 840, dur: 0.1, type: 'sine', gain: 0.09 },
  ],
  evidenceUnlock: [
    { freq: 400, dur: 0.05, type: 'square', gain: 0.06 },
    { freq: 600, dur: 0.08, type: 'triangle', gain: 0.08 },
    { freq: 800, dur: 0.1, type: 'sine', gain: 0.07 },
  ],
  deductionCorrect: [
    { freq: 523, dur: 0.07, type: 'sine', gain: 0.1 },
    { freq: 784, dur: 0.12, type: 'sine', gain: 0.1 },
  ],
  deductionWrong: [{ freq: 180, dur: 0.1, type: 'square', gain: 0.05, slideTo: 110 }],
  caseSolved: [
    { freq: 523, dur: 0.08, type: 'triangle', gain: 0.1 },
    { freq: 659, dur: 0.08, type: 'triangle', gain: 0.1 },
    { freq: 784, dur: 0.08, type: 'triangle', gain: 0.1 },
    { freq: 1046, dur: 0.2, type: 'triangle', gain: 0.12 },
  ],
  pourSelect: [{ freq: 460, dur: 0.05, type: 'triangle', gain: 0.07 }],
  pour: [
    { freq: 380, dur: 0.12, type: 'sine', gain: 0.08, slideTo: 220 },
    { freq: 240, dur: 0.1, type: 'triangle', gain: 0.05, slideTo: 160 },
  ],
  pourInvalid: [{ freq: 150, dur: 0.09, type: 'square', gain: 0.05, slideTo: 90 }],
  bottleDone: [
    { freq: 520, dur: 0.06, type: 'sine', gain: 0.09 },
    { freq: 780, dur: 0.1, type: 'sine', gain: 0.09 },
  ],
  boxStep: [{ freq: 300, dur: 0.05, type: 'triangle', gain: 0.07 }],
  boxPush: [
    { freq: 240, dur: 0.08, type: 'triangle', gain: 0.08, slideTo: 180 },
    { freq: 160, dur: 0.07, type: 'square', gain: 0.04 },
  ],
  boxBlocked: [{ freq: 130, dur: 0.09, type: 'square', gain: 0.05, slideTo: 80 }],
  boxOnTarget: [
    { freq: 520, dur: 0.06, type: 'sine', gain: 0.09 },
    { freq: 780, dur: 0.1, type: 'sine', gain: 0.09 },
  ],
  allTargets: [
    { freq: 523, dur: 0.08, type: 'triangle', gain: 0.1 },
    { freq: 659, dur: 0.08, type: 'triangle', gain: 0.1 },
    { freq: 784, dur: 0.16, type: 'triangle', gain: 0.11 },
  ],
};

let ctx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      return null;
    }
  }
  return ctx;
}

export function setSfxEnabled(on: boolean): void {
  enabled = on;
}

export function isSfxEnabled(): boolean {
  return enabled;
}

export function playSfx(name: SfxName): void {
  if (!enabled) return;
  const audio = getCtx();
  if (!audio) return;
  if (audio.state === 'suspended') {
    void audio.resume();
  }

  const tones = PATTERNS[name];
  if (!tones) return;

  let t = audio.currentTime;
  for (const tone of tones) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = tone.type ?? 'sine';
    osc.frequency.setValueAtTime(tone.freq, t);
    if (tone.slideTo !== undefined) {
      osc.frequency.linearRampToValueAtTime(tone.slideTo, t + tone.dur);
    }
    const g = tone.gain ?? 0.08;
    gain.gain.setValueAtTime(g, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + tone.dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + tone.dur + 0.02);
    t += tone.dur * 0.7;
  }
}

export function playEvents(
  events: string[],
): void {
  const map: Record<string, SfxName> = {
    step: 'step',
    wait: 'wait',
    bump: 'bump',
    'blocked-obstacle': 'blocked',
    'collect-star': 'collect',
    'collect-key': 'key',
    unlock: 'unlock',
    teleport: 'teleport',
    switch: 'switch',
    slide: 'slide',
    fall: 'fall',
    golden: 'golden',
    win: 'victory',
  };
  // Prefer distinctive sounds over step when both fire
  const priority = [
    'win',
    'golden',
    'collect-star',
    'collect-key',
    'unlock',
    'teleport',
    'switch',
    'fall',
    'slide',
    'blocked-obstacle',
    'bump',
    'step',
    'wait',
  ];
  for (const e of priority) {
    if (events.includes(e) && map[e]) {
      playSfx(map[e]!);
      // Also play collect if golden+collect somehow
      if (e === 'win' || e === 'golden' || e === 'bump' || e === 'blocked-obstacle') return;
      if (e === 'collect-star' || e === 'collect-key') return;
      // keep going for teleport etc? just play one primary
      return;
    }
  }
}

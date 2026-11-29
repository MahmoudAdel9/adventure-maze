export type Category =
  | 'missing'
  | 'whodunit'
  | 'spotDiff'
  | 'followClues'
  | 'evidence'
  | 'truth'
  | 'hidden';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeMode =
  | 'normal'
  | 'timed'
  | 'perfect'
  | 'limited'
  | 'quick'
  | 'marathon'
  | 'daily';

export type GameStatus = 'playing' | 'solved' | 'failed';

export type PlayPhase = 'investigate' | 'answer' | 'proof';

export type SceneTheme =
  | 'kitchen'
  | 'bedroom'
  | 'garden'
  | 'classroom'
  | 'park'
  | 'living'
  | 'library'
  | 'playground';

export type ClueKind = 'text' | 'object' | 'statement' | 'visual';

export interface Clue {
  id: string;
  kind: ClueKind;
  icon: string;
  text: string;
  important?: boolean;
  misleading?: boolean;
}

export interface Hotspot {
  id: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  size?: number;
  revealsClueId?: string;
  requiresClueId?: string;
  decoy?: boolean;
  /** Hidden-object targets: no label until found. */
  hidden?: boolean;
}

export interface Character {
  id: string;
  emoji: string;
  name: string;
  statementClueId: string;
  attrs: Record<string, string>;
}

export interface SceneItem {
  id: string;
  emoji: string;
  x: number;
  y: number;
  size?: number;
}

export type Stage =
  | {
      kind: 'spot';
      left: SceneItem[];
      right: SceneItem[];
      differenceIds: string[];
      unlocksClueIds: string[];
    }
  | {
      kind: 'find';
      targets: string[];
      unlocksClueIds: string[];
    };

export interface DeductionOption {
  id: string;
  emoji: string;
  label: string;
}

export interface Deduction {
  prompt: string;
  options: DeductionOption[];
  answerId: string;
  /** Shown after the correct answer is chosen. */
  proofPrompt: string;
  /** Any one of these clue ids is accepted as proof. */
  proofClueIds: string[];
}

export interface StarThresholds {
  threeMaxMistakes: number;
  twoMaxMistakes: number;
  twoMaxHints: number;
  /** Used only in quick/timed challenges. */
  parActions: number;
  targetSec?: number;
}

export interface FilterLogic {
  kind: 'filter';
  candidates: { id: string; attrs: Record<string, string> }[];
  clues: { attr: string; value: string; negate?: boolean }[];
  answerId: string;
}

export interface TruthLogic {
  kind: 'truth';
  answers: string[];
  statements: { speakerId: string; claims: string }[];
  truthCount: number;
  answerId: string;
}

export interface ChainLogic {
  kind: 'chain';
  path: string[];
  answerId: string;
}

export type LogicSpec = FilterLogic | TruthLogic | ChainLogic;

export interface Case {
  id: string;
  index: number;
  category: Category;
  difficulty: Difficulty;
  title: string;
  scenario: string;
  sceneTheme: SceneTheme;
  hotspots: Hotspot[];
  characters: Character[];
  clues: Clue[];
  /** Must be found before the solve button unlocks. */
  keyClueIds: string[];
  stage?: Stage;
  deduction: Deduction;
  hints: [string, string, string];
  hintFocus: [string | null, string | null, string | null];
  explanation: string;
  logic?: LogicSpec;
  thresholds: StarThresholds;
  startingClueIds?: string[];
}

export interface LevelBest {
  mistakes: number;
  hints: number;
  actions: number;
  seconds: number;
}

export interface WinResult {
  stars: number;
  label: string;
  mistakes: number;
  hintsUsed: number;
  actions: number;
  elapsedSec: number;
  mode: ChallengeMode;
  explanation: string;
  newAchievements: string[];
}

export interface SessionState {
  mode: ChallengeMode;
  queue: Case[];
  index: number;
  score: number;
  deadline: number | null;
  remainingSec: number | null;
  hintsDisabled: boolean;
  examLimit: number | null;
  examsLeft: number | null;
}

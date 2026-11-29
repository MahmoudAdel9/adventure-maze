import { parseBoard } from './engine';
import { defaultThresholds, defaultTimeLimit } from './rating';
import type { Difficulty, UnblockLevel } from './types';

interface LevelDef {
  rows: [string, string, string, string, string, string];
  difficulty: Difficulty;
  minMoves: number;
  thresholds?: { three: number; two: number };
  timeLimitSec?: number;
  moveLimit?: number;
}

function gridOf(rows: LevelDef['rows']): string {
  for (const r of rows) {
    if (r.length !== 6) throw new Error(`Row length ${r.length}: ${r}`);
  }
  return rows.join('');
}

/** Generated + verified solvable 6×6 puzzles (solver-checked minMoves). */
const DEFS: LevelDef[] = [
  // ——— Beginner ———
  {
    difficulty: 'beginner',
    minMoves: 2,
    rows: ['......', '....C.', '.XX.C.', '.AA.C.', '.....B', '.....B'],
  },
  {
    difficulty: 'beginner',
    minMoves: 2,
    rows: ['......', '.BB...', '.XX.A.', 'C...A.', 'C...A.', 'C.....'],
  },
  {
    difficulty: 'beginner',
    minMoves: 3,
    rows: ['......', '.AAABC', 'XX..BC', '....B.', '......', '......'],
  },
  {
    difficulty: 'beginner',
    minMoves: 2,
    rows: ['CCC.B.', '....B.', '..XXB.', '......', 'AA....', '......'],
  },
  {
    difficulty: 'beginner',
    minMoves: 2,
    rows: ['...BB.', '.....A', '...XXA', '..CC..', '......', '......'],
  },
  {
    difficulty: 'beginner',
    minMoves: 4,
    rows: ['...A..', '...A..', '.XXACB', '....CB', '......', '......'],
  },

  // ——— Easy ———
  {
    difficulty: 'easy',
    minMoves: 7,
    rows: ['....A.', '...DA.', '.XXDA.', '...D..', 'E.BCCC', 'E.B...'],
  },
  {
    difficulty: 'easy',
    minMoves: 5,
    rows: ['......', '.....C', 'BXX.EC', 'B...EC', '..AADD', '......'],
  },
  {
    difficulty: 'easy',
    minMoves: 5,
    rows: ['BB....', '....A.', '.XX.A.', '....A.', 'D.CEEE', 'D.C...'],
  },
  {
    difficulty: 'easy',
    minMoves: 6,
    rows: ['..D...', '..D.B.', '.XX.B.', '.C..B.', '.CEEE.', '...AA.'],
  },
  {
    difficulty: 'easy',
    minMoves: 6,
    rows: ['..EDD.', '..E.C.', '..XXCB', '....AB', '....A.', '....A.'],
  },
  {
    difficulty: 'easy',
    minMoves: 6,
    rows: ['DD....', '......', 'XX.CE.', '..BCE.', '..BCE.', '..B.AA'],
  },

  // ——— Medium ———
  {
    difficulty: 'medium',
    minMoves: 10,
    rows: ['.....D', '....CD', '..XXC.', 'GGG.CF', 'B.A..F', 'B.A.EE'],
  },
  {
    difficulty: 'medium',
    minMoves: 9,
    rows: ['..BBB.', '..CFA.', 'XXCFA.', '..E.DD', '..E.GG', '......'],
  },
  {
    difficulty: 'medium',
    minMoves: 9,
    rows: ['.DD...', '.C..AG', 'ECXXAG', 'ECB.A.', 'E.BFF.', '......'],
  },
  {
    difficulty: 'medium',
    minMoves: 10,
    rows: ['......', 'AAA..G', '.XX..G', 'FFFD.G', 'EECD..', '..CDBB'],
  },
  {
    difficulty: 'medium',
    minMoves: 8,
    rows: ['...E.C', 'BBBE.C', 'XXG..C', '..G...', 'D.AAA.', 'D...FF'],
  },
  {
    difficulty: 'medium',
    minMoves: 8,
    rows: ['C.EBBD', 'C.E.AD', 'CXX.AD', '....F.', '....F.', '...GGG'],
  },

  // ——— Hard ———
  {
    difficulty: 'hard',
    minMoves: 17,
    rows: ['AAA..G', '.II.DG', '..XXDF', 'CCEEDF', '..H..F', '..HBBB'],
  },
  {
    difficulty: 'hard',
    minMoves: 17,
    rows: ['BBE.II', '..E.A.', 'XXEDAG', '...D.G', '.HFF.G', '.H..CC'],
  },
  {
    difficulty: 'hard',
    minMoves: 12,
    rows: ['...IFF', '...IA.', 'GXXCA.', 'GE.C.H', '.E.DDH', '.BB..H'],
  },
  {
    difficulty: 'hard',
    minMoves: 12,
    rows: ['.EEII.', 'AD..B.', 'ADXXBC', '.DF.BC', '..F.HH', '..GGG.'],
  },
  {
    difficulty: 'hard',
    minMoves: 14,
    rows: ['.BEEF.', '.B..F.', '.XXD.I', 'CCCDAI', '..GHA.', '..GH..'],
  },
  {
    difficulty: 'hard',
    minMoves: 18,
    rows: ['II.GGG', '.H...F', '.HXXBF', '.AAABF', 'E.DCCC', 'E.D...'],
  },

  // ——— Expert ———
  {
    difficulty: 'expert',
    minMoves: 20,
    rows: ['..BBB.', 'AAI...', 'XXIHDF', '.EEHDF', 'KGGJJF', 'KCCC..'],
  },
  {
    difficulty: 'expert',
    minMoves: 18,
    rows: ['FFF...', 'EE..BA', 'XX.GBA', 'DJKGB.', 'DJKCC.', '..HHII'],
  },
  {
    difficulty: 'expert',
    minMoves: 17,
    rows: ['HFCGG.', 'HFC.A.', 'H.XXA.', '.KKEB.', 'DD.EB.', 'JJ..II'],
  },
  {
    difficulty: 'expert',
    minMoves: 22,
    rows: ['..DDD.', 'KK..C.', 'XXIJC.', '..IJEE', 'GAH.BB', 'GAHFF.'],
  },
  {
    difficulty: 'expert',
    minMoves: 19,
    rows: ['CIIB..', 'C.GBH.', 'XXGBHF', 'DDDAAF', '..JJKK', '.EE...'],
  },
  {
    difficulty: 'expert',
    minMoves: 16,
    rows: ['.GGGIK', 'JJABIK', 'XXAB..', '..DDD.', '..FEEC', 'HHF..C'],
  },
];

function buildLevel(def: LevelDef, index: number): UnblockLevel {
  const grid = gridOf(def.rows);
  parseBoard(grid);
  const thresholds = def.thresholds ?? defaultThresholds(def.minMoves);
  const timeLimitSec = def.timeLimitSec ?? defaultTimeLimit(def.difficulty);
  const moveLimit = def.moveLimit ?? thresholds.two;
  return {
    id: `ub-${index + 1}`,
    index,
    difficulty: def.difficulty,
    grid,
    minMoves: def.minMoves,
    thresholds,
    timeLimitSec,
    moveLimit,
  };
}

export const UNBLOCK_LEVELS: UnblockLevel[] = DEFS.map(buildLevel);

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'سهل أوي',
  easy: 'سهل',
  medium: 'وسط',
  hard: 'صعب',
  expert: 'أصعب',
};

export function getUnblockLevel(index: number): UnblockLevel | undefined {
  return UNBLOCK_LEVELS[index];
}

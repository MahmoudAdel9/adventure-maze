/**
 * Dev helper: scramble-from-solved level authoring.
 * Run: npx tsx scripts/gen-watersort-levels.ts
 */
import { generateAllLevels } from '../src/watersort/generate';

const levels = generateAllLevels(20261129);
console.log(`// Generated ${levels.length} levels\n`);
console.log('export const RAW_DEFS = [');
for (const lvl of levels) {
  const bottles = JSON.stringify(lvl.puzzle.bottles);
  console.log('  {');
  console.log(`    difficulty: '${lvl.difficulty}' as const,`);
  console.log(`    capacity: ${lvl.puzzle.capacity},`);
  console.log(`    bottles: ${bottles},`);
  console.log(`    minMoves: ${lvl.minMoves},`);
  console.log(`    // seed ${lvl.seed}`);
  console.log('  },');
}
console.log('];');
console.error(`Done: ${levels.length} levels`);
for (const d of ['beginner', 'easy', 'medium', 'hard', 'expert']) {
  const arr = levels.filter((l) => l.difficulty === d);
  const avg = arr.reduce((a, b) => a + b.minMoves, 0) / (arr.length || 1);
  console.error(`${d}: ${arr.length} levels, avg minMoves=${avg.toFixed(1)}`);
}

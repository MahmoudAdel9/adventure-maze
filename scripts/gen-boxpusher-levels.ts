/**
 * Dev helper: solve ASCII level defs and print minMoves/minPushes.
 * Run: npx tsx scripts/gen-boxpusher-levels.ts
 */
import { parseLevel } from '../src/boxpusher/engine';
import { LEVEL_DEFS } from '../src/boxpusher/levelDefs';
import { countPushes, solve } from '../src/boxpusher/solver';

async function main() {
  const results: Array<{ minMoves: number; minPushes: number }> = [];
  for (let i = 0; i < LEVEL_DEFS.length; i++) {
    const d = LEVEL_DEFS[i]!;
    const { grid, start } = parseLevel(d.map, d.meta);
    const path = solve(grid, start, 1_000_000);
    if (!path) {
      console.error(`FAIL ${i} ${d.name}: unsolvable`);
      continue;
    }
    const pushes = countPushes(grid, start, path);
    results.push({ minMoves: path.length, minPushes: pushes });
    console.log(
      `${i}\t${d.difficulty}\tmoves=${path.length}\tpushes=${pushes}\t${d.name}`,
    );
  }
  console.log('\n// Paste into levels.ts SOLVED:');
  console.log(JSON.stringify(results, null, 2));
}

void main();

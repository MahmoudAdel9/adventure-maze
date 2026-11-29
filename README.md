# ألعاب المغامرة

Arabic RTL kids games hub built with Vite + React + TypeScript, Tailwind CSS v4, Zustand, React Router, and shadcn/ui.

## Games

### مغامرة الأرنب في المتاهة 🐰🥕
Seeded hybrid mazes with stars, keys/doors, portals, moving obstacles, special tiles, and golden carrots. Full-state solver for solvability, ratings, and smart hints.

### حرّرها (Unblock It) 🧩
Rush Hour–style sliding-block puzzles: free the red target block through the exit. Features progressive levels, move counter, 3-star ratings, hints, undo, challenge modes (limited moves / perfect / timed / daily), achievements, and SFX.

### سيّد الأنماط 🔷
Pattern and sequence puzzles for kids: discover the hidden rule and complete the series.

### المحقق الصغير 🔍
Deduction mysteries: gather clues, interview suspects, and solve the case.

### فرز الألوان (Water Sort) 💧
Sort colored liquids into bottles until each bottle holds a single color. Progressive levels, pour animations, undo, extra bottles, hints, challenge modes, daily puzzle, achievements, and SFX.

### دفع الصناديق (Box Pusher) 📦
Sokoban-style warehouse puzzles: push boxes onto targets. Progressive levels, special tiles (ice, teleports, keys, switches, one-way, fragile, moving obstacles), move/push counters, 3-star ratings, hints, undo, challenges, daily puzzle, achievements, and SFX.

## Routes

| Path | Screen |
|------|--------|
| `/` | Games hub |
| `/maze` | Rabbit maze menu |
| `/maze/levels` | Maze level select |
| `/maze/play/:levelId` | Maze game |
| `/maze/how-to-play` | Maze how to play |
| `/unblock` | Unblock It menu |
| `/unblock/levels` | Unblock level select |
| `/unblock/play/:levelId` | Unblock game |
| `/unblock/challenge/:mode/:levelId` | Challenge mode |
| `/unblock/daily` | Daily puzzle |
| `/unblock/achievements` | Achievements |
| `/unblock/how-to-play` | Unblock how to play |
| `/patterns` | Patterns menu |
| `/detective` | Detective menu |
| `/watersort` | Water Sort menu |
| `/watersort/levels` | Water Sort level select |
| `/watersort/challenges` | Challenge picker |
| `/watersort/play/:levelId` | Water Sort game |
| `/watersort/challenge/:mode/:levelId` | Challenge mode |
| `/watersort/daily` | Daily puzzle |
| `/watersort/achievements` | Achievements |
| `/watersort/how-to-play` | How to play |
| `/boxpusher` | Box Pusher menu |
| `/boxpusher/levels` | Box Pusher level select |
| `/boxpusher/challenges` | Challenge picker |
| `/boxpusher/play/:levelId` | Box Pusher game |
| `/boxpusher/challenge/:mode/:levelId` | Challenge mode |
| `/boxpusher/daily` | Daily puzzle |
| `/boxpusher/achievements` | Achievements |
| `/boxpusher/how-to-play` | How to play |

## Progress

- Maze: `localStorage` key `adventureMaze.v2`
- Unblock It: `localStorage` key `unblockIt.v1`
- Patterns: `patternMaster.v1` (see store)
- Detective: see detective store
- Water Sort: `localStorage` key `waterSort.v1`
- Box Pusher: `localStorage` key `boxPusher.v1`
- Shared SFX: `adventureGames.settings.v1`

## Scripts

```bash
npm install
npm run dev      # local development
npm run build    # production build
npm run preview  # preview production build
npm test         # unit + level solvability tests
npm run lint
```

# ألعاب المغامرة

Arabic RTL kids games hub built with Vite + React + TypeScript, Tailwind CSS v4, Zustand, and React Router.

## Games

### مغامرة الأرنب في المتاهة 🐰🥕
Seeded hybrid mazes with stars, keys/doors, portals, moving obstacles, special tiles, and golden carrots. Full-state solver for solvability, ratings, and smart hints.

### حرّرها (Unblock It) 🧩
Rush Hour–style sliding-block puzzles: free the red target block through the exit. Features progressive levels, move counter, 3-star ratings, hints, undo, challenge modes (limited moves / perfect / timed / daily), achievements, and SFX.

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

## Progress

- Maze: `localStorage` key `adventureMaze.v2`
- Unblock It: `localStorage` key `unblockIt.v1`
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

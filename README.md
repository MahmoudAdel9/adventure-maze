# مغامرة الأرنب في المتاهة 🐰🥕

Arabic RTL maze adventure built with Vite + React + TypeScript, Tailwind CSS v4, Zustand, and React Router.

## Features

- Seeded hybrid mazes with stars, keys/doors, portals, moving obstacles, special tiles, and golden carrots
- Full-state solver for guaranteed solvability, ratings, and smart hints
- Sound effects (toggleable), rabbit animations, undo/restart with full state restore
- Progress saved in `localStorage` (`adventureMaze.v2`)

## Routes

| Path | Screen |
|------|--------|
| `/` | Menu |
| `/levels` | Level select |
| `/play/:levelId` | Game |
| `/how-to-play` | How to play catalog |

## Scripts

```bash
npm install
npm run dev      # local development
npm run build    # production build
npm run preview  # preview production build
npm test         # unit + level solvability tests
npm run lint
```

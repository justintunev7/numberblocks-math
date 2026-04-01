# Numberblocks Math

Educational Phaser 3 game teaching arithmetic with Numberblocks characters (1-10).

## Tech Stack

- **Engine:** Phaser 3.90
- **Build:** Vite 8
- **Language:** Vanilla JS (ES modules)
- **Assets:** All procedural — graphics via Phaser Graphics API, audio via Web Audio API synthesis

## Commands

- `npm run dev` — Start dev server (port 3000)
- `npm run build` — Production build to dist/
- `npm run preview` — Preview production build

## Architecture

- `src/scenes/` — 8 Phaser scenes (Boot, Menu, ModeSelect, DifficultySelect, Game, Result, Collection, BlockBuilder)
- `src/objects/` — Game objects (Numberblock, BlockUnit, AnswerButton, StarDisplay)
- `src/managers/` — Singletons: AudioManager (Web Audio), ProblemGenerator, ProgressManager (localStorage)
- `src/data/` — Level configs and Numberblock character data
- `src/utils/` — Reusable animation tweens
- `src/config.js` — Game constants (canvas 1024x768, colors, fonts, timing)

## Key Patterns

- Singleton managers (AudioManager, ProgressManager) via default exports
- Container-based game objects (Numberblock, BlockUnit, AnswerButton)
- No sprite sheets or audio files — everything generated at runtime
- Progress persisted to localStorage under key `numberblocks_progress`

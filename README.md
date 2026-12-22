# Scripture Quest

Explore the scriptures. Test your knowledge.

Scripture Quest is a free, mobile-first scripture trivia game by Big Sand Labs. It is playable without an account and stores progress in the current browser.

## Features

- Quick Play, collection games, Daily Challenge, Family Mode, and custom reading challenges
- Six question types plus mixed mode
- Easy, Medium, Hard, and Mixed difficulty
- Scoring, XP, levels, character cards, and achievements
- Local progress, export/import, and interrupted-game recovery
- Offline-capable Progressive Web App
- Static hosting, including GitHub Pages

## Installation

```bash
npm install
npm run prepare:app
npm run dev
```

The development server prints a local URL, usually `http://localhost:5173`.

## Commands

| Command | Purpose |
|---|---|
| `npm run data:inspect` | Print collection structure and verse counts |
| `npm run data:build` | Normalize scripture files into `public/data` |
| `npm run questions:generate` | Build the question bank |
| `npm run questions:validate` | Validate playable questions and write a report |
| `npm run test` | Run automated tests |
| `npm run build` | Process data, validate questions, typecheck, and create a production build |
| `npm run preview` | Preview the production build |

## Production build

```bash
npm run build
```

The static site is written to `dist/`. Asset paths are relative, so the same build works at a domain root or in a repository subdirectory.

## GitHub Pages

The app deploys from GitHub Actions on pushes to `main`.

Live URL: [https://bears4life-utsf.github.io/scripture-quest/](https://bears4life-utsf.github.io/scripture-quest/)

In the repo **Settings → Pages**, set the source to **GitHub Actions**.

Asset paths are relative, so the same build works at a domain root or in a repository subdirectory. The app uses hash routing, so deep links do not require server rewrite rules.

## Scripture data

Original files live in `LDS-Scriptures/` and are not modified. The application uses the nested JSON editions as the canonical source. See `docs/DATA-INSPECTION.md`.

```bash
npm run data:inspect
npm run data:build
```

Processed files are written to `public/data/`. The browser never loads the original 15 JSON files.

## Questions

Authored questions live in `scripts/content/`. Programmatic finish-the-verse and reference questions are generated from verified scripture text.

```bash
npm run questions:generate
npm run questions:validate
```

The validation report is written to `reports/question-validation.json`.

### Add a trivia question

Add a `q(...)` entry to the appropriate `scripts/content/authored-*.ts` file, then regenerate and validate. Every question needs a real reference from the supplied data, one correct answer, three distinct distractors, and an explanation.

### Add a collectible card

Add an entry to `src/config/cards.ts`. Unlock rules must be achievable with the current question bank.

### Configure achievements

Edit `src/config/achievements.ts` and the progress checks in `src/services/progress.ts`.

### Update colors and branding

Edit the CSS variables in `src/index.css` and the product strings in `src/config/app.ts`.

### Weekly reading schedules

The game engine can filter questions by book and chapter or section. Official weekly schedules are disabled until a verified schedule JSON file is supplied. Custom reading challenges are available now.

## Saved progress

Progress is stored in `localStorage` under a versioned key. Players can export or import JSON from Settings. Clearing browser data removes progress.

## Known limitations

- No user accounts or cloud sync
- No official Come, Follow Me schedule is bundled
- Official Declarations are not in the supplied Doctrine and Covenants file
- Question review is automated against the source text; it is not a substitute for later editorial review
- Family Mode uses equal 100-point scoring so mixed difficulties stay fair

## Attribution

Scripture text comes from the public-domain LDS-Scriptures JSON edition. Scripture Quest is an independent educational game and is not affiliated with, endorsed by, or sponsored by The Church of Jesus Christ of Latter-day Saints.

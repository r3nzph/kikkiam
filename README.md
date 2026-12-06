# Discrete Math Arcade

A futuristic, single-page educational game hub for Discrete Mathematics. Built with **HTML5, CSS3 and vanilla JavaScript** — no backend, no build step, no paid APIs and no login.

Three games are fully playable; twelve more appear as locked "Coming soon" cards.

## Run it locally

No installation is required. Either:

1. **Directly open the file** — double-click `index.html` (or drag it into a browser). Everything, including the games, works from `file://`.
2. **Or serve the folder** (recommended, mirrors a real deployment):

   ```bash
   cd discrete-math-arcade
   python -m http.server 8000
   ```

   No Python? Use Node instead:

   ```bash
   npx --yes serve .
   ```

   Then visit the printed URL (for Python: <http://localhost:8000>).

   Any static server works (`npx serve`, VS Code Live Server, etc.).

## Project structure

```
.
├── index.html            # All page sections + the launch modal
├── css/
│   └── styles.css        # Design tokens, layout, components, responsive rules
├── js/
│   ├── games.js          # Central game configuration (URLs, copy, difficulty…)
│   └── app.js            # Rendering, search/filter, modal, embed, nav, canvas
├── games/
│   ├── logic-master.html # Playable mathematical logic game
│   ├── logic-master.js
│   ├── setify.html       # Playable set theory game
│   ├── setify.js
│   ├── graph-x.html      # Playable graph theory game
│   ├── graph-x.js
│   └── game.css          # Shared in-game theme (matches the arcade)
├── assets/
│   └── covers/           # Original cover illustrations for the 3 live games
└── README.md
```

## The three playable games

All three are original games built into this project. They run entirely in the browser with no network calls, no accounts and no iframes from third parties, so they cannot break because someone else's site moved.

| # | Game | Topic | Difficulty | Rounds | What you actually do |
|---|------|-------|------------|--------|----------------------|
| 01 | Logic Master | Mathematical Logic | Medium | 10 questions | Evaluate propositions with AND, OR, NOT and IMPLICATION; complete truth-table cells; judge propositions, valid inferences and logical equivalences |
| 02 | Setify | Set Theory | Easy to Medium | 8 challenges | Compute union, intersection, difference and complement against a universe; shade a live Venn diagram to match targets like `A − B`, `(A ∪ B)′`, `A ∪ B′` |
| 03 | Graph X | Graph Theory | Medium to Hard | 10 questions | Count vertices and edges, read vertex degree, find shortest paths, detect cycles, test connectivity and identify trees on six drawn graphs |

Each game:

- opens on a **launch screen** with its real title and a **Start game** button
- tracks score and progress in the top bar
- gives an explanation after every answer, right or wrong
- has its own **Return to arcade** control
- can be replayed immediately from the results screen

## How games are launched

Clicking **Play now** (card, hero panel or footer) opens the launch modal with the game title, topic, difficulty, tags and a short briefing. From there:

- **Start game** loads the real, playable game inside the arcade's embedded player
- **Open in new tab** opens the same game standalone
- **Back to arcade** (in the modal or inside the game) returns to the library
- **Fullscreen** expands the embedded player

The games are always same-origin local pages, so embedding is reliable. There are no external game links and no placeholder screens.

## Configuration

All game data lives in `js/games.js`:

```js
{
  id: 1,
  title: 'Logic Master',
  category: 'Mathematical Logic',
  description: '…',
  difficulty: 'Medium',
  level: 2,                       // 1–3, styles the badge
  gameUrl: 'games/logic-master.html',
  embedAllowed: true,
  builtIn: true,
  cover: 'assets/covers/logic-master.jpg',
  source: { name: 'Built into the arcade', author: '', note: 'Original game', url: '…' },
  instructions: ['…'],
  skills: ['…'],
  locked: false
}
```

For a locked card, set `locked: true` and provide `glyph` + `hue` instead of `gameUrl`/`cover`. To promote a card to "playable", fill in the URL, cover, briefing and set `locked: false`. The library count ("3 / 15") is written in `index.html`; update that and the chip counts in the toolbar when the roster changes.

## Features

- Neon/glass dashboard with animated canvas constellation, floating math symbols, gradient typography and hover glow
- All 15 cards (3 live, 12 locked) with difficulty badges, topic labels and source credits
- Live search (`/` shortcut) and category filters with result counts and empty state
- Game launch modal with briefing, skills, embedded player, fullscreen and new-tab fallback
- Three complete in-browser games with generated questions, scoring and explanations
- Sticky glass navigation, scroll-spy links, animated mobile menu
- Scroll-reveal animations, progress bars, initial boot loader
- Fully responsive from 360 px to ultrawide, `prefers-reduced-motion` respected
- Keyboard-friendly: focus styles, native `<dialog>` semantics, Esc to close, skip link

## Verification notes & limitations

- **Verified:** all three games were launched from their PLAY NOW buttons in desktop Chrome, their START GAME buttons were pressed, and questions were answered correctly and incorrectly to confirm scoring, feedback, next-question flow, results screen and return-to-arcade.
- **Question correctness:** Logic Master computes truth values and truth-table cells from evaluators, Setify computes every set answer from generated sets, and Graph X derives counts, degrees, cycles, connectivity and shortest paths from the displayed graph models. No answer is hard-coded against a screenshot.
- **Embedding:** the games are same-origin local pages, so the arcade's embedded player always works; the new-tab action opens the same local page.
- **Fullscreen:** the embedded player uses the browser Fullscreen API. It requires a real user gesture and may be blocked in some browsers; use *Open in new tab* if that happens.
- **Fonts** come from Google Fonts; offline use falls back to system fonts. The arcade and all three games work without any other network dependency.
- No analytics, cookies, accounts or build tooling are used.

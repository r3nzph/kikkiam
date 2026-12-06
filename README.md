# Discrete Math Arcade

A light, pastel single-page educational arcade for Discrete Mathematics. Built with **HTML5, CSS3 and vanilla JavaScript** — no backend, no build step, no paid APIs and no login.

Three games are playable and twelve appear as locked "Coming soon" cards. **Every game plays inside the site.** Clicking PLAY NOW opens the player window in the page: nothing opens a new browser tab.

| # | Game | Topic | Player |
|---|------|-------|--------|
| 01 | LOGIC MASTER | Logical Reasoning | Original game written for this arcade (`js/logic-master.js`) |
| 02 | SETIFY | Set Theory | Wordwall Venn Diagram activity, embedded in the window |
| 03 | GRAPH X | Coordinate Geometry and Graphing | Toy Theater *Popcorn*, embedded in the window |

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
├── index.html            # All page sections + the player modal
├── css/
│   └── styles.css        # Design tokens, layout, components, responsive rules
├── js/
│   ├── games.js          # Game configuration (player type, URLs, copy, difficulty…)
│   ├── logic-master.js   # LOGIC MASTER: the original game engine
│   └── app.js            # Rendering, search/filter, player modal, nav, canvas
├── games/                # Earlier standalone builds of the games (not linked from the arcade)
│   ├── logic-master.html / .js
│   ├── setify.html / .js
│   ├── graph-x.html / .js
│   └── game.css
├── scripts/              # Headless-Chrome check
│   └── verify-inline-games.mjs
├── assets/
│   └── covers/           # Original pastel cover illustrations for the 3 live cards
└── README.md
```

## LOGIC MASTER (original game)

Poki's LOGIC MASTER could not be framed — Poki sends `Content-Security-Policy: frame-ancestors` for its own player origins only — so the arcade no longer links to it. The card now runs an original game built for this site, with no third-party assets and no borrowed questions.

- **10 questions per round**, drawn from six families: truth values of compound propositions, truth-table cells, true/false statements about logic, tautology / contradiction / contingency classification, argument validity (modus ponens, modus tollens, fallacies) and deduction or pattern puzzles.
- **Multiple choice** everywhere; true/false items include propositions, De Morgan's laws, converses and contrapositives.
- **Progress and score** in a HUD above the card (`Question 4 of 10`, a progress bar with `aria-valuenow`, and a running score).
- **Immediate feedback** — the chosen option is marked, the correct one is highlighted, and a one-line explanation names the rule behind the answer.
- **Results screen** with the final score out of 10, a short verdict, **Play again** and **Back to arcade**.
- Options and expressions are shuffled per round, and expressions are evaluated by real functions, so the answer key is computed, never hard-coded.

## How games are launched

PLAY NOW (card, hero panel or footer) opens the modal player in the existing page:

- **LOGIC MASTER** — the game starts immediately in the modal stage. No iframe, no network request, no new tab.
- **SETIFY / GRAPH X** — the publisher's own page loads in the modal iframe with the game title, category, **Fullscreen** and **Back to arcade**.
- **Back to arcade** resets the stage (the iframe is sent to `about:blank`, the local round is cleared) and returns focus to the card that launched it.

The player stage is `clamp(420px, 66vh, 700px)` tall on desktop (56–62vh on mobile), the local game scrolls inside it, and nothing is proxied, sandbox-bypassed or scraped. If a publisher ever starts refusing the frame, the loading overlay says so plainly and leaves the student in the arcade — there is no redirect and no external launch button anywhere in the modal.

## Embedding compatibility

| Game | Response headers | Result verified in Chrome |
|------|------------------|---------------------------|
| SETIFY — `wordwall.net/embed/6ffd2eb4726843cd856fb3498840c1ab` | no `X-Frame-Options`, no CSP on the embed URL | **Embeds and plays** |
| GRAPH X — `toytheater.com/popcorn/` | no `X-Frame-Options`, no CSP | **Embeds and plays** |
| LOGIC MASTER — original local game | not applicable | **Runs in the page** |

Re-run `scripts/verify-inline-games.mjs` to confirm the two publisher pages still load inside the frame; if one of them ever adds `X-Frame-Options` or a restrictive `frame-ancestors`, the modal shows the loading message instead of a blank frame.

## Configuration

All game data lives in `js/games.js`:

```js
{
  id: 1,
  title: 'LOGIC MASTER',
  category: 'Logical Reasoning',
  description: '…',
  difficulty: 'Intermediate',
  level: 2,                       // 1–3, styles the badge
  player: 'local',                // 'local' renders in the page, 'embed' loads gameUrl in the frame
  cover: 'assets/covers/logic-master-pastel.jpg',
  source: { name: 'Original', author: '', note: 'Built for this arcade' },
  instructions: ['…'],
  skills: ['…'],
  locked: false
}
```

For an embedded game add `gameUrl` and set `player: 'embed'`. For a locked card, set `locked: true` and provide `glyph` + `hue` instead of `gameUrl`/`cover`. The library count ("3 / 15") is written in `index.html`; update that and the chip counts in the toolbar when the roster changes.

## Features

- Light pastel dashboard with animated canvas constellation, floating math symbols and hover glow
- All 15 cards (3 live, 12 locked) with difficulty badges, topic labels and source credits
- Live search (`/` shortcut) and category filters with result counts and empty state
- One modal player for both stage types: original game and embedded publisher page
- Fullscreen control, Back to arcade, keyboard-friendly focus handling and `aria-live` feedback
- Sticky glass navigation, scroll-spy links, animated mobile menu
- Scroll-reveal animations, progress bars, initial boot loader
- Fully responsive from 360 px to ultrawide, `prefers-reduced-motion` respected

## Verification notes & limitations

- **`scripts/verify-inline-games.mjs`** (headless Chrome over CDP, real mouse events) checks all three games end to end: LOGIC MASTER opens locally, renders a question with its answer options, marks an answer, shows the explanation, advances through to the results screen, replays, and resets on Back to arcade; SETIFY's Wordwall quiz accepts an answer inside the frame; Popcorn's *Start* leaves its start screen inside the frame. It also records any new page targets, i.e. new tabs, which stayed empty for all three games.
- **Not verified headlessly:** the fullscreen button (the Fullscreen API needs a real user gesture and behaves differently in headless Chrome) and the long-term behaviour of third-party pages. A publisher can change its headers at any time; the overlay message is the honest fallback if that happens.
- **Third-party content:** Toy Theater's page includes its own navigation and advertisements inside the frame; the arcade does not remove or alter publisher content. SETIFY and GRAPH X require network access; LOGIC MASTER works fully offline.
- **Fonts** come from Google Fonts; offline use falls back to system fonts.
- No analytics, cookies, accounts or build tooling are used.

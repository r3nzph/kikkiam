/* ==========================================================================
   DISCRETE MATH ARCADE — GAME CONFIGURATION
   --------------------------------------------------------------------------
   Single source of truth for the library. To add a game later:
   1. Fill in the fields below (id, title, category, description, difficulty,
      gameUrl, embedAllowed, instructions...).
   2. Set `locked: false` and add `cover` art.
   3. Add `filterGroup` to one of: logic | sets | graphs | soon.

   The three live games are original, fully playable games built into this
   site (games/*.html). They need no network, account or install. The covers
   are original illustration, NOT screenshots.
   ========================================================================== */

const GAMES = [
  {
    id: 1,
    slug: 'logic-master',
    title: 'Logic Master',
    category: 'Mathematical Logic',
    filterGroup: 'logic',
    description: 'Challenge your mind with logical reasoning, propositions, truth values, and problem-solving puzzles.',
    longDescription: 'A ten-question logic round: evaluate propositions built with AND, OR, NOT and IMPLICATION, complete truth-table cells, and judge inferences and equivalences. Every answer comes with a short explanation, so a mistake teaches the rule behind it.',
    difficulty: 'Medium',
    level: 2,
    gameUrl: 'games/logic-master.html',
    embedAllowed: true,
    builtIn: true,
    cover: 'assets/covers/logic-master.jpg',
    source: {
      name: 'Built into the arcade',
      author: '',
      note: 'Original game',
      url: 'games/logic-master.html'
    },
    tags: ['Propositions', 'Truth tables', 'Connectives'],
    instructions: [
      'Press Start game to begin a ten-question round.',
      'Answer truth-value, truth-table, inference and equivalence questions — feedback explains each one.',
      'Use Next question to advance; your score updates in the top bar.'
    ],
    skills: ['Read and combine propositions', 'Apply AND / OR / NOT / IMPLICATION', 'Complete truth tables and spot valid inferences'],
    note: 'Runs inside the arcade · original game',
    locked: false
  },
  {
    id: 2,
    slug: 'setify',
    title: 'Setify',
    category: 'Set Theory',
    filterGroup: 'sets',
    description: 'Explore the world of sets through unions, intersections, complements, subsets, and Venn diagram challenges.',
    longDescription: 'Eight challenges that mix calculation with drawing. Compute unions, intersections, differences and complements against a universe, then shade a live two-set Venn diagram to match targets such as A − B, (A ∪ B)′ and A ∪ B′. Wrong shadings are corrected on the diagram.',
    difficulty: 'Easy to Medium',
    level: 1,
    gameUrl: 'games/setify.html',
    embedAllowed: true,
    builtIn: true,
    cover: 'assets/covers/setify.jpg',
    source: {
      name: 'Built into the arcade',
      author: '',
      note: 'Original game',
      url: 'games/setify.html'
    },
    tags: ['Unions', 'Intersections', 'Venn diagrams'],
    instructions: [
      'Press Start game to begin eight set-theory challenges.',
      'For operation questions, choose the set that equals A ∪ B, A ∩ B, A − B or A′.',
      'For Venn challenges, click regions to shade exactly the target set, then press Check shading.'
    ],
    skills: ['Translate set notation into regions', 'Compute unions, intersections and differences', 'Work confidently with complements'],
    note: 'Runs inside the arcade · original game',
    locked: false
  },
  {
    id: 3,
    slug: 'graph-x',
    title: 'Graph X',
    category: 'Graph Theory',
    filterGroup: 'graphs',
    description: 'Test your knowledge of vertices, edges, paths, cycles, and graph connections through interactive challenges.',
    longDescription: 'Ten questions on six different drawn graphs. Count vertices and edges, read the degree of a highlighted vertex, find shortest paths, detect cycles, and decide whether a graph is connected or is a tree. Every answer is derived from the graph you see.',
    difficulty: 'Medium to Hard',
    level: 3,
    gameUrl: 'games/graph-x.html',
    embedAllowed: true,
    builtIn: true,
    cover: 'assets/covers/graph-x.jpg',
    source: {
      name: 'Built into the arcade',
      author: '',
      note: 'Original game',
      url: 'games/graph-x.html'
    },
    tags: ['Vertices', 'Paths & cycles', 'Connectivity'],
    instructions: [
      'Press Start game to begin a ten-question graph round.',
      'Read the displayed graph, then choose the vertex count, edge count, degree or path length.',
      'Answer connectivity, cycle and tree questions, and use the explanation to check your reasoning.'
    ],
    skills: ['Reason about vertices, edges and degree', 'Trace shortest paths and detect cycles', 'Test connectivity and recognise trees'],
    note: 'Runs inside the arcade · original game',
    locked: false
  },

  /* ------------------------- COMING SOON (04–15) ------------------------- */
  {
    id: 4, slug: 'modulo', title: 'Modulo', category: 'Number Theory', filterGroup: 'soon',
    description: 'Clock arithmetic, congruences and remainders that bite back.',
    difficulty: 'Coming soon', level: 1, glyph: '%', hue: 268, locked: true
  },
  {
    id: 5, slug: 'combinatrix', title: 'Combinatrix', category: 'Combinatorics', filterGroup: 'soon',
    description: 'Permutations, combinations and the art of counting without counting.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2211', hue: 236, locked: true
  },
  {
    id: 6, slug: 'pigeonhole', title: 'Pigeonhole', category: 'Combinatorics', filterGroup: 'soon',
    description: 'Prove the inevitable with a very small number of very full holes.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2295', hue: 300, locked: true
  },
  {
    id: 7, slug: 'recurrence', title: 'Recurrence', category: 'Sequences & Series', filterGroup: 'soon',
    description: 'Find the rule that writes the next term before you do.',
    difficulty: 'Coming soon', level: 2, glyph: '\u21bb', hue: 210, locked: true
  },
  {
    id: 8, slug: 'treehouse', title: 'Treehouse', category: 'Trees & Traversal', filterGroup: 'soon',
    description: 'Roots, leaves and the gentle art of walking a tree.',
    difficulty: 'Coming soon', level: 2, glyph: '\u22a2', hue: 160, locked: true
  },
  {
    id: 9, slug: 'boolean-bash', title: 'Boolean Bash', category: 'Boolean Algebra', filterGroup: 'soon',
    description: 'Flip gates, simplify expressions, light the bulb.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2227', hue: 280, locked: true
  },
  {
    id: 10, slug: 'matrix', title: 'Matrix', category: 'Relations & Matrices', filterGroup: 'soon',
    description: 'Grids of numbers with a surprising amount of power.',
    difficulty: 'Coming soon', level: 3, glyph: '\u25a6', hue: 248, locked: true
  },
  {
    id: 11, slug: 'proof-mode', title: 'Proof Mode', category: 'Proof Techniques', filterGroup: 'soon',
    description: 'Induction, contradiction and the satisfying click of Q.E.D.',
    difficulty: 'Coming soon', level: 3, glyph: '\u22a8', hue: 195, locked: true
  },
  {
    id: 12, slug: 'hash-hunter', title: 'Hash Hunter', category: 'Functions & Relations', filterGroup: 'soon',
    description: 'Map inputs to outputs and crack the hash before the clock does.',
    difficulty: 'Coming soon', level: 2, glyph: '#', hue: 225, locked: true
  },
  {
    id: 13, slug: 'prime-time', title: 'Prime Time', category: 'Number Theory', filterGroup: 'soon',
    description: 'Primes, factors and the hunt for the next big one.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2119', hue: 310, locked: true
  },
  {
    id: 14, slug: 'crypto-key', title: 'Crypto Key', category: 'Number Theory', filterGroup: 'soon',
    description: 'Modular exponents and secrets hidden in plain sight.',
    difficulty: 'Coming soon', level: 3, glyph: '\u26bf', hue: 180, locked: true
  },
  {
    id: 15, slug: 'game-of-life', title: 'Game of Life', category: 'Cellular Automata', filterGroup: 'soon',
    description: 'Three rules, infinite worlds, one very stubborn glider.',
    difficulty: 'Coming soon', level: 3, glyph: '\u25c8', hue: 265, locked: true
  }
];

/* Expose for app.js (classic scripts share the global scope). */
window.GAMES = GAMES;

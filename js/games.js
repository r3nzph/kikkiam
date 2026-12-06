/* ==========================================================================
   DISCRETE MATH ARCADE — GAME CONFIGURATION
   --------------------------------------------------------------------------
   Single source of truth for the library. To add a game later:
   1. Fill in the fields below (id, title, category, description, difficulty,
      player, gameUrl, instructions...).
   2. Set `locked: false` and add `cover` art.
   3. Add `filterGroup` to one of: logic | sets | graphs | soon.

   Every live game plays inside the arcade — nothing opens a new tab.
   `player` decides how the modal fills its stage:
     'local' — an original game rendered directly in the page (js/logic-master.js)
     'embed' — the publisher's own page loaded into the modal iframe
   Covers are original pastel illustrations, NOT screenshots of linked sites.
   ========================================================================== */

const GAMES = [
  {
    id: 1,
    slug: 'logic-master',
    title: 'LOGIC MASTER',
    category: 'Logical Reasoning',
    filterGroup: 'logic',
    description: 'Challenge your thinking through interactive brain puzzles, problem-solving activities, and logical reasoning challenges.',
    longDescription: 'Challenge your thinking through interactive brain puzzles, problem-solving activities, and logical reasoning challenges.',
    difficulty: 'Intermediate',
    level: 2,
    tint: 'lavender',
    player: 'local',
    cover: 'assets/covers/logic-master-pastel.jpg',
    source: {
      name: 'Original',
      author: '',
      note: 'Built for this arcade'
    },
    tags: ['Propositions', 'Truth tables', 'Deduction puzzles'],
    instructions: [
      'Press Play now and a ten-question round starts in this window — no new tab, no loading another site.',
      'Judge propositions, evaluate AND / OR / NOT expressions, complete truth-table cells, test arguments and solve pattern and deduction puzzles.',
      'Every answer is marked immediately and explained. Read the rule, then use Back to arcade when you are done.'
    ],
    skills: ['Evaluate compound propositions', 'Read truth tables', 'Test arguments for validity', 'Solve pattern and deduction puzzles'],
    note: 'Plays inside the arcade · 10 questions per round',
    locked: false
  },
  {
    id: 2,
    slug: 'setify',
    title: 'SETIFY',
    category: 'Set Theory',
    filterGroup: 'sets',
    description: 'Explore set theory through interactive Venn diagrams. Answer real Venn diagram questions about sets, regions and counts using this Wordwall activity.',
    longDescription: 'Explore set theory through interactive Venn diagrams. Answer real Venn diagram questions about sets, regions and counts using this Wordwall activity.',
    difficulty: 'Foundational',
    level: 1,
    tint: 'blue',
    gameUrl: 'https://wordwall.net/embed/6ffd2eb4726843cd856fb3498840c1ab?themeId=1&templateId=5&fontStackId=0',
    player: 'embed',
    cover: 'assets/covers/setify-pastel.jpg',
    source: {
      name: 'Wordwall',
      author: '',
      note: 'Venn Diagram activity',
      url: 'https://wordwall.net/resource/11704717/venn-diagram'
    },
    tags: ['Venn diagrams', 'Set operations', 'Set notation'],
    instructions: [
      'Press Play now and the Wordwall Venn Diagram activity loads inside this window.',
      'Read each Venn diagram and choose the answer for the set or count it asks about.',
      'Use Back to arcade in the top bar to return to the library.'
    ],
    skills: ['Read and write set notation', 'Practise union, intersection and complement', 'Interpret Venn diagram regions'],
    note: 'Plays inside the arcade · Venn Diagram activity by Wordwall',
    locked: false
  },
  {
    id: 3,
    slug: 'graph-x',
    title: 'GRAPH X',
    category: 'Coordinate Geometry and Graphing',
    filterGroup: 'graphs',
    description: "Practice plotting points and identifying coordinates on the Cartesian coordinate plane through an interactive graphing game.",
    longDescription: "Practice plotting points and identifying coordinates on the Cartesian coordinate plane through an interactive graphing game.",
    difficulty: 'Foundational',
    level: 1,
    tint: 'sage',
    gameUrl: 'https://toytheater.com/popcorn/',
    player: 'embed',
    cover: 'assets/covers/graph-x-pastel.jpg',
    source: {
      name: 'Toy Theater',
      author: '',
      note: 'External game',
      url: 'https://toytheater.com/popcorn/'
    },
    tags: ['Coordinate plane', 'Plotting points', 'Ordered pairs'],
    instructions: [
      'Press Play now and Popcorn loads inside this window.',
      'Plot points and identify coordinates on the Cartesian coordinate plane.',
      'Use Back to arcade in the top bar to return to the library.'
    ],
    skills: ['Plot points on the coordinate plane', 'Identify x- and y-coordinates', 'Work with ordered pairs'],
    note: 'Plays inside the arcade · Popcorn by Toy Theater · coordinate-plane graphing',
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
    description: 'Recurrence relations: define each term of a sequence from the previous ones.',
    difficulty: 'Coming soon', level: 2, glyph: '\u21bb', hue: 210, locked: true
  },
  {
    id: 8, slug: 'treehouse', title: 'Treehouse', category: 'Trees & Traversal', filterGroup: 'soon',
    description: 'Rooted trees, leaves and the standard traversal orders.',
    difficulty: 'Coming soon', level: 2, glyph: '\u22a2', hue: 160, locked: true
  },
  {
    id: 9, slug: 'boolean-bash', title: 'Boolean Bash', category: 'Boolean Algebra', filterGroup: 'soon',
    description: 'Flip gates, simplify expressions, light the bulb.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2227', hue: 280, locked: true
  },
  {
    id: 10, slug: 'matrix', title: 'Matrix', category: 'Relations & Matrices', filterGroup: 'soon',
    description: 'Represent relations and graphs as matrices, and compute with them.',
    difficulty: 'Coming soon', level: 3, glyph: '\u25a6', hue: 248, locked: true
  },
  {
    id: 11, slug: 'proof-mode', title: 'Proof Mode', category: 'Proof Techniques', filterGroup: 'soon',
    description: 'Induction, contradiction and the satisfying click of Q.E.D.',
    difficulty: 'Coming soon', level: 3, glyph: '\u22a8', hue: 195, locked: true
  },
  {
    id: 12, slug: 'function-match', title: 'Function Match', category: 'Functions & Relations', filterGroup: 'soon',
    description: 'Injective, surjective and bijective functions, composition and inverse mappings.',
    difficulty: 'Coming soon', level: 2, glyph: '\u0192', hue: 225, locked: true
  },
  {
    id: 13, slug: 'prime-time', title: 'Prime Time', category: 'Number Theory', filterGroup: 'soon',
    description: 'Primes, divisibility and the fundamental theorem of arithmetic.',
    difficulty: 'Coming soon', level: 2, glyph: '\u2119', hue: 310, locked: true
  },
  {
    id: 14, slug: 'crypto-key', title: 'Crypto Key', category: 'Number Theory', filterGroup: 'soon',
    description: 'Modular exponentiation and the number theory behind public-key ciphers.',
    difficulty: 'Coming soon', level: 3, glyph: '\u26bf', hue: 180, locked: true
  },
  {
    id: 15, slug: 'graph-coloring', title: 'Chromatic', category: 'Graph Coloring', filterGroup: 'soon',
    description: 'Colour the vertices so no edge joins two vertices of the same colour.',
    difficulty: 'Coming soon', level: 3, glyph: '\u25c8', hue: 265, locked: true
  }
];

/* Expose for app.js (classic scripts share the global scope). */
window.GAMES = GAMES;

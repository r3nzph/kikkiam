/* ==========================================================================
   GRAPH X — playable graph theory game
   Answers are computed from each graph model (vertices, edges, degrees,
   connectivity, cycles, BFS shortest paths, trees). Vanilla JS.
   ========================================================================== */
(function () {
  'use strict';

  const ROUND = 10;
  const $ = (sel) => document.querySelector(sel);
  const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ------------------------------- GRAPHS ------------------------------- */
  const GRAPHS = [
    {
      name: 'G1',
      vertices: [
        { id: 'A', x: 160, y: 45 },
        { id: 'B', x: 75, y: 105 },
        { id: 'C', x: 245, y: 105 },
        { id: 'D', x: 160, y: 125 },
        { id: 'E', x: 90, y: 195 },
        { id: 'F', x: 232, y: 195 }
      ],
      edges: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['D', 'E'], ['D', 'F']]
    },
    {
      name: 'G2',
      vertices: [
        { id: 'A', x: 70, y: 60 },
        { id: 'B', x: 238, y: 60 },
        { id: 'C', x: 238, y: 185 },
        { id: 'D', x: 70, y: 185 },
        { id: 'E', x: 152, y: 122 }
      ],
      edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'E']]
    },
    {
      name: 'G3',
      vertices: [
        { id: 'A', x: 55, y: 60 },
        { id: 'B', x: 130, y: 60 },
        { id: 'C', x: 92, y: 140 },
        { id: 'D', x: 220, y: 165 },
        { id: 'E', x: 285, y: 90 }
      ],
      edges: [['A', 'B'], ['B', 'C'], ['D', 'E']]
    },
    {
      name: 'G4',
      vertices: [
        { id: 'A', x: 55, y: 70 },
        { id: 'B', x: 160, y: 45 },
        { id: 'C', x: 265, y: 75 },
        { id: 'D', x: 95, y: 185 },
        { id: 'E', x: 212, y: 180 }
      ],
      edges: [['A', 'B'], ['B', 'C'], ['A', 'D'], ['D', 'E'], ['E', 'C'], ['B', 'E']]
    },
    {
      name: 'G5',
      vertices: [
        { id: 'A', x: 160, y: 120 },
        { id: 'B', x: 62, y: 48 },
        { id: 'C', x: 258, y: 48 },
        { id: 'D', x: 62, y: 192 },
        { id: 'E', x: 258, y: 192 }
      ],
      edges: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E']]
    },
    {
      name: 'G6',
      vertices: [
        { id: 'A', x: 42, y: 70 },
        { id: 'B', x: 120, y: 118 },
        { id: 'C', x: 205, y: 58 },
        { id: 'D', x: 280, y: 130 },
        { id: 'E', x: 165, y: 198 }
      ],
      edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['B', 'E']]
    }
  ];

  /* ---------------------------- GRAPH ALGORITHMS ------------------------ */
  const neighbors = (g, id) =>
    g.edges.reduce((acc, [a, b]) => {
      if (a === id) acc.push(b);
      if (b === id) acc.push(a);
      return acc;
    }, []);

  function bfs(g, start) {
    const dist = { [start]: 0 };
    const prev = {};
    const queue = [start];
    while (queue.length) {
      const v = queue.shift();
      for (const w of neighbors(g, v)) {
        if (dist[w] === undefined) {
          dist[w] = dist[v] + 1;
          prev[w] = v;
          queue.push(w);
        }
      }
    }
    return { dist, prev };
  }

  function components(g) {
    const seen = new Set();
    const groups = [];
    g.vertices.forEach((v) => {
      if (seen.has(v.id)) return;
      const { dist } = bfs(g, v.id);
      const group = Object.keys(dist);
      group.forEach((id) => seen.add(id));
      groups.push(group);
    });
    return groups;
  }

  const isConnected = (g) => components(g).length === 1;
  const degree = (g, id) => neighbors(g, id).length;

  function findCycle(g) {
    const visited = new Set();
    const parent = {};
    let cycle = null;

    function dfs(v, p) {
      visited.add(v);
      parent[v] = p;
      for (const w of neighbors(g, v)) {
        if (cycle) return;
        if (!visited.has(w)) {
          dfs(w, v);
        } else if (w !== p) {
          const path = [v];
          let cur = v;
          while (cur !== w && cur !== undefined) {
            cur = parent[cur];
            if (cur === undefined) break;
            path.push(cur);
          }
          if (cur === w) cycle = path;
        }
      }
    }

    g.vertices.forEach((v) => {
      if (!visited.has(v.id) && !cycle) dfs(v.id, undefined);
    });
    return cycle;
  }

  function shortestPath(g, a, b) {
    const { dist, prev } = bfs(g, a);
    if (dist[b] === undefined) return null;
    const path = [b];
    let cur = b;
    while (cur !== a) {
      cur = prev[cur];
      path.push(cur);
    }
    return { dist: dist[b], path: path.reverse() };
  }

  /* ---------------------------- OPTION HELPERS -------------------------- */
  function numericOptions(answer, min) {
    const values = new Set([answer]);
    for (const delta of shuffle([-2, -1, 1, 2, 3, -3])) {
      if (values.size >= 4) break;
      const candidate = answer + delta;
      if (candidate >= min) values.add(candidate);
    }
    let extra = answer + 4;
    while (values.size < 4) {
      if (extra >= min) values.add(extra);
      extra += 1;
    }
    return shuffle(Array.from(values)).map((v) => ({ label: String(v), correct: v === answer }));
  }

  function booleanOptions(answer) {
    return shuffle([
      { label: 'Yes', correct: answer },
      { label: 'No', correct: !answer }
    ]);
  }

  /* --------------------------- GRAPH RENDERING -------------------------- */
  function graphMarkup(g, highlight) {
    const byId = {};
    g.vertices.forEach((v) => { byId[v.id] = v; });

    const edges = g.edges.map(([a, b]) => {
      const va = byId[a];
      const vb = byId[b];
      return `<line class="g-edge" x1="${va.x}" y1="${va.y}" x2="${vb.x}" y2="${vb.y}"/>`;
    }).join('');

    const vertices = g.vertices.map((v) => `
      <g class="g-vertex ${v.id === highlight ? 'is-target' : ''}">
        <circle cx="${v.x}" cy="${v.y}" r="18"/>
        <text x="${v.x}" y="${v.y + 1}">${v.id}</text>
      </g>`).join('');

    return `
      <div class="graph-figure">
        <svg viewBox="0 0 320 232" role="img" aria-label="Graph with ${g.vertices.length} vertices and ${g.edges.length} edges">
          ${edges}
          ${vertices}
        </svg>
        <p class="g-caption">Graph ${g.name}</p>
      </div>`;
  }

  /* --------------------------- QUESTION BUILDERS ------------------------ */
  const VERTEX_TEXT = (g) => g.vertices.map((v) => v.id).join(', ');

  function makeQuestion(type, g) {
    switch (type) {
      case 'vertices':
        return {
          type: 'Graph identification',
          prompt: 'How many vertices does this graph have?',
          graph: g,
          options: numericOptions(g.vertices.length, 1),
          why: `The vertices are the labelled points: ${VERTEX_TEXT(g)}. Counting them gives ${g.vertices.length}.`
        };

      case 'edges':
        return {
          type: 'Graph identification',
          prompt: 'How many edges does this graph have?',
          graph: g,
          options: numericOptions(g.edges.length, 0),
          why: `Each line joins two vertices; this graph has ${g.edges.length} edge${g.edges.length === 1 ? '' : 's'}.`
        };

      case 'degree': {
        const vertex = pick(g.vertices);
        const d = degree(g, vertex.id);
        return {
          type: 'Vertex degree',
          prompt: `What is the degree of the highlighted vertex ${vertex.id}?`,
          graph: g,
          highlight: vertex.id,
          options: numericOptions(d, 0),
          why: `The degree counts the edges touching ${vertex.id}. It is incident to ${d} edge${d === 1 ? '' : 's'}, so its degree is ${d}.`
        };
      }

      case 'connected': {
        const conn = isConnected(g);
        const groups = components(g);
        return {
          type: 'Connectivity',
          prompt: 'Is this graph connected?',
          graph: g,
          options: booleanOptions(conn),
          why: conn
            ? 'Every vertex can be reached from every other vertex, so the graph is connected.'
            : `The graph splits into separate components: ${groups.map((grp) => `{${grp.join(', ')}}`).join(' and ')}. No path joins one component to the other.`
        };
      }

      case 'cycle': {
        const cycle = findCycle(g);
        return {
          type: 'Paths & cycles',
          prompt: 'Does this graph contain a cycle?',
          graph: g,
          options: booleanOptions(Boolean(cycle)),
          why: cycle
            ? `Yes — for example ${cycle.concat(cycle[0]).join(' \u2192 ')} returns to its starting vertex without reusing an edge.`
            : 'There is no cycle: you cannot return to a starting vertex along distinct edges. This graph is a forest.'
        };
      }

      case 'path': {
        const groups = components(g).filter((grp) => grp.length >= 2);
        const group = pick(groups);
        let a = pick(group);
        let b = pick(group.filter((id) => id !== a));
        let route = shortestPath(g, a, b);
        let attempts = 0;
        while ((!route || route.dist === 0) && attempts < 20) {
          attempts += 1;
          a = pick(group);
          b = pick(group.filter((id) => id !== a));
          route = shortestPath(g, a, b);
        }
        if (!route) {
          return makeQuestion('vertices', g);
        }
        return {
          type: 'Shortest path',
          prompt: `What is the length, in edges, of the shortest path from ${a} to ${b}?`,
          graph: g,
          options: numericOptions(route.dist, 1),
          why: `A shortest route is ${route.path.join(' \u2192 ')}, which uses ${route.dist} edge${route.dist === 1 ? '' : 's'}.`
        };
      }

      case 'tree': {
        const tree = isConnected(g) && g.edges.length === g.vertices.length - 1;
        return {
          type: 'Graph classification',
          prompt: 'Is this graph a tree?',
          graph: g,
          options: booleanOptions(tree),
          why: tree
            ? `A tree is connected and has exactly one fewer edge than vertices. Here ${g.vertices.length} vertices and ${g.edges.length} edges: connected with ${g.vertices.length - 1} = ${g.edges.length}.`
            : `It is not a tree. A tree must be connected and have exactly ${g.vertices.length - 1} edges; this graph is ${isConnected(g) ? 'connected' : 'disconnected'} with ${g.edges.length} edges.`
        };
      }

      default:
        return null;
    }
  }

  function buildRound() {
    const types = ['vertices', 'edges', 'degree', 'connected', 'cycle', 'path', 'tree', 'degree', 'path', 'cycle'];
    const pool = shuffle(GRAPHS);
    return types.map((type, i) => makeQuestion(type, pool[i % pool.length]));
  }

  /* -------------------------------- STATE ------------------------------- */
  const state = { questions: [], index: 0, score: 0, answered: false };

  const launch = $('#launch');
  const play = $('#play');
  const results = $('#results');
  const card = $('#questionCard');
  const feedback = $('#feedback');
  const nextBtn = $('#nextBtn');
  const bar = $('#bar');
  const counter = $('#counter');
  const scoreHud = $('#scoreHud');
  const hudTotal = $('#hudTotal');

  function startRound() {
    state.questions = buildRound();
    state.index = 0;
    state.score = 0;
    state.answered = false;
    scoreHud.textContent = '0';
    hudTotal.textContent = String(ROUND);
    launch.hidden = true;
    results.hidden = true;
    play.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    state.answered = false;

    counter.textContent = `Question ${state.index + 1} of ${ROUND}`;
    bar.style.width = `${(state.index / ROUND) * 100}%`;

    card.innerHTML = `
      <span class="q-type">${q.type}</span>
      <h2 class="q-prompt">${q.prompt}</h2>
      ${graphMarkup(q.graph, q.highlight)}
      <div class="options" role="group" aria-label="Answer choices"></div>
    `;

    const wrap = card.querySelector('.options');
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.innerHTML = `<span class="option-key">${String.fromCharCode(65 + i)}</span><span>${opt.label}</span>`;
      btn.addEventListener('click', () => answer(btn, opt, q));
      wrap.appendChild(btn);
    });

    feedback.hidden = true;
    feedback.className = 'feedback';
    nextBtn.hidden = true;
    nextBtn.textContent = state.index === ROUND - 1 ? 'See results' : 'Next question';

    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = '';
  }

  function answer(chosenBtn, option, q) {
    if (state.answered) return;
    state.answered = true;

    const buttons = Array.from(card.querySelectorAll('.option'));
    buttons.forEach((btn) => { btn.disabled = true; });
    buttons.forEach((btn, i) => {
      if (q.options[i].correct) btn.classList.add('is-correct');
      else if (btn === chosenBtn) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    if (option.correct) {
      state.score += 1;
      scoreHud.textContent = String(state.score);
      feedback.className = 'feedback is-good';
      feedback.innerHTML = `<strong>Correct</strong>${q.why}`;
    } else {
      feedback.className = 'feedback is-bad';
      feedback.innerHTML = `<strong>Not quite</strong>${q.why}`;
    }

    feedback.hidden = false;
    nextBtn.hidden = false;
    bar.style.width = `${((state.index + 1) / ROUND) * 100}%`;
    nextBtn.focus({ preventScroll: true });
  }

  function next() {
    state.index += 1;
    if (state.index >= ROUND) {
      showResults();
      return;
    }
    renderQuestion();
  }

  function showResults() {
    play.hidden = true;
    results.hidden = false;
    $('#finalScore').textContent = String(state.score);

    let message;
    if (state.score === ROUND) message = 'Perfect round. Vertices, edges, cycles and connectivity all mastered.';
    else if (state.score >= 8) message = 'Sharp graph reading. Replay for a clean sweep.';
    else if (state.score >= 5) message = 'Good progress. Watch for cycles hidden inside larger shapes, then try again.';
    else message = 'Graphs reward careful reading. Count the marked points and lines, then replay.';
    $('#resultMessage').textContent = message;

    bar.style.width = '100%';
    scoreHud.textContent = String(state.score);
  }

  /* -------------------------------- INIT -------------------------------- */
  $('#startGame').addEventListener('click', startRound);
  $('#replay').addEventListener('click', startRound);
  nextBtn.addEventListener('click', next);

  document.querySelectorAll('[data-back-arcade]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (window.self !== window.top) {
        e.preventDefault();
        window.parent.postMessage({ type: 'arcade:close' }, '*');
      }
    });
  });
})();

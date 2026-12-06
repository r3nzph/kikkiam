/* ==========================================================================
   SETIFY — playable set theory game
   Mix: set-operation questions (union, intersection, difference, complement)
   and interactive Venn-diagram shading challenges. Vanilla JS.
   ========================================================================== */
(function () {
  'use strict';

  const ROUND = 8;
  const UNIVERSE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const $ = (sel) => document.querySelector(sel);
  const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ------------------------------ SET HELPERS --------------------------- */
  const sortSet = (s) => Array.from(new Set(s)).sort((a, b) => a - b);
  const keyOf = (s) => sortSet(s).join(',');
  const fmt = (s) => {
    const arr = sortSet(s);
    return arr.length ? `{${arr.join(', ')}}` : '\u2205';
  };
  const has = (set, value) => set.indexOf(value) !== -1;
  const union = (a, b) => a.concat(b);
  const inter = (a, b) => a.filter((v) => has(b, v));
  const diff = (a, b) => a.filter((v) => !has(b, v));
  const comp = (a) => UNIVERSE.filter((v) => !has(a, v));

  function randomSet() {
    let set;
    do {
      set = UNIVERSE.filter(() => Math.random() < 0.45);
    } while (set.length < 2 || set.length > 7);
    return set;
  }

  /* --------------------------- QUESTION BUILDERS ------------------------ */
  const OPS = [
    {
      symbol: 'A \u222A B',
      name: 'union',
      apply: union,
      why: 'The union keeps every element that appears in A or in B (or both).'
    },
    {
      symbol: 'A \u2229 B',
      name: 'intersection',
      apply: inter,
      why: 'The intersection keeps only elements that appear in both A and B.'
    },
    {
      symbol: 'A \u2212 B',
      name: 'difference',
      apply: diff,
      why: 'A \u2212 B keeps the elements of A that are not in B.'
    },
    {
      symbol: 'A\u2032',
      name: 'complement',
      apply: (a) => comp(a),
      why: 'A\u2032 (the complement) is every element of the universe U that is not in A.'
    }
  ];

  /* --------------------------- QUESTION HELPERS ------------------------- */
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
    return true;
  };

  function numberOptions(answer, min) {
    const values = new Set([answer]);
    for (const delta of shuffle([-3, -2, -1, 1, 2, 3, 4])) {
      if (values.size >= 4) break;
      const candidate = answer + delta;
      if (candidate >= min) values.add(candidate);
    }
    let extra = answer + 5;
    while (values.size < 4) {
      values.add(extra);
      extra += 1;
    }
    return shuffle(Array.from(values)).map((v) => ({ label: String(v), correct: v === answer }));
  }

  const NOTATION_SPECS = [
    { notation: 'x is even', pred: (v) => v % 2 === 0 },
    { notation: 'x is odd', pred: (v) => v % 2 === 1 },
    { notation: 'x is a multiple of 3', pred: (v) => v % 3 === 0 },
    { notation: 'x > 6', pred: (v) => v > 6 },
    { notation: 'x is prime', pred: (v) => isPrime(v) }
  ];

  const VALID_IDENTITIES = [
    {
      statement: 'A \u222A (B \u2229 C) = (A \u222A B) \u2229 (A \u222A C)',
      law: 'distributive law (union over intersection)',
      why: 'Union distributes over intersection: an element is in the left side exactly when it is in A, or in both B and C.'
    },
    {
      statement: 'A \u2229 (B \u222A C) = (A \u2229 B) \u222A (A \u2229 C)',
      law: 'distributive law (intersection over union)',
      why: 'Intersection distributes over union: an element is in A and in at least one of B or C exactly when it lies in A \u2229 B or in A \u2229 C.'
    },
    {
      statement: '(A \u222A B)\u2032 = A\u2032 \u2229 B\u2032',
      law: 'De Morgan\u2019s law',
      why: 'De Morgan\u2019s law: an element outside A \u222A B is in neither A nor B, so it belongs to A\u2032 \u2229 B\u2032.'
    },
    {
      statement: '(A \u2229 B)\u2032 = A\u2032 \u222A B\u2032',
      law: 'De Morgan\u2019s law',
      why: 'De Morgan\u2019s law: an element fails to be in both A and B exactly when it is missing from A or missing from B.'
    },
    {
      statement: 'A \u222A \u2205 = A',
      law: 'identity law',
      why: 'The empty set contributes no elements, so adding it to A leaves A unchanged.'
    },
    {
      statement: 'A \u2229 U = A',
      law: 'identity law',
      why: 'Every element of A already lies in the universal set, so intersecting with U keeps exactly A.'
    },
    {
      statement: 'A \u222A (A \u2229 B) = A',
      law: 'absorption law',
      why: 'A \u2229 B is entirely contained in A, so adding it to A adds nothing new.'
    }
  ];

  const INVALID_IDENTITIES = [
    'A \u2229 (B \u222A C) = (A \u2229 B) \u222A C',
    'A \u222A (B \u2229 C) = (A \u222A B) \u2229 C',
    '(A \u222A B)\u2032 = A\u2032 \u222A B\u2032',
    '(A \u2229 B)\u2032 = A\u2032 \u2229 B\u2032',
    'A \u2212 B = B \u2212 A',
    'A \u222A \u2205 = \u2205',
    'A \u2229 U = U',
    'A \u222A (A \u2229 B) = B'
  ];

  /* --------------------------- QUESTION BUILDERS ------------------------ */
  function subsetQuestion() {
    const n = 3 + Math.floor(Math.random() * 3);
    const A = sortSet(shuffle(UNIVERSE).slice(0, n));
    const mode = pick(['subsets', 'proper', 'power']);
    const total = 2 ** n;
    const answer = mode === 'proper' ? total - 1 : total;
    const prompt = mode === 'subsets'
      ? 'How many subsets does set A have?'
      : mode === 'proper'
        ? 'How many proper subsets does set A have?'
        : 'How many elements does the power set P(A) contain?';
    const why = mode === 'proper'
      ? `A has ${n} elements, so it has 2^${n} = ${total} subsets. Excluding A itself leaves ${total - 1} proper subsets.`
      : mode === 'power'
        ? `The power set P(A) is the set of all subsets of A. With ${n} elements, each either included or excluded, A has 2^${n} = ${total} subsets, so |P(A)| = ${total}.`
        : `Each of the ${n} elements of A is either included in a subset or not, so there are 2^${n} = ${total} subsets in total.`;
    return {
      type: 'Subsets & power sets',
      prompt,
      context: `A = ${fmt(A)}`,
      options: numberOptions(answer, 0),
      why
    };
  }

  function cartesianQuestion() {
    const A = sortSet(shuffle(UNIVERSE).slice(0, 2 + Math.floor(Math.random() * 2)));
    let B = sortSet(shuffle(UNIVERSE).slice(0, 2 + Math.floor(Math.random() * 2)));
    let guard = 0;
    while (B.every((v) => has(A, v)) && guard < 30) {
      guard += 1;
      B = sortSet(shuffle(UNIVERSE).slice(0, 2 + Math.floor(Math.random() * 2)));
    }
    const context = `A = ${fmt(A)}   \u00B7   B = ${fmt(B)}`;

    if (Math.random() < 0.55) {
      const answer = A.length * B.length;
      return {
        type: 'Cartesian product',
        prompt: 'How many ordered pairs belong to A \u00D7 B?',
        context,
        options: numberOptions(answer, 1),
        why: `A \u00D7 B is the set of all ordered pairs (a, b) with a \u2208 A and b \u2208 B, so it has |A| \u00B7 |B| = ${A.length} \u00B7 ${B.length} = ${answer} elements.`
      };
    }

    const correct = [pick(A), pick(B)];
    const universe = sortSet(A.concat(B));
    const wrongPool = [];
    universe.forEach((x) => {
      universe.forEach((y) => {
        if (!(has(A, x) && has(B, y))) wrongPool.push([x, y]);
      });
    });
    const wrong = shuffle(wrongPool).slice(0, 3);
    const options = shuffle([
      { label: `(${correct[0]}, ${correct[1]})`, correct: true },
      ...wrong.map((p) => ({ label: `(${p[0]}, ${p[1]})`, correct: false }))
    ]);
    return {
      type: 'Cartesian product',
      prompt: 'Which ordered pair belongs to A \u00D7 B?',
      context,
      options,
      why: `A \u00D7 B contains exactly the ordered pairs whose first coordinate is in A and whose second coordinate is in B, such as (${correct[0]}, ${correct[1]}). Order matters, so (${correct[1]}, ${correct[0]}) is a different pair.`
    };
  }

  function notationQuestion() {
    const spec = pick(NOTATION_SPECS);
    const correct = UNIVERSE.filter(spec.pred);
    const candidates = NOTATION_SPECS.filter((s) => s !== spec).map((s) => UNIVERSE.filter(s.pred));
    candidates.push(UNIVERSE.filter((v) => !spec.pred(v)));

    const seen = new Set([keyOf(correct)]);
    const wrong = [];
    for (const candidate of shuffle(candidates)) {
      const k = keyOf(candidate);
      if (seen.has(k) || candidate.length === 0) continue;
      seen.add(k);
      wrong.push(candidate);
      if (wrong.length === 3) break;
    }

    const options = shuffle([
      { label: fmt(correct), correct: true },
      ...wrong.map((s) => ({ label: fmt(s), correct: false }))
    ]);
    return {
      type: 'Roster notation',
      prompt: `Which roster form represents S = {x \u2208 U : ${spec.notation}}?`,
      context: `U = ${fmt(UNIVERSE)}`,
      options,
      why: `Roster form lists every element of U that satisfies the condition. Here S = ${fmt(correct)}.`
    };
  }

  function identityQuestion() {
    const correct = pick(VALID_IDENTITIES);
    const wrong = shuffle(INVALID_IDENTITIES).slice(0, 3);
    const options = shuffle([
      { label: correct.statement, correct: true },
      ...wrong.map((statement) => ({ label: statement, correct: false }))
    ]);
    return {
      type: 'Set identities',
      prompt: 'Which identity holds for all sets A, B and C?',
      options,
      why: `${correct.statement} is the ${correct.law}. ${correct.why}`
    };
  }

  function operationQuestion() {
    let A = randomSet();
    let B = randomSet();
    while (keyOf(A) === keyOf(B)) B = randomSet();

    const op = pick(OPS);
    const answer = sortSet(op.apply(A, B));
    const answerKey = keyOf(answer);

    const pool = [
      union(A, B), inter(A, B), diff(A, B), diff(B, A), comp(A), comp(B), A, B
    ];
    const seen = new Set([answerKey]);
    const distractors = [];
    for (const candidate of shuffle(pool)) {
      const k = keyOf(candidate);
      if (seen.has(k)) continue;
      seen.add(k);
      distractors.push(sortSet(candidate));
      if (distractors.length === 3) break;
    }
    let guard = 0;
    while (distractors.length < 3 && guard < 300) {
      guard += 1;
      const candidate = randomSet();
      const k = keyOf(candidate);
      if (seen.has(k)) continue;
      seen.add(k);
      distractors.push(sortSet(candidate));
    }

    const options = shuffle([
      { label: fmt(answer), correct: true },
      ...distractors.map((s) => ({ label: fmt(s), correct: false }))
    ]);

    return {
      type: 'Set operation',
      prompt: `Find ${op.symbol}.`,
      context: `U = ${fmt(UNIVERSE)}   \u00B7   A = ${fmt(A)}   \u00B7   B = ${fmt(B)}`,
      options,
      why: `${op.why} Here ${op.symbol} = ${fmt(answer)}.`
    };
  }

  const VENN_TASKS = [
    { target: 'A', regions: ['a', 'both'], why: 'A is the whole left circle, including the overlap.' },
    { target: 'B', regions: ['b', 'both'], why: 'B is the whole right circle, including the overlap.' },
    { target: 'A \u222A B', regions: ['a', 'b', 'both'], why: 'The union covers both circles completely.' },
    { target: 'A \u2229 B', regions: ['both'], why: 'The intersection is only the overlapping lens.' },
    { target: 'A \u2212 B', regions: ['a'], why: 'A \u2212 B is the part of A outside B.' },
    { target: 'B \u2212 A', regions: ['b'], why: 'B \u2212 A is the part of B outside A.' },
    { target: '(A \u222A B)\u2032', regions: ['outside'], why: 'The complement of the union is everything outside both circles.' },
    { target: '(A \u2229 B)\u2032', regions: ['a', 'b', 'outside'], why: 'Everything except the overlap: both exclusive regions and the outside.' },
    { target: 'A \u222A B\u2032', regions: ['a', 'both', 'outside'], why: 'All of A, plus everything outside B (which includes the outside region).' },
    { target: 'A\u2032 \u2229 B', regions: ['b'], why: 'The elements of B that are not in A: the right-only region.' }
  ];

  function vennQuestion(task) {
    return {
      type: 'Venn diagram',
      prompt: 'Shade exactly the set shown below.',
      venn: task
    };
  }

  function buildRound() {
    const task = pick(VENN_TASKS);
    const questions = [
      operationQuestion(),
      operationQuestion(),
      operationQuestion(),
      subsetQuestion(),
      cartesianQuestion(),
      notationQuestion(),
      identityQuestion(),
      vennQuestion(task)
    ];
    return shuffle(questions);
  }

  /* -------------------------------- STATE ------------------------------- */
  const state = {
    questions: [],
    index: 0,
    score: 0,
    answered: false,
    selected: new Set(),
    locked: false
  };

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

  function vennMarkup() {
    return `
      <div class="venn-layout">
        <div class="venn-figure">
          <svg viewBox="0 0 320 240" role="img" aria-label="Two-set Venn diagram. Click a region to shade it.">
            <defs>
              <mask id="vennMaskA">
                <rect width="320" height="240" fill="#fff"/>
                <circle cx="195" cy="120" r="82" fill="#000"/>
              </mask>
              <mask id="vennMaskB">
                <rect width="320" height="240" fill="#fff"/>
                <circle cx="135" cy="120" r="82" fill="#000"/>
              </mask>
              <clipPath id="vennClipA"><circle cx="135" cy="120" r="82"/></clipPath>
              <linearGradient id="vennFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#AACBE0" stop-opacity="0.95"/>
                <stop offset="1" stop-color="#9FC4DA" stop-opacity="0.95"/>
              </linearGradient>
            </defs>
            <rect class="v-region" data-region="outside" width="320" height="240"/>
            <circle class="v-region" data-region="a" cx="135" cy="120" r="82" mask="url(#vennMaskA)"/>
            <circle class="v-region" data-region="b" cx="195" cy="120" r="82" mask="url(#vennMaskB)"/>
            <circle class="v-region" data-region="both" cx="195" cy="120" r="82" clip-path="url(#vennClipA)"/>
            <circle class="v-outline" cx="135" cy="120" r="82"/>
            <circle class="v-outline" cx="195" cy="120" r="82"/>
            <text class="v-label" x="52" y="48">A</text>
            <text class="v-label" x="260" y="48">B</text>
            <text class="v-universe" x="12" y="22">U</text>
          </svg>
        </div>
        <div class="venn-side">
          <p>Click any region to shade it. Click again to remove the paint.</p>
          <p class="q-hint">Target set</p>
          <div class="venn-target" id="vennTarget"></div>
          <div class="venn-actions">
            <button class="gbtn gbtn-primary" id="checkVenn" type="button">Check shading</button>
            <button class="gbtn gbtn-ghost" id="clearVenn" type="button">Clear</button>
          </div>
        </div>
      </div>`;
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    state.answered = false;
    state.locked = false;
    state.selected = new Set();

    counter.textContent = `Challenge ${state.index + 1} of ${ROUND}`;
    bar.style.width = `${(state.index / ROUND) * 100}%`;
    feedback.hidden = true;
    feedback.className = 'feedback';
    nextBtn.hidden = true;
    nextBtn.textContent = state.index === ROUND - 1 ? 'See results' : 'Next challenge';

    if (q.venn) {
      card.innerHTML = `
        <span class="q-type">Venn diagram</span>
        <h2 class="q-prompt">${q.prompt}</h2>
        ${vennMarkup()}
      `;
      const target = card.querySelector('#vennTarget');
      target.textContent = q.venn.target;

      const regions = Array.from(card.querySelectorAll('.v-region'));
      regions.forEach((region) => {
        region.addEventListener('click', () => {
          if (state.locked) return;
          const name = region.dataset.region;
          if (state.selected.has(name)) state.selected.delete(name);
          else state.selected.add(name);
          regions.forEach((r) => {
            if (r.dataset.region === name) r.classList.toggle('is-on', state.selected.has(name));
          });
        });
      });

      card.querySelector('#clearVenn').addEventListener('click', () => {
        if (state.locked) return;
        state.selected.clear();
        regions.forEach((r) => r.classList.remove('is-on'));
      });

      card.querySelector('#checkVenn').addEventListener('click', () => checkVenn(q));
    } else {
      card.innerHTML = `
        <span class="q-type">${q.type}</span>
        <h2 class="q-prompt">${q.prompt}</h2>
        <p class="q-context">${q.context}</p>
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
    }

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

  function checkVenn(q) {
    if (state.answered) return;
    state.answered = true;
    state.locked = true;

    const correct = new Set(q.venn.regions);
    const chosen = state.selected;
    const same = correct.size === chosen.size && Array.from(correct).every((r) => chosen.has(r));

    const regions = Array.from(card.querySelectorAll('.v-region'));
    const checkBtn = card.querySelector('#checkVenn');
    const clearBtn = card.querySelector('#clearVenn');
    if (checkBtn) checkBtn.disabled = true;
    if (clearBtn) clearBtn.disabled = true;

    if (same) {
      state.score += 1;
      scoreHud.textContent = String(state.score);
      feedback.className = 'feedback is-good';
      feedback.innerHTML = `<strong>Correct</strong>${q.venn.target} is exactly the shaded region. ${q.venn.why}`;
    } else {
      // Reveal the correct shading so the player can compare.
      regions.forEach((r) => r.classList.toggle('is-on', correct.has(r.dataset.region)));
      feedback.className = 'feedback is-bad';
      feedback.innerHTML = `<strong>Not quite</strong>${q.venn.why} The correct regions are shown on the diagram.`;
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
    if (state.score === ROUND) message = 'Flawless. Unions, intersections, complements and shading all under control.';
    else if (state.score >= 6) message = 'Strong round. One more pass and the notation will feel automatic.';
    else if (state.score >= 4) message = 'Good foundation. Pay attention to the difference between \u2212 and \u2032, then replay.';
    else message = 'Sets take practice. Read the explanations, then take another round.';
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

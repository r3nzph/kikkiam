/* ==========================================================================
   LOGIC MASTER — playable mathematical logic game
   Question mix: truth-value evaluation, truth-table cells, propositions,
   inferences and logical equivalences. Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  'use strict';

  const ROUND = 10;
  const $ = (sel) => document.querySelector(sel);
  const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const boolWord = (v) => (v ? 'True' : 'False');

  /* ----------------------------- DATA ---------------------------------- */
  // Each expression is paired with its own evaluator so answers are computed,
  // never hard-coded.
  const EXPRESSIONS = [
    { text: 'P \u2227 Q', fn: (p, q) => p && q },
    { text: 'P \u2228 Q', fn: (p, q) => p || q },
    { text: '\u00ACP \u2227 Q', fn: (p, q) => !p && q },
    { text: 'P \u2227 \u00ACQ', fn: (p, q) => p && !q },
    { text: 'P \u2192 Q', fn: (p, q) => !p || q },
    { text: '\u00ACP \u2192 Q', fn: (p, q) => p || q },
    { text: 'P \u2192 \u00ACQ', fn: (p, q) => !p || !q },
    { text: '\u00AC(P \u2227 Q)', fn: (p, q) => !(p && q) },
    { text: '\u00AC(P \u2228 Q)', fn: (p, q) => !p && !q },
    { text: 'P \u2228 \u00ACQ', fn: (p, q) => p || !q },
    { text: '(P \u2228 Q) \u2227 \u00AC(P \u2227 Q)', fn: (p, q) => (p || q) && !(p && q) },
    { text: 'P \u2194 Q', fn: (p, q) => (p && q) || (!p && !q) },
    { text: '(P \u2192 Q) \u2227 (Q \u2192 P)', fn: (p, q) => (!p || q) && (!q || p) },
    { text: '\u00AC(P \u2192 Q)', fn: (p, q) => p && !q }
  ];

  const CONCEPTS = [
    {
      q: 'A proposition is a statement that is either true or false, but not both.',
      a: true,
      why: 'That is the definition of a proposition: it has exactly one truth value.'
    },
    {
      q: '\u201CClose the door.\u201D is a proposition.',
      a: false,
      why: 'A command has no truth value, so it is not a proposition.'
    },
    {
      q: 'P \u2192 Q is false only when P is true and Q is false.',
      a: true,
      why: 'Material implication fails in exactly one case: a true premise with a false conclusion.'
    },
    {
      q: 'P \u2227 Q is true when at least one of P or Q is true.',
      a: false,
      why: 'AND requires both to be true. \u201CAt least one\u201D describes OR.'
    },
    {
      q: '\u00AC(P \u2228 Q) is logically equivalent to \u00ACP \u2227 \u00ACQ.',
      a: true,
      why: 'De Morgan\u2019s law: negating a disjunction negates each part and switches OR to AND.'
    },
    {
      q: 'The converse of P \u2192 Q is Q \u2192 P.',
      a: true,
      why: 'Swapping premise and conclusion gives the converse.'
    },
    {
      q: 'P \u2192 Q is logically equivalent to its converse Q \u2192 P.',
      a: false,
      why: 'Implication and converse differ. P \u2192 Q is equivalent to its contrapositive \u00ACQ \u2192 \u00ACP.'
    },
    {
      q: '\u201Cx + 1 > 3\u201D is a proposition even when x is not specified.',
      a: false,
      why: 'Its truth depends on x, so it is a predicate, not a proposition.'
    },
    {
      q: 'P \u2228 \u00ACP is a tautology.',
      a: true,
      why: 'A statement is either true or false, so P \u2228 \u00ACP is always true.'
    },
    {
      q: 'P \u2227 \u00ACP is satisfiable.',
      a: false,
      why: 'It is a contradiction: P and \u00ACP can never both be true.'
    },
    {
      q: '\u201C7 is an even number\u201D is a proposition.',
      a: true,
      why: 'It is a declarative statement, and it is false. That still makes it a proposition.'
    },
    {
      q: 'P \u2194 Q is true exactly when P and Q have the same truth value.',
      a: true,
      why: 'A biconditional asserts that the two statements always agree in truth value: both true or both false.'
    },
    {
      q: 'P \u2194 Q is equivalent to (P \u2192 Q) \u2227 (Q \u2192 P).',
      a: true,
      why: 'The biconditional is the conjunction of both implications, which is why it is true only when the truth values match.'
    }
  ];

  const TAUTOLOGY_ITEMS = [
    { text: 'P \u2228 \u00ACP', kind: 'tautology', why: 'By the law of excluded middle, a proposition is either true or false, so P \u2228 \u00ACP is always true.' },
    { text: 'P \u2227 \u00ACP', kind: 'contradiction', why: 'P and \u00ACP cannot both be true, so the conjunction is always false.' },
    { text: '(P \u2227 Q) \u2192 P', kind: 'tautology', why: 'If P \u2227 Q is true then P is true, so the implication never has a true premise with a false conclusion.' },
    { text: 'P \u2192 (P \u2228 Q)', kind: 'tautology', why: 'Whenever P is true, P \u2228 Q is true, so the implication is always true.' },
    { text: 'P \u2194 \u00ACP', kind: 'contradiction', why: 'No statement can have the opposite truth value to itself, so the biconditional is always false.' },
    { text: '(P \u2192 Q) \u2228 (Q \u2192 P)', kind: 'tautology', why: 'For any two truth values, at least one of the two implications holds, so the disjunction is always true.' },
    { text: 'P \u2227 (Q \u2228 \u00ACQ)', kind: 'contingency', why: 'Since Q \u2228 \u00ACQ is always true, the statement reduces to P \u2014 true when P is true and false when P is false.' }
  ];

  const ARGUMENTS = [
    { premises: ['P \u2192 Q', 'P'], conclusion: 'Q', valid: true, why: 'Modus ponens: from P \u2192 Q and P, the conclusion Q follows necessarily.' },
    { premises: ['P \u2192 Q', '\u00ACQ'], conclusion: '\u00ACP', valid: true, why: 'Modus tollens: from P \u2192 Q and \u00ACQ, the conclusion \u00ACP follows necessarily.' },
    { premises: ['P \u2192 Q', 'Q'], conclusion: 'P', valid: false, why: 'Affirming the consequent is a fallacy: Q could be true for a reason other than P.' },
    { premises: ['P \u2192 Q', '\u00ACP'], conclusion: '\u00ACQ', valid: false, why: 'Denying the antecedent is a fallacy: \u00ACP does not rule out Q being true independently.' },
    { premises: ['P \u2228 Q', '\u00ACP'], conclusion: 'Q', valid: true, why: 'Disjunctive syllogism: if at least one of P or Q holds and P fails, then Q must hold.' },
    { premises: ['P \u2192 Q', 'Q \u2192 R'], conclusion: 'P \u2192 R', valid: true, why: 'Hypothetical syllogism: implications chain, so P \u2192 Q and Q \u2192 R give P \u2192 R.' },
    { premises: ['P \u2192 Q', 'Q \u2192 R', 'P'], conclusion: 'R', valid: true, why: 'From P and P \u2192 Q we get Q, and from Q and Q \u2192 R we get R.' },
    { premises: ['P \u2227 Q'], conclusion: 'P', valid: true, why: 'Simplification: if a conjunction is true, each of its conjuncts is true, so P follows.' }
  ];

  const REASONING = [
    {
      q: 'If it rains, the ground is wet. It is raining. What necessarily follows?',
      options: [
        ['The ground is wet.', true],
        ['It will stop raining.', false],
        ['The ground is dry.', false],
        ['Nothing follows.', false]
      ],
      why: 'Modus ponens: from P \u2192 Q and P, infer Q.'
    },
    {
      q: 'If it rains, the ground is wet. The ground is not wet. What necessarily follows?',
      options: [
        ['It is not raining.', true],
        ['It is raining.', false],
        ['It rained yesterday.', false],
        ['Nothing follows.', false]
      ],
      why: 'Modus tollens: from P \u2192 Q and \u00ACQ, infer \u00ACP.'
    },
    {
      q: 'If it rains, the ground is wet. The ground is wet. What necessarily follows?',
      options: [
        ['Nothing follows.', true],
        ['It is raining.', false],
        ['It is not raining.', false],
        ['The ground is always wet.', false]
      ],
      why: 'That is the converse fallacy. The ground could be wet for another reason.'
    },
    {
      q: 'If it rains, the ground is wet. If the ground is wet, the game is cancelled. What follows?',
      options: [
        ['If it rains, the game is cancelled.', true],
        ['If the game is cancelled, it rained.', false],
        ['It will rain.', false],
        ['The game is cancelled.', false]
      ],
      why: 'Hypothetical syllogism chains the two implications.'
    },
    {
      q: 'Either the file is corrupt or the disk is full. The file is not corrupt. What follows?',
      options: [
        ['The disk is full.', true],
        ['The file is corrupt.', false],
        ['The disk is not full.', false],
        ['Nothing follows.', false]
      ],
      why: 'Disjunctive syllogism: from P \u2228 Q and \u00ACP, infer Q.'
    },
    {
      q: 'Which statement is logically equivalent to \u00AC(P \u2227 Q)?',
      options: [
        ['\u00ACP \u2228 \u00ACQ', true],
        ['\u00ACP \u2227 \u00ACQ', false],
        ['P \u2228 Q', false],
        ['P \u2192 Q', false]
      ],
      why: 'De Morgan\u2019s law: negating an AND negates both parts and switches AND to OR.'
    },
    {
      q: 'Which statement is logically equivalent to \u00AC(P \u2228 Q)?',
      options: [
        ['\u00ACP \u2227 \u00ACQ', true],
        ['\u00ACP \u2228 \u00ACQ', false],
        ['P \u2227 Q', false],
        ['\u00ACP \u2192 Q', false]
      ],
      why: 'De Morgan\u2019s law: negating an OR gives the AND of the negations.'
    },
    {
      q: 'Which statement is logically equivalent to P \u2192 Q?',
      options: [
        ['\u00ACP \u2228 Q', true],
        ['P \u2228 \u00ACQ', false],
        ['\u00ACP \u2227 Q', false],
        ['Q \u2192 P', false]
      ],
      why: 'An implication is false only when P is true and Q is false, which is exactly \u00ACP \u2228 Q.'
    },
    {
      q: 'Which statement is the contrapositive of P \u2192 Q?',
      options: [
        ['\u00ACQ \u2192 \u00ACP', true],
        ['Q \u2192 P', false],
        ['\u00ACP \u2192 \u00ACQ', false],
        ['P \u2227 \u00ACQ', false]
      ],
      why: 'The contrapositive negates and swaps: \u00ACQ \u2192 \u00ACP. It is logically equivalent to the original.'
    }
  ];

  /* --------------------------- GENERATORS ------------------------------- */
  function truthValueQuestion(expr) {
    const p = Math.random() < 0.5;
    const q = Math.random() < 0.5;
    const value = expr.fn(p, q);
    return {
      type: 'Truth value',
      prompt: 'With the truth values below, what is the value of the compound statement?',
      context: `P = ${boolWord(p)}   \u00B7   Q = ${boolWord(q)}   \u00B7   ${expr.text}`,
      options: [
        { label: 'True', correct: value },
        { label: 'False', correct: !value }
      ],
      why: `Substituting P = ${boolWord(p)} and Q = ${boolWord(q)} into ${expr.text} gives ${boolWord(value)}.`
    };
  }

  function truthTableQuestion(expr) {
    const rows = [
      [true, true],
      [true, false],
      [false, true],
      [false, false]
    ];
    const targetRow = Math.floor(Math.random() * rows.length);
    const targetValue = expr.fn(rows[targetRow][0], rows[targetRow][1]);

    let table = '<table class="tt"><thead><tr><th>P</th><th>Q</th><th>' + expr.text + '</th></tr></thead><tbody>';
    rows.forEach(([p, q], i) => {
      const v = expr.fn(p, q);
      const cell = i === targetRow
        ? '<td class="target">?</td>'
        : `<td class="${v}">${v ? 'T' : 'F'}</td>`;
      table += `<tr><td>${p ? 'T' : 'F'}</td><td>${q ? 'T' : 'F'}</td>${cell}</tr>`;
    });
    table += '</tbody></table>';

    return {
      type: 'Truth table',
      prompt: 'Which truth value belongs in the highlighted cell of this truth table?',
      table,
      options: [
        { label: 'True', correct: targetValue },
        { label: 'False', correct: !targetValue }
      ],
      why: `In the row P = ${boolWord(rows[targetRow][0])}, Q = ${boolWord(rows[targetRow][1])}, the expression ${expr.text} evaluates to ${boolWord(targetValue)}.`
    };
  }

  function conceptQuestion(item) {
    return {
      type: 'True or false',
      prompt: item.q,
      options: [
        { label: 'True', correct: item.a },
        { label: 'False', correct: !item.a }
      ],
      why: item.why
    };
  }

  function reasoningQuestion(item) {
    return {
      type: 'Logical reasoning',
      prompt: item.q,
      options: item.options.map(([label, correct]) => ({ label, correct })),
      why: item.why
    };
  }

  function tautologyQuestion(item) {
    return {
      type: 'Tautology or contradiction',
      prompt: `Classify the compound statement ${item.text}.`,
      context: 'A tautology is true for every assignment of truth values; a contradiction is false for every assignment; a contingency is neither.',
      options: [
        { label: 'Tautology', correct: item.kind === 'tautology' },
        { label: 'Contradiction', correct: item.kind === 'contradiction' },
        { label: 'Contingency', correct: item.kind === 'contingency' }
      ],
      why: item.why
    };
  }

  function validityQuestion(item) {
    return {
      type: 'Valid argument',
      prompt: 'Do the premises logically guarantee the conclusion?',
      context: `Premises: ${item.premises.join(', ')}   \u00B7   Conclusion: ${item.conclusion}`,
      options: [
        { label: 'Valid argument', correct: item.valid },
        { label: 'Invalid argument', correct: !item.valid }
      ],
      why: item.why
    };
  }

  function buildRound() {
    const exprs = shuffle(EXPRESSIONS);
    const reasoning = shuffle(REASONING);
    const concepts = shuffle(CONCEPTS);

    const questions = [
      truthValueQuestion(exprs[0]),
      truthValueQuestion(exprs[1]),
      truthTableQuestion(exprs[2]),
      truthTableQuestion(exprs[3]),
      conceptQuestion(concepts[0]),
      conceptQuestion(concepts[1]),
      tautologyQuestion(pick(TAUTOLOGY_ITEMS)),
      validityQuestion(pick(ARGUMENTS)),
      reasoningQuestion(reasoning[0]),
      reasoningQuestion(reasoning[1])
    ];

    return shuffle(questions).map((q) => ({
      ...q,
      options: shuffle(q.options)
    }));
  }

  /* ------------------------------ STATE -------------------------------- */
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
      ${q.context ? `<p class="q-context">${q.context}</p>` : ''}
      ${q.table ? `<div class="tt-wrap">${q.table}</div>` : ''}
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
    if (state.score === ROUND) message = 'Perfect round. Every connective and every row accounted for.';
    else if (state.score >= 8) message = 'Strong logic. Replay to turn the last slips into a clean Q.E.D.';
    else if (state.score >= 5) message = 'Solid start. Revisit implication and truth-table rows, then try again.';
    else message = 'Keep going — logic is a skill. Read each explanation, then replay the round.';
    $('#resultMessage').textContent = message;

    bar.style.width = '100%';
    scoreHud.textContent = String(state.score);
  }

  /* ------------------------------- INIT -------------------------------- */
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

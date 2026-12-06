/* ==========================================================================
   LOGIC MASTER — ORIGINAL GAME, RENDERED INSIDE THE ARCADE
   --------------------------------------------------------------------------
   Ten questions per round, drawn from six families:
     · truth values of compound propositions
     · truth-table cells
     · true/false propositions about logic
     · tautology / contradiction / contingency classification
     · argument validity (modus ponens, modus tollens, fallacies)
     · deduction and pattern puzzles

   Everything here is written for this site: no third-party assets, no iframe,
   no new tab. The markup lives in index.html inside #logicGame and app.js
   calls window.LogicMaster.start() when LOGIC MASTER is opened.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.getElementById('logicGame');
  if (!root) return;

  const ROUND = 10;
  const shuffle = (arr) =>
    arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const boolWord = (v) => (v ? 'True' : 'False');

  /* ------------------------------- DATA --------------------------------- */
  // Every expression carries its own evaluator, so answers are computed and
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
      why: 'A biconditional asserts that the two statements agree: both true or both false.'
    },
    {
      q: 'P \u2194 Q is equivalent to (P \u2192 Q) \u2227 (Q \u2192 P).',
      a: true,
      why: 'The biconditional is the conjunction of both implications, which is why it is true only when the truth values match.'
    },
    {
      q: 'The negation of \u201Cevery student passed\u201D is \u201Cno student passed\u201D.',
      a: false,
      why: 'The negation of \u201Call passed\u201D is \u201Cat least one student did not pass\u201D. \u201CNo student passed\u201D is far stronger.'
    }
  ];

  const TAUTOLOGY_ITEMS = [
    { text: 'P \u2228 \u00ACP', kind: 'tautology', why: 'By the law of excluded middle, a proposition is either true or false, so P \u2228 \u00ACP is always true.' },
    { text: 'P \u2227 \u00ACP', kind: 'contradiction', why: 'P and \u00ACP cannot both be true, so the conjunction is always false.' },
    { text: '(P \u2227 Q) \u2192 P', kind: 'tautology', why: 'If P \u2227 Q is true then P is true, so the implication never has a true premise with a false conclusion.' },
    { text: 'P \u2192 (P \u2228 Q)', kind: 'tautology', why: 'Whenever P is true, P \u2228 Q is true, so the implication is always true.' },
    { text: 'P \u2194 \u00ACP', kind: 'contradiction', why: 'No statement can have the opposite truth value to itself, so the biconditional is always false.' },
    { text: '(P \u2192 Q) \u2228 (Q \u2192 P)', kind: 'tautology', why: 'For any two truth values at least one of the two implications holds, so the disjunction is always true.' },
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

  const PUZZLES = [
    {
      kind: 'Pattern puzzle',
      q: 'Which number continues the pattern 2, 6, 12, 20, 30, __ ?',
      options: [['42', true], ['40', false], ['36', false], ['44', false]],
      why: 'The terms are n(n + 1): 1\u00B72 = 2, 2\u00B73 = 6, 3\u00B74 = 12, 4\u00B75 = 20, 5\u00B76 = 30, so the next is 6\u00B77 = 42.'
    },
    {
      kind: 'Pattern puzzle',
      q: 'Which number continues the pattern 1, 1, 2, 3, 5, 8, __ ?',
      options: [['13', true], ['11', false], ['12', false], ['15', false]],
      why: 'Each term is the sum of the two before it, so 5 + 8 = 13.'
    },
    {
      kind: 'Pattern puzzle',
      q: 'An arrow turns a quarter turn clockwise at every step: \u2191, \u2192, \u2193, __ . What comes next?',
      options: [['\u2190', true], ['\u2191', false], ['\u2192', false], ['\u2193', false]],
      why: 'A quarter turn clockwise from pointing down (\u2193) points left (\u2190).'
    },
    {
      kind: 'Pattern puzzle',
      q: 'Which number continues the pattern 1, 4, 9, 16, __ ?',
      options: [['25', true], ['20', false], ['24', false], ['36', false]],
      why: 'The terms are the perfect squares 1\u00B2, 2\u00B2, 3\u00B2, 4\u00B2, so the next is 5\u00B2 = 25.'
    },
    {
      kind: 'Pattern puzzle',
      q: 'Which number does NOT belong: 8, 27, 64, 100, 125?',
      options: [['100', true], ['8', false], ['64', false], ['125', false]],
      why: 'The others are cubes: 2\u00B3 = 8, 3\u00B3 = 27, 4\u00B3 = 64, 5\u00B3 = 125. 100 is a square (10\u00B2), not a cube.'
    },
    {
      kind: 'Deduction',
      q: 'Ada, Bo and Cy sit in a row. Ada is not on the left, and Bo is neither on the left nor in the middle. Who sits on the left?',
      options: [['Cy', true], ['Ada', false], ['Bo', false], ['It cannot be determined', false]],
      why: 'Bo can only be on the right, and Ada cannot be on the left, so Ada must be in the middle and Cy takes the left seat.'
    },
    {
      kind: 'Deduction',
      q: 'Four books are stacked. Green is above blue, blue is above red, and red is not at the bottom. Which book is at the bottom?',
      options: [['Yellow', true], ['Red', false], ['Blue', false], ['Green', false]],
      why: 'Green \u2192 blue \u2192 red uses the top three places. Only yellow can be underneath red, and that agrees with \u201Cred is not at the bottom\u201D.'
    },
    {
      kind: 'Deduction',
      q: 'Ana, Ben and Cid each play one instrument: drums, flute or guitar. Ana does not play guitar and Ben plays drums. What must be true?',
      options: [
        ['Ana plays the flute', true],
        ['Ana plays the drums', false],
        ['Cid plays the flute', false],
        ['Nothing can be determined', false]
      ],
      why: 'Drums are taken by Ben, and Ana cannot take guitar, so Ana plays the flute and Cid plays the guitar.'
    },
    {
      kind: 'Deduction',
      q: 'Everyone who studies logic passes. Mina did not pass. What necessarily follows?',
      options: [
        ['Mina did not study logic', true],
        ['Mina studied logic', false],
        ['Everyone passed', false],
        ['Mina will pass later', false]
      ],
      why: 'Modus tollens: from P \u2192 Q and \u00ACQ, infer \u00ACP. If she had studied logic she would have passed.'
    }
  ];

  /* ---------------------------- GENERATORS ------------------------------- */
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

    let table = '<table class="lm-tt"><thead><tr><th>P</th><th>Q</th><th>' + expr.text + '</th></tr></thead><tbody>';
    rows.forEach(([p, q], i) => {
      const v = expr.fn(p, q);
      const cell = i === targetRow
        ? '<td class="target">?</td>'
        : `<td>${v ? 'T' : 'F'}</td>`;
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
      context: 'A tautology is true for every assignment of truth values, a contradiction is false for every assignment, and a contingency is neither.',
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

  function puzzleQuestion(item) {
    return {
      type: item.kind,
      prompt: item.q,
      options: item.options.map(([label, correct]) => ({ label, correct })),
      why: item.why
    };
  }

  function buildRound() {
    const exprs = shuffle(EXPRESSIONS);
    const reasoning = shuffle(REASONING);
    const concepts = shuffle(CONCEPTS);
    const puzzles = shuffle(PUZZLES);

    const questions = [
      truthValueQuestion(exprs[0]),
      truthValueQuestion(exprs[1]),
      truthTableQuestion(exprs[2]),
      tautologyQuestion(pick(TAUTOLOGY_ITEMS)),
      conceptQuestion(concepts[0]),
      conceptQuestion(concepts[1]),
      validityQuestion(pick(ARGUMENTS)),
      reasoningQuestion(reasoning[0]),
      reasoningQuestion(reasoning[1]),
      puzzleQuestion(puzzles[0])
    ];

    // Two-option answers (True / False) keep their natural order.
    return shuffle(questions).map((q) => ({
      ...q,
      options: q.options.length > 2 ? shuffle(q.options) : q.options
    }));
  }

  /* ------------------------------ ELEMENTS ------------------------------- */
  const $ = (sel) => root.querySelector(sel);

  const playView = $('#logicPlay');
  const resultsView = $('#logicResults');
  const card = $('#logicCard');
  const feedback = $('#logicFeedback');
  const nextBtn = $('#logicNext');
  const bar = $('#logicBar');
  const progress = $('#logicProgress');
  const counter = $('#logicCounter');
  const scoreEl = $('#logicScore');
  const finalScore = $('#logicFinalScore');
  const message = $('#logicMessage');

  const state = { questions: [], index: 0, score: 0, answered: false };

  /* ------------------------------- ROUND -------------------------------- */
  function reset() {
    state.questions = [];
    state.index = 0;
    state.score = 0;
    state.answered = false;
    if (playView) playView.hidden = true;
    if (resultsView) resultsView.hidden = true;
    if (card) card.innerHTML = '';
    if (feedback) {
      feedback.hidden = true;
      feedback.className = 'lm-feedback';
      feedback.innerHTML = '';
    }
    if (nextBtn) nextBtn.hidden = true;
    if (bar) bar.style.width = '0%';
    if (counter) counter.textContent = `Question 1 of ${ROUND}`;
    if (scoreEl) scoreEl.textContent = '0';
    if (finalScore) finalScore.textContent = '0';
    if (message) message.textContent = '';
  }

  function start() {
    reset();
    state.questions = buildRound();
    if (playView) playView.hidden = false;
    if (resultsView) resultsView.hidden = true;
    if (scoreEl) scoreEl.textContent = '0';
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    if (!q) return;
    state.answered = false;

    if (counter) counter.textContent = `Question ${state.index + 1} of ${ROUND}`;
    if (progress) progress.setAttribute('aria-valuenow', String(state.index));
    if (bar) bar.style.width = `${(state.index / ROUND) * 100}%`;

    card.innerHTML = `
      <span class="lm-type">${q.type}</span>
      <h3 class="lm-prompt">${q.prompt}</h3>
      ${q.context ? `<p class="lm-context">${q.context}</p>` : ''}
      ${q.table ? `<div class="lm-tt-wrap">${q.table}</div>` : ''}
      <div class="lm-options" role="group" aria-label="Answer choices"></div>`;

    const wrap = card.querySelector('.lm-options');
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lm-option';
      const key = document.createElement('span');
      key.className = 'lm-key';
      key.textContent = String.fromCharCode(65 + i);
      const label = document.createElement('span');
      label.textContent = opt.label;
      btn.append(key, label);
      btn.addEventListener('click', () => answer(btn, opt, q));
      wrap.appendChild(btn);
    });

    if (feedback) {
      feedback.hidden = true;
      feedback.className = 'lm-feedback';
      feedback.innerHTML = '';
    }
    if (nextBtn) {
      nextBtn.hidden = true;
      nextBtn.textContent = state.index === ROUND - 1 ? 'See results' : 'Next question';
    }

    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = '';
  }

  function answer(chosenBtn, option, q) {
    if (state.answered) return;
    state.answered = true;

    const buttons = Array.from(card.querySelectorAll('.lm-option'));
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (q.options[i].correct) btn.classList.add('is-correct');
      else if (btn === chosenBtn) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    if (option.correct) {
      state.score += 1;
      if (scoreEl) scoreEl.textContent = String(state.score);
      feedback.className = 'lm-feedback is-good';
      feedback.innerHTML = `<strong>Correct</strong>${q.why}`;
    } else {
      feedback.className = 'lm-feedback is-bad';
      feedback.innerHTML = `<strong>Not quite</strong>${q.why}`;
    }

    feedback.hidden = false;
    if (progress) progress.setAttribute('aria-valuenow', String(state.index + 1));
    if (bar) bar.style.width = `${((state.index + 1) / ROUND) * 100}%`;
    nextBtn.hidden = false;
    nextBtn.focus({ preventScroll: true });
  }

  function next() {
    state.index += 1;
    if (state.index >= ROUND) {
      showResults();
      return;
    }
    renderQuestion();
    const first = card.querySelector('.lm-option');
    if (first) first.focus({ preventScroll: true });
  }

  function showResults() {
    if (playView) playView.hidden = true;
    if (resultsView) resultsView.hidden = false;
    if (finalScore) finalScore.textContent = String(state.score);
    if (bar) bar.style.width = '100%';
    if (progress) progress.setAttribute('aria-valuenow', String(ROUND));

    let text;
    if (state.score === ROUND) text = 'Perfect round. Every connective and every row accounted for.';
    else if (state.score >= 8) text = 'Strong logic. Replay to turn the last slips into a clean Q.E.D.';
    else if (state.score >= 5) text = 'Solid start. Revisit implication and truth-table rows, then try again.';
    else text = 'Keep going \u2014 logic is a skill. Read each explanation, then replay the round.';
    if (message) message.textContent = text;

    const replay = $('#logicReplay');
    if (replay) replay.focus({ preventScroll: true });
  }

  /* -------------------------------- WIRING ------------------------------- */
  const startBtn = $('#logicStart');
  const replayBtn = $('#logicReplay');
  if (startBtn) startBtn.addEventListener('click', start);
  if (replayBtn) replayBtn.addEventListener('click', start);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Used by app.js when the modal opens or closes.
  window.LogicMaster = { start, reset };
})();

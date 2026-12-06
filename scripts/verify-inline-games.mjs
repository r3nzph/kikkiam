// Opens all three games from their PLAY NOW cards and checks that each one
// actually plays inside the modal — LOGIC MASTER locally, SETIFY and GRAPH X
// in the frame — and that no page target (new tab) is ever opened.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PORT = 8139;
const CDP = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const target = await (await fetch(`${CDP}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
  }
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const mid = ++id; pending.set(mid, { resolve, reject });
  ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const evaluate = async (expression, sessionId) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (r.exceptionDetails) return { error: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
  fs.writeFileSync(`test-artifacts/${name}.jpg`, Buffer.from(data, 'base64'));
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
await sleep(2600);

const pageTabs = async () => {
  const { targetInfos } = await send('Target.getTargets');
  return targetInfos.filter((t) => t.type === 'page' && t.targetId !== target.id).map((t) => t.url);
};

async function openCard(index) {
  await evaluate(`document.querySelectorAll('.game-card:not(.is-locked)')[${index}].querySelector('.btn-play').click()`);
  await sleep(900);
}

async function clickAt(x, y) {
  const px = Math.round(x);
  const py = Math.round(y);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: px, y: py, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount: 1 });
}

async function clickSelector(selector) {
  const point = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  if (!point) throw new Error(`Missing element: ${selector}`);
  await clickAt(point.x, point.y);
}

// Attach to the iframe whose parent is THIS page target.
async function attachGameFrame(match) {
  const { targetInfos } = await send('Target.getTargets');
  const info = targetInfos.find((t) => t.type === 'iframe' && t.parentId === target.id && t.url.includes(match));
  if (!info) return null;
  const { sessionId } = await send('Target.attachToTarget', { targetId: info.targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  return sessionId;
}

async function clickInside(iframeBox, x, y) {
  await clickAt(iframeBox.x + x, iframeBox.y + y);
}

const report = { tabsOpened: {} };

/* ------------------------------ LOGIC MASTER ---------------------------- */
const tabsBeforeLogic = await pageTabs();
await openCard(0);
report.logicMaster = await evaluate(`(() => {
  const frame = document.getElementById('gameFrame');
  return {
    modalOpen: document.getElementById('gameModal').open,
    localStageVisible: !document.getElementById('logicGame').hidden,
    frameHidden: frame.hidden,
    frameSrc: frame.getAttribute('src'),
    title: document.getElementById('embedTitle').textContent,
    sub: document.getElementById('embedSub').textContent,
    counter: document.getElementById('logicCounter').textContent,
    score: document.getElementById('logicScore').textContent,
    questionType: document.querySelector('.lm-type')?.textContent,
    prompt: document.querySelector('.lm-prompt')?.textContent,
    optionCount: document.querySelectorAll('.lm-option').length,
    progressNow: document.getElementById('logicProgress').getAttribute('aria-valuenow'),
  };
})()`);
await shot('inline-logic-master');

await clickSelector('.lm-option');
await sleep(350);
report.logicMaster.feedback = await evaluate(`(() => {
  const fb = document.getElementById('logicFeedback');
  return {
    visible: !fb.hidden,
    heading: fb.querySelector('strong')?.textContent,
    explanation: fb.textContent.replace(/^\\w+/, '').trim().slice(0, 90),
    correctMarked: !!document.querySelector('.lm-option.is-correct'),
    nextVisible: !document.getElementById('logicNext').hidden,
    score: document.getElementById('logicScore').textContent,
  };
})()`);
await shot('inline-logic-master-feedback');

for (let i = 0; i < 9; i++) {
  await clickSelector('#logicNext');
  await sleep(220);
  await clickSelector('.lm-option');
  await sleep(160);
}
// The tenth answer shows "See results" — press it.
await clickSelector('#logicNext');
await sleep(450);
report.logicMaster.results = await evaluate(`(() => ({
  resultsVisible: !document.getElementById('logicResults').hidden,
  playHidden: document.getElementById('logicPlay').hidden,
  finalScore: document.getElementById('logicFinalScore').textContent,
  message: document.getElementById('logicMessage').textContent,
  replayVisible: !!document.getElementById('logicReplay'),
  progressNow: document.getElementById('logicProgress').getAttribute('aria-valuenow'),
}))()`);
await shot('inline-logic-master-results');

await clickSelector('#logicReplay');
await sleep(300);
report.logicMaster.replay = await evaluate(`(() => ({
  modalOpen: document.getElementById('gameModal').open,
  counter: document.getElementById('logicCounter').textContent,
  score: document.getElementById('logicScore').textContent,
  resultsHidden: document.getElementById('logicResults').hidden,
  optionCount: document.querySelectorAll('.lm-option').length,
  prompt: document.querySelector('.lm-prompt')?.textContent,
}))()`);

await evaluate(`document.getElementById('embedBack').click()`);
await sleep(400);
report.logicMasterClose = await evaluate(`(() => ({
  modalOpen: document.getElementById('gameModal').open,
  stageHidden: document.getElementById('logicGame').hidden,
  frameSrc: document.getElementById('gameFrame').getAttribute('src'),
}))()`);
report.tabsOpened.logicMaster = (await pageTabs()).filter((u) => !tabsBeforeLogic.includes(u));

/* -------------------------------- SETIFY -------------------------------- */
const tabsBeforeSetify = await pageTabs();
await openCard(1);
await sleep(12000);
const setifyBox = await evaluate(`document.getElementById('gameFrame').getBoundingClientRect().toJSON()`);
report.setify = {
  modal: await evaluate(`(() => {
    const frame = document.getElementById('gameFrame');
    const wrap = document.getElementById('embedWrap').getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    return {
      modalOpen: document.getElementById('gameModal').open,
      localStageHidden: document.getElementById('logicGame').hidden,
      frameVisible: !frame.hidden,
      title: document.getElementById('embedTitle').textContent,
      sub: document.getElementById('embedSub').textContent,
      frameSrc: frame.getAttribute('src'),
      frameHeight: Math.round(box.height),
      widthPct: Math.round((box.width / wrap.width) * 100),
      hasFullscreen: !!document.getElementById('embedFull'),
      hasBack: !!document.getElementById('embedBack'),
    };
  })()`),
};

const setify = await attachGameFrame('wordwall.net');
if (setify) {
  // Wordwall renders the activity on a canvas, so drive it with real clicks.
  const canvasState = `(() => {
    const c = document.querySelector('canvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const data = c.toDataURL();
    let hash = 0;
    for (let i = 0; i < data.length; i += 997) hash = (hash * 31 + data.charCodeAt(i)) | 0;
    return { title: document.title, hash, rect: { x: r.x, y: r.y, w: r.width, h: r.height } };
  })()`;
  const before = await evaluate(canvasState, setify);
  // START sits in the middle of the Wordwall start screen.
  await clickInside(setifyBox, before.rect.x + before.rect.w * 0.5, before.rect.y + before.rect.h * 0.5);
  await sleep(3000);
  const quiz = await evaluate(canvasState, setify);
  await shot('inline-setify-question');
  // The quiz answers are the row of buttons near the bottom of the canvas.
  await clickInside(setifyBox, quiz.rect.x + quiz.rect.w * 0.5, quiz.rect.y + quiz.rect.h * 0.82);
  await sleep(2000);
  const answered = await evaluate(canvasState, setify);
  report.setify.gameplay = {
    before,
    quiz,
    answered,
    startScreenLeft: before.hash !== quiz.hash,
    answerAccepted: quiz.hash !== answered.hash,
    title: answered.title
  };
  await shot('inline-setify-played');
}

await evaluate(`document.getElementById('embedBack').click()`);
await sleep(500);
report.setifyClose = await evaluate(`(() => ({
  modalOpen: document.getElementById('gameModal').open,
  frameSrc: document.getElementById('gameFrame').getAttribute('src'),
}))()`);
report.tabsOpened.setify = (await pageTabs()).filter((u) => !tabsBeforeSetify.includes(u));

/* ------------------------------- GRAPH X -------------------------------- */
const tabsBeforeGraph = await pageTabs();
await openCard(2);
await sleep(7000);
const graphBox = await evaluate(`document.getElementById('gameFrame').getBoundingClientRect().toJSON()`);
report.graphX = {
  modal: await evaluate(`(() => {
    const frame = document.getElementById('gameFrame');
    return {
      modalOpen: document.getElementById('gameModal').open,
      localStageHidden: document.getElementById('logicGame').hidden,
      frameVisible: !frame.hidden,
      title: document.getElementById('embedTitle').textContent,
      sub: document.getElementById('embedSub').textContent,
      frameSrc: frame.getAttribute('src'),
      frameHeight: Math.round(frame.getBoundingClientRect().height),
    };
  })()`),
};

const toy = await attachGameFrame('toytheater.com');
if (toy) {
  const before = await evaluate(`({ title: document.title, text: document.body.innerText.slice(0, 80) })`, toy);
  const startPoint = await evaluate(`(() => {
    const el = [...document.querySelectorAll('svg text, text')].find((t) => /^start$/i.test(t.textContent.trim()) && t.getBoundingClientRect().height > 0);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`, toy);
  if (startPoint) {
    await clickInside(graphBox, startPoint.x, startPoint.y);
    await sleep(3500);
  }
  const after = await evaluate(`({
    text: document.body.innerText.slice(0, 160),
    startGone: !/Start\\s*Level 1/i.test(document.body.innerText),
    canvases: document.querySelectorAll('canvas').length
  })`, toy);
  report.graphX.gameplay = { before, startPoint, after, changed: before.text !== after.text };
  await shot('inline-graph-x-played');
}

await evaluate(`document.getElementById('embedBack').click()`);
await sleep(500);
report.graphXClose = await evaluate(`(() => ({
  modalOpen: document.getElementById('gameModal').open,
  frameSrc: document.getElementById('gameFrame').getAttribute('src'),
}))()`);
report.tabsOpened.graphX = (await pageTabs()).filter((u) => !tabsBeforeGraph.includes(u));

console.log(JSON.stringify(report, null, 2));
ws.close();
server.close();

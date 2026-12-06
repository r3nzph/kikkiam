import fs from 'node:fs';
const HOST = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const target = await (await fetch(`${HOST}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
};
const send = (method, params = {}) => new Promise((resolve, reject) => { const mid = ++id; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return { error: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 74 });
  fs.writeFileSync(`test-artifacts/${name}.jpg`, Buffer.from(data, 'base64'));
};
fs.mkdirSync('test-artifacts', { recursive: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'https://www.traceblazer.com/play/classic' });
await sleep(6000);

// dismiss cookie banner
await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Decline'); if(b) b.click(); })()`);
await sleep(500);

const before = await evaluate(`(() => {
  const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Play Free'));
  return {
    url: location.href,
    scrollY: window.scrollY,
    text: document.body.innerText.slice(0, 1200),
    canvas: [...document.querySelectorAll('canvas')].map(c => ({ w: c.width, h: c.height, y: c.getBoundingClientRect().top + window.scrollY })),
    playButton: btn ? btn.textContent.trim() : null
  };
})()`);
console.log('BEFORE', JSON.stringify(before, null, 2));

await evaluate(`(() => { const btn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Play Free')); if(btn){btn.scrollIntoView({block:'center'}); btn.click();} })()`);
await sleep(4000);
const after = await evaluate(`(() => ({
  url: location.href,
  text: document.body.innerText.slice(0, 1600),
  canvases: document.querySelectorAll('canvas').length,
  iframes: [...document.querySelectorAll('iframe')].map(f=>f.src).slice(0,5),
  overlays: [...document.querySelectorAll('div')].filter(d=>/canvas|game/i.test(d.className||'')).slice(0,10).map(d=>String(d.className))
}))()`);
console.log('AFTER', JSON.stringify(after, null, 2));
await shot('trace-after-click');

ws.close(); process.exit(0);

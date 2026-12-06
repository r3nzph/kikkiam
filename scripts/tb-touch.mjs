import fs from 'node:fs';
const HOST = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch(`${HOST}/json/list`)).json();
const page = list.find(t => t.type === 'page' && t.url.includes('truebiters'));
console.log('TARGET', page && page.url);
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
};
const send = (method, params = {}) => new Promise((resolve, reject) => { const mid = ++id; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 76 });
  fs.writeFileSync(`test-artifacts/${name}.jpg`, Buffer.from(data, 'base64'));
};
fs.mkdirSync('test-artifacts', { recursive: true });

// Single-player button at absolute (879, 414)
await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 879, y: 414 }] });
await sleep(120);
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await sleep(2000);
await shot('tb-touch-single');

// If still menu, try double click with mouse at the same point
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 879, y: 414 });
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 879, y: 414, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 879, y: 414, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 879, y: 414, button: 'left', clickCount: 2 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 879, y: 414, button: 'left', clickCount: 2 });
await sleep(2000);
await shot('tb-mouse-double');

// Inspect canvas pixels by drawing to an offscreen canvas? CORS may block; just report.
console.log('done');
ws.close(); process.exit(0);

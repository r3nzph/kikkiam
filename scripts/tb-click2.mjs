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
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 76 });
  fs.writeFileSync(`test-artifacts/${name}.jpg`, Buffer.from(data, 'base64'));
};
fs.mkdirSync('test-artifacts', { recursive: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setTouchEmulationEnabled', { enabled: false });
await send('Page.navigate', { url: 'https://wise.vub.ac.be/truebiters2/' });
await sleep(40000);
const rect = await send('Runtime.evaluate', { expression: `(() => { const c=document.querySelector('#gameContainer canvas'); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })()`, returnByValue: true });
console.log('RECT', rect.result.value);
await shot('tb2-menu');

async function click(x, y, hold = 120) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(150);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await sleep(hold);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  await sleep(1500);
}

const r = rect.result.value;
// Single-player (right button)
await click(r.x + r.w * 0.75, r.y + r.h * 0.52);
await shot('tb2-single');
// Info (bottom center) as a control
await click(r.x + r.w * 0.5, r.y + r.h * 0.82);
await shot('tb2-info');
console.log('done');
ws.close(); process.exit(0);

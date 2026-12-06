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
await send('Page.navigate', { url: 'https://wise.vub.ac.be/truebiters2/' });
await sleep(35000);
await shot('tb-menu');

async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

// Canvas is 960x600 centered in 1280x900: x=160, y=150. Single-player button ~ (720, 264) inside canvas.
await click(160 + 720, 150 + 264);
await sleep(1800);
await shot('tb-after-single');

// Try the first visible option in the next screen (difficulty / play)
await click(160 + 480, 150 + 420);
await sleep(1800);
await shot('tb-after-second-click');

const state = await send('Runtime.evaluate', { expression: `({ url: location.href, canvas: !!document.querySelector('#gameContainer canvas') })`, returnByValue: true });
console.log(JSON.stringify(state.result.value));
ws.close(); process.exit(0);

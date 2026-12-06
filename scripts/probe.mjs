import fs from 'node:fs';
const HOST = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const target = await (await fetch(`${HOST}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
let events = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
  } else if (m.method) events.push(m);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id; pending.set(mid, { resolve, reject });
  ws.send(JSON.stringify({ id: mid, method, params }));
});
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return { error: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
  fs.writeFileSync(`test-artifacts/${name}.jpg`, Buffer.from(data, 'base64'));
};
fs.mkdirSync('test-artifacts', { recursive: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

// TrueBiters
events = [];
await send('Page.navigate', { url: 'https://wise.vub.ac.be/truebiters2/' });
await sleep(40000);
const truebiters = await evaluate(`(() => {
  const c = document.querySelector('#gameContainer canvas');
  const prog = document.querySelector('#progress-bar, .progress, #unity-loading-bar');
  return {
    url: location.href,
    title: document.title,
    canvas: !!c,
    canvasSize: c ? [c.width, c.height] : null,
    progress: prog ? prog.style.width || prog.textContent : null,
    bodyText: document.body.innerText.slice(0, 300)
  };
})()`);
const tbFails = events.filter(e => e.method === 'Network.loadingFailed').slice(0, 8).map(e => e.params.errorText);
const tbStatus = events.filter(e => e.method === 'Network.responseReceived' && e.params.response.url.includes('truebiters2')).map(e => ({ url: e.params.response.url.split('/').pop(), status: e.params.response.status }));
const tbConsole = events.filter(e => e.method === 'Runtime.consoleAPICalled' || e.method === 'Runtime.exceptionThrown').slice(-8).map(e => JSON.stringify(e.params).slice(0, 300));
await shot('probe-truebiters');
console.log('TRUEBITERS', JSON.stringify({ truebiters, tbStatus, tbFails, tbConsole }, null, 2));

// Venn Paint language
await send('Page.navigate', { url: 'https://www.transum.org/maths/activity/venn/' });
await sleep(4000);
const venn = await evaluate(`(() => {
  const texts = [...document.querySelectorAll('body *')].filter(el => el.children.length === 0 && el.textContent.trim()).map(el => el.textContent.trim());
  return { title: document.title, texts: [...new Set(texts)].slice(0, 90) };
})()`);
await shot('probe-vennpaint');
console.log('VENN', JSON.stringify(venn, null, 2));

// TraceBlazer
await send('Page.navigate', { url: 'https://www.traceblazer.com/play/classic' });
await sleep(5000);
const tb = await evaluate(`(() => {
  const buttons = [...document.querySelectorAll('button')].map(b => b.textContent.trim()).filter(Boolean);
  const links = [...document.querySelectorAll('a')].map(a => ({ text: a.textContent.trim(), href: a.href })).filter(x => /play|classic|one/i.test(x.text + x.href)).slice(0, 20);
  return { title: document.title, iframes: [...document.querySelectorAll('iframe')].map(f => f.src), canvases: document.querySelectorAll('canvas').length, buttons: buttons.slice(0, 25), links };
})()`);
await shot('probe-trace-play');
console.log('TRACE', JSON.stringify(tb, null, 2));

ws.close(); process.exit(0);

// Opens the built page in Chrome, plays it, and takes pictures: node tests/look.mjs OUT [address]. Each size has a Chrome of its own, so that none waits for another. It checks what a person would trip over.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const out = process.argv[2], root = new URL('../dist/', import.meta.url).pathname.replace(/%20/g, ' '), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const SIZES = { wide: ['wide', 1280, 800], phone: ['phone', 390, 844], three: ['three', 1440, 900, true], small: ['small', 360, 640, true] }, only = process.env.SIZE;
if (!only) { const done = await Promise.all(Object.keys(SIZES).map((SIZE) => new Promise((r) => spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, SIZE } }).on('exit', r)))); process.exit(done.some(Boolean) ? 1 : 0); }
const srv = http.createServer((q, r) => { const p = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': type[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const site = process.argv[3] ?? `http://127.0.0.1:${srv.address().port}/`, dir = fs.mkdtempSync(out + '/chrome-'), nap = (n) => new Promise((r) => setTimeout(r, n));
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const url = await new Promise((r) => { let s = ''; c.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); }), base = url.replace('ws:', 'http:').replace(/\/devtools.*/, '');
let bad = 0; const ok = (t, what) => { console.log(t ? 'ok  ' : 'BAD ', what); if (!t) bad++; };
async function visit(name, w, h, few) {
  const t = await (await fetch(base + '/json/new?about:blank', { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map(), errs = []; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) errs.push(m.params.response.status + ' ' + m.params.response.url); };
  const send = (method, params = {}) => new Promise((r, no) => { setTimeout(() => no(new Error(`${name}: no answer to ${method} in 15 seconds`)), 15000).unref(); wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.result.exceptionDetails ? 'ERR ' + r.result.exceptionDetails.exception?.description : r.result.result?.value; };
  const shot = async (n, full) => fs.writeFileSync(`${out}/${name}-${n}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, ...(full ? { clip: { x: 0, y: 0, width: w, height: await ev('document.documentElement.scrollHeight'), scale: 1 } } : {}) })).result.data, 'base64'));
  const paper = async (what) => { const pdf = Buffer.from((await send('Page.printToPDF', { preferCSSPageSize: true })).result.data, 'base64'); fs.writeFileSync(`${out}/${name}-paper-${what}.pdf`, pdf); ok((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length === 1, `${name}: the reading (${what}) prints on one sheet`); };
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  const fits = async (what) => ok(await ev('document.documentElement.scrollWidth') <= w, `${name}: ${what} is not wider than the window`);
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
  await send('Page.navigate', { url: site }); await nap(1500); await ev('document.querySelectorAll("img").forEach(i=>i.loading="eager")');
  const all = '[...document.images].every(i=>i.complete&&i.naturalWidth)', from = Date.now(); while (!(await ev(all)) && Date.now() - from < 12000) await nap(200); console.log(`     ${name}: the pictures took ${((Date.now() - from) / 1000 + 1.5).toFixed(1)} s`); await shot('1front', true); await fits('the front');
  ok(await ev(all), `${name}: every picture loads`);
  await ev(few ? '[...document.querySelectorAll("button")].find(b=>/only three/.test(b.textContent)).click()' : 'document.querySelectorAll(".bag input")[2].click(),document.querySelector(".go").click()'); await nap(500);
  const [x, y] = await ev('(()=>{const r=document.querySelector(".sack").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');
  await mouse('mousePressed', x, y); await nap(500); await shot('2shake'); await ev('window.beats=[];(function b(t){window.beats.push(t);if(window.beats.length<900)requestAnimationFrame(b)})(performance.now())'); await mouse('mouseReleased', x, y); await nap(few ? 700 : 1250); await shot('3fall'); await nap(3300); await shot('4rest', true); await fits('the reading');
  const beats = await ev('window.beats.slice(1).map((t,i)=>t-window.beats[i]).sort((a,b)=>a-b)'); console.log(`     ${name}: a frame takes ${beats[beats.length >> 1].toFixed(0)} ms in the middle, ${beats[Math.floor(beats.length * .95)].toFixed(0)} at worst but one in twenty`);
  ok(await ev('!document.querySelector(".told").hidden && !!document.querySelector(".parts li")'), `${name}: the reading is there when the stones stop`);
  ok(await ev('[...document.querySelectorAll(".scene ul:first-of-type li[data-up]")].length===document.querySelectorAll(".tag").length && [...document.querySelectorAll(".tag")].every(t=>getComputedStyle(t).opacity==="1")'), `${name}: every rune on the blanket has its name beside it`);
  const lost = await ev('(()=>{const s=document.querySelector(".scene").getBoundingClientRect();return [...document.querySelectorAll(".scene li .body,.scene .tag")].filter(e=>{const r=e.getBoundingClientRect();return r.left<s.left||r.right>s.right||r.top<s.top||r.bottom>s.bottom}).length})()'); ok(lost === 0, `${name}: no stone or name is off the picture (${lost})`);
  const hit = await ev('(()=>{const b=[...document.querySelectorAll(".scene li[data-up] button")];return b.filter(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.y>0&&r.bottom<innerHeight&&!(t&&e.contains(t))}).length})()'); ok(hit === 0, `${name}: every rune can be tapped (${hit} cannot)`);
  await ev('document.querySelectorAll(".scene li[data-up] button")[1].click(); [...document.querySelectorAll(".told button")].find(b=>/Turn them over/.test(b.textContent))?.click()'); await nap(500); await shot('5chosen');
  await ev('document.querySelector(".keep textarea").focus({preventScroll:true})'); await send('Input.insertText', { text: 'It made me think about the van, and about ringing my sister. I rang her. She laughed, and said that the van was never the point, and we talked for an hour.' }); await nap(500); await paper('thrown');
  ok(await ev('/ of (24|16|29): /.test(document.querySelector(".look .about h3")?.textContent)'), `${name}: tapping a stone tells its name and place`);
  const link = await ev('location.href'), said = await ev('document.querySelector(".parts").innerText'); await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url: link }); await nap(1200);
  ok(await ev('document.querySelector(".parts").innerText') === said, `${name}: the link brings the same reading back`); 
  // the other pages
  const goTo = async (h) => { await ev(`location.hash=${JSON.stringify(h)}`); await nap(700); };
  await goTo('#runes'); await fits('the page of runes'); ok(await ev('document.querySelectorAll(".row li b").length') === 69, `${name}: all 69 runes are there`); await shot('6runes', true);
  for (const h of ['#rune-saxon-ing', '#rune-younger-tyr', '#rune-elder-othala']) { await goTo(h); await fits(h); ok(await ev('document.querySelector("h1").textContent.toLowerCase()') === h.split('-')[2], `${name}: ${h} opens`); await shot('7' + h.split('-')[2], true); }
  await goTo('#map'); await fits('the map'); await shot('10map', true);
  ok(await ev('document.querySelectorAll(".sheet button").length') === 17 && await ev('document.querySelectorAll(".things > li").length') === 17, `${name}: 17 pins and 17 things`);
  const apart = await ev('(()=>{const r=[...document.querySelectorAll(".sheet button")].map(b=>b.getBoundingClientRect());let m=1e9;r.forEach((a,i)=>r.slice(0,i).forEach(b=>{m=Math.min(m,Math.hypot(a.x-b.x,a.y-b.y)-a.width)}));return [m,Math.min(...r.map(b=>b.width))]})()');
  ok(apart[0] > -1 && apart[1] >= 24, `${name}: no pin is on top of another, or too small to tap (${apart.map((v) => v.toFixed(0))})`);
  for (const k of [10, 16, 0]) { await ev(`document.querySelectorAll(".sheet button")[${k}].click()`); await nap(300); for (let was = -1, y = 0; y !== was; ) { was = await ev('scrollY'); await nap(250); y = await ev('scrollY'); } ok(await ev('(()=>{const b=document.querySelector(".sheet button[aria-current]");return b&&+b.textContent-1})()') === k, `${name}: pin ${k + 1} goes to its thing, and is lit`); ok(await ev(`(()=>{const h=document.querySelectorAll('.things h2')[${k}].getBoundingClientRect(),c=document.querySelector('.chart'),m=getComputedStyle(c).position==='sticky'&&innerWidth<760?c.getBoundingClientRect().bottom:0;return h.top>=m-1&&h.bottom<innerHeight})()`), `${name}: and the name of thing ${k + 1} is in sight`); if (k === 10) await shot('11pin'); }
  await goTo('#own'); await fits('your own stones'); await ev('document.querySelectorAll(".how-many input")[' + (few ? 1 : 0) + '].click()'); await nap(200);
  for (const k of [7, 2, 19]) await ev(`document.querySelectorAll(".tray button")[${k}].click()`); await nap(200);
  if (!few) {
    await ev('document.querySelector(".scene").scrollIntoView({block:"center"})'); await nap(600);
    const at = () => ev('(()=>{const r=document.querySelectorAll(".scene ul:first-of-type li button")[1].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'), [a, b] = await at(), d = w < 700 ? 70 : 120;
    await mouse('mousePressed', a, b); for (let k = 1; k <= 6; k++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a + d * k / 6, y: b + 40 * k / 6, button: 'left', buttons: 1 }); await mouse('mouseReleased', a + d, b + 40); await nap(200);
    const [c2, d2] = await at(); ok(Math.abs(c2 - a - d) < 6 && Math.abs(d2 - b - 40) < 6, `${name}: a stone goes where it is dragged (${(c2 - a).toFixed(0)}, ${(d2 - b).toFixed(0)})`);
  }
  await shot('8own', true); await ev('document.querySelector(".own .go").click()'); await nap(900);
  ok(await ev('document.querySelector(".told h1").textContent') === (few ? 'Your three stones' : '3 landed face up') && await ev('document.querySelectorAll(".parts li").length') === 3, `${name}: my own stones are read`); await shot('9ownread', true);
  await paper('own');
  await ev('history.back()'); await nap(700); ok(await ev('document.querySelector("h1").textContent') === 'Your own stones', `${name}: back goes back`);
  ok(!errs.length, `${name}: no errors ${errs.join('; ')}`); ws.close();
}
await visit(...SIZES[only]).catch((e) => ok(false, e.message));
c.kill(); srv.close(); await nap(300); fs.rmSync(dir, { recursive: true, force: true }); process.exit(bad ? 1 : 0);

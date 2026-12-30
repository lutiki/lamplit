// Checks that a turned page lands without a jump and that the lantern changes light evenly.  node tools/motion.js
const { chromium } = require('playwright'), path = require('path'); const O = (process.env.OUT || require('os').tmpdir()) + '/';
const ok = (n, v, x = '') => console.log(v ? 'ok  ' : 'FAIL', n, x);
const open = async o => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(30000); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.resolve(__dirname, '../index.html') + '#test'); await p.waitForSelector('html[data-ready]', { state: 'attached' }); return [b, p]; };
const diff = (p, a, b) => p.evaluate(async ([a, b]) => { const L = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const x = await L(a), y = await L(b); let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) > 40) n++; return n / (x.length / 4) * 100; }, [a, b]);
async function pages(name, o) {
  const [b, p] = await open({ ...o, reducedMotion: 'reduce' }), shot = async () => { await p.waitForTimeout(350); return (await p.locator('#gl').screenshot()).toString('base64'); };
  await p.evaluate(async () => { const x = __lamplit; await x.pick(x.books.find(b => b.pid === 2398)); await x.openBook(); await x.goto(9); });
  for (const dir of [1, -1]) { const s0 = await shot(); await p.evaluate(d => { window.f = __lamplit.startFlip(d); __lamplit.flipTo(f, d > 0 ? .0005 : .9995); }, dir); const s1 = await shot(); await p.evaluate(d => __lamplit.flipTo(f, d > 0 ? .5 : .5), dir); const mid = await shot(); require('fs').writeFileSync(O + `flip-${name}${dir}.png`, Buffer.from(mid, 'base64')); await p.evaluate(d => __lamplit.flipTo(f, d > 0 ? .9995 : .0005), dir); const s2 = await shot(); await p.evaluate(d => __lamplit.endFlip(d > 0), dir); const s3 = await shot();
    const a = await diff(p, s0, s1), z = await diff(p, s2, s3); ok(`${name} ${dir > 0 ? 'forward' : 'back'}: start and landing match`, a < .5 && z < .5, `${a.toFixed(3)}% ${z.toFixed(3)}%`); }
  await b.close();
}
async function light() {
  const [b, p] = await open({ viewport: { width: 640, height: 400 } }); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => { const x = __lamplit, B = document.getElementById('lan'), rec = async (ms, at = {}) => { const o = [], t0 = performance.now(); let done = {}; while (performance.now() - t0 < ms) { for (const k in at) if (!done[k] && performance.now() - t0 > +k) { done[k] = 1; B.click(); } await new Promise(requestAnimationFrame); o.push([x.lampU.uRow.value[0], x.lampU.uRow.value[2], x.lan]); } return o; }; const intro = [x.lampU.uRow.value[0], x.lan]; B.click(); const off = await rec(2200); B.click(); const on = await rec(2200); B.click(); const twice = await rec(2600, { 250: 1, 420: 1 }); return { intro, off, on, twice }; });
  const mono = (a, k, s) => a.every((v, i) => !i || (v[k] - a[i - 1][k]) * s >= -1e-6), end = a => a[a.length - 1].map(v => +v.toFixed(2)).join();
  ok('light is up after the start', r.intro[0] === 1 && Math.abs(r.intro[1] - .5) < .01, r.intro.join());
  ok('lantern on: shelves only fade, globe only grows', mono(r.off, 0, -1) && mono(r.off, 1, -1) && mono(r.off, 2, 1) && end(r.off) === '0.07,0.07,1', `${r.off.length} frames, ${end(r.off)}`);
  ok('lantern off: shelves only rise, globe only eases', mono(r.on, 0, 1) && mono(r.on, 2, -1) && end(r.on) === '1,1,0.5', end(r.on));
  ok('three quick presses end in the right state', end(r.twice) === '0.07,0.07,1', end(r.twice)); await b.close();
}
Promise.all([pages('desktop', { viewport: { width: 1280, height: 720 } }), pages('tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }), light()]).catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });

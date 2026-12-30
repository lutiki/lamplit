// Text to pages: line breaking, hyphenation, justification, and drawing a page on canvas.
export const PW = 700, PH = 1030;                      // page size in layout units
const M = { in: 74, out: 72, top: 96, bot: 92 };
export const SIZES = [18.5, 21.5, 25, 29.5];
const FONT = 'Literata';
const meas = document.createElement('canvas').getContext('2d');
let cache = new Map(), cacheKey = '';
function width(w) { let v = cache.get(w); if (v === undefined) { v = meas.measureText(w).width; if (cache.size < 60000) cache.set(w, v); } return v; }
const V = /[aeiouyаеиіоуєїюяё]/i, L = /[\p{L}]/u;
// cautious break points: only between a vowel and a consonant that starts the next syllable, or inside a double consonant
function hyphenate(w) {
  const out = [], lead = w.match(/^[^\p{L}]*/u)[0].length; let end = w.length; while (end && !L.test(w[end - 1])) end--;
  if (/[-—]/.test(w.slice(lead + 1, end - 1))) { for (let i = lead + 2; i < end - 1; i++) if (/[-—]/.test(w[i - 1])) out.push(i); return out; }
  if (end - lead < 7 || /[^\p{L}]/u.test(w.slice(lead, end))) return out;
  for (let i = lead + 3; i <= end - 3; i++) {
    const a = w[i - 1], b = w[i], n = w[i + 1];
    if (V.test(a) && !V.test(b) && n && V.test(n) && !V.test(w[i - 2]) && b !== 'x') out.push(i);
    else if (!V.test(a) && a === b && V.test(w[i - 2]) && V.test(n)) out.push(i);
    else if (/[nmrl]/.test(a) && /[tdpbcgmsf]/.test(b) && V.test(w[i - 2]) && n && V.test(n)) out.push(i);
  }
  return out;
}
export function parse(text) {
  return text.split('\n').filter(Boolean).map(l => l.startsWith('## ') ? { h: 2, t: l.slice(3) } : l.startsWith('# ') ? { h: 1, t: l.slice(2) } : { h: 0, t: l });
}
export async function paginate(blocks, si, alive = () => true) {
  const fs = SIZES[si], lh = Math.round(fs * 1.5), tw = PW - M.in - M.out, rows = Math.floor((PH - M.top - M.bot) / lh);
  const key = 'f' + si; if (cacheKey !== key) { cache = new Map(); cacheKey = key; }
  meas.font = `${fs}px ${FONT}`; const sp = width(' '), ind = fs * 1.25;
  const pages = [], toc = []; let pg = null, r = 0, last = performance.now(), chap = 0;
  const fresh = bi => { pg = { l: [], b: bi, c: chap }; pages.push(pg); r = 0; };
  const put = (o, bi) => { if (!pg || r >= rows) fresh(bi); o.r = r++; pg.l.push(o); };
  for (let bi = 0; bi < blocks.length; bi++) {
    const b = blocks[bi];
    if (performance.now() - last > 14) { await new Promise(f => setTimeout(f)); if (!alive()) return null; last = performance.now(); meas.font = `${fs}px ${FONT}`; }
    if (b.h) {
      const big = b.h === 1, s = big ? fs * 1.62 : fs * 1.12; meas.font = `${big ? 500 : 600} ${s}px ${FONT}`;
      const ls = []; let line = ''; for (const w of b.t.split(' ')) { const t = line ? line + ' ' + w : w; if (line && meas.measureText(t).width > tw * .92) { ls.push(line); line = w; } else line = t; } ls.push(line);
      meas.font = `${fs}px ${FONT}`; const step = big ? 1.4 : 1;
      if (big) { chap = toc.length; toc.push({ t: b.t, p: 0, b: bi }); fresh(bi); r = 3; toc[chap].p = pages.length - 1; pg.open = 1; }
      else { if (!pg || r + ls.length + 3 > rows) fresh(bi); else if (r) r += 1; }
      for (const l of ls) { pg.l.push({ r, k: big ? 1 : 2, t: l, s }); r += step; }
      r = Math.ceil(r + (big ? 1.4 : .3)); continue;
    }
    const words = b.t.split(/\s+/); let i = 0, first = true, rest = null; const n = words.length;
    const prevH = bi === 0 || blocks[bi - 1].h;
    while (i < n || rest) {
      const x = first && !prevH ? ind : 0; let w = x, ws = []; const max = tw;
      let broke = false;
      while (i < n || rest) {
        const word = rest ?? words[i], ww = width(word), need = (ws.length ? sp : 0) + ww;
        if (w + need <= max) { ws.push(word); w += need; if (rest) rest = null; i++; continue; }
        // hyphenate when the line would be loose
        const room = max - w - (ws.length ? sp : 0);
        if (room > fs * 2.2 && !rest) { const hs = hyphenate(word); for (let k = hs.length - 1; k >= 0; k--) { const a = word.slice(0, hs[k]) + (/[-—]/.test(word[hs[k] - 1]) ? '' : '-'), aw = width(a); if (aw <= room) { ws.push(a); w += (ws.length > 1 ? sp : 0) + aw; rest = word.slice(hs[k]); broke = true; break; } } }
        if (!ws.length) { let k = word.length; while (k > 1 && width(word.slice(0, k)) > max) k--; ws.push(word.slice(0, k)); w += width(ws[0]); rest = word.slice(k); }
        break;
      }
      const end = i >= n && !rest, gap = ws.length - 1;
      // no widow line at a page top, no orphan at the bottom
      if (first && !end && r === rows - 1) fresh(bi);
      let ex = !end && gap > 0 ? (max - w) / gap : 0; if (ex > fs * .9) ex = 0;
      put({ k: 0, x, t: ws.join(' '), e: ex }, bi); first = false;
      if (broke) { /* rest holds the tail; i still points at the word */ }
    }
  }
  return { pages, toc, si, fs, lh };
}
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
const TONE = [[0, [244, 240, 230]], [.38, [236, 212, 166]], [.62, [189, 143, 92]], [.72, [70, 50, 40]], [1, [27, 21, 17]]];
export function tone(v) {
  let i = 0; while (i < TONE.length - 2 && v > TONE[i + 1][0]) i++;
  const [a, ca] = TONE[i], [b, cb] = TONE[i + 1], p = mix(ca, cb, Math.min(1, Math.max(0, (v - a) / (b - a))));
  const lum = (p[0] * .3 + p[1] * .59 + p[2] * .11) / 255, dark = lum < .42;
  const ink = dark ? mix([255, 238, 210], [206, 200, 190], Math.max(0, (v - .72) / .28)) : mix([38, 32, 30], [22, 10, 4], v);
  return { paper: `rgb(${p})`, p, ink: `rgb(${ink})`, soft: `rgb(${mix(ink, p, .28)})`, dark };
}
// i: page index, or -1 for the title page, or 'end'
export function drawPage(cv, doc, i, book, tn, hit, paintMark) {
  const c = cv.getContext('2d'), k = cv.width / PW; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = tn.paper; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = tn.ink; c.textBaseline = 'alphabetic';
  if (i === 'blank') return;
  if (i === 'title') {
    c.textAlign = 'center'; paintMark(c, book, PW / 2, 270, 210, tn.ink, tn.ink, tn.paper);
    let s = 60, L; const T = book.title.split(' ');
    for (; s > 20; s -= 2) { c.font = `500 ${s}px ${FONT}`; L = []; let l = ''; for (const w of T) { const t = l ? l + ' ' + w : w; if (l && c.measureText(t).width > PW - 170) { L.push(l); l = w; } else l = t; } L.push(l); if (L.length < 5 && L.every(x => c.measureText(x).width < PW - 150)) break; }
    c.fillStyle = tn.ink; L.forEach((l, j) => c.fillText(l, PW / 2, 480 + j * s * 1.14));
    c.font = `italic 27px ${FONT}`; c.fillText(book.author, PW / 2, 480 + L.length * s * 1.14 + 26, PW - 120);
    c.fillStyle = tn.soft; c.font = `19px ${FONT}`; if (book.year != null) c.fillText(book.yearText, PW / 2, PH - 116); return;
  }
  if (i === 'end') {
    c.textAlign = 'center'; c.font = `italic 25px ${FONT}`; c.fillText('The end', PW / 2, PH * .42);
    c.fillStyle = tn.soft; c.font = `18px ${FONT}`; const s = book.own ? ['Added by you. It stays in this browser.'] : ['The text comes from Project Gutenberg,', `ebook ${book.pid}, and is in the public domain.`]; s.forEach((l, j) => c.fillText(l, PW / 2, PH * .42 + 60 + j * 28)); return;
  }
  const p = doc.pages[i], right = i % 2 === 0 ? false : true; if (!p) return;
  const x0 = right ? M.in : M.out, tw = PW - M.in - M.out;
  for (const l of p.l) {
    const y = M.top + l.r * doc.lh + doc.fs;
    if (l.k) { c.textAlign = 'left'; c.fillStyle = tn.ink; c.font = `${l.k === 1 ? 500 : 600} ${l.s}px ${FONT}`; c.fillText(l.t, x0, y, tw); continue; }
    c.textAlign = 'left'; c.font = `${doc.fs}px ${FONT}`;
    if (hit) { const lo = l.t.toLowerCase(); let q = lo.indexOf(hit); while (q >= 0) { const pre = l.t.slice(0, q), hx = c.measureText(pre).width + (pre.split(' ').length - 1) * l.e, hw = c.measureText(l.t.slice(q, q + hit.length)).width; c.fillStyle = tn.dark ? 'rgba(240,170,60,.42)' : 'rgba(240,160,40,.45)'; c.fillRect(x0 + l.x + hx - 2, y - doc.fs * .92, hw + 4, doc.fs * 1.24); q = lo.indexOf(hit, q + hit.length); } }
    c.fillStyle = tn.ink; if ('wordSpacing' in c) { c.wordSpacing = l.e + 'px'; c.fillText(l.t, x0 + l.x, y); c.wordSpacing = '0px'; }
    else { let x = x0 + l.x; const sw = c.measureText(' ').width + l.e; for (const w of l.t.split(' ')) { c.fillText(w, x, y); x += c.measureText(w).width + sw; } }
  }
  c.fillStyle = tn.soft; c.font = `italic 16.5px ${FONT}`; c.textAlign = 'center';
  if (!p.open) c.fillText(right ? (doc.toc[p.c]?.t || book.title) : book.title, PW / 2, 56, tw);
  c.font = `16.5px ${FONT}`; c.fillText(String(i + 2), PW / 2, PH - 42);
}
export function pageText(doc, i) { return doc.pages[i] ? doc.pages[i].l.map(l => l.t).join(' ').replace(/- (?=[a-zа-яіїє])/g, '') : ''; }

// A small EPUB / TXT reader. No library: browsers can inflate zip entries themselves.
async function unzip(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder(); let e = buf.byteLength - 22; const stop = Math.max(0, e - 65536);
  while (e >= stop && d.getUint32(e, true) !== 0x06054b50) e--; if (e < stop || e < 0) throw new Error('zip');
  const n = d.getUint16(e + 10, true); let o = d.getUint32(e + 16, true); const files = {};
  for (let i = 0; i < n; i++) {
    const m = d.getUint16(o + 10, true), cs = d.getUint32(o + 20, true), nl = d.getUint16(o + 28, true), xl = d.getUint16(o + 30, true), cl = d.getUint16(o + 32, true), lo = d.getUint32(o + 42, true), name = dec.decode(u.subarray(o + 46, o + 46 + nl));
    files[name] = async () => { const s = lo + 30 + d.getUint16(lo + 26, true) + d.getUint16(lo + 28, true), raw = u.slice(s, s + cs); if (!m) return dec.decode(raw); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); };
    o += 46 + nl + xl + cl;
  }
  return files;
}
const tidy = s => s.replace(/\s+/g, ' ').trim();
export async function readBook(file) {
  if (/\.txt$/i.test(file.name)) {
    const raw = (await file.text()).replace(/\r/g, ''); const paras = raw.split(/\n\s*\n/).map(tidy).filter(Boolean);
    return { title: file.name.replace(/\.txt$/i, '').replace(/[_-]+/g, ' '), author: 'Unknown author', text: paras.map(p => /^(chapter|part|book)\b.{0,50}$/i.test(p) ? '# ' + p : p).join('\n') };
  }
  const z = await unzip(await file.arrayBuffer()), P = new DOMParser(), xml = async p => P.parseFromString(await z[p](), 'application/xml');
  if (z['META-INF/encryption.xml'] && /xenc:EncryptedKey|adept|fairplay/i.test(await z['META-INF/encryption.xml']())) throw new Error('drm');
  const opf = (await xml('META-INF/container.xml')).getElementsByTagNameNS('*', 'rootfile')[0].getAttribute('full-path'), pk = await xml(opf), dir = opf.includes('/') ? opf.slice(0, opf.lastIndexOf('/') + 1) : '';
  const g = t => tidy(pk.getElementsByTagNameNS('*', t)[0]?.textContent || ''), items = {}; for (const it of pk.getElementsByTagNameNS('*', 'item')) items[it.getAttribute('id')] = it.getAttribute('href');
  const out = [];
  for (const r of pk.getElementsByTagNameNS('*', 'itemref')) {
    const href = items[r.getAttribute('idref')]; if (!href) continue; const path = new URL(dir + decodeURIComponent(href), 'http://x/').pathname.slice(1), f = z[decodeURIComponent(path)]; if (!f) continue;
    const doc = P.parseFromString(await f(), 'text/html'); doc.querySelectorAll('script,style,nav,sup').forEach(x => x.remove());
    const walk = el => { for (const c of el.childNodes) { if (c.nodeType === 3) { const t = tidy(c.data); if (t) out.push(t); } else if (c.nodeType === 1) { const tag = c.tagName; if (/^H[1-6]$/.test(tag)) { const t = tidy(c.textContent); if (t) out.push((tag < 'H3' ? '# ' : '## ') + t); } else if (c.querySelector('p,div,h1,h2,h3,h4,li,blockquote,section,table')) walk(c); else { const t = tidy(c.textContent); if (t) out.push(t); } } } };
    if (doc.body) walk(doc.body);
  }
  if (!out.length) throw new Error('empty');
  return { title: g('title') || file.name.replace(/\.epub$/i, ''), author: g('creator') || 'Unknown author', year: parseInt(g('date')) || null, text: out.join('\n') };
}
const db = () => new Promise((ok, no) => { const r = indexedDB.open('lamplit', 1); r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('books', mode), q = f(t.objectStore('books')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
export const saved = () => tx('readonly', s => s.getAll()).catch(() => []);
export const save = b => tx('readwrite', s => s.put(b));
export const remove = id => tx('readwrite', s => s.delete(id));

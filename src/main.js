import * as THREE from 'three';
import { LOOK, RATIO, paintAtlas, paintMark, ownLook } from './covers.js';
import { PW, PH, SIZES, parse, paginate, tone, drawPage, pageText } from './pages.js';
import { HeroBook, bookGeometry, BW } from './hero.js';
import { readBook, saved, save, remove } from './epub.js';

const $ = id => document.getElementById(id), RM = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('lamplit.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('lamplit.' + k, JSON.stringify(v)); } catch { } } };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const out = t => 1 - (1 - t) ** 4, io = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4200); };

// ---------- books ----------
const CPM = 1050; // characters read in a minute, about 180 words
const yearText = y => y == null ? '' : y < 0 ? `${-y} BC` : y < 1000 ? `AD ${y}` : String(y);
const span = m => m < 60 ? `${Math.max(1, Math.round(m))} min` : `${Math.round(m / 60)} h`;
let seq = 0;
function finish(b) {
  b.k = seq++; b.th = clamp(.062 + b.n / 7e5 * .22, .062, .3); b.H = 1.5 + rnd(b.k + 3) * .3; b.mins = b.n / CPM; b.yearText = yearText(b.year);
  const c = new THREE.Color(b.look[0]).getHSL({}, THREE.SRGBColorSpace); b.hsl = c; return b;
}
const books = JSON.parse($('meta').textContent).map(b => finish({ ...b, look: LOOK[b.pid] }));
async function textOf(b) {
  if (b.text) return b.text; const s = atob($('t' + b.pid).textContent), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
const HUES = [[14, 'red'], [33, 'cognac'], [48, 'gold'], [165, 'olive'], [255, 'petrol'], [334, 'wine'], [361, 'red']];
const neutral = b => b.hsl.s < .17 || b.hsl.l < .16 || b.hsl.l > .76, hueName = b => neutral(b) ? (b.hsl.l < .3 ? 'black' : b.hsl.l > .7 ? 'bone' : 'stone') : HUES.find(h => ((b.hsl.h * 360 + 8) % 360) < h[0] + 8)[1];
const hueKey = b => neutral(b) ? 10 + 1 - b.hsl.l : ((b.hsl.h * 360 + 8) % 360) / 360 + (1 - b.hsl.l) * .02;
const first = s => s.replace(/^(The|A|An) /, '');
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const SORTS = {
  colour: ['Colour', (a, b) => hueKey(a) - hueKey(b), r => { const h = [...new Set([hueName(r[0]), hueName(r[r.length - 1])])]; return cap1(h.join(' to ')); }],
  subject: ['Subject', (a, b) => a.cat.localeCompare(b.cat) || (a.year ?? 9e3) - (b.year ?? 9e3), r => [...new Set(r.map(b => b.cat))].join(', ')],
  author: ['Author', (a, b) => a.last.localeCompare(b.last) || first(a.title).localeCompare(first(b.title)), r => r[0].last === r[r.length - 1].last ? r[0].last : `${r[0].last} to ${r[r.length - 1].last}`],
  year: ['Year', (a, b) => (a.year ?? 9e3) - (b.year ?? 9e3), r => { const y = r.map(b => b.year).filter(y => y != null); return y.length ? `${yearText(y[0])} to ${yearText(y[y.length - 1])}` : 'Year unknown'; }],
  length: ['Length', (a, b) => a.n - b.n, r => `${span(r[0].mins)} to ${span(r[r.length - 1].mins)}`],
};
let sort = store.get('sort', 'colour'); if (!SORTS[sort]) sort = 'colour';
let place = store.get('place', {});

// ---------- no WebGL ----------
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); } catch { flat(); throw new Error('Lamplit: WebGL is not available, showing the plain list'); }
function flat() {
  document.body.classList.add('flat'); $('sort').hidden = $('add').hidden = true;
  const show = () => { const q = $('q').value.trim().toLowerCase(); $('list').replaceChildren(...books.filter(b => match(b, q)).sort(SORTS.author[1]).map(b => { const e = document.createElement('button'); e.textContent = `${b.title}, ${b.author}`; e.onclick = async () => { const a = $('plain'), back = document.createElement('button'); back.className = 'soft'; back.textContent = 'Back to the shelf'; back.onclick = () => { a.hidden = true; $('list').hidden = $('dock').hidden = false; }; const h = document.createElement('h2'); h.textContent = b.title; a.replaceChildren(back, h, ...parse(await textOf(b)).map(p => { const n = document.createElement(p.h ? 'h3' : 'p'); n.textContent = p.t; return n; })); a.hidden = false; $('list').hidden = $('dock').hidden = true; scrollTo(0, 0); }; return e; })); };
  $('q').oninput = show; show();
}
function match(b, q) { return !q || q.split(/\s+/).every(w => `${b.title} ${b.author} ${b.yearText} ${b.cat}`.toLowerCase().includes(w)); }

// ---------- scene ----------
const small = () => (innerWidth < 821 && innerWidth < innerHeight * 1.15) || (innerWidth <= 1100 && innerWidth < innerHeight), tablet = () => small() && innerWidth >= 600; // small: one page at a time
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
const NIGHT = new THREE.Color(0x110c08); renderer.setClearColor(NIGHT, 1);
const scene = new THREE.Scene(), heroScene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 120);
scene.add(new THREE.HemisphereLight(0xfff0de, 0x3f342b, 1.5));
const key = new THREE.DirectionalLight(0xffe9cf, 2.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key, key.target);
const heroHemi = new THREE.HemisphereLight(0xfff0dc, 0x3a2a1e, 1.45), heroKey = new THREE.DirectionalLight(0xffe9cf, 2.4); heroKey.position.set(-3, 4, 9); heroScene.add(heroHemi, heroKey, heroKey.target);
const RH = 2.3, TH = .13, DEPTH = 1.38, MAXR = 24, LAMP = 1.92;
const lampU = { uRow: { value: new Float32Array(MAXR).fill(0) }, uLan: { value: new THREE.Vector4(0, 0, 0, 0) } };
const PRE = `varying vec3 vWP; uniform float uRow[${MAXR}]; uniform vec4 uLan; uniform float uGlow; uniform float uKind;
float lampAt(vec3 p){ float y=-p.y/${RH.toFixed(2)}; int i=int(clamp(floor(y),0.,${MAXR - 1}.)); float f=clamp(fract(max(y,0.0001)),0.,1.); float on=uRow[i];
 float fall=mix(1.5,.42,pow(f,.62)); float wall=.1+.62*fall; float obj=.34+.86*fall;
 vec3 q=p-uLan.xyz; return on*(uKind>1.5?1.:uKind>.5?wall:obj)+uLan.w/(1.+1.1*dot(q,q)); }`;
function lit(mat, kind = 0, glow = { value: 1 }) { // light falls from the lamps under each shelf
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, { uRow: lampU.uRow, uLan: lampU.uLan, uGlow: glow, uKind: { value: kind } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 wpq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpq=instanceMatrix*wpq;\n#endif\nvWP=(modelMatrix*wpq).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PRE).replace('#include <opaque_fragment>', 'outgoingLight*=(.035+lampAt(vWP))*uGlow;\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => 'lit'; return mat;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const texOf = (cv, rep) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
// fluted walnut behind the books: eight slats to a tile, each with its own grain
const grain = (g, x, y, w, h, base, n, k, along) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = base; g.fillRect(x, y, w, h); for (let i = 0; i < n; i++) { const p = rnd(i + k) * (along ? h : w), a = rnd(i + k + 400) * 7; g.strokeStyle = `rgba(${rnd(i + k + 90) > .45 ? '20,10,5' : '150,112,82'},${.06 + rnd(i + k + 7) * .2})`; g.lineWidth = .6 + rnd(i + k + 55) * 2.2; g.beginPath(); for (let q = 0; q <= (along ? w : h); q += 32) { const o = p + Math.sin(q / (along ? w : h) * 6.283 + a) * 4; along ? g.lineTo(x + q, y + o) : g.lineTo(x + o, y + q); } g.stroke(); } g.restore(); };
const slats = (() => { const c = canvas(1024, 1024), g = c.getContext('2d'); g.fillStyle = '#0c0705'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i++) { const x = i * 128 + 11; grain(g, x, 0, 106, 1024, ['#3a2a21', '#32241c', '#423026', '#372820'][i * 3 % 4], 26, i * 31); const s = g.createLinearGradient(x, 0, x + 106, 0); s.addColorStop(0, 'rgba(255,205,150,.2)'); s.addColorStop(.09, 'rgba(255,205,150,.03)'); s.addColorStop(.8, 'rgba(0,0,0,.08)'); s.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = s; g.fillRect(x, 0, 106, 1024); } return texOf(c, true); })();
const wood = (() => { const c = canvas(1024, 256); grain(c.getContext('2d'), 0, 0, 1024, 256, '#4b3628', 170, 900, true); return texOf(c, true); })();
const M = {
  wall: lit(new THREE.MeshStandardMaterial({ map: slats, roughness: .95 }), 1), wood: lit(new THREE.MeshStandardMaterial({ map: wood, roughness: .62 }), 0), side: lit(new THREE.MeshStandardMaterial({ color: 0x1f1915, roughness: .45, metalness: .35 }), 2),
  led: lit(new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: .5 }), 2), bulb: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
};
const cab = new THREE.Group(), shelfBooks = new THREE.Group(), props = new THREE.Group(); scene.add(cab, shelfBooks, props);
const room = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#33241a'); r.addColorStop(.5, '#1d140e'); r.addColorStop(1, '#110c08'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return texOf(c); })(), toneMapped: false })); room.position.z = -2.2; scene.add(room);

let L = { rows: 3, w: 11.4 }, bulbs, plates = [], plateTexts = [], camY = 0, camYt = 0, camMin = 0, view = { h: 9, cy: 0, d: 20 };
function buildCabinet() {
  cab.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } } }); cab.clear(); plates = [];
  const { rows, w } = L, h = rows * RH, box = (x, y, z, a, b, c, m) => { const g = new THREE.BoxGeometry(a, b, c); if (m === M.wood) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a / 5 + y * .37, u.getY(i) * Math.max(b, i < 16 && i > 7 ? c : b) / 1.4 + y * .21); } const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; cab.add(q); return q; };
  const wg = new THREE.PlaneGeometry(w, h), u = wg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 1.44, u.getY(i) * h / 2.9); const wl = new THREE.Mesh(wg, M.wall); wl.position.set(0, -h / 2, -DEPTH); cab.add(wl);
  for (let r = 0; r <= rows; r++) box(0, -r * RH - TH / 2 + (r ? 0 : TH), -DEPTH / 2, w + (r % rows ? 0 : .34), TH, DEPTH + (r % rows ? 0 : .06), M.wood);
  for (const s of [-1, 1]) for (const z of [-.02, -DEPTH + .05]) box(s * (w / 2 + .05), -h / 2 - .03, z, .07, h + TH * 2 + .16, .07, M.side); // black steel posts
  for (const s of [-1, 1]) for (let r = 0; r <= rows; r++) box(s * (w / 2 + .05), -r * RH + (r ? -TH - .02 : -.02), -DEPTH / 2, .05, .04, DEPTH, M.side);
  // one recessed line of light under every shelf
  const cap = new THREE.InstancedMesh(new THREE.BoxGeometry(w - .1, .02, .1), M.led, rows), m4 = new THREE.Matrix4(); bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(w - .16, .012, .045), M.bulb, rows);
  for (let r = 0; r < rows; r++) { const y = -r * RH - (r ? TH : 0); m4.makeTranslation(0, y - .008, -.12); cap.setMatrixAt(r, m4); m4.makeTranslation(0, y - .022, -.12); bulbs.setMatrixAt(r, m4); }
  bulbs.userData.per = 1; bulbs.frustumCulled = cap.frustumCulled = false; cab.add(cap, bulbs);
  for (let r = 0; r < rows; r++) { const c = canvas(1024, 64), t = texOf(c); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .15), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); p.userData.own = true; p.userData.cv = c; p.position.set(0, -(r + 1) * RH - TH / 2 + .002, r === rows - 1 ? .032 : .002); cab.add(p); plates.push(p); }
  room.scale.set(Math.max(60, w * 5), Math.max(40, h * 4), 1); room.position.y = -h / 2;
  const s = Math.max(w, h) * .62 + 1; Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 }); key.shadow.camera.updateProjectionMatrix(); key.target.position.set(0, -h / 2, 0); key.position.set(w * .16, -h / 2 + 9, 13); key.target.updateMatrixWorld();
}
function setPlates() { plates.forEach((p, r) => { const c = p.userData.cv, g = c.getContext('2d'), row = plan.rowBooks[r] || []; g.clearRect(0, 0, 1024, 64); const t = row.length ? SORTS[sort][2](row) : ''; g.font = '500 56px Geologica'; g.fillStyle = '#d9bd94'; g.textBaseline = 'middle'; g.fillText(t, 4, 34, 1016); p.material.map.needsUpdate = true; p.position.x = -L.w / 2 + 1.2 + .2; p.material.opacity = 1; }); }

// ---------- props: lantern, cradle, ring vase ----------
const P = {}; let swing = 0;
const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, map: (() => { const c = canvas(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 14, 128, 128, 128); for (let i = 0; i <= 10; i++) { const v = (1 - i / 10) ** 2.6; r.addColorStop(i / 10, `rgb(${150 * v | 0},${92 * v | 0},${44 * v | 0})`); } g.fillStyle = r; g.fillRect(0, 0, 256, 256); return texOf(c); })() })); scene.add(halo);
{
  const mk = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
  const std = (color, r = .7, metalness = 0) => lit(new THREE.MeshStandardMaterial({ color, roughness: r, metalness }), 0), steel = std(0x3a2f28, .35, .5), brass = std(0xd9a765, .24, .45), cy = (r, l) => new THREE.CylinderGeometry(r, r, l, 20);
  // an opal globe held inside a steel hoop
  const lamp = P.lamp = new THREE.Group(); lamp.userData.w = 1.06;
  const opal = P.opal = new THREE.ShaderMaterial({ uniforms: { v: { value: 0 } }, vertexShader: 'varying vec3 n,e; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; e=-m.xyz; gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform float v; varying vec3 n,e; void main(){ float d=max(0.,dot(normalize(n),normalize(e))); vec3 off=vec3(.13,.105,.085)*(.45+.55*d)+pow(1.-d,3.)*.06, on=mix(vec3(1.,.42,.13),vec3(1.,.86,.62),pow(d,.75))*(.55+.75*v); gl_FragColor=vec4(mix(off,on,min(1.,v*1.6)),1.);\n#include <colorspace_fragment>\n}' });
  const hoop = mk(new THREE.TorusGeometry(.47, .02, 14, 90), steel, 0, .53), globe = mk(new THREE.SphereGeometry(.285, 48, 32), opal, 0, .5); globe.castShadow = false;
  lamp.add(hoop, globe, mk(cy(.012, .13), brass, 0, .93), mk(new THREE.CylinderGeometry(.05, .085, .08, 28), brass, 0, .815), mk(new THREE.CylinderGeometry(.21, .21, .045, 48), steel, 0, .0225));
  // five balls on threads: press to set them going
  const cr = P.cradle = new THREE.Group(); cr.userData.w = 1.16; cr.add(mk(new THREE.BoxGeometry(1.06, .06, .52), std(0x3b2a20, .5), 0, .03));
  for (const z of [-.2, .2]) { cr.add(mk(cy(.014, .92), steel, -.48, .5, z), mk(cy(.014, .92), steel, .48, .5, z)); const t = mk(cy(.014, .988), steel, 0, .96, z); t.rotation.z = Math.PI / 2; cr.add(t); }
  const bg = new THREE.SphereGeometry(.083, 32, 20), th = Math.hypot(.62, .2); P.balls = [-2, -1, 0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(i * .167, .96, 0); g.add(mk(bg, brass, 0, -.66)); for (const s of [-1, 1]) { const l = mk(cy(.0045, th), std(0xcdbb9f, .8), 0, -.31, s * .1); l.rotation.x = -s * Math.atan2(.2, .62); l.castShadow = false; g.add(l); } cr.add(g); return g; });
  cr.add(mk(new THREE.BoxGeometry(1.06, .96, .5).translate(0, .48, 0), new THREE.MeshBasicMaterial({ visible: false })));
  // black ring vase with dry grass
  const vase = P.vase = new THREE.Group(), clay = std(0x2c231e, .82); vase.userData.w = 1.1; vase.add(mk(new THREE.TorusGeometry(.29, .125, 28, 72), clay, 0, .41), mk(new THREE.CylinderGeometry(.075, .1, .16, 32), clay, 0, .85), mk(new THREE.CylinderGeometry(.17, .19, .05, 40), clay, 0, .025));
  const straw = std(0xb99a6c, .9), tuft = std(0xe3cfac, .95);
  for (const [dx, y, dz] of [[-.36, 1.5, .02], [-.14, 1.78, -.08], [.1, 1.62, .08], [.34, 1.7, -.04], [.46, 1.36, .04]]) { const end = new THREE.Vector3(dx, y, dz); vase.add(mk(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, .86, 0), new THREE.Vector3(dx * .15, y - .3, dz * .3), end), 16, .008, 6), straw)); const t = mk(new THREE.SphereGeometry(1, 18, 14), tuft, dx * 1.1, y + .1, dz); t.scale.set(.055, .15, .055); t.rotation.z = -dx * .9; vase.add(t); }
  props.add(lamp, cr, vase);
}
function knock() { if (RM.matches) return; swing = performance.now(); wake(); }
const LOW = .07; let lan = 0, lightId = 0; function setLantern(v) { lan = v; const k = v * lerp(.45, 1, dim); P.opal.uniforms.v.value = k; lampU.uLan.value.w = k * 1.5; halo.material.color.setScalar(k * lerp(1, .55, lampU.uRow.value[0])); }

// ---------- arranging ----------
const qFront = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.05, 0, 0)), qSpine = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), qLie = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
let plan = { rowBooks: [] };
function arrange(list, w, faces, rowsWanted) {
  // chop the sorted list into groups: standing spines, one or two facing out, a lying stack
  const groups = []; let i = 0, g = 0, left = faces, n = list.length;
  while (i < n) {
    const run = Math.max(3, Math.round((n - faces - 6) / Math.max(1, Math.ceil(faces / 1.6) + 1) * (.75 + rnd(g * 3.1) * .5)));
    groups.push({ t: 's', b: list.slice(i, i += Math.min(run, n - i)) }); if (i >= n) break;
    if (g % 4 === 2 && n - i > 3) { const s = list.slice(i, i += 3).sort((a, b) => b.H - a.H); groups.push({ t: 'k', b: s }); } else if (left > 0) { const c = Math.min(left, g % 2 ? 2 : 1, n - i); for (let q = 0; q < c; q++) groups.push({ t: 'f', b: [list[i++]] }); left -= c; } g++;
  }
  const size = o => o.t === 's' ? o.b.reduce((s, b) => s + b.th * b.H + .012, 0) : o.t === 'f' ? o.b[0].H * RATIO + .02 : Math.max(...o.b.map(b => b.H));
  const rows = [], gap = .17, pad = .2; const propW = [P.lamp, P.cradle, P.vase]; let q = groups.slice();
  for (let r = 0; q.length && r < MAXR; r++) {
    const pr = propW[r % 3], first3 = r < 3; let free = w - pad * 2 - (first3 ? pr.userData.w + gap : 0); const row = { items: [], prop: first3 ? pr : null };
    while (q.length) { const o = q[0], s = size(o); if (s <= free) { row.items.push(o); free -= s + gap; q.shift(); continue; } if (o.t === 's') { let k = 0, u = 0; while (k < o.b.length && u + o.b[k].th * o.b[k].H + .012 <= free) u += o.b[k].th * o.b[k].H + .012, k++; if (k >= 2 || (k && !row.items.length)) { row.items.push({ t: 's', b: o.b.slice(0, k) }); o.b = o.b.slice(k); free -= u + gap; } } break; }
    if (!row.items.length) { const o = q.shift(); row.items.push(o); free -= size(o); } row.free = Math.max(0, free + gap); rows.push(row);
  }
  return { rows, size, gap, pad, last: rows[rows.length - 1]?.free || 0 };
}
function makePlan() {
  const list = [...books].sort(SORTS[sort][1]), sm = small(); let w, best, target;
  if (sm) { w = clamp(innerWidth / 112, 5, 8.2); best = arrange(list, w, Math.round(list.length / 7)); }
  else { w = clamp(6.75 * clamp(innerWidth / innerHeight, 1.1, 1.85) * 1.06, 8, 12.4); target = Math.max(3, Math.ceil(list.length / 24 * 12 / w)); for (let f = 18; f >= 0; f--) { best = arrange(list, w, f); if (best.rows.length <= target) break; } }
  const R = Math.max(best.rows.length, 3); const slots = new Map(); plan = { rowBooks: [], props: [] };
  best.rows.forEach((row, r) => {
    const y = -(r + 1) * RH, parts = [...row.items], pos = [parts.length, parts.length, 0][r % 3]; if (row.prop) parts.splice(pos === 0 ? 0 : pos, 0, { prop: row.prop });
    const gaps = Math.max(1, parts.length - 1), last = r === best.rows.length - 1, extra = Math.min(row.free / gaps, last ? .5 : .62); let x = -w / 2 + best.pad + (row.free - extra * gaps) * (last ? 0 : .5); plan.rowBooks[r] = row.items.flatMap(o => o.b);
    for (const o of parts) {
      if (o.prop) { plan.props.push([o.prop, x + o.prop.userData.w / 2, y]); x += o.prop.userData.w; }
      else if (o.t === 'f') { const b = o.b[0]; slots.set(b, { p: new THREE.Vector3(x + b.H * RATIO / 2, y + b.H / 2, -.42 - rnd(b.k) * .08), q: qFront, r }); x += best.size(o); }
      else if (o.t === 'k') { let yy = y; const W = best.size(o); for (const b of o.b) { const t = b.th * b.H, j = (rnd(b.k + 9) - .5) * .09, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), j).multiply(qLie); slots.set(b, { p: new THREE.Vector3(x + W / 2, yy + t / 2, -.16 - b.H * RATIO / 2), q, r }); yy += t + .004; } x += W; }
      else { o.b.forEach((b, i) => { const t = b.th * b.H, lean = i === o.b.length - 1 && i > 1 && extra > .16 && o !== parts[parts.length - 1] && t < .4 && b.H < o.b[i - 1].H + .15 ? Math.min(.11, (extra + .05) / b.H * .8) : 0; const s = Math.sin(lean), c = Math.cos(lean); const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), lean).multiply(qSpine); slots.set(b, { p: new THREE.Vector3(x + b.H * s + t * c / 2 - b.H * s / 2, y + b.H * c / 2 + t * s / 2, -.13 - rnd(b.k + 20) * .05 - b.H * RATIO / 2), q, r }); x += t + .012; }); }
      x += best.gap + extra - (o.prop ? 0 : 0);
    }
  });
  return { rows: R, w, slots };
}

// ---------- shelf books ----------
const geos = new Map(); const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
function makeMesh(b) {
  const gk = b.th.toFixed(4); if (!geos.has(gk)) geos.set(gk, bookGeometry(b.th));
  const t = texOf(paintAtlas(b, small() ? 384 : 640)); t.anisotropy = maxAniso; b.glow = { value: 1 }; const m = b.mesh = new THREE.Mesh(geos.get(gk), lit(new THREE.MeshStandardMaterial({ map: t, roughness: .74 }), 0, b.glow)); m.castShadow = m.receiveShadow = true; m.scale.setScalar(b.H); m.userData.b = b; shelfBooks.add(m); b.pull = 0; b.pullT = 0;
  const rb = b.rib = new THREE.Mesh(new THREE.PlaneGeometry(.035, .34), lit(new THREE.MeshStandardMaterial({ color: 0xa5331f, roughness: .6, side: THREE.DoubleSide }), 2, b.glow)); rb.position.set(-RATIO / 2 - .035, -.55, 0); rb.rotation.y = -Math.PI / 2; m.add(rb); rb.visible = false;
}
function ribbons() { for (const b of books) if (b.rib) b.rib.visible = !!place[b.id] && b.slot && Math.abs(b.slot.q.dot(qFront)) < .9; }
const V = new THREE.Vector3(), Q = new THREE.Quaternion();
function applyBooks(now) {
  let busy = false;
  for (const b of books) {
    if (!b.mesh || !b.slot) continue; const m = b.mesh; let p = b.slot.p, q = b.slot.q;
    if (b.fly) { const t = clamp((now - b.fly.t0) / b.fly.d, 0, 1), e = io(t); if (t < 1) { busy = true; V.lerpVectors(b.fly.p, p, e); const k = Math.sin(Math.PI * e); V.z += k * b.fly.z; V.y += k * .25; Q.slerpQuaternions(b.fly.q, q, e); m.position.copy(V); m.quaternion.copy(Q); continue; } b.fly = null; busy = true; }
    const d = b.pullT - b.pull; if (Math.abs(d) > .002) { b.pull += d * .2; busy = true; } else b.pull = b.pullT; m.position.copy(p); m.quaternion.copy(q); m.position.z += b.pull * .3; if (b.pull) { Q.setFromAxisAngle(V.set(1, 0, 0), b.pull * .07); m.quaternion.premultiply(Q); }
    const g = b.glowT - b.glow.value; if (Math.abs(g) > .004) { b.glow.value += g * .14; busy = true; } else b.glow.value = b.glowT;
  }
  if (busy) renderer.shadowMap.needsUpdate = true; return busy;
}
function relayout(animate) {
  const pl = makePlan(), changed = pl.rows !== L.rows || Math.abs(pl.w - L.w) > .001 || !cab.children.length; L = { rows: pl.rows, w: pl.w };
  if (changed) buildCabinet(); const now = performance.now();
  for (const b of books) { const s = pl.slots.get(b), from = b.slot && b.mesh && { p: b.mesh.position.clone(), q: b.mesh.quaternion.clone() }; b.slot = s; if (animate && from && !RM.matches && !(b.fly === null && from.p.distanceTo(s.p) < .01)) { const dist = from.p.distanceTo(s.p); b.fly = { ...from, t0: now + (s.p.x + L.w / 2) * 38 + rnd(b.k) * 160, d: 780 + Math.min(460, dist * 55), z: 1 + rnd(b.k + 2) * 1.6 }; } else b.fly = null; }
  for (const [g, x, y] of plan.props) g.position.set(x, y, -.62); P.lamp.updateMatrixWorld(); lampU.uLan.value.set(P.lamp.position.x, P.lamp.position.y + .5, -.62, lampU.uLan.value.w); halo.position.set(P.lamp.position.x, P.lamp.position.y + .5, -.3); for (let r = 0; r < MAXR; r++) if (r >= L.rows) lampU.uRow.value[r] = 0; else if (awake) lampU.uRow.value[r] = lampsOn ? 1 : LOW; paintBulbs(); setPlates(); ribbons(); frame(); domList(); renderer.shadowMap.needsUpdate = true; wake();
}
function paintBulbs() { if (!bulbs) return; for (let r = L.rows; r < MAXR; r++) lampU.uRow.value[r] = lampU.uRow.value[L.rows - 1]; const c = new THREE.Color(), n = bulbs.userData.per; for (let i = 0; i < bulbs.count; i++) { const v = lampU.uRow.value[i / n | 0] * dim; c.setRGB(.05 + 1.25 * v, .04 + .98 * v, .03 + .66 * v); bulbs.setColorAt(i, c); } bulbs.instanceColor.needsUpdate = true; setLantern(lan); }
let dim = 1, dimT = 1, lampsOn = true, awake = false;
function frame() { // fit the cabinet between the heading and the controls
  const w = innerWidth, h = innerHeight, sm = small(); cam.aspect = w / h; const H = L.rows * RH + TH * 2, W = L.w + .5, top = sm ? 78 : 66, bot = sm ? 132 : 88, room_ = h - top - bot, side = sm ? 10 : 36;
  let px = Math.min(w - side * 2, 1560) / W; if (!sm && L.rows <= 3) px = Math.min(px, room_ / H); else if (!sm) px = Math.min(px, room_ / (3 * RH + .3)); // pixels per unit at the shelf front
  view.px = px; view.h = h / px; view.d = view.h / 2 / Math.tan(cam.fov * Math.PI / 360); const visible = room_ / px, off = (top - bot) / 2 / px; camMin = Math.min(0, -(H - visible)); view.cy = H <= visible ? -L.rows * RH / 2 + off : TH - visible / 2 + off; camYt = clamp(camYt, camMin, 0); camY = camYt;
  document.documentElement.style.setProperty('--half', Math.round(W * px / 2 - 6) + 'px'); cam.updateProjectionMatrix();
}

// ---------- backdrop: the shelf, out of focus ----------
const blurC = [canvas(1, 1), canvas(1, 1)], blurT = new THREE.CanvasTexture(blurC[0]); blurT.colorSpace = THREE.SRGBColorSpace;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: blurT }, a: { value: 0 }, k: { value: 1 }, c: { value: new THREE.Color(0x110c08) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float a,k;uniform vec3 c;varying vec2 u;void main(){vec3 q=mix(c,texture2D(t,u).rgb,k);float v=1.-.55*pow(length(u-.5)*1.3,2.);gl_FragColor=vec4(q*v,a);\n#include <colorspace_fragment>\n}' })); quad.frustumCulled = false; const quadScene = new THREE.Scene(); quadScene.add(quad);
function snapshot() {
  renderer.clear(); renderer.render(scene, cam); const src = renderer.domElement, sizes = [6, 14, 30, 52]; let from = src, w = src.width, h = src.height; const s0 = 52 * Math.min(devicePixelRatio, 2);
  let a = blurC[1], b = blurC[0]; let cw = w, ch = h; while (cw > w / s0 * 2) { cw = Math.max(2, cw / 2 | 0); ch = Math.max(2, ch / 2 | 0); a.width = cw; a.height = ch; const g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, cw, ch); from = a;[a, b] = [b, a]; }
  // climb back up in small steps so the upscale stays smooth
  while (cw < 480) { cw *= 2; ch *= 2; a.width = cw; a.height = ch; const g = a.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.drawImage(from, 0, 0, cw, ch); g.globalAlpha = .5; const o = cw / from.width * .5; g.drawImage(from, o, o, cw, ch); g.drawImage(from, -o, -o, cw, ch); g.globalAlpha = 1; from = a;[a, b] = [b, a]; }
  blurT.dispose(); blurT.image = from; blurT.needsUpdate = true;
}

// ---------- loop: draws only when something moves ----------
let raf = 0, mode = 'shelf', ptr = { x: 0, y: 0 }, par = { x: 0, y: 0 }; const tweens = new Set();
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
function tween(d, f, e = out) { return new Promise(ok => { if (RM.matches || d <= 0) { f(1); wake(); return ok(); } const t = { t0: performance.now(), d, f, e, ok }; tweens.add(t); wake(); }); }
function tick(now) {
  raf = 0; let busy = false;
  for (const t of [...tweens]) { const k = clamp((now - t.t0) / t.d, 0, 1); t.f(t.e(k)); if (k >= 1) { tweens.delete(t); t.ok(); } busy = true; }
  if (Math.abs(dim - dimT) > .004) { dim += (dimT - dim) * .12; paintBulbs(); busy = true; } else if (dim !== dimT) { dim = dimT; paintBulbs(); }
  renderer.toneMappingExposure = 1.12;
  if (swing) { const t = (now - swing) / 1000, a = .62 * Math.exp(-t / 5) * Math.cos(t * 5.2); if (t > 16) { swing = 0; P.balls.forEach(b => b.rotation.z = 0); } else { P.balls[0].rotation.z = -Math.max(0, a); P.balls[4].rotation.z = Math.max(0, -a); busy = true; } renderer.shadowMap.needsUpdate = true; }
  const shelfVisible = quad.material.uniforms.a.value < .999;
  if (shelfVisible) { if (applyBooks(now)) busy = true; const dy = camYt - camY; if (Math.abs(dy) > .002) { camY += dy * .22; busy = true; } else camY = camYt; }
  const t = mode === 'shelf' && !RM.matches ? ptr : { x: 0, y: 0 }; for (const a of 'xy') { const d = t[a] - par[a]; if (Math.abs(d) > .002) { par[a] += d * .07; busy = true; } }
  cam.position.set(par.x * .55, view.cy + camY + par.y * .22, view.d); cam.lookAt(par.x * .1, view.cy + camY, 0);
  renderer.clear(); if (shelfVisible) renderer.render(scene, cam);
  if (hero.on) { if (heroStep(now)) busy = true; const e = renderer.toneMapping; renderer.render(quadScene, cam); renderer.clearDepth(); const one = clip(); renderer.render(heroScene, cam); if (one) renderer.setScissorTest(false); }
  if (busy) wake();
}

// ---------- the book in hand ----------
const hero = { on: false, book: new HeroBook(), b: null, yaw: 0, pitch: 0, vy: 0, vp: 0, s: 1, x: 0, y: 0, light: store.get('light', .18) }; heroScene.add(hero.book.group);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 44; g.shadowOffsetX = 512; g.fillRect(56 - 512, 56, 144, 144); return texOf(c); })() })); shadow.renderOrder = 2; shadow.material.depthTest = false;
const ZH = 3, atZ = () => { const vh = 2 * (view.d - ZH) * Math.tan(cam.fov * Math.PI / 360); return { vh, vw: vh * cam.aspect, px: innerHeight / vh }; };
function detailPose() { const v = atZ(), sm = small(), cy = view.cy + camY; if (sm) { const tb = tablet(), s = Math.min((tb ? .55 : .46) * v.vh, .62 * v.vw / RATIO); return { s, x: 0, y: cy + v.vh * .5 - (tb ? 84 : 58) / v.px - s / 2 }; } const s = Math.min(.68 * v.vh, .3 * v.vw / RATIO); return { s, x: -v.vw * .2, y: cy }; }
function readPose() { const v = atZ(), sm = small(), cy = view.cy + camY, top = 58, bot = 42; const s = Math.min((innerHeight - top - bot) / v.px, (sm ? innerWidth - 14 : innerWidth - 120) / v.px / (RATIO * (sm ? 1 : 2))); return { s, x: sm ? -s * RATIO / 2 : 0, y: cy + (bot - top) / 2 / v.px }; }
const Q2 = new THREE.Quaternion(), E = new THREE.Euler();
function heroStep(now) {
  let busy = false; const g = hero.book.group;
  if (hero.free && !hero.grab) { for (const [a, v] of [['yaw', 'vy'], ['pitch', 'vp']]) if (Math.abs(hero[v]) > .0004) { hero[a] += hero[v]; hero[v] *= .94; busy = true; } hero.pitch = clamp(hero.pitch, -1.1, 1.1); }
  if (hero.free) { E.set(hero.pitch, hero.yaw, 0, 'XYZ'); g.quaternion.setFromEuler(E); }
  const o = hero.book.open, v = hero.light, sh = 1 - .62 * v * o; heroKey.intensity = 2.7 * sh; heroHemi.intensity = 1.7 * sh; quad.material.uniforms.k.value = lerp(.62, .3, o) * (1 - .5 * v * o);
  const w = g.scale.x * RATIO * (1 + o); shadow.position.set(g.position.x + g.scale.x * .015, g.position.y - g.scale.x * .035, g.position.z - g.scale.x * (hero.book.th || .1) * .5 - .5 * (1 - o) - .01); shadow.scale.set(w * 1.78, g.scale.x * 1.78, 1); if (small() && hero.win) { shadow.position.x = lerp(shadow.position.x, 0, hero.win); shadow.scale.x = lerp(w, w / (1 + o), hero.win) * 1.78; } shadow.material.opacity = .62 * hero.shadow * (1 - Math.min(.75, Math.abs(Math.sin(hero.yaw)) * .75) * (1 - o)); return busy;
}
hero.shadow = 0; hero.win = 0; quadScene.add(shadow);
// with one page on screen, its neighbour stays out of sight instead of showing a cut strip of text
function clip() { if (!small() || !hero.win) return false; const half = readPose().s * RATIO * atZ().px / 2, w = innerWidth / 2, h = lerp(w, Math.min(w, half), hero.win); renderer.setScissor(w - h, 0, h * 2, innerHeight); renderer.setScissorTest(true); return true; }
let token = 0;
async function pick(b, el) {
  if (mode !== 'shelf' || b.fly) return; mode = 'opening'; hover(null); hero.b = b; hero.from = el; b.mesh.updateWorldMatrix(true, false); const my = ++token;
  par = { x: 0, y: 0 }; cam.position.set(0, view.cy + camY, view.d); cam.lookAt(0, view.cy + camY, 0); cam.updateMatrixWorld();
  hero.tex?.dispose(); hero.tex = texOf(paintAtlas(b, small() ? 1100 : 1500)); hero.book.set(b.th, hero.tex); hero.on = true; hero.free = false;
  b.mesh.visible = false; renderer.shadowMap.needsUpdate = true; snapshot();
  const g = hero.book.group, p0 = b.mesh.position.clone(), q0 = b.mesh.quaternion.clone(), s0 = b.H; let q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.04, .42, 0));
  document.body.classList.add('shelfoff'); $('top').inert = $('dock').inert = $('list').inert = true; fillDetail(b); $('detail').hidden = false; $('detail').classList.add('off'); requestAnimationFrame(() => requestAnimationFrame(() => mode !== 'shelf' && $('detail').classList.remove('off')));
  await tween(820, e => { const d = detailPose(), z = Math.sin(Math.min(1, e * 1.15) * Math.PI) * .5; g.position.set(lerp(p0.x, d.x, e), lerp(p0.y, d.y, e), lerp(p0.z, ZH, Math.min(1, e * 1.25)) + z * .4); g.quaternion.slerpQuaternions(q0, q1, e); g.scale.setScalar(lerp(s0, d.s, e)); quad.material.uniforms.a.value = Math.min(1, e * 1.3); hero.shadow = e; hero.yaw = .42 * e; hero.pitch = .04; }, io);
  hero.free = true; hero.yaw = .42; hero.pitch = .04; mode = 'detail'; $('read').focus({ preventScroll: true }); warm(b, my); wake();
}
let docJob = null;
function warm(b, my) { docJob = (async () => { const blocks = parse(await textOf(b)); return { b, blocks }; })(); docJob.catch(() => { }); }
function fillDetail(b) {
  $('dt').textContent = b.title; $('da').textContent = b.author; $('dq').textContent = b.line || ''; const p = place[b.id];
  $('dm').textContent = [b.cat, b.yearText, `about ${b.mins < 60 ? Math.round(b.mins) + ' minutes' : Math.round(b.mins / 60) === 1 ? 'an hour' : Math.round(b.mins / 60) + ' hours'} to read`].filter(Boolean).join(', '); $('read').textContent = p ? 'Keep reading' : 'Read'; $('del').hidden = !b.own;
}
async function putBack() {
  if (mode !== 'detail') return; mode = 'closing'; token++; const b = hero.b, g = hero.book.group; hero.free = false; const p0 = g.position.clone(), q0 = g.quaternion.clone(), s0 = g.scale.x; $('detail').classList.add('off');
  await tween(680, e => { V.copy(b.slot.p); g.position.set(lerp(p0.x, V.x, e), lerp(p0.y, V.y, e), lerp(p0.z, V.z, e ** 1.6)); g.quaternion.slerpQuaternions(q0, b.slot.q, e); g.scale.setScalar(lerp(s0, b.H, e)); quad.material.uniforms.a.value = 1 - Math.min(1, e * 1.25); hero.shadow = 1 - e; }, io);
  b.mesh.visible = true; renderer.shadowMap.needsUpdate = true; hero.on = false; mode = 'shelf'; $('detail').hidden = true; document.body.classList.remove('shelfoff'); $('top').inert = $('dock').inert = $('list').inert = false; ribbons(); wake(); (hero.from || $('q')).focus?.({ preventScroll: true }); if (dirtyLayout) { dirtyLayout = false; relayout(false); }
}

// ---------- reading ----------
const rd = { s: 0, doc: null, tex: new Map(), flip: null, side: 1, size: clamp(store.get('size', innerWidth < 600 ? 2 : 1), 0, 3), hit: '' };
const last = () => Math.floor(rd.doc.pages.length / 2) + 1, idx = (s, r) => { if (s === 0) return r ? 'title' : 'blank'; const i = 2 * s - 2 + (r ? 1 : 0), n = rd.doc.pages.length; return i < n ? i : i === n ? 'end' : 'blank'; };
const spreadOf = page => Math.floor(page / 2) + 1;
function pageTex(i) {
  const k = String(i); let t = rd.tex.get(k); if (t) { rd.tex.delete(k); rd.tex.set(k, t); return t; }
  if (rd.tex.size >= 10) { const [k0, t0] = rd.tex.entries().next().value; rd.tex.delete(k0); t0.dispose(); }
  const pr = atZ().px * readPose().s * PHR * Math.min(devicePixelRatio, 2), h = clamp(Math.round(pr / 64) * 64, 900, 2048), c = canvas(Math.round(h * PW / PH), h); drawPage(c, rd.doc, i, rd.b, tone(hero.light), rd.hit, paintMark); t = texOf(c); t.generateMipmaps = true; rd.tex.set(k, t); return t;
}
const PHR = .968;
function dropTex() { const keep = [...rd.tex.values()]; rd.tex.clear(); showSpread(); keep.forEach(t => t.dispose()); }
const setMap = (m, t) => { if (m.material.map !== t) { const had = !!m.material.map; m.material.map = t; if (!had) m.material.needsUpdate = true; } };
const fracOf = s => s ? clamp((s - .5) / last(), .02, .985) : 0;
function flipTo(f, p) { f.p = p; const h = hero.book; h.frac = lerp(fracOf(f.lo), fracOf(f.hi), p); h.layout(); h.setFlip(p); wake(); }
function showSpread() { const h = hero.book; setMap(h.L, pageTex(idx(rd.s, 0))); setMap(h.R, pageTex(idx(rd.s, 1))); h.frac = fracOf(rd.s); h.layout(); h.setFlip(0); wake(); }
async function openBook() {
  if (mode !== 'detail') return; mode = 'opening'; const b = rd.b = hero.b, my = token, g = hero.book.group; $('read').textContent = 'Opening…';
  let blocks; try { blocks = (await docJob).blocks; await document.fonts.load('20px Literata'); rd.blocks = blocks; rd.doc = await paginate(blocks, rd.size, () => my === token); } catch (e) { console.error(e); toast('This book did not open. Try again.'); fillDetail(b); mode = 'detail'; return; } if (!rd.doc) return;
  rd.hit = ''; rd.tex.forEach(t => t.dispose()); rd.tex.clear(); rd.s = 0; rd.side = 1; hero.free = false; const yaw = Math.atan2(Math.sin(hero.yaw), Math.cos(hero.yaw)); $('detail').classList.add('off'); showSpread();
  const p0 = g.position.clone(), s0 = g.scale.x, pit = hero.pitch; $('reader').hidden = false; $('reader').classList.add('off');
  await tween(1250, t => { const m = io(Math.min(1, t * 1.35)), o = io(clamp((t - .22) / .78, 0, 1)), r = readPose(); g.position.set(lerp(p0.x, r.x, m), lerp(p0.y, r.y, m), ZH); g.scale.setScalar(lerp(s0, r.s, m)); E.set(pit * (1 - m), yaw * (1 - m), 0); g.quaternion.setFromEuler(E); hero.yaw = yaw * (1 - m); hero.book.pose(o); }, t => t);
  $('detail').hidden = true; $('reader').classList.remove('off'); mode = 'read'; if (small()) tween(380, e => { hero.win = e; }, io); else hero.win = 1; buildToc(); footWidth(); const p = place[b.id]; status(); $('reader').focus({ preventScroll: true });
  if (p) { const pg = pageOfBlock(p.b, p.o); await goto(pg); }
}
function pageOfBlock(bi, o = 0) { const P = rd.doc.pages; let a = 0; for (let i = 0; i < P.length; i++) { if (P[i].b <= bi) a = i; else break; } if (o) { let f = a; while (f > 0 && P[f].b === bi) f--; if (P[f].b < bi || f === a) a = Math.min(a, f + Math.round(o * Math.max(0, a - f))); } return a; }
function remember() { if (!rd.doc) return; if (rd.s === 0) { delete place[rd.b.id]; } else { const i = clamp(small() && rd.side ? 2 * rd.s - 1 : 2 * rd.s - 2, 0, rd.doc.pages.length - 1), P = rd.doc.pages, bi = P[i].b; let f = i, l = i; while (f > 0 && P[f].b === bi) f--; while (l < P.length - 1 && P[l + 1].b === bi) l++; place[rd.b.id] = { b: bi, o: l > f ? (i - f) / (l - f) : 0 }; } store.set('place', place); }
function status() {
  const n = rd.doc.pages.length, a = 2 * rd.s - 2, sm = small(); $('live').textContent = ''; if (rd.s === 0) { $('pn').textContent = `${n + 2} pages`; $('pl').textContent = small() ? 'Tap the right edge to turn' : 'Click or drag a page to turn it'; } else {
    const cur = sm ? a + (rd.side ? 1 : 0) : a; $('pn').textContent = cur >= n ? `Page ${n + 2} of ${n + 2}` : sm || a + 1 >= n ? `Page ${cur + 2} of ${n + 2}` : `Pages ${a + 2} and ${a + 3} of ${n + 2}`;
    const c = Math.min(cur, n - 1), ch = rd.doc.pages[c].c, next = rd.doc.toc[ch + 1]?.p ?? n; let chars = 0; for (let i = c; i < next; i++) for (const l of rd.doc.pages[i].l) chars += l.t.length; $('pl').textContent = cur >= n ? '' : `${Math.max(1, Math.round(chars / CPM))} min left in this ${rd.doc.toc.length > 1 ? 'chapter' : 'book'}`;
    $('live').textContent = sm ? pageText(rd.doc, cur) : pageText(rd.doc, a) + ' ' + pageText(rd.doc, a + 1);
  } const cb = $('toc').children, pg = Math.max(0, Math.min(a + (sm && !rd.side ? 0 : 1), n - 1)); [...cb].forEach((e, i) => e.firstChild.setAttribute('aria-current', rd.s > 0 && rd.doc.pages[pg].c === i));
}
// dir +1 turns forward, -1 back. The leaf follows the pointer while it is held.
function startFlip(dir, to = rd.s + dir) {
  if (rd.flip) endFlip(rd.flip.want ?? rd.flip.p > .5); if (to < 0 || to > last() || to === rd.s) return null; const h = hero.book, lo = dir > 0 ? rd.s : to, hi = dir > 0 ? to : rd.s;
  setMap(h.F, pageTex(idx(lo, 1))); setMap(h.K, pageTex(idx(hi, 0))); setMap(h.L, pageTex(idx(lo, 0))); setMap(h.R, pageTex(idx(hi, 1))); rd.flip = { dir, lo, hi, p: dir > 0 ? 0 : 1 }; flipTo(rd.flip, clamp(rd.flip.p, .0005, .9995)); return rd.flip;
}
function endFlip(left) { const f = rd.flip; if (!f) return; rd.flip = null; f.dead = true; rd.s = left ? f.hi : f.lo; showSpread(); remember(); status(); }
async function settle(want, d = 720) { const f = rd.flip; if (!f) return; f.want = want; const p0 = f.p, p1 = want ? 1 : 0; await tween(Math.max(180, d * Math.abs(p1 - p0)), e => { if (f.dead) return; if (e >= 1) return endFlip(want); flipTo(f, lerp(p0, p1, e)); }, p0 < .001 || p0 > .999 ? io : out); } // the new page is in place before this frame is drawn
async function turn(dir) {
  if (mode !== 'read') return; closePanels(); if (small()) { const f = rd.flip; if (f) endFlip(f.want); if (dir > 0 && rd.side === 0) return pan(1); if (dir < 0 && rd.side === 1 && rd.s > 0) return pan(0); if (rd.s + dir < 0 || rd.s + dir > last()) return; const g = startFlip(dir); if (!g) return; const s = dir > 0 ? 0 : 1; rd.side = s; panTo(s, 620); return settle(dir > 0, 620); }
  if (startFlip(dir)) return settle(dir > 0);
}
let panId = 0; function panTo(side, d = 420) { const g = hero.book.group, x0 = g.position.x, my = ++panId; tween(d, e => { if (my !== panId || mode !== 'read') return; const r = readPose(); g.position.x = lerp(x0, side ? r.x : -r.x, e); }, io); }
function pan(side) { rd.side = side; panTo(side); remember(); status(); }
async function goto(page) { const to = spreadOf(page); if (small()) { rd.side = page % 2; panTo(rd.side, 600); } if (to === rd.s) { remember(); return status(); } const d = to > rd.s ? 1 : -1; if (startFlip(d, to)) await settle(d > 0, 900); }
async function repaginate() { const p = place[rd.b.id], s = rd.s, my = token; if (rd.flip) endFlip(rd.flip.want); const d = await paginate(rd.blocks, rd.size, () => my === token); if (!d) return; rd.doc = d; if (s > 0 && p) { const g = pageOfBlock(p.b, p.o); rd.s = spreadOf(g); if (small()) { rd.side = g % 2; panTo(rd.side, 1); } } dropTex(); buildToc(); status(); }
async function closeBook() {
  if (mode !== 'read') return; closePanels(); if (rd.flip) endFlip(rd.flip.want); remember(); mode = 'closing'; $('reader').classList.add('off'); const g = hero.book.group, h = hero.book, p0 = g.position.clone(), s0 = g.scale.x, f0 = h.frac;
  h.L.visible = h.bL.visible = false; setMap(h.R, pageTex('title')); h.frac = 0; h.layout(); fillDetail(rd.b); $('detail').hidden = false; $('detail').classList.add('off');
  const win0 = hero.win;
  await tween(950, t => { hero.win = win0 * (1 - Math.min(1, t * 5)); if (t > .72) $('detail').classList.remove('off'); const m = io(clamp((t - .12) / .88, 0, 1)), o = 1 - io(Math.min(1, t * 1.2)), d = detailPose(); h.pose(o); g.position.set(lerp(p0.x, d.x, m), lerp(p0.y, d.y, m), ZH); g.scale.setScalar(lerp(s0, d.s, m)); hero.yaw = .42 * m; hero.pitch = .04 * m; E.set(hero.pitch, hero.yaw, 0); g.quaternion.setFromEuler(E); }, t => t);
  $('reader').hidden = true; hero.free = true; hero.vy = hero.vp = 0; mode = 'detail'; $('read').focus({ preventScroll: true });
}
function footWidth() { const v = atZ(), r = readPose(); $('reader').style.setProperty('--bw', Math.round(r.s * RATIO * (small() ? 1 : 2) * v.px - 16) + 'px'); }

// ---------- reader panels ----------
const PAN = [['bToc', 'pToc'], ['bFind', 'pFind'], ['bAa', 'pAa']];
function closePanels(focus) { let was = false; for (const [b, p] of PAN) if (!$(p).hidden) { $(p).hidden = true; $(b).setAttribute('aria-expanded', false); was = true; if (focus) $(b).focus(); } return was; }
for (const [b, p] of PAN) $(b).onclick = () => { const open = $(p).hidden; closePanels(); if (open) { $(p).hidden = false; $(b).setAttribute('aria-expanded', true); if (p === 'pFind') $('fq').focus(); if (p === 'pToc') $('toc').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' }); } };
function row(t, n, go) { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'), e = document.createElement('span'); if (typeof t === 'string') s.textContent = t; else s.append(...t); e.textContent = n; b.append(s, e); b.onclick = go; li.append(b); return li; }
function buildToc() { const T = rd.doc.toc; $('toc').replaceChildren(...(T.length ? T : [{ t: rd.b.title, p: 0 }]).map(c => row(c.t, c.p + 2, () => { closePanels(); goto(c.p); }))); }
let fT; $('fq').oninput = () => { clearTimeout(fT); fT = setTimeout(findIn, 180); };
function findIn() {
  const q = $('fq').value.trim().toLowerCase(), was = rd.hit; rd.hit = q.length > 1 ? q : ''; if (rd.hit !== was) dropTex(); if (!rd.hit) { $('fr').replaceChildren(); $('fn').textContent = q ? 'Type at least two letters.' : ''; return; }
  const res = []; let n = 0; rd.doc.pages.forEach((p, i) => { const t = p.l.map(l => l.t).join(' '), lo = t.toLowerCase(); let k = lo.indexOf(q), first = k; while (k >= 0) { n++; k = lo.indexOf(q, k + q.length); } if (first >= 0 && res.length < 80) { const a = Math.max(0, first - 28), b = document.createElement('b'); b.textContent = t.slice(first, first + q.length); res.push(row([(a ? '…' : '') + t.slice(a, first), b, t.slice(first + q.length, first + q.length + 34) + '…'], i + 2, () => { if (small()) closePanels(); goto(i); })); } });
  $('fr').replaceChildren(...res); $('fn').textContent = n ? `${n} ${n === 1 ? 'match' : 'matches'}${res.length === 80 ? ', first 80 pages shown' : ''}` : 'Nothing found. Try a shorter word.';
}
$('sizes').append(...SIZES.map((s, i) => { const b = document.createElement('button'); b.textContent = 'A'; b.style.fontSize = 15 + i * 4 + 'px'; b.setAttribute('aria-label', ['Small text', 'Medium text', 'Large text', 'Largest text'][i]); b.setAttribute('aria-pressed', i === rd.size); b.onclick = () => { rd.size = i; store.set('size', i);[...$('sizes').children].forEach((c, j) => c.setAttribute('aria-pressed', i === j)); repaginate(); }; return b; }));
$('light').value = hero.light * 100; let lightRaf = 0; $('light').oninput = e => { hero.light = e.target.value / 100; if (!lightRaf) lightRaf = requestAnimationFrame(() => { lightRaf = 0; store.set('light', hero.light); if (rd.doc && !rd.flip) dropTex(); wake(); }); };
$('rx').onclick = closeBook; $('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1); $('read').onclick = openBook; $('putback').onclick = putBack;

// ---------- pointer ----------
const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(); let hov = null, down = null;
function under(e, list = shelfBooks.children) { P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P2, cam); return ray.intersectObjects(list, true)[0]; }
function bookOf(h) { let o = h?.object; while (o && !o.userData.b) o = o.parent; return o?.userData.b || null; }
const total = () => { const h = books.reduce((s, b) => s + b.mins, 0) / 60; return `${books.length} books, about ${Math.round(h)} hours of reading`; };
function caption(b) { const c = $('cap'); if (b) { const t = document.createElement('b'); t.textContent = b.title; c.replaceChildren(t, ' ' + b.author); } else { const q = $('q').value.trim(); c.textContent = q ? found(q) : total(); } }
const found = q => { const n = books.filter(b => match(b, q.toLowerCase())).length; return n ? `${n} ${n === 1 ? 'book' : 'books'} lit. Press Enter to take the first one down` : `No book matches “${q}”`; };
function hover(b) { if (hov === b) return; if (hov) hov.pullT = matched(hov) && query ? .55 : 0; hov = b; if (b) b.pullT = 1; caption(b); $('gl').style.cursor = b ? 'pointer' : ''; wake(); }
const gl = $('gl');
gl.addEventListener('pointerdown', e => {
  if (e.button) return; gl.setPointerCapture(e.pointerId); down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false, cam: camYt, v: 0 };
  if (mode === 'detail') { hero.grab = true; hero.vy = hero.vp = 0; gl.style.cursor = 'grabbing'; }
  if (mode === 'read') { down.panel = closePanels(); const r = readPose(), v = atZ(), half = r.s * RATIO * v.px, sm = small(), cx = innerWidth / 2; down.right = sm ? e.clientX > innerWidth * .4 : e.clientX > cx; down.half = half; }
});
gl.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; if (mode === 'shelf') wake(); }
  if (mode === 'shelf' && !down && e.pointerType === 'mouse') { const h = under(e); hover(bookOf(h)); if (!hov) gl.style.cursor = under(e, [P.lamp, P.cradle]) ? 'pointer' : ''; return; }
  if (!down) { if (mode === 'detail') gl.style.cursor = 'grab'; else if (mode === 'read') { const f = e.clientX > innerWidth / 2; gl.style.cursor = (f ? rd.s < last() : rd.s > 0) ? 'pointer' : ''; } return; }
  const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
  if (mode === 'shelf' && camMin < 0 && down.moved) { camYt = clamp(camYt + dy / view.px, camMin, 0); down.v = dy; wake(); }
  if (mode === 'detail') { hero.yaw += dx * .0085; hero.pitch = clamp(hero.pitch + dy * .006, -1.1, 1.1); hero.vy = dx * .0085; hero.vp = dy * .006; wake(); }
  if (mode === 'read' && down.moved && !small()) { const X = e.clientX - down.x; if (!down.flip && !down.dead) { const dir = down.right ? 1 : -1; if (Math.sign(-X) === dir && Math.abs(X) > 8) down.flip = startFlip(dir) || (down.dead = true, null); } const f = down.flip; if (f && !f.dead) { const t = clamp(Math.abs(X) / (down.half * 1.5), 0, .985) * (Math.sign(-X) === f.dir ? 1 : 0); down.v = dx; flipTo(f, clamp(f.dir > 0 ? t : 1 - t, .0005, .9995)); wake(); } }
});
function up(e) {
  const d = down; down = null; if (!d) return; gl.style.cursor = '';
  if (mode === 'shelf') { if (d.moved) { if (camMin < 0) { camYt = clamp(camYt + d.v * 9 / view.px, camMin, 0); wake(); } return; } if (e.type === 'pointercancel') return; const h = under(e), b = bookOf(h), l = under(e, [P.lamp, P.cradle]); if (l && (!h || l.distance < h.distance)) { let o = l.object; while (o.parent !== props) o = o.parent; return o === P.lamp ? switchLamps() : knock(); } if (b) pick(b); }
  else if (mode === 'detail') { hero.grab = false; if (!d.moved && e.type !== 'pointercancel') { const h = under(e, [hero.book.group]); h ? openBook() : putBack(); } else if (RM.matches) hero.vy = hero.vp = 0; wake(); }
  else if (mode === 'read') { const f = d.flip; if (f && !f.dead) { const prog = f.dir > 0 ? f.p : 1 - f.p, fast = -d.v * f.dir > 5; settle((prog > .42 || fast) === (f.dir > 0), 620); return; } if (d.panel) return; if (small() && d.moved) { const X = e.clientX - d.x; if (Math.abs(X) > 34) turn(X < 0 ? 1 : -1); return; } if (!d.moved) turn(d.right ? 1 : -1); }
}
gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up); gl.addEventListener('pointerleave', () => { if (!down && mode === 'shelf') hover(null); });
gl.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'shelf' && camMin < 0) { camYt = clamp(camYt - e.deltaY / view.px, camMin, 0); wake(); } else if (mode === 'read' && !rd.flip && Math.abs(e.deltaY + e.deltaX) > 24) { const n = performance.now(); if (n - (rd.wh || 0) > 850) { rd.wh = n; turn(e.deltaY + e.deltaX > 0 ? 1 : -1); } } }, { passive: false });
addEventListener('keydown', e => {
  const typing = /INPUT/.test(e.target.tagName) && e.target.type !== 'radio' && e.target.type !== 'range', range = e.target.type === 'range' || e.target.type === 'radio';
  if (e.key === 'Escape') { if (mode === 'read') { if (!closePanels(true)) closeBook(); } else if (mode === 'detail') putBack(); else if ($('q').value) { $('q').value = ''; search(); } return; }
  if (mode === 'shelf' && e.key === '/' && !typing) { e.preventDefault(); $('q').focus(); }
  if (mode === 'read' && !typing && !range) { if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); turn(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); turn(-1); } if (e.key === 'Home') goto(0); if (e.key === 'End') goto(rd.doc.pages.length - 1); }
  if (mode === 'detail' && /Arrow/.test(e.key)) { e.preventDefault(); if (e.key === 'ArrowLeft') hero.vy -= .05; if (e.key === 'ArrowRight') hero.vy += .05; if (e.key === 'ArrowUp') hero.vp -= .03; if (e.key === 'ArrowDown') hero.vp += .03; wake(); }
});

// ---------- lamps, search, order ----------
// press the lantern: the shelf lights fade and the globe carries the room; press again to bring them back
function switchLamps() { lampsOn = !lampsOn; $('lan').setAttribute('aria-pressed', !lampsOn); return lightTo(lampsOn ? 1 : LOW, lampsOn ? .5 : 1, lampsOn ? 1000 : 1150); }
$('lan').onclick = switchLamps;
// one movement for the whole shelf, shelf after shelf; a new press takes over from wherever the light is now
function lightTo(rowTo, lanTo, d) {
  const my = ++lightId, u = lampU.uRow.value, from = [...u], l0 = lan, n = L.rows, s = v => v * v * (3 - 2 * v);
  return tween(d, t => { if (my !== lightId) return; for (let r = 0; r < n; r++) u[r] = lerp(from[r], rowTo, s(clamp((t - Math.min(r, 4) * .09) / .62, 0, 1))); lan = lerp(l0, lanTo, s(clamp(t / .75, 0, 1))); paintBulbs(); }, t => t);
}
let query = ''; const matched = b => match(b, query);
function search() { query = $('q').value.trim().toLowerCase(); $('qx').hidden = !$('q').value; const any = books.some(matched); for (const b of books) { const m = query && any && matched(b); b.glowT = !query ? 1 : m ? 1.28 : .11; b.pullT = m ? .55 : 0; } dimT = query ? .3 : 1; M.wall.color.setScalar(1); wallT = query ? .3 : 1; if (hov) hov = null; caption(null); if (query && camMin < 0) { const f = books.filter(matched).sort((a, b) => a.slot.r - b.slot.r)[0]; if (f) camYt = clamp(-(f.slot.r - .6) * RH, camMin, 0); } tween(320, e => { const v = lerp(wallV, wallT, e); for (const m of [M.wall, M.wood, M.side, M.led]) m.color.copy(m.userData.c ??= m.color.clone()).multiplyScalar(v); if (e === 1) wallV = wallT; }); domList(); }
let wallV = 1, wallT = 1; $('q').oninput = search; $('qx').onclick = () => { $('q').value = ''; search(); $('q').focus(); };
$('q').onkeydown = e => { if (e.key === 'Enter') { const b = order().find(matched); e.preventDefault(); if (query && b) pick(b, $('q')); } };
const order = () => plan.rowBooks.flat();
$('sort').append(...Object.entries(SORTS).map(([k, [n]]) => { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); i.type = 'radio'; i.name = 'sort'; i.value = k; i.checked = k === sort; s.textContent = n; i.onchange = () => { sort = k; store.set('sort', k); hover(null); relayout(true); }; l.append(i, s); return l; }));
function domList() { const act = document.activeElement?.dataset?.id; $('list').replaceChildren(...order().filter(b => !query || matched(b)).map(b => { const e = document.createElement('button'); e.dataset.id = b.id; e.textContent = `${b.title}, ${b.author}`; e.onclick = () => pick(b, e); e.onfocus = () => { if (mode !== 'shelf') return; hover(b); if (camMin < 0) camYt = clamp((b.slot.r - .6) * RH, 0, -camMin) * -1 || 0; }; e.onblur = () => mode === 'shelf' && hover(null); return e; })); if (act) $('list').querySelector(`[data-id="${CSS.escape(act)}"]`)?.focus({ preventScroll: true }); }

// ---------- your own books ----------
let dirtyLayout = false;
const ownBook = r => { const h = [...r.id].reduce((s, c) => s + c.charCodeAt(0), 0); const a = r.author.trim().split(/\s+/); return finish({ ...r, own: true, cat: 'Your books', last: a[a.length - 1], n: r.text.length, look: ownLook(h), line: r.text.split('\n').find(l => !l.startsWith('#') && l.length > 40)?.slice(0, 170) || '' }); };
$('add').onclick = () => $('file').click(); $('file').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
async function take(f) {
  if (!f) return; if (!/\.(epub|txt)$/i.test(f.name)) return toast('Lamplit reads EPUB and TXT files.'); toast('Binding your book…');
  try { const r = { id: 'own' + Date.now(), year: null, ...(await readBook(f)) }; r.year ??= null; const b = ownBook(r); let kept = true; await save(r).catch(() => { kept = false; }); books.push(b); makeMesh(b); b.glowT = 1; $('q').value = ''; if (query) search(); relayout(true); b.mesh.position.copy(b.slot.p); if (!RM.matches) b.fly = { p: new THREE.Vector3(0, view.cy + camY, 5), q: qFront.clone(), t0: performance.now() + 250, d: 1300, z: 0 }; caption(null); toast(kept ? `${b.title} is on the shelf.` : `${b.title} is on the shelf until you close this page.`); }
  catch (e) { console.error(e); toast(e.message === 'drm' ? 'This EPUB is copy protected, so it cannot be opened here.' : 'This file did not open. Check that it is a valid EPUB or TXT.'); }
}
$('del').onclick = async () => { const b = hero.b; if (!b?.own || mode !== 'detail') return; await remove(b.id).catch(() => { }); delete place[b.id]; store.set('place', place); await putBack(); shelfBooks.remove(b.mesh); b.mesh.material.map.dispose(); b.mesh.material.dispose(); books.splice(books.indexOf(b), 1); relayout(true); caption(null); toast(`${b.title} is off the shelf.`); };
let dragN = 0; addEventListener('dragenter', e => { if (e.dataTransfer?.types.includes('Files') && mode === 'shelf') { dragN++; $('drop').hidden = false; } }); addEventListener('dragleave', () => { if (dragN && !--dragN) $('drop').hidden = true; }); addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); dragN = 0; $('drop').hidden = true; if (mode === 'shelf') take(e.dataTransfer.files[0]); });

// ---------- start ----------
let rsT; addEventListener('resize', () => { clearTimeout(rsT); resize(); rsT = setTimeout(() => { if (mode === 'shelf') relayout(false); else { dirtyLayout = true; frame(); snapshotLater(); if (rd.doc && mode === 'read') { dropTex(); status(); } } wake(); }, 160); });
function snapshotLater() { if (hero.on) { const g = hero.book.group, p = mode === 'read' ? readPose() : detailPose(); g.position.set(mode === 'read' && small() && !rd.side ? -p.x : p.x, p.y, ZH); g.scale.setScalar(p.s); footWidth(); } }
function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); frame(); wake(); }
gl.addEventListener('webglcontextlost', e => { e.preventDefault(); toast('The picture was lost. Reload the page to light the shelf again.'); });
(async () => {
  await Promise.all(['600 16px "Bodoni Moda"', '16px Oswald', '600 16px Syne', '16px Oranienbaum', '500 16px Geologica', '16px Literata', 'italic 16px Literata', '500 16px Literata'].map(f => document.fonts.load(f).catch(() => { })));
  for (const r of await saved()) books.push(ownBook(r)); for (const b of books) { b.glowT = 1; makeMesh(b); }
  resize(); relayout(false); caption(null); document.documentElement.dataset.ready = '1'; awake = true; await lightTo(1, .5, 1500);
})();
if (location.hash === '#test') window.__lamplit = { startFlip, flipTo, endFlip, lampU, get lan() { return lan; }, P, books, pick, openBook, turn, goto, closeBook, putBack, rd, hero, get mode() { return mode; }, renderer, plan: () => plan, L: () => L, cam };

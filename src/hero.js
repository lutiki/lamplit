// The one book you hold: boards, page blocks and turning leaves, rebuilt from the same atlas as the shelf copy.
import * as THREE from 'three';
import { RATIO, atlasSize } from './covers.js';
const W = RATIO, B = .016, N = 28, PWID = W * .968, PHEI = .968, FL = 40;
// Closed book for the shelf, unit height, centred. One geometry, one texture, one draw call.
export function bookGeometry(th) {
  const total = atlasSize({ th }), P = [], U = [], Nn = [], I = [], u = x => x / total;
  const quad = (a, b, c, d, uv, n) => { const s = P.length / 3; P.push(...a, ...b, ...c, ...d); U.push(...uv); for (let i = 0; i < 4; i++) Nn.push(...n); I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  const T = th / 2, x0 = -W / 2, x1 = W / 2, h = .5;
  const board = (z0, z1, u0, u1, out) => { // out: +1 front, -1 back
    const zf = out > 0 ? z1 : z0, zb = out > 0 ? z0 : z1;
    if (out > 0) { quad([x0, -h, zf], [x1, -h, zf], [x1, h, zf], [x0, h, zf], [u0, 0, u1, 0, u1, 1, u0, 1], [0, 0, 1]); quad([x1, -h, zb], [x0, -h, zb], [x0, h, zb], [x1, h, zb], [u1 - .01, .5, u1 - .02, .5, u1 - .02, .6, u1 - .01, .6], [0, 0, -1]); }
    else { quad([x1, -h, zf], [x0, -h, zf], [x0, h, zf], [x1, h, zf], [u0, 0, u1, 0, u1, 1, u0, 1], [0, 0, -1]); quad([x0, -h, zb], [x1, -h, zb], [x1, h, zb], [x0, h, zb], [u0 + .01, .5, u0 + .02, .5, u0 + .02, .6, u0 + .01, .6], [0, 0, 1]); }
    const e = [u0 + .02, .4, u0 + .03, .4, u0 + .03, .5, u0 + .02, .5];
    quad([x1, -h, z1], [x1, -h, z0], [x1, h, z0], [x1, h, z1], e, [1, 0, 0]); quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], e, [0, 1, 0]); quad([x0, -h, z0], [x1, -h, z0], [x1, -h, z1], [x0, -h, z1], e, [0, -1, 0]);
  };
  board(-T, -T + B, 0, u(W), -1); board(T - B, T, u(W + th), u(2 * W + th), 1);
  // rounded spine
  const S = 8, bul = Math.min(.03, th * .16), us = u(W), ue = u(W + th);
  for (let i = 0; i < S; i++) { const a = i / S, b = (i + 1) / S, za = -T + th * a, zb = -T + th * b, xa = x0 - bul * Math.sin(a * Math.PI) ** .7, xb = x0 - bul * Math.sin(b * Math.PI) ** .7; const m = (a + b) / 2, nz = -Math.cos(m * Math.PI) * .7, nl = Math.hypot(1, nz); quad([xa, -h, za], [xb, -h, zb], [xb, h, zb], [xa, h, za], [us + (ue - us) * a, 0, us + (ue - us) * b, 0, us + (ue - us) * b, 1, us + (ue - us) * a, 1], [-1 / nl, 0, nz / nl]); for (const s of [1, -1]) { const v = [[x0 + .01, s * h, za], [x0 + .01, s * h, zb], [xb, s * h, zb], [xa, s * h, za]]; const e = [us + .01, .4, us + .012, .4, us + .012, .5, us + .01, .5]; s > 0 ? quad(v[3], v[2], v[1], v[0], e, [0, 1, 0]) : quad(...v, e, [0, -1, 0]); } }
  // pages
  const pz = T - B, px = x0 + PWID, ph = PHEI / 2, a = u(2 * W + th) + .004, b = .998, e = [a, 0, b, 0, b, 1, a, 1], r = [a, 0, a, 1, b, 1, b, 0];
  quad([px, -ph, pz], [px, -ph, -pz], [px, ph, -pz], [px, ph, pz], [a, 0, a, 1, b, 1, b, 0].map((v, i, A) => A[i]), [1, 0, 0]);
  quad([x0, ph, pz], [px, ph, pz], [px, ph, -pz], [x0, ph, -pz], r, [0, 1, 0]); quad([x0, -ph, -pz], [px, -ph, -pz], [px, -ph, pz], [x0, -ph, pz], r, [0, -1, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function remapBox(w, h, d, front, back, edge) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; // faces: +x -x +y -y +z -z
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, r = f === 4 ? front : f === 5 ? back : edge; uv.setXY(k, r[0] + (r[1] - r[0]) * uv.getX(k), f > 3 && r[2] === undefined ? uv.getY(k) : .4 + uv.getY(k) * .1); }
  return g;
}
function strip(n) { const g = new THREE.BufferGeometry(), I = [], U = [], C = new Float32Array((n + 1) * 6).fill(1); for (let i = 0; i <= n; i++) U.push(i / n, 0, i / n, 1); for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); return g; }
export class HeroBook {
  constructor() {
    this.group = new THREE.Group(); this.in = new THREE.Group(); this.group.add(this.in); this.open = 0; this.frac = 0; this.flip = null;
  }
  set(th, tex) {
    this.clear(); this.th = th; const total = atlasSize({ th }), u = x => x / total, tp = th - 2 * B; this.tp = tp;
    const mat = this.mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .78 }), inner = u(2 * W + th) + .006;
    const inside = [u(.05), u(.2), 1];
    this.edgeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: .95, side: THREE.DoubleSide });
    const e = [.02, .03];
    this.back = new THREE.Mesh(remapBox(W, 1, B, inside, [0, u(W)], e), mat); this.back.position.set(W / 2, 0, B / 2);
    this.cover = new THREE.Group(); const fr = new THREE.Mesh(remapBox(W, 1, B, [u(W + th), u(2 * W + th)], inside, e), mat); fr.position.set(W / 2, 0, -B / 2); this.cover.add(fr);
    // spine
    const S = 10, sp = strip(S), p = sp.attributes.position, uv = sp.attributes.uv, bul = Math.min(.03, th * .16);
    for (let i = 0; i <= S; i++) { const a = i / S, x = -bul * Math.sin(a * Math.PI) ** .7, z = th * (a - .5); p.setXYZ(i * 2, x, -.5, z); p.setXYZ(i * 2 + 1, x, .5, z); uv.setXY(i * 2, u(W + th * a), 0); uv.setXY(i * 2 + 1, u(W + th * a), 1); } sp.computeVertexNormals();
    this.spine = new THREE.Mesh(sp, new THREE.MeshStandardMaterial({ map: tex, roughness: .78, side: THREE.DoubleSide }));
    const pm = (side = THREE.DoubleSide) => new THREE.MeshBasicMaterial({ vertexColors: true, side, toneMapped: false });
    this.R = new THREE.Mesh(strip(N), pm()); this.L = new THREE.Mesh(strip(N), pm());
    const lu = this.L.geometry.attributes.uv; for (let i = 0; i <= N; i++) { lu.setX(i * 2, 1 - i / N); lu.setX(i * 2 + 1, 1 - i / N); }
    this.F = new THREE.Mesh(strip(FL), pm(THREE.FrontSide)); this.K = new THREE.Mesh(strip(FL), pm(THREE.BackSide));
    this.K.geometry.setAttribute('position', this.F.geometry.attributes.position); this.K.geometry.setAttribute('color', this.F.geometry.attributes.color);
    const ku = this.K.geometry.attributes.uv; for (let i = 0; i <= FL; i++) { ku.setX(i * 2, 1 - i / FL); ku.setX(i * 2 + 1, 1 - i / FL); }
    this.F.frustumCulled = this.K.frustumCulled = this.L.frustumCulled = this.R.frustumCulled = false; this.F.visible = this.K.visible = false;
    const block = () => { const g = new THREE.BufferGeometry(), n = (N + 1) * 4 + 4, I = [], U = []; for (let q = 0; q < 2; q++) for (let i = 0; i <= N; i++) { U.push(inner, i / N, .994, i / N); if (i < N) { const a = q * (N + 1) * 2 + i * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1); } } const a = (N + 1) * 4; U.push(inner, 0, .994, 0, inner, 1, .994, 1); I.push(a, a + 2, a + 3, a, a + 3, a + 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setIndex(I); const m = new THREE.Mesh(g, this.edgeMat); m.frustumCulled = false; return m; };
    this.bR = block(); this.bL = block();
    // ribbon
    this.rib = new THREE.Mesh(new THREE.PlaneGeometry(.0095, 1.004, 1, 12), new THREE.MeshStandardMaterial({ color: 0x8a2a1c, roughness: .6, side: THREE.DoubleSide })); const rp = this.rib.geometry.attributes.position; for (let i = 0; i < rp.count; i++) { const t = (.502 - rp.getY(i)) / 1.004; rp.setX(i, rp.getX(i) + Math.sin(t * 4) * .006); }
    this.in.add(this.back, this.cover, this.spine, this.bL, this.bR, this.L, this.R, this.F, this.K, this.rib); this.pose(0);
  }
  z(u, t) { const o = this.open, g = .5 + .5 * (1 - Math.exp(-u * 8)) - .05 * u ** 5; return t * (1 + (g - 1) * o) + .012 * o * Math.sin(Math.min(1, u * 1.1) * Math.PI) * (t > .002 ? 1 : .25); }
  pose(o) {
    this.open = o; const s = v => v * v * (3 - 2 * v), th = this.th; this.cover.position.z = th + (0 - th) * s(o); this.cover.rotation.y = -Math.PI * o;
    this.in.position.set(-W / 2 * (1 - o), 0, -th / 2);
    const a = s(Math.min(1, o * 1.4)); this.spine.rotation.y = -Math.PI / 2 * a; this.spine.position.set(0, 0, th / 2 * (1 - a) + .002 * a); this.spine.scale.z = 1; this.spine.visible = o < .999;
    this.layout();
  }
  layout() {
    const tr = Math.max(.0015, this.tp * (1 - this.frac)), tl = this.tp * this.frac; this.tr = tr; this.tl = tl; const on = this.open > .995;
    this.put(this.R, this.bR, tr, 1); this.put(this.L, this.bL, Math.max(.0015, tl), -1); this.L.visible = on; this.bL.visible = on && tl > .002; this.R.visible = this.open > .002;
    this.rib.visible = this.open > .9 && this.frac > 0; this.rib.position.set(.004, -.019, B + Math.max(this.z(.03, tr), this.z(.03, Math.max(.0015, tl))) + .004); this.shade(0);
  }
  put(m, bl, t, s) {
    const p = m.geometry.attributes.position, q = bl.geometry.attributes.position, h = PHEI / 2, m2 = (N + 1) * 2;
    for (let i = 0; i <= N; i++) { const u = (i / N) ** 1.6, x = s * u * PWID, z = B + this.z(u, t); p.setXYZ(i * 2, x, -h, z); p.setXYZ(i * 2 + 1, x, h, z); const uv = m.geometry.attributes.uv, U = s > 0 ? u : 1 - u; uv.setX(i * 2, U); uv.setX(i * 2 + 1, U); q.setXYZ(i * 2, x, h, B); q.setXYZ(i * 2 + 1, x, h, z - .0008); q.setXYZ(m2 + i * 2, x, -h, B); q.setXYZ(m2 + i * 2 + 1, x, -h, z - .0008); if (i === N) { const a = m2 * 2; q.setXYZ(a, x, -h, B); q.setXYZ(a + 1, x, -h, z - .0008); q.setXYZ(a + 2, x, h, B); q.setXYZ(a + 3, x, h, z - .0008); } }
    p.needsUpdate = q.needsUpdate = m.geometry.attributes.uv.needsUpdate = true;
  }
  shade(p) { // gutter shadow, plus the shadow a turning leaf throws
    for (const [m, s] of [[this.R, 1], [this.L, -1]]) { const c = m.geometry.attributes.color; for (let i = 0; i <= N; i++) { const u = (i / N) ** 1.6; let v = 1 - .5 * Math.exp(-u * 15) - .05 * u ** 4; if (p > 0 && p < 1) { const reach = Math.cos(p * Math.PI) * s, k = Math.sin(p * Math.PI); v *= 1 - .3 * k * THREE.MathUtils.smoothstep(reach * 1.25 + .35 - u, 0, .5) * (reach > -.3 ? 1 : .4); } c.setXYZ(i * 2, v, v, v); c.setXYZ(i * 2 + 1, v, v, v); } c.needsUpdate = true; }
  }
  // p: 0 lies on the right, 1 lies on the left
  setFlip(p) {
    const vis = p > 0 && p < 1; this.F.visible = this.K.visible = vis; this.shade(vis ? p : 0); if (!vis) return;
    const pos = this.F.geometry.attributes.position, col = this.F.geometry.attributes.color, h = PHEI / 2, ds = PWID / FL, lag = .55, sm = v => v * v * (3 - 2 * v);
    // rest shape on each side, so the leaf starts and lands exactly on the page it becomes
    const tl = Math.max(.0015, this.tl), w1 = sm(p), w0 = 1 - w1, live = Math.min(1, Math.sin(p * Math.PI) * 2.2), e0 = [0, this.z(0, this.tr)], e1 = [0, this.z(0, tl)];
    const g = (t, u) => (this.z(Math.min(1, u + .02), t) - this.z(u, t)) / (.02 * PWID);
    let x = 0, z = B + THREE.MathUtils.lerp(this.z(0, this.tr), this.z(0, Math.max(.0015, this.tl)), p) + .0015;
    for (let i = 0; i <= FL; i++) {
      const u = i / FL, lp = sm(Math.min(1, Math.max(0, p * (1 + lag) - lag * (1 - u)))), a = THREE.MathUtils.lerp(Math.atan(g(this.tr, u)), Math.PI - Math.atan(g(Math.max(.0015, this.tl), u)), lp);
      if (i) { x += Math.cos(a) * ds; z += Math.sin(a) * ds; }
      if (i) { const uu = u, b0 = Math.atan(g(this.tr, uu)), b1 = Math.PI - Math.atan(g(tl, uu)); e0[0] += Math.cos(b0) * ds; e0[1] += Math.sin(b0) * ds; e1[0] += Math.cos(b1) * ds; e1[1] += Math.sin(b1) * ds; }
      const X = x + (u * PWID - e0[0]) * w0 + (-u * PWID - e1[0]) * w1, Z = z + (this.z(u, this.tr) - e0[1]) * w0 + (this.z(u, tl) - e1[1]) * w1;
      const floor = B + this.z(Math.min(1, Math.abs(X) / PWID), X > 0 ? this.tr : tl) + .0012, zz = Math.max(Z, floor);
      pos.setXYZ(i * 2, X, -h, zz); pos.setXYZ(i * 2 + 1, X, h, zz);
      const v = THREE.MathUtils.lerp(1 - .5 * Math.exp(-u * 15) - .05 * u ** 4, (.72 + .28 * Math.abs(Math.cos(a * .92 + .12))) * (1 - .45 * Math.exp(-u * 15)), live); col.setXYZ(i * 2, v, v, v); col.setXYZ(i * 2 + 1, v, v, v);
    }
    pos.needsUpdate = col.needsUpdate = true; this.K.geometry.attributes.position.needsUpdate = true;
  }
  clear() { this.in.children.slice().forEach(m => { this.in.remove(m); m.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }); }
}
export { W as BW };

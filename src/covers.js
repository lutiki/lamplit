// Cover art: every book has its own palette, drawing, layout and typeface. Everything is drawn in code.
export const RATIO = 0.68;               // cover width / height, the same for every book
const F = { y: '"Bodoni Moda"', o: 'Oswald', d: 'Syne', l: 'Syne', n: 'Oranienbaum', g: 'Geologica', t: 'Literata' };
// pid: [cloth, ink, accent, drawing, layout, font]
export const LOOK = {
  20239: ['#b98f49', '#1f1510', '#8a3a1f', 'column', 'A', 'n'], 35898: ['#7a2219', '#ecdcbd', '#cf8246', 'lamps', 'B', 'y'],
  30325: ['#e6d9c1', '#1f1510', '#8a3a1f', 'leaf', 'A', 't'], 3773: ['#565a30', '#ecdcbd', '#cf8246', 'vine', 'C', 'y'],
  3053: ['#963423', '#dcb074', '#dcb074', 'sunburst', 'A', 'd'], 31596: ['#d9c8a9', '#3f1712', '#6b1f1a', 'capital', 'D', 'n'],
  25290: ['#24383a', '#ecdcbd', '#cf8246', 'waves', 'B', 'n'], 47967: ['#33402b', '#dcb074', '#dcb074', 'tiles', 'C', 'o'],
  39749: ['#9a5427', '#ecdcbd', '#cf8246', 'rosette', 'A', 'd'], 40367: ['#cfc2ab', '#2b1c12', '#1f1510', 'room', 'D', 'y'],
  26054: ['#e6d9c1', '#1f1510', '#8a3a1f', 'munsell', 'A', 'g'], 50572: ['#1d1714', '#ecdcbd', '#cf8246', 'wheel', 'A', 'n'],
  26672: ['#b56d33', '#3f1712', '#6b1f1a', 'stitches', 'B', 'o'], 14264: ['#74401f', '#ece3d3', '#c9a06a', 'curve', 'B', 't'],
  20590: ['#551815', '#ece3d3', '#c9a06a', 'amp', 'D', 'd'], 2398: ['#2f2620', '#dcb074', '#dcb074', 'shell', 'A', 'y'],
  25326: ['#451f2a', '#ecdcbd', '#cf8246', 'palette', 'B', 'n'], 46915: ['#cfab6b', '#3f1712', '#6b1f1a', 'geometry', 'A', 't'],
  2176: ['#1b2a2e', '#ece3d3', '#c9a06a', 'frame', 'D', 'y'], 54154: ['#92703a', '#2b1c12', '#1f1510', 'eye', 'A', 'd'],
  24650: ['#d9c8a9', '#3f1712', '#6b1f1a', 'butterfly', 'A', 'l'], 59799: ['#2a201a', '#dcb074', '#dcb074', 'hand', 'A', 'o'],
  51459: ['#43514d', '#ecdcbd', '#cf8246', 'serpent', 'B', 'y'], 769: ['#77743f', '#ece3d3', '#c9a06a', 'tea', 'A', 't'],
  19164: ['#c4824a', '#1f1510', '#8a3a1f', 'arches', 'B', 'n'], 46330: ['#15110f', '#ece3d3', '#c9a06a', 'solids', 'A', 'o'],
  2680: ['#a84a2c', '#ecdcbd', '#cf8246', 'laurel', 'A', 'n'], 1600: ['#5e2b3d', '#dcb074', '#dcb074', 'cups', 'A', 'y'],
  1656: ['#24383a', '#dcb074', '#dcb074', 'hemlock', 'B', 't'], 1974: ['#7a2219', '#dcb074', '#dcb074', 'masks', 'A', 'd'],
  45109: ['#94857a', '#1f1510', '#8a3a1f', 'chain', 'A', 'o'], 216: ['#cfc2ab', '#2b1c12', '#1f1510', 'river', 'B', 't'],
  24055: ['#d8bd89', '#1f1510', '#8a3a1f', 'pavilion', 'A', 'n'], 59: ['#2f2620', '#ece3d3', '#c9a06a', 'axes', 'B', 'g'],
  3800: ['#1b2a2e', '#ecdcbd', '#cf8246', 'inscribed', 'A', 't'], 1998: ['#b98f49', '#3f1712', '#6b1f1a', 'eagle', 'A', 'd'],
  4363: ['#1d1714', '#ecdcbd', '#cf8246', 'halves', 'D', 'd'], 51356: ['#963423', '#ece3d3', '#c9a06a', 'grapes', 'A', 'y'],
  205: ['#43514d', '#dcb074', '#dcb074', 'cabin', 'B', 'l'], 29433: ['#233329', '#ecdcbd', '#cf8246', 'fern', 'A', 'y'],
  34901: ['#cfab6b', '#2b1c12', '#1f1510', 'bird', 'A', 'n'], 26842: ['#551815', '#ecdcbd', '#cf8246', 'rose', 'A', 'y'],
  9662: ['#8a8455', '#3f1712', '#6b1f1a', 'billiard', 'B', 'n'],
  14328: ['#321920', '#ece3d3', '#c9a06a', 'fortune', 'A', 'n'], 4352: ['#9a5427', '#dcb074', '#dcb074', 'smile', 'A', 'd'],
  1232: ['#a84a2c', '#dcb074', '#dcb074', 'crown', 'A', 'n'], 2130: ['#24383a', '#ece3d3', '#c9a06a', 'island', 'B', 'y'],
  50922: ['#e6d9c1', '#1f1510', '#8a3a1f', 'dove', 'A', 't'], 44024: ['#2a201a', '#dcb074', '#dcb074', 'flags', 'B', 'o'],
  7524: ['#b56d33', '#2b1c12', '#1f1510', 'forest', 'B', 'n'], 35461: ['#2f2620', '#ecdcbd', '#cf8246', 'globe', 'A', 'o'],
  408: ['#15110f', '#ece3d3', '#c9a06a', 'veil', 'A', 'o'], 1091: ['#5f524a', '#dcb074', '#dcb074', 'sword', 'B', 'o'],
  2131: ['#92703a', '#1f1510', '#8a3a1f', 'pyramids', 'B', 'd'],
};
const TAU = Math.PI * 2;
// Small drawing kit: 100 x 100 field, centre at 0,0, y down.
function kit(c, ink, acc, bg) {
  const k = {
    line(p, w = 2.2, col = ink) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); },
    poly(p, col = ink) { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); },
    path(d, w, col = ink) { const p = new Path2D(d); if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); } else { c.fillStyle = col; c.fill(p); } },
    ring(x, y, r, w = 2.2, col = ink) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); },
    dot(x, y, r, col = ink) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
    arc(x, y, r, a, b, w = 2.2, col = ink) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); },
    rect(x, y, w, h, col = ink) { c.fillStyle = col; c.fillRect(x, y, w, h); },
    box(x, y, w, h, lw = 2.2, col = ink) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x, y, w, h); },
    leaf(x, y, a, l, w, col = ink) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -w, l, 0); c.quadraticCurveTo(l * .5, w, 0, 0); c.fill(); c.restore(); },
    turn(n, f) { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); f(i); c.restore(); } },
    text(s, size, font, col = ink, y = 0) { c.fillStyle = col; c.font = `${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, y); },
    ink, acc, bg, c,
  };
  c.lineCap = c.lineJoin = 'round';
  return k;
}
const ART = {
  column(k) { k.rect(-34, 40, 68, 6); k.rect(-28, 34, 56, 4); for (let i = 0; i < 5; i++) k.rect(-22 + i * 9.6, -22, 5.6, 54); k.rect(-26, -28, 52, 4); k.ring(-24, -36, 7, 3, k.acc); k.ring(24, -36, 7, 3, k.acc); k.dot(-24, -36, 2, k.acc); k.dot(24, -36, 2, k.acc); k.rect(-34, -48, 68, 5); },
  lamps(k) { for (let i = 0; i < 7; i++) { const x = -39 + i * 13, y = -8 + Math.abs(i - 3) * 8; k.line([[x, -50], [x, y - 9]], 1.2); k.dot(x, y, 5.4); k.path(`M${x - 6} ${y - 5}Q${x} ${y - 14} ${x + 6} ${y - 5}Z`); k.dot(x, y + 11, 1); } },
  leaf(k) { k.path('M0 46C-34 20-34-18 0-46C34-18 34 20 0 46Z', 2); k.line([[0, 48], [0, -44]], 1.6); for (let i = 0; i < 7; i++) { const y = 34 - i * 11, w = 23 * Math.sin((i + 1.2) / 8.4 * Math.PI); k.line([[0, y], [w, y - 12]], 1.2); k.line([[0, y], [-w, y - 12]], 1.2); } for (let i = 0; i < 9; i++) k.line([[2, 30 - i * 7], [3 + 22 * Math.sin((i + 1) / 10 * Math.PI), 24 - i * 7]], .9, k.acc); },
  vine(k) { for (const s of [-1, 1]) { k.path(`M0 50C${s * 34} 30 ${s * -20} 6 ${s * 14} -10S${s * 30} -44 ${s * 6} -46`, 2.4); for (let i = 0; i < 6; i++) k.leaf(s * (6 + (i % 2) * 12), 40 - i * 15, s > 0 ? -.4 - i * .25 : Math.PI + .4 + i * .25, 20, 7); } k.dot(0, -28, 6, k.acc); k.dot(-22, 4, 5, k.acc); k.dot(22, 4, 5, k.acc); k.dot(0, 26, 5, k.acc); },
  sunburst(k) { k.c.save(); k.c.beginPath(); k.c.rect(-50, -50, 100, 72); k.c.clip(); k.c.translate(0, 22); for (let i = 0; i < 13; i++) { const a = -Math.PI + i / 12 * Math.PI; k.line([[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 68, Math.sin(a) * 68]], 4); } k.dot(0, 0, 21); k.c.restore(); k.line([[-50, 26], [50, 26]], 3, k.acc); k.path('M-40 38Q-20 30 0 38T40 38', 3, k.acc); },
  capital(k) { k.box(-40, -40, 80, 80, 2.4); k.box(-36, -36, 72, 72, 1); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { k.leaf(s * 27, -28 + i * 14, s > 0 ? -.6 : Math.PI + .6, 9, 3); k.leaf(s * 27, -28 + i * 14, s > 0 ? .7 : Math.PI - .7, 9, 3); } k.text('P', 70, 'Oranienbaum', k.acc, 4); },
  waves(k) { for (let i = 0; i < 11; i++) { const y = -45 + i * 9; const A = 11 * Math.sin((i + 1) / 12 * Math.PI); k.path(`M-50 ${y}C-25 ${y - A * 2} -15 ${y + A * 2} 6 ${y}S36 ${y - A} 50 ${y}`, i === 5 ? 3.4 : 1.8, i === 5 ? k.acc : k.ink); } },
  tiles(k) { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = -37.5 + i * 25, y = -50 + j * 25; k.arc(x - 12.5, y - 12.5, 12.5, 0, TAU / 4, 2); k.arc(x + 12.5, y + 12.5, 12.5, TAU / 2, TAU * .75, 2); k.dot(x, y, 2.6); } },
  rosette(k) { k.turn(12, () => k.leaf(9, 0, 0, 34, 8)); k.turn(12, () => { k.c.rotate(TAU / 24); k.leaf(16, 0, 0, 24, 4, k.acc); k.dot(45, 0, 2.6, k.acc); }); k.dot(0, 0, 7, k.acc); },
  room(k) { k.box(-44, -34, 88, 72, 2); k.box(-16, -22, 32, 42, 2); k.path('M-16-22Q0-38 16-22', 2); k.line([[0, -30], [0, 20]], 1.2); k.line([[-16, -2], [16, -2]], 1.2); k.path('M-22-26Q-30 0-20 24M22-26Q30 0 20 24', 5, k.acc); k.path('M-40 38V20Q-34 14-28 20V38M28 38V20Q34 14 40 20V38', 2); },
  munsell(k) { const H = ['#c8433a', '#d9772f', '#dcb03a', '#8fa53c', '#3f8a55', '#2f8a84', '#33709c', '#4a5698', '#7a4a8a', '#ac4570']; H.forEach((h, i) => { for (let r = 0; r < 4; r++) { k.c.save(); k.c.rotate(i / 10 * TAU); k.c.globalAlpha = [.42, .62, .82, 1][r]; k.rect(10 + r * 9.6, -3.2 - r * 1.9, 8.6, 6.4 + r * 3.8, h); k.c.restore(); } }); k.dot(0, 0, 6); },
  wheel(k) { const H = ['#d9483b', '#e08a35', '#e6c243', '#5f9b57', '#3f7fae', '#7b5597']; H.forEach((h, i) => { k.c.fillStyle = h; k.c.beginPath(); k.c.arc(0, 0, 46, i / 6 * TAU - 1.94, (i + 1) / 6 * TAU - 1.94); k.c.arc(0, 0, 24, (i + 1) / 6 * TAU - 1.94, i / 6 * TAU - 1.94, true); k.c.fill(); }); k.poly([[0, -19], [16.5, 9.5], [-16.5, 9.5]]); },
  stitches(k) { for (let i = 0; i < 5; i++) { const y = -40 + i * 20; k.rect(-44, y - 3.2, 88, 6.4); k.line([[-32, y + 3], [-32, y + 17]], 1.6); k.line([[32, y + 3], [32, y + 17]], 1.6); for (let j = 0; j < 6; j++) k.line([[-22 + j * 8.8, y + 6], [-18 + j * 8.8, y + 14]], 1.4); } },
  curve(k) { k.path('M-18 48C-30 20 6 18-2-4S-28-22-14-38S18-46 16-30S2-14 14 2S30 34 12 48', 3); k.path('M-30 50C-42 18-8 16-14-4S-40-26-22-46', 1.2); k.path('M26 50C46 30 26 10 26 0S34-20 30-34', 1.2); },
  amp(k) { k.text('&', 108, 'Oranienbaum', k.ink, 2); k.line([[-46, -44], [46, -44]], 1.4, k.acc); k.line([[-46, 40], [46, 40]], 1.4, k.acc); },
  shell(k) { for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI; const x = Math.cos(a) * 42, y = Math.sin(a) * 46 + 22; k.path(`M0 34Q${x * .5} ${y * .4 + 10} ${x} ${y}`, 2); k.arc(x, y, 6.6, a - 1.7, a + 1.7, 2); } k.path('M-12 34H12L8 42H-8Z'); },
  palette(k) { k.path('M-4-40C30-44 48-18 42 6C38 22 22 12 16 22S18 42-2 42C-30 42-46 20-44-4S-26-38-4-40Z', 2.4); k.ring(-18, 18, 7, 2); [[-26, -8], [-12, -24], [8, -26], [26, -12]].forEach((p, i) => i % 2 ? k.ring(p[0], p[1], 5) : k.dot(p[0], p[1], 5)); },
  geometry(k) { k.ring(0, 4, 38, 1.8); k.box(-33, -29, 66, 66, 1.8); k.line([[0, -34], [33, 37], [-33, 37], [0, -34]], 1.2); k.line([[0, -34], [0, 42]], .8); k.line([[-38, 4], [38, 4]], .8); k.ring(0, 4, 14, 1.2); k.dot(0, 4, 2.4); k.line([[-33, -29], [33, 37]], .8); k.line([[33, -29], [-33, 37]], .8); },
  frame(k) { k.box(-38, -46, 76, 92, 5); k.box(-30, -38, 60, 76, 1.4); k.path('M-20 38C-22 14-10 10-6 4C-16-6-12-26 0-26S16-6 6 4C10 10 22 14 20 38Z'); for (const x of [-38, 38]) for (const y of [-46, 46]) k.dot(x, y, 6); },
  eye(k) { k.path('M-48 0Q0-44 48 0Q0 44-48 0Z', 3); k.dot(0, 0, 18, k.acc); k.dot(0, 0, 8); k.turn(8, i => { if (i > 4) k.line([[30, 0], [44, 0]], 2.4); }); },
  butterfly(k) { for (const s of [-1, 1]) { k.path(`M0 0C${s * 12} -42 ${s * 52} -44 ${s * 44} -12C${s * 38} 6 ${s * 14} 4 0 2Z`); k.path(`M0 4C${s * 20} 6 ${s * 36} 14 ${s * 28} 32C${s * 20} 44 ${s * 4} 24 0 6Z`, 0, k.acc); k.path(`M0-12Q${s * 4}-32 ${s * 12}-38`, 1.6); k.dot(s * 29, -18, 5, k.bg); } k.path('M0-14Q5 8 0 32Q26 40 34 48', 2.6); },
  hand(k) { k.path('M-14 48V20C-26 8-34-2-30-6S-18 0-14 6V-34C-14-40-6-40-6-34V-8V-42C-6-48 3-48 3-42V-8V-38C3-44 12-44 12-38V-4V-26C12-32 20-32 20-26V14C20 28 14 32 14 48Z', 2.4); k.line([[-22, 48], [22, 48]], 3); },
  serpent(k) { k.poly([[0, -48], [34, 34], [-34, 34]], k.bg); k.line([[0, -48], [34, 34], [-34, 34], [0, -48]], 2); k.path('M-10 30C16 26 14 10-2 4S-10-16 4-22', 4, k.acc); k.dot(5, -23, 3.4, k.acc); k.rect(-42, 40, 84, 4); },
  tea(k) { k.path('M-34 0H34C34 28 18 38 0 38S-34 28-34 0Z'); k.rect(-14, 40, 28, 4); k.path('M-12-10C-20-22-4-26-12-40M4-10C-4-22 12-26 4-40M20-10C12-22 28-26 20-40', 2.2); k.leaf(-8, 22, -.6, 20, 6, k.bg); },
  arches(k) { for (let i = 0; i < 3; i++) { const x = -32 + i * 32; k.path(`M${x - 12} 40V-4Q${x - 12}-22 ${x}-32Q${x + 12}-22 ${x + 12}-4V40`, 2.6); k.ring(x, -8, 5, 1.8, k.acc); k.line([[x, 0], [x, 40]], 1.6); } k.rect(-48, 40, 96, 5); k.line([[-48, -40], [48, -40]], 2.4); },
  solids(k) { k.poly([[-40, 34], [-14, 34], [-14, 8], [-40, 8]]); k.poly([[-40, 8], [-30, -2], [-4, -2], [-14, 8]], k.acc); k.dot(22, 18, 17); k.poly([[0, -46], [18, -8], [-18, -8]], k.acc); k.line([[-48, 38], [48, 38]], 2); },
  laurel(k) { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + s * (.25 + i * .28); const x = Math.cos(a) * 34, y = Math.sin(a) * 34; k.leaf(x, y, a + s * 1.05, 17, 5); k.leaf(x, y, a + s * 2.1, 13, 4); } k.dot(0, 0, 6); k.ring(0, 0, 11, 1.4); },
  cups(k) { for (const [x, a] of [[-20, -.24], [20, .24]]) { k.c.save(); k.c.translate(x, 0); k.c.rotate(a); k.path('M-18-24H18C18-2 8 4 3 6V30H14V35H-14V30H-3V6C-8 4-18-2-18-24Z'); k.path('M-14-19H14C13-12 11-8 8-5H-8C-11-8-13-12-14-19Z', 0, k.acc); k.c.restore(); } k.dot(0, -40, 3, k.acc); k.dot(-8, -46, 2, k.acc); k.dot(9, -48, 2, k.acc); },
  hemlock(k) { k.line([[0, 48], [0, -8]], 2.6); for (let i = -3; i <= 3; i++) { const x = i * 13, y = -34 + Math.abs(i) * 5; k.path(`M0-4Q${x * .5}-14 ${x} ${y}`, 1.8); for (let j = -2; j <= 2; j++) k.dot(x + j * 3.6, y - 6 + Math.abs(j) * 2, 1.9, k.acc); } k.leaf(0, 26, -.6, 24, 6); k.leaf(0, 34, Math.PI + .6, 24, 6); },
  masks(k) { for (const [x, y, s, c] of [[-17, -8, 1, k.ink], [18, 10, -1, k.acc]]) { k.c.save(); k.c.translate(x, y); k.c.rotate(-.14 * s); k.path('M-24-28Q0-36 24-28C26 6 14 30 0 34C-14 30-26 6-24-28Z', 0, c); k.path('M-15-12Q-9-19-3-12Q-9-8-15-12ZM15-12Q9-19 3-12Q9-8 15-12Z', 0, k.bg); k.path(s > 0 ? 'M-12 8Q0 24 12 8Q0 15-12 8Z' : 'M-12 18Q0 2 12 18Q0 11-12 18Z', 0, k.bg); k.c.restore(); } },
  chain(k) { for (let i = 0; i < 4; i++) { const y = -36 + i * 24; if (i !== 2) { k.path(`M-9 ${y - 9}V${y + 5}A9 9 0 0 0 9 ${y + 5}V${y - 9}A9 9 0 0 0-9 ${y - 9}Z`, 4.4); } else { k.path(`M-9 ${y - 9}V${y + 5}A9 9 0 0 0 4 ${y + 13}M-9 ${y - 9}A9 9 0 0 1 9 ${y - 9}V${y - 3}`, 4.4, k.acc); k.line([[17, y - 2], [28, y - 8]], 2.4, k.acc); k.line([[17, y + 6], [29, y + 8]], 2.4, k.acc); } } },
  river(k) { for (let i = 0; i < 6; i++) k.path(`M${-18 + i * 7}-50C${-46 + i * 8}-18 ${26 + i * 5}-10 ${2 + i * 6} 16S${-28 + i * 9} 40 ${-14 + i * 9} 52`, i === 2 ? 4 : 1.6); k.dot(28, -30, 9); },
  pavilion(k) { for (let i = 0; i < 3; i++) { const y = -28 + i * 24, w = 24 + i * 9; k.path(`M${-w} ${y + 6}Q${-w * .5} ${y + 2} ${-w * .4} ${y - 8}H${w * .4}Q${w * .5} ${y + 2} ${w} ${y + 6}Z`); k.rect(-w * .55, y + 6, w * 1.1, 10, k.acc); for (let j = -1; j <= 1; j++) k.rect(j * w * .36 - 2, y + 6, 4, 10); } k.line([[0, -46], [0, -36]], 2.4); k.rect(-46, 40, 92, 4); },
  axes(k) { k.line([[-40, 46], [-40, -46]], 2); k.line([[-46, 38], [48, 38]], 2); for (let i = 0; i < 7; i++) { k.line([[-43, 26 - i * 11], [-37, 26 - i * 11]], 1.2); k.line([[-28 + i * 11, 35], [-28 + i * 11, 41]], 1.2); } k.path('M-38 34C-10 32 2 10 12-14S30-40 46-42', 3.4, k.acc); k.dot(12, -14, 4.4); k.line([[12, -14], [12, 38]], 1); k.line([[12, -14], [-40, -14]], 1); },
  inscribed(k) { k.ring(0, 0, 45, 2); const p = n => Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * TAU) * 45, -Math.cos(i / n * TAU) * 45]); k.line(p(3), 1.8); k.line(p(4), 1.8); k.line(p(5), 1.8, k.acc); k.dot(0, 0, 4, k.acc); },
  eagle(k) { k.dot(0, -2, 34, k.acc); k.path('M0 4C-14-10-34-18-50-16C-40-8-34 2-22 8C-14 12-8 12-4 18L0 34L4 18C8 12 14 12 22 8C34 2 40-8 50-16C34-18 14-10 0 4Z'); k.path('M-4 2Q0-12 8-6L4 4Z'); k.path('M-14 44Q-6 34 2 42T18 40', 2.6); },
  halves(k) { k.c.save(); k.c.beginPath(); k.c.rect(-50, -50, 50, 100); k.c.clip(); k.dot(0, 0, 40); k.c.restore(); k.c.save(); k.c.beginPath(); k.c.rect(0, -50, 50, 100); k.c.clip(); k.dot(0, 0, 40, k.acc); k.c.restore(); k.c.save(); k.c.beginPath(); k.c.rect(-50, -50, 50, 100); k.c.clip(); k.dot(0, 0, 17, k.acc); k.c.restore(); k.c.save(); k.c.beginPath(); k.c.rect(0, -50, 50, 100); k.c.clip(); k.dot(0, 0, 17); k.c.restore(); },
  grapes(k) { let r = 5, y = -14; while (r) { for (let i = 0; i < r; i++) k.dot((i - (r - 1) / 2) * 12.4, y, 5.8); y += 11; r--; } k.path('M0-20Q-2-34 8-46', 2.6); k.path('M2-24C16-44 38-38 44-22C32-14 14-14 2-24Z', 0, k.acc); k.path('M-4-24Q-30-44-34-22T-46-12', 1.8, k.acc); },
  cabin(k) { k.path('M-26 10V-10L0-30L26-10V10Z'); k.rect(-5, -8, 10, 18, k.bg); k.rect(11, -8, 8, 8, k.acc); k.rect(14, -34, 6, 14); for (let i = 0; i < 5; i++) k.line([[-46 + i * 5, 18 + i * 7], [46 - i * 6, 18 + i * 7]], 2); for (const x of [-40, 40]) { k.poly([[x, -34], [x + 9, 10], [x - 9, 10]]); } },
  fern(k) { k.path('M-6 50C-10 10-4-20 18-46', 2.4); for (let i = 0; i < 10; i++) { const t = i / 10; const x = -6 - 2 * Math.sin(t * 3) + t * t * 22, y = 42 - t * 84; const l = 34 * (1 - t) + 6; k.leaf(x, y, -.35 + t * .1, l, 4.4); k.leaf(x, y, Math.PI + .1 + t * .5, l, 4.4); } },
  bird(k) { k.path('M-46-4C-30-26-14-24-4-8C8-34 30-44 48-42C36-30 30-10 14 6C4 16-14 16-22 10C-30 6-38 0-46-4Z'); k.dot(-30, -8, 2, k.bg); k.line([[-46, 38], [46, 38]], 2.4, k.acc); for (let i = 0; i < 6; i++) k.line([[-40 + i * 16, 38], [-40 + i * 16, i === 3 ? 28 : 18]], 2.4, k.acc); },
  rose(k) { for (let i = 0; i < 5; i++) { k.c.save(); k.c.rotate(i * 1.26); k.path('M0 0C-24-10-26-38 0-40C26-38 24-10 0 0Z', 2.2); k.c.restore(); } for (let i = 0; i < 3; i++) k.arc(0, 0, 6 + i * 5, i * 1.9, i * 1.9 + 4.4, 2.4); k.dot(0, 0, 3); },
  billiard(k) { k.dot(-24, 18, 15); k.ring(24, -18, 15, 2.4); k.line([[-10, 6], [10, -8]], 2); k.path('M4-10L12-10L9-2', 2); k.line([[-50, 40], [50, 40]], 2); k.line([[-50, -42], [50, -42]], 2); for (let i = 0; i < 4; i++) k.dot(38 + i * 0, -2 + i * 9, 1.4); },
  fortune(k) { k.ring(0, 0, 40, 4); k.ring(0, 0, 11, 3); k.turn(8, i => { k.line([[11, 0], [40, 0]], 2.4); k.dot(47, 0, 3); }); k.dot(0, 0, 3.6); },
  smile(k) { k.path('M-44-12Q0 60 44-12Q0 22-44-12Z', 0, k.acc); k.path('M-44-12Q0 60 44-12', 4); k.path('M-34-30Q-24-42-14-30M14-30Q24-42 34-30', 4); k.dot(-48, -14, 3); k.dot(48, -14, 3); },
  crown(k) { k.path('M-40 24L-46-20L-22 0L0-36L22 0L46-20L40 24Z'); k.rect(-40, 29, 80, 7); [[-46, -24], [0, -41], [46, -24]].forEach(p => k.dot(p[0], p[1], 5)); [-22, 0, 22].forEach(x => k.dot(x, 14, 3.4, k.bg)); },
  island(k) { k.path('M-36 6C-40-16-14-30 6-26S40-14 36 8S14 26 6 16S-10 14-14 22S-34 22-36 6Z'); k.rect(-8, -18, 7, 14, k.bg); k.poly([[-10, -18], [-4.5, -26], [1, -18]], k.acc); k.rect(8, -14, 7, 12, k.bg); k.poly([[6, -14], [11.5, -21], [17, -14]], k.acc); for (let i = 0; i < 3; i++) k.path(`M-46 ${32 + i * 7}Q-34 ${27 + i * 7}-23 ${32 + i * 7}T0 ${32 + i * 7}T23 ${32 + i * 7}T46 ${32 + i * 7}`, 1.8); },
  dove(k) { k.path('M-44 6C-30 6-26-4-16-8C-18-26-8-42 8-46C8-30 14-20 22-14C32-22 42-20 46-12L38-8C36 12 20 24 0 22C-16 22-30 16-44 6Z'); k.path('M44-8Q50 4 42 18', 1.8); k.leaf(48, 0, 2.4, 12, 3.4); k.leaf(46, 10, .9, 12, 3.4); },
  flags(k) { for (let i = 0; i < 4; i++) { const x = -34 + i * 21, y = -40 + (i % 2) * 8; k.line([[x, y], [x, 46]], 2.2); k.path(`M${x} ${y + 2}L${x + 17} ${y + 9}L${x} ${y + 26}Z`, 0, i % 2 ? k.acc : k.ink); } },
  forest(k) { for (let i = 0; i < 7; i++) { const x = -42 + i * 14, h = 40 + (i * 37 % 30); k.poly([[x, 34 - h], [x + 9, 34], [x - 9, 34]]); k.rect(x - 1.4, 34, 2.8, 8); } k.dot(24, -38, 8, k.acc); k.line([[-50, 43], [50, 43]], 2); },
  globe(k) { k.ring(0, 0, 38, 2.4); for (const r of [.36, .74]) { k.c.save(); k.c.scale(r, 1); k.ring(0, 0, 38, 2); k.c.restore(); } k.line([[0, -38], [0, 38]], 1.8); for (const y of [-20, 0, 20]) { const w = Math.sqrt(38 * 38 - y * y); k.line([[-w, y], [w, y]], 1.8); } k.c.save(); k.c.rotate(-.42); k.c.scale(1, .26); k.ring(0, 0, 50, 3, k.acc); k.c.restore(); k.dot(45, -20, 4, k.acc); },
  veil(k) { k.dot(0, -10, 24); for (let i = 0; i < 13; i++) k.path(`M${-42 + i * 7}-46Q${-46 + i * 7.6} 0 ${-42 + i * 7} 46`, 2.4, i % 2 ? k.bg : k.ink); },
  sword(k) { k.poly([[0, -50], [5, -40], [5, 18], [-5, 18], [-5, -40]]); k.rect(-20, 18, 40, 5, k.acc); k.rect(-3, 23, 6, 16); k.dot(0, 43, 5, k.acc); k.turn(9, i => { if (i > 5) return; }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.line([[s * (14 + i * 9), -34 + i * 4], [s * (14 + i * 9), 8 - i * 4]], 2); },
  pyramids(k) { k.dot(26, -30, 11, k.acc); k.poly([[-14, -28], [28, 26], [-50, 26]]); k.poly([[-14, -28], [4, 26], [28, 26]], k.acc); k.poly([[30, 0], [50, 26], [12, 26]]); for (let i = 0; i < 3; i++) k.path(`M-50 ${34 + i * 6}Q-37 ${30 + i * 6}-25 ${34 + i * 6}T0 ${34 + i * 6}T25 ${34 + i * 6}T50 ${34 + i * 6}`, 1.8, k.acc); },
  own(k) { k.path('M0-34C-14-44-34-44-44-38V32C-34 26-14 26 0 36C14 26 34 26 44 32V-38C34-44 14-44 0-34Z', 2.6); k.line([[0, -34], [0, 36]], 2); for (let i = 0; i < 4; i++) { k.path(`M-36 ${-24 + i * 12}Q-20 ${-28 + i * 12}-8 ${-20 + i * 12}`, 1.4); k.path(`M36 ${-24 + i * 12}Q20 ${-28 + i * 12} 8 ${-20 + i * 12}`, 1.4); } },
};
function wrap(c, text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (line && c.measureText(t).width > max) { out.push(line); line = w; } else line = t; }
  out.push(line); return out;
}
// largest size at which the title fits the box
function fit(c, text, font, maxW, maxH, maxS, lh = 1.06) {
  for (let s = maxS; s > 6; s *= .94) {
    c.font = `${/Syne|Bodoni/.test(font) ? 600 : 400} ${s}px ${font}`; const L = wrap(c, text, maxW);
    if (L.length * s * lh <= maxH && L.every(l => c.measureText(l).width <= maxW)) return { s, L };
  }
  return { s: 7, L: wrap(c, text, maxW) };
}
export function atlasSize(book) { return 2 * RATIO + book.th + .1; }   // widths in units of book height
// Atlas, left to right: back board, spine, front board, strip of page edges.
export function paintAtlas(book, H) {
  const cv = document.createElement('canvas'), W = Math.ceil(atlasSize(book) * H);
  cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const [bg, ink, acc, art, lay, fk] = book.look, font = F[fk], w = RATIO * H, t = book.th * H;
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // woven cloth
  c.globalAlpha = H > 900 ? .035 : .015; const st = Math.max(2, H / 420);
  for (let x = 0; x < W; x += st) { c.fillStyle = (x / st | 0) % 2 ? '#000' : '#fff'; c.fillRect(x, 0, st * .5, H); }
  for (let y = 0; y < H; y += st) { c.fillStyle = (y / st | 0) % 2 ? '#000' : '#fff'; c.fillRect(0, y, W, st * .5); }
  c.globalAlpha = 1;
  // hinge grooves
  for (const [x, d] of [[w - H * .035, 1], [w + t + H * .035, -1]]) { const g = c.createLinearGradient(x - H * .012, 0, x + H * .012, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(255,255,255,.08)'); c.fillStyle = g; c.fillRect(x - H * .012, 0, H * .024, H); }
  // front
  c.save(); c.translate(w + t + H * .035, 0); const fw = w - H * .035, cx = fw / 2, m = H * .06;
  const draw = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); (ART[art] || ART.own)(kit(c, ink, acc, bg)); c.restore(); };
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = ink;
  const title = (x, y0, mw, mh, ms, al = 'center') => { const { s, L } = fit(c, book.title, font, mw, mh, ms); c.textAlign = al; c.fillStyle = ink; c.font = `${/Syne|Bodoni/.test(font) ? 600 : 400} ${s}px ${font}`; const h = L.length * s * 1.06; L.forEach((l, i) => c.fillText(l, x, y0 + (mh - h) / 2 + s * .82 + i * s * 1.06)); };
  const author = (x, y, al = 'center') => { let s = H * .034; c.fillStyle = ink; c.textAlign = al; do { c.font = `500 ${s}px Geologica`; s *= .95; } while (c.measureText(book.author).width > fw - 2 * m); c.fillText(book.author, x, y); };
  if (lay === 'A') { title(cx, m, fw - 2 * m, H * .27, H * .115); draw(cx, H * .585, fw * .72); author(cx, H * .935); }
  else if (lay === 'B') { draw(cx, H * .33, fw * .74); title(m, H * .6, fw - 2 * m, H * .25, H * .1, 'left'); author(m, H * .93, 'left'); }
  else if (lay === 'C') { c.save(); c.beginPath(); c.rect(m * .7, m * .7, fw - m * 1.4, H - m * 1.4); c.clip(); draw(cx, H / 2, fw * 1.06); draw(cx, H / 2 + fw * 1.06, fw * 1.06); draw(cx, H / 2 - fw * 1.06, fw * 1.06); c.restore(); const bh = H * .32; c.fillStyle = bg; c.fillRect(m * 1.4, H * .34, fw - m * 2.8, bh); c.strokeStyle = ink; c.lineWidth = H * .004; c.strokeRect(m * 1.4, H * .34, fw - m * 2.8, bh); title(cx, H * .36, fw - m * 3.8, H * .2, H * .085); author(cx, H * .625); c.strokeRect(m * .7, m * .7, fw - m * 1.4, H - m * 1.4); }
  else { title(cx, H * .66, fw - 2 * m, H * .2, H * .09); draw(cx, H * .35, fw * .82); author(cx, H * .935); }
  c.restore();
  // spine: reads from top to bottom
  c.save(); c.translate(w + t / 2, 0);
  const band = Math.max(1, H * .005); c.fillStyle = ink;
  for (const y of [.045, .058, .945, .958]) c.fillRect(-t / 2, H * y, t, band);
  if (t > H * .1) { const s = Math.min(t * .72, H * .12); draw(0, H * .875, s); }
  c.rotate(Math.PI / 2); c.textBaseline = 'middle';
  const wide = t > H * .1, aw = H * .24, end = wide ? H * .8 : H * .925, sz = Math.min(t * .5, H * .064);
  c.font = `500 ${Math.min(t * .34, H * .03)}px Geologica`; c.textAlign = 'right'; const au = book.last; const aW = Math.min(c.measureText(au).width, aw); c.fillText(au, end, 0, aw);
  const mw = end - aW - H * .12; c.textAlign = 'left';
  let r = fit(c, book.title, font, mw, t * .78, sz, 1.05);
  c.font = `${/Syne|Bodoni/.test(font) ? 600 : 400} ${r.s}px ${font}`; r.L.forEach((l, i) => c.fillText(l, H * .085, (i - (r.L.length - 1) / 2) * r.s * 1.05));
  c.restore();
  // page edges
  const ex = Math.floor((2 * RATIO + book.th) * H); c.fillStyle = '#e8dcc0'; c.fillRect(ex, 0, W - ex, H);
  for (let y = 0; y < H; y += 2) { c.fillStyle = `rgba(90,60,30,${.05 + .16 * Math.abs(Math.sin(y * 12.9898) * 43758.5453 % 1)})`; c.fillRect(ex, y, W - ex, 1); }
  // light worn edges
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = H * .006; c.strokeRect(0, 0, w, H); c.strokeRect(w + t, 0, w, H);
  return cv;
}
export function paintMark(c, book, x, y, s, ink, acc, bg) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); (ART[book.look[3]] || ART.own)(kit(c, ink, acc, bg)); c.restore(); }
export function ownLook(seed) { const P = [['#24383a', '#ecdcbd', '#cf8246'], ['#7a2219', '#ecdcbd', '#dcb074'], ['#565a30', '#ece3d3', '#dcb074'], ['#e6d9c1', '#1f1510', '#8a3a1f'], ['#9a5427', '#ecdcbd', '#ece3d3']]; return [...P[seed % P.length], 'own', 'ABD'[seed % 3], 'ynot'[seed % 4]]; }

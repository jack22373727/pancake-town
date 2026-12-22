// ep09 — "In this town, everything a little kid draws comes ALIVE at midnight." (scary, sibling). Owner's own voice.
// One set: Eli and Junie's shared bedroom at night. Eli's bed at x=-5.4, Junie's at x=5.4, the drawing desk in the middle.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;
const J = async f => (await fetch('/episodes/ep09/voice/' + f)).json();
const TL = await J('timeline.json'), VOW = await J('vow.json');
const W_ = (id, i) => TL[id] + VOW[id][i];
const mid = (a, b, k = 0.5) => lerp(TL[a], TL[b], k);
const LINE_END = TL.l27 + VOW.l27[VOW.l27.length - 1];
const DUR = +(LINE_END + 0.12).toFixed(2);

const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
const EVENTS = [];
scene.background = new THREE.Color('#0b1020'); scene.fog.color.set(0x0b1020); renderer.toneMappingExposure = 1.2;

// ================= faces =================
function faceMat(draw) { const tex = canvasTex(256, 256, g => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
const eyes = (g, rx, ry, pr, dx = 0, dy = 0) => { for (const x of [94, 162]) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 104, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + dx, 104 + dy, pr, 0, 7); g.fill(); } };
const brows = (g, inner, outer) => { g.lineWidth = 7; g.beginPath(); g.moveTo(74, outer); g.lineTo(110, inner); g.moveTo(182, outer); g.lineTo(146, inner); g.stroke(); };
const wob = g => { g.lineWidth = 6; g.beginPath(); g.moveTo(100, 174); g.lineTo(112, 167); g.lineTo(124, 175); g.lineTo(136, 167); g.lineTo(150, 175); g.stroke(); };
const FX = {
  terror: faceMat(g => { eyes(g, 21, 23, 6); brows(g, 60, 74); g.beginPath(); g.ellipse(128, 176, 20, 22, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(114, 157, 28, 7); }),
  side: faceMat(g => { eyes(g, 20, 21, 7, 11, 1); brows(g, 62, 76); wob(g); }),
  down: faceMat(g => { eyes(g, 20, 21, 7, 0, 11); brows(g, 62, 76); wob(g); }),
  brave: faceMat(g => { eyes(g, 18, 17, 7, 0, 6); brows(g, 84, 70); g.lineWidth = 7; g.beginPath(); g.moveTo(104, 172); g.lineTo(152, 172); g.stroke(); }),
};
const setFace = (a, e) => { if (FX[e]) a.userData.face.material = FX[e]; else K.face(a, e); };

// ================= cast =================
const EC = '#2f8f6b', JC = '#f0bd3a', SK = K.SKINS.brown;
const eli = K.makeR6({ skin: SK, shirt: { type: 'stripe', color: EC, color2: '#e8f3ea', long: true }, pants: { color: EC }, shoes: SK, hair: { type: 'curly', color: '#1a1210' } });
const junie = K.makeR6({ skin: SK, shirt: { type: 'stripe', color: JC, color2: '#fff6dc', long: true }, pants: { color: JC }, shoes: SK, hair: { type: 'buzz', color: '#1a1210' }, face: 'smile',
  extra: ({ headP }) => { for (const s of [-1, 1]) { const b = mesh(new THREE.IcosahedronGeometry(0.36, 2), mat('#1a1210', { roughness: 0.95 })); b.position.set(s * 0.62, 1.42, 0); headP.add(b); const r = mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 16), mat('#e8508a')); r.position.set(s * 0.5, 1.24, 0); r.rotation.set(Math.PI / 2, s * 0.6, 0); headP.add(r); } } });
scene.add(eli, junie);
const JS = 0.78; // she's little

// ---------- the drawn man: pencil scribbles in 3D, three variants that swap ("boiling" lines) ----------
const INK = new THREE.MeshStandardMaterial({ color: 0x15151b, roughness: 0.9 });
const boil = [];
function scrib(parent, fn, n, rad, segs) { const vs = []; for (let v = 0; v < 3; v++) { const r = rng(fn.seed * 31 + v * 7 + 1), pts = []; for (let i = 0; i < n; i++) pts.push(fn(i / (n - 1), r)); const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs || n * 3, rad, 4), INK); m.castShadow = v === 0; parent.add(m); vs.push(m); } boil.push(vs); }
function limb(parent, a, b, w, seed, n = 46, rad = 0.035) { const fn = (u, r) => { const p = a.clone().lerp(b, u), z = seed % 2 ? 1 : -1; return p.add(V((r() - 0.5) * 2 * w, (r() - 0.5) * w, (r() - 0.5) * 2 * w * z)); }; fn.seed = seed; scrib(parent, fn, n, rad); const c = mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.45, a.distanceTo(b), 7), INK); c.position.copy(a).lerp(b, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); parent.add(c); }
function hand(parent, s) { limb(parent, V(0, 0.1, 0), V(0, -0.3, 0), 0.22, 40 + s, 20); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.19; limb(parent, V(x * 0.7, -0.25, 0), V(x * 1.7, -1.15 - (i % 3) * 0.12, 0.05), 0.035, 50 + s * 9 + i, 12, 0.032); } }
const smileTex = k => canvasTex(512, 512, g => { g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
  const r = rng(5 + k); const pt = (u, d) => [40 + 432 * u, 250 + Math.sin(u * Math.PI) * d]; const j = () => (r() - 0.5) * 7;
  g.fillStyle = '#101014'; g.beginPath(); for (let i = 0; i <= 30; i++) { const p = pt(i / 30, 60); g.lineTo(p[0], p[1]); } for (let i = 30; i >= 0; i--) { const p = pt(i / 30, 210); g.lineTo(p[0], p[1]); } g.fill();
  g.fillStyle = '#f4efe0'; for (let i = 1; i < 14; i++) { const u = i / 14, a = pt(u - 0.028, 78), b = pt(u + 0.028, 78), c = pt(u + 0.004, 128), d = pt(u + 0.028, 192), e = pt(u - 0.028, 192), h = pt(u, 138); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(c[0] + j(), c[1]); g.fill(); g.beginPath(); g.moveTo(...e); g.lineTo(...d); g.lineTo(h[0] + j(), h[1] + 6); g.fill(); }
  g.strokeStyle = '#101014'; for (let q = 0; q < 5; q++) { g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 20; i++) { const p = pt(i / 20, q % 2 ? 58 : 212); g.lineTo(p[0] + j(), p[1] + j()); } g.stroke(); } });
const smileM = [0, 1, 2].map(k => { const t = smileTex(k); return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); });
const man = new THREE.Group(); scene.add(man); const MU = {};
{ const paper = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efeade'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,60,70,${r() * 0.09})`; g.fillRect(r() * w, r() * h, 2 + r() * 14, 1); } }) });
  const body = new THREE.Group(); man.add(body); MU.body = body;
  limb(body, V(0, 6.6, 0), V(0, 3.4, 0), 0.5, 1, 90, 0.045); limb(body, V(-0.9, 6.5, 0), V(0.9, 6.5, 0), 0.28, 2, 40);
  MU.legs = new THREE.Group(); body.add(MU.legs); for (const s of [-1, 1]) { limb(MU.legs, V(s * 0.3, 3.5, 0), V(s * 0.55, 0.2, 0), 0.24, 4 + s, 60); limb(MU.legs, V(s * 0.55, 0.15, 0), V(s * 0.75, 0.12, 0.8), 0.16, 8 + s, 20); }
  MU.arms = []; MU.fore = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.95, 6.5, 0); body.add(a); limb(a, V(0, 0, 0), V(0, -2.7, 0), 0.2, 14 + s, 50); const f = new THREE.Group(); f.position.y = -2.7; a.add(f); limb(f, V(0, 0, 0), V(0, -2.6, 0), 0.17, 18 + s, 50); const h = new THREE.Group(); h.position.y = -2.7; f.add(h); hand(h, s + 2); MU.arms.push(a); MU.fore.push(f); }
  const head = new THREE.Group(); head.position.set(0, 7.0, 0); body.add(head); MU.head = head;
  const sk = mesh(new THREE.SphereGeometry(0.95, 36, 26), paper); sk.scale.set(0.9, 1.12, 0.85); sk.position.y = 0.85; head.add(sk);
  const ring = (rad, seed, tilt) => { const fn = (u, r) => { const a = u * Math.PI * 2 * 5; const k = rad + (r() - 0.5) * 0.09; return V(Math.cos(a) * 0.9 * k, 0.85 + Math.sin(a) * 1.12 * k, Math.sin(a * 0.5 + tilt) * 0.12 - 0.02); }; fn.seed = seed; scrib(head, fn, 90, 0.026, 260); };
  ring(0.97, 22, 0);
  { const fn = (u, r) => { const a = r() * 6.28, e = 0.35 + r() * 1.2; return V(Math.cos(a) * Math.cos(e) * 0.93, 0.95 + Math.sin(e) * 1.22, Math.sin(a) * Math.cos(e) * 0.9 - 0.16); }; fn.seed = 33; scrib(head, fn, 60, 0.03, 240); } // messy pencil hair
  limb(head, V(0, 0.1, 0), V(0, -0.5, 0), 0.16, 26, 20);
  const sm = new THREE.Mesh(new THREE.SphereGeometry(0.965, 40, 24, Math.PI / 2 - 1.0, 2.0, 0.95, 1.35), smileM[0]); sm.scale.set(0.9, 1.12, 0.85); sm.position.y = 0.85; head.add(sm); MU.smile = sm; }
// a loose long-fingered hand that rests on Eli's shoulder
const claw = new THREE.Group(); scene.add(claw); hand(claw, 7); limb(claw, V(0, 0.1, 0), V(0.35, 0.25, -1.7), 0.17, 77, 40);

// ---------- the puppy (orange crayon) ----------
const pup = new THREE.Group(); scene.add(pup);
{ const cr = new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f3a24a'; g.fillRect(0, 0, w, h); const r = rng(2); g.lineWidth = 3; for (let i = 0; i < 90; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(255,214,150,.6)' : 'rgba(190,96,24,.55)'; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y - 18); g.stroke(); } }) }), br = mat('#8a4a1d', { roughness: 1 }), bk = mat('#151515');
  const b = rbox(1.0, 0.8, 1.5, cr, 0.2); b.position.y = 0.95; pup.add(b); const h = new THREE.Group(); h.position.set(0, 1.55, 0.8); pup.add(h); pup.userData.h = h;
  h.add(rbox(1.05, 0.95, 0.9, cr, 0.22)); const sn = rbox(0.55, 0.4, 0.4, mat('#fbe3bd', { roughness: 1 }), 0.14); sn.position.set(0, -0.16, 0.55); h.add(sn); const no = rbox(0.24, 0.17, 0.12, bk, 0.05); no.position.set(0, -0.02, 0.77); h.add(no);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 12, 10), bk); e.position.set(s * 0.27, 0.15, 0.44); h.add(e); const ea = rbox(0.24, 0.7, 0.42, br, 0.1); ea.position.set(s * 0.6, 0.12, 0); ea.rotation.z = s * 0.25; h.add(ea); for (const z of [-0.5, 0.5]) { const l = rbox(0.28, 0.65, 0.28, cr, 0.08); l.position.set(s * 0.32, 0.32, z); pup.add(l); } }
  const tg = rbox(0.2, 0.3, 0.06, mat('#e8508a'), 0.03); tg.position.set(0, -0.42, 0.66); h.add(tg); const tl = new THREE.Group(); tl.position.set(0, 1.2, -0.72); pup.add(tl); const tm = rbox(0.2, 0.75, 0.2, br, 0.08); tm.position.y = 0.32; tl.add(tm); pup.userData.t = tl; }

// ================= drawings (canvas textures) =================
const PX = 768;
const pen = (g, pts, lw = 7, col = '#26262c', seed = 1, passes = 2) => { const r = rng(seed); g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (let p = 0; p < passes; p++) { g.lineWidth = lw * (0.7 + r() * 0.4); g.beginPath(); pts.forEach(([x, y], i) => { const a = x + (r() - 0.5) * 8, b = y + (r() - 0.5) * 8; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); } };
const circ = (cx, cy, rx, ry, n = 26) => [...Array(n + 1)].map((_, i) => [cx + rx * Math.cos(i / n * 6.283), cy + ry * Math.sin(i / n * 6.283)]);
const zig = (x0, y0, x1, y1, w, n, seed) => { const r = rng(seed); return [...Array(n)].map((_, i) => { const u = i / (n - 1), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), s = (i % 2 ? 1 : -1) * w * (0.6 + r() * 0.5); return [x0 + dx * u - dy / l * s, y0 + dy * u + dx / l * s]; }); };
// the man at (cx, top y) with scale s; o.* = 0..1 how much of each part is there
function drawMan(g, cx, y, s, o = {}) { const P = { body: 1, arms: 1, legs: 1, smile: 1, col: '#26262c', ...o }, q = (a, k) => a.slice(0, Math.max(0, Math.ceil(a.length * k))), X = v => cx + v * s, Y = v => y + v * s, lw = Math.max(3, 8 * s), c = P.col;
  const st = (a, k, w, sd) => { const p = q(a, k); if (p.length > 1) pen(g, p, w, c, sd); };
  g.fillStyle = 'rgba(255,255,255,.6)';
  st(circ(X(0), Y(80), 74 * s, 88 * s), P.body, lw, 3); st(zig(X(-62), Y(18), X(62), Y(18), 26 * s, 22, 6), P.body, lw * 0.8, 6); st(zig(X(0), Y(172), X(0), Y(360), 32 * s, 34, 4), P.body, lw, 4);
  for (const d of [-1, 1]) { st(zig(X(d * 30), Y(190), X(d * 150), Y(330), 9 * s, 16, 7 + d).concat(zig(X(d * 150), Y(330), X(d * 165), Y(520), 9 * s, 16, 9 + d)), P.arms, lw, 7 + d); if (P.arms > 0.95) for (let i = 0; i < 4; i++) pen(g, [[X(d * 165), Y(520)], [X(d * 165 + (i - 1.5) * 24), Y(582)]], lw * 0.7, c, 11 + i); st(zig(X(d * 14), Y(360), X(d * 48), Y(610), 10 * s, 20, 13 + d), P.legs, lw, 13 + d); }
  if (P.smile > 0) { const n = 20, a = [], b = []; for (let i = 0; i <= n * P.smile; i++) { const u = i / n; a.push([X(-56 + 112 * u), Y(92 + Math.sin(u * Math.PI) * 14)]); b.push([X(-56 + 112 * u), Y(92 + Math.sin(u * Math.PI) * 58)]); } if (a.length > 1) { pen(g, a, lw * 0.8, c, 20); pen(g, b, lw * 0.8, c, 21); for (let i = 1; i < a.length; i += 1) pen(g, [a[i], b[i]], lw * 0.45, c, 22 + i, 1); } } }
const sheet = draw => { const m = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(PX, PX, (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h); const r = rng(1); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(90,80,60,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 2); } draw(g); }) }); m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.12; return m; };
const smudge = (g, x, y, rx, ry) => { const r = rng(x | 0); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(120,120,130,.10)'; g.lineWidth = 9; const a = x + (r() - 0.5) * 2 * rx, b = y + (r() - 0.5) * 2 * ry; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 40, b - 24); g.stroke(); } };
const MX = 384, MY = 60, GH = 'rgba(70,70,80,.13)';
const seqN = 8, seq = f => [...Array(seqN + 1)].map((_, i) => sheet(g => f(g, i / seqN)));
const ghost = g => drawMan(g, MX, MY, 1, { col: GH });
const D = {
  blank: sheet(() => {}),
  puppy: sheet(g => { const o = '#e0801f'; pen(g, circ(400, 440, 170, 95), 11, o, 1, 3); pen(g, zig(290, 440, 510, 440, 60, 26, 3), 7, 'rgba(240,160,60,.8)', 2, 1); pen(g, circ(215, 300, 95, 88), 11, o, 4, 3); pen(g, zig(130, 250, 120, 350, 18, 9, 5), 11, '#8a4a1d', 5); pen(g, zig(292, 240, 310, 340, 18, 9, 6), 11, '#8a4a1d', 6);
    for (const x of [270, 340, 460, 530]) pen(g, [[x, 520], [x, 630]], 12, o, x); pen(g, [[565, 400], [640, 320], [655, 260]], 12, o, 7); g.fillStyle = '#222'; for (const x of [185, 245]) { g.beginPath(); g.arc(x, 285, 10, 0, 7); g.fill(); } g.beginPath(); g.arc(214, 322, 13, 0, 7); g.fill(); pen(g, [[185, 345], [214, 358], [245, 345]], 6, '#222', 8); pen(g, [[60, 650], [700, 650]], 10, '#4aa84e', 9, 3); pen(g, circ(660, 110, 50, 50), 10, '#f2c21a', 10, 3); }),
  draw: seq((g, u) => drawMan(g, MX, MY, 1, { body: clamp(u * 2), arms: clamp(u * 2 - 0.7), legs: clamp(u * 2 - 1), smile: 0 })),
  man: sheet(g => drawMan(g, MX, MY, 1)),
  arms: seq((g, u) => { ghost(g); drawMan(g, MX, MY, 1, { arms: 1 - u }); if (u > 0) for (const s of [-1, 1]) smudge(g, MX + s * 140, MY + 400, 40, 160 * u); }),
  legs: seq((g, u) => { ghost(g); drawMan(g, MX, MY, 1, { arms: 0, legs: 1 - u }); for (const s of [-1, 1]) smudge(g, MX + s * 140, MY + 400, 40, 160); }),
  smile: seq((g, u) => { ghost(g); drawMan(g, MX, MY, 1, { arms: 0, legs: 0, smile: 1 - u }); smudge(g, MX, MY + 500, 160, 110); }),
  gone: sheet(g => { ghost(g); smudge(g, MX, MY + 330, 170, 270); }),
  back: seq((g, u) => { ghost(g); drawMan(g, MX, MY, 1, { arms: 1, legs: 1, smile: u }); }),
};
const roomArt = o => g => { const c = '#2a2a31'; pen(g, [[40, 40], [728, 40], [728, 728], [40, 728], [40, 40]], 7, c, 1); pen(g, [[40, 470], [728, 470]], 7, c, 2); pen(g, [[330, 90], [470, 90], [470, 230], [330, 230], [330, 90]], 6, c, 3); pen(g, [[400, 90], [400, 230]], 5, c, 4); pen(g, circ(436, 125, 16, 16), 5, c, 5);
  pen(g, [[600, 470], [600, 200], [705, 200], [705, 470]], 6, c, 21); g.fillStyle = c; g.beginPath(); g.arc(620, 345, 7, 0, 7); g.fill();
  if (o.bed) { const d = '#27405f'; pen(g, [[70, 610], [70, 340], [90, 340], [90, 610]], 8, d, 6); pen(g, [[90, 470], [270, 470], [270, 560], [90, 560]], 8, d, 7); pen(g, [[270, 610], [270, 440]], 8, d, 8); pen(g, zig(150, 515, 265, 515, 36, 14, 9), 6, 'rgba(47,143,107,.9)', 9); pen(g, circ(122, 455, 28, 16), 6, d, 10); }
  if (o.man) drawMan(g, 462, 235, 0.62);
  if (o.me) { const x = 384, y = 400; g.fillStyle = '#f6f3ea'; g.fillRect(x - 62, y - 62, 124, 230); g.fillStyle = 'rgba(141,90,59,.75)'; g.beginPath(); g.ellipse(x, y, 50, 56, 0, 0, 7); g.fill(); pen(g, circ(x, y, 50, 56), 7, c, 12); pen(g, zig(x - 46, y - 48, x + 46, y - 48, 16, 16, 13), 8, c, 13); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 18, y - 4, 12, 0, 7); g.fill(); } g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 18, y - 4, 4, 0, 7); g.fill(); } pen(g, circ(x, y + 28, 9, 11), 6, c, 14);
    g.fillStyle = 'rgba(47,143,107,.55)'; g.fillRect(x - 50, y + 60, 100, 100); pen(g, [[x - 50, y + 60], [x + 50, y + 60], [x + 50, y + 160], [x - 50, y + 160], [x - 50, y + 60]], 7, c, 15); }
  pen(g, [[250, 570], [530, 570], [530, 600], [250, 600], [250, 570]], 7, c, 16); pen(g, [[270, 600], [270, 710]], 7, c, 17); pen(g, [[510, 600], [510, 710]], 7, c, 18); };
D.r1 = sheet(roomArt({})); D.r2 = sheet(roomArt({ bed: 1 })); D.r3 = sheet(roomArt({ bed: 1, me: 1 })); D.r4 = sheet(roomArt({ bed: 1, me: 1, man: 1 }));

// ================= room =================
const plane = (w, h, m) => mesh(new THREE.PlaneGeometry(w, h), m, false);
const glowM = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });
const R = {};
{ const g = new THREE.Group(); scene.add(g); const HH = 11;
  const wood = new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8a6545'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, w, 2); for (let k = 0; k < 3; k++) c.fillRect((y * 7 + k * 97) % w, y, 2, 32); } }, [5, 5]) });
  const fl = plane(20, 20, wood); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wm = new THREE.MeshStandardMaterial({ roughness: 0.92, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8c7fa8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.10)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 30, h); }, [5, 1]) });
  for (const [x, z, ry] of [[0, -9, 0], [0, 10, Math.PI], [-10, 0, Math.PI / 2], [10, 0, -Math.PI / 2]]) { const w = plane(20, HH, wm); w.position.set(x, HH / 2, z); w.rotation.y = ry; g.add(w); const b = box(20, 0.6, 0.15, mat('#e9e4da')); b.position.set(x * 0.995, 0.3, z * 0.99); b.rotation.y = ry; g.add(b); }
  const ce = plane(20, 20, mat('#b9b6c4')); ce.rotation.x = Math.PI / 2; ce.position.y = HH; g.add(ce);
  // window with moon between the beds
  const wt = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1838'); gr.addColorStop(1, '#2f4778'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = rng(4); c.fillStyle = '#dfe6ff'; for (let i = 0; i < 40; i++) c.fillRect(r() * w, r() * h * 0.7, 2, 2); c.shadowColor = '#c9d6ff'; c.shadowBlur = 24; c.beginPath(); c.arc(70, 76, 32, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#0b1226'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(i * 44 - 30, h); c.lineTo(i * 44, h - 60 - 26 * (i % 3)); c.lineTo(i * 44 + 30, h); c.fill(); } }) });
  const w = plane(4.2, 4.2, wt); w.position.set(-1.2, 6.6, -8.94); g.add(w); const fm = mat('#e9e4da'); for (const [a, b, dx, dy] of [[4.7, 0.25, 0, 2.2], [4.9, 0.3, 0, -2.2], [0.25, 4.6, -2.2, 0], [0.25, 4.6, 2.2, 0], [0.12, 4.2, 0, 0], [4.2, 0.12, 0, 0]]) { const p = box(a, b, 0.2, fm); p.position.set(-1.2 + dx, 6.6 + dy, -8.88); g.add(p); }
  // beds
  const bed = (x, qc, fc) => { const f = mat(fc, { roughness: 0.6 }); const hb = rbox(4.2, 4.4, 0.4, f, 0.15); hb.position.set(x, 2.2, -8.6); g.add(hb); const fb = rbox(4.2, 2.6, 0.35, f, 0.12); fb.position.set(x, 1.3, -0.9); g.add(fb); const mt = rbox(3.8, 1.0, 7.4, mat('#f1eee6'), 0.15); mt.position.set(x, 1.9, -4.8); g.add(mt); const ba = box(3.9, 0.9, 7.5, f); ba.position.set(x, 1.0, -4.8); g.add(ba);
    const pw = rbox(2.8, 0.55, 1.4, mat('#e7ecf5'), 0.25); pw.position.set(x, 2.6, -7.5); g.add(pw);
    const q = rbox(4.1, 0.9, 4.9, new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = qc; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.28)'; for (const [a, b] of [[24, 24], [88, 88]]) { c.beginPath(); c.arc(a, b, 13, 0, 7); c.fill(); } }, [2, 2]) }), 0.2); q.position.set(x, 2.35, -3.6); g.add(q); return q; };
  bed(-6.6, '#2c5d8c', '#6b4a32'); R.jq = bed(6.6, '#c4477c', '#e3ddd0');
  // desk + stool
  const dk = mat('#b98a5a', { roughness: 0.55 }); const tp = rbox(5.4, 0.2, 3.4, dk, 0.06); tp.position.set(0, 2.9, 0); g.add(tp); for (const x of [-2.45, 2.45]) for (const z of [-1.45, 1.45]) { const l = box(0.25, 2.8, 0.25, dk); l.position.set(x, 1.4, z); g.add(l); }
  const st = rbox(2, 0.25, 1.7, mat('#d9534a'), 0.08); st.position.set(0, 1.55, -2.9); g.add(st); for (const x of [-0.8, 0.8]) for (const z of [-3.5, -2.3]) { const l = box(0.16, 1.5, 0.16, dk); l.position.set(x, 0.75, z); g.add(l); }
  // lamp
  const lm = new THREE.Group(); lm.position.set(-2.1, 3, 0.9); g.add(lm); const lb = mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.12, 20), mat('#3d7ea6')); lm.add(lb); const la = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), mat('#3d7ea6')); la.position.y = 0.85; lm.add(la); const lh = mesh(new THREE.ConeGeometry(0.62, 0.7, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x3d7ea6, side: 2 })); lh.position.set(0.15, 1.8, -0.1); lh.rotation.z = 0.3; lm.add(lh); const bu = mesh(new THREE.SphereGeometry(0.2, 12, 10), glowM); bu.position.set(0.2, 1.58, -0.1); lm.add(bu); R.lamp = lm;
  // crayons
  R.cray = new THREE.Group(); g.add(R.cray); ['#e0442e', '#f2c21a', '#3b8f4c', '#2e6db4', '#e8508a', '#e0801f'].forEach((c, i) => { const m = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 8), mat(c)); m.rotation.set(Math.PI / 2, 0, i * 0.9); m.position.set(1.7 + (i % 3) * 0.28, 3.07, -0.9 + i * 0.33); R.cray.add(m); });
  // clock on the wall + toy shelf + drawings on the wall + rug
  R.ck = canvasTex(256, 128, () => {}); const cg = new THREE.Group(); cg.position.set(9.6, 6.6, 3.4); cg.rotation.y = -Math.PI / 2; g.add(cg); cg.add(rbox(3.4, 1.9, 0.4, mat('#24242c'), 0.15)); const cf = [0, 1].map(k => { const p = plane(3, 1.5, new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#120404'; c.fillRect(0, 0, w, h); c.fillStyle = c.shadowColor = '#ff4a3a'; c.shadowBlur = 14; c.font = '700 84px monospace'; c.textAlign = 'center'; c.fillText(k ? '12:00' : '11:59', w / 2, 92); }) })); p.position.z = 0.22; cg.add(p); return p; }); R.cf = cf;
  const rug = mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.05, 40), mat('#4f86a8', { roughness: 1 }), false); rug.position.set(0, 0.03, 1); g.add(rug);
  const sh = box(5, 2.8, 1.2, mat('#e3ddd0')); sh.position.set(-5.5, 1.4, 9.2); g.add(sh); ['#e0442e', '#3b8f4c', '#f2c21a'].forEach((c, i) => { const b = rbox(0.9, 0.9, 0.9, mat(c), 0.1); b.position.set(-7 + i * 1.3, 3.25, 9.2); g.add(b); });
  const art = ['puppy']; [[-7.2, 6.8, 'puppy'], [-5.5, 5.9, 'r1'], [4.6, 7.0, 'puppy'], [7.0, 6.2, 'r2']].forEach(([x, y, k], i) => { const p = plane(1.5, 1.5, D[k]); p.position.set(x, y, -8.93); p.rotation.z = (i % 2 - 0.5) * 0.16; g.add(p); });
  // dark closet, east wall
  const cl = box(0.2, 8, 4.4, mat('#0b0a10')); cl.position.set(-9.95, 4, 4.5); g.add(cl); for (const [h, d, y, z] of [[8.2, 0.35, 4.1, 2.2], [8.2, 0.35, 4.1, 6.8], [0.35, 4.9, 8.2, 4.5]]) { const b = box(0.4, h, d, mat('#e9e4da')); b.position.set(-9.85, y, z); g.add(b); } }
// the sheet of paper: top edge points toward +z (Eli and Junie sit at -z)
const paper = new THREE.Group(); scene.add(paper); const PS = 2.5; const pm = plane(PS, PS, D.blank); pm.rotation.x = -Math.PI / 2; paper.add(pm);
const PAP = V(0, 3.03, -0.15); // rest position
// props: blocky hands holding a pencil / an eraser, dust
function pencil(col) { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.5, 6), mat(col)); b.position.y = 1.0; g.add(b); const t = mesh(new THREE.ConeGeometry(0.075, 0.25, 6), mat('#e9c49c')); t.rotation.x = Math.PI; t.position.y = 0.125; g.add(t); const l = mesh(new THREE.ConeGeometry(0.03, 0.1, 6), mat('#151515')); l.rotation.x = Math.PI; l.position.y = 0.05; g.add(l); const e = mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.2, 8), mat('#e88a9a')); e.position.y = 1.85; g.add(e); return g; }
function kidHand(sleeve, tool) { const g = new THREE.Group(); const h = rbox(0.62, 0.45, 0.62, mat(SK), 0.12); h.position.set(0, 0.42, -0.3); g.add(h); const s = rbox(0.68, 0.55, 2.4, mat(sleeve), 0.1); s.position.set(0, 0.52, -1.75); s.rotation.x = -0.06; g.add(s); g.add(tool); scene.add(g); return g; }
const erM = () => rbox(0.62, 0.3, 0.42, mat('#ef8fa6', { roughness: 0.9 }), 0.09);
const pj = pencil('#f0b429'); pj.rotation.set(-0.5, 0, -0.55); const hJ = kidHand(JC, pj); const er = erM(); er.position.set(0, 0.16, 0.12); const hE = kidHand(EC, er);
const pcl = pencil('#f0b429'); scene.add(pcl); const mHand = new THREE.Group(); scene.add(mHand); hand(mHand, 12); limb(mHand, V(0, 0.1, 0), V(0.3, 1.8, 1.0), 0.17, 91, 40);
const eraserH = erM(); eli.userData.arms[1].add(eraserH); eraserH.scale.setScalar(1.5); eraserH.position.set(0, -2.05, 0);
const dustM = new THREE.MeshBasicMaterial({ color: 0x2a2a30 }), dust = [...Array(60)].map((_, i) => { const m = mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), dustM, false); scene.add(m); return m; });
function puff(t, t0, pts, seed) { dust.forEach((m, i) => { const r = rng(seed * 100 + i), dt = t - t0, p = pts[i % pts.length]; if (dt < 0 || dt > 0.9) { return; } m.visible = true; m.position.copy(p).add(V((r() - 0.5) * 0.9 + (r() - 0.5) * 3 * dt, (r() - 0.5) * 1.6 + r() * 1.6 * dt - 3 * dt * dt, (r() - 0.5) * 0.9 + (r() - 0.5) * 3 * dt)); m.scale.setScalar(1.2 * (1 - dt / 0.9)); m.rotation.set(i, t * 6, i); }); }

// ================= lights =================
hemi.color.set(0xa9b4e6); hemi.groundColor.set(0x4a4250); sun.color.set(0x9db2ff);
const key = new THREE.PointLight(0xffe6cc, 1, 0, 1); scene.add(key);
const lamp = new THREE.PointLight(0xffc27a, 30, 22, 1.4); lamp.position.set(-1.7, 4.5, 0.6); scene.add(lamp);
const magic = new THREE.PointLight(0xaef0ff, 0, 12, 1.4); magic.position.set(0, 4.2, 0); scene.add(magic);
const rim = new THREE.PointLight(0x8fa8ff, 22, 18, 1.3); rim.position.set(-1.2, 8, -7); scene.add(rim);

// ================= timing + events =================
const cut = (a, b, k) => mid(a, b, k);
const E1 = cut('l12', 'l13', 0.5), E2 = cut('l13', 'l14', 0.5), E3 = cut('l14', 'l15', 0.52), LK = cut('l27', 'l27') + (DUR - TL.l27) * 0.42, SN = W_('l22', 3);
EVENTS.push({ t: 0, type: 'drone', d: DUR }, { t: 0.02, type: 'sting' }, { t: TL.l03, type: 'scratch', d: 1.1 }, { t: W_('l04', 1), type: 'blip' }, { t: TL.l06, type: 'yip' }, { t: TL.l06 + 0.35, type: 'yip' }, { t: TL.l07, type: 'heart', n: 2 }, { t: TL.l08, type: 'creak' }, { t: TL.l09, type: 'sting' }, { t: TL.l10, type: 'sting' },
  { t: TL.l12, type: 'rub', d: E1 - TL.l12 }, { t: E1, type: 'poof' }, { t: TL.l13, type: 'rub', d: E2 - TL.l13 }, { t: E2, type: 'poof' }, { t: TL.l14, type: 'rub', d: E3 - TL.l14 }, { t: E3, type: 'poof' }, { t: TL.l15, type: 'card' },
  { t: TL.l17, type: 'scratch', d: TL.l19 - TL.l17 }, { t: TL.l19, type: 'breath' }, { t: TL.l20, type: 'scratch', d: 0.8 }, { t: TL.l21, type: 'sting' }, { t: TL.l22, type: 'scratch', d: SN - TL.l22 }, { t: SN, type: 'sting' }, { t: TL.l23, type: 'heart', n: 6 }, { t: LK, type: 'creak' });

// ================= poses =================
const SEAT = V(0, 0.2, -2.7), EF = V(0, 4.86, -2.1); // Eli at the desk + his face
function sitEli(t) { K.resetPose(eli); eli.position.copy(SEAT); eli.rotation.set(0, 0, 0); K.sit(eli); const u = eli.userData; u.arms[0].rotation.set(-1.0, 0, 0.15); u.arms[1].rotation.set(-1.0, 0, -0.15); u.body.scale.y = 1 + 0.006 * Math.sin(t * 2.4); }
function placeMan(x, y, z, ry) { man.visible = true; man.position.set(x, y, z); man.rotation.set(0, ry, 0); man.scale.setScalar(1); MU.body.rotation.set(0, 0, 0); MU.head.rotation.set(0, 0, 0); MU.arms.forEach((a, i) => { const s = i ? 1 : -1; a.visible = true; a.rotation.set(0, 0, s * 0.18); MU.fore[i].rotation.set(-0.15, 0, -s * 0.1); }); MU.legs.visible = true; MU.smile.visible = true; }
// frame-1 pose: he rises behind Eli's shoulder, long fingers on it
function hook(t, k) { sitEli(t); const u = eli.userData; setFace(eli, 'terror'); u.body.position.x = 0.012 * Math.sin(t * 50); u.headP.rotation.z = -0.05; placeMan(1.42, -2.25, -4.05, 0); MU.head.rotation.set(0.12, -0.18, 0.16 + 0.14 * k); MU.arms.forEach(a => a.visible = false); claw.visible = true; u.arms.forEach((a, i) => a.rotation.set(-0.12, 0, i ? 0.08 : -0.08)); claw.position.set(1.32, 4.5, -2.08); claw.rotation.set(-0.12, 0.1, 0.1 + 0.05 * Math.sin(t * 6)); }
const penAt = (h, x, y, t, amp = 0.16) => { h.visible = true; h.position.set(PAP.x - x + amp * Math.sin(t * 23), PAP.y + 0.03, PAP.z + y + amp * 0.7 * Math.sin(t * 31)); }; // x,y in paper space (right/up)
const fr = (t, a, b) => clamp((t - a) / (b - a));
const seqAt = (s, u) => s[Math.round(clamp(u) * seqN)];
function pose(t) {
  man.visible = pup.visible = claw.visible = hJ.visible = hE.visible = pcl.visible = mHand.visible = eraserH.visible = false; dust.forEach(m => m.visible = false);
  paper.position.copy(PAP); paper.rotation.set(0, Math.PI, 0); paper.visible = true;
  hE.scale.setScalar(1); eli.visible = junie.visible = true; const u = eli.userData, j = junie.userData; pm.material = D.blank;
  // Junie: asleep in bed unless a scene needs her
  K.resetPose(junie); junie.scale.setScalar(JS); junie.position.set(6.6, 2.75, -4.35); junie.rotation.set(-Math.PI / 2, 0, 0); j.body.position.y = 2 + 0.03 * Math.sin(t * 2.4); setFace(junie, 'sleepy');
  const jDesk = () => { K.resetPose(junie); junie.scale.setScalar(JS); junie.position.set(0, 1.0, -2.6); junie.rotation.set(0, 0, 0); K.sit(junie); j.arms[0].rotation.set(-1.1, 0, 0.2); j.arms[1].rotation.set(-1.15 + 0.08 * Math.sin(t * 20), 0, -0.25); j.headP.rotation.x = 0.35; setFace(junie, 'smile'); };
  const farEli = () => { K.resetPose(eli); eli.position.set(-6.6, 1.0, -0.3); };
  const manClear = () => placeMan(-6.6, 0, 4.4, Math.PI / 2 - 0.55);
  if (t < TL.l02) { hook(t, ease(t / 1.0)); pm.material = D.man; }
  else if (t < TL.l03) { sitEli(t); setFace(eli, 'side'); pm.material = D.man; K.resetPose(junie); junie.scale.setScalar(JS); junie.position.set(0, 0.9, 3.2); junie.rotation.set(0, 0, 0); setFace(junie, 'happy'); j.arms[0].rotation.set(-1.5, 0, 0.28); j.arms[1].rotation.set(-1.5, 0, -0.28); j.headP.rotation.z = 0.12 * Math.sin(t * 5); j.body.position.y = 2 + 0.06 * Math.abs(Math.sin(t * 7)); paper.position.set(0, 2.6, 4.95); paper.rotation.set(Math.PI / 2, 0, 0); paper.position.y += 0.05 * Math.abs(Math.sin(t * 7)); eli.visible = false; }
  else if (t < TL.l05) { jDesk(); eli.visible = false; const k = fr(t, TL.l03, TL.l04); pm.material = seqAt(D.draw, k); if (t < TL.l04) { penAt(hJ, 0.1 * Math.sin(t * 3), 0.7 - 1.3 * k, t); } if (t >= TL.l04) { pm.material = D.puppy; setFace(junie, 'happy'); } }
  else if (t < TL.l07) { eli.visible = true; jDesk(); junie.position.x = 1.75; junie.position.z = -2.9; pm.material = D.puppy; sitEli(t); eli.position.x = -1.6; if (t >= TL.l06) { const h = Math.abs(Math.sin((t - TL.l06) * 9)); pup.visible = true; pup.position.set(0, 3.03 + 0.55 * h, 0.1); pup.rotation.set(0, 0.3 * Math.sin(t * 5), 0); pup.scale.setScalar(0.7 * elastic((t - TL.l06 + 0.08) / 0.4)); pup.userData.t.rotation.z = 0.7 * Math.sin(t * 34); pup.userData.h.rotation.z = 0.16 * Math.sin(t * 8); K.armsUp(eli, t); K.armsUp(junie, t); setFace(eli, 'laugh'); setFace(junie, 'laugh'); } else { eli.visible = junie.visible = false; } }
  else if (t < TL.l08) { eli.visible = false; const k = fr(t, TL.l07, TL.l08); pm.material = k < 0.62 ? seqAt(D.draw, 0.4 + k) : D.man; junie.visible = false; if (k < 0.62) penAt(hJ, 0.3, 0.3 - k, t); }
  else if (t < TL.l11) { farEli(); eli.visible = false; pm.material = D.man; manClear(); const k = easeOut(fr(t, TL.l08, TL.l08 + 0.55)); MU.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.35 * k, 0, s * (0.15 + 1.0 * k)); MU.fore[i].rotation.set(-0.5 * k, 0, -s * 0.55 * k); }); MU.head.rotation.z = 0.28 * ease(fr(t, TL.l09, TL.l10)); MU.smile.visible = t >= TL.l09 + 0.03; if (t >= TL.l10) MU.head.rotation.set(0.1, 0, 0.28 - 0.4 * ease(fr(t, TL.l10, TL.l11))); }
  else if (t < TL.l16) { sitEli(t); eraserH.visible = t < TL.l12; const k = fr(t, TL.l11, TL.l11 + 0.3); pm.material = D.man; setFace(eli, 'brave');
    if (t < TL.l12) { u.arms[1].rotation.set(-1.0 - 1.35 * easeOut(k), 0, 0.12); u.headP.rotation.y = -0.1; }
    const erase = (id, s, x, y, ax, ay) => { const v = fr(t, TL[id], id === 'l12' ? E1 : id === 'l13' ? E2 : E3); pm.material = seqAt(s, v); penAt(hE, x, y, t, 0); hE.position.x += ax * Math.sin(t * 26); hE.position.z += ay * Math.sin(t * 26 + 0.6); eli.visible = false; };
    if (t >= TL.l12 && t < E1) { const v = fr(t, TL.l12, E1); erase('l12', D.arms, v < 0.5 ? 0.45 : -0.45, -0.1, 0.12, 0.45); }
    else if (t >= TL.l13 && t < E2) erase('l13', D.legs, 0, -0.65, 0.3, 0.25);
    else if (t >= TL.l14 && t < E3) { const v = fr(t, TL.l14, E3); erase('l14', D.smile, 0.3 - 0.5 * v, 0.5, 0.07, 0.07); hE.scale.setScalar(0.6); }
    else if (t >= TL.l12 && t < TL.l15) { eli.visible = false; manClear(); MU.arms.forEach(a => a.visible = false); if (t < TL.l13) { MU.head.rotation.x = 0.35; const c = [V(-6.4, 5, 5.8), V(-6.4, 3, 6.2), V(-6.4, 5, 2.8), V(-6.4, 3, 2.6)]; puff(t, E1, c, 1); }
      else if (t < TL.l14) { MU.legs.visible = false; man.position.y = -2.6 * ease((t - E2) / 0.22); puff(t, E2, [V(-6.4, 1.5, 4.0), V(-6.4, 1, 4.8)], 2); MU.body.rotation.z = 0.1 * Math.sin(t * 30) * Math.exp(-(t - E2) * 5); }
      else { MU.legs.visible = false; man.position.y = -2.6; MU.smile.visible = false; puff(t, E3, [V(-5.7, 5.0, 4.0)], 3); MU.head.rotation.z = 0.2 * Math.sin((t - E3) * 14); } }
    else if (t >= TL.l15) { pm.material = D.gone; setFace(eli, 'smug'); u.arms[0].rotation.set(-1.2, 0, 0.5); u.arms[1].rotation.set(-1.2, 0, -0.5); u.headP.rotation.x = -0.12 * ease(fr(t, TL.l15, TL.l15 + 0.25)); } }
  else if (t < TL.l17) { pm.material = D.gone; sitEli(t); setFace(eli, 'smile'); const k = W_('l16', 1); eli.position.x = -1.4; jDesk(); junie.position.set(1.3, 1.0, -2.7); setFace(junie, t < k ? 'smile' : 'grin'); j.headP.rotation.set(0, 0, 0.12 * Math.sin(t * 5)); if (t > k) { j.arms[1].rotation.set(-1.62, 0, 0.05); setFace(eli, 'worried'); u.headP.rotation.y = 0.6; } u.arms.forEach(a => a.rotation.x = -0.45); }
  else if (t < TL.l23) { // Eli has gone to bed: sitting on the edge, listening
    K.resetPose(eli); eli.position.set(-4.9, 0.55, -4.6); eli.rotation.set(0, Math.PI / 2 - 0.45, 0); K.sit(eli); u.arms[0].rotation.set(-0.55, 0, 0.05); u.arms[1].rotation.set(-0.55, 0, -0.05); setFace(eli, t < W_('l17', 3) ? 'worried' : 'side'); u.body.position.x = t > TL.l18 ? 0.012 * Math.sin(t * 48) : 0; u.headP.rotation.y = 0.35 * ease(fr(t, W_('l17', 2), W_('l17', 3))); if (t >= TL.l20) { setFace(eli, 'terror'); u.headP.rotation.y = 0.35 - 0.25 * ease(fr(t, TL.l20, TL.l21)); }
    pm.material = D.back[0];
    if (t < TL.l20) { pcl.visible = true; pcl.position.set(0.25 + 0.3 * Math.sin(t * 19), PAP.y + 0.03, -0.4 + 0.22 * Math.sin(t * 27)); pcl.rotation.set(0.35 + 0.1 * Math.sin(t * 27), 0, -0.3 + 0.12 * Math.sin(t * 19)); pm.material = seqAt(D.draw, 0.3 + 0.5 * fr(t, TL.l17, TL.l19)); }
    else { placeMan(0.3, -1.3, 3.05, Math.PI); MU.body.rotation.x = 0.22; MU.head.rotation.set(0.45, 0, 0.1 * Math.sin(t * 3)); MU.arms[0].rotation.set(-0.9, 0, 0.1); MU.fore[0].rotation.set(-0.5, 0, 0); MU.arms[1].rotation.set(-0.7 + 0.05 * Math.sin(t * 24), 0, -0.1); MU.fore[1].rotation.set(-0.8, 0, 0); MU.smile.visible = false;
      if (t >= TL.l22) { const k = fr(t, TL.l22, SN - 0.12); pm.material = seqAt(D.back, k); if (t < SN) { mHand.visible = pcl.visible = true; const X = -0.23 + 0.46 * k, Yv = 0.72 - 0.13 * Math.sin(k * 3.14); pcl.position.set(PAP.x - X, PAP.y + 0.03, PAP.z - Yv * 0.55 + 0.03 * Math.sin(t * 40)); pcl.position.z = PAP.z + (Yv * PS / 2 - 0.0) * 0.9; pcl.rotation.set(0.45, 0, -0.25); mHand.position.copy(pcl.position).add(V(-0.1, 1.45, 0.75)); mHand.rotation.set(0.5, 0, 0); man.visible = false; } else { MU.smile.visible = true; MU.head.rotation.set(-0.1, 0, 0.35); man.rotation.y = 0; man.position.set(0.3, -1.6, 1.6); MU.body.rotation.x = 0.2; } } } }
  else { sitEli(t); setFace(eli, 'down'); u.headP.rotation.x = 0.18; u.body.position.x = 0.01 * Math.sin(t * 50); pm.material = t < TL.l24 + 0.1 ? D.blank : t < TL.l25 + 0.1 ? D.r1 : t < W_('l26', 2) - 0.05 ? D.r2 : t < TL.l27 ? D.r3 : D.r4; if (t >= LK) hook(t, -0.35 + 0.35 * ease(fr(t, LK, DUR))); }
  // boiling pencil lines
  const v = Math.floor(t * 9) % 3; for (const b of boil) b.forEach((m, i) => m.visible = i === v); MU.smile.material = smileM[v];
  const mdn = t >= W_('l04', 1) || t < TL.l03; R.cf[0].visible = !mdn; R.cf[1].visible = mdn;
}

// ================= shots =================
const S_ = []; const shot = (t0, t1, fn, fov = 40, o = {}) => S_.push({ t0, t1, fn, fov, ...o });
const L = (a, b, u) => a.clone().lerp(b, u); const f = (o, x, y, z) => o.clone().add(V(x, y, z));
const HK = u => [L(f(EF, 0.35, 0.3, 5.7), f(EF, 0.42, 0.3, 4.9), easeOut(u)), f(EF, 0.5, 0.24, 0)];
const top = (y, x = 0, z = 0) => [V(PAP.x + x, PAP.y + y, PAP.z + z - 0.01), V(PAP.x + x, PAP.y, PAP.z + z)], TP = { up: V(0, 0, 1), dy: 150 };
const MF = V(-6.6, 7.85, 4.4), MD = V(Math.sin(Math.PI / 2 - 0.55), 0, Math.cos(Math.PI / 2 - 0.55)); const mf = (d, y = 0, s = 0) => MF.clone().addScaledVector(MD, d).add(V(-MD.z * s, y, MD.x * s));
// 1: cold open
shot(0, TL.l02, HK, 38);
shot(TL.l02, W_('l02', 3), u => [L(V(0.5, 4.3, 11.2), V(0.3, 4.3, 10.4), u), V(0, 3.75, 4.2)], 42);
shot(W_('l02', 3), TL.l03, u => [L(V(0.1, 2.8, 9.6), V(0, 2.75, 8.7), easeOut(u)), V(0, 2.65, 4.95)], 42);
// 2: the rule
shot(TL.l03, cut('l03', 'l04', 0.42), u => [L(V(-6.5, 7.6, 7.5), V(-4.5, 6.8, 7), u), V(0.4, 3.6, -2)], 46);
shot(cut('l03', 'l04', 0.42), TL.l04, u => [L(V(0.9, 4.1, 2.9), V(0.7, 4.3, 2.4), u), V(0.05, 3.7, -1.4)], 46);
shot(TL.l04, W_('l04', 2), u => [L(V(0.4, 6.4, 3.8), V(1.4, 6.5, 3.6), u), V(9.6, 6.6, 3.4)], 44);
shot(W_('l04', 2), TL.l05, u => [L(V(-2.4, 5.6, 3.6), V(-1.9, 5.2, 3.2), u), V(0.1, 3.7, -1.2)], 46);
// 3: the puppy
shot(TL.l05, TL.l06, u => top(lerp(4.6, 3.9, u)), 40, TP);
shot(TL.l06, TL.l07, u => [L(V(0.5, 5.6, 9.2), V(0.2, 5.5, 8.4), u), V(0, 4.7, -1.2)], 46);
// 4: the man
shot(TL.l07, cut('l07', 'l08', 0.62), u => top(lerp(4.4, 4.0, u), 0, 0.1), 40, TP);
shot(cut('l07', 'l08', 0.62), TL.l08, u => top(lerp(4.2, 3.2, easeOut(u)), 0, 0.2), 40, TP);
shot(TL.l08, TL.l09, u => [L(V(4.6, 2.4, 9.2), V(3.6, 2.4, 8.6), u), V(-6.4, 4.9, 4.4)], 46);
shot(TL.l09, TL.l10, u => [L(mf(5.2, -0.2), mf(3.9, -0.2), easeOut(u)), mf(0, -0.1)], 40);
shot(TL.l10, TL.l11, u => [L(mf(2.9, 0.25), mf(2.3, 0.3), u), mf(0, 0.12)], 40);
// 5: the eraser
shot(TL.l11, TL.l12, u => [L(f(EF, -0.7, 0.2, 5.0), f(EF, -0.5, 0.2, 4.4), u), f(EF, 0.35, 0.35, 0)], 42);
shot(TL.l12, E1, u => top(lerp(4.1, 3.8, u), 0, -0.1), 40, TP); shot(E1, TL.l13, u => [L(mf(9.5, -1.6), mf(9.0, -1.8), u), mf(0, -2.7)], 46);
shot(TL.l13, E2, u => top(lerp(3.7, 3.4, u), 0, -0.35), 40, TP); shot(E2, TL.l14, u => [L(mf(8.6, -3.6, 1), mf(8.2, -3.8, 1), u), mf(0, -4.2)], 46);
shot(TL.l14, E3, u => top(lerp(2.9, 2.5, u), 0, 0.6), 40, TP); shot(E3, TL.l15, u => [L(mf(3.9, -2.5), mf(3.4, -2.5), u), mf(0, -2.6)], 42);
shot(TL.l15, TL.l16, u => [L(f(EF, 0.7, 0.3, 4.8), f(EF, 0.5, 0.25, 4.4), u), f(EF, 0, 0.05, 0)], 40);
// 6: follow
shot(TL.l16, W_('l16', 3), u => [L(V(0.4, 5.2, 5.2), V(0.2, 5.1, 4.8), u), V(0, 4.5, -2)], 44);
shot(W_('l16', 3), TL.l17, u => [L(V(1.7, 4.7, 3.6), V(1.6, 4.65, 2.7), easeOut(u)), V(1.35, 4.8, -2)], 46);
// 7: scratching
const BF = V(-4.35, 5.2, -4.35);
shot(TL.l17, W_('l17', 3), u => [L(V(-0.6, 5.7, -1.6), V(-0.9, 5.6, -1.8), u), f(BF, 0, 0, 0)], 42);
shot(W_('l17', 3), TL.l18, u => [L(V(-1.9, 5.5, -2.9), V(-2.2, 5.45, -3.0), u), BF], 42);
shot(TL.l18, TL.l19, u => [L(V(-2.7, 4.5, 2.6), V(-2.2, 4.3, 2.2), u), V(0.1, 3.5, -0.2)], 38);
shot(TL.l19, TL.l20, u => [L(V(3.4, 6.6, -3.3), V(3.8, 6.2, -4.0), u), V(6.5, 3.0, -7.2)], 42);
shot(TL.l20, TL.l21, u => [L(V(-1.5, 5.4, -3.0), V(-2.1, 5.35, -3.3), easeOut(u)), BF], 42);
shot(TL.l21, TL.l22, u => [L(V(-5.6, 5.8, -5.6), V(-5.0, 5.7, -5.2), u), V(0.4, 4.7, 2.2)], 44, { noEli: 1 });
shot(TL.l22, SN, u => top(lerp(2.9, 2.3, u), 0, 0.68), 40, TP);
shot(SN, TL.l23, u => [L(V(0.1, 5.9, 8.4), V(0.05, 5.9, 7.2), easeOut(u)), V(0.0, 6.0, 2.0)], 42);
// 8: the paper
shot(TL.l23, TL.l24, u => [L(f(EF, -0.9, 0.5, 4.6), f(EF, -0.7, 0.4, 4.1), u), f(EF, 0, -0.35, 0)], 42);
shot(TL.l24, TL.l25, u => top(lerp(4.7, 4.3, u)), 40, TP);
shot(TL.l25, TL.l26, u => top(lerp(3.2, 2.9, u), 0.62, -0.28), 40, TP);
shot(TL.l26, TL.l27, u => top(lerp(3.4, 2.3, easeOut(u)), 0, -0.1), 40, TP);
shot(TL.l27, LK, u => top(lerp(2.6, 2.2, u), -0.18, 0.05), 40, TP);
shot(LK, DUR + 1, u => HK(0), 38);

// ================= captions + follow card =================
const CAPS = [], VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), s = VOW[id]; if (s.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: id === 'l01' && !i ? 0 : t0 + s[i], t1: t0 + (i + 1 < ws.length ? s[i + 1] : s[i + 1] + 0.12), w })); };
Object.entries({ l01: 'The man behind me?', l02: 'My little sister DREW him.', l03: 'In this town, everything a little kid draws', l04: 'comes ALIVE at midnight.', l05: 'Last week, she drew a puppy.', l06: 'We got a puppy!', l07: 'Tonight, she drew a man.', l08: 'Long arms.', l09: 'Huge smile.', l10: 'NO eyes.', l11: 'So I grab the eraser.', l12: 'I erase his arms.', l13: 'I erase his legs.', l14: 'I erase his SMILE.', l15: 'Done.', l16: 'Follow, before she draws YOU.', l17: 'Then I hear scratching.', l18: 'A pencil.', l19: "But my sister's asleep.", l20: "So who's drawing?", l21: 'He is.', l22: "He's drawing himself BACK.", l23: 'I look down at the paper.', l24: 'It shows my room.', l25: 'It shows my bed.', l26: 'It shows ME.', l27: 'And it shows,' }).forEach(([a, b]) => say(a, b));
const cardEl = document.createElement('div');
cardEl.style.cssText = 'position:absolute;left:0;right:0;top:230px;display:none;flex-direction:column;align-items:center;text-align:center;font-family:CapFont,sans-serif;font-weight:700';
cardEl.innerHTML = '<div id="e1" style="font-size:84px;line-height:1.05;color:#fff;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.85)">new town every day</div><div id="e2" style="margin-top:26px;padding:12px 46px;border-radius:24px;background:#e62117;font-size:70px;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;border:6px solid #000">follow</div>';
wrap.appendChild(cardEl);
function setCaption(t) { const c = CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0]; if (!c) { capEl.textContent = ''; return; } K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px'; }
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(4,2,14,.6) 100%)'; wrap.insertBefore(vig, capEl);

// ================= render =================
window.renderAt = (t) => {
  pose(t);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)); const [pos, tgt] = sh.fn(u);
  if (sh.noEli) eli.visible = false;
  let m = t < TL.l02 ? 0.62 : t < TL.l07 ? 1.15 : t < TL.l11 ? 0.6 : t < TL.l17 ? 0.9 : t < TL.l23 ? 0.55 : t < LK ? 0.7 : 0.62;
  for (const b of [TL.l08, SN, LK]) { const d = t - b; if (d >= 0 && d < 0.3) m *= Math.sin(d * 60) > 0.2 ? 0.45 : 1; }
  hemi.intensity = 1.5 * m; sun.intensity = 1.1 * m; lamp.intensity = 22 * m; rim.intensity = 26;
  const gl = t >= W_('l04', 1) && t < TL.l05 ? 1 : t >= TL.l06 && t < TL.l07 ? 0.5 : 0; magic.intensity = 10 * gl * (0.8 + 0.2 * Math.sin(t * 30)); for (const k of ['puppy']) D[k].emissiveIntensity = 0.12 + 0.25 * (t < TL.l05 ? gl : 0);
  const lt = t - sh.t0, bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.04 : 0) * bounce);
  const dist = pos.distanceTo(tgt); camera.up.copy(sh.up || V(0, 1, 0)); camera.position.copy(pos);
  if (!sh.up) { const w = Math.min(0.03, dist * 0.006); camera.position.x += Math.sin(t * 1.7) * w; camera.position.y += Math.sin(t * 2.3) * w; }
  let shake = 0; for (const e of EVENTS) { const d = t - e.t; if (e.type === 'sting' && d >= 0 && d < 0.25) shake += (0.25 - d) * 0.6; }
  camera.position.x += Math.sin(t * 90) * shake * 0.035 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.035 * dist;
  camera.near = clamp(dist * 0.02, 0.01, 0.3); camera.setViewOffset(K.W, K.H, 0, sh.dy ?? 130, K.W, K.H); camera.lookAt(tgt);
  key.position.copy(pos).add(V(-0.25 * dist, 0.35 * dist, 0)); key.intensity = (0.5 + 0.7 * m) * dist * (sh.up ? 0.55 : 1);
  const ext = clamp(dist * 1.3, 8, 18); Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 200 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(-10, 40, 24));
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.07 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t);
  const card = t >= TL.l16 && t < TL.l17; cardEl.style.display = card ? 'flex' : 'none';
  if (card) { const dt = t - TL.l16; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.2 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.2) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

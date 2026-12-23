// ep10 — "If the seatbelt light turns on for an EMPTY seat, buckle it. And never look back." (scary, night drive). Owner's own voice.
// Set: a car driving along +z at night (the street scrolls past), the pizza place's parking lot, phone + dashboard screens.
// Driver sits on the car's left = +x. Everything in the car (cast included) is a child of `car`.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;
const J = async f => (await fetch('/episodes/ep10/voice/' + f)).json();
const TL = await J('timeline.json'), VOW = await J('vow.json');
for (const k in TL) TL[k] = Math.max(0, +(TL[k] - 0.12).toFixed(3)); // voice starts on frame 1
const W_ = (id, i) => TL[id] + VOW[id][i];
const mid = (a, b, k = 0.5) => lerp(TL[a], TL[b], k);
const LINE_END = TL.l28 + VOW.l28[VOW.l28.length - 1];
const DUR = +(LINE_END + 0.1).toFixed(2);
const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap, { skyTop: '#0a1230', skyMid: '#1c2b55', skyLow: '#3b4a78', fog: 0x1d2a4c, exposure: 1.2 });
await K.styleCaption(capEl);
const EVENTS = [];
scene.fog.near = 50; scene.fog.far = 230;

// ================= faces =================
function faceMat(draw) { const tex = canvasTex(256, 256, g => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
const eyes = (g, rx, ry, pr, dx = 0, dy = 0) => { for (const x of [94, 162]) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 104, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1a3a3c'; g.beginPath(); g.arc(x + dx, 104 + dy, pr, 0, 7); g.fill();
  g.strokeStyle = '#1c1c1c'; g.lineWidth = 5; const s = x < 128 ? -1 : 1; g.beginPath(); g.moveTo(x + s * rx * 0.8, 104 - ry * 0.7); g.lineTo(x + s * (rx + 9), 104 - ry - 3); g.stroke(); } };
const brows = (g, inner, outer) => { g.strokeStyle = '#1f5a5a'; g.lineWidth = 8; g.beginPath(); g.moveTo(72, outer); g.lineTo(110, inner); g.moveTo(184, outer); g.lineTo(146, inner); g.stroke(); g.strokeStyle = '#1c1c1c'; };
const wob = g => { g.lineWidth = 6; g.beginPath(); g.moveTo(100, 176); g.lineTo(112, 168); g.lineTo(124, 177); g.lineTo(136, 168); g.lineTo(150, 176); g.stroke(); };
const FX = {
  terror: faceMat(g => { eyes(g, 22, 25, 6); brows(g, 56, 72); g.fillStyle = '#3a0f14'; g.beginPath(); g.ellipse(128, 178, 21, 23, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(114, 158, 28, 7); }),
  side: faceMat(g => { eyes(g, 21, 22, 7, -11, 0); brows(g, 58, 74); wob(g); }),
  tremble: faceMat(g => { eyes(g, 21, 23, 6); brows(g, 58, 76); wob(g); }),
  down: faceMat(g => { eyes(g, 20, 20, 7, -7, 9); brows(g, 64, 72); g.lineWidth = 6; g.beginPath(); g.moveTo(112, 172); g.lineTo(146, 172); g.stroke(); }),
  calm: faceMat(g => { eyes(g, 16, 18, 8); brows(g, 72, 74); g.lineWidth = 6; g.beginPath(); g.moveTo(110, 168); g.quadraticCurveTo(128, 178, 146, 168); g.stroke(); }),
  phew: faceMat(g => { g.lineWidth = 7; for (const x of [94, 162]) { g.beginPath(); g.arc(x, 98, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } brows(g, 66, 78); g.lineWidth = 6; g.beginPath(); g.ellipse(128, 172, 10, 8, 0, 0, 7); g.stroke(); }),
  // the passengers: huge round staring eyes, pin pupils, a grin that is far too wide
  pale: faceMat(g => { for (const x of [92, 164]) { const gr = g.createRadialGradient(x, 98, 14, x, 98, 42); gr.addColorStop(0, 'rgba(20,8,24,.95)'); gr.addColorStop(1, 'rgba(20,8,24,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, 98, 42, 0, 7); g.fill(); g.fillStyle = '#fffef2'; g.beginPath(); g.arc(x, 98, 23, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, 99, 4.5, 0, 7); g.fill(); }
    g.fillStyle = '#120409'; g.beginPath(); g.moveTo(40, 138); g.quadraticCurveTo(128, 176, 216, 138); g.quadraticCurveTo(196, 226, 128, 230); g.quadraticCurveTo(60, 226, 40, 138); g.fill(); g.save(); g.clip();
    g.fillStyle = '#f3efd8'; for (let i = 0; i < 13; i++) { const x = 44 + i * 13.5, y = 142 + 19 * Math.sin(Math.PI * i / 12); g.beginPath(); g.moveTo(x - 1, y - 14); g.lineTo(x + 12, y - 14); g.lineTo(x + 9, y + 17); g.lineTo(x + 2, y + 17); g.fill(); const y2 = 172 + 56 * Math.sin(Math.PI * i / 12); g.beginPath(); g.moveTo(x, y2 + 16); g.lineTo(x + 12, y2 + 16); g.lineTo(x + 9, y2 - 15); g.lineTo(x + 3, y2 - 15); g.fill(); } g.restore(); }),
};
const setFace = (a, e) => { if (FX[e]) a.userData.face.material = FX[e]; else K.face(a, e); };

// ================= cast =================
const teal = new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1f9a98'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 170; i++) { g.strokeStyle = r() > 0.5 ? '#46c7c0' : '#12696b'; g.lineWidth = 1.5; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 8, h); g.stroke(); } }) });
const bob = ({ headP, body }) => { const add = (w, h, d, x, y, z, m = teal, r = 0.12) => { const o = rbox(w, h, d, m, r); o.position.set(x, y, z); headP.add(o); return o; };
  add(1.4, 0.4, 1.4, 0, 1.24, -0.02, teal, 0.17); add(1.4, 1.25, 0.34, 0, 0.72, -0.57); for (const s of [-1, 1]) { add(0.24, 1.15, 0.95, s * 0.69, 0.72, -0.14); }
  const f = add(1.26, 0.26, 0.28, 0, 1.14, 0.55); f.rotation.x = -0.12;
  for (const s of [-1, 1]) { const e = mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 20), mat('#e8c04a', { metalness: 0.7, roughness: 0.3 })); e.position.set(s * 0.66, 0.1, 0.36); e.rotation.y = s * 0.7; headP.add(e); }
  const tag = mesh(new THREE.PlaneGeometry(0.62, 0.26), new THREE.MeshStandardMaterial({ map: canvasTex(248, 104, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3261e'; g.fillRect(0, 0, w, 24); g.fillStyle = '#222'; g.font = '700 64px CapFont'; g.textAlign = 'center'; g.fillText('TESS', w / 2, 86); }) }), false); tag.position.set(-0.5, 1.45, 0.52); body.add(tag); };
const TESS = { skin: K.SKINS.beige, shirt: { type: 'polo', color: '#e2a52a', color2: '#b3261e', emblem: false }, pants: { color: '#23262d' }, shoes: '#f4f4f4', hair: null, extra: bob };
const car = new THREE.Group(); scene.add(car);
const tess = K.makeR6(TESS), pA = K.makeR6({ skin: '#cdd6d8', shirt: { type: 'tee', color: '#5a1a22', long: true }, pants: { color: '#2a1014' }, shoes: '#111', hair: { type: 'long', color: '#08080a' } }),
  pB = K.makeR6({ skin: '#d3dadb', shirt: { type: 'blazer', color: '#17181d', tie: '#070708' }, pants: { color: '#121216' }, shoes: '#050505', hair: null });
car.add(tess, pA, pB); setFace(pA, 'pale'); setFace(pB, 'pale');
{ const d = mesh(new THREE.SphereGeometry(0.63, 28, 16), mat('#d3dadb', { roughness: 0.6 })); d.scale.y = 0.42; d.position.y = 1.2; pB.userData.headP.add(d); }

// ================= the car =================
const G = {}; const part = (g, w, h, d, x, y, z, m, r) => { const o = r ? rbox(w, h, d, typeof m === 'object' ? m : mat(m), r) : box(w, h, d, typeof m === 'object' ? m : mat(m)); o.position.set(x, y, z); (G[g] ||= (() => { const q = new THREE.Group(); car.add(q); return q; })()).add(o); return o; };
const paint = mat('#8e2f3a', { roughness: 0.32, metalness: 0.25 }), dark = mat('#2b2d35', { roughness: 0.8 }), seatM = mat('#6c5a4c', { roughness: 0.85 }), seatT = mat('#8a7562', { roughness: 0.85 }), chrome = mat('#c9ced6', { metalness: 0.8, roughness: 0.25 }), blk = mat('#121318', { roughness: 0.6 }), trimM = mat('#4b4a50', { roughness: 0.9 });
const glass = new THREE.MeshStandardMaterial({ color: 0x9cc4dc, transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false });
part('floor', 8.4, 0.3, 11, 0, 1.05, -1.6, '#26262b');
for (const [g, s] of [['L', 1], ['R', -1]]) {
  part(g, 0.35, 2.7, 11.6, s * 4.32, 2.6, -1.6, paint); part(g, 0.1, 2.3, 11.2, s * 4.1, 2.75, -1.6, trimM);
  for (const z of [0.0, -4.0]) { part(g, 0.35, 0.16, 1.1, s * 4.0, 3.6, z + 0.6, seatT, 0.05); part(g, 0.12, 0.14, 0.7, s * 4.53, 3.5, z - 0.3, chrome); }
  const a = part(g, 0.24, 3.3, 0.3, s * 4.12, 5.3, 2.35, paint); a.rotation.x = -0.6; part(g, 0.24, 2.9, 0.5, s * 4.15, 5.35, -1.35, paint); const c = part(g, 0.24, 3.2, 0.5, s * 4.12, 5.3, -6.2, paint); c.rotation.x = 0.5;
  const w = part(g, 0.05, 2.6, 7.6, s * 4.2, 5.3, -2.0, glass); w.castShadow = false;
  part(g, 0.7, 0.55, 0.4, s * 4.85, 4.3, 2.6, paint, 0.1);
  for (const z of [6, -6.6]) { const t = mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.8, 24), blk); t.rotation.z = Math.PI / 2; t.position.set(s * 4.1, 1.25, z); G[g].add(t); const h = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.86, 12), chrome); h.rotation.z = Math.PI / 2; h.position.copy(t.position); G[g].add(h); }
}
part('roof', 8.5, 0.24, 6.9, 0, 6.85, -1.95, paint, 0.1); part('roof', 8.0, 0.06, 6.5, 0, 6.7, -1.95, '#8d8678');
part('front', 8.9, 2.2, 5.0, 0, 2.75, 6.6, paint, 0.25); part('front', 9.0, 0.6, 0.5, 0, 1.7, 9.2, chrome, 0.1);
part('front', 8.2, 1.7, 1.5, 0, 3.2, 3.35, dark, 0.2); part('front', 8.3, 0.25, 1.7, 0, 4.05, 3.35, '#3a3c46', 0.1);
const hood = part('front', 3.0, 0.5, 0.9, 2, 4.25, 2.9, dark, 0.15);
const headM = new THREE.MeshBasicMaterial({ color: 0xfff3cf }), tailM = new THREE.MeshBasicMaterial({ color: 0xff2a20 }), hazM = new THREE.MeshBasicMaterial({ color: 0xffa21f });
for (const s of [-1, 1]) { part('front', 1.7, 0.75, 0.2, s * 3.2, 3.0, 9.1, headM, 0.05).castShadow = false; part('rear', 1.7, 0.7, 0.2, s * 3.3, 3.2, -9.55, tailM, 0.05); part('front', 0.5, 0.4, 0.2, s * 4.2, 2.3, 9.12, hazM); part('rear', 0.6, 0.45, 0.2, s * 3.3, 2.5, -9.55, hazM); }
part('front', 3.2, 0.7, 0.15, 0, 2.8, 9.12, blk);
part('rear', 8.9, 2.6, 2.6, 0, 2.7, -8.2, paint, 0.25); part('rear', 8.2, 0.3, 1.6, 0, 4.0, -6.5, dark); part('rear', 9.0, 0.6, 0.5, 0, 1.7, -9.6, chrome, 0.1);
{ const p = part('rear', 1.8, 0.6, 0.1, 0, 2.7, -9.56, '#eee'); }
// seats
const seatF = (x, g) => { part(g, 2.8, 0.7, 2.6, x, 1.75, 0.35, seatM, 0.2); part(g, 2.7, 3.0, 0.6, x, 3.35, -0.95, seatM, 0.22); part(g, 2.0, 2.4, 0.1, x, 3.4, -0.68, seatT, 0.04); part(g, 1.5, 0.95, 0.45, x, 5.35, -1.02, seatM, 0.18); for (const s of [-0.4, 0.4]) part(g, 0.08, 0.5, 0.08, x + s, 4.95, -1.0, chrome); };
seatF(2, 'seatL'); seatF(-2, 'seatR');
part('bench', 8.0, 0.8, 2.8, 0, 1.7, -4.0, seatM, 0.2); part('bench', 8.0, 3.2, 0.6, 0, 3.3, -5.5, seatM, 0.22);
for (const x of [-2, 2]) { part('bench', 3.2, 0.1, 2.3, x, 2.12, -3.9, seatT, 0.04); part('bench', 3.2, 2.5, 0.1, x, 3.4, -5.18, seatT, 0.04); part('bench', 1.6, 0.8, 0.4, x, 5.2, -5.6, seatM, 0.16); }
part('cons', 1.0, 1.1, 3.4, 0, 1.8, 0.6, dark, 0.15); { const k = part('cons', 0.14, 0.9, 0.14, 0, 2.7, 1.2, chrome); const b = mesh(new THREE.SphereGeometry(0.2, 14, 10), blk); b.position.set(0, 3.2, 1.2); G.cons.add(b); }
// steering wheel
const wheel = new THREE.Group(); { const t = mesh(new THREE.TorusGeometry(0.92, 0.11, 12, 40), blk); wheel.add(t); for (const a of [0, 2.1, 4.2]) { const s = rbox(0.16, 0.9, 0.08, dark, 0.03); s.position.set(Math.sin(a + Math.PI) * 0.45, Math.cos(a + Math.PI) * 0.45, 0); s.rotation.z = -(a + Math.PI); wheel.add(s); } const h = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 20), dark); h.rotation.x = Math.PI / 2; wheel.add(h); }
const wheelP = new THREE.Group(); wheelP.position.set(2, 3.75, 2.05); wheelP.rotation.x = 0.42; wheelP.add(wheel); car.add(wheelP);
// ---- screens
const seatIcon = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.arc(0, -46, 19, 0, 7); g.fill(); g.beginPath(); g.moveTo(-34, 56); g.quadraticCurveTo(-42, -18, 0, -20); g.quadraticCurveTo(42, -18, 34, 56); g.closePath(); g.fill(); g.strokeStyle = '#0a0b10'; g.lineWidth = 11; g.beginPath(); g.moveTo(26, -22); g.lineTo(-34, 44); g.stroke(); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(-42, 62); g.lineTo(42, 62); g.stroke(); g.restore(); };
const clusterTex = on => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#0a0b10'; g.fillRect(0, 0, w, h);
  for (const [x, lab] of [[150, 'mph'], [874, 'rpm']]) { g.strokeStyle = '#5fd6e6'; g.lineWidth = 10; g.beginPath(); g.arc(x, 260, 128, 0.75 * Math.PI, 2.25 * Math.PI); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#dff8ff'; for (let i = 0; i <= 8; i++) { const a = (0.75 + i * 0.1875) * Math.PI; g.beginPath(); g.moveTo(x + 104 * Math.cos(a), 260 + 104 * Math.sin(a)); g.lineTo(x + 122 * Math.cos(a), 260 + 122 * Math.sin(a)); g.stroke(); } g.strokeStyle = '#ff6a3c'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 260); g.lineTo(x - 70, 220); g.stroke(); g.fillStyle = '#dff8ff'; g.font = '700 40px CapFont'; g.textAlign = 'center'; g.fillText(lab, x, 356); }
  if (on) { const gr = g.createRadialGradient(512, 220, 20, 512, 220, 260); gr.addColorStop(0, 'rgba(255,30,20,.6)'); gr.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gr; g.fillRect(200, 0, 624, 512); } seatIcon(g, 512, 210, 2.3, on ? '#ff3322' : '#4a2a2c'); g.fillStyle = on ? '#ffb3a8' : '#55555f'; g.font = '700 66px CapFont'; g.textAlign = 'center'; g.fillText('REAR SEAT', 512, 448); });
const clOn = clusterTex(true), clOff = clusterTex(false);
const cluster = mesh(new THREE.PlaneGeometry(2.7, 1.35), new THREE.MeshBasicMaterial({ map: clOff }), false); cluster.position.set(2, 4.05, 2.4); cluster.rotation.set(0.25, Math.PI, 0, 'YXZ'); car.add(cluster);
const clock = mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#07131a'; g.fillRect(0, 0, w, h); g.fillStyle = '#6ff0ff'; g.font = '700 128px CapFont'; g.textAlign = 'center'; g.fillText('1:00 AM', w / 2, 150); g.font = '700 38px CapFont'; g.fillStyle = '#3a99a8'; g.fillText('radio off', w / 2, 216); }) }), false); clock.position.set(-0.2, 3.62, 2.56); clock.rotation.y = Math.PI; car.add(clock);
// phone on a dash mount
const chat = (msgs, typed) => canvasTex(560, 1000, (g, w, h) => { g.fillStyle = '#10141f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2436'; g.fillRect(0, 0, w, 120); g.fillStyle = '#e2574c'; g.beginPath(); g.arc(74, 62, 38, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 46px CapFont'; g.textAlign = 'center'; g.fillText('B', 74, 78); g.textAlign = 'left'; g.fillText('BOSS', 134, 78);
  let y = 150; for (const [who, ...ls] of msgs) { const hh = ls.length * 62 + 38; const me = who === 'me'; g.fillStyle = me ? '#2f7cf6' : '#39425a'; g.beginPath(); g.roundRect(me ? 90 : 24, y, 446, hh, 34); g.fill(); g.fillStyle = '#fff'; g.font = '700 53px CapFont'; ls.forEach((l, i) => g.fillText(l, me ? 118 : 52, y + 66 + i * 62)); y += hh + 24; } });
const M1 = ['b', 'Tess, I just', 'checked the', 'cameras.'], M2 = ['b', 'TWO people', 'got in', 'your car.'], M3 = ['b', 'TWO people', 'got in your car.'], ME = ['me', "my back seat", "isn't empty"];
const PH = { off: canvasTex(8, 8, (g) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, 8, 8); }), a: chat([M1]), b: chat([M1, M2]), c: chat([M3, ['me', 'my back seat']]), d: chat([M3, ME]) };
const phone = new THREE.Group(); { const b = rbox(1.2, 2.1, 0.12, blk, 0.08); phone.add(b); const s = mesh(new THREE.PlaneGeometry(1.1, 1.96), new THREE.MeshBasicMaterial({ map: PH.off }), false); s.position.z = 0.07; phone.add(s); phone.userData.s = s; const m = rbox(0.2, 0.9, 0.2, blk, 0.04); m.position.set(0, -1.2, -0.12); phone.add(m); } phone.position.set(0.15, 5.0, 2.75); phone.rotation.y = Math.PI - 0.25; car.add(phone);
// rear-view mirror (a second camera rendered to a texture, flipped)
const RT = new THREE.WebGLRenderTarget(1100, 440, { type: THREE.HalfFloatType, samples: 4 }); RT.texture.wrapS = THREE.RepeatWrapping; RT.texture.repeat.x = -1;
const mCam = new THREE.PerspectiveCamera(24, 2.5, 0.05, 400);
const mirror = new THREE.Group(); { const b = rbox(2.2, 0.98, 0.16, blk, 0.1); mirror.add(b); const s = mesh(new THREE.PlaneGeometry(2.0, 0.8), new THREE.MeshBasicMaterial({ map: RT.texture }), false); s.position.z = 0.09; mirror.add(s); const st = rbox(0.14, 0.6, 0.14, blk, 0.04); st.position.set(0, 0.6, -0.1); mirror.add(st); } mirror.position.set(0, 6.05, 1.75); mirror.rotation.y = Math.PI; car.add(mirror);

// ---- belts, buckles, arms
function ribbon(col, wd) { const N = 36, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); const idx = []; for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
  const m = mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide })); m.frustumCulled = false; car.add(m);
  m.userData.set = (pts, nrm) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), p = geo.attributes.position; for (let i = 0; i <= N; i++) { const q = c.getPoint(i / N), d = c.getTangent(i / N).cross(nrm).normalize().multiplyScalar(wd / 2); p.setXYZ(i * 2, q.x + d.x, q.y + d.y, q.z + d.z); p.setXYZ(i * 2 + 1, q.x - d.x, q.y - d.y, q.z - d.z); } p.needsUpdate = true; geo.computeVertexNormals(); }; return m; }
const beltR = ribbon('#c9c3b4', 0.34), beltT = ribbon('#c9c3b4', 0.34);
const FWD = V(0, 0.15, 1);
function buckleSet(x, y, z) { const b = rbox(0.5, 0.66, 0.34, blk, 0.06); b.position.set(x, y, z); car.add(b); const r = rbox(0.34, 0.2, 0.1, mat('#e02a1f', { roughness: 0.4 }), 0.03); r.position.set(0, 0.14, 0.15); b.add(r); return b; }
const bkR = buckleSet(-0.45, 2.45, -3.55), bkT = buckleSet(0.62, 2.55, 0.5);
const tongue = () => { const g = new THREE.Group(); const a = rbox(0.42, 0.3, 0.12, blk, 0.04); g.add(a); const b = rbox(0.24, 0.42, 0.05, chrome, 0.02); b.position.y = -0.28; g.add(b); car.add(g); return g; };
const tgR = tongue(), tgT = tongue();
function limb(parts) { const g = new THREE.Group(); for (const [z0, z1, w, m] of parts) { const b = box(w, w, z1 - z0, m); b.position.z = (z0 + z1) / 2; g.add(b); } car.add(g); g.userData.set = (a, b) => { g.position.copy(a); const L = a.distanceTo(b); g.scale.z = L; const w = car.localToWorld(b.clone()); g.lookAt(w); }; return g; }
const tArm = limb([[0, 0.3, 0.86, mat('#e2a52a')], [0.3, 1, 0.8, mat(K.SKINS.beige)]]);
const paleM = mat('#ccd5d6', { roughness: 0.55 }), nailM = mat('#3a2f38', { roughness: 0.4 });
function paleHand() { const g = new THREE.Group(); const p = rbox(0.62, 0.24, 0.62, paleM, 0.1); g.add(p); const fs = []; for (let i = 0; i < 5; i++) { const th = i === 4, f = new THREE.Group(); f.position.set(th ? -0.32 : -0.24 + i * 0.16, 0, th ? 0 : 0.28); f.rotation.y = th ? -0.9 : (i - 1.5) * 0.12; const L = th ? 0.36 : [0.46, 0.54, 0.52, 0.42][i];
    const a = mesh(new THREE.CapsuleGeometry(0.075, L, 4, 10), paleM); a.rotation.x = Math.PI / 2; a.position.z = L / 2; f.add(a); const j = new THREE.Group(); j.position.z = L + 0.03; f.add(j); const b = mesh(new THREE.CapsuleGeometry(0.066, L, 4, 10), paleM); b.rotation.x = Math.PI / 2; b.position.z = L / 2; j.add(b); const n = mesh(new THREE.ConeGeometry(0.06, 0.2, 8), nailM); n.rotation.x = Math.PI / 2; n.position.z = L + 0.1; j.add(n); g.add(f); fs.push([f, j]); }
  car.add(g); g.userData.curl = k => fs.forEach(([f, j], i) => { f.rotation.x = 0.2 + 0.75 * k + 0.08 * i; j.rotation.x = 0.35 + 0.8 * k; }); return g; }
const hand = paleHand(), pArm2 = limb([[0, 1, 0.6, mat('#17181d')]]), pArm = limb([[0, 0.72, 0.62, mat('#17181d')], [0.72, 0.76, 0.66, mat('#e9e9e4')], [0.76, 1, 0.4, paleM]]);

// ================= street (scrolls) =================
const TILE = 88, env = new THREE.Group(); scene.add(env);
{ const st = K.street(env, 440 / 2.2 + 80, 0); st.scale.setScalar(2.2); st.rotation.y = Math.PI / 2; st.position.set(5.5, 0, 100);
  const g = mesh(new THREE.PlaneGeometry(400, 700), mat('#39562f', { roughness: 1 }), false); g.rotation.x = -Math.PI / 2; g.position.set(0, -0.05, 60); env.add(g); }
const lampM = new THREE.MeshBasicMaterial({ color: 0xffe2a6 }), winM = new THREE.MeshBasicMaterial({ color: 0xffc766 });
for (let k = -1; k < 4; k++) { const r = rng(9), z0 = k * TILE;
  [[0, 0, 0], [30, 2, 1], [60, 1, 0]].forEach(([dz, s, lit]) => { for (const [x, yaw] of [[-26, Math.PI / 2], [37, -Math.PI / 2]]) { const h = K.house(env, x, z0 + dz + (x > 0 ? 12 : 0), yaw, s + (x > 0 ? 2 : 0), { planter: false }); h.scale.setScalar(1.35); h.traverse(o => o.castShadow = false); if (lit || x > 0) { const w = mesh(new THREE.PlaneGeometry(1.7, 1.9), winM, false); w.position.set(3, 5.9, 4.8); h.add(w); } } });
  for (const [x, dz] of [[-15, 14], [-17, 45], [27, 30], [28, 74]]) K.tree(env, x, z0 + dz, 1.15, 3 + dz).traverse(o => o.castShadow = false);
  for (const dz of [0, 44]) { const p = box(0.4, 13, 0.4, mat('#4a505c')); p.position.set(-8.6, 6.5, z0 + dz); env.add(p); const a = box(5, 0.3, 0.3, mat('#4a505c')); a.position.set(-6.3, 13, z0 + dz); env.add(a); const h = box(1.6, 0.3, 0.8, lampM); h.castShadow = false; h.position.set(-4.4, 12.8, z0 + dz); env.add(h); } }
const moon = mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f1dc, fog: false }), false); moon.position.set(-70, 95, 260); scene.add(moon);

// ================= pizza place =================
const LOT = V(600, 0, 0), lot = new THREE.Group(); lot.position.copy(LOT); scene.add(lot);
const shopWin = new THREE.MeshBasicMaterial({ color: 0xffd98a }), sOn = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a0d10'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.font = '700 150px CapFont'; g.shadowColor = '#ff4b3a'; g.shadowBlur = 40; g.fillStyle = '#ffd8cc'; g.fillText('NIGHT SLICE', w / 2, 180); }), sOff = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a0d10'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.font = '700 150px CapFont'; g.fillStyle = '#4b2a2a'; g.fillText('NIGHT SLICE', w / 2, 180); });
const signM = new THREE.MeshBasicMaterial({ map: sOn });
{ const gr = mesh(new THREE.PlaneGeometry(160, 160), mat('#4b4f58', { roughness: 0.95 }), false); gr.rotation.x = -Math.PI / 2; lot.add(gr);
  for (let i = -3; i <= 3; i++) { const l = mesh(new THREE.PlaneGeometry(0.3, 16), mat('#e6e6e0'), false); l.rotation.x = -Math.PI / 2; l.position.set(i * 12, 0.03, 4); lot.add(l); }
  const brick = new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9a79a'; g.fillRect(0, 0, w, h); const r = rng(4); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { g.fillStyle = ['#9c4a38', '#8c3f30', '#a85543'][Math.floor(r() * 3)]; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } }, [6, 2.4]) });
  const b = box(36, 13, 10, brick); b.position.set(0, 6.5, -22); lot.add(b); const tr = box(37, 0.8, 11, mat('#e8e2d4')); tr.position.set(0, 13.2, -22); lot.add(tr);
  const s = mesh(new THREE.PlaneGeometry(17, 4.25), signM, false); s.position.set(0, 10.3, -16.85); lot.add(s);
  for (const x of [-10.5, 10.5]) { const w = mesh(new THREE.PlaneGeometry(11, 5), shopWin, false); w.position.set(x, 4.2, -16.9); lot.add(w); for (const dx of [-5.6, 0, 5.6]) { const f = box(0.3, 5.4, 0.2, mat('#3a2a24')); f.position.set(x + dx, 4.2, -16.8); lot.add(f); } for (let i = 0; i < 7; i++) { const a = box(1.6, 0.5, 2.6, mat(i % 2 ? '#f2eee2' : '#b3261e')); a.position.set(x - 4.8 + i * 1.6, 7.3, -15.8); a.rotation.x = 0.35; lot.add(a); } }
  const d = box(3.6, 6.6, 0.3, mat('#4a2c20')); d.position.set(0, 3.3, -16.9); lot.add(d); const dg = mesh(new THREE.PlaneGeometry(2.4, 3.4), shopWin, false); dg.position.set(0, 4.3, -16.7); lot.add(dg); }
// open rear doors for the camera footage
const doors = new THREE.Group(); car.add(doors); for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 4.4, 0, -1.5); const d = box(0.3, 2.7, 3.6, paint); d.position.set(0, 2.6, -1.8); p.add(d); const f = box(0.2, 2.5, 3.4, glass); f.position.set(0, 5.2, -1.8); p.add(f); p.rotation.y = s * 1.05; doors.add(p); }

// ================= lights =================
hemi.color.set(0x9db4ea); hemi.groundColor.set(0x3a3550); sun.color.set(0xaec4ff);
const key = new THREE.PointLight(0xffe9d2, 1, 0, 1); scene.add(key);
const dash = new THREE.PointLight(0x59d8ee, 0, 7, 1.3); dash.position.set(1.6, 4.5, 1.7); car.add(dash);
const redL = new THREE.PointLight(0xff2a1a, 0, 9, 1.2); redL.position.set(2, 4.7, 1.9); car.add(redL);
const lampL = new THREE.PointLight(0xffce8a, 0, 30, 1.0); scene.add(lampL);
const rearL = new THREE.PointLight(0xbfd4ff, 0, 9, 1.1); rearL.position.set(0, 6.3, -2.4); car.add(rearL);
const spot = new THREE.SpotLight(0xfff0c8, 500, 90, 0.5, 0.6, 1.4); spot.position.set(0, 3.4, 9.5); spot.target.position.set(0, 0, 40); car.add(spot, spot.target);

// ================= events =================
const CLK3 = TL.l26;
EVENTS.push({ t: 0, type: 'drone', d: DUR }, { t: 0, type: 'sting' }, { t: 0, type: 'ding' }, { t: 0, type: 'engine', d: TL.l27 + 0.25 }, { t: TL.l04, type: 'ding' }, { t: mid('l04', 'l05', 0.5), type: 'ding' }, { t: TL.l06, type: 'click' }, { t: TL.l07, type: 'heart', n: 2 }, { t: W_('l09', 2), type: 'thunk' },
  { t: TL.l10, type: 'ding' }, { t: TL.l10 + 0.3, type: 'ding' }, { t: TL.l11, type: 'ding' }, { t: TL.l12, type: 'breath' }, { t: TL.l13, type: 'zip', d: 0.6 }, { t: W_('l14', 1), type: 'sting' }, { t: TL.l15, type: 'click' }, { t: TL.l17, type: 'card' }, { t: W_('l18', 3), type: 'buzz' }, { t: TL.l19, type: 'blip' }, { t: TL.l20, type: 'sting' }, { t: TL.l21, type: 'heart', n: 2 }, { t: TL.l22, type: 'creak' },
  { t: TL.l23, type: 'ding' }, { t: TL.l24, type: 'sting' }, { t: TL.l24, type: 'whisper' }, { t: TL.l25, type: 'zip', d: 0.5 }, { t: CLK3, type: 'click' }, { t: TL.l27, type: 'brake' }, { t: TL.l28, type: 'heart', n: 2 }, { t: W_('l28', 3), type: 'whisper' });

// ================= poses =================
const REV = W_('l22', 2); // the mirror shows the first passenger
const HOOK2 = W_('l28', 3); // last shot = first shot
function seated(a, x, z, t, k = 0) { K.resetPose(a); a.position.set(x, 0.6, z); K.sit(a); const u = a.userData; u.body.scale.y = 1 + 0.006 * Math.sin(t * 2.4 + k); }
const RP = [V(-3.75, 5.4, -5.0), V(-3.1, 4.75, -3.75), V(-2.0, 3.7, -3.45), V(-1.0, 2.95, -3.5)], RT_END = V(-0.45, 2.9, -3.5);
function beltRear(k) { // k 0 = hanging at the pillar, 1 = buckled around whatever sits there
  const e = V(-3.85, 3.0, -4.6).lerp(RT_END, k), m1 = V(-3.8, 4.6, -4.9).lerp(RP[1], k), m2 = V(-3.8, 3.8, -4.8).lerp(RP[2], k); const m3 = m2.clone().lerp(e, 0.6); m3.z += 0.1 * k; beltR.userData.set([RP[0], m1, m2, m3, e], FWD); tgR.position.copy(e); tgR.rotation.set(0, 0, 0.35 * (1 - k)); return e; }
const TT_END = V(0.62, 3.0, 0.62);
function beltTess(k) { const e = (k > 0 ? V(2.8, 4.3, 1.0) : V(3.85, 3.2, -0.6)).lerp(TT_END, k); const bz = Math.sin(Math.PI * Math.min(1, k)); e.z += 0.55 * bz; const m1 = V(3.85, 4.9, -0.8).lerp(V(2.95, 4.72, 0.3), k), m2 = V(3.85, 4.2, -0.7).lerp(V(2.1, 3.95, 0.68), k); m1.z += 0.5 * bz; m2.z += 0.5 * bz; if (k > 0) { m1.copy(V(3.0, 4.8, 0.3)); m2.copy(m1.clone().lerp(e, 0.5)); m2.z = Math.max(m2.z, 0.72); } beltT.userData.set([V(3.9, 5.7, -1.0), m1, ...(k > 0.3 ? [V(2.75, 4.5, 0.62)] : []), m2, m2.clone().lerp(e, 0.55).add(V(0, 0, 0.1 * k)), e], FWD); tgT.position.copy(e); tgT.rotation.set(0, 0, 0.3); return e; }
function lean(a, x, z, y, bx, hx, hz) { K.resetPose(a); a.position.set(x, y, z); const u = a.userData; K.sit(a); u.body.rotation.x = bx; u.headP.rotation.set(hx, 0, hz); u.arms[0].rotation.set(-0.3, 0, 0.1); u.arms[1].rotation.set(-0.3, 0, -0.1); }
function hookPose(k) { lean(pB, 0.42, -2.3 + 0.4 * k, 0.72, 0.2, -0.12, 0.1 + 0.16 * k); pB.visible = true; }
function pose(t) {
  const u = tess.userData; let iconOn = false, ph = 'off';
  car.position.set(0, 0, 0); doors.visible = false; pA.visible = pB.visible = false; hand.visible = pArm.visible = pArm2.visible = tArm.visible = false;
  seated(tess, 2, 0, t); const steer = 0.06 * Math.sin(t * 1.9);
  u.arms[0].rotation.set(-1.08 + steer, 0, 0.22); u.arms[1].rotation.set(-1.08 - steer, 0, -0.22); u.arms.forEach(a => a.visible = true); wheel.rotation.z = -steer * 2.5; u.headP.rotation.z = 0.03 * Math.sin(t * 1.4);
  setFace(tess, 'calm'); let kr = 0, kt = 0;
  const sh = 0.016 * Math.sin(t * 52);
  if (t < TL.l02 || t >= HOOK2) { const k = t < TL.l02 ? easeOut(t / 0.9) : 0; hookPose(k); u.arms[0].rotation.x = -0.8; setFace(tess, 'terror'); u.body.position.x = sh; kt = 1; kr = 0; iconOn = Math.sin(t * 14) > -0.3; }
  else if (t < TL.l03) { setFace(tess, 'side'); }
  else if (t < TL.l05) iconOn = t >= TL.l04 && ((t - TL.l04) % 0.42) < 0.32;
  else if (t < TL.l06) { iconOn = true; }
  else if (t < TL.l07) { kr = 1; tgR.userData.dy = 0; }
  else if (t < TL.l08) { setFace(tess, 'side'); kr = 1; }
  else if (t < TL.l09) {}
  else if (t < TL.l10) { K.resetPose(tess); car.position.copy(LOT).add(V(-14, 0, -4)); tess.position.set(14, 0, -7.5 + (t - TL.l09) * 5); K.walk(tess, t, 9); setFace(tess, t < W_('l09', 3) ? 'calm' : 'phew'); }
  else if (t < TL.l12) { iconOn = t >= TL.l10 && ((t - TL.l10) % 0.3) < 0.24; setFace(tess, t < TL.l11 ? 'calm' : 'side'); if (t >= TL.l11) { u.headP.rotation.y = -0.18; } }
  else if (t < TL.l15) { setFace(tess, 'tremble'); iconOn = true; kr = t < TL.l13 ? 0 : t < TL.l14 ? 0.72 * ease((t - TL.l13) / (TL.l14 - TL.l13)) : t < W_('l14', 2) ? 0.72 + 0.012 * Math.sin(t * 60) : 0.8;
    if (t >= W_('l14', 2)) { setFace(tess, 'terror'); u.body.position.x = sh; } }
  else if (t < TL.l18) { kr = 1; setFace(tess, t < TL.l17 ? 'tremble' : 'phew'); iconOn = t < TL.l16 + 0.08; if (t >= TL.l17) { u.body.scale.y = 1 + 0.03 * Math.sin((t - TL.l17) * 5); } }
  else if (t < TL.l20) { kr = 1; ph = 'a'; setFace(tess, 'down'); u.headP.rotation.y = -0.3; }
  else if (t < TL.l21) { kr = 0; ph = 'b'; car.position.copy(LOT); doors.visible = true; }
  else if (t < TL.l23) { kr = 1; ph = 'b'; setFace(tess, t < TL.l22 ? 'terror' : 'side'); if (t < TL.l22) u.body.position.x = sh; if (t >= REV) { seated(pA, -2, -4.4, t); pA.userData.headP.rotation.set(0.05, 0.35, 0.25 * ease((t - REV) / 0.4)); pA.userData.arms.forEach(a => a.rotation.x = -0.9); pA.visible = true; } }
  else { kr = 1; ph = t < TL.l28 ? 'b' : t < W_('l28', 2) ? 'c' : 'd'; setFace(tess, t < TL.l24 ? 'tremble' : 'terror'); u.body.position.x = sh; iconOn = t < CLK3 + 0.1 && ((t - TL.l23) % 0.3) < 0.24; if (t >= TL.l24 && t < TL.l25) setFace(tess, 'tremble'); u.arms[1].rotation.x = -0.6; }
  // rear belt + Tess's arm reaching back
  const e = beltRear(kr); bkR.visible = tgR.visible = true;
  if (t >= TL.l12 && t < TL.l15 + 0.22) { u.arms[0].visible = false; tArm.visible = true; const from = V(0.5, 4.3, -0.5); let to; if (t < TL.l13) { const k = ease((t - TL.l12) / (TL.l13 - TL.l12)); to = V(-0.3, 3.6, -1.9).lerp(V(-2.6, 3.5, -3.9), k).add(V(0.1 * Math.sin(t * 13), 0.18 * Math.sin(t * 11), 0)); } else to = e.clone().add(V(0.12, 0.28, 0.25)); tArm.userData.set(from, to); if (t >= TL.l13) beltR.visible = true; }
  if (t >= TL.l06 && t < TL.l07) { const k = easeOut((t - TL.l06) / 0.22); tgR.position.y += 0.7 * (1 - k); }
  pArm.scale.set(1, 1, 1);
  // Tess's belt + the pale hand
  if (t >= TL.l24 && t < HOOK2) { const k = ease((t - TL.l24) / (TL.l25 - TL.l24) * 1.1); hand.visible = pArm.visible = true; let h;
    if (t < TL.l25) { h = V(3.15, 5.0, -2.0).lerp(V(2.95, 4.98, 0.3), k); h.y += 0.1 * Math.sin(k * 9); hand.rotation.set(0.12, -0.25, 0); hand.userData.curl(0.25 + 0.5 * k + 0.18 * Math.sin(t * 9)); }
    else { kt = t < TL.l26 ? ease((t - TL.l25) / (TL.l26 - TL.l25)) * 0.96 + 0.001 : 1; const te = beltTess(kt); h = V(2.95, 4.98, 0.3).lerp(te.clone().add(V(0.1, 0.42, 0.3)), ease((t - TL.l25) / 0.25)); hand.rotation.set(0.7, -0.6, 0); hand.userData.curl(0.95); }
    if (t >= TL.l27) { hand.visible = pArm.visible = false; } hand.position.copy(h); const back = h.clone().add(V(0, 0.05, -0.25)); if (t < TL.l25) pArm.userData.set(V(3.3, 5.0, -3.2), back); else { pArm.scale.x = pArm.scale.y = pArm2.scale.x = pArm2.scale.y = 0.62; const el = V(3.0, 5.4, 0.75).lerp(V(2.75, 5.0, 1.2), ease((t - TL.l25) / 0.9)); pArm.userData.set(el, back); pArm2.userData.set(V(3.4, 5.3, -2.4), el); pArm2.visible = t < TL.l27; } }
  beltTess(kt);
  // security-camera footage: both of them get in
  if (t >= TL.l20 && t < TL.l21) { const k = (t - TL.l20) / (TL.l21 - TL.l20); K.resetPose(pA); K.resetPose(pB); const look = ease((k - 0.45) / 0.25); for (const [p, s] of [[pA, -1], [pB, 1]]) { const d = lerp(8.2, 6.0, ease(k * 1.5)); p.position.set(s * d, 0, -4.4); p.rotation.y = -s * Math.PI / 2; K.walk(p, t, 7); p.userData.body.rotation.x = 0.35 * k; p.userData.headP.rotation.set(-0.45 * look, -s * 1.45 * look, 0); p.visible = true; } }
  else { pA.rotation.y = pB.rotation.y = 0; }
  cluster.material.map = iconOn ? clOn : clOff; redL.intensity = iconOn ? 7 : 0; phone.userData.s.material.map = PH[ph];
  const shopOn = t < W_('l09', 2); shopWin.color.set(shopOn ? 0xffd98a : 0x2a2f45); signM.map = shopOn || (t < W_('l09', 2) + 0.3 && Math.sin(t * 70) > 0) ? sOn : sOff;
}

// ================= shots =================
const S_ = []; const shot = (t0, t1, fn, fov = 40, o = {}) => S_.push({ t0, t1, fn, fov, ...o });
const L = (a, b, u) => a.clone().lerp(b, u);
const TF = V(2, 5.26, 0.3), f = (o, x, y, z) => o.clone().add(V(x, y, z));
const NF = { hide: ['mirror', 'phone'] };
const hook = u => [L(f(TF, -0.35, 0.3, 6.3), f(TF, -0.45, 0.25, 5.65), easeOut(u * 1.6)), f(TF, -0.74, 0.12, 0)];
// 1 cold open
shot(0, TL.l02, u => hook(u), 40, NF);
shot(TL.l02, TL.l03, u => [L(V(0.2, 6.0, 8.0), V(0.3, 5.9, 7.2), u), V(0.7, 4.8, 0)], 50, NF);
// 2 the rule
shot(TL.l03, TL.l04, u => [L(V(-13, 9, 24), V(-11, 8, 20), u), V(1, 3, 0)], 50, { ext: 1, hide: ['phone', 'mirror'] });
shot(TL.l04, TL.l05, u => [L(V(2, 4.75, 0.0), V(2, 4.6, 0.7), easeOut(u)), V(2, 4.05, 2.4)], 46, { hide: ['wheel', 'tess'] });
shot(TL.l05, TL.l06, u => [L(V(0.6, 6.0, 0.4), V(0.2, 5.9, -0.5), u), V(-1.9, 3.5, -4.8)], 58, { hide: ['tess'], rear: 1 });
shot(TL.l06, TL.l07, u => [L(V(0.3, 4.0, -1.5), V(0.2, 3.8, -1.7), u), V(-0.55, 2.75, -3.5)], 44, { hide: ['tess', 'seatR', 'seatL', 'cons'], rear: 1 });
shot(TL.l07, W_('l07', 2), u => [L(V(0.5, 6.0, -1.1), V(0.4, 6.0, -0.7), u), V(0, 6.0, 1.75)], 50, { mir: [TF, 21], hide: ['tess', 'phone'] });
shot(W_('l07', 2), TL.l08, u => [L(f(TF, -2.6, 0.2, 2.3), f(TF, -2.2, 0.15, 2.1), u), f(TF, 0, -0.05, 0)], 40, NF);
// 3 tonight
shot(TL.l08, TL.l09, u => [L(V(-0.1, 4.6, -1.0), V(-0.2, 4.3, -0.5), easeOut(u)), V(-0.2, 3.6, 2.56)], 50, { hide: ['tess', 'cons', 'seatL', 'seatR', 'phone'] });
shot(TL.l09, W_('l09', 4), u => [L(V(601.5, 3.6, 11), V(601, 3.8, 9.5), u), V(600, 6.6, -14)], 54, { lot: 1, hide: ['car'] });
shot(W_('l09', 4), TL.l10, u => [L(V(601.0, 5.2, 5.5), V(600.8, 5.2, 5.2), u), V(600, 4.4, -4)], 44, { lot: 1, hide: ['car'] });
// 4 ding
shot(TL.l10, TL.l11, u => [L(V(2, 4.8, -0.1), V(2, 4.55, 0.5), easeOut(u)), V(2, 4.1, 2.4)], 46, { hide: ['wheel', 'tess'] });
shot(TL.l11, TL.l12, u => [L(f(TF, -0.9, 0.25, 4.6), f(TF, -0.8, 0.2, 3.9), u), f(TF, -0.35, 0, 0)], 40, NF);
shot(TL.l12, TL.l13, u => [L(V(-3.4, 5.6, -5.0), V(-3.2, 5.4, -4.9), u), V(0.6, 4.3, -0.6)], 56, { rear: 1 });
shot(TL.l13, TL.l14, u => [L(V(-2.3, 6.2, 0.7), V(-2.2, 6.1, 0.3), u), V(-1.9, 3.6, -4.2)], 56, { hide: ['tess', 'seatL', 'seatR'], rear: 1 });
shot(TL.l14, W_('l14', 2), u => [L(V(-2.4, 6.0, 0.5), V(-2.4, 5.7, 0.0), easeOut(u)), V(-2.0, 3.7, -4.0)], 46, { hide: ['tess', 'seatL', 'seatR'], rear: 1 });
shot(W_('l14', 2), TL.l15, u => [L(f(TF, 0.5, 0.1, 3.4), f(TF, 0.4, 0.1, 2.5), u), f(TF, 0, -0.05, 0)], 40, NF);
shot(TL.l15, TL.l16, u => [L(V(0.4, 4.0, -1.3), V(0.2, 3.8, -1.6), u), V(-0.55, 2.8, -3.5)], 42, { hide: ['tess', 'seatR', 'seatL', 'cons'], rear: 1 });
shot(TL.l16, TL.l17, u => [L(V(2.2, 4.7, 0.3), V(2.1, 4.6, 0.6), u), V(2, 4.08, 2.4)], 46, { hide: ['wheel', 'tess'] });
// 5 follow
shot(TL.l17, W_('l17', 2), u => [L(f(TF, 0.4, 0.2, 4.2), f(TF, 0.3, 0.2, 3.8), u), f(TF, 0, 0.1, 0)], 40, NF);
shot(W_('l17', 2), TL.l18, u => [L(V(12, 7, -24), V(10, 7, -22), u), V(0, 3.4, 0)], 48, { ext: 1, hide: ['phone', 'mirror'] });
// 6 the text
shot(TL.l18, W_('l18', 3), u => [L(f(TF, -2.3, 0.3, 3.0), f(TF, -2.1, 0.25, 2.7), u), f(TF, -0.1, -0.1, 0)], 42, NF);
shot(W_('l18', 3), TL.l19, u => [L(V(0.9, 5.6, -0.8), V(0.8, 5.5, -0.4), u), V(0.2, 5.0, 2.75)], 44, { hide: ['tess', 'mirror', 'seatL', 'seatR'] });
shot(TL.l19, TL.l20, u => [L(V(0.62, 5.3, 0.2), V(0.55, 5.35, 0.5), u), V(0.17, 4.95, 2.75)], 48, { hide: ['tess', 'mirror'] });
shot(TL.l20, TL.l21, u => [L(V(600.6, 14.2, -15.6), V(600.5, 14.0, -15.3), u), V(600, 2.2, -4.2)], 82, { lot: 1, cctv: 1 });
shot(TL.l21, TL.l22, u => [L(f(TF, -0.2, 0.1, 2.7), f(TF, -0.1, 0.08, 2.1), easeOut(u)), f(TF, 0, -0.02, 0)], 40, NF);
shot(TL.l22, REV, u => [L(V(0.1, 5.9, 0.3), V(0, 5.8, -0.4), u), V(-1.9, 3.7, -4.6)], 56, { hide: ['tess', 'seatL', 'seatR'], rear: 1 });
shot(REV, TL.l23, u => [L(V(0.45, 5.98, -0.9), V(0.3, 6.0, -0.15), easeOut(u)), V(0, 6.02, 1.75)], 50, { mir: [V(-1.9, 5.05, -4.2), 20], hide: ['tess', 'phone', 'seatR', 'seatL'], rear: 1 });
// 7 the other one
shot(TL.l23, TL.l24, u => [L(V(2, 4.8, 0), V(2, 4.55, 0.55), easeOut(u)), V(2, 4.1, 2.4)], 46, { hide: ['wheel', 'tess'] });
shot(TL.l24, W_('l24', 3), u => [L(f(TF, 0.7, 0.4, 5.0), f(TF, 0.7, 0.35, 4.5), u), f(TF, 0.45, -0.2, 0)], 40, NF);
shot(W_('l24', 3), TL.l25, u => [L(f(TF, 1.5, 1.05, 3.3), f(TF, 1.4, 0.95, 2.9), u), f(TF, 0.75, -0.3, 0)], 42, { hide: ['mirror', 'phone', 'L'] });
shot(TL.l25, TL.l26, u => [L(f(TF, -0.3, 1.15, 3.7), f(TF, -0.3, 1.0, 3.4), u), f(TF, 0.05, -0.75, 0)], 48, { hide: ['mirror', 'phone', 'wheel'] });
shot(TL.l26, TL.l27, u => [L(V(-0.2, 4.6, 2.9), V(0, 4.3, 2.5), easeOut(u)), V(0.7, 2.95, 0.5)], 40, { hide: ['mirror', 'phone', 'wheel', 'cons', 'armR'] });
shot(TL.l27, TL.l28, u => [L(V(-12, 5.5, 19), V(-11.5, 5.2, 18), u), V(0.5, 3.6, 2)], 46, { ext: 1, hide: ['phone', 'mirror'] });
shot(TL.l28, HOOK2, u => [L(V(0.62, 5.3, 0.2), V(0.55, 5.35, 0.5), u), V(0.17, 4.95, 2.75)], 48, { hide: ['tess', 'mirror'] });
shot(HOOK2, DUR + 1, u => hook(-0.05 + 0.05 * u), 40, NF);

// ================= captions, hook text, card, footage overlay =================
const CAPS = [], VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), s = VOW[id]; if (s.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: id === 'l01' && !i ? 0 : t0 + s[i], t1: t0 + (i + 1 < ws.length ? s[i + 1] : s[i + 1] + 0.12), w })); };
Object.entries({ l01: "My backseat isn't EMPTY.", l02: "But I'm driving ALONE.", l03: 'In this town,', l04: 'if the seatbelt light turns on', l05: 'for an empty seat,', l06: 'buckle it.', l07: 'And NEVER look back.', l08: "It's 1 AM.", l09: 'I just closed the pizza place.', l10: 'Ding.', l11: 'Backseat.', l12: 'So I reach behind me.', l13: 'I pull the belt across.', l14: 'It stops, on something COLD.', l15: 'Click.', l16: "Light's off.", l17: 'Follow, before YOU drive home.', l18: 'Then my boss texts me.', l19: '"Tess, I just checked the cameras.', l20: 'TWO people got in your car."', l21: 'Two?', l22: 'I only buckled ONE.', l23: 'Ding.', l24: 'A hand slides over my shoulder,', l25: 'and grabs MY seatbelt.', l26: 'Click.', l27: 'I pull over.', l28: 'And I text him back,' }).forEach(([a, b]) => say(a, b));
const div = (css, html) => { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html; wrap.appendChild(d); return d; };
const cardEl = div('position:absolute;left:0;right:0;top:230px;display:none;flex-direction:column;align-items:center;text-align:center;font-family:CapFont,sans-serif;font-weight:700', '<div id="e1" style="font-size:84px;line-height:1.05;color:#fff;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.85)">new town every day</div><div id="e2" style="margin-top:26px;padding:12px 46px;border-radius:24px;background:#e62117;font-size:70px;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;border:6px solid #000">follow</div>');
const hookEl = div('position:absolute;left:0;right:0;top:120px;text-align:center;font-family:CapFont,sans-serif;font-weight:700;font-size:146px;line-height:1;color:#fff;-webkit-text-stroke:28px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.85)', "DON'T<br>LOOK BACK");
const cctvEl = div('position:absolute;inset:0;display:none;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 3px,rgba(0,0,0,0) 3px 7px);font-family:monospace;font-weight:700;font-size:52px;color:#eafff0', '<div style="position:absolute;left:60px;top:170px">CAM 02</div><div style="position:absolute;right:60px;top:170px;color:#ff4a3a">● REC</div><div style="position:absolute;left:60px;top:236px">12:58 AM</div>');
function setCaption(t) { const c = CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0]; if (!c) { capEl.textContent = ''; return; } K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px'; }
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(4,2,14,.55) 100%)'; wrap.insertBefore(vig, capEl); capEl.style.zIndex = 5;

// ================= render =================
const HB = { car: null, tess: tess, mirror, phone, wheel: wheelP };
const SPEED = 34, STOP = TL.l27 + 0.1; // the car rolls to a stop when she pulls over
const travel = t => SPEED * (t < STOP ? t : STOP + 0.25 * (1 - Math.exp(-(t - STOP) / 0.25)));
window.renderAt = (t) => {
  pose(t);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)); const [pos, tgt] = sh.fn(u);
  const hid = sh.hide || [];
  for (const k in G) G[k].visible = !hid.includes(k) && !(hid.includes('car')); for (const k of ['mirror', 'phone', 'wheel']) HB[k].visible = !hid.includes(k) && !hid.includes('car');
  cluster.visible = clock.visible = beltR.visible = beltT.visible = bkR.visible = bkT.visible = tgR.visible = tgT.visible = !hid.includes('car'); if (hid.includes('armR')) tess.userData.arms[0].visible = false;
  car.updateMatrixWorld(true);
  const tv = travel(t), moving = t < STOP; const oz = -((tv + 20) % TILE); env.position.z = oz; env.visible = !sh.lot; lot.visible = !!sh.lot; moon.visible = !sh.lot;
  // street-lamp sweep over the car
  const lz = ((20 - tv) % 44 + 44) % 44; const z1 = lz > 22 ? lz - 44 : lz; lampL.position.set(-3.2, 9, z1); lampL.intensity = sh.lot ? 0 : 16;
  if (sh.lot) { lampL.position.set(600, 12, 2); lampL.intensity = 14; }
  const hz = t >= TL.l27 - 0.05 && Math.sin((t - TL.l27) * 15) > -0.2; hazM.color.set(hz ? 0xffa21f : 0x5a3a12);
  hemi.intensity = sh.cctv ? 4 : sh.lot ? 1.7 : sh.ext ? 1.7 : 1.25; sun.intensity = sh.lot ? 1.3 : 1.3; dash.intensity = 1.8; rearL.intensity = sh.rear ? 9 : 3.5; spot.intensity = hid.includes('car') ? 0 : 260;
  const lt = t - sh.t0, bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.04 : 0) * bounce);
  const dist = pos.distanceTo(tgt); camera.position.copy(pos); const wb = Math.min(0.03, dist * 0.006); camera.position.x += Math.sin(t * 1.7) * wb; camera.position.y += Math.sin(t * 2.3) * wb + (moving && !sh.lot && !sh.ext ? Math.sin(t * 23) * 0.004 * dist : 0);
  let shake = 0; for (const e of EVENTS) { const d = t - e.t; if (e.type === 'sting' && d >= 0 && d < 0.25) shake += (0.25 - d) * 0.6; }
  camera.position.x += Math.sin(t * 90) * shake * 0.035 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.035 * dist;
  camera.near = clamp(dist * 0.02, 0.01, 0.3); camera.setViewOffset(K.W, K.H, 0, sh.dy ?? 130, K.W, K.H); camera.lookAt(tgt);
  key.position.copy(pos).add(V(-0.25 * dist, 0.35 * dist, 0)); key.intensity = (sh.ext ? 0.25 : sh.lot ? 0.3 : 1.05) * dist;
  const ext = clamp(dist * 1.3, 9, 30); Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 200 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(-24, 44, 20));
  if (sh.mir) { mirror.visible = false; tess.visible = true; mCam.position.set(0, 6.0, 1.9); mCam.fov = sh.mir[1]; mCam.updateProjectionMatrix(); mCam.lookAt(sh.mir[0]); const kp = key.position.clone(), ki = key.intensity; key.position.set(0, 6.2, 1.9); key.intensity = 4.2; renderer.setRenderTarget(RT); renderer.render(scene, mCam); renderer.setRenderTarget(null); key.position.copy(kp); key.intensity = ki; mirror.visible = true; }
  if (hid.includes('tess')) tess.visible = false;
  renderer.domElement.style.filter = sh.cctv ? 'grayscale(1) contrast(1.35) brightness(1.25)' : ''; cctvEl.style.display = sh.cctv ? 'block' : 'none';
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.07 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t);
  hookEl.style.display = t < 1.95 ? 'block' : 'none'; hookEl.style.transform = `scale(${1 + 0.05 * Math.exp(-t * 6) * Math.cos(t * 26)}) rotate(-2deg)`;
  const card = t >= TL.l17 && t < TL.l18; cardEl.style.display = card ? 'flex' : 'none';
  if (card) { const dt = t - TL.l17; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.2 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.2) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

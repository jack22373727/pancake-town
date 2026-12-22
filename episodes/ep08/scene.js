// ep08 — "In this town, every class has one extra kid. If you spot him, NEVER let him know." (scary, school). Owner's own voice.
// Set: a stormy-afternoon classroom, 20 desks (5 x 4), board at -z, and one old wooden chair with NO desk behind Theo.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;
const J = async f => (await fetch('/episodes/ep08/voice/' + f)).json();
const TL = await J('timeline.json'), VOW = await J('vow.json');
const W_ = (id, i) => TL[id] + VOW[id][i];
const mid = (a, b, k = 0.5) => lerp(TL[a], TL[b], k);
const LINE_END = TL.l22 + VOW.l22[VOW.l22.length - 1];
const DUR = +(LINE_END + 0.12).toFixed(2);

const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
const EVENTS = [];
scene.fog.color.set(0x20262e); renderer.toneMappingExposure = 1.15;

// ================= faces =================
function faceMat(draw) { const tex = canvasTex(256, 256, g => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
const eyes = (g, rx, ry, pr, dx = 0, dy = 0) => { for (const x of [94, 162]) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 104, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + dx, 104 + dy, pr, 0, 7); g.fill(); } };
const brows = (g, inner, outer) => { g.lineWidth = 7; g.beginPath(); g.moveTo(74, outer); g.lineTo(110, inner); g.moveTo(182, outer); g.lineTo(146, inner); g.stroke(); };
const FX = {
  terror: faceMat(g => { eyes(g, 21, 23, 6); brows(g, 60, 74); g.beginPath(); g.ellipse(128, 176, 20, 22, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(114, 157, 28, 7); }),
  side: faceMat(g => { eyes(g, 20, 21, 7, 11, 2); brows(g, 62, 76); g.lineWidth = 6; g.beginPath(); g.moveTo(100, 174); g.lineTo(112, 167); g.lineTo(124, 175); g.lineTo(136, 167); g.lineTo(150, 175); g.stroke(); }),
  tremble: faceMat(g => { eyes(g, 20, 22, 6); brows(g, 60, 78); g.lineWidth = 6; g.beginPath(); g.moveTo(100, 176); g.lineTo(112, 168); g.lineTo(124, 177); g.lineTo(136, 168); g.lineTo(150, 176); g.stroke(); }),
  creep: faceMat(g => { for (const x of [94, 162]) { g.fillStyle = '#050505'; g.beginPath(); g.ellipse(x, 98, 20, 24, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 98, 5.5, 0, 7); g.fill(); }
    g.fillStyle = '#080808'; g.beginPath(); g.moveTo(50, 134); g.quadraticCurveTo(128, 236, 206, 134); g.quadraticCurveTo(128, 172, 50, 134); g.fill();
    g.fillStyle = '#f6f3e6'; g.beginPath(); g.moveTo(64, 146); g.quadraticCurveTo(128, 212, 192, 146); g.quadraticCurveTo(128, 178, 64, 146); g.fill();
    g.clip(); g.strokeStyle = '#080808'; g.lineWidth = 3; for (let x = 80; x <= 176; x += 16) { g.beginPath(); g.moveTo(x, 148); g.lineTo(x, 196); g.stroke(); } }),
};
const setFace = (a, e) => { if (FX[e]) a.userData.face.material = FX[e]; else K.face(a, e); };

// ================= cast =================
const THEO = { skin: K.SKINS.tan, shirt: { type: 'hoodie', color: '#e0a51e', color2: '#ffffff' }, pants: { color: '#3a4a63', jeans: true }, shoes: '#ffffff', hair: { type: 'short', color: '#1e1512' } };
const EXTRA = { skin: '#c3c8cf', shirt: { type: 'blazer', color: '#26282d', tie: '#6b1018' }, pants: { color: '#1d1e22' }, shoes: '#0d0d0d', hair: { type: 'short', color: '#0a0a0b' } };
const IVY = { skin: K.SKINS.light, shirt: { type: 'stripe', color: '#2a9d8f', color2: '#e9f5f3', long: true }, pants: { color: '#5b3a7a' }, shoes: '#e76f51', hair: { type: 'bun', color: '#a8431f' } };
const TEACH = { skin: K.SKINS.beige, shirt: { type: 'blazer', color: '#6b3f73', tie: '#2f5d50' }, pants: { color: '#33303a' }, shoes: '#1d1d1d', hair: { type: 'bun', color: '#8c8c90' }, face: 'neutral' };
const theo = K.makeR6(THEO), him = K.makeR6(EXTRA), ivy = K.makeR6(IVY), teacher = K.makeR6(TEACH); scene.add(theo, him, ivy, teacher);
setFace(him, 'creep');
const cs = ['#c0392b', '#2e6db4', '#3b8f4c', '#8e5bb5', '#d9722e', '#3f4a5c', '#d45d8a', '#4aa3b5', '#7a8f2f'], c2 = ['#ffffff', '#f1d27a', '#22262e'];
const hairT = ['long', 'short', 'buzz', 'bun', 'cap', 'long', 'short'], hairC = ['#3b2418', '#c98f3c', '#17120f', '#6b3a1e', '#e0c07a', '#4a2c1c'];
const shirtT = ['tee', 'stripe', 'plaid', 'polo', 'hoodie'], skinK = Object.values(K.SKINS), FN = ['smile', 'neutral', 'happy', 'smile', 'smug'];
const kidSpec = i => ({ skin: skinK[(i * 3 + 1) % 5], shirt: { type: shirtT[(i * 2) % 5], color: cs[(i * 4 + 1) % 9], color2: c2[i % 3] }, pants: { color: ['#2c3e63', '#40434a', '#6a5a44'][i % 3], jeans: i % 3 === 0 }, hair: { type: hairT[(i * 3) % 7], color: hairC[(i * 5) % 6], cap: cs[(i * 2) % 9] }, face: FN[i % 5] });

// ================= room =================
const COLS = [-9.6, -4.8, 0, 4.8, 9.6], ROWS = [-7, -2, 3, 8], X0 = 13.4, Z0 = -14, Z1 = 18, HH = 10;
const windowM = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d4a5a'); gr.addColorStop(1, '#8496a5'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(8); g.fillStyle = 'rgba(30,42,46,.9)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 32, h - 8, 26 + r() * 22, 0, 7); g.fill(); } g.strokeStyle = 'rgba(225,238,248,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 130; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 16); g.stroke(); } }) });
const tube = new THREE.MeshBasicMaterial({ color: 0xffffff });
{ const g = new THREE.Group(); scene.add(g);
  const ft = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c9cdc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#93a29d'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }, [7, 8]);
  const fl = mesh(new THREE.PlaneGeometry(X0 * 2, Z1 - Z0), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 }), false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, (Z0 + Z1) / 2); g.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#d8d6c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#56776d'; c.fillRect(0, h * 0.64, w, h); c.fillStyle = '#efeee4'; c.fillRect(0, h * 0.625, w, 6); }), roughness: 0.9 });
  const wall = (w, x, z, ry) => { const m = mesh(new THREE.PlaneGeometry(w, HH), wallM, false); m.position.set(x, HH / 2, z); m.rotation.y = ry; g.add(m); };
  wall(X0 * 2, 0, Z0, 0); wall(X0 * 2, 0, Z1, Math.PI); wall(Z1 - Z0, -X0, 2, Math.PI / 2); wall(Z1 - Z0, X0, 2, -Math.PI / 2);
  const ce = mesh(new THREE.PlaneGeometry(X0 * 2, Z1 - Z0), mat('#c9cbc8'), false); ce.rotation.x = Math.PI / 2; ce.position.set(0, HH, 2); g.add(ce);
  for (const x of [-7, 0, 7]) for (const z of [-7, 3, 12]) { const t = box(4.4, 0.12, 0.9, tube); t.castShadow = false; t.position.set(x, HH - 0.1, z); g.add(t); }
  const fm = mat('#eeeeea');
  for (const z of [-8, 0, 8]) for (const sx of [-1, 1]) { if (sx > 0 && z === 8) continue; const w = mesh(new THREE.PlaneGeometry(5, 4), windowM, false); w.position.set(sx * (X0 - 0.06), 6.2, z); w.rotation.y = -sx * Math.PI / 2; g.add(w);
    for (const [h, d, dy, dz] of [[4.3, 0.2, 0, -2.5], [4.3, 0.2, 0, 2.5], [4, 0.14, 0, 0], [0.2, 5.2, 2, 0], [0.3, 5.4, -2.05, 0]]) { const b = box(0.2, h, d, fm); b.castShadow = false; b.position.set(sx * (X0 - 0.1), 6.2 + dy, z + dz); g.add(b); } }
  const bd = mesh(new THREE.PlaneGeometry(13, 4.4), new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTex(1024, 346, (c, w, h) => { c.fillStyle = '#24483c'; c.fillRect(0, 0, w, h); const r = rng(3); c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 60; i++) c.fillRect(r() * w, r() * h, 180, 10); c.fillStyle = '#eef3ea'; c.font = '700 74px CapFont'; c.fillText('Room 13', 50, 100); c.font = '700 50px CapFont'; c.fillText('Students: 20', 50, 190); c.strokeStyle = '#eef3ea'; c.lineWidth = 5; c.beginPath(); c.arc(840, 170, 74, 0, 7); c.moveTo(840, 170); c.lineTo(840, 112); c.moveTo(840, 170); c.lineTo(884, 190); c.stroke(); }) }), false); bd.position.set(0, 5.4, Z0 + 0.12); g.add(bd);
  for (const y of [3.1, 7.7]) { const b = box(13.4, 0.22, 0.2, mat('#8a6440')); b.position.set(0, y, Z0 + 0.12); g.add(b); }
  // back wall: cork board, shelf with books, coat hooks
  const cork = box(8, 3.6, 0.1, mat('#b08655')); cork.position.set(-6.6, 6, Z1 - 0.1); g.add(cork);
  ['#e9e4c9', '#cfe3ef', '#f3cdd0', '#d5ecd0', '#f1d9a9', '#e9e4c9'].forEach((c, i) => { const p = box(1.5, 1.2, 0.05, mat(c)); p.position.set(-9 + (i % 3) * 2.4, 6.8 - Math.floor(i / 3) * 1.6, Z1 - 0.2); p.rotation.z = (i % 2 - 0.5) * 0.12; g.add(p); });
  const sh = box(9, 2.6, 1.2, mat('#7a5232')); sh.position.set(7, 1.3, Z1 - 0.7); g.add(sh);
  for (let i = 0; i < 12; i++) { const b = box(0.42, 1 + (i % 3) * 0.2, 0.8, mat(cs[i % 9])); b.position.set(3.4 + i * 0.5, 3.2, Z1 - 0.7); g.add(b); }
  const dr = box(2.6, 6.2, 0.16, mat('#7b4b2c')); dr.position.set(X0 - 0.1, 3.1, 9); dr.rotation.y = Math.PI / 2; g.add(dr);
}
function desk() { const g = new THREE.Group(), leg = mat('#2b2e33'), blue = mat('#44688f');
  const top = rbox(3.3, 0.18, 2.0, mat('#d3b98d', { roughness: 0.5 }), 0.05); top.position.y = 2.95; g.add(top);
  for (const x of [-1.5, 1.5]) for (const z of [-0.85, 0.85]) { const l = box(0.12, 2.9, 0.12, leg); l.position.set(x, 1.45, z); g.add(l); }
  const s = box(2, 0.18, 1.7, blue); s.position.set(0, 1.6, 2.5); g.add(s); const b = box(2, 1.2, 0.14, blue); b.position.set(0, 2.7, 3.38); g.add(b);
  for (const x of [-0.9, 0.9]) for (const z of [1.75, 3.3]) { const l = box(0.1, 1.6, 0.1, leg); l.position.set(x, 0.8, z); g.add(l); }
  return g; }
// seats: 0..19; Theo = row 3 col 2, Ivy = row 2 col 2
const seats = []; let n = 0;
ROWS.forEach((z, r) => COLS.forEach((x, c) => { const d = desk(); d.position.set(x, 0, z); scene.add(d); let kid;
  if (r === 3 && c === 2) kid = theo; else if (r === 2 && c === 2) kid = ivy; else { kid = K.makeR6(kidSpec(n++)); scene.add(kid); }
  if ((r * 5 + c) % 3 && kid !== theo) { const bk = box(1.1, 0.16, 0.8, mat(cs[(r * 5 + c * 2) % 9])); bk.position.set(x - 0.7, 3.12, z); bk.rotation.y = 0.2; d.attach(bk); }
  seats.push({ x, z: z + 2.5, d, kid, r, c }); }));
const TS = seats[17], IS = seats[12], AS = seats[7];
// the old wooden chair, no desk
const CH = V(0, 0, 14.4); const chair = new THREE.Group(); chair.position.copy(CH); scene.add(chair);
{ const w = mat('#4b2f1e', { roughness: 0.8 }); const s = box(2.1, 0.2, 1.8, w); s.position.y = 1.6; chair.add(s);
  for (const x of [-0.92, 0.92]) { const p = box(0.18, 4.3, 0.18, w); p.position.set(x, 2.15, 0.85); chair.add(p); const f = box(0.18, 1.6, 0.18, w); f.position.set(x, 0.8, -0.8); chair.add(f); }
  for (const y of [2.7, 3.4, 4.1]) { const b = box(1.9, 0.32, 0.12, w); b.position.set(0, y, 0.85); chair.add(b); } }
// teacher's clipboard
const clip = new THREE.Group(); { const b = rbox(1.3, 1.7, 0.1, mat('#7a4e2b'), 0.04); clip.add(b); const p = box(1.1, 1.45, 0.03, mat('#f5f4ec')); p.position.set(0, -0.05, 0.06); clip.add(p); } scene.add(clip);
const td = box(5.4, 2.9, 2, mat('#6e4a2d')); td.position.set(8, 1.45, -11); scene.add(td);

// ================= class photo (3D scene rendered once to a texture) =================
const PW = 2100, PH = 2000; const photoRT = new THREE.WebGLRenderTarget(PW, PH, { type: THREE.HalfFloatType, samples: 4 }); photoRT.texture.anisotropy = 8;
{ const ps = new THREE.Scene(); ps.background = new THREE.Color('#6f8ea6');
  ps.add(new THREE.HemisphereLight(0xf2f5fa, 0x777266, 1.9)); const l = new THREE.DirectionalLight(0xfff2dc, 1.8); l.position.set(-6, 14, 18); ps.add(l);
  const all = [...Array(18)].map((_, i) => kidSpec(i)); all.splice(2, 0, IVY); all.splice(9, 0, THEO, EXTRA); // 21
  let i = 0; [4, 4, 4, 4, 5].forEach((cnt, row) => { for (let k = 0; k < cnt; k++, i++) { const sp = all[i], a = K.makeR6({ ...sp, face: ['smile', 'happy', 'laugh'][i % 3] }); a.position.set((k - (cnt - 1) / 2) * 4.1, row * 1.75, -row * 1.7); ps.add(a); a.userData.arms.forEach((m, j) => m.rotation.z = j ? 0.03 : -0.03);
    if (sp === THEO) ps.userData.t = a.position; if (sp === EXTRA) { setFace(a, 'creep'); a.userData.headP.rotation.y = -0.95; a.userData.headP.rotation.x = 0.05; } } });
  for (let r = 1; r < 5; r++) { const b = box(21, r * 1.75, 1.7, mat('#5a4a3c')); b.position.set(0, r * 0.875, -r * 1.7); ps.add(b); }
  const g = mesh(new THREE.PlaneGeometry(60, 30), mat('#6f9a55'), false); g.rotation.x = -Math.PI / 2; ps.add(g);
  const pc = new THREE.PerspectiveCamera(24, PW / PH, 0.1, 200); pc.position.set(0, 9, 51); pc.lookAt(0, 6.3, 0); pc.updateMatrixWorld(true); ps.updateMatrixWorld(true);
  renderer.setRenderTarget(photoRT); renderer.render(ps, pc); renderer.setRenderTarget(null);
  const p = ps.userData.t.clone().add(V(2.05, 4.5, 0)).project(pc); scene.userData.pair = [p.x / 2, p.y / 2]; }
const PSX = 1.89, PSY = 1.8;
const photo = new THREE.Group(); scene.add(photo); { const b = box(PSX + 0.22, PSY + 0.42, 0.03, mat('#f7f5ee')); photo.add(b); const p = mesh(new THREE.PlaneGeometry(PSX, PSY), new THREE.MeshBasicMaterial({ map: photoRT.texture }), false); p.position.set(0, 0.08, 0.02); photo.add(p); }
photo.position.set(0, 3.35, 8.05); photo.rotation.set(-1.15, 0, 0); // on his desk; top edge away from him
photo.updateMatrixWorld(true);
const onPhoto = (x, y, d = 0) => photo.localToWorld(V(x * PSX, y * PSY + 0.08, d));
const PU = onPhoto(0, 1).sub(onPhoto(0, 0)).normalize();

// ================= lights =================
hemi.color.set(0xdfe8f0); hemi.groundColor.set(0x55584f); sun.color.set(0xdce6f2);
const key = new THREE.PointLight(0xfff0e0, 1, 0, 1); scene.add(key);
const red = new THREE.PointLight(0x9fc4b0, 0, 12, 1.4); scene.add(red);

// ================= events =================
EVENTS.push({ t: 0, type: 'drone', d: DUR }, { t: 0.02, type: 'sting' }, { t: TL.l05, type: 'creak' }, { t: TL.l08, type: 'sting' }, { t: TL.l09, type: 'heart', n: 4 }, { t: TL.l10, type: 'breath' },
  { t: TL.l12, type: 'creak' }, { t: TL.l13, type: 'card' }, { t: W_('l16', 4), type: 'sting' }, { t: TL.l18, type: 'slam' }, { t: TL.l20, type: 'shh' }, { t: TL.l21, type: 'heart', n: 3 }, { t: TL.l22, type: 'whisper' });

// ================= poses =================
const HERE = W_('l16', 4), SWAP = TL.l16 + 0.35;
function seat(a, x, z, t, k = 0) { K.resetPose(a); a.position.set(x, 0.2, z); a.rotation.set(0, Math.PI, 0); K.sit(a); const u = a.userData; u.arms[0].rotation.set(-1.0, 0, 0.12); u.arms[1].rotation.set(-1.0, 0, -0.12); u.body.scale.y = 1 + 0.006 * Math.sin(t * 2.4 + k); u.headP.rotation.z = 0.04 * Math.sin(t * 1.3 + k); }
function stand(a, x, z, ry) { K.resetPose(a); a.position.set(x, 0, z); a.rotation.set(0, ry, 0); }
// leaning over someone's shoulder from behind
function loom(a, x, z, lean) { stand(a, x, z, Math.PI); a.position.y = 0.85; const u = a.userData; u.body.rotation.x = 0.32 * lean; u.headP.rotation.x = -0.26 * lean; u.arms[0].rotation.x = -0.5 * lean; u.arms[1].rotation.x = -0.5 * lean; }
function pose(t) {
  seats.forEach((s, i) => { if (s.kid !== theo) seat(s.kid, s.x, s.z, t, i * 1.7); });
  // teacher
  stand(teacher, 1.5, -10.6, 0); K.idle(teacher, t); { const u = teacher.userData; u.arms[0].rotation.set(-1.15, 0, 0.3); u.arms[1].rotation.set(-1.15, 0, -0.3); u.headP.rotation.set(t >= TL.l15 && t < TL.l16 ? -0.05 : 0.3, 0, 0); clip.position.set(1.5, 3.4, -8.75); clip.rotation.set(-0.8, Math.PI, 0); setFace(teacher, t >= TL.l15 && t < TL.l16 ? 'sleepy' : 'neutral'); }
  const u = theo.userData, h = him.userData, iv = ivy.userData; him.visible = true;
  setFace(him, 'creep');
  // --- the extra kid
  if (t < TL.l02) { loom(him, 1.38, 12.2, 1 + 0.25 * ease(t / 1.2)); h.headP.rotation.z = -0.12 - 0.2 * ease(t / 1.2); }
  else if (t < TL.l10) { seat(him, CH.x, CH.z, t); if (t >= TL.l05) h.headP.rotation.z = 0.35 * ease((t - TL.l05) / 0.6); if (t >= TL.l09) { loom(him, 1.5, 13.8, 0.4); } }
  else if (t < W_('l11', 1)) { loom(him, 1.3, 12.2 - 0.2 * ease((t - TL.l10) / 0.5), 1.15); h.headP.rotation.z = -0.3; }
  else if (t < SWAP) him.visible = false;
  else if (t < TL.l22) { seat(him, TS.x, TS.z, t); if (t < TL.l18) h.arms[1].rotation.set(0, 0, 2.95 * easeOut((t - HERE + 0.12) / 0.16)); h.headP.rotation.z = t > TL.l17 ? 0.17 * ease((t - TL.l17) / 0.3) : 0; if (t > TL.l18) h.headP.rotation.y = -0.6 * ease((t - TL.l18) / 0.3); }
  else him.visible = false;
  // --- Theo
  if (t < SWAP) { seat(theo, TS.x, TS.z, t); setFace(theo, 'terror');
    if (t < TL.l02) u.body.position.x = 0.012 * Math.sin(t * 50);
    else if (t < TL.l04) setFace(theo, 'side'); else if (t < TL.l06) setFace(theo, 'worried');
    else if (t < TL.l08) { u.headP.rotation.x = 0.42; setFace(theo, 'worried'); }
    else if (t < TL.l09) { u.headP.rotation.x = 0.3 * (1 - ease((t - TL.l08) / 0.25)); }
    else if (t < TL.l11) { setFace(theo, t < TL.l10 ? 'side' : 'tremble'); u.body.position.x = 0.018 * Math.sin(t * 48); }
    else if (t < TL.l13) { const k = ease((t - TL.l11) / 0.4); u.headP.rotation.y = 1.45 * k; u.body.rotation.y = 0.9 * k; }
    else if (t < TL.l14) { setFace(theo, 'sleepy'); u.body.scale.y = 1 + 0.03 * Math.sin((t - TL.l13) * 4); u.headP.rotation.x = -0.1; }
    else { setFace(theo, 'smile'); if (t > TL.l15) u.arms[1].rotation.set(-1.0 - 0.8 * ease((t - TL.l15) / 0.4), 0, 0.1); if (t > TL.l16) setFace(theo, 'grin'); } }
  else if (t < TL.l19) { stand(theo, 0, 13.7, Math.PI); u.headP.rotation.x = 0.12; u.arms[0].rotation.set(-0.5, 0, -0.4); u.arms[1].rotation.set(-0.5, 0, 0.4); setFace(theo, 'terror'); }
  else if (t < TL.l20) { const b = t < mid('l19', 'l20'); if (b) { stand(theo, 2.4, 1.2, Math.PI); K.armsUp(theo, t); u.body.position.y = 2 + 0.6 * Math.abs(Math.sin(t * 9)); setFace(theo, 'terror'); } else { stand(theo, 2.3, -5.7, -Math.PI / 2); u.arms[1].rotation.set(-1.75, 0, 0.45 * Math.sin(t * 22)); u.headP.rotation.y = -0.75; setFace(theo, 'terror'); } }
  else { loom(theo, t < TL.l22 ? 1.15 : 1.38, t < TL.l22 ? 7.7 : 7.2, t < TL.l22 ? 0.3 : 1.05); setFace(theo, t < TL.l22 ? 'worried' : 'terror'); if (t >= TL.l22) u.headP.rotation.z = -0.12; }
  // --- Ivy: calm, then the only one who sees him
  if (t >= TL.l20) { const k = ease((t - TL.l20) / 0.5); setFace(ivy, t < W_('l20', 2) ? 'side' : 'tremble'); iv.headP.rotation.y = t < TL.l21 ? -0.45 * k : 0; iv.body.position.x = (t > W_('l20', 3) ? 0.022 : 0) * Math.sin(t * 52); if (t >= TL.l21) { iv.arms[0].rotation.set(-1.35, 0, 0.3); iv.arms[1].rotation.set(-1.35, 0, -0.3); } if (t >= TL.l22) setFace(ivy, 'terror'); } else setFace(ivy, 'neutral');
  chair.rotation.x = t >= TL.l12 && t < TL.l13 ? 0.09 * Math.sin((t - TL.l12) * 11) * Math.exp(-(t - TL.l12) * 1.5) : 0; chair.rotation.y = t >= TL.l11 && t < SWAP ? 0.35 : 0;
  photo.visible = t >= TL.l06 && t < TL.l09;
}

scene.traverse(o => { if (o.userData.legs) o.userData.legs.forEach(l => { l.children[1].position.y -= 0.02; }); }); // sole vs leg z-fighting
// ================= shots =================
const S_ = []; const shot = (t0, t1, fn, fov = 40, o = {}) => S_.push({ t0, t1, fn, fov, ...o });
const L = (a, b, u) => a.clone().lerp(b, u);
const TF = V(0, 4.8, 10.1), IF = V(0, 4.8, 5.1), CF = V(0, 4.8, 14.1); // seated face centres
const f = (o, x, y, z) => o.clone().add(V(x, y, z));
const NOI = { hide: [12] };
// 1: cold open: Theo's face, HIM right behind
const hook = (o, u) => [L(f(o, 0.2, 0.15, -5.5), f(o, 0.27, 0.15, -4.7), easeOut(u)), f(o, 0.52, 0.05, 0)];
shot(0, W_('l01', 5), u => hook(TF, u), 38, NOI);
shot(W_('l01', 5), TL.l02, u => [L(V(5.0, 5.3, 8.4), V(4.4, 5.3, 8.8), u), V(0.5, 4.8, 11.0)], 36, { hide: [18, 13] });
// 2: the rule
shot(TL.l02, mid('l02', 'l03'), u => [L(V(9, 8.6, -12), V(7, 8, -10.8), u), V(-0.5, 3, 6)], 50);
shot(mid('l02', 'l03'), TL.l03, u => [L(V(2.2, 5.6, 8.6), V(1.8, 5.5, 9.4), u), f(CF, 0, -0.5, 0)], 40);
shot(TL.l03, W_('l03', 5), u => [L(f(TF, -1.2, 0.2, -2.9), f(TF, -0.9, 0.15, -2.6), u), f(TF, 0.1, -0.1, 0)], 40, NOI);
shot(W_('l03', 5), TL.l04, u => [L(f(CF, 0.3, 0.1, -3.2), f(CF, 0.1, 0.05, -2.3), u), f(CF, 0, -0.05, 0)], 38, { hide: [17] });
shot(TL.l04, TL.l05, u => [L(V(0, 9.7, -11.5), V(0, 9.6, -9.5), u), V(0, 2, 2.2)], 72);
shot(TL.l05, TL.l06, u => [L(V(3.9, 7.8, 8.4), V(3.4, 7.2, 9.2), u), V(0, 2.9, 14.2)], 44);
// 3: the class photo
shot(TL.l06, TL.l07, u => [L(V(1.9, 6.6, 9.3), V(1.5, 6.3, 9.1), u), V(0.15, 3.3, 8.3)], 42);
shot(TL.l07, TL.l08, u => [L(onPhoto(0, 0, 4.3), onPhoto(0, 0, 3.7), u), onPhoto(0, 0)], 40, { up: PU, noTheo: 1 });
{ const [px, py] = scene.userData.pair; shot(TL.l08, W_('l08', 2), u => [L(onPhoto(px, py, 1.5), onPhoto(px, py, 1.15), easeOut(u)), onPhoto(px, py - 0.02)], 40, { up: PU, noTheo: 1 }); }
shot(W_('l08', 2), TL.l09, u => [L(f(TF, -0.5, 0.1, -2.7), f(TF, -0.4, 0.1, -2.3), u), f(TF, 0.1, -0.1, 0)], 40, NOI);
// 4: don't turn around
shot(TL.l09, TL.l10, u => [L(f(TF, 0, 0.2, -5.2), f(TF, 0.1, 0.2, -4.7), u), f(TF, 0.4, 0.05, 0)], 38, NOI);
shot(TL.l10, TL.l11, u => [L(f(TF, 0.2, 0.1, -4.9), f(TF, 0.3, 0.1, -3.7), u), f(TF, 0.55, 0.08, 0)], 38, NOI);
shot(TL.l11, TL.l12, u => [L(f(TF, -3.6, 0.4, 1.0), f(TF, -3.0, 0.3, 1.6), u), f(TF, 0, -0.1, 0.3)], 40);
shot(TL.l12, TL.l13, u => [L(V(0.6, 5.0, 9.0), V(0.4, 4.7, 10.4), u), V(0, 2.6, 14.6)], 44, { noTheo: 1, hide: [17] });
// 5: follow
shot(TL.l13, W_('l13', 2), u => [L(f(TF, 0.6, 0.1, -4.3), f(TF, 0.5, 0.1, -3.9), u), f(TF, 0, 0.25, 0)], 40, NOI);
shot(W_('l13', 2), mid('l13', 'l14', 0.7), u => [L(V(-11.5, 7.8, -9), V(-9.5, 7.2, -9.5), u), V(1, 3.4, 3)], 48);
shot(mid('l13', 'l14', 0.7), TL.l14, u => [L(V(-3, 5.2, -9.4), V(1.5, 5.2, -9.4), u), V(1, 4.2, 0)], 48);
// 6: attendance
shot(TL.l14, W_('l14', 3), u => [L(V(0.2, 5.2, -3.8), V(0.4, 5.2, -4.4), u), V(1.3, 4.4, -10.6)], 42, { hide: [2] });
shot(W_('l14', 3), TL.l15, u => [L(V(-1.6, 5.4, -6.4), V(-1.2, 5.3, -6.8), u), V(1.5, 4.3, -10)], 38, { hide: [2] });
shot(TL.l15, TL.l16, u => [L(V(1.3, 4.8, -7.2), V(1.4, 4.8, -7.6), u), V(1.5, 4.6, -10.4)], 38, { hide: [2], noClip: 1 });
shot(TL.l16, SWAP, u => [L(f(TF, -0.7, 0.2, -3.3), f(TF, -0.6, 0.2, -3.0), u), f(TF, 0, 0, 0)], 42, NOI);
shot(SWAP, HERE - 0.05, u => [L(V(-4.6, 6.3, -9.6), V(-4, 6.2, -9), u), V(0, 4.6, 6)], 36, { noHim: 1 });
shot(HERE - 0.05, TL.l17, u => [L(f(TF, -0.9, 0.3, -5.8), f(TF, -0.8, 0.3, -5.2), u), f(TF, -0.62, 0.0, 0)], 46, NOI);
shot(TL.l17, TL.l18, u => [L(f(TF, 0.1, 0.05, -2.9), f(TF, 0.05, 0.05, -2.0), easeOut(u)), f(TF, 0, -0.05, 0)], 40, NOI);
shot(TL.l18, TL.l19, u => [L(V(4.6, 6.5, 5.4), V(4.2, 6.4, 5.8), u), V(0.2, 4.4, 11.6)], 44, { hide: [18, 13, 12] });
// 7: nobody can see me
shot(TL.l19, mid('l19', 'l20'), u => [L(V(1.4, 5.0, -9.0), V(1.5, 5.0, -8.0), u), V(1.7, 4.2, 1)], 46, { hide: [2] });
shot(mid('l19', 'l20'), TL.l20, u => [L(V(1.0, 5.4, -12.4), V(1.1, 5.4, -11.8), u), V(1.05, 4.3, -4.8)], 50, { hide: [3], noTeach: 1 });
// 8: except the girl
shot(TL.l20, W_('l20', 3), u => [L(f(IF, -1.9, 0.5, -3.7), f(IF, -1.6, 0.45, -3.3), u), f(IF, 0.2, -0.05, 0)], 42, { hide: [7, 17], noHim: 1 });
shot(W_('l20', 3), TL.l21, u => [L(f(IF, 0.9, 0.1, -2.7), f(IF, 0.7, 0.1, -2.2), u), f(IF, 0.15, -0.05, 0)], 40, { hide: [7, 17], noHim: 1 });
shot(TL.l21, TL.l22, u => [L(f(IF, 0, 1.0, -3.2), f(IF, 0, 0.8, -2.8), u), f(IF, 0, -0.55, -0.2)], 44, { hide: [7, 17], noHim: 1 });
shot(TL.l22, DUR + 1, u => hook(IF, -0.1 + 0.1 * u), 38, { hide: [7, 17], noHim: 1 });

// ================= captions + follow card =================
const CAPS = [], VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), s = VOW[id]; if (s.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: id === 'l01' && !i ? 0 : t0 + s[i], t1: t0 + (i + 1 < ws.length ? s[i + 1] : s[i + 1] + 0.12), w })); };
Object.entries({ l01: 'The kid behind me is NOT real.', l02: 'In this town, every class has one extra kid.', l03: 'And if you spot him, NEVER let him know.', l04: 'Twenty desks.', l05: 'Twenty-one kids.', l06: 'I check the class photo.', l07: "Everybody's looking at the camera.", l08: "He's looking at ME.", l09: "Don't turn around.", l10: "Don't turn around.", l11: 'I turned around.', l12: 'Empty chair.', l13: 'Follow, and count YOUR class tomorrow.', l14: 'Then the teacher calls my name.', l15: '"Theo?"', l16: 'And a voice says, "HERE."', l17: "It's HIM.", l18: 'In MY seat.', l19: 'Now nobody can see me.', l20: 'Except the girl in front of me.', l21: "She's shaking.", l22: 'And she whispers,' }).forEach(([a, b]) => say(a, b));
const cardEl = document.createElement('div');
cardEl.style.cssText = 'position:absolute;left:0;right:0;top:230px;display:none;flex-direction:column;align-items:center;text-align:center;font-family:CapFont,sans-serif;font-weight:700';
cardEl.innerHTML = '<div id="e1" style="font-size:84px;line-height:1.05;color:#fff;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.85)">new town every day</div><div id="e2" style="margin-top:26px;padding:12px 46px;border-radius:24px;background:#e62117;font-size:70px;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;border:6px solid #000">follow</div>';
wrap.appendChild(cardEl);
function setCaption(t) { const c = CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0]; if (!c) { capEl.textContent = ''; return; } K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px'; }
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,6,10,.6) 100%)'; wrap.insertBefore(vig, capEl);

// ================= render =================
window.renderAt = (t) => {
  pose(t);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)); const [pos, tgt] = sh.fn(u);
  const hidden = sh.hide || [];
  seats.forEach((s, i) => { const v = !hidden.includes(i); s.d.visible = v; if (s.kid !== theo) s.kid.visible = v; });
  teacher.visible = !sh.noTeach; if (sh.noTheo) theo.visible = false; if (sh.noHim) him.visible = false; clip.visible = !sh.noClip && !sh.noTeach;
  // mood: normal class -> darker and greener once he moves; flicker on the big beats
  let m = t < TL.l02 ? 0.5 : t < TL.l08 ? 0.95 : t < TL.l13 ? 0.55 : t < SWAP ? 0.95 : 0.42;
  for (const b of [TL.l08, TL.l11, HERE - 0.05, TL.l22]) { const d = t - b; if (d >= 0 && d < 0.32) m *= Math.sin(d * 60) > 0.2 ? 0.45 : 1; }
  hemi.intensity = 1.6 * m; sun.intensity = 1.7 * m; tube.color.setScalar(0.25 + 0.85 * m); windowM.color.setScalar(0.45 + 0.5 * m);
  const lt = t - sh.t0, bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.04 : 0) * bounce);
  const dist = pos.distanceTo(tgt); camera.up.copy(sh.up || V(0, 1, 0)); camera.position.copy(pos);
  const wob = Math.min(0.03, dist * 0.006); camera.position.x += Math.sin(t * 1.7) * wob; camera.position.y += Math.sin(t * 2.3) * wob;
  let shake = 0; for (const e of EVENTS) { const d = t - e.t; if (e.type === 'sting' && d >= 0 && d < 0.25) shake += (0.25 - d) * 0.6; }
  camera.position.x += Math.sin(t * 90) * shake * 0.035 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.035 * dist;
  camera.near = clamp(dist * 0.02, 0.01, 0.3); camera.setViewOffset(K.W, K.H, 0, sh.dy ?? 130, K.W, K.H); camera.lookAt(tgt); // subject sits above the captions
  key.position.copy(pos).add(V(-0.25 * dist, 0.35 * dist, 0)); key.intensity = (0.75 + 0.5 * m) * dist;
  const ext = clamp(dist * 1.3, 8, 26); Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 200 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(-24, 44, -16));
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.07 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t);
  const card = t >= TL.l13 && t < TL.l14; cardEl.style.display = card ? 'flex' : 'none';
  if (card) { const dt = t - TL.l13; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.2 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.2) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

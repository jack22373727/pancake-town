// ep16 "Two Lilas" — in this town a person sometimes comes home twice: one is real, one is not, and you can only let ONE in.
// Clue: the real Lila wears her daisy on the side shown in the family photo; the fake (screen-left from inside) wears it on the other side.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
import * as C from '/engine/cine.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { V, clamp, lerp, ease, easeOut, rng, mat, box, rbox, mesh, canvasTex } = K;
const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi, composer, bokeh, bloom, grade } = C.setup(wrap, { exposure: 1.15, bg: 0x101a38, fog: 0x16234a, fogNear: 45, fogFar: 170, aperture: 0.001, maxblur: 0.007, bloom: 0.45, bloomThreshold: 1.0, warm: 0.03, hemi: 1.0, sun: 1.3, vignette: 0.36 });
await K.styleCaption(capEl);
const J = async f => (await fetch('/episodes/ep16/voice/' + f)).json();
const TL = await J('timeline.json'), VOW = await J('vow.json');
for (const k in TL) TL[k] = Math.max(0, +(TL[k] - 0.12).toFixed(3)); // voice starts on frame 1
const W_ = (id, i) => TL[id] + VOW[id][i];
const DUR = W_('l51', 3) + 0.1;
const EVENTS = [], VO = [], CAPS = [], PI = Math.PI;
const ev = (type, t, o = {}) => EVENTS.push({ type, t, ...o });
const glow = (c, k = 2) => { const q = new THREE.Color(c); q.multiplyScalar(k); return new THREE.MeshBasicMaterial({ color: q }); };
const envMap = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

// ================= the street: homes along x, front walls at z = 0 facing +z; road at z = 17 =================
const world = new THREE.Group(); scene.add(world);
K.ground(world, '#3f7a3c', 500); K.street(world, 300, 17);
const onM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.25, 0.5) }), offM = mat('#39424f', { roughness: 0.25, metalness: 0.3 }), brass = mat('#8a6a3a', { metalness: 0.7, roughness: 0.35 });
const haloT = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,205,130,.75)'); r.addColorStop(0.35, 'rgba(255,180,90,.22)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const haloM = new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.38 });
const winOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.66, 0.32) }), winOff = mat('#1b2740', { roughness: 0.15, metalness: 0.4 });
const HOMES = {}, soft = [];
const BY = 8.0, BZ = 0.62, BS = 1.45;                       // the three lights above a door
function home(id, x, wall, door, roofC, back = false) {
  const g = new THREE.Group(); g.position.set(x, 0, back ? 34 : 0); if (back) g.rotation.y = PI; world.add(g);
  const st = canvasTex(256, 256, (c, w, h) => { c.fillStyle = wall; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 26) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y, w, 4); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y + 4, w, 3); } }, [2, 2]);
  const wm = new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), tr = mat('#f3efe6');
  const bx = (w, h, d, px, py, pz, m) => { const b = box(w, h, d, m); b.position.set(px, py, pz); g.add(b); return b; };
  bx(7.2, 10.6, 0.5, -5.4, 5.3, -0.25, wm); bx(7.2, 10.6, 0.5, 5.4, 5.3, -0.25, wm); bx(3.6, 4.2, 0.5, 0, 8.5, -0.25, wm);
  for (const s of [-1, 1]) { bx(0.35, 6.4, 0.75, s * 1.85, 3.3, -0.2, tr); bx(0.4, 10.6, 0.7, s * 9, 5.3, -0.25, tr); }
  bx(4.05, 0.35, 0.75, 0, 6.55, -0.2, tr);
  const wins = []; for (const s of [-1, 1]) { bx(3.4, 3.7, 0.2, s * 5.6, 4.5, 0.05, tr); wins.push(bx(2.9, 3.2, 0.24, s * 5.6, 4.5, 0.08, winOff)); bx(2.9, 0.12, 0.3, s * 5.6, 4.5, 0.1, tr); bx(0.12, 3.2, 0.3, s * 5.6, 4.5, 0.1, tr); bx(3.8, 0.2, 0.6, s * 5.6, 2.6, 0.2, tr);
    const pl = bx(3.2, 0.7, 0.8, s * 5.6, 0.75, 1.0, mat('#6d3b2a')); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.46, 1), mat(i % 2 ? '#3f7d3a' : '#c9566b', { flatShading: true })); b.position.set(s * 5.6 - 1.1 + i * 0.75, 1.3, 1.0); g.add(b); } }
  const sh = new THREE.Shape(); sh.moveTo(-10, 0); sh.lineTo(0, 5.4); sh.lineTo(10, 0); sh.lineTo(-10, 0);
  const rf = mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), mat(roofC, { roughness: 0.9 })); rf.position.set(0, 10.6, -11.4); g.add(rf);
  const gb = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), wm); gb.scale.set(0.93, 0.9, 1); gb.position.set(0, 10.6, 0.5); g.add(gb); bx(20.2, 0.35, 0.8, 0, 10.6, 0.4, tr);
  bx(9, 0.3, 4.6, 0, 0.15, 2.3, mat('#8b6a4c')); bx(5, 0.16, 1.2, 0, 0.08, 5.1, mat('#77593e')); const mt = bx(2.8, 0.05, 1.3, 0, 0.33, 1.2, mat('#7c3b34'));
  const path = bx(3.2, 0.06, 6, 0, 0.04, 7.6, mat('#a39d92'));
  // hallway seen through the open door
  const hall = new THREE.Group(); g.add(hall); const hw = new THREE.MeshStandardMaterial({ color: 0xd9a866, roughness: 0.9, emissive: 0xc9803a, emissiveIntensity: 0.42 });
  const hb = (w, h, d, px, py, pz, m) => { const b = box(w, h, d, m); b.position.set(px, py, pz); hall.add(b); return b; };
  hb(8, 9, 0.2, 0, 4.5, -7.5, hw); hb(0.2, 9, 7.2, -3.6, 4.5, -4, hw); hb(0.2, 9, 7.2, 3.6, 4.5, -4, hw); hb(8, 0.2, 7.2, 0, 0.2, -4, mat('#7a4d2c')); hb(8, 0.2, 7.2, 0, 8.6, -4, hw); hb(1.6, 2, 0.1, -1.4, 5.4, -7.35, mat('#5a3a22')); hb(1.3, 1.7, 0.12, -1.4, 5.4, -7.33, mat('#7fa6b8')); hb(1.2, 1.5, 0.1, 1.4, 5.2, -7.35, mat('#5a3a22')); 
  const dp = new THREE.Group(); dp.position.set(-1.68, 0.3, -0.2); g.add(dp); const dr = rbox(3.36, 6.1, 0.22, mat(door, { roughness: 0.45 }), 0.05); dr.position.set(1.68, 3.05, 0); dp.add(dr); for (const y of [1.6, 4.3]) for (const s of [-1, 1]) { const p = rbox(1.15, y > 3 ? 2.4 : 1.8, 0.1, mat(door, { roughness: 0.6 }), 0.04); p.position.set(1.68 + s * 0.74, y, 0.1); dp.add(p); } const kn = mesh(new THREE.SphereGeometry(0.16, 12, 8), brass); kn.position.set(3.05, 2.9, 0.26); dp.add(kn);
  // the lights
  bx(5.6, 0.42, 0.3, 0, BY + 0.72, 0.15, brass); const bulbs = [];
  for (let i = 0; i < 3; i++) { const px = (i - 1) * BS; bx(0.14, 0.3, 0.7, px, BY + 0.66, 0.42, brass); const c = mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.34, 14), brass); c.position.set(px, BY + 0.46, BZ); g.add(c);
    const b = mesh(new THREE.SphereGeometry(0.47, 20, 14), offM, false); b.position.set(px, BY - 0.06, BZ); g.add(b); const h = new THREE.Sprite(haloM); h.position.set(px, BY - 0.06, BZ + 0.3); h.scale.setScalar(2.6); g.add(h); soft.push(h); bulbs.push([b, h]); }
  HOMES[id] = { g, x, z: back ? 34 : 0, back, bulbs, wins, dp, hall, hw, n: 0 }; }
home('B', 24, '#a8543c', '#2f7d6d', '#5a3f3a'); home('F', -24, '#c98f86', '#3d5a8a', '#4b4a5c'); home('G', -48, '#a9b38a', '#7a4d2c', '#3f4a42'); home('H', 48, '#b3a3c4', '#33425f', '#454052');
home('a', -36, '#c9b28a', '#8a3a3a', '#4b4550', true); home('b', -12, '#8fb0a4', '#c98a2f', '#3d4454', true); home('c', 12, '#c4a0a8', '#2f4f6f', '#4a4040', true); home('d', 36, '#a0a8c0', '#6a3f5f', '#3d4454', true);
const setHome = (id, n, open = 0, order) => { const h = HOMES[id], on = Array.isArray(n) ? n : [0, 1, 2].map(i => i < n); h.n = on.filter(Boolean).length; h.bulbs.forEach(([b, s], i) => { b.material = on[i] ? onM : offM; s.visible = !!on[i]; }); h.wins.forEach(w => w.material = h.n ? winOn : winOff); h.dp.rotation.y = open * 1.75; h.hall.visible = open > 0.01; h.hw.emissiveIntensity = h.n ? 0.2 : 0.02; };
for (const [x, z, s] of [[-12.4, -5, 1.1], [12.3, -5, 1.2], [36, -4, 1], [-36, -5, 1.15], [0, 40, 1.1], [24, 41, 1.2], [-24, 40, 1]]) K.tree(world, x, z, s, Math.abs(x) + 3);
for (const s of [-1, 1]) K.fence(world, s > 0 ? 9.6 : -14.6, s > 0 ? 14.6 : -9.6, 1.5);
// street lamps
const LAMPS = [], lampM = glow('#ffd9a0', 2.4), iron = mat('#1b2233', { roughness: 0.5, metalness: 0.5 });
for (const [x, z] of [[-36, 11.6], [-12, 11.6], [12, 11.6], [36, 11.6], [-24, 22.6], [0, 22.6], [24, 22.6]]) { const p = mesh(new THREE.CylinderGeometry(0.13, 0.2, 9, 10), iron); p.position.set(x, 4.5, z); world.add(p); const s = z < 17 ? 1 : -1; const a = box(0.16, 0.16, 2.2, iron); a.position.set(x, 8.95, z + s); world.add(a); const b = mesh(new THREE.SphereGeometry(0.36, 12, 8), lampM, false); b.scale.y = 0.55; b.position.set(x, 8.7, z + s * 1.9); world.add(b); LAMPS.push(V(x, 8.1, z + s * 1.9)); }
const moon = mesh(new THREE.CircleGeometry(8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.25, 1.4), fog: false }), false); moon.position.set(-46, 62, -140); scene.add(moon);
const moon2 = moon.clone(); moon2.position.set(120, 46, 10); moon2.rotation.y = -PI / 2; scene.add(moon2);
{ const r = rng(8), p = []; for (let i = 0; i < 320; i++) { const a = r() * 6.283, e = 0.12 + r() * 1.1; p.push(Math.sin(a) * Math.cos(e) * 260, Math.sin(e) * 260, Math.cos(a) * Math.cos(e) * 260); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd2ff, size: 2.4, sizeAttenuation: false, fog: false }))); }

// lights-above-doors were ep13's rule: gone here. Homes just get porch glow.
for (const id in HOMES) HOMES[id].g.traverse(o => { if (o.isMesh && (o.material === brass || o.material === offM) && o.position.y > 7) o.visible = false; });
const sky = (stops) => canvasTex(4, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(0, 0, 4, 512); });
const SKY = { dusk: sky([[0, '#5a4a9a'], [0.35, '#c96a9a'], [0.6, '#ff9a6a'], [1, '#ffd08a']]), dawn: sky([[0, '#6fa0e0'], [0.4, '#f4b8b0'], [0.65, '#ffd890'], [1, '#fff0c0']]), night: sky([[0, '#0a1030'], [0.6, '#1c2a5c'], [1, '#3a3a78']]), red: sky([[0, '#1c0412'], [0.6, '#4a0c1c'], [1, '#8a1a24']]) };
// ================= rooms =================
const soft2 = []; const wh = mat('#f8f2e6', { roughness: 0.5 }), wood = mat('#8a5730', { roughness: 0.6 }), copper = mat('#c8703a', { metalness: 0.75, roughness: 0.28, envMap, envMapIntensity: 0.9 }), gold = mat('#f0a51e', { metalness: 0.8, roughness: 0.26, envMap, envMapIntensity: 0.75, emissive: 0x7a4a00, emissiveIntensity: 0.4 }), steel = mat('#dfe6ee', { metalness: 0.85, roughness: 0.22, envMap, envMapIntensity: 1 });
const plankT = canvasTex(512, 512, (g) => { const r = rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = ['#9c6636', '#a8703e', '#8f5c30', '#a46c3c'][i % 4]; g.fillRect(i * 64, 0, 64, 512); g.fillStyle = 'rgba(40,16,0,.5)'; g.fillRect(i * 64, 0, 4, 512); g.fillRect(i * 64, (r() * 500) | 0, 64, 4); for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(50,22,0,${0.06 + r() * 0.1})`; g.fillRect(i * 64 + r() * 60, r() * 512, 2, 60 + r() * 120); } } }, [3, 3]);
const plankM = new THREE.MeshStandardMaterial({ map: plankT, roughness: 0.5, bumpMap: plankT, bumpScale: 1.5 });
const tileM = new THREE.MeshStandardMaterial({ roughness: 0.3, map: canvasTex(256, 256, (g) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#f3e6cf' : '#c9604a'; g.fillRect(x * 128, y * 128, 128, 128); g.strokeStyle = 'rgba(60,30,20,.4)'; g.lineWidth = 4; g.strokeRect(x * 128, y * 128, 128, 128); } }, [6, 6]) });
const paper = (base, dot, kind) => canvasTex(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); c.fillStyle = dot; const r = rng(3); if (kind === 'stripe') for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 26, 256); else for (let i = 0; i < 16; i++) { const x = (i % 4) * 64 + 32, y = ((i / 4) | 0) * 64 + (i % 2 ? 44 : 16); c.beginPath(); if (kind === 'flower') { for (let k = 0; k < 5; k++) c.arc(x + 8 * Math.cos(k * 1.257), y + 8 * Math.sin(k * 1.257), 6, 0, 7); } else c.arc(x, y, 7, 0, 7); c.fill(); } });
function room(cx, tex, floor, w, d, h, o = {}) { const g = new THREE.Group(); g.position.x = cx; world.add(g);
  const pl = (pw, ph, x, y, z, ry, par = g) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, map: tex.clone() }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(pw / 5, ph / 5); m.map.needsUpdate = true; const p = mesh(new THREE.PlaneGeometry(pw, ph), m, false); p.position.set(x, y, z); p.rotation.y = ry; par.add(p); return p; };
  const f = mesh(new THREE.PlaneGeometry(w, d), floor, false); f.rotation.x = -PI / 2; f.position.y = 0.04; g.add(f);
  const bx = (a, b, c, x, y, z, m, par = g) => { const q = box(a, b, c, m); q.position.set(x, y, z); par.add(q); return q; }; bx(w, 0.2, d, 0, h + 0.1, 0, mat('#efe3d0'));
  if (o.door == null) pl(w, h, 0, h / 2, -d / 2, 0); else { const x = o.door, L = x - 1.9 + w / 2, R = w / 2 - x - 1.9; pl(L, h, -w / 2 + L / 2, h / 2, -d / 2, 0); pl(R, h, w / 2 - R / 2, h / 2, -d / 2, 0); pl(3.8, h - 7.4, x, (h + 7.4) / 2, -d / 2, 0); for (const s of [-1, 1]) bx(0.4, 7.6, 0.5, x + s * 2, 3.8, -d / 2 + 0.05, wh); bx(4.4, 0.45, 0.5, x, 7.6, -d / 2 + 0.05, wh); }
  pl(w, h, 0, h / 2, d / 2, PI); pl(d, h, -w / 2, h / 2, 0, PI / 2); pl(d, h, w / 2, h / 2, 0, -PI / 2); bx(0.2, 0.6, d, -w / 2 + 0.1, 0.3, 0, wh); bx(0.2, 0.6, d, w / 2 - 0.1, 0.3, 0, wh); return { g, bx, pl }; }
const mkDoor = (g, x, z, c, glass) => { const d = new THREE.Group(); d.position.set(x - 1.75, 0, z); g.add(d); const b = (w, h, dd, px, py, pz, m) => { const q = box(w, h, dd, m); q.position.set(px, py, pz); d.add(q); return q; }; b(3.5, 7.3, 0.24, 1.75, 3.7, 0, mat(c, { roughness: 0.45 })); if (glass) { b(1.9, 2.4, 0.28, 1.75, 5.6, 0, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.45, 0.8) })); b(0.1, 2.4, 0.32, 1.75, 5.6, 0, wh); } else for (const y of [2, 5.2]) b(2.4, 2.4, 0.3, 1.75, y, 0, mat(c, { roughness: 0.6 })); const k = mesh(new THREE.SphereGeometry(0.2, 14, 10), gold); k.position.set(3.1, 3.4, 0.28); d.add(k); return d; };
const gold2 = gold, soft3 = [];
// ================= Jace's house (x = 0): wide glass double door, big window; hall inside at z < 0 =================
const jh = new THREE.Group(); world.add(jh); const LEAF = {}; let clockA, clockB, photoT;
photoT = canvasTex(380, 480, (g) => { const q = g.createLinearGradient(0, 0, 0, 480); q.addColorStop(0, '#9fd8f0'); q.addColorStop(1, '#e8f6d0'); g.fillStyle = q; g.fillRect(0, 0, 380, 480);
  g.fillStyle = '#8a2c1c'; g.beginPath(); g.roundRect(72, 90, 236, 320, 60); g.fill(); g.fillStyle = '#b9a2ea'; g.beginPath(); g.roundRect(60, 372, 260, 130, 26); g.fill(); g.strokeStyle = '#9a82d0'; g.lineWidth = 6; for (let y = 395; y < 480; y += 22) { g.beginPath(); for (let x = 60; x <= 320; x += 20) g.lineTo(x, y + ((x / 20) % 2 ? 8 : 0)); g.stroke(); }
  g.fillStyle = '#f3d2ae'; g.beginPath(); g.roundRect(100, 140, 180, 236, 40); g.fill(); g.fillStyle = '#b04428'; g.beginPath(); g.roundRect(84, 86, 212, 110, 50); g.fill(); g.fillStyle = '#c4563a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect(94 + i * 32, 120, 28, 96 - 8 * (i % 2), 12); g.fill(); }
  g.fillStyle = '#1c1c1c'; for (const x of [152, 228]) { g.beginPath(); g.ellipse(x, 256, 11, 17, 0, 0, 7); g.fill(); } g.strokeStyle = '#1c1c1c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(190, 290, 34, 0.15 * PI, 0.85 * PI); g.stroke();
  g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(274 + 25 * Math.cos(i * 0.898), 128 + 25 * Math.sin(i * 0.898), 16, 0, 7); g.fill(); } g.fillStyle = '#ffb820'; g.beginPath(); g.arc(274, 128, 16, 0, 7); g.fill(); g.fillStyle = '#5a2a18'; g.font = '700 44px CapFont'; g.textAlign = 'center'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeText('LILA', 190, 460); g.fillText('LILA', 190, 460); });
{ const bx = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); jh.add(b); return b; }; const tr = mat('#f3efe6');
  const sid = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6f8fae'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 26) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y, w, 4); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, y + 4, w, 3); } });
  const pap = paper('#d9a860', 'rgba(255,246,220,.55)', 'flower');
  const tiled = (t, w, h, k, o = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.88, map: t.clone(), ...o }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(w / k, h / k); m.map.needsUpdate = true; return m; };
  for (const [z, t, k] of [[-0.02, sid, 4], [-0.3, pap, 4]]) for (const [w, h, x, y] of [[6.5, 10.6, -6.75, 5.3], [7, 2.7, 0, 9.25], [0.8, 10.6, 3.9, 5.3], [2.7, 10.6, 8.65, 5.3], [3, 3.2, 5.8, 9.0], [3, 2.8, 5.8, 1.4]]) bx(w, h, 0.26, x, y, z, tiled(t, w, h, k));
  for (const s of [-1, 1]) { bx(0.35, 7.8, 0.8, s * 3.55, 4.0, -0.15, tr); bx(0.4, 10.6, 0.7, s * 10, 5.3, -0.15, tr); } bx(7.4, 0.4, 0.8, 0, 8.05, -0.15, tr);
  bx(3.3, 0.24, 0.8, 5.8, 7.4, -0.15, tr); bx(3.5, 0.24, 1.0, 5.8, 2.8, -0.15, tr); for (const x of [4.3, 7.3]) bx(0.24, 4.8, 0.8, x, 5.1, -0.15, tr);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.09, roughness: 0.05, depthWrite: false }); const wg = mesh(new THREE.PlaneGeometry(3, 4.6), glassM, false); wg.position.set(5.8, 5.1, 0); jh.add(wg); soft3.push(wg);
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 3.36, 0.3, -0.15); jh.add(g); const red = mat('#b0342c', { roughness: 0.45 }); const p = (w, h, d, x, y, z, m) => { const b = rbox(w, h, d, m, 0.05); b.position.set(-s * x, y, z); g.add(b); return b; };
    p(0.3, 7.5, 0.26, 0.16, 3.75, 0, red); p(0.3, 7.5, 0.26, 3.18, 3.75, 0, red); p(3.3, 0.36, 0.26, 1.67, 7.34, 0, red); p(3.3, 1.5, 0.26, 1.67, 0.76, 0, red); const gl = mesh(new THREE.PlaneGeometry(2.8, 5.7), glassM, false); gl.position.set(-s * 1.67, 4.35, 0); g.add(gl); soft3.push(gl);
    for (const z of [-0.26, 0.26]) { const pl = p(0.24, 0.9, 0.08, 3.18, 3.3, z * 0.6, gold); const h = p(0.72, 0.15, 0.13, 2.95, 3.42, z * 1.25, gold); (g.userData.h ||= []).push(h); } LEAF[s] = g; }
  // inside: floor, walls, ceiling, clock, photos
  const f = mesh(new THREE.PlaneGeometry(20, 14), plankM, false); f.rotation.x = -PI / 2; f.position.set(0, 0.31, -7.2); jh.add(f); bx(20, 0.2, 14, 0, 10.5, -7.3, mat('#efe3d0')); bx(20, 10.4, 0.2, 0, 5.3, -14.2, tiled(pap, 20, 10.4, 4)); for (const s of [-1, 1]) bx(0.2, 10.4, 14, s * 9.9, 5.3, -7.3, tiled(pap, 14, 10.4, 4)); bx(20, 0.6, 0.2, 0, 0.6, -14, wh);
  const rug = bx(7, 0.08, 9, 0, 0.36, -5.6, C.knitMat('#3d7a78')); bx(3.4, 0.08, 1.4, 0, 0.34, 1.2, mat('#7c3b34'));
  const ck = (t) => { const m = mesh(new THREE.PlaneGeometry(3.7, 1.35), new THREE.MeshBasicMaterial({ map: canvasTex(512, 188, (g) => { g.fillStyle = '#160406'; g.fillRect(0, 0, 512, 188); g.shadowColor = '#ff2a20'; g.shadowBlur = 26; g.fillStyle = '#ff4a34'; g.font = '700 170px CapFont'; g.textAlign = 'center'; g.fillText(t, 256, 155); }) }), false); m.position.set(0, 9.05, -0.62); m.rotation.y = PI; jh.add(m); return m; }; clockA = ck('11:59'); clockB = ck('12:00'); bx(4.0, 1.62, 0.18, 0, 9.05, -0.5, mat('#2a1c18', { roughness: 0.4 }));
  const ph = (x, y, z, ry, k = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); jh.add(g); const b = rbox(2.5, 3.05, 0.14, gold, 0.06); g.add(b); const p = mesh(new THREE.PlaneGeometry(2.1, 2.65), new THREE.MeshStandardMaterial({ map: photoT, roughness: 0.6, emissive: 0xffffff, emissiveMap: photoT, emissiveIntensity: 0.18 }), false); p.position.z = 0.08; g.add(p); }; ph(-5.3, 5.6, -0.52, PI); ph(3.15, 6.0, -13.95, 0, 1.15);
  bx(2.6, 3, 1.3, -7.6, 1.8, -12.8, wood); const lb = mesh(new THREE.CylinderGeometry(0.5, 0.9, 1, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: 0xffb050, emissiveIntensity: 1.0, side: THREE.DoubleSide })); lb.position.set(-7.6, 4.8, -12.8); jh.add(lb); bx(3.6, 7.6, 0.24, -3.2, 4.1, -14, wh); bx(2.6, 2.6, 0.3, -3.2, 5.6, -14, mat('#e8dcc4')); bx(2.6, 2.6, 0.3, -3.2, 2.4, -14, mat('#e8dcc4'));
  // porch + roof
  bx(15, 0.3, 5.6, 0, 0.15, 2.9, mat('#8b6a4c')); bx(8, 0.16, 1.2, 0, 0.08, 6.2, mat('#77593e')); bx(5, 0.06, 6.4, 0, 0.04, 9.6, mat('#a39d92')); for (const x of [-7.2, 7.2]) bx(0.5, 10.4, 0.5, x, 5.3, 5.4, tr); bx(16, 0.5, 6.4, 0, 10.7, 2.9, tr);
  const sh = new THREE.Shape(); sh.moveTo(-11, 0); sh.lineTo(0, 5.4); sh.lineTo(11, 0); sh.lineTo(-11, 0); const rf = mesh(new THREE.ExtrudeGeometry(sh, { depth: 16, bevelEnabled: false }), mat('#4a3a4e', { roughness: 0.9 })); rf.position.set(0, 10.9, -14.6); jh.add(rf);
  const gb = mesh(new THREE.SphereGeometry(0.42, 16, 12), glow('#ffd9a0', 1.9), false); gb.position.set(0, 9.7, 3.6); jh.add(gb); bx(0.08, 0.7, 0.08, 0, 10.2, 3.6, brass); }
const openLeaf = (s, k) => { LEAF[s].rotation.y = -s * 1.65 * k; };
const rattle = (t, k) => { for (const s of [-1, 1]) LEAF[s].userData.h.forEach(h => h.rotation.z = s * k * (0.35 + 0.3 * Math.sin(t * 31 + s))); };
// --- upstairs: Jace's bedroom (x = 280); the door in the back wall is his closet ---
const BX = 280, KX = -999; let bedDoor, bolt; { const { g, bx } = room(BX, paper('#3f6a78', 'rgba(255,230,150,.7)', 'dot'), plankM, 16, 16, 11, { door: 0 }); bedDoor = mkDoor(g, 0, -8, '#f0e4cc', false); const hb = new THREE.Group(); g.add(hb); const dk = mat('#1a1420', { roughness: 1 }); bx(9, 11, 0.2, 0, 5.5, -13, dk, hb); bx(0.2, 11, 5, -4, 5.5, -10.6, dk, hb); bx(0.2, 11, 5, 4, 5.5, -10.6, dk, hb); bx(9, 0.2, 5, 0, 10.4, -10.6, dk, hb); ['#6a3a4a', '#3a5a6a', '#7a6a3a', '#4a3a6a', '#3a6a4a', '#6a4a3a'].forEach((c, i) => { const r = rbox(0.5, 4.2, 1.6, C.knitMat(c), 0.15); r.position.set(-2.9 + i * 1.15 + (i > 2 ? 0.4 : 0), 5.4, -11); hb.add(r); });
  bx(6, 1.2, 8.6, -4.8, 1, 2.4, wood); bx(5.8, 1, 8.4, -4.8, 2, 2.4, wh); bx(6.1, 1.1, 5.6, -4.8, 2.15, 1.0, C.knitMat('#c9603a')); const rg = mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.1, 36), C.knitMat('#c95a7a')); rg.position.set(1.4, 0.08, 0); g.add(rg); bx(3, 3, 2, 6.6, 1.5, -5.6, wood); const ln = mesh(new THREE.SphereGeometry(0.7, 20, 14), glow('#ffd8a0', 1.15), false); ln.position.set(6.6, 3.8, -5.6); g.add(ln); for (const [x, c, t] of [[-4.6, '#d85a7a', 'RIFF!'], [5, '#3a9a8a', 'ORBIT']]) { const p = mesh(new THREE.PlaneGeometry(2.6, 3.5), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(260, 350, (q) => { q.fillStyle = c; q.fillRect(0, 0, 260, 350); q.fillStyle = '#fff3d0'; q.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 42 : 95; q.lineTo(130 + r * Math.sin(i * PI / 5), 150 - r * Math.cos(i * PI / 5)); } q.fill(); q.font = '700 60px CapFont'; q.textAlign = 'center'; q.fillText(t, 130, 315, 230); }) })); p.position.set(x, 7, -7.93); g.add(p); }
  for (let i = 0; i < 20; i++) for (const s of [0, 1]) { const b = mesh(new THREE.SphereGeometry(0.12, 8, 6), glow(['#ffd27a', '#ff9ab0', '#9adfff'][i % 3], 1.6), false); s ? b.position.set(-7.6 + i * 0.8, 10.2 - 0.5 * Math.abs(Math.sin(i * 0.63)), -7.8) : b.position.set(7.8, 10.2 - 0.5 * Math.abs(Math.sin(i * 0.63)), -7.6 + i * 0.8); g.add(b); }
  bolt = new THREE.Group(); bolt.position.set(2.95, 4.45, 0.2); bedDoor.add(bolt); const pl = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24), gold); pl.rotation.x = PI / 2; bolt.add(pl); const tn = rbox(0.16, 0.6, 0.2, gold, 0.06); tn.position.z = 0.16; const tg = new THREE.Group(); tg.add(tn); bolt.add(tg); bolt.userData.t = tg; }
const headb = box(6.2, 4.6, 0.4, wood); headb.position.set(BX - 4.8, 2.6, 7.1); world.add(headb); const quilt = rbox(5.9, 1.5, 6.0, C.knitMat('#c9603a'), 0.3); quilt.position.set(BX - 4.8, 3.2, 0.7); world.add(quilt); const pillow = rbox(3.4, 0.7, 2.2, wh, 0.3); pillow.position.set(BX - 4.8, 2.7, 5.6); world.add(pillow);
{ const st = bx => bx; const n = rbox(1.8, 2.6, 1.8, wood, 0.08); n.position.set(BX - 0.7, 1.35, 6.9); world.add(n); const l = mesh(new THREE.CylinderGeometry(0.4, 0.72, 0.95, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: 0xffb050, emissiveIntensity: 1.2, side: THREE.DoubleSide })); l.position.set(BX - 0.7, 3.6, 6.9); world.add(l); const b = mesh(new THREE.SphereGeometry(0.3, 14, 10), glow('#fff0c8', 1.8), false); b.position.copy(l.position); world.add(b); }
const eyes = new THREE.Group(); world.add(eyes); for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 12, 8), glow('#ffe9b0', 1.5), false); e.position.x = s * 0.25; eyes.add(e); const p = mesh(new THREE.SphereGeometry(0.045, 8, 6), mat('#100808'), false); p.position.set(s * 0.25, 0, 0.08); eyes.add(p); }
// --- Mom's car ---
const car = new THREE.Group(); world.add(car); { const p = (w, h, d, x, y, z, m, r = 0.2) => { const b = rbox(w, h, d, m, r); b.position.set(x, y, z); car.add(b); return b; }; const cm = mat('#c9a23a', { roughness: 0.3, metalness: 0.3 }), dk = mat('#141820', { roughness: 0.2 }); p(5, 1.7, 9.4, 0, 1.7, 0, cm, 0.4); p(4.4, 1.7, 5, 0, 3.2, 0.6, cm, 0.5); p(4.0, 1.2, 5.1, 0, 3.25, 0.5, dk, 0.3); p(4.46, 1.1, 3.8, 0, 3.25, 0.6, dk, 0.2); p(3, 0.6, 0.2, 0, 1.6, -4.7, dk, 0.08); for (const x of [-2.4, 2.4]) for (const z of [-2.9, 2.9]) { const w = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.7, 20), mat('#15151a')); w.rotation.z = PI / 2; w.position.set(x, 0.95, z); car.add(w); }
  for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.46, 16, 10), glow('#fff2c8', 2.6), false); l.scale.z = 0.4; l.position.set(s * 1.7, 1.9, -4.72); car.add(l); const h = new THREE.Sprite(haloM.clone()); h.material.opacity = 0.9; h.scale.setScalar(5); h.position.set(s * 1.7, 1.9, -5.1); car.add(h); soft3.push(h); } }
soft.push(...soft3);

// ================= faces =================
const eye = (g, x, y, rx, ry, pr, dx = 0, dy = 0, iris = '#141414') => { g.fillStyle = '#fff'; g.strokeStyle = '#1c1c1c'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = iris; g.beginPath(); g.arc(x + dx, y + dy, pr, 0, 7); g.fill(); g.fillStyle = '#1c1c1c'; };
const tear = (g, x, y, k = 1) => { g.fillStyle = 'rgba(120,200,255,.95)'; g.strokeStyle = '#3a86c8'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 6, y, 12, 44 * k, 6); g.fill(); g.stroke(); g.strokeStyle = g.fillStyle = '#1c1c1c'; };
const line = (g, p, w = 6) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
Object.assign(C.FACES, {
  grim: C.faceMat(g => { for (const x of [90, 166]) { g.fillStyle = 'rgba(40,50,90,.5)'; g.beginPath(); g.ellipse(x, 104, 30, 32, 0, 0, 7); g.fill(); } eye(g, 90, 102, 21, 25, 5); eye(g, 166, 102, 21, 25, 5); // huge toothy smile
    g.fillStyle = '#141018'; g.beginPath(); g.moveTo(62, 146); g.quadraticCurveTo(128, 246, 194, 146); g.quadraticCurveTo(128, 178, 62, 146); g.fill(); g.lineWidth = 4; g.stroke(); g.save(); g.clip(); g.fillStyle = '#f6f3e8'; g.fillRect(60, 140, 140, 80); g.strokeStyle = '#2a2430'; g.lineWidth = 3; for (let x = 70; x < 194; x += 12) { g.beginPath(); g.moveTo(x, 140); g.lineTo(x, 230); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(62, 148); g.quadraticCurveTo(128, 214, 194, 148); g.stroke(); g.restore(); g.strokeStyle = '#1c1c1c'; line(g, [[62, 146], [54, 138]], 5); line(g, [[194, 146], [202, 138]], 5); }),
  kind: C.faceMat(g => { for (const x of [90, 166]) { g.fillStyle = 'rgba(40,50,90,.4)'; g.beginPath(); g.ellipse(x, 108, 27, 26, 0, 0, 7); g.fill(); } eye(g, 90, 108, 18, 18, 9, 0, 1); eye(g, 166, 108, 18, 18, 9, 0, 1); line(g, [[68, 82], [106, 70]]); line(g, [[188, 82], [150, 70]]); g.lineWidth = 6; g.beginPath(); g.arc(128, 142, 28, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }),
  hollow: C.faceMat(g => { for (const x of [92, 164]) { g.fillStyle = 'rgba(50,60,95,.55)'; g.beginPath(); g.ellipse(x, 106, 27, 30, 0, 0, 7); g.fill(); g.fillStyle = '#10121a'; g.beginPath(); g.ellipse(x, 106, 15, 19, 0, 0, 7); g.fill(); g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(x, 106, 4, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c'; line(g, [[108, 172], [150, 172]], 5); }),
  sideR: C.faceMat(g => { eye(g, 92, 104, 20, 25, 8, 11, 0); eye(g, 164, 104, 20, 25, 8, 11, 0); line(g, [[70, 74], [108, 62]]); line(g, [[186, 74], [148, 62]]); line(g, [[104, 176], [114, 168], [126, 177], [138, 168], [150, 177]], 5); }),
  terror: C.faceMat(g => { eye(g, 90, 102, 24, 30, 6); eye(g, 166, 102, 24, 30, 6); line(g, [[64, 68], [106, 54]], 7); line(g, [[192, 68], [150, 54]], 7); g.fillStyle = '#5e0f1c'; g.beginPath(); g.ellipse(128, 184, 25, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e04b5a'; g.beginPath(); g.ellipse(128, 200, 14, 9, 0, 0, 7); g.fill(); }),
  plead: C.faceMat(g => { eye(g, 92, 106, 22, 24, 12); eye(g, 164, 106, 22, 24, 12); g.fillStyle = '#fff'; for (const x of [97, 169]) { g.beginPath(); g.arc(x, 100, 5, 0, 7); g.fill(); } line(g, [[66, 84], [106, 62]], 7); line(g, [[190, 84], [150, 62]], 7); tear(g, 82, 130, 0.9); tear(g, 174, 130, 0.7); g.fillStyle = '#5e0f1c'; g.beginPath(); g.ellipse(128, 182, 18, 17, 0, 0, 7); g.fill(); g.stroke(); }),
  teary: C.faceMat(g => { eye(g, 92, 106, 21, 23, 11, 0, 3); eye(g, 164, 106, 21, 23, 11, 0, 3); g.fillStyle = '#fff'; for (const x of [97, 169]) { g.beginPath(); g.arc(x, 103, 5, 0, 7); g.fill(); } line(g, [[68, 84], [106, 68]], 7); line(g, [[188, 84], [150, 68]], 7); tear(g, 82, 130, 0.8); g.lineWidth = 6; g.beginPath(); g.arc(128, 200, 24, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }),
  sob: C.faceMat(g => { for (const x of [92, 164]) { line(g, [[x - 20, 112], [x, 102], [x + 20, 112]], 8); tear(g, x - 6, 120, 1.7); tear(g, x + 8, 122, 1.2); } line(g, [[68, 82], [106, 66]], 7); line(g, [[188, 82], [150, 66]], 7); g.fillStyle = 'rgba(230,90,100,.4)'; for (const x of [68, 188]) { g.beginPath(); g.ellipse(x, 146, 16, 9, 0, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c'; line(g, [[106, 184], [116, 174], [128, 182], [140, 174], [152, 184]], 6); }),
  empty: C.faceMat(g => { eye(g, 92, 106, 20, 20, 9, 0, 0, '#3a4660'); eye(g, 164, 106, 20, 20, 9, 0, 0, '#3a4660'); line(g, [[68, 80], [106, 70]]); line(g, [[188, 80], [150, 70]]); tear(g, 86, 128, 1.6); tear(g, 170, 128, 1.6); line(g, [[110, 180], [128, 176], [146, 180]], 5); }),
  shut: C.faceMat(g => { eye(g, 90, 102, 23, 28, 7); eye(g, 166, 102, 23, 28, 7); line(g, [[66, 70], [106, 58]], 7); line(g, [[190, 70], [150, 58]], 7); line(g, [[94, 178], [162, 178]], 7); for (let x = 102; x < 162; x += 13) line(g, [[x, 169], [x, 187]], 5); }),
  down: C.faceMat(g => { for (const x of [92, 164]) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 110, 19, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#141414'; g.beginPath(); g.arc(x, 117, 7, 0, 7); g.fill(); line(g, [[x - 21, 102], [x + 21, 102]], 7); } line(g, [[68, 82], [106, 72]]); line(g, [[188, 82], [150, 72]]); line(g, [[110, 174], [120, 169], [132, 175], [146, 169]], 5); }),
});

Object.assign(C.FACES, {
  tooSweet: C.faceMat(g => { for (const x of [92, 164]) { eye(g, x, 102, 19, 24, 11); for (const k of [-1, 0, 1]) line(g, [[x + k * 13, 82 + Math.abs(k) * 5], [x + k * 19, 70 + Math.abs(k) * 7]], 4); } g.fillStyle = 'rgba(240,110,130,.55)'; for (const x of [62, 194]) { g.beginPath(); g.ellipse(x, 142, 17, 9, 0, 0, 7); g.fill(); } g.fillStyle = '#7a1420'; g.beginPath(); g.moveTo(74, 146); g.quadraticCurveTo(128, 232, 182, 146); g.quadraticCurveTo(128, 162, 74, 146); g.fill(); g.lineWidth = 5; g.stroke(); g.save(); g.clip(); g.fillStyle = '#fffaf0'; g.fillRect(70, 140, 120, 34); g.restore(); }),
  wide: C.faceMat(g => { eye(g, 90, 100, 24, 30, 5); eye(g, 166, 100, 24, 30, 5); g.fillStyle = '#5a0c18'; g.beginPath(); g.moveTo(48, 140); g.quadraticCurveTo(128, 262, 208, 140); g.quadraticCurveTo(128, 172, 48, 140); g.fill(); g.lineWidth = 5; g.stroke(); g.save(); g.clip(); g.fillStyle = '#fffaf0'; g.fillRect(40, 130, 180, 58); g.strokeStyle = 'rgba(60,20,30,.6)'; g.lineWidth = 3; for (let x = 58; x < 204; x += 15) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x, 190); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.moveTo(48, 146); g.quadraticCurveTo(128, 236, 208, 146); g.stroke(); g.restore(); }),
  sideL: C.faceMat(g => { eye(g, 92, 104, 20, 25, 8, -11, 0); eye(g, 164, 104, 20, 25, 8, -11, 0); g.fillStyle = 'rgba(240,110,130,.5)'; for (const x of [62, 194]) { g.beginPath(); g.ellipse(x, 142, 16, 8, 0, 0, 7); g.fill(); } g.lineWidth = 6; g.beginPath(); g.arc(128, 140, 40, 0.15 * PI, 0.85 * PI); g.stroke(); }),
  gone: C.faceMat(g => { g.fillStyle = '#0c0810'; for (const x of [90, 166]) { g.beginPath(); g.ellipse(x, 106, 21, 28, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(128, 184, 26, 15, 0, 0, 7); g.fill(); }),
  tough2: C.faceMat(g => { eye(g, 92, 106, 20, 21, 8, 0, 2); eye(g, 164, 106, 20, 21, 8, 0, 2); line(g, [[70, 78], [110, 84]], 7); line(g, [[186, 78], [146, 84]], 7); line(g, [[108, 176], [150, 176]], 6); }),
});
const face = C.setFace;
C.FACES.asleep = C.faceMat(g => { for (const x of [92, 164]) { g.lineWidth = 7; g.beginPath(); g.arc(x, 98, 20, 0.12 * PI, 0.88 * PI); g.stroke(); } line(g, [[116, 172], [140, 172]], 6); });
// ================= cast =================
const mk = (o, knit) => { const a = K.makeR6(o); if (knit) C.knitSweater(a, knit, { skin: o.skin || K.SKINS.light, motif: o.motif }); scene.add(a); a.traverse(m => { if (m.isMesh && m !== a.userData.face) m.castShadow = true; }); return a; };
const strandM = (col, lo, hi) => new THREE.MeshStandardMaterial({ roughness: 0.48, map: canvasTex(128, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 128); const r = rng(4); for (let i = 0; i < 80; i++) { c.strokeStyle = i % 2 ? hi : lo; c.globalAlpha = 0.5; c.lineWidth = 2; const x = r() * 128; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 5, 128); c.stroke(); } }) });
const HA = strandM('#b8432a', '#7a2414', '#e87a50'), HJ = strandM('#8a3020', '#54180e', '#c4563a'), HM = strandM('#7a3222', '#4a1c12', '#a8543c');
const starG = null;
// hair that leaves the back of the neck bare (zipper) unless back = true
function hair(a, m, o = {}) { const g = new THREE.Group(); g.userData.hair = true; a.userData.headP.add(g); const cap = mesh(new THREE.SphereGeometry(0.71, 28, 14, 0, 6.3, 0, PI * 0.5), m); cap.scale.set(1.0, 0.95, 1.03); cap.position.set(0, 1.0, -0.02); g.add(cap); const rim = mesh(new THREE.TorusGeometry(0.67, 0.07, 10, 30), m); rim.rotation.x = PI / 2; rim.position.set(0, 1.02, -0.02); g.add(rim);
  if (o.bun) { const b = mesh(new THREE.SphereGeometry(o.bun, 20, 14), m); b.position.set(0, 1.86, -0.22); g.add(b); const t = mesh(new THREE.TorusGeometry(o.bun * 0.7, 0.07, 8, 20), mat(o.tie || '#ff6f8a')); t.rotation.x = PI / 2 - 0.3; t.position.set(0, 1.62, -0.16); g.add(t); }
  if (o.bangs !== 0) for (let i = 0; i < 6; i++) { const x = -0.48 + i * 0.192, b = rbox(0.22, o.sweep ? 0.3 + 0.07 * i : 0.4 + 0.06 * Math.abs(i - 2.5), 0.16, m, 0.07); b.position.set(x, 1.22, Math.sqrt(0.5 - x * x) - 0.03); b.rotation.set(-0.1, x * 0.9, o.sweep ? 0.35 : x * 0.25); g.add(b); }
  if (o.locks) for (const s of [-1, 1]) { const l = rbox(0.16, o.locks, 0.22, m, 0.07); l.position.set(s * 0.62, 1.15 - o.locks / 2, 0.28); g.add(l); }
  if (o.back) { const b = rbox(1.26, 1.25, 0.36, m, 0.16); b.position.set(0, 0.62, -0.5); g.add(b); a.userData.hBack = b; }
  if (o.braid) { const B = new THREE.Group(); g.add(B); for (let i = 0; i < 8; i++) { const k = mesh(new THREE.IcosahedronGeometry(0.23 - i * 0.011, 1), m); k.scale.set(1.1, 0.85, 0.9); k.position.set(0.68 + 0.05 * Math.sin(i * 2.2), 0.35 - i * 0.26, 0.42 + 0.14 * Math.min(1, i / 2)); B.add(k); } const t = mesh(new THREE.TorusGeometry(0.12, 0.06, 8, 14), mat('#ff5a6a')); t.rotation.x = PI / 2; t.position.set(0.7, -1.66, 0.56); B.add(t); a.userData.braid = B; }
  if (o.star) { const s = mesh(starG, mat('#fff0a0', { emissive: 0xffc030, emissiveIntensity: 0.9 })); s.position.set(-0.5, 1.28, 0.52); s.rotation.y = -0.6; g.add(s); const s2 = mesh(starG, s.material); s2.position.set(-0.7, 1.22, -0.12); s2.rotation.y = -PI / 2; g.add(s2); } return g; }
const daisy = (a, s) => { const g = new THREE.Group(); const w = mat('#ffffff', { roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.12 }); for (let i = 0; i < 7; i++) { const p = mesh(new THREE.SphereGeometry(0.1, 10, 8), w); p.scale.z = 0.5; p.position.set(0.15 * Math.cos(i * 0.898), 0.15 * Math.sin(i * 0.898), 0); g.add(p); } const c = mesh(new THREE.SphereGeometry(0.1, 12, 8), mat('#ffb820', { emissive: 0xff9000, emissiveIntensity: 0.35 })); c.scale.z = 0.7; c.position.z = 0.05; g.add(c); g.scale.setScalar(0.78); g.position.set(s * 0.46, 1.33, 0.62); g.rotation.y = s * 0.5; a.userData.headP.add(g); };
const mkLila = (s) => { const a = mk({ skin: '#f3d2ae', shirt: { type: 'tee', color: '#a48be0' }, pants: { color: '#3a4a7a', jeans: true }, shoes: '#ffffff', hair: null }, '#b49cf0'); const g = hair(a, HA, { locks: 1.25 }); const b = rbox(1.5, 2.3, 0.4, HA, 0.18); b.position.set(0, 0.35, -0.55); g.add(b); daisy(a, s); return a; };
const lila = mkLila(1), fake = mkLila(-1);
const jace = mk({ skin: '#f3d2ae', shirt: { type: 'tee', color: '#2f7d4a' }, pants: { color: '#4a4038' }, shoes: '#ffffff', hair: null }, '#3a9a5a'); { const g = hair(jace, HJ, { sweep: 1, locks: 0.55 }); const r = rng(9); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = 0.42, b = rbox(0.3, 0.5 + 0.12 * r(), 0.22, HJ, 0.09); b.position.set(Math.sin(a) * q, 1.42, Math.cos(a) * q - 0.05); b.rotation.set(Math.cos(a) * 0.75, a, -Math.sin(a) * 0.75 + 0.2); g.add(b); } }
const mom = mk({ skin: '#eac49c', shirt: { type: 'tee', color: '#c4406a' }, pants: { color: '#33364a' }, shoes: '#3a2a2a', hair: null }, '#d8507a'); hair(mom, HM, { bun: 0.4, locks: 0.75, sweep: 1, tie: '#ffd45e' });
const ALL = [lila, fake, jace, mom];
const povArm = new THREE.Group(); scene.add(povArm); { const s = rbox(0.8, 3.6, 0.8, C.knitMat('#3a9a5a'), 0.12); s.position.y = -2.45; povArm.add(s); const h = rbox(0.74, 0.8, 0.74, mat('#f3d2ae', { roughness: 0.6 }), 0.16); h.position.y = -0.36; povArm.add(h); } const povArm2 = povArm.clone(); scene.add(povArm2);
const setArm = (tip, from, a = povArm) => { a.visible = true; a.position.copy(tip); a.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(from).normalize()); };
const dust = C.motes(scene, 90, new THREE.Box3(V(-8, 0.5, -8), V(8, 10, 8)), 0xffdfae, 0.06); soft.push(dust);

// ================= helpers =================
const put = (a, x, y, z, yaw, e, s = 1) => { a.visible = true; a.scale.setScalar(s); a.position.set(x, y, z); a.rotation.set(0, yaw, 0); if (e) face(a, e); return a.userData; };
const HD = a => { a.updateMatrixWorld(true); return a.userData.headP.localToWorld(V(0, 0.66, 0)); };
const at = (a, sx, up, fz) => { const h = HD(a), y = a.rotation.y; return h.add(V(Math.cos(y) * sx + Math.sin(y) * fz, up, -Math.sin(y) * sx + Math.cos(y) * fz)); };
const Lp = (a, b, u) => a.clone().lerp(b, u); const LOOK = 0.8;
const CU = (a, d0, d1, sx = 0, up = 0.2, look = LOOK, f = easeOut) => u => [at(a, sx, up, lerp(d0, d1, f(u))), at(a, 0, -look, 0)];
const mv = (p0, p1, t0, t1, f = ease) => u => [Lp(p0, p1, f(u)), t1 ? Lp(t0, t1, f(u)) : t0];
const S_ = []; const shot = (t0, t1, pose, cam, fov, o = {}) => S_.push({ t0, t1, pose, cam, fov, ...o });
const T = id => TL[id];

// ================= shots =================
const jit = (u, t, k = 0.02) => { u.body.position.x += k * Math.sin(t * 43); u.headP.rotation.z += k * 1.3 * Math.sin(t * 37); };
const LX = 1.45, TS = 0.86, PZ = 1.75; // left leaf = +x (screen-left from inside), right leaf = -x
const palms = (u, t, k = 1, ph = 0) => { u.arms.forEach((a, i) => a.rotation.set(-2.35 * k + 0.05 * Math.sin(t * 9 + i + ph), 0, (i ? 1 : -1) * 0.12)); };
const twin = (a, sx, t, e, o = {}) => { const u = put(a, sx * (o.x ?? LX), 0.3, o.z ?? PZ, PI + (o.yaw ?? 0), e, TS); if (o.palms !== 0) palms(u, t, 1, sx); u.headP.rotation.set(0.04, 0, 0.05 * Math.sin(t * 5 + sx)); if (o.sob !== 0) u.body.position.y += 0.03 * Math.abs(Math.sin(t * 8 + sx)); return u; };
const both = (t, eL = 'sob', eR = 'sob', o) => [twin(fake, 1, t, eL, o), twin(lila, -1, t, eR, o)];
const HDf = V(0, 4.4, PZ);
// frame 1: both at the door, crying; Jace's terrified face in front
const hookPose = (t, j = true) => { both(t, 'sob', 'sob'); const bang = Math.abs(Math.sin(t * 12)) * Math.exp(-t * 1.2); fake.userData.arms[0].rotation.x -= 0.35 * bang; lila.userData.arms[1].rotation.x -= 0.35 * bang; LEAF[1].rotation.y = LEAF[-1].rotation.y = 0.012 * bang; const u = put(jace, 0, -0.8, -3.2, PI, 'terror'); if (j) jit(u, t, 0.018); u.headP.rotation.x = 0.03; };
const hookCam = u => { const k = easeOut(u); return [V(0, 6.0, lerp(-7.9, -7.45, k)), V(0, 3.75, 0)]; };
const inTwo = (d0, d1, y = 5.4, ty = 4.9) => u => [V(0, y, lerp(d0, d1, ease(u))), V(0, ty, 0)];
shot(0, T('l02') - 0.05, (t) => hookPose(t), hookCam, 47, { focus: () => V(0, 4.4, -1), ap: 0.0001, hook: 1 });
shot(T('l02') - 0.05, T('l03') - 0.02, (t, u) => { both(t, 'plead', 'plead'); }, u => [V(lerp(-2.6, -1.6, ease(u)), 5.2, -7.2), V(0, 5.0, 1.5)], 52, { focus: () => HDf, ap: 0.0002 });
shot(T('l03') - 0.02, T('l04'), (t, u) => { both(t, 'sob', 'sob'); }, inTwo(-6.9, -6.2, 4.7, 4.4), 46, { focus: () => HDf, ap: 0.0002 });
// the rule
const march = (t, z0, z1, u) => { [[fake, 1], [lila, -1]].forEach(([a, s]) => { const q = put(a, s * 1.55, 0.05, lerp(z0, z1, u), PI, 'empty', 0.95); K.walk(a, t, 9); q.headP.rotation.z = 0; }); };
shot(T('l04'), T('l05') + 0.75, (t, u) => march(t, 14.5, 10.6, u), mv(V(0.6, 4.4, 1.0), V(0.2, 4.6, 1.8), V(0, 4.0, 13)), 46, { focus: () => HD(lila), ap: 0.0002, out: 1 });
shot(T('l05') + 0.75, T('l06'), (t, u) => march(t, 11.4, 9.4, u), mv(V(-0.5, 3.2, 1.4), V(-0.2, 3.0, 1.0), V(0, 4.0, 9)), 50, { focus: () => HD(fake), ap: 0.0002, out: 1 });
shot(T('l06'), T('l07'), (t, u) => both(t, 'plead', 'plead'), CU(fake, 4.6, 3.9, 0.1, 0.05, 0.3), 42, { focus: () => HD(fake), ap: 0.0005 });
shot(T('l07'), T('l08'), (t, u) => both(t, 'plead', 'plead'), CU(lila, 4.4, 3.4, -0.1, 0.05, 0.3), 42, { focus: () => HD(lila), ap: 0.0005, danger: 0.6 });
shot(T('l08'), T('l09'), (t, u) => { both(t, 'plead', 'plead'); const s = 0.05 * Math.sin(t * 40); setArm(V(0.85 + s, lerp(3.0, 3.6, ease(u * 1.6)), -0.9), V(2.6, 0.6, -5.0)); setArm(V(-0.85 - s, lerp(3.0, 3.6, ease(u * 1.6)), -0.9), V(-2.6, 0.6, -5.0), povArm2); }, mv(V(0, 5.4, -7.0), V(0, 5.2, -6.0), V(0, 4.3, 0)), 52, { focus: () => V(0, 4, 0), ap: 0.0002 });
shot(T('l09'), T('l10'), (t, u) => { const q = put(jace, 0, 0.3, -5.4, 0, 'side'); jit(q, t); face(jace, u > 0.5 ? 'scared' : 'side'); }, CU(jace, 4.6, 3.6, 0, 0.05, 0.4), 44, { focus: () => HD(jace), ap: 0.0005 });
shot(T('l10'), T('l11'), (t, u) => { const k = u * u; const q = put(lila, 0, 0.3 + 0.5 * k, lerp(3.2, 17, k), PI, 'terror', 0.95); q.arms.forEach((a, i) => a.rotation.set(-1.7 + 0.2 * Math.sin(t * 17 + i), 0, i ? 0.25 : -0.25)); q.legs.forEach((l, i) => l.rotation.x = 0.4 + 0.3 * Math.sin(t * 19 + i * 3)); }, mv(V(0.3, 5.0, -2.6), V(0.1, 4.9, -0.2), V(0, 4.6, 4), V(0, 4.4, 9)), 48, { focus: () => HD(lila), ap: 0.0002, red: 1, shake: 0.03, out: 1, noDoor: 1 });
// they plead
shot(T('l11'), W_('l11', 6), (t, u) => { both(t, 'teary', 'empty', {}); const q = put(jace, -1.9, 0.3, -3.1, 0.35, 'scared'); }, mv(V(-1.4, 5.2, -9.2), V(-0.8, 5.1, -8.0), V(0.3, 4.6, 0)), 50, { focus: () => HD(fake), ap: 0.0002, jback: 1 });
shot(W_('l11', 6), T('l12'), (t, u) => both(t, 'teary', 'empty'), CU(fake, 5.0, 4.4, 0.15, 0.1, 0.4), 42, { focus: () => HD(fake), ap: 0.0004 });
shot(T('l12'), T('l13'), (t, u) => { both(t, 'plead', 'empty'); fake.userData.headP.rotation.z = 0.12 * Math.sin(t * 3); }, CU(fake, 4.4, 3.2, -0.05, 0.02, 0.25, ease), 42, { focus: () => HD(fake), ap: 0.0006 });
shot(T('l13'), T('l14'), (t, u) => { both(t, 'sob', 'empty'); }, CU(fake, 3.7, 3.2, 0.5, -0.1, 0.2), 42, { focus: () => HD(fake), ap: 0.0006 });
shot(T('l14'), T('l15'), (t, u) => { both(t, 'empty', 'terror'); lila.userData.arms[0].rotation.x = -2.3 - 0.5 * Math.abs(Math.sin(t * 13)); }, mv(V(1.0, 5.2, -6.4), V(-0.4, 5.0, -5.2), V(0.4, 4.7, 1), V(-1.0, 4.6, 1)), 48, { focus: () => HD(lila), ap: 0.0003, shake: 0.03 });
shot(T('l15'), T('l16'), (t, u) => { both(t, 'empty', 'terror'); lila.userData.headP.rotation.y = 0.45 * Math.sin(t * 15); }, CU(lila, 4.0, 3.5, 0, 0.05, 0.25), 42, { focus: () => HD(lila), ap: 0.0006, shake: 0.03 });
shot(T('l16'), T('l17'), (t, u) => { both(t, 'empty', 'plead'); lila.userData.arms.forEach((a, i) => a.rotation.x = -2.3 - 0.45 * Math.abs(Math.sin(t * 11 + i))); }, CU(lila, 3.6, 2.9, 0.1, -0.05, 0.2), 44, { focus: () => HD(lila), ap: 0.0006, shake: 0.05 });
// same everything — the photo hangs right there
shot(T('l17'), W_('l17', 1), (t, u) => both(t, 'empty', 'empty', { sob: 0 }), CU(fake, 3.6, 3.3, 0, 0.2, -0.1), 40, { focus: () => HD(fake), ap: 0.0005 });
shot(W_('l17', 1), T('l18'), (t, u) => both(t, 'empty', 'empty', { sob: 0 }), CU(lila, 3.6, 3.3, 0, 0.2, -0.1), 40, { focus: () => HD(lila), ap: 0.0005 });
shot(T('l18'), T('l19'), (t, u) => both(t, 'empty', 'empty', { sob: 0 }), mv(V(-2.3, 5.4, -12.6), V(-2.4, 5.4, -11.9), V(-2.3, 4.9, 0)), 64, { focus: () => V(-2, 5, 0), ap: 0.00005 });
shot(T('l19'), T('l20'), (t, u) => { const e = Math.sin(t * 16) > 0 ? 'terror' : 'empty'; both(t, e, e, { sob: 0 }); }, inTwo(-7.4, -6.6, 5.0, 4.6), 48, { focus: () => HDf, ap: 0.0002, danger: 0.7 });
// 11:59
shot(T('l20'), T('l21'), (t, u) => { both(t, 'plead', 'plead'); }, mv(V(0.5, 6.4, -7.6), V(0.1, 7.6, -5.6), V(0, 8.2, 0), V(0, 8.9, 0)), 46, { focus: () => V(0, 9, -0.6), ap: 0.0003 });
shot(T('l21'), T('l22'), (t, u) => { const q = put(jace, 0, 0.3, -5.6, 0, 'terror'); q.headP.rotation.x = -0.12; jit(q, t); }, CU(jace, 4.4, 3.7, 0.1, -0.1, 0.35), 44, { focus: () => HD(jace), ap: 0.0005 });
shot(T('l22'), T('l23'), (t, u) => { both(t, 'plead', 'plead', { z: 2.4 }); rattle(t, ease(u * 1.6)); LEAF[1].rotation.y = -0.03 * Math.abs(Math.sin(t * 23)) * u; LEAF[-1].rotation.y = 0.03 * Math.abs(Math.sin(t * 25)) * u; }, mv(V(0.9, 4.6, -5.2), V(0.1, 4.1, -3.6), V(0, 4.0, 0), V(0, 3.8, 0)), 46, { focus: () => V(0, 3.7, -0.3), ap: 0.0005, red: 1, shake: 0.04 });
// left or right?
shot(T('l23'), T('l24'), (t, u) => both(t, 'plead', 'plead'), inTwo(-8.4, -7.6, 5.2, 4.9), 50, { focus: () => HDf, ap: 0.0001, pick: 1 });
shot(T('l24'), T('l25'), (t, u) => { both(t, 'sob', 'sob'); fake.userData.arms[0].rotation.x -= 0.3 * Math.abs(Math.sin(t * 12)); lila.userData.arms[1].rotation.x -= 0.3 * Math.abs(Math.sin(t * 12 + 1)); }, inTwo(-7.6, -6.4, 5.0, 4.8), 50, { focus: () => HDf, ap: 0.0001, pick: 1, danger: 0.8 });
shot(T('l25'), T('l26'), (t, u) => { const q = put(jace, 0, 0.3, -5.6, 0, 'terror'); jit(q, t, 0.03); }, CU(jace, 3.4, 2.7, 0, 0, 0.15), 46, { focus: () => HD(jace), ap: 0.0005, red: 1, shake: 0.05 });
// the question
shot(T('l26'), W_('l26', 4), (t, u) => { both(t, 'teary', 'teary'); put(jace, 0, 0.0, -3.6, 0, 'tough2'); }, mv(V(2.0, 6.4, -9.8), V(1.5, 6.2, -8.8), V(0, 4.5, 0)), 50, { focus: () => HDf, ap: 0.0002 });
shot(W_('l26', 4), T('l27'), (t, u) => { const q = put(jace, 0, 0.3, -5.6, 0, 'tough2'); K.talk(jace, t, 0.4); }, CU(jace, 5.0, 4.3, 0.25, 0.05, 0.45), 44, { focus: () => HD(jace), ap: 0.0005 });
shot(T('l27'), T('l28'), (t, u) => { both(t, 'teary', 'scared'); }, inTwo(-7.4, -6.4, 5.0, 4.6), 48, { focus: () => HDf, ap: 0.0002 });
shot(T('l28'), T('l29'), (t, u) => { both(t, 'empty', 'sob'); }, CU(lila, 4.6, 3.9, -0.2, 0.05, 0.3), 42, { focus: () => HD(lila), ap: 0.0005 });
shot(T('l29'), T('l30'), (t, u) => { both(t, 'empty', 'plead'); lila.userData.headP.rotation.y = 0.3 * Math.sin(t * 12); }, CU(lila, 3.8, 3.3, 0.1, 0, 0.2), 42, { focus: () => HD(lila), ap: 0.0006 });
shot(T('l30'), T('l31'), (t, u) => { both(t, 'tooSweet', 'plead', {}); face(fake, u > 0.45 ? 'neutral' : 'empty'); fake.userData.arms.forEach((a, i) => a.rotation.set(-2.0 * (1 - ease(u)), 0, i ? 0.08 : -0.08)); }, CU(fake, 4.2, 3.2, 0, 0.02, 0.22, ease), 42, { focus: () => HD(fake), ap: 0.0006 });
const closet = (t, k, ez, ey) => { bedDoor.rotation.y = -1.75 * k; eyes.visible = true; eyes.position.set(BX + 0.17, ey, ez); eyes.scale.y = Math.sin(t * 2.3) > 0.985 ? 0.1 : 1; };
shot(T('l31'), T('l32'), (t, u) => { closet(t, ease(u * 1.8), -10.9, 6.6); const q = put(jace, BX - 1.5, 0, -4.2, PI - 0.2, 'scared'); q.arms[1].rotation.set(-1.3, 0, 0.2); }, mv(V(BX + 1.8, 5.6, 2.2), V(BX + 1.4, 5.5, 0.8), V(BX - 0.1, 5.0, -9)), 50, { focus: () => V(BX, 5, -8), ap: 0.0002, bed: 1 });
shot(T('l32'), T('l33'), (t, u) => { closet(t, 1, -10.4, 6.3); const q = put(jace, BX - 1.9, 0, -5.4, PI - 0.5, 'scared'); }, mv(V(BX + 0.9, 5.6, -1.6), V(BX + 0.7, 5.6, -2.6), V(BX + 0.2, 5.4, -9)), 48, { focus: () => V(BX, 5.6, -9), ap: 0.0002, bed: 1 });
const asleep = (t, e = 'asleep') => { const u = put(jace, BX - 4.8, 2.75, 0.2, 0, e, 0.95); jace.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0))); quilt.visible = true; quilt.scale.y = 1 + 0.04 * Math.sin(t * 3); };
shot(T('l33'), T('l34'), (t, u) => { asleep(t); }, mv(V(BX - 1.6, 7.6, -0.6), V(BX - 2.0, 7.2, 0.4), V(BX - 3.6, 3.4, 4.9), V(BX - 3.9, 3.4, 4.9)), 50, { focus: () => HD(jace), ap: 0.0002, bed: 1 });
shot(T('l34'), T('l35'), (t, u) => { const q = put(jace, 0, 0.3, -5.6, 0, 'relief'); q.headP.rotation.x = 0.05 * Math.sin(t * 10); }, CU(jace, 4.8, 3.8, 0, 0.05, 0.4), 44, { focus: () => HD(jace), ap: 0.0005 });
// in she comes
shot(T('l35'), T('l36'), (t, u) => { const k = easeOut(u * 1.5); openLeaf(1, k); const f = put(fake, lerp(LX, 1.2, k), 0.3, lerp(1.6, -3.2, ease(u)), PI, 'relief', 0.95); K.walk(fake, t, 12); twin(lila, -1, t, 'terror'); lila.userData.arms.forEach((a, i) => a.rotation.x = -2.3 - 0.5 * Math.abs(Math.sin(t * 13 + i))); const q = put(jace, 3.4, 0.3, -5.2, -0.5, 'relief'); q.arms[0].rotation.set(-1.5, 0, 0.3); }, mv(V(-1.2, 5.6, -11.4), V(-0.8, 5.5, -10.6), V(0.5, 4.5, 0)), 52, { focus: () => HD(fake), ap: 0.0002 });
shot(T('l36'), T('l37'), (t, u) => { openLeaf(1, 1 - ease(clamp(u * 2.6))); twin(lila, -1, t, 'terror', { x: lerp(LX, 1.15, ease(u * 2)) }); const d = u - 0.38; if (d > 0) { const b = 0.03 * Math.exp(-d * 8) * Math.sin(t * 60); LEAF[1].rotation.y += b; LEAF[-1].rotation.y -= b; } }, mv(V(-0.6, 5.2, -7.2), V(-0.3, 5.0, -6.0), V(0, 4.6, 0)), 50, { focus: () => V(0, 4.5, 0), ap: 0.0002, shake: 0.05 });
shot(T('l37'), T('l38'), (t, u) => { twin(lila, -1, t, 'sob', { x: 1.0 }); }, mv(V(0, 7.0, -8.4), V(0, 7.3, -7.6), V(0, 8.7, 0)), 46, { focus: () => V(0, 9, -0.6), ap: 0.0003 });
const alone = (t, e, o = {}) => { const u = twin(lila, -1, t, e, { x: 1.7, sob: 0, ...o }); return u; };
shot(T('l38'), T('l39') + 0.3, (t, u) => { alone(t, 'sob', { sob: 1 }); }, mv(V(-1.5, 5.3, -7.2), V(-1.7, 5.1, -6.0), V(-1.7, 4.1, 0)), 46, { focus: () => HD(lila), ap: 0.0003 });
shot(T('l39') + 0.3, T('l41'), (t, u) => { const q = alone(t, u < 0.3 ? 'teary' : 'empty', { palms: 0 }); const k = 1 - ease(clamp(u * 1.6 - 0.2)); palms(q, t, k); }, CU(lila, 4.8, 3.5, 0, 0.05, 0.3, ease), 42, { focus: () => HD(lila), ap: 0.0005, cold: 1 });
shot(T('l41'), T('l42'), (t, u) => { alone(t, 'scared', { palms: 0 }); }, CU(lila, 3.4, 3.0, 0, 0.02, 0.15), 42, { focus: () => HD(lila), ap: 0.0006, cold: 1 });
shot(T('l42'), T('l43'), (t, u) => { const q = alone(t, 'terror', { palms: 0 }); face(lila, 'scared'); q.headP.rotation.y = 0.12 * Math.sin(t * 5); }, CU(lila, 3.3, 2.6, 0.05, 0, 0.32, ease), 44, { focus: () => HD(lila), ap: 0.0007, cold: 1, danger: 0.8 });
shot(T('l43'), T('l44'), (t, u) => { const q = put(jace, 0, lerp(0.3, 0.15, u), -5.4, 0, 'scared'); face(jace, u > 0.4 ? 'terror' : 'scared'); jit(q, t, 0.02); const f = put(fake, 1.6, 0.3, -12, 0, 'empty'); }, CU(jace, 4.2, 3.5, -0.1, 0.05, 0.3), 46, { focus: () => HD(jace), ap: 0.0009, red: 1 });
// who's been watching me sleep
const watcher = (t, k) => { asleep(t); const f = put(fake, BX - 1.3, 0.1, 4.4, -PI / 2 - 0.22, 'wide', 0.95); f.body.rotation.x = 0.16 + 0.2 * k; f.headP.rotation.z = 0.1 + 0.18 * k; f.headP.rotation.x = 0.1; };
shot(T('l44'), W_('l44', 3), (t, u) => { asleep(t); bedDoor.rotation.y = -1.75; eyes.visible = true; eyes.position.set(BX + 0.17, 6.2, -10.2); eyes.scale.setScalar(1.5); }, mv(V(BX - 5.6, 5.2, 7.0), V(BX - 5.0, 5.4, 6.6), V(BX - 2.6, 4.2, 0), V(BX + 0.2, 5.0, -8)), 52, { focus: () => V(BX, 5, -6), ap: 0.0001, bed: 1, red: 1 });
shot(W_('l44', 3), T('l45'), (t, u) => watcher(t, ease(u)), mv(V(BX - 7.6, 5.3, 4.2), V(BX - 7.3, 5.2, 4.2), V(BX - 2.6, 3.5, 4.5), V(BX - 2.4, 3.7, 4.4)), 58, { focus: () => HD(fake), ap: 0.0002, bed: 1, red: 1, shake: 0.02 });
shot(T('l45'), T('l46'), (t, u) => { const q = put(jace, -0.85, 0.3, -5.4, 0.08, 'side'); jit(q, t, 0.015); const f = put(fake, 1.05, 0.3, lerp(-12.4, -8.6, ease(u * 1.1)), 0, 'wide'); f.headP.rotation.z = lerp(0, 0.42, ease(u * 1.4)); const g = t > W_('l45', 3) - 0.05 ? 1 : 0; f.body.position.y += 0.05 * g * Math.abs(Math.sin(t * 19)); }, mv(V(0.15, 5.7, 0.4), V(0.25, 5.6, -0.4), V(0.1, 4.6, -9)), 50, { focus: () => Lp(HD(jace), HD(fake), 0.75), ap: 0.00025, red: 1, noDoor: 1 });
// Mom
shot(T('l46'), T('l47'), (t, u) => { car.visible = true; car.position.set(1.5, 0, lerp(33, 21, easeOut(u))); }, mv(V(-1.4, 3.8, 5.0), V(-1.0, 3.8, 6.0), V(1.2, 2.6, 24)), 48, { focus: () => V(1.5, 2, 18), ap: 0.0001, out: 1 });
shot(T('l47'), T('l48'), (t, u) => { car.visible = true; car.position.set(4.4, 0, 21); const q = put(mom, -0.2, 0.05, lerp(14.6, 12.2, u), PI, 'smile'); K.walk(mom, t, 8); }, u => { const h = HD(mom); return [h.clone().add(V(0.5, 0.1, lerp(-6.2, -4.8, u))), h.clone().add(V(0, -0.5, 0))]; }, 44, { focus: () => HD(mom), ap: 0.0003, out: 1 });
const real2 = (t, e, z = 2.6) => { const q = put(lila, -1.55, 0.3, z, 0.1, e, 0.95); q.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? 0.3 : -0.3)); return q; };
shot(T('l48'), T('l49'), (t, u) => { real2(t, 'plead', lerp(2.6, 5.2, ease(u))); K.run(lila, t, 9); face(lila, 'sob'); const q = put(mom, 1.9, 0.05, 11.2, PI, 'smile'); }, mv(V(0.6, 5.6, 16.6), V(0.2, 5.4, 15.2), V(-0.5, 4.4, 3)), 48, { focus: () => HD(lila), ap: 0.0002, out: 1 });
const inWin = (t, wave = 1) => { const f = put(fake, 5.75, 0.3, -1.6, 0, 'wide', 0.95); f.headP.rotation.z = 0.2; if (wave) f.arms[0].rotation.set(0, 0, -2.75 + 0.35 * Math.sin(t * 9)); return f; };
shot(T('l49'), T('l50'), (t, u) => { inWin(t, 0); face(fake, u > 0.5 ? 'wide' : 'tooSweet'); }, mv(V(4.4, 4.9, 11.4), V(5.5, 5.0, 6.6), V(5.8, 4.9, 0)), 46, { focus: () => HD(fake), ap: 0.0002, out: 1 });
shot(T('l50'), T('l51'), (t, u) => { inWin(t); fake.position.x = 6.05; }, mv(V(5.7, 5.0, 7.0), V(5.8, 5.0, 6.0), V(5.8, 4.7, 0)), 46, { focus: () => HD(fake), ap: 0.0003, out: 1, danger: 1 });
shot(T('l51'), DUR + 1, (t, u) => { const r = put(lila, 1.55, 0.3, 2.0, 0, 'sob', 0.95); r.arms.forEach((a, i) => a.rotation.set(-2.2, 0, i ? 0.12 : -0.12)); inWin(t); const q = put(mom, 3.6, -1.35, 8.2, 0, 'terror'); jit(q, t, 0.012); }, u => [V(3.6, 6.0, lerp(13.7, 13.2, easeOut(u))), V(3.6, 3.85, 4)], 50, { focus: () => V(3.6, 4.4, 4), ap: 0.0001, out: 1 });

// ================= sound events =================
for (const s of S_.slice(1)) ev('cut', s.t0);
ev('sting', 0); ev('knock', 0.02, { n: 3 }); ev('boom', T('l03')); ev('steps', T('l04') + 0.2, { d: 1.9 }); ev('drone', T('l07'), { d: 1.2 }); ev('sting', T('l07')); ev('lock', T('l08') + 0.6); ev('sting', T('l10') + 0.2); ev('whoosh', T('l10') + 0.5, { d: 1.1 }); ev('knock', T('l14') + 0.1, { n: 3 }); ev('knock', T('l16') + 0.1, { n: 3 }); ev('boom', T('l19')); for (let i = 0; i < 4; i++) ev('tick', T('l20') + i * 0.4); ev('lock', T('l22') + 0.3); ev('lock', T('l22') + 0.8); ev('lock', T('l22') + 1.2); ev('heart', T('l22'), { n: 3 });
for (let i = 0; i < 8; i++) ev('tick', T('l23') + i * 0.33); ev('ding', T('l23')); ev('sting', T('l25')); ev('heart', T('l27'), { n: 2 }); ev('creakdoor', T('l31') + 0.1); ev('creak', T('l32')); ev('ding', T('l34')); ev('creakdoor', T('l35')); ev('steps', T('l35') + 0.1, { d: 0.6 }); ev('slam', T('l36') + 0.36); ev('thud', T('l36') + 0.36); ev('ding', T('l37')); ev('boom', T('l37')); ev('heart', T('l40'), { n: 3 }); ev('sting', T('l42') + 0.45); ev('boom', T('l43') + 0.4); ev('creak', T('l44')); ev('sting', W_('l44', 3)); ev('breath', T('l44') + 0.8); ev('giggle', W_('l45', 3), { n: 6 }); ev('engine', T('l46'), { d: 0.8 }); ev('steps', T('l47') + 0.1, { d: 0.6 }); ev('run', T('l48') + 0.1, { d: 0.9 }); ev('sting', T('l49') + 0.6); ev('giggle', T('l50') + 0.1, { n: 4 }); ev('boom', T('l51')); ev('heart', T('l51'), { n: 2 });

// ================= captions + screen overlays =================
const LC = '#ff9ecb', RC = '#c9b3ff';
const say = (id, text, col) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), s = VOW[id]; if (s.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; } ws.forEach((w, i) => CAPS.push({ t0: i || id !== 'l01' ? t0 + s[i] : 0, w, col: col || null })); };
const TXT = { l01: "There's TWO of her.", l02: 'Both on my porch.', l03: 'Both CRYING.', l04: 'In this town,', l05: 'sometimes a person comes home twice.', l06: "One's real.", l07: "One's NOT.", l08: 'And you can only let ONE in.', l09: 'Pick wrong,', l10: "and the real one's gone FOREVER.", l11: 'My sister Lila looks at me and says,', l12: ['Jace, please,', LC], l13: ["it's me.", LC], l14: 'The other Lila says,', l15: ['no,', RC], l16: ["it's ME.", RC], l17: 'Same hair.', l18: 'Same sweater.', l19: 'Same VOICE.', l20: 'The clock says eleven fifty-nine.', l21: 'At midnight,', l22: 'the door opens by ITSELF.', l23: 'Left or right?', l24: 'Follow, and pick one.', l25: 'NOW.', l26: 'So I ask something only Lila would know.', l27: 'What do I do every night?', l28: 'The right one cries,', l29: ["I don't know.", RC], l30: 'The left one says,', l31: ['you check your closet.', LC], l32: ['TWICE.', LC], l33: ['And you sleep with the light on.', LC], l34: "That's HER.", l35: 'I pull her in.', l36: 'I slam the door.', l37: 'Midnight.', l38: 'Outside,', l39: 'the other one stops crying.', l40: 'She says,', l41: ['Jace.', RC], l42: ['I never knew that.', RC], l43: 'My stomach drops.', l44: "Then who's been WATCHING me sleep?", l45: 'Behind me, Lila giggles.', l46: 'Headlights.', l47: "Mom's home.", l48: 'She sees Lila outside.', l49: 'Then she sees Lila in the window,', l50: 'waving.', l51: 'And Mom whispers,' };
for (const [id, v] of Object.entries(TXT)) Array.isArray(v) ? say(id, ...v) : say(id, v);
CAPS.sort((a, b) => a.t0 - b.t0); CAPS.forEach((c, i) => c.t1 = i + 1 < CAPS.length ? Math.min(CAPS[i + 1].t0, c.t0 + 1.1) : DUR);
const div = (css, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; wrap.appendChild(e); return e; };
const big = 'position:absolute;text-align:center;font-family:CapFont,sans-serif;font-weight:700;line-height:1;paint-order:stroke fill;color:#fff;text-shadow:0 8px 0 rgba(0,0,0,.85);';
const hookEl = div(big + 'left:0;right:0;top:190px;font-size:160px;-webkit-text-stroke:30px #000', 'WHICH ONE?');
const pickL = div(big + 'left:40px;width:480px;top:330px;font-size:150px;-webkit-text-stroke:28px #000;color:' + LC, 'LEFT'), pickR = div(big + 'right:40px;width:480px;top:330px;font-size:150px;-webkit-text-stroke:28px #000;color:' + RC, 'RIGHT');
capEl.style.zIndex = 5;
function setCaption(t) { const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) { capEl.textContent = ''; return; } K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); C.speakerColor(capEl, c.col); capEl.style.fontSize = c.w.length > 10 ? '104px' : '122px'; }
{ const orig = bokeh.render.bind(bokeh); bokeh.render = (...a) => { const h = soft.map(o => [o, o.visible]); h.forEach(([o]) => o.visible = false); orig(...a); h.forEach(([o, v]) => o.visible = v); }; }

// ================= render =================
const P = (c, d = 24, k = 1.4) => { const l = new THREE.PointLight(c, 0, d, k); scene.add(l); return l; };
const key = P(0xffe2c4, 26), redL = P(0xff2020, 30, 1.2), lampL = P(0xffc98a, 32), hallL = P(0xffc27a, 34), porchL = P(0xffc890, 26), rim = P(0x8fb0ff, 26), headL = P(0xfff0c8, 40, 1.1);
window.renderAt = (t) => {
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1], u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)), lt = t - sh.t0;
  for (const a of ALL) { K.resetPose(a); a.visible = false; a.rotation.order = 'XYZ'; a.rotation.set(0, 0, 0); }
  eyes.scale.set(1, 1, 1); povArm.visible = povArm2.visible = quilt.visible = eyes.visible = car.visible = false; bedDoor.rotation.y = 0; for (const s of [-1, 1]) { LEAF[s].rotation.y = 0; LEAF[s].visible = !sh.noDoor; LEAF[s].userData.h.forEach(h => h.rotation.z = 0); }
  const mid = t >= T('l37'); clockA.visible = !mid; clockB.visible = mid; for (const id in HOMES) setHome(id, { a: 2, b: 1, c: 3, d: 1, H: 2, F: 1 }[id] || 0);
  sh.pose(t, u); scene.updateMatrixWorld(true);
  const [pos, tgt] = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(pos); camera.position.x += Math.sin(t * 1.3) * 0.03; camera.position.y += Math.sin(t * 1.9) * 0.025;
  let k = sh.shake || 0; for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'sting' || e.type === 'boom' || e.type === 'slam') && d >= 0 && d < 0.3) k += (0.3 - d) * 0.2; }
  camera.position.x += Math.sin(t * 47) * k; camera.position.y += Math.cos(t * 41) * k; camera.updateProjectionMatrix(); camera.lookAt(tgt); camera.updateMatrixWorld();
  const fp = sh.focus(); C.focusOn(bokeh, camera, fp, sh.ap ?? 0.0004);
  const red = sh.red ? 1 : 0; scene.background = SKY[red ? 'red' : 'night']; scene.fog.color.set(red ? 0x4a0c1c : 0x1c2a5c);
  sun.color.set(0xa9c0ff); sun.intensity = sh.bed ? 0 : 1.0; hemi.color.set(sh.out ? 0x9db6ff : 0xffe6c8); hemi.groundColor.set(sh.out ? 0x4a4a66 : 0x8a5a3a); hemi.intensity = red ? 0.5 : sh.out ? 0.95 : sh.bed ? 0.7 : 0.75;
  const kd = pos.distanceTo(fp); key.position.copy(pos).add(V(0.9, 1.4, 0)); key.intensity = (red ? 8 : 9) * clamp(kd / 6, 0.45, 1.9); key.color.set(red ? 0xffb09a : sh.cold ? 0xc8d8ff : 0xffe2c4);
  redL.position.copy(fp).add(V(1.5, 4, sh.out ? 1 : -1)); redL.intensity = red ? 16 : sh.danger ? 14 * u * sh.danger : 0;
  const lp = LAMPS.slice().sort((a, b) => a.distanceTo(fp) - b.distanceTo(fp))[0]; lampL.position.copy(lp); lampL.intensity = sh.bed ? 0 : 60;
  if (sh.bed) { hallL.position.set(BX + 5.4, 5.6, -4.4); hallL.intensity = red ? 26 : 50; } else { hallL.position.set(0, 9.2, -6.4); hallL.intensity = red ? 22 : 48; } porchL.position.set(0, 8.9, 3.9); porchL.intensity = sh.bed ? 0 : sh.cold ? 8 : red ? 10 : 22;
  rim.position.copy(fp).add(V(-2.5, 3, sh.out ? -3 : 3)); rim.intensity = sh.bed ? 0 : red ? 10 : 14; rim.color.set(red ? 0xff5040 : 0x8fb0ff);
  headL.intensity = car.visible ? 24 : 0; headL.position.copy(car.position).add(V(0, 2.4, -7));
  dust.position.set(fp.x, 0, fp.z); dust.userData.update(t);
  grade.uniforms.uRed.value = red ? 0.24 : sh.danger ? 0.2 * u * sh.danger : 0; grade.uniforms.uTime.value = t; grade.uniforms.uSat.value = 1.12; bloom.strength = red ? 0.22 : 0.28;
  K.aimSun(sun, fp, V(16, 34, 24));
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.08 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t); hookEl.style.display = t < 1.5 ? 'block' : 'none'; hookEl.style.transform = `scale(${1 + 0.05 * Math.exp(-t * 6) * Math.cos(t * 26)}) rotate(-2deg)`;
  const p0 = t - T('l23'); for (const [e, a, d] of [[pickL, 0, 1], [pickR, W_('l23', 2) - T('l23'), -1]]) { const on = sh.pick && p0 >= a; e.style.display = on ? 'block' : 'none'; if (on) e.style.transform = `scale(${(0.7 + 0.3 * easeOut((p0 - a) / 0.15)) * (1 + 0.04 * Math.sin(t * 14 + d))}) rotate(${-4 * d}deg)`; }
  composer.render();
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

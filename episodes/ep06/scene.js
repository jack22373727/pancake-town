// ep06 — "In this town, your reflection moves three seconds LATE…" (scary). Owner's own voice, cut with tools/cut_lines.py (SP=0.85).
// Mirrors = a mirrored copy of the room (group with scale.z = -1 about the glass plane) seen through a hole in the wall.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;

const TL = {"l01": 0.12, "l02": 3.107, "l03": 4.95, "l04": 6.218, "l05": 7.382, "l06": 8.241, "l07": 9.961, "l08": 12.491, "l09": 13.235, "l10": 13.833, "l11": 15.464, "l12": 16.479, "l13": 17.856, "l14": 19.401, "l15": 21.364, "l16": 22.898, "l17": 24.344, "l18": 25.812, "l19": 28.089};
const VOW = {"l01": [0.047, 0.165, 0.376, 0.8, 0.918, 1.435, 1.765, 2.165, 2.635, 2.894], "l02": [0.047, 0.188, 0.447, 0.776, 0.965, 1.176, 1.553, 1.718], "l03": [0.047, 0.165, 0.353, 0.447, 0.565, 0.847, 1.176], "l04": [0.047, 0.188, 0.518, 0.824, 1.082], "l05": [0.047, 0.471, 0.776], "l06": [0.047, 0.188, 0.729, 0.847, 1.176, 1.387, 1.647], "l07": [0.047, 0.165, 0.282, 0.894, 1.365, 2.071, 2.212, 2.4], "l08": [0.047, 0.212, 0.659], "l09": [0.047, 0.188, 0.518], "l10": [0.047, 0.188, 0.4, 0.635, 0.965, 1.059, 1.294, 1.624], "l11": [0.047, 0.894], "l12": [0.047, 0.165, 0.376, 0.471, 0.659, 1.059, 1.294], "l13": [0.047, 0.282, 0.635, 0.8, 1.2, 1.412], "l14": [0.047, 0.165, 0.306, 0.941, 1.153, 1.271, 1.435, 1.624, 1.859], "l15": [0.047, 0.212, 0.541, 0.682, 1.129, 1.435], "l16": [0.047, 0.212, 0.682, 1.059, 1.365], "l17": [0.047, 0.306, 0.894, 1.059, 1.388], "l18": [0.047, 0.518, 0.682, 0.988, 1.224, 1.365, 1.694, 1.929, 2.188], "l19": [0.047, 0.306, 0.447, 0.706, 1.176, 1.341, 1.976, 2.376, 2.8, 3.247, 3.576]};
const W_ = (id, i) => TL[id] + VOW[id][i];
const LINE_END = TL.l19 + VOW.l19[VOW.l19.length - 1];
const DUR = +(LINE_END + 0.18).toFixed(2);
const LAG = 1.1;
const T = { raise0: 1.45, raise1: 2.3, wave0: W_('l03', 1), wave1: W_('l03', 1) + 0.85, shrug: TL.l05 + 0.1,
  smile: W_('l07', 3), do_: W_('l07', 6), freeze: TL.l08 + 0.04, tilt: TL.l09 + 0.08, finger0: W_('l10', 1), finger1: W_('l10', 6), shh: TL.l11,
  door: 17.15, turn: W_('l14', 3), bath: TL.l15, push: 22.2, slam: W_('l15', 4), k1: W_('l16', 2), k2: W_('l16', 3), loop: TL.l19,
  card0: TL.l18, card1: TL.l19 - 0.05 };

const wrap = document.getElementById('wrap'); const capEl = document.getElementById('cap'); const flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
K.ground(scene, '#5f9e45', 2400);
const EVENTS = [];
const DAYBG = scene.background;
const NIGHTBG = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(0.6, '#0d1426'); gr.addColorStop(1, '#1a2238'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ================= helpers =================
const plane = (w, h, m) => mesh(new THREE.PlaneGeometry(w, h), m, false);
// wall in the plane z = z0 (thickness toward -z), spanning x0..x1, y0..y1, with optional hole [hx0,hx1,hy0,hy1]
function wallZ(g, x0, x1, y0, y1, z0, m, hole, th = 0.4) {
  const add = (a, b, c, d) => { if (b - a < 0.01 || d - c < 0.01) return; const w = box(b - a, d - c, th, m); w.position.set((a + b) / 2, (c + d) / 2, z0 - th / 2); g.add(w); };
  if (!hole) return add(x0, x1, y0, y1);
  const [hx0, hx1, hy0, hy1] = hole; add(x0, hx0, y0, y1); add(hx1, x1, y0, y1); add(hx0, hx1, y0, hy0); add(hx0, hx1, hy1, y1);
}
function wallX(g, z0, z1, y0, y1, x0, m, hole, th = 0.4, side = 1) {
  const add = (a, b, c, d) => { if (b - a < 0.01 || d - c < 0.01) return; const w = box(th, d - c, b - a, m); w.position.set(x0 + side * th / 2, (c + d) / 2, (a + b) / 2); g.add(w); };
  if (!hole) return add(z0, z1, y0, y1);
  const [hz0, hz1, hy0, hy1] = hole; add(z0, hz0, y0, y1); add(hz1, z1, y0, y1); add(hz0, hz1, y0, hy0); add(hz0, hz1, hy1, y1);
}
function frameZ(g, x0, x1, y0, y1, z, col = '#3b2c22', t = 0.3) {
  const m = mat(col, { roughness: 0.5 });
  for (const [w, h, x, y] of [[x1 - x0 + 2 * t, t, (x0 + x1) / 2, y0 - t / 2], [x1 - x0 + 2 * t, t, (x0 + x1) / 2, y1 + t / 2], [t, y1 - y0, x0 - t / 2, (y0 + y1) / 2], [t, y1 - y0, x1 + t / 2, (y0 + y1) / 2]]) { const b = box(w, h, 0.25, m); b.position.set(x, y, z + 0.1); g.add(b); }
}
const glassMat = new THREE.MeshStandardMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false });
const moonTex = canvasTex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1430'); gr.addColorStop(1, '#22345e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(4); g.fillStyle = '#cfd8ff'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.7, 2, 2);
  g.fillStyle = '#eef2ff'; g.shadowColor = '#9fb4ff'; g.shadowBlur = 30; g.beginPath(); g.arc(170, 80, 34, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#0d1428'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(i * 50, h - 10, 46, 70 + 20 * (i % 2), 0, 0, 7); g.fill(); }
  g.fillStyle = '#e9e4da'; g.fillRect(w / 2 - 6, 0, 12, h); g.fillRect(0, h / 2 - 6, w, 12); });
function moonWindowX(g, x, z, y, side) { const p = plane(3.2, 4, new THREE.MeshBasicMaterial({ map: moonTex })); p.position.set(x + side * 0.02, y, z); p.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(p);
  const fm = mat('#e9e4da'); for (const [w, h, dy, dz] of [[0.25, 4.5, 0, -1.72], [0.25, 4.5, 0, 1.72], [0.25, 0.25, -2.12, 0], [0.25, 0.25, 2.12, 0]]) { const b = box(0.2, h, dz === 0 ? 3.6 : 0.25, fm); b.position.set(x + side * 0.08, y + dy, z + dz); g.add(b); } }
// mirror world: a group whose local frame is reflected through the plane z = 0 of its origin
function mirrorWorld(origin) { const m = new THREE.Group(); m.position.copy(origin); m.scale.z = -1; scene.add(m); return m; }

// ================= custom creepy faces =================
function faceMat(draw) { const tex = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = 'round'; g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
const FX = {
  creep: faceMat(g => { for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 100, 9, 9, 0, 0, 7); g.fill(); } g.lineWidth = 4; for (const x of [92, 164]) { g.beginPath(); g.arc(x, 100, 18, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(56, 136); g.quadraticCurveTo(128, 206, 200, 136); g.stroke(); g.lineWidth = 3; for (const x of [84, 104, 128, 152, 172]) { g.beginPath(); g.moveTo(x, 146 + (x - 128) * (x - 128) * -0.004 + 12); g.lineTo(x, 164 + (x - 128) * (x - 128) * -0.006); g.stroke(); } }),
  stare: faceMat(g => { for (const x of [94, 162]) { g.beginPath(); g.ellipse(x, 104, 6, 6, 0, 0, 7); g.fill(); g.lineWidth = 3; g.beginPath(); g.arc(x, 104, 17, 0, 7); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(112, 170); g.lineTo(144, 170); g.stroke(); }),
};
const setFace = (a, e) => { if (FX[e]) a.userData.face.material = FX[e]; else K.face(a, e); };

// ================= characters =================
const SKIN = K.SKINS.brown;
const NIGHT = { skin: SKIN, shirt: { type: 'stripe', color: '#2d3f6b', color2: '#a9c8ea', long: true }, pants: { color: '#34507e', jeans: false }, shoes: '#dcdcdc', hair: { type: 'buzz', color: '#141414' }, face: 'shock' };
const DAY = { skin: SKIN, shirt: { type: 'hoodie', color: '#3f7d4e', color2: '#ffffff', text: '' }, pants: { color: '#2c3e63', jeans: true }, shoes: '#f2f2f2', hair: { type: 'buzz', color: '#141414' }, face: 'smile' };
function brush(a) { const g = new THREE.Group(); const h = box(0.11, 0.11, 1.5, mat('#4aa3df', { roughness: 0.4 })); h.position.z = 0.75; g.add(h); const b = box(0.16, 0.2, 0.34, mat('#f4f4f4')); b.position.set(0, 0.08, 0.1); g.add(b);
  g.position.set(0.12, 0.38, 0.6); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(1.0, -0.2, 0.95).normalize()); a.userData.headP.add(g); a.userData.brush = g; return g; }
function finger(a) { const f = box(0.24, 0.6, 0.24, mat(SKIN, { roughness: 0.6 })); f.position.set(0, -2.1, 0.1); a.userData.arms[1].add(f); a.userData.finger = f; f.visible = false; return f; }

// ================= SET A: bathroom (origin), glass at z = 0, room z 0..9 =================
const tileTex = (col, grout, rep) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rng(5); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(x + 2, y + 2, 28, 28); } g.fillStyle = grout; for (let k = 0; k < w; k += 32) { g.fillRect(k, 0, 2, h); g.fillRect(0, k, w, 2); } }, rep);
const BATH_WALL = new THREE.MeshStandardMaterial({ map: tileTex('#9fc7c4', '#6d8f8c', [3, 3]), roughness: 0.5 });
const BATH_FLOOR = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3d4a5a'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); }, [6, 6]), roughness: 0.4 });
const MIR = [-2.6, 2.6, 3.4, 7.3];
function buildBath(g, real) {
  const f = plane(10, 9, BATH_FLOOR); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.03, 4.5); g.add(f);
  wallZ(g, -5.2, 5.2, 0, 9.2, 0, BATH_WALL, MIR);
  wallX(g, 0, 9, 0, 9.2, -5, BATH_WALL, null, 0.4, -1); wallX(g, 0, 9, 0, 9.2, 5, BATH_WALL, null, 0.4, 1);
  wallZ(g, -5.2, 5.2, 0, 9.2, 9.4, BATH_WALL, [1.5, 3.5, 0, 6.4]);
  const ceil = box(10.4, 0.3, 9.4, mat('#ecebe6')); ceil.position.set(0, 9.3, 4.5); g.add(ceil);
  frameZ(g, ...MIR, 0, '#c9ccd1', 0.28);
  const cab = rbox(4.6, 2.9, 1.9, mat('#e9e2d2', { roughness: 0.6 }), 0.06); cab.position.set(0, 1.45, 1.0); g.add(cab);
  for (const x of [-1.15, 1.15]) { const d = box(2.0, 2.3, 0.06, mat('#d8cfbc')); d.position.set(x, 1.45, 1.97); g.add(d); const k = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat('#b9b9b9', { metalness: 0.8, roughness: 0.3 })); k.position.set(x > 0 ? 0.35 : -0.35, 1.9, 2.05); g.add(k); }
  const top = rbox(5.0, 0.3, 2.2, mat('#f6f6f3', { roughness: 0.25 }), 0.06); top.position.set(0, 3.05, 1.05); g.add(top);
  const bowl = mesh(new THREE.CylinderGeometry(0.85, 0.6, 0.25, 20), mat('#ffffff', { roughness: 0.2 })); bowl.position.set(0, 3.12, 1.2); g.add(bowl);
  const fau = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 10), mat('#c8c8c8', { metalness: 0.9, roughness: 0.25 })); fau.position.set(0, 3.45, 0.35); g.add(fau);
  const spout = box(0.16, 0.14, 0.6, mat('#c8c8c8', { metalness: 0.9, roughness: 0.25 })); spout.position.set(0, 3.72, 0.6); g.add(spout);
  const cup = mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.55, 12), mat('#e98aa8', { roughness: 0.5 })); cup.position.set(1.8, 3.47, 0.6); g.add(cup);
  const lamp = box(2.8, 0.32, 0.5, mat('#fff6e0', { emissive: 0xffe3a8, emissiveIntensity: 1.6 })); lamp.position.set(0, 7.95, 0.3); g.add(lamp);
  // toilet + towel + shower curtain
  const tank = rbox(2.2, 1.6, 0.9, mat('#fafafa', { roughness: 0.3 }), 0.1); tank.position.set(-3.6, 2.4, 0.55); g.add(tank);
  const tb = rbox(1.7, 1.4, 2.1, mat('#fafafa', { roughness: 0.3 }), 0.25); tb.position.set(-3.6, 0.7, 1.6); g.add(tb);
  const lid = rbox(1.8, 0.14, 2.1, mat('#f0f0f0', { roughness: 0.3 }), 0.06); lid.position.set(-3.6, 1.47, 1.65); g.add(lid);
  const bar = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 8), mat('#c8c8c8', { metalness: 0.9 })); bar.rotation.x = Math.PI / 2; bar.position.set(4.75, 6.2, 4.5); g.add(bar);
  const towel = box(0.2, 2.6, 2.4, mat('#c0504d', { roughness: 0.95 })); towel.position.set(4.75, 5.0, 4.5); g.add(towel);
  const rug = box(3.4, 0.06, 2.0, mat('#5e7fa8', { roughness: 1 })); rug.position.set(0, 0.06, 3.3); g.add(rug);
  moonWindowX(g, -4.98, 5.4, 5.6, 1);
  // door (hinge at x = 1.5, z = 9)
  const door = new THREE.Group(); door.position.set(1.5, 0, 9.0); g.add(door);
  const dp = box(2.0, 6.4, 0.18, mat('#efe9dc', { roughness: 0.6 })); dp.position.set(1.0, 3.2, 0); door.add(dp);
  const dk = mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#c9a227', { metalness: 0.8, roughness: 0.3 })); dk.position.set(1.75, 3.0, -0.18); door.add(dk);
  g.userData.door = door;
  // outside the door: dark hallway stub
  const hf = plane(6, 6, mat('#3a2e26')); hf.rotation.x = -Math.PI / 2; hf.position.set(2.5, 0.02, 12.4); g.add(hf);
  const hb = box(8, 9, 0.3, mat('#2b2f3a')); hb.position.set(2.5, 4.5, 15.5); g.add(hb);
  const warm = new THREE.PointLight(0xffd9a0, 17, 24, 1.35); warm.position.set(0, 7.3, 1.8); g.add(warm);
  const cool = new THREE.PointLight(0x7f9cff, 9, 18, 1.5); cool.position.set(-3.6, 6.0, 5.6); g.add(cool);
  const back = new THREE.PointLight(0xffe2c0, 9, 20, 1.4); back.position.set(1.0, 8.2, 7.6); g.add(back);
  if (real) { const gl = plane(MIR[1] - MIR[0], MIR[3] - MIR[2], glassMat); gl.position.set(0, (MIR[2] + MIR[3]) / 2, 0.02); g.add(gl); g.userData.glass = gl; }
  return g;
}
const bathR = buildBath(new THREE.Group(), true); scene.add(bathR);
const M1 = mirrorWorld(V(0, 0, 0)); const bathM = buildBath(new THREE.Group(), false); M1.add(bathM);
const hero = K.makeR6(NIGHT); scene.add(hero); brush(hero);
const heroR = K.makeR6(NIGHT); M1.add(heroR); brush(heroR); finger(heroR);

// ================= SET B: store window in daylight (x = 200), glass at z = 0 =================
const S = V(200, 0, 0);
const WIN = [-6.5, 6.5, 1.3, 7.4];
const brick = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); const r = rng(8); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 16 - 16; x < w; x += 32) { const k = 0.85 + r() * 0.2; g.fillStyle = `rgb(${120 * k | 0},${86 * k | 0},${70 * k | 0})`; g.fillRect(x + 1, y + 1, 30, 14); } }, [8, 3]);
function buildStore(g, real) {
  const bm = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 });
  wallZ(g, -24, 24, 0, 12, 0, bm, WIN);
  frameZ(g, ...WIN, 0, '#2d3a33', 0.35);
  const sill = box(14, 0.4, 0.8, mat('#2d3a33')); sill.position.set(0, 1.1, 0.3); g.add(sill);
  const walk = box(120, 0.24, 2.8, mat('#c9c9c4')); walk.position.set(0, 0.12, 1.4); g.add(walk);
  K.street(g, 220, 9.2);
  for (let i = -3; i <= 3; i++) K.house(g, i * 17 + 3, 26, Math.PI, i + 5);
  for (const x of [-18, 14, 30]) K.tree(g, x, 17.6, 0.9, x + 40);
  for (const x of [-26, 26]) K.tree(g, x, 3.2, 0.8, x + 7);
  return g;
}
const storeR = buildStore(new THREE.Group(), true); storeR.position.copy(S); scene.add(storeR);
{ const sign = plane(12, 2.2, new THREE.MeshStandardMaterial({ map: canvasTex(600, 110, (g, w, h) => { g.fillStyle = '#1f4e3d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e3b0'; g.font = '900 72px sans-serif'; g.textAlign = 'center'; g.fillText('CORNER SHOP', w / 2, 80); }), roughness: 0.7 }));
  sign.position.set(0, 9.2, 0.03); storeR.add(sign);
  const aw = canvasTex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f4f1e8' : '#2f7a55'; g.fillRect(x, 0, 32, h); } });
  const awn = box(15, 0.2, 2.2, new THREE.MeshStandardMaterial({ map: aw, roughness: 0.8 })); awn.position.set(0, 8.0, 1.0); awn.rotation.x = 0.25; awn.castShadow = false; storeR.add(awn);
  const gl = plane(WIN[1] - WIN[0], WIN[3] - WIN[2], new THREE.MeshStandardMaterial({ color: 0xb8d4e4, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, depthWrite: false })); gl.position.set(0, (WIN[2] + WIN[3]) / 2, 0.03); storeR.add(gl); }
const M2 = mirrorWorld(S); M2.add(buildStore(new THREE.Group(), false));
const dayHero = K.makeR6(DAY); storeR.add(dayHero);
const dayHeroR = K.makeR6(DAY); M2.add(dayHeroR);
const LOOKS = [{ type: 'tee', color: '#e8c33a', color2: '#2b2b2b', text: '5' }, { type: 'plaid', color: '#8a2f3b', color2: '#e0c9a6' }];
const KIDS = [{ skin: K.SKINS.light, shirt: LOOKS[0], pants: { color: '#202020', jeans: false }, shoes: '#c0392b', hair: { type: 'long', color: '#e0c080' }, face: 'laugh' },
  { skin: K.SKINS.tan, shirt: LOOKS[1], pants: { color: '#3b4a6b', jeans: true }, shoes: '#222', hair: { type: 'cap', cap: '#2e86c1', color: '#2b1a10' }, face: 'grin' }];
const kids = KIDS.map(o => { const k = K.makeR6(o); storeR.add(k); return k; });
const kidsR = KIDS.map(o => { const k = K.makeR6(o); M2.add(k); return k; });

// ================= SET C: parents' bedroom (x = -200), tall mirror at z = 0, room z 0..14 =================
const P = V(-200, 0, 0);
const PWALL = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a6a8a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); }, [4, 2]), roughness: 0.9 });
const WOOD = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6b4a32'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, w, 2); for (let k = 0; k < 3; k++) c.fillRect(((y * 7 + k * 97) % w), y, 2, 32); } }, [5, 5]), roughness: 0.7 });
const PMIR = [-4.4, 4.4, 0.7, 8.2];
function buildParents(g, real) {
  const f = plane(14, 14, WOOD); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.03, 7); g.add(f);
  wallZ(g, -7.2, 7.2, 0, 10, 0, PWALL, PMIR);
  wallZ(g, -7.2, 7.2, 0, 10, 14.4, PWALL);
  wallX(g, 0, 14, 0, 10, -7, PWALL, null, 0.4, -1); wallX(g, 0, 14, 0, 10, 7, PWALL, [2.6, 5.2, 0, 6.6], 0.4, 1);
  const ceil = box(14.4, 0.3, 14.4, mat('#d9d6cf')); ceil.position.set(0, 10.1, 7); g.add(ceil);
  frameZ(g, ...PMIR, 0, '#2a1d14', 0.4);
  const bf = box(9.4, 1.4, 7.4, mat('#4a3324', { roughness: 0.7 })); bf.position.set(0, 0.7, 9.1); g.add(bf);
  const mt = rbox(9.0, 0.8, 7.0, mat('#f1eee6'), 0.15); mt.position.set(0, 1.8, 9.1); g.add(mt);
  const hb = rbox(9.8, 4.6, 0.5, mat('#3a271b', { roughness: 0.6 }), 0.12); hb.position.set(0, 2.3, 12.9); g.add(hb);
  for (const x of [-2.2, 2.2]) { const pw = rbox(3.0, 0.6, 1.4, mat('#ffffff'), 0.25); pw.position.set(x, 2.45, 11.8); g.add(pw); }
  const bl = rbox(9.2, 0.5, 4.6, mat('#7a4a6a', { roughness: 0.95 }), 0.18); bl.position.set(0, 3.55, 7.3); g.add(bl);
  for (const x of [-6, 6]) { const ns = box(2.0, 2.4, 1.8, mat('#4a3324')); ns.position.set(x, 1.2, 12.6); g.add(ns); const lb = mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.0, 10), mat('#333')); lb.position.set(x, 2.9, 12.6); g.add(lb);
    const sh = mesh(new THREE.CylinderGeometry(0.4, 0.65, 0.8, 14), mat('#f3e2c0', { emissive: 0xffcf80, emissiveIntensity: x < 0 ? 0.9 : 0.15 })); sh.position.set(x, 3.7, 12.6); g.add(sh); }
  const rug = box(6, 0.05, 4, mat('#8a6a4a', { roughness: 1 })); rug.position.set(0, 0.05, 3.2); g.add(rug);
  moonWindowX(g, -6.98, 7.5, 5.6, 1);
  const door = new THREE.Group(); door.position.set(7.0, 0, 2.6); g.add(door);
  const dp = box(0.18, 6.6, 2.6, mat('#d8cfbc', { roughness: 0.6 })); dp.position.set(0, 3.3, 1.3); door.add(dp); g.userData.door = door;
  const hf = plane(6, 6, mat('#2a2420')); hf.rotation.x = -Math.PI / 2; hf.position.set(10, 0.02, 3.9); g.add(hf);
  const lampL = new THREE.PointLight(0xffc98a, 10, 20, 1.4); lampL.position.set(-6, 4.6, 12.0); g.add(lampL);
  const cool = new THREE.PointLight(0x7f9cff, 14, 26, 1.4); cool.position.set(-5.0, 6.5, 7.5); g.add(cool);
  const fill = new THREE.PointLight(0x9fb0e0, 7, 22, 1.4); fill.position.set(3.0, 8.5, 4.0); g.add(fill);
  const facel = new THREE.PointLight(0xb0bce8, 16, 18, 1.3); facel.position.set(0, 7.0, 5.0); g.add(facel);
  if (real) { const gl = plane(PMIR[1] - PMIR[0], PMIR[3] - PMIR[2], glassMat); gl.position.set(0, (PMIR[2] + PMIR[3]) / 2, 0.02); g.add(gl); }
  return g;
}
const parR = buildParents(new THREE.Group(), true); parR.position.copy(P); scene.add(parR);
const M3 = mirrorWorld(P); const parM = buildParents(new THREE.Group(), false); M3.add(parM);
const MOM = { skin: K.SKINS.brown, shirt: { type: 'tee', color: '#b9a3d6', color2: '#fff' }, pants: { color: '#6a5a8a', jeans: false }, shoes: SKIN, hair: { type: 'long', color: '#141414' }, face: 'sleepy' };
const DAD = { skin: K.SKINS.tan, shirt: { type: 'tee', color: '#8d9399', color2: '#fff' }, pants: { color: '#3d4650', jeans: false }, shoes: SKIN, hair: { type: 'short', color: '#141414' }, face: 'sleepy' };
const mom = K.makeR6(MOM), dad = K.makeR6(DAD); parR.add(mom); parR.add(dad);
const momR = K.makeR6(MOM), dadR = K.makeR6(DAD); M3.add(momR); M3.add(dadR);

// ================= SET D: upstairs hallway (z = 400) =================
const H = V(0, 0, 400);
{ const g = new THREE.Group(); g.position.copy(H); scene.add(g);
  const f = plane(7, 44, WOOD); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.03, 0); g.add(f);
  const hm = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6e5f55'; c.fillRect(0, 0, w, h); c.fillStyle = '#4d4038'; c.fillRect(0, h * 0.7, w, h * 0.3); }, [6, 1]), roughness: 0.9 });
  wallX(g, -22, 22, 0, 9, -3.5, hm, null, 0.4, -1); wallX(g, -22, 22, 0, 9, 3.5, hm, null, 0.4, 1);
  const c = box(7.8, 0.3, 44, mat('#cfcac0')); c.position.set(0, 9, 0); g.add(c);
  const e = box(7.8, 9, 0.3, mat('#3a3330')); e.position.set(0, 4.5, -22); g.add(e);
  for (const z of [-14, -4, 6]) for (const sx of [-1, 1]) { const d = box(0.15, 6.4, 2.4, mat('#cfc6b4')); d.position.set(sx * 3.42, 3.2, z + (sx > 0 ? 3 : 0)); g.add(d); }
  for (const z of [-9, 1]) { const pf = box(0.1, 1.8, 1.4, mat('#2a1d14')); pf.position.set(-3.42, 5.4, z); g.add(pf); const pi = box(0.12, 1.4, 1.0, mat('#7f9cbf')); pi.position.set(-3.38, 5.4, z); g.add(pi); }
  const nl = new THREE.PointLight(0xffb070, 10, 18, 1.4); nl.position.set(2.8, 1.2, 2); g.add(nl);
  const nb = box(0.3, 0.3, 0.3, mat('#ffd9a0', { emissive: 0xffb070, emissiveIntensity: 2 })); nb.position.set(3.3, 1.2, 2); g.add(nb);
  const cl = new THREE.PointLight(0x7f9cff, 24, 34, 1.3); cl.position.set(0, 8, -6); g.add(cl); }

// ================= events =================
EVENTS.push({ t: 0.02, type: 'sting' }, { t: T.raise0 + LAG, type: 'blip' }, { t: T.wave0 + LAG, type: 'blip' }, { t: T.shrug + LAG, type: 'blip' },
  { t: TL.l06, type: 'drone', d: TL.l12 - TL.l06 }, { t: T.smile, type: 'sting' }, { t: T.freeze, type: 'heart', n: 3 }, { t: T.tilt, type: 'creak' }, { t: T.shh, type: 'shh' },
  { t: TL.l12, type: 'steps', d: T.door - TL.l12 }, { t: T.door, type: 'dooropen' }, { t: TL.l13 + 0.6, type: 'sting' }, { t: T.turn, type: 'creak' }, { t: T.turn + 0.1, type: 'sting' },
  { t: T.bath, type: 'steps', d: 0.8 }, { t: T.slam, type: 'slam' }, { t: T.k1, type: 'knock' }, { t: T.k2, type: 'knock' }, { t: TL.l17, type: 'heart', n: 4 }, { t: TL.l17 + 0.1, type: 'drone', d: T.loop - TL.l17 },
  { t: T.card0, type: 'card' }, { t: T.loop, type: 'sting' });

// ================= poses =================
const st = { hf: V(), rf: V(), df: V(), drf: V(), mf: V(), dfa: V(), mrf: V(), drf2: V(), hp: V() };
const pulse = (t, t0, w = 0.07) => Math.exp(-(((t - t0) / w) ** 2));
function brushArm(a, t, k = 1) { const u = a.userData; u.arms[1].rotation.set(-1.42 + 0.08 * Math.sin(t * 17) * k, 0.05, -0.32 + 0.05 * Math.sin(t * 17) * k); u.headP.rotation.z += 0.03 * Math.sin(t * 17) * k;
  u.brush.rotation.set(0, 0, 0); u.brush.quaternion.setFromUnitVectors(V(0, 0, 1), V(1.0, -0.2 + 0.05 * Math.sin(t * 17) * k, 0.95).normalize()); }
// the real boy at the sink ("brush" mode). tl = local clock used for the lagging reflection.
function sinkPose(a, tl, seg) {
  K.resetPose(a); K.idle(a, tl, 0.3); a.position.set(0, 0, 3.0); a.rotation.set(0, Math.PI, 0); a.userData.brush.visible = true;
  const u = a.userData;
  if (seg === 'A' || seg === 'E') { const r0 = seg === 'A' ? T.raise0 : T.loop + 0.9, r1 = r0 + 0.85; brushArm(a, tl);
    if (tl > r0 && tl < r1) { const v = Math.sin(clamp((tl - r0) / (r1 - r0)) * Math.PI); u.arms[0].rotation.set(0, 0, -0.06 - 2.5 * v + 0.15 * Math.sin(tl * 14) * v); }
    const base = seg === 'A' ? 0 : T.loop;
    return setFace(a, tl < base + 1.0 ? 'shock' : tl < r0 ? 'worried' : tl < r1 + 0.3 ? 'smile' : 'shock'); }
  // seg B: tonight
  if (tl < T.freeze) { brushArm(a, tl); setFace(a, tl < T.smile ? 'sleepy' : tl < 11.6 ? 'neutral' : tl < T.do_ ? 'worried' : 'smile'); }
  else { brushArm(a, T.freeze, 0); u.body.position.x = 0.02 * Math.sin(tl * 40); u.headP.rotation.x = -0.04; setFace(a, tl < TL.l12 - 0.3 ? 'shock' : 'worried'); }
}
function animNight(t) {
  const h = hero, hu = h.userData, r = heroR, ru = r.userData;
  ru.finger.visible = false; r.visible = true; h.visible = true;
  const dR = bathR.userData.door, dM = bathM.userData.door;
  let doorA = 1.35;
  if (t < TL.l02) { sinkPose(h, t, 'A'); sinkPose(r, t - LAG, 'A'); }
  else if (t < TL.l06) { h.visible = false; r.visible = false; }
  else if (t < TL.l12) {
    sinkPose(h, t, 'B');
    if (t < T.smile) sinkPose(r, t - LAG, 'B');
    else { // the reflection stops copying him
      K.resetPose(r); K.idle(r, t, 0.3); r.position.set(0, 0, 3.0); r.rotation.set(0, Math.PI, 0); ru.brush.visible = false;
      const lower = ease((t - T.smile) / 0.5); ru.arms[1].rotation.set(lerp(-1.42, -0.1, lower), 0, lerp(-0.32, 0.06, lower));
      setFace(r, t < T.smile + 0.55 ? 'smile' : 'creep');
      if (t > T.tilt) { const v = ease((t - T.tilt) / 0.45); ru.headP.rotation.z = 0.32 * v; ru.headP.rotation.y = 0.15 * Math.sin(t * 1.3) * v; ru.body.rotation.x = 0.08 * v; }
      if (t > T.finger0) { const v = ease((t - T.finger0) / (T.finger1 - T.finger0)); ru.arms[1].rotation.set(lerp(-0.1, -2.0, v), 0, lerp(0.06, -0.6, v)); }
      if (t > T.shh) { const v = ease((t - T.shh) / 0.9); r.position.z = lerp(3.0, 2.45, v); ru.body.rotation.x = 0.08 + 0.12 * v; }
    }
  } else if (t < TL.l15) { // hallway run, then the parents' doorway
    r.visible = false;
    if (t < T.door) { K.resetPose(h); h.position.set(H.x + 0.3, 0, lerp(H.z - 12, H.z + 1.5, (t - TL.l12) / (T.door - TL.l12))); h.rotation.set(0, 0, 0); K.run(h, t, 13); setFace(h, 'shock'); hu.brush.visible = false; }
    else { K.resetPose(h); K.idle(h, t, 1); h.position.set(P.x + lerp(9.0, 6.1, easeOut((t - T.door) / 0.35)), 0, P.z + 3.9); h.rotation.set(0, -Math.PI / 2, 0); hu.brush.visible = false;
      const v = easeOut((t - T.door) / 0.3); hu.arms[1].rotation.set(-1.6 * (1 - v) - 0.1, 0, 0); hu.body.position.y = 2 + 0.03 * Math.sin(t * 9);
      if (t > T.turn) { hu.body.rotation.x = -0.06; hu.headP.rotation.x = -0.05; }
      setFace(h, t < TL.l13 + 0.4 ? 'worried' : 'shock'); }
  } else { // back in the bathroom: door slam, knock knock
    hu.brush.visible = false; K.resetPose(h); K.idle(h, t, 2);
    if (t < T.push) { const v = (t - T.bath) / (T.push - T.bath); h.position.set(2.5, 0, lerp(13.5, 7.6, easeOut(v))); h.rotation.set(0, Math.PI, 0); K.run(h, t, 13); setFace(h, 'shock'); doorA = 1.35; }
    else if (t < T.slam + 0.3) { h.position.set(2.5, 0, 7.6); const v = ease((t - T.push) / 0.18); h.rotation.set(0, Math.PI * (1 - v), 0); hu.arms[0].rotation.set(-1.5 * v, 0, 0); hu.arms[1].rotation.set(-1.5 * v, 0, 0); setFace(h, 'angry');
      doorA = 1.35 * (1 - ease((t - T.push - 0.05) / (T.slam - T.push - 0.05))); }
    else if (t < T.loop) { const v = ease((t - T.slam - 0.3) / 0.25); h.position.set(2.5, 0, lerp(7.6, 8.2, v)); h.rotation.set(0, Math.PI * v, 0); doorA = 0;
      hu.body.position.y = 2 + 0.05 * Math.abs(Math.sin(t * 7)); hu.arms[0].rotation.set(0, 0, -0.35); hu.arms[1].rotation.set(0, 0, 0.35);
      const jolt = pulse(t, T.k1 + 0.05, 0.08) + pulse(t, T.k2 + 0.05, 0.08); hu.body.position.y += 0.18 * jolt; hu.headP.rotation.x = -0.1 * jolt;
      setFace(h, t < T.k1 ? 'worried' : 'shock'); }
    if (t < T.loop) {
      // the reflection is NOT where he is: it leans over the sink and knocks on the glass
      K.resetPose(r); K.idle(r, t, 0.3); ru.brush.visible = false; r.position.set(0.4, 0, 2.35); r.rotation.set(0, Math.PI, 0); ru.body.rotation.x = 0.2;
      const kk = pulse(t, T.k1, 0.06) + pulse(t, T.k2, 0.06); const back = clamp((t - T.k1 + 0.35) / 0.2) * (1 - clamp((t - T.k2 - 0.2) / 0.3));
      ru.arms[1].rotation.set(-1.45 - 0.35 * kk + 0.25 * back * (1 - kk), 0, -0.25);
      if (t > T.k2 + 0.5) { ru.arms[1].rotation.set(-1.5, 0, -0.25); ru.body.rotation.x = 0.26; }
      if (t > TL.l18 + 1.1) { ru.arms[0].rotation.set(0, 0, -2.4 - 0.25 * Math.sin(t * 3)); } // slow creepy wave
      ru.headP.rotation.z = 0.22; setFace(r, t < T.k1 - 0.2 ? 'stare' : 'creep');
      r.visible = t > T.push - 0.15;
    } else { sinkPose(h, t, 'E'); sinkPose(r, t - LAG, 'E'); doorA = 1.35; }
  }
  dR.rotation.y = doorA; dM.rotation.y = doorA;
  const gl = bathR.userData.glass; const kk = pulse(t, T.k1 + 0.02, 0.05) + pulse(t, T.k2 + 0.02, 0.05); gl.material.opacity = 0.1 + 0.25 * kk;
}
function dayPose(a, tl) {
  K.resetPose(a); K.idle(a, tl, 1.1); a.position.set(1.8, 0.24, 4.2); a.rotation.set(0, Math.PI, 0); const u = a.userData;
  if (tl < T.wave0 - 0.2) { u.arms[1].rotation.set(-2.7, 0, -0.55 + 0.12 * Math.sin(tl * 9)); u.headP.rotation.z = 0.08; setFace(a, 'happy'); }
  else if (tl < T.wave1) { const v = Math.sin(clamp((tl - T.wave0 + 0.2) / (T.wave1 - T.wave0 + 0.2)) * Math.PI); u.arms[1].rotation.set(0, 0, 0.06 + (2.5 + 0.35 * Math.sin(tl * 14)) * clamp(v * 1.6)); setFace(a, 'grin'); }
  else if (tl < T.shrug) { u.headP.rotation.x = 0.05 * Math.sin(tl * 9); u.body.position.y = 2 + 0.04 * Math.abs(Math.sin(tl * 12)); setFace(a, 'laugh'); }
  else { const v = Math.sin(clamp((tl - T.shrug) / 0.75) * Math.PI); u.arms[0].rotation.set(-0.5 * v, 0, -0.06 - 0.9 * v); u.arms[1].rotation.set(-0.5 * v, 0, 0.06 + 0.9 * v); u.headP.rotation.z = 0.2 * v; u.body.position.y = 2 + 0.12 * v; setFace(a, 'smug'); }
}
function kidPose(k, tl, i) { K.resetPose(k); K.idle(k, tl, i); k.position.set(i ? -2.1 : -5.3, 0.24, 4.4); k.rotation.set(0, Math.PI, 0); const u = k.userData;
  if (tl > TL.l02 - 0.05) { const s = Math.sin((tl + i * 0.4) * 9); u.arms[0].rotation.set(0, 0, -1.4 - 0.9 * s); u.arms[1].rotation.set(0, 0, 1.4 - 0.9 * s); u.body.rotation.z = 0.15 * Math.sin((tl + i) * 4.5); u.legs[0].rotation.x = -0.5 * Math.max(0, s); u.legs[1].rotation.x = -0.5 * Math.max(0, -s); u.body.position.y = 2 + 0.15 * Math.abs(s); }
  setFace(k, KIDS[i].face); }
function animDay(t) { dayPose(dayHero, t); dayPose(dayHeroR, t - LAG); kids.forEach((k, i) => kidPose(k, t, i)); kidsR.forEach((k, i) => kidPose(k, t - LAG, i)); }
function sleepPose(a, x, t, i) { K.resetPose(a); a.position.set(x, 3.0, 6.1); a.rotation.set(Math.PI / 2, Math.PI, 0); const u = a.userData; u.body.position.y = 2 + 0.03 * Math.sin(t * 1.6 + i); u.arms[0].rotation.z = -0.1; u.arms[1].rotation.z = 0.1; setFace(a, 'sleepy'); }
function sitUpPose(a, x, t, i) { K.resetPose(a); a.position.set(x, 0.72, 10.1); a.rotation.set(0, Math.PI, 0); const u = a.userData; K.sit(a); u.body.position.y = 2;
  u.arms[0].rotation.set(-0.25, 0, -0.08); u.arms[1].rotation.set(-0.25, 0, 0.08);
  // heads face out of the mirror, then turn toward the boy in the doorway (local mirror coords: the door's image is at z < 0)
  const v = ease((t - T.turn) / 0.7); u.headP.rotation.y = lerp(0, i ? 0.75 : 0.62, v); u.headP.rotation.z = lerp(0, i ? 0.1 : -0.12, v); u.body.rotation.y = 0.15 * v * (i ? 1 : 0.6);
  setFace(a, t < T.turn + 0.25 ? 'stare' : 'creep'); }
function animParents(t) { sleepPose(mom, -2.2, t, 0); sleepPose(dad, 2.2, t, 1); sitUpPose(momR, -2.2, t, 0); sitUpPose(dadR, 2.2, t, 1);
  const a = t < T.door ? 0 : 1.25 * easeOut((t - T.door) / 0.25); parR.userData.door.rotation.y = -a; parM.userData.door.rotation.y = -a; }

// ================= shots =================
const S_ = [];
const shot = (t0, t1, fn, fov = 40) => S_.push({ t0, t1, fn, fov });
const L = (a, b, u) => a.clone().lerp(b, u);
const fw = (o, x, y, z) => o.clone().add(V(x, y, z));
// A: hook — over his shoulder into the mirror: his reflection's face, toothbrush, already in shock
const hook = (u) => [L(V(1.85, 5.1, 5.2), V(1.7, 5.05, 4.7), easeOut(u)), fw(st.rf, -0.05, -0.04, 0)];
shot(0, 0.95, u => hook(u), 24);
shot(0.95, 1.85, u => [L(V(0.75, 4.95, 0.28), V(0.6, 4.9, 0.4), u), fw(st.hf, 0, 0, 0)], 46);
shot(1.85, TL.l02, u => [L(V(3.3, 6.7, 7.6), V(3.1, 6.6, 7.1), u), V(-0.3, 4.3, -0.6)], 40);
// B: daytime store window
shot(TL.l02, 3.95, u => [L(fw(S, 13.5, 6.2, 12.5), fw(S, 12.8, 6.1, 11.8), u), fw(S, -3.0, 4.0, -0.5)], 36);
shot(3.95, TL.l03, u => [L(fw(S, 2.7, 5.0, 1.0), fw(S, 2.5, 5.0, 1.3), u), fw(st.df, 0, -0.1, 0)], 42);
shot(TL.l03, 5.6, u => [L(fw(S, 3.6, 4.6, 0.45), fw(S, 3.4, 4.6, 0.55), u), fw(S, 1.8, 4.6, 4.2)], 50);
shot(5.6, TL.l04, u => [L(fw(S, 3.9, 5.5, 9.4), fw(S, 3.6, 5.4, 8.8), u), fw(S, 1.3, 4.5, -4.2)], 36);
shot(TL.l04, 6.85, u => [L(fw(S, 3.5, 5.1, 7.2), fw(S, 3.3, 5.0, 6.6), u), fw(st.drf, 0, -0.7, 0)], 30);
shot(6.85, TL.l05, u => [L(fw(S, 1.1, 5.0, 1.2), fw(S, 1.2, 5.0, 1.5), u), fw(st.df, 0, -0.1, 0)], 42);
shot(TL.l05, TL.l06, u => [L(fw(S, -7.0, 5.0, 14.0), fw(S, -6.4, 5.0, 13.2), u), fw(S, 0.4, 4.0, -1.0)], 38);
// C: tonight
shot(TL.l06, 8.95, u => [L(V(-1.6, 5.3, 4.2), V(-2.0, 5.5, 4.6), u), V(-5.0, 5.8, 5.4)], 44);
shot(8.95, TL.l07, u => [L(V(-3.4, 5.6, 8.4), V(-3.0, 5.4, 7.6), u), V(0, 4.4, 0.6)], 40);
shot(TL.l07, 10.7, u => [L(V(0.75, 4.95, 0.28), V(0.6, 4.9, 0.4), u), fw(st.hf, 0, 0, 0)], 46);
shot(10.7, 11.6, u => [L(V(1.1, 5.0, 4.2), V(0.95, 4.95, 3.7), u), fw(st.rf, 0.1, -0.1, 0)], 28);
shot(11.6, TL.l08, u => [L(V(-1.5, 5.2, 5.0), V(-1.3, 5.1, 4.6), u), V(0.2, 4.6, -1.6)], 36);
shot(TL.l08, TL.l09, u => [L(V(0.5, 4.9, 0.25), V(0.3, 4.8, 0.6), easeOut(u)), fw(st.hf, 0, 0, 0)], 42);
shot(TL.l09, TL.l10, u => [L(V(-0.9, 5.0, 3.6), V(-0.8, 5.0, 3.3), u), fw(st.rf, 0, -0.1, 0)], 26);
shot(TL.l10, 14.6, u => [L(V(1.6, 5.4, 5.3), V(1.4, 5.3, 4.8), u), V(-0.2, 4.4, -1.8)], 36);
shot(14.6, TL.l11, u => [L(V(-1.0, 5.0, 4.3), V(-0.9, 4.95, 3.9), u), fw(st.rf, 0, -0.25, 0)], 26);
shot(TL.l11, TL.l12, u => [L(V(-0.75, 4.95, 3.6), V(-0.55, 4.9, 2.6), ease(u)), fw(st.rf, 0, -0.2, 0)], 26);
// D: run to the parents
shot(TL.l12, T.door, u => [fw(H, 0.6, 5.2, 9), fw(st.hp, 0, 3.8, 0)], 46);
shot(T.door, TL.l13, u => [L(fw(P, -3.2, 5.6, 2.6), fw(P, -2.8, 5.5, 3.0), u), fw(P, 6.4, 4.2, 3.9)], 44);
shot(TL.l13, 18.6, u => [L(fw(P, -6.2, 5.9, 9.0), fw(P, -5.8, 5.7, 9.4), u), fw(P, 0.5, 3.0, 10.8)], 40);
shot(18.6, TL.l14, u => [L(fw(P, 4.6, 6.6, 3.6), fw(P, 4.3, 6.5, 3.2), u), fw(P, 0, 4.2, -9)], 40);
shot(TL.l14, T.turn - 0.05, u => [L(fw(P, 3.6, 5.9, 2.2), fw(P, 3.3, 5.8, 1.8), u), fw(P, 0, 5.4, -10.0)], 36);
shot(T.turn - 0.05, 20.95, u => [L(fw(P, 3.1, 4.95, 5.2), fw(P, 3.3, 4.9, 5.0), u), fw(st.hf, 0, 0, 0)], 42);
shot(20.95, TL.l15, u => [L(fw(P, 1.4, 5.7, 1.2), fw(P, 1.2, 5.65, 0.8), u), fw(P, -2.0, 5.4, -10.1)], 22);
// E: back in the bathroom
shot(TL.l15, T.push, u => [L(V(-2.4, 5.0, 3.0), V(-2.2, 4.9, 3.4), u), V(2.5, 4.2, 9.5)], 44);
shot(T.push, TL.l16, u => [L(V(-0.6, 4.6, 4.2), V(-0.4, 4.6, 4.6), u), V(2.5, 4.2, 8.6)], 46);
shot(TL.l16, 23.5, u => [L(V(1.7, 5.0, 5.4), V(1.85, 4.95, 5.7), u), fw(st.hf, 0, 0, 0)], 44);
shot(23.5, TL.l17, u => [L(V(3.4, 5.7, 8.6), V(3.2, 5.6, 8.2), u), fw(st.rf, 0, -0.6, 0)], 26);
shot(TL.l17, 25.0, u => [L(V(0.9, 4.8, 2.6), V(0.8, 4.8, 2.1), u), fw(st.rf, -0.1, -0.3, 0)], 30);
shot(25.0, TL.l18, u => [L(V(1.8, 5.0, 5.2), V(2.0, 4.95, 5.7), easeOut(u)), fw(st.hf, 0, 0, 0)], 42);
shot(TL.l18, 26.95, u => [L(V(0.6, 4.9, 3.6), V(0.5, 4.85, 2.6), u), fw(st.rf, 0, -0.15, 0)], 26);
shot(26.95, T.loop, u => [L(V(3.9, 6.2, 8.7), V(3.6, 6.0, 8.2), u), V(0.6, 4.4, -1.4)], 38);
// F: loop back to the rule (ends on the hook framing)
shot(T.loop, 29.05, u => [L(V(3.3, 6.7, 7.6), V(3.1, 6.6, 7.1), u), V(-0.3, 4.3, -0.6)], 40);
shot(29.05, 30.05, u => [L(V(0.75, 4.95, 0.28), V(0.6, 4.9, 0.4), u), fw(st.hf, 0, 0, 0)], 46);
shot(30.05, 31.0, u => [L(V(2.6, 5.5, 6.6), V(2.3, 5.4, 6.0), u), V(-0.4, 4.5, -1.6)], 36);
shot(31.0, DUR + 1, u => hook(clamp(u * 0.2)), 30);

// ================= captions + follow card =================
const CAPS = []; const VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), stt = VOW[id];
  if (stt.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: (id === 'l01' && i === 0) ? 0 : t0 + stt[i], t1: t0 + (i + 1 < ws.length ? stt[i + 1] : stt[i + 1] + 0.12), w })); };
say('l01', 'In this town, your reflection moves three seconds LATE,');
say('l02', "so you always know it's really you.");
say('l03', 'I wave at the store window,');
say('l04', 'it waves back late.');
say('l05', 'Totally normal.');
say('l06', "But tonight, I'm brushing my teeth,");
say('l07', 'and my reflection smiles BEFORE I do.');
say('l08', 'I freeze.');
say('l09', "It doesn't.");
say('l10', 'It puts its finger to its lips.');
say('l11', 'Shhh.');
say('l12', "I run to my parents' room.");
say('l13', 'Their mirror is early too,');
say('l14', 'and their reflections turn to look at ME.');
say('l15', 'I slam the bathroom door,');
say('l16', 'and then: knock, knock.');
say('l17', 'from INSIDE the mirror.');
say('l18', "Follow, and don't stare at yours too long,");
say('l19', 'because in this town, your reflection moves three seconds late…');
const cardEl = document.createElement('div');
cardEl.style.cssText = 'position:absolute;left:0;right:0;top:230px;display:none;flex-direction:column;align-items:center;text-align:center;font-family:CapFont,sans-serif;font-weight:700';
cardEl.innerHTML = '<div id="e1" style="font-size:84px;line-height:1.05;color:#fff;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,.85)">new town every day</div><div id="e2" style="margin-top:26px;padding:12px 46px;border-radius:24px;background:#e62117;font-size:70px;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;border:6px solid #000">follow</div>';
wrap.appendChild(cardEl);
function setCaption(t) {
  const c = CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0];
  if (!c) { capEl.textContent = ''; return; }
  K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0);
  capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px';
}
// vignette for the night scenes
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,10,.55) 100%)'; wrap.insertBefore(vig, capEl);

// ================= render =================
window.renderAt = (t) => {
  const day = t >= TL.l02 && t < TL.l06;
  scene.background = day ? DAYBG : NIGHTBG; scene.fog.color.set(day ? 0xd6e6f0 : 0x0b1020);
  hemi.intensity = day ? 1.35 : 0.32; hemi.color.set(day ? 0xe8f1fa : 0x8090c0); hemi.groundColor.set(day ? 0x6e6a5c : 0x1a1a24);
  sun.intensity = day ? 2.6 : 0.25; sun.color.set(day ? 0xfff0dc : 0x8aa0ff);
  renderer.toneMappingExposure = day ? 1.05 : 1.12;
  vig.style.display = day ? 'none' : 'block';
  animNight(t); animDay(t); animParents(t);
  scene.updateMatrixWorld(true);
  hero.userData.face.getWorldPosition(st.hf); heroR.userData.face.getWorldPosition(st.rf); st.hp.copy(hero.position);
  dayHero.userData.face.getWorldPosition(st.df); dayHeroR.userData.face.getWorldPosition(st.drf);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0));
  let [pos, tgt] = sh.fn(u); if (window.CAMOVR) { pos = V(...window.CAMOVR[0]); tgt = V(...window.CAMOVR[1]); }
  const lt = t - sh.t0; const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.05 : 0) * bounce);
  const dist = pos.distanceTo(tgt);
  camera.position.copy(pos);
  const wob = Math.min(0.04, dist * 0.01);
  camera.position.x += Math.sin(t * 1.7) * wob; camera.position.y += Math.sin(t * 2.3) * wob;
  let shake = 0;
  for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'slam' || e.type === 'knock') && d >= 0 && d < 0.3) shake += (0.3 - d) * (e.type === 'slam' ? 1.6 : 0.9); if (e.type === 'sting' && d >= 0 && d < 0.25) shake += (0.25 - d) * 0.5; }
  camera.position.x += Math.sin(t * 90) * shake * 0.04 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.04 * dist;
  camera.near = clamp(dist * 0.02, 0.004, 0.3);
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  const ext = clamp(dist * 1.3, 6, 40);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 300 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(34, 58, 4).multiplyScalar(clamp(ext / 30, 0.4, 1.4)));
  let fl = lt < 0.05 && sh.t0 > 0 ? 0.12 * (1 - lt / 0.05) : 0;
  for (const e of EVENTS) { const d = t - e.t; if (e.type === 'slam' && d >= 0 && d < 0.1) fl = Math.max(fl, 0.3 * (1 - d / 0.1)); }
  flashEl.style.opacity = fl.toFixed(3);
  setCaption(t);
  const card = t >= T.card0 && t < T.card1; cardEl.style.display = card ? 'flex' : 'none';
  if (card) { const dt = t - T.card0; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.2 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.2) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

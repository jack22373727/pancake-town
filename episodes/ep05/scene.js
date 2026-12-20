// ep05 — "In this town, every time you get EMBARRASSED… you FLOAT." (Kai; mom's kiss, calling the teacher mom, picture day)
// Reference look: engine/kit.js. Voice = ElevenLabs Adam (eleven_v4), one take, cut with tools/cut_lines.py.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;

const DUR = 30.3, END_T = 29.25;
const wrap = document.getElementById('wrap'); const capEl = document.getElementById('cap'); const flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
K.ground(scene, '#6fbe4a', 2400);
const EVENTS = [];

// ================= timing =================
const TL = {"l01": 0.12, "l02": 2.853, "l03": 5.296, "l04": 6.852, "l05": 7.821, "l06": 9.049, "l07": 10.987, "l08": 11.771, "l09": 13.344, "l10": 14.31, "l11": 16.574, "l12": 17.996, "l13": 20.687, "l14": 22.752, "l15": 24.84, "l16": 26.367};
const VOW = {"l01": [0.031, 0.154, 0.338, 0.769, 1.015, 1.2, 1.292, 1.385, 2.0, 2.185, 2.615], "l02": [0.031, 0.215, 0.256, 0.338, 0.769, 1.046, 1.569, 2.277], "l03": [0.031, 0.172, 0.325, 0.572, 0.664, 0.787, 0.941, 1.095, 1.433], "l04": [0.031, 0.277, 0.738], "l05": [0.031, 0.24, 0.363, 0.517, 0.763, 1.102], "l06": [0.031, 0.113, 0.605, 0.728, 0.852, 1.036, 1.282, 1.805], "l07": [0.031, 0.708], "l08": [0.031, 0.154, 0.523, 0.769, 0.892, 1.415], "l09": [0.031, 0.082, 0.175, 0.298, 0.605, 0.913], "l10": [0.031, 0.092, 0.215, 0.615, 0.985, 1.354, 1.538, 2.154], "l11": [0.031, 0.141, 0.295, 0.602, 0.91, 1.033, 1.341], "l12": [0.031, 0.154, 0.4, 0.892, 1.077, 1.138, 1.662, 1.815, 2.0, 2.277, 2.615], "l13": [0.031, 0.101, 0.162, 0.347, 0.655, 0.87, 1.024, 1.147, 1.455, 1.947], "l14": [0.031, 0.154, 0.308, 0.862, 0.954, 1.169, 1.323, 2.0], "l15": [0.031, 0.154, 0.523, 0.646, 0.769, 0.985, 1.446], "l16": [0.031, 0.615, 0.769, 0.923, 1.138, 1.508, 1.754, 1.938, 2.062, 2.215, 2.862]};
const W_ = (id, i) => TL[id] + VOW[id][i];
const T = { kiss: W_('l03', 2), rise1: W_('l04', 1) + 0.1, roof: TL.l05 + 0.25, mom: W_('l06', 6), ceil: TL.l07 - 0.02, ladder: 12.5,
  cheese: W_('l10', 6), wave: W_('l11', 3), up: 18.3, birds: W_('l12', 5), town: W_('l12', 6), caring: W_('l13', 8), danceD: 22.85,
  everyone: W_('l14', 6), landed: W_('l15', 1), photo: W_('l15', 5), wave2: 27.55, float2: 28.2 };

// ================= SET A: street + bus stop (origin) =================
K.street(scene, 300, 0);
for (let i = -2; i <= 2; i++) { K.house(scene, i * 17, -20, 0, i + 2); K.house(scene, i * 17 + 8, 20, Math.PI, i + 4); }
const stop = K.busStop(scene, 0, -7.4, 0);
const ROOF_Y = 4.33;
const signPole = mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 8), mat('#555')); signPole.position.set(-3.6, 2.5, -6); scene.add(signPole);
const busSign = mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1f5fae'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.fillText('BUS', 64, 58); g.font = '700 30px sans-serif'; g.fillText('STOP', 64, 100); }) }), false);
busSign.position.set(-3.6, 4.6, -5.9); scene.add(busSign);
K.tree(scene, 8, -11.5, 1, 5); K.tree(scene, -12, -11.5, 0.9, 9); K.tree(scene, 14, 11.5, 1, 3); K.tree(scene, -7, 11.5, 0.95, 7);
K.fence(scene, -30, 30, -13.5);

// ================= SET B: classroom (x = -300) =================
const CL = V(-300, 0, 0);
const room = K.classroom(scene, CL.x, 0, { board: 'Spelling test today', board2: 'no talking!' });
const D = room.userData.desks.map(d => d.getWorldPosition(new THREE.Vector3()));
const CEIL = 8.85;
function ladder() { const g = new THREE.Group(); const m = mat('#c9a227', { metalness: 0.4, roughness: 0.4 });
  for (const sx of [-0.7, 0.7]) { const r = box(0.16, 7, 0.16, m); r.position.set(sx, 3.5, 0); g.add(r); const b = box(0.16, 7, 0.16, m); b.position.set(sx, 3.3, -1.1); b.rotation.x = 0.16; g.add(b); }
  for (let i = 1; i < 7; i++) { const s = box(1.4, 0.12, 0.35, mat('#9a9a9a', { metalness: 0.6 })); s.position.set(0, i, 0); g.add(s); }
  const tp = box(1.7, 0.2, 1.4, m); tp.position.set(0, 7, -0.5); g.add(tp); return g; }
const lad = ladder(); scene.add(lad);

// ================= SET C: picture day at the school (x = 300) =================
const C = V(300, 0, 0);
const brick = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); const r = rng(8); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 16 - 16; x < w; x += 32) { const k = 0.85 + r() * 0.2; g.fillStyle = `rgb(${158 * k | 0},${74 * k | 0},${56 * k | 0})`; g.fillRect(x + 1, y + 1, 30, 14); } }, [10, 3]);
{ const sb = box(56, 11, 14, new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 })); sb.position.copy(C).add(V(0, 5.5, -17)); scene.add(sb);
  const trim = box(57, 0.8, 15, mat('#e8e2d4')); trim.position.copy(C).add(V(0, 11.2, -17)); scene.add(trim);
  const roof = box(55, 0.5, 13.5, mat('#6d6f74')); roof.position.copy(C).add(V(0, 11.5, -17)); scene.add(roof);
  for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; const w = box(3.6, 3, 0.2, mat('#9cc4dc', { roughness: 0.1, metalness: 0.3 })); w.position.copy(C).add(V(-23.5 + i * 6.7, 6, -9.9)); scene.add(w); const f = box(4, 3.4, 0.1, mat('#f4f4f2')); f.position.copy(w.position).add(V(0, 0, -0.06)); scene.add(f); }
  const door = box(6, 4.6, 0.2, mat('#2f4f6f', { roughness: 0.5 })); door.position.copy(C).add(V(0, 2.3, -9.9)); scene.add(door);
  const banner = mesh(new THREE.PlaneGeometry(18, 2.8), new THREE.MeshStandardMaterial({ map: canvasTex(640, 100, (g, w, h) => { g.fillStyle = '#e8487a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 66px sans-serif'; g.textAlign = 'center'; g.fillText('PICTURE DAY!', w / 2, 74); }), roughness: 0.8 }), false);
  banner.position.copy(C).add(V(0, 8.6, -9.85)); scene.add(banner);
  const walk = box(7, 0.1, 20, mat('#c7c7c2')); walk.position.copy(C).add(V(0, 0.05, 2)); scene.add(walk);
  // risers
  for (const [h, z] of [[0.8, -2.2], [1.6, -4.4]]) { const r = box(22, h, 2.2, mat('#7d838c', { roughness: 0.6 })); r.position.copy(C).add(V(0, h / 2, z)); scene.add(r); const e = box(22.1, 0.1, 0.1, mat('#c9ced4')); e.position.copy(C).add(V(0, h, z + 1.1)); scene.add(e); }
  const out = new THREE.Group(); out.position.set(C.x, 0, 0); scene.add(out);
  K.street(out, 400, 28);
  for (let i = -4; i <= 4; i++) K.house(out, i * 17, 42, Math.PI, i + 4);
  for (let i = -4; i <= 4; i++) K.house(out, i * 17 + 6, 70, 0, i + 7);
  for (let i = -3; i <= 3; i++) K.house(out, i * 17 + 3, -44, 0, i + 2);
  for (const x of [-46, -60, 46, 60]) for (const z of [-20, 0]) K.house(out, x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, (x + z + 66) % 5);
  K.street(out, 400, 56);
  for (const x of [-34, -20, 20, 34]) K.tree(out, x, 14, 1, x + 50);
  for (const x of [-70, -38, 12, 44, 76]) K.tree(out, x, 49, 0.9, x + 90);
}
// camera rig on a tripod
const rig = new THREE.Group(); rig.position.copy(C).add(V(0, 0, 9)); rig.rotation.y = Math.PI; scene.add(rig);
{ for (let i = 0; i < 3; i++) { const a = i * 2.1; const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 6), mat('#222', { metalness: 0.6 })); l.position.set(Math.sin(a) * 0.55, 2.0, Math.cos(a) * 0.55); l.rotation.set(Math.cos(a) * 0.27, 0, -Math.sin(a) * 0.27); rig.add(l); }
  const cb = rbox(1.2, 0.85, 0.8, mat('#1c1c1e', { roughness: 0.4 }), 0.1); cb.position.y = 4.4; rig.add(cb);
  const ln = mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.7, 20), mat('#2a2a2a', { roughness: 0.3, metalness: 0.4 })); ln.rotation.x = Math.PI / 2; ln.position.set(0, 4.4, 0.7); rig.add(ln);
  const gl = mesh(new THREE.CircleGeometry(0.27, 20), mat('#5d86b0', { roughness: 0.05, metalness: 0.6 })); gl.position.set(0, 4.4, 1.06); rig.add(gl);
  const fl = box(0.5, 0.3, 0.3, mat('#ddd', { emissive: 0xffffff, emissiveIntensity: 0 })); fl.position.set(0, 5.0, 0.1); rig.add(fl); rig.userData.flash = fl; }
// birds
const BIRDS = []; { const r = rng(12); for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const body = rbox(0.7, 0.5, 1.3, mat('#f2f2f2'), 0.2); g.add(body); const hd = rbox(0.45, 0.45, 0.45, mat('#f2f2f2'), 0.15); hd.position.set(0, 0.25, 0.75); g.add(hd);
  const bk = mesh(new THREE.ConeGeometry(0.1, 0.35, 6), mat('#f0a21c')); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.22, 1.1); g.add(bk);
  const wings = [-1, 1].map(sx => { const p = new THREE.Group(); p.position.set(sx * 0.3, 0.1, 0); const w = box(1.5, 0.07, 0.65, mat('#d9d9d9')); w.position.x = sx * 0.75; p.add(w); g.add(p); return p; });
  scene.add(g); const sp = 5 + r() * 2; BIRDS.push({ g, wings, o: V(-sp * 0.75 + (i - 3) * 1.6 + (r() - 0.5), 11.5 + r() * 4.5, -2.2 + (i % 2 ? 2.2 : -1.5) + r()), ph: r() * 6, sp }); } }
// clouds
{ const r = rng(33); const cm = mat('#ffffff', { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.25 });
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(); const a = r() * Math.PI * 2, d = 14 + r() * 50; g.position.copy(C).add(V(Math.cos(a) * d, 52 + r() * 34, Math.sin(a) * d - 2)); for (let k = 0; k < 6; k++) { const m = mesh(new THREE.IcosahedronGeometry(2.2 + r() * 2.4, 1), cm, false); m.position.set((r() - 0.5) * 9, (r() - 0.5) * 1.6, (r() - 0.5) * 4); g.add(m); } scene.add(g); } }

// ================= characters =================
const KAI = { skin: K.SKINS.beige, shirt: { type: 'hoodie', color: '#d9662b', color2: '#ffffff' }, pants: { color: '#2c3e63', jeans: true }, shoes: '#ffffff', hair: { type: 'short', color: '#3a2416' }, face: 'blush' };
const kai = K.makeR6(KAI); scene.add(kai);
const mom = K.makeR6({ skin: K.SKINS.beige, shirt: { type: 'polo', color: '#c76b8a', emblem: false }, pants: { color: '#3b3b44', jeans: false }, shoes: '#2b2b2b', hair: { type: 'long', color: '#3a2416' }, face: 'happy' });
mom.position.set(2.9, 0, -6.2); mom.rotation.y = -Math.PI / 2; scene.add(mom);
const LOOKS = [{ type: 'stripe', color: '#2c2c2c', color2: '#e5e5e5' }, { type: 'hoodie', color: '#7a3b8f' }, { type: 'tee', color: '#e8e8e8', color2: '#c0392b', text: '23' }, { type: 'polo', color: '#2e5d3a', color2: '#f1c40f' }, { type: 'plaid', color: '#4d5a3a', color2: '#c9b98c' }, { type: 'hoodie', color: '#3a6ea5', color2: '#fff', text: 'GO' }, { type: 'tee', color: '#3b78c4', color2: '#fff', text: '7' }, { type: 'stripe', color: '#a33a3a', color2: '#f2f2f2' }, { type: 'plaid', color: '#2f4f6f', color2: '#9fb7c9' }];
const HAIRS = ['short', 'long', 'curly', 'braid', 'buzz', 'bun', 'cap', 'long', 'short'];
const HCOL = ['#2b1a10', '#6b4a2a', '#111111', '#a0522d', '#3b2418', '#c8551f', '#1c1c1c', '#e0c080', '#4a2a18'];
const SK = Object.values(K.SKINS);
const makeKid = (i, face = 'smile') => K.makeR6({ skin: SK[(i * 3) % 5], shirt: LOOKS[i % LOOKS.length], pants: { color: ['#2c3e63', '#202020', '#5a4a3a', '#3b4a6b'][i % 4], jeans: i % 2 === 0 }, shoes: ['#f2f2f2', '#222', '#c0392b'][i % 3], hair: { type: HAIRS[i % HAIRS.length], color: HCOL[i % HCOL.length], cap: ['#2e86c1', '#27ae60', '#c0392b'][i % 3] }, face });
// set A extras
const walkers = [0, 1, 2].map(i => { const k = makeKid(i + 2, 'laugh'); k.position.set(-3.5 + i * 3.6, 0.25, 6.6); k.rotation.y = Math.PI; scene.add(k); return k; });
const busKids = [0, 1].map(i => { const k = makeKid(i + 6, 'smile'); k.position.set(-2.2 - i * 3.6, 0.25, -6.4 + i * 0.4); k.rotation.y = 0.25; scene.add(k); return k; });
// set B
const teacher = K.makeR6({ skin: K.SKINS.tan, shirt: { type: 'blazer', color: '#2f4f6f', tie: '#c0392b' }, pants: { color: '#2a2a2a', jeans: false }, shoes: '#2b2b2b', hair: { type: 'bun', color: '#1c1c1c' }, face: 'neutral' });
teacher.position.set(CL.x - 1.5, 0, -7.4); scene.add(teacher);
const seated = []; [0, 1, 2, 3, 5, 6, 7, 8].forEach((di, i) => { const k = makeKid(i + 9); k.position.set(D[di].x, 0, D[di].z + 2.4); k.rotation.y = Math.PI; scene.add(k); seated.push(k); });
const janitor = K.makeR6({ skin: K.SKINS.brown, shirt: { type: 'polo', color: '#5a6b7a', color2: '#f1c40f' }, pants: { color: '#3d4650', jeans: false }, shoes: '#2b2b2b', hair: { type: 'cap', cap: '#3d4650', color: '#1c1c1c' }, face: 'man' });
scene.add(janitor);
// set C
const lily = K.makeR6({ skin: K.SKINS.brown, shirt: { type: 'stripe', color: '#2a8c8c', color2: '#f4f4f4' }, pants: { color: '#202020', jeans: false }, shoes: '#f2f2f2', hair: { type: 'braid', color: '#1c1c1c' }, face: 'smile' });
lily.position.copy(C).add(V(4.2, 0.8, -2.2)); scene.add(lily);
const photog = K.makeR6({ skin: K.SKINS.light, shirt: { type: 'polo', color: '#2b2b2b', color2: '#e74c3c' }, pants: { color: '#5a4a3a', jeans: false }, shoes: '#222', hair: { type: 'buzz', color: '#8a6a4a' }, face: 'grin' });
photog.position.copy(C).add(V(2.0, 0, 10)); photog.rotation.y = Math.PI; scene.add(photog);
const group = [];
[[-8.4, 0.8, -2.2], [-4.2, 0.8, -2.2], [8.4, 0.8, -2.2], [-6.3, 1.6, -4.4], [-2.1, 1.6, -4.4], [2.1, 1.6, -4.4], [6.3, 1.6, -4.4], [-6.3, -1.5, 0.3, 1], [-2.1, -1.5, 0.3, 1], [2.1, -1.5, 0.3, 1], [6.3, -1.5, 0.3, 1]].forEach(([x, y, z, s], i) => { const k = makeKid(i + 20, 'smile'); k.position.copy(C).add(V(x, y, z)); scene.add(k); group.push({ k, sit: !!s, y }); });
// kiss heart
const heart = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#ff3b6b'; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(-20, 50, 30, -10, 64, 34); g.bezierCurveTo(98, -10, 148, 50, 64, 110); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }), depthTest: false }));
scene.add(heart);

EVENTS.push({ t: 0.05, type: 'float' }, { t: T.kiss, type: 'kiss' }, { t: T.rise1, type: 'float' }, { t: T.roof, type: 'thud' }, { t: T.mom + 0.02, type: 'gasp' }, { t: T.mom + 0.1, type: 'float' },
  { t: T.ceil, type: 'thud' }, { t: T.ladder, type: 'clank' }, { t: TL.l09 + 0.05, type: 'ding' }, { t: T.cheese + 0.05, type: 'cheer' }, { t: T.wave, type: 'heart' }, { t: T.up, type: 'rocket', d: TL.l13 - T.up },
  { t: T.birds - 0.25, type: 'birds' }, { t: T.caring, type: 'ding' }, { t: T.danceD, type: 'whoosh' }, { t: T.everyone, type: 'cheer' }, { t: T.landed, type: 'land' }, { t: T.photo, type: 'shutter' },
  { t: T.wave2 + 0.2, type: 'heart' }, { t: T.float2, type: 'float' }, { t: END_T, type: 'end' });

// ================= animation helpers =================
const yawTo = (a, p) => Math.atan2(p.x - a.position.x, p.z - a.position.z);
function headLook(a, p, max = 1.2) { const y = yawTo(a, p) - a.rotation.y; a.userData.headP.rotation.y = clamp(Math.atan2(Math.sin(y), Math.cos(y)), -max, max); }
function faceAt(a, t, list) { let e = list[0][1]; for (const [t0, f] of list) if (t >= t0) e = f; K.face(a, e); }
function floatPose(a, t, amp = 1) { const u = a.userData; u.legs[0].rotation.x = 0.45 * Math.sin(t * 7) * amp; u.legs[1].rotation.x = -0.45 * Math.sin(t * 7) * amp; u.arms[0].rotation.set(-0.2, 0, -1.2 - 0.5 * Math.sin(t * 11) * amp); u.arms[1].rotation.set(-0.2, 0, 1.2 + 0.5 * Math.sin(t * 11 + 1.4) * amp); u.body.rotation.z = 0.08 * Math.sin(t * 3); u.headP.rotation.x = 0.1 * Math.sin(t * 5); }
function dance(a, t) { const u = a.userData, s = Math.sin(t * 10); u.arms[0].rotation.set(0, 0, -1.6 - 1.0 * s); u.arms[1].rotation.set(0, 0, 1.6 - 1.0 * s); u.body.rotation.z = 0.16 * Math.sin(t * 5); u.headP.rotation.z = 0.18 * Math.sin(t * 5 + 1); u.legs[0].rotation.x = -0.6 * Math.max(0, s); u.legs[1].rotation.x = -0.6 * Math.max(0, -s); }
function wave(a, t, k = 1) { const u = a.userData; u.arms[1].rotation.set(0, 0, 2.5 + 0.4 * Math.sin(t * 13) * k); }
function cheer(a, t, i) { K.armsUp(a, t + i); a.userData.body.position.y = 2 + 0.25 * Math.abs(Math.sin(t * 9 + i)); }
function seatPose(k, t, i) { K.idle(k, t, i); K.sit(k); k.userData.body.position.y = 1.65 + 0.012 * Math.sin(t * 2.4 + i); }
const st = { kface: V(), mface: V(), tface: V(), jface: V(), lface: V(), pface: V(), kp: V() };
let squash = -9;

function animKai(t) {
  const a = kai, u = a.userData; K.resetPose(a); K.idle(a, t, 0.4); a.rotation.set(0, 0, 0); heart.visible = false;
  if (t < TL.l03) {                                // floating over the street, then stuck in a tree
    if (t < 4.6) { a.position.set(0, 6.2 + 0.5 * t, 0.5); a.rotation.y = 0.12 * Math.sin(t * 1.3); floatPose(a, t); }
    else { a.position.set(8.2, 7.6, -11.2); a.rotation.y = 0.2; u.arms[0].rotation.set(0, 0, -2.6); u.arms[1].rotation.set(0, 0, 2.6 + 0.2 * Math.sin(t * 16)); u.headP.rotation.z = 0.1 * Math.sin(t * 8); }
    faceAt(a, t, [[0, 'blush'], [3.75, 'worried'], [4.6, 'blush']]);
  } else if (t < TL.l06) {                         // bus stop: the kiss, then up onto the roof
    const P0 = V(1.2, 0, -6.2);
    if (t < T.rise1) { a.position.copy(P0); a.rotation.y = 0.15; if (t > T.kiss) { u.headP.rotation.z = 0.12; u.arms[0].rotation.z = -0.3; u.arms[1].rotation.z = 0.3; } faceAt(a, t, [[0, 'neutral'], [T.kiss, 'shock'], [T.kiss + 0.3, 'blush']]);
      const hk = t - T.kiss; if (hk > 0 && hk < 1.3) { heart.visible = true; const s = 0.3 + 0.5 * elastic(hk / 0.4); heart.scale.set(s, s, s); heart.position.set(1.85, 5.0 + hk * 0.6, -5.7); heart.material.opacity = 1 - clamp((hk - 0.9) / 0.4); } }
    else if (t < T.roof) { const v = (t - T.rise1) / (T.roof - T.rise1); a.position.set(lerp(1.2, 0.5, v), lerp(0, ROOF_Y - 1.5, ease(v)) + 0.5 * Math.sin(v * Math.PI), lerp(-6.2, -7.0, v)); floatPose(a, t, 1.3); K.face(a, 'blush'); }
    else { a.position.set(0.5, ROOF_Y - 1.5, -7.0); K.sit(a); u.body.position.y = 2; u.headP.rotation.x = 0.2; u.arms[0].rotation.set(-0.3, 0, -0.3); u.arms[1].rotation.set(-0.3, 0, 0.3); u.legs[0].rotation.x = -1.2 + 0.25 * Math.sin(t * 6); u.legs[1].rotation.x = -1.2 - 0.25 * Math.sin(t * 6); faceAt(a, t, [[0, 'blush'], [8.45, 'sad']]); }
  } else if (t < TL.l09) {                         // classroom
    const S0 = V(D[4].x, 0, D[4].z + 2.4);
    if (t < T.mom + 0.1) { a.position.copy(S0); a.rotation.y = Math.PI; seatPose(a, t, 2); if (t > 9.6) { u.arms[1].rotation.set(0, 0, 2.9 + 0.1 * Math.sin(t * 12)); } if (t > T.mom - 0.4) K.talk(a, t, 0.7); faceAt(a, t, [[0, 'smile'], [9.6, 'happy'], [T.mom, 'shock']]); }
    else if (t < T.ceil) { const v = ease((t - T.mom - 0.1) / (T.ceil - T.mom - 0.1)); a.position.set(S0.x, lerp(0, CEIL - 0.5, v), lerp(S0.z, S0.z, v)); a.rotation.set(-Math.PI / 2 * v, Math.PI, 0); floatPose(a, t, 1.4); K.face(a, 'blush'); }
    else { a.position.set(S0.x, CEIL - 0.5, S0.z); a.rotation.set(-Math.PI / 2, Math.PI, 0); floatPose(a, t, t < T.ladder ? 0.6 : 0.25); u.headP.rotation.x = -0.3; faceAt(a, t, [[0, 'blush'], [T.ladder + 0.2, 'sad']]); }
  } else {                                         // picture day
    const B = C.clone().add(V(0, 0.8, -2.2)); let y = 0.8; a.rotation.y = 0;
    if (t < 17.4) { y = 0.8; } else if (t < T.up) { y = 0.8 + 0.35 * ease((t - 17.4) / 0.5) + 0.05 * Math.sin(t * 9); }
    else if (t < TL.l13) { const v = (t - T.up) / (TL.l13 - T.up); y = lerp(1.15, 70, v * v); }
    else if (t < T.danceD) y = 70 + 0.4 * Math.sin(t * 2);
    else if (t < T.landed) y = lerp(70, 0.8, ease((t - T.danceD) / (T.landed - T.danceD)));
    else if (t < T.float2) y = 0.8; else y = 0.8 + 1.4 * ease((t - T.float2) / 1.1);
    a.position.set(B.x, y, B.z);
    if (t < T.wave + 0.1) { K.idle(a, t, 1); faceAt(a, t, [[0, 'smile'], [T.cheese, 'grin'], [16.6, 'happy']]); if (t > 16.7) headLook(a, lily.position.clone().setY(5)); }
    else if (t < T.up) { floatPose(a, t, 0.4); K.face(a, 'blush'); headLook(a, lily.position.clone().setY(5), 0.5); }
    else if (t < TL.l13) { floatPose(a, t, 1.5); a.rotation.y = 0.3 * Math.sin(t * 2); K.face(a, t < T.town ? 'shock' : 'blush'); }
    else if (t < T.danceD) { floatPose(a, t, 0.35); a.rotation.y = 0.15 * Math.sin(t * 1.5); faceAt(a, t, [[0, 'sad'], [21.5, 'worried'], [T.caring, 'smug']]); }
    else if (t < T.landed) { dance(a, t); a.rotation.y = 0.25 * Math.sin(t * 3); faceAt(a, t, [[0, 'laugh'], [23.6, 'grin'], [24.2, 'laugh']]); }
    else if (t < T.float2) { const d = t - T.landed; const k = d < 0.6 ? 0.25 * Math.exp(-d * 7) * Math.cos(d * 26) : 0; a.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5);
      if (t < T.photo + 0.6) { u.arms[1].rotation.set(0, 0, 2.6); u.arms[0].rotation.set(0, 0, -0.6); K.face(a, t < T.landed + 0.35 ? 'shock' : 'grin'); }
      else { K.idle(a, t, 2); headLook(a, lily.position.clone().setY(5), 0.8); faceAt(a, t, [[0, 'happy'], [T.wave2 + 0.25, 'blush']]); if (t > T.wave2 + 0.25) floatPose(a, t, 0.3); } }
    else { floatPose(a, t, 0.8); K.face(a, 'blush'); headLook(a, lily.position.clone().setY(5), 0.4); }
  }
}
function animStreet(t) {
  walkers.forEach((k, i) => { K.resetPose(k); K.idle(k, t, i); k.userData.headP.rotation.x = -0.55; if (t < TL.l03) { K.point(k, t + i); k.userData.arms[1].rotation.x = -2.3; k.userData.body.rotation.x = -0.05 * Math.abs(Math.sin(t * 14 + i)); } K.face(k, i === 1 ? 'grin' : 'laugh'); });
  busKids.forEach((k, i) => { K.resetPose(k); K.idle(k, t, i + 3); k.rotation.y = 0.25 + (t > T.kiss ? 0.4 : 0); if (t > T.kiss && t < T.roof) K.face(k, 'laugh'); else if (t >= T.roof) { K.face(k, 'shock'); k.userData.headP.rotation.x = -0.45; K.point(k, t); k.userData.arms[1].rotation.x = -2.2; } else K.face(k, 'smile'); });
  const m = mom, mu = m.userData; K.resetPose(m); K.idle(m, t, 5);
  const lean = t > T.kiss - 0.35 && t < T.kiss + 0.35 ? Math.sin(clamp((t - T.kiss + 0.35) / 0.7) * Math.PI) : 0;
  mu.body.rotation.x = 0.35 * lean; mu.headP.rotation.x = 0.1 * lean; mu.arms[0].rotation.set(-1.0 * lean, 0, -0.3);
  if (t >= TL.l04) { wave(m, t); K.talk(m, t, 0.5); headLook(m, kai.position.clone().add(V(0, 4, 0)), 1.0); mu.headP.rotation.x = -0.25 * clamp((t - T.rise1) / 0.6); }
  K.face(m, t < TL.l04 ? 'happy' : t < T.roof ? 'laugh' : 'shock');
}
function animClass(t) {
  K.resetPose(teacher); K.idle(teacher, t, 2); headLook(teacher, V(D[4].x, 4, D[4].z + 2.4), 0.8);
  if (t > T.mom && t < T.ceil + 0.3) { headLook(teacher, kai.position.clone().add(V(0, 3, 0))); }
  if (t > T.ceil) { teacher.userData.headP.rotation.x = -0.6; K.facepalm(teacher); }
  K.face(teacher, t < T.mom ? 'smile' : t < T.ceil ? 'shock' : 'worried');
  seated.forEach((k, i) => { K.resetPose(k); seatPose(k, t, i); if (t > T.mom) { headLook(k, kai.position.clone().add(V(0, 2, 0))); k.userData.headP.rotation.x = t > T.ceil - 0.2 ? -0.7 : 0; } K.face(k, t > T.mom ? (i % 3 ? 'laugh' : 'shock') : ['smile', 'neutral', 'happy', 'smug'][i % 4]); if (t > T.mom + 0.2) k.userData.body.rotation.x = 0.05 * Math.sin(t * 18 + i); });
  // janitor brings the ladder
  const j = janitor, ju = j.userData; K.resetPose(j);
  const LP = V(D[4].x + 0.9, 0, D[4].z + 4.0);
  if (t < T.ladder) { const v = clamp((t - TL.l08) / (T.ladder - TL.l08)); j.position.set(lerp(CL.x + 11, LP.x + 2.4, v), 0, lerp(9, LP.z + 0.6, v)); j.rotation.y = -Math.PI / 2 - 0.25; K.walk(j, t, 9); ju.arms[0].rotation.set(-1.3, 0, 0); lad.position.copy(j.position).add(V(-1.0, 2.6, 0.3)); lad.rotation.set(0, Math.PI / 2, Math.PI / 2 - 0.05); K.face(j, 'man'); }
  else { lad.position.copy(LP); lad.rotation.set(0, Math.PI, 0); j.position.set(LP.x, 3.0, LP.z - 0.05); j.rotation.y = Math.PI; ju.arms[0].rotation.set(0, 0, -2.75 - 0.08 * Math.sin(t * 20)); ju.arms[1].rotation.set(0, 0, 2.75 + 0.08 * Math.sin(t * 20 + 1)); ju.headP.rotation.x = -0.5; ju.body.position.y = 2 - 0.12 * Math.abs(Math.sin(t * 10)); K.face(j, t < 12.9 ? 'man' : 'angry'); }
  j.visible = t > TL.l08 - 0.05;
}
function animPic(t) {
  const L = lily, lu = L.userData; K.resetPose(L); K.idle(L, t, 6); L.rotation.y = 0;
  if (t >= T.wave - 0.35 && t < T.up + 0.3) { L.rotation.y = -0.55 * ease((t - T.wave + 0.35) / 0.3); if (t > T.wave - 0.05) wave(L, t); }
  else if (t >= T.up + 0.3 && t < T.landed) { lu.headP.rotation.x = -0.6; K.face(L, 'shock'); }
  if (t >= T.wave2 - 0.2 && t < END_T + 2) { L.rotation.y = -0.55 * ease((t - T.wave2 + 0.2) / 0.3); if (t > T.wave2) wave(L, t); }
  if (t > T.landed && t < T.photo + 0.6) { lu.arms[1].rotation.set(0, 0, 2.6); }
  faceAt(L, t, [[0, 'smile'], [T.cheese, 'grin'], [T.wave - 0.3, 'happy'], [T.up + 0.3, 'shock'], [T.everyone - 0.3, 'laugh'], [T.landed + 0.2, 'grin'], [T.wave2 - 0.2, 'happy']]);
  const P = photog, pu = P.userData; K.resetPose(P); K.idle(P, t, 3);
  if (t < T.cheese + 0.3) { K.talk(P, t); pu.arms[0].rotation.set(-1.2, 0, 0.6); }
  else if (t < T.up) { pu.arms[0].rotation.set(-1.4, 0, 0.7); pu.arms[1].rotation.set(-1.4, 0, -0.2); }
  else if (t < T.landed) { pu.headP.rotation.x = -0.7; K.armsUp(P, t * 0.5); }
  else if (t < T.photo + 0.4) { pu.arms[0].rotation.set(-1.4, 0, 0.7); pu.arms[1].rotation.set(-1.4, 0, -0.2); }
  else { pu.arms[1].rotation.set(-2.2, 0, 0.3); K.talk(P, t, 0.4); }
  faceAt(P, t, [[0, 'grin'], [T.up, 'shock'], [T.everyone, 'laugh'], [T.landed + 0.2, 'grin'], [T.photo + 0.4, 'happy']]);
  rig.userData.flash.material = mat('#ddd', { emissive: 0xffffff, emissiveIntensity: t > T.photo && t < T.photo + 0.2 ? 3 : 0 });
  group.forEach(({ k, sit, y }, i) => { K.resetPose(k); K.idle(k, t, i * 0.8); if (sit) K.sit(k), k.userData.body.position.y = 2;
    if (t >= T.up && t < T.everyone - 0.15) { k.userData.headP.rotation.x = -0.65; K.face(k, i % 2 ? 'shock' : 'worried'); if (!sit && i % 3 === 0) { K.point(k, t); k.userData.arms[1].rotation.x = -2.3; } }
    else if (t >= T.everyone - 0.15 && t < T.landed + 0.2) { k.userData.headP.rotation.x = -0.4; if (!sit) cheer(k, t, i); else K.armsUp(k, t + i); K.face(k, 'laugh'); }
    else if (t >= T.landed + 0.2 && t < T.photo + 0.6) { K.face(k, ['grin', 'laugh', 'happy'][i % 3]); if (i % 2) { k.userData.arms[1].rotation.set(0, 0, 2.6); } }
    else if (t >= T.photo + 0.6) { K.face(k, ['laugh', 'happy', 'grin'][i % 3]); if (!sit) cheer(k, t * 0.6, i); }
    else K.face(k, t > T.cheese ? 'grin' : ['smile', 'neutral', 'happy', 'smug'][i % 4]); });
  BIRDS.forEach(b => { const d = t - 18.4; b.g.visible = d > 0 && d < 2.2; b.g.position.copy(C).add(b.o).add(V(b.sp * d, 0.3 * Math.sin(t * 3 + b.ph), 0)); b.g.rotation.y = Math.PI / 2; const f = 0.7 * Math.sin(t * 16 + b.ph); b.wings[0].rotation.z = f; b.wings[1].rotation.z = -f; });
}

// ================= shots =================
const S = [];
const shot = (t0, t1, fn, fov = 40) => S.push({ t0, t1, fn, fov });
const P = (a, b, u) => a.clone().lerp(b, u);
const fw = (o, x, y, z) => o.clone().add(V(x, y, z));
const FC = (a, f, dist, off = 0, dy = 0, ty = 0) => { const y = a.rotation.y + off; return [f.clone().add(V(Math.sin(y) * dist, dy, Math.cos(y) * dist)), f.clone().add(V(0, ty, 0))]; };
// l01 hook: Kai floating over the street
shot(0, 1.0, u => FC(kai, st.kface, lerp(6.6, 5.0, easeOut(u)), 0.3, -0.6, -0.5), 38);
shot(1.0, 1.9, u => [P(V(2.2, 1.2, 4.2), V(2.0, 1.4, 3.8), u), fw(st.kp, 0, 3.6, 0)], 46);
shot(1.9, TL.l02, u => [P(V(-3.0, 6.2, 17.5), V(-2.6, 6.4, 16.4), u), V(0, 7.8, 0)], 44);
// l02 embarrassed by everything
shot(TL.l02, 3.75, u => FC(kai, st.kface, lerp(4.8, 4.2, u), -0.7, 0.3), 40);
shot(3.75, 4.6, u => [P(V(2.8, 7.8, -1.8), V(2.4, 7.6, -1.2), u), V(0, 4.4, 6.6)], 50);
shot(4.6, TL.l03, u => [P(V(11.5, 11.0, -4.2), V(11.0, 11.4, -5.0), u), V(8.2, 11.4, -11.2)], 40);
// l03-l04 bus stop kiss
shot(TL.l03, 5.95, u => [P(V(0.8, 4.6, 3.2), V(1.0, 4.6, 2.2), u), V(1.7, 3.6, -6.4)], 42);
shot(5.95, TL.l04, u => [P(V(1.6, 4.7, -2.4), V(1.7, 4.7, -2.9), u), V(2.0, 4.6, -6.2)], 40);
shot(TL.l04, 7.3, u => FC(mom, st.mface, lerp(5.2, 4.6, u), 0.95, 0, -0.2), 40);
shot(7.3, TL.l05, u => [P(V(1.6, 2.6, -0.2), V(1.5, 2.8, -0.6), u), fw(st.kp, 0, 3.8, 0)], 48);
// l05 roof of the bus stop
shot(TL.l05, 8.45, u => [P(V(-4.0, 10.5, 1.0), V(-3.5, 10.2, 0.2), u), V(0.5, 5.0, -7.0)], 42);
shot(8.45, TL.l06, u => [P(V(-0.8, 1.3, -2.2), V(-0.7, 1.5, -2.6), u), V(0.5, 6.4, -7.0)], 50);
// l06-l08 classroom
shot(TL.l06, 9.7, u => [P(fw(CL, -2.0, 6.8, -9.6), fw(CL, -1.4, 6.4, -9.0), u), fw(CL, 0, 2.6, 5)], 46);
shot(9.7, T.mom, u => FC(kai, st.kface, lerp(5.4, 4.6, u), 0.35, 0.2, -0.4), 40);
shot(T.mom, 10.62, u => FC(teacher, st.tface, lerp(5.0, 4.4, u), -0.25, 0, -0.2), 40);
shot(10.62, TL.l07, u => [fw(CL, 4.0, 5.0, -2.5), fw(st.kp, 0, 2.0, -1.5)], 54);
shot(TL.l07, TL.l08, u => [P(fw(CL, 3.0, 1.8, -4.5), fw(CL, 2.6, 2.0, -4.2), u), fw(CL, 0, 8.2, 3)], 52);
shot(TL.l08, T.ladder, u => FC(janitor, st.jface, lerp(6.0, 5.2, u), 0.25, 0, -0.8), 42);
shot(T.ladder, TL.l09, u => [P(fw(CL, 10.0, 5.2, 2.0), fw(CL, 9.5, 5.4, 2.4), u), fw(CL, 0.5, 7.0, 6.0)], 54);
// l09-l10 picture day
shot(TL.l09, TL.l10, u => [P(fw(C, -1.5, 5.2, 19.5), fw(C, -1.2, 5.0, 17.5), u), fw(C, 0, 3.4, -3)], 44);
shot(TL.l10, 15.2, u => FC(photog, st.pface, lerp(5.2, 4.6, u), 0.35, 0, -0.2), 40);
shot(15.2, T.cheese, u => [P(fw(C, 3.6, 5.4, 13.2), fw(C, 3.4, 5.3, 12.6), u), fw(C, 0, 3.6, -2.5)], 40);
shot(T.cheese, TL.l11, u => [P(fw(C, 1.5, 4.6, 6.0), fw(C, 1.6, 4.6, 5.2), u), fw(C, 1.6, 4.6, -2.6)], 46);
// l11 crush waves
shot(TL.l11, T.wave, u => FC(lily, st.lface, lerp(4.8, 4.2, u), -0.3, 0), 40);
shot(T.wave, 17.6, u => [P(fw(C, 3.0, 5.4, 6.2), fw(C, 3.0, 5.3, 5.4), u), fw(C, 2.6, 5.0, -2.2)], 46);
shot(17.6, TL.l12, u => FC(kai, st.kface, lerp(4.4, 3.6, u), 0.4, -0.1), 40);
// l12 up, past the birds, over the town
shot(TL.l12, 18.75, u => [fw(C, 0.6, 1.6, 4.4), fw(st.kp, 0, 3.2, 0)], 52);
shot(18.75, T.town, u => [fw(st.kp, 5.5, 2.5, 7.5), fw(st.kp, 0, 3.0, 0)], 48);
shot(T.town, TL.l13, u => [fw(st.kp, 1.6, lerp(9, 13, u), 4.5), fw(st.kp, 0, -1, 0)], 54);
// l13 stop caring
shot(TL.l13, 21.5, u => FC(kai, st.kface, lerp(4.4, 3.8, u), 0.3, 0.1), 40);
shot(21.5, T.caring, u => [P(fw(st.kp, 18, -2, 24), fw(st.kp, 16.5, -1.6, 22), u), fw(st.kp, 0, 3, 0)], 40);
shot(T.caring, TL.l14, u => FC(kai, st.kface, lerp(3.8, 3.3, u), -0.35, 0), 40);
// l14 danced in front of everyone
shot(TL.l14, 23.45, u => [P(fw(st.kp, 2.5, 3.2, 9.5), fw(st.kp, 2.0, 3.1, 8.5), u), fw(st.kp, 0, 3.0, 0)], 44);
shot(23.45, 24.05, u => [fw(C, 2.0, 2.2, 9.5), fw(C, 0, 10, -2.2)], 58);
shot(24.05, TL.l15, u => [P(fw(C, 5.5, 3.6, 8.5), fw(C, 5.0, 3.6, 7.8), u), fw(C, 0, 8.5, -2.2)], 54);
// l15 landed in the photo
shot(TL.l15, 25.35, u => [P(fw(C, 5.0, 6.6, 6.0), fw(C, 4.4, 6.4, 5.4), u), fw(C, 0, 3.8, -2.2)], 42);
shot(25.35, TL.l16, u => [P(fw(C, 0, 4.6, 8.0), fw(C, 0, 4.6, 7.6), u), fw(C, 0, 3.1, -2.6)], 46);
// l16 follow + loop
shot(TL.l16, 27.0, u => FC(photog, st.pface, lerp(5.0, 4.4, u), -0.3, 0, -0.2), 40);
shot(27.0, T.wave2 + 0.1, u => [P(fw(C, -7, 6.4, 8.5), fw(C, -6.4, 6.2, 8.0), u), fw(C, 1, 3.6, -2.4)], 44);
shot(T.wave2 + 0.1, T.float2, u => FC(lily, st.lface, lerp(4.6, 4.0, u), -0.45, 0), 40);
shot(T.float2, DUR + 1, u => FC(kai, st.kface, lerp(6.5, 3.8, easeOut(clamp(u * 1.4))), 0.3, -0.25), 38);

// ================= captions + end card =================
const CAPS = []; const VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), stt = VOW[id];
  if (stt.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: (id === 'l01' && i === 0) ? 0 : t0 + stt[i], t1: t0 + (i + 1 < ws.length ? stt[i + 1] : stt[i + 1] + 0.12), w })); };
say('l01', 'In this town, every time you get embarrassed, you FLOAT,');
say('l02', 'and I get embarrassed by literally EVERYTHING.');
say('l03', 'My mom kissed me at the bus stop.');
say('l04', 'Bye, sweetie!');
say('l05', 'Roof of the bus stop.');
say('l06', 'In class, I called the teacher MOM.');
say('l07', 'Ceiling.');
say('l08', 'The janitor needed a LADDER.');
say('l09', 'Then it was picture day,');
say('l10', 'and the photographer said: everybody say CHEESE!');
say('l11', 'But my crush waved at me.');
say('l12', 'I went UP, past the birds, over the whole town,');
say('l13', 'and the only way down was to stop caring.');
say('l14', 'So I danced. In front of EVERYONE.');
say('l15', 'I landed right in the photo!');
say('l16', 'Follow, because in this town, every time you get embarrassed…');
const photoEl = document.createElement('div');
photoEl.style.cssText = 'position:absolute;inset:70px 50px 300px 50px;border:34px solid #fbfbf6;border-bottom-width:150px;box-shadow:0 0 0 2000px rgba(0,0,0,.35),0 20px 40px rgba(0,0,0,.5);display:none;pointer-events:none';
wrap.insertBefore(photoEl, capEl);
const endEl = document.createElement('div');
endEl.style.cssText = 'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.55));font-family:CapFont,sans-serif;font-weight:700';
endEl.innerHTML = '<div id="e1" style="font-size:132px;line-height:1.05;color:#fff;-webkit-text-stroke:22px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.85)">new town<br>every day</div><div id="e2" style="margin-top:60px;padding:22px 64px;border-radius:30px;background:#e62117;font-size:96px;color:#fff;-webkit-text-stroke:14px #000;paint-order:stroke fill;border:8px solid #000">follow</div>';
wrap.appendChild(endEl);
function setCaption(t) {
  const c = t < END_T ? CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0] : null;
  if (!c) { capEl.textContent = ''; return; }
  K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0);
  capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px';
}

// ================= render =================
const _v = V();
window.renderAt = (t) => {
  animKai(t); animStreet(t); animClass(t); animPic(t);
  scene.updateMatrixWorld(true);
  kai.userData.face.getWorldPosition(st.kface); st.kp.copy(kai.position);
  mom.userData.face.getWorldPosition(st.mface); teacher.userData.face.getWorldPosition(st.tface); janitor.userData.face.getWorldPosition(st.jface);
  lily.userData.face.getWorldPosition(st.lface); photog.userData.face.getWorldPosition(st.pface);
  const sh = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0));
  let [pos, tgt] = sh.fn(u); if (window.CAMOVR) { pos = V(...window.CAMOVR[0]); tgt = V(...window.CAMOVR[1]); }
  const lt = t - sh.t0; const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.06 : 0) * bounce);
  const dist = pos.distanceTo(tgt);
  camera.position.copy(pos);
  const wob = Math.min(0.05, dist * 0.012);
  camera.position.x += Math.sin(t * 1.7) * wob; camera.position.y += Math.sin(t * 2.3) * wob;
  let shake = 0;
  for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'thud' || e.type === 'land') && d >= 0 && d < 0.35) shake += (0.35 - d) * 1.4; }
  if (t > T.up && t < TL.l13) shake += 0.06;
  camera.position.x += Math.sin(t * 90) * shake * 0.05 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.05 * dist;
  camera.near = clamp(dist * 0.02, 0.004, 0.3);
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  const ext = clamp(dist * 1.3, 4, 40);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 300 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(28, 55, 32).multiplyScalar(clamp(ext / 30, 0.3, 1.4)));
  let fl = lt < 0.06 && sh.t0 > 0 ? 0.18 * (1 - lt / 0.06) : 0;
  for (const e of EVENTS) { const d = t - e.t; if (e.type === 'shutter' && d >= 0 && d < 0.3) fl = Math.max(fl, 1 - d / 0.3); if (e.type === 'land' && d >= 0 && d < 0.12) fl = Math.max(fl, 0.4 * (1 - d / 0.12)); }
  flashEl.style.opacity = fl.toFixed(3);
  photoEl.style.display = t >= T.photo && t < TL.l16 ? 'block' : 'none';
  setCaption(t);
  endEl.style.display = t >= END_T ? 'flex' : 'none';
  if (t >= END_T) { const dt = t - END_T; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.25 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.25) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S.map(s => s.t0); window.DUR = DUR; window.READY = true;

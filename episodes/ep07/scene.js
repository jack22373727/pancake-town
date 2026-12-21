// ep07 — "In this town, if you hear your name whispered at night, NEVER answer." (scary). Owner's own voice, cut with tools/cut_lines.py (SP=0.95).
// Sets: Noah's bedroom at night (bed with open space under it, door with a light gap, moon window), the staircase (x = 300).
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;

const TL = {"l01": 0.12, "l02": 3.049, "l03": 3.967, "l04": 6.392, "l05": 7.29, "l06": 9.275, "l07": 10.301, "l08": 11.411, "l09": 12.463, "l10": 14.092, "l11": 15.433, "l12": 16.713, "l13": 18.07, "l14": 19.497, "l15": 20.328, "l16": 21.196, "l17": 22.297, "l18": 22.918, "l19": 24.626, "l20": 25.741, "l21": 27.076, "l22": 28.224, "l23": 28.815};
const VOW = {"l01": [0.042, 0.232, 0.484, 0.947, 1.074, 1.242, 1.516, 1.663, 1.916, 2.021, 2.168, 2.821], "l02": [0.042, 0.168, 0.358, 0.547, 0.842], "l03": [0.042, 0.147, 0.358, 0.737, 0.842, 0.968, 1.158, 1.284, 1.537, 1.853, 1.979, 2.189], "l04": [0.042, 0.442, 0.821], "l05": [0.042, 0.568, 1.053, 1.221, 1.853], "l06": [0.042, 0.126, 0.442, 0.695, 0.947], "l07": [0.042, 0.168, 0.337, 0.589, 0.905, 1.032], "l08": [0.042, 0.168, 0.463, 0.653, 0.968], "l09": [0.042, 0.421, 0.842, 1.011, 1.2, 1.516], "l10": [0.042, 0.211, 0.358, 0.505, 1.221], "l11": [0.042, 0.821, 1.158], "l12": [0.042, 0.232, 0.505, 0.632, 0.779, 1.242], "l13": [0.042, 0.611, 0.821, 0.947, 1.305], "l14": [0.042, 0.126, 0.358, 0.716], "l15": [0.042, 0.126, 0.379, 0.8], "l16": [0.042, 0.568, 1.011], "l17": [0.042, 0.232, 0.547], "l18": [0.042, 0.484, 0.611, 0.716, 0.989, 1.221, 1.368, 1.6], "l19": [0.042, 0.337, 0.442, 0.589, 0.695, 1.032], "l20": [0.042, 0.379, 0.716, 0.968, 1.221], "l21": [0.042, 0.295, 0.632, 1.011], "l22": [0.042, 0.505], "l23": [0.042, 0.274, 0.4, 0.611, 1.179, 1.305, 1.453, 1.642, 1.811, 2.126, 2.484, 2.653, 2.926]};
const W_ = (id, i) => TL[id] + VOW[id][i];
const LINE_END = TL.l23 + VOW.l23[VOW.l23.length - 1];
const DUR = +(LINE_END + 0.18).toFixed(2);
const T = { sit: TL.l06, lit: TL.l07 + 0.2, hold: TL.l08, look: 15.0, c1: W_('l11', 0) - 0.05, c2: W_('l11', 1) - 0.05, climb: TL.l12, atDoor: TL.l13, jig0: 18.9, jig1: TL.l14,
  mouth: TL.l15 + 0.05, gone: TL.l16, lie: TL.l17, open: W_('l19', 2), turn: 25.2, under: TL.l20, reveal: TL.l21, back: 30.4, card0: TL.l18, card1: TL.l19 - 0.05 };

const wrap = document.getElementById('wrap'); const capEl = document.getElementById('cap'); const flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
const EVENTS = [];
scene.background = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(1, '#141b30'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog.color.set(0x0b1020);
hemi.intensity = 0.34; hemi.color.set(0x8090c0); hemi.groundColor.set(0x1a1a24);
sun.intensity = 0.45; sun.color.set(0x8aa0ff);
renderer.toneMappingExposure = 1.15;

// ================= helpers =================
const plane = (w, h, m) => mesh(new THREE.PlaneGeometry(w, h), m, false);
function wallZ(g, x0, x1, y0, y1, z0, m, hole, th = 0.4) {
  const add = (a, b, c, d) => { if (b - a < 0.01 || d - c < 0.01) return; const w = box(b - a, d - c, th, m); w.position.set((a + b) / 2, (c + d) / 2, z0 - th / 2); g.add(w); };
  if (!hole) return add(x0, x1, y0, y1);
  const [hx0, hx1, hy0, hy1] = hole; add(x0, hx0, y0, y1); add(hx1, x1, y0, y1); add(hx0, hx1, y0, hy0); add(hx0, hx1, hy1, y1);
}
function wallX(g, z0, z1, y0, y1, x0, m, th = 0.4, side = 1) { const w = box(th, y1 - y0, z1 - z0, m); w.position.set(x0 + side * th / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(w); }
const moonTex = canvasTex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1430'); gr.addColorStop(1, '#22345e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(4); g.fillStyle = '#cfd8ff'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.7, 2, 2);
  g.fillStyle = '#eef2ff'; g.shadowColor = '#9fb4ff'; g.shadowBlur = 30; g.beginPath(); g.arc(80, 80, 34, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#0d1428'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(i * 50, h - 10, 46, 70 + 20 * (i % 2), 0, 0, 7); g.fill(); }
  g.fillStyle = '#d9d4ca'; g.fillRect(w / 2 - 6, 0, 12, h); g.fillRect(0, h / 2 - 6, w, 12); });
const WOOD = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6b4a32'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, w, 2); for (let k = 0; k < 3; k++) c.fillRect(((y * 7 + k * 97) % w), y, 2, 32); } }, [5, 5]), roughness: 0.7 });

// ================= faces =================
function faceMat(draw) { const tex = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = 'round'; g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
const FX = {
  // frozen stare: tiny pupils in wide rings, flat mouth
  stare: faceMat(g => { for (const x of [94, 162]) { g.beginPath(); g.ellipse(x, 104, 6, 6, 0, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.arc(x, 104, 17, 0, 7); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(112, 170); g.lineTo(144, 170); g.stroke(); }),
  // the thing on the stairs: just two pale eyes
  fig: faceMat(g => { g.fillStyle = '#f4f6ff'; g.shadowColor = '#cfd8ff'; g.shadowBlur = 14; for (const x of [96, 160]) { g.beginPath(); g.ellipse(x, 108, 15, 11, 0, 0, 7); g.fill(); } }),
  // the double under the bed: white eyes with pupils + wide white grin (reads in the dark AND in the light)
  gcreep: faceMat(g => { for (const x of [94, 162]) { g.fillStyle = '#f7f7f7'; g.beginPath(); g.ellipse(x, 102, 18, 15, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 102, 6, 6, 0, 0, 7); g.fill(); }
    g.fillStyle = '#f7f7f7'; g.beginPath(); g.moveTo(58, 140); g.quadraticCurveTo(128, 212, 198, 140); g.quadraticCurveTo(128, 170, 58, 140); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 3; for (const x of [84, 106, 128, 150, 172]) { g.beginPath(); g.moveTo(x, 150 - Math.abs(x - 128) * 0.12); g.lineTo(x, 176 - Math.abs(x - 128) * 0.35); g.stroke(); } }),
};
const setFace = (a, e) => { if (FX[e]) a.userData.face.material = FX[e]; else K.face(a, e); };

// ================= characters =================
const NOAH = { skin: K.SKINS.beige, shirt: { type: 'plaid', color: '#2f5d7c', color2: '#9cc3d5', long: true }, pants: { color: '#2f5d7c', jeans: false }, shoes: '#e9e4da', hair: { type: 'curly', color: '#b5542b' }, face: 'shock' };
const hero = K.makeR6(NOAH); scene.add(hero);
const dbl = K.makeR6({ ...NOAH, face: 'shock' }); scene.add(dbl); setFace(dbl, 'gcreep');
const DARK = { skin: '#0b0b0e', shirt: { type: 'tee', color: '#0e0e12', color2: '#0e0e12' }, pants: { color: '#0b0b0d', jeans: false }, shoes: '#050505', hair: { type: 'long', color: '#040404' }, face: 'smile' };
const figS = K.makeR6(DARK); scene.add(figS); setFace(figS, 'fig');
const figD = K.makeR6(DARK); scene.add(figD); setFace(figD, 'fig');

// phone (screen = +z face)
const scrOff = new THREE.MeshBasicMaterial({ color: 0x050608 });
const scrOn = new THREE.MeshBasicMaterial({ map: canvasTex(300, 600, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a55'); gr.addColorStop(1, '#3a1f4d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 30px sans-serif'; g.fillText('Monday', w / 2, 70); g.font = '200 110px sans-serif'; g.fillText('3:00', w / 2, 180);
  g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); g.roundRect(18, 240, w - 36, 170, 26); g.fill();
  g.fillStyle = '#e0344b'; g.beginPath(); g.arc(58, 282, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 22px sans-serif'; g.fillText('M', 58, 290);
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '800 34px sans-serif'; g.fillText('MOM', 92, 294);
  g.fillStyle = '#e0344b'; g.beginPath(); const hx = 196, hy = 280; g.moveTo(hx, hy + 14); g.bezierCurveTo(hx - 18, hy, hx - 10, hy - 12, hx, hy - 2); g.bezierCurveTo(hx + 10, hy - 12, hx + 18, hy, hx, hy + 14); g.fill();
  g.fillStyle = '#222'; g.font = '600 31px sans-serif'; g.fillText('Working late.', 36, 350); g.fillText('Home at 6', 36, 390);
}) });
function makePhone() { const g = new THREE.Group(); const b = rbox(0.78, 1.52, 0.1, mat('#1d1f24', { roughness: 0.35, metalness: 0.4 }), 0.08); g.add(b);
  const s = plane(0.68, 1.36, scrOff); s.position.z = 0.056; g.add(s); g.userData.scr = s; return g; }
const phoneN = makePhone(); scene.add(phoneN); // on the nightstand
const phoneH = makePhone(); hero.userData.body.add(phoneH); // in his hands
const phoneGlow = new THREE.PointLight(0xffe2c0, 0, 7, 1.6); scene.add(phoneGlow);

// ================= SET A: bedroom (origin): x -8..8, z -8..8, door in the south wall (x 2.4..5.0) =================
const ROOMW = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3b4766'; g.fillRect(0, 0, w, h); const r = rng(12); g.fillStyle = 'rgba(230,220,160,.18)';
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 4; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.fill(); } }, [4, 2]), roughness: 0.9 });
const bed = { x: -4.0, z0: -7.6, z1: -0.6, top: 3.4 };
{ const g = new THREE.Group(); scene.add(g);
  const f = plane(16, 16, WOOD); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.02, 0); g.add(f);
  wallZ(g, -8.4, 8.4, 0, 9.2, -8, ROOMW);
  wallZ(g, -8.4, 8.4, 0, 9.2, 8.4, ROOMW, [2.4, 5.0, 0, 6.6]);
  wallX(g, -8, 8, 0, 9.2, -8, ROOMW, 0.4, -1); wallX(g, -8, 8, 0, 9.2, 8, ROOMW, 0.4, 1);
  const ceil = box(16.8, 0.3, 16.8, mat('#cfcac0')); ceil.position.set(0, 9.3, 0); g.add(ceil);
  const base = mat('#e9e4da'); for (const [w, d, x, z] of [[16, 0.15, 0, -7.9], [0.15, 16, -7.9, 0], [0.15, 16, 7.9, 0]]) { const b = box(w, 0.5, d, base); b.position.set(x, 0.25, z); g.add(b); }
  // moon window on the west wall
  { const p = plane(3.4, 4.2, new THREE.MeshBasicMaterial({ map: moonTex })); p.position.set(-7.97, 5.6, -2.4); p.rotation.y = Math.PI / 2; g.add(p);
    const fm = mat('#e9e4da'); for (const [h, d, dy, dz] of [[4.7, 0.25, 0, -1.82], [4.7, 0.25, 0, 1.82], [0.25, 3.9, -2.22, 0], [0.25, 3.9, 2.22, 0]]) { const b = box(0.2, h, d, fm); b.position.set(-7.9, 5.6 + dy, -2.4 + dz); g.add(b); }
    for (const sz of [-1, 1]) { const c = box(0.25, 5.6, 1.0, mat('#5c3b5e', { roughness: 1 })); c.position.set(-7.75, 5.4, -2.4 + sz * 2.4); g.add(c); }
    const sill = new THREE.PointLight(0x8fa8ff, 10, 14, 1.4); sill.position.set(-6.4, 6.2, -2.4); g.add(sill); }
  // bed (open underneath)
  const fr = mat('#5a3d2b', { roughness: 0.6 });
  for (const [x, z] of [[-6.2, -7.5], [-1.8, -7.5], [-6.2, -0.7], [-1.8, -0.7]]) { const l = box(0.35, 2.4, 0.35, fr); l.position.set(x, 1.2, z); g.add(l); }
  for (const sx of [-1, 1]) { const r = box(0.25, 0.45, 7.0, fr); r.position.set(bed.x + sx * 2.25, 2.4, -4.1); g.add(r); }
  const slats = box(4.4, 0.15, 7.0, mat('#3a281c')); slats.position.set(bed.x, 2.55, -4.1); g.add(slats);
  const mt = rbox(4.4, 0.8, 6.9, mat('#f1eee6'), 0.15); mt.position.set(bed.x, 3.0, -4.1); g.add(mt);
  const hb = rbox(4.9, 5.4, 0.4, fr, 0.12); hb.position.set(bed.x, 2.7, -7.75); g.add(hb);
  const fb = rbox(4.9, 3.6, 0.35, fr, 0.12); fb.position.set(bed.x, 1.8, -0.45); g.add(fb);
  const pw = rbox(3.2, 0.55, 1.4, mat('#e7ecf5'), 0.25); pw.position.set(bed.x, 3.6, -6.75); g.add(pw);
  // nightstand + alarm clock + lamp (off)
  const ns = box(2.0, 2.6, 1.8, mat('#4a3324')); ns.position.set(-0.6, 1.3, -6.8); g.add(ns);
  const clk = new THREE.Group(); clk.position.set(-0.1, 2.9, -7.2); g.add(clk);
  clk.add(rbox(0.95, 0.55, 0.45, mat('#222'), 0.08));
  const cf = plane(0.8, 0.4, new THREE.MeshBasicMaterial({ map: canvasTex(160, 80, (c, w, h) => { c.fillStyle = '#100'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b2f'; c.shadowColor = '#ff3b2f'; c.shadowBlur = 10; c.font = '700 60px monospace'; c.textAlign = 'center'; c.fillText('3:00', w / 2, 62); }) }));
  cf.position.z = 0.23; clk.add(cf); clk.rotation.y = 0.5;
  const cg = new THREE.PointLight(0xff3b2f, 1.2, 3, 2); cg.position.set(0.1, 3.0, -6.6); g.add(cg);
  // desk, poster, rug, toy box
  const dk = box(4.2, 0.25, 2.2, mat('#7a5a40')); dk.position.set(6.6, 2.9, -3.5); g.add(dk);
  for (const [x, z] of [[4.7, -4.4], [7.6, -4.4], [4.7, -2.6], [7.6, -2.6]]) { const l = box(0.2, 2.8, 0.2, mat('#5a4030')); l.position.set(x, 1.4, z); g.add(l); }
  const chair = box(1.6, 0.25, 1.6, mat('#2e6db4')); chair.position.set(5.6, 1.7, -1.6); g.add(chair);
  const poster = plane(3.0, 4.0, new THREE.MeshStandardMaterial({ map: canvasTex(150, 200, (c, w, h) => { c.fillStyle = '#16213e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9a23b'; c.beginPath(); c.arc(75, 80, 40, 0, 7); c.fill(); c.strokeStyle = '#f5d7a0'; c.lineWidth = 5; c.beginPath(); c.ellipse(75, 80, 62, 14, -0.3, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = '900 26px sans-serif'; c.textAlign = 'center'; c.fillText('SPACE', 75, 175); }), roughness: 0.8 }));
  poster.position.set(7.97, 6.0, -3.5); poster.rotation.y = -Math.PI / 2; g.add(poster);
  const rug = box(5.5, 0.05, 4, mat('#6d4a7a', { roughness: 1 })); rug.position.set(1.0, 0.05, -1.5); g.add(rug);
  const tb = rbox(2.6, 1.6, 1.6, mat('#c0504d'), 0.1); tb.position.set(6.5, 0.8, 5.5); g.add(tb);
  // door (hinge at x = 2.4) + lever handle
  const door = box(2.6, 6.15, 0.18, mat('#e3dccd', { roughness: 0.6 })); door.position.set(3.7, 0.45 + 3.075, 8.15); g.add(door);
  const knob = new THREE.Group(); knob.position.set(4.6, 3.2, 7.98); g.add(knob);
  const lv = box(0.5, 0.12, 0.12, mat('#e0b83a', { metalness: 0.5, roughness: 0.3, emissive: 0x3a2a00 })); lv.position.x = -0.22; knob.add(lv); knob.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10).rotateX(Math.PI / 2), mat('#c9a227', { metalness: 0.8, roughness: 0.3 })));
  scene.userData.knob = knob;
  // hallway behind the door: warm light leaking under it
  const hf = plane(6, 4, mat('#a07850')); hf.rotation.x = -Math.PI / 2; hf.position.set(3.7, 0.02, 10.4); g.add(hf);
  const hw = box(8, 9, 0.3, mat('#2b2f3a')); hw.position.set(3.7, 4.5, 12.5); g.add(hw);
  const strip = plane(2.6, 0.7, new THREE.MeshBasicMaterial({ color: 0xffc070 })); strip.position.set(3.7, 0.35, 9.7); strip.rotation.y = Math.PI; g.add(strip);
  const spill = new THREE.PointLight(0xffb870, 9, 7, 1.5); spill.position.set(3.7, 0.9, 10.2); g.add(spill); scene.userData.spill = spill;
  // moonlight fill on the bed so faces read
  const moonFill = new THREE.PointLight(0x9fb0ff, 8, 16, 1.3); moonFill.position.set(-1.0, 8.0, -2.5); g.add(moonFill);
  const roomFill = new THREE.PointLight(0x7f90d0, 8, 22, 1.4); roomFill.position.set(3.0, 7.5, 3.0); g.add(roomFill);
  const nl = new THREE.PointLight(0xffc890, 4, 6, 1.6); nl.position.set(-0.8, 3.6, -6.0); g.add(nl);
  const doorFill = new THREE.PointLight(0x8a9ad8, 6, 10, 1.4); doorFill.position.set(2.5, 5.5, 4.5); g.add(doorFill);
  const under = new THREE.PointLight(0xaac0ff, 0, 5, 1.6); under.position.set(-0.6, 1.0, -3.5); g.add(under); scene.userData.under = under;
}
// light under the door (seen from inside) + the feet that block it
const gapL = plane(2.6, 0.43, new THREE.MeshBasicMaterial({ color: 0xffc27a })); gapL.position.set(3.7, 0.24, 7.97); gapL.rotation.y = Math.PI; scene.add(gapL);
const feetSh = new THREE.Group(); scene.add(feetSh);
for (const x of [3.25, 4.15]) { const p = box(0.62, 0.43, 0.02, mat('#050505')); p.position.set(x, 0.24, 7.955); feetSh.add(p); const sh2 = plane(0.62, 1.3, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.7, depthWrite: false })); sh2.rotation.x = -Math.PI / 2; sh2.position.set(x, 0.035, 7.3); feetSh.add(sh2); }
// blanket (quilt), resized per pose
const blanket = mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#4f7a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f6a4a'; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32; x < w; x += 64) c.fillRect(x, y, 32, 32); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; for (let k = 0; k <= w; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, h); c.stroke(); c.beginPath(); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); } }, [3, 4]), roughness: 0.95 }));
scene.add(blanket);
function setBlanket(z0, z1, top) { blanket.scale.set(4.8, top - 3.0, z1 - z0); blanket.position.set(bed.x, (top + 3.0) / 2, (z0 + z1) / 2); }

// ================= SET B: staircase (x = 300); stairs climb toward -z, landing at y = 9 =================
const S = V(300, 0, 0);
{ const g = new THREE.Group(); g.position.copy(S); scene.add(g);
  const SW = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4238'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < w; x += 40) c.fillRect(x, 0, 14, h); }, [8, 4]), roughness: 0.95 });
  const stepM = mat('#5b3f2c', { roughness: 0.7 }), runner = mat('#6a2f35', { roughness: 1 });
  for (let i = 0; i < 12; i++) { const hgt = 0.75 * (i + 1); const s = box(4.4, hgt, 1.1, stepM); s.position.set(0, hgt / 2, -(i + 0.5) * 1.1); g.add(s);
    const r = box(2.2, 0.04, 1.1, runner); r.position.set(0, hgt + 0.02, -(i + 0.5) * 1.1); g.add(r); }
  const land = box(4.4, 9, 9, stepM); land.position.set(0, 4.5, -13.2 - 4.5); g.add(land);
  const fl = plane(4.8, 8, WOOD); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.02, 3.4); g.add(fl);
  wallX(g, -22, 7.4, 0, 19, -2.2, SW, 0.4, -1); wallX(g, -22, 7.4, 0, 19, 2.2, SW, 0.4, 1);
  wallZ(g, -2.6, 2.6, 0, 19, 7.4, SW, [-1.3, 1.3, 0, 6.6]);
  const glow = plane(2.8, 7, new THREE.MeshBasicMaterial({ color: 0xffc98a })); glow.position.set(0, 3.5, 8.0); glow.rotation.y = Math.PI; g.add(glow);
  const ceil = box(4.8, 0.3, 30, mat('#2a2622')); ceil.position.set(0, 19, -7); g.add(ceil);
  // handrail + frames
  const rail = box(0.18, 0.18, 15, mat('#3a281c')); rail.position.set(1.9, 0, -6.6); rail.rotation.x = Math.atan2(9, 13.2); rail.position.y = 4.5 + 2.6; g.add(rail);
  for (const [z, y] of [[-3, 6.2], [-8, 10.0]]) { const pf = box(0.1, 1.8, 1.4, mat('#2a1d14')); pf.position.set(-1.95, y, z); g.add(pf); const pi = box(0.12, 1.4, 1.0, mat('#6f86a8')); pi.position.set(-1.9, y, z); g.add(pi); }
  const sl = new THREE.PointLight(0x8f9cd8, 7, 12, 1.4); sl.position.set(1.2, 5.5, -3.5); g.add(sl);
  const warm = new THREE.PointLight(0xffb070, 26, 22, 1.3); warm.position.set(0, 4.5, 6.0); g.add(warm);
  const cool = new THREE.PointLight(0x7f9cff, 10, 26, 1.4); cool.position.set(0, 16, -12); g.add(cool);
}

// ================= events =================
EVENTS.push({ t: 0.02, type: 'sting' }, { t: 0.0, type: 'drone', d: DUR }, { t: TL.l05, type: 'whisper' }, { t: T.lit, type: 'buzz' }, { t: T.lit + 0.45, type: 'buzz' },
  { t: T.c1, type: 'creak' }, { t: T.c2, type: 'creak' }, { t: T.climb, type: 'steps', d: T.atDoor - T.climb }, { t: TL.l13, type: 'whisper' }, { t: T.jig0, type: 'rattle', d: T.jig1 - T.jig0 },
  { t: TL.l14, type: 'heart', n: 3 }, { t: T.lie, type: 'breath' }, { t: T.card0, type: 'card' }, { t: T.open, type: 'sting' }, { t: T.under, type: 'sting' }, { t: T.reveal, type: 'sting' },
  { t: TL.l22, type: 'whisper' }, { t: TL.l23, type: 'heart', n: 4 });

// ================= poses =================
const st = { hf: V(), df: V(), ff: V(), fp: V(), ph: V(), pn: V() };
const LIE = { x: bed.x, y: bed.top + 0.5, z: -1.64 };
function lie(a) { K.resetPose(a); a.position.set(LIE.x, LIE.y, LIE.z); a.rotation.set(-Math.PI / 2, 0, 0); const u = a.userData; u.arms[0].rotation.z = -0.08; u.arms[1].rotation.z = 0.08; }
function animHero(t) {
  const h = hero, u = h.userData; phoneH.visible = false; phoneN.visible = true;
  const sitting = t >= T.sit && t < T.lie;
  if (!sitting) {
    lie(h); u.body.position.y = 2 + 0.03 * Math.sin(t * 2.2);
    let turn = 0, face = 'shock', cover = false;
    if (t < 2.25) face = 'shock';
    else if (t < TL.l03) { turn = 0.5 * ease((t - 2.25) / 0.3); face = 'worried'; }
    else if (t < TL.l04) face = 'worried';
    else if (t < T.sit) { face = 'shock'; cover = true; }
    else if (t < T.open) face = 'sleepy';
    else if (t < T.turn) face = 'shock';
    else if (t < TL.l23) { turn = 0.7 * ease((t - T.turn) / 0.25); face = 'shock'; }
    else if (t < 31.0) { turn = 0.25; face = 'shock'; }
    u.headP.rotation.y = turn;
    if (t >= T.open && t < T.open + 0.2) u.body.position.y += 0.12 * Math.sin((t - T.open) / 0.2 * Math.PI); // jolt
    setFace(h, face);
    setBlanket(cover ? -6.05 : -5.4, -0.4, cover ? 4.75 : 4.55);
  } else {
    K.resetPose(h); h.position.set(bed.x, bed.top - 1.5, -4.6); h.rotation.set(0, 0, 0); K.sit(h);
    setBlanket(-4.2, -0.4, 4.5);
    const lt = t - T.sit;
    u.body.position.y = 2 + 0.03 * Math.sin(t * 3);
    if (t < T.lit) { const v = easeOut(lt / 0.25); u.body.rotation.x = -0.12 * v; u.headP.rotation.x = -0.1; u.arms[0].rotation.set(-0.5 * v, 0, -0.3); u.arms[1].rotation.set(-0.5 * v, 0, 0.3); setFace(h, 'shock'); }
    else if (t < T.hold) { u.headP.rotation.y = -0.9; u.headP.rotation.x = 0.25; u.arms[1].rotation.set(-0.7, 0, 0.5); setFace(h, 'worried'); }
    else {
      phoneH.visible = true; phoneN.visible = false;
      phoneH.position.set(0.15, 1.55, 1.85);
      u.arms[0].rotation.set(-1.05, 0, -0.42); u.arms[1].rotation.set(-1.05, 0, 0.5);
      u.headP.rotation.x = t < T.look ? 0.32 : 0.05;
      if (t >= T.look) { u.headP.rotation.y = 0.55 * ease((t - T.look) / 0.25); u.arms[0].rotation.set(-0.8, 0, -0.42); u.arms[1].rotation.set(-0.8, 0, 0.5); phoneH.position.set(0.15, 1.2, 1.55); }
      if (t >= T.mouth && t < T.gone) { u.arms[0].rotation.set(-2.55, 0, 0.55); } // hand over his mouth
      if (t >= TL.l14 && t < T.gone) u.body.position.x = 0.015 * Math.sin(t * 45); // trembling
      setFace(h, t < 13.3 ? 'worried' : t < TL.l14 ? 'shock' : t < T.gone ? 'stare' : 'worried');
    }
  }
}
// phone states
function animPhones(t) {
  const lit = t >= T.lit;
  phoneN.position.set(-0.9 + (t > T.lit && t < T.hold ? 0.02 * Math.sin(t * 90) * (Math.sin(t * 9) > 0 ? 1 : 0) : 0), 2.66, -6.5); phoneN.rotation.set(-Math.PI / 2, 0, 0.4);
  phoneN.userData.scr.material = lit ? scrOn : scrOff; phoneH.userData.scr.material = lit ? scrOn : scrOff;
  phoneGlow.intensity = lit && t < T.lie ? 5 : 0;
}
// the thing on the stairs
function animFig(t) {
  const f = figS, u = f.userData; K.resetPose(f); K.idle(f, t, 2); f.rotation.set(0, Math.PI, 0);
  const atBottom = t < T.c1 || t >= T.back;
  let k = 0;
  if (!atBottom) { k = t < T.c2 ? ease((t - T.c1) / 0.3) : t < T.climb ? 1 + ease((t - T.c2) / 0.3) : 2 + 4.8 * clamp((t - T.climb) / (T.atDoor - T.climb)); }
  f.visible = atBottom || t < T.atDoor;
  f.position.set(S.x, S.y + k * 0.75, S.z + 1.2 - k * 1.1);
  u.headP.rotation.z = 0.35;
  const moving = (t > T.c1 && t < T.c1 + 0.3) || (t > T.c2 && t < T.c2 + 0.3) || (t > T.climb && t < T.atDoor);
  if (moving) K.walk(f, t, 6);
  if (t > TL.l05 && t < TL.l06) { const b = Math.sin((t - TL.l05) * 5); u.arms[1].rotation.set(-1.4 - 0.4 * b, 0, 0.1); } // beckons
  if (t >= TL.l10 && t < T.c1) u.headP.rotation.x = -0.45 * ease((t - TL.l10) / 0.4); // looks UP at us
  K.resetPose(figD); figD.position.set(3.7, 0, 9.05); figD.rotation.set(0, Math.PI, 0); figD.visible = t >= T.atDoor && t < T.gone;
  scene.userData.spill.intensity = 9; feetSh.visible = figD.visible;
  const kn = scene.userData.knob; kn.rotation.z = t > T.jig0 && t < T.jig1 ? -0.45 * Math.abs(Math.sin((t - T.jig0) * 22)) : 0;
}
// the double under the bed (prone, peeking out toward +x)
const PRONE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)));
function animDbl(t) {
  const d = dbl, u = d.userData; K.resetPose(d); d.quaternion.copy(PRONE); d.position.set(-7.0, 0.5, -3.5);
  u.headP.rotation.x = -1.35; u.headP.rotation.z = 0.25 * Math.sin(t * 0.7);
  u.arms[1].rotation.set(-2.9, 0, 0.1); u.arms[0].rotation.set(-0.3, 0, -0.1);
  if (t > TL.l22) u.headP.rotation.z = 0.3; // tilt as it whispers
  d.visible = t >= T.under - 0.1;
  const un = scene.userData.under; un.intensity = t < T.reveal ? 0.0 : t < T.back ? 3.5 : 1.2;
}

// ================= shots =================
const S_ = [];
const shot = (t0, t1, fn, fov = 40, up = null) => S_.push({ t0, t1, fn, fov, up });
const L = (a, b, u) => a.clone().lerp(b, u);
const fw = (o, x, y, z) => o.clone().add(V(x, y, z));
const UPZ = V(0, 0, -1);
const FACE0 = V(LIE.x, LIE.y, LIE.z - 4.66); // face center when lying
const hook = (u) => [L(fw(FACE0, 0.6, 3.9, 1.9), fw(FACE0, 0.45, 3.3, 1.55), easeOut(u)), fw(FACE0, 0, 0.55, 0.3)];
const TOPC = fw(S, 0.4, 14.4, -15.6), BOT = fw(S, 0, 3.4, 1.2);
// A: cold open
shot(0, 1.3, u => hook(u), 34, UPZ);
shot(1.3, 2.25, u => [L(TOPC, fw(TOPC, 0, -0.3, 0.6), u), BOT], 32);
shot(2.25, TL.l02, u => [L(fw(FACE0, 1.5, 3.4, 2.0), fw(FACE0, 1.3, 3.1, 1.8), u), fw(FACE0, 0.15, 0.5, 0.2)], 38, UPZ);
shot(TL.l02, TL.l03, u => [L(V(-2.6, 6.6, -1.6), V(-2.8, 6.4, -2.1), u), fw(FACE0, 0, 0.5, 0)], 38);
shot(TL.l03, 4.85, u => [L(V(6.8, 8.3, 6.8), V(6.2, 8.0, 6.0), u), V(-3.0, 3.2, -4.2)], 46);
shot(4.85, 5.65, u => [L(V(2.4, 0.9, 3.2), V(2.7, 0.8, 4.2), u), V(3.7, 1.3, 8.0)], 46);
shot(5.65, TL.l04, u => [L(V(-0.5, 6.6, 2.5), V(-1.0, 6.4, 1.8), u), V(-7.9, 5.4, -2.4)], 40);
shot(TL.l04, TL.l05, u => [L(fw(FACE0, 0.35, 2.3, 1.2), fw(FACE0, 0.3, 2.0, 1.0), u), fw(FACE0, 0, 0.55, 0.0)], 32, UPZ);
// B: "Noah, sweetie, come downstairs"
shot(TL.l05, 8.3, u => [L(TOPC, fw(TOPC, 0, -0.6, 1.4), ease(u)), BOT], 34);
shot(8.3, TL.l06, u => [L(fw(S, 0.3, 11.5, -10.5), fw(S, 0.3, 11.0, -9.5), u), () => st.ff], 27);
// C: sits up, the phone
shot(TL.l06, TL.l07, u => [L(V(-2.6, 6.4, 1.2), V(-2.8, 6.5, 0.6), u), () => st.hf], 40);
shot(TL.l07, TL.l08, u => [L(V(0.4, 4.2, -5.0), V(0.2, 4.0, -5.3), u), () => st.pn], 34);
shot(TL.l08, TL.l09, u => [() => st.ph.clone().add(scene.userData.phN.clone().multiplyScalar(lerp(1.95, 1.75, u))), () => fw(st.ph, 0, -0.62, 0)], 50);
shot(TL.l09, 13.3, u => [() => st.ph.clone().add(scene.userData.phN.clone().multiplyScalar(lerp(2.3, 2.0, u))), () => fw(st.ph, 0, -0.45, 0)], 30);
shot(13.3, TL.l10, u => [() => fw(st.hf, 1.4, -0.3, 3.0).lerp(fw(st.hf, 1.2, -0.3, 2.6), u), () => fw(st.hf, 0, -0.3, 0)], 36);
// D: who is downstairs? creak, creak, up the stairs, at the door
shot(TL.l10, T.look, u => [L(fw(TOPC, 0, -0.8, 2.0), fw(TOPC, 0, -1.0, 2.6), u), () => st.ff], 18);
shot(T.look, TL.l11, u => [() => fw(st.hf, 2.7, 0.3, 2.5), () => st.hf], 36);
shot(TL.l11, T.c2 - 0.05, u => [L(fw(TOPC, 0, -0.6, 2.2), fw(TOPC, 0, -0.7, 2.6), u), () => fw(st.fp, 0, 1.6, 0)], 17);
shot(T.c2 - 0.05, TL.l12, u => [L(fw(S, -1.2, 5.4, -5.8), fw(S, -1.1, 5.3, -5.4), u), () => fw(st.fp, 0, 3.0, 0)], 44);
shot(TL.l12, 17.5, u => [L(TOPC, fw(TOPC, 0, -0.4, 0.8), u), () => st.ff], 30);
shot(17.5, TL.l13, u => [L(V(-3.0, 6.9, -3.2), V(-2.8, 6.8, -2.6), u), V(3.7, 2.4, 8.0)], 36);
shot(TL.l13, T.jig0, u => [L(V(3.0, 0.5, 5.4), V(3.2, 0.45, 5.9), u), V(3.7, 0.35, 8.3)], 38);
shot(T.jig0, TL.l14, u => [L(V(3.7, 3.5, 6.0), V(3.8, 3.45, 6.4), u), V(4.5, 3.2, 8.0)], 30);
shot(TL.l14, TL.l15, u => [L(V(2.0, 6.6, 3.8), V(1.6, 6.6, 3.2), u), () => st.hf], 26);
shot(TL.l15, TL.l16, u => [() => fw(st.hf, 1.1, -0.3, 3.2).lerp(fw(st.hf, 0.95, -0.3, 2.8), u), () => fw(st.hf, 0, -0.35, 0)], 36);
// E: silence. it's gone. follow
shot(TL.l16, 21.75, u => [L(V(3.0, 0.5, 5.4), V(3.15, 0.47, 5.8), u), V(3.7, 0.35, 8.3)], 38);
shot(21.75, TL.l17, u => [L(V(6.8, 8.3, 6.8), V(6.6, 8.2, 6.5), u), V(-3.0, 3.2, -4.2)], 46);
shot(TL.l17, TL.l18, u => [L(V(-2.6, 6.6, -1.6), V(-2.8, 6.3, -2.2), u), fw(FACE0, 0, 0.5, 0)], 38);
shot(TL.l18, 23.8, u => [L(fw(FACE0, 0.2, 4.6, 2.6), fw(FACE0, 0.2, 5.6, 3.0), ease(u)), fw(FACE0, 0, 0.3, 1.9)], 44, UPZ);
shot(23.8, TL.l19, u => [L(fw(FACE0, 0.35, 1.95, 0.7), fw(FACE0, 0.3, 1.8, 0.6), u), fw(FACE0, 0, 0.55, 0.05)], 34, UPZ);
// F: it's under the bed
shot(TL.l19, T.turn, u => [L(fw(FACE0, 0.45, 3.1, 1.45), fw(FACE0, 0.4, 2.7, 1.25), easeOut(u)), fw(FACE0, 0, 0.55, 0.25)], 32, UPZ);
shot(T.turn, TL.l20, u => [L(fw(FACE0, 3.3, 1.2, 1.2), fw(FACE0, 3.0, 1.1, 1.0), u), fw(FACE0, 0.3, 0.3, 0)], 36, UPZ);
shot(TL.l20, 26.5, u => [L(V(1.6, 1.05, -3.5), V(1.0, 1.05, -3.5), u), V(-2.3, 1.05, -3.5)], 34);
shot(26.5, TL.l21, u => [L(V(0.6, 1.1, -3.45), V(0.2, 1.1, -3.45), u), () => st.df], 30);
shot(TL.l21, 27.65, u => [L(V(0.9, 1.5, -2.2), V(0.7, 1.45, -2.5), u), () => st.df], 36);
shot(27.65, TL.l22, u => [L(fw(FACE0, 3.1, 1.3, 1.3), fw(FACE0, 2.8, 1.2, 1.1), u), fw(FACE0, 0.3, 0.3, 0)], 34, UPZ);
shot(TL.l22, TL.l23, u => [() => fw(st.df, 2.3, 0.15, 0.3).lerp(fw(st.df, 2.0, 0.12, 0.25), u), () => st.df], 24);
// G: loop back to the cold open
shot(TL.l23, 29.6, u => [L(fw(FACE0, 0.5, 2.4, 0.95), fw(FACE0, 0.45, 2.2, 0.85), u), fw(FACE0, 0, 0.55, 0.05)], 36, UPZ);
shot(29.6, T.back, u => [L(V(1.6, 1.0, -3.6), V(1.2, 1.0, -3.55), u), () => st.df], 32);
shot(T.back, 31.0, u => [L(TOPC, fw(TOPC, 0, -0.2, 0.4), u), BOT], 32);
shot(31.0, DUR + 1, u => hook(-0.25 + 0.25 * clamp(u)), 34, UPZ);

// ================= captions + follow card =================
const CAPS = []; const VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), stt = VOW[id];
  if (stt.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: (id === 'l01' && i === 0) ? 0 : t0 + stt[i], t1: t0 + (i + 1 < ws.length ? stt[i + 1] : stt[i + 1] + 0.12), w })); };
say('l01', "It's 3 AM, and my MOM is calling me from downstairs,");
say('l02', "but she's not home.");
say('l03', 'In this town, if you hear your name whispered at night,');
say('l04', 'NEVER answer.');
say('l05', '"Noah, sweetie, come downstairs."');
say('l06', 'I almost yell back,');
say('l07', 'but my phone lights up.');
say('l08', 'A text from MOM.');
say('l09', '"Working late. Home at 6."');
say('l10', 'So who is downstairs?');
say('l11', 'Creak. Creak.');
say('l12', "It's coming up the stairs.");
say('l13', '"Noah, open the door."');
say('l14', "I don't move.");
say('l15', "I don't breathe.");
say('l16', 'Then, silence.');
say('l17', "It's gone.");
say('l18', 'Follow, so you never answer it either.');
say('l19', 'Then I hear it again.');
say('l20', 'From UNDER my bed.');
say('l21', 'In MY voice.');
say('l22', '"Noah."');
say('l23', 'Because in this town, if you hear your name whispered at night,');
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
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,10,.55) 100%)'; wrap.insertBefore(vig, capEl);

// ================= render =================
const R = (x) => (typeof x === 'function' ? x() : x);
const tmp = V();
window.renderAt = (t) => {
  animHero(t); animPhones(t); animFig(t); animDbl(t);
  scene.updateMatrixWorld(true);
  hero.userData.face.getWorldPosition(st.hf);
  // hand-held phone faces his head
  if (phoneH.visible) { phoneH.parent.worldToLocal(tmp.copy(st.hf)); phoneH.lookAt(st.hf); phoneH.updateMatrixWorld(true); }
  phoneH.getWorldPosition(st.ph); phoneN.getWorldPosition(st.pn);
  scene.userData.phN = V(0, 0, 1).applyQuaternion(phoneH.getWorldQuaternion(new THREE.Quaternion()));
  phoneGlow.position.copy(phoneH.visible ? st.ph : st.pn).add(V(0, 0.4, 0));
  dbl.userData.face.getWorldPosition(st.df); figS.userData.face.getWorldPosition(st.ff); st.fp.copy(figS.position);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0));
  let [pos, tgt] = sh.fn(u); pos = R(pos).clone(); tgt = R(tgt).clone();
  if (window.CAMOVR) { pos = V(...window.CAMOVR[0]); tgt = V(...window.CAMOVR[1]); }
  const lt = t - sh.t0; const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.05 : 0) * bounce);
  const dist = pos.distanceTo(tgt);
  camera.position.copy(pos); camera.up.copy(sh.up || V(0, 1, 0));
  const wob = Math.min(0.03, dist * 0.008);
  camera.position.x += Math.sin(t * 1.7) * wob; camera.position.y += Math.sin(t * 2.3) * wob;
  let shake = 0;
  for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'creak' || e.type === 'rattle') && d >= 0 && d < 0.3) shake += (0.3 - d) * 0.8; if (e.type === 'sting' && d >= 0 && d < 0.25) shake += (0.25 - d) * 0.6; }
  camera.position.x += Math.sin(t * 90) * shake * 0.04 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.04 * dist;
  camera.near = clamp(dist * 0.02, 0.004, 0.3);
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  const ext = clamp(dist * 1.3, 8, 40);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 300 }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(-40, 50, 8));
  let fl = lt < 0.05 && sh.t0 > 0 ? 0.08 * (1 - lt / 0.05) : 0;
  flashEl.style.opacity = fl.toFixed(3);
  setCaption(t);
  const card = t >= T.card0 && t < T.card1; cardEl.style.display = card ? 'flex' : 'none';
  if (card) { const dt = t - T.card0; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.2 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.2) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

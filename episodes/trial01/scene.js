// trial01 — LOOK TRIAL for the owner (not an episode, not uploaded). Visual test of the upgraded "cinematic" style
// from PIPELINE.md "STYLE STUDY": detailed spiky/long hair, knitted clothes, depth-of-field, bloom glow, golden-hour grade,
// dust motes, a world rule that is VISIBLE on screen (everyone's shadow on the wall shows who they really are),
// colored captions for a character's spoken lines. No voice: captions only (the owner records voices for real episodes).
// Original story: "In this town, your shadow shows who you REALLY are." Jace, the new girl Ivy, and Ivy's shadow.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
import * as C from '/engine/cine.js';
const { V, clamp, lerp, ease, easeOut, rng, mat, box, rbox, mesh, canvasTex } = K;

const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi, composer, bokeh, bloom, grade } = C.setup(wrap, { exposure: 1.05, bg: 0x1a120c, fog: 0x2a1a10, fogNear: 25, fogFar: 70, aperture: 0.004, maxblur: 0.007, bloom: 0.6, bloomThreshold: 1.0, warm: 0.07 });
await K.styleCaption(capEl);
const EVENTS = [];

// ================= script (scene seconds; the build speeds everything up 1.3x) =================
const IVY = '#c58cff';
const LINES = [
  [0.0, 'her shadow is SMILING.'],
  [2.0, 'in this town, your shadow shows who you REALLY are.'],
  [6.6, 'Marcus acts tough...'], [7.9, 'his shadow is a CHICKEN.'],
  [10.1, 'quiet Lena? her shadow wears a CROWN.'],
  [13.2, 'then the new girl walked in.'],
  [15.8, "hi! i'm Ivy!", IVY],
  [17.3, 'everyone turned to look at her shadow...'],
  [20.3, 'NORMAL.'],
  [21.2, 'then it turned its head... toward ME.'],
  [24.5, 'she was still smiling.'],
  [26.3, "her shadow WASN'T."],
  [28.0, 'it grabbed MY shadow...'],
  [30.0, 'can i sit with you?', IVY],
];
const DUR = 33.0;
const CAPS = [];
LINES.forEach(([t0, text, col], i) => { const ws = text.split(' '); const t1 = i + 1 < LINES.length ? LINES[i + 1][0] : DUR; const step = Math.min(0.42, (t1 - t0 - 0.1) / ws.length);
  ws.forEach((w, j) => CAPS.push({ t0: t0 + j * step, t1: j + 1 < ws.length ? t0 + (j + 1) * step : Math.min(t1, t0 + (j + 1) * step + 0.5), w, col })); });

// ================= set: school hallway at golden hour =================
const WALLX = -5, LOCKX = 5, HH = 9.5;
const planks = canvasTex(512, 512, (g, w, h) => { const r = rng(4); for (let y = 0; y < h; y += 32) { let x = -r() * 200; while (x < w) { const l = 120 + r() * 180; const c = 150 + r() * 40; g.fillStyle = `rgb(${c},${c * 0.68 | 0},${c * 0.42 | 0})`; g.fillRect(x, y, l, 31); for (let k = 0; k < 8; k++) { g.strokeStyle = `rgba(60,30,10,${0.08 + r() * 0.1})`; g.beginPath(); const yy = y + r() * 31; g.moveTo(x, yy); g.bezierCurveTo(x + l * 0.3, yy + 3, x + l * 0.6, yy - 3, x + l, yy); g.stroke(); } g.fillStyle = 'rgba(40,20,8,.6)'; g.fillRect(x, y, 2, 31); x += l; } g.fillStyle = 'rgba(40,20,8,.55)'; g.fillRect(0, y + 30, w, 2); } }, [3, 10]);
const floor = mesh(new THREE.PlaneGeometry(10, 60), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.32, metalness: 0.05 }), false); floor.rotation.x = -Math.PI / 2; floor.position.z = -15; scene.add(floor);
const plaster = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ead7b4'; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,90,50'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); } }, [6, 1]);
const wainscot = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = '#6b4629'; g.fillRect(x + 6, 14, 52, h - 28); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 6, h - 18, 52, 4); } g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, 8); }, [6, 1]);
const wallL = mesh(new THREE.PlaneGeometry(60, HH), new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.92 }), false); wallL.rotation.y = Math.PI / 2; wallL.position.set(WALLX, HH / 2, -15); wallL.receiveShadow = false; scene.add(wallL);
const wsc = mesh(new THREE.PlaneGeometry(60, 2.3), new THREE.MeshStandardMaterial({ map: wainscot, roughness: 0.7 }), false); wsc.rotation.y = Math.PI / 2; wsc.position.set(WALLX + 0.02, 1.15, -15); wsc.receiveShadow = false; scene.add(wsc);
// framed class photos high on the shadow wall
for (let z = -26; z < 8; z += 7.5) { const f = box(0.1, 1.5, 2.1, mat('#3b2616')); f.position.set(WALLX + 0.06, 7.6, z); scene.add(f);
  const p = mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(180, 120, (g, w, h) => { g.fillStyle = '#c9b48d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = ['#6b4a2e', '#2f4a6b', '#7a2e2e'][i % 3]; g.fillRect(12 + i * 18, 60, 12, 40); g.fillStyle = '#e9c49c'; g.fillRect(12 + i * 18, 44, 12, 14); } }) }), false);
  p.rotation.y = Math.PI / 2; p.position.set(WALLX + 0.12, 7.6, z); scene.add(p); }
// lockers
const lockerT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#2f6a72'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(34, 30 + i * 12, 60, 5); } g.fillStyle = '#c9ced6'; g.fillRect(96, 230, 10, 60); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(10, 0, 8, h); });
for (let z = -29; z < 10; z += 1.5) { const l = box(1.4, 6.2, 1.45, new THREE.MeshStandardMaterial({ map: lockerT, roughness: 0.45, metalness: 0.35 })); l.position.set(LOCKX - 0.7, 3.1 + 0.2, z); l.rotation.y = 0; scene.add(l); }
const lockerTop = box(1.6, 0.2, 40, mat('#244f55')); lockerTop.position.set(LOCKX - 0.75, 6.5, -10); scene.add(lockerTop);
const wallR = mesh(new THREE.PlaneGeometry(60, HH), new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.92 }), false); wallR.rotation.y = -Math.PI / 2; wallR.position.set(LOCKX, HH / 2, -15); scene.add(wallR);
// clerestory windows above the lockers (glow -> bloom)
const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, 0.75) });
for (let z = -28; z < 9; z += 5) { const w = mesh(new THREE.PlaneGeometry(3.6, 1.9), winM, false); w.rotation.y = -Math.PI / 2; w.position.set(LOCKX - 0.02, 8.0, z); scene.add(w);
  const fr = box(0.12, 2.1, 0.18, mat('#3b2616')); fr.position.set(LOCKX - 0.05, 8.0, z); scene.add(fr); }
const ceil = box(10, 0.3, 60, mat('#d9c9ab', { roughness: 0.9 })); ceil.position.set(0, HH, -15); scene.add(ceil);
// far end: big bright window + doors (Ivy walks in from here)
const endWall = mesh(new THREE.PlaneGeometry(10, HH), new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.9 }), false); endWall.position.set(0, HH / 2, -30); scene.add(endWall);
const bigWin = mesh(new THREE.PlaneGeometry(6.4, 6.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.8, 0.95) }), false); bigWin.position.set(0, 4.0, -29.95); scene.add(bigWin);
for (const x of [-1.07, 1.07]) { const m = box(0.14, 6.2, 0.1, mat('#2a1a0e')); m.position.set(x, 4.0, -29.9); scene.add(m); }
{ const m = box(6.4, 0.14, 0.1, mat('#2a1a0e')); m.position.set(0, 4.6, -29.9); scene.add(m); }
// god rays: slanted additive beams from the clerestory windows down to the floor near the shadow wall
const rayT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,150,.9)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
const rayM = new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const rays = [];
for (let z = -28; z < 9; z += 5) { const r = mesh(new THREE.PlaneGeometry(2.6, 12), rayM, false); r.position.set(0.3, 4.2, z + 0.4); r.rotation.set(0, Math.PI / 2, 0.72); scene.add(r); rays.push(r); }
const dust = C.motes(scene, 420, new THREE.Box3(V(-4.5, 0.2, -26), V(4.5, 9, 8)), 0xffd9a0, 0.07);

// ================= lights =================
sun.color.set(0xffb469); sun.intensity = 3.4;
const fill = new THREE.PointLight(0xffc98a, 40, 30, 1.6); fill.position.set(2, 7.5, 3); scene.add(fill);
const endGlow = new THREE.PointLight(0xffc27a, 90, 40, 1.5); endGlow.position.set(0, 4, -27); scene.add(endGlow);
const key = new THREE.PointLight(0xfff0dd, 6, 14, 1.8); scene.add(key);
const redL = new THREE.PointLight(0xff2a2a, 0, 30, 1.5); redL.position.set(-2, 6, 0); scene.add(redL);

// ================= cast =================
const jace = K.makeR6({ skin: K.SKINS.beige, shirt: { type: 'tee', color: '#e8dcc2' }, pants: { color: '#3a3f4a', jeans: true }, shoes: '#f2f2f2', hair: null });
C.knitSweater(jace, '#e3d5b8', { skin: K.SKINS.beige }); C.spikyHair(jace, '#41538a', { seed: 5, count: 28 });
const ivy = K.makeR6({ skin: '#f7e6da', shirt: { type: 'tee', color: '#6b2a3a' }, pants: { color: '#2b2233' }, shoes: '#2a1a22', hair: null });
C.knitSweater(ivy, '#7a2f45', { skin: '#f7e6da', motif: (g, w, h) => { g.fillStyle = '#f2e6d8'; for (const [x, y] of [[70, 90], [186, 90], [128, 150]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.fill(); } } });
C.longHair(ivy, '#d8cdee', { len: 2.4, clip: '#b06cff' });
const marcus = K.makeR6({ skin: K.SKINS.tan, shirt: { type: 'tee', color: '#b8322b', color2: '#ffffff', text: '23' }, pants: { color: '#6b6f78' }, shoes: '#111', hair: { type: 'cap', cap: '#1e2b4a', color: '#1a1210' } });
const lena = K.makeR6({ skin: K.SKINS.brown, shirt: { type: 'tee', color: '#d1a23a' }, pants: { color: '#2f3b52' }, shoes: '#e8e8e8', hair: { type: 'bun', color: '#1a1210' } });
C.knitSweater(lena, '#d6a53c', { skin: K.SKINS.brown });
const book = rbox(1.3, 1.6, 0.3, mat('#2e4f8a'), 0.05); lena.userData.arms[1].add(book); book.position.set(-0.7, -2.0, 0.6); book.visible = true;
// extra kids for the wide shots
const extras = [
  K.makeR6({ skin: K.SKINS.light, shirt: { type: 'hoodie', color: '#4b5d3a' }, pants: { color: '#2c2c2c' }, hair: { type: 'short', color: '#6b3d1f' } }),
  K.makeR6({ skin: K.SKINS.dark, shirt: { type: 'stripe', color: '#22304d', color2: '#e8e8e8' }, pants: { color: '#3a3f4a', jeans: true }, hair: { type: 'curly', color: '#140c08' } }),
];
for (const a of [jace, ivy, marcus, lena, ...extras]) { scene.add(a); a.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const POS = { jace: V(-2.3, 0, 3.0), marcus: V(-2.4, 0, -11), lena: V(-2.6, 0, -6.5), ivyStop: V(-2.8, 0, -2.0), ivyBehind: V(-3.9, 0, -0.6), e0: V(-0.5, 0, -16), e1: V(1.5, 0, -19) };
jace.position.copy(POS.jace); marcus.position.copy(POS.marcus); lena.position.copy(POS.lena); extras[0].position.copy(POS.e0); extras[1].position.copy(POS.e1);
extras[0].rotation.y = 1.0; extras[1].rotation.y = -0.6;

// ================= the world rule: shadows on the wall =================
// Each shadow is a soft silhouette on the left wall, drawn in front view (readable), 1.35x the character's size.
const SPX = 512, SPY = 720, PXU = 80 * 1.35; // canvas px per world unit (with the 1.35x shadow scale)
function silR6(g, o = {}) { // classic R6 silhouette standing at the bottom center; o: hair, armL/armR raise, headX/headTilt
  const cx = SPX / 2 + (o.dx || 0), b = SPY - 8, u = PXU;
  const rect = (x, y, w, h, rr = 6) => { g.beginPath(); g.roundRect(x, y, w, h, rr); g.fill(); };
  rect(cx - u, b - 2 * u, 0.98 * u, 2 * u); rect(cx + 0.02 * u, b - 2 * u, 0.98 * u, 2 * u); // legs
  rect(cx - u, b - 4 * u, 2 * u, 2 * u); // torso
  for (const s of [-1, 1]) { const raise = s < 0 ? (o.armL || 0) : (o.armR || 0); g.save(); g.translate(cx + s * 1.5 * u, b - 3.9 * u); g.rotate(-s * raise); rect(-0.49 * u, -0.1 * u, 0.98 * u, 2 * u); g.restore(); }
  g.save(); g.translate(cx + (o.headX || 0) * u, b - 4 * u); g.rotate(o.headTilt || 0);
  rect(-0.3 * u, -0.25 * u, 0.6 * u, 0.3 * u); rect(-0.62 * u, -1.38 * u, 1.24 * u, 1.24 * u, 0.35 * u); // neck + head
  g.translate(0, -1.38 * u);
  if (o.hair === 'spiky') { for (let i = 0; i < 9; i++) { const a = -1.35 + i * 0.34; g.beginPath(); g.moveTo(Math.sin(a) * 0.55 * u, 0.25 * u - Math.cos(a) * 0.3 * u); g.lineTo(Math.sin(a) * 1.15 * u, -Math.cos(a) * 0.95 * u); g.lineTo(Math.sin(a + 0.3) * 0.55 * u, 0.25 * u - Math.cos(a + 0.3) * 0.3 * u); g.fill(); } }
  if (o.hair === 'long') { rect(-0.78 * u, -0.12 * u, 1.56 * u, 2.6 * u, 0.4 * u); }
  if (o.hair === 'bun') { g.beginPath(); g.arc(0, -0.2 * u, 0.4 * u, 0, 7); g.fill(); }
  if (o.hair === 'cap') { rect(-0.7 * u, -0.05 * u, 1.4 * u, 0.4 * u, 0.2 * u); rect(0.4 * u, 0.2 * u, 0.7 * u, 0.14 * u, 4); }
  if (o.crown) { g.beginPath(); g.moveTo(-0.6 * u, -0.05 * u); for (let i = 0; i <= 4; i++) { g.lineTo(-0.6 * u + i * 0.3 * u, -(i % 2 ? 0.35 : 0.85) * u); } g.lineTo(0.6 * u, -0.05 * u); g.fill(); }
  g.restore();
  if (o.cape) { g.beginPath(); g.moveTo(cx - 1.1 * u, b - 4 * u); g.lineTo(cx + 1.1 * u, b - 4 * u); g.lineTo(cx + 1.9 * u, b - 0.3 * u); g.lineTo(cx - 1.9 * u, b - 0.3 * u); g.fill(); }
}
function silChicken(g, flap) { const cx = SPX / 2, b = SPY - 8, u = PXU;
  g.beginPath(); g.ellipse(cx, b - 2.6 * u, 1.5 * u, 1.15 * u, -0.15, 0, 7); g.fill(); // body
  g.beginPath(); g.ellipse(cx + 1.1 * u, b - 4.1 * u, 0.62 * u, 0.7 * u, 0, 0, 7); g.fill(); // head
  g.beginPath(); g.moveTo(cx + 1.65 * u, b - 4.15 * u); g.lineTo(cx + 2.25 * u, b - 3.95 * u); g.lineTo(cx + 1.65 * u, b - 3.8 * u); g.fill(); // beak
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx + (0.85 + i * 0.25) * u, b - 4.85 * u + Math.abs(i - 1) * 0.08 * u, 0.17 * u, 0, 7); g.fill(); } // comb
  g.beginPath(); g.moveTo(cx - 1.3 * u, b - 3.0 * u); g.lineTo(cx - 2.2 * u, b - 4.2 * u); g.lineTo(cx - 1.9 * u, b - 2.6 * u); g.lineTo(cx - 2.4 * u, b - 3.2 * u); g.lineTo(cx - 1.4 * u, b - 2.2 * u); g.fill(); // tail
  g.save(); g.translate(cx - 0.2 * u, b - 3.0 * u); g.rotate(-0.4 - flap * 0.9); g.beginPath(); g.ellipse(-0.6 * u, 0, 1.0 * u, 0.42 * u, 0, 0, 7); g.fill(); g.restore(); // wing
  g.lineWidth = 0.14 * u; g.strokeStyle = g.fillStyle; for (const x of [-0.35, 0.35]) { g.beginPath(); g.moveTo(cx + x * u, b - 1.6 * u); g.lineTo(cx + x * u, b - 0.1 * u); g.lineTo(cx + (x + 0.35) * u, b); g.stroke(); } }
// the monster: Ivy's shadow. s = transform 0..1, look = head turned toward Jace (screen left), reach = arm along the wall
const MW = 1024; // Ivy's shadow canvas is twice as wide so the arm can slide along the wall
function silMonster(g, s, look, reach, glow = false) { const cx = MW - 256, b = SPY - 8, u = PXU;
  if (!glow) { // body = Ivy's silhouette, then horns/claws grow
    const o = { hair: 'long', dx: cx - SPX / 2, headX: -0.3 * look, headTilt: -0.55 * look, armL: 0 }; silR6(g, o);
    g.save(); g.translate(cx - 0.3 * look * u, b - 5.38 * u); g.rotate(-0.55 * look);
    if (s > 0) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 0.35 * u, 0.2 * u); g.quadraticCurveTo(sd * 0.9 * u, -0.6 * s * u, sd * (0.55 + 0.5 * s) * u, -1.6 * s * u); g.lineTo(sd * 0.62 * u, 0.15 * u); g.fill(); }
    g.restore();
    if (reach > 0 && !glow) { // a long thin arm sliding along the wall to the left, ending in claws
      const sx = cx - 1.5 * u, sy = b - 3.8 * u, ex = sx - reach * 4.0 * u, ey = sy + reach * 0.25 * u;
      g.lineWidth = 0.55 * u; g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + ex) / 2, sy - 0.9 * u * reach, ex, ey); g.stroke();
      g.lineWidth = 0.16 * u; for (let i = 0; i < 4; i++) { const a = Math.PI * 0.75 + i * 0.22; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + Math.cos(a) * 0.6 * u, ey + Math.sin(a) * 0.3 * u, ex + Math.cos(a) * 1.15 * u, ey + Math.sin(a) * 0.95 * u); g.stroke(); }
    }
  }
  if (glow && reach > 0) { const sx = cx - 1.5 * u, sy = b - 3.8 * u, ex = sx - reach * 4.0 * u, ey = sy + reach * 0.25 * u; g.strokeStyle = g.fillStyle; g.lineCap = 'round';
    g.lineWidth = 0.1 * u; for (let i = 0; i < 4; i++) { const a = Math.PI * 0.75 + i * 0.22; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + Math.cos(a) * 0.6 * u, ey + Math.sin(a) * 0.3 * u, ex + Math.cos(a) * 1.15 * u, ey + Math.sin(a) * 0.95 * u); g.stroke(); } }
  // face: eyes + grin. Cut out of the shadow (wall shows through) and, in the glow layer, drawn as glowing red.
  if (s > 0.02) { g.save(); g.translate(cx - 0.3 * look * u, b - 4.76 * u); g.rotate(-0.55 * look);
    const ew = 0.17 * u * (0.6 + 0.4 * s), eh = 0.12 * u * (0.5 + 0.5 * s);
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 0.27 * u - 0.1 * look * u, -0.12 * u, ew, eh, sd * 0.35, 0, 7); g.fill(); }
    const gw = (0.22 + 0.33 * s) * u, gh = (0.05 + 0.24 * s) * u;
    g.beginPath(); g.moveTo(-gw - 0.08 * look * u, 0.12 * u); g.quadraticCurveTo(-0.08 * look * u, 0.12 * u + gh * 2.2, gw - 0.08 * look * u, 0.12 * u); g.quadraticCurveTo(-0.08 * look * u, 0.12 * u + gh * 0.6, -gw - 0.08 * look * u, 0.12 * u); g.fill();
    g.restore(); }
}
function makeShadow(z, draw, w = 6.4, cw = SPX) {
  const c = document.createElement('canvas'); c.width = cw; c.height = SPY; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.MeshBasicMaterial({ color: 0x1a0d06, alphaMap: tex, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w * SPY / cw), m); p.rotation.y = Math.PI / 2; p.position.set(WALLX + 0.08, (w * SPY / cw) / 2, z); scene.add(p);
  const redraw = (...a) => { g.clearRect(0, 0, cw, SPY); g.filter = 'blur(5px)'; g.fillStyle = '#fff'; draw(g, ...a); g.filter = 'none'; tex.needsUpdate = true; };
  redraw(); return { p, redraw, g, tex };
}
const SH = {
  jace: makeShadow(POS.jace.z - 0.4, (g, flinch = 0) => silR6(g, { hair: 'spiky', armL: flinch * 0.5, armR: flinch * 0.3, headTilt: flinch * 0.1 })),
  marcus: makeShadow(POS.marcus.z, (g, flap = 0) => silChicken(g, flap)),
  lena: makeShadow(POS.lena.z, (g) => silR6(g, { hair: 'bun', crown: true, cape: true })),
  e0: makeShadow(POS.e0.z, (g) => silR6(g, { hair: 'spiky' })),
  e1: makeShadow(POS.e1.z, (g) => silR6(g, { hair: 'bun' })),
};
// Ivy's shadow follows her along the wall; a second additive layer makes its eyes/grin glow red
const ivySh = makeShadow(0, (g, s = 0, look = 0, reach = 0) => silMonster(g, s, look, reach), 12.8, MW);
const glowC = document.createElement('canvas'); glowC.width = MW; glowC.height = SPY; const glowG = glowC.getContext('2d'); const glowTex = new THREE.CanvasTexture(glowC);
const glowP = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 6.4 * SPY / SPX), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.08, 0.06), alphaMap: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 }));
glowP.rotation.y = Math.PI / 2; scene.add(glowP);
let lastMon = '';
function drawIvyShadow(s, look, reach) { const k = [s, look, reach].map(x => x.toFixed(2)).join(); if (k === lastMon) return; lastMon = k;
  ivySh.redraw(s, look, reach);
  // cut the face out of the shadow so it looks like holes
  if (s > 0.02) { ivySh.g.globalCompositeOperation = 'destination-out'; ivySh.g.fillStyle = '#000'; silMonster(ivySh.g, s, look, 0, true); ivySh.g.globalCompositeOperation = 'source-over'; ivySh.tex.needsUpdate = true; }
  glowG.clearRect(0, 0, MW, SPY); glowG.filter = 'blur(3px)'; glowG.fillStyle = '#fff'; silMonster(glowG, s, look, reach, true); glowG.filter = 'none'; glowTex.needsUpdate = true; }

// ================= animation =================
const T_IVY_IN = 13.2, T_IVY_STOP = 15.6;
function ivyState(t) { // returns {s, look, reach}
  if (t < 2.0) return { s: 1, look: 1, reach: 0 };          // hook = the scariest frame (same as the end)
  if (t < 21.4) return { s: 0, look: 0, reach: 0 };
  if (t < 24.3) return { s: 0, look: ease((t - 21.4) / 2.2), reach: 0 };
  if (t < 26.3) return { s: 0.08 * ease((t - 24.6) / 1.5), look: 1, reach: 0 };
  if (t < 28.0) return { s: 0.08 + 0.92 * easeOut((t - 26.3) / 1.0), look: 1, reach: 0 };
  if (t < 30.0) return { s: 1, look: 1, reach: 0.95 * easeOut((t - 28.0) / 1.0) };
  return { s: 1, look: 1, reach: 0 };
}
function pose(t) {
  for (const a of [jace, ivy, marcus, lena, ...extras]) K.resetPose(a);
  extras.forEach((a, i) => K.idle(a, t, i * 2));
  const turn = t >= 17.3 && t < 21.2; // everyone turns to look at the new girl / her shadow
  // Jace
  K.idle(jace, t, 1); jace.rotation.y = 1.0; jace.position.copy(POS.jace);
  let jf = 'smirk';
  if (t < 2.0 || t >= 30.0) { jf = 'scared'; jace.userData.headP.rotation.y = 0; }
  else if (t < 13.2) jf = 'smirk';
  else if (t < 17.3) jf = 'calm';
  else if (t < 20.3) { jf = 'side'; jace.rotation.y = 1.9; }
  else if (t < 21.2) jf = 'relief';
  else if (t < 28.0) { jf = t < 22.9 ? 'side' : 'scared'; jace.rotation.y = 1.2; jace.userData.headP.rotation.y = 0.25; }
  else { jf = 'gasp'; const j = t > 29.0 ? Math.exp(-(t - 29.0) * 5) : 0; jace.userData.body.position.y += j * 0.15; jace.userData.arms[0].rotation.z = -0.06 - j * 0.6; }
  C.setFace(jace, jf);
  // Marcus flexes while "acts tough"
  K.idle(marcus, t, 3); marcus.rotation.y = 1.1; C.setFace(marcus, 'tough');
  if (t >= 6.4 && t < 10.1) { const u = marcus.userData; for (const [i, s] of [[0, -1], [1, 1]]) { u.arms[i].rotation.z = s * (2.2 + 0.12 * Math.sin(t * 9)); u.arms[i].rotation.x = -0.4; } }
  if (turn) { marcus.rotation.y = 0.2; C.setFace(marcus, 'scared'); }
  // Lena reads
  K.idle(lena, t, 5); lena.rotation.y = 1.2; C.setFace(lena, 'read'); { const u = lena.userData; u.arms[0].rotation.x = -1.2; u.arms[1].rotation.x = -1.2; u.headP.rotation.x = 0.3; }
  if (turn) { lena.rotation.y = 2.2; C.setFace(lena, 'side'); lena.userData.headP.rotation.x = 0; }
  // Ivy walks in from the bright end window
  let ip = null;
  if (t >= 13.2 && t < 15.6) { const u = (t - 13.2) / 2.4; ip = V(lerp(-0.6, POS.ivyStop.x, u), 0, lerp(-24, POS.ivyStop.z, easeOut(u))); K.walk(ivy, t); ivy.rotation.y = 0.1; }
  else if (t >= 15.6 && t < 30.0) { ip = POS.ivyStop.clone(); K.idle(ivy, t, 7); ivy.rotation.y = 1.3; }
  if (t < 2.0 || (t >= 30.0 && t < 32.2) || t >= 32.2) { ip = POS.ivyBehind.clone(); ivy.rotation.y = 0.76; K.idle(ivy, t, 7); }
  ivy.visible = !!ip; if (ip) ivy.position.copy(ip);
  C.setFace(ivy, 'sweet');
  if (t >= 15.8 && t < 17.3) ivy.userData.arms[1].rotation.z = 2.6 + 0.35 * Math.sin(t * 12);
  // shadows
  SH.marcus.redraw(t >= 7.9 && t < 10.1 ? 0.5 + 0.5 * Math.sin(t * 16) : 0);
  SH.jace.redraw(t >= 29.0 && t < 30.0 ? Math.exp(-(t - 29.0) * 4) : 0);
  const st = ivyState(t); drawIvyShadow(st.s, st.look, st.reach);
  ivySh.p.position.z = (ip ? ip.z : -60) + 3.2 - 0.3; glowP.position.set(WALLX + 0.1, ivySh.p.position.y, ivySh.p.position.z);
  ivySh.p.visible = glowP.visible = !!ip; glowP.material.opacity = st.s;
  return st;
}

// ================= shots =================
const S_ = []; const shot = (t0, t1, fn, fov, o = {}) => S_.push({ t0, t1, fn, fov, ...o });
const head = (a, dy = 0) => a.localToWorld(V(0, 4.7 + dy, 0));
const L = (a, b, u) => a.clone().lerp(b, u);
const dirOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
// close-up from the front of a character: d = distance, yo = yaw offset from where they face, dy = camera height offset,
// look = how far below the head to aim (pushes the face up, above the captions)
const cu = (a, d, yo = 0, dy = 0.2, look = 0.9) => { const h = head(a); a.updateMatrixWorld(); const yaw = a.rotation.y + yo; return [h.clone().add(dirOf(yaw).multiplyScalar(d)).add(V(0, dy, 0)), h.clone().add(V(0, -look, 0))]; };
const push = (a, d0, d1, yo, dy, look, f = ease) => u => cu(a, lerp(d0, d1, f(u)), yo, dy, look);
const WALL = (z, y = 4.6) => V(WALLX, y, z);
const wallShot = (z0, z1, y, x = 3.4, look = 0) => u => { const z = lerp(z0, z1, ease(u)); return [V(x, y, z + 2.2), WALL(z - look, y - 0.6)]; };
const P = (x, y, z) => V(x, y, z);
const mv = (p0, p1, tg, f = ease) => u => [L(p0, p1, f(u)), typeof tg === 'function' ? tg(u) : tg];
// close-up in front of a character (camera kept inside the hallway, in front of the lockers)
const CU = (a, d0, d1, yo = 0, dy = 0.3, look = 1.1, f = ease) => u => { look = Math.min(look, 0.75); const h = head(a), d = lerp(d0, d1, f(u)) + 0.6; const yaw = a.rotation.y + yo;
  const p = h.clone().add(dirOf(yaw).multiplyScalar(d)).add(V(0, dy, 0)); if (p.x > 3.2) { const k = (3.2 - h.x) / (p.x - h.x); p.lerp(h, 1 - k); } return [p, h.clone().add(V(0, -look, 0))]; };
const WS = (z, y, ...o) => () => P(-5, y, z);
// 0 hook: Jace's terrified face low-left, Ivy's grinning shadow on the wall above-right of him
const HOOK = (u) => [L(P(2.5, 5.0, 6.3), P(2.2, 5.0, 5.7), easeOut(u)), P(-3.0, 5.3, 1.0)];
shot(0, 2.0, HOOK, 48, { focus: () => head(jace), ap: 0.0009 });
// 1-2 the rule: wide hallway, then a low angle along the shadow wall
shot(2.0, 4.3, mv(P(2.8, 6.4, 13), P(2.6, 6.0, 11), P(-3.5, 3.9, -6)), 56, { focus: () => P(-2.5, 4, -2), ap: 0.0006 });
shot(4.3, 6.6, mv(P(2.6, 2.6, 6.5), P(2.6, 3.0, 0.5), u => P(-5, 5.8, lerp(2.5, -4.5, ease(u)))), 58, { focus: () => P(-5, 6, 0), ap: 0.0005, hide: [jace, lena] });
// 3 Marcus flexing, then his shadow = a chicken
shot(6.6, 7.9, CU(marcus, 6.6, 5.8, 0, 0.4, 1.0, easeOut), 40, { focus: () => head(marcus), ap: 0.0012 });
shot(7.9, 10.1, mv(P(2.6, 3.4, -6.5), P(2.4, 3.6, -7.3), P(-5, 3.6, -12.0)), 52, { focus: () => P(-5, 4, -11), ap: 0.0005, hide: [marcus] });
// 4 Lena reading, then her shadow wears a crown
shot(10.1, 11.6, CU(lena, 6.6, 5.8, 0, 0.5, 1.0, easeOut), 40, { focus: () => head(lena), ap: 0.0012 });
shot(11.6, 13.2, mv(P(2.6, 3.6, -1.6), P(2.4, 3.9, -2.4), P(-5, 5.4, -6.8)), 52, { focus: () => P(-5, 5, -6.5), ap: 0.0005, hide: [lena] });
// 5 Ivy walks in through the light (low, backlit)
shot(13.2, 15.8, mv(P(1.6, 1.7, 1.5), P(1.4, 2.0, 0.2), P(-1.4, 4.4, -20), u => u), 46, { focus: () => head(ivy), ap: 0.0010 });
// 6 "hi! i'm Ivy!"
shot(15.8, 17.3, CU(ivy, 6.4, 5.6, 0, 0.4, 1.0, easeOut), 40, { focus: () => head(ivy), ap: 0.0012 });
// 7 everyone turns -> her shadow looks normal
shot(17.3, 18.8, mv(P(2.8, 6.2, 10), P(2.6, 5.8, 9), P(-3, 4, -4)), 50, { focus: () => head(jace), ap: 0.0006 });
shot(18.8, 20.3, mv(P(3.0, 4.0, 3.4), P(2.8, 4.2, 2.6), P(-5, 4.6, -2.3)), 62, { focus: () => P(-5, 5, -2.2), ap: 0.0005, hide: [ivy] });
// 8 relief
shot(20.3, 21.2, CU(jace, 6.2, 5.8, 0, 0.4, 1.0), 40, { focus: () => head(jace), ap: 0.0012 });
// 9 the shadow turns its head toward Jace's shadow
shot(21.2, 22.9, mv(P(3.0, 4.6, 7.0), P(2.8, 4.8, 6.2), P(-5, 5.2, 0.4)), 58, { focus: () => P(-5, 6.4, -2.2), ap: 0.0005, hide: [ivy, jace] });
shot(22.9, 24.5, CU(jace, 5.8, 5.2, -0.25, 0.4, 1.0, easeOut), 40, { focus: () => head(jace), ap: 0.0012 });
// 10 she is still smiling
shot(24.5, 26.3, CU(ivy, 6.0, 5.4, 0, 0.4, 1.0), 40, { focus: () => head(ivy), ap: 0.0012 });
// 11 her shadow wasn't
shot(26.3, 28.0, mv(P(2.6, 5.8, 3.6), P(2.0, 6.1, 2.6), P(-5, 5.9, -1.8), easeOut), 46, { focus: () => P(-5, 6.2, -2.2), ap: 0.0005, red: 1, hide: [ivy, jace] });
// 12 the arm slides along the wall onto Jace's shadow; Jace jolts
shot(28.0, 29.0, mv(P(2.8, 5.2, 7.5), P(2.8, 5.3, 6.8), P(-5, 4.8, 0.6)), 58, { focus: () => P(-5, 5, 0.6), ap: 0.0004, red: 1, hide: [ivy, jace] });
shot(29.0, 30.0, CU(jace, 6.0, 5.6, 0, 0.4, 1.0, easeOut), 40, { focus: () => head(jace), ap: 0.0012, red: 1 });
// 13 "can i sit with you?" — Ivy right behind Jace
shot(30.0, 32.2, mv(P(1.6, 5.1, 3.4), P(1.3, 5.0, 2.9), () => head(ivy, -0.6)), 40, { focus: () => head(ivy), ap: 0.0012, red: 1 });
// 14 back to the hook framing (seamless loop)
shot(32.2, DUR + 1, u => HOOK(0), 48, { focus: () => head(jace), ap: 0.0009, red: 1 });
for (const s of S_.slice(1)) EVENTS.push({ type: 'cut', t: s.t0 });
EVENTS.push({ type: 'sting', t: 0.0 }, { type: 'sting', t: 26.3 }, { type: 'boom', t: 28.0 }, { type: 'gasp', t: 29.0 }, { type: 'steps', t: 13.2 }, { type: 'chicken', t: 7.9 }, { type: 'chime', t: 10.1 }, { type: 'creak', t: 21.4 }, { type: 'flicker', t: 24.6 });

// ================= overlay: hook text =================
const hookEl = document.createElement('div'); hookEl.textContent = 'LOOK AT HER SHADOW';
hookEl.style.cssText = 'position:absolute;left:60px;right:60px;top:150px;text-align:center;font-family:CapFont,sans-serif;font-weight:700;font-size:124px;line-height:1.02;color:#fff;-webkit-text-stroke:24px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.85)';
wrap.appendChild(hookEl);
function setCaption(t) { const c = CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0]; if (!c) { capEl.textContent = ''; return; }
  K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); C.speakerColor(capEl, c.col); capEl.style.fontSize = c.w.length > 10 ? '100px' : '118px'; }

// keep the god rays + dust out of the depth-of-field depth pass
{ const orig = bokeh.render.bind(bokeh); bokeh.render = (...a) => { rays.forEach(r => r.visible = false); dust.visible = false; glowP.visible = false; const gv = glowP.userData.v; orig(...a); rays.forEach(r => r.visible = true); dust.visible = true; glowP.visible = gv; }; }

// ================= render =================
window.renderAt = (t) => {
  const st = pose(t);
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)); const [pos, tgt] = sh.fn(u);
  const lt = t - sh.t0;
  for (const a of sh.hide || []) a.visible = false;
  camera.fov = sh.fov; camera.position.copy(pos);
  camera.position.x += Math.sin(t * 1.3) * 0.025; camera.position.y += Math.sin(t * 1.9) * 0.02;
  let shake = 0; for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'sting' || e.type === 'boom') && d >= 0 && d < 0.3) shake += (0.3 - d); }
  camera.position.x += Math.sin(t * 90) * shake * 0.06; camera.position.y += Math.cos(t * 77) * shake * 0.06;
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  C.focusOn(bokeh, camera, sh.focus ? sh.focus() : tgt, sh.ap ?? 0.004);
  // light: golden hour -> flicker -> red
  const red = sh.red ? 1 : (t < 2.0 ? 1 : 0);
  const flick = t >= 24.6 && t < 26.3 ? (Math.sin(t * 37) > 0.55 || Math.sin(t * 13.7) > 0.8 ? 0.25 : 1) : 1;
  sun.intensity = (red ? 0.9 : 3.4) * flick; hemi.intensity = (red ? 0.35 : 0.9) * flick; fill.intensity = (red ? 8 : 40) * flick; endGlow.intensity = red ? 20 : 90;
  redL.intensity = red ? 55 : 0; winM.color.setRGB(red ? 1.6 : 1.9, red ? 0.35 : 1.35, red ? 0.25 : 0.75); rayM.opacity = red ? 0.05 : 0.16;
  grade.uniforms.uRed.value = red ? 0.55 : 0; grade.uniforms.uTime.value = t; grade.uniforms.uWarm.value = red ? 0 : 0.07;
  bloom.strength = red ? 0.45 : 0.6;
  key.position.copy(pos).add(V(0.6, 0.8, 0)); key.intensity = red ? 2 : 6;
  K.aimSun(sun, tgt, V(26, 20, -8));
  dust.userData.update(t);
  glowP.userData.v = glowP.visible;
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.08 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t);
  hookEl.style.display = t < 1.95 ? 'block' : 'none'; hookEl.style.transform = `scale(${1 + 0.05 * Math.exp(-t * 6) * Math.cos(t * 26)}) rotate(-2deg)`;
  composer.render();
};
window.EVENTS = EVENTS; window.VO = []; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

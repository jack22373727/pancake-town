// ep04 — "In this town, every time you LIE… you SHRINK." (Arlo, the worst liar in school; crush, pencil case, trophy, roof)
// Reference look: engine/kit.js. Voice = the owner's own take (voice/, cut with SP=0.85).
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V, clamp, lerp, ease, easeOut, elastic, rng, mat, box, rbox, mesh, canvasTex } = K;

const DUR = 30.0, END_T = 28.78;
const wrap = document.getElementById('wrap'); const capEl = document.getElementById('cap'); const flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi } = K.setup(wrap);
await K.styleCaption(capEl);
K.ground(scene);
const EVENTS = [];

// ================= SET A: classroom (origin) =================
const room = K.classroom(scene, 0, 0, { board: 'Homework due TODAY', board2: 'no excuses!' });
const D = room.userData.desks.map(d => d.getWorldPosition(new THREE.Vector3()));   // desk centers (top at y 2.7)
const TOP = 2.7;
// desk props (sized up a little so tiny Arlo reads against them)
function pencil(len = 0.85, r = 0.05) {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(r, r, len * 0.82, 6), mat('#f2c230', { roughness: 0.5 })); g.add(body);
  const ferrule = mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, len * 0.06, 12), mat('#b9b9b9', { metalness: 0.7, roughness: 0.3 })); ferrule.position.y = len * 0.44; g.add(ferrule);
  const er = mesh(new THREE.CylinderGeometry(r, r, len * 0.07, 12), mat('#ef8fa0')); er.position.y = len * 0.5; g.add(er);
  const wood = mesh(new THREE.ConeGeometry(r, len * 0.12, 6), mat('#e8c99a')); wood.position.y = -len * 0.47; wood.rotation.x = Math.PI; g.add(wood);
  const lead = mesh(new THREE.ConeGeometry(r * 0.3, len * 0.035, 8), mat('#333')); lead.position.y = -len * 0.53; lead.rotation.x = Math.PI; g.add(lead);
  return g;
}
const eraser = (s = 1) => rbox(0.42 * s, 0.2 * s, 0.24 * s, mat('#f07f93', { roughness: 0.9 }), 0.04 * s);
// Arlo's desk (index 4): hook props
const pA = pencil(1.2, 0.07); pA.rotation.z = Math.PI / 2; pA.rotation.y = 0.25; pA.position.set(D[4].x - 0.2, TOP + 0.07, D[4].z + 0.2); scene.add(pA);
const eA = eraser(1.5); eA.position.set(D[4].x + 1.1, TOP + 0.15, D[4].z + 0.4); eA.rotation.y = 0.4; scene.add(eA);
const nb = box(1.3, 0.04, 1.0, mat('#3b6fb0')); nb.position.set(D[4].x - 0.9, TOP + 0.02, D[4].z - 0.4); nb.rotation.y = 0.2; scene.add(nb);
// pencil-size compare: upright pencil in the pencil tray
const tray = box(1.8, 0.06, 0.32, mat('#cdb588')); tray.position.set(D[4].x + 0.4, TOP + 0.03, D[4].z + 1.0); scene.add(tray);
const pUp = pencil(0.8, 0.045); pUp.position.set(D[4].x + 0.55, TOP + 0.06 + 0.43, D[4].z + 1.0); scene.add(pUp);
// Maya's desk (index 5): eraser + pencil case
const eM = eraser(1.2); eM.position.set(D[5].x - 1.0, TOP + 0.12, D[5].z + 0.25); eM.rotation.y = -0.3; scene.add(eM);
const caseTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7a4fb0'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#f5c6e0'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(20 + i * 36, 30 + (i % 2) * 60, 9, 0, 7); g.fill(); } });
const pcase = new THREE.Group(); pcase.position.set(D[5].x + 0.95, TOP, D[5].z - 0.35); pcase.rotation.y = 0.15; scene.add(pcase);
{ const b = rbox(1.5, 0.46, 0.55, new THREE.MeshStandardMaterial({ map: caseTex, roughness: 0.95 }), 0.18); b.position.y = 0.23; pcase.add(b);
  const zl = box(1.4, 0.03, 0.06, mat('#c9c9c9', { metalness: 0.6, roughness: 0.35 })); zl.position.set(0, 0.465, 0); pcase.add(zl); }
const zpull = new THREE.Group(); pcase.add(zpull);
{ const z1 = box(0.1, 0.06, 0.12, mat('#d8d8d8', { metalness: 0.8, roughness: 0.25 })); zpull.add(z1); const z2 = rbox(0.08, 0.02, 0.22, mat('#e74c8c'), 0.01); z2.position.set(0, 0.01, 0.15); zpull.add(z2); }
// ruler for the "two inches" compare (aisle)
const rulerTex = canvasTex(64, 1024, (g, w, h) => { g.fillStyle = '#f3cf3c'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (let i = 0; i < 72; i++) { const y = h - i * (h / 72); g.fillRect(0, y, i % 12 === 0 ? 40 : i % 6 === 0 ? 28 : 16, 3); if (i % 12 === 0 && i) { g.font = '700 18px sans-serif'; g.fillText(String(i / 12), 40, y + 6); } } });
const ruler = new THREE.Group(); scene.add(ruler); ruler.position.set(4.75, 0, 4.2);
{ const r = mesh(new THREE.BoxGeometry(0.42, 6.4, 0.08), [mat('#e0bb2c'), mat('#e0bb2c'), mat('#e0bb2c'), mat('#e0bb2c'), new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.6 }), mat('#e0bb2c')]); r.position.y = 3.2; ruler.add(r); }
const mark = box(1.9, 0.07, 0.1, mat('#e23b3b', { emissive: 0xaa1111, emissiveIntensity: 0.6 })); mark.position.set(-0.75, 5.33, 0.1); ruler.add(mark);
const mark2 = box(1.9, 0.07, 0.1, mat('#e23b3b', { emissive: 0xaa1111, emissiveIntensity: 0.6 })); mark2.position.set(-0.75, 4.58, 0.1); ruler.add(mark2);

// ================= characters =================
const ARLO_LOOK = { shirt: { type: 'polo', color: '#1b1b1d', color2: '#f4f4f4' }, pants: { color: '#1b1b1d' }, shoes: '#ffffff', hair: { type: 'curly', color: '#4a2a18' }, face: 'shock' };
const arlo = K.makeR6(ARLO_LOOK); scene.add(arlo);
const arloIn = K.makeR6(ARLO_LOOK); scene.add(arloIn);   // the copy that lives in the pencil-case set (full size)
const coins = new THREE.Group(); arlo.userData.arms[1].add(coins); coins.position.set(0, -2.0, 0.35);
for (let i = 0; i < 4; i++) { const c = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 18), mat('#e1b53a', { metalness: 0.8, roughness: 0.3 })); c.position.set(0.02 * i, 0.08 * i, 0); c.rotation.x = Math.PI / 2; coins.add(c); }
const teacher = K.makeR6({ skin: K.SKINS.beige, shirt: { type: 'blazer', color: '#7a2f3a', tie: '#1f2a44' }, pants: { color: '#2a2a2a', jeans: false }, shoes: '#2b2b2b', hair: { type: 'bun', color: '#3a2416' }, face: 'neutral' });
teacher.position.set(-1.5, 0, -7.6); scene.add(teacher);
const maya = K.makeR6({ skin: K.SKINS.light, shirt: { type: 'blazer', color: '#55603a' }, pants: { color: '#2a2a2a', jeans: false }, hair: { type: 'long', color: '#5a3a22' }, face: 'neutral' });
maya.position.set(D[5].x, 0, D[5].z + 2.4); maya.rotation.y = Math.PI; scene.add(maya);
const dev = K.makeR6({ skin: K.SKINS.brown, shirt: { type: 'hoodie', color: '#3a6ea5', color2: '#ffffff', text: 'SKATE' }, pants: { color: '#3b4a6b', jeans: true }, hair: { type: 'cap', cap: '#c0392b', color: '#1c1c1c' }, face: 'smug' });
dev.position.set(3.25, 0, 8.8); dev.rotation.y = Math.PI; scene.add(dev);
const LOOKS = [{ type: 'stripe', color: '#2c2c2c', color2: '#e5e5e5' }, { type: 'hoodie', color: '#7a3b8f' }, { type: 'tee', color: '#e8e8e8', color2: '#c0392b', text: '23' }, { type: 'polo', color: '#2e5d3a', color2: '#f1c40f' }, { type: 'plaid', color: '#4d5a3a', color2: '#c9b98c' }, { type: 'hoodie', color: '#c96a2b', color2: '#fff', text: 'GO' }, { type: 'tee', color: '#3b78c4', color2: '#fff', text: '7' }, { type: 'stripe', color: '#a33a3a', color2: '#f2f2f2' }, { type: 'plaid', color: '#2f4f6f', color2: '#9fb7c9' }];
const HAIRS = ['short', 'long', 'curly', 'braid', 'buzz', 'bun', 'cap', 'long', 'short'];
const HCOL = ['#2b1a10', '#6b4a2a', '#111111', '#a0522d', '#3b2418', '#c8551f', '#1c1c1c', '#e0c080', '#4a2a18'];
const SK = Object.values(K.SKINS);
const makeKid = (i, face = 'smile') => K.makeR6({ skin: SK[(i * 3) % 5], shirt: LOOKS[i % LOOKS.length], pants: { color: ['#2c3e63', '#202020', '#5a4a3a', '#3b4a6b'][i % 4], jeans: i % 2 === 0 }, shoes: ['#f2f2f2', '#222', '#c0392b'][i % 3], hair: { type: HAIRS[i % HAIRS.length], color: HCOL[i % HCOL.length], cap: ['#2e86c1', '#27ae60', '#c0392b'][i % 3] }, face });
const seated = [];
[0, 1, 2, 3, 6, 7, 8].forEach((di, i) => { const k = makeKid(i + 1); k.position.set(D[di].x, 0, D[di].z + 2.4); k.rotation.y = Math.PI; scene.add(k); seated.push(k); });

// ================= SET B: inside the pencil case (full scale, x = 500) =================
const PC = V(500, 0, 0);
const fab = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5b3a8a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { g.fillStyle = y % 8 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; g.fillRect(0, y, w, 2); } }, [4, 4]);
const fabM = new THREE.MeshStandardMaterial({ map: fab, roughness: 1 });
{ const fl = box(34, 0.6, 16, fabM); fl.position.copy(PC).add(V(0, -0.3, 0)); scene.add(fl);
  for (const sz of [-1, 1]) { const w = box(34, 11, 0.6, fabM); w.position.copy(PC).add(V(0, 5.5, sz * 8)); scene.add(w); }
  for (const sx of [-1, 1]) { const w = box(0.6, 11, 16, fabM); w.position.copy(PC).add(V(sx * 17, 5.5, 0)); scene.add(w); }
  const giantP = [[-4.5, 0.9, -5.2, 0.1], [2, 0.9, -5.6, -0.05], [-1, 2.6, -5.4, 0.04]];
  giantP.forEach(([x, y, z, ry]) => { const p = pencil(24, 0.9); p.rotation.z = Math.PI / 2; p.rotation.y = ry; p.position.copy(PC).add(V(x, y, z)); scene.add(p); });
  const cr = ['#e74c3c', '#3498db', '#27ae60'];
  cr.forEach((c, i) => { const p = mesh(new THREE.CylinderGeometry(0.7, 0.7, 14, 14), mat(c)); p.rotation.z = Math.PI / 2; p.rotation.y = 0.5 - i * 0.2; p.position.copy(PC).add(V(8 + i * 1.6, 0.7, 2.5 - i * 2.8)); scene.add(p); });
  const ge = rbox(7, 2.2, 4, mat('#f07f93', { roughness: 0.9 }), 0.4); ge.position.copy(PC).add(V(-1.5, 1.1, 1.0)); ge.rotation.y = -0.15; scene.add(ge);
  const sh = rbox(3, 0.5, 6, mat('#cfd6dd', { metalness: 0.5, roughness: 0.3 }), 0.2); sh.position.copy(PC).add(V(-10, 0.25, 2)); sh.rotation.y = 0.6; scene.add(sh);
}
const zipTex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#5b3a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d0d0d0'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 9, 22); });
const zipM = new THREE.MeshStandardMaterial({ map: zipTex, roughness: 0.5, metalness: 0.3 });
const flaps = [-1, 1].map(sz => { const f = box(34, 0.5, 8.4, [fabM, fabM, fabM, fabM, sz < 0 ? zipM : fabM, sz > 0 ? zipM : fabM]); scene.add(f); return f; });
const caseLight = new THREE.PointLight(0xfff1dc, 90, 40, 1.3); caseLight.position.copy(PC).add(V(0, 12, 3)); scene.add(caseLight);
arloIn.position.copy(PC).add(V(-1.4, 2.2, 1.2)); arloIn.rotation.y = 0.2;

// ================= SET C: the school gym (x = -200) + street outside =================
const G = V(-200, 0, 0); const GW = 44, GD = 32, GH = 12;
const brick = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); const r = rng(8); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 16 - 16; x < w; x += 32) { const k = 0.85 + r() * 0.2; g.fillStyle = `rgb(${158 * k | 0},${74 * k | 0},${56 * k | 0})`; g.fillRect(x + 1, y + 1, 30, 14); } }, [8, 3]);
const brickM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 });
const paint = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe7d2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 20) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, y, w, 2); } g.fillStyle = '#2f5f9e'; g.fillRect(0, h * 0.72, w, h * 0.28); }, [6, 1]);
const paintM = new THREE.MeshStandardMaterial({ map: paint, roughness: 0.9 });
// walls: brick outside, painted inside (material per face: +x,-x,+y,-y,+z,-z)
const wallM = (inFace) => { const a = [brickM, brickM, brickM, brickM, brickM, brickM]; a[inFace] = paintM; return a; };
{ const back = box(GW, GH, 0.6, wallM(4)); back.position.copy(G).add(V(0, GH / 2, -GD / 2)); scene.add(back);
  const front = box(GW, GH, 0.6, wallM(5)); front.position.copy(G).add(V(0, GH / 2, GD / 2)); scene.add(front);
  const l = box(0.6, GH, GD, wallM(0)); l.position.copy(G).add(V(-GW / 2, GH / 2, 0)); scene.add(l);
  const r = box(0.6, GH, GD, wallM(1)); r.position.copy(G).add(V(GW / 2, GH / 2, 0)); scene.add(r);
  const woodT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d6a96a'; c.fillRect(0, 0, w, h); const rr = rng(2); for (let x = 0; x < w; x += 16) { c.fillStyle = `rgba(90,50,10,${0.1 + rr() * 0.15})`; c.fillRect(x, 0, 2, h); for (let k = 0; k < 2; k++) c.fillRect(x, rr() * h, 16, 2); } }, [10, 8]);
  const fl = mesh(new THREE.PlaneGeometry(GW, GD), new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.45 }), false); fl.rotation.x = -Math.PI / 2; fl.position.copy(G).add(V(0, 0.03, 0)); scene.add(fl);
  const ln = mesh(new THREE.RingGeometry(4.6, 4.9, 48), mat('#1f3f7a'), false); ln.rotation.x = -Math.PI / 2; ln.position.copy(G).add(V(0, 0.05, 3)); scene.add(ln);
  const ln2 = box(GW - 1, 0.01, 0.3, mat('#1f3f7a')); ln2.position.copy(G).add(V(0, 0.05, 3)); scene.add(ln2);
  // stage + banner + trophy table + mic
  const st = box(18, 1.5, 4, mat('#7a4a26', { roughness: 0.6 })); st.position.copy(G).add(V(0, 0.75, -GD / 2 + 2.3)); scene.add(st);
  const banner = mesh(new THREE.PlaneGeometry(16, 2.6), new THREE.MeshStandardMaterial({ map: canvasTex(512, 84, (g, w, h) => { g.fillStyle = '#1f3f7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3cf3c'; g.font = '900 56px sans-serif'; g.textAlign = 'center'; g.fillText('GO TIGERS!', w / 2, 62); }), roughness: 0.8 }), false); banner.position.copy(G).add(V(0, 8.2, -GD / 2 + 0.35)); scene.add(banner);
  const mic = new THREE.Group(); mic.position.copy(G).add(V(1.6, 1.5, -GD / 2 + 3.4)); scene.add(mic);
  const ms = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8), mat('#222', { metalness: 0.7 })); ms.position.y = 1.8; mic.add(ms);
  const mh = mesh(new THREE.SphereGeometry(0.2, 12, 8), mat('#333', { metalness: 0.5 })); mh.position.y = 3.7; mic.add(mh);
  const mb = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16), mat('#222')); mic.add(mb);
  // ceiling lights
  for (let i = -1; i <= 1; i++) for (const z of [-6, 6]) { const lt = box(5, 0.15, 1.2, mat('#ffffff', { emissive: 0xffffff, emissiveIntensity: 1 })); lt.position.copy(G).add(V(i * 13, GH - 0.5, z)); scene.add(lt); }
  for (const x of [-12, 12]) { const pl = new THREE.PointLight(0xfff4e0, 160, 50, 1.3); pl.position.copy(G).add(V(x, GH - 1.5, 0)); scene.add(pl); }
  // outside: windows, door, sign
  for (let i = 0; i < 6; i++) { const w = box(3.2, 3, 0.2, mat('#9cc4dc', { roughness: 0.1, metalness: 0.3 })); w.position.copy(G).add(V(-17.5 + i * 7, 7.5, GD / 2 + 0.35)); if (i !== 2 && i !== 3) scene.add(w); }
  const door = box(5, 4.6, 0.2, mat('#2f4f6f', { roughness: 0.5 })); door.position.copy(G).add(V(0, 2.3, GD / 2 + 0.35)); scene.add(door);
  const sign = mesh(new THREE.PlaneGeometry(12, 1.8), new THREE.MeshStandardMaterial({ map: canvasTex(512, 76, (g, w, h) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3f7a'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('MAPLE HILL SCHOOL', w / 2, 58); }), roughness: 0.7 }), false); sign.position.copy(G).add(V(0, 6.0, GD / 2 + 0.36)); scene.add(sign);
  const cap = box(GW + 1, 0.8, GD + 1, mat('#e8e2d4')); cap.position.copy(G).add(V(0, GH + 0.7, 0)); // parapet ring look: thin trim boxes
  for (const [w2, d2, x, z] of [[GW + 1, 1, 0, GD / 2], [GW + 1, 1, 0, -GD / 2], [1, GD + 1, GW / 2, 0], [1, GD + 1, -GW / 2, 0]]) { const tr = box(w2, 1.0, d2, mat('#e8e2d4')); tr.position.copy(G).add(V(x, GH + 0.5, z)); scene.add(tr); }
  const out = new THREE.Group(); out.position.set(G.x, 0, 0); scene.add(out);
  K.street(out, 320, GD / 2 + 11);
  for (let i = 0; i < 6; i++) K.house(out, -45 + i * 17, GD / 2 + 26, Math.PI, i);
  for (const x of [-30, -26, 26, 30]) K.tree(out, x, GD / 2 + 3, 0.9, x + 40);
  for (const x of [-60, -45, 45, 60]) K.house(out, x, -2, x < 0 ? Math.PI / 2 : -Math.PI / 2, (x + 61) % 5);
  const walk = box(6, 0.12, 9, mat('#c7c7c2')); walk.position.copy(G).add(V(0, 0.06, GD / 2 + 4.5)); scene.add(walk);
}
// roof = tiles so a hole can blow open where giant Arlo comes through
const ROOF = []; { const NX = 8, NZ = 6, tw = GW / NX, td = GD / NZ; const rm = mat('#7d7f84', { roughness: 0.9 });
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const t = box(tw - 0.04, 0.6, td - 0.04, rm); const p = G.clone().add(V(-GW / 2 + tw * (i + 0.5), GH + 0.3, -GD / 2 + td * (j + 0.5))); t.position.copy(p); scene.add(t); ROOF.push({ m: t, p }); } }
const ARLO_G = G.clone().add(V(0, 0, -4));
const ROOF_T = 25.12;
{ const r = rng(77); ROOF.forEach(o => { const d = Math.hypot(o.p.x - ARLO_G.x, o.p.z - ARLO_G.z); o.fly = d < 9; const dir = V(o.p.x - ARLO_G.x, 0, o.p.z - ARLO_G.z).normalize(); o.v = dir.multiplyScalar(8 + r() * 6).add(V(0, 14 + r() * 8, 0)); o.w = V(r() * 6 - 3, r() * 6 - 3, r() * 6 - 3); }); }
const DEBRIS = []; { const r = rng(91); for (let i = 0; i < 26; i++) { const m = box(0.4 + r() * 1.2, 0.3 + r() * 0.6, 0.4 + r() * 1.2, mat(['#7d7f84', '#9a9a9a', '#e8e2d4', '#5e5e62'][i % 4])); scene.add(m); m.visible = false; const a = r() * Math.PI * 2; DEBRIS.push({ m, v: V(Math.cos(a) * (5 + r() * 9), 12 + r() * 14, Math.sin(a) * (5 + r() * 9)), w: V(r() * 9, r() * 9, r() * 9), o: V(Math.cos(a) * 3, GH + 0.5, Math.sin(a) * 2) }); } }
// principal + broken trophy
const principal = K.makeR6({ skin: K.SKINS.tan, shirt: { type: 'blazer', color: '#26324d', tie: '#b02a2a' }, pants: { color: '#26324d', jeans: false }, shoes: '#1a1a1a', hair: { type: 'buzz', color: '#8a8a8a' }, face: 'man' });
principal.position.copy(G).add(V(-0.5, 1.5, -GD / 2 + 3.0)); scene.add(principal);
function trophy() { const g = new THREE.Group(); const gold = mat('#e0b23a', { metalness: 0.85, roughness: 0.25 });
  const base = box(0.9, 0.35, 0.9, mat('#3b2a1c')); base.position.y = 0.17; g.add(base);
  const stem = mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.6, 12), gold); stem.position.y = 0.65; g.add(stem);
  const cup = mesh(new THREE.CylinderGeometry(0.55, 0.22, 0.9, 20, 1, true), gold); cup.position.y = 1.4; g.add(cup);
  const h = mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16, Math.PI * 1.2), gold); h.position.set(0.6, 1.45, 0); h.rotation.z = -Math.PI * 0.6; g.add(h);
  return g; }
const tro = trophy(); principal.userData.arms[1].add(tro); tro.position.set(0, -2.1, 0.2); tro.rotation.x = Math.PI;
const brokenH = mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16, Math.PI * 1.2), mat('#e0b23a', { metalness: 0.85, roughness: 0.25 })); brokenH.position.copy(G).add(V(-3.2, 1.56, -GD / 2 + 3.4)); brokenH.rotation.x = -Math.PI / 2; scene.add(brokenH);
// the whole school
const crowd = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const i = r * 5 + c; const k = makeKid(i + 3, 'neutral'); k.position.copy(G).add(V(-9 + c * 4.5 + (r % 2) * 2.2, 0, 2.5 + r * 3.4)); k.rotation.y = Math.PI; scene.add(k); crowd.push(k); }
const lawn = [];
for (let i = 0; i < 4; i++) { const k = makeKid(i + 20, 'shock'); k.position.copy(G).add(V(-5 + i * 3.4, 0, GD / 2 + 7.5 + (i % 2) * 1.2)); k.rotation.y = Math.PI + (i - 1.5) * 0.08; scene.add(k); lawn.push(k); }

// ================= timing =================
const TL = JSON.parse('{"l01": 0.12, "l02": 3.163, "l03": 5.065, "l04": 7.819, "l05": 11.088, "l06": 13.21, "l07": 15.06, "l08": 16.834, "l09": 20.47, "l10": 21.822, "l11": 23.006, "l12": 25.684}');
const VOW = {"l01": [0.047, 0.188, 0.4, 0.918, 1.224, 1.482, 1.647, 2.165, 2.447, 2.918], "l02": [0.047, 0.188, 0.329, 0.541, 0.918, 1.247, 1.435, 1.812], "l03": [0.047, 0.235, 0.376, 0.518, 0.659, 1.247, 1.694, 1.906, 2.306, 2.659], "l04": [0.047, 0.212, 0.376, 0.541, 0.8, 1.176, 1.882, 2.118, 2.329, 3.176], "l05": [0.047, 0.235, 0.447, 0.8, 1.2, 1.365, 1.529, 1.788, 1.929], "l06": [0.047, 0.235, 0.871, 0.988, 1.294, 1.694], "l07": [0.047, 0.306, 0.4, 0.565, 0.659, 0.871, 1.294, 1.671], "l08": [0.047, 0.235, 0.353, 0.847, 1.082, 1.271, 1.716, 2.235, 2.518, 2.847, 3.012, 3.506], "l09": [0.047, 0.541, 0.871, 1.035, 1.224], "l10": [0.047, 0.235, 0.353, 0.588, 0.776, 1.129], "l11": [0.047, 0.212, 0.635, 0.988, 1.341, 1.459, 1.671, 1.906, 2.165, 2.565], "l12": [0.047, 0.541, 0.824, 0.965, 1.247, 1.765, 2.094, 2.376, 2.565, 2.941]};
const W_ = (id, i) => TL[id] + VOW[id][i];            // time of word i of line id
const T = { shrink0: W_('l01', 8), yep: W_('l03', 5), two: W_('l03', 6), totally: W_('l04', 5), now: W_('l04', 6), ask: W_('l05', 4), panic: W_('l06', 1), nope: W_('l06', 4), whole: W_('l08', 5), who: W_('l08', 7), point: TL.l09, truth: W_('l10', 4), grow: TL.l11, roof: W_('l11', 8), lie: W_('l12', 8) };
// Arlo's size over time: [t0, t1, from, to]
const SIZE = [[0, T.shrink0 + 0.05, 0.2, 0.2], [T.shrink0 + 0.05, T.shrink0 + 0.3, 0.2, 0.14], [TL.l02, T.yep + 0.12, 1, 1], [T.yep + 0.12, T.yep + 0.42, 1, 0.86], [T.totally + 0.12, T.totally + 0.5, 0.86, 0.15], [T.nope + 0.12, T.nope + 0.4, 0.15, 0.05], [TL.l08, T.grow, 0.12, 0.12], [T.grow + 0.08, ROOF_T, 0.12, 2.3], [ROOF_T, ROOF_T + 0.3, 2.3, 4.2]];
function arloSize(t) {
  let s = 0.2, te = -9;
  for (const [a, b, f, to] of SIZE) { if (t >= a && t < b) { const u = (t - a) / (b - a); s = lerp(f, to, a === T.grow + 0.08 ? u * u * (3 - 2 * u) : easeOut(u)); te = -9; } else if (t >= b) { s = to; te = b; } }
  const d = t - te; const k = d >= 0 && d < 0.7 ? 0.22 * Math.exp(-d * 7) * Math.sin(d * 32) : 0;
  return { s, k };
}
EVENTS.push({ t: T.shrink0 + 0.05, type: 'shrink' }, { t: T.yep + 0.12, type: 'shrink', small: 1 }, { t: T.totally + 0.12, type: 'shrink' }, { t: T.nope + 0.12, type: 'shrink' },
  { t: T.grow + 0.08, type: 'grow', d: ROOF_T - T.grow - 0.08 }, { t: ROOF_T, type: 'crash' }, { t: T.two, type: 'ding' }, { t: T.now + 0.05, type: 'ding' },
  { t: 15.15, type: 'zip' }, { t: 16.1, type: 'zip', long: 1 }, { t: TL.l08 + 0.1, type: 'mic' }, { t: T.who, type: 'gasp' }, { t: T.point, type: 'swish' },
  { t: T.truth, type: 'sparkle' }, { t: ROOF_T + 0.15, type: 'gasp' }, { t: T.totally + 0.25, type: 'coins' }, { t: T.ask, type: 'heart' }, { t: END_T, type: 'end' });

// ================= animation =================
const _v = new THREE.Vector3();
const yawTo = (a, p) => Math.atan2(p.x - a.position.x, p.z - a.position.z);
function headLook(a, p, max = 1.2) { const y = yawTo(a, p) - a.rotation.y; a.userData.headP.rotation.y = clamp(Math.atan2(Math.sin(y), Math.cos(y)), -max, max); }
function seatPose(k, t, i) { K.idle(k, t, i); K.sit(k); k.userData.body.position.y = 1.65 + 0.012 * Math.sin(t * 2.4 + i); }
function flail(a, t, amp = 1) { const u = a.userData; u.arms[0].rotation.z = -1.2 - 0.7 * Math.sin(t * 17) * amp; u.arms[1].rotation.z = 1.2 + 0.7 * Math.sin(t * 17 + 1.3) * amp; u.arms[0].rotation.x = u.arms[1].rotation.x = -0.3; }
function faceAt(a, t, list) { let e = list[0][1]; for (const [t0, f] of list) if (t >= t0) e = f; K.face(a, e); }
const st = { aface: V(0, 0, 0), mface: V(), pface: V(), coin: V(), tro: V() };
function animArlo(t) {
  const a = arlo, u = a.userData; K.resetPose(a); K.idle(a, t, 0.3);
  const { s, k } = arloSize(t);
  a.scale.set(s * (1 - k * 0.5), s * (1 + k), s * (1 - k * 0.5));
  arloIn.visible = false; a.visible = true; coins.visible = false;
  if (t < TL.l02) {                       // hook: tiny on his desk next to the giant pencil & eraser
    a.position.set(D[4].x + 0.45, TOP, D[4].z + 0.75); a.rotation.y = 0.15; flail(a, t, 0.5); u.headP.rotation.x = -0.25;
    faceAt(a, t, [[0, 'shock']]);
  } else if (t < T.now) {                 // standing in the aisle
    a.position.set(3.25, 0, 4.2);
    const turn = ease((t - TL.l04) / 0.3); a.rotation.y = lerp(Math.PI, 0.05, turn);
    if (t < TL.l03) { K.talk(a, t); u.arms[0].rotation.set(-0.5, 0, -0.5); }
    else if (t < T.yep) { headLook(a, teacher.position.clone().setY(4)); }
    else if (t < T.yep + 0.12) { u.arms[1].rotation.set(-2.4, 0, 0.2); }                     // thumbs-up "Yep"
    else if (t < TL.l04) { flail(a, t, 0.6); }
    else if (t < T.totally) { u.arms[1].rotation.set(-1.25, 0, 0.1); coins.visible = true; }  // holding the lunch money
    else { coins.visible = t < T.totally + 0.3; u.arms[1].rotation.set(-1.25, 0, 0.1); if (t > T.totally + 0.15) flail(a, t, 1); }
    faceAt(a, t, [[0, 'smug'], [TL.l03, 'neutral'], [T.yep, 'grin'], [T.yep + 0.15, 'shock'], [T.two + 0.2, 'worried'], [TL.l04, 'neutral'], [W_('l04', 4), 'worried'], [T.totally, 'smug'], [T.totally + 0.15, 'shock']]);
  } else if (t < TL.l05) {                // pencil-sized, standing in the pencil tray
    a.position.set(D[4].x + 0.2, TOP + 0.06, D[4].z + 1.0); a.rotation.y = 0.35; u.headP.rotation.x = 0.15; u.arms[0].rotation.z = -0.25; u.arms[1].rotation.z = 0.25;
    faceAt(a, t, [[0, 'sad']]);
  } else if (t < TL.l07) {                // on Maya's desk, looking up at her
    a.position.set(D[5].x - 0.55, TOP, D[5].z + 0.75); a.rotation.y = 0.05; u.headP.rotation.x = -0.45;
    if (t >= T.panic && t < T.nope) flail(a, t, 0.4);
    if (t >= T.nope && t < T.nope + 0.12) { u.arms[0].rotation.set(0, 0, -1.4); u.arms[1].rotation.set(0, 0, 1.4); }
    if (t >= T.nope + 0.12) flail(a, t, 1);
    faceAt(a, t, [[0, 'shock'], [T.ask - 0.2, 'happy'], [TL.l06, 'worried'], [T.nope, 'angry'], [T.nope + 0.14, 'shock']]);
  } else if (t < TL.l08) {                // inside the pencil case (full-size copy in set B)
    a.visible = false; const b = arloIn; arloIn.visible = true; K.resetPose(b); K.idle(b, t, 1); K.sit(b); b.userData.body.position.y = 0.55;
    b.userData.headP.rotation.x = 0.3 - 0.1 * Math.sin(t * 2); b.userData.arms[0].rotation.set(-1.0, 0, 0.3); b.userData.arms[1].rotation.set(-1.0, 0, -0.3);
    faceAt(b, t, [[0, 'sad'], [16.3, 'cry']]);
  } else if (t < ROOF_T + 0.05) {         // the gym floor, then growing
    a.position.copy(ARLO_G); a.rotation.y = 0;
    if (t < T.grow) { u.headP.rotation.x = t > T.point ? -0.5 : -0.2; if (t > T.truth) { u.arms[0].rotation.set(-0.4, 0, -0.9); u.arms[1].rotation.set(-0.4, 0, 0.9); } }
    else flail(a, t, 0.8);
    faceAt(a, t, [[0, 'worried'], [T.point + 0.2, 'shock'], [TL.l10, 'sad'], [T.truth, 'smile'], [T.grow + 0.1, 'shock']]);
  } else {                                // giant, head through the roof, waving
    a.position.copy(ARLO_G); a.rotation.y = 0.1; u.headP.rotation.x = 0.28; u.headP.rotation.y = 0.12 * Math.sin(t * 1.3);
    u.arms[1].rotation.set(0, 0, 2.7 + 0.35 * Math.sin(t * 9)); u.arms[0].rotation.z = -0.15;
    faceAt(a, t, [[0, 'laugh'], [TL.l12, 'happy'], [T.lie - 0.05, 'shock']]);
  }
}
function animClass(t) {
  // teacher at the board
  K.resetPose(teacher); K.idle(teacher, t, 2); headLook(teacher, V(3.25, 4, 4.2), 0.8);
  if (t >= TL.l03 && t < T.yep) K.talk(teacher, t);
  K.face(teacher, t < TL.l03 ? 'neutral' : t < T.yep + 0.2 ? 'smug' : 'shock');
  if (t >= T.yep + 0.2 && t < TL.l04) K.armsUp(teacher, t * 0.3);
  // seated kids: laugh at Arlo on "worst liar"
  seated.forEach((k, i) => { K.resetPose(k); seatPose(k, t, i); if (t >= TL.l02 && t < TL.l05) { headLook(k, arlo.position.clone().setY(4)); } K.face(k, t >= TL.l02 + 0.6 && t < TL.l03 ? 'laugh' : t > T.totally + 0.2 && t < TL.l05 ? 'shock' : ['smile', 'neutral', 'happy', 'smug'][i % 4]); if (t >= TL.l02 + 0.6 && t < TL.l03) k.userData.body.rotation.x = 0.05 * Math.sin(t * 18 + i); });
  // Dev asks about the lunch money
  K.resetPose(dev); K.idle(dev, t, 4); dev.visible = t >= TL.l03;
  if (t >= TL.l04 && t < T.totally) { K.talk(dev, t); K.point(dev, t); dev.userData.arms[1].rotation.x = -1.2; }
  if (t >= T.totally + 0.15) { K.armsUp(dev, t * 0.4); }
  K.face(dev, t < T.totally + 0.15 ? 'smug' : 'shock');
  // Maya
  const m = maya, mu = m.userData; K.resetPose(m); seatPose(m, t, 5);
  const lean = t >= TL.l05 && t < TL.l07 ? ease((t - TL.l05) / 0.5) : 0;
  mu.body.rotation.x = 0.5 * lean; mu.headP.rotation.x = 0.35 * lean; mu.headP.rotation.y = 0.12 * lean;
  if (t >= T.ask - 0.3 && t < TL.l06) K.talk(m, t, 0.6);
  if (t >= TL.l07) { mu.arms[1].rotation.set(-1.4, 0, 0.4); }
  K.face(m, t < TL.l05 ? 'neutral' : t < T.nope + 0.1 ? 'happy' : t < TL.l07 ? 'sad' : 'smug');
  // the zipper closes
  zpull.position.set(lerp(-0.62, 0.62, ease((t - 15.15) / 0.7)), 0.5, 0);
  // ruler only for the "two inches" compare
  ruler.visible = t >= T.yep && t < TL.l04;
  pUp.visible = t >= T.now - 0.1 && t < TL.l05 + 2;
}
function animCase(t) {
  const u = ease((t - 15.9) / 0.85);
  flaps[0].position.copy(PC).add(V(0, 11.2, lerp(-12.2, -4.2, u)));
  flaps[1].position.copy(PC).add(V(0, 11.2, lerp(12.2, 4.2, u)));
  caseLight.intensity = lerp(90, 4, u);
}
function animGym(t) {
  const P = principal, pu = P.userData; K.resetPose(P); K.idle(P, t, 7);
  if (t < T.who) { K.talk(P, t, 0.8); tro.visible = false; } else { pu.arms[1].rotation.set(-2.75 + 0.06 * Math.sin(t * 14), 0, 0.15); tro.visible = true; }
  K.face(P, t < T.who ? 'man' : t < T.grow + 0.3 ? 'angry' : 'shock');
  if (t > T.grow + 0.3) K.armsUp(P, t);
  crowd.forEach((k, i) => {
    K.resetPose(k); K.idle(k, t, i * 0.7); const u = k.userData;
    if (t < T.point + i * 0.025) { k.rotation.y = Math.PI; K.face(k, t > T.who ? 'worried' : ['neutral', 'smile', 'neutral', 'sleepy'][i % 4]); }
    else if (t < T.grow + 0.15) { k.rotation.y = Math.PI + clamp(Math.atan2(Math.sin(yawTo(k, ARLO_G) - Math.PI), Math.cos(yawTo(k, ARLO_G) - Math.PI)), -0.9, 0.9); u.arms[1].rotation.set(-1.05 + 0.04 * Math.sin(t * 20 + i), 0, 0.1); u.headP.rotation.x = 0.3; K.face(k, ['angry', 'smug', 'angry', 'shock'][i % 4]); }
    else { const g = ease((t - T.grow) / 1.2); u.headP.rotation.x = lerp(0.3, -0.7, g); u.body.rotation.x = -0.12 * g; K.face(k, 'shock'); if (i % 3 === 0) K.armsUp(k, t + i); k.position.z = G.z + 2.5 + Math.floor(i / 5) * 3.4 + 1.6 * g; }
  });
  lawn.forEach((k, i) => { K.resetPose(k); K.idle(k, t, i); k.userData.headP.rotation.x = -0.75; k.userData.arms[0].rotation.z = -0.5; k.userData.arms[1].rotation.z = 0.5; });
  // roof blow-out
  ROOF.forEach(o => { const d = t - ROOF_T; if (!o.fly || d < 0) { o.m.position.copy(o.p); o.m.rotation.set(0, 0, 0); o.m.visible = true; return; } o.m.position.set(o.p.x + o.v.x * d, o.p.y + o.v.y * d - 16 * d * d, o.p.z + o.v.z * d); o.m.rotation.set(o.w.x * d, o.w.y * d, o.w.z * d); o.m.visible = o.m.position.y > -2; });
  DEBRIS.forEach(o => { const d = t - ROOF_T; o.m.visible = d >= 0 && d < 3; if (!o.m.visible) return; o.m.position.set(ARLO_G.x + o.o.x + o.v.x * d, o.o.y + o.v.y * d - 16 * d * d, ARLO_G.z + o.o.z + o.v.z * d); o.m.rotation.set(o.w.x * d, o.w.y * d, o.w.z * d); if (o.m.position.y < 0.2) o.m.position.y = 0.2; });
}

// ================= shots =================
const S = [];
const shot = (t0, t1, fn, fov = 40) => S.push({ t0, t1, fn, fov });
const P = (a, b, u) => a.clone().lerp(b, u);
const fw = (o, x, y, z) => o.clone().add(V(x, y, z));
// face-relative camera: dist/dy in "body units" (x actor scale), yaw offset around the actor's facing
const FC = (a, f, dist, off = 0, dy = 0, ty = 0) => { const s = a.scale.x, y = a.rotation.y + off; return [f.clone().add(V(Math.sin(y) * dist * s, dy * s, Math.cos(y) * dist * s)), f.clone().add(V(0, ty * s, 0))]; };
// 1-3 hook: tiny Arlo on his desk
shot(0, 1.1, u => FC(arlo, st.aface, lerp(5.2, 3.7, easeOut(u)), 0.3, -0.25), 38);
shot(1.1, 1.9, u => [P(V(D[4].x + 2.5, TOP + 0.3, D[4].z + 2.7), V(D[4].x + 2.2, TOP + 0.35, D[4].z + 2.4), u), V(D[4].x + 0.3, TOP + 0.6, D[4].z + 0.6)], 42);
shot(1.9, TL.l02, u => [P(V(D[4].x + 0.8, TOP + 2.6, D[4].z + 2.4), V(D[4].x + 0.6, TOP + 1.7, D[4].z + 1.8), easeOut(u)), V(D[4].x + 0.4, TOP + 0.1, D[4].z + 0.6)], 40);
// 4-5 worst liar in school
shot(TL.l02, 4.05, u => FC(arlo, st.aface, lerp(6, 5.2, u), 0.3, 0, -0.3), 38);
shot(4.05, TL.l03, u => [P(V(-3, 8.2, -9.5), V(-2.4, 8.0, -9.0), u), V(3, 3, 4.6)], 46);
// 6-9 homework / yep / two inches gone
shot(TL.l03, 5.8, u => FC(teacher, st.tface, lerp(6.5, 5.6, u), -0.3, 0, -0.2), 38);
shot(5.8, T.yep, u => [P(V(-2.6, 7.4, -9.9), V(-2.3, 7.3, -9.4), u), V(3.25, 4.3, 4.2)], 32);
shot(T.yep, T.two, u => FC(arlo, st.aface, lerp(5.4, 4.6, u), 0.25, 0, -0.2), 40);
shot(T.two, TL.l04, u => [P(V(4.2, 4.8, -4.6), V(4.1, 4.7, -3.9), u), V(4.0, 4.2, 4.2)], 40);
// 10-12 lunch money / totally
shot(TL.l04, 8.6, u => FC(dev, st.dface, lerp(6.5, 5.6, u), 0.4, 0, -0.3), 38);
shot(8.6, T.totally, u => [P(V(5.4, 7.2, 11.2), V(5.2, 7.0, 10.7), u), V(3.3, 3.4, 4.8)], 36);
shot(T.totally, T.now, u => [P(V(1.0, 4.6, 7.8), V(1.4, 2.6, 7.0), easeOut(clamp((u - 0.15) * 1.6))), V(3.25, lerp(4.4, 0.5, easeOut(clamp((u - 0.15) * 1.6))), 4.2)], 40);
// 13-14 pencil-sized
shot(T.now, 10.4, u => [P(V(D[4].x + 0.4, TOP + 0.45, D[4].z + 2.6), V(D[4].x + 0.38, TOP + 0.45, D[4].z + 2.2), u), V(D[4].x + 0.38, TOP + 0.42, D[4].z + 1.0)], 38);
shot(10.4, TL.l05, u => FC(arlo, st.aface, lerp(5.5, 4.4, u), 0.6, 0.1), 40);
// 15-19 crush
shot(TL.l05, 12.0, u => [P(V(D[5].x - 0.65, TOP + 0.4, D[5].z - 0.9), V(D[5].x - 0.6, TOP + 0.38, D[5].z - 0.6), u), fw(st.mface, 0, -0.35, 0)], 50);
shot(12.0, TL.l06, u => [P(fw(st.mface, -0.7, -1.3, -3.4), fw(st.mface, -0.55, -1.1, -2.8), u), fw(st.mface, 0, -0.1, 0)], 40);
shot(TL.l06, 13.9, u => FC(arlo, st.aface, lerp(4.6, 3.9, u), 0.25, 0), 40);
shot(13.9, T.nope, u => [P(V(D[5].x - 2.2, TOP + 0.45, D[5].z + 0.75), V(D[5].x - 1.9, TOP + 0.45, D[5].z + 0.8), u), V(D[5].x - 0.55, TOP + 0.5, D[5].z + 0.75)], 44);
shot(T.nope, TL.l07, u => [P(V(D[5].x - 1.0, TOP + 0.3, D[5].z + 1.1), V(D[5].x - 1.5, TOP + 0.7, D[5].z + 1.2), easeOut(clamp(u * 2 - 0.3))), V(D[5].x - 0.55, TOP + 0.12, D[5].z + 0.75)], 44);
// 20-21 pencil case
shot(TL.l07, 15.9, u => [P(fw(pcase.position, -0.3, 1.9, 1.9), fw(pcase.position, -0.1, 1.6, 1.5), u), fw(pcase.position, 0, 0.35, 0)], 48);
shot(15.9, TL.l08, u => [P(fw(PC, 2.6, 4.6, 7.0), fw(PC, 1.6, 4.3, 6.0), u), st.aface.clone()], 50);
// 22-25 principal + whole school
shot(TL.l08, T.whole, u => [P(fw(G, 1, 9.5, 14), fw(G, 0.6, 8.5, 7), u), fw(G, 0, 4.5, -GD / 2 + 3)], 42);
shot(T.whole, 18.6, u => [P(fw(G, -3.5, 6.6, -12), fw(G, -3, 6.4, -11), u), fw(G, 0, 3.2, 5)], 46);
shot(18.6, T.who, u => [P(fw(G, -17, 10.5, 13), fw(G, -16, 10.2, 12.2), u), fw(G, 0, 3, 5)], 42);
shot(T.who, 19.75, u => FC(principal, st.pface, lerp(9.5, 8.2, u), 0.2, 0.2, -0.7), 42);
shot(19.75, TL.l09, u => [P(fw(st.tro, 1.6, -1.8, 3.4), fw(st.tro, 1.3, -1.6, 2.8), u), st.tro.clone()], 44);
// 26-29 everyone points / truth
shot(TL.l09, 21.15, u => [P(fw(ARLO_G, 0.5, 0.45, -2.4), fw(ARLO_G, 0.4, 0.4, -2.0), u), fw(ARLO_G, 0, 3.8, 6)], 62);
shot(21.15, TL.l10, u => [P(fw(G, 1.5, 1.8, -1.2), fw(G, 1.2, 1.7, -0.9), u), fw(G, 0, 4.6, 4)], 48);
shot(TL.l10, 22.4, u => [P(fw(st.aface, 0.08, 0.02, 0.55), fw(st.aface, 0.05, 0.02, 0.42), u), st.aface.clone()], 40);
shot(22.4, T.grow, u => [P(fw(ARLO_G, 0.6, 0.3, 1.5), fw(ARLO_G, 0.4, 0.35, 1.2), u), fw(ARLO_G, 0, 0.45, 0)], 42);
// 30-33 grows through the roof
shot(T.grow, 23.8, u => [fw(ARLO_G, 0.8, lerp(0.6, 2.5, ease(u)), lerp(2.4, 6.5, ease(u))), st.aface.clone()], 46);
shot(23.8, 24.5, u => [P(fw(G, -2, 10.5, -1), fw(G, -1.8, 10.3, -0.6), u), fw(G, -1, 4, 6)], 46);
shot(24.5, ROOF_T, u => [P(fw(G, 15, 2.5, -1), fw(G, 14, 2.4, -1.2), u), st.aface.clone()], 55);
shot(ROOF_T, TL.l12, u => [P(fw(G, 14, 22, 30), fw(G, 13, 22.5, 28), u), fw(ARLO_G, 0, 16, 0)], 46);
// 34-37 follow + loop
shot(TL.l12, 26.5, u => [P(fw(G, -14, 18, GD / 2 + 17), fw(G, -12, 18.5, GD / 2 + 16), u), fw(ARLO_G, 0, 15, 0)], 50);
shot(26.5, 27.3, u => FC(arlo, st.aface, lerp(5.2, 4.4, u), 0.3, -0.4, -0.2), 38);
shot(27.3, 27.95, u => [P(fw(G, 0.1, 2.6, GD / 2 + 1.0), fw(G, 0.1, 2.5, GD / 2 + 1.6), u), fw(G, 0.1, 4.7, GD / 2 + 8)], 56);
shot(27.95, DUR + 1, u => FC(arlo, st.aface, lerp(8, 3.7, easeOut(clamp(u * 1.5))), 0.3, -0.25), 38);

// ================= captions + end card =================
const CAPS = []; const VO = [];
const say = (id, text) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), stt = VOW[id];
  if (stt.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: (id === 'l01' && i === 0) ? 0 : t0 + stt[i], t1: t0 + (i + 1 < ws.length ? stt[i + 1] : stt[i + 1] + 0.12), w })); };
say('l01', 'In this town, every time you lie… you SHRINK,');
say('l02', "and I'm the WORST liar in school.");
say('l03', 'Did you do your homework? Yep. Two inches gone.');
say('l04', "Is that your lunch money? Totally. Now I'm pencil-sized.");
say('l05', 'Then my crush asked… Do you like me?');
say('l06', 'I panicked. I said NOPE.');
say('l07', 'Now I live in her pencil case.');
say('l08', 'Then the principal asked the WHOLE school: Who broke the trophy?');
say('l09', 'Everyone pointed at me,');
say('l10', 'so I told the truth');
say('l11', 'and grew so big I went through the ROOF.');
say('l12', 'Follow, because in this town, every time you lie…');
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
window.renderAt = (t) => {
  animArlo(t); animClass(t); animCase(t); animGym(t);
  scene.updateMatrixWorld(true);
  const fA = (arloIn.visible ? arloIn : arlo).userData.face; fA.getWorldPosition(st.aface);
  teacher.userData.face.getWorldPosition(_v); st.tface = _v.clone();
  dev.userData.face.getWorldPosition(_v); st.dface = _v.clone();
  maya.userData.face.getWorldPosition(st.mface);
  principal.userData.face.getWorldPosition(st.pface); coins.getWorldPosition(st.coin); tro.getWorldPosition(st.tro); st.tro.y += 1.0;
  const sh = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  const u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0));
  const [pos, tgt] = sh.fn(u);
  const lt = t - sh.t0; const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.06 : 0) * bounce);
  const dist = pos.distanceTo(tgt);
  camera.position.copy(pos);
  const wob = Math.min(0.05, dist * 0.012);
  camera.position.x += Math.sin(t * 1.7) * wob; camera.position.y += Math.sin(t * 2.3) * wob;
  let shake = 0;
  for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'shrink' || e.type === 'crash') && d >= 0 && d < 0.35) shake += (0.35 - d) * (e.type === 'crash' ? 2.2 : 0.8); }
  if (t > T.grow && t < ROOF_T) shake += 0.12;
  camera.position.x += Math.sin(t * 90) * shake * 0.05 * dist; camera.position.y += Math.cos(t * 77) * shake * 0.05 * dist;
  camera.near = clamp(dist * 0.02, 0.004, 0.3);
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  const ext = clamp(dist * 1.3, 2.5, 40);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sun.shadow.camera.updateProjectionMatrix();
  K.aimSun(sun, tgt, V(28, 55, 32).multiplyScalar(clamp(ext / 30, 0.15, 1.4)));
  hemi.intensity = (t >= TL.l07 + 0.84 && t < TL.l08) ? lerp(1.35, 0.25, ease((t - 15.9) / 0.85)) : 1.35;
  let fl = lt < 0.06 && sh.t0 > 0 ? 0.18 * (1 - lt / 0.06) : 0;
  for (const e of EVENTS) { const d = t - e.t; if (e.type === 'shrink' && d >= 0 && d < 0.1) fl = Math.max(fl, 0.5 * (1 - d / 0.1)); if (e.type === 'crash' && d >= 0 && d < 0.25) fl = Math.max(fl, 0.95 * (1 - d / 0.25)); if (e.type === 'sparkle' && d >= 0 && d < 0.2) fl = Math.max(fl, 0.35 * (1 - d / 0.2)); }
  flashEl.style.opacity = fl.toFixed(3);
  setCaption(t);
  endEl.style.display = t >= END_T ? 'flex' : 'none';
  if (t >= END_T) { const dt = t - END_T; document.getElementById('e1').style.transform = `scale(${0.4 + 0.6 * elastic(dt / 0.45)})`; const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.25 ? 1 : 0; e2.style.transform = `scale(${0.4 + 0.6 * elastic((dt - 0.25) / 0.4)}) rotate(-3deg)`; }
  renderer.render(scene, camera);
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S.map(s => s.t0); window.DUR = DUR; window.READY = true;

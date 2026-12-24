// ep12 "Dry Snow" — in this town, snow never lands on the DEAD. Christmas Eve. Cole (17) walks home; a dry, smiling man follows.
// Twist: Cole is dry too (fair clue: he never has snow on him and never leaves footprints).
import * as THREE from 'three';
import * as K from '/engine/kit.js';
import * as C from '/engine/cine.js';
const { V, clamp, lerp, ease, easeOut, rng, mat, box, rbox, mesh, canvasTex } = K;
const wrap = document.getElementById('wrap'), capEl = document.getElementById('cap'), flashEl = document.getElementById('flash');
const { renderer, scene, camera, sun, hemi, composer, bokeh, bloom, grade } = C.setup(wrap, { exposure: 1.12, bg: 0x0c1730, fog: 0x14244a, fogNear: 26, fogFar: 105, aperture: 0.001, maxblur: 0.007, bloom: 0.55, bloomThreshold: 1.0, warm: 0, hemiSky: 0x8fb2ff, hemiGround: 0x4a5c8c, hemi: 1.0, sunColor: 0xa9c4ff, sun: 1.3, vignette: 0.42 });
await K.styleCaption(capEl);
const J = async f => (await fetch('/episodes/ep12/voice/' + f)).json();
const TL = await J('timeline.json'), VOW = await J('vow.json');
for (const k in TL) TL[k] = Math.max(0, +(TL[k] - 0.12).toFixed(3)); // voice starts on frame 1
const W_ = (id, i) => TL[id] + VOW[id][i];
const DUR = W_('l52', 2) + 0.06;
const EVENTS = [], VO = [], CAPS = [];
const ev = (type, t, o = {}) => EVENTS.push({ type, t, ...o });

// ================= materials =================
const snowT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e6eefb'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, R = 20 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, R), c = r() > 0.5 ? '255,255,255' : '176,196,232'; gr.addColorStop(0, `rgba(${c},.22)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.4 ? 'rgba(255,255,255,.7)' : 'rgba(150,175,220,.35)'; g.fillRect(r() * w, r() * h, 2, 2); } });
snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping;
const snowM = new THREE.MeshStandardMaterial({ color: 0xa9bbdf, map: snowT, roughness: 0.9, bumpMap: snowT, bumpScale: 1.5 });
const gT = snowT.clone(); gT.repeat.set(40, 40); gT.needsUpdate = true;
const groundM = new THREE.MeshStandardMaterial({ color: 0x9db0d8, map: gT, bumpMap: gT, bumpScale: 3, roughness: 0.92 });
const capM = new THREE.MeshStandardMaterial({ color: 0xd3e0f8, roughness: 0.85, emissive: 0x9db8e8, emissiveIntensity: 0.07 }); // snow on people
const warmWin = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.7, 0.3) });
const ironM = mat('#1b2233', { roughness: 0.5, metalness: 0.5 });
const glow = (c, k = 2) => { const q = new THREE.Color(c); q.multiplyScalar(k); return new THREE.MeshBasicMaterial({ color: q }); };

// ================= the street (runs along z; home at the far end, z = -88) =================
const world = new THREE.Group(); scene.add(world);
{ const g = mesh(new THREE.PlaneGeometry(400, 400), groundM, false); g.rotation.x = -Math.PI / 2; world.add(g); }
for (const s of [-1, 1]) { const sw = rbox(3.6, 0.5, 128, snowM, 0.22); sw.position.set(s * 7.2, 0.05, -20); world.add(sw); } // snowy sidewalks, top y = .3
const GY = x => Math.abs(Math.abs(x) - 7.2) < 1.9 ? 0.3 : 0;
// houses with snow roofs + string lights
const LCOL = ['#ff4b3e', '#ffd23e', '#4bff7a', '#4bb4ff', '#ff6bd0'].map(c => { const q = new THREE.Color(c); q.multiplyScalar(2.2); return q; });
const bulbs = [];
function snowHouse(x, z, yaw, style) {
  const g = K.house(world, x, z, yaw, style, { planter: false });
  const add = [];
  g.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true;
    if (o.material.color && o.material.color.getHex() === 0x9cc4dc) o.material = warmWin;
    if (o.material.flatShading) o.material = snowM;
    if (o.geometry.type === 'ExtrudeGeometry') add.push(o); });
  for (const o of add) { const r = mesh(o.geometry, snowM); r.position.copy(o.position); r.position.y += 0.42; r.scale.set(1.03, 1, 1.03); o.parent.add(r); }
  g.updateMatrixWorld(true);
  for (let i = 0; i <= 26; i++) { const u = i / 26, lx = lerp(-6.9, 6.9, u), ly = 7.35 + 3.6 * (1 - Math.abs(lx) / 6.9) - 0.12 - 0.14 * Math.abs(Math.sin(u * 26 * 0.8)); bulbs.push([g.localToWorld(V(lx, ly, 5.45)), i + style]); }
  return g; }
for (let i = 0; i < 5; i++) snowHouse(18.5, 2 - i * 17, -Math.PI / 2, i);
for (const [i, z] of [[0, 2], [1, -15], [4, -66]]) snowHouse(-18.5, z, Math.PI / 2, i + 2);
function pine(x, z, s = 1, lights = false) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g);
  const tr = mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 8), mat('#4a3423')); tr.position.y = 1; g.add(tr);
  for (let i = 0; i < 4; i++) { const R = 2.6 - i * 0.55, y = 2.2 + i * 1.5; const c = mesh(new THREE.ConeGeometry(R, 2.5, 9), mat(lights ? '#1f5a3a' : '#1d4636', { flatShading: true, roughness: 0.95 })); c.position.y = y; c.rotation.y = i; g.add(c);
    const sn = mesh(new THREE.ConeGeometry(R * 0.86, 1.75, 9), snowM); sn.position.y = y + 0.52; sn.rotation.y = i + 0.35; g.add(sn);
    g.updateMatrixWorld(true); if (lights) for (let k = 0; k < 14 - i * 2; k++) { const a = k / (14 - i * 2) * 6.283 + i; bulbs.push([g.localToWorld(V(Math.sin(a) * R * 0.98, y - 1.15, Math.cos(a) * R * 0.98)), k + i, 1.5]); } }
  if (lights) { const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.32 : 0.8, a = Math.PI / 2 + i * Math.PI / 5; st[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } const m = mesh(new THREE.ExtrudeGeometry(st, { depth: 0.15, bevelEnabled: false }), glow('#ffd45e', 2.2), false); m.position.y = 8.9; g.add(m); }
  return g; }
[[11.5, -6.5], [11.8, -24], [11.4, -41], [12, -58], [-11.6, -6.5], [-12, -24.5], [-11.8, -57], [-12, -75], [13, -76]].forEach(([x, z], i) => pine(x, z, 0.8 + 0.12 * (i % 3)));
pine(-14, 19, 1.35, true); // town Christmas tree
// streetlights
const LAMPS = []; const coneT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const coneM = new THREE.MeshBasicMaterial({ map: coneT, color: 0xffc27a, transparent: true, opacity: 0.065, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const poolT = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,200,130,.75)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const poolM = new THREE.MeshBasicMaterial({ map: poolT, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
const bulbM = glow('#ffc887', 3); const soft = [];
function lamp(x, z) { const s = Math.sign(x), g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const p = mesh(new THREE.CylinderGeometry(0.13, 0.2, 9, 10), ironM); p.position.y = 4.5; g.add(p);
  const arm = box(2.2, 0.16, 0.16, ironM); arm.position.set(-s * 1.0, 8.95, 0); g.add(arm); const hd = rbox(1.2, 0.34, 0.8, ironM, 0.1); hd.position.set(-s * 1.9, 8.9, 0); g.add(hd);
  const sn = rbox(1.25, 0.2, 0.85, snowM, 0.09); sn.position.set(-s * 1.9, 9.14, 0); g.add(sn);
  const b = mesh(new THREE.SphereGeometry(0.3, 12, 8), bulbM, false); b.scale.y = 0.5; b.position.set(-s * 1.9, 8.68, 0); g.add(b);
  const wr = mesh(new THREE.TorusGeometry(0.5, 0.13, 8, 18), mat('#1f6a3c')); wr.position.set(0, 6.4, 0.25); g.add(wr); const bow = rbox(0.42, 0.26, 0.14, mat('#c9282d'), 0.05); bow.position.set(0, 5.95, 0.4); g.add(bow);
  const c = mesh(new THREE.CylinderGeometry(0.35, 3.3, 8.6, 28, 1, true), coneM, false); c.position.set(-s * 1.9, 4.4, 0); g.add(c); const pl = mesh(new THREE.PlaneGeometry(9, 9), poolM, false); pl.rotation.x = -Math.PI / 2; pl.position.set(-s * 1.9, 0.33, 0); g.add(pl); soft.push(c, pl);
  LAMPS.push(V(x - s * 1.9, 8.2, z)); }
for (const z of [6, -12, -30, -48, -66]) { lamp(9.3, z); lamp(-9.3, z - 9); }
const plights = [0, 1].map(() => { const l = new THREE.PointLight(0xffbe78, 120, 26, 1.5); scene.add(l); return l; });

// ---------- diner (left side, z -31..-47) ----------
const DX = -10.2; const diner = new THREE.Group(); world.add(diner);
{ const red = mat('#8e2430', { roughness: 0.5 }), cream = mat('#f0dfc0');
  const bx = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); diner.add(b); return b; };
  bx(0.5, 2.3, 16, DX, 1.15, -39, red); bx(0.5, 2.4, 16, DX, 8.0, -39, red); bx(0.5, 4.6, 2, DX, 4.5, -32, red); bx(0.5, 4.6, 2, DX, 4.5, -46, red); // window opening y 2.3-6.8, z -45..-33
  bx(9, 0.2, 16, DX - 4.6, 0.12, -39, new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(128, 128, (g) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b8403f'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, [5, 8]) }));
  bx(0.4, 9, 16, DX - 9, 4.5, -39, cream); bx(9, 9, 0.4, DX - 4.6, 4.5, -31, cream); bx(9, 9, 0.4, DX - 4.6, 4.5, -47, cream); bx(9.8, 0.4, 16.6, DX - 4.6, 9.2, -39, red); const sr = rbox(10, 0.6, 16.8, snowM, 0.25); sr.position.set(DX - 4.6, 9.6, -39); diner.add(sr);
  bx(0.55, 0.16, 12, DX, 2.35, -39, mat('#d8d8d8', { metalness: 0.7, roughness: 0.3 })); const ss = rbox(0.8, 0.22, 12, snowM, 0.1); ss.position.set(DX + 0.4, 2.5, -39); diner.add(ss);
  for (const z of [-41, -37]) bx(0.3, 4.5, 0.14, DX, 4.5, z, mat('#d8d8d8', { metalness: 0.7, roughness: 0.3 }));
  const sg = mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ transparent: true, color: new THREE.Color(1.9, 1.9, 1.9), map: canvasTex(1024, 256, (g) => { g.font = '700 200px CapFont'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = '#ff5a4a'; g.strokeText("JUNE'S DINER", 512, 200, 980); g.fillStyle = '#fff0d8'; g.fillText("JUNE'S DINER", 512, 200, 980); }) }), false); sg.rotation.y = Math.PI / 2; sg.position.set(DX + 0.3, 8.05, -39); diner.add(sg);
  for (const z of [-42.5, -39, -35.5]) { bx(2.6, 0.18, 1.8, DX - 2.6, 2.7, z, mat('#f4efe4')); bx(0.3, 2.6, 0.3, DX - 2.6, 1.3, z, ironM); const cup = mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 12), mat('#ffffff')); cup.position.set(DX - 2.2, 3.0, z); diner.add(cup); const pd = mesh(new THREE.SphereGeometry(0.4, 14, 8), glow('#ffcf8a', 1.7), false); pd.position.set(DX - 3, 7.3, z); diner.add(pd); }
  for (let i = 0; i < 24; i++) bulbs.push([V(DX + 0.35, 6.75 - 0.12 * Math.abs(Math.sin(i * 0.9)), -33.2 - i * 0.5), i]); }

// ---------- home (end of the street): big window, Mom inside, street behind Cole ----------
const HZ = -88; const homeG = new THREE.Group(); world.add(homeG);
{ const wall = K.house(new THREE.Group(), 0, 0, 0, 3).children[0].material; const tr = mat('#ffffff');
  const bx = (w, h, d, x, y, z, m) => { const b = box(w, h, d, m); b.position.set(x, y, z); homeG.add(b); return b; };
  bx(16, 2.5, 0.5, 0, 1.25, HZ, wall); bx(16, 2.0, 0.5, 0, 8, HZ, wall); bx(4.9, 4.5, 0.5, -5.55, 4.75, HZ, wall); bx(4.9, 4.5, 0.5, 5.55, 4.75, HZ, wall); // opening x -3.1..3.1, y 2.5..7
  for (const x of [-3.1, 3.1]) bx(0.3, 4.9, 0.7, x, 4.75, HZ, tr); for (const y of [2.45, 7.05]) bx(6.5, 0.3, 0.7, 0, y, HZ, tr); 
  const sl = rbox(6.8, 0.26, 0.9, snowM, 0.11); sl.position.set(0, 2.72, HZ + 0.55); homeG.add(sl);
  const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(0, 4.6); sh.lineTo(9, 0); sh.lineTo(-9, 0); const rg = new THREE.ExtrudeGeometry(sh, { depth: 11, bevelEnabled: false }); const gb = mesh(rg, wall); gb.position.set(0, 9, HZ - 10.4); homeG.add(gb); const rs = mesh(rg, snowM); rs.scale.set(1.07, 1.05, 1.02); rs.position.set(0, 9.25, HZ - 10.8); homeG.add(rs);
  for (let i = 0; i <= 34; i++) { const x = lerp(-9.3, 9.3, i / 34); bulbs.push([V(x, 9.15 + 4.75 * (1 - Math.abs(x) / 9.3) - 0.14 * Math.abs(Math.sin(i)), HZ + 0.75), i, 1.3]); }
  const dr = bx(2, 4, 0.3, 6.2, 2, HZ + 0.25, mat('#a8332f')); const wr = mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 20), mat('#1f6a3c')); wr.position.set(6.2, 2.9, HZ + 0.5); homeG.add(wr);
  bx(16, 0.2, 10, 0, 0.1, HZ - 5.2, mat('#8a5a35')); bx(16, 9, 0.4, 0, 4.5, HZ - 10, mat('#c98f5a')); bx(0.4, 9, 10, -8, 4.5, HZ - 5, mat('#c98f5a')); bx(0.4, 9, 10, 8, 4.5, HZ - 5, mat('#c98f5a')); bx(16, 0.3, 10, 0, 9, HZ - 5, mat('#e6cfa8'));
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.ConeGeometry(1.9 - i * 0.45, 2.1, 10), mat('#1f5a3a', { flatShading: true })); c.position.set(-4.6, 2 + i * 1.3, HZ - 7.6); homeG.add(c); for (let k = 0; k < 9; k++) { const a = k * 0.7 + i, R = (1.9 - i * 0.45) * 0.95; bulbs.push([V(-4.6 + Math.sin(a) * R, 1.15 + i * 1.3, HZ - 7.6 + Math.cos(a) * R), k, 1.1]); } }
  // a framed photo of Cole on the wall + an empty stocking: small, for rewatchers
  const ph = mesh(new THREE.PlaneGeometry(1.9, 2.2), new THREE.MeshStandardMaterial({ map: canvasTex(190, 220, (g) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, 190, 220); g.fillStyle = '#cfe0ea'; g.fillRect(14, 14, 162, 192); g.fillStyle = '#d9702a'; g.fillRect(45, 140, 100, 66); g.fillStyle = '#9a6544'; g.fillRect(65, 70, 60, 70); g.fillStyle = '#20140e'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(62 + i * 8.5, 66 - 8 * Math.sin(i / 8 * 3.14), 13, 0, 7); g.fill(); } g.beginPath(); g.arc(82, 100, 4, 0, 7); g.arc(108, 100, 4, 0, 7); g.fill(); g.strokeStyle = '#20140e'; g.lineWidth = 3; g.beginPath(); g.arc(95, 112, 14, 0.3, 2.8); g.stroke(); }) }), false); ph.position.set(4.2, 5.6, HZ - 9.75); homeG.add(ph); }
const inL = new THREE.PointLight(0xffb56a, 0, 16, 1.4); scene.add(inL);

// ---------- graveyard (x = 60): snow on everything except the graves ----------
const GX = 60; { const r = rng(4); for (let i = 0; i < 9; i++) { const x = GX - 7 + (i % 3) * 7, z = -(i / 3 | 0) * 9; const st = rbox(2.6, 3.3, 0.6, mat('#7d879c', { roughness: 0.9 }), 0.25); st.position.set(x, 1.5, z); st.rotation.z = (r() - 0.5) * 0.12; world.add(st); const cr = box(0.24, 1.2, 0.05, mat('#49526a')); cr.position.set(x, 2.0, z + 0.32); world.add(cr); const cb = box(0.8, 0.22, 0.05, mat('#49526a')); cb.position.set(x, 2.25, z + 0.32); world.add(cb);
    const gr = box(3, 0.1, 4.6, new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(128, 128, (g) => { g.fillStyle = '#3d5a2c'; g.fillRect(0, 0, 128, 128); const q = rng(i + 2); for (let k = 0; k < 900; k++) { g.fillStyle = q() > 0.5 ? '#587d3b' : '#2c4420'; g.fillRect(q() * 128, q() * 128, 2, 6); } }) })); gr.position.set(x, 0.03, z + 3); world.add(gr);
    for (const s of [-1, 1]) { const e = rbox(0.5, 0.35, 5.2, snowM, 0.16); e.position.set(x + s * 1.7, 0.1, z + 3); world.add(e); } }
  for (let x = -16; x <= 16; x += 1.1) { const p = box(0.12, 3.4, 0.12, ironM); p.position.set(GX + x, 1.7, -24); world.add(p); } const rl = box(33, 0.14, 0.14, ironM); rl.position.set(GX, 2.9, -24); world.add(rl); const rs = rbox(33, 0.2, 0.3, snowM, 0.09); rs.position.set(GX, 3.05, -24); world.add(rs); for (const [x, z] of [[-13, -28], [-5, -30], [6, -29], [14, -27]]) pine(GX + x, z, 1.2); }

// ---------- the bridge (z = +52): bent bike, police lights ----------
const BZ = 52; const bike = new THREE.Group(); { const teal = mat('#22a7a0', { metalness: 0.4, roughness: 0.35 }), blk = mat('#15171c'); const wheel = (bend) => { const g = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(1.05, 0.11, 8, 30), blk); if (bend) { const p = t.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.42 * Math.sin(p.getX(i) * 2.2)); t.geometry.computeVertexNormals(); } g.add(t); for (let i = 0; i < 6; i++) { const s = box(2.05, 0.03, 0.03, mat('#c9d0da', { metalness: 0.7, roughness: 0.3 })); s.rotation.z = i * Math.PI / 6; g.add(s); } return g; };
  const tube = (a, b, r = 0.09, m = teal) => { const d = b.clone().sub(a), c = mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); bike.add(c); };
  const w1 = wheel(false), w2 = wheel(true); w1.position.set(-1.5, 0, 0); w2.position.set(1.6, 0, 0); bike.add(w1, w2); bike.userData.w = w1;
  tube(V(-1.5, 0, 0), V(-0.4, 0.1, 0)); tube(V(-1.5, 0, 0), V(-0.7, 1.3, 0)); tube(V(-0.4, 0.1, 0), V(-0.75, 1.55, 0)); tube(V(-0.7, 1.3, 0), V(1.1, 1.35, 0)); tube(V(-0.4, 0.1, 0), V(1.1, 1.25, 0)); tube(V(1.6, 0, 0), V(1.0, 1.75, 0)); tube(V(1.0, 1.75, -0.6), V(1.0, 1.75, 0.6), 0.07, blk); const st = rbox(0.75, 0.16, 0.36, blk, 0.07); st.position.set(-0.78, 1.62, 0); bike.add(st);
  bike.position.set(1.2, 0.75, BZ); bike.rotation.set(-0.95, 0.5, 0.12); world.add(bike);
  const iceM = new THREE.MeshStandardMaterial({ color: 0x9fd0f5, roughness: 0.35, metalness: 0.1 }); const ice = mesh(new THREE.CircleGeometry(3.4, 28), iceM, false); ice.rotation.x = -Math.PI / 2; ice.scale.set(1.3, 0.8, 1); ice.position.set(-0.5, 0.02, BZ + 2.4); world.add(ice);
  for (const x of [-7, 7]) for (let i = 0; i < 7; i++) { const p = box(0.4, 3, 0.4, mat('#6d4a34')); p.position.set(x, 1.5, BZ + 6 - i * 4); world.add(p); if (i < 6) for (const y of [1.2, 2.4]) { const q = box(0.22, 0.35, 4, mat('#6d4a34')); q.position.set(x, y, BZ + 4 - i * 4); world.add(q); if (y > 2) { const s = rbox(0.42, 0.24, 4, snowM, 0.1); s.position.set(x, 2.68, BZ + 4 - i * 4); world.add(s); } } }
  // a snowy patrol car, lights flashing, far behind the bike
  const car = new THREE.Group(); const b = rbox(4, 1.5, 7, mat('#20293c', { roughness: 0.3 }), 0.3); b.position.y = 1.3; car.add(b); const cb = rbox(3.5, 1.3, 3.6, mat('#0f141f', { roughness: 0.15 }), 0.35); cb.position.y = 2.5; car.add(cb); const s = rbox(3.6, 0.3, 3.7, snowM, 0.14); s.position.y = 3.2; car.add(s); const hl = glow('#fff2d0', 1.6); for (const x of [-1.3, 1.3]) { const h = mesh(new THREE.SphereGeometry(0.3, 10, 8), hl, false); h.position.set(x, 1.4, 3.45); car.add(h); }
  car.position.set(-2.6, 0, BZ - 13); car.rotation.y = 0.3; world.add(car); bike.userData.sir = [-1, 1].map((q, i) => { const m = mesh(new THREE.BoxGeometry(1, 0.35, 0.5), new THREE.MeshBasicMaterial(), false); m.position.set(q * 0.7, 3.5, 0); car.add(m); return m; }); }
const polL = new THREE.PointLight(0x3060ff, 0, 30, 1.3); polL.position.set(-2.6, 5, BZ - 9); scene.add(polL);

// bulbs (instanced)
const bulbI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial(), bulbs.length); { const m = new THREE.Matrix4(); bulbs.forEach(([p, k, s = 1], i) => { m.makeScale(s, s, s); m.setPosition(p); bulbI.setMatrixAt(i, m); bulbI.setColorAt(i, LCOL[k % 5]); }); } bulbI.frustumCulled = false; scene.add(bulbI);
const moon = mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.25, 1.5), fog: false }), false); moon.position.set(-36, 62, -150); scene.add(moon);
{ const r = rng(8), p = []; for (let i = 0; i < 260; i++) { const a = r() * 6.283, e = 0.12 + r() * 1.1; p.push(Math.sin(a) * Math.cos(e) * 220, Math.sin(e) * 220, Math.cos(a) * Math.cos(e) * 220); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd2ff, size: 2.4, sizeAttenuation: false, fog: false }))); }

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
const face = C.setFace;

// ================= cast =================
const lumps = (g, m, n, seed, sx, sz, y, s = 0.2) => { const r = rng(seed), geo = new THREE.IcosahedronGeometry(1, 1); for (let i = 0; i < n; i++) { const b = mesh(geo, m); b.scale.setScalar(s * (0.7 + 0.7 * r())); b.scale.y *= 0.6; b.position.set((r() - 0.5) * sx, y + (r() - 0.5) * 0.06, (r() - 0.5) * sz); g.add(b); } };
function snowOn(a, seed = 1, o = {}) { const u = a.userData; const top = 0.66 + 0.74 + (o.hy || 0);
  const c = mesh(new THREE.SphereGeometry(0.76, 20, 10, 0, 6.3, 0, 1.55), capM); c.scale.set(1, 0.5, 1); c.position.y = top; u.headP.add(c); lumps(u.headP, capM, 14, seed, 1.25, 1.25, top + 0.05, 0.24);
  u.arms.forEach((ap, i) => { const b = rbox(1.08, 0.3, 1.1, capM, 0.14); b.position.y = 0.2; ap.add(b); lumps(ap, capM, 7, seed + i + 3, 0.9, 0.9, 0.34, 0.2); });
  const s = rbox(1.9, 0.18, 1.06, capM, 0.08); s.position.y = 1.08; u.torso.parent.add(s); s.position.y = 2.06;
  const r = rng(seed + 9), geo = new THREE.IcosahedronGeometry(0.06, 0); for (let i = 0; i < 26; i++) { const f = mesh(geo, capM, false); f.position.set((r() - 0.5) * 1.8, 0.2 + r() * 1.7, 0.52); f.scale.z = 0.5; f.scale.multiplyScalar(0.7 + r()); u.body.add(f); } }
const mk = (o, snow, knit) => { const a = K.makeR6(o); if (knit) C.knitSweater(a, knit, { skin: o.skin || K.SKINS.light, motif: o.motif }); if (snow) snowOn(a, snow, o); scene.add(a); a.traverse(m => { if (m.isMesh && m !== a.userData.face) m.castShadow = true; }); return a; };
const scarf = (a, col) => { const u = a.userData, m = C.knitMat(col, { cw: 24, ch: 20 }); const t = mesh(new THREE.TorusGeometry(0.6, 0.2, 10, 22), m); t.rotation.x = Math.PI / 2; t.position.y = 2.08; t.scale.z = 1.2; u.body.add(t); const e = rbox(0.42, 1.2, 0.16, m, 0.07); e.position.set(0.42, 1.45, 0.62); e.rotation.z = -0.08; u.body.add(e); };
const beanie = (a, col, pom) => { const hp = a.userData.headP, m = C.knitMat(col, { cw: 20, ch: 16 }); const c = mesh(new THREE.SphereGeometry(0.73, 22, 12, 0, 6.3, 0, 1.6), m); c.scale.y = 0.85; c.position.y = 1.0; hp.add(c); const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 24), m); b.position.y = 1.04; hp.add(b); if (pom) { const p = mesh(new THREE.IcosahedronGeometry(0.27, 2), capM); p.position.y = 1.72; hp.add(p); } };
// Cole: always dry
const cSkin = '#a8714c';
const cole = mk({ skin: cSkin, shirt: { type: 'tee', color: '#c9571c' }, pants: { color: '#2f3f63', jeans: true }, shoes: '#f0ede4', hair: { type: 'curly', color: '#2a1a12' }, motif: (g) => { g.fillStyle = '#ffe9c8'; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 118); g.lineTo(x + 16, 96); g.lineTo(x + 32, 118); g.lineTo(x + 16, 140); g.fill(); } g.fillRect(0, 74, 256, 9); g.fillRect(0, 152, 256, 9); } }, 0, '#d9621f');
{ const hp = cole.userData.headP, cm = hp.children.find(c => c.geometry.type === 'IcosahedronGeometry').material, r = rng(12), geo = new THREE.IcosahedronGeometry(0.2, 1); // bigger, fluffier curls
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, e = r() * 1.35, z = Math.cos(e) * Math.cos(a) * 0.66 - 0.05, y = 1.22 + Math.sin(e) * 0.42; const m = mesh(geo, cm); m.position.set(Math.cos(e) * Math.sin(a) * 0.68, y, z); m.scale.setScalar(0.8 + r() * 0.5); hp.add(m); } for (let i = 0; i < 16; i++) { const a = Math.PI + (r() - 0.5) * 2.6, m = mesh(geo, cm); m.position.set(Math.sin(a) * 0.6, 0.55 + r() * 0.6, Math.cos(a) * 0.6); hp.add(m); }
  const hm = mat('#1fb5a8', { roughness: 0.35 }), b = cole.userData.body; const t = mesh(new THREE.TorusGeometry(0.72, 0.09, 8, 24, Math.PI), hm); t.rotation.set(-Math.PI / 2, 0, 0); t.position.set(0, 2.12, 0.05); b.add(t); for (const s of [-1, 1]) { const e = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 18), hm); e.rotation.x = Math.PI / 2; e.position.set(s * 0.6, 2.04, 0.5); b.add(e); const i = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 18), mat('#12303a')); i.rotation.x = Math.PI / 2; i.position.copy(e.position); b.add(i); } }
// the man: tall, pale, long black coat, wide-brim hat, always dry
const paleM = mat('#d5dcea', { roughness: 0.55 });
const man = mk({ skin: '#dbe1ee', shirt: { type: 'blazer', color: '#14151d', tie: '#7d1420', long: true }, pants: { color: '#101118' }, shoes: '#08080c', hair: null }, 0);
{ const u = man.userData, coat = mat('#15161f', { roughness: 0.8 }), ribbon = mat('#7d1420', { roughness: 0.6 }); u.coat = [];
  for (const s of [-1, 1]) { const sk = rbox(1.04, 1.75, 1.14, coat, 0.05); sk.position.set(s * 0.02, -0.72, 0); u.legs[s < 0 ? 0 : 1].add(sk); }
  for (const s of [-1, 1]) { const cl = box(0.5, 0.72, 0.12, coat); cl.position.set(s * 0.55, 2.12, 0.5); cl.rotation.set(-0.2, s * 0.3, s * 0.35); u.body.add(cl); }
  const br = mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.09, 36), coat); br.position.y = 1.3; u.headP.add(br); const cr = mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.85, 30), coat); cr.position.y = 1.72; u.headP.add(cr); const bd = mesh(new THREE.CylinderGeometry(0.715, 0.715, 0.2, 30), ribbon); bd.position.y = 1.44; u.headP.add(bd); u.headP.rotation.order = 'YXZ'; }
const MS = 1.22;
function paleHand() { const g = new THREE.Group(); g.add(rbox(0.72, 0.26, 0.66, paleM, 0.11)); for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.27 + i * 0.18, 0, 0.28); f.rotation.x = 0.35; const a = mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 10), paleM); a.rotation.x = Math.PI / 2; a.position.z = 0.25; f.add(a); const j = new THREE.Group(); j.position.z = 0.52; j.rotation.x = 0.7; f.add(j); const b = mesh(new THREE.CapsuleGeometry(0.075, 0.36, 4, 10), paleM); b.rotation.x = Math.PI / 2; b.position.z = 0.2; j.add(b); g.add(f); } const cf = rbox(0.86, 0.5, 0.7, mat('#15161f'), 0.08); cf.position.z = -0.6; g.add(cf); scene.add(g); return g; }
const hand = paleHand();
// townspeople: all buried in snow
const lady = mk({ skin: K.SKINS.beige, shirt: { type: 'hoodie', color: '#6d2f7a' }, pants: { color: '#2a2440' }, shoes: '#3a2418', hair: { type: 'long', color: '#5c2f1c' } }, 11, '#7a3a8c'); scarf(lady, '#f0c04a'); { const b = rbox(1.1, 1.3, 0.6, mat('#c9282d'), 0.06); b.position.set(0, -2.6, 0.1); lady.userData.arms[1].add(b); const r = box(0.2, 1.32, 0.62, mat('#ffe08a')); r.position.copy(b.position); lady.userData.arms[1].add(r); }
const kidA = mk({ skin: K.SKINS.light, shirt: { type: 'hoodie', color: '#2c7a55' }, pants: { color: '#39405a', jeans: true }, hair: { type: 'short', color: '#b5562a' } }, 21, '#2f8f63'); scarf(kidA, '#e8e2d2');
const kidB = mk({ skin: K.SKINS.dark, shirt: { type: 'hoodie', color: '#c9a227' }, pants: { color: '#27304a' }, hair: { type: 'bun', color: '#171010' } }, 31, '#d9ac2c'); scarf(kidB, '#b83246');
const kidC = mk({ skin: K.SKINS.tan, shirt: { type: 'hoodie', color: '#3a5fb0' }, pants: { color: '#2b2b33' }, hair: { type: 'short', color: '#1c1512' }, hy: 0.25 }, 0, '#3f68c2'); beanie(kidC, '#c43a3a', false); snowOn(kidC, 41, { hy: 0.3 });
const dad = mk({ skin: K.SKINS.beige, shirt: { type: 'plaid', color: '#7a2a2a', color2: '#d9c9a0', long: true }, pants: { color: '#3a3226' }, hair: { type: 'short', color: '#3b2418' } }, 51); scarf(dad, '#2d6a4a');
const girl = mk({ skin: K.SKINS.light, shirt: { type: 'hoodie', color: '#e8578f' }, pants: { color: '#5a3f7a' }, shoes: '#e8e8f0', hair: { type: 'long', color: '#e0b060' }, hy: 0.3 }, 0, '#ee5f98'); beanie(girl, '#f4f0ff', true); scarf(girl, '#7ed0ff'); snowOn(girl, 61, { hy: 0.3 }); const GS = 0.66; const finger = mesh(new THREE.CapsuleGeometry(0.13, 0.5, 4, 10), mat(K.SKINS.light)); finger.position.set(0, -2.1, 0); finger.visible = false; girl.userData.arms[1].add(finger);
const ghost = mk({ skin: '#c3cfe2', shirt: { type: 'blazer', color: '#6f7684', tie: '#39405a', long: true }, pants: { color: '#4a5060' }, shoes: '#2a2d36', hair: { type: 'long', color: '#8f97aa' } }, 0);
const mom = mk({ skin: '#a06a47', shirt: { type: 'tee', color: '#2f7d68' }, pants: { color: '#3b3f52' }, hair: { type: 'bun', color: '#2a1a12' } }, 0, '#2f8a72');
const eat = [mk({ skin: K.SKINS.light, shirt: { type: 'plaid', color: '#33507a', color2: '#e0d8c0', long: true }, hair: { type: 'cap', cap: '#7a2a2a', color: '#6b3d1f' } }, 0), mk({ skin: K.SKINS.brown, shirt: { type: 'hoodie', color: '#5b8a4a' }, hair: { type: 'bun', color: '#1a1210' } }, 0, '#5f9a4e'), mk({ skin: K.SKINS.beige, shirt: { type: 'stripe', color: '#8a3a5a', color2: '#f0e0d0', long: true }, hair: { type: 'long', color: '#c08a3a' } }, 0)];
const ALL = [cole, man, lady, kidA, kidB, kidC, dad, girl, ghost, mom, ...eat];

// footprints (others leave them; Cole and the man never do)
const fpG = new THREE.PlaneGeometry(0.62, 1.1), fpM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, map: canvasTex(64, 112, (g) => { g.filter = 'blur(2px)'; g.fillStyle = 'rgba(52,72,122,.85)'; g.beginPath(); g.roundRect(9, 8, 46, 60, 20); g.fill(); g.beginPath(); g.roundRect(13, 74, 38, 30, 14); g.fill(); }) });
const PR = new THREE.InstancedMesh(fpG, fpM, 80); PR.frustumCulled = false; scene.add(PR);
let prN = 0; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler();
const trail = (x0, z0, x1, z1, step = 1.5, s = 1, w = 0.45) => { const d = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), n = Math.floor(d / step); for (let i = 0; i < n && prN < 80; i++) { const u = i * step / d, sd = i % 2 ? 1 : -1, x = lerp(x0, x1, u) + Math.cos(yaw) * sd * w, z = lerp(z0, z1, u) - Math.sin(yaw) * sd * w; e3.set(-Math.PI / 2, 0, yaw + Math.PI, 'XYZ'); q4.setFromEuler(e3); m4.compose(V(x, GY(x) + 0.025, z), q4, V(s, s, 1)); PR.setMatrixAt(prN++, m4); } };

// ================= snowfall: flakes never touch the dead (they slide around an invisible dome) =================
const NF = 1500, ND = 110; const fSeed = [], fr = rng(77); for (let i = 0; i < NF + ND * 2; i++) fSeed.push([fr(), fr(), fr(), fr()]);
const fPos = new Float32Array((NF + ND * 2) * 3), fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
const flakeT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const flakes = new THREE.Points(fGeo, new THREE.PointsMaterial({ color: 0xf2f6ff, size: 0.15, map: flakeT, transparent: true, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes);
const mod = (a, n) => ((a % n) + n) % n;
function snowfall(t, c, camP, dry, dome, inside) { const BX = 30, BY = 15, BZ_ = 34;
  for (let i = 0; i < NF; i++) { const [a, b, d, e] = fSeed[i]; let x = c.x + mod(a * BX + t * 0.5 + 0.35 * Math.sin(t * 1.3 + e * 20) - c.x, BX) - BX / 2, y = mod(b * BY - t * (1.9 + 1.5 * e), BY), z = c.z + mod(d * BZ_ + 0.35 * Math.cos(t * 1.1 + e * 30) - c.z, BZ_) - BZ_ / 2;
    for (const [px, pz, s] of dry) { const dx = x - px, dz = z - pz, r = Math.hypot(dx, dz) + 1e-3, H = 6.9 * s; if (y < H) { const R = 2.0 * s * Math.sqrt(clamp((H - y) / 2.2)); if (r < R) { const k = (R + 0.15 * r) / r; x = px + dx * k; z = pz + dz * k; } } }
    if (inside && inside(x, y, z)) y = -50; const cd = Math.hypot(x - camP.x, y - camP.y, z - camP.z); if (cd < 1.6) y = -50; fPos.set([x, y, z], i * 3); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < ND; i++) { const j = NF + k * ND + i, D = dome[k]; if (!D) { fPos.set([0, -50, 0], j * 3); continue; } const [a, b, , e] = fSeed[j], [px, pz, s] = D; const u = mod(b + t * (0.28 + 0.1 * e), 1), an = a * 6.283, H = 6.9 * s; let r, y; if (u < 0.3) { y = H + (0.3 - u) * 9; r = 0.25 + 0.5 * e; } else { const v = (u - 0.3) / 0.7; y = H * (1 - v); r = Math.max(0.25 + 0.5 * e, 2.05 * s * Math.sqrt(clamp((H - y) / 2.2))); } const x = px + Math.sin(an) * r, z = pz + Math.cos(an) * r; if (Math.hypot(x - camP.x, y - camP.y, z - camP.z) < 2.6 || (inside && inside(x, y, z))) y = -50; fPos.set([x, y, z], j * 3); }
  fGeo.attributes.position.needsUpdate = true; }

// ================= helpers: placing people + cameras relative to them =================
const put = (a, x, z, yaw, e, s = 1) => { a.visible = true; a.scale.setScalar(s); a.position.set(x, GY(x), z); a.rotation.y = yaw; if (e) face(a, e); return a.userData; };
const putM = (x, z, yaw, e = 'grim') => put(man, x, z, yaw, e, MS);
const HD = a => { a.updateMatrixWorld(true); return a.userData.headP.localToWorld(V(0, 0.66, 0)); };
// point in a character's frame around the head: side (their left = +x), up, front
const at = (a, sx, up, fz) => { const h = HD(a), y = a.rotation.y; return h.add(V(Math.cos(y) * sx + Math.sin(y) * fz, up, -Math.sin(y) * sx + Math.cos(y) * fz)); };
const Lp = (a, b, u) => a.clone().lerp(b, u);
const LOOK = 0.8; // aim below the head so the face sits above the captions
const CU = (a, d0, d1, sx = 0, up = 0.2, look = LOOK, f = easeOut) => u => [at(a, sx, up, lerp(d0, d1, f(u))), at(a, 0, -look, 0)];
const mv = (p0, p1, t0, t1, f = ease) => u => [Lp(p0, p1, f(u)), t1 ? Lp(t0, t1, f(u)) : t0];
const wave = (u, t) => { u.arms[1].rotation.set(0, 0, 2.6 + 0.35 * Math.sin(t * 9)); };
const S_ = []; const shot = (t0, t1, pose, cam, fov, o = {}) => S_.push({ t0, t1, pose, cam, fov, ...o });
const T = id => TL[id]; const PI = Math.PI;

// ================= shots =================
// frame 1: the dry man grinning under the streetlight, a snow-covered little girl terrified in the foreground
const LX = 7.4, LZ = -12;
const hookPose = (t, k) => { const u = putM(LX - 0.1, LZ - 0.4, -0.08); u.headP.rotation.set(0.05, 0, 0.1 + 0.1 * k); u.arms[0].rotation.set(0, 0, -2.45 - 0.3 * Math.sin(t * 11)); const g = put(girl, LX - 1.75, LZ + 3.1, 0.1, 'terror', 0.76); g.headP.rotation.set(-0.16, 0.05 + 0.03 * Math.sin(t * 40), 0); g.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? 0.25 : -0.25)); g.body.position.x = 0.02 * Math.sin(t * 45); return u; };
const hookCam = u => { const k = easeOut(u * 1.3); return [V(LX - 1.25, 4.75, LZ + 10.6 - 1.6 * k), V(LX - 1.1, 5.0 + 0.1 * k, LZ)]; };
shot(0, T('l02'), (t, u) => hookPose(t, easeOut(u * 2)), hookCam, 42, { focus: () => HD(man), ap: 0.0007, dry: [man], hook: 1 });
// everyone else is covered
shot(T('l02'), T('l03'), (t) => { put(kidA, 5.4, 3, 0.1, 'worried'); put(kidB, 7.8, 2.2, -0.05, 'neutral'); put(kidC, 6.5, 0.2, 0, 'worried'); put(lady, 9, -0.6, -0.2, 'neutral'); [kidA, kidB, kidC, lady].forEach((a, i) => K.idle(a, t * 1.6, i)); }, mv(V(4.4, 5.6, 10.6), V(8.2, 5.5, 10.2), V(5.9, 4.7, 2.5), V(7.4, 4.7, 1.5)), 44, { focus: () => HD(kidB) });
// in this town: the street
shot(T('l03'), T('l04'), (t) => { put(dad, -6.8, -9, 0, 'smile'); K.walk(dad.userData && dad, t); put(kidB, 6.6, -20, PI, 'smile'); K.walk(kidB, t); trail(-6.8, -30, -6.8, -9); }, mv(V(0, 9.5, 22), V(0, 7.4, 13), V(0, 6.0, -30)), 58, { focus: () => V(0, 4, -20), ap: 0.0002 });
// snow never lands on the dead: bare graves in a white graveyard, someone dry standing on one
shot(T('l04'), W_('l04', 3), () => { put(ghost, GX, 3.2, 0, 'hollow'); }, mv(V(GX - 1.5, 10.5, 17), V(GX - 0.5, 9.0, 14.5), V(GX, 2.6, -1)), 52, { focus: () => V(GX, 2, 2), ap: 0.0003, dry: [ghost] });
shot(W_('l04', 3), T('l05'), (t) => { const u = put(ghost, GX, 3.2, 0, 'hollow'); u.headP.rotation.set(0.12, 0, 0.16); }, CU(ghost, 8.2, 6.6, 0.8, -0.5, 0.75), 40, { focus: () => HD(ghost), ap: 0.0008, dry: [ghost] });
// if you see somebody dry: snowy people frozen beside a dry one
const row = (t) => { put(kidA, 4.6, -3, 0.25, 'sideR'); const g = put(ghost, 7.2, -3.4, 0, 'hollow'); g.headP.rotation.y = -0.35; put(kidC, 9.8, -3, -0.25, 'side'); };
shot(T('l05'), T('l06'), row, mv(V(6.6, 5.4, 6.6), V(7.0, 5.3, 5.2), V(7.2, 4.1, -3)), 46, { focus: () => HD(ghost), dry: [ghost] });
shot(T('l06'), T('l07'), (t) => { row(t); const u = kidA.userData; face(kidA, 'shut'); u.headP.rotation.y = 0.12 * Math.sin(t * 13); u.body.position.x = 0.02 * Math.sin(t * 40); }, CU(kidA, 6.2, 5.4, 0.3, 0.1), 38, { focus: () => HD(kidA), ap: 0.0009 });
shot(T('l07'), T('l08'), (t) => { row(t); wave(ghost.userData, t); ghost.userData.headP.rotation.set(0.05, 0, 0.3); }, CU(ghost, 6.8, 5.8, -0.4, -0.2), 40, { focus: () => HD(ghost), dry: [ghost], ap: 0.0008 });
shot(T('l08'), T('l09'), (t, u) => { const z = lerp(-6, -2.5, u); put(lady, 5.7, z, 0, 'sideR'); put(kidB, 8.3, z - 1.6, 0, 'side'); put(dad, 7, z - 4.4, 0, 'worried'); [lady, kidB, dad].forEach((a, i) => K.walk(a, t + i * 0.3, 8)); face(lady, 'sideR'); const g = put(ghost, 3.0, -9, 0.4, 'hollow'); }, mv(V(6.4, 3.4, 5.2), V(6.6, 3.8, 7.0), V(6.8, 4.0, -5)), 46, { focus: () => HD(lady), dry: [ghost] });
// it's christmas eve
shot(T('l09'), T('l10'), (t) => { put(kidC, -15.6, 24.5, 0.6, 'happy'); K.armsUp(kidC, t); }, mv(V(-8.2, 3.2, 35), V(-9.4, 4.2, 32), V(-14, 7.2, 19)), 48, { focus: () => V(-14, 7, 20), ap: 0.0003 });
// I'm Cole
shot(T('l10'), T('l11'), (t) => { const u = put(cole, 7, 0, 0, 'calm'); u.headP.rotation.set(0, 0.08, 0.06); u.arms[1].rotation.set(-0.2, 0, 0.1); }, CU(cole, 6.8, 5.7, 0.5, 0.15), 38, { focus: () => HD(cole), ap: 0.0011, fdome: 0 });
// the bike
shot(T('l11'), W_('l11', 5), () => { }, mv(V(5.0, 3.6, BZ + 8.2), V(3.6, 3.6, BZ + 7.4), V(1.0, 1.9, BZ)), 46, { focus: () => V(1.4, 1, BZ), ap: 0.0007, police: 1 });
shot(W_('l11', 5), T('l12'), () => { }, mv(V(-1.8, 1.7, BZ + 8), V(-1.0, 2.2, BZ + 7.4), V(-0.2, 3.0, BZ - 6)), 52, { focus: () => V(0.6, 1, BZ), ap: 0.0004, police: 1 });
// so I'm walking home
shot(T('l12'), T('l13'), (t, u) => { put(cole, 7, lerp(4, 0.5, u), PI, 'neutral'); K.walk(cole, t, 6.5); cole.userData.headP.rotation.x = 0.1; }, (u) => [V(4.2, 4.6, lerp(4, 0.5, u) - 7.6), V(6.9, 3.9, lerp(4, 0.5, u))], 44, { focus: () => HD(cole), ap: 0.0006 });
// there's a man under the streetlight
shot(T('l13'), T('l14'), (t) => { putM(7.4, -12, 0.0); const c = put(cole, 6.3, 1.2, PI); c.headP.rotation.x = -0.05; }, mv(V(8.6, 5.8, 9.4), V(8.3, 5.5, 5.6), V(6.6, 5.2, -12)), 44, { focus: () => HD(man), ap: 0.0003, dry: [man] });
const mStand = (t) => { const u = putM(7.4, -12, 0); u.headP.rotation.set(0.04, 0, 0.05 * Math.sin(t)); return u; };
shot(T('l14'), T('l15'), mStand, u => [V(6.2, lerp(1.5, 3.6, ease(u)), -4.6), V(7.4, lerp(1.6, 4.0, ease(u)), -12)], 42, { focus: () => V(7.4, 3, -11.5), ap: 0.0006, dry: [man] });
shot(T('l15'), T('l16'), mStand, CU(man, 6.4, 4.4, 0, -0.1, 0.55), 38, { focus: () => HD(man), ap: 0.001, dry: [] , noDome: 1 });
shot(T('l16'), T('l17'), (t) => { const u = mStand(t); u.arms[0].rotation.set(-0.5, 0, -0.75); u.arms[1].rotation.set(-0.5, 0, 0.75); }, mv(V(4.6, 9.0, -4.4), V(5.4, 7.6, -4.0), V(7.4, 4.9, -12)), 50, { focus: () => HD(man), ap: 0.0003, dry: [man], bigF: 1 });
shot(T('l17'), T('l18'), (t) => { const u = mStand(t); wave(u, t); u.headP.rotation.z = 0.28; }, CU(man, 9.6, 8.2, 0.6, -0.4, 0.8), 42, { focus: () => HD(man), ap: 0.0007, dry: [man] });
shot(T('l18'), T('l19'), (t, u) => { put(cole, 7, lerp(-3, -5, u), PI, 'down'); K.walk(cole, t, 6.5); cole.userData.headP.rotation.x = 0.28; }, (u) => [V(6.0, 4.3, lerp(-3, -5, u) - 5.8), V(6.95, 4.05, lerp(-3, -5, u))], 40, { focus: () => HD(cole), ap: 0.001 });
// next streetlight: there again
shot(T('l19'), T('l20'), (t) => { putM(7.4, -30, 0); put(cole, 6.2, -16.5, PI); K.walk(cole, t, 6.5); }, mv(V(8.9, 5.7, -8.6), V(8.6, 5.5, -10.4), V(6.5, 5.6, -30)), 42, { focus: () => HD(cole), ap: 0.0003, dry: [man] });
shot(T('l20'), T('l21'), (t) => { const u = putM(7.4, -30, 0); wave(u, t); }, (u) => [V(6.8, 4.6, lerp(-17, -19.4, ease(u))), V(7.3, 4.6, -30)], 38, { focus: () => HD(man), dry: [man], ap: 0.0005 });
shot(T('l21'), T('l22'), (t) => { const u = putM(7.4, -28.5, 0); u.headP.rotation.set(0.15, 0, 0.3); }, CU(man, 5.6, 3.7, 0, -0.1, 0.45, easeOut), 40, { focus: () => HD(man), ap: 0.001, noDome: 1 });
// follow line: Cole walks on, side-eyeing; the man stands behind him
shot(T('l22'), T('l23'), (t, u) => { put(cole, 6.6, lerp(-32, -34.6, u), PI, 'side'); K.walk(cole, t, 8); const m = putM(8.9, lerp(-27.5, -28.8, u), PI); m.headP.rotation.z = 0.1; }, (u) => [V(6.0, 4.8, lerp(-32, -34.6, u) - 6.3), V(6.9, 4.05, lerp(-32, -34.6, u))], 42, { lk: 0.4, focus: () => HD(cole), ap: 0.0006, dry: [man] });
// cross the road
shot(T('l23'), T('l24'), (t, u) => { put(cole, lerp(4.4, -1.2, u), -35, -PI / 2, 'scared'); K.walk(cole, t, 9); putM(7.4, -31, -0.6 - 0.5 * u); }, mv(V(-3.2, 10.8, -24.5), V(-4.6, 9.6, -25), V(3.4, 2.9, -34)), 58, { focus: () => HD(cole), ap: 0.0003, dry: [man] });
shot(T('l24'), T('l25'), (t, u) => { put(cole, lerp(-2.6, -5, u), -35, -PI / 2, 'scared'); K.walk(cole, t, 9); const m = putM(lerp(4.6, 1.6, u), -32.4, -PI / 2); m.headP.rotation.z = 0.12; }, (u) => [V(lerp(-9.2, -10.2, u) + 0, 4.7, -35.6), V(lerp(-2.6, -4.6, u), 4.35, -34.5)], 44, { focus: () => HD(cole), ap: 0.0005, dry: [man], hideG: 1 });
// the lady
shot(T('l25'), T('l26'), (t, u) => { const c = put(cole, -6.4, -22.5, 0.1, 'plead'); c.arms.forEach((a, i) => a.rotation.set(-1.2 + 0.2 * Math.sin(t * 8), 0, i ? 0.25 : -0.25)); put(lady, -8.3, lerp(-14.6, -16.4, u), PI, 'neutral'); K.walk(lady, t, 7); }, (u) => [V(-5.2, 5.4, -10.6), V(-6.8, 4.2, -21)], 44, { focus: () => HD(cole), ap: 0.0004 });
shot(T('l26'), T('l27'), (t, u) => { const c = put(cole, -6.2, -20.5, 0.05 + 1.0 * ease(u * 1.4 - 0.4), 'gasp'); c.headP.rotation.y = 0; const z = lerp(-18.6, -14.4, u); put(lady, -7.9, z, 0, 'neutral'); K.walk(lady, t, 8); trail(-7.9, -30, -7.9, z - 0.3, 1.4); }, mv(V(-5.0, 6.2, -8.2), V(-4.6, 6.6, -8.4), V(-6.9, 3.5, -19)), 48, { focus: () => HD(lady), ap: 0.0003 });
// the diner
const bang = (t, z = -39) => { const c = put(cole, DX + 1.75, z, -PI / 2, 'terror'); const k = Math.abs(Math.sin(t * 11)); c.arms[0].rotation.set(-1.9 - 0.35 * k, 0, 0.1); c.arms[1].rotation.set(-1.9 - 0.35 * (1 - k), 0, -0.1); c.body.rotation.x = 0.05; };
const eaters = (t) => [[-42.5, 0], [-39, 1], [-35.5, 2]].forEach(([z, i]) => { const u = put(eat[i], DX - 5.2, z, PI / 2 - 0.1, i === 1 ? 'read' : 'calm'); K.sit(eat[i]); u.body.position.y = 1.7; u.headP.rotation.x = 0.35 + 0.03 * Math.sin(t * 2 + i); u.arms[1].rotation.set(-1.2, 0, 0.2); u.arms[0].rotation.set(-1.0, 0, 0.1); });
shot(T('l27'), T('l28'), (t) => { bang(t); eaters(t); }, mv(V(-1.5, 5.6, -30.5), V(-3.0, 5.4, -31.6), V(DX + 0.6, 4.8, -39)), 46, { focus: () => HD(cole), ap: 0.0004, din: 1 });
shot(T('l28'), T('l29'), (t) => { bang(t, -40.6); eaters(t); [[0, -42.0, 0.15], [1, -38.4, PI - 0.15]].forEach(([k, z, y]) => { eat[k].position.set(DX - 2.7, -0.55, z); eat[k].rotation.y = y; }); eat[2].visible = false; }, mv(V(DX - 8.6, 5.2, -40.2), V(DX - 8.0, 5.1, -40.2), V(DX + 1.5, 3.9, -40.3)), 54, { focus: () => HD(cole), ap: 0.0004, din: 1 });
// right behind me -> red
shot(T('l29'), T('l30'), (t, u) => { bang(t, -40.6); face(cole, u < 0.45 ? 'scared' : 'side'); const c = cole.userData; c.arms.forEach(a => a.rotation.x = -1.7); c.headP.rotation.y = 0; putM(DX + 4.1, -39.2, -PI / 2); man.userData.headP.rotation.z = 0.2; }, mv(V(DX - 4.4, 5.0, -40.2), V(DX - 3.5, 5.0, -40.1), V(DX + 2.4, 4.75, -39.9)), 40, { focus: () => HD(cole), ap: 0.0006, red: 1, dry: [], din: 1, noDome: 1 });
shot(T('l30'), T('l31'), (t, u) => { const m = putM(-4, -39, -PI / 2); m.headP.rotation.set(0.12, 0, 0.05 + 0.25 * ease(u)); m.headP.position.y = 2; }, CU(man, 5.2, 3.7, 0.15, -0.35, 0.5, ease), 40, { focus: () => HD(man), ap: 0.001, red: 1, noDome: 1 });
shot(T('l31'), T('l32'), (t) => { const c = put(cole, -6.5, -44, 0.5, 'terror'); c.body.position.x = 0.025 * Math.sin(t * 50); c.arms.forEach((a, i) => a.rotation.set(-0.7, 0, i ? 0.5 : -0.5)); }, CU(cole, 5.6, 4.5, 0.2, 0.05, 0.7), 40, { focus: () => HD(cole), ap: 0.001, red: 1 });
// run
shot(T('l32'), T('l33'), (t, u) => { const z = lerp(-46, -53, u); put(cole, 0.4, z, PI, 'terror'); K.run(cole, t, 15); const m = putM(2.3, z + 5.4, PI); m.body.rotation.x = 0.12; m.arms.forEach((a, i) => a.rotation.set(-1.5, 0, i ? -0.15 : 0.15)); }, (u) => [V(-0.6, 3.6, lerp(-46, -53, u) - 6.6), V(0.9, 4.0, lerp(-46, -53, u))], 48, { focus: () => HD(cole), ap: 0.0004, red: 1, dry: [man], shake: 0.09 });
shot(T('l33'), T('l34'), (t, u) => { momP(t); put(cole, 0, lerp(-62, -73, u), PI, 'scared'); K.run(cole, t, 15); }, (u) => [V(2.4, 6.2, lerp(-53, -64.5, u)), V(0, 6.2, HZ)], 50, { homeIn: 1, focus: () => V(0, 5, HZ + 6), ap: 0.0002, shake: 0.05 });
// mom in the window
const momP = (t, e = 'sob', yaw = 0) => { const u = put(mom, 0.9, HZ - 2.4, yaw, e); u.arms.forEach((a, i) => a.rotation.set(-1.05, 0, i ? -0.45 : 0.45)); u.headP.rotation.set(0.12 + 0.03 * Math.sin(t * 9), 0, 0); mom.position.y = 0.25; return u; };
shot(T('l34'), T('l35'), t => momP(t), mv(V(-1.4, 5.5, HZ + 12.5), V(-0.6, 5.3, HZ + 9.4), V(0.3, 4.75, HZ)), 44, { focus: () => HD(mom), ap: 0.0003, home: 1 });
shot(T('l35'), T('l36'), t => momP(t), CU(mom, 6.2, 5.5, 0.2, 0.05), 38, { focus: () => HD(mom), ap: 0.0007, home: 1 });
const pound = (t, e = 'plead') => { const c = put(cole, 1.0, HZ + 1.75, PI, e); const k = Math.abs(Math.sin(t * 10)); c.arms[0].rotation.set(-2.0 - 0.3 * k, 0, 0.12); c.arms[1].rotation.set(-2.0 - 0.3 * (1 - k), 0, -0.12); return c; };
shot(T('l36'), T('l37'), (t) => { pound(t); }, mv(V(0.2, 5.0, HZ - 5.0), V(0.5, 4.95, HZ - 4.2), V(1.0, 4.15, HZ + 1.7)), 42, { focus: () => HD(cole), ap: 0.0005, home: 1 });
shot(T('l37'), T('l38'), (t) => { const u = momP(t, 'empty'); u.headP.rotation.x = 0; u.arms.forEach((a, i) => a.rotation.set(0, 0, i ? 0.06 : -0.06)); const c = pound(t); c.arms.forEach(a => a.rotation.set(-1.7, 0, 0)); cole.position.x = 2.6; }, mv(V(-0.8, 5.2, HZ + 5.6), V(-0.4, 5.1, HZ + 4.2), V(0.85, 4.25, HZ - 2)), 42, { focus: () => HD(mom), ap: 0.0006, home: 1 });
// cold hand
shot(T('l38'), T('l39'), (t, u) => { const c = put(cole, 1.0, HZ + 2.6, 0.1 + 0, 'terror'); cole.rotation.y = PI; c.headP.rotation.set(0, 0, 0); face(cole, u > 0.5 ? 'side' : 'teary'); const k = easeOut((u - 0.22) / 0.3); hand.visible = true; hand.position.copy(at(cole, 1.45, lerp(1.6, -0.18, k), lerp(-2.6, -0.25, k))); hand.rotation.set(0.15, PI, 0); }, mv(V(-0.2, 4.95, HZ - 2.6), V(0, 4.85, HZ - 2.0), V(0.42, 4.25, HZ + 2.6)), 40, { focus: () => HD(cole), ap: 0.0007, home: 1 });
// "I'm not here to hurt you, kid."
const two = (t) => { const c = put(cole, -0.6, HZ + 7, 0.75, 'teary'); const m = putM(2.6, HZ + 7.6, -1.1, 'kind'); m.headP.rotation.x = 0.22; return [c, m]; };
shot(T('l39'), T('l40'), (t, u) => { const m = putM(2.2, HZ + 8, PI - 0.35, 'kind'); m.headP.rotation.set(0.16, 0, 0.06 * Math.sin(t * 1.5)); m.arms[1].rotation.set(-0.5, 0, 0.35); }, CU(man, 6.4, 5.2, 0.3, -0.45, 0.6, ease), 40, { focus: () => HD(man), ap: 0.0009, dry: [], noDome: 1 });
shot(T('l40'), T('l41'), (t, u) => { const [c, m] = two(t); m.arms[0].rotation.set(-1.25 * ease(u * 1.6), 0, -0.1); c.headP.rotation.x = -0.2; }, mv(V(-1.6, 5.2, HZ + 17.5), V(-0.8, 5.2, HZ + 16), V(1.0, 4.4, HZ + 7)), 44, { focus: () => HD(man), ap: 0.0004, dry: [man, cole], homeIn: 1 });
shot(T('l41'), T('l42'), (t) => { const c = put(cole, -0.6, HZ + 7, 0.2, 'plead'); c.arms[1].rotation.set(-1.1, 0, -0.5); c.headP.rotation.z = 0.05 * Math.sin(t * 5); }, CU(cole, 5.9, 5.0, 0.4, 0.2), 38, { focus: () => HD(cole), ap: 0.0009, homeIn: 1 });
shot(T('l42'), T('l43'), (t, u) => { const m = putM(1.9, HZ + 7.2, PI, 'kind'); m.headP.rotation.x = 0.05; const c = put(cole, -1.1, HZ + 6.6, PI - 1.0, 'teary'); m.arms[0].rotation.set(0, 0, -0.1); m.arms[1].rotation.set(1.45 * ease(u * 2 - 0.5), 0, 0.12); }, mv(V(-0.4, 5.3, HZ - 1.6), V(-0.2, 5.3, HZ - 0.8), V(0.5, 4.5, HZ + 7)), 50, { focus: () => HD(man), ap: 0.0003, noDome: 1, dry: [], homeIn: 1 });
// so I look back
shot(T('l43'), T('l44'), (t, u) => { const c = put(cole, -0.4, HZ + 6.6, PI - 2.6 * ease(u * 1.5), 'gasp'); }, u => [V(-1.2, 4.9, HZ + 12.6), V(-0.4, 4.0, HZ + 6.6)], 38, { focus: () => HD(cole), ap: 0.0008 });
// the whole street: pure white, not one footprint
const back = (t) => { put(cole, -1.5, HZ + 9, 0); putM(1.5, HZ + 9.2, 0); };
shot(T('l44'), W_('l45', 2), back, mv(V(0.1, 6.6, HZ + 1.6), V(0, 8.2, HZ + 2.6), V(0, 4.2, -40), V(0, 1.6, -52)), 56, { focus: () => V(0, 2, -60), ap: 0.0001, dry: [man, cole], bright: 1 });
shot(W_('l45', 2), T('l46'), back, mv(V(0, 15.5, HZ + 3.5), V(0, 17.5, HZ + 5), V(0, 0, HZ + 18.5), V(0, 0, HZ + 21)), 54, { focus: () => V(0, 0, HZ + 18), ap: 0.0001, dry: [man, cole], bright: 1 });
shot(T('l46'), T('l47'), back, mv(V(3.6, 4.6, HZ + 18), V(3.0, 4.2, HZ + 17), V(1.6, 1.3, HZ + 9.6)), 40, { focus: () => V(1.5, 0.6, HZ + 9.6), ap: 0.0004, bright: 1, noDome: 1 });
shot(T('l47'), T('l48'), back, mv(V(-3.6, 4.4, HZ + 17), V(-2.8, 3.8, HZ + 15.6), V(-1.5, 1.2, HZ + 9.6)), 38, { focus: () => V(-1.5, 0.6, HZ + 9.6), ap: 0.0004, bright: 1, noDome: 1 });
// sleeves: dry
const sl = (t, e) => { const c = put(cole, 0, -64, 0, e); c.arms[0].rotation.set(-1.35, 0, 0.12 + 0.04 * Math.sin(t * 7)); c.arms[1].rotation.set(-1.35, 0, -0.12 - 0.04 * Math.sin(t * 7)); c.headP.rotation.x = 0.3; return c; };
shot(T('l48'), T('l49'), (t) => sl(t, 'down'), mv(V(1.6, 7.0, -57.4), V(1.0, 6.7, -58), V(0, 4.0, -63.4)), 42, { focus: () => HD(cole), ap: 0.0006, dry: [cole], bright: 1 });
shot(T('l49'), T('l50'), (t) => { const c = sl(t, 'terror'); c.headP.rotation.x = -0.05; }, CU(cole, 8.2, 6.6, 0.2, 0.3, 0.9), 44, { focus: () => HD(cole), ap: 0.0006, dry: [cole], bright: 1, bigF: 1 });
// the little girl across the street
const fam = (t) => { const g = put(girl, 6.4, -20, -0.55, 'gasp', GS); const d = put(dad, 8.3, -20.4, -0.35, 'worried'); trail(8.3, -44, 8.3, -20.8, 1.4); trail(6.4, -44, 6.4, -20.4, 1.0, 0.6, 0.28); return [g, d]; };
shot(T('l50'), T('l51'), (t) => { const [g] = fam(t); K.idle(dad, t); g.headP.rotation.x = -0.1; }, mv(V(-1.0, 6.2, -8.4), V(0.6, 5.6, -9.4), V(7, 3.0, -21)), 46, { focus: () => HD(girl), ap: 0.0003 });
shot(T('l51'), T('l52'), (t, u) => { const [g] = fam(t); g.arms[1].rotation.set(-1.5 * easeOut(u * 3), -0.25, 0); finger.visible = true; }, (u) => [at(girl, -2.3, 0.5, lerp(6.6, 5.6, easeOut(u))), at(girl, 0.35, -0.45, 0.4)], 40, { focus: () => HD(girl), ap: 0.0007 });
// and whispers... = the frame-1 framing, but now Cole stands there too, dry
shot(T('l52'), DUR + 1, (t) => { hookPose(0, 0); const g = girl.userData; const c = put(cole, LX - 0.55, LZ + 1.0, -0.05, 'teary'); man.position.x += 0.95; }, () => hookCam(0), 42, { focus: () => HD(man), ap: 0.0007, dry: [man, cole] });

// ================= sound events =================
for (const s of S_.slice(1)) ev('cut', s.t0);
ev('sting', 0); ev('wind', 0, { d: DUR }); ev('bells', T('l09')); ev('siren', T('l11'), { d: 1.6 }); ev('boom', T('l13') + 0.1); ev('heart', T('l19'), { n: 3 }); ev('boom', T('l20')); ev('sting', T('l21')); ev('crunch', T('l08'), { d: 1.0 }); ev('crunch', T('l26'), { d: 1.1 });
ev('glass', T('l27') + 0.1, { n: 5 }); ev('glass2', T('l28'), { n: 4 }); ev('sting', T('l29')); ev('heart', T('l30'), { n: 7 }); ev('boom', T('l32')); ev('glass', T('l36'), { n: 4 }); ev('sob', T('l35')); ev('boom', T('l38') + 0.5); ev('sting', W_('l45', 2)); ev('boom', T('l47')); ev('boom', T('l49') + 0.2); ev('whisper', T('l52'));

// ================= captions =================
const MANC = '#8fd3ff', COLEC = '#ffb057';
const say = (id, text, col, from = 0) => { const t0 = TL[id]; VO.push({ id, t: t0 }); const ws = text.split(' '), s = VOW[id]; if (s.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: i || id !== 'l01' ? t0 + s[i] : 0, w, col: col && i >= from ? col : null })); };
const TXT = { l01: "The snow isn't touching HIM.", l02: 'Everyone else is covered.', l03: 'In this town,', l04: 'snow never lands on the DEAD.', l05: 'So if you see somebody DRY,', l06: "you don't talk.", l07: "You don't wave.", l08: 'You just keep WALKING.', l09: "It's Christmas Eve.", l10: "I'm Cole.", l11: 'My bike hit some ice by the bridge,', l12: "so I'm walking home.", l13: "And there's a man under the streetlight.", l14: 'Black coat.', l15: 'Big smile.', l16: 'Not ONE snowflake.', l17: 'He waves.', l18: 'I look at the ground.', l19: 'Next streetlight.', l20: "He's there AGAIN.", l21: 'Closer.', l22: 'Follow, so you know who to avoid.', l23: 'I cross the road.', l24: 'He crosses too.', l25: 'I ask a lady for help.', l26: 'She walks right past me.', l27: 'I bang on the diner window.', l28: 'Nobody even looks up.', l29: "Now he's right behind me.", l30: ['And he says, Cole, stop running.', MANC, 3], l31: 'How does he know my NAME?', l32: 'I run faster.', l33: 'I run until I see my house.', l34: "My mom's in the window.", l35: "She's crying.", l36: ["Mom! I'm right HERE!", COLEC, 0], l37: 'She looks straight through me.', l38: 'A cold hand lands on my shoulder.', l39: ["He says, I'm not here to hurt you, kid.", MANC, 2], l40: ["I'm here to walk you home.", MANC, 0], l41: ['I say, I AM home.', COLEC, 2], l42: ['He says, then look behind you.', MANC, 2], l43: 'So I look back.', l44: 'The whole street is white.', l45: 'And there are NO footprints.', l46: 'Not his.', l47: 'Not MINE.', l48: 'I look at my sleeves.', l49: "They're dry.", l50: 'Then a little girl across the street', l51: 'points at me', l52: 'and whispers,' };
for (const [id, v] of Object.entries(TXT)) Array.isArray(v) ? say(id, ...v) : say(id, v);
CAPS.sort((a, b) => a.t0 - b.t0); CAPS.forEach((c, i) => c.t1 = i + 1 < CAPS.length ? Math.min(CAPS[i + 1].t0, c.t0 + 1.1) : DUR);
const hookEl = document.createElement('div'); hookEl.innerHTML = "DON'T<br>WAVE BACK"; hookEl.style.cssText = 'position:absolute;left:0;right:0;top:70px;text-align:center;font-family:CapFont,sans-serif;font-weight:700;font-size:142px;line-height:1;color:#fff;-webkit-text-stroke:28px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.85)'; wrap.appendChild(hookEl);
function setCaption(t) { const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) { capEl.textContent = ''; return; } K.popCaption(capEl, c.w, t < 0.05 ? 1 : t - c.t0); C.speakerColor(capEl, c.col); capEl.style.fontSize = c.w.length > 10 ? '104px' : '122px'; }

// keep see-through things out of the focus-depth pass
{ const orig = bokeh.render.bind(bokeh); bokeh.render = (...a) => { const h = [flakes, PR, ...soft].map(o => [o, o.visible]); h.forEach(([o]) => o.visible = false); orig(...a); h.forEach(([o, v]) => o.visible = v); }; }

// ================= render =================
const key = new THREE.PointLight(0xffe2c4, 0, 22, 1.4); scene.add(key); const redL = new THREE.PointLight(0xff2020, 0, 30, 1.2); scene.add(redL);
window.renderAt = (t) => {
  const sh = S_.find(s => t >= s.t0 && t < s.t1) || S_[S_.length - 1], u = clamp((t - sh.t0) / (Math.min(sh.t1, DUR) - sh.t0)), lt = t - sh.t0;
  for (const a of ALL) { K.resetPose(a); a.visible = false; } hand.visible = false; finger.visible = false; prN = 0;
  sh.pose(t, u); PR.count = prN; PR.instanceMatrix.needsUpdate = true; PR.visible = prN > 0;
  const [pos, tgt] = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(pos); camera.position.x += Math.sin(t * 1.3) * 0.03; camera.position.y += Math.sin(t * 1.9) * 0.025;
  let k = sh.shake || 0; for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'sting' || e.type === 'boom') && d >= 0 && d < 0.3) k += (0.3 - d) * 0.25; }
  camera.position.x += Math.sin(t * 47) * k; camera.position.y += Math.cos(t * 41) * k; camera.updateProjectionMatrix(); camera.lookAt(tgt); camera.updateMatrixWorld();
  const fp = sh.focus(); C.focusOn(bokeh, camera, fp, sh.ap ?? 0.0005);
  const red = sh.red ? 1 : 0, home = sh.home || 0;
  // lamp lights: the two streetlights nearest to what we look at
  const ls = LAMPS.slice().sort((a, b) => a.distanceTo(fp) - b.distanceTo(fp)); plights.forEach((l, i) => { l.position.copy(ls[i]); l.intensity = (red ? 22 : 62) * (sh.lk ?? 1); });
  sun.intensity = red ? 0.5 : sh.bright ? 1.9 : 1.35; hemi.intensity = red ? 0.55 : sh.bright ? 1.35 : 1.0;
  key.position.copy(pos).add(V(0.8, 1.2, 0)); const kd = pos.distanceTo(fp); key.intensity = (red ? 6 : home ? 9 : 13) * clamp(kd / 6, 0.6, 1.5); key.color.set(red ? 0xff8a70 : 0xffe2c4);
  redL.position.copy(fp).add(V(1.5, 4, 1)); redL.intensity = red ? 34 : 0;
  inL.position.set(home || sh.homeIn ? 0 : DX - 3, 7, home || sh.homeIn ? HZ - 3 : -39); inL.intensity = home || sh.homeIn ? 38 : sh.din ? (red ? 16 : 42) : 34;
  const f = Math.sin(t * 16) > 0; polL.intensity = sh.police ? 85 : 0; polL.color.set(f ? 0x2f66ff : 0xff2a3a); bike.userData.sir.forEach((m, i) => m.material.color.set((i === 0) === f ? (i ? 0xff2020 : 0x3070ff) : 0x141822).multiplyScalar((i === 0) === f ? 3.5 : 1)); bike.userData.w.rotation.z = t * 2.2;
  grade.uniforms.uRed.value = red ? 0.42 : 0; grade.uniforms.uTime.value = t; grade.uniforms.uWarm.value = 0.02; bloom.strength = red ? 0.3 : 0.34;
  scene.fog.color.set(red ? 0x3a0d18 : 0x14244a); scene.background.set(red ? 0x1c0610 : 0x0c1730);
  K.aimSun(sun, fp, V(-16, 34, 20));
  const DRY = ALL.filter(a => a.visible && (a === man || a === cole || a === ghost)).map(a => [a.position.x, a.position.z, a.scale.x]);
  const inside = (x, y, z) => (x < DX && x > DX - 9 && z > -47 && z < -31 && y < 9.4) || (Math.abs(x) < 8 && z < HZ && z > HZ - 10 && y < 9);
  snowfall(t, V(lerp(pos.x, fp.x, 0.6), 0, lerp(pos.z, fp.z, 0.6)), pos, DRY, (sh.noDome ? [] : sh.dry || []).map(a => [a.position.x, a.position.z, a.scale.x]), inside);
  flakes.material.size = sh.bigF ? 0.2 : 0.15;
  flashEl.style.opacity = (lt < 0.05 && sh.t0 > 0 ? 0.08 * (1 - lt / 0.05) : 0).toFixed(3);
  setCaption(t); hookEl.style.display = t < T('l02') + 0.35 ? 'block' : 'none'; hookEl.style.transform = `scale(${1 + 0.05 * Math.exp(-t * 6) * Math.cos(t * 26)}) rotate(-2deg)`;
  composer.render();
};
window.EVENTS = EVENTS; window.VO = VO; window.SHOTS = S_.map(s => s.t0); window.DUR = DUR; window.READY = true;

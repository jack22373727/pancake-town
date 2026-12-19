// ep03 — "In this town, if you sneeze, you TELEPORT." (Sneezy Zoe, Field Day race, coach on the moon)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

await document.fonts.load('100px Lucky');
const W = 1080, H = 1920, DUR = 39.8, END_T = 38.05;
const wrap = document.getElementById('wrap');
const capEl = document.getElementById('cap');
const flashEl = document.getElementById('flash');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
wrap.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, W / H, 0.2, 6000);

// ---------- utils ----------
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(3303);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
const elastic = u => { u = clamp(u); return u === 0 ? 0 : u === 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI / 3)) + 1; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mats = {};
function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o }); return mats[k]; }
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function mesh(geo, m, shadow = true) { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; return o; }
function rbox(w, h, d, color, r = 0.18) { return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), typeof color === 'object' ? color : mat(color)); }
const decalMat = (draw) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(256, 256, draw) });
const signMat = (w, h, draw) => new THREE.MeshStandardMaterial({ map: canvasTex(w, h, draw), roughness: 0.7 });

// ---------- sky + lights ----------
scene.background = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4fb4ff'); gr.addColorStop(0.55, '#a8dcff'); gr.addColorStop(1, '#fff0d8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.add(new THREE.HemisphereLight(0xe6f4ff, 0xffe6cc, 1.9));
const sun = new THREE.DirectionalLight(0xfff6e8, 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);

// ---------- ground ----------
const grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9fe08f'; g.fillRect(0, 0, w, h); const rr = rng(5); for (let i = 0; i < 500; i++) { g.fillStyle = rr() > 0.5 ? '#94d884' : '#aae898'; g.fillRect(rr() * w, rr() * h, 3, 6); } }, [220, 220]);
const ground = mesh(new THREE.CircleGeometry(1500, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 }), false);
ground.rotation.x = -Math.PI / 2; ground.position.z = 100; scene.add(ground);

// ---------- STREET (z=0 road along x) ----------
const STREET = new THREE.Group(); scene.add(STREET);
{
  const roadTex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#6d7184'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe27a'; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 36, 6); }, [16, 1]);
  const road = mesh(new THREE.PlaneGeometry(240, 10), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 }), false);
  road.rotation.x = -Math.PI / 2; road.position.y = 0.02; STREET.add(road);
  for (const sz of [-1, 1]) {
    const sw = rbox(240, 0.3, 3.2, 0xe4e1ea, 0.05); sw.position.set(0, 0.15, sz * 6.6); STREET.add(sw);
    const curb = rbox(240, 0.34, 0.3, 0xffffff, 0.05); curb.position.set(0, 0.17, sz * 5.05); STREET.add(curb);
    for (let x = -118; x < 120; x += 4) { const ln = mesh(new THREE.BoxGeometry(0.06, 0.02, 3.2), mat(0xc9c6d2), false); ln.position.set(x, 0.31, sz * 6.6); STREET.add(ln); }
  }
}
const HOUSE_COLS = [[0xffc4d6, 0xff6f91], [0xbdf2d5, 0x3fbf8f], [0xd9c9ff, 0x8f6ae8], [0xffe0b3, 0xff9a4d], [0xc4e6ff, 0x4f9ee8], [0xfff3a6, 0xffc93c], [0xffd1f0, 0xe55fb4], [0xc9f7f2, 0x2fb5a8]];
function windowMesh() {
  const g = new THREE.Group(); g.add(rbox(1.5, 1.5, 0.2, 0xffffff, 0.08));
  g.add(mesh(new THREE.BoxGeometry(1.2, 1.2, 0.25), mat(0x8fd6ff, { roughness: 0.1, emissive: 0x2a6f99, emissiveIntensity: 0.2 })));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.1, 0.3), mat(0xffffff))); g.add(mesh(new THREE.BoxGeometry(0.1, 1.2, 0.3), mat(0xffffff)));
  return g;
}
function house(i, x, z, yaw, parent, scale = 1) {
  const [wc, rc] = HOUSE_COLS[i % HOUSE_COLS.length];
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = yaw; h.scale.setScalar(scale);
  const hh = 6 + (i % 3) * 1.2;
  const body = rbox(9, hh, 7, wc, 0.3); body.position.y = hh / 2; h.add(body);
  const roof = mesh(new THREE.ConeGeometry(7.2, 3.8, 4), mat(rc)); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; roof.position.y = hh + 1.9; h.add(roof);
  const chim = rbox(0.9, 2, 0.9, 0xffffff, 0.1); chim.position.set(2.2, hh + 2.4, -1); h.add(chim);
  const door = rbox(1.8, 3.2, 0.25, rc, 0.1); door.position.set(0, 1.6, 3.55); h.add(door);
  const knob = mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xffd54a)); knob.position.set(0.6, 1.6, 3.72); h.add(knob);
  for (const sx of [-2.8, 2.8]) { const w = windowMesh(); w.position.set(sx, hh - 2.4, 3.55); h.add(w); }
  const step = rbox(2.6, 0.3, 1.2, 0xffffff, 0.1); step.position.set(0, 0.15, 4.0); h.add(step);
  for (const sx of [-2.8, 2.8]) { const fb = rbox(1.7, 0.4, 0.5, 0xffffff, 0.1); fb.position.set(sx, hh - 3.35, 3.8); h.add(fb); for (let k = 0; k < 4; k++) { const f = mesh(new THREE.SphereGeometry(0.2, 8, 6), mat([0xff5fa2, 0xffd23f, 0xff8c42, 0xb46bff][k])); f.position.set(sx - 0.6 + k * 0.4, hh - 3.05, 3.85); h.add(f); } }
  // fence + path
  const path = mesh(new THREE.PlaneGeometry(2, 5.6), mat(0xf3e6d6), false); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.03, 7.2); h.add(path);
  for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const p = rbox(0.3, 1.3, 0.3, 0xffffff, 0.08); p.position.set(sx * (1.6 + k * 0.85), 0.65, 9.6); h.add(p); const rl = rbox(3.8, 0.2, 0.15, 0xffffff, 0.05); rl.position.set(sx * 3.3, 0.95, 9.6); if (k === 0) h.add(rl); }
  parent.add(h); return h;
}
function tree(x, z, parent, k = 0, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s);
  const trunk = mesh(new THREE.CylinderGeometry(0.4, 0.55, 3, 10), mat(0xb5835a)); trunk.position.y = 1.5; t.add(trunk);
  const cs = 2.3 + (k % 3) * 0.4;
  const can = mesh(new THREE.SphereGeometry(cs, 20, 16), mat([0x7fdc8a, 0x5fcf9a, 0x9be07a, 0xffb3d1][k % 4])); can.position.y = 3 + cs * 0.8; t.add(can);
  const c2 = mesh(new THREE.SphereGeometry(cs * 0.7, 16, 12), mat([0x7fdc8a, 0x5fcf9a, 0x9be07a, 0xffb3d1][k % 4])); c2.position.set(cs * 0.6, 3 + cs * 0.5, 0.3); t.add(c2);
  parent.add(t); return t;
}
for (let i = 0; i < 9; i++) { const x = -64 + i * 16; house(i, x, -19, 0, STREET); house(i + 3, x + 8, 19, Math.PI, STREET); if (i < 8) { tree(x + 8, -13.5, STREET, i); tree(x + 16, 13.5, STREET, i + 1); } }
for (let i = 0; i < 8; i++) { const lp = new THREE.Group(); lp.position.set(-56 + i * 16, 0.3, i % 2 ? 7.6 : -7.6); const p = mesh(new THREE.CylinderGeometry(0.15, 0.2, 5.5, 8), mat(0x6e7bd9)); p.position.y = 2.75; lp.add(p); const l = mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(0xfff3b0, { emissive: 0xffe48a, emissiveIntensity: 0.5 })); l.position.y = 5.7; lp.add(l); STREET.add(lp); }
// mailbox by Zoe's house
{ const mb = new THREE.Group(); mb.position.set(3.2, 0.3, -7.9); const p = rbox(0.25, 1.6, 0.25, 0xffffff, 0.05); p.position.y = 0.8; mb.add(p); const b = rbox(0.8, 0.7, 1.3, 0x4f9ee8, 0.3); b.position.y = 1.9; mb.add(b); const fl = rbox(0.08, 0.6, 0.25, 0xff4d5e, 0.03); fl.position.set(0.45, 2.2, 0.2); mb.add(fl); STREET.add(mb); }
// hot dog cart
const HD = V(-20, 0.3, -7.8);
{
  const c = new THREE.Group(); c.position.copy(HD);
  const box = rbox(4.2, 2.2, 2.0, 0xff4d5e, 0.25); box.position.y = 1.6; c.add(box);
  const top = rbox(4.4, 0.25, 2.2, 0xffffff, 0.08); top.position.y = 2.8; c.add(top);
  const lab = mesh(new THREE.PlaneGeometry(3.6, 1.1), signMat(512, 160, (g, w, h) => { g.fillStyle = '#fff3c7'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.fillStyle = '#d8462a'; g.font = '110px Lucky'; g.textAlign = 'center'; g.fillText('HOT DOGS', w / 2, 125); }), false); lab.position.set(0, 1.6, 1.02); c.add(lab);
  for (const sx of [-1.4, 1.4]) { const wh = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 18), mat(0x333344)); wh.rotation.x = Math.PI / 2; wh.position.set(sx, 0.55, 1.05); c.add(wh); }
  const pole = mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 8), mat(0xdddddd)); pole.position.set(0, 4.2, 0); c.add(pole);
  const ut = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ffb03a'; g.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  const um = mesh(new THREE.ConeGeometry(3.4, 1.3, 32, 1, true), new THREE.MeshStandardMaterial({ map: ut, side: THREE.DoubleSide })); um.position.y = 6.0; c.add(um);
  for (let k = 0; k < 3; k++) { const dog = new THREE.Group(); const bun = rbox(0.9, 0.3, 0.4, 0xe9b46a, 0.14); dog.add(bun); const sg = rbox(1.1, 0.2, 0.2, 0xd8462a, 0.1); sg.position.y = 0.15; dog.add(sg); dog.position.set(-1 + k, 2.98, 0.2); c.add(dog); }
  STREET.add(c);
}
// bus stop
const BSTOP = V(24, 0.3, 7.6);
{
  const s = new THREE.Group(); s.position.copy(BSTOP);
  const p = mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 8), mat(0x888899)); p.position.set(-5, 2.5, 0.8); s.add(p);
  const sign = mesh(new THREE.CylinderGeometry(1, 1, 0.12, 24), [mat(0xffffff), signMat(256, 256, (g, w, h) => { g.fillStyle = '#2f7dff'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '90px Lucky'; g.textAlign = 'center'; g.fillText('BUS', 128, 150); }), mat(0xffffff)]);
  sign.rotation.x = Math.PI / 2; sign.position.set(-5, 5.3, 0.8); s.add(sign);
  const bench = rbox(4, 0.3, 1, 0x3fbf8f, 0.1); bench.position.set(2, 1.1, 1.6); s.add(bench);
  STREET.add(s);
}
// bus
const BUS = new THREE.Group(); scene.add(BUS);
const BUS_Z = 2.4, BUS_ROOF = 5.5;
{
  const yel = mat(0xffc21a, { roughness: 0.45 });
  const body = rbox(15, 4.4, 4.6, yel, 0.6); body.position.y = 3.3; BUS.add(body);
  const hood = rbox(2.6, 2.4, 4.4, yel, 0.5); hood.position.set(8.4, 2.3, 0); BUS.add(hood);
  const strip = rbox(15.1, 0.25, 4.7, 0x222222, 0.1); strip.position.y = 2.6; BUS.add(strip);
  const wm = mat(0x9fdcff, { roughness: 0.1, emissive: 0x2a6f99, emissiveIntensity: 0.2 });
  for (let k = 0; k < 6; k++) for (const sz of [-1, 1]) { const w = rbox(1.7, 1.3, 0.1, wm, 0.1); w.position.set(-6 + k * 2.2, 4.4, sz * 2.32); BUS.add(w); }
  const ws = rbox(0.1, 1.5, 3.8, wm, 0.1); ws.position.set(7.52, 4.4, 0); BUS.add(ws);
  const lab = signMat(512, 96, (g, w, h) => { g.fillStyle = '#ffc21a'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '80px Lucky'; g.textAlign = 'center'; g.fillText('SCHOOL BUS', w / 2, 80); });
  for (const sz of [-1, 1]) { const l = mesh(new THREE.PlaneGeometry(7, 1.3), lab, false); l.position.set(-1, 3.1, sz * 2.33); if (sz < 0) l.rotation.y = Math.PI; BUS.add(l); }
  for (const x of [-4.8, 5.8]) for (const sz of [-1, 1]) { const wh = mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.7, 20), mat(0x2a2a33)); wh.rotation.x = Math.PI / 2; wh.position.set(x, 1.05, sz * 2.2); BUS.add(wh); const hub = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.75, 12), mat(0xdddddd)); hub.rotation.x = Math.PI / 2; hub.position.copy(wh.position); BUS.add(hub); }
  for (const sz of [-1, 1]) { const hl = mesh(new THREE.SphereGeometry(0.35, 12, 10), mat(0xfff6c0, { emissive: 0xffe27a, emissiveIntensity: 0.8 })); hl.position.set(9.72, 2.6, sz * 1.5); BUS.add(hl); }
  const stop = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 8), mat(0xff3b3b)); stop.rotation.x = Math.PI / 2; stop.position.set(3.2, 3.4, 2.75); BUS.add(stop);
}
const busX = t => t < 7.6 ? -60 : t < 9.3 ? lerp(-36, 24, easeOut((t - 7.6) / 1.7)) : 24;

// ---------- MAYOR'S POOL (behind the houses) ----------
const PL = V(0, 0, -130);
const POOL = new THREE.Group(); POOL.position.copy(PL); scene.add(POOL);
const WATER_Y = 0.35;
{
  const rip = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#39c6ff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 5; const rr = rng(9); for (let i = 0; i < 26; i++) { const x = rr() * w, y = rr() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 14, y - 8, x + 26, y + 8, x + 40, y); g.stroke(); } }, [3, 2]);
  const water = mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshStandardMaterial({ map: rip, roughness: 0.1, emissive: 0x0a5f8a, emissiveIntensity: 0.25 }), false);
  water.rotation.x = -Math.PI / 2; water.position.y = WATER_Y; POOL.add(water);
  const deckM = mat(0xfaf4ea);
  for (const [w, d, x, z] of [[20, 2.5, 0, 5.75], [20, 2.5, 0, -5.75], [2, 9, 9, 0], [2, 9, -9, 0]]) { const b = rbox(w, 0.6, d, deckM, 0.15); b.position.set(x, 0.3, z); POOL.add(b); }
  const tiles = rbox(20.2, 0.2, 13.2, 0x5fb7e8, 0.05); tiles.position.y = 0.05; POOL.add(tiles);
  // ladder
  for (const sx of [-0.5, 0.5]) { const r = mesh(new THREE.TorusGeometry(0.6, 0.08, 8, 16, Math.PI), mat(0xdddddd, { metalness: 0.6, roughness: 0.2 })); r.position.set(6 + sx, 0.9, 4.5); r.rotation.y = Math.PI / 2; POOL.add(r); }
  // loungers + umbrella
  for (const x of [-5, -1]) { const l = rbox(2, 0.4, 4.2, 0xffffff, 0.15); l.position.set(x, 0.9, 8.6); POOL.add(l); const bk = rbox(2, 0.4, 1.8, 0xff8fb1, 0.15); bk.position.set(x, 1.5, 10.4); bk.rotation.x = -0.7; POOL.add(bk); }
  // mansion
  const m = new THREE.Group(); m.position.set(0, 0, -16);
  const b = rbox(30, 11, 9, 0xffffff, 0.3); b.position.y = 5.5; m.add(b);
  const roof = rbox(32, 1.2, 10, 0xd8462a, 0.3); roof.position.y = 11.5; m.add(roof);
  const ped = mesh(new THREE.ConeGeometry(9, 4, 3), mat(0xd8462a)); ped.rotation.set(0, Math.PI / 2, 0); ped.scale.set(0.5, 1, 1.2); ped.position.set(0, 13.6, 4); m.add(ped);
  for (let k = 0; k < 6; k++) { const c = mesh(new THREE.CylinderGeometry(0.5, 0.55, 10, 14), mat(0xf4ecd8)); c.position.set(-7.5 + k * 3, 5.3, 5.3); m.add(c); }
  for (let k = 0; k < 8; k++) { const w = windowMesh(); w.position.set(-12 + k * (24 / 7), 7.8, 4.55); m.add(w); }
  const dr = rbox(3, 5, 0.3, 0x8f6ae8, 0.1); dr.position.set(0, 2.5, 4.6); m.add(dr);
  const sg = mesh(new THREE.PlaneGeometry(8, 1.6), signMat(512, 100, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a3a00'; g.font = '84px Lucky'; g.textAlign = 'center'; g.fillText("MAYOR'S HOUSE", w / 2, 84); }), false); sg.position.set(0, 10.1, 4.6); m.add(sg);
  POOL.add(m);
  // hedges
  for (const [w, x, z] of [[40, 0, 14], [1, -20, 0], [1, 20, 0]]) { const hd = rbox(w === 1 ? 2 : w, 2.4, w === 1 ? 28 : 2, 0x4fbf6f, 0.6); hd.position.set(x, 1.2, z); POOL.add(hd); }
  for (let k = 0; k < 5; k++) tree(-24 + k * 12, -26, POOL, k, 1.2);
}
// flamingo floatie (moves on the water)
const FLOAT = new THREE.Group(); scene.add(FLOAT);
{
  const pink = mat(0xff8fc8, { roughness: 0.3 });
  const ring = mesh(new THREE.TorusGeometry(1.7, 0.75, 14, 28), pink); ring.rotation.x = Math.PI / 2; FLOAT.add(ring);
  const neck = mesh(new THREE.CylinderGeometry(0.35, 0.45, 3, 12), pink); neck.position.set(0, 1.4, -1.8); neck.rotation.x = -0.25; FLOAT.add(neck);
  const head = mesh(new THREE.SphereGeometry(0.7, 14, 12), pink); head.position.set(0, 3.0, -1.5); FLOAT.add(head);
  const beak = mesh(new THREE.ConeGeometry(0.3, 0.9, 10), mat(0x222222)); beak.rotation.x = Math.PI / 2; beak.position.set(0, 2.8, -0.75); FLOAT.add(beak);
  for (const sx of [-0.35, 0.35]) { const e = mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0x111111)); e.position.set(sx, 3.2, -0.95); FLOAT.add(e); }
}

// ---------- FIELD DAY (school field) ----------
const FD = V(0, 0, 300);
const LANES = [295.5, 298.5, 301.5, 304.5];
const START_X = -30, FIN_X = 30;
const FIELD = new THREE.Group(); scene.add(FIELD);
{
  const trackTex = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#e8644a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let k = 0; k <= 4; k++) g.fillRect(0, 4 + k * (h - 8) / 4 - 2, w, 4); });
  const tr = mesh(new THREE.PlaneGeometry(100, 13), new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.9 }), false); tr.rotation.x = -Math.PI / 2; tr.position.set(0, 0.03, 300); FIELD.add(tr);
  const st = mesh(new THREE.PlaneGeometry(0.6, 12.4), mat(0xffffff), false); st.rotation.x = -Math.PI / 2; st.position.set(START_X, 0.05, 300); FIELD.add(st);
  const chk = canvasTex(64, 512, (g, w, h) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 32, y * 32, 32, 32); } });
  const fn = mesh(new THREE.PlaneGeometry(1.4, 12.4), new THREE.MeshStandardMaterial({ map: chk }), false); fn.rotation.x = -Math.PI / 2; fn.position.set(FIN_X, 0.05, 300); FIELD.add(fn);
  for (const z of [293, 307]) { const p = rbox(0.4, 4, 0.4, 0xffffff, 0.1); p.position.set(FIN_X, 2, z); FIELD.add(p); const b = mesh(new THREE.SphereGeometry(0.35, 10, 8), mat(0xff4d5e)); b.position.set(FIN_X, 4.1, z); FIELD.add(b); }
  // banner
  for (const x of [-12, 12]) { const p = rbox(0.4, 9, 0.4, 0xffffff, 0.1); p.position.set(x, 4.5, 313); FIELD.add(p); }
  const ban = mesh(new THREE.PlaneGeometry(23, 3.4), signMat(1024, 150, (g, w, h) => { g.fillStyle = '#2f7dff'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill(); g.strokeStyle = '#ffe14a'; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 32); g.stroke(); g.fillStyle = '#fff'; g.font = '112px Lucky'; g.textAlign = 'center'; g.fillText('FIELD DAY!', w / 2, 116); }), false);
  ban.position.set(0, 7.6, 313); ban.rotation.y = Math.PI; FIELD.add(ban);
  const ban2 = ban.clone(); ban2.rotation.y = 0; ban2.position.z = 313.05; FIELD.add(ban2);
  // school
  const sc = new THREE.Group(); sc.position.set(0, 0, 350);
  const sb = rbox(70, 14, 12, 0xff9a6a, 0.3); sb.position.y = 7; sc.add(sb);
  const sr = rbox(72, 1.2, 13, 0xffffff, 0.3); sr.position.y = 14.4; sc.add(sr);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 12; k++) { if (r === 0 && (k === 5 || k === 6)) continue; const w = windowMesh(); w.scale.setScalar(1.4); w.position.set(-30 + k * (60 / 11), 4 + r * 5.5, -6.1); w.rotation.y = Math.PI; sc.add(w); }
  const dr = rbox(6, 5, 0.3, 0x2f7dff, 0.1); dr.position.set(0, 2.5, -6.1); sc.add(dr);
  const sg = mesh(new THREE.PlaneGeometry(16, 3), signMat(512, 96, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7dff'; g.font = '84px Lucky'; g.textAlign = 'center'; g.fillText('TOWN SCHOOL', w / 2, 82); }), false); sg.position.set(0, 16.6, -5.8); sg.rotation.y = Math.PI; sc.add(sg);
  const sgb = rbox(16.4, 3.4, 0.4, 0xffffff, 0.1); sgb.position.set(0, 16.6, -5.5); sc.add(sgb);
  const fp = mesh(new THREE.CylinderGeometry(0.2, 0.2, 22, 8), mat(0xdddddd)); fp.position.set(40, 11, -8); sc.add(fp);
  FIELD.add(sc);
  for (let k = 0; k < 10; k++) { tree(-70 + k * 15, 336, FIELD, k, 1.1); }
  for (let k = 0; k < 7; k++) { tree(-60 + k * 20, 268, FIELD, k + 2, 1.1); }
  // bleachers
  const bl = new THREE.Group(); bl.position.set(0, 0, 286);
  for (let r = 0; r < 3; r++) { const s = rbox(30, 0.5, 1.6, [0x6fb7ff, 0xffffff, 0x6fb7ff][r], 0.1); s.position.set(0, 0.8 + r * 1.0, -r * 1.6); bl.add(s); }
  FIELD.add(bl);
}
// lake behind the start line
const LK = V(-60, 0, 300);
const LAKE = new THREE.Group(); LAKE.position.copy(LK); scene.add(LAKE);
const LILY = [];
{
  const sand = mesh(new THREE.CircleGeometry(13, 48), mat(0xf6e3b0), false); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.04; LAKE.add(sand);
  const lw = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4fc8e8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 4; const rr = rng(11); for (let i = 0; i < 20; i++) { const x = rr() * w, y = rr() * h; g.beginPath(); g.arc(x, y, 10 + rr() * 16, 0.2, 2.6); g.stroke(); } }, [3, 3]);
  const wt = mesh(new THREE.CircleGeometry(11, 48), new THREE.MeshStandardMaterial({ map: lw, roughness: 0.1, emissive: 0x0a5f8a, emissiveIntensity: 0.2 }), false); wt.rotation.x = -Math.PI / 2; wt.position.y = WATER_Y; LAKE.add(wt);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.28 + 0.3, r = 4 + (k % 3) * 2.2;
    const pad = mesh(new THREE.CircleGeometry(0.9, 18, 0.3, 5.9), mat(0x4fbf5f, { side: THREE.DoubleSide }), false); pad.rotation.x = -Math.PI / 2; pad.position.set(r * Math.cos(a), WATER_Y + 0.03, r * Math.sin(a)); LAKE.add(pad);
    if (k % 2 === 0) { const fl = new THREE.Group(); for (let p = 0; p < 6; p++) { const pt = mesh(new THREE.SphereGeometry(0.28, 8, 6), mat(0xff8fc8)); pt.scale.set(1, 0.6, 2); pt.position.set(Math.cos(p) * 0.3, 0.2, Math.sin(p) * 0.3); pt.rotation.y = -p; fl.add(pt); } const c = mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(0xffe14a)); c.position.y = 0.3; fl.add(c); fl.position.copy(pad.position); LAKE.add(fl); LILY.push(fl); }
  }
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; const rd = mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.5 + (k % 3) * 0.6, 6), mat(0x5f9f4f)); rd.position.set(11.6 * Math.cos(a), 1.2, 11.6 * Math.sin(a)); LAKE.add(rd); if (k % 2) { const cat = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 8), mat(0x8a5a2a)); cat.position.set(rd.position.x, 2.6 + (k % 3) * 0.6, rd.position.z); LAKE.add(cat); } }
}
const DUCK = new THREE.Group(); scene.add(DUCK);
{
  const y = mat(0xffe14a); const b = rbox(1.4, 0.9, 1.0, y, 0.4); b.position.y = 0.5; DUCK.add(b);
  const h = rbox(0.75, 0.75, 0.75, y, 0.3); h.position.set(0.5, 1.25, 0); DUCK.add(h);
  const bk = rbox(0.5, 0.18, 0.4, 0xff9a2a, 0.08); bk.position.set(0.95, 1.15, 0); DUCK.add(bk);
  for (const sz of [-0.3, 0.3]) { const e = mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0x111111)); e.position.set(0.75, 1.4, sz); DUCK.add(e); }
  const tl = mesh(new THREE.ConeGeometry(0.25, 0.5, 8), y); tl.rotation.z = 1.2; tl.position.set(-0.8, 0.8, 0); DUCK.add(tl);
  DUCK.userData.bk = bk;
}
// flower pots on the starting line
const POTS = LANES.map((z, i) => {
  const p = new THREE.Group();
  const pot = mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.8, 14), mat(0xd8743a)); pot.position.y = 0.4; p.add(pot);
  const soil = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 14), mat(0x5a3a2a)); soil.position.y = 0.8; p.add(soil);
  const cols = [0xff5fa2, 0xffd23f, 0xb46bff, 0xff8c42];
  for (let k = 0; k < 5; k++) {
    const st = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 5), mat(0x3f9f4f)); const a = k * 1.25; st.position.set(Math.cos(a) * 0.25, 1.3, Math.sin(a) * 0.25); p.add(st);
    const fl = new THREE.Group(); for (let q = 0; q < 5; q++) { const pt = mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(cols[(i + k) % 4])); pt.position.set(Math.cos(q * 1.256) * 0.17, 0, Math.sin(q * 1.256) * 0.17); fl.add(pt); }
    const c = mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(0xffe14a)); c.position.y = 0.05; fl.add(c);
    fl.position.set(st.position.x, 1.85, st.position.z); p.add(fl);
  }
  p.position.set(START_X + 1.6, 0, z); scene.add(p); return p;
});
const POT_T = [15.25, 15.7, 16.15, 16.6];
// finish tape halves
const TAPE = [0, 1].map(i => { const g = new THREE.Group(); const t = mesh(new THREE.BoxGeometry(0.08, 0.25, 7), mat(i ? 0xff3b5c : 0xff3b5c)); t.position.z = i ? -3.5 : 3.5; g.add(t); g.position.set(FIN_X, 3.6, i ? 307 : 293); scene.add(g); return g; });
// pedestal + golden sneaker
const PED = V(38, 0, 302);
{ const p = new THREE.Group(); p.position.copy(PED); const b = rbox(3.4, 1.4, 3.4, 0xffffff, 0.2); b.position.y = 0.7; p.add(b); const t = rbox(3.6, 0.2, 3.6, 0xffd23f, 0.08); t.position.y = 1.45; p.add(t); const lb = mesh(new THREE.PlaneGeometry(2.4, 0.9), signMat(256, 96, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a3a00'; g.font = '80px Lucky'; g.textAlign = 'center'; g.fillText('#1', w / 2, 82); }), false); lb.position.set(0, 0.8, 1.71); p.add(lb); scene.add(p); }
const SNEAKER = new THREE.Group(); scene.add(SNEAKER);
{
  const gold = mat(0xffd84a, { metalness: 0.45, roughness: 0.25, emissive: 0xb07800, emissiveIntensity: 0.45 });
  const sole = rbox(2.2, 0.35, 0.9, 0xffffff, 0.15); sole.position.y = 0.18; SNEAKER.add(sole);
  const up = rbox(1.9, 0.75, 0.85, gold, 0.3); up.position.set(-0.1, 0.65, 0); SNEAKER.add(up);
  const ank = rbox(0.9, 0.7, 0.85, gold, 0.3); ank.position.set(-0.55, 1.15, 0); SNEAKER.add(ank);
  for (let k = 0; k < 3; k++) { const l = rbox(0.1, 0.06, 0.7, 0xffffff, 0.02); l.position.set(0.1 + k * 0.25, 1.0 - k * 0.07, 0); SNEAKER.add(l); }
}
const SPARK_SNK = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), mat(0xffffff, { emissive: 0xfff3a0, emissiveIntensity: 1 })); scene.add(SPARK_SNK);
// daytime moon in the sky above the school
const SKYMOON = mesh(new THREE.SphereGeometry(12, 32, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8ecf6, emissiveIntensity: 0.6, roughness: 1 }), false);
SKYMOON.position.set(-25, 115, 520); scene.add(SKYMOON);
for (let k = 0; k < 6; k++) { const c = mesh(new THREE.SphereGeometry(2 + k % 3, 12, 10), new THREE.MeshStandardMaterial({ color: 0xc7cde0, emissive: 0xb0b8d0, emissiveIntensity: 0.5 }), false); const a = k * 1.1; c.position.set(SKYMOON.position.x + Math.cos(a) * 6, SKYMOON.position.y + Math.sin(a) * 6, SKYMOON.position.z - 9.5); c.scale.z = 0.3; scene.add(c); }

// ---------- MOON set (far away, inside a starry dome) ----------
const MN = V(0, 0, -2600);
const MOON = new THREE.Group(); MOON.position.copy(MN); scene.add(MOON);
{
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), new THREE.MeshBasicMaterial({ color: 0x05061a, side: THREE.BackSide })); MOON.add(dome);
  const sp = []; const rr = rng(77); for (let i = 0; i < 900; i++) { const a = rr() * 6.28, y = rr() * 0.95 + 0.02; const r = Math.sqrt(1 - y * y); sp.push(480 * r * Math.cos(a), 480 * y, 480 * r * Math.sin(a)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  MOON.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, sizeAttenuation: false })));
  const mtex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cfd1db'; g.fillRect(0, 0, w, h); const r2 = rng(13); for (let i = 0; i < 300; i++) { g.fillStyle = r2() > 0.5 ? '#c2c4cf' : '#dadce6'; g.beginPath(); g.arc(r2() * w, r2() * h, 2 + r2() * 8, 0, 7); g.fill(); } }, [30, 30]);
  const gnd = mesh(new THREE.CircleGeometry(500, 64), new THREE.MeshStandardMaterial({ map: mtex, roughness: 1 }), false); gnd.rotation.x = -Math.PI / 2; gnd.position.y = 0.02; MOON.add(gnd);
  const r3 = rng(21);
  for (let i = 0; i < 40; i++) { const a = r3() * 6.28, d = 6 + r3() * 90; const s = 1.5 + r3() * 5; const cr = mesh(new THREE.TorusGeometry(s, s * 0.25, 8, 24), mat(0xb9bcc8, { roughness: 1 })); cr.rotation.x = Math.PI / 2; cr.scale.z = 0.6; cr.position.set(Math.cos(a) * d, 0.05, Math.sin(a) * d); MOON.add(cr); }
  for (let i = 0; i < 25; i++) { const a = r3() * 6.28, d = 8 + r3() * 70; const rk = rbox(0.6 + r3() * 1.6, 0.4 + r3(), 0.6 + r3() * 1.4, 0xa9acb8, 0.25); rk.position.set(Math.cos(a) * d, 0.3, Math.sin(a) * d); rk.rotation.y = r3() * 3; MOON.add(rk); }
  const etex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2f7dff'; g.fillRect(0, 0, w, h); const r4 = rng(5); g.fillStyle = '#4fbf5f'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r4() * w, 40 + r4() * (h - 80), 20 + r4() * 50, 14 + r4() * 30, r4() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(r4() * w, r4() * h, 20 + r4() * 40, 5 + r4() * 8, 0, 0, 7); g.fill(); } });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(34, 40, 30), new THREE.MeshStandardMaterial({ map: etex, emissive: 0xffffff, emissiveMap: etex, emissiveIntensity: 0.55, roughness: 0.8 })); earth.position.set(-40, 95, -300); earth.rotation.set(0.3, 2.2, 0); MOON.add(earth);
  // a tiny flag the coach will plant
}

// ---------- faces ----------
function faceTex(expr) {
  return canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,120,150,0.45)'; g.beginPath(); g.ellipse(52, 160, 26, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(204, 160, 26, 16, 0, 0, 7); g.fill();
    g.fillStyle = '#1b1b2a'; g.strokeStyle = '#1b1b2a'; g.lineCap = 'round'; g.lineJoin = 'round';
    const std = (x) => { g.beginPath(); g.ellipse(x, 110, 20, 30, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6, 98, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x + 6, 122, 4, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; };
    if (expr === 'squint') { // pre-sneeze: brows up, eyes squeezed, nostrils flaring, mouth "ah"
      g.lineWidth = 10; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 128, 22, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
      g.lineWidth = 9; g.beginPath(); g.moveTo(54, 64); g.quadraticCurveTo(80, 44, 106, 60); g.stroke(); g.beginPath(); g.moveTo(150, 60); g.quadraticCurveTo(176, 44, 202, 64); g.stroke();
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.ellipse(128, 196, 16, 20, 0, 0, 7); g.fill(); return;
    }
    if (expr === 'sneeze') {
      g.lineWidth = 13; g.beginPath(); g.moveTo(56, 92); g.lineTo(98, 112); g.lineTo(56, 132); g.stroke(); g.beginPath(); g.moveTo(200, 92); g.lineTo(158, 112); g.lineTo(200, 132); g.stroke();
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.ellipse(128, 194, 42, 36, 0, 0, 7); g.fill(); g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(128, 214, 22, 12, 0, 0, 7); g.fill();
      g.fillStyle = '#8fe0ff'; for (const [x, y, r] of [[60, 210, 9], [196, 206, 8], [44, 186, 6], [214, 184, 6], [176, 236, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return;
    }
    if (expr === 'cross') { // cross-eyed, looking at her own nose
      for (const [x, dx] of [[84, 12], [172, -12]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 110, 30, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#1b1b2a'; g.beginPath(); g.arc(x + dx, 122, 13, 0, 7); g.fill(); }
      g.lineWidth = 8; g.beginPath(); g.moveTo(104, 196); g.quadraticCurveTo(128, 184, 152, 196); g.stroke(); return;
    }
    if (expr === 'determined') {
      g.lineWidth = 13; g.beginPath(); g.moveTo(52, 62); g.lineTo(108, 84); g.stroke(); g.beginPath(); g.moveTo(204, 62); g.lineTo(148, 84); g.stroke();
      for (const x of [80, 176]) { g.beginPath(); g.ellipse(x, 116, 19, 22, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6, 108, 6, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; }
      g.lineWidth = 10; g.beginPath(); g.moveTo(96, 190); g.quadraticCurveTo(140, 208, 168, 178); g.stroke(); return;
    }
    if (expr === 'sad') {
      g.lineWidth = 9; g.beginPath(); g.moveTo(56, 72); g.lineTo(100, 60); g.stroke(); g.beginPath(); g.moveTo(200, 72); g.lineTo(156, 60); g.stroke();
      std(80); std(176); g.fillStyle = '#8fe0ff'; g.beginPath(); g.ellipse(70, 152, 8, 13, 0, 0, 7); g.fill(); g.fillStyle = '#1b1b2a';
      g.lineWidth = 9; g.beginPath(); g.moveTo(100, 204); g.quadraticCurveTo(128, 180, 156, 204); g.stroke(); return;
    }
    if (expr === 'laugh') { g.lineWidth = 12; g.beginPath(); g.moveTo(58, 98); g.lineTo(82, 112); g.lineTo(58, 126); g.stroke(); g.beginPath(); g.moveTo(198, 98); g.lineTo(174, 112); g.lineTo(198, 126); g.stroke(); }
    else if (expr === 'shock') { for (const x of [80, 176]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 108, 34, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#1b1b2a'; g.beginPath(); g.arc(x, 112, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, 106, 5, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; } }
    else if (expr === 'dizzy') { g.lineWidth = 9; for (const x of [80, 176]) { g.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = a * 2.3; g.lineTo(x + r * Math.cos(a), 110 + r * Math.sin(a)); } g.stroke(); } }
    else { std(80); std(176); }
    if (expr === 'happy' || expr === 'laugh') {
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.moveTo(88, 170); g.quadraticCurveTo(128, 240, 168, 170); g.closePath(); g.fill();
      g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(128, 202, 18, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, 170, 56, 10);
    } else if (expr === 'shock') { g.fillStyle = '#7a1d2e'; g.beginPath(); g.ellipse(128, 195, 22, 30, 0, 0, 7); g.fill(); }
    else if (expr === 'dizzy') { g.lineWidth = 8; g.beginPath(); g.moveTo(92, 195); for (let k = 0; k <= 8; k++) g.lineTo(92 + k * 9, 195 + (k % 2 ? -10 : 10)); g.stroke(); }
    else if (expr === 'meh') { g.lineWidth = 9; g.beginPath(); g.moveTo(98, 192); g.quadraticCurveTo(128, 178, 158, 196); g.stroke(); }
  });
}
const FACES = {};
for (const e of ['happy', 'shock', 'dizzy', 'laugh', 'meh', 'determined', 'squint', 'sneeze', 'cross', 'sad']) FACES[e] = new THREE.MeshBasicMaterial({ map: faceTex(e), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
function face(a, e) { a.userData.face.material = FACES[e]; }

// ---------- avatars ----------
const SKIN = 0xffd9b0;
function makeAvatar(o) {
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 2; root.add(body);
  const shirtM = o.shirtMat || mat(o.shirt), pantsM = mat(o.pants), skinM = mat(o.skin || SKIN);
  const legs = [];
  for (const sx of [-0.5, 0.5]) { const lp = new THREE.Group(); lp.position.set(sx, 0, 0); body.add(lp); const l = rbox(0.95, 2, 1, pantsM, 0.2); l.position.y = -1; lp.add(l); const shoe = rbox(1.0, 0.35, 1.15, o.shoe || 0xffffff, 0.12); shoe.position.set(0, -1.85, 0.08); lp.add(shoe); legs.push(lp); }
  const torso = rbox(2, 2, 1, shirtM, 0.22); torso.position.y = 1; body.add(torso);
  if (o.decal) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), o.decal); d.position.set(0, 1.0, 0.51); body.add(d); }
  const arms = [];
  for (const sx of [-1.48, 1.48]) { const ap = new THREE.Group(); ap.position.set(sx, 1.9, 0); body.add(ap); const a = rbox(0.92, 1.5, 0.95, shirtM, 0.2); a.position.y = -0.7; ap.add(a); const hand = rbox(0.86, 0.6, 0.9, skinM, 0.22); hand.position.y = -1.65; ap.add(hand); arms.push(ap); }
  const headP = new THREE.Group(); headP.position.set(0, 2.0, 0); body.add(headP);
  const head = rbox(1.6, 1.6, 1.5, skinM, 0.5); head.position.y = 0.85; headP.add(head);
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), FACES.happy); fc.position.set(0, 0.8, 0.76); headP.add(fc);
  if (o.nose) { const n = rbox(0.34, 0.3, 0.3, o.nose, 0.13); n.position.set(0, 0.66, 0.82); headP.add(n); root.userData.nose = n; }
  if (o.hair) o.hair(headP, body);
  Object.assign(root.userData, { body, legs, arms, headP, face: fc, torso });
  return root;
}
const capHair = (cap, brim) => (hp) => { const m = mat(cap); const c = rbox(1.75, 0.55, 1.65, m, 0.25); c.position.y = 1.6; hp.add(c); const br = rbox(1.6, 0.15, 0.9, mat(brim), 0.07); br.position.set(0, 1.4, 1.05); hp.add(br); };
const pigHair = (col) => (hp) => { const m = mat(col); const c = rbox(1.72, 0.55, 1.62, m, 0.25); c.position.y = 1.55; hp.add(c); const bk = rbox(1.72, 1.2, 0.4, m, 0.15); bk.position.set(0, 1.0, -0.62); hp.add(bk); for (const sx of [-1, 1]) { const b = rbox(0.45, 1.1, 0.45, m, 0.2); b.position.set(sx * 0.95, 0.9, -0.3); hp.add(b); const bow = mesh(new THREE.SphereGeometry(0.22, 8, 6), mat(0xff4d8d)); bow.position.set(sx * 0.95, 1.5, -0.3); hp.add(bow); } };
const beanie = (col, pom) => (hp) => { const m = mat(col); const c = rbox(1.78, 0.75, 1.68, m, 0.3); c.position.y = 1.6; hp.add(c); const rim = rbox(1.84, 0.3, 1.74, mat(pom), 0.12); rim.position.y = 1.28; hp.add(rim); const p = mesh(new THREE.SphereGeometry(0.32, 10, 8), mat(pom)); p.position.y = 2.1; hp.add(p); };
const spiky = (color) => (hp) => { const m = mat(color, { roughness: 0.5 }); const cap = rbox(1.72, 0.6, 1.62, m, 0.25); cap.position.set(0, 1.55, -0.05); hp.add(cap); for (const [x, y, z, rx, rz] of [[0, 2.1, 0.2, 0, 0], [-0.5, 2.0, 0.1, 0, 0.5], [0.5, 2.0, 0.1, 0, -0.5], [0, 2.0, -0.45, -0.6, 0], [-0.25, 2.05, 0.55, 0.5, 0.2], [0.3, 2.05, 0.55, 0.5, -0.2]]) { const c = mesh(new THREE.ConeGeometry(0.32, 0.9, 8), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); hp.add(c); } };

// Zoe: purple hoodie, ponytail with yellow scrunchie, pink sneakers, red allergy nose
const hoodieDecal = decalMat((g) => { g.fillStyle = '#7a4fd0'; g.beginPath(); g.roundRect(48, 150, 160, 70, 26); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(104, 20); g.lineTo(100, 96); g.moveTo(152, 20); g.lineTo(156, 96); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(100, 100, 9, 0, 7); g.arc(156, 100, 9, 0, 7); g.fill(); });
const zoe = makeAvatar({ shirt: 0x9b6bff, pants: 0x3f6fd0, shoe: 0xff5fa2, decal: hoodieDecal, nose: 0xff9a8a, hair: (hp, body) => {
  const m = mat(0x6b3a1f, { roughness: 0.55 });
  const cap = rbox(1.74, 0.55, 1.64, m, 0.25); cap.position.y = 1.56; hp.add(cap);
  const back = rbox(1.74, 1.05, 0.4, m, 0.15); back.position.set(0, 1.1, -0.62); hp.add(back);
  const bang = rbox(1.72, 0.32, 0.3, m, 0.12); bang.position.set(0, 1.42, 0.68); hp.add(bang);
  const pony = new THREE.Group(); pony.position.set(0, 1.7, -0.85); hp.add(pony);
  const pt = rbox(0.62, 1.5, 0.62, m, 0.28); pt.position.y = -0.7; pony.add(pt);
  const sc = mesh(new THREE.TorusGeometry(0.36, 0.13, 8, 16), mat(0xffd23f)); sc.rotation.x = Math.PI / 2; pony.add(sc);
  hp.parent.parent.userData.pony = pony;
  const hood = rbox(1.8, 0.7, 0.55, mat(0x8a5af0), 0.25); hood.position.set(0, 1.95, -0.6); body.add(hood);
} });
scene.add(zoe);
// the nose arrow (shows where the teleport goes)
const ARROW = new THREE.Group(); zoe.userData.headP.add(ARROW); ARROW.position.set(0, 0.66, 1.0);
const arrowM = mat(0xffe14a, { emissive: 0xffc800, emissiveIntensity: 0.6 });
const ARR_SHAFT = mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 10), arrowM, false); ARR_SHAFT.rotation.x = Math.PI / 2; ARROW.add(ARR_SHAFT);
const ARR_TIP = mesh(new THREE.ConeGeometry(0.4, 0.9, 14), arrowM, false); ARR_TIP.rotation.x = Math.PI / 2; ARROW.add(ARR_TIP);
function setArrow(L) { ARROW.visible = L > 0.05; ARR_SHAFT.scale.set(1, Math.max(0.01, L), 1); ARR_SHAFT.position.z = L / 2; ARR_TIP.position.z = L + 0.4; const th = 1 + L * 0.02; ARR_TIP.scale.setScalar(th); ARR_SHAFT.scale.x = ARR_SHAFT.scale.z = th; }
const LILYPAD = mesh(new THREE.CircleGeometry(0.85, 16, 0.3, 5.9), mat(0x4fbf5f, { side: THREE.DoubleSide }), false); LILYPAD.rotation.x = -Math.PI / 2; LILYPAD.position.set(0.1, 1.86, 0); zoe.userData.headP.add(LILYPAD);
const HANDFLOWER = new THREE.Group(); zoe.userData.arms[1].add(HANDFLOWER); HANDFLOWER.position.set(0, -2.1, 0.2);
{ for (let p = 0; p < 6; p++) { const pt = mesh(new THREE.SphereGeometry(0.25, 8, 6), mat(0xff8fc8)); pt.scale.set(1, 0.6, 2); pt.position.set(Math.cos(p) * 0.28, 0, Math.sin(p) * 0.28); pt.rotation.y = -p; HANDFLOWER.add(pt); } const c = mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(0xffe14a)); c.position.y = 0.1; HANDFLOWER.add(c); }

// Mayor: suit, top hat, mustache
const suitDecal = decalMat((g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(80, 0); g.lineTo(176, 0); g.lineTo(128, 150); g.fill(); g.fillStyle = '#e8283c'; g.beginPath(); g.moveTo(118, 16); g.lineTo(138, 16); g.lineTo(144, 120); g.lineTo(128, 140); g.lineTo(112, 120); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(60, 70, 16, 0, 7); g.fill(); });
const mayor = makeAvatar({ shirt: 0x2a2a3a, pants: 0x2a2a3a, shoe: 0x111111, decal: suitDecal, nose: 0xffc2a0, hair: (hp) => {
  const m = mat(0x1b1b22); const brim = mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.14, 24), m); brim.position.y = 1.7; hp.add(brim);
  const top = mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.6, 24), m); top.position.y = 2.5; hp.add(top);
  const band = mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 24), mat(0xe8283c)); band.position.y = 1.95; hp.add(band);
  const mu = rbox(1.0, 0.24, 0.16, 0xdddddd, 0.1); mu.position.set(0, 0.52, 0.86); hp.add(mu);
  for (const sx of [-1, 1]) { const s = rbox(0.4, 0.5, 1.3, 0xdddddd, 0.15); s.position.set(sx * 0.82, 1.0, -0.1); hp.add(s); }
} });
scene.add(mayor);
// Vendor: chef hat
const apron = decalMat((g) => { g.fillStyle = '#ff4d5e'; g.beginPath(); g.roundRect(54, 40, 148, 216, 20); g.fill(); g.fillStyle = '#fff'; g.font = '60px Lucky'; g.textAlign = 'center'; g.fillText('YUM', 128, 160); });
const vendor = makeAvatar({ shirt: 0xffffff, pants: 0x3a3f6b, shoe: 0x333333, decal: apron, hair: (hp) => { const m = mat(0xffffff); const b = mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.9, 20), m); b.position.y = 1.95; hp.add(b); const p = mesh(new THREE.SphereGeometry(1.0, 16, 12), m); p.position.y = 2.6; p.scale.y = 0.6; hp.add(p); const mu = rbox(0.9, 0.22, 0.16, 0x3a2a1a, 0.1); mu.position.set(0, 0.52, 0.86); hp.add(mu); } });
scene.add(vendor);
const SHAKER = new THREE.Group(); vendor.userData.arms[1].add(SHAKER); SHAKER.position.set(0, -2.2, 0.2);
{ const b = mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.3, 14), mat(0xeeeeee, { roughness: 0.2 })); SHAKER.add(b); const c = mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, 6.3, 0, 1.6), mat(0x888899, { metalness: 0.6, roughness: 0.3 })); c.position.y = -0.62; c.rotation.x = Math.PI; SHAKER.add(c); const lab = rbox(0.82, 0.4, 0.82, 0x333333, 0.1); SHAKER.add(lab); }
// Coach: red track jacket, cap, whistle, mustache
const coachDecal = decalMat((g) => { g.fillStyle = '#fff'; g.fillRect(118, 0, 20, 256); g.strokeStyle = '#ddd'; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 0); g.lineTo(128, 120); g.lineTo(166, 0); g.stroke(); g.fillStyle = '#c0c4cc'; g.beginPath(); g.roundRect(146, 116, 44, 26, 10); g.fill(); g.font = '54px Lucky'; g.fillStyle = '#fff'; g.fillText('COACH', 30, 220); });
const coach = makeAvatar({ shirt: 0xe8283c, pants: 0xe8283c, shoe: 0xffffff, decal: coachDecal, nose: 0xffb08a, hair: (hp) => { capHair(0x2f3a6b, 0x2f3a6b)(hp); const mu = rbox(1.05, 0.28, 0.18, 0x5a3418, 0.12); mu.position.set(0, 0.52, 0.86); hp.add(mu); } });
scene.add(coach);
const FLAG = new THREE.Group(); coach.userData.arms[1].add(FLAG); FLAG.position.set(0, -2.0, 0);
{ const p = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), mat(0xffffff)); p.position.y = -1.0; FLAG.add(p); const f = mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: canvasTex(64, 40, (g) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } }) })); f.position.set(0, -1.9, 0.8); f.rotation.y = Math.PI / 2; FLAG.add(f); }
const COACHPOT = POTS[3];
// cat
const CAT = new THREE.Group(); scene.add(CAT);
{
  const o = mat(0xff9a3c); const b = rbox(1.9, 0.95, 0.9, o, 0.4); b.position.y = 1.05; CAT.add(b);
  const h = rbox(1.0, 0.9, 0.95, o, 0.35); h.position.set(1.15, 1.6, 0); CAT.add(h); CAT.userData.head = h;
  for (const sz of [-0.28, 0.28]) { const e = mesh(new THREE.ConeGeometry(0.22, 0.45, 4), o); e.position.set(1.15, 2.2, sz); CAT.add(e); const ey = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0x111111)); ey.position.set(1.66, 1.72, sz * 0.8); CAT.add(ey); }
  const ns = mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xff5f8a)); ns.position.set(1.67, 1.55, 0); CAT.add(ns);
  for (let k = 0; k < 3; k++) { const st = rbox(0.12, 0.92, 0.5, 0xffd8a8, 0.05); st.position.set(-0.4 + k * 0.4, 1.06, 0); st.scale.z = 1.84; st.scale.y = 1.0; st.position.y = 1.07; CAT.add(st); }
  CAT.userData.legs = [];
  for (const [x, z] of [[0.65, 0.28], [0.65, -0.28], [-0.65, 0.28], [-0.65, -0.28]]) { const lp = new THREE.Group(); lp.position.set(x, 0.75, z); const l = rbox(0.26, 0.75, 0.26, o, 0.1); l.position.y = -0.38; lp.add(l); CAT.add(lp); CAT.userData.legs.push(lp); }
  const tail = new THREE.Group(); tail.position.set(-0.95, 1.3, 0); const tm = mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 8), o); tm.position.y = 0.7; tail.add(tm); CAT.add(tail); CAT.userData.tail = tail;
}
// racers (also the bus-stop kids)
const KIDS = [
  makeAvatar({ shirt: 0xff5f7e, pants: 0x2f3a6b, shoe: 0xffffff, hair: capHair(0x2fb5a8, 0xffd23f) }),
  makeAvatar({ shirt: 0xffd23f, pants: 0x8f6ae8, shoe: 0xff4d8d, hair: pigHair(0x2b1a12) }),
  makeAvatar({ shirt: 0xff9a4d, pants: 0x6b7080, shoe: 0x3fbf8f, hair: beanie(0x3fbf8f, 0xffffff) }),
];
KIDS.forEach(k => scene.add(k));
const KID_LANES = [LANES[0], LANES[2], LANES[3]];

// ---------- pose helpers ----------
function resetPose(a) {
  const u = a.userData; u.body.position.set(0, 2, 0); u.body.rotation.set(0, 0, 0); u.body.scale.set(1, 1, 1);
  u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.headP.rotation.set(0, 0, 0); u.headP.position.set(0, 2, 0);
  u.arms.forEach((l, i) => l.rotation.set(0, 0, i ? 0.12 : -0.12));
  a.scale.set(1, 1, 1); a.visible = true; if (u.pony) u.pony.rotation.set(0.35, 0, 0);
}
function idle(a, t, k = 0) { const u = a.userData; const b = Math.sin(t * 3 + k); u.body.scale.y = 1 + 0.02 * b; u.headP.rotation.z = 0.05 * Math.sin(t * 1.3 + k); u.arms[0].rotation.z = -0.12 - 0.04 * b; u.arms[1].rotation.z = 0.12 + 0.04 * b; }
function run(a, t, sp = 14, amp = 1.0) {
  const u = a.userData, ph = t * sp;
  u.legs[0].rotation.x = amp * Math.sin(ph); u.legs[1].rotation.x = -amp * Math.sin(ph);
  u.arms[0].rotation.x = -amp * 1.1 * Math.sin(ph); u.arms[1].rotation.x = amp * 1.1 * Math.sin(ph);
  u.arms[0].rotation.z = -0.15; u.arms[1].rotation.z = 0.15;
  u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.4 * amp; u.body.rotation.x = 0.22 * amp; u.body.rotation.y = 0.12 * Math.sin(ph);
  u.headP.rotation.x = -0.15; u.headP.rotation.y = -0.1 * Math.sin(ph);
  if (u.pony) u.pony.rotation.x = 0.9 + 0.3 * Math.sin(ph * 2);
}
function walk(a, t, sp = 8) { const u = a.userData, ph = t * sp; u.legs[0].rotation.x = 0.55 * Math.sin(ph); u.legs[1].rotation.x = -0.55 * Math.sin(ph); u.arms[0].rotation.x = -0.45 * Math.sin(ph); u.arms[1].rotation.x = 0.45 * Math.sin(ph); u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.15; u.body.rotation.z = 0.04 * Math.sin(ph); u.headP.rotation.z = 0.05 * Math.sin(ph); if (u.pony) u.pony.rotation.x = 0.4 + 0.15 * Math.sin(ph * 2); }
function talk(a, t, k = 1) { const u = a.userData; u.headP.rotation.x = 0.08 * Math.sin(t * 11) * k; u.arms[1].rotation.x = -0.7 - 0.45 * Math.sin(t * 7) * k; u.arms[1].rotation.z = 0.3; }
function wave2(a, t) { const u = a.userData; u.arms[0].rotation.z = -(2.6 + 0.35 * Math.sin(t * 16)); u.arms[1].rotation.z = 2.6 + 0.35 * Math.sin(t * 16 + 1.5); }
function windmill(a, t) { const u = a.userData; u.arms[0].rotation.x = t * 14; u.arms[1].rotation.x = t * 14 + Math.PI; u.arms[0].rotation.z = -0.9; u.arms[1].rotation.z = 0.9; }
function hop(a, t, f0 = 6, h = 0.8) { const u = a.userData; const s = Math.abs(Math.sin(t * f0)); u.body.position.y = 2 + s * h; u.body.scale.y = s < 0.15 ? 0.86 : 1.03; }
function laughPose(a, t) { const u = a.userData; face(a, 'laugh'); u.body.rotation.x = -0.18 + 0.08 * Math.sin(t * 18); u.headP.rotation.x = -0.25 + 0.1 * Math.sin(t * 18); u.arms[0].rotation.set(-0.9, 0, -0.5); u.arms[1].rotation.set(-0.9, 0, 0.5); u.body.position.y = 2 + 0.12 * Math.abs(Math.sin(t * 18)); }
function pointPose(a, t) { const u = a.userData; u.arms[1].rotation.set(-1.4 - 0.5 + 0.1 * Math.sin(t * 20), 0, 0.15); }
// sneeze: wind-up (head back, chest swells, nose twitch) then the SNAP forward
function sneeze(a, t, tw, ts) {
  const u = a.userData;
  if (t < ts) {
    const k = ease((t - tw) / (ts - tw)); face(a, 'squint');
    u.headP.rotation.x = -0.6 * k; u.body.rotation.x = -0.22 * k; u.body.scale.y = 1 + 0.07 * k;
    u.headP.rotation.z = 0.04 * Math.sin(t * 50) * k; u.arms[0].rotation.set(-0.3 * k, 0, -0.35 - 0.5 * k); u.arms[1].rotation.set(-0.3 * k, 0, 0.35 + 0.5 * k);
    if (u.nose) u.nose.scale.setScalar(1 + 0.25 * k * (0.5 + 0.5 * Math.sin(t * 40)));
  } else {
    const d = t - ts; const k = Math.exp(-d * 5); face(a, 'sneeze');
    u.headP.rotation.x = 0.55 * k + 0.2; u.body.rotation.x = 0.45 * k; u.body.scale.set(1 + 0.12 * k, 1 - 0.14 * k, 1 + 0.12 * k);
    u.arms[0].rotation.set(-1.1, 0, -0.6); u.arms[1].rotation.set(-1.1, 0, 0.6);
    if (u.nose) u.nose.scale.setScalar(1);
  }
}
// teleport out (squeeze into a line) / in (elastic pop)
function poofOut(a, t, tp) { const v = clamp((t - tp) / 0.1); if (v >= 1) { a.visible = false; return; } a.scale.set(1 - 0.9 * v, 1 + 0.6 * v, 1 - 0.9 * v); }
function popIn(a, t, ti) { const d = t - ti; if (d < 0) { a.visible = false; return; } const s = Math.max(0.02, elastic(d / 0.45)); a.scale.set(s, lerp(1.4, 1, clamp(d / 0.2)) * s, s); }

// ---------- FX ----------
const BURSTS = []; // {t, p, col}
const NSP = 26;
const sparkGeo = new THREE.OctahedronGeometry(0.32);
const sparks = new THREE.InstancedMesh(sparkGeo, new THREE.MeshStandardMaterial({ emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.4 }), 16 * NSP); sparks.frustumCulled = false; scene.add(sparks);
const puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.6, 12, 10), mat(0xffffff, { roughness: 1, emissive: 0xf0f4ff, emissiveIntensity: 0.4 }), 16 * 8); puffs.frustumCulled = false; scene.add(puffs);
const SPV = [...Array(NSP)].map(() => { const a = R() * 6.28, e = (R() - 0.3) * 2; return V(Math.cos(a) * (3 + R() * 4), e * 3 + 2, Math.sin(a) * (3 + R() * 4)); });
const SPCOL = [0xffe14a, 0xffffff, 0x7fe8ff, 0xff8fd8, 0xb98cff];
for (let i = 0; i < 16 * NSP; i++) sparks.setColorAt(i, new THREE.Color(SPCOL[i % SPCOL.length]));
const SPLASHES = []; // {t, p}
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), mat(0xbff0ff, { roughness: 0.1, emissive: 0x4fc8ff, emissiveIntensity: 0.3 }), 3 * 50); drops.frustumCulled = false; scene.add(drops);
const DRV = [...Array(50)].map(() => { const a = R() * 6.28, r = 1 + R() * 4; return V(Math.cos(a) * r, 7 + R() * 7, Math.sin(a) * r); });
const pepper = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), mat(0x2a2a2a), 60); pepper.frustumCulled = false; scene.add(pepper);
const pollen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 4), mat(0xffe14a, { emissive: 0xffd000, emissiveIntensity: 0.6 }), 60); pollen.frustumCulled = false; scene.add(pollen);
const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.05, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 200); confetti.frustumCulled = false; scene.add(confetti);
const CONF = [...Array(200)].map((_, i) => ({ p: V((R() - 0.5) * 24, 10 + R() * 10, (R() - 0.5) * 20), s: 2 + R() * 3, ph: R() * 6.28 }));
CONF.forEach((c, i) => confetti.setColorAt(i, new THREE.Color([0xff5f7e, 0xffd23f, 0x5fd3a5, 0x6fb7ff, 0xb98cff, 0xff9a4d][i % 6])));
const TRAIL = mesh(new THREE.SphereGeometry(1.4, 12, 10), mat(0xffffff, { emissive: 0xfff3a0, emissiveIntensity: 1 }), false); scene.add(TRAIL);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const HIDE = () => _m.compose(_p.set(0, -500, 0), _q.identity(), _s.set(0, 0, 0));
const EVENTS = [];

// ---------- key places & times ----------
const ZS = V(0, 0.3, -6.6);              // Zoe on the sidewalk in front of her house (hook)
const ZR = V(11, 0, 0.6);                // pop-in on the road
const ZW0 = V(-12, 0.3, -6.4), ZW1 = V(-4.5, 0.3, -6.4); // sniffly walk
const ZHD = V(-20, 0.3, -5.4);           // at the hot dog cart
const ZPOOL = PL.clone().add(V(-2, -2.6, 1.2));
const ZLAKE = LK.clone().add(V(1.5, -2.6, 0));
const ZSTART = V(START_X - 1.2, 0, LANES[1]);
const ZFIN = V(FIN_X + 0.6, 0, LANES[1]);
const COACH_LINE_X = START_X + 3.4;
const SNZ = { hook: [0.2, 1.2, 1.3], cat: [4.6, 5.0, 5.12], pep: [6.95, 7.47, 7.57], race: [19.25, 19.95, 20.05], lily: [30.2, 30.98, 31.08], coach: [34.6, 35.16, 35.25] };
const POP = { road: 1.88, pool: 5.7, bus: 7.93, lake: 20.4, fin: 31.62, moon: 36.35 };
const SPLASH_POOL = 5.95, SPLASH_LAKE = 20.64;
const GO_T = 20.05, LAUGH0 = 22.3, LAUGH1 = 23.65;
const state = { zface: V(), cface: V(), mface: V() };

// ---------- Zoe ----------
function animZoe(t) {
  const u = zoe.userData; resetPose(zoe); idle(zoe, t); face(zoe, 'happy');
  let pos, yaw = 0; setArrow(0); LILYPAD.visible = false; HANDFLOWER.visible = false;
  if (t < 1.88) {
    pos = ZS.clone(); yaw = 0.25;
    sneeze(zoe, t, SNZ.hook[0], SNZ.hook[1]); poofOut(zoe, t, SNZ.hook[2]);
  } else if (t < 2.69) { // pops in on the road, dizzy wobble
    pos = ZR.clone(); yaw = -0.4 + 0.5 * Math.sin((t - 1.88) * 6);
    face(zoe, 'dizzy'); u.body.rotation.z = 0.18 * Math.sin((t - 1.88) * 9); u.headP.rotation.z = 0.2 * Math.sin((t - 1.88) * 9 + 1);
    u.arms[0].rotation.z = -1.2; u.arms[1].rotation.z = 1.2; popIn(zoe, t, POP.road);
  } else if (t < 4.447) { // sniffly walk along the sidewalk
    const v = clamp((t - 2.69) / 1.65); pos = ZW0.clone().lerp(ZW1, v); yaw = Math.PI / 2;
    walk(zoe, t, 9); face(zoe, 'meh');
    const sn = Math.sin(t * 9); u.headP.rotation.x = 0.06 * sn; if (u.nose) u.nose.scale.setScalar(1 + 0.12 * Math.max(0, sn));
    if (t > 3.5) { u.arms[1].rotation.set(-2.0, 0, 0.5); u.headP.rotation.x = 0.1; } // wipes nose with her sleeve
  } else if (t < 5.68) { // cat rubs her leg -> ACHOO
    pos = ZW1.clone(); yaw = Math.PI / 2;
    if (t < 4.6) { face(zoe, 'shock'); u.headP.rotation.x = 0.4; u.arms[0].rotation.z = -0.5; u.arms[1].rotation.z = 0.5; }
    else sneeze(zoe, t, SNZ.cat[0], SNZ.cat[1]);
    poofOut(zoe, t, SNZ.cat[2]);
  } else if (t < 6.87) { // into the mayor's pool
    const d = t - POP.pool; yaw = 0.3;
    if (t < SPLASH_POOL) { pos = ZPOOL.clone().add(V(0, 5.5 - 8.1 * clamp(d / 0.25) ** 2, 0)); face(zoe, 'shock'); u.arms[0].rotation.z = -2.6; u.arms[1].rotation.z = 2.6; u.legs[0].rotation.x = -0.4; }
    else { pos = ZPOOL.clone().add(V(0, 0.15 * Math.sin(t * 5), 0)); face(zoe, 'laugh'); wave2(zoe, t); u.headP.rotation.z = 0.12 * Math.sin(t * 8); }
    popIn(zoe, t, POP.pool);
  } else if (t < 7.9) { // pepper at the hot dog cart -> ACHOO
    pos = ZHD.clone(); yaw = Math.PI;
    if (t < SNZ.pep[0]) { face(zoe, 'happy'); u.arms[1].rotation.set(-1.2, 0, 0.2); }
    else sneeze(zoe, t, SNZ.pep[0], SNZ.pep[1]);
    poofOut(zoe, t, SNZ.pep[2]);
  } else if (t < 11.395) { // on the bus roof
    pos = V(busX(t) - 1, BUS_ROOF, BUS_Z); yaw = Math.PI / 2 + 0.3;
    if (t < 9.35) { face(zoe, 'shock'); windmill(zoe, t); u.body.rotation.z = 0.25 * Math.sin(t * 7); u.body.rotation.x = -0.15 + 0.15 * Math.sin(t * 5); u.legs[0].rotation.z = -0.25; u.legs[1].rotation.z = 0.25; }
    else { yaw = Math.PI / 2 + 0.9; face(zoe, 'meh'); u.arms[0].rotation.set(-1.45, 0.0, -0.9); u.arms[1].rotation.set(-1.45, 0.0, 0.9); u.headP.rotation.x = 0.35; u.headP.rotation.z = 0.08; }
    popIn(zoe, t, POP.bus);
  } else if (t < POP.lake) { // Field Day start line
    pos = ZSTART.clone(); yaw = Math.PI / 2;
    if (t < 12.3) { face(zoe, 'happy'); talk(zoe, t, 0.6); }
    else if (t < 13.218) { face(zoe, 'determined'); u.arms[1].rotation.set(-0.3, 0, 2.6 + 0.2 * Math.sin(t * 8)); u.body.rotation.z = -0.25; u.legs[0].rotation.x = -0.5 * Math.max(0, Math.sin(t * 6)); } // stretching
    else if (t < 14.882) { face(zoe, t < 14.0 ? 'shock' : 'determined'); u.arms[0].rotation.set(0, 0, -0.5); u.arms[1].rotation.set(-0.3, 0, 0.9); if (t > 14.0) { u.arms[1].rotation.set(-2.9, 0, 0.2); u.body.position.y = 2 + 0.3 * Math.abs(Math.sin(t * 7)); } }
    else if (t < 16.956) { face(zoe, 'meh'); u.headP.rotation.y = lerp(-0.3, 0.9, ease((t - 14.882) / 2)); u.headP.rotation.x = 0.25; }
    else if (t < 17.719) { face(zoe, 'shock'); u.headP.rotation.x = 0.45; u.body.position.x = Math.sin(t * 40) * 0.05; u.arms[0].rotation.z = -0.6; u.arms[1].rotation.z = 0.6; }
    else if (t < 18.556) { face(zoe, 'squint'); u.headP.rotation.x = 0.3; u.headP.rotation.z = 0.06 * Math.sin(t * 45); if (u.nose) u.nose.scale.setScalar(1 + 0.2 * Math.abs(Math.sin(t * 30))); u.arms[1].rotation.set(-2.1, 0, 0.6); }
    else if (t < SNZ.race[0]) { face(zoe, 'squint'); u.body.rotation.x = 0.2; u.arms[0].rotation.x = 0.4; u.arms[1].rotation.x = -0.5; if (u.nose) u.nose.scale.setScalar(1 + 0.2 * Math.abs(Math.sin(t * 30))); }
    else { // crouch, head whips back over her shoulder toward the lake
      sneeze(zoe, t, SNZ.race[0], SNZ.race[1]);
      const k = ease((t - SNZ.race[0]) / 0.5); u.body.rotation.y = -1.4 * k; u.headP.rotation.y = -1.6 * k; u.legs[0].rotation.x = -0.6; u.legs[1].rotation.x = 0.4;
      poofOut(zoe, t, SNZ.race[2]);
    }
  } else if (t < POP.fin) { // in the lake
    const d = t - POP.lake; yaw = -Math.PI / 2;
    if (t < SPLASH_LAKE) { pos = ZLAKE.clone().add(V(0, 5.5 - 8.1 * clamp(d / 0.24) ** 2, 0)); face(zoe, 'shock'); u.arms[0].rotation.z = -2.6; u.arms[1].rotation.z = 2.6; }
    else { pos = ZLAKE.clone().add(V(0, 0.12 * Math.sin(t * 4), 0)); LILYPAD.visible = true; }
    popIn(zoe, t, POP.lake);
    if (t >= SPLASH_LAKE && t < 23.653) { face(zoe, t < 22.318 ? 'meh' : 'sad'); u.headP.rotation.z = 0.1 * Math.sin(t * 3); u.arms[0].rotation.z = -0.3; u.arms[1].rotation.z = 0.3; }
    else if (t >= 23.653 && t < 24.902) { face(zoe, t < 24.2 ? 'meh' : 'determined'); u.headP.rotation.x = -0.1; u.arms[1].rotation.set(-2.2, 0, 0.3); u.headP.rotation.z = 0.15 * ease((t - 23.65) / 0.4); }
    else if (t >= 24.902 && t < 26.182) { face(zoe, 'cross'); u.headP.rotation.x = 0.22; u.arms[0].rotation.z = -0.4; u.arms[1].rotation.z = 0.4; }
    else if (t >= 26.182 && t < 28.296) { // the arrow from her nose: she looks left, right
      face(zoe, 'shock'); setArrow(lerp(0, 4.5, easeOut((t - 26.182) / 0.4))); u.headP.rotation.y = 0.75 * Math.sin((t - 26.182) * 3.0); u.headP.rotation.x = 0.05;
      if (t > 27.2) { face(zoe, 'happy'); u.body.position.y = 2 + 0.15 * Math.abs(Math.sin(t * 8)); }
    } else if (t >= 28.296 && t < 29.899) { // turns to the finish line, arrow shoots out
      yaw = lerp(-Math.PI / 2, Math.PI / 2, ease((t - 28.296) / 0.45)); face(zoe, 'determined');
      setArrow(lerp(4.5, 88, easeOut((t - 28.75) / 0.6))); u.headP.rotation.x = -0.02;
    } else if (t >= 29.899) {
      yaw = Math.PI / 2; HANDFLOWER.visible = true; setArrow(t < 30.0 ? 88 : 0);
      const k = ease((t - 29.899) / 0.3); u.arms[1].rotation.set(-2.5 * k, 0, 0.35 * k + 0.1);
      if (t < SNZ.lily[0]) face(zoe, 'happy'); else sneeze(zoe, t, SNZ.lily[0], SNZ.lily[1]);
      u.headP.rotation.x = Math.max(-0.1, u.headP.rotation.x * 0.5); // keep the nose aimed
      poofOut(zoe, t, SNZ.lily[2]);
    }
  } else if (t < 32.561) { // FIRST PLACE - breaks the tape
    pos = ZFIN.clone().add(V(Math.min(2.5, (t - POP.fin) * 4), 0, 0)); yaw = Math.PI / 2;
    face(zoe, 'laugh'); wave2(zoe, t); hop(zoe, t, 7, 0.9); popIn(zoe, t, POP.fin);
  } else { // on the pedestal with the golden sneaker
    pos = PED.clone().add(V(0, 1.55, 0)); yaw = -0.4;
    face(zoe, t < 34.545 ? 'laugh' : 'shock'); hop(zoe, t, 6, 0.7);
    u.arms[1].rotation.set(0, 0, 2.9 + 0.1 * Math.sin(t * 10)); u.arms[0].rotation.set(0, 0, -1.2 - 0.6 * Math.sin(t * 10));
    if (t > 34.545) { u.body.position.y = 2; u.arms[0].rotation.set(0, 0, -0.4); u.headP.rotation.y = -0.9; }
  }
  zoe.position.copy(pos); zoe.rotation.y = yaw;
}

function animMayor(t) {
  resetPose(mayor); const u = mayor.userData;
  const fp = PL.clone().add(V(3.5, WATER_Y + 0.1 + 0.08 * Math.sin(t * 2.5), -0.5));
  let rock = 0;
  if (t > SPLASH_POOL) { const d = t - SPLASH_POOL; rock = 0.35 * Math.exp(-d * 2.5) * Math.sin(d * 14); fp.x += 1.2 * easeOut(d / 0.6); }
  FLOAT.position.copy(fp); FLOAT.rotation.set(rock * 0.5, -0.9, rock);
  mayor.position.copy(fp).add(V(0, -0.85, 0)); mayor.rotation.set(rock * 0.5, -1.27, rock);
  u.legs[0].rotation.x = -1.45; u.legs[1].rotation.x = -1.45; u.body.position.y = 2;
  face(mayor, 'happy'); u.arms[0].rotation.set(-0.2, 0, -1.4); u.arms[1].rotation.set(-0.2, 0, 1.4); // chilling
  if (t > SPLASH_POOL) { face(mayor, 'shock'); u.arms[0].rotation.set(0, 0, -2.6 - 0.2 * Math.sin(t * 20)); u.arms[1].rotation.set(0, 0, 2.6 + 0.2 * Math.sin(t * 21)); u.headP.rotation.x = 0.15; }
  state.mface.copy(mayor.position).add(V(0, 4.8, 0));
}
function animVendor(t) {
  resetPose(vendor); const u = vendor.userData; idle(vendor, t, 2);
  vendor.position.copy(HD).add(V(0, 0, -2.2)); vendor.rotation.y = 0;
  face(vendor, 'happy');
  const shake = t > 6.6 && t < 7.5; u.arms[1].rotation.set(-1.9 + (shake ? 0.35 * Math.sin(t * 34) : 0), 0, 0.15);
  if (t > SNZ.pep[1]) { face(vendor, 'shock'); u.arms[0].rotation.z = -1.4; }
}
function animCat(t) {
  const u = CAT.userData; CAT.visible = t > 3.4 && t < 5.68;
  const sp = 4.0; let x;
  if (t < 4.6) x = lerp(5, ZW1.x + 1.8, clamp((t - 3.4) / 1.2)); else x = ZW1.x + 1.8 + 0.2 * Math.sin((t - 4.6) * 6);
  CAT.position.set(x, 0.3, ZW1.z - 0.2); CAT.rotation.set(0, Math.PI, 0);
  const walking = t < 4.6; u.legs.forEach((l, i) => l.rotation.z = walking ? 0.6 * Math.sin(t * 14 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) : 0);
  u.tail.rotation.z = -0.4 + 0.35 * Math.sin(t * 5); u.head.rotation.y = 0;
  if (t >= 4.6 && t < SNZ.cat[1]) { CAT.rotation.x = 0.1 * Math.sin(t * 10); u.head.rotation.x = 0.3 * Math.sin(t * 8); }
  if (t >= SNZ.cat[1]) { const d = t - SNZ.cat[1]; CAT.position.y = 0.3 + 2.4 * Math.sin(Math.PI * clamp(d / 0.45)); CAT.scale.set(1, 1.25, 1); u.tail.rotation.z = -1.4; }
  else CAT.scale.set(1, 1, 1);
}
function animBus(t) { BUS.position.set(busX(t), 0, BUS_Z); BUS.visible = t > 7.5 && t < 11.395; }
function animKids(t) {
  KIDS.forEach((k, i) => {
    const u = k.userData; resetPose(k); idle(k, t, i * 2); face(k, 'happy');
    if (t < 11.395) { // bus stop: point up at Zoe and laugh
      k.position.copy(BSTOP).add(V(-3 + i * 3, 0, 0.6)); k.rotation.y = Math.PI + (i - 1) * 0.3;
      if (t > 9.0) { laughPose(k, t + i); u.headP.rotation.x = -0.5; pointPose(k, t); }
      return;
    }
    const z = KID_LANES[i]; let x = START_X - 1.2, yaw = Math.PI / 2;
    const run1 = (tt) => START_X - 1.2 + 7 * (tt - GO_T) * clamp((tt - GO_T) / 0.6 + 0.3);
    const X_L = run1(LAUGH0);
    if (t < 18.556) { // stretching / warming up
      if (i === 0) { u.arms[0].rotation.set(0, 0, -2.6 - 0.2 * Math.sin(t * 6)); u.body.rotation.z = 0.25 * Math.sin(t * 3); }
      if (i === 1) { hop(k, t, 7, 0.5); face(k, 'laugh'); }
      if (i === 2) { u.body.rotation.x = 0.4 + 0.25 * Math.sin(t * 4); u.arms[0].rotation.x = -1.2; u.arms[1].rotation.x = -1.2; }
      if (t > 16.9 && t < 17.7) { u.headP.rotation.y = -0.6; }
    } else if (t < GO_T) { face(k, 'determined'); if (t > 19.22) { u.body.rotation.x = 0.5; u.body.position.y = 1.7; u.legs[0].rotation.x = -0.7; u.legs[1].rotation.x = 0.5; u.arms[0].rotation.x = 0.6; u.arms[1].rotation.x = -0.6; } }
    else if (t < LAUGH0) { x = run1(t); run(k, t + i * 0.3, 16, 1.1); face(k, 'determined'); }
    else if (t < LAUGH1) { x = X_L; yaw = -Math.PI / 2 + (i - 1) * 0.3; laughPose(k, t + i); pointPose(k, t); }
    else if (t < 32.0) { x = X_L + 5.4 * (t - LAUGH1); run(k, t + i * 0.3, 16, 1.1); face(k, t > 31.6 ? 'shock' : 'determined'); x = Math.min(x, FIN_X - 1.5 + i * 0.4); if (t > 31.65) { run(k, t, 6, 0.3); } }
    else { // cheering around the pedestal
      const ang = [-1.0, 0.2, 1.3][i]; x = PED.x + 5.5 * Math.cos(ang); const zz = PED.z + 5.5 * Math.sin(ang);
      k.position.set(x, 0, zz); k.rotation.y = Math.atan2(PED.x - x, PED.z - zz); face(k, 'laugh'); hop(k, t + i * 0.3, 7, 0.9); wave2(k, t + i);
      if (t > 34.545) { u.headP.rotation.y = 0; face(k, 'shock'); u.body.position.y = 2; }
      return;
    }
    k.position.set(x, 0, z); k.rotation.y = yaw;
  });
}
function animCoach(t) {
  const u = coach.userData; resetPose(coach); idle(coach, t, 5); face(coach, 'happy'); FLAG.visible = false;
  let pos, yaw;
  const LINE_Z0 = 292.8, LINE_Z1 = 307.0;
  if (t < 14.882) { pos = V(START_X + 4, 0, 290); yaw = -0.6; talk(coach, t, 0.5); }
  else if (t < 16.956) { // walks down the start line placing flower pots
    const v = clamp((t - 14.882) / 1.95); pos = V(COACH_LINE_X, 0, lerp(LINE_Z0, LINE_Z1, v)); yaw = 0;
    walk(coach, t, 10); const near = POT_T.some(pt => t > pt - 0.18 && t < pt + 0.12);
    u.arms[0].rotation.set(-1.0, 0, -0.1); u.arms[1].rotation.set(-1.0, 0, 0.1);
    if (near) { u.body.rotation.x = 0.55; u.arms[0].rotation.x = -0.4; u.arms[1].rotation.x = -0.4; yaw = -Math.PI / 2 * 0.7; }
    face(coach, 'happy');
  } else if (t < 34.545) {
    pos = V(COACH_LINE_X + 0.5, 0, LINE_Z1 + 1.2); yaw = -Math.PI / 2 - 0.5;
    if (t > 18.4 && t < GO_T) { FLAG.visible = true; const up = ease((t - 18.4) / 0.25); u.arms[1].rotation.set(0, 0, 0.3 + 2.6 * up); face(coach, 'determined'); if (t > 19.22) u.arms[1].rotation.z = 2.95; }
    if (t >= GO_T && t < LAUGH0) { FLAG.visible = true; const dn = ease((t - GO_T) / 0.15); u.arms[1].rotation.set(-1.6 * dn, 0, 2.9 * (1 - dn) + 0.2); face(coach, 'shock'); yaw = -Math.PI / 2 - 0.5 + 1.0 * ease((t - GO_T - 0.4) / 0.4); }
    if (t >= LAUGH0 && t < LAUGH1) { laughPose(coach, t); yaw = -Math.PI / 2 - 1.6; u.arms[0].rotation.set(-0.6, 0, -0.2); u.arms[1].rotation.set(-0.6, 0, 0.2); u.body.rotation.x = 0.2 + 0.1 * Math.sin(t * 18); }
    if (t >= LAUGH1) { yaw = Math.PI / 2 - 0.4; face(coach, t > 31.6 ? 'shock' : 'happy'); }
  } else if (t < 36.35) { // sniffs a flower pot, looks up at the moon -> ACHOO
    pos = V(COACH_LINE_X + 0.4, 0, LANES[3] + 1.6); yaw = 0.15;
    u.arms[0].rotation.set(-1.5, 0, -0.15); u.arms[1].rotation.set(-1.5, 0, 0.15);
    if (t < SNZ.coach[0] + 0.05) face(coach, 'happy');
    else { sneeze(coach, t, SNZ.coach[0], SNZ.coach[1]); if (t < SNZ.coach[1]) { u.headP.rotation.x = -0.75 * ease((t - SNZ.coach[0]) / 0.4); } else u.headP.rotation.x = -0.55; }
    poofOut(coach, t, SNZ.coach[2]);
  } else { // on the moon
    const d = t - POP.moon; pos = MN.clone().add(V(0, 3.2 * Math.abs(Math.sin(Math.min(d, 1.2) * 2.6)) * Math.exp(-d * 1.2), 0)); yaw = 0.35;
    popIn(coach, t, POP.moon); face(coach, d < 0.5 ? 'shock' : 'sad');
    u.legs[0].rotation.x = 0.25 * Math.sin(d * 3); u.legs[1].rotation.x = -0.25 * Math.sin(d * 3);
    if (t > 36.878) { u.arms[1].rotation.set(0, 0, 2.5 + 0.3 * Math.sin(t * 6)); u.headP.rotation.x = -0.25; u.headP.rotation.z = 0.12; }
  }
  coach.position.copy(pos); coach.rotation.y = yaw;
  // the pot he sniffs rides in his hands, then drops
  COACHPOT.position.set(START_X + 1.6, 0, LANES[3]); COACHPOT.rotation.set(0, 0, 0);
  if (t >= 34.545 && t < SNZ.coach[2]) { const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); COACHPOT.position.copy(pos).addScaledVector(fw, 1.5).add(V(0, 3.0, 0)); }
  if (t >= SNZ.coach[2]) { const d = t - SNZ.coach[2]; const fw = V(Math.sin(0.15), 0, Math.cos(0.15)); const p0 = V(COACH_LINE_X + 0.4, 0, LANES[3] + 1.6).addScaledVector(fw, 1.5); COACHPOT.position.copy(p0).add(V(0, Math.max(0, 3.0 - 0.5 * 30 * d * d), 0)); COACHPOT.rotation.z = Math.min(1.4, d * 5); }
}
function animProps(t) {
  POTS.forEach((p, i) => { if (i === 3 && t >= 34.545) return; const d = t - POT_T[i]; const s = d < 0 ? 0.001 : elastic(d / 0.35); p.scale.setScalar(Math.max(0.001, s)); p.position.set(START_X + 1.6, 0, LANES[i]); p.rotation.set(0, 0, 0.05 * Math.sin(t * 3 + i)); });
  POTS[3].scale.setScalar(Math.max(0.001, t < POT_T[3] ? 0.001 : elastic((t - POT_T[3]) / 0.35)));
  // finish tape breaks when Zoe pops through
  const tb = t - (POP.fin + 0.08);
  TAPE[0].rotation.x = tb > 0 ? -Math.min(1.45, tb * 6) : 0; TAPE[1].rotation.x = tb > 0 ? Math.min(1.45, tb * 6) : 0;
  // golden sneaker: spins on the pedestal, then in Zoe's raised hand
  if (t < 32.561) { SNEAKER.position.copy(PED).add(V(0, 1.6 + 0.25 * Math.sin(t * 3), 0)); SNEAKER.rotation.set(0, t * 1.6, 0); SNEAKER.scale.setScalar(1); }
  else { const hp = V(0, -1.9, 0); zoe.userData.arms[1].updateMatrixWorld(true); zoe.userData.arms[1].localToWorld(hp); SNEAKER.position.copy(hp).add(V(0, 0.4, 0)); SNEAKER.rotation.set(0, -0.4, 0.2); SNEAKER.scale.setScalar(0.9); }
  SPARK_SNK.visible = t > 13.0 && t < 14.9; SPARK_SNK.position.copy(SNEAKER.position).add(V(0.8, 1.2 + 0.2 * Math.sin(t * 9), 0.6)); SPARK_SNK.rotation.set(t * 3, t * 4, 0); SPARK_SNK.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(t * 9)));
  // duck paddles next to Zoe and quacks
  DUCK.position.copy(LK).add(V(-1.0 + 0.4 * Math.sin(t * 1.3), WATER_Y - 0.2 + 0.05 * Math.sin(t * 4), -2.8)); DUCK.rotation.y = 0.9 + 0.2 * Math.sin(t * 1.3);
  DUCK.userData.bk.scale.y = (t > 21.4 && t < 22.2) ? 1 + 1.5 * Math.abs(Math.sin(t * 20)) : 1;
  LILY.forEach((l, i) => l.rotation.y = t * 0.2 + i);
  TRAIL.visible = t > 35.687 && t < 36.3; { const v = clamp((t - 35.687) / 0.6); const a = V(COACH_LINE_X, 6, LANES[3]); TRAIL.position.copy(a.lerp(SKYMOON.position, easeOut(v))); TRAIL.scale.setScalar(lerp(1.2, 3.5, v)); }
}
function animFX(t) {
  // teleport bursts
  BURSTS.forEach((b, bi) => {
    const dt = t - b.t;
    for (let i = 0; i < NSP; i++) {
      const idx = bi * NSP + i;
      if (dt < 0 || dt > 0.75) { HIDE(); sparks.setMatrixAt(idx, _m); continue; }
      const v = SPV[i]; const sc = (1 - dt / 0.75) * (0.7 + 0.6 * Math.abs(Math.sin(i + dt * 20)));
      _p.copy(b.p).add(V(v.x * easeOut(dt / 0.5), v.y * dt + 2.8 - 2 * dt * dt, v.z * easeOut(dt / 0.5)));
      _e.set(t * 6 + i, t * 5, i); _q.setFromEuler(_e); _m.compose(_p, _q, _s.set(sc, sc, sc)); sparks.setMatrixAt(idx, _m);
    }
    for (let i = 0; i < 8; i++) {
      const idx = bi * 8 + i;
      if (dt < 0 || dt > 0.5) { HIDE(); puffs.setMatrixAt(idx, _m); continue; }
      const a = i / 8 * 6.28; const r = 1.6 * easeOut(dt / 0.35); const sc = (0.95 - 0.7 * (dt / 0.5)) * Math.sin(Math.PI * clamp(dt / 0.5 + 0.1));
      _p.copy(b.p).add(V(Math.cos(a) * r, 2.6 + Math.sin(a * 2) * 0.8, Math.sin(a) * r)); _m.compose(_p, _q.identity(), _s.set(sc, sc, sc)); puffs.setMatrixAt(idx, _m);
    }
  });
  for (let i = BURSTS.length * NSP; i < 16 * NSP; i++) { HIDE(); sparks.setMatrixAt(i, _m); }
  for (let i = BURSTS.length * 8; i < 16 * 8; i++) { HIDE(); puffs.setMatrixAt(i, _m); }
  sparks.instanceMatrix.needsUpdate = true; puffs.instanceMatrix.needsUpdate = true;
  // splashes
  SPLASHES.forEach((s, si) => {
    for (let i = 0; i < 50; i++) {
      const dt = t - s.t, idx = si * 50 + i;
      if (dt < 0 || dt > 1.3) { HIDE(); drops.setMatrixAt(idx, _m); continue; }
      const v = DRV[i]; _p.copy(s.p).add(V(v.x * dt * 1.6, Math.max(-1, v.y * dt - 0.5 * 22 * dt * dt), v.z * dt * 1.6));
      const sc = 1.4 * (1 - dt / 1.3) + 0.3; _m.compose(_p, _q.identity(), _s.set(sc, sc * 1.4, sc)); drops.setMatrixAt(idx, _m);
    }
  });
  drops.instanceMatrix.needsUpdate = true;
  // pepper cloud from the shaker to Zoe's nose
  { const sp = V(); SHAKER.updateMatrixWorld(true); SHAKER.localToWorld(sp.set(0, -0.8, 0)); const tgt = ZHD.clone().add(V(0, 4.7, 0));
    for (let i = 0; i < 60; i++) { const ts = 6.65 + i * 0.012, dt = t - ts; if (dt < 0 || dt > 0.6 || t > SNZ.pep[2]) { HIDE(); pepper.setMatrixAt(i, _m); continue; } const u = clamp(dt / 0.45); _p.copy(sp).lerp(tgt, u).add(V(Math.sin(i * 7.1) * 0.6 * u, Math.sin(i * 3.3 + t * 5) * 0.4, Math.cos(i * 5.3) * 0.6 * u)); _m.compose(_p, _q.identity(), _s.set(1, 1, 1)); pepper.setMatrixAt(i, _m); }
    pepper.instanceMatrix.needsUpdate = true; }
  // pollen drifting off the flower pots (to Zoe at the line, then to the coach)
  for (let i = 0; i < 60; i++) {
    const pot = POTS[i % 3 === 0 ? 1 : (i % 3 === 1 ? 2 : 0)]; const on = (t > 16.9 && t < 20.05) || (t > 34.4 && t < 35.3);
    if (!on) { HIDE(); pollen.setMatrixAt(i, _m); continue; }
    const ph = (t * 0.45 + i / 60) % 1; const base = (t > 34) ? COACHPOT.position : pot.position;
    _p.copy(base).add(V(-ph * 1.6 + Math.sin(i * 3 + t * 2) * 0.5, 2.0 + ph * 3.0, Math.cos(i * 2.1 + t * 1.7) * 0.8 + (i % 5 - 2) * 0.3)); _m.compose(_p, _q.identity(), _s.setScalar(1 + 0.5 * Math.sin(i))); pollen.setMatrixAt(i, _m);
  }
  pollen.instanceMatrix.needsUpdate = true;
  // confetti at the finish
  for (let i = 0; i < 200; i++) { const c = CONF[i]; const dt = t - (POP.fin + 0.1); if (dt < 0 || t > 34.545) { HIDE(); confetti.setMatrixAt(i, _m); continue; } _p.set(FIN_X + 4 + c.p.x + Math.sin(t * 2 + c.ph) * 0.8, Math.max(0.1, c.p.y - c.s * dt), 300 + c.p.z); _e.set(t * 6 + c.ph, t * 4, c.ph); _q.setFromEuler(_e); _m.compose(_p, _q, _s.set(2.2, 2.2, 2.2)); confetti.setMatrixAt(i, _m); }
  confetti.instanceMatrix.needsUpdate = true;
}
// register bursts (out where they vanish, in where they appear) and splashes
const addB = (t, p) => { BURSTS.push({ t, p }); EVENTS.push({ t, type: 'poof' }); };
addB(SNZ.hook[2], ZS); addB(POP.road, ZR); addB(SNZ.cat[2], ZW1); addB(POP.pool, ZPOOL.clone().add(V(0, 5.5, 0))); addB(SNZ.pep[2], ZHD);
addB(POP.bus, V(busX(POP.bus) - 1, BUS_ROOF, BUS_Z)); addB(SNZ.race[2], ZSTART); addB(POP.lake, ZLAKE.clone().add(V(0, 5.5, 0)));
addB(SNZ.lily[2], ZLAKE.clone().add(V(0, 2.6, 0))); addB(POP.fin, ZFIN); addB(SNZ.coach[2], V(COACH_LINE_X + 0.4, 0, LANES[3] + 1.6)); addB(POP.moon, MN);
SPLASHES.push({ t: SPLASH_POOL, p: ZPOOL.clone().setY(WATER_Y) }, { t: SPLASH_LAKE, p: ZLAKE.clone().setY(WATER_Y) });
EVENTS.push({ t: SPLASH_POOL, type: 'splash' }, { t: SPLASH_LAKE, type: 'splash' }, { t: GO_T, type: 'whistle' }, { t: POP.fin + 0.08, type: 'tape' }, { t: 9.3, type: 'brake' }, { t: SNZ.cat[1] + 0.05, type: 'meow' }, { t: 21.5, type: 'quack' }, { t: 37.2, type: 'sadwhistle' });
POT_T.forEach(t => EVENTS.push({ t, type: 'pop' }));

// ---------- shots ----------
const S = [];
const shot = (t0, t1, fn, fov = 50) => S.push({ t0, t1, fn, fov });
const P = (a, b, u) => a.clone().lerp(b, ease(u));
const rel = (o, fwd, side, y) => { const yw = o.rotation.y; return o.position.clone().addScaledVector(V(Math.sin(yw), 0, Math.cos(yw)), fwd).addScaledVector(V(Math.cos(yw), 0, -Math.sin(yw)), side).add(V(0, y, 0)); };
const relP = (p, yw, fwd, side, y) => p.clone().addScaledVector(V(Math.sin(yw), 0, Math.cos(yw)), fwd).addScaledVector(V(Math.cos(yw), 0, -Math.sin(yw)), side).add(V(0, y, 0));
const ZF = () => state.zface.clone(), CF = () => state.cface.clone();
const kidF = i => KIDS[i].position.clone().add(V(0, 4.6, 0));
// 0.00 hook: extreme close-up, already pushing in, nose twitching
shot(0, 0.868, u => [P(relP(ZS, 0.25, 4.4, -0.4, 4.2), relP(ZS, 0.25, 3.5, -0.3, 4.4), u), ZS.clone().add(V(0, 4.75, 0))], 42);
shot(0.868, 1.88, u => [P(relP(ZS, 0.25, 6.5, 2.6, 1.6), relP(ZS, 0.25, 6.0, 2.0, 1.4), u), ZS.clone().add(V(0, 3.9, 0))], 52);        // ACHOO -> poof
shot(1.88, 2.689, u => [P(ZR.clone().add(V(-7, 2.2, -4.5)), ZR.clone().add(V(-6, 2.0, -4)), u), ZR.clone().add(V(0, 3, 0))], 52);      // TELEPORT - pops in on the road
shot(2.689, 3.5, u => [rel(zoe, 6.5, -2.5, 3.4), ZF().add(V(0, -1.2, 0))], 50);                                                       // allergic - walking
shot(3.5, 4.447, u => [P(rel(zoe, 3.2, 1.2, 4.6), rel(zoe, 2.4, 0.9, 4.7), u), ZF()], 46);                                             // to EVERYTHING - nose
shot(4.447, 4.968, u => [P(ZW1.clone().add(V(6.5, 1.6, 4.8)), ZW1.clone().add(V(6.0, 1.7, 4.3)), u), ZW1.clone().add(V(1.0, 2.6, 0))], 55); // CATS?
shot(4.968, 5.68, u => [rel(zoe, 2.2, -4.6, 4.2), ZF().add(V(0, -0.6, 0))], 50);                                                       // ACHOO (cat jumps)
shot(5.68, 6.3, u => [P(PL.clone().add(V(-9, 6, 13)), PL.clone().add(V(-8, 5.4, 12)), u), PL.clone().add(V(0, 1.5, 0))], 55);           // the mayor's POOL
shot(6.3, 6.87, u => [rel(mayor, 4.6, 1.4, 4.9), state.mface.clone()], 50); // mayor shocked
shot(6.87, 7.442, u => [P(HD.clone().add(V(-7.5, 4.2, 1.6)), HD.clone().add(V(-6.8, 4.3, 1.4)), u), HD.clone().add(V(0, 3.9, 0.6))], 52); // PEPPER? (over the vendor)
shot(7.442, 7.9, u => [relP(ZHD, Math.PI, 4.0, 1.3, 4.3), ZHD.clone().add(V(0, 4.5, 0))], 46);                                         // ACHOO
shot(7.9, 8.6, u => [V(busX(t_) + 4, 5.0, BUS_Z - 12), V(busX(t_), 7.0, BUS_Z)], 58);                                                  // bus side tracking
shot(8.6, 9.35, u => [V(busX(t_) + 14, 1.2, BUS_Z + 5), V(busX(t_) - 1, 8.0, BUS_Z)], 55);                                             // low front: she windmills
shot(9.35, 10.3, u => [V(16.5, 4.6, 15.5), V(23, 5.2, BUS_Z + 2)], 50);                                                       // kids point & laugh
shot(10.3, 11.395, u => [P(rel(zoe, 5.2, 0.8, 4.6), rel(zoe, 4.4, 0.6, 4.5), u), ZF()], 48);                                           // SNEEZY ZOE
shot(11.395, 12.3, u => [P(V(-12, 22, 262), V(-14, 14, 268), u), V(-6, 3, 302)], 60);                                                  // field day crane down
shot(12.3, 13.218, u => [P(V(START_X + 11, 3.0, 297), V(START_X + 10, 3.1, 297.5), u), V(START_X - 1, 3.0, 300)], 58);                    // racers stretching
shot(13.218, 14.0, u => [P(PED.clone().add(V(-4.5, 3.2, 5.5)), PED.clone().add(V(-3.2, 2.9, 4.0)), u), SNEAKER.position.clone().add(V(0, 0.4, 0))], 45); // golden sneaker
shot(14.0, 14.882, u => [P(rel(zoe, 4.6, -1.2, 4.6), rel(zoe, 3.8, -1.0, 4.6), u), ZF()], 48);                                        // determined
shot(14.882, 15.9, u => [V(COACH_LINE_X + 8, 3.0, coach.position.z + 3), coach.position.clone().add(V(0, 2.5, 0))], 52);              // coach places flowers
shot(15.9, 16.956, u => [P(V(START_X + 4.6, 0.7, LANES[1] + 1.6), V(START_X + 4.2, 0.8, LANES[1] + 1.2), u), V(START_X, 2.4, LANES[1])], 55); // pot at her feet
shot(16.956, 17.719, u => [P(rel(zoe, 3.6, 0.6, 4.4), rel(zoe, 2.9, 0.5, 4.5), u), ZF()], 46);                                         // OH NO
shot(17.719, 18.556, u => [P(POTS[1].position.clone().add(V(2.6, 2.4, 1.2)), POTS[1].position.clone().add(V(2.0, 2.2, 0.9)), u), POTS[1].position.clone().add(V(0, 1.9, 0))], 50); // FLOWERS
shot(18.556, 19.22, u => [rel(coach, 5.5, -1.0, 1.6), coach.position.clone().add(V(0, 5.2, 0))], 55);                // READY (low angle, flag up)
shot(19.22, 19.919, u => [P(V(START_X + 6.5, 1.4, 300), V(START_X + 5.5, 1.5, 300), u), V(START_X - 1.2, 2.6, 300)], 60);                                                // SET - along the line
shot(19.919, 20.376, u => [relP(ZSTART, Math.PI / 2, -4.6, 0.8, 4.8), ZSTART.clone().add(V(0, 4.0, 0))], 50);                                                                         // ACHOO
shot(20.376, 21.135, u => [P(LK.clone().add(V(16, 5, 12)), LK.clone().add(V(14, 5, 10.5)), u), LK.clone().add(V(0, 2.4, 0))], 55);     // WRONG WAY - lake splash
shot(21.135, 22.318, u => [P(ZLAKE.clone().add(V(-8.0, 3.4, 2.8)), ZLAKE.clone().add(V(-7.0, 3.3, 2.4)), u), ZLAKE.clone().add(V(0, 3.4, 0.9))], 48); // in the lake + duck
shot(22.318, 23.0, u => [V(-24, 6, 289), V(-15, 3.2, 300)], 55);                                                                     // racers laugh
shot(23.0, 23.653, u => [coach.position.clone().add(V(-4, 4.4, -3.2)), CF()], 50);                                                     // coach laughs
shot(23.653, 24.3, u => [P(ZLAKE.clone().add(V(-5.2, 3.8, -1.2)), ZLAKE.clone().add(V(-4.6, 3.7, -1.0)), u), ZF()], 48);               // but then
shot(24.3, 24.902, u => [ZLAKE.clone().add(V(-4.6, 3.2, 3.4)), ZF()], 50);                                                              // noticed something
shot(24.902, 25.5, u => [P(ZLAKE.clone().add(V(-3.2, 3.6, 0)), ZLAKE.clone().add(V(-2.6, 3.6, 0)), u), ZF()], 46);                    // cross-eyed
shot(25.5, 26.182, u => [ZLAKE.clone().add(V(-2.8, 4.3, 3.8)), ZF()], 46);                                         // profile
shot(26.182, 27.2, u => [ZLAKE.clone().add(V(-4, 6.5, 6.5)), ZLAKE.clone().add(V(-2.5, 2.4, 0))], 55);                                // arrow from the nose
shot(27.2, 28.296, u => [ZLAKE.clone().add(V(5.5, 7.0, -3.0)), ZLAKE.clone().add(V(-7, 2.2, 0))], 52);                                 // OTS along the arrow
shot(28.296, 29.1, u => [P(ZLAKE.clone().add(V(4.5, 3.4, 4)), ZLAKE.clone().add(V(4.2, 3.4, 3.6)), u), ZF()], 50);                     // turns to the finish
shot(29.1, 29.899, u => [ZLAKE.clone().add(V(-3.2, 6.4, 1.8)), V(FIN_X, 2.4, 299)], 30);                                                // along the arrow to the finish line
shot(29.899, 30.951, u => [P(rel(zoe, 4.2, -1.4, 4.0), rel(zoe, 3.5, -1.1, 4.0), u), ZF().add(V(0, -0.4, 0))], 46);                   // sniffs a flower
shot(30.951, 31.614, u => [rel(zoe, 4.0, 1.5, 3.6), ZF().add(V(0, -0.2, 0))], 50);                                                       // ACHOO
shot(31.614, 32.561, u => [P(V(FIN_X + 9, 1.4, 296), V(FIN_X + 8, 1.4, 296.5), u), V(FIN_X, 3.2, 299.5)], 55);                         // FIRST PLACE
shot(32.561, 33.5, u => [P(PED.clone().add(V(-4.8, 2.2, 6.0)), PED.clone().add(V(-4.2, 2.6, 5.2)), u), PED.clone().add(V(0, 5.6, 0))], 52); // on the pedestal
shot(33.5, 34.545, u => [P(PED.clone().add(V(-10, 7, 10)), PED.clone().add(V(-11, 6.5, 11)), u), PED.clone().add(V(0, 3.5, 0))], 55);   // cheering
shot(34.545, 35.25, u => [coach.position.clone().add(V(4.6, 3.8, 2.6)), CF().add(V(0, -0.2, 0))], 48);                                  // coach sniffs, looks up
shot(35.25, 35.687, u => [V(COACH_LINE_X + 1, 1.2, LANES[3] - 4), V(COACH_LINE_X + 0.4, 6, LANES[3] + 4)], 60);                       // poof, pot drops
shot(35.687, 36.35, u => [P(V(COACH_LINE_X - 3, 3, LANES[3] - 12), V(COACH_LINE_X - 3, 3.5, LANES[3] - 10), u), SKYMOON.position.clone()], 24); // the MOON
shot(36.35, 36.878, u => [MN.clone().add(V(-6, 2.4, 9)), MN.clone().add(V(0, 3.0, 0))], 55);                                          // coach lands on the moon
shot(36.878, DUR, u => [P(MN.clone().add(V(4.5, 2.6, 11)), MN.clone().add(V(3.8, 2.8, 9.5)), Math.min(1, u * 1.2)), MN.clone().add(V(-1.5, 6.5, -4))], 55); // HE'S STILL UP THERE
let t_ = 0;

// ---------- captions ----------
const CAPS = [];
const VO = [];
const VOW = {"n1a": [0.031, 0.154, 0.277, 0.615], "n1b": [0.031, 0.154, 0.308, 0.831, 1.015, 1.631], "n2": [0.031, 0.185, 0.308, 0.8, 0.985, 1.662], "n3": [0.031, 0.431], "z1": [0.031, 0.585], "n4": [0.031, 0.185, 0.738, 1.077], "n5": [0.031, 0.41], "z2": [0.031, 0.359], "n6": [0.031, 0.246, 0.4, 0.462, 0.585, 0.892, 1.292], "n7": [0.031, 0.4, 0.646, 0.892, 1.446, 1.908], "n8a": [0.031, 0.205, 0.421, 0.575, 0.759, 0.975, 1.221, 1.344, 1.713], "n8b": [0.031, 0.246, 0.431, 0.585, 0.8, 1.077, 1.538], "n9": [0.031, 0.215, 0.4, 0.615, 0.769, 1.138, 1.231, 1.323, 1.631, 2.0], "z3a": [0.031, 0.215, 0.646], "z3b": [0.031, 0.738], "c1a": [0.031, 0.492], "c1b": [0.031, 0.4], "z4": [0.031, 0.359], "n10a": [0.031, 0.277, 0.677], "n10b": [0.031, 0.154, 0.431, 0.492, 0.585, 1.046], "n11": [0.031, 0.462, 0.646, 1.2], "n12": [0.031, 0.113, 0.236, 0.482, 0.667, 1.159], "n13a": [0.031, 0.277, 0.462, 0.646, 1.2], "n13b": [0.031, 0.185, 0.4, 0.954, 1.077, 1.262, 1.508, 1.723, 2.0], "n14a": [0.031, 0.102, 0.225, 0.533, 0.625, 0.81, 0.872, 0.964, 1.21, 1.518], "n14b": [0.031, 0.215, 0.482, 0.523, 0.954], "z5": [0.031, 0.585], "n15": [0.031, 0.338, 0.8], "n16": [0.031, 0.462, 0.831, 1.046, 1.138, 1.446, 1.877], "n17a": [0.031, 0.215, 0.338, 0.615, 1.077], "n17b": [0.031, 0.215, 0.431, 0.523, 0.646, 1.108], "n18": [0.031, 0.255, 0.408, 0.655, 1.024]};
const TL = {"n1a": 0.135, "n1b": 0.868, "n2": 2.689, "n3": 4.447, "z1": 4.968, "n4": 5.68, "n5": 6.87, "z2": 7.442, "n6": 7.9, "n7": 9.35, "n8a": 11.395, "n8b": 13.218, "n9": 14.882, "z3a": 16.956, "z3b": 17.719, "c1a": 18.556, "c1b": 19.22, "z4": 19.919, "n10a": 20.376, "n10b": 21.135, "n11": 22.318, "n12": 23.653, "n13a": 24.902, "n13b": 26.182, "n14a": 28.296, "n14b": 29.899, "z5": 30.951, "n15": 31.614, "n16": 32.561, "n17a": 34.545, "n17b": 35.687, "n18": 36.878};
const say = (id, text, opts = {}) => {
  const t0 = TL[id]; VO.push({ id, t: t0 });
  const ws = text.split(' '), st = VOW[id];
  if (!st || st.length !== ws.length + 1) { console.error('word count mismatch ' + id); return; }
  ws.forEach((w, i) => CAPS.push({ t0: (id === 'n1a' && i === 0) ? 0 : t0 + st[i], t1: t0 + (i + 1 < ws.length ? st[i + 1] : st[i + 1] + (opts.hold ?? 0.1)), w, ...opts }));
};
const ZO = { milo: 1 };
say('n1a', 'IN THIS TOWN,'); say('n1b', 'IF YOU SNEEZE, YOU TELEPORT!'); say('n2', "AND I'M ALLERGIC TO EVERYTHING.");
say('n3', 'CATS?'); say('z1', 'ACHOO!', ZO); say('n4', "THE MAYOR'S POOL!"); say('n5', 'PEPPER?'); say('z2', 'ACHOO!', ZO);
say('n6', 'ON TOP OF THE SCHOOL BUS!'); say('n7', 'EVERYONE CALLS ME SNEEZY ZOE.');
say('n8a', 'AND TODAY IS THE BIG FIELD DAY RACE.'); say('n8b', 'THE WINNER GETS THE GOLDEN SNEAKER!');
say('n9', 'THEN THE COACH PUT FLOWERS ON THE STARTING LINE.'); say('z3a', 'OH NO.', ZO); say('z3b', 'FLOWERS.', ZO);
say('c1a', 'READY!'); say('c1b', 'SET!'); say('z4', 'ACHOO!', ZO);
say('n10a', 'WRONG WAY!'); say('n10b', 'I LANDED IN THE LAKE!'); say('n11', 'EVERYONE WAS LAUGHING.');
say('n12', 'BUT THEN I NOTICED SOMETHING.'); say('n13a', 'EVERY TIME I SNEEZED,'); say('n13b', 'I LANDED EXACTLY WHERE MY NOSE WAS POINTING!');
say('n14a', 'SO I POINTED MY NOSE AT THE FINISH LINE,'); say('n14b', 'AND SNIFFED A FLOWER.'); say('z5', 'ACHOO!', ZO);
say('n15', 'FIRST PLACE!'); say('n16', 'SNEEZY ZOE WON THE GOLDEN SNEAKER!');
say('n17a', 'THEN THE COACH SNEEZED,'); say('n17b', 'WHILE LOOKING AT THE MOON.'); say('n18', "HE'S STILL UP THERE.", { hold: 0.3 });
CAPS.push({ t0: POP.road, t1: POP.road + 0.6, w: 'POOF!', sfx: 1 });
CAPS.push({ t0: SPLASH_POOL, t1: SPLASH_POOL + 0.7, w: 'SPLASH!', sfx: 1 });
CAPS.push({ t0: 9.25, t1: 9.9, w: 'SCREECH!', sfx: 1 });
CAPS.push({ t0: GO_T + 0.05, t1: GO_T + 0.6, w: 'GO!', sfx: 1 });
CAPS.push({ t0: SPLASH_LAKE, t1: SPLASH_LAKE + 0.5, w: 'SPLASH!', sfx: 1 });
CAPS.push({ t0: 21.45, t1: 22.2, w: 'QUACK!', sfx: 1 });
CAPS.push({ t0: POP.moon, t1: POP.moon + 0.5, w: 'BOING!', sfx: 1 });
function setCaption(t) {
  const c = t < END_T ? CAPS.filter(c => t >= c.t0 && t < c.t1 && !c.sfx).sort((x, y) => y.t0 - x.t0)[0] : null;
  const s2 = t < END_T ? CAPS.filter(c => t >= c.t0 && t < c.t1 && c.sfx)[0] : null;
  for (const [el, c2] of [[capEl, c], [sfxEl, s2]]) {
    if (!c2) { el.textContent = ''; continue; }
    el.textContent = c2.w;
    const dt = t - c2.t0; const s = 0.4 + 0.6 * elastic(dt / 0.35); const idx = CAPS.indexOf(c2);
    const rot = c2.sfx ? (idx % 2 ? -7 : 6) : (idx % 2 ? -3 : 3);
    el.style.transform = `scale(${t < 0.05 ? 1 : s}) rotate(${rot}deg) translateY(${-Math.sin(clamp(dt / 0.25) * Math.PI) * 30}px)`;
    el.style.color = c2.milo ? '#FFFFFF' : '#FFE419';
    el.style.fontSize = c2.w.length > 9 ? '128px' : c2.w.length > 7 ? '146px' : '170px';
    el.style.top = c2.sfx ? '330px' : '1180px';
  }
}
const sfxEl = document.createElement('div'); wrap.appendChild(sfxEl);
{ const cs = getComputedStyle(capEl); for (const k of ['position', 'left', 'right', 'top', 'textAlign', 'fontFamily', 'fontSize', 'lineHeight', 'color', 'webkitTextStroke', 'paintOrder', 'textShadow', 'letterSpacing', 'transformOrigin']) sfxEl.style[k] = cs[k]; }
const endEl = document.createElement('div');
endEl.style.cssText = 'position:absolute;inset:0;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;font-family:Lucky;text-align:center';
endEl.innerHTML = '<div id="e1" style="font-size:160px;line-height:1.05;color:#FFE419;-webkit-text-stroke:14px #111;paint-order:stroke fill">BLESS<br>YOU!</div><div id="e2" style="margin-top:70px;font-size:84px;line-height:1.1;color:#fff;-webkit-text-stroke:10px #111;paint-order:stroke fill">FOLLOW FOR A<br>NEW STORY<br>EVERY DAY!</div>';
wrap.appendChild(endEl);

// ---------- render ----------
const _wp = new THREE.Vector3();
window.renderAt = (t) => {
  t_ = t;
  animBus(t); animMayor(t); animVendor(t); animCat(t); animKids(t); animCoach(t); animZoe(t);
  scene.updateMatrixWorld(true);
  zoe.userData.face.getWorldPosition(_wp); state.zface.copy(_wp);
  coach.userData.face.getWorldPosition(_wp); state.cface.copy(_wp);
  animProps(t); animFX(t);
  const sh = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  const u = (t - sh.t0) / (sh.t1 - sh.t0);
  const [pos, tgt] = sh.fn(u);
  const lt = t - sh.t0; const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.1 : 0) * bounce);
  camera.position.copy(pos);
  camera.position.x += Math.sin(t * 1.7) * 0.06; camera.position.y += Math.sin(t * 2.3) * 0.05;
  let shake = 0;
  for (const e of EVENTS) { const d = t - e.t; if ((e.type === 'splash' || e.type === 'brake') && d >= 0 && d < 0.4) shake += (0.4 - d) * 0.8; }
  for (const k of Object.values(SNZ)) { const d = t - k[1]; if (d >= 0 && d < 0.3) shake += (0.3 - d) * 1.2; }
  const sc = Math.max(0.15, pos.distanceTo(tgt) / 20);
  camera.position.x += Math.sin(t * 90) * shake * 0.3 * sc; camera.position.y += Math.cos(t * 77) * shake * 0.3 * sc;
  camera.updateProjectionMatrix(); camera.lookAt(tgt);
  // the sun (and its shadow box) follows whatever the camera is looking at
  sun.position.copy(tgt).add(V(30, 60, 35)); sun.target.position.copy(tgt); sun.target.updateMatrixWorld();
  let fl = lt < 0.07 && sh.t0 > 0 ? 0.25 * (1 - lt / 0.07) : 0;
  for (const k of Object.values(SNZ)) { const d = t - k[2]; if (d >= 0 && d < 0.12) fl = Math.max(fl, 0.75 * (1 - d / 0.12)); }
  flashEl.style.opacity = fl.toFixed(3);
  setCaption(t);
  endEl.style.display = t >= END_T ? 'flex' : 'none';
  if (t >= END_T) {
    const dt = t - END_T;
    document.getElementById('e1').style.transform = `scale(${0.3 + 0.7 * elastic(dt / 0.5)})`;
    const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.45 ? 1 : 0; e2.style.transform = `scale(${0.3 + 0.7 * elastic((dt - 0.45) / 0.4)}) rotate(-4deg)`;
  }
  renderer.render(scene, camera);
};
for (const [k, v] of Object.entries(SNZ)) EVENTS.push({ t: v[1], type: 'sneeze', who: k });
window.EVENTS = EVENTS; window.VO = VO;
window.SHOTS = S.map(s => s.t0);
window.DUR = DUR;
window.READY = true;

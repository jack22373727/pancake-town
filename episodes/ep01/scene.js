import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

await document.fonts.load('100px Lucky');
const W = 1080, H = 1920, DUR = 50;
const BX = 300; // bedroom set offset
const wrap = document.getElementById('wrap');
const capEl = document.getElementById('cap');
const flashEl = document.getElementById('flash');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
wrap.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, W / H, 0.3, 5000);

// ---------- utils ----------
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(12345);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
const elastic = u => { u = clamp(u); return u === 0 ? 0 : u === 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI / 3)) + 1; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mats = {};
function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
  return mats[k];
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function mesh(geo, m, shadow = true) { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; return o; }
function rbox(w, h, d, color, r = 0.18) { return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), typeof color === 'object' ? color : mat(color)); }

// ---------- sky ----------
scene.background = canvasTex(4, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#5fc0ff'); gr.addColorStop(0.55, '#aee0ff'); gr.addColorStop(1, '#ffe0f2');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0xdff1ff, 0xffe2c8, 1.9));
const sun = new THREE.DirectionalLight(0xfff6e8, 2.4);
sun.position.set(30, 60, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 200 });
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun);

// ---------- town ----------
const town = new THREE.Group(); scene.add(town);
const grass = mesh(new THREE.CircleGeometry(84, 96), mat(0xa6e89a), false);
grass.rotation.x = -Math.PI / 2; town.add(grass);
const cobTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#e9d6c4'; g.fillRect(0, 0, w, h);
  const cols = ['#fbe3d6', '#efe6fa', '#fff1c9', '#dcf3e7', '#f9dce8', '#e4eefc'];
  const s = 64; const rr = rng(7);
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    const off = (y / s) % 2 ? s / 2 : 0;
    g.fillStyle = cols[Math.floor(rr() * cols.length)];
    g.beginPath(); g.roundRect(x + off + 4 - s / 2, y + 4, s - 8, s - 8, 14); g.fill();
    g.beginPath(); g.roundRect(x + off + 4 + s / 2, y + 4, s - 8, s - 8, 14); g.fill();
  }
}, [7, 7]);
const plaza = mesh(new THREE.CircleGeometry(23, 64), new THREE.MeshStandardMaterial({ map: cobTex, roughness: 0.8 }), false);
plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; town.add(plaza);

// fountain
const FOUNT = new THREE.Group(); town.add(FOUNT);
{
  const stone = mat(0xf2c9d8), stone2 = mat(0xffffff);
  const rim = mesh(new THREE.CylinderGeometry(4.3, 4.5, 1.25, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2c9d8, roughness: 0.6, side: THREE.DoubleSide }));
  rim.position.y = 0.62; FOUNT.add(rim);
  const lip = mesh(new THREE.TorusGeometry(4.35, 0.32, 12, 64), stone2); lip.rotation.x = Math.PI / 2; lip.position.y = 1.25; FOUNT.add(lip);
  const water = mesh(new THREE.CircleGeometry(4.25, 48), new THREE.MeshStandardMaterial({ color: 0x6fd3ff, roughness: 0.12, metalness: 0.1, emissive: 0x1a6f9a, emissiveIntensity: 0.25 }), false);
  water.rotation.x = -Math.PI / 2; water.position.y = 0.95; FOUNT.add(water);
  const col = mesh(new THREE.CylinderGeometry(0.55, 0.75, 3.2, 24), stone); col.position.y = 2.2; FOUNT.add(col);
  const bowl = mesh(new THREE.CylinderGeometry(1.9, 0.7, 0.7, 32), stone2); bowl.position.y = 3.8; FOUNT.add(bowl);
  const bw = mesh(new THREE.CircleGeometry(1.75, 32), mat(0x6fd3ff, { roughness: 0.1 }), false); bw.rotation.x = -Math.PI / 2; bw.position.y = 4.16; FOUNT.add(bw);
  const top = mesh(new THREE.SphereGeometry(0.5, 20, 16), mat(0xffe27a)); top.position.y = 4.9; FOUNT.add(top);
  const spray = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.6, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfeeff, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
  spray.position.y = 4.9; spray.rotation.x = Math.PI; FOUNT.add(spray);
}

// houses
const HOUSE_COLS = [[0xffc4d6, 0xff6f91], [0xbdf2d5, 0x3fbf8f], [0xd9c9ff, 0x8f6ae8], [0xffe0b3, 0xff9a4d], [0xc4e6ff, 0x4f9ee8], [0xfff3a6, 0xffc93c], [0xffd1f0, 0xe55fb4], [0xc9f7f2, 0x2fb5a8]];
const ROAD_A = Math.PI * 0.78;
const BOY_HOUSE_A = Math.atan2(16.25, 20.3);
const houseAngles = [BOY_HOUSE_A, 1.35, 1.95, 2.85 + 0.25, 3.75, 4.45, 5.1, 5.75];
const doors = [];
function windowMesh() {
  const g = new THREE.Group();
  g.add(rbox(1.5, 1.5, 0.2, 0xffffff, 0.08));
  const pane = mesh(new THREE.BoxGeometry(1.2, 1.2, 0.25), mat(0x8fd6ff, { roughness: 0.1, emissive: 0x2a6f99, emissiveIntensity: 0.2 }));
  g.add(pane);
  const bar1 = mesh(new THREE.BoxGeometry(1.2, 0.1, 0.3), mat(0xffffff)); g.add(bar1);
  const bar2 = mesh(new THREE.BoxGeometry(0.1, 1.2, 0.3), mat(0xffffff)); g.add(bar2);
  return g;
}
houseAngles.forEach((a, i) => {
  const [wc, rc] = HOUSE_COLS[i % HOUSE_COLS.length];
  const h = new THREE.Group();
  const Rr = 30.5;
  h.position.set(Rr * Math.sin(a), 0, Rr * Math.cos(a));
  h.rotation.y = a + Math.PI;
  const hh = 6 + (i % 3) * 1.2;
  const body = rbox(7.5, hh, 7, wc, 0.3); body.position.y = hh / 2; h.add(body);
  const roof = mesh(new THREE.ConeGeometry(6.2, 3.8, 4), mat(rc)); roof.rotation.y = Math.PI / 4; roof.position.y = hh + 1.9; h.add(roof);
  const chim = rbox(0.9, 2, 0.9, 0xffffff, 0.1); chim.position.set(1.8, hh + 2.4, -1); h.add(chim);
  const doorPivot = new THREE.Group(); doorPivot.position.set(-0.9, 0, 3.55); h.add(doorPivot);
  const door = rbox(1.8, 3.2, 0.25, rc, 0.1); door.position.set(0.9, 1.6, 0); doorPivot.add(door);
  const knob = mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xffd54a)); knob.position.set(1.5, 1.6, 0.18); doorPivot.add(knob);
  const frame = rbox(2.3, 3.5, 0.15, 0xffffff, 0.06); frame.position.set(0, 1.7, 3.5); h.add(frame);
  doors.push(doorPivot);
  for (const sx of [-2.4, 2.4]) { const w = windowMesh(); w.position.set(sx, hh - 2.2, 3.55); h.add(w); }
  if (hh > 7) { const w = windowMesh(); w.position.set(0, hh - 1.6, 3.55); w.scale.setScalar(0.7); h.add(w); }
  const step = rbox(2.6, 0.3, 1.2, 0xffffff, 0.1); step.position.set(0, 0.15, 4.0); h.add(step);
  // flower boxes
  for (const sx of [-2.4, 2.4]) {
    const fb = rbox(1.7, 0.4, 0.5, 0xffffff, 0.1); fb.position.set(sx, hh - 3.15, 3.8); h.add(fb);
    for (let k = 0; k < 4; k++) { const f = mesh(new THREE.SphereGeometry(0.2, 8, 6), mat([0xff5fa2, 0xffd23f, 0xff8c42, 0xb46bff][k])); f.position.set(sx - 0.6 + k * 0.4, hh - 2.85, 3.85); h.add(f); }
  }
  town.add(h);
});

// trees & hills & clouds
for (let i = 0; i < 26; i++) {
  const a = R() * Math.PI * 2; const r = 38 + R() * 30;
  if (Math.abs(((a - ROAD_A + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.2) continue;
  const t = new THREE.Group(); t.position.set(r * Math.sin(a), 0, r * Math.cos(a));
  const trunk = mesh(new THREE.CylinderGeometry(0.4, 0.55, 3, 10), mat(0xb5835a)); trunk.position.y = 1.5; t.add(trunk);
  const s = 2.2 + R() * 1.5;
  const can = mesh(new THREE.SphereGeometry(s, 20, 16), mat([0x7fdc8a, 0x5fcf9a, 0x9be07a, 0xffb3d1][i % 4])); can.position.y = 3 + s * 0.8; t.add(can);
  town.add(t);
}
for (let i = 0; i < 0; i++) {
  const a = i / 10 * Math.PI * 2 + 0.3; const r = 120;
  const hill = mesh(new THREE.SphereGeometry(30 + R() * 20, 24, 16), mat([0x9fe39a, 0x8fd9a8, 0xb4ea93][i % 3]), false);
  hill.position.set(r * Math.sin(a), -12, r * Math.cos(a)); hill.scale.y = 0.6; town.add(hill);
}
const clouds = [];
for (let i = 0; i < 9; i++) {
  const c = new THREE.Group();
  for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(3 + R() * 2.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 })); p.position.set(k * 3.2 - 6, R() * 1.5, R() * 2); c.add(p); }
  const a = R() * Math.PI * 2; c.position.set(70 * Math.sin(a), 42 + R() * 18, 70 * Math.cos(a));
  c.userData.base = c.position.clone(); clouds.push(c); scene.add(c);
}

// bunting
{
  const poles = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + Math.PI / 6;
    const p = V(21.5 * Math.sin(a), 0, 21.5 * Math.cos(a)); poles.push(p);
    const pole = mesh(new THREE.CylinderGeometry(0.22, 0.28, 11, 10), mat(0xffffff)); pole.position.set(p.x, 5.5, p.z); town.add(pole);
    const ball = mesh(new THREE.SphereGeometry(0.45, 12, 10), mat(0xffd23f)); ball.position.set(p.x, 11.2, p.z); town.add(ball);
  }
  const flagCols = [0xff6f91, 0xffd23f, 0x5fd3a5, 0x6fb7ff, 0xb98cff, 0xff9a4d].map(c => new THREE.Color(c));
  const pos = [], col = [];
  const strings = [];
  const addString = (a, b, ya, yb, sag) => {
    const n = Math.floor(a.distanceTo(b) / 1.15);
    const pts = [];
    for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(V(lerp(a.x, b.x, u), lerp(ya, yb, u) - sag * 4 * u * (1 - u), lerp(a.z, b.z, u))); }
    strings.push(new THREE.CatmullRomCurve3(pts));
    for (let k = 1; k < n; k++) {
      const u = k / n; const c = V(lerp(a.x, b.x, u), lerp(ya, yb, u) - sag * 4 * u * (1 - u), lerp(a.z, b.z, u));
      const dir = V(b.x - a.x, 0, b.z - a.z).normalize().multiplyScalar(0.45);
      const p1 = c.clone().sub(dir), p2 = c.clone().add(dir), p3 = c.clone().add(V(0, -1.1, 0));
      pos.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z);
      const cc = flagCols[(k + strings.length) % flagCols.length];
      for (let q = 0; q < 3; q++) col.push(cc.r, cc.g, cc.b);
    }
  };
  for (let i = 0; i < 6; i++) addString(poles[i], poles[(i + 1) % 6], 10.6, 10.6, 1.6);
  for (let i = 0; i < 3; i++) addString(poles[i], poles[i + 3], 10.8, 10.8, 2.6);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const flags = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, emissive: 0xffffff, emissiveIntensity: 0.08 }));
  flags.castShadow = true; town.add(flags);
  for (const c of strings) town.add(mesh(new THREE.TubeGeometry(c, 40, 0.04, 4), mat(0xffffff), false));
}

// lamp posts & benches
for (let i = 0; i < 4; i++) {
  const a = i / 4 * Math.PI * 2 + Math.PI / 4 + 0.1; const r = 15;
  const g = new THREE.Group(); g.position.set(r * Math.sin(a), 0, r * Math.cos(a));
  const p = mesh(new THREE.CylinderGeometry(0.15, 0.2, 5, 8), mat(0x6e7bd9)); p.position.y = 2.5; g.add(p);
  const l = mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(0xfff3b0, { emissive: 0xffe48a, emissiveIntensity: 0.5 })); l.position.y = 5.3; g.add(l);
  town.add(g);
}

// exit road, sign, pancake mountain
const ROAD_DIR = V(Math.sin(ROAD_A), 0, Math.cos(ROAD_A));
{
  const roadTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#d9d2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe27a'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 3, y, 6, 36); }, [1, 8]);
  const road = mesh(new THREE.PlaneGeometry(6, 60), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 }), false);
  road.rotation.set(-Math.PI / 2, 0, 0);
  const rg = new THREE.Group(); rg.rotation.y = ROAD_A; rg.add(road); road.position.set(0, 0.03, 52); town.add(rg);
  // sign
  const sg = new THREE.Group(); sg.position.copy(ROAD_DIR.clone().multiplyScalar(40)).add(V(Math.cos(ROAD_A) * 4.5, 0, -Math.sin(ROAD_A) * 4.5));
  sg.rotation.y = ROAD_A + Math.PI;
  const post = mesh(new THREE.CylinderGeometry(0.2, 0.2, 5.5, 8), mat(0xffffff)); post.position.y = 2.75; sg.add(post);
  const signTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#3fbf8f'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 30); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 92px Lucky, sans-serif'; g.textAlign = 'center'; g.fillText('TOWN EXIT', w / 2, 120);
    g.font = 'bold 64px Lucky, sans-serif'; g.fillText('\u2192', w / 2, 205);
  });
  const board = mesh(new THREE.BoxGeometry(4, 2, 0.2), [mat(0x3fbf8f), mat(0x3fbf8f), mat(0x3fbf8f), mat(0x3fbf8f), new THREE.MeshStandardMaterial({ map: signTex }), mat(0x3fbf8f)]);
  board.position.y = 5.2; sg.add(board); town.add(sg);
  window.__signTex = signTex;
}

// ---------- pancakes (instanced) ----------
const pcGeo = new THREE.CylinderGeometry(0.9, 0.95, 0.24, 28);
const pcMats = [mat(0xf6cf78, { roughness: 0.75 }), mat(0xd88a2a, { roughness: 0.55 }), mat(0xe2a046, { roughness: 0.75 })];
const pancakes = []; // {t0, from:Vector3, to:Vector3, fall, kind, yaw, s}
const cloudPt = (to) => { const k = Math.min(1, Math.hypot(to.x, to.z) / 30); return V(to.x * 0.45 + (R() - 0.5) * 6, 47, to.z * 0.45 + (R() - 0.5) * 6); };
const EVENTS = [];
const G = 30;
function addPancake(o) {
  const startY = o.startY ?? 42;
  const p = { kind: 'ground', s: 1, yaw: R() * 6.28, tumble: 2 + R() * 4, ...o };
  p.from = p.from || cloudPt(p.to);
  p.fall = Math.sqrt(2 * (p.from.y - p.to.y) / G);
  p.tl = p.t0 + p.fall;
  pancakes.push(p); return p;
}
const avoid = [];
function okSpot(x, z) {
  const r = Math.hypot(x, z);
  if (r < 6 || r > 23) return false;
  // slide path corridor from boy house to fountain
  const A = V(16.25, 0, 20.3); const d = A.clone().normalize();
  const proj = x * d.x + z * d.z; const perp = Math.abs(-x * d.z + z * d.x);
  if (proj > 0 && proj < 27 && perp < 3.2) return false;
  for (const a of avoid) if (Math.hypot(x - a.x, z - a.z) < a.r) return false;
  return true;
}

// ---------- avatar ----------
function faceTex(expr) {
  return canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,120,150,0.45)';
    g.beginPath(); g.ellipse(52, 160, 26, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(204, 160, 26, 16, 0, 0, 7); g.fill();
    g.fillStyle = '#1b1b2a'; g.strokeStyle = '#1b1b2a'; g.lineCap = 'round';
    const eye = (x) => {
      if (expr === 'sleep') { g.lineWidth = 12; g.beginPath(); g.arc(x, 112, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
      if (expr === 'shock') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 108, 34, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#1b1b2a'; g.beginPath(); g.arc(x, 112, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, 106, 5, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; return; }
      if (expr === 'dizzy') { g.lineWidth = 9; g.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = a * 2.3; g.lineTo(x + r * Math.cos(a), 110 + r * Math.sin(a)); } g.stroke(); return; }
      if (expr === 'laugh') { g.lineWidth = 12; g.beginPath(); g.moveTo(x - 22, 98); g.lineTo(x + 2, 112); g.lineTo(x - 22, 126); if (x > 128) { g.beginPath(); g.moveTo(x + 22, 98); g.lineTo(x - 2, 112); g.lineTo(x + 22, 126); } g.stroke(); return; }
      g.beginPath(); g.ellipse(x, 110, 20, 30, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6, 98, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x + 6, 122, 4, 0, 7); g.fill(); g.fillStyle = '#1b1b2a';
    };
    if (expr === 'determined') {
      g.lineWidth = 13; g.beginPath(); g.moveTo(52, 62); g.lineTo(108, 84); g.stroke(); g.beginPath(); g.moveTo(204, 62); g.lineTo(148, 84); g.stroke();
      for (const x of [80, 176]) { g.beginPath(); g.ellipse(x, 116, 19, 22, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6, 108, 6, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; }
      g.lineWidth = 10; g.beginPath(); g.moveTo(96, 190); g.quadraticCurveTo(140, 208, 168, 178); g.stroke(); return;
    }
    if (expr === 'hungry') {
      g.lineWidth = 12; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 122, 24, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); }
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.moveTo(70, 160); g.quadraticCurveTo(128, 250, 186, 160); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(84, 160, 88, 12);
      g.fillStyle = '#ff6f8a'; g.beginPath(); g.ellipse(150, 212, 26, 22, 0.4, 0, 7); g.fill(); return;
    }
    eye(80); eye(176);
    // mouth
    if (expr === 'happy' || expr === 'laugh') {
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.moveTo(88, 170); g.quadraticCurveTo(128, 240, 168, 170); g.closePath(); g.fill();
      g.fillStyle = '#ff7a8f'; g.beginPath(); g.ellipse(128, 202, 18, 10, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.fillRect(100, 170, 56, 10);
    } else if (expr === 'sleep') {
      g.lineWidth = 8; g.beginPath(); g.ellipse(128, 190, 10, 12, 0, 0, 7); g.stroke();
    } else if (expr === 'shock') {
      g.fillStyle = '#7a1d2e'; g.beginPath(); g.ellipse(128, 195, 22, 30, 0, 0, 7); g.fill();
    } else if (expr === 'dizzy') {
      g.lineWidth = 8; g.beginPath(); g.moveTo(92, 195); for (let k = 0; k <= 8; k++) g.lineTo(92 + k * 9, 195 + (k % 2 ? -10 : 10)); g.stroke();
    } else if (expr === 'meh') {
      g.lineWidth = 9; g.beginPath(); g.moveTo(98, 192); g.quadraticCurveTo(128, 178, 158, 196); g.stroke();
    }
  });
}
const FACES = {};
for (const e of ['happy', 'sleep', 'shock', 'dizzy', 'laugh', 'meh', 'determined', 'hungry']) FACES[e] = new THREE.MeshBasicMaterial({ map: faceTex(e), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });

const SKIN = 0xffd9b0;
function makeAvatar(o) {
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = 2; root.add(body);
  const shirtM = o.shirtMat || mat(o.shirt), pantsM = o.pantsMat || mat(o.pants), skinM = mat(o.skin || SKIN);
  const legs = [];
  for (const sx of [-0.5, 0.5]) {
    const lp = new THREE.Group(); lp.position.set(sx, 0, 0); body.add(lp);
    const l = rbox(0.95, 2, 1, pantsM, 0.2); l.position.y = -1; lp.add(l);
    const shoe = rbox(1.0, 0.35, 1.15, o.shoe || 0xffffff, 0.12); shoe.position.set(0, -1.85, 0.08); lp.add(shoe);
    legs.push(lp);
  }
  const torso = rbox(2, 2, 1, shirtM, 0.22); torso.position.y = 1; body.add(torso);
  if (o.decal) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), o.decal); d.position.set(0, 1.05, 0.51); body.add(d); }
  const arms = [];
  for (const sx of [-1.48, 1.48]) {
    const ap = new THREE.Group(); ap.position.set(sx, 1.9, 0); body.add(ap);
    const a = rbox(0.92, 1.5, 0.95, o.sleeve === false ? skinM : shirtM, 0.2); a.position.y = -0.7; ap.add(a);
    const hand = rbox(0.86, 0.6, 0.9, skinM, 0.22); hand.position.y = -1.65; ap.add(hand);
    arms.push(ap);
  }
  const headP = new THREE.Group(); headP.position.set(0, 2.0, 0); body.add(headP);
  const head = rbox(1.6, 1.6, 1.5, skinM, 0.5); head.position.y = 0.85; headP.add(head);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), FACES.happy); face.position.set(0, 0.8, 0.76); headP.add(face);
  if (o.hair) o.hair(headP);
  root.userData = { body, legs, arms, headP, face, torso };
  return root;
}
function spikyHair(color) {
  return (hp) => {
    const m = mat(color, { roughness: 0.5 });
    const cap = rbox(1.72, 0.6, 1.62, m, 0.25); cap.position.set(0, 1.55, -0.05); hp.add(cap);
    const back = rbox(1.72, 1.1, 0.4, m, 0.15); back.position.set(0, 1.05, -0.62); hp.add(back);
    const spikes = [[0, 2.1, 0.2, 0, 0], [-0.5, 2.0, 0.1, 0, 0.5], [0.5, 2.0, 0.1, 0, -0.5], [0, 2.0, -0.45, -0.6, 0], [-0.55, 1.9, -0.45, -0.5, 0.6], [0.55, 1.9, -0.45, -0.5, -0.6], [-0.25, 2.05, 0.55, 0.5, 0.2], [0.3, 2.05, 0.55, 0.5, -0.2], [-0.85, 1.6, 0.1, 0, 1.2], [0.85, 1.6, 0.1, 0, -1.2]];
    for (const [x, y, z, rx, rz] of spikes) { const c = mesh(new THREE.ConeGeometry(0.32, 0.9, 8), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); hp.add(c); }
  };
}
const starDecal = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(256, 256, (g) => {
  g.translate(128, 132); g.fillStyle = '#ffe14a'; g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 48 : 110; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.stroke(); g.fill();
}) });
const stripeTex = canvasTex(64, 64, (g) => { g.fillStyle = '#bfe3ff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 32); }, [1, 3]);
const pjMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.8 });

const boy = makeAvatar({ shirt: 0x2f7dff, pants: 0x3a3f6b, shoe: 0xff4d5e, decal: starDecal, hair: spikyHair(0x4a2c1a) });
scene.add(boy);
const boyPJ = makeAvatar({ shirtMat: pjMat, pantsMat: pjMat, shoe: 0xbfe3ff, hair: spikyHair(0x4a2c1a) });
scene.add(boyPJ);

// neighbors
function umbrella(colorA, colorB, bowl) {
  const g = new THREE.Group();
  const shaft = mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.8, 8), mat(0x666677)); shaft.position.y = -3.6; g.add(shaft);
  const tex = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? colorB : colorA; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  const canopy = mesh(new THREE.ConeGeometry(2.8, 1.3, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.6 }));
  canopy.position.y = -5.2; if (!bowl) canopy.rotation.x = Math.PI; g.add(canopy);
  const tip = mesh(new THREE.SphereGeometry(0.14, 8, 6), mat(0xffffff)); tip.position.y = bowl ? -4.55 : -5.9; g.add(tip);
  return g;
}
const NB = [
  { p: V(-8, 0, 6), yaw: 0.5, shirt: 0xc7a6ff, pants: 0xc7a6ff, ua: '#ff8fb1', ub: '#ffffff', hair: (hp) => { const m = mat(0xf4f4f8); const c = rbox(1.72, 0.5, 1.62, m, 0.24); c.position.y = 1.55; hp.add(c); const b = mesh(new THREE.SphereGeometry(0.55, 14, 10), m); b.position.set(0, 2.05, -0.3); hp.add(b); } },
  { p: V(7, 0, -6), yaw: -0.6, shirt: 0xff9a4d, pants: 0x4fbf7f, ua: '#ffd23f', ub: '#fff6c7', hair: (hp) => { const m = mat(0xff4d5e); const c = rbox(1.75, 0.55, 1.65, m, 0.25); c.position.y = 1.6; hp.add(c); const br = rbox(1.6, 0.15, 0.8, m, 0.07); br.position.set(0, 1.4, 1.0); hp.add(br); } },
  { p: V(-5, 0, -9), yaw: 0.35, shirt: 0x2fd3c0, pants: 0xff8fc8, ua: '#7fe0b0', ub: '#d9fff0', bowl: true, hair: (hp) => { const m = mat(0xffb03a); const c = rbox(1.72, 0.55, 1.62, m, 0.25); c.position.y = 1.55; hp.add(c); for (const sx of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.45, 12, 10), m); b.position.set(sx, 1.4, -0.2); hp.add(b); } } },
  { p: V(11, 0, 3), yaw: -1.1, shirt: 0xffffff, pants: 0x6f8cff, ua: '#ff7a5c', ub: '#ffe0d6', hair: (hp) => { const m = mat(0xffffff); const h = mesh(new THREE.CylinderGeometry(0.75, 0.7, 1.0, 16), m); h.position.y = 2.1; hp.add(h); const p = mesh(new THREE.SphereGeometry(0.85, 14, 10), m); p.position.y = 2.7; p.scale.y = 0.6; hp.add(p); } },
];
const neighbors = NB.map((n, i) => {
  const a = makeAvatar({ shirt: n.shirt, pants: n.pants, hair: n.hair, shoe: 0x6f5a4a });
  a.position.copy(n.p); a.rotation.y = n.yaw; scene.add(a);
  const u = umbrella(n.ua, n.ub, n.bowl); a.userData.arms[0].add(u);
  a.userData.arms[0].rotation.set(-Math.PI + 0.06, 0, 0);
  a.userData.umb = u; a.userData.n = n; a.userData.i = i;
  avoid.push({ x: n.p.x, z: n.p.z, r: 4 });
  return a;
});
scene.updateMatrixWorld(true);
for (const nb of neighbors) {
  const tip = nb.userData.umb.children[2]; const wp = new THREE.Vector3(); tip.getWorldPosition(wp);
  nb.userData.apex = wp;
}

// syrup puddle + bottle
const BOY_A = V(16.25, 0, 20.3); const BOY_D = BOY_A.clone().normalize().negate();
const BOY_SIDE = V(-BOY_D.z, 0, BOY_D.x);
const pathPt = s => BOY_A.clone().addScaledVector(BOY_D, s);
const PUDDLE = pathPt(9.6);
{
  const pm = new THREE.MeshStandardMaterial({ color: 0xb8621b, roughness: 0.05, metalness: 0.15, emissive: 0x5a2a05, emissiveIntensity: 0.3 });
  const p = mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.06, 32), pm, false); p.position.copy(PUDDLE).add(V(0, 0.04, 0)); p.scale.set(1.3, 1, 1); p.rotation.y = 0.4; town.add(p);
  const p2 = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 20), pm, false); p2.position.copy(PUDDLE).addScaledVector(BOY_SIDE, 2.1).add(V(0, 0.04, 0.4)); town.add(p2);
  const bottle = new THREE.Group(); bottle.position.copy(PUDDLE).addScaledVector(BOY_SIDE, 2.7).add(V(0, 0.55, 0)); bottle.rotation.set(0, 0.8, Math.PI / 2);
  bottle.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 16), mat(0x9b4a12, { roughness: 0.2 })));
  const neck = mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.6, 12), mat(0x9b4a12, { roughness: 0.2 })); neck.position.y = 1.15; bottle.add(neck);
  const cap = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 12), mat(0xff3b5c)); cap.position.y = 1.55; bottle.add(cap);
  const lab = mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.8, 16, 1, true), mat(0xfff3c7)); bottle.add(lab);
  town.add(bottle);
}
avoid.push({ x: PUDDLE.x, z: PUDDLE.z, r: 4 });

// ---------- bedroom ----------
const room = new THREE.Group(); room.position.x = BX; scene.add(room);
{
  const planks = canvasTex(512, 512, (g, w, h) => { const rr = rng(3); for (let y = 0; y < h; y += 64) { g.fillStyle = ['#e9b98a', '#e2ad7c', '#efc39a'][y / 64 % 3]; g.fillRect(0, y, w, 64); g.fillStyle = 'rgba(120,70,30,.35)'; g.fillRect(0, y, w, 3); g.fillRect(Math.floor(rr() * w), y, 3, 64); } }, [3, 3]);
  const floor = mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.7 }), false); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; room.add(floor);
  const wall = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#cfe6ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (const [x, y] of [[40, 50], [170, 90], [100, 190], [220, 220]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.fill(); } }, [4, 3]);
  const wm = new THREE.MeshStandardMaterial({ map: wall, roughness: 0.9 });
  // back wall at z=-5 with window opening x in [0.5,4.5], y in [4.2,8.0]
  const bw = (x0, x1, y0, y1) => { const m = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.5), wm, false); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -5.25); room.add(m); };
  bw(-8, 0.5, 0, 11); bw(4.5, 8, 0, 11); bw(0.5, 4.5, 0, 4.2); bw(0.5, 4.5, 8.0, 11);
  const lw = mesh(new THREE.BoxGeometry(0.5, 11, 16), wm, false); lw.position.set(-7.5, 5.5, 2.5); room.add(lw);
  const wf = mat(0xffffff);
  for (const [x, y, w, h] of [[2.5, 4.1, 4.4, 0.3], [2.5, 8.1, 4.4, 0.3], [0.4, 6.1, 0.3, 4.2], [4.6, 6.1, 0.3, 4.2], [2.5, 6.1, 0.15, 3.8], [2.5, 6.1, 4, 0.15]]) { const f = mesh(new THREE.BoxGeometry(w, h, 0.7), wf, false); f.position.set(x, y, -5.1); room.add(f); }
  const sill = rbox(4.8, 0.25, 1.0, 0xffffff, 0.08); sill.position.set(2.5, 3.95, -4.7); room.add(sill);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.8), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.18, roughness: 0.05 })); glass.position.set(2.5, 6.1, -5.05); room.add(glass);
  // curtains
  for (const sx of [-0.2, 5.2]) { const c = rbox(1.0, 5, 0.3, 0xff9fc2, 0.12); c.position.set(sx, 6.4, -4.8); room.add(c); }
  // outside view
  const og = mesh(new THREE.PlaneGeometry(80, 40), mat(0xa6e89a), false); og.rotation.x = -Math.PI / 2; og.position.set(0, 0, -26); room.add(og);
  for (const [x, z, c, h] of [[-6, -18, 0xffc4d6, 8], [5, -20, 0xfff3a6, 9], [14, -17, 0xbdf2d5, 7]]) { const hb = rbox(7, h, 6, c, 0.3); hb.position.set(x, h / 2, z); room.add(hb); const rf = mesh(new THREE.ConeGeometry(5.8, 3.5, 4), mat(0xff6f91)); rf.rotation.y = Math.PI / 4; rf.position.set(x, h + 1.75, z); room.add(rf); }
  // bed (head at -z)
  const frame = rbox(4.2, 1.0, 7.4, 0x7a5cff, 0.2); frame.position.set(-2, 0.5, -1.4); room.add(frame);
  const head = rbox(4.4, 3.2, 0.5, 0x7a5cff, 0.25); head.position.set(-2, 1.6, -5.0); room.add(head);
  const matr = rbox(3.9, 0.7, 7.0, 0xffffff, 0.25); matr.position.set(-2, 1.25, -1.4); room.add(matr);
  const pillow = rbox(2.6, 0.55, 1.4, 0xfff7d6, 0.25); pillow.position.set(-2, 1.75, -4.1); room.add(pillow);
  const blTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffb3cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let y = 0; y < h; y += 64) for (let x = (y / 64 % 2) * 32; x < w; x += 64) { g.beginPath(); g.arc(x + 16, y + 16, 9, 0, 7); g.fill(); } }, [2, 3]);
  const blanket = mesh(new RoundedBoxGeometry(4.1, 0.6, 4.6, 3, 0.25), new THREE.MeshStandardMaterial({ map: blTex, roughness: 0.9 })); blanket.position.set(-2, 2.2, 0.0); room.add(blanket);
  room.userData.blanket = blanket;
  // nightstand + clock
  const ns = rbox(1.8, 2.0, 1.6, 0xffd27a, 0.15); ns.position.set(-5.4, 1.0, -4.0); room.add(ns);
  const clk = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 24), mat(0xff4d5e)); clk.rotation.x = Math.PI / 2; clk.position.set(-5.4, 2.6, -3.8); room.add(clk);
  const cf = mesh(new THREE.CircleGeometry(0.42, 24), mat(0xffffff)); cf.position.set(-5.4, 2.6, -3.6); room.add(cf);
  for (const sx of [-0.35, 0.35]) { const b = mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0xffd23f)); b.position.set(-5.4 + sx, 3.1, -3.8); room.add(b); }
  // rug
  const rug = mesh(new THREE.CircleGeometry(2.6, 32), mat(0x8fe3c9), false); rug.rotation.x = -Math.PI / 2; rug.position.set(2.2, 0.03, 2.2); room.add(rug);
  // poster
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: canvasTex(240, 300, (g, w, h) => { g.fillStyle = '#ffe27a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#d88a2a'; g.beginPath(); g.ellipse(120, 220 - i * 32, 80, 22, 0, 0, 7); g.fill(); g.fillStyle = '#f6cf78'; g.beginPath(); g.ellipse(120, 212 - i * 32, 78, 18, 0, 0, 7); g.fill(); } g.fillStyle = '#fff6c7'; g.fillRect(105, 98, 30, 18); g.fillStyle = '#2f7dff'; g.font = 'bold 40px Lucky, sans-serif'; g.textAlign = 'center'; g.fillText('YUM!', 120, 52); }) }));
  poster.position.set(-7.24, 6.5, -1.0); poster.rotation.y = Math.PI / 2; room.add(poster);
  const lamp = new THREE.PointLight(0xfff0d0, 25, 30); lamp.position.set(2, 9, 3); room.add(lamp);
}

// Zzz sprites
const zMat = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.font = 'bold 110px Lucky, sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#2f3a8f'; g.strokeText('Z', 64, 105); g.fillStyle = '#fff'; g.fillText('Z', 64, 105); }), transparent: true, depthTest: false });
const zz = [0, 1, 2].map(() => { const s = new THREE.Sprite(zMat); s.scale.setScalar(0.9); scene.add(s); return s; });

// ---------- generate pancake schedule ----------
// ambient rain over the town (all 45s)
for (let i = 0; i < 250; i++) {
  let x, z, tries = 0;
  do { const a = R() * Math.PI * 2, r = 6 + R() * 17; x = r * Math.sin(a); z = r * Math.cos(a); tries++; } while (!okSpot(x, z) && tries < 50);
  addPancake({ t0: -1.6 + R() * 51, to: V(x, 0.16, z), s: 0.9 + R() * 0.3 });
}
// hero splat in S3
const HERO = V(-1.2, 0.16, 13.6);
addPancake({ t0: 3.55 - Math.sqrt(2 * 41.8 / G), from: V(-1.6, 42, 13.2), to: HERO, s: 1.15, hero: true });
EVENTS.push({ t: 3.55, type: 'splat_big' });
// umbrella stacks
neighbors.forEach((nb, i) => {
  const apex = nb.userData.apex; const bowl = nb.userData.n.bowl;
  let tl = [0.5, 4.4, 1.7, 2.3][i]; let k = 0;
  while (tl < 50) {
    const jitter = bowl ? 0.55 : 0.12;
    const to = apex.clone().add(V((R() - 0.5) * jitter * 2, (bowl ? 0.15 + k * 0.13 : 0.15 + k * 0.2), (R() - 0.5) * jitter * 2));
    const from = cloudPt(to);
    const fall = Math.sqrt(2 * (from.y - to.y) / G);
    addPancake({ t0: tl - fall, from, to, kind: 'stack', nb: i, k, s: 0.95 });
    if ((tl > 12.6 && tl < 16.2) || Math.abs(tl - 4.4) < 0.01) EVENTS.push({ t: tl, type: 'plop' });
    k++;
    tl += tl < 12 ? 2.2 + R() * 1.2 : tl < 16.5 ? 0.45 + R() * 0.35 : 1.0 + R() * 0.8;
  }
});
// bedroom window rain (outside)
for (let i = 0; i < 40; i++) addPancake({ t0: 5 + R() * 8, startY: 30, to: V(BX - 8 + R() * 22, 0.16, -8 - R() * 9), s: 1 });
// pancakes hitting the window glass
const GLASS = [{ t: 8.3, x: 2.7, y: 6.5, s: 0.95 }, { t: 9.0, x: 1.3, y: 5.1, s: 0.8 }, { t: 9.5, x: 3.9, y: 7.3, s: 0.75 }];
GLASS.forEach(g => EVENTS.push({ t: g.t, type: g.s > 1 ? 'splat_big' : 'splat' }));
// mountain
const MOUNT = []; const MT_R = 16, MT_H = 41.5;
{
  const c = ROAD_DIR.clone().multiplyScalar(57);
  for (let i = 0; i < 1100; i++) {
    const y = Math.pow(R(), 1.25) * 40; const rmax = MT_R * (1 - y / MT_H) + 0.5; const r = Math.sqrt(R()) * rmax; const a = R() * 6.28;
    MOUNT.push({ p: V(c.x + r * Math.cos(a), y + 0.3, c.z + r * Math.sin(a)), yaw: R() * 6.28, tilt: (R() - 0.5) * 0.5, s: 1.6 + R() * 0.9 });
  }
}
// head pancakes
const HEAD1_T = 30.0, HEAD2_T = 999;

const totalInst = pancakes.length + MOUNT.length + 4;
const pcInst = new THREE.InstancedMesh(pcGeo, pcMats, totalInst);
pcInst.castShadow = true; pcInst.receiveShadow = true; pcInst.frustumCulled = false;
scene.add(pcInst);
// static mountain instances
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
MOUNT.forEach((m, j) => { _e.set(m.tilt, m.yaw, m.tilt * 0.5); _q.setFromEuler(_e); _s.set(m.s, m.s * 0.9, m.s); _m.compose(m.p, _q, _s); pcInst.setMatrixAt(pancakes.length + j, _m); });
const GLASS_BASE = pancakes.length + MOUNT.length;
// separate meshes for head pancakes (parented to head)
const headPcs = [0, 1].map(k => { const m = mesh(pcGeo, pcMats); m.visible = false; boy.userData.headP.add(m); return m; });
const butter = rbox(0.5, 0.25, 0.5, 0xfff3a0, 0.08); headPcs[1].add(butter); butter.position.y = 0.22;

// droplets
const dropGeo = new THREE.SphereGeometry(0.18, 8, 6);
const waterDrops = new THREE.InstancedMesh(dropGeo, new THREE.MeshStandardMaterial({ color: 0x8fe0ff, roughness: 0.1, transparent: true, opacity: 0.85 }), 60);
const syrupDrops = new THREE.InstancedMesh(dropGeo, mat(0xb8621b, { roughness: 0.1 }), 20);
waterDrops.frustumCulled = syrupDrops.frustumCulled = false;
scene.add(waterDrops, syrupDrops);
const dropV = [...Array(60)].map(() => V((R() - 0.5) * 9, 6 + R() * 8, (R() - 0.5) * 9));
const syrV = [...Array(20)].map(() => V((R() - 0.5) * 5, 3 + R() * 4, (R() - 0.5) * 5));

// ---------- animation ----------
function setPancakes(t) {
  pancakes.forEach((p, i) => {
    if (t < p.t0) { _s.set(0, 0, 0); _m.compose(p.to, _q.identity(), _s); pcInst.setMatrixAt(i, _m); return; }
    if (t < p.tl) {
      const dt = t - p.t0; const u = dt / p.fall;
      _p.set(lerp(p.from.x, p.to.x, u), p.from.y - 0.5 * G * dt * dt, lerp(p.from.z, p.to.z, u));
      _e.set(Math.sin(t * p.tumble) * 0.9, p.yaw + t * 2, Math.cos(t * p.tumble * 0.8) * 0.7); _q.setFromEuler(_e);
      _s.set(p.s, p.s, p.s);
    } else {
      const dt = t - p.tl;
      _p.copy(p.to);
      if (p.kind === 'stack') {
        const sway = Math.pow(p.k, 1.4) * 0.012 * Math.sin(t * 3.2 + p.nb);
        _p.x += sway; _p.z += sway * 0.5;
        const sq = 1 + 0.35 * Math.exp(-dt * 10) * Math.cos(dt * 30);
        _e.set(0, p.yaw, 0); _q.setFromEuler(_e); _s.set(p.s * sq, p.s * (2 - sq) * 0.9, p.s * sq);
      } else {
        const sq = 1 + 0.6 * Math.exp(-dt * 9) * Math.cos(dt * 26);
        _e.set(0, p.yaw, 0); _q.setFromEuler(_e); _s.set(p.s * 1.25 * sq, p.s * 0.55 / sq, p.s * 1.25 * sq);
        _p.y = 0.08;
      }
    }
    _m.compose(_p, _q, _s); pcInst.setMatrixAt(i, _m);
  });
  // glass splats (room coords -> world)
  GLASS.forEach((g, j) => {
    const idx = GLASS_BASE + j;
    const tt = t - g.t;
    if (t < g.t - 0.35 || t > 13.0) { _s.set(0, 0, 0); _m.compose(_p.set(0, -50, 0), _q.identity(), _s); pcInst.setMatrixAt(idx, _m); return; }
    if (tt < 0) {
      const u = (tt + 0.35) / 0.35;
      _p.set(BX + g.x + 1.5 * (1 - u), g.y + 5 * (1 - u) * (1 - u), -9 + 3.75 * u);
      _e.set(Math.PI / 2 * u + 0.3, 0, (1 - u) * 2); _q.setFromEuler(_e); _s.set(g.s, g.s, g.s);
    } else {
      const sq = 1 + 0.5 * Math.exp(-tt * 9) * Math.cos(tt * 28);
      _p.set(BX + g.x, g.y - Math.max(0, tt - 0.3) * 0.35, -5.17);
      _e.set(Math.PI / 2, 0, 0); _q.setFromEuler(_e); _s.set(g.s * 1.3 * sq, g.s * 0.4, g.s * 1.3 * sq);
    }
    _m.compose(_p, _q, _s); pcInst.setMatrixAt(idx, _m);
  });
  pcInst.instanceMatrix.needsUpdate = true;
}

function resetPose(a) {
  const u = a.userData;
  u.body.position.set(0, 2, 0); u.body.rotation.set(0, 0, 0);
  u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.headP.rotation.set(0, 0, 0);
  u.arms.forEach((l, i) => { if (!(a.userData.umb && i === 0)) l.rotation.set(0, 0, i ? 0.12 : -0.12); });
}
function face(a, e) { a.userData.face.material = FACES[e]; }
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

const BOY_STAND = V(2.2, 0, 10.5);
const LAND = pathPt(23.6);
const state = { boyPos: V() };


// ---------- the "same cloud" + mountain clouds ----------
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xfff4fa, emissiveIntensity: 0.3 });
function cloudCluster(c, r, n, spread, seed) {
  const g = new THREE.Group(); const rr = rng(seed);
  for (let k = 0; k < n; k++) { const s = r * (0.5 + rr() * 0.6); const m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), cloudMat); const a = rr() * 6.28, d = rr() * spread; m.position.set(Math.cos(a) * d, (rr() - 0.3) * r * 0.5, Math.sin(a) * d); m.scale.y = 0.7; g.add(m); }
  g.position.copy(c); scene.add(g); return g;
}
const BIGCLOUD = cloudCluster(V(0, 54, 0), 11, 26, 22, 99);
const MT_C = ROAD_DIR.clone().multiplyScalar(57);
const mtClouds = [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.28; return cloudCluster(MT_C.clone().add(V(Math.cos(a) * 15, 33 + (i % 2) * 3, Math.sin(a) * 15)), 5, 7, 6, 200 + i); });

// ---------- the reveal: plate, table, giant ----------
const reveal = new THREE.Group(); scene.add(reveal);
const fakeLand = new THREE.Group(); scene.add(fakeLand);
{ const fl = mesh(new THREE.RingGeometry(83.5, 900, 96), mat(0xa6e89a), false); fl.rotation.x = -Math.PI / 2; fl.position.y = -0.02; fakeLand.add(fl);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + 0.2; const hl = mesh(new THREE.SphereGeometry(40 + R() * 25, 24, 16), mat([0x9fe39a, 0x8fd9a8, 0xb4ea93][i % 3]), false); hl.position.set(170 * Math.sin(a), -14, 170 * Math.cos(a)); hl.scale.y = 0.55; fakeLand.add(hl); } }
{
  const plate = mesh(new THREE.CylinderGeometry(93, 86, 4, 96), mat(0xffffff, { roughness: 0.25 }), false); plate.position.y = -2.2; reveal.add(plate);
  const rim = mesh(new THREE.TorusGeometry(91, 3.2, 16, 120), mat(0xffffff, { roughness: 0.25 }), false); rim.rotation.x = Math.PI / 2; rim.position.y = -0.4; reveal.add(rim);
  const rim2 = mesh(new THREE.TorusGeometry(88.5, 0.9, 8, 120), mat(0x6fb7ff), false); rim2.rotation.x = Math.PI / 2; rim2.position.y = 0.4; reveal.add(rim2);
  const ging = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,70,90,.55)'; g.fillRect(0, 0, w / 2, h); g.fillRect(0, 0, w, h / 2); g.fillStyle = 'rgba(255,70,90,.35)'; g.fillRect(0, 0, w / 2, h / 2); }, [60, 60]);
  const table = mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshStandardMaterial({ map: ging, roughness: 0.9 }), false); table.rotation.x = -Math.PI / 2; table.position.y = -4.2; reveal.add(table);
  const side = V(Math.cos(ROAD_A), 0, -Math.sin(ROAD_A));
  // giant orange juice
  const oj = new THREE.Group(); oj.position.copy(ROAD_DIR.clone().multiplyScalar(-60)).addScaledVector(side, 150).add(V(0, -4, 0));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(30, 26, 100, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, side: THREE.DoubleSide })); glass.position.y = 50; oj.add(glass);
  const juice = mesh(new THREE.CylinderGeometry(28.5, 25.5, 80, 48), mat(0xffa21f, { roughness: 0.2, emissive: 0xff7a00, emissiveIntensity: 0.25 }), false); juice.position.y = 40; oj.add(juice);
  const straw = mesh(new THREE.CylinderGeometry(2.4, 2.4, 140, 12), mat(0xff4d8d), false); straw.position.set(8, 90, 0); straw.rotation.z = 0.25; oj.add(straw);
  reveal.add(oj);
  // giant syrup bottle
  const sb = new THREE.Group(); sb.position.copy(ROAD_DIR.clone().multiplyScalar(-30)).addScaledVector(side, -160).add(V(0, -4, 0));
  const b1 = mesh(new THREE.CylinderGeometry(24, 26, 110, 32), mat(0x9b4a12, { roughness: 0.15 }), false); b1.position.y = 55; sb.add(b1);
  const b2 = mesh(new THREE.CylinderGeometry(9, 20, 30, 24), mat(0x9b4a12, { roughness: 0.15 }), false); b2.position.y = 125; sb.add(b2);
  const b3 = mesh(new THREE.CylinderGeometry(10, 10, 14, 24), mat(0xff3b5c), false); b3.position.y = 145; sb.add(b3);
  const lab = mesh(new THREE.CylinderGeometry(25, 26.5, 50, 32, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#fff3c7'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8462a'; g.font = '80px Lucky'; g.textAlign = 'center'; g.fillText('SYRUP', w / 4, 95); g.fillText('SYRUP', w * 3 / 4, 95); }) }), false); lab.position.y = 55; sb.add(lab);
  reveal.add(sb);
}
const GS = 45;
const GDIR = ROAD_DIR.clone().negate();
const bibMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(40, 10); g.lineTo(216, 10); g.quadraticCurveTo(250, 200, 128, 250); g.quadraticCurveTo(6, 200, 40, 10); g.fill();
  g.strokeStyle = '#ff5f7e'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#d88a2a'; g.beginPath(); g.ellipse(128, 130, 60, 18, 0, 0, 7); g.fill(); g.fillStyle = '#f6cf78'; g.beginPath(); g.ellipse(128, 120, 58, 15, 0, 0, 7); g.fill();
  g.fillStyle = '#d88a2a'; g.beginPath(); g.ellipse(128, 104, 50, 16, 0, 0, 7); g.fill(); g.fillStyle = '#f6cf78'; g.beginPath(); g.ellipse(128, 95, 48, 13, 0, 0, 7); g.fill();
}) });
const giant = makeAvatar({ shirt: 0x7ad35a, pants: 0x3a3f6b, decal: bibMat, hair: spikyHair(0xff7a2f) });
giant.scale.setScalar(GS);
giant.userData.legs.forEach(l => l.visible = false);
const gYaw = Math.atan2(-GDIR.x, -GDIR.z);
giant.rotation.y = gYaw;
giant.position.copy(GDIR.clone().multiplyScalar(165)).add(V(0, -95, 0));
giant.traverse(o => { o.castShadow = false; });
scene.add(giant);
face(giant, 'hungry');
// pan in arm 0, fork in arm 1 (arm-local units)
const ARM_IN = Math.atan2(1.48, 3.66);
{
  const pan = new THREE.Group(); giant.userData.arms[0].add(pan);
  const handle = mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.8, 10), mat(0x2b2b38), false); handle.position.y = -2.4; pan.add(handle);
  const dish = new THREE.Group(); dish.position.y = -3.85; dish.rotation.x = Math.PI / 2; pan.add(dish);
  const base = mesh(new THREE.CylinderGeometry(0.62, 0.56, 0.08, 40), mat(0x2b2b38, { roughness: 0.4, metalness: 0.3 }), false); dish.add(base);
  const wall = mesh(new THREE.CylinderGeometry(0.66, 0.6, 0.18, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b2b38, roughness: 0.4, side: THREE.DoubleSide }), false); wall.position.y = 0.06; dish.add(wall);
  for (let k = 0; k < 5; k++) { const pc = mesh(pcGeo, pcMats, false); pc.scale.set(0.2, 0.2, 0.2); const a = k * 1.3; pc.position.set(Math.cos(a) * 0.32 * (k ? 1 : 0), 0.08 + k * 0.01, Math.sin(a) * 0.32 * (k ? 1 : 0)); dish.add(pc); }
  giant.userData.pan = pan; giant.userData.dish = dish;
  const fork = new THREE.Group(); giant.userData.arms[1].add(fork);
  const fm = mat(0xd9dde8, { roughness: 0.2, metalness: 0.8 });
  const fh = mesh(new THREE.BoxGeometry(0.16, 1.6, 0.07), fm, false); fh.position.y = -2.4; fork.add(fh);
  const fb = mesh(new THREE.BoxGeometry(0.5, 0.25, 0.07), fm, false); fb.position.y = -3.3; fork.add(fb);
  for (let k = 0; k < 4; k++) { const tn = mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), fm, false); tn.position.set(-0.21 + k * 0.14, -3.75, 0); fork.add(tn); }
}

// lens pancake (hook)
const lensPc = mesh(pcGeo, pcMats, false); lensPc.material = pcMats; scene.add(lensPc);
lensPc.renderOrder = 10;

// ---------- characters ----------
const MILO_BASE = ROAD_DIR.clone().multiplyScalar(36);
const mtSurf = (y) => ROAD_DIR.clone().multiplyScalar(57 - (MT_R * (1 - y / MT_H) + 0.4));
const PEAK = ROAD_DIR.clone().multiplyScalar(57).add(V(0, MT_H - 0.8, 0));

function animBoy(t) {
  const u = boy.userData; resetPose(boy);
  boy.visible = t >= 16.2 && t < 48.6;
  let pos = pathPt(0), yaw = 0;
  const baseYaw = yawTo(BOY_A, V(0, 0, 0));
  if (t < 21.6) {
    pos = pathPt(0); yaw = baseYaw + 0.4;
    face(boy, 'determined');
    const lk = ease((t - 16.6) / 0.4);
    u.headP.rotation.x = -0.55 * lk; u.arms[1].rotation.set(-2.6 * lk, 0, 0.5 * lk);
    u.body.position.y = 2 + 0.05 * Math.sin(t * 4);
    if (t > 20.2) { u.headP.rotation.x = 0; u.arms[1].rotation.set(0, 0, 0.12); yaw = baseYaw; u.body.rotation.x = 0.15; }
  } else if (t < 24.2) {
    const s = clamp((t - 21.6) / 2.6) * 9.6; pos = pathPt(s); yaw = baseYaw;
    const ph = t * 13;
    u.legs[0].rotation.x = 0.95 * Math.sin(ph); u.legs[1].rotation.x = -0.95 * Math.sin(ph);
    u.arms[0].rotation.x = -0.95 * Math.sin(ph); u.arms[1].rotation.x = 0.95 * Math.sin(ph);
    u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.35; u.body.rotation.x = 0.18;
    face(boy, 'determined');
  } else if (t < 25.6) {
    const v = (t - 24.2) / 1.4; pos = pathPt(9.6 + 1.2 * v); yaw = baseYaw;
    u.body.position.y = lerp(2, 0.55, v) + 2.8 * Math.sin(Math.PI * v);
    u.body.rotation.x = -(Math.PI / 2 + 0.6 * Math.sin(Math.PI * v)) * easeOut(v * 1.4);
    u.legs[0].rotation.x = -1.1 * Math.sin(Math.PI * v); u.legs[1].rotation.x = -0.6 * Math.sin(Math.PI * v);
    u.arms[0].rotation.z = -(1.8 + 0.7 * Math.sin(t * 25)); u.arms[1].rotation.z = 1.8 + 0.7 * Math.sin(t * 25 + 1);
    face(boy, 'shock');
  } else if (t < 28.4) {
    const v = (t - 25.6) / 2.8; pos = pathPt(10.8 + 10.4 * v); yaw = baseYaw + Math.PI * 4 * ease(v);
    u.body.position.y = 0.55; u.body.rotation.x = -Math.PI / 2;
    u.arms[0].rotation.z = -(2.6 + 0.4 * Math.sin(t * 14)); u.arms[1].rotation.z = 2.6 + 0.4 * Math.sin(t * 14 + 2);
    u.legs[0].rotation.x = -0.25 + 0.25 * Math.sin(t * 16); u.legs[1].rotation.x = -0.25 - 0.25 * Math.sin(t * 16);
    face(boy, t < 26.4 ? 'shock' : 'laugh');
  } else if (t < 29.1) {
    const v = (t - 28.4) / 0.7; pos = pathPt(21.2 + 2.4 * v); yaw = baseYaw;
    u.body.position.y = lerp(0.8, 1.2, v) + 4.8 * Math.sin(Math.PI * v);
    u.body.rotation.x = -Math.PI / 2 - (Math.PI / 2) * ease(v);
    u.arms[0].rotation.z = -2.8; u.arms[1].rotation.z = 2.8;
    face(boy, 'shock');
  } else if (t < 30.0) {
    pos = LAND.clone(); yaw = baseYaw;
    u.body.position.y = 1.25; u.body.rotation.x = -Math.PI;
    u.legs[0].rotation.x = 0.5 * Math.sin(t * 18); u.legs[1].rotation.x = -0.5 * Math.sin(t * 18);
    u.legs[0].rotation.z = 0.25; u.legs[1].rotation.z = -0.25;
  } else if (t < 31.4) {
    pos = LAND.clone();
    const v = clamp((t - 30.0) / 0.45);
    yaw = lerp(baseYaw, -0.05, ease(v));
    u.body.rotation.x = lerp(-Math.PI, 0, elastic(v));
    u.body.position.y = lerp(1.25, 0.55, ease(v)) + Math.sin(Math.PI * v) * 1.5;
    if (t < 30.6) { face(boy, 'dizzy'); u.headP.rotation.z = 0.25 * Math.sin(t * 7); }
    else if (t < 31.0) { face(boy, 'dizzy'); u.headP.rotation.y = 0.5 * Math.sin((t - 30.6) * 40); }
    else { face(boy, 'determined'); u.arms[1].rotation.set(-2.4, 0, 0.2); }
  } else if (t < 34.0) {
    // walks to the mountain base, looks up
    const v = clamp((t - 31.4) / 1.4); pos = MILO_BASE.clone().addScaledVector(ROAD_DIR, 4.2 * ease(v)); yaw = ROAD_A;
    if (v < 1) { const ph = t * 11; u.legs[0].rotation.x = 0.7 * Math.sin(ph); u.legs[1].rotation.x = -0.7 * Math.sin(ph); u.arms[0].rotation.x = -0.6 * Math.sin(ph); u.arms[1].rotation.x = 0.6 * Math.sin(ph); }
    else { u.headP.rotation.x = -0.6; }
    face(boy, 'determined');
  } else if (t < 38.6) {
    // climbing
    const y = t < 36 ? lerp(0.2, 8, (t - 34) / 2) : lerp(17, 33, (t - 36) / 2.6);
    pos = mtSurf(y); pos.y = y; yaw = ROAD_A;
    const ph = t * 9;
    u.body.rotation.x = 0.35;
    u.arms[0].rotation.x = -2.5 + 0.5 * Math.sin(ph); u.arms[1].rotation.x = -2.5 - 0.5 * Math.sin(ph);
    u.legs[0].rotation.x = -0.5 * Math.max(0, Math.sin(ph)); u.legs[1].rotation.x = -0.5 * Math.max(0, -Math.sin(ph));
    u.body.position.y = 2 + 0.15 * Math.abs(Math.sin(ph));
    face(boy, 'determined');
  } else {
    // at the peak
    const v = clamp((t - 38.6) / 0.8);
    const y = lerp(36.5, PEAK.y, easeOut(v));
    pos = mtSurf(Math.min(y, MT_H - 2)).lerp(PEAK, easeOut(v)); pos.y = y;
    yaw = lerp(ROAD_A, ROAD_A + Math.PI, ease((t - 39.2) / 0.5));
    if (v < 1) { const ph = t * 9; u.arms[0].rotation.x = -2.5 + 0.5 * Math.sin(ph); u.arms[1].rotation.x = -2.5 - 0.5 * Math.sin(ph); u.body.rotation.x = 0.3 * (1 - v); face(boy, 'determined'); }
    else {
      const lk = ease((t - 39.4) / 0.4);
      u.headP.rotation.x = -0.6 * lk; face(boy, t < 39.45 ? 'determined' : 'shock');
      u.arms[0].rotation.z = -0.8 * lk; u.arms[1].rotation.z = 0.8 * lk;
      u.body.rotation.x = -0.15 * lk;
      if (t > 47) { u.arms[0].rotation.z = -2.6 - 0.3 * Math.sin(t * 30); u.arms[1].rotation.z = 2.6 + 0.3 * Math.sin(t * 30); }
    }
  }
  boy.position.copy(pos); boy.rotation.y = yaw;
  headPcs[0].visible = t >= HEAD1_T && t < 31.4; headPcs[0].position.set(0.1, 1.85, 0); headPcs[0].rotation.set(0.15, 0, -0.12);
  headPcs[1].visible = false;
  state.boyPos.copy(pos);
}

function animPJ(t) {
  const u = boyPJ.userData; resetPose(boyPJ);
  boyPJ.visible = t >= 7.6 && t < 12.6;
  boyPJ.position.set(BX - 2, 1.55, -1.2); boyPJ.rotation.y = 0;
  const v = clamp((t - 8.6) / 0.35);
  u.body.position.y = 0.5;
  u.body.rotation.x = lerp(-Math.PI / 2, 0, elastic(v));
  u.legs.forEach(l => l.rotation.x = lerp(0, -Math.PI / 2, elastic(v)));
  if (t < 8.6) {
    face(boyPJ, 'sleep'); u.arms[0].rotation.z = -0.3; u.arms[1].rotation.z = 0.3;
    u.body.position.y = 0.5 + 0.04 * Math.sin(t * 3);
    if (t > 8.3) u.headP.rotation.z = 0.15 * Math.sin((t - 8.3) * 30) * Math.exp(-(t - 8.3) * 4);
  } else if (t < 10.1) {
    face(boyPJ, 'shock');
    const w = clamp((t - 8.7) / 0.3);
    u.arms[0].rotation.z = -2.6 * elastic(w); u.arms[1].rotation.z = 2.6 * elastic(w);
    u.headP.rotation.y = t > 9.3 ? 0.6 * ease((t - 9.3) / 0.3) : 0;
  } else {
    face(boyPJ, 'determined');
    u.headP.rotation.y = lerp(0.6, 0, ease((t - 10.1) / 0.25));
    const f = ease((t - 11.25) / 0.2);
    u.arms[1].rotation.set(-2.5 * f, 0, 0.12 + 0.2 * f); u.arms[0].rotation.set(-0.6 * f, 0, -0.3);
    u.body.position.y = 0.5 + 0.2 * f * Math.exp(-(t - 11.3) * 5) ;
  }
  const bl = room.userData.blanket; bl.position.y = lerp(2.2, 1.9, v); bl.position.z = lerp(0.0, 0.8, v);
  zz.forEach((s, i) => {
    const ph = ((t * 0.6 + i / 3) % 1);
    s.visible = t >= 7.6 && t < 8.6;
    s.position.set(BX - 2 + 0.8 + ph * 1.6, 3.2 + ph * 3, -4.0 + ph * 0.5); s.scale.setScalar(0.5 + ph * 0.9); s.material.opacity = 1 - ph * 0.7;
  });
}

function animNeighbors(t) {
  neighbors.forEach((nb, i) => {
    const u = nb.userData; resetPose(nb);
    u.body.position.y = 2 + Math.abs(Math.sin(t * 4 + i)) * 0.05;
    u.arms[1].rotation.z = 0.2 + 0.15 * Math.sin(t * 3 + i);
    face(nb, 'happy');
    if (t > 12.6 && t < 16.2) { u.arms[1].rotation.z = 1.2 + 0.6 * Math.sin(t * 9 + i * 2); face(nb, i % 2 ? 'laugh' : 'happy'); }
    if (t > 25 && t < 31.4) {
      const target = state.boyPos; const local = Math.atan2(target.x - nb.position.x, target.z - nb.position.z) - nb.rotation.y;
      const a = ((local + Math.PI * 3) % (Math.PI * 2)) - Math.PI; u.headP.rotation.y = clamp(a, -1.2, 1.2); face(nb, t < 29.5 ? 'shock' : 'laugh');
    }
    if (i === 2) u.arms[1].rotation.set(-1.0, 0, 0.2);
  });
}

function animGiant(t) {
  const u = giant.userData;
  giant.visible = t >= 41.0 && t < 48.6; reveal.visible = t >= 41.0; fakeLand.visible = t < 41.0;
  u.body.position.y = 2; u.headP.rotation.set(0.25 + 0.05 * Math.sin(t * 2), 0, 0.08 * Math.sin(t * 1.3));
  // pan arm: points at the town centre, flips periodically
  const flip = Math.max(0, Math.sin(t * 3.2)) ** 4;
  u.arms[0].rotation.set(-Math.PI / 2 + 0.05 - 0.12 * flip, 0, ARM_IN);
  u.dish.rotation.x = Math.PI / 2 + 0.25 * flip;
  // fork arm: raised, then plunges
  const d = ease((t - 46.8) / 1.8);
  u.arms[1].rotation.set(-Math.PI / 2 - 0.55 + 1.25 * d * d, 0, -ARM_IN * 0.15);
  face(giant, 'hungry');
  u.body.rotation.x = 0.12 * d;
}

function animFX(t) {
  for (let i = 0; i < 60; i++) {
    const t0 = i < 45 ? 29.1 : 30.0; const dt = t - t0; const v = dropV[i];
    if (dt < 0 || dt > 1.4) { _m.compose(_p.set(0, -50, 0), _q.identity(), _s.set(0, 0, 0)); waterDrops.setMatrixAt(i, _m); continue; }
    const k = i < 45 ? 1 : 0.5;
    _p.set(LAND.x + v.x * dt * k, 1.0 + v.y * k * dt - 0.5 * 22 * dt * dt, LAND.z + v.z * dt * k);
    const sc = _p.y < 0.9 ? 0 : (1.6 - dt) * (i < 45 ? 1.4 : 1);
    _m.compose(_p, _q.identity(), _s.set(sc, sc, sc)); waterDrops.setMatrixAt(i, _m);
  }
  waterDrops.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 20; i++) {
    const dt = t - 24.2; const v = syrV[i];
    if (dt < 0 || dt > 1.1) { _m.compose(_p.set(0, -50, 0), _q.identity(), _s.set(0, 0, 0)); syrupDrops.setMatrixAt(i, _m); continue; }
    _p.set(PUDDLE.x + v.x * dt, 0.1 + v.y * dt - 11 * dt * dt, PUDDLE.z + v.z * dt);
    const sc = _p.y < 0 ? 0 : 1.2 - dt;
    _m.compose(_p, _q.identity(), _s.set(sc, sc, sc)); syrupDrops.setMatrixAt(i, _m);
  }
  syrupDrops.instanceMatrix.needsUpdate = true;
  clouds.forEach((c, i) => { c.position.x = c.userData.base.x + Math.sin(t * 0.05 + i) * 6; });
  BIGCLOUD.rotation.y = t * 0.03;
  const dv = clamp((t - 15.9) / 0.3); doors[0].rotation.y = t > 15.8 && t < 24 ? -1.6 * elastic(dv) : 0;
}

// ---------- shots ----------
const S = [];
const shot = (t0, t1, fn, fov = 55) => S.push({ t0, t1, fn, fov });
const P = (a, b, u) => a.clone().lerp(b, ease(u));
const RD = (r, y) => ROAD_DIR.clone().multiplyScalar(r).add(V(0, y, 0));
const RSIDE = V(Math.cos(ROAD_A), 0, -Math.sin(ROAD_A));
const LENS_CAM = V(3, 2.2, 17), LENS_TGT = V(0.6, 40, 4);
shot(0, 1.25, u => [P(LENS_CAM, LENS_CAM.clone().add(V(0, -0.3, 0.3)), u), LENS_TGT], 62);                     // hook: pancake hits the lens
shot(1.25, 3.4, u => [P(V(0, 30, 48), V(1, 16, 34), u), P(V(0, 4, 2), V(0, 3, 4), u)]);                       // in this town, it rains pancakes
shot(3.4, 4.05, u => [P(V(0.8, 1.0, 17.4), V(0.6, 0.9, 16.9), u), V(-0.9, 0.5, 13.6)], 45);                      // every
shot(4.05, 4.6, u => [P(V(9.5, 11.5, -0.5), V(9.2, 11.8, -1.2), u), V(7, 9.6, -6)], 45);                        // single
shot(4.6, 5.4, u => [P(V(-14, 9, 20), V(-12, 8, 18), u), V(0, 6, 0)], 60);                                     // morning
shot(5.4, 7.7, u => [P(RD(20, 3.5), RD(26, 4.5), u), RD(57, 18)], 60);                                         // nobody has ever left
shot(7.7, 9.4, u => [P(V(BX + 5.5, 8.5, 7.5), V(BX + 4.5, 7.8, 6.2), u), V(BX - 0.4, 3.6, -2.6)]);             // asleep + window splat
shot(9.4, 11.0, u => [P(V(BX - 1.6, 4.4, 4.2), V(BX - 1.8, 4.3, 3.3), u), V(BX - 1.8, 4.1, -1.2)], 50);         // shock -> determined
shot(11.0, 12.6, u => [P(V(BX - 0.4, 2.6, 3.6), V(BX - 0.8, 2.5, 3.0), u), V(BX - 2, 4.6, -1.2)], 58);          // "I'm finding out why"
shot(12.6, 14.6, u => [P(V(-3, 7.5, 25), V(-1.5, 6.5, 21), u), V(0, 4.5, 0)]);                                 // everyone thinks it's normal
shot(14.6, 16.2, u => [P(V(-4.2, 4.6, 14.5), V(-4.8, 5.0, 13.0), u), V(-8, 7.6, 6)], 58);                       // grandma's stack
shot(16.2, 18.6, u => { const b = pathPt(0); return [P(b.clone().addScaledVector(BOY_D, 6).addScaledVector(BOY_SIDE, -2).add(V(0, 2.6, 0)), b.clone().addScaledVector(BOY_D, 4.6).addScaledVector(BOY_SIDE, -1.5).add(V(0, 3.4, 0)), u), b.clone().add(V(0, 4.4, 0))]; }, 50); // Milo noticed something
shot(18.6, 21.6, u => [P(V(4, 1.5, 12), V(3, 4, 9), u), P(V(0, 40, 2), V(0, 50, 0), u)], 62);                   // the same cloud
shot(21.6, 23.6, u => { const b = state.boyPos; return [b.clone().addScaledVector(BOY_D, 8).addScaledVector(BOY_SIDE, 2.5).add(V(0, 4.0, 0)), b.clone().add(V(0, 2.8, 0))]; });
shot(23.6, 25.0, u => [PUDDLE.clone().addScaledVector(BOY_D, 5.5).addScaledVector(BOY_SIDE, -3.8).add(V(0, 1.3, 0)), PUDDLE.clone().addScaledVector(BOY_D, -1.5).add(V(0, 1.0 + u * 1.5, 0))], 52);
shot(25.0, 26.4, u => { const sp = pathPt(11.2); return [sp.clone().addScaledVector(BOY_SIDE, 9).add(V(0, 3.2, 0)).addScaledVector(BOY_D, -1), state.boyPos.clone().add(V(0, 1.2, 0)).lerp(sp.clone().add(V(0, 1.2, 0)), 0.5)]; });
shot(26.4, 28.4, u => { const b = state.boyPos; return [b.clone().addScaledVector(BOY_SIDE, -7).addScaledVector(BOY_D, 3.5).add(V(0, 2.6, 0)), b.clone().addScaledVector(BOY_D, 1.5).add(V(0, 0.8, 0))]; });
shot(28.4, 29.9, u => [P(V(0, 0, 0).addScaledVector(BOY_D, 9).addScaledVector(BOY_SIDE, 4).add(V(0, 4.5, 0)), V(0, 0, 0).addScaledVector(BOY_D, 8.2).addScaledVector(BOY_SIDE, 3.6).add(V(0, 4.0, 0)), u), V(0, 2.2, 0).addScaledVector(BOY_D, -3)]);
shot(29.9, 31.4, u => [P(LAND.clone().add(V(1.4, 3.4, 6.5)), LAND.clone().add(V(0.9, 3.2, 5.4)), u), LAND.clone().add(V(0, 2.4, 0))], 50);
shot(31.4, 34.0, u => [P(RD(27, 2.0).addScaledVector(RSIDE, 4), RD(29, 2.5).addScaledVector(RSIDE, 3.5), u), RD(52, 20)], 62);            // the pancake mountain
shot(34.0, 36.0, u => { const b = state.boyPos; return [b.clone().addScaledVector(ROAD_DIR, -5).addScaledVector(RSIDE, 3).add(V(0, 1.0, 0)), b.clone().add(V(0, 3.2, 0))]; }, 55); // so he climbed
shot(36.0, 38.6, u => [P(RD(18, 22).addScaledVector(RSIDE, 16), RD(16, 30).addScaledVector(RSIDE, 14), u), state.boyPos.clone().add(V(0, 2, 0))], 50); // higher than anyone
shot(38.6, 41.0, u => [P(PEAK.clone().addScaledVector(ROAD_DIR, -6.5).add(V(0, 4.0, 0)), PEAK.clone().addScaledVector(ROAD_DIR, -5.5).add(V(0, 4.2, 0)), u), PEAK.clone().add(V(0, 4.4, 0))], 50); // "No. Way."
const GHEAD = GDIR.clone().multiplyScalar(165).add(V(0, 205, 0));
shot(41.0, 43.4, u => [P(RD(72, 72), RD(80, 88), u), P(GHEAD.clone().add(V(0, -40, 0)), GHEAD.clone().add(V(0, -55, 0)), u)], 55); // the giant
shot(43.4, 47.0, u => { const k = Math.pow(ease(u), 0.8); return [RD(80, 88).lerp(RD(470, 300), k), GHEAD.clone().add(V(0, -55, 0)).lerp(GDIR.clone().multiplyScalar(40).add(V(0, 75, 0)), k)]; }, 58); // it was breakfast
shot(47.0, 50.01, u => [P(RD(260, 150), RD(170, 95), u), P(GDIR.clone().multiplyScalar(30).add(V(0, 60, 0)), GDIR.clone().multiplyScalar(20).add(V(0, 30, 0)), u)], 58);  // the fork

// ---------- captions ----------
const CAPS = [];
function line(t0, dur, text, opts = {}) {
  const words = text.split(' '); const wts = words.map(w => w.replace(/[^A-Za-z]/g, '').length + 1.5); const tot = wts.reduce((a, b) => a + b);
  let acc = t0; words.forEach((w, i) => { const d = wts[i] / tot * dur; CAPS.push({ t0: acc, t1: acc + d, w, ...opts }); acc += d; });
  CAPS[CAPS.length - 1].t1 += opts.hold ?? 0.25;
}
const VO = [];
const VOW = {"n1a": [0.031, 0.154, 0.338, 0.677], "n1b": [0.031, 0.154, 0.523, 1.231], "n1c": [0.031, 0.646, 1.2, 1.785], "n2a": [0.031, 0.117, 0.671], "n2b": [0.031, 0.338, 0.585, 1.108], "m1a": [0.031, 0.546], "m1b": [0.031, 0.277, 0.462, 0.708, 1.231], "n3": [0.031, 0.369, 0.554, 1.2, 1.575], "n4a": [0.031, 0.215, 0.585, 0.892, 1.385], "n4b": [0.031, 0.191, 0.56, 0.775], "n4c": [0.031, 0.154, 0.338, 0.646, 1.231], "m2": [0.031, 0.985], "n5a": [0.031, 0.154, 0.4, 0.585, 0.769, 1.046], "n5b": [0.031, 0.098, 0.56, 1.145], "n6a": [0.031, 0.154, 0.338, 0.964], "n6b": [0.031, 0.338, 0.585, 1.015, 1.323, 1.754], "m3": [0.031, 0.585, 1.205], "n7": [0.031, 0.338, 0.523, 0.831, 1.046, 1.138, 1.636], "n8": [0.031, 0.277, 0.523, 1.138]};
const say = (id, t0, dur, text, opts = {}) => {
  VO.push({ id, t: t0 });
  const ws = text.split(' '), st = VOW[id];
  if (!st || st.length !== ws.length + 1) { line(t0, dur, text, opts); return; }
  ws.forEach((w, i) => CAPS.push({ t0: t0 + st[i], t1: t0 + (i + 1 < ws.length ? st[i + 1] : st[i + 1] + (opts.hold ?? 0.25)), w, ...opts }));
};
CAPS.push({ t0: 0.55, t1: 0.95, w: 'SPLAT!', sfx: 1 });
say('n1a', 1.0, 0.85, 'IN THIS TOWN,');
say('n1b', 2.0, 1.30, 'IT RAINS PANCAKES.', { hold: 0.1 });
say('n1c', 3.4, 1.43, 'EVERY. SINGLE. MORNING.', { hold: 0.0 });
say('n2a', 5.5, 0.94, 'AND NOBODY...', { hold: 0.3 });
say('n2b', 6.6, 1.00, 'HAS EVER LEFT.', { hold: 0.15 });
CAPS.push({ t0: 8.3, t1: 9.1, w: 'SPLAT!', sfx: 1 });
say('m1a', 10.2, 0.31, 'TODAY...', { hold: 0.75, milo: 1 });
say('m1b', 11.3, 0.89, "I'M FINDING OUT WHY.", { hold: 0.4, milo: 1 });
say('n3', 12.9, 1.45, "EVERYONE THINKS IT'S NORMAL.", { hold: 0.3 });
CAPS.push({ t0: 15.0, t1: 16.1, w: 'CATCH!', sfx: 1 });
say('n4a', 16.4, 1.43, 'BUT MILO NOTICED SOMETHING.', { hold: 0.3 });
say('n4b', 18.8, 0.75, 'THEY ALL FALL...', { hold: 0.35 });
say('n4c', 20.05, 1.13, 'FROM THE SAME CLOUD.', { hold: 0.5 });
say('m2', 24.25, 0.34, 'WHOAAA!', { hold: 0.9, milo: 1 });
CAPS.push({ t0: 26.6, t1: 28.0, w: 'WHEEE!', sfx: 1 });
CAPS.push({ t0: 29.1, t1: 30.0, w: 'SPLOOSH!', sfx: 1 });
say('n5a', 31.6, 1.18, 'THE ONLY WAY UP THERE?', { hold: 0.2 });
say('n5b', 32.95, 1.21, 'THE PANCAKE MOUNTAIN.', { hold: 0.0 });
say('n6a', 34.3, 0.92, 'SO HE CLIMBED.', { hold: 0.6 });
say('n6b', 36.4, 1.69, 'HIGHER THAN ANYONE EVER HAD.', { hold: 0.4 });
say('m3', 39.6, 0.65, 'NO. WAY.', { hold: 0.8, milo: 1 });
say('n7', 43.7, 1.82, 'THIS TOWN WAS NEVER A TOWN.', { hold: 0.3 });
say('n8', 45.9, 0.94, 'IT WAS BREAKFAST.', { hold: 1.0 });
function setCaption(t) {
  const c = t < 48.6 ? CAPS.filter(c => t >= c.t0 && t < c.t1).sort((x, y) => y.t0 - x.t0)[0] : null;
  if (!c) { capEl.textContent = ''; return; }
  capEl.textContent = c.w;
  const dt = t - c.t0;
  const s = 0.4 + 0.6 * elastic(dt / 0.35);
  const idx = CAPS.indexOf(c);
  const rot = c.sfx ? (idx % 2 ? -7 : 6) : (idx % 2 ? -3 : 3);
  capEl.style.transform = `scale(${s}) rotate(${rot}deg) translateY(${-Math.sin(clamp(dt / 0.25) * Math.PI) * 30}px)`;
  capEl.style.color = c.milo ? '#FFFFFF' : '#FFE419';
  capEl.style.fontSize = c.w.length > 8 ? '140px' : '170px';
  capEl.style.top = c.sfx ? '330px' : '1180px';
}
const endEl = document.createElement('div');
endEl.style.cssText = 'position:absolute;inset:0;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;font-family:Lucky;text-align:center';
endEl.innerHTML = '<div id="e1" style="font-size:150px;line-height:1.05;color:#FFE419;-webkit-text-stroke:14px #111;paint-order:stroke fill">TO BE<br>CONTINUED...</div><div id="e2" style="margin-top:70px;font-size:80px;color:#fff;-webkit-text-stroke:10px #111;paint-order:stroke fill">PART 2?</div>';
wrap.appendChild(endEl);

// ---------- render ----------
window.renderAt = (t) => {
  setPancakes(t); animNeighbors(t); animBoy(t); animPJ(t); animGiant(t); animFX(t);
  const sh = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  const u = (t - sh.t0) / (sh.t1 - sh.t0);
  const [pos, tgt] = sh.fn(u);
  const lt = t - sh.t0;
  const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.16 : 0) * bounce);
  camera.position.copy(pos);
  let shake = 0;
  for (const e of EVENTS) { if (e.type === 'splat_big' || e.type === 'boom') { const d = t - e.t; if (d >= 0 && d < 0.5) shake += (0.5 - d) * (e.type === 'boom' ? 1.2 : 0.5); } }
  if (t > 47) shake += (t - 47) * 0.5;
  camera.position.x += Math.sin(t * 90) * shake * 0.3; camera.position.y += Math.cos(t * 77) * shake * 0.3;
  camera.updateProjectionMatrix();
  camera.lookAt(tgt);
  // lens pancake
  lensPc.visible = t < 1.25;
  if (lensPc.visible) {
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), fwd.clone().negate());
    if (t < 0.55) {
      const v = t / 0.55; const d = lerp(34, 1.0, v * v);
      lensPc.position.copy(camera.position).addScaledVector(fwd, d).addScaledVector(up, 0.6 * (1 - v));
      lensPc.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 * Math.sin(t * 9), t * 4, 0.4 * (1 - v))));
      lensPc.scale.setScalar(1.15);
    } else {
      const dt = t - 0.55; const sq = 1 + 0.25 * Math.exp(-dt * 12) * Math.cos(dt * 40);
      lensPc.position.copy(camera.position).addScaledVector(fwd, 0.75).addScaledVector(up, -(Math.max(0, dt - 0.2) ** 2) * 5);
      lensPc.quaternion.copy(q); lensPc.scale.set(1.3 * sq, 0.3, 1.3 * sq);
    }
  }
  flashEl.style.opacity = lt < 0.08 && sh.t0 > 0 ? (0.35 * (1 - lt / 0.08)).toFixed(3) : 0;
  if (t >= 41.0 && t < 41.15) flashEl.style.opacity = (0.9 * (1 - (t - 41) / 0.15)).toFixed(3);
  setCaption(t);
  // end card
  endEl.style.display = t >= 48.6 ? 'flex' : 'none';
  if (t >= 48.6) {
    const dt = t - 48.6;
    document.getElementById('e1').style.transform = `scale(${0.3 + 0.7 * elastic(dt / 0.5)})`;
    const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.5 ? 1 : 0; e2.style.transform = `scale(${0.3 + 0.7 * elastic((dt - 0.5) / 0.4)}) rotate(-4deg)`;
  }
  renderer.render(scene, camera);
};
EVENTS.push({ t: 0.55, type: 'splat_big' }, { t: 41.0, type: 'boom' });
window.EVENTS = EVENTS; window.VO = VO;
window.SHOTS = S.map(s => s.t0);
window.SPLATS = pancakes.filter(p => p.kind !== 'stack').map(p => ({ t: p.tl, x: p.to.x, z: p.to.z, room: p.to.x > 200 }));
window.__signTex.needsUpdate = true;
window.DUR = DUR;
window.READY = true;

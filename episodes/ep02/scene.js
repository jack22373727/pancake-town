import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

await document.fonts.load('100px Lucky');
const W = 1080, H = 1920, DUR = 44.6;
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


// ---------- ep02 frame: f = toward the mountain (away from the giant), RR = right as the giant sees it ----------
const f = ROAD_DIR.clone(); const RR = V(-f.z, 0, f.x); const GDIR = f.clone().negate();
const F = (a, b, y = 0) => f.clone().multiplyScalar(a).addScaledVector(RR, b).add(V(0, y, 0));
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ROW_C = F(-12, 0); const LET_X = [-12.75, -4.25, 4.25, 12.75];
const S0 = F(-12, -19), E = F(-12, 19), BOT = F(6, 10);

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
  { p: F(6, -11), yaw: 0, shirt: 0xc7a6ff, pants: 0xc7a6ff, ua: '#ff8fb1', ub: '#ffffff', hair: (hp) => { const m = mat(0xf4f4f8); const c = rbox(1.72, 0.5, 1.62, m, 0.24); c.position.y = 1.55; hp.add(c); const b = mesh(new THREE.SphereGeometry(0.55, 14, 10), m); b.position.set(0, 2.05, -0.3); hp.add(b); } },
  { p: F(16, -6), yaw: 0, shirt: 0xff9a4d, pants: 0x4fbf7f, ua: '#ffd23f', ub: '#fff6c7', hair: (hp) => { const m = mat(0xff4d5e); const c = rbox(1.75, 0.55, 1.65, m, 0.25); c.position.y = 1.6; hp.add(c); const br = rbox(1.6, 0.15, 0.8, m, 0.07); br.position.set(0, 1.4, 1.0); hp.add(br); } },
  { p: F(3, -16), yaw: 0, shirt: 0x2fd3c0, pants: 0xff8fc8, ua: '#7fe0b0', ub: '#d9fff0', bowl: true, hair: (hp) => { const m = mat(0xffb03a); const c = rbox(1.72, 0.55, 1.62, m, 0.25); c.position.y = 1.55; hp.add(c); for (const sx of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.45, 12, 10), m); b.position.set(sx, 1.4, -0.2); hp.add(b); } } },
  { p: F(17, 7), yaw: 0, shirt: 0xffffff, pants: 0x6f8cff, ua: '#ff7a5c', ub: '#ffe0d6', hair: (hp) => { const m = mat(0xffffff); const h = mesh(new THREE.CylinderGeometry(0.75, 0.7, 1.0, 16), m); h.position.y = 2.1; hp.add(h); const p = mesh(new THREE.SphereGeometry(0.85, 14, 10), m); p.position.y = 2.7; p.scale.y = 0.6; hp.add(p); } },
];
const neighbors = NB.map((n, i) => {
  const a = makeAvatar({ shirt: n.shirt, pants: n.pants, hair: n.hair, shoe: 0x6f5a4a });
  a.position.copy(n.p); a.rotation.y = yawTo(n.p, F(11, 0)); scene.add(a);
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

// ---------- ep02: extra kids, syrup bottle, letters ----------
for (const lx of LET_X) { const c = ROW_C.clone().addScaledVector(RR, lx); avoid.push({ x: c.x, z: c.z, r: 6.5 }); }
for (const p of [S0, E, BOT, F(11, 0), F(10, -5), F(17, -11), F(8, 3), F(3, -8)]) avoid.push({ x: p.x, z: p.z, r: 4 });
const capHair = (cap, brim) => (hp) => { const m = mat(cap); const c = rbox(1.75, 0.55, 1.65, m, 0.25); c.position.y = 1.6; hp.add(c); const br = rbox(1.6, 0.15, 0.9, mat(brim), 0.07); br.position.set(0, 1.4, 1.05); hp.add(br); };
const pigHair = (col) => (hp) => { const m = mat(col); const c = rbox(1.72, 0.55, 1.62, m, 0.25); c.position.y = 1.55; hp.add(c); const bk = rbox(1.72, 1.2, 0.4, m, 0.15); bk.position.set(0, 1.0, -0.62); hp.add(bk); for (const sx of [-1, 1]) { const b = rbox(0.45, 1.1, 0.45, m, 0.2); b.position.set(sx * 0.95, 0.9, -0.3); hp.add(b); const bow = mesh(new THREE.SphereGeometry(0.22, 8, 6), mat(0xff4d8d)); bow.position.set(sx * 0.95, 1.5, -0.3); hp.add(bow); } };
const KIDS = [
  makeAvatar({ shirt: 0xff5f7e, pants: 0x2f3a6b, shoe: 0xffffff, hair: capHair(0x2fb5a8, 0xffd23f) }),
  makeAvatar({ shirt: 0xffd23f, pants: 0x8f6ae8, shoe: 0xff4d8d, hair: pigHair(0x2b1a12) }),
];
const KID_P = [F(10, -5), F(17, -11)];
KIDS.forEach((k, i) => { k.scale.setScalar(0.8); k.position.copy(KID_P[i]); k.rotation.y = yawTo(KID_P[i], F(11, 0)) + 0.6; scene.add(k); });

// big syrup bottle (Milo-sized)
const bottle = new THREE.Group(); scene.add(bottle);
{
  const bm = mat(0x9b4a12, { roughness: 0.15, metalness: 0.05 });
  const b1 = mesh(new THREE.CylinderGeometry(0.75, 0.8, 2.2, 20), bm); b1.position.y = 1.1; bottle.add(b1);
  const b2 = mesh(new THREE.CylinderGeometry(0.32, 0.72, 0.7, 20), bm); b2.position.y = 2.55; bottle.add(b2);
  const cp = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.35, 16), mat(0xff3b5c)); cp.position.y = 3.05; bottle.add(cp);
  const lab = mesh(new THREE.CylinderGeometry(0.82, 0.84, 1.1, 20, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#fff3c7'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8462a'; g.font = '70px Lucky'; g.textAlign = 'center'; g.fillText('SYRUP', w / 4, 92); g.fillText('SYRUP', w * 3 / 4, 92); }) })); lab.position.y = 1.15; bottle.add(lab);
}
const stream = mesh(new THREE.CylinderGeometry(0.16, 0.22, 1, 10), mat(0xb8621b, { roughness: 0.05, emissive: 0x5a2a05, emissiveIntensity: 0.3 }), false); scene.add(stream);
const glow = mesh(new THREE.TorusGeometry(2.2, 0.18, 8, 40), mat(0xfff3a0, { emissive: 0xffe27a, emissiveIntensity: 1 }), false); glow.rotation.x = Math.PI / 2; scene.add(glow);

// STOP letters (syrup on the plaza, readable from the giant's side)
const letMat = (ch) => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.08, metalness: 0.1, emissive: 0x5a2a05, emissiveIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(256, 320, (g, w, h) => {
  g.font = '300px Lucky'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.fillStyle = '#8a3c0c'; g.fillText(ch, w / 2, 290);
  g.fillStyle = '#c8701e'; g.fillText(ch, w / 2 - 6, 282);
  g.strokeStyle = 'rgba(255,230,170,.7)'; g.lineWidth = 6; g.strokeText(ch, w / 2 - 10, 276);
}) });
const LETTERS = 'STOP'.split('').map((ch, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), letMat(ch));
  m.rotation.set(-Math.PI / 2, Math.atan2(-f.x, -f.z), 0, 'YXZ');
  m.position.copy(ROW_C).addScaledVector(RR, LET_X[i]).add(V(0, 0.07, 0)); m.receiveShadow = true;
  town.add(m); return m;
});
const LET_T = [28.07, 28.48, 28.9, 29.3];

// ---------- mountain + plate + table ----------
const MOUNT = []; const MT_R = 16, MT_H = 41.5;
{
  const c = f.clone().multiplyScalar(57);
  for (let i = 0; i < 1100; i++) {
    const y = Math.pow(R(), 1.25) * 40; const rmax = MT_R * (1 - y / MT_H) + 0.5; const r = Math.sqrt(R()) * rmax; const a = R() * 6.28;
    MOUNT.push({ p: V(c.x + r * Math.cos(a), y + 0.3, c.z + r * Math.sin(a)), yaw: R() * 6.28, tilt: (R() - 0.5) * 0.5, s: 1.6 + R() * 0.9 });
  }
}
const mtSurf = (y) => f.clone().multiplyScalar(57 - (MT_R * (1 - y / MT_H) + 0.4));
const PEAK = f.clone().multiplyScalar(57).add(V(0, MT_H - 0.8, 0));
const CHUNK_Y = 23;

const plateG = new THREE.Group(); scene.add(plateG);
{
  const plate = mesh(new THREE.CylinderGeometry(93, 86, 4, 96), mat(0xffffff, { roughness: 0.25 }), false); plate.position.y = -2.2; plateG.add(plate);
  const rim = mesh(new THREE.TorusGeometry(91, 3.2, 16, 120), mat(0xffffff, { roughness: 0.25 }), false); rim.rotation.x = Math.PI / 2; rim.position.y = -0.4; plateG.add(rim);
  const rim2 = mesh(new THREE.TorusGeometry(88.5, 0.9, 8, 120), mat(0x6fb7ff), false); rim2.rotation.x = Math.PI / 2; rim2.position.y = 0.4; plateG.add(rim2);
}
const tableG = new THREE.Group(); scene.add(tableG);
{
  const ging = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,70,90,.55)'; g.fillRect(0, 0, w / 2, h); g.fillRect(0, 0, w, h / 2); g.fillStyle = 'rgba(255,70,90,.35)'; g.fillRect(0, 0, w / 2, h / 2); }, [60, 60]);
  const table = mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshStandardMaterial({ map: ging, roughness: 0.9 }), false); table.rotation.x = -Math.PI / 2; table.position.y = -4.2; tableG.add(table);
  const oj = new THREE.Group(); oj.position.copy(F(-60, 150, -4));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(30, 26, 100, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, side: THREE.DoubleSide })); glass.position.y = 50; oj.add(glass);
  const juice = mesh(new THREE.CylinderGeometry(28.5, 25.5, 80, 48), mat(0xffa21f, { roughness: 0.2, emissive: 0xff7a00, emissiveIntensity: 0.25 }), false); juice.position.y = 40; oj.add(juice);
  const straw = mesh(new THREE.CylinderGeometry(2.4, 2.4, 140, 12), mat(0xff4d8d), false); straw.position.set(8, 90, 0); straw.rotation.z = 0.25; oj.add(straw);
  tableG.add(oj);
  const sb = new THREE.Group(); sb.position.copy(F(-20, -150, -4));
  const b1 = mesh(new THREE.CylinderGeometry(24, 26, 110, 32), mat(0x9b4a12, { roughness: 0.15 }), false); b1.position.y = 55; sb.add(b1);
  const b2 = mesh(new THREE.CylinderGeometry(9, 20, 30, 24), mat(0x9b4a12, { roughness: 0.15 }), false); b2.position.y = 125; sb.add(b2);
  const b3 = mesh(new THREE.CylinderGeometry(10, 10, 14, 24), mat(0xff3b5c), false); b3.position.y = 145; sb.add(b3);
  const lab = mesh(new THREE.CylinderGeometry(25, 26.5, 50, 32, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#fff3c7'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8462a'; g.font = '80px Lucky'; g.textAlign = 'center'; g.fillText('SYRUP', w / 4, 95); g.fillText('SYRUP', w * 3 / 4, 95); }) }), false); lab.position.y = 55; sb.add(lab);
  tableG.add(sb);
}
// ---------- WAFFLE TOWN (next plate over) ----------
const WAF = F(40, -250, 0);
const wafG = new THREE.Group(); wafG.position.copy(WAF); tableG.add(wafG);
{
  const wp = mesh(new THREE.CylinderGeometry(80, 74, 4, 96), mat(0xffffff, { roughness: 0.25 }), false); wp.position.y = -2.2; wafG.add(wp);
  const wr = mesh(new THREE.TorusGeometry(78, 3, 16, 120), mat(0xffffff, { roughness: 0.25 }), false); wr.rotation.x = Math.PI / 2; wr.position.y = -0.4; wafG.add(wr);
  const wr2 = mesh(new THREE.TorusGeometry(75.5, 0.9, 8, 120), mat(0xffb03a), false); wr2.rotation.x = Math.PI / 2; wr2.position.y = 0.4; wafG.add(wr2);
  const wtex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e0a040'; g.fillRect(0, 0, w, h); const s = 64; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = '#b8741e'; g.fillRect(x + 10, y + 10, s - 20, s - 20); g.fillStyle = '#c8842a'; g.fillRect(x + 14, y + 14, s - 28, s - 28); } }, [6, 6]);
  const wd = mesh(new THREE.CylinderGeometry(62, 62, 2.4, 64), [new THREE.MeshStandardMaterial({ color: 0xd8963a, roughness: 0.7 }), new THREE.MeshStandardMaterial({ map: wtex, roughness: 0.7 }), mat(0xd8963a)], false); wd.position.y = 1.2; wafG.add(wd);
  const butter = rbox(16, 6, 16, 0xfff0a0, 0.8); butter.position.y = 5.2; butter.rotation.y = 0.5; wafG.add(butter);
  const syr = mesh(new THREE.CylinderGeometry(26, 26, 0.3, 40), mat(0xb8621b, { roughness: 0.05, emissive: 0x5a2a05, emissiveIntensity: 0.3 }), false); syr.position.y = 2.5; syr.scale.set(1, 1, 0.7); wafG.add(syr);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28; const h = new THREE.Group(); h.position.set(42 * Math.sin(a), 2.4, 42 * Math.cos(a)); h.rotation.y = a + Math.PI;
    const hh = 6 + (i % 3);
    const body = rbox(7, hh, 6.5, [0xfff0c0, 0xffe0a0, 0xfad7a0][i % 3], 0.3); body.position.y = hh / 2; h.add(body);
    const roof = mesh(new THREE.ConeGeometry(5.8, 3.6, 4), mat([0xb8741e, 0xff6f91, 0x8f6ae8][i % 3])); roof.rotation.y = Math.PI / 4; roof.position.y = hh + 1.8; h.add(roof);
    for (const sx of [-1.8, 1.8]) { const w = windowMesh(); w.position.set(sx, hh - 2.2, 3.3); w.scale.setScalar(0.8); h.add(w); }
    const door = rbox(1.6, 3, 0.3, 0xb8741e, 0.1); door.position.set(0, 1.5, 3.3); h.add(door);
    wafG.add(h);
  }
}

// ---------- the giant ----------
const GS = 45;
const bibMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(40, 10); g.lineTo(216, 10); g.quadraticCurveTo(250, 200, 128, 250); g.quadraticCurveTo(6, 200, 40, 10); g.fill();
  g.strokeStyle = '#ff5f7e'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#d88a2a'; g.beginPath(); g.ellipse(128, 130, 60, 18, 0, 0, 7); g.fill(); g.fillStyle = '#f6cf78'; g.beginPath(); g.ellipse(128, 120, 58, 15, 0, 0, 7); g.fill();
  g.fillStyle = '#d88a2a'; g.beginPath(); g.ellipse(128, 104, 50, 16, 0, 0, 7); g.fill(); g.fillStyle = '#f6cf78'; g.beginPath(); g.ellipse(128, 95, 48, 13, 0, 0, 7); g.fill();
}) });
const giant = makeAvatar({ shirt: 0x7ad35a, pants: 0x3a3f6b, decal: bibMat, hair: spikyHair(0xff7a2f) });
giant.scale.setScalar(GS);
giant.userData.legs.forEach(l => l.visible = false);
giant.rotation.y = Math.atan2(f.x, f.z);
const G_BASE = GDIR.clone().multiplyScalar(165).add(V(0, -95, 0));
giant.position.copy(G_BASE);
giant.traverse(o => { o.castShadow = false; });
scene.add(giant);
// world-space fork: origin at the tines' tips, +y toward the hand
const forkG = new THREE.Group(); scene.add(forkG);
const forkHandle = (() => {
  const fm = mat(0xd9dde8, { roughness: 0.2, metalness: 0.8 });
  for (let k = 0; k < 4; k++) { const tn = mesh(new RoundedBoxGeometry(1.3, 18, 1.0, 2, 0.4), fm, false); tn.position.set(-5.1 + k * 3.4, 9, 0); forkG.add(tn); const tip = mesh(new THREE.ConeGeometry(0.65, 1.6, 8), fm, false); tip.rotation.x = Math.PI; tip.position.set(-5.1 + k * 3.4, -0.6, 0); forkG.add(tip); }
  const base = mesh(new RoundedBoxGeometry(13.5, 3.5, 1.2, 2, 0.5), fm, false); base.position.y = 19.5; forkG.add(base);
  const neck = mesh(new THREE.CylinderGeometry(1.4, 5.5, 6, 16), fm, false); neck.position.y = 24; neck.scale.z = 0.25; forkG.add(neck);
  const hd = mesh(new THREE.BoxGeometry(2.8, 1, 1.0), fm, false); forkG.add(hd); return hd;
})();
const _up = V(0, 1, 0), _iq = new THREE.Quaternion();
function aimArm(arm, dirWorld) {
  const bq = new THREE.Quaternion(); giant.userData.body.getWorldQuaternion(bq);
  const d = dirWorld.clone().normalize().applyQuaternion(bq.invert());
  arm.quaternion.setFromUnitVectors(V(0, -1, 0), d);
}
face(giant, 'hungry');

// ---------- FX pools ----------
const smoke = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), mat(0xe8e8f0, { roughness: 1 }), 60); smoke.frustumCulled = false; scene.add(smoke);
const debris = new THREE.InstancedMesh(pcGeo, pcMats, 40); debris.frustumCulled = false; debris.castShadow = true; scene.add(debris);
const debV = [...Array(40)].map(() => V((R() - 0.5) * 30, 8 + R() * 18, (R() - 0.5) * 30));
const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.05, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 160); confetti.frustumCulled = false; scene.add(confetti);
const CONF = [...Array(160)].map((_, i) => ({ p: V((R() - 0.5) * 26, 14 + R() * 10, (R() - 0.5) * 26), s: 2 + R() * 3, ph: R() * 6.28 }));
CONF.forEach((c, i) => confetti.setColorAt(i, new THREE.Color([0xff5f7e, 0xffd23f, 0x5fd3a5, 0x6fb7ff, 0xb98cff, 0xff9a4d][i % 6])));
const sweat = mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0x8fe0ff, { roughness: 0.05 }), false); sweat.scale.set(1, 1.5, 1); scene.add(sweat);

// ---------- pancake schedule ----------
for (let i = 0; i < 220; i++) {
  let x, z, tries = 0;
  do { const a = R() * Math.PI * 2, r = 6 + R() * 17; x = r * Math.sin(a); z = r * Math.cos(a); tries++; } while (!okSpot(x, z) && tries < 50);
  if (tries >= 50) continue;
  addPancake({ t0: -1.6 + R() * 46, to: V(x, 0.16, z), s: 0.9 + R() * 0.3 });
}
neighbors.forEach((nb, i) => {
  const apex = nb.userData.apex; const bowl = nb.userData.n.bowl;
  let tl = [0.3, 1.1, 0.7, 1.6][i]; let k = 0;
  while (tl < 45) {
    const jitter = bowl ? 0.55 : 0.12;
    const to = apex.clone().add(V((R() - 0.5) * jitter * 2, (bowl ? 0.15 + k * 0.13 : 0.15 + k * 0.2), (R() - 0.5) * jitter * 2));
    const from = cloudPt(to);
    const fall = Math.sqrt(2 * (from.y - to.y) / G);
    addPancake({ t0: tl - fall, from, to, kind: 'stack', nb: i, k, s: 0.95 });
    if (tl > 14.6 && tl < 17.8) EVENTS.push({ t: tl, type: 'plop' });
    k++;
    tl += (tl > 14.4 && tl < 17.8) ? 0.4 + R() * 0.3 : 1.6 + R() * 1.2;
    if (k > 16) break;
  }
});
// kid 0 catches pancakes in his mouth
const KIDCATCH = [15.3, 16.6];
KIDCATCH.forEach(tc => { const kp = KID_P[0].clone().add(V(0, 0.8 * 4.9, 0)); addPancake({ t0: tc - Math.sqrt(2 * (47 - kp.y) / G), from: V(kp.x * 0.5, 47, kp.z * 0.5), to: kp, kind: 'mouth', s: 0.7 }); });

const totalInst = pancakes.length + MOUNT.length;
const pcInst = new THREE.InstancedMesh(pcGeo, pcMats, totalInst);
pcInst.castShadow = true; pcInst.receiveShadow = true; pcInst.frustumCulled = false;
scene.add(pcInst);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

// ---------- timing helpers ----------
const state = { milo: V(), tip: V(), off: V(), ghead: V(), mface: V() };
const CRUNCH_T = 8.25, EAT_T = 14.6;
const MOUTH_OFF = () => state.ghead.clone().addScaledVector(f, 40).add(V(0, 18, 0));
function tipAt(t) {
  const STAB = F(54, 0, 27), START = F(28, 0, 118), LIFT = F(10, 0, 150), HOLD = F(-75, 0, 165);
  const HOV = E.clone().addScaledVector(GDIR, 6).add(V(0, 38, 0));
  const FROZE = E.clone().add(V(0, 6.9, 0));
  const HOLD2 = F(-100, 70, 20);
  let p;
  if (t < 2.0) p = START.clone().add(V(Math.sin(t * 2.2) * 2, Math.sin(t * 3) * 2, 0));
  else if (t < CRUNCH_T) { const u = (t - 2.0) / (CRUNCH_T - 2.0); p = START.clone().lerp(STAB, u * u * u); }
  else if (t < 8.7) p = STAB.clone().add(V(Math.sin(t * 60) * 0.3, 0, 0));
  else if (t < 12.0) p = STAB.clone().lerp(LIFT, ease((t - 8.7) / 3.3));
  else if (t < EAT_T) p = LIFT.clone().lerp(MOUTH_OFF(), ease((t - 12.0) / (EAT_T - 12.0)));
  else if (t < 17.8) p = MOUTH_OFF().lerp(HOLD, ease((t - EAT_T) / 2.0));
  else if (t < 21.0) p = HOLD.clone().lerp(HOV, ease((t - 17.8) / 3.2));
  else if (t < 31.48) { const u = (t - 21) / 10.48; p = HOV.clone().add(V(Math.sin(t * 1.7) * 1.5, -8 * u + Math.sin(t * 2.3), Math.cos(t * 1.3) * 1.5)); }
  else if (t < 32.0) { const u = (t - 31.48) / 0.52; const a = HOV.clone().add(V(Math.sin(31.48 * 1.7) * 1.5, -8 + Math.sin(31.48 * 2.3), Math.cos(31.48 * 1.3) * 1.5)); p = a.lerp(FROZE, u * u); }
  else if (t < 34.4) p = FROZE.clone().add(V(Math.sin(t * 70) * 0.04, Math.exp(-(t - 32) * 8) * 0.6 * Math.cos((t - 32) * 40), 0));
  else if (t < 36.0) p = FROZE.clone().lerp(HOLD2, ease((t - 34.4) / 1.6));
  else p = HOLD2.clone();
  if (t >= 41.55) p.lerp(F(-40, -150, 150), ease((t - 41.55) / 1.0) * 0.5);
  return p;
}
const offAt = t => GDIR.clone().multiplyScalar(70 * ease((t - 36.05) / 1.2));

// ---------- pancakes ----------
let TIP_CR = null;
function setPancakes(t) {
  pancakes.forEach((p, i) => {
    if (t < p.t0 || (p.kind === 'mouth' && t > p.tl)) { _s.set(0, 0, 0); _m.compose(p.to, _q.identity(), _s); pcInst.setMatrixAt(i, _m); return; }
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
  // mountain; the top chunk rides the fork after the crunch, then gets eaten
  const carry = t > 8.7 ? state.tip.clone().sub(TIP_CR) : null;
  MOUNT.forEach((m, j) => {
    const idx = pancakes.length + j;
    _e.set(m.tilt, m.yaw, m.tilt * 0.5); _q.setFromEuler(_e); _s.set(m.s, m.s * 0.9, m.s);
    _p.copy(m.p);
    if (m.p.y > CHUNK_Y && t >= CRUNCH_T) {
      if (t > EAT_T) _s.set(0, 0, 0);
      else if (carry) _p.add(carry);
      else _p.add(V(Math.sin(t * 50 + j) * 0.15, 0, 0));
    }
    _m.compose(_p, _q, _s); pcInst.setMatrixAt(idx, _m);
  });
  pcInst.instanceMatrix.needsUpdate = true;
}

// ---------- pose helpers ----------
function resetPose(a) {
  const u = a.userData;
  u.body.position.set(0, 2, 0); u.body.rotation.set(0, 0, 0); u.body.scale.set(1, 1, 1);
  u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.headP.rotation.set(0, 0, 0);
  u.arms.forEach((l, i) => { if (!(a.userData.umb && i === 0)) l.rotation.set(0, 0, i ? 0.12 : -0.12); });
}
function face(a, e) { a.userData.face.material = FACES[e]; }
function idle(a, t, k = 0) { const u = a.userData; u.body.scale.y = 1 + 0.018 * Math.sin(t * 3 + k); u.body.position.y = 2; u.headP.rotation.z = 0.04 * Math.sin(t * 1.3 + k); }
function run(a, t, sp = 14, amp = 1.0) {
  const u = a.userData, ph = t * sp;
  u.legs[0].rotation.x = amp * Math.sin(ph); u.legs[1].rotation.x = -amp * Math.sin(ph);
  u.arms[0].rotation.x = -amp * Math.sin(ph); u.arms[1].rotation.x = amp * Math.sin(ph);
  u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.35 * amp; u.body.rotation.x = 0.2 * amp; u.body.rotation.z = 0.05 * Math.sin(ph);
  u.headP.rotation.x = -0.12;
}
function talk(a, t, k = 1) { const u = a.userData; u.headP.rotation.x = 0.08 * Math.sin(t * 11) * k; u.arms[1].rotation.x = -0.7 - 0.45 * Math.sin(t * 7) * k; u.arms[1].rotation.z = 0.3; u.arms[0].rotation.x = -0.4 - 0.3 * Math.sin(t * 6 + 1) * k; }
function wave2(a, t) { const u = a.userData; u.arms[0].rotation.z = -(2.6 + 0.35 * Math.sin(t * 16)); u.arms[1].rotation.z = 2.6 + 0.35 * Math.sin(t * 16 + 1.5); }
function hop(a, t, f0 = 6, h = 0.8) { const u = a.userData; const s = Math.abs(Math.sin(t * f0)); u.body.position.y = 2 + s * h; u.body.scale.y = s < 0.15 ? 0.88 : 1.03; }
const mix = (a, b, u) => a.clone().lerp(b, clamp(u));
function along(pts, u) { // polyline by length
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
  let s = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) return { p: pts[i].clone().lerp(pts[i + 1], clamp(s / L[i])), d: pts[i + 1].clone().sub(pts[i]) }; s -= L[i]; }
}
const RUNPATH = [BOT, F(8, 0), F(2, -13), S0];

// ---------- Milo ----------
const milo = boy;
function animMilo(t) {
  const u = milo.userData; resetPose(milo); idle(milo, t);
  let pos, yaw, held = false; const yG = Math.atan2(GDIR.x, GDIR.z), yT = Math.atan2(-f.x, -f.z);
  if (t < 4.4) { // on the peak, facing the giant, trembling
    pos = PEAK.clone(); yaw = yG;
    face(milo, 'shock'); u.body.position.x = Math.sin(t * 40) * 0.05;
    u.arms[0].rotation.z = -0.5 - 0.1 * Math.sin(t * 30); u.arms[1].rotation.z = 0.5 + 0.1 * Math.sin(t * 31);
    u.headP.rotation.x = -0.35 - 0.1 * ease((t - 2) / 2);
    if (t > 3.6) { u.arms[0].rotation.z = -2.5; u.arms[1].rotation.z = 2.5; u.body.position.y = 2 + 0.3 * Math.sin((t - 3.6) * 9); }
  } else if (t < 5.2) { // RUN! spin around + jump onto the slope
    const v = (t - 4.4) / 0.8; pos = PEAK.clone().lerp(mtSurf(37).setY(37.6), ease(v)); yaw = lerp(yG, yT + Math.PI * 0 + 0, ease(v * 2));
    face(milo, 'shock'); u.body.position.y = 2 + Math.sin(Math.PI * v) * 1.6; wave2(milo, t);
    u.legs[0].rotation.x = 0.9 * Math.sin(t * 20); u.legs[1].rotation.x = -0.9 * Math.sin(t * 20);
  } else if (t < 8.0) { // butt-slide down the mountain
    const v = (t - 5.2) / 2.8; const y = 37 * (1 - v * v);
    pos = mtSurf(y).addScaledVector(f, -0.6); pos.y = y + 0.6; yaw = yT;
    u.body.position.y = 1.1; u.body.rotation.x = -0.55; u.legs[0].rotation.x = -1.25; u.legs[1].rotation.x = -1.35;
    wave2(milo, t); face(milo, t < 6.6 ? 'shock' : 'laugh'); u.headP.rotation.z = 0.12 * Math.sin(t * 13);
  } else if (t < 8.5) { // lands at the base, bounce
    const v = (t - 8.0) / 0.5; pos = F(39 - 2 * v, 0); yaw = yT;
    u.body.position.y = 2 + Math.sin(Math.PI * v) * 1.4; u.body.scale.y = v < 0.15 ? 0.75 : 1; face(milo, 'shock');
    u.arms[0].rotation.z = -1.4; u.arms[1].rotation.z = 1.4;
  } else if (t < 12.4) { // sprint into town
    const v = (t - 8.5) / 3.9; pos = F(lerp(37, 12, v), 0); yaw = yT; run(milo, t, 16, 1.15); face(milo, 'shock');
    if (t > 10.8) { u.arms[0].rotation.z = -2.4 - 0.4 * Math.sin(t * 18); u.arms[1].rotation.z = 2.4 + 0.4 * Math.sin(t * 18); u.arms[0].rotation.x = 0; u.arms[1].rotation.x = 0; }
  } else if (t < 14.6) { // WE'RE BREAKFAST! GET OUT!
    pos = F(11.5, 0); yaw = lerp(yT, yawTo(F(11.5, 0), F(12, -12)), ease((t - 12.4) / 0.3));
    face(milo, 'shock'); wave2(milo, t); hop(milo, t, 7, 0.9); u.headP.rotation.y = 0.35 * Math.sin(t * 3);
    if (t > 13.6) { yaw += 0.6 * Math.sin((t - 13.6) * 4); }
  } else if (t < 17.8) { // nobody listens
    pos = F(11.5, 0); yaw = yawTo(pos, F(12, -12)) + 0.4 * Math.sin(t * 0.9);
    face(milo, 'meh'); u.arms[0].rotation.z = -0.5; u.arms[1].rotation.z = 0.5; u.body.rotation.x = 0.1;
    if (t > 16.0) { u.arms[0].rotation.set(-0.3, 0, -1.3); u.arms[1].rotation.set(-0.3, 0, 1.3); } // shrug
  } else if (t < 21.07) { // the fork comes back - looks up
    pos = F(11.5, 0); yaw = lerp(yawTo(pos, F(12, -12)), yG, ease((t - 17.8) / 0.4));
    face(milo, 'shock'); u.headP.rotation.x = -0.6; u.body.rotation.x = -0.12; u.arms[0].rotation.z = -0.8; u.arms[1].rotation.z = 0.8;
    u.body.position.x = Math.sin(t * 40) * 0.04;
  } else if (t < 22.27) { // think, Milo, THINK
    pos = F(11.5, 0); yaw = yG + 0.3;
    face(milo, 'dizzy'); u.arms[0].rotation.set(-2.9, 0, -0.55); u.arms[1].rotation.set(-2.9, 0, 0.55);
    u.headP.rotation.y = 0.35 * Math.sin(t * 14); u.body.rotation.z = 0.06 * Math.sin(t * 7);
    if (t > 21.7) { face(milo, 'determined'); }
  } else if (t < 22.7) { // sees the bottle
    pos = F(11.5, 0); yaw = lerp(yG + 0.3, yawTo(F(11.5, 0), BOT), ease((t - 22.27) / 0.2));
    face(milo, 'shock'); u.arms[1].rotation.set(-1.6, 0, 0.1); // points
  } else if (t < 23.6) { // runs to it
    const v = (t - 22.7) / 0.9; pos = mix(F(11.5, 0), BOT.clone().addScaledVector(V(0, 0, 0), 0).add(F(1.8, 0).sub(V())), ease(v)); yaw = yawTo(F(11.5, 0), BOT);
    run(milo, t, 18, 1.1); face(milo, 'determined');
  } else if (t < 25.67) { // lifts it - IF THE GIANT CAN READ
    pos = BOT.clone().add(F(1.8, 0)); yaw = yawTo(pos, BOT) ;
    const lk = ease((t - 23.7) / 0.35); held = true;
    u.arms[0].rotation.set(-1.4 - 1.5 * lk, 0, -0.2); u.arms[1].rotation.set(-1.4 - 1.5 * lk, 0, 0.2);
    face(milo, t < 24.9 ? 'determined' : 'happy'); u.body.position.y = 2 + 0.25 * lk * Math.exp(-(t - 24.0) * 4);
    if (t > 24.9) { yaw = yG; u.headP.rotation.x = -0.25; }
  } else if (t < 27.65) { // runs around the fountain to the start of the row
    const v = (t - 25.67) / 1.98; const a = along(RUNPATH, ease(v) * 0.15 + v * 0.85); pos = a.p; yaw = Math.atan2(a.d.x, a.d.z); held = true;
    run(milo, t, 17, 1.0); u.arms[0].rotation.set(-1.7, 0, -0.1); u.arms[1].rotation.set(-1.7, 0, 0.1); face(milo, 'determined');
  } else if (t < 29.65) { // pouring STOP along the row
    const v = (t - 27.65) / 2.0; pos = S0.clone().lerp(E, v); yaw = Math.atan2(RR.x, RR.z); held = true;
    run(milo, t, 18, 0.95); u.arms[0].rotation.set(-1.7, 0, -0.1); u.arms[1].rotation.set(-1.7, 0, 0.1); face(milo, 'laugh');
  } else if (t < 31.48) {
    const v = clamp((t - 29.65) / 0.3); pos = E.clone(); yaw = lerp(Math.atan2(RR.x, RR.z), yG, ease(v)); held = true;
    u.body.scale.y = v < 0.3 ? 0.85 : 1; face(milo, 'determined'); u.arms[0].rotation.set(-1.0, 0, -0.2); u.arms[1].rotation.set(-1.0, 0, 0.2);
    u.headP.rotation.x = -0.3;
  } else if (t < 32.0) { // STOP!
    pos = E.clone(); yaw = yG; held = true; face(milo, 'shock');
    u.arms[0].rotation.set(0, 0, -2.7); u.arms[1].rotation.set(0, 0, 2.7); u.headP.rotation.x = -0.45; u.body.position.y = 2 + 0.2 * Math.sin((t - 31.48) * 12);
  } else if (t < 34.36) { // frozen fork above his head
    pos = E.clone(); yaw = yG; face(milo, 'shock');
    u.headP.rotation.x = -0.7; u.body.scale.y = 0.94; u.arms[0].rotation.set(0, 0, -0.35); u.arms[1].rotation.set(0, 0, 0.35);
    u.body.position.x = Math.sin(t * 45) * 0.03;
  } else if (t < 38.67) {
    pos = E.clone(); yaw = yG; face(milo, t < 37.3 ? 'meh' : 'happy'); u.headP.rotation.x = -0.4;
    if (t > 36.0) { u.arms[0].rotation.z = -0.4; u.arms[1].rotation.z = 0.4; }
  } else { // saved the town
    pos = E.clone(); yaw = yG + Math.PI * 2 * ease((t - 38.67) / 0.5);
    face(milo, 'laugh'); wave2(milo, t); hop(milo, t, 7, 1.4);
  }
  milo.position.copy(pos); milo.rotation.y = yaw; state.milo.copy(pos);
  // bottle
  const fw = V(Math.sin(yaw), 0, Math.cos(yaw));
  bottle.visible = true; stream.visible = false;
  if (!held) { bottle.position.copy(BOT); bottle.rotation.set(0, 0.4, 0); bottle.scale.setScalar(1); }
  else {
    bottle.scale.setScalar(0.75);
    if (t < 25.67) { bottle.position.copy(pos).addScaledVector(fw, 0.9).add(V(0, lerp(3.0, 6.2, ease((t - 23.7) / 0.35)), 0)); bottle.rotation.set(0, yaw, 0); }
    else {
      const pour = t > 26.9 && t < 29.75;
      bottle.position.copy(pos).addScaledVector(fw, 2.1).add(V(0, u.body.position.y + 1.7, 0));
      bottle.rotation.set(0, yaw, 0); bottle.rotateX(pour ? 2.2 : 1.2);
      if (t > 31.48 && t < 32.0) { bottle.position.copy(pos).add(V(0, 8.0, 0)); bottle.rotation.set(0, yaw, 0); }
      if (pour) {
        const mouth = new THREE.Vector3(0, 3.1, 0); bottle.updateMatrixWorld(true); bottle.localToWorld(mouth);
        stream.visible = true; stream.position.set(mouth.x, mouth.y / 2, mouth.z); stream.scale.set(1, Math.max(0.1, mouth.y), 1); stream.rotation.set(0, 0, 0);
      }
    }
  }
  if (t >= 32.0) { bottle.position.copy(E).addScaledVector(RR, -1.8).addScaledVector(f, 1.8).add(V(0, 0.85, 0)); bottle.rotation.set(Math.PI / 2, 0, 0.7); bottle.scale.setScalar(0.75); }
  glow.visible = t > 22.27 && t < 23.7; glow.position.copy(BOT).add(V(0, 0.15, 0)); glow.scale.setScalar(1 + 0.15 * Math.sin(t * 14));
  sweat.visible = t > 32.3 && t < 34.36; sweat.position.copy(pos).addScaledVector(fw, 0.6).addScaledVector(V(Math.cos(yaw), 0, -Math.sin(yaw)), 0.85).add(V(0, 5.3 - ((t - 32.3) % 0.9) * 1.5, 0));
}

function animNeighbors(t) {
  neighbors.forEach((nb, i) => {
    const u = nb.userData; resetPose(nb); idle(nb, t, i);
    u.arms[1].rotation.z = 0.2 + 0.15 * Math.sin(t * 3 + i);
    face(nb, 'happy');
    if (t > 12.4 && t < 14.6) { u.headP.rotation.y = 0.3 * Math.sin(t * 2 + i); face(nb, 'happy'); }
    if (t > 14.6 && t < 17.8) { u.arms[1].rotation.z = 1.2 + 0.6 * Math.sin(t * 9 + i * 2); face(nb, i % 2 ? 'laugh' : 'happy'); hop(nb, t + i, 5, 0.25); }
    if (t > 20.2 && t < 34.4) { u.headP.rotation.x = -0.55; face(nb, 'shock'); u.arms[1].rotation.z = 1.0 + 0.1 * Math.sin(t * 30); }
    if (t > 34.4 && t < 38.67) { u.headP.rotation.x = -0.3; face(nb, 'meh'); }
    if (t >= 38.67) { face(nb, 'laugh'); hop(nb, t + i * 0.4, 7, 0.9); u.arms[1].rotation.z = 2.6 + 0.3 * Math.sin(t * 14 + i); }
    if (i === 2) u.arms[1].rotation.set(-1.0, 0, 0.2);
  });
  KIDS.forEach((k, i) => {
    const u = k.userData; resetPose(k); idle(k, t, i + 4);
    face(k, 'happy');
    if (i === 0) { // catching pancakes in his mouth, ignoring Milo
      const near = KIDCATCH.some(tc => t > tc - 0.6 && t < tc + 0.3);
      u.headP.rotation.x = near ? -0.7 : -0.25; face(k, near ? 'shock' : 'happy');
      if (KIDCATCH.some(tc => t > tc && t < tc + 0.8)) { face(k, 'laugh'); u.body.scale.y = 1.05; u.arms[0].rotation.z = -1.0; u.arms[1].rotation.z = 1.0; }
    } else { // dances
      u.body.rotation.y = 0.4 * Math.sin(t * 5); u.arms[0].rotation.z = -1.2 - 0.6 * Math.sin(t * 10); u.arms[1].rotation.z = 1.2 + 0.6 * Math.sin(t * 10 + 3); hop(k, t, 5, 0.4); face(k, 'laugh');
    }
    if (t > 20.2 && t < 34.4) { u.headP.rotation.x = -0.6; face(k, 'shock'); u.body.rotation.y = 0; u.arms[0].rotation.z = -0.4; u.arms[1].rotation.z = 0.4; u.body.position.y = 2; u.body.scale.y = 1; }
    if (t >= 38.67) { face(k, 'laugh'); hop(k, t + i, 7, 1.0); wave2(k, t); }
  });
}

function animGiant(t) {
  const u = giant.userData;
  const off = offAt(t); state.off.copy(off);
  giant.position.copy(G_BASE).add(off); tableG.position.copy(off);
  u.body.position.y = 2; u.body.rotation.set(0.12, 0, 0);
  let hx = 0.25 + 0.05 * Math.sin(t * 2), hy = 0, hz = 0.06 * Math.sin(t * 1.3);
  let ex = 'hungry';
  if (t > 12.0 && t < EAT_T + 0.6) { hx = 0.1; ex = t > EAT_T - 0.3 ? 'laugh' : 'hungry'; }
  if (t > 31.6 && t < 34.36) { ex = 'shock'; hx = 0.35; }
  if (t >= 34.36 && t < 36.0) { ex = 'shock'; hx = 0.3; hz = 0.25 * ease((t - 34.36) / 0.4); hy = 0.1; }
  if (t >= 36.0 && t < 41.55) { ex = 'meh'; hx = 0.1; hz = 0.1; u.body.rotation.x = 0.12 - 0.15 * ease((t - 36.0) / 0.6); }
  if (t >= 41.55) { ex = 'hungry'; hx = 0.25; hy = 0.9 * ease((t - 41.55) / 0.45); hz = 0; u.body.rotation.y = 0.25 * ease((t - 41.55) / 0.6); }
  u.headP.rotation.set(hx, hy, hz); face(giant, ex);
  giant.updateMatrixWorld(true);
  { const hp = new THREE.Vector3(); u.headP.getWorldPosition(hp); state.ghead.copy(hp); }
  // left arm: rests on the table, pushes the plate at 36
  const push = t > 36.0 && t < 37.4 ? Math.sin(Math.PI * clamp((t - 36.0) / 1.3)) : 0;
  const ld = V(0.1, -0.75 + 0.55 * push, 0.7 + 0.5 * push).applyQuaternion(giant.quaternion);
  if (t >= 37.36 && t < 41.55) ld.copy(V(0.6, -0.55, 0.6).applyQuaternion(giant.quaternion));
  aimArm(u.arms[0], ld);
  // right arm + fork
  const tip = tipAt(t).add(t >= 34.4 ? off : V()); state.tip.copy(tip);
  if (t >= CRUNCH_T && !TIP_CR) TIP_CR = tipAt(CRUNCH_T);
  const S = new THREE.Vector3(); u.arms[1].getWorldPosition(S);
  const dir = tip.clone().sub(S); const dl = dir.length(); dir.normalize();
  aimArm(u.arms[1], dir);
  const hand = S.clone().addScaledVector(dir, 80);
  forkG.position.copy(tip); forkG.quaternion.setFromUnitVectors(_up, dir);
  const L = Math.max(30, dl - 80);
  forkHandle.scale.set(1, L - 26, 1); forkHandle.position.set(0, 26 + (L - 26) / 2, 0);
}

function animFX(t) {
  // smoke puffs from the shoes while sliding
  for (let i = 0; i < 60; i++) {
    const ts = 5.3 + i * 0.045; const dt = t - ts;
    if (dt < 0 || dt > 0.9 || ts > 8.0) { _m.compose(_p.set(0, -50, 0), _q.identity(), _s.set(0, 0, 0)); smoke.setMatrixAt(i, _m); continue; }
    const v = (ts - 5.2) / 2.8; const y = 37 * (1 - v * v); const base = mtSurf(y).addScaledVector(f, -3.0); base.y = y + 0.6;
    const sc = (0.6 + dt * 3.0) * (1 - dt / 0.9);
    _p.copy(base).add(V(Math.sin(i * 7) * 0.8, dt * 2.5, Math.cos(i * 5) * 0.8));
    _m.compose(_p, _q.identity(), _s.set(sc, sc, sc)); smoke.setMatrixAt(i, _m);
  }
  smoke.instanceMatrix.needsUpdate = true;
  // crunch debris
  for (let i = 0; i < 40; i++) {
    const dt = t - CRUNCH_T; const v = debV[i];
    if (dt < 0 || dt > 2.5) { _m.compose(_p.set(0, -50, 0), _q.identity(), _s.set(0, 0, 0)); debris.setMatrixAt(i, _m); continue; }
    _p.copy(TIP_CR || V()).add(V(v.x * dt, v.y * dt - 0.5 * G * dt * dt, v.z * dt));
    if (_p.y < 0.15) _p.y = 0.15;
    _e.set(t * 5 + i, t * 3, i); _q.setFromEuler(_e); _m.compose(_p, _q, _s.set(1.3, 1.3, 1.3)); debris.setMatrixAt(i, _m);
  }
  debris.instanceMatrix.needsUpdate = true;
  // confetti
  for (let i = 0; i < 160; i++) {
    const c = CONF[i]; const dt = t - 38.67;
    if (dt < 0) { _m.compose(_p.set(0, -50, 0), _q.identity(), _s.set(0, 0, 0)); confetti.setMatrixAt(i, _m); continue; }
    _p.copy(E).add(V(c.p.x + Math.sin(t * 2 + c.ph) * 0.8, Math.max(0.1, c.p.y - c.s * dt), c.p.z));
    _e.set(t * 6 + c.ph, t * 4, c.ph); _q.setFromEuler(_e); _m.compose(_p, _q, _s.set(2.2, 2.2, 2.2)); confetti.setMatrixAt(i, _m);
  }
  confetti.instanceMatrix.needsUpdate = true;
  // letters pop in
  LETTERS.forEach((m, i) => { const dt = t - LET_T[i]; m.visible = dt >= 0; const s = dt < 0 ? 0.01 : 0.2 + 0.8 * elastic(dt / 0.35); m.scale.set(s, s, 1); });
  clouds.forEach((c, i) => { c.position.x = c.userData.base.x + Math.sin(t * 0.05 + i) * 6; });
  BIGCLOUD.rotation.y = t * 0.03;
}
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xfff4fa, emissiveIntensity: 0.3 });
function cloudCluster(c, r, n, spread, seed) {
  const g = new THREE.Group(); const rr = rng(seed);
  for (let k = 0; k < n; k++) { const s = r * (0.5 + rr() * 0.6); const m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), cloudMat); const a = rr() * 6.28, d = rr() * spread; m.position.set(Math.cos(a) * d, (rr() - 0.3) * r * 0.5, Math.sin(a) * d); m.scale.y = 0.7; g.add(m); }
  g.position.copy(c); scene.add(g); return g;
}
const BIGCLOUD = cloudCluster(V(0, 54, 0), 11, 26, 22, 99);

// ---------- shots ----------
const S = [];
const shot = (t0, t1, fn, fov = 55) => S.push({ t0, t1, fn, fov });
const P = (a, b, u) => a.clone().lerp(b, ease(u));
const M = () => state.milo.clone();
const MF = (fwd, side, y) => { const yw = milo.rotation.y; const fw = V(Math.sin(yw), 0, Math.cos(yw)), sd = V(Math.cos(yw), 0, -Math.sin(yw)); return M().addScaledVector(fw, fwd).addScaledVector(sd, side).add(V(0, y, 0)); };
const GH = (fwd, side, y) => state.ghead.clone().addScaledVector(f, fwd).addScaledVector(RR, side).add(V(0, y, 0));
const TP = (a, b, y) => state.tip.clone().addScaledVector(f, a).addScaledVector(RR, b).add(V(0, y, 0));
// hook: behind Milo on the peak, the fork is already coming
shot(0, 0.9, u => [P(PEAK.clone().add(F(9, 3, 3.0)), PEAK.clone().add(F(7, 2.4, 3.2)), u), state.ghead.clone().lerp(state.tip, 0.72)], 76);
shot(0.9, 2.0, u => [P(F(200, 170, 120), F(185, 150, 105), u), F(-40, 0, 60)], 55);                                   // we're all breakfast
shot(2.0, 2.86, u => [TP(55, 38, 4).lerp(TP(48, 33, 2), ease(u)), TP(0, 0, 12)], 50);                              // the giant's fork
shot(2.86, 3.6, u => [GH(175, 20, -14 - 5 * u), GH(0, 0, 16)], 45);                                                  // is coming down
shot(3.6, 4.4, u => [P(MF(5.5, 0.8, 4.6), MF(4.6, 0.6, 4.6), u), MF(0, 0, 4.9)], 50);                               // RIGHT NOW
shot(4.4, 5.2, u => [PEAK.clone().add(F(-6, 14, 4)), M().add(V(0, 3, 0))], 55);                                       // RUN
shot(5.2, 6.0, u => [mtSurf(4).addScaledVector(f, -8).addScaledVector(RR, 3).setY(8), M().add(V(0, 2, 0))], 50);     // slid down
shot(6.0, 6.7, u => [F(30, 34, 22), F(52, 0, 18)], 60);                                                               // pancake mountain
shot(6.7, 7.5, u => [M().addScaledVector(RR, 9).addScaledVector(f, -5).add(V(0, 2.5, 0)), M().add(V(0, 1.5, 0))], 55); // shoes smoking
shot(7.5, 8.25, u => [M().addScaledVector(RR, -11).addScaledVector(f, -6).add(V(0, 4, 0)), M().add(V(0, 2, 0))], 55); // shoes smoked
shot(8.25, 9.1, u => [P(F(18, 40, 18), F(16, 38, 16), u), F(54, 0, 28)], 62);                                       // CRUNCH
shot(9.1, 10.0, u => [F(36, 8, 2), state.tip.clone().add(V(0, -4, 0))], 70);                                         // took HALF
shot(10.0, 10.825, u => [P(F(26, -30, 26), F(24, -28, 30), u), F(48, 0, 10)], 60);                                 // the mountain
shot(10.825, 11.6, u => [M().addScaledVector(f, -7).addScaledVector(RR, 2).add(V(0, 5, 0)), M().add(V(0, 3, 0))], 55);               // he sprinted
shot(11.6, 12.45, u => [M().addScaledVector(RR, 9).addScaledVector(f, -3).add(V(0, 3.5, 0)), M().add(V(0, 3, 0))], 55); // into town
shot(12.45, 13.65, u => [P(MF(6, -1.5, 2.6), MF(5, -1.2, 2.8), u), MF(0, 0, 4.4)], 55);                             // WE'RE BREAKFAST
shot(13.65, 14.6, u => [MF(-8, 4, 6), F(12, -12, 3)], 55);                                                      // GET OUT
shot(14.6, 15.4, u => [P(F(22, -14, 6), F(21, -12, 6), u), F(14, -10, 4)], 55);                                      // nobody even looked up
shot(15.4, 16.0, u => { const k = KIDS[0], fw = V(Math.sin(k.rotation.y), 0, Math.cos(k.rotation.y)); return [KID_P[0].clone().addScaledVector(fw, 5).add(V(0, 3.2, 0)), KID_P[0].clone().add(V(0, 4.0, 0))]; }, 55); // kid catches in mouth
shot(16.0, 16.9, u => [P(neighbors[2].position.clone().add(F(5, 3, 6)), neighbors[2].position.clone().add(F(4.4, 2.6, 6)), u), neighbors[2].position.clone().add(V(0, 5.5, 0))], 50); // busy
shot(16.9, 17.8, u => [P(F(-8, 26, 14), F(-6, 22, 12), u), F(10, -4, 4)], 60);                                       // catching pancakes
shot(17.8, 18.6, u => [P(F(40, -30, 30), F(38, -27, 34), u), state.tip.clone().add(V(0, -10, 0))], 60);                                                         // then the fork came back
shot(18.6, 19.34, u => [GH(140, -25, -60), GH(0, 0, 10)], 50);                                                        // came back
shot(19.34, 20.2, u => [state.tip.clone().add(V(0, 14, 0)).addScaledVector(GDIR, 6), E.clone().lerp(V(0, 0, 0), 0.4)], 70); // aiming (fork POV)
shot(20.2, 21.07, u => [P(F(19, -20, 4), F(18, -18, 4.5), u), F(12, -10, 6)], 55);                                    // town square - they look up
shot(21.07, 21.65, u => [MF(5, 0.6, 4.6), MF(0, 0, 4.8)], 48);                                                        // think
shot(21.65, 22.27, u => [P(MF(4, -1.2, 5.6), MF(3.2, -1.0, 5.4), u), MF(0, 0, 4.9)], 48);                           // THINK
shot(22.27, 23.06, u => [MF(-6, 3, 6.5), BOT.clone().add(V(0, 1.5, 0))], 50);                                     // then he saw it
shot(23.06, 24.06, u => [P(BOT.clone().addScaledVector(RR, 5).addScaledVector(f, -4).add(V(0, 1.4, 0)), BOT.clone().addScaledVector(RR, 3.5).addScaledVector(f, -3).add(V(0, 1.6, 0)), u), BOT.clone().add(V(0, 1.8, 0))], 55); // syrup bottle
shot(24.06, 24.9, u => [MF(4.2, 1.5, 1.2), MF(0, 0, 6)], 62);                                                          // if the giant
shot(24.9, 25.67, u => [P(MF(6.5, -0.6, 5.2), MF(5.8, -0.5, 5.2), u), MF(0, 0, 5.6)], 50);                            // can READ
shot(25.67, 26.5, u => [M().addScaledVector(RR, 0).add(F(4, -6, 4)), M().add(V(0, 3, 0))], 55);                       // milo ran across
shot(26.5, 27.65, u => [M().add(F(-7, 3, 3.5)), M().add(V(0, 3, 0))], 55);                                             // pouring syrup
shot(27.65, 28.45, u => [S0.clone().addScaledVector(RR, -5).addScaledVector(GDIR, 3).add(V(0, 2.2, 0)), M().add(V(0, 2.5, 0))], 55); // LEFT
shot(28.45, 29.0, u => [ROW_C.clone().add(V(0, 26, 0)).addScaledVector(GDIR, 2), ROW_C.clone().addScaledVector(f, 0.5)], 70); // RIGHT (top-down)
shot(29.0, 29.4, u => [M().addScaledVector(GDIR, 6).addScaledVector(RR, 2).add(V(0, 2.4, 0)), M().add(V(0, 2.6, 0))], 55); // DOWN
shot(29.4, 29.935, u => [E.clone().addScaledVector(RR, 6).addScaledVector(GDIR, 4).add(V(0, 1.2, 0)), M().add(V(0, 3, 0))], 60); // ACROSS
shot(29.935, 30.7, u => [P(GH(36, 0, 6), GH(42, 0, 2), u), ROW_C.clone().addScaledVector(f, 1)], 22);                   // four giant sticky letters (giant POV)
shot(30.7, 31.48, u => [GH(170, -30, -20), GH(0, 0, 30)], 48);                                                          // giant reads
shot(31.48, 32.0, u => [E.clone().addScaledVector(f, 3.5).addScaledVector(RR, 1.5).add(V(0, 0.8, 0)), E.clone().add(V(0, 7, 0)).addScaledVector(GDIR, 3)], 70); // STOP!
shot(32.0, 32.94, u => [P(E.clone().addScaledVector(RR, 9).add(V(0, 5.0, 0)), E.clone().addScaledVector(RR, 8).add(V(0, 5.3, 0)), u), E.clone().add(V(0, 5.8, 0))], 50); // fork froze
shot(32.94, 33.6, u => [MF(4.5, -2.8, 2.2), MF(0, 0, 6.6)], 60); // one inch
shot(33.6, 34.36, u => [MF(4.5, 2.5, 2.5), MF(0, 0, 6.4)], 60);                                                       // above his head
shot(34.36, 35.34, u => [P(GH(190, 15, -5), GH(175, 12, -3), u), GH(0, 0, 30)], 45);                                       // my breakfast...
shot(35.34, 36.02, u => [GH(210, -60, -40), GH(0, 0, 20)], 55);                                                       // can WRITE
shot(36.02, 36.7, u => [F(60, 200, 90), F(-110, 0, 30).add(state.off)], 60);                                         // pushed
shot(36.7, 37.36, u => [P(F(120, 260, 200), F(130, 280, 220), u), F(-60, 0, 30)], 55);                               // the plate away
shot(37.36, 38.0, u => [GH(200, 30, -10), GH(0, 0, 25)], 45);                                                         // not hungry
shot(38.0, 38.67, u => [P(GH(260, -90, -60), GH(270, -95, -65), u), GH(0, 0, 0)], 55);                              // anymore
shot(38.67, 39.5, u => [P(E.clone().addScaledVector(f, 12).addScaledVector(RR, -6).add(V(0, 4, 0)), E.clone().addScaledVector(f, 11).addScaledVector(RR, -5.5).add(V(0, 4.5, 0)), u), E.clone().add(V(0, 3.5, 0))], 55); // milo saved
shot(39.5, 40.43, u => [P(F(40, 10, 30), F(36, 6, 34), u), F(0, 0, 0)], 60);                                         // pancake town
shot(40.43, 41.555, u => { const k = ease(u); return [F(30, -40, 60).lerp(F(10, -120, 200), k), F(0, 0, 0).lerp(WAF.clone().add(state.off), k)]; }, 60); // next door
shot(41.555, 42.15, u => [P(WAF.clone().add(state.off).add(F(90, 40, 70)), WAF.clone().add(state.off).add(F(80, 35, 60)), u), WAF.clone().add(state.off).add(V(0, 4, 0))], 55); // WAFFLE town
shot(42.15, 44.61, u => [GH(120, -230, 60), GH(0, 0, 30)], 50);                                                      // giant looks over, hungry

// ---------- captions ----------
const CAPS = [];
function line(t0, dur, text, opts = {}) {
  const words = text.split(' '); const wts = words.map(w => w.replace(/[^A-Za-z]/g, '').length + 1.5); const tot = wts.reduce((a, b) => a + b);
  let acc = t0; words.forEach((w, i) => { const d = wts[i] / tot * dur; CAPS.push({ t0: acc, t1: acc + d, w, ...opts }); acc += d; });
  CAPS[CAPS.length - 1].t1 += opts.hold ?? 0.25;
}
const VO = [];
const VOW = {"n1a": [0.031, 0.185, 0.4, 0.615], "n1b": [0.031, 0.338, 0.646, 1.046], "n2a": [0.031, 0.185, 0.277, 0.677, 0.769], "n2b": [0.031, 0.154, 0.462, 0.646, 0.892, 1.415], "m1": [0.031, 0.677], "n3a": [0.031, 0.348, 0.625, 0.779, 1.241, 1.395], "n3b": [0.031, 0.277, 0.554, 0.708, 1.077, 1.477], "n4a": [0.031, 0.769], "n4b": [0.031, 0.215, 0.462, 0.646, 0.892, 1.046, 1.631], "n5": [0.031, 0.154, 0.554, 0.769, 0.954, 1.538], "m2a": [0.031, 0.277, 0.954], "m2b": [0.031, 0.431, 0.615, 0.862], "n6a": [0.031, 0.11, 0.479, 0.664, 0.91, 1.341], "n6b": [0.031, 0.154, 0.277, 0.462, 0.677, 1.015, 1.662], "n7a": [0.031, 0.277, 0.462, 0.831, 1.077, 1.446], "n7b": [0.031, 0.4, 0.554, 0.646, 0.8, 0.954, 1.477], "m3": [0.031, 0.16, 0.622, 1.052], "n8a": [0.031, 0.113, 0.236, 0.421, 0.728], "n8b": [0.031, 0.185, 0.462, 0.923], "m4": [0.031, 0.123, 0.277, 0.585, 0.831, 1.569], "n9a": [0.031, 0.369, 0.554, 0.831, 0.923, 1.169], "n9b": [0.031, 0.4, 0.892], "n10a": [0.031, 0.338], "n10b": [0.031, 0.308], "n10c": [0.031, 0.246], "n10d": [0.031, 0.492], "n11": [0.031, 0.4, 0.769, 1.077, 1.385], "m5": [0.031, 0.462], "n12a": [0.031, 0.164, 0.472, 0.779], "n12b": [0.031, 0.277, 0.462, 0.708, 0.892, 1.231], "g1a": [0.031, 0.118, 0.857], "g1b": [0.031, 0.185, 0.554], "n13": [0.031, 0.113, 0.421, 0.667, 0.728, 0.913, 1.221], "g2": [0.031, 0.215, 0.4, 0.769, 1.2], "n14": [0.031, 0.462, 0.831, 1.262, 1.631], "n15a": [0.031, 0.113, 0.298, 0.482, 1.036], "n15b": [0.031, 0.277, 0.646, 1.2]};
const TL = {"n1a": 0.135, "n1b": 0.867, "n2a": 2.009, "n2b": 2.864, "m1": 4.396, "n3a": 5.196, "n3b": 6.678, "n4a": 8.246, "n4b": 9.102, "n5": 10.825, "m2a": 12.458, "m2b": 13.65, "n6a": 14.617, "n6b": 16.035, "n7a": 17.811, "n7b": 19.339, "m3": 21.069, "n8a": 22.272, "n8b": 23.058, "m4": 24.06, "n9a": 25.669, "n9b": 26.924, "n10a": 27.969, "n10b": 28.432, "n10c": 28.918, "n10d": 29.357, "n11": 29.935, "m5": 31.477, "n12a": 32.019, "n12b": 32.941, "g1a": 34.36, "g1b": 35.34, "n13": 36.017, "g2": 37.362, "n14": 38.672, "n15a": 40.432, "n15b": 41.555};
const say = (id, text, opts = {}) => {
  const t0 = TL[id];
  VO.push({ id, t: t0 });
  const ws = text.split(' '), st = VOW[id];
  if (!st || st.length !== ws.length + 1) { console.error('word count mismatch ' + id); line(t0, 1, text, opts); return; }
  ws.forEach((w, i) => CAPS.push({ t0: t0 + st[i], t1: t0 + (i + 1 < ws.length ? st[i + 1] : st[i + 1] + (opts.hold ?? 0.1)), w, ...opts }));
};
const MI = { milo: 1 };
say('n1a', 'IN THIS TOWN,'); say('n1b', "WE'RE ALL BREAKFAST!"); say('n2a', "AND THE GIANT'S FORK"); say('n2b', 'IS COMING DOWN RIGHT NOW!');
say('m1', 'RUN!', MI); say('n3a', 'MILO SLID DOWN PANCAKE MOUNTAIN'); say('n3b', 'SO FAST HIS SHOES SMOKED!');
say('n4a', 'CRUNCH!'); say('n4b', 'THE FORK TOOK HALF THE MOUNTAIN!'); say('n5', 'HE SPRINTED INTO TOWN SCREAMING.');
say('m2a', "WE'RE BREAKFAST!", MI); say('m2b', 'EVERYBODY, GET OUT!', MI);
say('n6a', 'BUT NOBODY EVEN LOOKED UP.'); say('n6b', 'THEY WERE TOO BUSY CATCHING PANCAKES.');
say('n7a', 'THEN THE FORK CAME BACK.'); say('n7b', 'AIMING RIGHT AT THE TOWN SQUARE!');
say('m3', 'THINK, MILO, THINK!', MI); say('n8a', 'THEN HE SAW IT.'); say('n8b', 'THE SYRUP BOTTLE!');
say('m4', 'IF THE GIANT CAN READ...', MI); say('n9a', 'MILO RAN ACROSS THE SQUARE'); say('n9b', 'POURING SYRUP.');
say('n10a', 'LEFT!'); say('n10b', 'RIGHT!'); say('n10c', 'DOWN!'); say('n10d', 'ACROSS!');
say('n11', 'FOUR GIANT STICKY LETTERS.'); say('m5', 'STOP!', MI); say('n12a', 'THE FORK FROZE'); say('n12b', 'ONE INCH ABOVE HIS HEAD.');
say('g1a', 'MY BREAKFAST...'); say('g1b', 'CAN WRITE?'); say('n13', 'THE GIANT PUSHED THE PLATE AWAY.'); say('g2', "I'M NOT HUNGRY ANYMORE.");
say('n14', 'MILO SAVED PANCAKE TOWN!'); say('n15a', 'BUT RIGHT NEXT DOOR...'); say('n15b', 'IS WAFFLE TOWN!', { hold: 0.5 });
CAPS.push({ t0: 5.6, t1: 6.3, w: 'ZOOM!', sfx: 1 });
CAPS.push({ t0: EAT_T, t1: EAT_T + 0.7, w: 'CHOMP!', sfx: 1 });
CAPS.push({ t0: 32.0, t1: 32.9, w: 'FREEZE!', sfx: 1 });
const END_T = 42.8;
function setCaption(t) {
  const c = t < END_T ? CAPS.filter(c => t >= c.t0 && t < c.t1 && !c.sfx).sort((x, y) => y.t0 - x.t0)[0] : null;
  const s2 = t < END_T ? CAPS.filter(c => t >= c.t0 && t < c.t1 && c.sfx)[0] : null;
  for (const [el, c2] of [[capEl, c], [sfxEl, s2]]) {
    if (!c2) { el.textContent = ''; continue; }
    el.textContent = c2.w;
    const dt = t - c2.t0; const s = 0.4 + 0.6 * elastic(dt / 0.35); const idx = CAPS.indexOf(c2);
    const rot = c2.sfx ? (idx % 2 ? -7 : 6) : (idx % 2 ? -3 : 3);
    el.style.transform = `scale(${s}) rotate(${rot}deg) translateY(${-Math.sin(clamp(dt / 0.25) * Math.PI) * 30}px)`;
    el.style.color = c2.milo ? '#FFFFFF' : '#FFE419';
    el.style.fontSize = c2.w.length > 8 ? '140px' : '170px';
    el.style.top = c2.sfx ? '330px' : '1180px';
  }
}
const sfxEl = document.createElement('div'); wrap.appendChild(sfxEl);
{ const cs = getComputedStyle(capEl); for (const k of ['position', 'left', 'right', 'top', 'textAlign', 'fontFamily', 'fontSize', 'lineHeight', 'color', 'webkitTextStroke', 'paintOrder', 'textShadow', 'letterSpacing', 'transformOrigin']) sfxEl.style[k] = cs[k]; }
const endEl = document.createElement('div');
endEl.style.cssText = 'position:absolute;inset:0;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;font-family:Lucky;text-align:center';
endEl.innerHTML = '<div id="e1" style="font-size:150px;line-height:1.05;color:#FFE419;-webkit-text-stroke:14px #111;paint-order:stroke fill">THE END...?</div><div id="e2" style="margin-top:70px;font-size:84px;line-height:1.1;color:#fff;-webkit-text-stroke:10px #111;paint-order:stroke fill">FOLLOW FOR A<br>NEW STORY<br>EVERY DAY!</div>';
wrap.appendChild(endEl);

// ---------- render ----------
window.renderAt = (t) => {
  animGiant(t); setPancakes(t); animNeighbors(t); animMilo(t); animFX(t);
  const sh = S.find(s => t >= s.t0 && t < s.t1) || S[S.length - 1];
  const u = (t - sh.t0) / (sh.t1 - sh.t0);
  const [pos, tgt] = sh.fn(u);
  const lt = t - sh.t0;
  const bounce = Math.exp(-lt * 7) * Math.cos(lt * 16);
  camera.fov = sh.fov * (1 + (sh.t0 > 0 ? 0.12 : 0) * bounce);
  camera.position.copy(pos);
  // gentle handheld drift on every shot + impacts
  camera.position.x += Math.sin(t * 1.7) * 0.12; camera.position.y += Math.sin(t * 2.3) * 0.1;
  let shake = 0;
  for (const e of EVENTS) { if (e.type === 'boom') { const d = t - e.t; if (d >= 0 && d < 0.7) shake += (0.7 - d) * 2.0; } if (e.type === 'thud') { const d = t - e.t; if (d >= 0 && d < 0.4) shake += (0.4 - d) * 0.8; } }
  const sc = Math.max(0.3, pos.distanceTo(tgt) / 20);
  camera.position.x += Math.sin(t * 90) * shake * 0.3 * sc; camera.position.y += Math.cos(t * 77) * shake * 0.3 * sc;
  camera.updateProjectionMatrix();
  camera.lookAt(tgt);
  flashEl.style.opacity = lt < 0.08 && sh.t0 > 0 ? (0.3 * (1 - lt / 0.08)).toFixed(3) : 0;
  if (t >= CRUNCH_T && t < CRUNCH_T + 0.15) flashEl.style.opacity = (0.85 * (1 - (t - CRUNCH_T) / 0.15)).toFixed(3);
  setCaption(t);
  endEl.style.display = t >= END_T ? 'flex' : 'none';
  if (t >= END_T) {
    const dt = t - END_T;
    document.getElementById('e1').style.transform = `scale(${0.3 + 0.7 * elastic(dt / 0.5)})`;
    const e2 = document.getElementById('e2'); e2.style.opacity = dt > 0.45 ? 1 : 0; e2.style.transform = `scale(${0.3 + 0.7 * elastic((dt - 0.45) / 0.4)}) rotate(-4deg)`;
  }
  renderer.render(scene, camera);
};
EVENTS.push({ t: CRUNCH_T, type: 'boom' }, { t: 8.0, type: 'thud' }, { t: 32.0, type: 'thud' }, { t: EAT_T, type: 'chomp' });
LET_T.forEach(t => EVENTS.push({ t, type: 'splat' }));
window.EVENTS = EVENTS; window.VO = VO;
window.SHOTS = S.map(s => s.t0);
window.SPLATS = pancakes.filter(p => p.kind === 'ground').map(p => ({ t: p.tl, x: p.to.x, z: p.to.z, room: false }));
window.__signTex.needsUpdate = true;
window.DUR = DUR;
window.READY = true;

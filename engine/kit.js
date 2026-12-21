// engine/kit.js — the "reference look" kit (owner's reference Roblox "In this town" storytime, 2026-12-19).
// Classic R6 Roblox proportions, realistic-but-soft lighting, textured clothes/hair, lap-siding suburbs,
// classrooms, thin-line classic faces, white lowercase captions.
// Usage in an episode scene.js:
//   import * as K from '/engine/kit.js';
//   const { renderer, scene, camera, sun } = K.setup(document.getElementById('wrap'));
//   const kid = K.makeR6({ shirt: { type: 'polo', color: '#1d1d1f' }, hair: { type: 'curly', color: '#4a2c1c' } });
//   K.face(kid, 'sad');  // pose helpers: body at y=2, legs/arms/headP pivots (same API as ep01-ep03 avatars)
//   K.styleCaption(document.getElementById('cap'));   // white lowercase Montserrat captions
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const W = 1080, H = 1920;
// ---------- utils ----------
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
export const elastic = u => { u = clamp(u); return u === 0 ? 0 : u === 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI / 3)) + 1; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mats = {};
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }); return mats[k]; }
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function mesh(geo, m, shadow = true) { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; return o; }
export function rbox(w, h, d, color, r = 0.08) { return mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), (typeof color === 'object' && !(color instanceof THREE.Color)) ? color : mat(color)); }
export function box(w, h, d, m) { return mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'object' ? m : mat(m)); }
const noise = (g, w, h, base, amt, n, seed = 1, sz = 2) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed); for (let i = 0; i < n; i++) { const v = (r() - 0.5) * amt; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(r() * w, r() * h, sz, sz); } };

// ---------- renderer / look ----------
export function setup(wrap, o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.05;
  wrap.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.skyTop || '#5fa8e8'); gr.addColorStop(0.6, o.skyMid || '#a9d2f2'); gr.addColorStop(1, o.skyLow || '#e6f0f5'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(o.fog || 0xd6e6f0, 120, 420);
  const hemi = new THREE.HemisphereLight(0xe8f1fa, 0x6e6a5c, 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 3000);
  return { renderer, scene, camera, sun, hemi };
}
// call every frame after the camera is placed: keeps the shadow box on what we look at
export function aimSun(sun, tgt, dir = V(28, 55, 32)) { sun.position.copy(tgt).add(dir); sun.target.position.copy(tgt); sun.target.updateMatrixWorld(); }

// ---------- captions (owner, 2026-12-19: white text, thick black outline, cartoonish rounded font, smaller) ----------
// To switch font: drop the .woff2/.ttf in /fonts (or node_modules) and change CAPTION_FONT_URL (+ weight).
export const CAPTION_FONT_URL = '/node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2';
export const CAPTION_FONT = `@font-face{font-family:CapFont;font-weight:700;src:url('${CAPTION_FONT_URL}');}`;
export async function styleCaption(el) {
  const st = document.createElement('style'); st.textContent = CAPTION_FONT; document.head.appendChild(st);
  await document.fonts.load('700 100px CapFont');
  Object.assign(el.style, { fontFamily: 'CapFont, sans-serif', fontWeight: '700', fontSize: '118px', color: '#ffffff', top: '1040px',
    webkitTextStroke: '22px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,.85)', letterSpacing: '1px', textTransform: 'lowercase', lineHeight: '1' });
}
// per-frame: tiny pop-in only (reference captions barely move)
export function popCaption(el, word, dt) { el.textContent = word || ''; const s = 0.86 + 0.14 * easeOut(dt / 0.09); el.style.transform = `scale(${s})`; }

// ---------- faces (classic thin-line Roblox decals) ----------
function faceTex(expr) {
  return canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 6;
    const dots = (y = 104, rx = 7, ry = 15) => { for (const x of [96, 160]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); } };
    const arc = (cx, cy, r, a0, a1, lw = 6) => { g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
    const line = (pts, lw = 6) => { g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const blush = () => { g.fillStyle = 'rgba(240,120,130,.45)'; for (const x of [76, 180]) { g.beginPath(); g.ellipse(x, 146, 16, 8, 0, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c'; };
    switch (expr) {
      case 'smile': dots(); arc(128, 138, 34, 0.2 * Math.PI, 0.8 * Math.PI); break;
      case 'neutral': dots(); line([[108, 168], [148, 168]]); break;
      case 'happy': for (const x of [96, 160]) line([[x - 14, 110], [x, 94], [x + 14, 110]], 7); blush(); arc(128, 140, 30, 0.15 * Math.PI, 0.85 * Math.PI); break;
      case 'laugh': for (const x of [96, 160]) line([[x - 14, 110], [x, 94], [x + 14, 110]], 7); blush(); g.beginPath(); g.moveTo(96, 150); g.quadraticCurveTo(128, 214, 160, 150); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(104, 150, 48, 9); break;
      case 'sad': dots(110, 7, 13); line([[80, 82], [110, 74]]); line([[176, 82], [146, 74]]); arc(128, 196, 28, 1.2 * Math.PI, 1.8 * Math.PI); break;
      case 'worried': dots(110, 7, 13); line([[80, 86], [110, 72]]); line([[176, 86], [146, 72]]); line([[104, 172], [116, 164], [128, 172], [140, 164], [152, 172]], 5); break;
      case 'cry': dots(108, 7, 13); line([[80, 84], [110, 74]]); line([[176, 84], [146, 74]]); arc(128, 196, 28, 1.2 * Math.PI, 1.8 * Math.PI); g.fillStyle = '#7cc7ff'; for (const x of [90, 166]) { g.beginPath(); g.ellipse(x, 140, 6, 14, 0, 0, 7); g.fill(); } break;
      case 'shock': for (const x of [96, 160]) { g.lineWidth = 6; g.beginPath(); g.arc(x, 104, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(x, 106, 5, 0, 7); g.fill(); } g.beginPath(); g.ellipse(128, 170, 13, 17, 0, 0, 7); g.fill(); break;
      case 'angry': dots(110, 7, 12); line([[78, 74], [114, 92]], 8); line([[178, 74], [142, 92]], 8); arc(128, 192, 26, 1.25 * Math.PI, 1.75 * Math.PI); break;
      case 'smug': dots(108, 7, 12); line([[80, 86], [112, 86]]); line([[146, 76], [178, 70]]); line([[106, 166], [140, 166], [158, 154]]); break;
      case 'sleepy': line([[84, 108], [108, 108]]); line([[148, 108], [172, 108]]); g.beginPath(); g.ellipse(128, 166, 8, 10, 0, 0, 7); g.fill(); break;
      case 'man': // classic wrinkled "man" face: brows, small eyes, cheek folds, smile
        line([[80, 84], [110, 80]], 5); line([[146, 80], [176, 84]], 5); dots(104, 5, 8);
        line([[88, 126], [82, 160]], 3); line([[168, 126], [174, 160]], 3); line([[122, 112], [118, 140], [132, 142]], 3);
        arc(128, 142, 34, 0.25 * Math.PI, 0.75 * Math.PI, 5); line([[100, 196], [156, 196]], 3); break;
      case 'blush': // embarrassed: squeezed >< eyes, big blush, wobbly mouth (ep05)
        line([[78, 90], [106, 104], [78, 118]], 7); line([[178, 90], [150, 104], [178, 118]], 7);
        g.fillStyle = 'rgba(232,70,95,.75)'; for (const x of [70, 186]) { g.beginPath(); g.ellipse(x, 146, 24, 13, 0, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c';
        line([[100, 172], [112, 162], [124, 172], [136, 162], [148, 172], [158, 164]], 6); break;
      case 'grin': dots(); g.beginPath(); g.moveTo(92, 148); g.quadraticCurveTo(128, 196, 164, 148); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, 150, 56, 10); break;
      default: dots(); arc(128, 138, 34, 0.2 * Math.PI, 0.8 * Math.PI);
    }
  });
}
export const FACES = {};
for (const e of ['smile', 'neutral', 'happy', 'laugh', 'sad', 'worried', 'cry', 'shock', 'angry', 'smug', 'sleepy', 'man', 'grin', 'blush'])
  FACES[e] = new THREE.MeshBasicMaterial({ map: faceTex(e), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
export function face(a, e) { a.userData.face.material = FACES[e] || FACES.smile; }

// ---------- clothes (canvas textures on the R6 torso front/back) ----------
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function shirtTex(s, back = false) {
  return canvasTex(256, 256, (g, w, h) => {
    const c = s.color || '#2b2b2b', c2 = s.color2 || '#ffffff';
    noise(g, w, h, c, 0.08, 900, 7);
    switch (s.type) {
      case 'plaid': {
        g.globalAlpha = 0.55; g.fillStyle = c2; for (let x = 0; x < w; x += 64) { g.fillRect(x, 0, 18, h); g.fillRect(0, x, w, 18); }
        g.globalAlpha = 0.35; g.fillStyle = '#111'; for (let x = 32; x < w; x += 64) { g.fillRect(x, 0, 6, h); g.fillRect(0, x, w, 6); } g.globalAlpha = 1;
        if (!back) { g.fillStyle = shade(c, 0.7); g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 46); g.lineTo(172, 0); g.fill(); g.fillStyle = '#ddd'; for (let y = 60; y < 250; y += 46) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); } }
        break; }
      case 'stripe': g.fillStyle = c2; for (let y = 18; y < h; y += 40) g.fillRect(0, y, w, 16); break;
      case 'hoodie':
        g.fillStyle = shade(c, 0.78); g.beginPath(); g.ellipse(128, 0, 96, 42, 0, 0, 7); g.fill();
        if (!back) { g.strokeStyle = '#f2f2f2'; g.lineWidth = 5; g.beginPath(); g.moveTo(108, 30); g.lineTo(104, 110); g.moveTo(148, 30); g.lineTo(152, 110); g.stroke(); g.fillStyle = shade(c, 0.85); g.fillRect(64, 168, 128, 70); g.strokeStyle = shade(c, 0.6); g.lineWidth = 3; g.strokeRect(64, 168, 128, 70); }
        if (s.text && !back) { g.fillStyle = c2; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillText(s.text, 128, 140); }
        break;
      case 'blazer':
        if (!back) { g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 150); g.lineTo(172, 0); g.fill(); g.fillStyle = s.tie || '#1f2a44'; g.beginPath(); g.moveTo(120, 14); g.lineTo(136, 14); g.lineTo(140, 120); g.lineTo(128, 140); g.lineTo(116, 120); g.fill(); g.strokeStyle = shade(c, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 150); g.lineTo(172, 0); g.stroke(); g.fillStyle = '#222'; for (const y of [176, 214]) { g.beginPath(); g.arc(128, y, 6, 0, 7); g.fill(); } }
        break;
      case 'tee':
        g.fillStyle = shade(c, 0.75); g.beginPath(); g.ellipse(128, 0, 60, 24, 0, 0, 7); g.fill();
        if (s.text && !back) { g.fillStyle = c2; g.font = '900 46px sans-serif'; g.textAlign = 'center'; g.fillText(s.text, 128, 130); }
        break;
      case 'polo': default:
        g.fillStyle = shade(c, 0.7); g.beginPath(); g.moveTo(70, 0); g.lineTo(112, 34); g.lineTo(128, 10); g.lineTo(144, 34); g.lineTo(186, 0); g.fill();
        if (!back) { g.fillStyle = shade(c, 0.85); g.fillRect(120, 10, 16, 70); g.fillStyle = '#e8e8e8'; for (const y of [30, 52, 72]) { g.beginPath(); g.arc(128, y, 4, 0, 7); g.fill(); }
          if (s.emblem !== false) { g.fillStyle = c2; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(176 + r * Math.cos(a), 70 + r * Math.sin(a)); } g.fill(); } }
    }
    // soft fold shading
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
function sleeveTex(color, skin, long) {
  return canvasTex(64, 128, (g, w, h) => { noise(g, w, h, color, 0.08, 200, 3); if (!long) { g.fillStyle = skin; g.fillRect(0, h * 0.5, w, h * 0.5); } else { g.fillStyle = shade(color, 0.8); g.fillRect(0, h * 0.8, w, h * 0.06); g.fillStyle = skin; g.fillRect(0, h * 0.88, w, h * 0.12); } });
}
function pantsTex(color, jeans) { return canvasTex(64, 128, (g, w, h) => { noise(g, w, h, color, jeans ? 0.16 : 0.07, 600, 9, 1); if (jeans) { g.strokeStyle = 'rgba(255,220,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(6, 0); g.lineTo(6, h); g.stroke(); } }); }
const curlTex = (color) => canvasTex(128, 128, (g, w, h) => { noise(g, w, h, color, 0.25, 0, 1); const r = rng(11); for (let i = 0; i < 260; i++) { g.strokeStyle = r() > 0.5 ? shade(color, 1.45) : shade(color, 0.6); g.lineWidth = 2; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 4, r() * 6, r() * 6 + 3); g.stroke(); } }, [2, 2]);
const strandTex = (color) => canvasTex(128, 128, (g, w, h) => { noise(g, w, h, color, 0.1, 0, 1); const r = rng(5); for (let i = 0; i < 160; i++) { g.strokeStyle = r() > 0.5 ? shade(color, 1.35) : shade(color, 0.65); g.lineWidth = 1.5; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 10, h); g.stroke(); } });

// ---------- hair ----------
function addHair(hp, o, headY) {
  const col = o.color || '#3b2418', type = o.type || 'short';
  const curl = new THREE.MeshStandardMaterial({ color: 0xffffff, map: curlTex(col), roughness: 0.9 });
  const strand = new THREE.MeshStandardMaterial({ color: 0xffffff, map: strandTex(col), roughness: 0.7 });
  const top = headY + 0.62;
  const curls = (n, yMin, seed) => { const r = rng(seed); const g = new THREE.IcosahedronGeometry(0.13, 1); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, el = yMin + r() * (Math.PI / 2 - yMin); const x = Math.cos(el) * Math.sin(a) * 0.6, z = Math.cos(el) * Math.cos(a) * 0.6 - 0.03, y = Math.sin(el) * 0.2; if (z > 0.4 && y < 0.12) continue; const m = mesh(g, curl); m.position.set(x, top - 0.1 + y, z); m.scale.setScalar(0.8 + r() * 0.4); hp.add(m); } };
  switch (type) {
    case 'curly': { const c = rbox(1.3, 0.32, 1.3, curl, 0.14); c.position.set(0, top - 0.02, -0.02); hp.add(c); curls(90, -0.3, 3); break; }
    case 'braid': { const c = rbox(1.3, 0.3, 1.3, curl, 0.14); c.position.set(0, top - 0.02, -0.02); hp.add(c); curls(80, -0.2, 4);
      for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.17 - i * 0.008, 1), curl); b.position.set(0.06 * Math.sin(i * 1.7), headY + 0.2 - i * 0.3, -0.75 - i * 0.03); hp.add(b); } break; }
    case 'long': { const c = rbox(1.36, 0.36, 1.36, strand, 0.16); c.position.set(0, top - 0.06, 0); hp.add(c);
      const bk = rbox(1.38, 1.9, 0.32, strand, 0.12); bk.position.set(0, headY - 0.3, -0.6); hp.add(bk);
      for (const sx of [-1, 1]) { const sd = rbox(0.24, 1.6, 0.9, strand, 0.1); sd.position.set(sx * 0.68, headY - 0.18, -0.12); hp.add(sd); } break; }
    case 'bun': { const c = rbox(1.32, 0.34, 1.32, strand, 0.15); c.position.set(0, top - 0.08, 0); hp.add(c); const b = mesh(new THREE.SphereGeometry(0.36, 14, 10), strand); b.position.set(0, top + 0.18, -0.2); hp.add(b); break; }
    case 'cap': { const cm = mat(o.cap || '#c0392b'); const c = rbox(1.34, 0.4, 1.34, cm, 0.16); c.position.set(0, top - 0.02, 0); hp.add(c); const br = rbox(1.2, 0.08, 0.7, cm, 0.04); br.position.set(0, top - 0.18, 0.86); hp.add(br); const h2 = rbox(1.3, 0.5, 0.4, strand, 0.08); h2.position.set(0, top - 0.5, -0.48); hp.add(h2); break; }
    case 'buzz': { const c = rbox(1.29, 0.26, 1.29, curl, 0.12); c.position.set(0, top + 0.0, 0); hp.add(c); break; } // top must clear the head cap (HY+0.7) or a flat skin disk shows (ep06)
    case 'short': default: { const c = rbox(1.34, 0.36, 1.34, strand, 0.16); c.position.set(0, top - 0.06, -0.01); hp.add(c); const fr = rbox(1.3, 0.26, 0.3, strand, 0.1); fr.position.set(0.1, top - 0.3, 0.56); fr.rotation.z = 0.1; hp.add(fr); const bk = rbox(1.32, 0.6, 0.3, strand, 0.1); bk.position.set(0, headY + 0.1, -0.56); hp.add(bk); }
  }
}

// ---------- R6 avatar ----------
export const SKINS = { light: '#f3d7b6', beige: '#e9c49c', tan: '#c99a6b', brown: '#8d5a3b', dark: '#5c3a24' };
export function makeR6(o = {}) {
  const skin = o.skin || SKINS.light, s = o.shirt || { type: 'polo', color: '#1d1d1f' };
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = 2; root.add(body);
  const side = mat(s.color);
  const torsoM = [side, side, side, side, new THREE.MeshStandardMaterial({ map: shirtTex(s), roughness: 0.85 }), new THREE.MeshStandardMaterial({ map: shirtTex(s, true), roughness: 0.85 })];
  const sleeveM = new THREE.MeshStandardMaterial({ map: sleeveTex(s.color, skin, s.long ?? (s.type !== 'tee' && s.type !== 'polo')), roughness: 0.85 });
  const p = o.pants || { color: '#2c3e63', jeans: true };
  const pantsM = new THREE.MeshStandardMaterial({ map: pantsTex(p.color, p.jeans), roughness: 0.9 });
  const legs = [];
  for (const sx of [-0.5, 0.5]) { const lp = new THREE.Group(); lp.position.set(sx, 0, 0); body.add(lp); const l = rbox(0.99, 2, 1, pantsM, 0.05); l.position.y = -1; lp.add(l); const shoe = rbox(1.02, 0.32, 1.06, mat(o.shoes || '#f2f2f2', { roughness: 0.6 }), 0.06); shoe.position.set(0, -1.84, 0.02); lp.add(shoe); legs.push(lp); }
  const torso = rbox(2, 2, 1, torsoM, 0.05); torso.position.y = 1; body.add(torso);
  const arms = [];
  for (const sx of [-1.5, 1.5]) { const ap = new THREE.Group(); ap.position.set(sx, 1.9, 0); body.add(ap); const a = rbox(0.99, 2, 1, sleeveM, 0.05); a.position.y = -0.9; ap.add(a); arms.push(ap); }
  const headP = new THREE.Group(); headP.position.set(0, 2.0, 0); body.add(headP);
  const HY = 0.66;
  const head = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 28), mat(skin, { roughness: 0.6 })); head.position.y = HY; headP.add(head);
  for (const y of [HY + 0.6, HY - 0.6]) { const cap = mesh(new THREE.SphereGeometry(0.62, 28, 8, 0, Math.PI * 2, y > HY ? 0 : Math.PI * 0.75, Math.PI * 0.25), mat(skin, { roughness: 0.6 })); cap.scale.y = 0.2; cap.position.y = y - (y > HY ? 0.03 : -0.03); headP.add(cap); }
  const neck = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12), mat(skin)); neck.position.y = 0.05; headP.add(neck);
  const fc = mesh(new THREE.CylinderGeometry(0.625, 0.625, 1.0, 28, 1, true, -0.95, 1.9), FACES[o.face || 'smile'], false); fc.position.y = HY; fc.rotation.y = 0; headP.add(fc);
  fc.geometry.scale(1, 1, 1);
  if (o.hair !== null) addHair(headP, o.hair || {}, HY);
  if (o.extra) o.extra({ root, body, headP, torso });
  Object.assign(root.userData, { body, legs, arms, headP, face: fc, torso });
  return root;
}
// ---------- poses (same conventions as earlier episodes) ----------
export function resetPose(a) { const u = a.userData; u.body.position.set(0, 2, 0); u.body.rotation.set(0, 0, 0); u.body.scale.set(1, 1, 1); u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.headP.rotation.set(0, 0, 0); u.arms.forEach((l, i) => l.rotation.set(0, 0, i ? 0.06 : -0.06)); a.scale.set(1, 1, 1); a.visible = true; }
export function idle(a, t, k = 0) { const u = a.userData; const b = Math.sin(t * 2.4 + k); u.body.position.y = 2 + 0.015 * b; u.headP.rotation.z = 0.04 * Math.sin(t * 1.1 + k); u.headP.rotation.y = 0.12 * Math.sin(t * 0.7 + k); u.arms[0].rotation.z = -0.06 - 0.03 * b; u.arms[1].rotation.z = 0.06 + 0.03 * b; }
export function walk(a, t, sp = 7) { const u = a.userData, ph = t * sp; u.legs[0].rotation.x = 0.6 * Math.sin(ph); u.legs[1].rotation.x = -0.6 * Math.sin(ph); u.arms[0].rotation.x = -0.55 * Math.sin(ph); u.arms[1].rotation.x = 0.55 * Math.sin(ph); u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.1; }
export function run(a, t, sp = 12) { const u = a.userData, ph = t * sp; u.legs[0].rotation.x = 1.0 * Math.sin(ph); u.legs[1].rotation.x = -1.0 * Math.sin(ph); u.arms[0].rotation.x = -1.1 * Math.sin(ph); u.arms[1].rotation.x = 1.1 * Math.sin(ph); u.body.position.y = 2 + Math.abs(Math.sin(ph)) * 0.25; u.body.rotation.x = 0.12; }
export function talk(a, t, k = 1) { const u = a.userData; u.headP.rotation.x = 0.06 * Math.sin(t * 9) * k; u.arms[1].rotation.x = -0.6 - 0.35 * Math.sin(t * 6) * k; u.arms[1].rotation.z = 0.2; }
export function sit(a) { const u = a.userData; u.legs.forEach(l => l.rotation.x = -Math.PI / 2); u.body.position.y = 2; }
export function armsUp(a, t) { const u = a.userData; u.arms[0].rotation.z = -2.7 - 0.2 * Math.sin(t * 14); u.arms[1].rotation.z = 2.7 + 0.2 * Math.sin(t * 14 + 1); }
export function point(a, t = 0) { a.userData.arms[1].rotation.set(-1.55 + 0.05 * Math.sin(t * 20), 0, 0.1); }
export function facepalm(a) { const u = a.userData; u.arms[1].rotation.set(-2.5, 0, 0.55); u.headP.rotation.x = 0.25; }

// ---------- environment ----------
export function ground(scene, color = '#6fbe4a', size = 1200) {
  const tex = canvasTex(256, 256, (g, w, h) => { noise(g, w, h, color, 0.12, 2500, 21, 2); }, [size / 6, size / 6]);
  const gm = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), false); gm.rotation.x = -Math.PI / 2; scene.add(gm); return gm;
}
// road along x at z=z0; sidewalks both sides
export function street(parent, len = 260, z0 = 0) {
  const g = new THREE.Group(); g.position.z = z0; parent.add(g);
  const asphalt = canvasTex(512, 128, (c, w, h) => { noise(c, w, h, '#55585d', 0.12, 6000, 2, 2); c.fillStyle = '#e3bf3e'; for (let x = 0; x < w; x += 128) c.fillRect(x, h / 2 - 3, 70, 6); c.fillStyle = '#d9d9d9'; c.fillRect(0, 6, w, 3); c.fillRect(0, h - 9, w, 3); }, [len / 20, 1]);
  const road = mesh(new THREE.PlaneGeometry(len, 10), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 }), false); road.rotation.x = -Math.PI / 2; road.position.y = 0.01; g.add(road);
  const tiles = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#cfcfca', 0.08, 2500, 4, 2); c.strokeStyle = 'rgba(80,80,80,.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, [len / 3.2, 1]);
  for (const sz of [-1, 1]) {
    const sw = mesh(new THREE.BoxGeometry(len, 0.25, 3.2), [mat('#bdbdb8'), mat('#bdbdb8'), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.9 }), mat('#bdbdb8'), mat('#bdbdb8'), mat('#bdbdb8')]); sw.position.set(0, 0.125, sz * 6.6); g.add(sw);
    const curb = box(len, 0.28, 0.25, mat('#e0e0dc')); curb.position.set(0, 0.14, sz * 5.1); g.add(curb);
  }
  return g;
}
const sidingTex = (col) => canvasTex(256, 256, (g, w, h) => { noise(g, w, h, col, 0.05, 800, 8); for (let y = 0; y < h; y += 21) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y + 3, w, 2); } }, [3, 3]);
const shingleTex = (col) => canvasTex(256, 256, (g, w, h) => { noise(g, w, h, col, 0.15, 3000, 6); for (let y = 0; y < h; y += 24) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, 3); for (let x = (y / 24 % 2) * 20; x < w; x += 40) g.fillRect(x, y, 2, 24); } }, [4, 4]);
const glassM = new THREE.MeshStandardMaterial({ color: 0x9cc4dc, roughness: 0.08, metalness: 0.3, emissive: 0x1d3442, emissiveIntensity: 0.3 });
function win(w = 1.8, h = 2.2, shutter) {
  const g = new THREE.Group(); const fr = box(w + 0.3, h + 0.3, 0.22, mat('#f4f4f2')); g.add(fr);
  const gl = box(w, h, 0.25, glassM); g.add(gl); g.add(box(w, 0.1, 0.3, mat('#f4f4f2'))); g.add(box(0.1, h, 0.3, mat('#f4f4f2')));
  const sill = box(w + 0.6, 0.14, 0.45, mat('#f4f4f2')); sill.position.y = -h / 2 - 0.2; g.add(sill);
  if (shutter) for (const sx of [-1, 1]) { const sh = box(0.55, h + 0.3, 0.12, mat(shutter)); sh.position.x = sx * (w / 2 + 0.5); g.add(sh); }
  return g;
}
export const HOUSE_STYLES = [
  { wall: '#efe6cf', trim: '#ffffff', shutter: '#6a3f8f', roof: '#4b4f57', door: '#7b2d2d' },
  { wall: '#e9e2c8', trim: '#ffffff', shutter: '#a33a3a', roof: '#545454', door: '#2f4f6f' },
  { wall: '#cfdde6', trim: '#ffffff', shutter: '#2f4f6f', roof: '#3f4248', door: '#ffffff' },
  { wall: '#f3efe6', trim: '#ffffff', shutter: '#2e5d3a', roof: '#5a4a42', door: '#2e5d3a' },
  { wall: '#d9cbb0', trim: '#ffffff', shutter: '#3b3b3b', roof: '#4b4f57', door: '#8a5a2b' },
];
export function house(parent, x, z, yaw = 0, style = 0, o = {}) {
  const S = HOUSE_STYLES[((style % HOUSE_STYLES.length) + HOUSE_STYLES.length) % HOUSE_STYLES.length]; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const W2 = o.w || 12, D = o.d || 9, Hh = o.h || 7;
  const wm = new THREE.MeshStandardMaterial({ map: sidingTex(S.wall), roughness: 0.85 });
  const b = box(W2, Hh, D, wm); b.position.y = Hh / 2 + 0.3; g.add(b);
  const fnd = box(W2 + 0.3, 0.6, D + 0.3, mat('#8f8f8a')); fnd.position.y = 0.3; g.add(fnd);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tr = box(0.3, Hh, 0.3, mat(S.trim)); tr.position.set(sx * W2 / 2, Hh / 2 + 0.3, sz * D / 2); g.add(tr); }
  // gable roof (prism)
  const sh = new THREE.Shape(); sh.moveTo(-W2 / 2 - 0.8, 0); sh.lineTo(0, 3.6); sh.lineTo(W2 / 2 + 0.8, 0); sh.lineTo(-W2 / 2 - 0.8, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: D + 1.4, bevelEnabled: false }); rg.translate(0, 0, -(D + 1.4) / 2);
  const rm = new THREE.MeshStandardMaterial({ map: shingleTex(S.roof), roughness: 0.9 }); const roof = mesh(rg, rm); roof.position.y = Hh + 0.3; g.add(roof);
  const fascia = box(W2 + 1.8, 0.3, D + 1.5, mat(S.trim)); fascia.position.y = Hh + 0.3; g.add(fascia);
  const dr = box(1.8, 3.4, 0.2, mat(S.door, { roughness: 0.5 })); dr.position.set(o.doorX ?? -W2 / 4, 2.0, D / 2 + 0.05); g.add(dr);
  const df = box(2.3, 3.8, 0.12, mat(S.trim)); df.position.set(dr.position.x, 2.1, D / 2 + 0.01); g.add(df);
  const knob = mesh(new THREE.SphereGeometry(0.1, 8, 6), mat('#d4af37', { metalness: 0.8, roughness: 0.3 })); knob.position.set(dr.position.x + 0.6, 2.0, D / 2 + 0.2); g.add(knob);
  const step = box(3, 0.3, 1.4, mat('#a6a6a0')); step.position.set(dr.position.x, 0.15, D / 2 + 0.7); g.add(step);
  for (const [wx, wy] of o.windows || [[W2 / 4, 2.6], [-W2 / 4, Hh - 1.4], [W2 / 4, Hh - 1.4]]) { const w = win(1.8, 2.0, S.shutter); w.position.set(wx, wy + 0.3, D / 2 + 0.1); g.add(w); }
  // planter with "gem" flowers (as in the reference) + bushes
  if (o.planter !== false) { const pl = box(4.2, 0.9, 1.2, mat('#7a3a2a')); pl.position.set(W2 / 4, 0.45, D / 2 + 1.2); g.add(pl); const cols = ['#e74c3c', '#9b59b6', '#f39c12', '#3498db', '#e84393']; for (let i = 0; i < 5; i++) { const gm = mesh(new THREE.OctahedronGeometry(0.32), mat(cols[i], { roughness: 0.25, metalness: 0.1 })); gm.position.set(W2 / 4 - 1.6 + i * 0.8, 1.15, D / 2 + 1.2); g.add(gm); } }
  for (const bx of [-W2 / 2 + 1.2, W2 / 2 - 1.2]) { const bu = bush(); bu.position.set(bx, 0, D / 2 + 1.4); g.add(bu); }
  return g;
}
export function bush(s = 1, col = '#3f8f3a') { const g = new THREE.Group(); const r = rng(Math.floor(s * 100)); for (let i = 0; i < 4; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.75 * s, 1), mat(i % 2 ? col : shade(col, 1.15), { flatShading: true })); m.position.set((r() - 0.5) * 1.4 * s, 0.6 * s + r() * 0.3, (r() - 0.5) * 0.6 * s); g.add(m); } return g; }
export function tree(parent, x, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const r = rng(seed);
  const tr = mesh(new THREE.CylinderGeometry(0.35, 0.5, 6, 8), mat('#6b4a2f')); tr.position.y = 3; g.add(tr);
  const greens = ['#3d7d2f', '#4c9a3a', '#356d29', '#5aa845'];
  for (let i = 0; i < 9; i++) { const m = mesh(new THREE.IcosahedronGeometry(1.6 + r() * 0.9, 2), mat(greens[i % 4], { roughness: 0.95 })); m.position.set((r() - 0.5) * 3.4, 6.5 + r() * 2.8, (r() - 0.5) * 3.4); g.add(m); }
  return g;
}
export function fence(parent, x0, x1, z, col = '#f4f4f2') { const g = new THREE.Group(); parent.add(g); for (let x = x0; x <= x1; x += 0.7) { const p = box(0.25, 1.6, 0.1, mat(col)); p.position.set(x, 0.8, z); g.add(p); } for (const y of [0.5, 1.2]) { const r = box(x1 - x0, 0.15, 0.08, mat(col)); r.position.set((x0 + x1) / 2, y, z - 0.08); g.add(r); } return g; }
export function busStop(parent, x, z, yaw = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const roof = box(6, 0.25, 2.6, mat('#3a4a5a')); roof.position.y = 4.2; g.add(roof);
  const back = box(6, 3.6, 0.1, new THREE.MeshStandardMaterial({ color: 0xbfe0f0, transparent: true, opacity: 0.45, roughness: 0.05 })); back.position.set(0, 2.2, -1.2); g.add(back);
  for (const sx of [-2.9, 2.9]) { const p = box(0.15, 4.2, 0.15, mat('#2c3e50')); p.position.set(sx, 2.1, -1.2); g.add(p); }
  const bench = box(4, 0.2, 0.9, mat('#8b5a2b')); bench.position.set(0, 1.0, -0.6); g.add(bench);
  return g;
}
// classroom at (x,z), facing +z (board at back wall -z)
export function classroom(parent, x = 0, z = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const Wd = 26, Dp = 22, Hh = 9;
  const wood = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#c8a274', 0.1, 1500, 3); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(80,50,20,.3)'; c.fillRect(0, y, w, 2); for (let k = 0; k < 3; k++) c.fillRect(((y * 7 + k * 97) % w), y, 2, 32); } }, [6, 6]);
  const checker = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9c7cf'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); }, [10, 10]);
  const floor = mesh(new THREE.PlaneGeometry(Wd, Dp), new THREE.MeshStandardMaterial({ map: o.checker ? checker : wood, roughness: 0.6 }), false); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02; g.add(floor);
  const wallT = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, o.wall || '#f1ead8', 0.04, 600, 9); c.fillStyle = o.stripe || '#5b8fc7'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.7, w, 5); }, [3, 1]);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 });
  const back = box(Wd, Hh, 0.4, wm); back.position.set(0, Hh / 2, -Dp / 2); g.add(back);
  for (const sx of [-1, 1]) { const sw = box(0.4, Hh, Dp, wm); sw.position.set(sx * Wd / 2, Hh / 2, 0); g.add(sw); }
  const front = box(Wd, Hh, 0.4, wm); front.position.set(0, Hh / 2, Dp / 2); g.add(front);
  const shelf = box(10, 3, 1.2, mat('#8b5a2b')); shelf.position.set(-5, 1.5, Dp / 2 - 0.8); g.add(shelf);
  ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#16a085'].forEach((c, i) => { const bk = box(0.5, 1.2, 0.9, mat(c)); bk.position.set(-9 + i * 0.7, 3.6, Dp / 2 - 0.8); g.add(bk); });
  const ceil = box(Wd, 0.3, Dp, mat('#f4f4f4')); ceil.position.y = Hh; g.add(ceil);
  for (let i = -1; i <= 1; i++) { const lt = box(4, 0.1, 1, mat('#ffffff', { emissive: 0xffffff, emissiveIntensity: 0.9 })); lt.position.set(i * 7, Hh - 0.2, 0); g.add(lt); }
  const pl = new THREE.PointLight(0xfff4e0, 60, 40, 1.4); pl.position.set(0, Hh - 1, 2); g.add(pl);
  const board = box(12, 4, 0.2, mat('#fdfdfb', { roughness: 0.3 })); board.position.set(0, 4.6, -Dp / 2 + 0.3); g.add(board);
  const bf = box(12.4, 4.4, 0.15, mat('#9aa4ad')); bf.position.set(0, 4.6, -Dp / 2 + 0.22); g.add(bf);
  const txt = mesh(new THREE.PlaneGeometry(11, 3.4), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#2a5db0'; c.font = 'italic 700 44px sans-serif'; c.fillText(o.board || 'School Park Fundraiser', 24, 64); c.fillStyle = '#c0392b'; c.font = '600 32px sans-serif'; c.fillText(o.board2 || 'due Friday!', 24, 120); }) }), false); txt.position.set(0, 4.6, -Dp / 2 + 0.42); g.add(txt);
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) { const w = win(3, 3.2); w.rotation.y = -sx * Math.PI / 2; w.position.set(sx * (Wd / 2 - 0.15), 4.8, -4 + k * 8); g.add(w); }
  const posterCols = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
  posterCols.forEach((c, i) => { const p = box(1.4, 1.8, 0.05, mat(c)); p.position.set(-Wd / 2 + 2 + i * 1.7, 6.8, -Dp / 2 + 0.25); if (i < 3) g.add(p); });
  const desks = [];
  for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) { const d = desk(); d.position.set(c * 6.5, 0, -2 + r * 5.5); g.add(d); desks.push(d); }
  const td = box(5, 2.4, 2.2, mat('#8b5a2b')); td.position.set(8, 1.2, -Dp / 2 + 4); g.add(td);
  g.userData.desks = desks; return g;
}
export function desk() {
  const g = new THREE.Group();
  const top = box(3.6, 0.2, 2.4, mat('#e6d3ad', { roughness: 0.5 })); top.position.y = 2.6; g.add(top);
  for (const [x, z] of [[-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1]]) { const l = box(0.12, 2.6, 0.12, mat('#2b2b2b', { metalness: 0.5, roughness: 0.4 })); l.position.set(x, 1.3, z); g.add(l); }
  const seat = box(2.2, 0.2, 1.8, mat('#3f7cc4')); seat.position.set(0, 1.6, 2.4); g.add(seat);
  const bk = box(2.2, 1.6, 0.15, mat('#3f7cc4')); bk.position.set(0, 2.5, 3.3); g.add(bk);
  for (const [x, z] of [[-0.9, 1.7], [0.9, 1.7], [-0.9, 3.1], [0.9, 3.1]]) { const l = box(0.1, 1.6, 0.1, mat('#2b2b2b')); l.position.set(x, 0.8, z); g.add(l); }
  return g;
}

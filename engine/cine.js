// engine/cine.js — "cinematic" upgrade on top of kit.js (owner's style study, 2026-12-23; PIPELINE.md "STYLE STUDY").
// Adds: post-processing (depth-of-field focus blur, bloom glow, warm grade + vignette + grain), detailed spiky/layered hair,
// knitted fabric clothes with visible stitches, extra expressive classic faces, glowing dust motes, colored dialogue captions.
// Episodes opt in; kit.js defaults (used by older episodes) are unchanged.
import * as THREE from 'three';
import * as K from '/engine/kit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const { V, mat, mesh, rbox, canvasTex, rng } = K;

// ---------- renderer + post ----------
export function setup(wrap, o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(K.W, K.H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.0;
  wrap.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg ?? 0x000000);
  if (o.fog) scene.fog = new THREE.Fog(o.fog, o.fogNear ?? 30, o.fogFar ?? 120);
  const hemi = new THREE.HemisphereLight(o.hemiSky ?? 0xffe9cf, o.hemiGround ?? 0x5a3c28, o.hemi ?? 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunColor ?? 0xffc27a, o.sun ?? 3.2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 150 });
  scene.add(sun, sun.target);
  const camera = new THREE.PerspectiveCamera(40, K.W / K.H, 0.05, 600);
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(K.W, K.H);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: o.aperture ?? 0.006, maxblur: o.maxblur ?? 0.008 });
  composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(K.W / 2, K.H / 2), o.bloom ?? 0.55, 0.6, o.bloomThreshold ?? 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uWarm: { value: o.warm ?? 0.08 }, uRed: { value: 0 }, uVig: { value: o.vignette ?? 0.45 }, uGrain: { value: o.grain ?? 0.035 }, uSat: { value: o.sat ?? 1.08 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uWarm,uRed,uVig,uGrain,uSat; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
        float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat);
        c=mix(c,c*vec3(1.08,1.0,0.86),uWarm*4.0);                       // warm/golden grade
        c=mix(c,vec3(l*1.35,l*0.22,l*0.2),uRed);                         // "danger" red grade
        c=pow(c,vec3(1.04));                                              // slightly deeper blacks
        vec2 d=vUv-vec2(.5,.47); c*=1.0-uVig*smoothstep(.25,.85,length(d*vec2(1.0,0.75)));
        c+=(h(vUv*vec2(1080.,1920.)+uTime*61.0)-.5)*uGrain;
        gl_FragColor=vec4(c,1.0); }`
  });
  composer.addPass(grade);
  return { renderer, scene, camera, sun, hemi, composer, bokeh, bloom, grade };
}
// set focus on a world point (distance from camera) every frame
export function focusOn(bokeh, camera, p, aperture) { bokeh.uniforms.focus.value = camera.position.distanceTo(p); if (aperture != null) bokeh.uniforms.aperture.value = aperture; }

// ---------- knitted fabric ----------
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function knitCanvas(color, w = 256, h = 256, o = {}) {
  return (g) => {
    g.fillStyle = shade(color, 0.72); g.fillRect(0, 0, w, h);
    const cw = o.cw ?? 16, ch = o.ch ?? 14; const r = rng(o.seed ?? 7);
    for (let y = -ch; y < h + ch; y += ch) for (let x = 0; x < w; x += cw) {
      const j = 0.9 + 0.2 * r();
      for (const s of [-1, 1]) { // a "V" of two leaning loops
        g.save(); g.translate(x + cw / 2 + s * cw * 0.22, y + ch * 0.55); g.rotate(s * 0.55);
        const gr = g.createLinearGradient(-cw * 0.22, 0, cw * 0.22, 0);
        gr.addColorStop(0, shade(color, 0.85 * j)); gr.addColorStop(0.5, shade(color, 1.22 * j)); gr.addColorStop(1, shade(color, 0.8 * j));
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, cw * 0.24, ch * 0.62, 0, 0, 7); g.fill(); g.restore();
      }
    }
    if (o.rib) { for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, h - o.rib, 3, o.rib); } g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h - o.rib - 3, w, 3); }
    if (o.motif) o.motif(g, w, h);
  };
}
export function knitMat(color, o = {}) {
  const map = canvasTex(256, 256, knitCanvas(color, 256, 256, o));
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.2, roughness: 0.95 });
}
// replace an R6 avatar's shirt with a knitted sweater (long sleeves, ribbed hems)
export function knitSweater(a, color, o = {}) {
  const u = a.userData; const front = knitMat(color, { rib: 26, motif: o.motif }), side = knitMat(color, { cw: 12 });
  u.torso.material = [side, side, side, side, front, knitMat(color, { rib: 26 })];
  const skin = o.skin || K.SKINS.light;
  const sleeve = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(64, 128, (g, w, h) => { knitCanvas(color, w, h * 0.86, { cw: 12, ch: 11, seed: 3 })(g); g.fillStyle = shade(color, 0.6); g.fillRect(0, h * 0.78, w, h * 0.08); g.fillStyle = skin; g.fillRect(0, h * 0.86, w, h); }) });
  sleeve.bumpMap = sleeve.map; sleeve.bumpScale = 1;
  for (const ap of u.arms) ap.children[0].material = sleeve;
}

// ---------- spiky / layered hair ----------
// Big chunky anime-Roblox hair: a cap + many flat-shaded tapered spikes fanned over the head.
export function spikyHair(a, color, o = {}) {
  const hp = a.userData.headP, HY = 0.66, r = rng(o.seed ?? 3);
  hp.children.filter(c => c.userData.hair).forEach(c => hp.remove(c));
  const g = new THREE.Group(); g.userData.hair = true; hp.add(g);
  const tex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(color, 1.45)); gr.addColorStop(0.45, color); gr.addColorStop(1, shade(color, 0.55)); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(255,255,255,${0.05 + 0.1 * Math.random()})`; c.lineWidth = 1 + Math.random() * 2; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (Math.random() - 0.5) * 8, h); c.stroke(); } });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, flatShading: true });
  const cap = mesh(new THREE.SphereGeometry(0.7, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m); cap.scale.set(1.02, 0.72, 1.02); cap.position.y = HY + 0.38; g.add(cap);
  const back = rbox(1.32, 0.95, 0.4, m, 0.16); back.position.set(0, HY + 0.15, -0.5); g.add(back);
  const spike = (len, rad, pos, dir) => {
    const geo = new THREE.ConeGeometry(rad, len, 4, 1); geo.translate(0, len / 2, 0);
    const s = mesh(geo, m); s.position.copy(pos); s.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); s.rotateY(r() * 1.5); g.add(s); return s;
  };
  const n = o.count ?? 26;
  for (let i = 0; i < n; i++) { // crown + sides + back, pointing out and up
    const az = (i / n) * Math.PI * 2 + r() * 0.3, el = 0.25 + r() * 0.75;
    const p = V(Math.sin(az) * 0.5 * Math.cos(el * 0.6), HY + 0.55 + 0.25 * Math.sin(el), Math.cos(az) * 0.5 * Math.cos(el * 0.6));
    const d = V(Math.sin(az) * (0.9 - el * 0.5), 0.5 + el * 0.7, Math.cos(az) * (0.9 - el * 0.5) - 0.25);
    spike(0.55 + r() * 0.45 * (o.wild ?? 1), 0.2 + r() * 0.08, p, d);
  }
  // fringe: chunky bangs hanging over the forehead
  for (let i = 0; i < (o.bangs ?? 5); i++) {
    const x = -0.45 + i * (0.9 / ((o.bangs ?? 5) - 1)) + (r() - 0.5) * 0.08;
    const s = spike(0.34 + r() * 0.14, 0.2, V(x, HY + 1.0, 0.5), V(x * 0.6 + (r() - 0.5) * 0.4, -0.7, 0.9)); s.scale.z = 0.55;
  }
  return g;
}
// long straight layered hair with blunt bangs (for a second hairstyle)
export function longHair(a, color, o = {}) {
  const hp = a.userData.headP, HY = 0.66; hp.children.filter(c => c.userData.hair).forEach(c => hp.remove(c));
  const g = new THREE.Group(); g.userData.hair = true; hp.add(g);
  const tex = canvasTex(128, 256, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = i % 2 ? shade(color, 1.35) : shade(color, 0.7); c.globalAlpha = 0.35; c.lineWidth = 2; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 6, h / 2, x - 3, h); c.stroke(); } c.globalAlpha = 1; });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  const cap = mesh(new THREE.SphereGeometry(0.71, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m); cap.scale.set(1.03, 0.78, 1.05); cap.position.y = HY + 0.36; g.add(cap);
  const bk = rbox(1.42, o.len ?? 2.2, 0.36, m, 0.15); bk.position.set(0, HY + 0.3 - (o.len ?? 2.2) / 2 + 0.4, -0.52); g.add(bk);
  for (const s of [-1, 1]) { const sd = rbox(0.26, (o.len ?? 2.2) - 0.2, 0.95, m, 0.12); sd.position.set(s * 0.7, HY + 0.3 - (o.len ?? 2.2) / 2 + 0.5, -0.1); g.add(sd); }
  const bang = rbox(1.32, 0.34, 0.24, m, 0.1); bang.position.set(0, HY + 0.62, 0.56); g.add(bang);
  if (o.clip) { const cl = mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 16), mat(o.clip, { emissive: new THREE.Color(o.clip), emissiveIntensity: 0.3 })); cl.position.set(0.5, HY + 0.7, 0.55); g.add(cl); }
  return g;
}

// ---------- faces (big expressive classic decals) ----------
export function faceMat(draw) {
  const tex = canvasTex(256, 256, g => { g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineCap = g.lineJoin = 'round'; draw(g); });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
}
const bigEyes = (g, pr = 9, dx = 0, dy = 0, ry = 24) => { for (const x of [92, 164]) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 104, 20, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#141414'; g.beginPath(); g.arc(x + dx, 106 + dy, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + dx + 4, 101 + dy, 3.5, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c'; };
const sweat = (g, x = 196, y = 70) => { g.fillStyle = '#6fc3ff'; g.strokeStyle = '#1f6fb0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y + 30, x, y + 38); g.quadraticCurveTo(x - 18, y + 30, x, y); g.fill(); g.stroke(); g.strokeStyle = g.fillStyle = '#1c1c1c'; };
export const FACES = {
  gasp: faceMat(g => { bigEyes(g, 7); g.lineWidth = 6; g.beginPath(); g.moveTo(70, 70); g.lineTo(108, 62); g.moveTo(186, 70); g.lineTo(148, 62); g.stroke(); g.fillStyle = '#7a1420'; g.beginPath(); g.ellipse(128, 176, 18, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e04b5a'; g.beginPath(); g.ellipse(128, 188, 10, 8, 0, 0, 7); g.fill(); }),
  scared: faceMat(g => { bigEyes(g, 6, 0, 0, 25); g.lineWidth = 6; g.beginPath(); g.moveTo(70, 78); g.lineTo(108, 64); g.moveTo(186, 78); g.lineTo(148, 64); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(100, 178); g.lineTo(112, 170); g.lineTo(124, 179); g.lineTo(136, 170); g.lineTo(148, 179); g.lineTo(158, 172); g.stroke(); sweat(g); }),
  side: faceMat(g => { bigEyes(g, 8, -10, 2); g.lineWidth = 6; g.beginPath(); g.moveTo(72, 74); g.lineTo(108, 70); g.moveTo(184, 70); g.lineTo(148, 72); g.stroke(); g.beginPath(); g.moveTo(112, 172); g.lineTo(144, 168); g.stroke(); sweat(g); }),
  relief: faceMat(g => { g.lineWidth = 7; for (const x of [92, 164]) { g.beginPath(); g.arc(x, 100, 16, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); } g.beginPath(); g.arc(128, 150, 28, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }),
  sweet: faceMat(g => { for (const x of [92, 164]) { g.fillStyle = '#1c1c1c'; g.beginPath(); g.ellipse(x, 104, 12, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 97, 4.5, 0, 7); g.fill(); g.fillStyle = '#1c1c1c'; for (const s of [-1, 1]) { g.lineWidth = 4; g.beginPath(); g.moveTo(x + s * 10, 90); g.lineTo(x + s * 17, 82); g.stroke(); } }
    g.fillStyle = 'rgba(240,120,140,.5)'; for (const x of [72, 184]) { g.beginPath(); g.ellipse(x, 142, 16, 8, 0, 0, 7); g.fill(); } g.fillStyle = '#1c1c1c'; g.lineWidth = 6; g.beginPath(); g.arc(128, 146, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }),
  smirk: faceMat(g => { bigEyes(g, 8, 3, 2, 20); g.lineWidth = 6; g.beginPath(); g.moveTo(108, 170); g.quadraticCurveTo(136, 180, 158, 158); g.stroke(); }),
  calm: faceMat(g => { for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 106, 8, 13, 0, 0, 7); g.fill(); } g.lineWidth = 5; g.beginPath(); g.moveTo(112, 166); g.quadraticCurveTo(128, 172, 144, 166); g.stroke(); }),
  read: faceMat(g => { g.lineWidth = 6; for (const x of [92, 164]) { g.beginPath(); g.moveTo(x - 13, 112); g.quadraticCurveTo(x, 118, x + 13, 112); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.moveTo(116, 168); g.lineTo(140, 168); g.stroke(); }),
  tough: faceMat(g => { for (const x of [92, 164]) { g.beginPath(); g.ellipse(x, 108, 9, 11, 0, 0, 7); g.fill(); } g.lineWidth = 9; g.beginPath(); g.moveTo(70, 86); g.lineTo(110, 96); g.moveTo(186, 86); g.lineTo(146, 96); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(100, 166); g.quadraticCurveTo(128, 182, 160, 160); g.stroke(); g.fillStyle = '#fff'; g.fillRect(118, 166, 26, 8); }),
};
export const setFace = (a, e) => { a.userData.face.material = FACES[e] || K.FACES[e] || K.FACES.smile; };

// ---------- floating dust motes / embers (glow via bloom) ----------
export function motes(parent, n, box, color = 0xffd9a0, size = 0.06) {
  const r = rng(9); const pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) { seed.push([r(), r(), r(), r()]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sprite = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  parent.add(pts);
  pts.userData.update = (t) => { for (let i = 0; i < n; i++) { const [a, b, c, d] = seed[i];
    pos[i * 3] = box.min.x + (box.max.x - box.min.x) * ((a + 0.02 * Math.sin(t * 0.5 + d * 9)) % 1);
    pos[i * 3 + 1] = box.min.y + (box.max.y - box.min.y) * (((b + t * 0.012 * (0.5 + d)) % 1 + 1) % 1);
    pos[i * 3 + 2] = box.min.z + (box.max.z - box.min.z) * ((c + 0.02 * Math.cos(t * 0.4 + a * 7)) % 1); }
    geo.attributes.position.needsUpdate = true; };
  return pts;
}

// ---------- captions: narrator white; a character's spoken words in a color ----------
export function speakerColor(el, color) { el.style.color = color || '#ffffff'; }

// style test for engine/kit.js (reference look). Stills: 0 = street close-up, 1 = classroom, 2 = wide street, 3 = bus stop
import * as THREE from 'three';
import * as K from '/engine/kit.js';
const { V } = K;
const wrap = document.getElementById('wrap'); const cap = document.getElementById('cap');
const { renderer, scene, camera, sun } = K.setup(wrap);
await K.styleCaption(cap);
K.ground(scene);
const town = new THREE.Group(); scene.add(town);
K.street(town, 300, 0);
for (let i = 0; i < 6; i++) K.house(town, -40 + i * 16, -17, 0, i);
for (let i = 0; i < 6; i++) K.house(town, -32 + i * 16, 17, Math.PI, i + 2);
for (let i = 0; i < 7; i++) K.tree(town, -48 + i * 16, -10.5, 0.8, i + 3);
K.fence(town, -48, 48, -11.5);
K.busStop(town, 30, -9.5);
const room = K.classroom(scene, 300, 0, { board: 'Science Fair Friday', board2: 'bring your volcano!' });
const kid1 = K.makeR6({ shirt: { type: 'hoodie', color: '#2f7d6d', color2: '#ffffff' }, pants: { color: '#3b4a6b', jeans: true }, shoes: '#ffffff', hair: { type: 'short', color: '#6b4a2a' }, face: 'sad' });
kid1.position.set(0, 0.25, -6.3); scene.add(kid1);
const kid2 = K.makeR6({ skin: K.SKINS.beige, shirt: { type: 'plaid', color: '#4d5a3a', color2: '#c9b98c' }, pants: { color: '#202020' }, hair: { type: 'bun', color: '#c8551f' }, face: 'smug' });
kid2.position.set(-4, 0.25, -7); kid2.rotation.y = 0.9; scene.add(kid2);
const girl = K.makeR6({ skin: K.SKINS.light, shirt: { type: 'blazer', color: '#55603a' }, pants: { color: '#2a2a2a', jeans: false }, hair: { type: 'long', color: '#5a3a22' }, face: 'neutral' });
girl.position.set(4.5, 0.25, -6.8); girl.rotation.y = -0.7; scene.add(girl);
const bro = K.makeR6({ skin: K.SKINS.brown, shirt: { type: 'hoodie', color: '#3a6ea5', color2: '#ffffff', text: 'SKATE' }, pants: { color: '#3b4a6b', jeans: true }, hair: { type: 'cap', cap: '#c0392b', color: '#1c1c1c' }, face: 'laugh' });
bro.position.set(29, 0.25, -8.6); bro.rotation.y = 0.3; scene.add(bro);
// classroom kids
const kids = [];
const looks = [{ type: 'stripe', color: '#2c2c2c', color2: '#e5e5e5' }, { type: 'hoodie', color: '#7a3b8f' }, { type: 'tee', color: '#e8e8e8', color2: '#c0392b', text: '23' }, { type: 'polo', color: '#2e5d3a' }];
room.userData.desks.forEach((d, i) => { if (i === 4) return; const k = K.makeR6({ skin: Object.values(K.SKINS)[i % 5], shirt: looks[i % 4], hair: { type: ['short', 'long', 'curly', 'braid', 'buzz'][i % 5], color: ['#2b1a10', '#6b4a2a', '#111', '#a0522d', '#3b2418'][i % 5] }, face: ['smile', 'neutral', 'happy', 'smug'][i % 4] }); const p = d.getWorldPosition(new THREE.Vector3()); k.position.set(p.x, 0, p.z + 2.4); k.rotation.y = Math.PI; K.sit(k); k.userData.body.position.y = 1.65; scene.add(k); kids.push(k); });
const hero = K.makeR6({ shirt: { type: 'polo', color: '#1b1b1d', color2: '#f4f4f4' }, pants: { color: '#1b1b1d' }, hair: { type: 'curly', color: '#4a2a18' }, face: 'man' });
{ const p = room.userData.desks[4].getWorldPosition(new THREE.Vector3()); hero.position.set(p.x, 0, p.z + 2.4); hero.rotation.y = Math.PI; K.sit(hero); hero.userData.body.position.y = 1.65; scene.add(hero); }
// NOTE kids face -z (toward board): camera in front of board looks at their faces
const SH = [
  { c: V(1.2, 5.3, 1.2), t: V(0, 4.6, -6.3), cap: 'never', fov: 34 },
  { c: hero.position.clone().add(V(-2.2, 4.4, -5.5)), t: hero.position.clone().add(V(0.6, 3.8, 3)), cap: 'mush', fov: 46 },
  { c: V(-3, 6.5, 9), t: V(0, 3.4, -7), cap: 'whole', fov: 46 },
  { c: V(33, 4.2, -1.5), t: V(29.5, 3.6, -8.6), cap: 'waited', fov: 40 },
];
window.renderAt = (t) => {
  const s = SH[Math.min(SH.length - 1, Math.floor(t))];
  [kid1, kid2, girl, bro, hero, ...kids].forEach((a, i) => K.idle(a, t, i));
  K.talk(kid2, t);
  camera.fov = s.fov; camera.position.copy(s.c); camera.updateProjectionMatrix(); camera.lookAt(s.t);
  K.aimSun(sun, s.t);
  K.popCaption(cap, s.cap, 1);
  renderer.render(scene, camera);
};
window.EVENTS = []; window.VO = []; window.SHOTS = [0]; window.DUR = 4; window.READY = true;

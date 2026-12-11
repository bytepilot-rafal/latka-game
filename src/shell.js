// What levels 10 and 11 share: the renderer with its post-processing, the title and end screens, keyboard and touch
// input, the little HUD messages and the frame loop. A level hands in its texts and a few callbacks and gets back the
// scene, the camera and helpers.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AudioSys } from './audio.js';
import { vnoise } from './textures.js';
import {} from './testmode.js';

const $ = (id) => document.getElementById(id);
// o: { cls, TXT, hud: [ids], fov, bloom: [strength, radius, threshold], exposure, start(), reset(), button(name, down), key(code), lang() }
export function makeShell(o) {
  const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure || 1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(o.fov || 45, 1, 0.3, 600);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera)); const bl = o.bloom || [0.3, 0.6, 0.95]; composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), bl[0], bl[1], bl[2]));
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; gl_FragColor = vec4(max(c.rgb * (1.0 - dot(q, q) * 0.75), 0.0), 1.0); }' }));
  composer.addPass(new OutputPass());
  const resize = () => { const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); composer.setPixelRatio(pixelRatio); composer.setSize(w, h); };
  window.addEventListener('resize', resize); resize();
  const isTouch = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
  const sh = { $, renderer, scene, camera, composer, canvas, isTouch, audio: new AudioSys(), keys: {}, touch: { x: 0, y: 0 }, mode: 'load', lang: 'pl', hints: new Set(), draw: () => composer.render() };
  sh.T = (k, ...a) => { const v = (isTouch && o.TXT[sh.lang][k + '_t']) || o.TXT[sh.lang][k]; return typeof v === 'function' ? v(...a) : v; };
  let hintT = 0, pickT = 0;
  sh.hint = (key, once = true) => { if (once) { if (sh.hints.has(key)) return; sh.hints.add(key); } $('hint').textContent = sh.T(key); $('hint').style.opacity = 1; hintT = 6.5; };
  sh.pick = (text, t = 2.2) => { $('pick').textContent = text; $('pick').style.opacity = 1; pickT = t; };
  sh.place = (kind, name) => { const el = $('place'); $('placeKind').textContent = kind; $('placeName').textContent = name; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); if (sh.audio.on) sh.audio.placeChime(); };
  sh.buzz = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (_) { /* not supported */ } };
  sh.flash = () => { $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 300); };
  const shown = {}; sh.set = (id, v) => { if (shown[id] === v) return; shown[id] = v; $(id).textContent = v; };
  sh.applyLang = () => {
    $('title').querySelector('h1').innerHTML = `<small>${sh.T('over')}</small>${sh.T('title')}`; $('title').querySelector('.story').textContent = sh.T('story'); $('start').textContent = sh.T('start');
    $('title').querySelector('.keys').textContent = sh.T('keys'); $('again').textContent = sh.T('again'); $('menu').textContent = sh.T('menu'); $('lang').textContent = sh.lang === 'pl' ? 'EN' : 'PL'; for (const k in shown) delete shown[k]; if (o.lang) o.lang();
  };
  sh.startGame = () => { if (sh.mode !== 'title') return; sh.audio.start(); sh.mode = 'play'; $('title').classList.add('hidden'); for (const id of o.hud) $(id).style.opacity = 1; o.start(); };
  sh.toTitle = () => { sh.hints.clear(); o.reset(); sh.mode = 'title'; $('end').classList.add('hidden'); $('title').classList.remove('hidden'); for (const id of o.hud) $(id).style.opacity = 0; };
  sh.finish = (title, text) => { $('endTitle').textContent = title; $('endText').textContent = text; $('end').classList.remove('hidden'); $('menu').style.display = ''; for (const id of [...o.hud, 'hint', 'pick']) $(id).style.opacity = 0; };
  sh.stars = (n) => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
  sh.clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  // ---- input
  const BTN = { Space: 'jump', KeyH: 'bark', KeyJ: 'bark', ShiftLeft: 'bark', ShiftRight: 'bark' };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return; sh.keys[e.code] = true;
    if ((e.code === 'Space' || e.code === 'Enter') && sh.mode === 'title') { sh.startGame(); e.preventDefault(); return; }
    if (BTN[e.code]) { o.button(BTN[e.code], true); e.preventDefault(); }
    if (e.code === 'KeyM' && sh.audio.on) sh.audio.toggleMusic();
    if (e.code === 'KeyP') document.body.classList.toggle('clean');
    if (e.code.startsWith('Arrow')) e.preventDefault();
    if (o.key) o.key(e.code);
  });
  window.addEventListener('keyup', (e) => { sh.keys[e.code] = false; if (BTN[e.code]) o.button(BTN[e.code], false); });
  window.addEventListener('blur', () => { for (const k in sh.keys) sh.keys[k] = false; o.button('jump', false); o.button('bark', false); });
  { const zone = $('joyZone'), base = $('joy'), knob = $('joyKnob'), R = 50, NP = { passive: false }; let id = null, ox = 0, oy = 0;
    const each = (e, fn) => { e.preventDefault(); for (const t of e.changedTouches) fn(t); };
    const set = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > R ? R / l : 1, m = Math.min(1, l / R); dx *= k; dy *= k; knob.style.transform = `translate(${dx}px, ${dy}px)`; sh.touch.x = m < 0.15 ? 0 : dx / R; sh.touch.y = m < 0.15 ? 0 : -dy / R; };
    zone.addEventListener('touchstart', (e) => each(e, (t) => { if (id !== null) return; id = t.identifier; const r = zone.getBoundingClientRect(); ox = t.clientX; oy = t.clientY; base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('act'); set(0, 0); }), NP);
    zone.addEventListener('touchmove', (e) => each(e, (t) => { if (t.identifier === id) set(t.clientX - ox, t.clientY - oy); }), NP);
    const end = (e) => each(e, (t) => { if (t.identifier !== id) return; id = null; base.classList.remove('act'); base.style.left = base.style.top = ''; set(0, 0); });
    zone.addEventListener('touchend', end, NP); zone.addEventListener('touchcancel', end, NP);
    for (const [el, name] of [['bJump', 'jump'], ['bBark', 'bark']]) { $(el).addEventListener('touchstart', (e) => { e.preventDefault(); $(el).classList.add('down'); o.button(name, true); }, NP); for (const n of ['touchend', 'touchcancel']) $(el).addEventListener(n, (e) => { e.preventDefault(); $(el).classList.remove('down'); o.button(name, false); }, NP); }
    $('bMusic').addEventListener('touchstart', (e) => { e.preventDefault(); if (sh.audio.on) $('bMusic').classList.toggle('off', !sh.audio.toggleMusic()); }, NP);
    for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, (e) => e.preventDefault()); }
  // movement from keys and the stick together: x right, y up, each -1..1
  sh.stick = () => { const k = sh.keys; return { x: THREE.MathUtils.clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + sh.touch.x, -1, 1), y: THREE.MathUtils.clamp((k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + sh.touch.y, -1, 1) }; };
  $('start').addEventListener('click', sh.startGame); $('lang').addEventListener('click', () => { sh.lang = sh.lang === 'pl' ? 'EN'.toLowerCase() : 'pl'; sh.applyLang(); });
  $('again').addEventListener('click', () => { sh.toTitle(); sh.startGame(); }); $('menu').addEventListener('click', sh.toTitle);
  // ---- the loop: the picture gets a little coarser if the machine cannot keep up
  sh.run = (step) => {
    document.body.classList.add(o.cls); if (isTouch) document.body.classList.add('touch'); sh.applyLang();
    $('title').classList.remove('hidden'); $('loading').style.opacity = 0; setTimeout(() => { const l = $('loading'); if (l) l.remove(); }, 1100);
    let last = performance.now(), acc = 0, n = 0;
    const frame = (now) => { requestAnimationFrame(frame); const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now; if (document.hidden) return;
      if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').style.opacity = 0; } if (pickT > 0) { pickT -= dt; if (pickT <= 0) $('pick').style.opacity = 0; }
      $('touch').classList.toggle('on', sh.mode === 'play'); step(dt); sh.draw();
      acc += dt; n++; if (acc > 2.5) { if (acc / n > 0.03 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio * 0.85); resize(); } acc = 0; n = 0; } };
    requestAnimationFrame(frame);
  };
  return sh;
}

// ---- smooth painted shapes for small creatures and props (the same idea as the animals of level 9)
export const hexC = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mulC = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
// a body lofted through elliptical rings [z, y, rx, ry]; col(top, x, y, z) paints it
export function loft(rings, col, seg = 16) {
  const e = rings[rings.length - 1], R = [[rings[0][0], rings[0][1], 1e-3, 1e-3], ...rings, [e[0], e[1], 1e-3, 1e-3]], pos = [], cl = [], idx = [];
  R.forEach(([z, y, rx, ry]) => { for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832 + Math.PI, x = Math.sin(a) * rx, py = y + Math.cos(a) * ry, c = col(Math.cos(a), x, py, z); pos.push(x, py, z); cl.push(c[0], c[1], c[2]); } });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const upright = (rings, col, seg = 12) => loft(rings, col, seg).rotateX(-Math.PI / 2);
export const prim = (geo, col) => { geo.deleteAttribute('uv'); if (!geo.index) { const n = geo.attributes.position.count; geo.setIndex([...Array(n).keys()]); } const p = geo.attributes.position, c = new Float32Array(p.count * 3), f = typeof col === 'function' ? col : () => col; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
export const ball = (r, sx, sy, sz, x, y, z, col, w = 12, h = 9) => prim(new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z), col);
export const paintMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const eyeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });
export const part = (geos, par, x = 0, y = 0, z = 0, mat = paintMat) => { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z); par.add(m); return m; };
// Staś: a boy in a striped jumper, one yellow wellie and a rucksack; userData holds his head, arms and eyes for small animations
export function buildKid() {
  const g = new THREE.Group(), skin = hexC(0xf0c39a), red = hexC(0xc9342a), cream = hexC(0xf3ecdc), navy = hexC(0x27407a), hairC = hexC(0x7a4f25), dark = hexC(0x16110e), yel = hexC(0xf0bd18), green = hexC(0x3f6a3a);
  const stripe = (h, h0) => (Math.floor((h - h0) / 0.055 + 0.01) % 2 ? cream : red), body = [];
  // trousers, one yellow wellie (the other is lost: a striped sock), the jumper, the neck, a rucksack with straps
  for (const sx of [-1, 1]) {
    body.push(upright([[0.1, 0, 0.06, 0.065], [0.34, -0.01, 0.066, 0.07], [0.52, 0, 0.085, 0.09], [0.64, 0, 0.09, 0.1]], (t, x, y, z) => mulC(navy, 0.8 + 0.25 * t)).translate(sx * 0.092, 0, 0));
    if (sx > 0) body.push(upright([[0.0, -0.03, 0.068, 0.11], [0.07, -0.02, 0.066, 0.1], [0.1, 0.0, 0.068, 0.075], [0.3, 0.0, 0.078, 0.082], [0.31, 0.0, 0.06, 0.064]], () => yel).translate(sx * 0.092, 0, 0));
    else body.push(upright([[0.0, -0.03, 0.05, 0.095], [0.05, -0.02, 0.05, 0.09], [0.09, 0.0, 0.052, 0.058], [0.2, 0.0, 0.056, 0.06]], (t, x, y, z) => (z > 0.1 && Math.floor(z / 0.03) % 2 ? red : cream)).translate(sx * 0.092, 0, 0));
  }
  { const rings = []; for (let h = 0.6; h < 1.14; h += 0.055) { const t = (h - 0.6) / 0.54, rx = 0.165 + Math.sin(t * 2.6) * 0.035 - t * t * 0.02, rz = 0.115 + Math.sin(t * 2.2) * 0.025; rings.push([h + 0.002, 0, rx, rz], [h + 0.053, 0, rx, rz]); }
    rings.push([1.165, 0, 0.155, 0.1], [1.185, 0, 0.1, 0.085], [1.2, 0, 0.06, 0.06]); body.push(upright(rings, (t, x, y, z) => stripe(z, 0.6), 16)); }
  body.push(prim(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 10).translate(0, 1.22, 0), skin));
  body.push(ball(0.14, 1, 1.25, 0.6, 0, 0.9, -0.16, (x, y) => mulC(green, 0.75 + (y - 0.75) * 0.9), 12, 9));
  body.push(ball(0.1, 1.75, 0.95, 1.2, 0, 0.635, 0, mulC(navy, 0.95), 12, 8));
  part(body, g, 0, 0, 0, paintMat);
  // head: face, ears, a mop of hair with a fringe
  const head = new THREE.Group(); head.position.y = 1.4; g.add(head); const hd = [];
  hd.push(ball(0.17, 1, 1.06, 1, 0, 0, 0, (x, y, z) => (z > 0.06 && y < 0.0 && Math.hypot(Math.abs(x) - 0.095, y + 0.045) < 0.055 ? mixC(skin, hexC(0xe98f7c), 0.6) : skin), 22, 16));
  for (const sx of [-1, 1]) hd.push(ball(0.04, 0.45, 1, 0.8, sx * 0.168, -0.01, 0, mulC(skin, 0.93), 8, 6), prim(new THREE.BoxGeometry(0.046, 0.007, 0.01).rotateZ(sx * -0.18).translate(sx * 0.066, 0.07, 0.16), mulC(hairC, 0.7)));
  hd.push(ball(0.02, 1, 0.9, 0.9, 0, -0.02, 0.172, mulC(skin, 0.95), 8, 6), prim(new THREE.TorusGeometry(0.05, 0.0065, 5, 14, 2.0).rotateZ(Math.PI + (Math.PI - 2.0) / 2).translate(0, -0.045, 0.157), hexC(0x8a2d28)));
  const hn = (x, y, z) => mulC(hairC, 0.75 + 0.5 * vnoise(x * 40, y * 40 + z * 30, 3));
  hd.push(prim(new THREE.SphereGeometry(0.182, 20, 12, 0, 6.2832, 0, 1.72).rotateX(-0.42).translate(0, 0.012, -0.006), hn));
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.3; hd.push(ball(0.05, 1, 0.75, 0.6, Math.sin(a) * 0.15, 0.135 - Math.abs(a) * 0.04, Math.cos(a) * 0.135, hn, 8, 6)); }
  hd.push(ball(0.045, 0.8, 1.2, 0.8, 0.03, 0.185, -0.02, hn, 8, 6)); part(hd, head, 0, 0, 0, paintMat);
  const eyes = new THREE.Group(); head.add(eyes); const ey = [];
  for (const sx of [-1, 1]) ey.push(ball(0.024, 1, 1.3, 0.6, sx * 0.064, 0.022, 0.157, hexC(0x2a180c), 10, 8), ball(0.007, 1, 1, 0.6, sx * 0.058, 0.034, 0.171, hexC(0xffffff), 6, 5));
  part(ey, eyes, 0, 0, 0, eyeMat);
  const arms = [-1, 1].map((sx) => { const a = new THREE.Group(); a.position.set(sx * 0.2, 1.1, 0); const rings = []; for (let h = -0.385; h < 0; h += 0.055) { const r = 0.047 + (h + 0.385) * 0.03; rings.push([h + 0.002, 0, r, r], [h + 0.053, 0, r, r]); } rings.push([0.035, 0, 0.05, 0.05]);
    part([upright(rings, (t, x, y, z) => stripe(z, -0.385), 10), ball(0.052, 1, 1.15, 0.8, 0, -0.42, 0, skin, 10, 8)], a, 0, 0, 0, paintMat); g.add(a); return a; });
  g.userData = { head, arms, eyes }; g.scale.setScalar(1.08); return g;
}

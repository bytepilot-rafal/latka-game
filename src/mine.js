// Level 7 – "Kopalnia w piwnicy dziadka Lesława": behind the potato sacks in grandpa's cellar an old mine railway begins.
// Łatka and Mila ride a cart down it. The track is fixed: every point is s metres along it (z = -s), with a sideways
// swing cx(s) and a height trackY(s). The player leans into the bends, ducks under low beams, jumps the gaps and the
// rock falls, picks a way at two switches, outruns a cave-in and shoots out of the hillside into the garden.
import * as THREE from 'three';
import { createTextures, sm, lerp, clamp, rng, fbm } from './textures.js';
import { Builder, roofGeo, canvasTex, worldMat } from './kit.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR, CAT_FUR } from './fur.js';
import { buildCat } from './cat.js';
import { Particles, fogUniforms } from './fx.js';
import { AudioSys } from './audio.js';
import { spared } from './testmode.js';
import { makeUniforms, patchMat, daySky, plantTrees } from './real.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const $ = (id) => document.getElementById(id);
const TXT = {
  pl: {
    over: 'Poziom 7', title: 'Kopalnia w piwnicy dziadka Lesława', start: 'W drogę!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Za workami ziemniaków w piwnicy dziadka Lesława zaczynają się stare tory. Łatka i Mila wskakują do wózka i pędzą w głąb kopalni: przez sztolnie, kryształowe groty i nad podziemnym jeziorem — aż do światła.',
    keys: 'A / D lub ← → — przechył w zakrętach · Q / E — wybór toru na zwrotnicy · Spacja — skok · S lub ↓ (trzymaj) — schyl się',
    keys_t: 'Lewy kciuk — przechył · strzałki na ekranie — zwrotnica · łapa — skok · „Schyl" (trzymaj) — pod belką',
    time: (t) => `Czas: ${t}`, bones: (n) => `Kości: ${n}`, left: (m) => `Do wyjścia: ${m} m`, duck: 'Schyl',
    h_start: 'Wózek jedzie sam. W zakrętach przechylaj się do środka łuku, bo wypadnie z szyn.', h_lean: 'Zakręt! Przechyl się w stronę skrętu.', h_beam: 'Niska belka — schyl się!', h_rock: 'Kamienie na torze — skacz!',
    h_gap: 'Przerwa w torze — skacz!', h_swing: 'Wahadło! Schyl się, kiedy kloc jest nad torem.', h_tub: 'Wagonik toczy się przed wami — przeskocz go!', colBar: (m) => `ZAWAŁ · ${m} m`, h_fork: 'Zwrotnica! Q — tor lewy, E — tor prawy.', h_fork_t: 'Zwrotnica! Dotknij strzałki, żeby wybrać tor.', swL: 'lewy tor', swR: 'prawy tor', h_collapse: 'ZAWAŁ! Nic nie może cię teraz zatrzymać!', h_exit: 'Widać światło!',
    boost: 'TURBO! Trzymaj się!', h_boost: 'Błyskawica nad torem! Podskocz po nią, a wózek przyspieszy.', cueJump: '▲ SKACZ', cueDuck: '▼ SCHYL SIĘ', hit: 'Bęc!', derail: 'Wózek wypadł z szyn!', fell: 'Dziura w torze!', caught: 'Zawał was dogonił!', left_t: 'Tor lewy', right_t: 'Tor prawy',
    k_place: 'Kopalnia', p0: 'Piwnica dziadka Lesława', p1: 'Stara Sztolnia', p2: 'Kryształowa Grota', p3: 'Grzybowa Galeria', p4: 'Wielka Hala', p5: 'Zawalisko', p6: 'Ogród dziadka',
    winT: 'Na powierzchni!', winX: (t, b, s) => `Wózek wystrzelił ze zbocza prosto w stóg siana w ogrodzie dziadka Lesława. Czas: ${t} · kości: ${b}. ${s}`,
    loseT: 'Koniec jazdy…', loseX: (m) => `Wózek utknął ${m} m przed wyjściem. Dziadek Lesław zejdzie z latarką — spróbuj jeszcze raz!`,
  },
  en: {
    over: 'Level 7', title: 'The Mine in Grandpa Lesław\'s Cellar', start: 'Off we go!', again: 'Again', menu: 'Menu',
    story: 'Behind the potato sacks in grandpa Lesław\'s cellar an old railway begins. Łatka and Mila hop into the cart and race down into the mine: through galleries, crystal caverns and over an underground lake — all the way to daylight.',
    keys: 'A / D or ← → — lean in the bends · Q / E — pick a track at a switch · Space — jump · S or ↓ (hold) — duck',
    keys_t: 'Left thumb — lean · on-screen arrows — the switch · paw — jump · "Duck" (hold) — under a beam',
    time: (t) => `Time: ${t}`, bones: (n) => `Bones: ${n}`, left: (m) => `To the exit: ${m} m`, duck: 'Duck',
    h_start: 'The cart runs by itself. Lean into the bends or it will leave the rails.', h_lean: 'A bend! Lean the way it turns.', h_beam: 'A low beam — duck!', h_rock: 'Rocks on the track — jump!',
    h_gap: 'A gap in the track — jump!', h_swing: 'A swinging log! Duck when it is over the rails.', h_tub: 'A tub is rolling ahead of you — jump over it!', colBar: (m) => `CAVE-IN · ${m} m`, h_fork: 'A switch! Q — left track, E — right track.', h_fork_t: 'A switch! Tap an arrow to pick a track.', swL: 'left track', swR: 'right track', h_collapse: 'CAVE-IN! Nothing must stop you now!', h_exit: 'Daylight ahead!',
    boost: 'TURBO! Hold on!', h_boost: 'A lightning bolt over the track! Jump for it and the cart speeds up.', cueJump: '▲ JUMP', cueDuck: '▼ DUCK', hit: 'Bump!', derail: 'The cart left the rails!', fell: 'A hole in the track!', caught: 'The cave-in caught you!', left_t: 'Left track', right_t: 'Right track',
    k_place: 'The mine', p0: 'Piwnica dziadka Lesława', p1: 'Stara Sztolnia', p2: 'Kryształowa Grota', p3: 'Grzybowa Galeria', p4: 'Wielka Hala', p5: 'Zawalisko', p6: 'Ogród dziadka',
    winT: 'Out in the open!', winX: (t, b, s) => `The cart shot out of the hillside straight into the haystack in grandpa Lesław's garden. Time: ${t} · bones: ${b}. ${s}`,
    loseT: 'End of the ride…', loseX: (m) => `The cart is stuck ${m} m short of the exit. Grandpa Lesław will come down with a torch — try again!`,
  },
};
let lang = 'pl';
const isTouch = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
const T = (k, ...a) => { const v = (isTouch && TXT[lang][k + '_t']) || TXT[lang][k]; return typeof v === 'function' ? v(...a) : v; };

// ------------------------------------------------------------------ renderer
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050403);
const camera = new THREE.PerspectiveCamera(66, 1, 0.15, 900);
let composer = null;
if (HQ) {                                                    // lanterns, crystals and the daylight at the end glow
  const PV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: PV, fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); c.rgb = min(max(c.rgb, 0.0), 30.0); if (!(c.r + c.g + c.b < 1e5)) c.rgb = vec3(0.0); gl_FragColor = vec4(c.rgb, 1.0); }' }));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.7, 1.0));
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: PV, fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; float v = 1.0 - dot(q, q) * 0.9; c.rgb *= v * v; gl_FragColor = vec4(max(c.rgb, 0.0), 1.0); }' }));
  composer.addPass(new OutputPass());
}
const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
function resize() { const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(pixelRatio); composer.setSize(w, h); } }
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ the line
const END = 1640, OUT = END + 7, COL0 = 1180, COL1 = 1520;                 // the mouth of the mine; where the rails stop; the stretch that caves in
const CAV = [{ a: 300, b: 490, r: 25 }, { a: 556, b: 690, r: 14 }, { a: 900, b: 1110, r: 29 }];      // caverns: from, to, radius
const FORKS = [{ a: 574, b: 672, off: -7.5, dy: -2.2 }, { a: 936, b: 1074, off: 10, dy: 3.2 }];       // switches: the side track swings off by `off`, climbs or dips by `dy`, and comes back
// the swing of the line runs on its own clock, which slows to a stop before the mouth: the track straightens out gently
// instead of being pulled back to the middle (which bent it sharply enough to throw the cart at any speed)
const swingS = (s) => { const S0 = END - 200, L = 150, u = clamp((s - S0) / L, 0, 1); return s < S0 ? s : S0 + L * (u - u * u / 2); };
const cx = (s) => { const q = swingS(s); return sm(0, 70, s) * (34 * Math.sin(q * 0.0052) + 16 * Math.sin(q * 0.0123 + 1.1) + 7 * Math.sin(q * 0.031 + 0.5)); };
const trackY = (s) => -0.042 * Math.max(0, s) + 6 * Math.sin(s * 0.011 + 0.4) * sm(80, 200, s) + 3 * Math.sin(s * 0.027) * sm(250, 400, s) - 24 * sm(700, 772, s) + 1.3 * sm(END - 16, END, s);
const bell = (f, s) => sm(f.a, f.a + 36, s) * (1 - sm(f.b - 36, f.b, s));
const lat = (s, br) => (br ? FORKS[br - 1].off * bell(FORKS[br - 1], s) : 0), bry = (s, br) => (br ? FORKS[br - 1].dy * bell(FORKS[br - 1], s) : 0);
const px = (s, br) => cx(s) + lat(s, br), py = (s, br) => trackY(s) + bry(s, br);
const dxAt = (s, br) => (px(s + 0.6, br) - px(s - 0.6, br)) / 1.2, dyAt = (s, br) => (py(s + 0.6, br) - py(s - 0.6, br)) / 1.2, curveAt = (s, br) => (px(s + 3, br) - 2 * px(s, br) + px(s - 3, br)) / 9;
const caveR = (s) => { let r = 3.15; for (const c of CAV) r = Math.max(r, lerp(3.15, c.r, sm(c.a, c.a + 34, s) * (1 - sm(c.b - 34, c.b, s)))); return r; };
const forkAt = (s) => (s > FORKS[0].a && s < FORKS[0].b ? 1 : s > FORKS[1].a && s < FORKS[1].b ? 2 : 0);

const G = { mode: 'load', t: 0, time: 0, s: 0, v: 0, br: 0, jy: 0, vy: 0, tilt: 0, tiltT: 0, duck: 0, lives: 3, bones: 0, inv: 0, shake: 0, endT: 0, hints: new Set(), bot: false, places: 0, streak: 0, streakT: 0, col: 0, colS: 0, noHit: false };
const keys = {}, touch = { x: 0, duck: false }, input = { x: 0, duck: false };
const audio = new AudioSys();
let dog, cat, tex, pAdd, pAlpha, sun, hemi, RU, cart, cartLight, boneMesh, tiltEl, sky;
const boosts = [], obs = [], items = [], glow = [], glowL = [], boulders = [], bats = [], people = [], puppies = [];
const dummy = new THREE.Object3D(), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpC = new THREE.Color();
const SUN = new THREE.Vector3(0.35, 0.62, -0.7).normalize();
const P3 = (s, br, out = tmpV) => out.set(px(s, br), py(s, br), -s);
const HAY = { s: OUT + 22, x: 0, y: 0 };
// moving hazards: a log on chains swings across the gallery (it only has to be ducked while it hangs over the rails);
// a tub starts to roll when the cart comes up behind it, and has to be jumped wherever it is caught
const SW_L = 1.6, SW_A = 0.8, SW_W = 2.6, TUB_RUN = 10, FALL_T = 1.0;
const swingA = (o, t) => SW_A * Math.sin(SW_W * t + o.ph), swingLow = (o, t, m = 0.8) => Math.abs(SW_L * Math.sin(swingA(o, t))) < m;
const oS = (o) => (o.type === 'tub' ? o.p : o.s), HN = { beam: 'h_beam', rock: 'h_rock', gap: 'h_gap', swing: 'h_swing', tub: 'h_tub' };
const swings = [], tubs = [], rollers = [];

// a small figure; arm: which arm is raised (0 = neither)
function person(jacket, hat, pants = 0x3a3f4a, sc = 1, arm = 1, extra) {
  const B = new Builder(jacket & 255); for (const sx of [-1, 1]) { B.box(0.15, 0.5, 0.18, sx * 0.1, 0, 0, pants); B.box(0.17, 0.09, 0.26, sx * 0.1, 0, 0.03, 0x2a2420); }
  B.cyl(0.19, 0.23, 0.56, 0, 0.5, 0, jacket, 9);
  for (const sx of [-1, 1]) { const g = new THREE.BoxGeometry(0.12, 0.5, 0.13); if (sx === arm) { g.translate(0, 0.25, 0); g.rotateZ(-sx * 0.5); B.add(g, jacket, sx * 0.27, 0.92, 0); B.blob(0.07, sx * 0.53, 1.38, 0, 0xf0c7a2); } else { B.add(g, jacket, sx * 0.28, 0.78, 0); B.blob(0.07, sx * 0.28, 0.5, 0, 0xf0c7a2); } }
  B.blob(0.17, 0, 1.24, 0, 0xf0c7a2); B.cyl(0.19, 0.19, 0.07, 0, 1.36, 0, hat, 9); B.box(0.2, 0.03, 0.16, 0, 1.36, 0.16, hat); if (extra) extra(B);
  const m = B.mesh(); m.scale.setScalar(sc); return m;
}
const grandpa = (sc = 1.08) => person(0x5d6b4a, 0x4a4238, 0x4a4238, sc, 1, (B) => { B.box(0.2, 0.04, 0.05, 0, 1.16, 0.15, 0xe9e6de); B.blob(0.07, 0.12, 1.3, 0.02, 0xe9e6de, 0.9); B.blob(0.07, -0.12, 1.3, 0.02, 0xe9e6de, 0.9); });      // grey moustache and side-whiskers under a flat cap

// ------------------------------------------------------------------ the mine
function buildMine() {
  RU = makeUniforms(); patchMat(worldMat, RU, { grain: 0.35 });
  const R = rng(73);
  // ---- lights: a dim glow everywhere, the cart's lantern, and three coloured lights that follow the nearest glowing things
  hemi = new THREE.HemisphereLight(0x8a93b0, 0x3a2c22, 0.5); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d8, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 220; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffffff, 0, 46, 1.7); scene.add(l); glowL.push(l); }
  scene.fog = new THREE.FogExp2(0x0a0705, 0.024); fogUniforms.uFogColor.value.copy(scene.fog.color); fogUniforms.uFogDensity.value = 0.024;
  sky = daySky(renderer, scene, SUN, { gain: 0.4, size: 800, turbidity: 2.4, rayleigh: 2.2 }); scene.environmentIntensity = 0.12;
  // ---- the rock: one long tube, narrow in the galleries, swelling into the caverns
  { const NA = 26, DS = 1.25, n = Math.floor((END + 1 - 2) / DS), pos = [], col = [], ix = [], uvs = [];
    for (let i = 0; i <= n; i++) { const s = 2 + i * DS, r = caveR(s), big = sm(4, 9, r), c = cx(s) + (forkAt(s) ? FORKS[forkAt(s) - 1].off * 0.5 * bell(FORKS[forkAt(s) - 1], s) : 0), y0 = trackY(s) + 1.35 - big * r * 0.18, mouth = sm(END - 30, END, s);
      for (let j = 0; j <= NA; j++) { const th = j / NA * Math.PI * 2, nz = fbm(s * 0.07 + Math.cos(th) * 1.7, Math.sin(th) * 1.7 + s * 0.03, 3, 9), rr = r * (0.8 + nz * 0.5) * (1 + big * 0.12 * Math.sin(th * 3 + s * 0.05)) * (1 + (fbm(s * 0.55 + Math.cos(th) * 5, Math.sin(th) * 5 - s * 0.35, 2, 37) - 0.5) * lerp(0.2, 0.1, big));      // pick marks and broken faces
        let x = Math.cos(th) * rr * (1 + big * 0.25), y = Math.sin(th) * rr * (1 - big * 0.1); if (big < 0.5) y = Math.max(y, -1.72 - nz * 0.25);                // galleries have a floor just under the sleepers
        pos.push(c + x, y0 + y, -s); uvs.push(j / NA * Math.max(3, Math.round(r * 1.1)), s / 5.5); const st = 0.72 + 0.28 * Math.sin((y0 + y) * 1.7 + nz * 6), nf = fbm(s * 0.9 + th * 3.1, th * 4.7 - s * 0.4, 2, 23), b = (0.34 + nz * nz * 0.75 + nf * 0.3) * st * (y < -1.5 ? 0.6 : 1) * lerp(0.85, 2.1, big); col.push(b * lerp(0.86, 0.8, big) + mouth * 0.12, b * lerp(0.8, 0.86, big) + mouth * 0.12, b * lerp(0.76, 1.0, big) + mouth * 0.1); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(ix); g.computeVertexNormals();
    const rockTex = canvasTex(512, 512, (c, w, h) => { const r = rng(61), wrap = (fn) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.save(); c.translate(ox, oy); fn(); c.restore(); } }; c.fillStyle = '#5c544c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, q = 12 + r() * 60, d = r() < 0.55, a = 0.1 + r() * 0.2; wrap(() => { const g2 = c.createRadialGradient(x, y, 0, x, y, q); g2.addColorStop(0, d ? `rgba(20,16,14,${a})` : `rgba(150,138,124,${a})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x - q, y - q, q * 2, q * 2); }); }      // mottling
      for (let i = 0; i < 46; i++) { const pts = []; let x = r() * w, y = r() * h, a = r() * 6.28; for (let k = 0; k < 7 + r() * 8; k++) { pts.push([x, y]); a += (r() - 0.5) * 1.2; x += Math.cos(a) * (10 + r() * 22); y += Math.sin(a) * (10 + r() * 22); } const lw = 0.8 + r() * 1.8; wrap(() => { c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = 'rgba(12,9,8,0.75)'; c.lineWidth = lw; c.stroke(); c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0] + 1.4, q[1] + 1.4) : c.moveTo(q[0] + 1.4, q[1] + 1.4))); c.strokeStyle = 'rgba(190,176,160,0.12)'; c.lineWidth = 1; c.stroke(); }); }      // cracks with a lit lip
      for (let i = 0; i < 3; i++) { const pts = []; let x = r() * w, y = r() * h, a = r() * 6.28; for (let k = 0; k < 14; k++) { pts.push([x, y]); a += (r() - 0.5) * 0.6; x += Math.cos(a) * 34; y += Math.sin(a) * 34; } wrap(() => { c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = 'rgba(214,208,198,0.26)'; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(214,208,198,0.07)'; c.lineWidth = 6; c.stroke(); }); }      // quartz veins
      { const y = h * 0.37; wrap(() => { c.fillStyle = 'rgba(8,8,10,0.6)'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.0245) * 12 + Math.sin(x * 0.11) * 3); for (let x = w; x >= 0; x -= 16) c.lineTo(x, y + 26 + Math.sin(x * 0.0245) * 12 + Math.sin(x * 0.07) * 4); c.fill(); }); }      // a seam of coal
      for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? `rgba(15,12,10,${0.15 + r() * 0.3})` : `rgba(200,188,170,${0.08 + r() * 0.2})`; c.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
      for (let i = 0; i < 9; i++) { const y = r() * h, t2 = 3 + r() * 9; wrap(() => { c.fillStyle = `rgba(28,22,18,${0.12 + r() * 0.14})`; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 9); for (let x = w; x >= 0; x -= 32) c.lineTo(x, y + t2 + Math.sin(x * 0.02 + i) * 9); c.fill(); }); } }, 1, 1);      // darker seams
    const m = new THREE.Mesh(g, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, map: rockTex, roughness: 0.93, flatShading: true, side: THREE.DoubleSide }), RU, { grain: 0.35, gs: 0.6 })); m.frustumCulled = false; scene.add(m); G.rock = m; }
  const wallAt = (s, th, k = 0.97) => { const r = caveR(s), big = sm(4, 9, r), c = cx(s) + (forkAt(s) ? FORKS[forkAt(s) - 1].off * 0.5 * bell(FORKS[forkAt(s) - 1], s) : 0), y0 = trackY(s) + 1.35 - big * r * 0.18, nz = fbm(s * 0.07 + Math.cos(th) * 1.7, Math.sin(th) * 1.7 + s * 0.03, 3, 9), rr = r * (0.8 + nz * 0.5) * (1 + big * 0.12 * Math.sin(th * 3 + s * 0.05)) * k; return [c + Math.cos(th) * rr * (1 + big * 0.25), y0 + Math.sin(th) * rr * (1 - big * 0.1), -s, r]; };
  // ---- stalactites and stalagmites
  { const up = new THREE.ConeGeometry(0.5, 1, 6).translate(0, 0.5, 0), list = []; for (let i = 0; i < (HQ ? 900 : 500); i++) { const s = 30 + R() * (END - 90), r = caveR(s), big = r > 6, top = R() < 0.7, th = top ? Math.PI * (0.22 + R() * 0.56) : Math.PI * (1.2 + R() * 0.6); if (!big && !top) continue; const w = wallAt(s, th, 1.0); if (!big && Math.abs(w[0] - cx(s)) < 1.1) continue; list.push([w, top, (big ? 0.6 + R() * R() * 5 : 0.25 + R() * 0.55), 0.35 + R() * 0.5]); }
    const m = new THREE.InstancedMesh(up, new THREE.MeshStandardMaterial({ color: 0x6b5d50, roughness: 0.9 }), list.length); list.forEach(([w, top, len, wd], i) => { dummy.position.set(w[0], w[1], w[2]); dummy.rotation.set(top ? Math.PI : 0, R() * 6, (R() - 0.5) * 0.2); dummy.scale.set(wd * Math.min(1, len * 0.6), len, wd * Math.min(1, len * 0.6)); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, tmpC.setScalar(0.7 + R() * 0.5)); }); m.frustumCulled = false; scene.add(m); }
  // ---- crystals in the first cavern and its side gallery, glowing mushrooms in the second, gold veins in the third
  { const cry = new THREE.ConeGeometry(0.28, 1.6, 5).translate(0, 0.8, 0), mush = new THREE.SphereGeometry(0.3, 8, 6, 0, 6.3, 0, 1.6), lc = [], lm = [];
    const PAL = [[0.4, 2.6, 4.2], [3.4, 0.7, 3.8], [0.5, 3.6, 1.6], [3.8, 2.6, 0.5]];
    for (let i = 0; i < 96; i++) { const c = CAV[i % 3 === 2 ? 2 : 0], s = c.a + 12 + R() * (c.b - c.a - 24), th = R() * 6.28, col = i % 3 === 2 ? PAL[3] : PAL[(R() * 3) | 0], big2 = 0.7 + R() * R() * 2.4, nC = 4 + ((R() * 6) | 0); for (let k = 0; k < nC; k++) { const w = wallAt(s + (R() - 0.5) * 1.6, th + (R() - 0.5) * 0.12, 0.99); lc.push([w, th + (R() - 0.5) * 1.1, big2 * (k ? 0.3 + R() * 0.6 : 1), col]); if (k === 0 && i % 2 === 0) glow.push({ x: w[0], y: w[1], z: w[2], c: col }); } }      // each cluster: one tall crystal with smaller ones fanned round it
    for (let i = 0; i < 420; i++) { const c = CAV[1], s = c.a + 8 + R() * (c.b - c.a - 16), th = Math.PI * (0.9 + R() * 1.2), w = wallAt(s, th, 0.99); lm.push([w, 0.5 + R() * 1.6, R() < 0.7 ? [0.5, 3.4, 2.2] : [2.6, 1.0, 3.6]]); if (i % 12 === 0) glow.push({ x: w[0], y: w[1] + 0.4, z: w[2], c: [0.5, 3.2, 2.2] }); }
    const mc = new THREE.InstancedMesh(cry, new THREE.MeshBasicMaterial({ color: 0xffffff }), lc.length); lc.forEach(([w, th, sc2, col], i) => { dummy.position.set(w[0], w[1], w[2]); dummy.rotation.set(0, 0, th + Math.PI / 2 + (R() - 0.5) * 0.9); dummy.rotateY(R() * 6); dummy.scale.set(sc2 * 0.8, sc2, sc2 * 0.8); dummy.updateMatrix(); mc.setMatrixAt(i, dummy.matrix); mc.setColorAt(i, tmpC.setRGB(col[0] * 0.5, col[1] * 0.5, col[2] * 0.5)); }); mc.frustumCulled = false; scene.add(mc);
    const mm = new THREE.InstancedMesh(mush, new THREE.MeshBasicMaterial({ color: 0xffffff }), lm.length); lm.forEach(([w, sc2, col], i) => { dummy.position.set(w[0], w[1], w[2]); dummy.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5); dummy.scale.setScalar(sc2); dummy.updateMatrix(); mm.setMatrixAt(i, dummy.matrix); mm.setColorAt(i, tmpC.setRGB(col[0] * 0.45, col[1] * 0.45, col[2] * 0.45)); }); mm.frustumCulled = false; scene.add(mm); }
  // ---- underground water under the first and the third cavern
  for (const [c, k] of [[CAV[0], 0.62], [CAV[2], 0.7]]) { const sM = (c.a + c.b) / 2, y = trackY(sM) + 1.35 - c.r * 0.18 - c.r * k, m = new THREE.Mesh(new THREE.PlaneGeometry(c.r * 5, c.b - c.a + 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x06202a, roughness: 0.06, metalness: 0.2, emissive: 0x0a3a44, emissiveIntensity: 0.5 })); m.position.set(cx(sM), y, -sM); scene.add(m); c.water = y; }
  // ---- the track: rails and sleepers on every branch, trestles where the floor falls away, timber sets in the galleries
  const GAPS = [], inGap = (s, br) => GAPS.some((g) => g.br === br && s > g.s && s < g.s + g.len);
  { const Rh = rng(11);                                                                                   // hazards first: the rails need to know where the gaps are
    for (let s = 120; s < END - 130; s += 27 + Rh() * 16) { const fk = forkAt(s + 14) || forkAt(s - 14); if (fk || (s > FORKS[0].a - 40 && s < FORKS[0].a + 6) || (s > FORKS[1].a - 40 && s < FORKS[1].a + 6) || (s > COL0 - 12 && s < COL0 + 62)) continue; const r = caveR(s), q = Rh();
      if (r > 8) { const len = 3.6 + Rh() * 1.8; obs.push({ type: 'gap', s, len, br: 0 }); GAPS.push({ s, len, br: 0 }); } else if (r < 3.6) obs.push({ type: q < 0.5 ? 'beam' : 'rock', s, br: 0 }); }
    for (const [fi, list] of [[1, [['beam', 0.3], ['rock', 0.62]]], [2, [['gap', 0.3], ['rock', 0.5], ['gap', 0.7]]]]) { const f = FORKS[fi - 1]; for (const [type, k] of list) { const s = lerp(f.a + 36, f.b - 36, k), o = { type, s, br: fi, len: 4.2 }; obs.push(o); if (type === 'gap') GAPS.push({ s, len: 4.2, br: fi }); } }
    for (const [type, s] of [['beam', 604], ['rock', 640], ['rock', 980], ['beam', 1030]]) obs.push({ type, s, br: 0 });
    // bolts: each hangs a little way past one hazard, and nothing stands on the main line for the 75 m the sprint lasts
    G.boostS = []; for (let s0 = 160; s0 < END - 150; s0 += 150) { let p2 = s0; for (let k = 0; k < 6; k++) { const o = obs.find((q) => q.br === 0 && p2 > q.s - 14 && p2 < q.s + (q.len || 0) + 12), f = FORKS.find((q) => p2 > q.a - 16 && p2 < q.b + 6); if (o) p2 = o.s + (o.len || 0) + 12; else if (f) p2 = f.b + 8; else break; }
      { const fk2 = FORKS.find((q) => q.a > p2 - 4 && q.a < p2 + 80); if (fk2) p2 = fk2.b + 8; }                                    // never a sprint into a switch: wait until the tracks have joined again
      if (p2 > COL0 - 90 && p2 < COL0 + 10) p2 = COL0 + 14; if (p2 > END - 150 || G.boostS.some((q) => Math.abs(q - p2) < 90)) continue;
      for (let i = obs.length - 1; i >= 0; i--) if (obs[i].br === 0 && obs[i].s > p2 && obs[i].s < p2 + 76 && !FORKS.some((q) => obs[i].s > q.a && obs[i].s < q.b)) { const o = obs[i]; obs.splice(i, 1); const gi = GAPS.findIndex((q) => q.br === 0 && q.s === o.s); if (gi >= 0) GAPS.splice(gi, 1); }
      G.boostS.push(p2); } }
  { for (const o of obs) { if (o.br !== 0 || o.s < 800 || caveR(o.s) > 3.6) continue;                      // second half: the beams in the galleries swing, and a rock with room behind it is a tub that rolls
      if (o.type === 'beam') { o.type = 'swing'; o.ph = o.s * 1.7; }
      else if (o.type === 'rock' && caveR(o.s + TUB_RUN + 4) < 3.6 && !obs.some((q) => q !== o && q.br === 0 && q.s > o.s && q.s < o.s + 44) && !G.boostS.some((q) => q > o.s - 6 && q < o.s + 46 && Math.abs(q - o.s - TUB_RUN) > 3.5) && !(o.s > COL0 - 80 && o.s < COL0 + 20)) { o.type = 'tub'; o.p = o.s; } }
    obs.push({ type: 'tub', s: END - 100, p: END - 100, br: 0 }, { type: 'swing', s: END - 52, ph: 2.1, br: 0 }); }      // and two more on the last straight
  { const rail = new THREE.BoxGeometry(0.07, 0.1, 1.06), sleeper = new THREE.BoxGeometry(1.5, 0.09, 0.2), post = new THREE.BoxGeometry(0.22, 1, 0.22).translate(0, -0.5, 0), lr = [], ls = [], lp = [];
    const lay = (a, b, br) => { for (let s = a; s < b; s += 1) { if (inGap(s + 0.5, br)) continue; lr.push([s, br]); } for (let s = a; s < b; s += 0.85) { if (inGap(s, br)) continue; ls.push([s, br]); } for (let s = Math.ceil(a / 5) * 5; s < b; s += 5) if (caveR(s) > 5 || s > END) lp.push([s, br]); };
    lay(-7, OUT, 0); FORKS.forEach((f, i) => lay(f.a + 2, f.b - 2, i + 1));
    const steel = new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: 0.35, metalness: 0.85 }), wood = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.9 });
    const mr = new THREE.InstancedMesh(rail, steel, lr.length * 2); lr.forEach(([s, br], i) => { for (const sd of [-1, 1]) { P3(s, br, dummy.position); dummy.lookAt(P3(s + 1, br, tmpV2)); dummy.translateX(sd * 0.45); dummy.translateZ(0.5); dummy.translateY(0.1); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); mr.setMatrixAt(i * 2 + (sd > 0 ? 1 : 0), dummy.matrix); } }); mr.frustumCulled = false; scene.add(mr);
    const ms = new THREE.InstancedMesh(sleeper, wood, ls.length); ls.forEach(([s, br], i) => { P3(s, br, dummy.position); dummy.lookAt(P3(s + 1, br, tmpV2)); dummy.updateMatrix(); ms.setMatrixAt(i, dummy.matrix); }); ms.frustumCulled = false; scene.add(ms);
    const mp = new THREE.InstancedMesh(post, wood, lp.length * 2); lp.forEach(([s, br], i) => { for (const sd of [-1, 1]) { dummy.position.set(px(s, br) + sd * 0.62, py(s, br) - 0.05, -s); dummy.rotation.set(0, 0, sd * 0.07); const h = s > END ? 2.2 : Math.min(60, caveR(s) * 1.4 + 6); dummy.scale.set(1, h, 1); dummy.updateMatrix(); mp.setMatrixAt(i * 2 + (sd > 0 ? 1 : 0), dummy.matrix); } }); mp.frustumCulled = false; scene.add(mp);
    { const bar = new THREE.BoxGeometry(0.11, 0.11, 1), lb = [], add = (ax, ay, az, bx, by, bz) => lb.push([ax, ay, az, bx, by, bz]); for (const [s2, br] of lp) { if (s2 > END) continue; const x0 = px(s2, br), y0 = py(s2, br) - 0.1, depth = Math.min(34, caveR(s2) * 1.4 + 6);
        for (let d = 2.6; d < depth; d += 4.6) { add(x0 - 0.62 - d * 0.07, y0 - d, -s2, x0 + 0.62 + d * 0.07, y0 - d, -s2); if (d + 4.6 < depth) { add(x0 - 0.62 - d * 0.07, y0 - d, -s2, x0 + 0.62 + (d + 4.6) * 0.07, y0 - d - 4.6, -s2); } }      // ties and a diagonal across each bent
        if (lp.some((q) => q[1] === br && q[0] === s2 + 5)) { for (const sd of [-1, 1]) { add(x0 + sd * 0.62, y0 - 0.18, -s2, px(s2 + 5, br) + sd * 0.62, py(s2 + 5, br) - 0.28, -s2 - 5); add(x0 + sd * 0.7, y0 - 0.6, -s2, px(s2 + 5, br) + sd * 1.0, py(s2 + 5, br) - 5.4, -s2 - 5); } } }      // stringers under the sleepers, braces from bent to bent
      const mb = new THREE.InstancedMesh(bar, wood, lb.length); lb.forEach(([ax, ay, az, bx, by, bz], i) => { dummy.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); dummy.lookAt(tmpV2.set(bx, by, bz)); dummy.scale.set(1, 1, Math.hypot(bx - ax, by - ay, bz - az)); dummy.updateMatrix(); mb.setMatrixAt(i, dummy.matrix); }); mb.frustumCulled = false; scene.add(mb); }
    // a bed of ballast under the track in the galleries
    { const pp = [], cc = [], ii = [], PR = [[-1.75, -0.4], [-1.05, -0.05], [1.05, -0.05], [1.75, -0.4]]; let rowI = 0, prev = false; for (let s2 = 4; s2 < END + 1; s2 += 1) { const ok = caveR(s2) < 3.6; if (ok) { const hd = Math.atan(dxAt(s2, 0)), cs = Math.cos(hd), sn = Math.sin(hd); PR.forEach(([ox, oy], j) => { pp.push(px(s2, 0) + ox * cs, py(s2, 0) + oy, -s2 + ox * sn); const q = 0.085 + Rh2(s2 * 4 + j) * 0.07; cc.push(q * 1.08, q, q * 0.9); }); if (prev) for (let j = 0; j < 3; j++) { const a = (rowI - 1) * 4 + j; ii.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } rowI++; } prev = ok; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(ii); g.computeVertexNormals(); const m = new THREE.Mesh(g, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), RU, { grain: 1.3, gs: 2.2 })); m.frustumCulled = false; scene.add(m); }
    // an old water pipe along the left wall, boards lagging the roof between the timber sets, specks of ore that catch the lantern
    { const pipe = new THREE.CylinderGeometry(0.07, 0.07, 1.04, 7).rotateX(Math.PI / 2), lpz = [], plank = new THREE.BoxGeometry(0.34, 0.05, 4.4), lpl = [], Rq = rng(44); for (let s2 = 10; s2 < END - 4; s2 += 1) if (caveR(s2) < 3.6 && caveR(s2 + 1) < 3.6) lpz.push(s2);
      const mp2 = new THREE.InstancedMesh(pipe, new THREE.MeshStandardMaterial({ color: 0x6a4a36, roughness: 0.55, metalness: 0.6 }), lpz.length); lpz.forEach((s2, i) => { P3(s2, 0, dummy.position); dummy.lookAt(P3(s2 + 1, 0, tmpV2)); dummy.translateX(2.3); dummy.translateY(2.45); dummy.translateZ(0.5); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); mp2.setMatrixAt(i, dummy.matrix); }); mp2.frustumCulled = false; scene.add(mp2);
      for (let s2 = 12; s2 < END - 12; s2 += 8.5) { if (caveR(s2) > 3.6 || caveR(s2 + 8.5) > 3.6 || Rq() < 0.45) continue; for (let k = -3; k <= 3; k++) if (Rq() < 0.82) lpl.push([s2 + 4.25, k * 0.56, Rq()]); }
      const mk2 = new THREE.InstancedMesh(plank, new THREE.MeshStandardMaterial({ color: 0x4f3a28, roughness: 0.95 }), lpl.length); lpl.forEach(([s2, ox, q], i) => { P3(s2 - 2.1, 0, dummy.position); dummy.lookAt(P3(s2 + 2.1, 0, tmpV2)); dummy.translateX(ox); dummy.translateY(3.02 + q * 0.05); dummy.translateZ(2.1); dummy.rotateZ((q - 0.5) * 0.12); dummy.scale.set(1, 1, 0.97); dummy.updateMatrix(); mk2.setMatrixAt(i, dummy.matrix); mk2.setColorAt(i, tmpC.setScalar(0.7 + q * 0.5)); }); mk2.frustumCulled = false; scene.add(mk2);
      const ore = new THREE.OctahedronGeometry(0.045), lo = []; for (let i = 0; i < 700; i++) { const s2 = 20 + Rq() * (END - 60); if (caveR(s2) > 3.6) continue; lo.push(wallAt(s2, Rq() * Math.PI * 1.2 - 0.1 * Math.PI, 0.985)); }
      const mo = new THREE.InstancedMesh(ore, new THREE.MeshBasicMaterial({ color: 0xffffff }), lo.length); lo.forEach((w, i) => { dummy.position.set(w[0], w[1], w[2]); dummy.rotation.set(Rq() * 6, Rq() * 6, 0); dummy.scale.setScalar(0.6 + Rq() * 1.6); dummy.updateMatrix(); mo.setMatrixAt(i, dummy.matrix); const gold = Rq() < 0.6; mo.setColorAt(i, tmpC.setRGB(gold ? 2.2 : 1.3, gold ? 1.6 : 1.5, gold ? 0.5 : 1.8)); }); mo.frustumCulled = false; scene.add(mo); }
    // timber sets, and a lantern on every third
    const Bf = new Builder(3); for (const sx of [-1, 1]) { const g2 = new THREE.CylinderGeometry(0.12, 0.15, 3.5, 9); g2.rotateZ(-sx * 0.06); Bf.add(g2, 0x5a4230, sx * 2.0, 1.3, 0); const w2 = new THREE.BoxGeometry(0.3, 0.1, 0.3); Bf.add(w2, 0x6b5238, sx * 1.92, 2.98, 0); } { const g2 = new THREE.CylinderGeometry(0.14, 0.15, 4.7, 9); g2.rotateZ(Math.PI / 2); Bf.add(g2, 0x5a4230, 0, 3.12, 0); } for (const sx of [-1, 1]) { const g2 = new THREE.CylinderGeometry(0.06, 0.07, 1.0, 7); g2.rotateZ(sx * 0.8); Bf.add(g2, 0x4a3524, sx * 1.6, 2.72, 0); }
    const fg = Bf.mesh().geometry, lf = [], ll = []; for (let s = 12; s < END - 2; s += 8.5) if (caveR(s) < 3.6) { lf.push(s); if (lf.length % 3 === 0) ll.push(s); }
    const mf = new THREE.InstancedMesh(fg, worldMat, lf.length); lf.forEach((s, i) => { P3(s, 0, dummy.position); dummy.rotation.set((Rh2(i * 3) - 0.5) * 0.07, Math.atan(dxAt(s, 0)) * -1, (Rh2(i * 3 + 1) - 0.5) * 0.05); dummy.scale.set(1 + (Rh2(i * 3 + 2) - 0.5) * 0.08, 1, 1); dummy.updateMatrix(); mf.setMatrixAt(i, dummy.matrix); mf.setColorAt(i, tmpC.setScalar(0.72 + Rh2(i * 7) * 0.5)); }); mf.frustumCulled = false; scene.add(mf);
    const lg = new THREE.SphereGeometry(0.085, 10, 8), ml = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.6, 1.3) }), ll.length); ll.forEach((s, i) => { dummy.position.set(px(s, 0) + 1.6, py(s, 0) + 2.55, -s); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1.25, 1); dummy.updateMatrix(); ml.setMatrixAt(i, dummy.matrix); glow.push({ x: px(s, 0) + 1.6, y: py(s, 0) + 2.4, z: -s, c: [4, 2.2, 0.8], lamp: true }); });
    { const seg = new THREE.CylinderGeometry(0.014, 0.014, 1.03, 4).rotateX(Math.PI / 2), lc2 = []; for (let i = 0; i < lf.length - 1; i++) { if (lf[i + 1] - lf[i] > 9) continue; for (let k = 0; k < 8; k++) lc2.push([lf[i], k]); }
      const cy2 = (s0, t2) => py(s0 + t2 * 8.5, 0) + 2.9 - 0.3 * 4 * t2 * (1 - t2), mc2 = new THREE.InstancedMesh(seg, new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.8 }), lc2.length + ll.length); lc2.forEach(([s0, k], i) => { const t0 = k / 8, t1 = (k + 1) / 8, sa = s0 + t0 * 8.5, sb = s0 + t1 * 8.5; dummy.position.set(px(sa, 0) + 1.6, cy2(s0, t0), -sa); dummy.lookAt(tmpV2.set(px(sb, 0) + 1.6, cy2(s0, t1), -sb)); dummy.translateZ(0.53); dummy.scale.set(1, 1, 1.04); dummy.updateMatrix(); mc2.setMatrixAt(i, dummy.matrix); });
      ll.forEach((s2, i) => { dummy.position.set(px(s2, 0) + 1.6, py(s2, 0) + 2.75, -s2); dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 0.3); dummy.updateMatrix(); mc2.setMatrixAt(lc2.length + i, dummy.matrix); }); mc2.frustumCulled = false; scene.add(mc2); }
    ml.frustumCulled = false; scene.add(ml); G.lampM = ml.material; G.lampS = ll;
    { const hc = document.createElement('canvas'); hc.width = hc.height = 64; const hx = hc.getContext('2d'), gr = hx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,150,1)'); gr.addColorStop(0.25, 'rgba(255,170,80,0.45)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); hx.fillStyle = gr; hx.fillRect(0, 0, 64, 64); const ht = new THREE.CanvasTexture(hc), hm = new THREE.SpriteMaterial({ map: ht, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 });
      G.haloM = hm; for (const s2 of ll) { const sp = new THREE.Sprite(hm); sp.position.set(px(s2, 0) + 1.6, py(s2, 0) + 2.55, -s2); sp.scale.setScalar(1.9); scene.add(sp); } }
    { const Bc = new Builder(8); Bc.box(0.7, 0.6, 0.7, 0, 0, 0, 0x7a5636); Bc.box(0.74, 0.06, 0.74, 0, 0.27, 0, 0x4a3524); Bc.box(0.5, 0.45, 0.5, 0.15, 0.6, 0.05, 0x8a6240, 0.4);
      const Bo = new Builder(9); for (let k = 0; k < 6; k++) Bo.blob(0.2 + Rh2(k + 20) * 0.2, (Rh2(k + 30) - 0.5) * 0.8, 0.12 + Rh2(k + 40) * 0.25, (Rh2(k + 50) - 0.5) * 0.6, k % 3 ? 0x5a534c : 0xc9a13a, 0.8); const Bk = new Builder(10); Bk.cyl(0.32, 0.32, 0.8, 0, 0, 0, 0x6b4a2e, 10); Bk.cyl(0.335, 0.335, 0.06, 0, 0.18, 0, 0x2a2a2a, 10); Bk.cyl(0.335, 0.335, 0.06, 0, 0.58, 0, 0x2a2a2a, 10);
      const geos = [Bc.mesh().geometry, Bo.mesh().geometry, Bk.mesh().geometry], lists = [[], [], []], Rp = rng(27); for (let s = 24; s < END - 20; s += 6 + Rp() * 14) { if (caveR(s) > 3.6) continue; const sd = Rp() < 0.5 ? -1 : 1; lists[(Rp() * 3) | 0].push([px(s, 0) + sd * (1.75 + Rp() * 0.35), py(s, 0) - 0.32, -s, Rp() * 6, 0.8 + Rp() * 0.5]); }
      geos.forEach((geo, gi) => { const m = new THREE.InstancedMesh(geo, worldMat, lists[gi].length); lists[gi].forEach(([x, y, z, ry, sc2], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(sc2); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; scene.add(m); }); }
    { const Bd = new Builder(12); for (const sx of [-1, 1]) Bd.cyl(0.1, 0.12, 2.3, sx * 0.95, 0, 0, 0x4a3524, 8); { const g2 = new THREE.CylinderGeometry(0.11, 0.11, 2.3, 8); g2.rotateZ(Math.PI / 2); Bd.add(g2, 0x4a3524, 0, 2.3, 0); } Bd.box(1.8, 2.2, 0.06, 0, 0, -0.12, 0x050404); for (const [yy, rz] of [[0.7, 0.12], [1.3, -0.1], [1.75, 0.05]]) { const g2 = new THREE.BoxGeometry(2.1, 0.2, 0.05); g2.rotateZ(rz); Bd.add(g2, 0x6b5238, 0, yy, 0.02); }
      const Bt = new Builder(13); Bt.box(0.9, 0.55, 1.3, 0, 0.35, 0, 0x5a4a3e); Bt.box(0.96, 0.06, 1.36, 0, 0.9, 0, 0x33363a); for (const sx of [-1, 1]) for (const z of [-0.4, 0.4]) { const g2 = new THREE.CylinderGeometry(0.17, 0.17, 0.08, 10); g2.rotateZ(Math.PI / 2); Bt.add(g2, 0x33363a, sx * 0.4, 0.17, z); } for (let k = 0; k < 6; k++) Bt.blob(0.16, (Rh2(k + 60) - 0.5) * 0.6, 0.98, (Rh2(k + 70) - 0.5) * 0.9, 0x2a2826, 0.8);
      const Bx = new Builder(14); { const g2 = new THREE.BoxGeometry(0.045, 1.5, 0.045); g2.rotateZ(0.22); Bx.add(g2, 0x7a5a3a, 0, 0.75, 0); const h2 = new THREE.BoxGeometry(0.6, 0.06, 0.05); h2.rotateZ(0.22); Bx.add(h2, 0x55585e, -0.17, 1.47, 0); const g3 = new THREE.BoxGeometry(0.045, 1.4, 0.045); g3.rotateZ(-0.18); Bx.add(g3, 0x7a5a3a, 0.5, 0.7, 0.05); Bx.box(0.24, 0.3, 0.03, 0.62, 0, 0.05, 0x55585e); }
      const sets = [[Bd.mesh().geometry, 46, 2.42, 0, 1], [Bt.mesh().geometry, 150, 1.95, 0.5, 0], [Bx.mesh().geometry, 38, 2.2, 0, 1]], Rp2 = rng(83);
      for (const [geo, gap, off, tiltZ, face] of sets) { const list = []; for (let s2 = 40 + Rp2() * gap; s2 < END - 30; s2 += gap * (0.6 + Rp2() * 0.9)) { if (caveR(s2) > 3.5 || caveR(s2 + 3) > 3.5 || caveR(s2 - 3) > 3.5) continue; list.push([s2, Rp2() < 0.5 ? -1 : 1, Rp2()]); }
        const m = new THREE.InstancedMesh(geo, worldMat, list.length); list.forEach(([s2, sd, q], i) => { const hd = Math.atan(dxAt(s2, 0)); dummy.position.set(px(s2, 0) + sd * off * Math.cos(hd), py(s2, 0) - 0.38, -s2 + sd * off * Math.sin(hd)); dummy.rotation.set(0, -hd + (face ? sd * Math.PI / 2 : (q - 0.5) * 0.8), tiltZ * sd * (0.3 + q * 0.3)); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; scene.add(m); }
      const pud = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), lpu = []; for (let s2 = 30; s2 < END - 20; s2 += 5 + Rp2() * 12) { if (caveR(s2) > 3.5) continue; lpu.push([s2, Rp2() < 0.5 ? -1 : 1, 0.25 + Rp2() * 0.4, Rp2()]); }
      const mpu = new THREE.InstancedMesh(pud, new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.04, metalness: 0.6 }), lpu.length); lpu.forEach(([s2, sd, r2, q], i) => { dummy.position.set(px(s2, 0) + sd * (2.0 + q * 0.3), py(s2, 0) - 0.365, -s2); dummy.rotation.set(0, q * 6, 0); dummy.scale.set(r2 * 1.5, 1, r2); dummy.updateMatrix(); mpu.setMatrixAt(i, dummy.matrix); }); mpu.frustumCulled = false; scene.add(mpu);
      const lpt = []; for (let s2 = 70 + Rp2() * 30; s2 < END - 40; s2 += 34 + Rp2() * 42) { if (caveR(s2) > 3.5 || caveR(s2 + 3) > 3.5 || caveR(s2 - 3) > 3.5 || obs.some((o) => o.br === 0 && Math.abs(o.s - s2) < 7)) continue; lpt.push(s2); }      // standing water between the rails: the wheels throw it up
      const mpt = new THREE.InstancedMesh(pud, mpu.material, lpt.length); lpt.forEach((s2, i) => { dummy.position.set(px(s2, 0), py(s2, 0) + 0.075, -s2); dummy.rotation.set(0, -Math.atan(dxAt(s2, 0)), 0); dummy.scale.set(1.25, 1, 1.5 + Rh2(s2) * 0.9); dummy.updateMatrix(); mpt.setMatrixAt(i, dummy.matrix); }); mpt.frustumCulled = false; scene.add(mpt); G.puddles = lpt; }
    // hazards you can see
    const Bb = new Builder(5); Bb.box(4.3, 0.34, 0.3, 0, 1.52, 0, 0x6b4a2e); for (let k = -4; k <= 4; k++) Bb.box(0.24, 0.345, 0.31, k * 0.48, 1.518, 0, k % 2 ? 0xf2c21c : 0x1a1a1a); for (const sx of [-1, 1]) { const g = new THREE.BoxGeometry(0.16, 1.7, 0.16); g.rotateZ(sx * 0.5); Bb.add(g, 0x5a4230, sx * 1.75, 2.2, 0); }
    const Br = new Builder(6); for (let k = 0; k < 11; k++) Br.blob(0.26 + Rh2(k) * 0.26, (Rh2(k + 3) - 0.5) * 1.25, 0.22 + Rh2(k + 7) * 0.42, (Rh2(k + 11) - 0.5) * 0.7, k % 4 === 0 ? 0xd9c9a2 : 0xb3a999, 0.8); for (const sx of [-1, 1]) Br.cyl(0.03, 0.035, 0.75, sx * 0.95, -0.05, 0, 0x7a5a3a, 5);
    for (const [type, geo] of [['beam', Bb.mesh().geometry], ['rock', Br.mesh().geometry]]) { const a = obs.filter((o) => o.type === type), m = new THREE.InstancedMesh(geo, worldMat, a.length); a.forEach((o, i) => { P3(o.s, o.br, dummy.position); dummy.rotation.set(0, -Math.atan(dxAt(o.s, o.br)), 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; scene.add(m); }
    const redM = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.5, 0.3) });
    { const Bh = new Builder(15); { const g = new THREE.CylinderGeometry(0.15, 0.15, 4.6, 9); g.rotateZ(Math.PI / 2); Bh.add(g, 0x5a4230, 0, 3.06, 0); }                       // the beam the log hangs from
      const Bl = new Builder(16); { const g = new THREE.CylinderGeometry(0.27, 0.27, 1.5, 12); g.rotateX(Math.PI / 2); Bl.add(g, 0x7a5636, 0, -SW_L, 0); } for (const z of [-0.76, 0.76]) { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12); g.rotateX(Math.PI / 2); Bl.add(g, 0xd9c29a, 0, -SW_L, z); }
      for (const [z, c] of [[-0.5, 0xf2c21c], [-0.3, 0x1a1a1a], [0.3, 0x1a1a1a], [0.5, 0xf2c21c]]) { const g = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12); g.rotateX(Math.PI / 2); Bl.add(g, c, 0, -SW_L, z, 0, 0); }
      for (const z of [-0.6, 0.6]) { Bl.box(0.035, SW_L - 0.2, 0.035, 0, -SW_L + 0.2, z, 0x2a2a2a); Bl.box(0.09, 0.09, 0.09, 0, -SW_L + 0.22, z, 0x55585e); }
      const hg = Bh.mesh().geometry, lg = Bl.mesh().geometry;
      for (const o of obs.filter((q) => q.type === 'swing')) { const g = new THREE.Group(), piv = new THREE.Group(), lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), redM); P3(o.s, o.br, g.position); g.rotation.y = -Math.atan(dxAt(o.s, o.br)); piv.position.y = 3.06; lamp.position.set(0, -SW_L - 0.3, 0.6); piv.add(new THREE.Mesh(lg, worldMat), lamp); g.add(new THREE.Mesh(hg, worldMat), piv); scene.add(g); swings.push({ o, piv }); }
      const Bu = new Builder(17); Bu.box(1.0, 0.1, 1.4, 0, 0.3, 0, 0x4a4d52); for (const sx of [-1, 1]) for (const z of [-0.42, 0.42]) { const g = new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10); g.rotateZ(Math.PI / 2); Bu.add(g, 0x33363a, sx * 0.45, 0.18, z); }
      for (const [x, y] of [[-0.26, 0.5], [0, 0.5], [0.26, 0.5], [-0.13, 0.7], [0.13, 0.7]]) { const g = new THREE.CylinderGeometry(0.115, 0.115, 1.3, 8); g.rotateX(Math.PI / 2); Bu.add(g, 0x8a6a44, x, y, 0); const e = new THREE.CylinderGeometry(0.09, 0.09, 0.01, 8); e.rotateX(Math.PI / 2); Bu.add(e, 0xd9c29a, x, y, 0.655); }      // a low flat truck with a few pit props on it
      for (const sx of [-1, 1]) Bu.box(0.05, 0.42, 0.05, sx * 0.44, 0.4, 0.6, 0x55585e);
      const ug = Bu.mesh().geometry;
      for (const o of obs.filter((q) => q.type === 'tub')) { const g = new THREE.Group(); g.add(new THREE.Mesh(ug, worldMat)); for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), redM); l.position.set(sx * 0.44, 0.86, 0.6); g.add(l); } scene.add(g); tubs.push({ o, g }); } }
    { const rocks = obs.filter((o) => o.type === 'rock'), lampG = new THREE.SphereGeometry(0.085, 8, 6), ml2 = new THREE.InstancedMesh(lampG, redM, rocks.length * 2), plate = new THREE.CircleGeometry(0.34, 3).rotateZ(Math.PI / 2), mp3 = new THREE.InstancedMesh(plate, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.5, 0.2), side: THREE.DoubleSide }), rocks.length), bang = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.3), new THREE.MeshBasicMaterial({ color: 0x0a0a0a, side: THREE.DoubleSide }), rocks.length), stake = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.5, 0.05), wood, rocks.length);
      rocks.forEach((o, i) => { const hd = Math.atan(dxAt(o.s, o.br)), cs = Math.cos(hd), sn = Math.sin(hd); for (const sd of [-1, 1]) { dummy.position.set(px(o.s, o.br) + sd * 0.95 * cs, py(o.s, o.br) + 0.78, -o.s + sd * 0.95 * sn); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); ml2.setMatrixAt(i * 2 + (sd > 0 ? 1 : 0), dummy.matrix); glow.push({ x: dummy.position.x, y: dummy.position.y + 0.3, z: dummy.position.z, c: [4, 0.7, 0.4], lamp: true }); }
        const sb = o.s - 9, hb = Math.atan(dxAt(sb, o.br)); for (const [mesh, dy, dz] of [[stake, 0.55, 0], [mp3, 1.42, 0.03], [bang, 1.4, 0.04]]) { dummy.position.set(px(sb, o.br) + 1.35 * Math.cos(hb), py(sb, o.br) + dy, -sb + 1.35 * Math.sin(hb) + dz); dummy.rotation.set(0, -hb, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); } });
      for (const m of [ml2, mp3, bang, stake]) { m.frustumCulled = false; scene.add(m); } } for (const g2 of GAPS) for (const e of [g2.s - 0.4, g2.s + g2.len + 0.4]) for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), redM); m.position.set(px(e, g2.br) + sd * 0.75, py(e, g2.br) + 0.5, -e); scene.add(m); const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), wood); st.position.set(px(e, g2.br) + sd * 0.75, py(e, g2.br) + 0.2, -e); scene.add(st); }
    // switch signs
    FORKS.forEach((f, i) => { const s = f.a - 6, left = f.off < 0, tx = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9a8'; c.font = 'bold 60px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(left ? '←  ↑' : '↑  →', w / 2, h / 2 + 4); }, 1, 1), m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.56), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(px(s, 0) + (left ? -1.5 : 1.5), py(s, 0) + 2.2, -s); scene.add(m); void i; }); }
  // ---- bones along the rails: plain ones, high ones over the gaps and the rocks, low ones under the beams
  { const Rb = rng(19); for (let s = 30; s < END - 6; s += 4.2) { const fk = forkAt(s); for (const br of fk ? [0, fk] : [0]) { if (Rb() < (br ? 0.05 : 0.38)) continue; const o = obs.find((q) => q.br === br && (q.type === 'tub' ? s > q.s + TUB_RUN - 5 && s < q.s + TUB_RUN + 4 : s > q.s - 3 && s < q.s + (q.len || 0) + 3)); items.push({ s, br, h: !o ? 0.95 : o.type === 'beam' || o.type === 'swing' ? 0.75 : 1.9 }); } } for (const it of items) it.got = false; }
  { const sh = new THREE.Shape(); [[0.1, 0.5], [-0.22, -0.04], [-0.02, -0.04], [-0.12, -0.5], [0.24, 0.08], [0.03, 0.08]].forEach((q, i) => (i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]))); const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }).translate(0, 0, -0.04), bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 5, 6) });
    const hc = document.createElement('canvas'); hc.width = hc.height = 64; const hx = hc.getContext('2d'), gr = hx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(160,240,255,0.9)'); gr.addColorStop(0.35, 'rgba(60,180,255,0.35)'); gr.addColorStop(1, 'rgba(40,140,255,0)'); hx.fillStyle = gr; hx.fillRect(0, 0, 64, 64); const hm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const clear = (s2, br) => !obs.some((o) => o.br === br && s2 > o.s - 16 && s2 < o.s + (o.len || 0) + 12) && !FORKS.some((f) => Math.abs(s2 - f.a) < 14 || Math.abs(s2 - f.b) < 10);
    void clear; for (const ss of G.boostS) { const g = new THREE.Group(), m = new THREE.Mesh(bg, bm), sp = new THREE.Sprite(hm); sp.scale.setScalar(3.2); g.add(m, sp); P3(ss, 0, g.position); g.position.y += 2.25; scene.add(g); boosts.push({ g, m, s: ss, br: 0, got: false }); glow.push({ x: g.position.x, y: g.position.y, z: g.position.z, c: [0.8, 3, 4], lamp: true, boost: boosts[boosts.length - 1] }); } }
  boneMesh = new THREE.InstancedMesh((() => { const B = new Builder(6); const g = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6); g.rotateZ(Math.PI / 2); B.add(g, 0xfff3d0, 0, 0, 0); for (const sx of [-1, 1]) for (const sy of [-1, 1]) B.blob(0.075, sx * 0.17, sy * 0.05, 0, 0xfff3d0); return B.mesh().geometry; })(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.4, 1.7, 0.5) }), 80); boneMesh.frustumCulled = false; scene.add(boneMesh);
  // ---- grandpa's cellar, where it all starts: brick walls, a flagged floor, joists overhead, stairs up to the house,
  //      a small window, shelves of preserves, barrels, potatoes, coal – and behind it all an arch into the dark
  { const y = trackY(0) - 0.25, x = cx(0), Z0 = -2, Z1 = 12, W = 4.4, Hc = 3.3, Rc = rng(31);
    const brick = canvasTex(512, 512, (c, w, h) => { const r = rng(4); c.fillStyle = '#8f8576'; c.fillRect(0, 0, w, h); const bh = 32, bw = 80; for (let row = 0; row < h / bh; row++) for (let k = -1; k < w / bw + 1; k++) { const bx = k * bw + (row % 2 ? bw / 2 : 0), q = r(), old = r() < 0.12; c.fillStyle = old ? `rgb(${92 + q * 30 | 0},${70 + q * 22 | 0},${60 + q * 20 | 0})` : `rgb(${150 + q * 44 | 0},${72 + q * 30 | 0},${52 + q * 22 | 0})`; c.fillRect(bx + 3, row * bh + 3, bw - 6, bh - 6); c.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.1})`; c.fillRect(bx + 3, row * bh + bh - 9, bw - 6, 6); c.fillStyle = `rgba(255,235,210,${0.05 + r() * 0.06})`; c.fillRect(bx + 3, row * bh + 3, bw - 6, 4); }
      for (let i = 0; i < 60; i++) { const px2 = r() * w, py2 = h * 0.55 + r() * h * 0.45, q = 20 + r() * 60, g2 = c.createRadialGradient(px2, py2, 0, px2, py2, q); g2.addColorStop(0, `rgba(30,34,28,${0.12 + r() * 0.16})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(px2 - q, py2 - q, q * 2, q * 2); }      // damp near the floor
      for (let i = 0; i < 24; i++) { const px2 = r() * w, py2 = r() * h * 0.5, q = 20 + r() * 70, g2 = c.createRadialGradient(px2, py2, 0, px2, py2, q); g2.addColorStop(0, `rgba(235,230,215,${0.1 + r() * 0.16})`); g2.addColorStop(1, 'rgba(235,230,215,0)'); c.fillStyle = g2; c.fillRect(px2 - q, py2 - q, q * 2, q * 2); } }, 1, 1);      // flaking limewash
    const flags = canvasTex(512, 512, (c, w, h) => { const r = rng(6); c.fillStyle = '#3d3a36'; c.fillRect(0, 0, w, h); let yy = 0; while (yy < h) { const rh = 70 + r() * 50; let xx = -r() * 60; while (xx < w) { const rw = 80 + r() * 90, q = r(); c.fillStyle = `rgb(${96 + q * 36 | 0},${92 + q * 32 | 0},${84 + q * 30 | 0})`; c.fillRect(xx + 3, yy + 3, rw - 6, rh - 6); for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(xx + 3 + r() * (rw - 10), yy + 3 + r() * (rh - 10), 2 + r() * 10, 2 + r() * 8); } xx += rw; } yy += rh; } }, 1, 1);
    const tile = (t, ru, rv) => { const q = t.clone(); q.repeat.set(ru, rv); q.needsUpdate = true; return q; }, slab = (w, h, d, px2, py2, pz2, t, ru, rv) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: tile(t, ru, rv), roughness: 0.92 })); m.position.set(px2, py2, pz2); m.receiveShadow = true; scene.add(m); return m; };
    slab(W * 2, 0.2, Z1 - Z0, x, y - 0.1, (Z0 + Z1) / 2, flags, 3, 5);
    for (const sx of [-1, 1]) slab(0.3, Hc, Z1 - Z0, x + sx * (W + 0.15), y + Hc / 2, (Z0 + Z1) / 2, brick, 4.4, 1.6);
    slab(W * 2 + 0.6, Hc, 0.3, x, y + Hc / 2, Z1 + 0.15, brick, 3.2, 1.6); for (const sx of [-1, 1]) slab(W - 1.9, Hc, 0.4, x + sx * (W / 2 + 0.95), y + Hc / 2, Z0 - 0.2, brick, 1, 1.6); slab(3.8, 0.75, 0.4, x, y + Hc - 0.375, Z0 - 0.2, brick, 1.5, 0.35);
    const B = new Builder(31), oak = 0x4f3a28, pine = 0x7a5a3a;
    B.box(W * 2, 0.08, Z1 - Z0, x, y + Hc + 0.22, (Z0 + Z1) / 2, 0x5d4a38); for (let z = Z0 + 0.6; z < Z1; z += 1.15) B.box(W * 2, 0.24, 0.16, x, y + Hc - 0.02, z, oak);                    // boards and joists overhead
    for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8, g2 = new THREE.BoxGeometry(0.62, 0.34, 0.5); g2.rotateZ(a - Math.PI / 2); B.add(g2, i % 2 ? 0x8d8376 : 0x7a7166, x + Math.cos(a) * 1.9, y + 1.55 + Math.sin(a) * 1.05, Z0 - 0.15); } for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) B.box(0.5, 0.4, 0.5, x + sx * 1.9, y + k * 0.4, Z0 - 0.15, k % 2 ? 0x8d8376 : 0x7a7166);      // the stone arch into the mine
    for (let k = 0; k < 9; k++) { B.box(1.3, 0.2, 0.34, x + W - 0.75, y + k * 0.34, Z1 - 0.4 - k * 0.34, pine); } B.box(0.08, 1.0, 3.2, x + W - 1.42, y + 1.9, Z1 - 1.9, oak); B.box(1.1, 2.1, 0.1, x + W - 0.75, y + 3.1, Z1 - 3.55, 0x5b3a26);                                // stairs up to the kitchen door
    for (const [sx, z0, n] of [[-1, 1.2, 9], [1, 0.4, 5]]) { const bx = x + sx * (W - 0.32); for (const zz of [z0, z0 + n * 0.62]) B.box(0.07, 2.5, 0.07, bx - sx * 0.22, y, zz, oak); for (let k = 0; k < 4; k++) { B.box(0.5, 0.05, n * 0.62 + 0.1, bx, y + 0.35 + k * 0.62, z0 + n * 0.31, pine);
        for (let j = 0; j < n; j++) { if (Rc() < 0.12) continue; const zz = z0 + 0.3 + j * 0.6 + (Rc() - 0.5) * 0.1, bot = Rc() < 0.22, hh = bot ? 0.4 : 0.24 + Rc() * 0.1, rr = bot ? 0.055 : 0.1 + Rc() * 0.03, cl = [0xb5382c, 0xd9a441, 0x4d7a3a, 0x8a2f5a, 0xcfc49a, 0xa8502a, 0x6a3a22][(Rc() * 7) | 0]; B.cyl(rr, rr, hh, bx, y + 0.4 + k * 0.62, zz, bot ? 0x2f5a3a : cl, 10); if (bot) B.cyl(0.022, 0.03, 0.14, bx, y + 0.8 + k * 0.62, zz, 0x2f5a3a, 8); else B.cyl(rr * 1.03, rr * 1.03, 0.035, bx, y + 0.4 + k * 0.62 + hh, zz, [0xd8d0c0, 0xc23b2e, 0xe0b040][(Rc() * 3) | 0], 10); } } }      // shelves: jars with lids, bottles
    for (const [bx, bz, sc2] of [[2.9, 8.2, 1], [3.4, 7.0, 0.85], [-3.3, 9.6, 1.1]]) { B.cyl(0.46 * sc2, 0.4 * sc2, 0.5 * sc2, x + bx, y, bz, 0x6b4a2e, 14); B.cyl(0.4 * sc2, 0.46 * sc2, 0.5 * sc2, x + bx, y + 0.5 * sc2, bz, 0x6b4a2e, 14); for (const hh of [0.1, 0.5, 0.9]) B.cyl(0.47 * sc2, 0.47 * sc2, 0.05, x + bx, y + hh * sc2, bz, 0x2a2a2a, 14); }      // barrels, bulging in the middle
    for (const [bx, bz, sy] of [[3.3, 2.3, 1], [2.5, 2.9, 0.8], [3.5, 3.4, 0.9], [-3.4, 0.2, 1]]) { B.blob(0.5, x + bx, y + 0.42 * sy, bz, 0xa88d5e, sy, 0.9, 0.8); B.blob(0.16, x + bx, y + 0.92 * sy, bz, 0x8f764c, 0.7); } for (let k = 0; k < 14; k++) B.blob(0.07 + Rc() * 0.04, x + 2.2 + Rc() * 1.2, y + 0.06, 1.6 + Rc() * 1.6, 0x9a7a4a, 0.8, 1.2, 1);      // potato sacks, a few spilled
    for (let k = 0; k < 40; k++) { const a = Rc() * 6.28, d = Rc() * 0.9; B.blob(0.1 + Rc() * 0.1, x - 3.1 + Math.cos(a) * d * 0.9, y + 0.08 + (0.9 - d) * 0.55, 10.4 + Math.sin(a) * d * 0.9, 0x14141a, 0.8); } { const g2 = new THREE.BoxGeometry(0.05, 1.4, 0.05); g2.rotateX(0.35); B.add(g2, pine, x - 2.2, y + 0.7, 10.9); B.box(0.26, 0.3, 0.03, x - 2.2, y, 10.62, 0x55585e); }      // the coal heap and its shovel
    for (const [bx, bz] of [[-1.6, 10.6], [-0.6, 10.9]]) { B.box(0.8, 0.45, 0.6, x + bx, y, bz, pine); B.box(0.84, 0.05, 0.64, x + bx, y + 0.2, bz, oak); for (let k = 0; k < 9; k++) B.blob(0.09, x + bx + (Rc() - 0.5) * 0.6, y + 0.5, bz + (Rc() - 0.5) * 0.4, k % 3 ? 0xb5382c : 0x9aa83a, 1); }      // crates of apples
    for (let k = 0; k < 4; k++) { const hx = x - 1.6 + k * 1.1, hz = 5.2 + (k % 2) * 2.3; B.cyl(0.008, 0.008, 0.5, hx, y + Hc - 0.62, hz, 0x2a2420, 4); for (let j = 0; j < 6; j++) B.blob(0.07, hx + (Rc() - 0.5) * 0.08, y + Hc - 0.66 - j * 0.1, hz + (Rc() - 0.5) * 0.08, k % 2 ? 0xd9c9a8 : 0xb98a4a, 1); }      // strings of garlic and onions
    B.box(1.7, 0.08, 0.6, x - 3.2, y + 0.85, 4.2 + 3.9, oak); for (const o of [-0.75, 0.75]) B.box(0.08, 0.85, 0.5, x - 3.2 + o, y, 8.1, oak); B.cyl(0.16, 0.2, 0.42, x - 3.5, y + 0.93, 8.1, 0x8d9096, 10); B.box(0.5, 0.06, 0.1, x - 2.9, y + 0.93, 8.05, 0x55585e);      // a bench with a milk churn and a plane
    B.cyl(0.006, 0.006, 0.55, x, y + Hc - 0.7, 4, 0x1a1a1a, 4);
    // firewood stacked against the back wall, ends out
    for (let row = 0; row < 5; row++) for (let k = 0; k < 9 - (row % 2); k++) { const g2 = new THREE.CylinderGeometry(0.1, 0.1, 0.55, 7); g2.rotateX(Math.PI / 2); B.add(g2, [0x8a6a44, 0x9a7850, 0x7a5a3a][(row + k) % 3], x + 0.5 + k * 0.21 + (row % 2) * 0.105, y + 0.1 + row * 0.19, Z1 - 0.3); const e2 = new THREE.CylinderGeometry(0.08, 0.08, 0.01, 7); e2.rotateX(Math.PI / 2); B.add(e2, 0xd9c29a, x + 0.5 + k * 0.21 + (row % 2) * 0.105, y + 0.1 + row * 0.19, Z1 - 0.58); }
    // a wine rack on the right wall: a lattice with the bottoms of the bottles showing
    { const rx = x + W - 0.22, rz = 4.4; B.box(0.36, 1.7, 1.9, rx, y, rz + 0.95, oak); for (let r2 = 0; r2 < 5; r2++) for (let k = 0; k < 6; k++) { const g2 = new THREE.CylinderGeometry(0.075, 0.075, 0.3, 9); g2.rotateZ(Math.PI / 2); if (Rc() < 0.8) B.add(g2, Rc() < 0.5 ? 0x1f3a26 : 0x3a2418, rx - 0.12, y + 0.2 + r2 * 0.31, rz + 0.2 + k * 0.3); } }
    // hams and sausages hanging from the joists
    for (const [hx, hz, big2] of [[1.4, 6.0, 1], [2.0, 6.5, 0], [1.0, 6.9, 0], [2.4, 5.7, 1]]) { B.cyl(0.006, 0.006, 0.4, x + hx, y + Hc - 0.5, hz, 0x2a2420, 4); if (big2) B.blob(0.2, x + hx, y + Hc - 0.72, hz, 0x9a4a3a, 1.4, 0.8, 0.9); else for (let j = 0; j < 4; j++) B.blob(0.055, x + hx + Math.sin(j * 1.6) * 0.07, y + Hc - 0.56 - j * 0.1, hz, 0x8a3028, 1.5); }
    // tools on a board over the bench: saw, hammer, pincers, a coil of rope
    { const bx = x - W + 0.06, bz = 8.1; B.box(0.05, 0.9, 1.8, bx, y + 1.35, bz, pine); B.box(0.03, 0.14, 0.7, bx + 0.04, y + 1.9, bz - 0.35, 0xb8bcc2); B.box(0.035, 0.12, 0.16, bx + 0.04, y + 1.92, bz + 0.05, oak); B.box(0.03, 0.4, 0.04, bx + 0.04, y + 1.55, bz + 0.5, oak); B.box(0.035, 0.09, 0.18, bx + 0.04, y + 1.94, bz + 0.5, 0x55585e); const rp = new THREE.TorusGeometry(0.16, 0.035, 6, 14); rp.rotateY(Math.PI / 2); B.add(rp, 0xc9b27a, bx + 0.06, y + 1.6, bz - 0.2); }
    // a ladder against the wall, a broom and a bucket by the arch, a wicker basket of eggs on the bench
    { const lx = x + W - 0.5, lz = 6.5; for (const o of [-0.22, 0.22]) { const g2 = new THREE.BoxGeometry(0.05, 2.9, 0.05); g2.rotateZ(0.2); B.add(g2, pine, lx - 0.25, y + 1.42, lz + o); } for (let k = 0; k < 8; k++) B.box(0.03, 0.03, 0.44, lx - 0.5 + k * 0.066, y + 0.3 + k * 0.33, lz, pine); }
    { const g2 = new THREE.CylinderGeometry(0.02, 0.02, 1.5, 5); g2.rotateZ(0.16); B.add(g2, pine, x + 3.0, y + 0.8, Z0 + 0.5); B.box(0.3, 0.2, 0.12, x + 3.12, y, Z0 + 0.5, 0xc9a85a); B.cyl(0.19, 0.15, 0.34, x + 2.4, y, Z0 + 0.7, 0x8d9096, 10); }
    B.cyl(0.2, 0.15, 0.16, x - 3.0, y + 0.93, 8.3, 0xb98a4a, 10); for (let k = 0; k < 6; k++) B.blob(0.05, x - 3.0 + Math.cos(k) * 0.09, y + 1.1, 8.3 + Math.sin(k) * 0.09, 0xf2ead8, 1.25);
    // keepsakes from the other adventures: Staś's kite and the sledge on the back wall, Piotruś's football, the raft paddle
    { const kx = x - 0.8, kz = Z1 - 0.06, ky = y + 2.25; const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.62, 0, -0.42, 0.1, 0, 0, -0.5, 0, 0, 0.62, 0, 0, -0.5, 0, 0.42, 0.1, 0], 3)); kg.computeVertexNormals(); B.add(kg, 0xd9302c, kx, ky, kz); B.box(0.03, 1.12, 0.02, kx, ky - 0.5, kz - 0.01, pine); B.box(0.84, 0.03, 0.02, kx, ky + 0.085, kz - 0.01, pine); for (let j = 0; j < 4; j++) B.box(0.14, 0.06, 0.01, kx + Math.sin(j * 1.3) * 0.08, ky - 0.62 - j * 0.14, kz, [0xffd23f, 0x2c62d9][j % 2]);
      const sx2 = x + 2.2, sy2 = y + 2.1; for (const o of [-0.22, 0.22]) { B.box(1.3, 0.05, 0.05, sx2, sy2 + o, kz - 0.1, oak); } for (let k = 0; k < 5; k++) B.box(0.08, 0.5, 0.03, sx2 - 0.5 + k * 0.25, sy2 - 0.25, kz - 0.14, pine);
      B.blob(0.22, x - 2.1, y + 0.22, 9.9, 0xf2f2f2, 1); for (let k = 0; k < 5; k++) B.blob(0.07, x - 2.1 + Math.cos(k * 1.26) * 0.15, y + 0.3 + Math.sin(k * 2.1) * 0.1, 9.72, 0x1a1a1a, 0.5);
      const pg = new THREE.CylinderGeometry(0.025, 0.025, 1.7, 6); pg.rotateZ(-0.15); B.add(pg, pine, x - 4.0, y + 0.86, 11.3); B.box(0.2, 0.42, 0.03, x - 3.87, y + 1.5, 11.3, 0xd9a441); }
    // bowls for the two travellers, a mouse by the sacks, the buffer stop at the end of the line
    for (const [bx, col] of [[-0.9, 0xc23b2e], [-0.45, 0x2c62d9]]) { B.cyl(0.14, 0.11, 0.08, x + bx, y, 8.9, col, 10); B.cyl(0.11, 0.11, 0.02, x + bx, y + 0.06, 8.9, 0x6a4a2a, 10); }
    B.blob(0.07, x + 2.0, y + 0.06, 3.9, 0x7d7a78, 0.8, 0.8, 1.5); B.blob(0.04, x + 2.0, y + 0.08, 3.78, 0x7d7a78, 1); B.box(0.008, 0.008, 0.16, x + 2.0, y + 0.03, 4.08, 0xc9a0a0);
    for (const sx of [-1, 1]) { const g2 = new THREE.BoxGeometry(0.14, 1.0, 0.14); g2.rotateX(-0.45); B.add(g2, oak, x + sx * 0.5, y + 0.4, 7.7); } B.box(1.5, 0.22, 0.2, x, y + 0.62, 7.45, oak); B.box(1.5, 0.07, 0.03, x, y + 0.7, 7.34, 0xc8372f);
    const m = B.mesh(); m.frustumCulled = false; scene.add(m);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 5, 2.2) })); bulb.position.set(x, y + Hc - 0.74, 4); scene.add(bulb); glow.push({ x, y: y + Hc - 0.9, z: 4, c: [4, 3, 1.6], lamp: true, cellar: true });
    // the little window high in the wall, and the daylight that falls through it
    { const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.6, 4.2) })); wm.position.set(x - W + 0.01, y + Hc - 0.55, 6.2); wm.rotation.y = Math.PI / 2; scene.add(wm); for (const o of [-0.3, 0, 0.3]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), new THREE.MeshBasicMaterial({ color: 0x15120f })); bar.position.set(x - W + 0.04, y + Hc - 0.55, 6.2 + o); scene.add(bar); }
      const sc2 = document.createElement('canvas'); sc2.width = 8; sc2.height = 128; const sg = sc2.getContext('2d'), gr = sg.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(210,225,255,0.55)'); gr.addColorStop(1, 'rgba(210,225,255,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 8, 128);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.4).translate(0, -2.2, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); sh.position.set(x - W + 0.05, y + Hc - 0.3, 6.2); sh.rotation.set(0, Math.PI / 2, 0); sh.rotateX(-0.9); scene.add(sh); glow.push({ x: x - W + 1.6, y: y + 1.2, z: 6.2, c: [2.2, 2.6, 3.4], lamp: true, cellar: true }); }
    { const cw = document.createElement('canvas'); cw.width = cw.height = 128; const g2 = cw.getContext('2d'); g2.strokeStyle = 'rgba(235,235,240,0.75)'; g2.lineWidth = 1; for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI / 2; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); g2.stroke(); } for (let r2 = 18; r2 < 128; r2 += 17) { g2.beginPath(); for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI / 2, rr = r2 * (0.92 + (k % 2) * 0.1); if (k) g2.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g2.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g2.stroke(); }
      const wm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cw), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.55 }); for (const [cx2, cz2, ry, sz] of [[x - W + 0.02, Z1 - 0.02, 0, 1.3], [x + W - 0.02, Z0 + 0.4, Math.PI, 1.1], [x - W + 0.02, Z0 + 0.4, Math.PI / 2, 0.9]]) { const m2 = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz).translate(sz / 2, -sz / 2, 0), wm); m2.position.set(cx2, y + Hc - 0.12, cz2); m2.rotation.y = ry; scene.add(m2); } }      // cobwebs in the corners
    const gp = grandpa(); gp.position.set(x + 2.2, y, 5.6); gp.rotation.y = -2.1; scene.add(gp); G.gpStart = gp; }
  // ---- outside: the hillside with the mouth of the mine, the garden, the haystack, the cottage
  { const yE = trackY(END), xE = cx(END), NX = 44, NZ = 44, pos = [], col = [], ix = [], gH = (x, s) => (s < END ? yE + 5.2 + (END - s) * 0.42 + fbm(x * 0.05, s * 0.05, 3, 4) * 6 : yE - 0.5 - (s - END) * 0.035 + (fbm(x * 0.04, s * 0.04, 3, 6) - 0.5) * 1.6 * sm(END + 4, END + 30, s));
    G.gH = gH; HAY.x = xE; HAY.y = gH(xE, HAY.s);
    for (let iz = 0; iz <= NZ; iz++) for (let ix2 = 0; ix2 <= NX; ix2++) { const x = xE + (ix2 / NX - 0.5) * 320, s = iz < 12 ? END - 60 + iz * 5 - (iz === 11 ? 4.5 : 0) : END + 0.5 + (iz - 12) * 6; pos.push(x, gH(x, s), -s); const n = fbm(x * 0.2, s * 0.2, 2, 3), rockK = s < END ? sm(0.2, 0.9, 1 - Math.abs(s - END) / 12) : 0; col.push(lerp(0.2 + n * 0.1, 0.42, rockK), lerp(0.42 + n * 0.14, 0.38, rockK), lerp(0.14 + n * 0.05, 0.33, rockK)); }
    for (let iz = 0; iz < NZ; iz++) for (let ix2 = 0; ix2 < NX; ix2++) { const a = iz * (NX + 1) + ix2, b = a + 1, c = a + NX + 1, d = c + 1; if (iz === 11 && Math.abs(pos[a * 3] + 3.6 - xE) < 5.2) continue; ix.push(a, b, c, b, d, c); }      // leave the doorway of the mine open
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), RU, { grain: 0.6, cloud: 0.3 })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    const B = new Builder(41); for (const sx of [-1, 1]) B.box(0.5, 4.4, 0.5, xE + sx * 2.7, yE - 0.5, -END - 0.4, 0x5a4230); B.box(6.2, 0.5, 0.55, xE, yE + 3.7, -END - 0.4, 0x5a4230);
    { const s = HAY.s; B.blob(3.4, HAY.x, HAY.y + 0.9, -s - 1.6, 0xd4b45a, 0.95, 1, 1); B.blob(2.4, HAY.x + 0.3, HAY.y + 2.6, -s - 1.8, 0xc9a94e, 0.85, 1, 1); B.blob(1.5, HAY.x - 1.9, HAY.y + 0.5, -s + 0.6, 0xdcbc62, 0.7, 1.2, 1); }
    { const hx = xE + 26, hs = END + 44, hy = gH(hx, hs) - 0.2; B.box(9, 3.4, 7, hx, hy, -hs, 0xe6d9c0); B.add(roofGeo(10.4, 3, 8.2), 0xa6452f, hx, hy + 3.4, -hs); B.box(0.9, 2, 0.9, hx + 2.6, hy + 4.6, -hs, 0x8a5a44); B.box(1.1, 2.1, 0.12, hx - 1, hy, -hs + 3.56, 0x5b3a26); for (const wx of [-3.2, 1.8]) B.box(1.2, 1.1, 0.12, hx + wx, hy + 1.4, -hs + 3.56, 0x9cc4e0);
      for (let k = 0; k < 18; k++) { const fx = xE - 16 + k * 2.2, fs = END + 62; B.cyl(0.06, 0.07, 1.1, fx, gH(fx, fs) - 0.1, -fs, 0x7a5636, 5); if (k < 17) B.box(2.2, 0.08, 0.05, fx + 1.1, gH(fx + 1.1, fs) + 0.6, -fs, 0x8a6240); } }
    const m2 = B.mesh(); m2.frustumCulled = false; scene.add(m2);
    const TR = [], Rt = rng(55); for (let i = 0; i < 90; i++) { const x = xE + (Rt() - 0.5) * 300, s = END - 50 + Rt() * 250; if (Math.abs(x - xE) < 14 && s > END - 6 && s < END + 70) continue; if (Math.abs(x - xE - 26) < 9 && Math.abs(s - END - 44) < 8) continue; TR.push([x, gH(x, s), -s, (Rt() * 3) | 0, 0.5 + Rt() * 0.5]); }
    plantTrees(scene, TR, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }), RU, {}), rng(8), 1.1);
    const mk = (m, x, s, ry) => { m.position.set(x, gH(x, s), -s); m.rotation.y = ry; scene.add(m); people.push({ m, y: m.position.y, ph: people.length * 1.7 }); return m; };
    mk(grandpa(), HAY.x + 4.2, HAY.s - 1, -1.2); mk(person(0x2c62d9, 0xd9302c, 0x2c3350, 0.86, -1), HAY.x - 4, HAY.s - 0.5, 1.2); mk(person(0xc24a8a, 0xffd23f, 0x2c3350, 0.78, 1), HAY.x - 3.2, HAY.s + 2.6, 1.9); }
  { const n = HQ ? 500 : 260, pz = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pz[i] = R(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pz, 3)); G.dustU = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSize: { value: 1 }, uK: { value: 1 } };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: G.dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float uT, uSize; uniform vec3 uCam; varying float vA; void main(){ vec3 box = vec3(14.0, 7.0, 22.0); vec3 p = position * box; p.x += sin(uT * 0.3 + position.z * 30.0) * 0.5; p.y += sin(uT * 0.21 + position.x * 40.0) * 0.4 - uT * 0.05; p = mod(p - uCam, box) - box * 0.5 + uCam; vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = uSize * (0.5 + fract(position.y * 9.1)) * 26.0 / max(d, 0.6); vA = smoothstep(0.5, 2.0, d) * (1.0 - smoothstep(7.0, 11.0, d)); }',
      fragmentShader: 'uniform float uK; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(q)); gl_FragColor = vec4(1.0, 0.82, 0.55, a * vA * 0.34 * uK); }' })); m.frustumCulled = false; m.renderOrder = 12; scene.add(m); }
  // ---- light you can see: a cone of dusty air under every lantern, shafts through cracks in the cavern roofs, their
  //      glint and the crystals' on the underground lakes, a waterfall in the Great Hall, the day pouring in at the mouth
  { const soft = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); };
    const fade = (g, w, h, x1, y1, stops) => { const gr = g.createLinearGradient(0, 0, x1, y1); stops.forEach(([q, a]) => gr.addColorStop(q, `rgba(255,255,255,${a})`)); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
    const shaftT = soft(64, 128, (g, w, h) => { fade(g, w, h, 0, h, [[0, 0.9], [0.5, 0.45], [1, 0]]); g.globalCompositeOperation = 'destination-in'; fade(g, w, h, w, 0, [[0, 0], [0.3, 0.8], [0.5, 1], [0.7, 0.8], [1, 0]]); });
    const rayT = soft(128, 64, (g, w, h) => { fade(g, w, h, w, 0, [[0, 1], [0.35, 0.5], [1, 0]]); g.globalCompositeOperation = 'destination-in'; fade(g, w, h, 0, h, [[0, 0], [0.5, 1], [1, 0]]); });
    const blobT = soft(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const glowMat = (map, op) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const Rs = rng(91), pools = [];
    { const cg = new THREE.ConeGeometry(1.2, 2.9, 14, 1, true).translate(0, -1.45, 0), m = new THREE.InstancedMesh(cg, glowMat(shaftT, 0.13), G.lampS.length); G.coneM = m.material; m.material.color.setRGB(1, 0.72, 0.4);
      G.lampS.forEach((s, i) => { dummy.position.set(px(s, 0) + 1.6, py(s, 0) + 2.6, -s); dummy.rotation.set(0, 0, 0.12); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; m.renderOrder = 9; scene.add(m); }
    { const sg = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), ls = [];
      CAV.forEach((c, ci) => { const n = c.r > 20 ? 6 : 3; for (let i = 0; i < n; i++) { const s = c.a + 30 + (c.b - c.a - 60) * (i + Rs()) / n, w = wallAt(s, Math.PI * (0.3 + Rs() * 0.4), 0.96), floor = c.water !== undefined ? c.water : trackY(s) - c.r * 0.5, len = Math.min(w[1] - floor, c.r * 1.7), wd = 1.6 + Rs() * 2.6, tz = (Rs() - 0.5) * 0.3, tx = (Rs() - 0.5) * 0.2, col = [[0.6, 0.8, 1], [0.6, 1, 0.82], [1, 0.9, 0.7]][ci];
          ls.push([w, len, wd, tz, tx, col]); if (c.water !== undefined && len < c.r * 1.7) pools.push([w[0] + Math.sin(tz) * len, c.water, w[2] - Math.sin(tx) * len, wd * 2.2, wd * 2.2, col.map((q) => q * 0.3)]); } });
      const m = new THREE.InstancedMesh(sg, glowMat(shaftT, 0.2), ls.length * 2); G.shaftM = m.material; ls.forEach(([w, len, wd, tz, tx, col], i) => { for (let k = 0; k < 2; k++) { dummy.position.set(w[0], w[1], w[2]); dummy.rotation.set(tx, k * Math.PI / 2, tz); dummy.scale.set(wd, len, 1); dummy.updateMatrix(); m.setMatrixAt(i * 2 + k, dummy.matrix); m.setColorAt(i * 2 + k, tmpC.setRGB(col[0], col[1], col[2])); } }); m.frustumCulled = false; m.renderOrder = 9; scene.add(m); }
    // the waterfall: two sheets of falling water, spray at the foot
    { const c = CAV[2], s = 1012, top = wallAt(s, Math.PI * 0.68, 0.98), H = top[1] - c.water, x = top[0]; G.fallU = { uT: { value: 0 } }; G.fallP = [x + 1.5, c.water, -s];
      const mat = new THREE.ShaderMaterial({ uniforms: G.fallU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uT; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); } void main(){ vec2 q = vUv; float st = n(vec2(q.x * 26.0, q.y * 3.0 + uT * 2.6)) * 0.6 + n(vec2(q.x * 60.0, q.y * 7.0 + uT * 4.1)) * 0.4; float edge = smoothstep(0.0, 0.22, q.x) * smoothstep(1.0, 0.78, q.x); float a = edge * (0.3 + 0.7 * st) * smoothstep(1.0, 0.94, q.y) * (0.75 + 0.25 * smoothstep(0.0, 0.12, q.y)); vec3 c = mix(vec3(0.3, 0.55, 0.72), vec3(1.0), st * st) * 1.25; gl_FragColor = vec4(c, a * 0.85); }' });
      for (const [dz, w, k] of [[0, 5, 1], [-5.6, 2.2, 0.82]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H * k), mat); m.position.set(x + (1 - k) * 3, c.water + H * k / 2, -s + dz); m.rotation.y = Math.PI / 2; m.renderOrder = 8; scene.add(m); }
      const sm2 = new THREE.SpriteMaterial({ map: blobT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.2, fog: false, color: 0xbfe0f2 }); for (const [dz, sc2] of [[0, 11], [-4.5, 7], [3, 6]]) { const sp = new THREE.Sprite(sm2); sp.position.set(x + 2, c.water + sc2 * 0.3, -s + dz); sp.scale.setScalar(sc2); scene.add(sp); }
      pools.push([x + 5, c.water, -s, 12, 9, [0.3, 0.46, 0.55]]); glow.push({ x: x + 4, y: c.water + 6, z: -s, c: [1.2, 2.6, 3.4] }); }
    // what the crystals and the shafts leave on the water: a long smear of their colour, pointing at the track
    { for (const q of glow) { if (q.lamp) continue; const c = CAV.find((k) => k.water !== undefined && -q.z > k.a && -q.z < k.b); if (!c || q.y < c.water + 0.6 || q.c[2] === 3.4) continue; const tx = cx(-q.z), hgt = q.y - c.water; pools.push([tx + (q.x - tx) * 0.62, c.water, q.z, clamp(hgt * 0.9, 3, 16), 1.5 + hgt * 0.05, q.c.map((k) => k * 0.11)]); }
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glowMat(blobT, 0.9), pools.length); G.poolM = m.material; pools.forEach(([x, y, z, len, wd, col], i) => { dummy.position.set(x, y + 0.04 + i * 0.0004, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(len, 1, wd); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, tmpC.setRGB(col[0], col[1], col[2])); }); m.frustumCulled = false; m.renderOrder = 7; scene.add(m); }
    // daylight streaming into the last gallery
    { G.rayM = glowMat(rayT, 0); G.rayM.color.setRGB(1, 0.93, 0.78); const g = new THREE.PlaneGeometry(52, 1).translate(26, 0, 0), yE = trackY(END), xE = cx(END);
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(g, G.rayM); m.rotation.order = 'YXZ'; m.position.set(xE + (Rs() - 0.5) * 2.4, yE + 1.2 + Rs() * 1.6, -END - 1); m.rotation.set(i * Math.PI / 9 + Rs() * 0.2, -Math.PI / 2 + (Rs() - 0.5) * 0.07, 0.035 + (Rs() - 0.5) * 0.05); m.scale.y = 1.2 + Rs() * 3.2; m.renderOrder = 9; m.frustumCulled = false; scene.add(m); } } }
  // ---- what the miners left in the caverns: scaffold towers, a windlass, a second line high on the wall with tubs on it,
  //      a rope bridge slung across the Great Hall
  { const Bg = new Builder(71), Rg = rng(72), lanterns = [], oak = 0x4a3524, pine = 0x7a5a3a, ash = 0x6b5238;
    const scaffold = (s, side, levels, windlass) => { const bx = cx(s) + side * caveR(s) * 0.62, by = trackY(s) - 1.2, bz = -s, top = by + levels * 3.2;
      for (const ox of [-1.6, 1.6]) for (const oz of [-2.1, 2.1]) Bg.box(0.2, levels * 3.2 + 24, 0.2, bx + ox, by - 24, bz + oz, oak);
      for (let k = 0; k <= levels; k++) { const y = by + k * 3.2, zs = k % 2 ? 1 : -1; for (let j = -3; j <= 3; j++) if (k === levels || Rg() < 0.88) Bg.box(0.44, 0.07, 4.6, bx + j * 0.5, y, bz, (j + k) % 2 ? ash : pine); for (const oz of [-2.1, 2.1]) Bg.box(3.4, 0.14, 0.14, bx, y - 0.14, bz + oz, oak);
        if (k < levels) { for (const oz of [-2.1, 2.1]) { const g = new THREE.BoxGeometry(0.1, 4.5, 0.1); g.rotateZ(zs * 0.79); Bg.add(g, 0x5a4230, bx, y + 1.6, bz + oz); }
          for (const ox of [-0.25, 0.25]) { const g = new THREE.BoxGeometry(0.06, 3.5, 0.06); g.rotateX(0.3); Bg.add(g, pine, bx - side * 1.0 + ox, y + 1.6, bz + zs); } for (let q = 0; q < 8; q++) Bg.box(0.5, 0.04, 0.04, bx - side * 1.0, y + 0.25 + q * 0.4, bz + zs + (q - 3.5) * 0.124, pine); } }
      Bg.box(0.7, 0.6, 0.7, bx + side * 0.9, top + 0.07, bz - 1.2, 0x7a5636); Bg.cyl(0.3, 0.3, 0.75, bx + side * 0.9, top + 0.07, bz + 1.3, 0x6b4a2e, 10);
      Bg.box(0.06, 1.5, 0.06, bx - side * 1.6, top, bz - 2.1, oak); lanterns.push([bx - side * 1.6, top + 1.58, bz - 2.1]);
      if (windlass) { const wx = bx - side * 1.75; for (const oz of [-0.8, 0.8]) for (const a of [-0.35, 0.35]) { const g = new THREE.BoxGeometry(0.1, 1.35, 0.1); g.rotateZ(a); Bg.add(g, oak, wx, top + 0.7, bz + oz); }
        { const g = new THREE.CylinderGeometry(0.24, 0.24, 1.5, 10); g.rotateX(Math.PI / 2); Bg.add(g, ash, wx, top + 1.2, bz); const g2 = new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6); g2.rotateX(Math.PI / 2); Bg.add(g2, 0x55585e, wx, top + 1.2, bz); } Bg.box(0.05, 0.5, 0.05, wx, top + 1.2, bz + 1.05, 0x55585e); Bg.box(0.05, 0.05, 0.3, wx, top + 1.68, bz + 1.2, 0x55585e);
        const rx = wx - side * 0.28; Bg.box(0.035, 9, 0.035, rx, top + 1.2 - 9, bz, 0xc9b27a); Bg.cyl(0.3, 0.22, 0.46, rx, top + 1.2 - 9.46, bz, 0x6b4a2e, 10); for (let k = 0; k < 4; k++) Bg.blob(0.13, rx + (Rg() - 0.5) * 0.3, top + 1.2 - 8.95, bz + (Rg() - 0.5) * 0.3, 0xc9a13a, 0.8); } };
    scaffold(346, 1, 3, false); scaffold(452, 1, 2, true); scaffold(622, 1, 2, false); scaffold(926, -1, 3, false); scaffold(1046, 1, 3, true); scaffold(1088, -1, 2, false);
    { const off = -16, up = 7; for (let s = 326, i = 0; s < 466; s += 1.5, i++) { const hd = Math.atan(dxAt(s, 0)), cs = Math.cos(hd), sn = Math.sin(hd), x = cx(s) + off, y = trackY(s) + up;
        Bg.box(1.5, 0.09, 0.22, x, y, -s, oak, -hd); for (const sd of [-1, 1]) Bg.box(0.07, 0.1, 1.56, x + sd * 0.45 * cs, y + 0.09, -s + sd * 0.45 * sn, 0x8d8478, -hd);
        if (i % 5 === 0) { for (const sd of [-1, 1]) Bg.box(0.24, 30, 0.24, x + sd * 0.62 * cs, y - 30, -s + sd * 0.62 * sn, oak); for (const d of [4, 10, 16]) Bg.box(1.7, 0.12, 0.12, x, y - d, -s, oak, -hd); } }
      for (const s of [371, 373.2, 431]) { const hd = Math.atan(dxAt(s, 0)), x = cx(s) + off, y = trackY(s) + up + 0.2; Bg.box(0.95, 0.62, 1.5, x, y + 0.22, -s, 0x5a4a3e, -hd); Bg.box(1.0, 0.07, 1.56, x, y + 0.84, -s, 0x33363a, -hd); for (let k = 0; k < 5; k++) Bg.blob(0.2, x + (Rg() - 0.5) * 0.5, y + 0.98, -s + (Rg() - 0.5) * 0.9, k % 2 ? 0x5a534c : 0xc9a13a, 0.8); if (s !== 373.2) lanterns.push([x, y + 1.35, -s - 0.8]); } }
    { const A = wallAt(962, Math.PI * 0.8, 0.97), Bq = wallAt(968, Math.PI * 0.2, 0.97), N = 84, ry = Math.atan2(-(Bq[2] - A[2]), Bq[0] - A[0]), P = (t) => [lerp(A[0], Bq[0], t), lerp(A[1], Bq[1], t) - 2.8 * 4 * t * (1 - t), lerp(A[2], Bq[2], t)];
      for (let i = 0; i <= N; i++) { const p = P(i / N); if (i % 17 !== 9) Bg.box(0.46, 0.06, 1.3, p[0], p[1], p[2], i % 2 ? pine : ash, ry); if (i % 4 === 0) for (const oz of [-0.65, 0.65]) Bg.box(0.035, 1.05, 0.035, p[0], p[1], p[2] + oz, 0x9a8a6a);
        if (i < N) { const q = P((i + 1) / N), L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); for (const oz of [-0.65, 0.65]) for (const h of [0.02, 1.05]) { const g = new THREE.BoxGeometry(L * 1.03, 0.045, 0.045); g.rotateZ(Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]))); Bg.add(g, 0x9a8a6a, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + h, (p[2] + q[2]) / 2 + oz, ry); } } }
      for (const e of [A, Bq]) { for (const oz of [-0.75, 0.75]) Bg.box(0.2, 2.2, 0.2, e[0], e[1] - 0.6, e[2] + oz, oak); lanterns.push([e[0], e[1] + 1.75, e[2] + 0.75]); } }
    { const top = wallAt(1012, Math.PI * 0.68, 0.98); Bg.blob(2.8, top[0] - 1.6, top[1] + 0.3, -1012, 0x5a534c, 0.5, 1, 1.5); Bg.blob(1.6, top[0] - 0.8, top[1] - 0.2, -1017.6, 0x5a534c, 0.5, 1, 1.2); }
    const m = Bg.mesh(); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; scene.add(m);
    const lm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.6, 1.3) }), lanterns.length); lanterns.forEach((q, i) => { dummy.position.set(q[0], q[1], q[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1.3, 1); dummy.updateMatrix(); lm.setMatrixAt(i, dummy.matrix); }); lm.frustumCulled = false; scene.add(lm); }
  // ---- rocks that come down in the cave-in, bats
  { const g = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color: 0x6f665e, roughness: 0.95, flatShading: true }); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(g, mat); m.visible = false; scene.add(m); boulders.push({ m, on: false, vy: 0, fy: 0, sp: 0 }); } for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(g, mat); m.visible = false; scene.add(m); rollers.push({ m, on: false, vy: 0, s: 0, ox: 0, y: 0, vs: 0, sz: 1, sp: 0 }); } }
  { const wingG = new THREE.BufferGeometry(); wingG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.1, 0.42, 0, 0.04, 0.3, 0, -0.12, 0, 0, 0.1, 0.3, 0, -0.12, 0, 0, -0.08], 3)); wingG.computeVertexNormals(); const bm = new THREE.MeshBasicMaterial({ color: 0x0c0a0a, side: THREE.DoubleSide });
    for (let i = 0; i < 16; i++) { const g = new THREE.Group(), wl = new THREE.Mesh(wingG, bm), wr = new THREE.Mesh(wingG, bm); wr.scale.x = -1; g.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), bm), wl, wr); g.visible = false; scene.add(g); bats.push({ g, wl, wr, ph: R() * 6, ox: (R() - 0.5) * 5, oy: 1.5 + R() * 2.5, sp: 5 + R() * 4 }); } }
}
const cavK = () => sm(4, 12, caveR(G.s));
const Rh2 = (k) => { const x = Math.sin(k * 127.1 + 3.3) * 43758.5453; return x - Math.floor(x); };

function buildCart() {
  const B = new Builder(21), iron = 0x4a4d52, wood = 0x7a5636;
  B.box(1.1, 0.12, 1.7, 0, 0.42, 0, iron); for (const sx of [-1, 1]) { B.box(0.08, 0.62, 1.7, sx * 0.56, 0.5, 0, wood); for (const z of [-0.6, 0, 0.6]) B.box(0.1, 0.66, 0.08, sx * 0.575, 0.48, z, iron); } for (const z of [-0.85, 0.85]) { B.box(1.2, 0.62, 0.08, 0, 0.5, z, wood); B.box(1.24, 0.08, 0.1, 0, 1.08, z, iron); }
  for (const sx of [-1, 1]) B.box(0.09, 0.08, 1.74, sx * 0.575, 1.08, 0, iron); B.box(0.5, 0.1, 0.24, 0, 0.36, 1.0, iron);
  cart = new THREE.Group(); const body = B.mesh(); cart.add(body); cart.userData.wheels = [];
  const wg = new THREE.CylinderGeometry(0.22, 0.22, 0.09, 14).rotateZ(Math.PI / 2), wm = new THREE.MeshStandardMaterial({ color: 0x33363a, roughness: 0.5, metalness: 0.7 }); for (const sx of [-1, 1]) for (const z of [-0.55, 0.55]) { const w = new THREE.Mesh(wg, wm); w.position.set(sx * 0.45, 0.22, z); cart.add(w); cart.userData.wheels.push(w); const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.05), wm); w.add(sp); }
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.2, 1.4) })); lamp.position.set(0, 1.28, 0.9); cart.add(lamp); const pole = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), wm); pole.position.set(0, 1.16, 0.9); cart.add(pole);
  cartLight = new THREE.PointLight(0xffc98a, 40, 30, 1.6); cartLight.position.set(0, 1.9, 1.6); cart.add(cartLight);
  cart.rotation.order = 'YXZ'; scene.add(cart);
}

// ------------------------------------------------------------------ HUD and input
let hintT = 0, pickT = 0;
function hint(key, once = true) { if (once) { if (G.hints.has(key)) return; G.hints.add(key); } $('hint').textContent = T(key); $('hint').style.opacity = 1; hintT = 3.6; }
function pick(text) { $('pick').textContent = text; $('pick').style.opacity = 1; pickT = 1.8; }
function place(name) { const el = $('place'); $('placeKind').textContent = T('k_place'); $('placeName').textContent = name; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); if (audio.on) audio.placeChime(); }
const buzz = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (_) { /* not supported */ } };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const lampIcon = '<svg viewBox="0 0 32 32"><path fill="currentColor" d="M11 9h10l2 3v11l-2 3H11l-2-3V12zM13 5h6v3h-6z"/></svg>';
const shown = {};
function hud(force) {
  const set = (id, v, html) => { if (!force && shown[id] === v) return; shown[id] = v; if (html) $(id).innerHTML = v; else $(id).textContent = v; };
  set('rScore', T('bones', G.bones)); set('rSub', T('time', clock(G.time)));
  set('rLives', [0, 1, 2].map((i) => `<span class="${i < G.lives ? '' : 'lost'}" style="color:#ffc24a">${lampIcon}</span>`).join(''), true);
  set('rLabel', T('left', Math.max(0, Math.round((END - G.s) / 10) * 10)));
  const k = Math.round(clamp(G.s / END, 0, 1) * 100); if (shown.prog !== k) { shown.prog = k; $('rDog').style.left = k + '%'; }
  if (tiltEl) { const q = Math.round(clamp(G.tilt, -1.15, 1.15) * 100); if (shown.tilt !== q) { shown.tilt = q; tiltEl.firstChild.style.left = (50 + q * 0.43) + '%'; tiltEl.firstChild.style.background = Math.abs(q) > 78 ? '#ff5a3c' : Math.abs(q) > 50 ? '#ffc24a' : '#e9f2ff'; } }
}
function applyLang() {
  $('title').querySelector('h1').innerHTML = `<small>${T('over')}</small>${T('title')}`;
  $('title').querySelector('.story').textContent = T('story'); $('start').textContent = T('start'); $('title').querySelector('.keys').textContent = T('keys');
  $('again').textContent = T('again'); $('menu').textContent = T('menu'); $('lang').textContent = lang === 'pl' ? 'EN' : 'PL'; $('bBark').textContent = T('duck'); hud(true);
}
// the switch is set with its own keys (Q / E) or by tapping the arrows that come up before it – not by leaning, which the bends need.
// -1 picks the left-hand track, +1 the right-hand one; it stays as set until the points are passed
const forkAhead = () => FORKS.find((f) => G.s > f.a - 70 && G.s < f.a);
function setSwitch(dir) { const f = forkAhead(); if (!f || G.mode !== 'play') return; const sw = dir === Math.sign(f.off) ? 1 : 0; if (sw !== G.sw && audio.on) { audio.tone(sw ? 520 : 390, 0.07, 'square', 0.09); audio.burst(1500, 3, 0.05, 0.15, 'bandpass'); } G.sw = sw; buzz(20); }
function jump() { if (G.mode !== 'play' || G.jy > 0 || G.fall > 0) return; G.vy = 6.6; G.jy = 0.01; if (audio.on) audio.jump(); }
window.addEventListener('keydown', (e) => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') { if (G.mode === 'title' && e.code === 'Space') startGame(); else jump(); e.preventDefault(); }
  if (e.code === 'Enter' && G.mode === 'title') startGame();
  if (e.code === 'KeyQ') setSwitch(-1); if (e.code === 'KeyE') setSwitch(1);
  if (e.code === 'KeyM' && audio.on) audio.toggleMusic();
  if (e.code === 'KeyP') document.body.classList.toggle('clean');
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; touch.duck = false; touch.x = 0; });
{
  const zone = $('joyZone'), base = $('joy'), knob = $('joyKnob'), Rj = 50, NP = { passive: false }; let id = null, ox = 0;
  const each = (e, fn) => { e.preventDefault(); for (const t of e.changedTouches) fn(t); };
  const set = (dx) => { dx = clamp(dx, -Rj, Rj); knob.style.transform = `translate(${dx}px, 0px)`; touch.x = Math.abs(dx) < 7 ? 0 : dx / Rj; };
  zone.addEventListener('touchstart', (e) => each(e, (t) => { if (id !== null) return; id = t.identifier; const r = zone.getBoundingClientRect(); ox = t.clientX; base.style.left = (ox - r.left) + 'px'; base.style.top = (t.clientY - r.top) + 'px'; base.classList.add('act'); set(0); }), NP);
  zone.addEventListener('touchmove', (e) => each(e, (t) => { if (t.identifier === id) set(t.clientX - ox); }), NP);
  const end = (e) => each(e, (t) => { if (t.identifier !== id) return; id = null; base.classList.remove('act'); base.style.left = base.style.top = ''; set(0); });
  zone.addEventListener('touchend', end, NP); zone.addEventListener('touchcancel', end, NP);
  $('bJump').addEventListener('touchstart', (e) => { e.preventDefault(); jump(); }, NP);
  $('bBark').addEventListener('touchstart', (e) => { e.preventDefault(); touch.duck = true; }, NP);
  for (const ev of ['touchend', 'touchcancel']) $('bBark').addEventListener(ev, (e) => { e.preventDefault(); touch.duck = false; }, NP);
  $('bMusic').addEventListener('touchstart', (e) => { e.preventDefault(); if (audio.on) $('bMusic').classList.toggle('off', !audio.toggleMusic()); }, NP);
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, (e) => e.preventDefault());
}

// ------------------------------------------------------------------ game flow
const SEAT = [[0, 0.74, 0.36], [0, 0.78, -0.42]];
function reset() {
  Object.assign(G, { t: 0, time: 0, s: 0, v: 0, br: 0, jy: 0, vy: 0, tilt: 0, tiltT: 0, duck: 0, lives: 3, bones: 0, inv: 0, shake: 0, endT: 0, places: 0, streak: 0, streakT: 0, col: 0, colS: 0, lookBack: 0, fall: 0, forkDone: 0, fly: 0, clack: 0, batT: 0, landed: false, sw: 0, acc: 0, accT: 1, accK: 0, accD: 1, fallD: 0, fallB: false, pudI: 0, colK: 0, lean: 0, surge: 0, pv: 0, bump: 0 }); G.hints.clear();
  for (const o of obs) if (o.type === 'tub') { o.p = o.s; o.go = false; o.done = false; } for (const b of rollers) { b.on = false; b.m.visible = false; }
  for (const it of items) it.got = false; for (const q of boosts) { q.got = false; q.g.visible = true; } G.boost = 0; for (const b of boulders) { b.on = false; b.m.visible = false; } for (const b of bats) b.g.visible = false;
  cart.add(dog.root); dog.root.position.set(...SEAT[0]); dog.root.rotation.set(0, 0, 0); cart.add(cat.root); cat.root.position.set(...SEAT[1]); cat.root.rotation.set(0, 0, 0); cart.visible = true;
  puppies.forEach((p, i) => { p.x = HAY.x + 5.5 + (i % 2) * 1.2; p.s = HAY.s + 1.5 + i * 1.1; });
}
function startGame() {
  if (G.mode !== 'title') return;
  audio.start(); G.mode = 'play'; G.v = 3; $('title').classList.add('hidden'); for (const id of ['rTop', 'rLives', 'rMila']) $(id).style.opacity = 1; if (tiltEl) tiltEl.style.opacity = 1;
  setTimeout(() => { if (G.mode === 'play') { place(T('p0')); hint('h_start'); } }, 600); audio.bark(); dog.bark(); setTimeout(() => audio.meow(), 500);
}
function toTitle() { if (G.cue) { G.cue.style.opacity = 0; G.cueK = ''; } reset(); G.mode = 'title'; $('end').classList.add('hidden'); $('title').classList.remove('hidden'); for (const id of ['rTop', 'rLives', 'rMila']) $(id).style.opacity = 0; if (tiltEl) tiltEl.style.opacity = 0; }
function finish(win) {
  const stars = win ? (G.lives === 3 && G.time < 125 ? '★★★' : G.lives >= 2 ? '★★☆' : '★☆☆') : '';
  $('endTitle').textContent = T(win ? 'winT' : 'loseT'); $('endText').textContent = win ? T('winX', clock(G.time), G.bones, stars) : T('loseX', Math.max(0, Math.round(END - G.s)));
  $('end').classList.remove('hidden'); $('menu').style.display = ''; for (const id of ['rTop', 'rLives', 'rMila', 'hint', 'pick']) $(id).style.opacity = 0; if (tiltEl) tiltEl.style.opacity = 0; if (G.cue) G.cue.style.opacity = 0;
}
function hurt(text) {
  G.accD = G.tilt < 0 ? -1 : 1; G.accK = text === 'derail' ? 1 : 2; G.accT = text === 'derail' ? 0.9 : 0.55; G.acc = text === 'fell' ? 0 : G.accT;      // off on two wheels and back, or a jolt that lifts the back end
  G.lives--; G.inv = 1.9; G.shake = 0.8; G.v = Math.min(G.v, 7); G.tilt = 0; G.tiltT = 0; buzz(150); pick(T(text));
  if (audio.on) { audio.crack(); audio.yelp(); setTimeout(() => audio.meow(1.3), 250); }
  $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 200);
  cart.getWorldPosition(tmpV); for (let k = 0; k < 30; k++) pAdd.spawn(tmpV.x, tmpV.y + 0.4, tmpV.z, (Math.random() - 0.5) * 7, 1 + Math.random() * 5, (Math.random() - 0.5) * 7, 0.5 + Math.random() * 0.4, 0.09, 0.02, 5, 2.6, 0.6, 1, 12, 0.5);
  if (G.lives <= 0 && !spared(G)) { G.mode = 'over'; G.endT = 0; if (audio.on) audio.night(); }
}
function gotBone(x, y, z) { G.bones++; G.streak = G.streakT > 0 ? G.streak + 1 : 0; G.streakT = 0.5; if (audio.on) audio.coin(G.streak); for (let k = 0; k < 5; k++) pAdd.spawn(x, y, z, (Math.random() - 0.5) * 3, Math.random() * 3, (Math.random() - 0.5) * 3, 0.45, 0.2, 0.02, 4, 3, 1, 1, 0, 1); }

function stepRide(dt) {
  // ---- down a hole in the track: the cart drops between the trestles, bounces off a cross-tie and comes back up on the far side
  if (G.fall > 0) { G.fall = Math.max(0, G.fall - dt); const e = 1 - G.fall / FALL_T; G.s = lerp(G.fs0, G.fs1, e);
    if (!G.fallB && e > 0.4) { G.fallB = true; G.shake = Math.max(G.shake, 0.5); if (audio.on) { audio.land(); audio.tone(150, 0.32, 'sine', 0.22, 3.2); audio.burst(500, 1, 0.25, 0.12, 'bandpass', 0, 2.5); } cart.getWorldPosition(tmpV); for (let k = 0; k < 14; k++) pAlpha.spawn(tmpV.x + (Math.random() - 0.5), tmpV.y, tmpV.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.9, 0.3, 1.5, 0.55, 0.5, 0.44, 0.5, 1, 0.8); }
    if (!G.fall) { G.fallB = false; G.v = 7; G.bump = 1; G.shake = Math.max(G.shake, 0.35); if (audio.on) { audio.land(); audio.burst(2400, 3, 0.05, 0.12, 'bandpass'); } sparks(16); }
    return; }
  const prevS = G.s, br = G.br, slope = dyAt(G.s, br);
  // ---- speed: the gradient pulls, the cart always keeps rolling
  G.boost = Math.max(0, (G.boost || 0) - dt); const bk = Math.min(1, G.boost / 0.6);                    // a bolt caught in the air: a few seconds of far more speed
  G.v += (9.8 * -slope * 1.05 + 2.3 + 16 * bk - 0.0118 * (1 - 0.45 * bk) * G.v * G.v) * dt; G.v = clamp(G.v, G.s < 14 ? 3 : 7.5, 31 + 9 * bk); G.s += G.v * dt;
  // ---- switches: holding towards the side track when the points are reached takes it
  for (let i = 0; i < 2; i++) { const f = FORKS[i]; if (G.s > f.a - 60 && G.s < f.a) hint('h_fork'); if (prevS < f.a && G.s >= f.a) { G.br = G.sw === 1 && !G.bot ? i + 1 : 0; G.sw = 0; pick(T((G.br ? f.off < 0 : f.off > 0) ? 'left_t' : 'right_t')); if (audio.on) { audio.tone(300, 0.08, 'square', 0.1); audio.burst(1200, 2, 0.1, 0.25, 'bandpass'); } } if (prevS < f.b && G.s >= f.b) G.br = 0; }
  // ---- leaning: a bend throws the cart outwards; lean into it, or over it goes
  const force = G.v * G.v * curveAt(G.s, G.br) * 0.2 * (1 - 0.35 * bk), lean = input.x;                                     // + is thrown to the right
  { const out = -force, tgt = out + lean * 0.95; G.tilt += (tgt - G.tilt) * Math.min(1, dt * 4.2); }       // out: which way the bend tips the cart; leaning the other way cancels it
  if (Math.abs(force) > 0.55) hint('h_lean');
  if (Math.abs(G.tilt) > 1 && G.jy <= 0) { G.tiltT += dt; if (G.tiltT > 0.28 && G.inv <= 0 && !G.noHit) hurt('derail'); } else G.tiltT = Math.max(0, G.tiltT - dt * 2);
  // ---- jumping and ducking
  if (G.jy > 0 || G.vy > 0) { G.vy -= 17 * dt; G.jy += G.vy * dt; if (G.jy <= 0) { G.jy = 0; G.vy = 0; G.bump = 1; G.shake = Math.max(G.shake, 0.2); if (audio.on) audio.land(); sparks(8); } }
  G.duck += ((input.duck ? 1 : 0) - G.duck) * Math.min(1, dt * 14);
  // ---- what is in the way
  for (const o of obs) { if (o.br !== G.br) continue;
    if (o.type === 'tub' && !o.done) { if (!o.go && o.s > G.s && o.s - G.s < 42) { o.go = true; if (audio.on) { audio.scrape(); audio.burst(170, 2, 0.5, 0.25, 'lowpass'); } } if (o.go && o.p < o.s + TUB_RUN) { o.p = Math.min(o.s + TUB_RUN, o.p + Math.min(8, G.v * 0.5) * dt); if (audio.on && Math.random() < dt * 7) audio.burst(2600, 4, 0.03, 0.05, 'bandpass'); } }
    const os = oS(o); if (os < prevS - 8 || os > G.s + 70) continue; if (os > G.s && os < G.s + 50) hint(HN[o.type]);
    const safe = G.inv > 0 || G.noHit;
    if (o.type === 'gap') { if (!safe && G.s > o.s + 0.35 && G.s < o.s + o.len - 0.35 && G.jy <= 0.02) { hurt('fell'); G.fall = FALL_T; G.fs0 = G.s; G.fs1 = o.s + o.len + 2.5; G.fallB = false; G.fallD = 0; G.jy = 0; G.vy = 0; } }
    else if (o.type === 'tub') { if (!o.done && G.s >= os) { o.done = true; if (!safe && G.jy < 0.42) hurt('hit'); } }
    else if (!safe && prevS < o.s && G.s >= o.s) { if (o.type === 'beam' ? G.duck < 0.6 || G.jy > 0.25 : o.type === 'swing' ? swingLow(o, G.t) && (G.duck < 0.6 || G.jy > 0.25) : G.jy < 0.42) hurt('hit'); } }
  { let cue = '', bd = 41; for (const o of obs) { if (o.br !== G.br) continue; const d = oS(o) - G.s; if (d <= 0 || d >= bd) continue; bd = d;
      cue = d < G.v * 1.25 + 2 ? (o.type === 'beam' ? 'cueDuck' : o.type === 'swing' ? (swingLow(o, G.t + d / Math.max(G.v, 1), 1.05) ? 'cueDuck' : '') : 'cueJump') : ''; }
    if (cue !== G.cueK) { G.cueK = cue; if (cue) { G.cue.textContent = T(cue); G.cue.style.background = cue === 'cueDuck' ? '#7fd0ff' : '#ffc93c'; } G.cue.style.opacity = cue ? 1 : 0; } }
  for (const q of boosts) { if (q.got || q.br !== G.br) continue; if (q.s > G.s && q.s < G.s + 60) hint('h_boost'); if (Math.abs(q.s - G.s) < 1.5 && G.jy > 0.55) { q.got = true; q.g.visible = false; G.boost = 2.6; G.shake = Math.max(G.shake, 0.4); pick(T('boost')); buzz([30, 30, 90]); if (audio.on) { audio.whoosh(); audio.pickup('mirror'); audio.tone(880, 0.25, 'sawtooth', 0.08, 1.8); } for (let k = 0; k < 30; k++) pAdd.spawn(q.g.position.x, q.g.position.y, q.g.position.z, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, -G.v + (Math.random() - 0.5) * 6, 0.5, 0.2, 0.02, 1.4, 4, 6, 1, 0, 1); } }
  if (G.boost > 0 && Math.random() < dt * 80) { cart.updateMatrixWorld(); cart.localToWorld(tmpV.set((Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.6, -0.9)); pAdd.spawn(tmpV.x, tmpV.y, tmpV.z, (Math.random() - 0.5), Math.random(), G.v * 0.4, 0.4, 0.22, 0.02, 1.2, 3.6, 6, 1, 0, 1); }
  // ---- bones
  const hy = G.jy + 0.95 - G.duck * 0.2; for (const it of items) { if (it.got || it.br !== G.br || it.s < G.s - 2 || it.s > G.s + 2) continue; if (Math.abs(it.s - G.s) < 1.1 && Math.abs(it.h - hy) < 0.85) { it.got = true; P3(it.s, it.br); gotBone(tmpV.x, tmpV.y + it.h, tmpV.z); } }
  // ---- places
  const PL = [[20, 'p1'], [CAV[0].a + 10, 'p2'], [CAV[1].a + 6, 'p3'], [CAV[2].a + 10, 'p4'], [COL0 + 6, 'p5']]; if (G.places < PL.length && G.s > PL[G.places][0]) { place(T(PL[G.places][1])); G.places++; }
  // ---- the cave-in: it starts behind the cart and keeps a steady pace; any stop lets it catch up
  if (!G.col && G.s > COL0) { G.col = 1; G.lookBack = 1.6; G.colS = G.s - 15; hint('h_collapse', false); G.shake = 1; buzz([80, 60, 80, 60, 200]); if (audio.on) audio.rumble(2.4); }
  if (G.col === 1) { const gap = G.s - G.colS; G.colS += (Math.max(11.5, G.v * 0.86) + Math.max(0, gap - 17) * 0.9) * dt; if (G.inv > 0) G.colS = Math.min(G.colS, G.s - 13); G.colK = clamp((32 - gap) / 22, 0, 1); G.shake = Math.max(G.shake, 0.12 + G.colK * 0.4); if (audio.on && Math.random() < dt * (0.8 + G.colK * 2.2)) audio.rumble(0.7 + G.colK * 0.6);
    if (gap < 4 && G.inv <= 0 && !G.noHit) { hurt('caught'); G.colS = G.s - 26; }
    if (G.s > COL1) { G.col = 2; G.colK = 0; } }
  if (G.s > END - 110) hint('h_exit');
  // ---- wheels on the rails: clatter, sparks in the bends
  G.clack -= G.v * dt; if (G.clack <= 0 && G.jy <= 0) { G.clack = 5.2; if (audio.on) { audio.burst(180, 2, 0.05, 0.22, 'lowpass'); audio.burst(2400, 3, 0.03, 0.06, 'bandpass', 0.07); } }
  if (G.jy <= 0 && Math.abs(G.tilt) > 0.45 && Math.random() < dt * 60 * Math.abs(G.tilt)) { const sd = G.tilt > 0 ? 1 : -1; sparks(1, sd);
    if (caveR(G.s) < 3.6 && Math.random() < 0.45) { cart.localToWorld(tmpV.set(sd * 2.2, 0.3 + Math.random() * 1.1, (Math.random() - 0.5) * 2)); cart.localToWorld(tmpV2.set(sd * 0.4, 1.4, -1.5)).sub(tmpV).multiplyScalar(1.6 + Math.random() * 1.4); pAdd.spawn(tmpV.x, tmpV.y, tmpV.z, tmpV2.x, tmpV2.y, tmpV2.z, 0.35 + Math.random() * 0.3, 0.06, 0.01, 6, 3.2, 0.8, 1, 9, 0.5); } }      // and some of them jump back off the wall
  if (audio.on && Math.abs(G.tilt) > 0.7 && Math.random() < dt * 5) audio.scrape();
  if (G.s >= OUT) { G.mode = 'win'; G.endT = 0; G.fly = 0.0001; cart.getWorldPosition(tmpV); G.f0 = tmpV.clone(); if (audio.on) { audio.whoosh(); audio.fanfare(); } buzz([60, 40, 60]); place(T('p6')); }
}
function sparks(n, side = 0) { cart.updateMatrixWorld(); for (let k = 0; k < n; k++) { cart.localToWorld(tmpV.set(side ? side * 0.45 : (Math.random() < 0.5 ? -0.45 : 0.45), 0.05, (Math.random() - 0.5) * 1.2)); pAdd.spawn(tmpV.x, tmpV.y, tmpV.z, (Math.random() - 0.5) * 3 + side * 2, 0.5 + Math.random() * 2.5, 2 + Math.random() * 4, 0.3 + Math.random() * 0.3, 0.05, 0.01, 6, 3.2, 0.8, 1, 9, 0.5); } }

function placeCart(s, br, jy) {
  const dx = dxAt(s, br), dy = dyAt(s, br); P3(s, br, cart.position); cart.position.y += 0.1 + jy;
  let ox = 0, oy = 0, rx = 0, rz = 0;                                                                     // what an accident does to the cart
  if (G.fall > 0) { const e = 1 - G.fall / FALL_T; if (G.mode === 'over') { oy = -11 * G.fallD * G.fallD; rx = 0.4 + G.fallD * 1.4; } else if (e < 0.4) { const u = e / 0.4; oy = -1.5 * u * u; rx = 0.55 * u; } else { const u = (e - 0.4) / 0.6; oy = -1.5 * (1 - u) + 5 * u * (1 - u); rx = lerp(0.55, -0.45, Math.min(1, u * 2.4)) * (1 - sm(0.7, 1, u)); } }
  else if (G.acc > 0) { const e = 1 - G.acc / G.accT, b = Math.sin(Math.PI * e); if (G.accK === 1) { rz = G.accD * 0.78 * Math.pow(b, 0.7); oy = 0.4 * b; ox = G.accD * 0.5 * b; } else { rx = 0.3 * Math.sin(Math.PI * Math.min(1, e * 1.6)) - 0.12 * b; oy = 0.26 * b; rz = Math.sin(e * 19) * 0.07 * (1 - e); } }
  cart.position.x += ox; cart.position.y += oy;
  cart.rotation.set(Math.atan(-dy) + (jy > 0 ? clamp(-G.vy * 0.03, -0.25, 0.25) : 0) + rx, Math.PI - Math.atan(dx), G.tilt * 0.42 + rz + (G.inv > 0 && !rz ? Math.sin(G.t * 32) * 0.05 : 0));
}
function step(dt) {
  G.t += dt; RU.uTime.value = G.t;
  const play = G.mode === 'play', title = G.mode === 'title', win = G.mode === 'win';
  input.x = clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + touch.x, -1, 1); input.duck = !!(keys.KeyS || keys.ArrowDown || touch.duck);
  if (G.bot && play) bot();
  G.inv = Math.max(0, G.inv - dt); G.streakT -= dt; G.shake = Math.max(0, G.shake - dt * 1.5);
  if (play) { G.time += dt; stepRide(dt); }
  else if (G.mode === 'over') { G.endT += dt; if (G.endT > 1.8 && $('end').classList.contains('hidden')) finish(false); }
  if (G.acc > 0) { G.acc = Math.max(0, G.acc - dt); if (G.accK === 1 && Math.random() < dt * 70) sparks(1, G.accD); if (!G.acc) { G.bump = 1; G.shake = Math.max(G.shake, 0.3); if (audio.on) { audio.land(); audio.burst(2400, 3, 0.05, 0.14, 'bandpass'); audio.tone(190, 0.12, 'square', 0.07, 0.6); } sparks(G.accK === 1 ? 18 : 8); } }      // back on the rails with a clang
  if (G.mode === 'over' && G.fall > 0) G.fallD += dt;
  for (const q of swings) q.piv.rotation.z = swingA(q.o, G.t);
  for (const q of tubs) { P3(q.o.p, 0, q.g.position); q.g.position.y += 0.02; q.g.rotation.set(Math.atan(dyAt(q.o.p, 0)), -Math.atan(dxAt(q.o.p, 0)), q.o.go && q.o.p < q.o.s + TUB_RUN ? Math.sin(G.t * 31) * 0.02 : 0); }
  // ---- the cart and its crew
  if (!win) placeCart(G.s, G.br, G.jy);
  for (const w of cart.userData.wheels) w.rotation.x += G.v * dt / 0.22 * (play ? 1 : 0);
  cart.visible = G.inv <= 0 || G.acc > 0 || G.fall > 0 || Math.floor(G.t * 14) % 2 === 0;
  // the crew: they throw their weight into the bends, rock back when the cart surges and forward when it is checked,
  // float a little in the air and sink into the cart on landing; ears and tail stream in the wind
  { const a = dt > 0 ? clamp((G.v - G.pv) / dt / 12, -1, 1) : 0; G.pv = G.v; G.surge += ((play ? a : 0) - G.surge) * Math.min(1, dt * 5); G.lean += ((play ? input.x : 0) - G.lean) * Math.min(1, dt * 8); G.bump = Math.max(0, G.bump - dt * 4.5); }
  if (dog.root.parent === cart) { const dk = G.duck, bk = Math.min(1, (G.boost || 0) / 0.6), wind = play ? clamp((G.v - 12) / 14, 0, 1) + bk * 0.45 : 0, air = G.jy > 0 ? Math.min(1, G.jy * 1.4) : 0, lift = air * 0.07 - G.bump * 0.08, fear = G.col === 1 && play ? G.colK : 0;
    dog.root.position.set(SEAT[0][0] - G.lean * 0.1, SEAT[0][1] - dk * 0.26 + lift, SEAT[0][2] - G.surge * 0.05); cat.root.position.set(SEAT[1][0] - G.lean * 0.08, SEAT[1][1] - dk * 0.2 + lift * 1.3, SEAT[1][2] - G.surge * 0.07);
    dog.root.rotation.set(-G.surge * 0.2 + G.bump * 0.1, 0, G.lean * 0.36 + G.tilt * 0.08); cat.root.rotation.set(-G.surge * 0.26 + G.bump * 0.12, 0, G.lean * 0.3 + G.tilt * 0.08);
    dog.animate(dt, { speed: 0, grounded: !air, vy: G.vy, sit: 1 - air * 0.25, slide: dk, happy: 0.7, pant: true, wind, lookY: clamp(-input.x * 0.5, -0.6, 0.6), lookX: -air * 0.25 });
    cat.animate(dt, { speed: 0, grounded: true, vy: 0, sit: 1, crouch: Math.max(dk, G.v > 22 ? 1 : 0, air), wind, lookY: fear > 0.45 && Math.sin(G.t * 1.9) > 0.2 ? 1.25 : clamp(-input.x * 0.35, -0.4, 0.4) }); }
  // ---- the flight out of the hillside into the haystack, and the party
  if (win) { G.endT += dt; const Tf = 1.35, e = Math.min(1, G.endT / Tf), hx = HAY.x, hy = HAY.y + 1.3, hz = -HAY.s + 1.4;
    if (e < 1) { cart.position.set(lerp(G.f0.x, hx, e), lerp(G.f0.y, hy, e) + 4 * 3.4 * e * (1 - e), lerp(G.f0.z, hz, e)); cart.rotation.set(-0.35 + e * 1.0, Math.PI, Math.sin(e * 9) * 0.1); }
    else if (!G.landed) { G.landed = true; G.shake = 0.7; cart.position.set(hx, hy - 0.5, hz); cart.rotation.set(0.5, Math.PI + 0.3, 0.25); if (audio.on) { audio.land(); audio.bark(); } for (let k = 0; k < 70; k++) pAlpha.spawn(hx + (Math.random() - 0.5) * 2, hy + Math.random(), hz + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 8, 2 + Math.random() * 6, (Math.random() - 0.5) * 8, 1.2 + Math.random(), 0.12, 0.1, 0.86, 0.72, 0.34, 1, 9, 0.6);
      scene.attach(dog.root); scene.attach(cat.root); G.hop = [{ o: dog.root, an: dog, tx: hx + 1.6, ts: HAY.s - 3.6, isDog: true }, { o: cat.root, an: cat, tx: hx - 1.3, ts: HAY.s - 3.4 }]; for (const q of G.hop) { q.x0 = q.o.position.x; q.y0 = q.o.position.y; q.z0 = q.o.position.z; } }
    if (G.landed) { const k = clamp((G.endT - Tf - 0.3) / 0.7, 0, 1); for (const q of G.hop) { const ty = G.gH(q.tx, q.ts); q.o.position.set(lerp(q.x0, q.tx, k), lerp(q.y0, ty, k) + Math.sin(k * Math.PI) * 1.4, lerp(q.z0, -q.ts, k)); q.o.rotation.set(0, Math.PI, 0); q.an.animate(dt, k < 1 ? { speed: 4, grounded: false, vy: 2 - k * 4 } : { speed: 0, grounded: true, vy: 0, sit: 1, happy: 1, pant: q.isDog }); }
      if (Math.random() < dt * 0.7 && audio.on) audio.bark(0.95 + Math.random() * 0.2); }
    if (G.endT > 7.5 && $('end').classList.contains('hidden')) finish(true); }
  people.forEach((p) => { p.m.position.y = p.y + Math.abs(Math.sin(G.t * (win ? 7 : 2) + p.ph)) * (win && G.landed ? 0.4 : 0.03); });
  puppies.forEach((p, i) => { const hopY = Math.abs(Math.sin(G.t * (win ? 8 : 3) + i * 1.3)) * (win ? 0.4 : 0.06); p.d.root.position.set(p.x, G.gH(p.x, p.s) + hopY, -p.s); p.d.root.rotation.y = Math.atan2(HAY.x - p.x, -HAY.s + p.s) + Math.PI * 0; p.d.animate(dt, { speed: 0, grounded: hopY < 0.05, vy: 1, happy: 1, pant: true, sit: win ? 0 : 1 }); });
  // ---- the cave-in behind: boulders dropping from the roof, dust rolling down the gallery
  if (G.col === 1) { for (let rep2 = 0; rep2 < 2; rep2++) if (Math.random() < dt * 16) { const b = boulders.find((q) => !q.on); if (b) { const s = G.colS + (Math.random() < 0.75 ? Math.random() * 9 - 3 : 12 + Math.random() * 40), x = px(s, 0) + (Math.random() - 0.5) * 4.6, sz = 0.25 + Math.random() * (s < G.colS + 10 ? 1.7 : 0.3); if (s > G.colS + 10 && Math.abs(x - px(s, 0)) < 1.3) b.on = false; else { b.on = true; b.m.visible = true; b.m.position.set(x, py(s, 0) + 3.6, -s); b.m.scale.setScalar(sz); b.vy = 0; b.fy = py(s, 0) - 0.4 + sz * 0.5; b.sp = (Math.random() - 0.5) * 8; } } }
    for (let k = 0; k < 3; k++) if (Math.random() < dt * 30) { const s = Math.min(G.colS - 2 + Math.random() * 9, G.s - 10.5); pAlpha.spawn(px(s, 0) + (Math.random() - 0.5) * 4.5, py(s, 0) + Math.random() * 3.2, -s, (Math.random() - 0.5) * 2, 0.4 + Math.random(), -(G.v * 0.75 + Math.random() * 4), 1.8, 1.6, 5, 0.66, 0.6, 0.52, 0.5, 0.3, 0.4); } }
  if (G.col === 1) for (let k = 0; k < 3; k++) if (Math.random() < dt * 30) { const s = G.s + 4 + Math.random() * 34, x = px(s, G.br) + (Math.random() - 0.5) * 4.4; pAlpha.spawn(x, py(s, G.br) + 3.2, -s, (Math.random() - 0.5) * 0.6, -1 - Math.random() * 2, 0, 0.9, 0.1 + Math.random() * 0.12, 0.3, 0.42, 0.37, 0.32, 0.9, 12, 0.2); }
  if (G.col === 1 && play) { const k = G.colK;
    for (let r2 = 0; r2 < 3; r2++) if (Math.random() < dt * 16 * k * k) { const s = G.s - 3 + Math.random() * 9; pAlpha.spawn(px(s, G.br) + (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * 1.2), py(s, G.br) + Math.random() * 2.8, -s, (Math.random() - 0.5), 0.3 + Math.random() * 0.6, -(G.v + 4 + Math.random() * 9), 1.2, 0.8, 2.6, 0.6, 0.54, 0.46, 0.07 + 0.12 * k, 0.2, 0.3); }
    if (Math.random() < dt * (1.5 + 9 * k)) { const b = rollers.find((q) => !q.on); if (b) { b.on = true; b.m.visible = true; b.s = G.s - 9 - Math.random() * 4; b.ox = (Math.random() < 0.5 ? -1 : 1) * (1.35 + Math.random() * 0.75); b.sz = 0.14 + Math.random() * 0.3; b.y = 1.2 + Math.random() * 1.6; b.vy = 1 + Math.random() * 2; b.vs = G.v + 5 + Math.random() * 11; b.sp = 6 + Math.random() * 8; b.m.scale.setScalar(b.sz); } } }
  for (const b of rollers) if (b.on) { b.vy -= 20 * dt; b.y += b.vy * dt; b.s += b.vs * dt; b.vs = Math.max(4, b.vs - 2.5 * dt); const fy = -0.36 + b.sz * 0.6; if (b.y < fy) { b.y = fy; b.vy = Math.abs(b.vy) * 0.55; if (b.vy > 2 && Math.random() < 0.6) { pAdd.spawn(px(b.s, 0) + b.ox, py(b.s, 0) + fy, -b.s, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, -b.vs * 0.5, 0.3, 0.05, 0.01, 6, 3.2, 0.8, 1, 9, 0.5); if (audio.on && Math.random() < 0.35) audio.burst(900 + Math.random() * 900, 3, 0.05, 0.1, 'bandpass'); } }
    b.m.position.set(px(b.s, 0) + b.ox, py(b.s, 0) + b.y, -b.s); b.m.rotation.x -= b.sp * dt; b.m.rotation.z += b.sp * 0.4 * dt; if (b.s > G.s + 46 || b.s < G.s - 22 || G.col !== 1) { b.on = false; b.m.visible = false; } }
  for (const b of boulders) if (b.on) { b.vy -= 22 * dt; b.m.position.y += b.vy * dt; b.m.rotation.x += b.sp * dt; b.m.rotation.z += b.sp * 0.7 * dt; if (b.m.position.y <= b.fy) { b.m.position.y = b.fy; if (b.vy < -4) { for (let k = 0; k < 5; k++) pAlpha.spawn(b.m.position.x, b.fy, b.m.position.z, (Math.random() - 0.5) * 3, 0.5 + Math.random() * 1.5, (Math.random() - 0.5) * 3, 0.9, 0.3, 1.4, 0.5, 0.45, 0.4, 0.5, 1, 0.8); if (audio.on && Math.random() < 0.3) audio.land(); } b.vy = 0; b.sp = 0; if (-b.m.position.z < G.s - 30 || G.col !== 1) { b.on = false; b.m.visible = false; } } }
  if (play && Math.random() < dt * (cavK() > 0.3 ? 9 : 3)) { const s = G.s + 3 + Math.random() * 30, x = px(s, G.br) + (Math.random() - 0.5) * (cavK() > 0.3 ? 14 : 3.6); pAlpha.spawn(x, py(s, G.br) + 3 + Math.random() * (cavK() > 0.3 ? 6 : 0.2), -s, 0, -2, 0, 0.9, 0.035, 0.03, 0.6, 0.75, 0.9, 0.9, 16, 0); }      // drips
  // ---- bats burst out of the dark in the first cavern
  if (play && !G.batT && G.s > CAV[0].a + 30) { G.batT = 0.001; if (audio.on) for (let k = 0; k < 4; k++) audio.tone(2400 + k * 300, 0.06, 'square', 0.03, 0.6, k * 0.09); }
  if (G.batT) { G.batT += dt; for (const b of bats) { const s = CAV[0].a + 95 - G.batT * b.sp * 4 + b.ph * 3, fl = Math.sin(G.t * 22 + b.ph); b.g.visible = G.batT < 7 && s > G.s - 12; b.g.position.set(px(s, 0) + b.ox + Math.sin(G.t * 3 + b.ph) * 0.8, py(s, 0) + b.oy + Math.sin(G.t * 4 + b.ph * 2) * 0.5, -s); b.g.rotation.y = 0; b.wl.rotation.z = -fl * 0.9; b.wr.rotation.z = fl * 0.9; } }
  // ---- bones
  for (const q of boosts) if (!q.got) { q.m.rotation.y = G.t * 3; q.g.position.y += Math.sin(G.t * 3 + q.s) * 0.003; }
  let n = 0; for (const it of items) { if (it.got || n >= 80 || it.s < G.s - 4 || it.s > G.s + 90) continue; if (it.br && forkAt(it.s) !== it.br) continue; P3(it.s, it.br, dummy.position); dummy.position.y += it.h + Math.sin(G.t * 3 + it.s) * 0.05; dummy.rotation.set(0.3, G.t * 3 + it.s * 0.4, 0.5); dummy.scale.setScalar(1.5); dummy.updateMatrix(); boneMesh.setMatrixAt(n++, dummy.matrix); }
  boneMesh.count = n; boneMesh.instanceMatrix.needsUpdate = true;
  // ---- water and light that move: the fall, its spray, puddles thrown up by the wheels, lamps that gutter while the roof comes down
  { G.fallU.uT.value = G.t; const fp = G.fallP, near = Math.abs(G.s + fp[2]) < 150;
    if (near && play) for (let k = 0; k < 2; k++) if (Math.random() < dt * 9) pAlpha.spawn(fp[0] + Math.random() * 3, fp[1] + 0.4, fp[2] + (Math.random() - 0.5) * 8, Math.random() * 1.5, 0.8 + Math.random() * 1.6, (Math.random() - 0.5) * 1.5, 2.6, 1.6, 6, 0.72, 0.84, 0.94, 0.13, -0.1, 0.3);
    if (play) { while (G.pudI < G.puddles.length && G.puddles[G.pudI] < G.s) { if (G.puddles[G.pudI] > G.s - 3 && G.br === 0 && G.jy <= 0.05) { cart.updateMatrixWorld(); for (let k = 0; k < 22; k++) { const sd = k % 2 ? 1 : -1; cart.localToWorld(tmpV.set(sd * 0.5, 0.1, (Math.random() - 0.5) * 1.2)); cart.localToWorld(tmpV2.set(sd * (2.5 + Math.random() * 3.5), 0.1, -1 - Math.random() * 2)).sub(tmpV); pAlpha.spawn(tmpV.x, tmpV.y, tmpV.z, tmpV2.x, 1.6 + Math.random() * 3.4, tmpV2.z - G.v * 0.5, 0.55 + Math.random() * 0.3, 0.16, 0.05, 0.6, 0.7, 0.8, 0.8, 11, 0.4); } if (audio.on) audio.splash(0.14); } G.pudI++; } }
    const cin = G.col === 1 && play; G.flick = cin ? clamp(0.78 + 0.34 * Math.sin(G.t * 37) * Math.sin(G.t * 13.1) - (Math.sin(G.t * 5.3) > 0.9 ? 0.55 : 0), 0.12, 1.1) : 1;
    G.lampM.color.setRGB(6 * G.flick, 3.6 * G.flick, 1.3 * G.flick); G.haloM.opacity = 0.7 * G.flick; G.coneM.opacity = 0.13 * G.flick; G.shaftM.opacity = 0.2 * (0.85 + 0.15 * Math.sin(G.t * 0.7)); G.poolM.opacity = 0.75 + 0.2 * Math.sin(G.t * 1.9);
    const out = sm(END - 150, END - 30, G.s); G.rayM.opacity = (win ? 0.2 : 0.42 * out) * (0.88 + 0.12 * Math.sin(G.t * 1.3));
    if ((play && G.s > END - 80) || win) { const xE = cx(END), yE = trackY(END); for (let k = 0; k < 2; k++) if (Math.random() < dt * 16) { const c = [[0.85, 0.55, 0.12], [0.75, 0.3, 0.1], [0.55, 0.6, 0.15], [0.9, 0.72, 0.2]][(Math.random() * 4) | 0], inside = Math.random() < 0.6; pAlpha.spawn(xE + (Math.random() - 0.5) * (inside ? 3.6 : 12), yE + 0.3 + Math.random() * (inside ? 2.6 : 5), -END + (inside ? Math.random() * 6 : -Math.random() * 16), Math.sin(G.t * 2.3 + k) * 2.2, 0.6 + Math.random() * 1.6, inside ? 3 + Math.random() * 5 : (Math.random() - 0.3) * 4, 2.6, 0.15, 0.1, c[0], c[1], c[2], 0.95, 1.1, 0.7); } } }
  pAdd.update(dt); pAlpha.update(dt);
  // ---- light: the nearest glowing things lend their colour; near the mouth the day pours in
  const day = sm(END - 70, END + 4, G.s) * (win ? 1 : 1), cav = sm(4, 12, caveR(G.s));
  { G.glowT = (G.glowT || 0) - dt; if (G.glowT <= 0) { G.glowT = 0.25; const cs = G.s + 9; G.near = glow.filter((q) => Math.abs(-q.z - cs) < 42 && !(q.boost && q.boost.got)).sort((p2, q) => Math.abs(-p2.z - cs) - Math.abs(-q.z - cs)).slice(0, 5); }
    const near = G.near || [];
    glowL.forEach((l) => { const q = l.userData.q, keep = q && near.includes(q), want = keep ? (q.lamp ? 26 * (G.flick || 1) : 150) * (1 - day) : 0; l.intensity += (want - l.intensity) * Math.min(1, dt * (keep ? 2.2 : 3.5));
      if (!keep && l.intensity < 0.6) { const free = near.find((c2) => !glowL.some((o) => o.userData.q === c2)); l.userData.q = free || null; l.intensity = 0; if (free) { l.position.set(free.x, free.y, free.z); l.color.setRGB(free.c[0] / 4, free.c[1] / 4, free.c[2] / 4); } } }); }
  hemi.intensity = lerp(lerp(0.32, 1.25, cav), 0.9, day); hemi.color.setRGB(lerp(lerp(0.55, 0.5, cav), 0.75, day), lerp(lerp(0.52, 0.62, cav), 0.86, day), lerp(lerp(0.5, 0.85, cav), 1, day)); sun.intensity = 3 * day; scene.environmentIntensity = lerp(0.1, 0.5, day);
  scene.fog.color.setRGB(lerp(lerp(0.04, 0.03, cav), 0.72, day), lerp(lerp(0.03, 0.05, cav), 0.84, day), lerp(lerp(0.02, 0.08, cav), 0.94, day)); scene.fog.density = lerp(lerp(0.034, 0.011, cav), 0.004, day); fogUniforms.uFogColor.value.copy(scene.fog.color); fogUniforms.uFogDensity.value = scene.fog.density;
  renderer.toneMappingExposure = lerp(1.2, 0.95, day) + sm(END - 40, END - 8, G.s) * (1 - sm(END - 8, END + 20, G.s + (win ? 40 : 0))) * 1.4;      // dazzled for a moment at the mouth
  cartLight.intensity = lerp(40, 0, day) * (G.col === 1 ? 0.9 + Math.sin(G.t * 23) * 0.06 + Math.sin(G.t * 9.1) * 0.05 : 1);
  // ---- camera: right behind the cart in the galleries, swinging out wide in the caverns, rolling with the bends
  const sh = G.shake * G.shake * 0.35, tall = camera.aspect < 1 ? 1 : 0;
  if (title) { const a = Math.sin(G.t * 0.14) * 0.9 + 0.2, x = cx(0), y = trackY(0); camera.position.set(x + Math.sin(a) * 3.1, y + 1.75, 6.2 + Math.cos(a) * 3.6); camera.lookAt(x + Math.sin(a) * 0.4, y + 0.95, 1.0); }      // sways across the cellar, looking past the cart at the arch
  else if (win) { const a = 0.5 + G.endT * 0.16; camera.position.lerp(tmpV.set(HAY.x + Math.sin(a) * (11 + tall * 4), HAY.y + 4.2, -HAY.s + Math.cos(a) * (11 + tall * 4) + 2), Math.min(1, dt * (G.landed ? 1.6 : 3))); tmpV.copy(cart.position); if (G.landed) tmpV.set(HAY.x, HAY.y + 1.2, -HAY.s + 1.5); camera.lookAt(tmpV); }
  else if (G.lookBack > 0) { G.lookBack -= dt; P3(G.s + 5.5, G.br); tmpV.y += 2.3; tmpV.x += 0.9; camera.position.lerp(tmpV, Math.min(1, dt * 9)); P3(G.colS + 4, 0, tmpV2); tmpV2.y += 1.6; camera.lookAt(tmpV2); camera.position.x += (Math.random() - 0.5) * 0.12; camera.position.y += (Math.random() - 0.5) * 0.12; }      // a glance over the shoulder: the roof is coming down
  else { const back = 4.6 + tall * 2.2 + G.v * 0.06 + cav * 5.5, up = 2.05 + tall * 0.6 + cav * 2.6, cs = G.s - back, bk = G.br && forkAt(cs) === G.br ? G.br : forkAt(cs) ? G.br : 0;
    P3(cs, bk); tmpV.y += up + G.jy * 0.45; tmpV.x += cav * Math.sin(G.t * 0.25) * 1.5; camera.position.lerp(tmpV, Math.min(1, dt * 8)); camera.position.x += (Math.random() - 0.5) * sh; camera.position.y += (Math.random() - 0.5) * sh;
    const ls = G.s + 7 + cav * 4; P3(ls, forkAt(ls) === G.br ? G.br : 0, tmpV2); tmpV2.y += 1.0 + G.jy * 0.3 - cav * 1.2; camera.lookAt(tmpV2); camera.rotateZ(G.tilt * 0.16 - curveAt(G.s, G.br) * G.v * 0.5); }
  const fov = 66 + (tall ? 8 : 0) + (play ? clamp((G.v - 12) * 0.9, 0, 16) + Math.min(1, (G.boost || 0) / 0.6) * 9 : 0); if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
  G.dustU.uT.value = G.t; G.dustU.uCam.value.copy(camera.position); G.dustU.uSize.value = renderer.domElement.height / 700; G.dustU.uK.value = 1 - day;
  sky.position.copy(camera.position); sun.target.position.set(HAY.x, HAY.y, -HAY.s + 10); sun.position.copy(sun.target.position).addScaledVector(SUN, 110);
  hud(); if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').style.opacity = 0; } if (pickT > 0) { pickT -= dt; if (pickT <= 0) $('pick').style.opacity = 0; }
  { const on = play && G.col === 1, k = on ? G.colK : 0, gap = Math.max(0, Math.round(G.s - G.colS)); G.dustK = (G.dustK || 0) + (k - (G.dustK || 0)) * Math.min(1, dt * 3);
    if (G.colEl) { const o = on ? '1' : '0'; if (G.colEl.style.opacity !== o) G.colEl.style.opacity = o; if (on && shown.col !== gap) { shown.col = gap; G.colEl.lastChild.textContent = T('colBar', gap); const f = G.colEl.firstChild.firstChild; f.style.width = Math.round(clamp(1 - (gap - 4) / 30, 0.04, 1) * 100) + '%'; f.style.background = gap < 12 ? '#ff4a2e' : gap < 19 ? '#ff9a3c' : '#c9a57a'; G.colEl.classList.toggle('near', gap < 12); }
      const dq = Math.round(G.dustK * G.dustK * 20) / 20; if (shown.dust !== dq) { shown.dust = dq; G.dustEl.style.opacity = dq; } } }
  { const f = play && !G.bot ? forkAhead() : null, key = f ? FORKS.indexOf(f) + ':' + G.sw + lang : ''; if (shown.sw !== key) { shown.sw = key; G.swEl.style.opacity = f ? 1 : 0; G.swEl.style.pointerEvents = f ? 'auto' : 'none';
      if (f) [-1, 1].forEach((dir, i) => { const b = G.swEl.children[i], on = (dir === Math.sign(f.off) ? 1 : 0) === G.sw; b.textContent = dir < 0 ? '◀ ' + (isTouch ? '' : 'Q · ') + T('swL') : T('swR') + (isTouch ? '' : ' · E') + ' ▶'; b.style.background = on ? '#ffc93c' : 'rgba(10,10,14,.6)'; b.style.color = on ? '#1a1408' : '#e9f2ff'; b.style.borderColor = on ? '#ffe9a8' : 'rgba(255,255,255,.35)'; b.style.transform = on ? 'scale(1.08)' : 'scale(1)'; }); } }
  if (audio.on) { audio.musicMine({ play, soft: win, stage: G.col === 1 ? 2 : 1 }); audio.setReverb((play || G.mode === 'over' ? lerp(0.2, 0.5, cav) : 0.12) * (1 - day));
    if (audio.river) audio.river.g.gain.setTargetAtTime(play ? 0.4 / (1 + ((G.s + G.fallP[2]) / 45) ** 2) : 0, audio.ctx.currentTime, 0.3);
    if (audio.fall) { audio.fall.f.frequency.setTargetAtTime(150, audio.ctx.currentTime, 0.2); audio.fall.g.gain.setTargetAtTime(play && G.col === 1 ? 0.25 + 0.75 * G.colK : 0, audio.ctx.currentTime, 0.25); }
    if (play && Math.random() < dt * lerp(0.25, 1.1, cav) * (1 - day)) audio.tone(1300 + Math.random() * 1500, 0.07, 'sine', 0.035 + Math.random() * 0.03, 1.5, Math.random() * 0.2); if (audio.wind) audio.wind.g.gain.setTargetAtTime(play ? 0.04 + G.v * 0.006 : 0.03, audio.ctx.currentTime, 0.3); }
}
// plays the level by itself (testing): leans against every bend, ducks and jumps on cue, stays on the main line
function bot() {
  input.x = clamp(G.v * G.v * curveAt(G.s + G.v * 0.12, G.br) * 0.2 / 0.95, -1, 1); input.duck = false;
  for (const o of obs) { const os = oS(o); if (o.br !== G.br || os < G.s - 1 || os > G.s + 30) continue; const d = os - G.s; if (o.type === 'beam' || o.type === 'swing') { if (d < G.v * 0.45 + 1 && d > -0.6) input.duck = true; } else if (d < G.v * 0.2 + 0.4 && d > -0.2 && G.jy <= 0) jump(); }
}

let last = 0, fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  if (document.hidden) return;
  if (G.freeze) { draw(); return; }                        // testing: hold the picture still (__mine.G.freeze)
  step(dt); draw();
  fpsAcc += dt; fpsN++; if (fpsAcc > 2.5) { if (fpsAcc / fpsN > 0.03 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio * 0.85); resize(); } fpsAcc = 0; fpsN = 0; }
}
async function boot() {
  document.body.classList.add('sled'); if (isTouch) document.body.classList.add('touch');
  await new Promise((r) => setTimeout(r, 30));
  tex = createTextures();
  buildMine(); buildCart();
  dog = buildDog(tex, {}); cat = buildCat({ scale: 1.15 }); if (HQ) { addFur(dog.root, DOG_FUR); addFur(cat.root, CAT_FUR); }
  for (let i = 0; i < 3; i++) { const d = buildDog(tex, { scale: 0.43, head: 1.3, leg: 0.8, ear: 1.15, snout: 0.72 }); scene.add(d.root); puppies.push({ d, x: 0, s: 0 }); }
  pAdd = new Particles(600, true); pAlpha = new Particles(700, false); scene.add(pAdd.mesh, pAlpha.mesh);
  $('rCat').textContent = '🌳'; $('rCat').style.left = '100%';
  tiltEl = document.createElement('div'); tiltEl.style.cssText = 'position:fixed;left:50%;bottom:calc(74px + env(safe-area-inset-bottom));transform:translateX(-50%);width:190px;height:8px;border-radius:5px;background:rgba(10,10,14,.55);border:1px solid rgba(255,255,255,.28);opacity:0;transition:opacity .4s;z-index:3;pointer-events:none';
  G.cue = document.createElement('div'); G.cue.style.cssText = 'position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:6px 16px;border-radius:999px;font:700 clamp(15px,2.2vw,21px)/1 system-ui,sans-serif;letter-spacing:.08em;color:#1a1408;background:#ffc93c;box-shadow:0 0 22px rgba(255,190,60,.55);opacity:0;transition:opacity .12s;z-index:3;pointer-events:none'; document.body.appendChild(G.cue);
  tiltEl.innerHTML = '<i style="position:absolute;top:-4px;left:50%;width:10px;height:14px;margin-left:-5px;border-radius:3px;background:#e9f2ff;transition:left .08s linear"></i><b style="position:absolute;left:50%;top:-2px;width:1px;height:10px;background:rgba(255,255,255,.5)"></b>'; document.body.appendChild(tiltEl);
  { const st = document.createElement('style'); st.textContent = '@keyframes colPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}} #colBar.near{animation:colPulse .45s ease-in-out infinite}'; document.head.appendChild(st);
    G.colEl = document.createElement('div'); G.colEl.id = 'colBar'; G.colEl.style.cssText = 'position:fixed;left:calc(18px + env(safe-area-inset-left));top:calc(66px + env(safe-area-inset-top));transform-origin:0 50%;width:min(190px,40vw);opacity:0;transition:opacity .4s;z-index:3;pointer-events:none;text-align:left;font:700 13px/1 system-ui,sans-serif;letter-spacing:.14em;color:#ffe2c4;text-shadow:0 1px 4px #000';
    G.colEl.innerHTML = '<div style="height:9px;border-radius:5px;background:rgba(10,10,14,.6);border:1px solid rgba(255,255,255,.3);overflow:hidden;margin-bottom:6px"><i style="display:block;height:100%;width:10%;background:#c9a57a;transition:width .15s linear,background .3s"></i></div><span></span>'; document.body.appendChild(G.colEl);
    G.dustEl = document.createElement('div'); G.dustEl.style.cssText = 'position:fixed;inset:0;opacity:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 46%,rgba(96,82,66,.4) 78%,rgba(60,50,40,.85) 100%)'; document.body.appendChild(G.dustEl); }
  { const el = G.swEl = document.createElement('div'); el.style.cssText = 'position:fixed;left:50%;bottom:calc(146px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;opacity:0;transition:opacity .2s;z-index:6;pointer-events:none;font:700 clamp(14px,2vw,19px)/1 system-ui,sans-serif;letter-spacing:.04em;user-select:none;-webkit-user-select:none;touch-action:none';
    for (const dir of [-1, 1]) { const b = document.createElement('div'); b.style.cssText = 'padding:11px 18px;border-radius:14px;border:2px solid rgba(255,255,255,.35);background:rgba(10,10,14,.6);color:#e9f2ff;white-space:nowrap;cursor:pointer;transition:background .12s,color .12s,border-color .12s,transform .12s'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setSwitch(dir); }); b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); setSwitch(dir); }, { passive: false }); el.appendChild(b); }
    document.body.appendChild(el); }
  reset(); G.mode = 'title'; applyLang();
  $('start').addEventListener('click', startGame);
  $('lang').addEventListener('click', () => { lang = lang === 'pl' ? 'en' : 'pl'; applyLang(); });
  $('again').addEventListener('click', () => { const bt = G.bot; toTitle(); G.bot = bt; startGame(); });
  $('menu').addEventListener('click', toTitle);
  step(0.016); renderer.compile(scene, camera); draw();
  window.__mine = { G, obs, items, input, swings, tubs, audio, step, startGame, reset, toTitle, jump, renderer, scene, camera, cx, trackY, caveR, curveAt, FORKS, CAV, END, COL0,
    sim: (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); draw(); return { mode: G.mode, s: +G.s.toFixed(0), v: +G.v.toFixed(1), br: G.br, tilt: +G.tilt.toFixed(2), lives: G.lives, bones: G.bones, time: +G.time.toFixed(0) }; } };
  $('title').classList.remove('hidden'); $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 1100);
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

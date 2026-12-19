// Level 9 – "Na tropie Stasia": Staś went mushroom picking and has not come back. Łatka follows his scent across the
// meadow, over the stream and through the old forest before the rain washes it away. With her nose down (Space) the
// world goes grey and every smell hangs in the air as a coloured haze that drifts on the wind: blue is Staś, the other
// colours lead somewhere else (a sausage, Mila, a fox, a boar). The trail breaks where the wind scattered it and where
// Staś waded through the water, and it crosses itself in the forest, where the brighter branch is the fresher one.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createTextures, sm, lerp, clamp, rng, fbm, vnoise } from './textures.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR, CAT_FUR } from './fur.js';
import { buildCat } from './cat.js';
import { Particles, fogUniforms, beamMaterial } from './fx.js';
import { AudioSys } from './audio.js';
import {} from './testmode.js';
import { record } from './records.js';
import { makeUniforms, patchMat, waterMat, daySky, plantTrees, leafBlob, chunk } from './real.js';
import { Builder, worldMat, roofGeo, canvasTex } from './kit.js';

const $ = (id) => document.getElementById(id);
const TXT = {
  pl: {
    over: 'Poziom 9', title: 'Na tropie Stasia', start: 'Szukaj!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Staś poszedł rano na grzyby i nie wrócił na obiad, a nad lasem zbierają się chmury. Łatka ma najlepszy nos w okolicy: znajdź Stasia po zapachu, zanim deszcz zmyje trop!',
    keys: 'WASD / strzałki — ruch · Spacja — nos przy ziemi (wł./wył.) · H — hau! · Q / E lub mysz — kamera · M — muzyka',
    keys_t: 'Lewy kciuk — ruch · przycisk z nosem — węszenie · Hau! — zawołaj · przeciągnij palcem po ekranie — kamera',
    rain: 'Do deszczu', count: (n) => `Zguby Stasia: ${n}/3`, s_run: 'biegniesz — nic nie czujesz', s_sniff: 'nos przy ziemi', s_boost: (t) => `kiełbasiana moc: ${t} s`,
    zoneK: 'Okolica', zones: ['Łąka nad Narwią', 'Stary las', 'Mglista ostoja'],
    h_start: 'Łatka opuściła nos i świat poszarzał — widać tylko zapachy. Niebieskie ślady butów to Staś: idź po nich!', h_start_t: 'Łatka opuściła nos i świat poszarzał — widać tylko zapachy. Niebieskie ślady butów to Staś: idź po nich!',
    h_run: 'Z podniesionym nosem biegniesz szybko, ale nie widzisz zapachów. Pasek z nosem pokazuje, czy trop jest blisko — Spacja opuszcza nos.', h_run_t: 'Z podniesionym nosem biegniesz szybko, ale nie widzisz zapachów. Pasek z nosem pokazuje, czy trop jest blisko.',
    h_gap: 'Wiatr rozwiał tu ślady — zostały tylko strzępki zapachu. Idź za nimi, ślady zaraz wrócą.', h_water: 'Woda zmywa zapach. Staś brodził strumieniem — szukaj tropu na drugim brzegu.',
    h_cross: 'Tropy się krzyżują: Staś kręcił się w kółko. Jaśniejsza smuga jest świeższa!', h_saus: 'Czerwony zapach… kiełbasa! Kusi, ale Staś poszedł gdzie indziej.',
    h_mila: 'Fioletowy zapach to Mila. Może coś widziała?', h_fox: 'Rudy zapach — lis. To nie Staś.', h_boar: 'Zielony, ostry zapach — dzik. Lepiej trzymać się niebieskiego.',
    h_foxGone: 'Lis dał za wygraną i wraca do nory.', h_foxStalk: 'Lis się czai! Gdy przysiądzie do skoku — uskocz w bok albo spłosz go szczekaniem (H).', h_foxStalk_t: 'Lis się czai! Gdy przysiądzie do skoku — uskocz w bok albo spłosz go szczekaniem.', h_foxBark: 'Lis się spłoszył. Jeszcze chwila i da spokój.', h_boarWarn: 'Dzik szarżuje! Zaszczekaj (H)!', h_boarWarn_t: 'Dzik szarżuje! Zaszczekaj!', h_boarRun: 'Dzik uciekł. Dzielna Łatka!',
    h_eat: 'Pyszna kiełbasa! Przez minutę węszysz w biegu i czujesz dalej.', h_milaGo: 'Mila wie, dokąd poszedł Staś! Biegnij do fioletowego światła.', h_call: 'Staś woła z daleka! To już niedaleko.',
    h_rain: 'Zaczyna kropić. Trop słabnie!', items: { cap: 'Czapka Stasia!', boot: 'Kalosz Stasia!', basket: 'Koszyk z grzybami!' }, next: 'Zapach jest tu świeży. Szukaj dalej!',
    boarHit: 'Auć! Dzik!', foxHit: 'Lis skubnął Łatkę! −8 s', foxMiss: 'Pudło!', yum: 'Mniam!', woof: 'Hau!', stas: '„Łatka!”',
    winT: 'Łatka znalazła Stasia!', winX: (t, n, s) => `Staś czekał pod amboną i bardzo się ucieszył. Do deszczu zostało ${t}, zguby: ${n}/3. ${s}`,
    loseT: 'Rozpadało się…', loseX: 'Deszcz zmył trop. Stasia znalazł w końcu dziadek Lesław, ale Łatka wie, że potrafi szybciej. Spróbuj jeszcze raz!',
  },
  en: {
    over: 'Level 9', title: 'On Staś\'s trail', start: 'Seek!', again: 'Again', menu: 'Menu',
    story: 'Staś went mushroom picking in the morning and did not come back for lunch, and clouds are gathering over the forest. Łatka has the best nose around: find Staś by his scent before the rain washes the trail away!',
    keys: 'WASD / arrows — move · Space — nose down (on/off) · H — woof! · Q / E or mouse — camera · M — music',
    keys_t: 'Left thumb — move · nose button — sniff · Woof — call · drag across the screen — camera',
    rain: 'Until the rain', count: (n) => `Staś's things: ${n}/3`, s_run: 'running — no scent', s_sniff: 'nose to the ground', s_boost: (t) => `sausage power: ${t} s`,
    zoneK: 'Around', zones: ['The meadow by the Narew', 'The old forest', 'The misty hollow'],
    h_start: 'Łatka has put her nose down and the world has gone grey — only smells show. The blue shoe prints are Staś: follow them!', h_start_t: 'Łatka has put her nose down and the world has gone grey — only smells show. The blue shoe prints are Staś: follow them!',
    h_run: 'With your nose up you run fast but cannot see smells. The nose bar shows whether the trail is near — Space puts the nose down.', h_run_t: 'With your nose up you run fast but cannot see smells. The nose bar shows whether the trail is near.',
    h_gap: 'The wind has scattered the prints here — only shreds of scent are left. Follow them, the prints will be back.', h_water: 'Water washes scent away. Staś waded along the stream — look for the trail on the far bank.',
    h_cross: 'The trails cross: Staś walked in a circle. The brighter haze is the fresher one!', h_saus: 'A red smell… sausage! Tempting, but Staś went another way.',
    h_mila: 'The purple smell is Mila. Maybe she saw something?', h_fox: 'A rusty smell — a fox. Not Staś.', h_boar: 'A sharp green smell — a wild boar. Better keep to the blue.',
    h_foxGone: 'The fox has given up and is heading back to its den.', h_foxStalk: 'The fox is stalking you! When it crouches to pounce, sidestep — or scare it off with a bark (H).', h_foxStalk_t: 'The fox is stalking you! When it crouches to pounce, sidestep — or scare it off with a bark.', h_foxBark: 'The fox got a fright. A little more and it will give up.', h_boarWarn: 'The boar is charging! Bark (H)!', h_boarWarn_t: 'The boar is charging! Bark!', h_boarRun: 'The boar ran off. Brave Łatka!',
    h_eat: 'A delicious sausage! For a minute you can sniff at a run and smell further.', h_milaGo: 'Mila knows where Staś went! Run to the purple light.', h_call: 'Staś is calling from afar! Not far now.',
    h_rain: 'It is starting to drizzle. The trail is fading!', items: { cap: 'Staś\'s cap!', boot: 'Staś\'s wellie!', basket: 'A basket of mushrooms!' }, next: 'The scent is fresh here. Keep looking!',
    boarHit: 'Ouch! The boar!', foxHit: 'The fox nipped Łatka! −8 s', foxMiss: 'Missed!', yum: 'Yum!', woof: 'Woof!', stas: '"Łatka!"',
    winT: 'Łatka found Staś!', winX: (t, n, s) => `Staś was waiting under the hunting tower and was very glad. ${t} left until the rain, things found: ${n}/3. ${s}`,
    loseT: 'It is pouring…', loseX: 'The rain washed the trail away. Grandpa Lesław found Staś in the end, but Łatka knows she can be quicker. Try again!',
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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 500);
// The picture passes through the "nose" filter: with the nose down everything turns grey and dim except the scents.
// Scents are drawn additively, which leaves an alpha above 1 in the picture; that is the mark the filter keeps in colour.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true }));
composer.addPass(new RenderPass(scene, camera));
const nose = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSniff: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSniff; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)), m = smoothstep(0.0, 0.07, c.a - 1.0); vec2 q = vUv - 0.5;
      vec3 grey = mix(vec3(l), c.rgb, 0.12) * vec3(0.46, 0.5, 0.6) * (1.0 - dot(q, q) * 1.4), sc = c.rgb * min(1.0, 1.15 / max(mx, 1e-3)); sc = max(mix(vec3(dot(sc, vec3(0.2126, 0.7152, 0.0722))), sc, 1.7), 0.0);
      gl_FragColor = vec4(mix(c.rgb, mix(grey, sc, m), uSniff), 1.0); }` });
composer.addPass(nose);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.6, 0.95));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; float v = 1.0 - dot(q, q) * 0.7; gl_FragColor = vec4(max(c.rgb * v, 0.0), 1.0); }' }));
composer.addPass(new OutputPass());
const draw = () => { for (const q of farLod) { const far = Math.hypot(q[2] - camera.position.x, q[3] - camera.position.z) > q[4]; q[0].visible = !far; q[1].visible = far; } if (reflRT) renderRefl(); composer.render(); };
function resize() { const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); composer.setPixelRatio(pixelRatio); composer.setSize(w, h); }
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ state and the lie of the land
const TIME = 360, WATER_Y = -0.25, START = { x: 1, z: 80 }, STAS = { x: -40, z: -90 };
const G = { mode: 'load', t: 0, time: 0, sniff: 0, sniffOn: false, found: 0, stun: 0, barkCd: 0, boost: 0, camYaw: Math.PI, camHold: 0, hints: new Set(), zone: -1, endT: 0, strength: 0, hadT: 0, knT: 0, knX: 0, knZ: 0, hop: 0, hopV: 0, party: 0 };
const P = { x: START.x, z: START.z, y: 0, yaw: Math.PI, speed: 0, vx: 0, vz: 0, wet: false };
const input = { x: 0, y: 0, wx: 0, wz: 0 }, keys = {}, touch = { x: 0, y: 0 };
const audio = new AudioSys();
let dog, cat, tex, pAdd, pAlpha, sun, hemi, RU, overcast, clouds, shafts, stas, boar, fox, beam, sausage, mirror;
let nearTrees = [], reflN = 0; const farLod = [];
const STONES = [], uDog = { value: new THREE.Vector3() }, uLit = { value: 1 }, uRip = { value: Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, -99, 0)) };
let ripI = 0, ripT = 0;
const ripple = (x, z, a) => { ripI = (ripI + 1) % 14; uRip.value[ripI].set(x, z, G.t, a); };     // a ring of waves spreading over the stream
const circles = [], boxes = [], rings = [], keep = [];
// the stream winds from west to east; z = sZ(x) is its middle
const sZ = (x) => 10 + Math.sin(x * 0.045) * 7 + Math.sin(x * 0.11 + 1) * 2.5;
const forest = (x, z) => sm(4, 12, sZ(x) - z);                 // 0 on the meadow side of the stream, 1 in the forest north of it
function H(x, z) {
  let h = 1.5 + (fbm(x * 0.012 + 5, z * 0.012 + 9, 3, 2) - 0.5) * 8 + (fbm(x * 0.06, z * 0.06, 2, 7) - 0.5) * 0.9 + sm(-10, -80, z) * 4;
  h = lerp(h, 1.6, sm(26, 14, Math.hypot(x, z - 84)));         // the yard is level
  const d = Math.abs(z - sZ(x)); h = lerp(h, 0.5, sm(16, 6, d)); return lerp(h, -0.9, sm(5.2, 1.4, d));
}
const ground = (x, z) => { let h = H(x, z); for (const q of STONES) if ((x - q.x) ** 2 + (z - q.z) ** 2 < q.r * q.r) h = Math.max(h, q.top); return h; };      // the stepping stones can be walked on
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
function blocked(x, z, rad = 0.34) {
  for (const b of boxes) if (x > b.x0 - rad && x < b.x1 + rad && z > b.z0 - rad && z < b.z1 + rad) return true;
  for (const c of circles) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + rad) ** 2) return true;
  return false;
}

// ------------------------------------------------------------------ scents
// Where Staś walked: four stretches, each ending at something he lost (the last one at Staś himself). A stretch is a
// list of legs; between two legs the scent is gone (wind on the open meadow, water in the stream, wind in a clearing).
const ROUTE = [
  [[[2, 81], [1, 70], [-6, 60], [-16, 52]], [[-30, 42], [-40, 34], [-44, 26]]],
  [[[-44, 26], [-36, 14], [-24, 9], [-12, 10.5], [-4, 14.5], [2, 17.2]], [[21, 11], [24, 8.5]]],
  [[[24, 8.5], [28, -4], [26, -20], [22, -36], [30, -48], [44, -46], [50, -32], [40, -22], [24, -19], [10, -22], [-2, -34], [-6, -52]]],
  [[[-6, -52], [-12, -58], [-18, -61]], [[-33, -67], [-42, -74], [-46, -82], [-41, -88.5]]],
];
const ITEMS = [{ id: 'cap', x: -44, z: 26 }, { id: 'boot', x: 24, z: 8.5 }, { id: 'basket', x: -6, z: -52 }];
const SMELL = {                                                // each smell has its colour, its kind of footprint and a little picture that floats over it
  stas: { c: [0.06, 0.55, 2.0], cell: 0, size: 0.42, gap: 0.42, icon: '👦' }, saus: { c: [2.0, 0.12, 0.06], cell: 4, size: 0.36, gap: 0.8, icon: '🌭', pts: [[-14, 58], [-4, 57], [12, 55], [30, 50], [46, 47]] }, mila: { c: [1.35, 0.25, 2.0], cell: 1, size: 0.27, gap: 0.36, icon: '🐱', pts: [[21, 4], [34, 2], [48, -4], [60, -8]] },
  fox: { c: [2.0, 0.8, 0.08], cell: 2, size: 0.3, gap: 0.4, icon: '🦊', pts: [[20, -44], [36, -40], [54, -42], [68, -52], [74, -60]] }, boar: { c: [0.25, 1.8, 0.25], cell: 3, size: 0.36, gap: 0.5, icon: '🐗', pts: [[4, -74], [-12, -66], [-26, -62], [-40, -54], [-56, -46]] },
};
const PICNIC = { x: 46, z: 47 }, STUMP = { x: 60, z: -8 }, DEN = { x: 74, z: -60 }, WALLOW = { x: -58, z: -45 }, PROWL = [[60, -47], [50, -42], [42, -38], [53, -45], [66, -51]];
const samples = [], grid = new Map(), CROSS = { x: 26, z: -20 };
const cell = (x, z) => Math.floor((x + 160) / 8) * 64 + Math.floor((z + 160) / 8);
function spaced(pts, step = 0.5) { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / step))); }
const tracks = [];                                             // { kind, pts: [{ x, z, f, s }] }: unbroken runs of scent, s in metres along the way
function laySmells() {
  const put = (kind, x, z, f, gap = false) => { const s = { kind, x, z, y: H(x, z), f, c: SMELL[kind].c, gap }, k = cell(x, z); samples.push(s); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); keep.push({ x, z, r: 2.6 }); };
  let far = 0;
  ROUTE.forEach((legs, ri) => {                                  // freshness grows from 0.3 to 1 along each stretch
    const runs = legs.map((l) => spaced(l)), len = runs.reduce((a, r, i) => a + r.length * 0.5 + (i ? Math.hypot(r[0].x - runs[i - 1].at(-1).x, r[0].z - runs[i - 1].at(-1).z) : 0), 0); let s = 0;
    runs.forEach((r, i) => {
      if (i) { const a = runs[i - 1].at(-1), b = r[0], d = Math.hypot(b.x - a.x, b.z - a.z); for (let q = 1; q < d; q += 1) { const x = lerp(a.x, b.x, q / d), z = lerp(a.z, b.z, q / d); if (ri !== 1) put('stas', x, z, 0.3 + 0.7 * (s + q) / len, true); else keep.push({ x, z, r: 2.6 }); } s += d; }      // the wind leaves shreds of scent; the water leaves nothing
      const tr = { kind: 'stas', pts: [] }; tracks.push(tr);
      for (const p of r) { const f = 0.3 + 0.7 * s / len; put('stas', p.x, p.z, f); tr.pts.push({ x: p.x, z: p.z, f, s: far + s }); s += 0.5; }
    });
    far += len;
  });
  for (const kind of ['saus', 'mila', 'fox', 'boar']) { const r = spaced(SMELL[kind].pts), tr = { kind, pts: [] }; tracks.push(tr); r.forEach((p, i) => { const f = 0.6 + 0.4 * i / r.length; put(kind, p.x, p.z, f); tr.pts.push({ x: p.x, z: p.z, f, s: i * 0.5 }); }); }
  { const st = samples.filter((s) => s.kind === 'stas'); let best = 9; for (let i = 0; i < st.length; i++) for (let j = i + 60; j < st.length; j++) { const d = Math.hypot(st[i].x - st[j].x, st[i].z - st[j].z); if (d < best && st[i].z < 0 && st[i].z > -40) { best = d; CROSS.x = st[i].x; CROSS.z = st[i].z; } } }   // where the trail crosses itself
  for (const q of [...ITEMS, PICNIC, STUMP, DEN, WALLOW, STAS]) keep.push({ x: q.x, z: q.z, r: 5 });
}
// What the nose shows on the ground: glowing footprints of whoever left the smell (Staś's shoes, Mila's and the fox's
// paws, the boar's hooves), lighting up in a wave that runs the way they went, and a little picture floating over each trail.
const printU = { uTime: { value: 0 }, uSniff: { value: 0 }, uPos: { value: new THREE.Vector3() }, uRange: { value: 14 }, uMap: { value: null } }, marks = [];
function buildPrints() {
  printU.uMap.value = canvasTex(1280, 256, (c) => {            // five pictures side by side: a shoe sole with its tread, a cat's paw, a fox's paw with claws, a boar's cloven hoof, a sausage
    c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 256); const E = (x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 6.283); c.fill(); };
    const shape = [(o) => { c.beginPath(); c.moveTo(o + 126, 16); c.bezierCurveTo(o + 176, 14, o + 192, 62, o + 184, 104); c.bezierCurveTo(o + 180, 128, o + 170, 140, o + 166, 152); c.lineTo(o + 94, 152); c.bezierCurveTo(o + 84, 132, o + 72, 112, o + 74, 78); c.bezierCurveTo(o + 76, 40, o + 96, 18, o + 126, 16); c.fill();
      c.beginPath(); c.moveTo(o + 98, 172); c.lineTo(o + 164, 172); c.bezierCurveTo(o + 172, 200, o + 166, 240, o + 132, 242); c.bezierCurveTo(o + 100, 242, o + 92, 204, o + 98, 172); c.fill(); },
    (o) => { E(o + 128, 170, 46, 34); E(o + 98, 188, 24, 20); E(o + 158, 188, 24, 20); E(o + 66, 116, 19, 25, -0.35); E(o + 102, 76, 19, 26, -0.12); E(o + 154, 76, 19, 26, 0.12); E(o + 190, 116, 19, 25, 0.35); },
    (o) => { E(o + 128, 188, 33, 28); E(o + 128, 166, 22, 20); E(o + 80, 130, 15, 28, -0.3); E(o + 108, 88, 15, 30, -0.08); E(o + 148, 88, 15, 30, 0.08); E(o + 176, 130, 15, 28, 0.3); E(o + 70, 92, 4, 10, -0.3); E(o + 105, 48, 4, 11, -0.08); E(o + 151, 48, 4, 11, 0.08); E(o + 186, 92, 4, 10, 0.3); },
    (o) => { for (const sd of [-1, 1]) { const X = (v) => o + 128 + sd * v; c.beginPath(); c.moveTo(X(14), 24); c.bezierCurveTo(X(46), 60, X(62), 130, X(48), 174); c.quadraticCurveTo(X(28), 194, X(8), 178); c.lineTo(X(8), 44); c.closePath(); c.fill(); E(X(46), 224, 9, 13, sd * 0.3); } },
    (o) => { c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.arc(o + 128, -60, 190, 1.2, 1.94); c.stroke(); }];
    c.fillStyle = c.strokeStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 14; c.globalAlpha = 0.55; shape.forEach((f, i) => f(i * 256)); c.shadowBlur = 0; c.globalAlpha = 1; shape.forEach((f, i) => f(i * 256));
    c.strokeStyle = '#000'; c.lineCap = 'butt'; c.lineWidth = 5; for (let y = 38; y < 150; y += 17) { c.beginPath(); c.moveTo(60, y + 9); c.lineTo(128, y - 7); c.lineTo(198, y + 9); c.stroke(); } for (let y = 188; y < 240; y += 14) { c.beginPath(); c.moveTo(84, y); c.lineTo(180, y); c.stroke(); }      // the tread of the sole
    c.lineWidth = 3; for (const [x, y, a] of [[1100, 122, 0.5], [1152, 132, 0], [1204, 120, -0.5]]) { c.beginPath(); c.moveTo(x - 10, y - 16 + a * 8); c.lineTo(x + 10, y + 16 - a * 8); c.stroke(); }      // the sausage is scored across
  });
  const M = [], D = [], C = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
  for (const tr of tracks) {
    const S = SMELL[tr.kind], p = tr.pts; let next = 0, side = 1; const q = rng(p.length);
    for (let i = 0; i < p.length; i++) {
      if (i % 26 === 13) marks.push({ kind: tr.kind, x: p[i].x, z: p[i].z, y: H(p[i].x, p[i].z) + 1.25, ph: i });
      if (S.cell === undefined || p[i].s < next) continue; next = p[i].s + S.gap; side = -side;
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, tw = (S.cell ? 0 : side * 0.13) + (q() - 0.5) * 0.2, ux = (b.x - a.x) / l, uz = (b.z - a.z) / l, dx = ux * Math.cos(tw) - uz * Math.sin(tw), dz = uz * Math.cos(tw) + ux * Math.sin(tw), x = p[i].x - dz * side * (S.cell ? 0.07 : 0.11), z = p[i].z + dx * side * (S.cell ? 0.07 : 0.11), y = H(x, z);
      if (y < WATER_Y + 0.05) continue;
      Y.set(H(x - 0.3, z) - H(x + 0.3, z), 0.6, H(x, z - 0.3) - H(x, z + 0.3)).normalize(); Z.set(-dx, 0, -dz); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
      m4.makeBasis(X, Y, Z).scale(sc.set(S.size * (S.cell ? 1 : side), 1, S.size)).setPosition(pos.set(x, y, z).addScaledVector(Y, 0.08)); M.push(...m4.elements); D.push(S.cell, p[i].f, p[i].s, 0.7 + q() * 0.3); C.push(...S.c);
    }
  }
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)); g.instanceCount = D.length / 4;
  g.setAttribute('iM', new THREE.InstancedBufferAttribute(new Float32Array(M), 16)); g.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(D), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 3));
  const mat = new THREE.ShaderMaterial({ uniforms: printU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute mat4 iM; attribute vec4 iD; attribute vec3 iC; uniform float uTime, uSniff, uRange; uniform vec3 uPos; varying vec2 vUv; varying vec4 vC;
      void main(){ vec4 wp = iM * vec4(position, 1.0); vUv = vec2((uv.x + iD.x) * 0.2, uv.y);
        float d = distance(wp.xz, uPos.xz), wave = pow(max(0.0, sin(iD.z * 0.55 - uTime * 3.2)), 3.0);
        vC = vec4(iC * (0.9 + 1.3 * wave), uSniff * (1.0 - smoothstep(uRange * 0.6, uRange, d)) * (0.3 + 0.7 * iD.y * iD.y) * iD.w); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; varying vec4 vC; void main(){ float a = texture2D(uMap, vUv).r * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); }' });
  mat.polygonOffset = true; mat.polygonOffsetFactor = -4; mat.polygonOffsetUnits = -40;                 // the ground is a mesh of flat pieces: keep the prints from sinking into it
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 8; scene.add(m);
  // the little pictures: drawn so that they too leave the mark the nose filter keeps in colour
  const texOf = {}; for (const k in SMELL) texOf[k] = canvasTex(128, 128, (c) => { const q = SMELL[k].c, col = `rgb(${q.map((v) => Math.min(255, 60 + v * 110) | 0).join(',')})`; c.fillStyle = 'rgba(8,10,20,.72)'; c.beginPath(); c.arc(64, 64, 54, 0, 6.283); c.fill(); c.lineWidth = 7; c.strokeStyle = col; c.stroke(); c.font = '64px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SMELL[k].icon, 64, 69); });
  for (const q of marks) { q.m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOf[q.kind], transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor })); q.m.scale.setScalar(0.8); q.m.visible = false; q.m.renderOrder = 12; scene.add(q.m); }
}
const clear = (x, z) => !keep.some((k) => (x - k.x) ** 2 + (z - k.z) ** 2 < k.r * k.r);
const near = []; let nearT = 0, emit = 0;

// ------------------------------------------------------------------ the world
const ell = (b, r, sx, sy, sz, x, y, z, col, jit = 0.05) => b.add(new THREE.IcosahedronGeometry(r, 1).scale(sx, sy, sz), col, x, y, z, 0, jit);
// Whatever comes between the camera and Łatka (a crown, a trunk, a boulder) is dissolved in a tunnel round the line of
// sight, so the camera can pass through the forest without losing her. Leaves also get a ragged outline, a mottled
// surface, light glowing through them against the sun and a sway in the wind; bark gets its grain.
const FADE = '{ vec3 ab = uDog - cameraPosition; float t = clamp(dot(vWp - cameraPosition, ab) / dot(ab, ab), 0.0, 0.85), d = length(vWp - cameraPosition - ab * t), n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (d < (1.0 + n * 1.5) * (1.0 - 0.5 * t) || length(vWp - cameraPosition) < 3.6 + n * 3.0) discard; }';   // ...and whatever hangs right in front of the lens
const SWAY = 'transformed.xz += 0.011 * max(0.0, transformed.y - 1.5) * vec2(sin(uTime * 1.2 + instanceMatrix[3].x * 0.37 + transformed.y * 0.3), cos(uTime * 0.95 + instanceMatrix[3].z * 0.41));';
function extend(mat, key, { vert = '', first = '', color = '', emis = '' } = {}) {
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => { base(sh); sh.uniforms.uDog = uDog; sh.uniforms.uSun = { value: SUN }; sh.uniforms.uLit = uLit;
    if (vert) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDog, uSun; uniform float uLit;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + FADE + first).replace('#include <color_fragment>', '#include <color_fragment>\n' + color).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emis); };
  mat.customProgramCacheKey = () => key; return mat;
}
const paintG = (g, fn) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const q = fn(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
// a trunk that flares at the root and leans a little; a limb; one tier of a spruce: a drooping skirt of boughs with a jagged hem
const stem = (r0, r1, h, fn, bend = 0, seg = 7, hs = 4) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg, hs, true).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.7 * Math.exp(-y * 2.2), s = Math.sin(y / h * Math.PI) * bend; p.setX(i, p.getX(i) * k + s); p.setZ(i, p.getZ(i) * k + s * 0.5); } g.computeVertexNormals(); return paintG(g, fn); };
const limb = (y, turn, tilt, len, r, fn) => paintG(new THREE.CylinderGeometry(r * 0.45, r, len, 5, 1, true).translate(0, len / 2, 0).rotateZ(tilt).rotateY(turn).translate(0, y, 0), fn);
const skirt = (r, h, y, seed) => { const g = new THREE.ConeGeometry(r, h, 22, 2, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const py = p.getY(i), t = 0.5 - py / h, a = Math.atan2(p.getZ(i), p.getX(i)), jag = 1 + ((Math.round(a / 6.283 * 22 + 22) % 2 ? 0.16 : -0.12) + (vnoise(a * 3 + seed, seed) - 0.5) * 0.3) * t; p.setX(i, p.getX(i) * jag); p.setZ(i, p.getZ(i) * jag); p.setY(i, py - t * t * h * 0.28 * (0.5 + vnoise(a * 2 + seed * 3, 5))); }
  g.computeVertexNormals(); g.translate(0, y + h / 2, 0); return paintG(g, (x, yy, z) => { const q = 0.22 + 0.95 * Math.min(1, Math.hypot(x, z) / r) ** 1.5; return [q, q, q]; }); };
function treeKinds() {
  const bark = (c) => (x, y) => { const k = 0.75 + vnoise(y * 3, x * 9, 3) * 0.5; return [c[0] * k, c[1] * k, c[2] * k]; }, brown = bark([0.115, 0.082, 0.058]), grey = bark([0.105, 0.095, 0.082]);
  const red = (x, y) => { const k = 0.75 + vnoise(y * 3, x * 9, 3) * 0.5, t = sm(2.5, 6, y); return [lerp(0.11, 0.2, t) * k, lerp(0.09, 0.105, t) * k, lerp(0.075, 0.06, t) * k]; };
  const white = (x, y, z) => { const dk = vnoise(y * 2.6, Math.atan2(z, x) * 1.4, 8) > 0.7 || y < 0.5; return dk ? [0.04, 0.04, 0.035] : [0.62, 0.62, 0.58]; };
  const crown = (list, sy) => { const mk = (low) => mergeGeometries(list.map(([r, x, y, z, d], i) => leafBlob(r, sy, 3 + i * 4, (d || 1) - low, x, y, z))), g = mk(0); g.userData.low = mk(1); return g; };   // and a plainer crown for trees far away
  return [
    { hue: [0.17, 0.3, 0.075], trunk: mergeGeometries([stem(0.36, 0.2, 5.4, brown, 0.16), limb(3.5, 0.3, 0.8, 3.2, 0.16, brown), limb(4.0, 2.4, 0.72, 3.0, 0.15, brown), limb(4.4, 4.4, 0.62, 2.9, 0.14, brown)]),      // an oak
      leaf: crown([[2.7, 0, 7.5, 0, 2], [2.0, 1.9, 6.5, 0.6], [1.9, -1.7, 6.4, -0.9], [1.7, 0.3, 6.2, -1.9], [1.8, -0.6, 6.6, 1.8], [1.6, 0.8, 9.0, 0.3], [1.3, -1.3, 8.5, 0.9], [1.2, 2.5, 5.3, -1.2], [1.1, -2.4, 5.2, 1.0]], 0.85) },
    { hue: [0.05, 0.092, 0.034], trunk: stem(0.3, 0.04, 13.6, grey, 0.06, 7, 3),                                                                                                                         // a spruce
      leaf: mergeGeometries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skirt(3.0 * (1 - i / 12.6) + 0.15, 2.2 - i * 0.06, 1.5 + i * 1.0, i + 1))) },
    { hue: [0.1, 0.2, 0.085], trunk: mergeGeometries([stem(0.3, 0.15, 10, red, 0.3), limb(5.2, 1, 1.25, 1.4, 0.07, red), limb(6.6, 3.6, 1.1, 1.7, 0.07, red)]),                                          // a pine: a bare reddish trunk, a flat crown high up
      leaf: crown([[2.6, 0.5, 10.4, 0.2, 2], [1.9, 2.0, 9.5, 0.9], [1.8, -1.2, 9.7, -0.7], [1.5, 0.8, 11.5, -0.4], [1.3, -0.5, 8.6, 1.6], [1.0, 1.4, 7.2, -0.6]], 0.55) },
    { hue: [0.25, 0.36, 0.08], trunk: mergeGeometries([stem(0.17, 0.06, 8.2, white, 0.22, 7, 14), limb(4.6, 0.8, 0.6, 2.2, 0.06, white), limb(5.4, 3.5, 0.55, 2.0, 0.05, white)]),                         // a birch
      leaf: crown([[1.5, 0.2, 8.2, 0.1, 2], [1.2, 1.2, 6.9, 0.5], [1.15, -1.0, 6.7, -0.5], [1.0, 0.1, 6.0, -1.2], [1.0, -0.3, 6.3, 1.2], [0.9, 0.6, 9.5, 0], [0.8, 1.7, 5.6, -0.5], [0.8, -1.6, 5.5, 0.6]], 1.1) },
  ];
}
function plantForest(list) {
  const std = (o) => patchMat(new THREE.MeshStandardMaterial(o), RU, { cloud: 0.3, cs: 0.006 }), dummy = new THREE.Object3D(), col = new THREE.Color(), R = rng(77);
  const leafM = extend(std({ vertexColors: true, roughness: 0.82 }), 'scentleaf', { vert: SWAY,
    first: '{ float fr = abs(dot(normalize(vNormal), normalize(vViewPosition))), ln = 0.5 * (texture2D(uDetail, vWp.xz * 0.9 + vWp.y * 0.63).r + texture2D(uDetail, vWp.zy * 0.8 - vWp.x * 0.57).r); if (fr < 0.4 && ln > 0.36 + fr * 0.75) discard; }',
    color: '{ float ln = 0.5 * (texture2D(uDetail, vWp.xz * 0.6 + vWp.y * 0.37).r + texture2D(uDetail, vWp.zy * 0.53 - vWp.x * 0.41).r), l2 = texture2D(uDetail, vWp.xy * 0.11 + vWp.z * 0.09).g; diffuseColor.rgb *= (0.45 + 1.1 * ln) * (0.75 + 0.5 * l2); }',
    emis: '{ float bl = pow(max(dot(normalize(vWp - cameraPosition), uSun), 0.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * bl * 0.4 * uLit; }' });
  const barkM = extend(std({ vertexColors: true, roughness: 0.95 }), 'scentbark', { vert: SWAY, color: '{ float bk = texture2D(uDetail, vec2((vWp.x + vWp.z) * 2.3, vWp.y * 0.22)).r; diffuseColor.rgb *= 0.5 + 1.0 * bk; }' });
  treeKinds().forEach((k, type) => {
    const a = list.filter((t) => t[3] === type); if (!a.length) return; const tm = new THREE.InstancedMesh(k.trunk, barkM, a.length), lm = new THREE.InstancedMesh(k.leaf, leafM, a.length);
    a.forEach(([x, y, z, , s], i) => {
      dummy.position.set(x, y - 0.25, z); dummy.rotation.set((R() - 0.5) * 0.07, R() * 6.28, (R() - 0.5) * 0.07); dummy.scale.set(s * (0.85 + R() * 0.3), s * (0.9 + R() * 0.3), s * (0.85 + R() * 0.3)); dummy.updateMatrix(); tm.setMatrixAt(i, dummy.matrix); lm.setMatrixAt(i, dummy.matrix);
      const v = 0.8 + R() * 0.4, warm = R() < 0.12 ? 1.5 : 1 + (R() - 0.5) * 0.25; lm.setColorAt(i, col.setRGB(k.hue[0] * v * warm, k.hue[1] * v, k.hue[2] * v)); tm.setColorAt(i, col.setScalar(0.85 + R() * 0.3));
    });
    const cut = (m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m); return chunk(m, 48); }, hi = (cut(tm), cut(lm));   // in 48 m squares: only those in sight are drawn
    if (k.leaf.userData.low) { const l2 = new THREE.InstancedMesh(k.leaf.userData.low, leafM, a.length); l2.instanceMatrix = lm.instanceMatrix; l2.instanceColor = lm.instanceColor; cut(l2).forEach((m, i) => { m.visible = false; farLod.push([hi[i], m, m.boundingSphere.center.x, m.boundingSphere.center.z, 75]); }); }
  });
}
// a fern: a rosette of arching fronds; a boulder: a lumpy stone with moss on top
function fernGeo(s, seed) {
  const pos = [], idx = [], q = rng(seed); let n = 0;
  for (let f = 0; f < 7; f++) { const a = f / 7 * 6.283 + q() * 0.5, len = s * (0.7 + q() * 0.5), ca = Math.cos(a), sa = Math.sin(a); for (let k = 0; k <= 4; k++) { const t = k / 4, r = t * len, y = Math.sin(t * 2.4) * len * 0.55, w = (0.16 * Math.sin(t * 3.0 + 0.25) + 0.01) * s * 1.2; pos.push(ca * r - sa * w, y, sa * r + ca * w, ca * r + sa * w, y, sa * r - ca * w); if (k) idx.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let rockInto = null;
function rock(s, seed, x, y, z, wide = 1.15, high = 0.72) {
  let g = mergeVertices(new THREE.IcosahedronGeometry(s, 2).deleteAttribute('uv').deleteAttribute('normal')); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), k = 0.74 + 0.5 * fbm(px * 1.2 / s + seed, (py + pz * 0.7) * 1.2 / s, 3, seed); p.setXYZ(i, px * k * wide, py * k * high, pz * k); }
  g.computeVertexNormals(); g = g.toNonIndexed(); const nr = g.attributes.normal, q = g.attributes.position, c = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) { const n = 0.7 + fbm(q.getX(i) * 2.1 + seed, q.getZ(i) * 2.1 + q.getY(i), 3, 5) * 0.6, m = sm(0.45, 0.85, nr.getY(i)) * sm(0.42, 0.6, fbm(q.getX(i) * 1.3 + seed * 2, q.getZ(i) * 1.3, 2, 9)); c[i * 3] = lerp(0.13 * n, 0.06, m); c[i * 3 + 1] = lerp(0.13 * n, 0.11, m); c[i * 3 + 2] = lerp(0.12 * n, 0.035, m); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(x, y, z); rockInto.g.push(g);
}
function buildWorld() {
  const b = new Builder(19), r = b.r, R = rng(31); rockInto = b;
  RU = makeUniforms(); extend(patchMat(worldMat, RU, { grain: 0.4, cloud: 0.3, cs: 0.006 }), 'scentworld');
  // ---- the ground: meadow south of the stream, forest floor north of it, mud on the banks, packed earth in the yard
  { const N = 270, g = new THREE.PlaneGeometry(290, 290, N, N); g.rotateX(-Math.PI / 2); g.translate(0, 0, -12);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z));
      const n = 0.72 + fbm(x * 0.08, z * 0.08, 3, 4) * 0.56, F = forest(x, z), dry = sm(0.45, 0.7, fbm(x * 0.025 + 3, z * 0.025, 2, 6)) * (1 - F), d = Math.abs(z - sZ(x)), mud = sm(5.6, 3.2, d), yard = sm(15, 10, Math.hypot(x, z - 84));
      const nd = sm(0.38, 0.62, fbm(x * 0.045 + 7, z * 0.045, 3, 12)); let cr = lerp(lerp(0.17, 0.3, dry), lerp(0.075, 0.135, nd), F) * n, cg = lerp(lerp(0.4, 0.36, dry), lerp(0.1, 0.098, nd), F) * n, cb = lerp(0.07, lerp(0.042, 0.062, nd), F) * n;
      cr = lerp(cr, 0.33 * n, mud); cg = lerp(cg, 0.27 * n, mud); cb = lerp(cb, 0.17 * n, mud); const k = Math.max(yard, sm(1.6, 0.6, Math.abs(x - 1)) * sm(64, 68, z) * sm(84, 80, z));
      col[i * 3] = lerp(cr, 0.4 * n, k); col[i * 3 + 1] = lerp(cg, 0.31 * n, k); col[i * 3 + 2] = lerp(cb, 0.19 * n, k);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const t = canvasTex(256, 256, (c, w, h) => { const im = c.createImageData(w, h), d = im.data, q = rng(4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 150 + fbm(x * 0.06, y * 0.06, 4, 9) * 70 + q() * 50, i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } c.putImageData(im, 0, 0); }, 90, 90);
    const m = new THREE.Mesh(g, patchMat(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 1, color: new THREE.Color(1.25, 1.25, 1.25) }), RU, { grain: 0.7, cloud: 0.3, cs: 0.006 })), tm = m.material, tb = tm.onBeforeCompile; m.receiveShadow = true; scene.add(m); chunk(m, 73);
    // rain: the ground darkens and takes a sheen, and puddles that mirror the sky gather where the noise says the ground dips
    tm.onBeforeCompile = (sh) => { tb(sh); sh.uniforms.uWet = uWet; sh.fragmentShader = sh.fragmentShader.replace('uniform float uTime;', 'uniform float uTime; uniform float uWet; float gPud;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ngPud = uWet * smoothstep(0.64 - uWet * 0.08, 0.69 - uWet * 0.07, texture2D(uCloud, vWp.xz * 0.037).r * 0.75 + texture2D(uDetail, vWp.xz * 0.11).g * 0.25); diffuseColor.rgb *= 1.0 - 0.35 * uWet - 0.3 * gPud;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.05, max(gPud, uWet * 0.5));')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), gPud));'); };
    tm.customProgramCacheKey = () => 'scentground'; }
  { const pos = [], idx = [], NZ = 38; let n = 0;                 // fine enough where Łatka can wade to carry waves
    for (let x = -146; x <= 146.01; x += Math.abs(x) < 99 ? 0.3 : 2, n++) { const z = sZ(x); for (let j = 0; j <= NZ; j++) pos.push(x, WATER_Y, z - 5.6 + j / NZ * 11.2); if (n) for (let j = 0; j < NZ; j++) { const a = (n - 1) * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, waterMat(RU, { color: 0x35594c, flow: 1.3, scale: 2.2, strength: 0.2 })), wm = m.material, base = wm.onBeforeCompile; wm.transparent = true; wm.opacity = 0.82; m.receiveShadow = true; scene.add(m); noRefl.push(m);
    // rings of waves (from Łatka wading, from raindrops) lift the surface and tilt its reflections; the stencil marks where water shows, for Łatka's mirror image
    const RIP = 'uniform vec4 uRip[14]; vec3 ripple(vec2 p) { vec3 o = vec3(0.0); for (int i = 0; i < 14; i++) { vec4 r = uRip[i]; float age = uTime - r.z; if (age < 0.0 || age > 3.2) continue; vec2 dv = p - r.xy; float d = length(dv) + 1e-4, w = d - age * 1.6, env = exp(-w * w * 1.6) * r.w * (1.0 - age / 3.2) / (1.0 + d * 0.45), ph = w * 6.5; o.z += sin(ph) * env; o.xy += dv / d * cos(ph) * 6.5 * env; } return o; }';
    wm.onBeforeCompile = (s) => { base(s); s.uniforms.uRip = uRip; s.uniforms.uRefl = uRefl; s.uniforms.uReflM = uReflM; s.uniforms.uReflK = uReflK;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform mat4 uReflM; varying vec4 vRefl;\n' + RIP).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += ripple(transformed.xz).z * 0.055; vRefl = uReflM * vec4(position, 1.0);');
      s.fragmentShader = s.fragmentShader.replace('uniform float uTime;', 'uniform float uTime; uniform sampler2D uRefl; uniform float uReflK; varying vec4 vRefl; vec2 gN2;\n' + RIP).replace('#include <opaque_fragment>', 'if (uReflK > 0.0) { vec3 rc = texture2D(uRefl, clamp(vRefl.xy / vRefl.w + gN2 * 0.035, 0.003, 0.997)).rgb; float fr = 0.3 + 0.6 * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0); outgoingLight = mix(outgoingLight, rc, fr * uReflK); }\n#include <opaque_fragment>').replace('normal = normalize((viewMatrix', 'vec3 rp = ripple(vWp.xz); n2 -= rp.xy * 0.06; gN2 = n2; diffuseColor.rgb += vec3(0.5, 0.56, 0.56) * max(0.0, rp.z) * 0.45; normal = normalize((viewMatrix'); };
    wm.customProgramCacheKey = () => 'waterRip'; wm.stencilWrite = true; wm.stencilRef = 1; wm.stencilFunc = THREE.AlwaysStencilFunc; wm.stencilZPass = THREE.ReplaceStencilOp; }
  // ---- the yard Łatka sets out from: the house, a fence with an open gate, her kennel
  const yh = 1.6, solid = (x, z, w, d) => boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  b.box(12.4, 0.3, 7.4, 0, yh, 91, 0x7d786f); b.box(12, 3.1, 7, 0, yh + 0.3, 91, 0xe9dcc0, 0, 0.03); b.add(roofGeo(8.4, 2.7, 13.2), 0x8a3528, 0, yh + 3.4, 91, Math.PI / 2, 0.04); b.box(0.7, 1.4, 0.7, 3, yh + 4.6, 91.5, 0x7a4a3c); solid(0, 91, 12.4, 7.4);
  b.box(1.1, 2.1, 0.1, 0, yh + 0.3, 87.46, 0x5b3b28, 0, 0); b.box(2.2, 0.2, 1.1, 0, yh, 86.9, 0x8c887f, 0, 0.03);
  for (const dx of [-3.6, 3.6]) { b.box(1.5, 1.3, 0.1, dx, yh + 1.4, 87.46, 0x1c2836, 0, 0); b.box(1.7, 0.14, 0.24, dx, yh + 1.26, 87.4, 0xf4f1ea, 0, 0); for (let k = 0; k < 6; k++) b.blob(0.12, dx - 0.6 + k * 0.24, yh + 1.5, 87.3, [0xe85d8f, 0xf2f2f2, 0xd8342c][k % 3]); }
  const fence = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), n = Math.round(len / 0.34), ax = Math.abs(xb - xa) > Math.abs(zb - za); for (let i = 0; i <= n; i++) b.box(ax ? 0.16 : 0.05, i % 4 ? 1.0 : 1.2, ax ? 0.05 : 0.16, lerp(xa, xb, i / n), yh, lerp(za, zb, i / n), i % 4 ? 0xe8e2d2 : 0xd8d0bc, 0, 0.05); for (const y of [0.3, 0.8]) b.box(ax ? len : 0.07, 0.08, ax ? 0.07 : len, (xa + xb) / 2, yh + y, (za + zb) / 2, 0xd0c8b4); };
  fence(-14, 68, -1, 68); fence(3, 68, 14, 68); fence(-14, 68, -14, 96); fence(14, 68, 14, 96);
  boxes.push({ x0: -200, x1: -0.9, z0: 67.8, z1: 68.2 }, { x0: 2.9, x1: 200, z0: 67.8, z1: 68.2 }, { x0: -200, x1: -13.8, z0: 68, z1: 200 }, { x0: 13.8, x1: 200, z0: 68, z1: 200 });
  for (const x of [-1, 3]) b.box(0.24, 1.5, 0.24, x, yh, 68, 0x8a7a66);
  b.box(1.8, 1.1, 2.1, -7, yh, 80, 0xb5653a); b.add(roofGeo(2.4, 0.9, 2.6), 0x8a2f24, -7, yh + 1.1, 80, 0, 0.04); b.box(0.8, 0.8, 0.06, -7, yh, 78.93, 0x1a1210, 0, 0); solid(-7, 80, 1.9, 2.2);
  b.cyl(0.32, 0.24, 0.16, -5.4, yh, 78.6, 0xc7352b, 12); b.box(1.9, 0.08, 0.5, 7, yh + 0.44, 86.4, 0x7a5a3a); for (const dx of [-0.8, 0.8]) b.box(0.08, 0.44, 0.5, 7 + dx, yh, 86.4, 0x3a3d42); solid(7, 86.4, 2, 0.6);
  // ---- trees: thick forest north of the stream, a birch grove where the cap lies, a few loners on the meadow, a wall of them all round
  const TREES = [], NEAR = [];
  for (let i = 0; i < 4200; i++) {
    const x = -140 + R() * 280, z = -150 + R() * 262, F = forest(x, z), far = Math.abs(x) > 97 || z < -103 || (z > 71 && Math.abs(x) > 17), grove = Math.hypot(x + 52, z - 24) < 13, q = R(), kind = R(), sc = 0.55 + R() * 0.45;
    if (q > (far ? 0.6 : F > 0.5 ? 0.42 : grove ? 0.3 : 0.012) || Math.abs(z - sZ(x)) < 6.5 || Math.hypot(x, z - 84) < 21 || !clear(x, z) || z > 108) continue;
    const kd = F > 0.5 || far ? (kind < 0.45 ? 1 : kind < 0.8 ? 2 : 0) : grove && kind < 0.85 ? 3 : 0; (far ? TREES : NEAR).push([x, H(x, z), z, kd, sc]); if (!far) circles.push({ x, z, r: 0.42 * sc, cam: kd === 1 ? 2.8 * sc : 1.1 });      // cam: how far the camera keeps from it (a spruce has boughs down to her height)
  }
  { const tm = extend(patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }), RU, { cloud: 0.3, cs: 0.006 }), 'scentfar'), cut = (low) => plantTrees(scene, TREES, tm, rng(77), 1, low).flatMap((m) => chunk(m, 48));
    const hi = cut(false), lo = cut(true); hi.forEach((m, i) => { lo[i].visible = false; farLod.push([m, lo[i], m.boundingSphere.center.x, m.boundingSphere.center.z, 95]); }); }   // the same trees twice: whole ones near, plainer ones beyond 95 m
  plantForest(NEAR); nearTrees = NEAR;
  // ---- undergrowth, rocks, toadstools and fallen logs in the forest; flowers and bushes on the meadow
  for (let i = 0; i < 900; i++) {
    const x = -95 + R() * 190, z = -100 + R() * 168, F = forest(x, z), y = H(x, z), d = Math.abs(z - sZ(x)), q = R(); if (d < 4.5 || Math.hypot(x, z - 84) < 16) continue;
    if (F > 0.5) {
      if (q < 0.4) { if (clear(x, z)) b.add(fernGeo(0.7 + R() * 0.6, i), R() < 0.5 ? 0x24521f : 0x336022, x, y + 0.02, z, R() * 6, 0.15); }                               // ferns
      else if (q < 0.5 && clear(x, z)) { const s = 0.5 + R() * 0.9; rock(s, i, x, y + s * 0.15, z); circles.push({ x, z, r: s * 0.9 }); }      // boulders
      else if (q < 0.62 && clear(x, z)) { b.cyl(0.03, 0.04, 0.14, x, y, z, 0xf2ecdc, 6); b.add(new THREE.SphereGeometry(0.1, 8, 5, 0, 6.283, 0, 1.6), R() < 0.6 ? 0xc0392b : 0x8a5a2a, x, y + 0.13, z, 0, 0.05); }   // toadstools
      else if (q < 0.66 && clear(x, z)) { const a = R() * 3.14, lg = new THREE.CylinderGeometry(0.22, 0.26, 3.4, 8).rotateZ(Math.PI / 2); b.add(lg, 0x4a3a2a, x, y + 0.2, z, a, 0.08); circles.push({ x, z, r: 0.5 }, { x: x + Math.cos(a) * 1.2, z: z - Math.sin(a) * 1.2, r: 0.45 }, { x: x - Math.cos(a) * 1.2, z: z + Math.sin(a) * 1.2, r: 0.45 }); }
    } else if (F < 0.1) {
      if (q < 0.7) b.add(new THREE.IcosahedronGeometry(0.07 + R() * 0.04, 0), [0xf4d44a, 0xf2f2f2, 0xe85d8f, 0xc77dff, 0xf4d44a][i % 5], x, y + 0.2 + R() * 0.15, z, 0, 0.1);
      else if (q < 0.76 && clear(x, z)) { for (let k = 0; k < 4; k++) b.add(leafBlob(0.6 + R() * 0.3, 0.8, i + k, 1), k % 2 ? 0x356b33 : 0x40783a, x + (R() - 0.5) * 1.3, y + 0.5, z + (R() - 0.5) * 1.3, R() * 3, 0.12); circles.push({ x, z, r: 0.9 }); }
    }
  }
  { const Q = rng(555), FC = [0xf4d44a, 0xf2f2f2, 0xe85d8f, 0xc77dff, 0xff9a3c, 0x7fb4ff];       // drifts of one kind of flower on the meadow; more ferns and mossy hummocks under the trees
    for (let i = 0; i < (HQ ? 520 : 220); i++) {
      const x = -95 + Q() * 190, z = -100 + Q() * 168, F = forest(x, z), d = Math.abs(z - sZ(x)); if (d < 4.5 || Math.hypot(x, z - 84) < 16) continue;
      if (F < 0.1) { const c = FC[i % 6], n = 5 + (Q() * 8 | 0), sp = 0.8 + Q() * 1.6; for (let k = 0; k < n; k++) { const fx = x + (Q() - 0.5) * 2 * sp, fz = z + (Q() - 0.5) * 2 * sp; b.add(new THREE.IcosahedronGeometry(0.055 + Q() * 0.04, 0), c, fx, H(fx, fz) + 0.2 + Q() * 0.16, fz, 0, 0.1); } }
      else if (F > 0.5 && clear(x, z)) { const y = H(x, z); if (Q() < 0.6) b.add(fernGeo(0.6 + Q() * 0.7, 2000 + i), Q() < 0.5 ? 0x2a5a22 : 0x3a6a26, x, y + 0.02, z, Q() * 6, 0.15); else { const s = 0.5 + Q() * 0.8; b.add(new THREE.SphereGeometry(s, 9, 5, 0, 6.283, 0, 1.5).scale(1, 0.32, 0.8), Q() < 0.5 ? 0x3d5a22 : 0x4a6426, x, y - 0.03, z, Q() * 3, 0.1); } }
    } }
  rock(2.7, 91, 36, H(36, -35) + 0.6, -35, 1.3, 0.85); rock(1.5, 92, 38.6, H(38.6, -33) + 0.35, -33, 1, 0.85); circles.push({ x: 36, z: -35, r: 3.1 }, { x: 38.6, z: -33, r: 1.6 });   // the big rock Staś walked round
  for (let k = 0; k < 9; k++) { const x = 2.3 + k * 0.42 + (r() - 0.5) * 0.25, z = lerp(17.0, 9.4, k / 8), rad = 0.66 + r() * 0.12, top = WATER_Y + 0.12 + r() * 0.05; rock(rad, 30 + k, x, top - rad * 0.3, z, 1.08, 0.34); STONES.push({ x, z, r: rad * 0.98, top }); }           // stepping stones: flat-topped, close enough to walk across dry
  for (let i = 0; i < 70 * 23; i++) R();   // (the old box reeds drew these; the bank plants are grown in buildExtras)
  // ---- what the other smells lead to
  { const p = PICNIC, y = H(p.x, p.z), bl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4, 6, 6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(128, 128, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#c8372d' : '#f4efe4'; c.fillRect(i * 16, j * 16, 16, 16); } }) }));
    const q = bl.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, H(p.x + q.getX(i), p.z + q.getZ(i)) + 0.05); bl.geometry.computeVertexNormals(); bl.position.set(p.x, 0, p.z); bl.receiveShadow = true; scene.add(bl);
    b.cyl(0.32, 0.26, 0.36, p.x + 0.7, y + 0.05, p.z - 0.6, 0x9a6a3a, 12); b.cyl(0.11, 0.11, 0.3, p.x - 0.7, y + 0.05, p.z + 0.5, 0x3a7a4a, 10); b.cyl(0.3, 0.3, 0.03, p.x - 0.2, y + 0.06, p.z - 0.5, 0xf4f1ea, 14);
    sausage = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18, 5.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9a3a22, roughness: 0.5 })); sausage.position.set(p.x - 0.2, y + 0.14, p.z - 0.5); sausage.castShadow = true; scene.add(sausage); }
  { const p = STUMP, y = H(p.x, p.z); b.cyl(0.46, 0.55, 0.6, p.x, y - 0.05, p.z, 0x5a4532, 12); b.cyl(0.44, 0.44, 0.02, p.x, y + 0.55, p.z, 0xc9a877, 12); circles.push({ x: p.x, z: p.z, r: 0.6 }); }
  { const p = DEN, y = H(p.x, p.z); ell(b, 2.2, 1.2, 0.6, 1, p.x, y + 0.2, p.z - 1.2, 0x4a3d2a, 0.08); b.add(new THREE.CircleGeometry(0.5, 14), 0x050403, p.x, y + 0.55, p.z + 0.62, 0, 0); circles.push({ x: p.x, z: p.z - 1.2, r: 2 }); }
  { const p = WALLOW, y = H(p.x, p.z); b.add(new THREE.CircleGeometry(2.6, 18).rotateX(-Math.PI / 2), 0x2a2218, p.x, y + 0.06, p.z, 0, 0.03); }
  // ---- the hunting tower Staś is waiting under, and the three things he lost on the way
  { const x = STAS.x + 2.2, z = STAS.z - 3.2, y = H(x, z); for (const dx of [-1, 1]) for (const dz of [-1, 1]) { b.cyl(0.09, 0.11, 3.4, x + dx, y, z + dz, 0x5a4532, 6); circles.push({ x: x + dx, z: z + dz, r: 0.2 }); }
    b.box(2.6, 0.12, 2.6, x, y + 3.3, z, 0x6b5a48); b.box(2.3, 1.3, 2.3, x, y + 3.42, z, 0x7a6650, 0, 0.04); b.box(1.5, 0.5, 0.06, x, y + 4.1, z + 1.16, 0x15120e, 0, 0); b.add(roofGeo(3, 0.8, 3), 0x3f3a36, x, y + 4.72, z, 0, 0.04);
    for (let k = 0; k < 9; k++) b.box(0.6, 0.05, 0.07, x, y + 0.3 + k * 0.36, z + 1.36 + (8 - k) * 0.1, 0x8a7458); for (const dx of [-0.32, 0.32]) b.add(new THREE.BoxGeometry(0.06, 3.5, 0.08).rotateX(-0.27), 0x6b5a48, x + dx, y + 1.7, z + 1.78, 0, 0.04); }
  const item = { cap: () => { const q = new Builder(3); q.add(new THREE.SphereGeometry(0.17, 12, 6, 0, 6.283, 0, 1.571), 0xd43a2c, 0, 0, 0, 0, 0.02); q.box(0.2, 0.025, 0.16, 0, 0, 0.2, 0xb82e22, 0, 0); q.blob(0.03, 0, 0.17, 0, 0xf4f1ea); return q.mesh(); },
    boot: () => { const q = new Builder(4); q.cyl(0.085, 0.075, 0.32, 0, 0.04, 0, 0xf2c21a, 10); q.add(new THREE.SphereGeometry(0.09, 10, 8).scale(1, 0.75, 1.9), 0xf2c21a, 0, 0.07, 0.09, 0, 0.02); q.cyl(0.09, 0.09, 0.03, 0, 0.35, 0, 0xd9a60f, 10); const m = q.mesh(); m.rotation.z = 0.5; return m; },
    basket: () => { const q = new Builder(5); q.cyl(0.24, 0.18, 0.2, 0, 0, 0, 0x9a6a3a, 12); q.add(new THREE.TorusGeometry(0.22, 0.02, 6, 16, Math.PI), 0x7a4f28, 0, 0.18, 0, 0, 0.03); for (let k = 0; k < 5; k++) { const a = k * 1.3; q.add(new THREE.SphereGeometry(0.07, 8, 5, 0, 6.283, 0, 1.6), 0x7a4a22, Math.cos(a) * 0.1, 0.2, Math.sin(a) * 0.1, 0, 0.1); } return q.mesh(); } };
  for (const it of ITEMS) { it.m = item[it.id](); it.m.scale.setScalar(1.3); it.y = Math.max(H(it.x, it.z), WATER_Y) + 0.03; it.m.position.set(it.x, it.y, it.z); it.m.rotation.y = r() * 6; scene.add(it.m); }
  { const m = b.mesh(); scene.add(m); chunk(m, 48); }
}
// Blades of grass over the meadow, swaying in the wind.
function buildGrass() {
  const R = rng(123), n = isTouch ? 26000 : HQ ? 90000 : 50000, pos = [], col = [], tip = [], nor = [];
  for (let i = 0; i < n; i++) {
    const x = -100 + R() * 200, z = -14 + R() * 84; if (forest(x, z) > 0.75 || Math.abs(z - sZ(x)) < 3.6 || Math.hypot(x, z - 84) < 15.5 || (Math.abs(x - 1) < 1 && z > 62)) continue;
    const y = H(x, z), k = 0.6 + R() * 0.5 + fbm(x * 0.08, z * 0.08, 3, 4) * 0.4, dry = sm(0.45, 0.7, fbm(x * 0.025 + 3, z * 0.025, 2, 6));
    for (let j = 0; j < 3; j++) { const a = R() * 6.28, h = 0.14 + R() * 0.24, w = 0.018 + R() * 0.016, bx = x + (R() - 0.5) * 0.3, bz = z + (R() - 0.5) * 0.3, lx = (R() - 0.5) * 0.16, lz = (R() - 0.5) * 0.16, c = Math.cos(a) * w, s = Math.sin(a) * w, cr = lerp(0.14, 0.24, dry) * k, cg = lerp(0.3, 0.29, dry) * k, cb = 0.07 * k;
      pos.push(bx - c, y, bz - s, bx + c, y, bz + s, bx + lx, y + h, bz + lz); col.push(cr * 0.85, cg * 0.85, cb * 0.85, cr * 0.85, cg * 0.85, cb * 0.85, cr * 1.5, cg * 1.5, cb * 1.3); tip.push(0, 0, 1); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  const mat = patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), RU, { cloud: 0.3, cs: 0.006 }), base = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => { base(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTip; uniform float uTime, uGust; uniform vec4 uBend[4];').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float gw = uGust * (0.55 + 0.45 * sin(uTime * 0.8 - position.x * 0.11 - position.z * 0.07)); transformed.xz += aTip * (0.09 + gw * 0.1) * vec2(sin(uTime * (1.9 + uGust * 2.0) + position.x * 0.7 + position.z * 0.5), cos(uTime * (1.4 + uGust * 1.6) + position.z * 0.6 - position.x * 0.3)) + aTip * gw * vec2(0.16, 0.07); transformed.y -= aTip * gw * 0.05; }\nfor (int i = 0; i < 4; i++) { vec2 dv = position.xz - uBend[i].xy; float l = length(dv), f = aTip * uBend[i].w * (1.0 - smoothstep(0.0, uBend[i].z, l)); transformed.xz += dv / max(l, 0.05) * f * 0.2; transformed.y -= f * 0.15; }'); sh.uniforms.uBend = benders; sh.uniforms.uGust = uGust; };
  mat.customProgramCacheKey = () => 'meadowblades';
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); noRefl.push(...chunk(m, 34));
}
// ------------------------------------------------------------------ the boy and the animals
// Their bodies are smooth shapes lofted through elliptical rings [z, y, rx, ry] and painted per vertex (a pale belly, a
// dark back, socks and tips), so each animal is a handful of meshes: a trunk, a head, a tail and four legs that swing.
const hexC = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mulC = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
function loft(rings, col, seg = 16, sub = 1) {
  if (sub > 1) { const o = [], n = rings.length, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) o.push([0, 1, 2, 3].map((q) => (q ? Math.max(1e-3 * (q > 1), cr(rings[Math.max(0, i - 1)][q], rings[i][q], rings[i + 1][q], rings[Math.min(n - 1, i + 2)][q], k / sub)) : lerp(rings[i][0], rings[i + 1][0], k / sub)))); o.push(rings[n - 1]); rings = o; }
  const e = rings[rings.length - 1], R = [[rings[0][0], rings[0][1], 1e-3, 1e-3], ...rings, [e[0], e[1], 1e-3, 1e-3]], pos = [], cl = [], idx = [];
  R.forEach(([z, y, rx, ry]) => { for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832 + Math.PI, x = Math.sin(a) * rx, py = y + Math.cos(a) * ry, c = col(Math.cos(a), x, py, z); pos.push(x, py, z); cl.push(c[0], c[1], c[2]); } });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const upright = (rings, col, seg = 12) => loft(rings, col, seg).rotateX(-Math.PI / 2);     // the same, standing: rings are [height, -forward, rx, rz]
const prim = (geo, col) => { geo.deleteAttribute('uv'); const p = geo.attributes.position, c = new Float32Array(p.count * 3), f = typeof col === 'function' ? col : () => col; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo.index ? geo : mergeVertices(geo); };
const ball = (r, sx, sy, sz, x, y, z, col, w = 12, h = 9) => prim(new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z), col);
const clothMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), hideMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), shinyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMapIntensity: 0.3 });
// fur: streaks of light and dark hair running along the body
hideMat.onBeforeCompile = (sh) => { sh.uniforms.uDetail = RU.uDetail; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform sampler2D uDetail;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 q = vObj * 7.0; float f = texture2D(uDetail, vec2(q.x + q.y * 0.8, q.z * 0.22)).r, f2 = texture2D(uDetail, vec2(q.x * 0.31 - q.y * 0.27, q.z * 0.07) + 0.4).g; diffuseColor.rgb *= (0.62 + 0.76 * f) * (0.8 + 0.4 * f2); }'); };
const part = (geos, par, x = 0, y = 0, z = 0, mat = hideMat) => { const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z); par.add(m); return m; };

function buildStas() {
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
  part(body, g, 0, 0, 0, clothMat);
  // head: face, ears, a mop of hair with a fringe
  const head = new THREE.Group(); head.position.y = 1.4; g.add(head); const hd = [];
  hd.push(ball(0.17, 1, 1.06, 1, 0, 0, 0, (x, y, z) => (z > 0.06 && y < 0.0 && Math.hypot(Math.abs(x) - 0.095, y + 0.045) < 0.055 ? mixC(skin, hexC(0xe98f7c), 0.6) : skin), 22, 16));
  for (const sx of [-1, 1]) hd.push(ball(0.04, 0.45, 1, 0.8, sx * 0.168, -0.01, 0, mulC(skin, 0.93), 8, 6), prim(new THREE.BoxGeometry(0.046, 0.007, 0.01).rotateZ(sx * -0.18).translate(sx * 0.066, 0.07, 0.16), mulC(hairC, 0.7)));
  hd.push(ball(0.02, 1, 0.9, 0.9, 0, -0.02, 0.172, mulC(skin, 0.95), 8, 6), prim(new THREE.TorusGeometry(0.05, 0.0065, 5, 14, 2.0).rotateZ(Math.PI + (Math.PI - 2.0) / 2).translate(0, -0.045, 0.157), hexC(0x8a2d28)));
  const hn = (x, y, z) => mulC(hairC, 0.75 + 0.5 * vnoise(x * 40, y * 40 + z * 30, 3));
  hd.push(prim(new THREE.SphereGeometry(0.182, 20, 12, 0, 6.2832, 0, 1.72).rotateX(-0.42).translate(0, 0.012, -0.006), hn));
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.3; hd.push(ball(0.05, 1, 0.75, 0.6, Math.sin(a) * 0.15, 0.135 - Math.abs(a) * 0.04, Math.cos(a) * 0.135, hn, 8, 6)); }
  hd.push(ball(0.045, 0.8, 1.2, 0.8, 0.03, 0.185, -0.02, hn, 8, 6)); part(hd, head, 0, 0, 0, clothMat);
  const eyes = new THREE.Group(); head.add(eyes); const ey = [];
  for (const sx of [-1, 1]) ey.push(ball(0.024, 1, 1.3, 0.6, sx * 0.064, 0.022, 0.157, hexC(0x2a180c), 10, 8), ball(0.007, 1, 1, 0.6, sx * 0.058, 0.034, 0.171, hexC(0xffffff), 6, 5));
  part(ey, eyes, 0, 0, 0, shinyMat);
  const arms = [-1, 1].map((sx) => { const a = new THREE.Group(); a.position.set(sx * 0.2, 1.1, 0); const rings = []; for (let h = -0.385; h < 0; h += 0.055) { const r = 0.047 + (h + 0.385) * 0.03; rings.push([h + 0.002, 0, r, r], [h + 0.053, 0, r, r]); } rings.push([0.035, 0, 0.05, 0.05]);
    part([upright(rings, (t, x, y, z) => stripe(z, -0.385), 10), ball(0.052, 1, 1.15, 0.8, 0, -0.42, 0, skin, 10, 8)], a, 0, 0, 0, clothMat); g.add(a); return a; });
  g.userData = { head, arms, eyes }; g.scale.setScalar(1.08); return g;
}

function buildBoar() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const back = hexC(0x7a6652), belly = hexC(0x1c1410), face = hexC(0x2a1f18), pink = hexC(0x8a655c), hoof = hexC(0x0c0908), ivory = hexC(0xf3ead2);
  const coat = (t, x, y, z) => mulC(mixC(belly, back, sm(-0.55, 0.5, t)), (0.8 + 0.4 * vnoise(x * 9, z * 5 + y * 4, 5)) * (1 - 0.35 * sm(0.45, 0.8, z)));
  const tr = [loft([[-0.78, 0.62, 0.05, 0.06], [-0.7, 0.62, 0.2, 0.22], [-0.5, 0.63, 0.29, 0.31], [-0.2, 0.67, 0.33, 0.37], [0.12, 0.75, 0.36, 0.46], [0.4, 0.76, 0.34, 0.45], [0.62, 0.7, 0.28, 0.36], [0.76, 0.66, 0.2, 0.26]], coat, 22, 3)];
  for (let i = 0; i < 22; i++) { const z = -0.55 + i * 0.058, y = 0.92 + Math.exp(-((z - 0.26) ** 2) * 4.5) * 0.27 + (z < -0.2 ? (z + 0.2) * 0.14 : 0), h = 0.16 + Math.exp(-((z - 0.2) ** 2) * 5) * 0.12; tr.push(prim(new THREE.ConeGeometry(0.05, h, 4).scale(0.45, 1, 1.7).rotateX(-0.55).translate((i % 2 - 0.5) * 0.03, y, z), (x, yy) => mulC(mixC(belly, back, sm(y - 0.02, y + h * 0.5, yy)), 0.8))); }   // a bristly mane along the spine
  part(tr, body);
  const head = new THREE.Group(); head.position.set(0, 0.64, 0.66); body.add(head);
  const hg = [loft([[-0.1, 0.02, 0.2, 0.26], [0.08, 0.0, 0.225, 0.275], [0.28, -0.07, 0.17, 0.2], [0.48, -0.15, 0.115, 0.125], [0.66, -0.2, 0.09, 0.09], [0.7, -0.205, 0.086, 0.086]], (t, x, y, z) => (z > 0.695 ? pink : z > 0.62 ? mixC(face, pink, 0.4) : mulC(mixC(belly, mixC(face, back, 0.55 - 0.4 * sm(0.1, 0.5, z)), sm(-0.6, 0.5, t)), 0.85 + 0.3 * vnoise(x * 12, z * 7, 2))), 18, 3)];
  for (const sx of [-1, 1]) {
    hg.push(ball(0.017, 1, 1.4, 0.5, sx * 0.032, -0.2, 0.702, hoof, 6, 5));                                                                   // nostrils
    hg.push(prim(new THREE.ConeGeometry(0.03, 0.18, 7).translate(0, 0.09, 0).rotateZ(sx * -0.55).rotateX(-0.3).translate(sx * 0.1, -0.23, 0.5), (x, y) => mulC(ivory, 0.7 + (y + 0.23) * 2)));           // tusks
    hg.push(prim(new THREE.ConeGeometry(0.095, 0.24, 6).scale(1, 1, 0.45).translate(0, 0.12, 0).rotateZ(sx * -0.55).rotateX(-0.25).translate(sx * 0.15, 0.2, -0.02), (x, y) => mulC(face, 0.7 + (y - 0.2) * 1.5)));  // ears
  }
  part(hg, head); const ey = []; for (const sx of [-1, 1]) ey.push(ball(0.024, 1, 1, 1, sx * 0.172, 0.07, 0.2, hexC(0x120c08), 8, 6), ball(0.007, 1, 1, 1, sx * 0.182, 0.08, 0.214, hexC(0xffffff), 5, 4)); part(ey, head, 0, 0, 0, shinyMat);
  const tail = new THREE.Group(); tail.position.set(0, 0.76, -0.74); body.add(tail); part([prim(new THREE.CylinderGeometry(0.022, 0.012, 0.28, 6).translate(0, -0.14, 0), belly), ball(0.04, 0.7, 1.7, 0.7, 0, -0.32, 0, hoof, 6, 5)], tail); tail.rotation.x = -0.5;
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = new THREE.Group(); l.position.set(sx * 0.2, 0.47, sz > 0 ? 0.36 : -0.48); body.add(l);
    part([upright([[-0.47, 0, 0.055, 0.068], [-0.4, 0, 0.055, 0.066], [-0.39, 0, 0.044, 0.048], [-0.24, sz > 0 ? 0 : 0.035, 0.062, 0.07], [-0.04, 0, 0.125, 0.16], [0.14, 0, 0.1, 0.15]], (t, x, y, z) => (z < -0.395 ? hoof : mulC(belly, 1 + sm(-0.2, 0.1, z) * 1.6)), 12)], l); return l; });
  g.userData = { body, head, tail, legs, ph: 0 }; g.scale.setScalar(1.08); return g;
}

function buildFox() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const rust = hexC(0xd2621a), white = hexC(0xf4eee2), black = hexC(0x18110d), deep = hexC(0x9a3f10);
  const coat = (t, x, y, z) => mulC(mixC(white, mixC(rust, deep, sm(0.5, 1, t)), sm(-0.62, -0.2, t)), 0.86 + 0.28 * vnoise(x * 50, z * 22, 7));
  part([loft([[-0.37, 0.37, 0.05, 0.06], [-0.3, 0.38, 0.105, 0.12], [-0.1, 0.375, 0.112, 0.128], [0.12, 0.385, 0.125, 0.142], [0.27, 0.41, 0.112, 0.132], [0.38, 0.455, 0.085, 0.105], [0.45, 0.5, 0.065, 0.08]], coat, 18, 3)], body);
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.43); body.add(head);
  const hg = [loft([[-0.09, 0, 0.065, 0.075], [-0.01, 0.01, 0.105, 0.098], [0.07, 0, 0.1, 0.088], [0.15, -0.022, 0.056, 0.052], [0.24, -0.04, 0.03, 0.028], [0.29, -0.046, 0.02, 0.019]], (t, x, y, z) => (t < -0.05 || (z > 0.09 && t < 0.45) ? white : mulC(rust, 0.9 + 0.2 * vnoise(x * 50, z * 30, 4))), 14), ball(0.02, 1, 0.9, 1, 0, -0.04, 0.295, black, 8, 6)];
  for (const sx of [-1, 1]) hg.push(prim(new THREE.ConeGeometry(0.068, 0.15, 6).scale(1, 1, 0.45).translate(0, 0.075, 0).rotateZ(sx * -0.25).translate(sx * 0.066, 0.06, -0.01), (x, y, z) => (y > 0.16 || z < -0.012 ? black : mixC(rust, white, 0.45))));
  part(hg, head); const ey = []; for (const sx of [-1, 1]) ey.push(ball(0.017, 1, 1, 0.6, sx * 0.056, 0.035, 0.088, hexC(0xd89a1e), 8, 6), ball(0.008, 0.7, 1.2, 0.5, sx * 0.058, 0.035, 0.099, black, 6, 5)); part(ey, head, 0, 0, 0, shinyMat);
  const tail = new THREE.Group(); tail.position.set(0, 0.4, -0.33); body.add(tail);
  part([loft([[-0.56, -0.03, 0.02, 0.02], [-0.5, -0.03, 0.062, 0.062], [-0.34, -0.01, 0.1, 0.098], [-0.16, 0, 0.082, 0.08], [0.02, 0, 0.04, 0.045]], (t, x, y, z) => (z < -0.42 ? white : mulC(mixC(rust, deep, sm(0.2, 1, t)), 0.85 + 0.3 * vnoise(x * 40, z * 18, 1))), 12)], tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = new THREE.Group(); l.position.set(sx * 0.07, 0.31, sz > 0 ? 0.25 : -0.24); body.add(l);
    part([upright([[-0.31, -0.012, 0.024, 0.036], [-0.27, -0.008, 0.024, 0.034], [-0.22, 0, 0.019, 0.02], [-0.06, sz > 0 ? 0 : 0.02, 0.03, 0.036], [0.05, 0, 0.048, 0.07]], (t, x, y, z) => mixC(black, rust, sm(-0.14, 0.0, z)), 8)], l); return l; });
  g.userData = { body, head, tail, legs, ph: 0 }; g.scale.setScalar(1.3); return g;
}
// one stride of a four-legged gait: diagonal pairs swing together
const gait = (u, dt, v, amp, rate) => { u.ph += dt * v * rate; const s = Math.sin(u.ph) * amp * Math.min(1, v / 2); u.legs[0].rotation.x = s; u.legs[3].rotation.x = s; u.legs[1].rotation.x = -s; u.legs[2].rotation.x = -s; };
// Łatka's reflection in the stream: her own meshes drawn once more, upside down under the water plane, only where the
// water shows (the stencil) and in front of the stream bed (a squeezed depth range). No second pass over the scene.
function buildMirror() {
  const grp = new THREE.Group(), R = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * WATER_Y, 0), clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), WATER_Y)], gl = renderer.getContext(), mats = new Map(), list = [];
  for (const src of dog.all) { if (!src.isMesh || !src.material.isMeshStandardMaterial) continue; let mm = mats.get(src.material);
    if (!mm) { mm = src.material.clone(); mm.color.multiplyScalar(0.6); Object.assign(mm, { transparent: true, opacity: 0.36, clippingPlanes: clip, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 1 }); mats.set(src.material, mm); }
    const m = new THREE.Mesh(src.geometry, mm); m.matrixAutoUpdate = false; m.renderOrder = 30; m.onBeforeRender = () => gl.depthRange(0, 0.02); m.onAfterRender = () => gl.depthRange(0, 1); grp.add(m); list.push([m, src]); }
  grp.userData.sync = () => { for (const [m, src] of list) { m.matrix.multiplyMatrices(R, src.matrixWorld); m.matrixWorldNeedsUpdate = true; m.visible = src.visible; } }; return grp;
}

// ------------------------------------------------------------------ small life, wet things, soft shadows
// Everything here is cheap: leaves and butterflies move entirely in their vertex shaders, paw prints and shadows are
// flat decals, birds and frogs are a handful of meshes that only wake when Łatka comes near.
const benders = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 0)) }, uWet = { value: 0 }, uGust = { value: 0 }, noRefl = [];   // who treads the grass down (x, z, radius, strength); how wet the ground is
const UP = new THREE.Vector3(0, 1, 0), slopeN = new THREE.Vector3();
const slope = (x, z) => slopeN.set(H(x - 0.4, z) - H(x + 0.4, z), 0.8, H(x, z - 0.4) - H(x, z + 0.4)).normalize();
const FOGV = 'uniform float uFogDensity; varying float vFog;', FOGF = 'uniform vec3 uFogColor; varying float vFog;', FOGC = '{ float fd = -mv.z; vFog = 1.0 - exp(-uFogDensity * uFogDensity * fd * fd); }';
let paws, pawI = 0, pawAcc = 0, pawSide = 1, blobs, birds = [], roosts = [], frogs = [], croakT = 4, shakeT = 0, dryT = 0, dogMats = [];
function buildLife(NEAR) {
  // ---- soft dark patches that sit things on the ground: one under every tree near the paths, one under each animal and the boy
  const soft = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const disc = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), bm = (o) => new THREE.MeshBasicMaterial({ map: soft, color: 0, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  { const im = new THREE.InstancedMesh(disc, bm(0.5), NEAR.length), d = new THREE.Object3D(); NEAR.forEach(([x, y, z, , s], i) => { d.position.set(x, H(x, z) + 0.04, z); d.quaternion.setFromUnitVectors(UP, slope(x, z)); d.scale.setScalar(3.4 * s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.renderOrder = -2; im.frustumCulled = false; scene.add(im); noRefl.push(im); }
  blobs = [0.95, 1.9, 1.0, 0.6, 0.9].map((r) => { const m = new THREE.Mesh(disc, bm(0.42)); m.scale.setScalar(r); m.renderOrder = -1; scene.add(m); noRefl.push(m); return m; });
  // ---- Łatka's paw prints in mud and forest litter (and wet ones anywhere after a wade): a ring of 96 that fade out
  { const N = 96, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4).fill(-99), 4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', a); g.setAttribute('iB', b); g.instanceCount = N;
    const map = canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 42, 13, 11, 0, 0, 6.3); c.fill(); for (const [x, y, r] of [[14, 24, 6], [25, 13, 6.5], [39, 13, 6.5], [50, 24, 6]]) { c.beginPath(); c.ellipse(x, y, r * 0.85, r * 1.15, (x - 32) * 0.02, 0, 6.3); c.fill(); } });
    paws = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uMap: { value: map }, uTime: RU.uTime }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -20,
      vertexShader: 'attribute vec4 iA, iB; uniform float uTime; varying vec2 vUv; varying float vA; void main(){ vUv = uv; float c = cos(iA.w), s = sin(iA.w); vec2 q = position.xz * 0.13, o = vec2(q.x * c + q.y * s, -q.x * s + q.y * c); float age = uTime - iB.z; vA = (1.0 - smoothstep(9.0, 16.0, age)) * step(0.0, age) * iB.w; gl_Position = projectionMatrix * viewMatrix * vec4(iA.x + o.x, iA.y + o.x * iB.x + o.y * iB.y + 0.035, iA.z + o.y, 1.0); }',
      fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; varying float vA; void main(){ float a = texture2D(uMap, vUv).a * vA; if (a < 0.02) discard; gl_FragColor = vec4(0.045, 0.032, 0.02, a); }' }));
    paws.frustumCulled = false; paws.renderOrder = 1; scene.add(paws); noRefl.push(paws); }
  // ---- leaves drifting down in the forest and butterflies over the meadow: all of the motion is in the vertex shader
  const R = rng(91), fu = { uTime: RU.uTime, uDim: uLit, uFogDensity: fogUniforms.uFogDensity, uFogColor: fogUniforms.uFogColor };
  { const N = 300, g = new THREE.InstancedBufferGeometry(), ip = [], ic = []; g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < N; i++) { let x, z; do { x = -92 + R() * 184; z = -98 + R() * 104; } while (forest(x, z) < 0.9); ip.push(x, H(x, z), z, R() * 50); const k = R(); ic.push(0.55 + k * 0.3, 0.3 + (1 - k) * 0.3 * R() + 0.08, 0.05); }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(ip), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(ic), 3)); g.instanceCount = N;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: fu, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 iP; attribute vec3 iC; uniform float uTime; ${FOGV} varying vec2 vUv; varying vec4 vC;
        void main(){ float t = uTime * 0.09 + iP.w, k = fract(t), n = floor(t), ph = iP.w * 7.0; vec2 off = (fract(sin(vec2(n * 12.9898 + iP.w, n * 78.233 + iP.w * 3.1)) * 43758.5453) - 0.5) * 14.0; float a = k * 34.0 + ph;
          vec3 p = vec3(iP.x + off.x + sin(k * 13.0 + ph) * 0.7, iP.y + 0.05 + 10.0 * (1.0 - k), iP.z + off.y + cos(k * 10.0 + ph) * 0.7) + (position.x * vec3(cos(a), sin(a) * 0.6, sin(a)) + position.y * vec3(-sin(a) * 0.5, cos(a * 0.7), cos(a) * 0.5)) * 0.17;
          vUv = position.xy; vC = vec4(iC * (0.75 + 0.35 * sin(a * 0.6)), smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.93, 1.0, k))); vec4 mv = viewMatrix * vec4(p, 1.0); ${FOGC} gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${FOGF} uniform float uDim; varying vec2 vUv; varying vec4 vC; void main(){ if (length(vUv * vec2(1.0, 1.7)) > 0.5) discard; gl_FragColor = vec4(mix(vC.rgb * (0.5 + 0.5 * uDim), uFogColor, vFog), vC.a); }` }));
    m.frustumCulled = false; m.renderOrder = 8; scene.add(m); noRefl.push(m); }
  { const N = 54, g = new THREE.InstancedBufferGeometry(), ip = [], ic = [], cols = [[1, 0.95, 0.8], [1, 0.8, 0.15], [0.95, 0.45, 0.1], [0.4, 0.6, 1], [1, 1, 1]];
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.5, -1, 0, 0.15, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.15], 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 1));
    for (let i = 0; i < N; i++) { let x, z; do { x = -85 + R() * 170; z = 16 + R() * 60; } while (forest(x, z) > 0.2 || Math.abs(z - sZ(x)) < 4 || Math.hypot(x, z - 84) < 16); ip.push(x, H(x, z) + 0.45 + R() * 0.6, z, R() * 60); ic.push(...cols[(R() * cols.length) | 0]); }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(ip), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(ic), 3)); g.instanceCount = N;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: fu, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 iP; attribute vec3 iC; attribute float aW; uniform float uTime; ${FOGV} varying vec3 vC;
        vec3 path(float t, float ph){ return vec3(sin(t * 0.5 + ph) * 2.6 + sin(t * 1.3 + ph * 2.0) * 0.8, sin(t * 1.7 + ph) * 0.3 + sin(t * 3.1 + ph) * 0.12, cos(t * 0.4 + ph * 1.3) * 2.6 + cos(t * 1.1 + ph) * 0.8); }
        void main(){ float ph = iP.w; vec3 c = path(uTime, ph), d = path(uTime + 0.08, ph) - c; vec2 f = normalize(d.xz + 1e-5), r = vec2(f.y, -f.x); float fl = sin(uTime * 21.0 + ph * 9.0) * 0.95 + 0.25;
          vec3 l = vec3(position.x * cos(fl), abs(position.x) * sin(fl), position.z) * 0.15; vec3 p = iP.xyz + c + vec3(r.x * l.x + f.x * l.z, l.y, r.y * l.x + f.y * l.z);
          vC = iC * (0.55 + 0.45 * aW); vec4 mv = viewMatrix * vec4(p, 1.0); ${FOGC} gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${FOGF} uniform float uDim; varying vec3 vC; void main(){ gl_FragColor = vec4(mix(vC * (0.35 + 0.5 * uDim), uFogColor, vFog), 1.0); }` }));
    m.frustumCulled = false; scene.add(m); noRefl.push(m); }
  // ---- birds that burst out of a tree when Łatka passes under it
  { const bc = hexC(0x2b2622), wg = () => prim(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.1, 0, 0, -0.08, 0.3, 0, -0.03], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute(6, 2)), mulC(bc, 1.5));
    const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), body = mergeGeometries([ball(0.05, 0.8, 0.8, 2.2, 0, 0, 0, bc, 8, 6), ball(0.035, 1, 1, 1, 0, 0.03, 0.1, mulC(bc, 0.8), 6, 5)]), wing = wg();
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(body, clothMat), l = new THREE.Mesh(wing, wm), r = new THREE.Mesh(wing, wm); r.scale.x = -1; m.add(l, r); m.visible = false; scene.add(m); birds.push({ m, l, r, t: 0, vx: 0, vy: 0, vz: 0 }); }
    const pts = ROUTE.flat(2).filter((q) => forest(q[0], q[1]) > 0.9); let n = 0;
    for (const t of NEAR) { if (forest(t[0], t[2]) < 0.9 || !pts.some((q) => Math.hypot(q[0] - t[0], q[1] - t[2]) < 7)) continue; if (n++ % 4 === 0 && roosts.length < 14) roosts.push({ x: t[0], y: t[1] + 6.5 * t[4], z: t[2], used: false }); } }
  // ---- frogs sunning themselves on the banks: they leap into the stream when Łatka comes close
  { const gr = hexC(0x4f7d2a), geo = mergeGeometries([ball(0.06, 1, 0.62, 1.25, 0, 0.045, 0, (x, y) => mixC(hexC(0xc9c78a), gr, sm(0.02, 0.06, y)), 10, 7), ball(0.02, 1, 1, 1, -0.028, 0.085, 0.045, mulC(gr, 0.5), 6, 5), ball(0.02, 1, 1, 1, 0.028, 0.085, 0.045, mulC(gr, 0.5), 6, 5), ball(0.035, 0.7, 0.6, 1.5, -0.06, 0.025, -0.03, mulC(gr, 0.8), 6, 5), ball(0.035, 0.7, 0.6, 1.5, 0.06, 0.025, -0.03, mulC(gr, 0.8), 6, 5)]);
    for (let i = 0; i < 12; i++) { const x = -52 + i * 7.3 + R() * 3, side = i % 2 ? 1 : -1, c = sZ(x); let d = 3; while (d < 7 && H(x, c + side * d) < WATER_Y + 0.07) d += 0.15; const z = c + side * d;
      const m = new THREE.Mesh(geo, clothMat); m.castShadow = true; m.scale.setScalar(1.25); scene.add(m); frogs.push({ m, hx: x, hz: z, x, z, side, state: 'sit', t: 0, yaw: side > 0 ? Math.PI : 0 }); } }
  // ---- Łatka's own materials, to darken while her coat is wet
  dog.root.traverse((o) => { const m = o.material; if (m && m.color && !m.isMeshBasicMaterial && !dogMats.some((q) => q.m === m)) dogMats.push({ m, c: m.color.clone() }); });
}
function resetLife() { for (const r of roosts) r.used = false; for (const q of birds) { q.t = 0; q.m.visible = false; } for (const f of frogs) { f.state = 'sit'; f.x = f.hx; f.z = f.hz; f.m.visible = true; } const b = paws.geometry.attributes.iB; b.array.fill(-99); b.needsUpdate = true; G.wetness = 0; shakeT = 0; dryT = 0; uWet.value = 0; }
const lay = (m, x, y, z) => { m.position.set(x, y + 0.03, z); m.quaternion.setFromUnitVectors(UP, slope(x, z)); };
function stepLife(dt, play, wet, rain) {
  // ---- the wet coat: dark while wet, dripping, and a good shake on the bank
  const was = G.wetness; if (wet) { G.wetness = 1; dryT = 0.45; } else { G.wetness = Math.max(rain * 0.7, G.wetness - dt / 14); if (dryT > 0 && was > 0.6) { dryT -= dt; if (dryT <= 0 && play) { shakeT = 0.9; if (audio.on) audio.burst(900, 0.6, 0.5, 0.12, 'bandpass', 0, 1.6); } } }
  if (shakeT > 0) { shakeT -= dt; G.wetness = Math.max(rain * 0.7, G.wetness - dt * 0.5); dog.root.rotation.z = Math.sin(G.t * 46) * 0.2 * Math.min(1, shakeT * 4);
    for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 2.5; pAlpha.spawn(P.x + Math.cos(a) * 0.2, P.y + 0.4 + Math.random() * 0.25, P.z + Math.sin(a) * 0.2, Math.cos(a) * v, 0.8 + Math.random() * 1.6, Math.sin(a) * v, 0.55, 0.05, 0.03, 0.82, 0.9, 0.97, 0.8, 9, 0.3); } }
  else if (!wet && G.wetness > 0.2 && Math.random() < dt * 16 * G.wetness) pAlpha.spawn(P.x + (Math.random() - 0.5) * 0.3, P.y + 0.3, P.z + (Math.random() - 0.5) * 0.3, 0, -0.3, 0, 0.45, 0.045, 0.03, 0.8, 0.88, 0.96, 0.7, 9, 0);
  if (Math.abs(G.wetness - was) > 1e-4 || G.wetness !== G.wetShown) { G.wetShown = G.wetness; const k = 1 - 0.42 * G.wetness; for (const q of dogMats) q.m.color.copy(q.c).multiplyScalar(k); }
  // ---- paw prints
  if (!wet && P.speed > 0.5) { pawAcc += P.speed * dt; if (pawAcc > 0.3) { pawAcc = 0; pawSide = -pawSide; const d = Math.abs(P.z - sZ(P.x)), k = Math.max(sm(7, 4.2, d) * 0.6, forest(P.x, P.z) * 0.34, G.wetness * 0.55);
      if (k > 0.1) { const x = P.x + Math.cos(P.yaw) * 0.075 * pawSide, z = P.z - Math.sin(P.yaw) * 0.075 * pawSide, y = ground(x, z), on = y > H(x, z) + 0.01, a = paws.geometry.attributes.iA, b = paws.geometry.attributes.iB; pawI = (pawI + 1) % 96;
        a.setXYZW(pawI, x, y, z, P.yaw); b.setXYZW(pawI, on ? 0 : (H(x + 0.2, z) - H(x - 0.2, z)) * 2.5, on ? 0 : (H(x, z + 0.2) - H(x, z - 0.2)) * 2.5, G.t, k); a.needsUpdate = true; b.needsUpdate = true; } } }
  // ---- who bends the grass; the dark patches under everyone
  benders.value[0].set(P.x, P.z, 0.75, wet ? 0 : 1); benders.value[1].set(Bo.x, Bo.z, 1.2, 1); benders.value[2].set(Fx.x, Fx.z, 0.7, Fx.state === 'in' || Fx.y > 0.3 ? 0 : 1); benders.value[3].set(Mi.x, Mi.z, 0.5, 1);
  blobs[0].visible = !wet && ground(P.x, P.z) < H(P.x, P.z) + 0.01 && !(G.mode === 'win' && G.hop > 0.25); if (blobs[0].visible) lay(blobs[0], P.x, P.y, P.z);
  lay(blobs[1], Bo.x, H(Bo.x, Bo.z), Bo.z); blobs[2].visible = fox.visible; if (fox.visible) { lay(blobs[2], Fx.x, H(Fx.x, Fx.z), Fx.z); blobs[2].scale.setScalar(1 / (1 + Fx.y)); }
  blobs[3].visible = Mi.state !== 'wait' && H(Mi.x, Mi.z) > WATER_Y; if (blobs[3].visible) lay(blobs[3], Mi.x, H(Mi.x, Mi.z), Mi.z); lay(blobs[4], STAS.x, H(STAS.x, STAS.z), STAS.z);
  // ---- birds
  if (play) for (const r of roosts) if (!r.used && Math.hypot(r.x - P.x, r.z - P.z) < 7.5) { r.used = true; let n = 3 + ((Math.random() * 3) | 0); const ax = r.x - P.x, az = r.z - P.z, al = Math.hypot(ax, az) || 1;
    for (const q of birds) { if (q.t > 0 || !n) continue; n--; q.t = 4.5; q.m.visible = true; q.m.position.set(r.x + (Math.random() - 0.5) * 2.5, r.y + (Math.random() - 0.5) * 2, r.z + (Math.random() - 0.5) * 2.5); const a = Math.atan2(ax, az) + (Math.random() - 0.5) * 1.6, v = 6 + Math.random() * 3; q.vx = Math.sin(a) * v; q.vz = Math.cos(a) * v; q.vy = 2.2 + Math.random() * 1.8; q.ph = Math.random() * 6; }
    if (audio.on) for (let i = 0; i < 6; i++) audio.burst(1500 + Math.random() * 900, 1.5, 0.05, 0.05, 'bandpass', i * 0.07 + Math.random() * 0.03); }
  for (const q of birds) if (q.t > 0) { q.t -= dt; const m = q.m; m.position.x += q.vx * dt; m.position.y += q.vy * dt; m.position.z += q.vz * dt; m.rotation.y = Math.atan2(q.vx, q.vz); const f = Math.sin(G.t * 26 + q.ph) * 0.9; q.l.rotation.z = f; q.r.rotation.z = -f; if (q.t <= 0) m.visible = false; }
  // ---- frogs
  croakT -= dt; let nearFrog = false;
  for (const f of frogs) { const d = Math.hypot(f.x - P.x, f.z - P.z); let y = H(f.x, f.z);
    if (f.state === 'sit') { if (d < 14) nearFrog = true; if (play && d < 3.2) { f.state = 'jump'; f.t = 0; if (audio.on) audio.tone(300, 0.08, 'square', 0.05, 1.6); } }
    else if (f.state === 'jump') { f.t += dt / 0.55; f.z = f.hz - f.side * 2.4 * f.t; y = lerp(H(f.hx, f.hz), WATER_Y, f.t) + Math.sin(f.t * Math.PI) * 0.6; if (f.t >= 1) { f.state = 'gone'; f.t = 25; f.m.visible = false; ripple(f.x, f.z, 1.3); for (let i = 0; i < 6; i++) pAlpha.spawn(f.x, WATER_Y + 0.05, f.z, (Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 1.2, (Math.random() - 0.5) * 1.6, 0.45, 0.05, 0.12, 0.8, 0.9, 0.97, 0.7, 9, 0.4); if (audio.on && d < 20) audio.splash(0.1); } }
    else { f.t -= dt; if (f.t <= 0 && d > 12) { f.state = 'sit'; f.x = f.hx; f.z = f.hz; f.m.visible = true; } }
    if (f.m.visible) { f.m.position.set(f.x, y - 0.01, f.z); f.m.rotation.set(f.state === 'jump' ? -0.6 * Math.cos(f.t * Math.PI) : 0, f.yaw, 0); f.m.scale.y = 1.25 * (f.state === 'sit' ? 1 + Math.sin(G.t * 3 + f.hx) * 0.06 : 1); } }
  if (croakT <= 0) { croakT = 4 + Math.random() * 6; if (nearFrog && audio.on && rain < 0.3) { audio.tone(170, 0.16, 'sawtooth', 0.035, 1.25); audio.tone(170, 0.2, 'sawtooth', 0.035, 1.3, 0.24); } }
  // ---- the rain wets the ground: a sheen, puddles in the hollows, drops splashing
  uWet.value = sm(TIME - 70, TIME - 20, G.time) * (G.mode === 'title' ? 0 : 1);
  if (rain > 0) { let n = rain * 110 * dt; while (n > Math.random()) { n--; const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 13, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; pAlpha.spawn(x, Math.max(H(x, z), WATER_Y) + 0.04, z, 0, 0.5, 0, 0.22, 0.04, 0.2, 0.85, 0.9, 0.98, 0.5, 3, 0); } }
}
// ---- trees, banks and sky mirrored in the stream (high quality only): the scene drawn once more, small, from under the water
const uRefl = { value: null }, uReflM = { value: new THREE.Matrix4() }, uReflK = { value: 0 }, reflClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_Y + 0.03)], noClip = [];
let reflRT = null, reflCam = null;
function renderRefl() {
  const on = G.mode !== 'load' && Math.abs(camera.position.z - sZ(camera.position.x)) < 45 && camera.position.y > WATER_Y + 0.3; uReflK.value = on ? 1 : 0; mirror.userData.off = on; if (!on) { reflN = 0; return; } if (reflN++ & 1) return;   // every other frame is plenty: the picture and its matrix stay a pair
  camera.updateMatrixWorld(); camera.getWorldDirection(tmpV); reflCam.position.set(camera.position.x, 2 * WATER_Y - camera.position.y, camera.position.z); reflCam.up.set(0, 1, 0);
  reflCam.lookAt(reflCam.position.x + tmpV.x, reflCam.position.y - tmpV.y, reflCam.position.z + tmpV.z); reflCam.projectionMatrix.copy(camera.projectionMatrix); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  const vis = noRefl.map((o) => o.visible); for (const o of noRefl) o.visible = false; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = reflClip;
  renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, reflCam); renderer.setRenderTarget(null); renderer.clippingPlanes = noClip; renderer.shadowMap.autoUpdate = au; noRefl.forEach((o, i) => { o.visible = vis[i]; });
}

// ------------------------------------------------------------------ small helpers, HUD
let hintT = 0, pickT = 0;
function hint(key, once = true) { if (once) { if (G.hints.has(key)) return; G.hints.add(key); } $('hint').textContent = T(key); $('hint').style.opacity = 1; hintT = 6.5; }
function pick(text) { $('pick').textContent = text; $('pick').style.opacity = 1; pickT = 2.2; }
function place(kind, name) { const el = $('place'); $('placeKind').textContent = kind; $('placeName').textContent = name; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); if (audio.on) audio.placeChime(); }
function ring(x, z, col = 0xffd27a) { const m = rings.find((q) => q.t <= 0); if (!m) return; m.t = 1; m.m.position.set(x, Math.max(H(x, z), WATER_Y) + 0.25, z); m.m.material.color.setHex(col); m.m.visible = true; }
const buzz = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (_) { /* not supported */ } };
const burst = (x, y, z, c, n = 30) => { for (let k = 0; k < n; k++) pAdd.spawn(x, y, z, (Math.random() - 0.5) * 3, Math.random() * 3, (Math.random() - 0.5) * 3, 0.8, 0.22, 0.02, c[0], c[1], c[2], 1, 4, 1); };
const shown = {};
function hud(force) {
  const set = (id, v) => { if (!force && shown[id] === v) return; shown[id] = v; $(id).textContent = v; };
  set('nCount', T('count', G.found)); set('nSub', G.boost > 0 ? T('s_boost', Math.ceil(G.boost)) : G.sniffOn ? T('s_sniff') : T('s_run'));
  const a = Math.round(clamp(G.strength, 0, 1) * 25) * 4; if (shown.nose !== a) { shown.nose = a; $('nBar').style.width = a + '%'; $('nAlert').className = 'ui' + (a > 60 ? ' hot' : a > 5 ? ' warm' : ''); }
  $('sundot').style.left = clamp(G.time / TIME, 0, 1) * 100 + '%';
}
function applyLang() {
  $('title').querySelector('h1').innerHTML = `<small>${T('over')}</small>${T('title')}`;
  $('title').querySelector('.story').textContent = T('story'); $('start').textContent = T('start'); $('title').querySelector('.keys').textContent = T('keys');
  $('again').textContent = T('again'); $('menu').textContent = T('menu'); $('lang').textContent = lang === 'pl' ? 'EN' : 'PL'; $('sunlabel').textContent = T('rain'); hud(true);
}

// ------------------------------------------------------------------ input
function setSniff(on) { if (G.mode !== 'play') return; G.sniffOn = on; $('bJump').classList.toggle('down', on); if (on && audio.on) { audio.burst(2400, 2, 0.08, 0.07); audio.burst(2700, 2, 0.08, 0.07, 'bandpass', 0.16); } if (!on) hint('h_run'); }
function bark() {
  if (G.mode !== 'play' || G.barkCd > 0) return; G.barkCd = 1.2; audio.bark(); dog.bark(); ring(P.x, P.z, 0xffffff);
  if ((Fx.state === 'stalk' || Fx.state === 'crouch') && Math.hypot(Fx.x - P.x, Fx.z - P.z) < 12) { Fx.state = 'land'; Fx.t = 1; Fx.n++; hint('h_foxBark'); if (audio.on) audio.yip(2.2); }
  if (Bo.state === 'warn' || Bo.state === 'charge') { Bo.state = 'flee'; Bo.t = 2.6; pick(T('woof')); hint('h_boarRun', false); if (audio.on) audio.yelp(); }
  const d = Math.hypot(STAS.x - P.x, STAS.z - P.z);
  if (d < 55) setTimeout(() => { if (G.mode !== 'play') return; const v = clamp(1.4 - d / 45, 0.25, 1) * 0.16; audio.tone(587, 0.2, 'triangle', v, 1, 0); audio.tone(440, 0.34, 'triangle', v, 0.94, 0.22); ring(STAS.x, STAS.z, 0x7ac0ff); pick(T('stas')); hint('h_call'); }, 700);
}
window.addEventListener('keydown', (e) => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'Space') { if (G.mode === 'title') startGame(); else setSniff(!G.sniffOn); e.preventDefault(); }
  if (e.code === 'KeyH') bark();
  if (e.code === 'Enter' && G.mode === 'title') startGame();
  if (e.code === 'KeyM' && audio.on) audio.toggleMusic();
  if (e.code === 'KeyP') document.body.classList.toggle('clean');
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
{
  const zone = $('joyZone'), base = $('joy'), knob = $('joyKnob'), R = 50, NP = { passive: false }; let id = null, ox = 0, oy = 0;
  const each = (e, fn) => { e.preventDefault(); for (const t of e.changedTouches) fn(t); };
  const set = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > R ? R / l : 1, m = Math.min(1, l / R); dx *= k; dy *= k; knob.style.transform = `translate(${dx}px, ${dy}px)`; touch.x = m < 0.15 ? 0 : dx / R; touch.y = m < 0.15 ? 0 : -dy / R; };
  zone.addEventListener('touchstart', (e) => each(e, (t) => { if (id !== null) return; id = t.identifier; const r = zone.getBoundingClientRect(); ox = t.clientX; oy = t.clientY; base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('act'); set(0, 0); }), NP);
  zone.addEventListener('touchmove', (e) => each(e, (t) => { if (t.identifier === id) set(t.clientX - ox, t.clientY - oy); }), NP);
  const end = (e) => each(e, (t) => { if (t.identifier !== id) return; id = null; base.classList.remove('act'); base.style.left = base.style.top = ''; set(0, 0); });
  zone.addEventListener('touchend', end, NP); zone.addEventListener('touchcancel', end, NP);
  $('bBark').addEventListener('touchstart', (e) => { e.preventDefault(); bark(); }, NP);
  $('bJump').addEventListener('touchstart', (e) => { e.preventDefault(); setSniff(!G.sniffOn); }, NP);
  $('bMusic').addEventListener('touchstart', (e) => { e.preventDefault(); if (audio.on) $('bMusic').classList.toggle('off', !audio.toggleMusic()); }, NP);
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, (e) => e.preventDefault());
  let drag = null;                                             // dragging across the picture turns the camera
  canvas.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX }; });
  window.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; G.camYaw -= (e.clientX - drag.x) * 0.006; drag.x = e.clientX; G.camHold = 2; });
  for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
}

// ------------------------------------------------------------------ game flow
const Mi = { x: 0, z: 0, state: 'wait', tx: 0, tz: 0, aim: null, sp: 0 }, Bo = { x: 0, z: 0, yaw: 0, state: 'idle', t: 0, cd: 0 }, Fx = { x: 0, z: 0, y: 0, yaw: 0, state: 'prowl', t: 0, n: 0, wp: 1, dir: 1, ang: 0, cd: 0, sx: 0, sz: 0, tx: 0, tz: 0 };
function reset() {
  Object.assign(G, { t: 0, time: 0, sniff: 0, sniffOn: false, found: 0, stun: 0, barkCd: 0, boost: 0, camYaw: Math.PI, camHold: 0, zone: -1, endT: 0, strength: 0, hadT: 0, knT: 0, hop: 0, hopV: 0, party: 0, rained: false }); G.hints.clear();
  Object.assign(P, { x: START.x, z: START.z, yaw: Math.PI, speed: 0 }); P.y = H(P.x, P.z);
  for (const it of ITEMS) { it.found = false; it.m.position.y = it.y; }
  Object.assign(Mi, { x: STUMP.x, z: STUMP.z, state: 'wait', aim: null, sp: 0 }); Object.assign(Bo, { x: WALLOW.x, z: WALLOW.z, yaw: 1, state: 'idle', t: 0, cd: 0 }); Object.assign(Fx, { x: PROWL[0][0], z: PROWL[0][1], y: 0, yaw: -1.2, state: 'prowl', t: 0, n: 0, wp: 1, cd: 0 }); P.vx = P.vz = 0; P.wet = false; for (const r of uRip.value) r.z = -99;
  resetLife(); fox.visible = true; sausage.visible = true; beam.visible = false; $('bJump').classList.remove('down'); camera.position.set(P.x + 2.2, P.y + 1.3, P.z - 5.2);
}
const HUD = ['nTop', 'nAlert', 'sun'];
function startGame() {
  if (G.mode !== 'title') return;
  audio.start(); G.mode = 'play'; $('title').classList.add('hidden'); for (const id of HUD) $(id).style.opacity = 1;
  setTimeout(() => { if (G.mode !== 'play') return; G.sniffOn = true; $('bJump').classList.add('down'); hint('h_start'); }, 1100); audio.bark(); dog.bark();
}
function toTitle() { reset(); G.mode = 'title'; $('end').classList.add('hidden'); $('title').classList.remove('hidden'); for (const id of [...HUD, 'nCat']) $(id).style.opacity = 0; }
function finish(win) {
  const left = Math.max(0, TIME - G.time), mm = Math.floor(left / 60), ss = String(Math.floor(left % 60)).padStart(2, '0'), n = 1 + (G.found === 3 ? 1 : 0) + (left > 120 ? 1 : 0), stars = '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
  if (win) record(9, n, left, `${mm}:${ss}`);
  $('endTitle').textContent = T(win ? 'winT' : 'loseT'); $('endText').textContent = win ? T('winX', `${mm}:${ss}`, G.found, stars) : T('loseX');
  $('end').classList.remove('hidden'); $('menu').style.display = ''; for (const id of [...HUD, 'hint', 'pick', 'nCat']) $(id).style.opacity = 0;
}

const tmpV = new THREE.Vector3(), look = new THREE.Vector3(), SUN = new THREE.Vector3(0.45, 0.62, 0.4).normalize(), wind = { x: 1, z: 0 };
let stepAcc = 0, sniffAcc = 0;
function step(dt) {
  G.t += dt; const play = G.mode === 'play', win = G.mode === 'win'; RU.uTime.value = G.t;
  { const a = 0.6 + Math.sin(G.t * 0.05) * 0.9 + Math.sin(G.t * 0.17) * 0.25; wind.x = Math.cos(a); wind.z = Math.sin(a); }                 // the wind swings slowly round
  // ---- Łatka
  let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + touch.x + input.x, iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touch.y + input.y;
  const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  const turn = (keys.KeyQ ? 1 : 0) - (keys.KeyE ? 1 : 0); if (turn) { G.camYaw += turn * dt * 1.9; G.camHold = 1.5; }
  const fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw), mx = fx * iy - fz * ix + input.wx, mz = fz * iy + fx * ix + input.wz, ml = Math.hypot(mx, mz);
  G.stun = Math.max(0, G.stun - dt); G.barkCd = Math.max(0, G.barkCd - dt); G.boost = Math.max(0, G.boost - (play ? dt : 0)); G.camHold = Math.max(0, G.camHold - dt);
  G.sniff += ((G.sniffOn && play ? 1 : 0) - G.sniff) * Math.min(1, dt * 5);
  const px0 = P.x, pz0 = P.z;
  if (G.knT > 0) { G.knT -= dt; const kx = G.knX * dt, kz = G.knZ * dt; if (!blocked(P.x + kx, P.z)) P.x += kx; if (!blocked(P.x, P.z + kz)) P.z += kz; }
  const wet = ground(P.x, P.z) < WATER_Y - 0.05; let sp = 0;
  if (play && G.stun <= 0 && ml > 0.05) {
    sp = (G.sniffOn && G.boost <= 0 ? 2.9 : 6.4) * Math.min(1, ml) * (wet ? 0.55 : 1); const dx = mx / ml * sp * dt, dz = mz / ml * sp * dt;
    if (!blocked(P.x + dx, P.z)) P.x += dx; if (!blocked(P.x, P.z + dz)) P.z += dz; P.x = clamp(P.x, -93, 93); P.z = Math.max(P.z, -99);
    P.yaw += angDiff(Math.atan2(mx, mz), P.yaw) * Math.min(1, dt * 10);
    if (G.camHold <= 0) { const d = angDiff(P.yaw, G.camYaw); if (Math.abs(d) < 2.3) G.camYaw += d * Math.min(1, dt * 1.3); }
  }
  P.speed += (sp - P.speed) * Math.min(1, dt * 10); P.y = Math.max(ground(P.x, P.z), WATER_Y - 0.42); if (dt > 0) { P.vx = (P.x - px0) / dt; P.vz = (P.z - pz0) / dt; } if (play && Math.hypot(P.x - 2.4, P.z - 17) < 4.5) hint('h_water');
  if (wet !== P.wet) { P.wet = wet; if (wet && play) { ripple(P.x, P.z, 2.4); ripT = 0.3; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, r = 0.2 + Math.random() * 0.3; pAlpha.spawn(P.x + Math.cos(a) * r, WATER_Y + 0.05, P.z + Math.sin(a) * r, Math.cos(a) * (1 + Math.random() * 1.6), 2 + Math.random() * 2.2, Math.sin(a) * (1 + Math.random() * 1.6), 0.6, 0.07, 0.16, 0.8, 0.9, 0.97, 0.75, 9, 0.4); } if (audio.on) audio.splash(0.3); } }
  if (wet) { ripT -= dt * (P.speed > 1 ? 1 : 0.22); if (ripT <= 0) { ripT = 0.33; ripple(P.x + Math.sin(P.yaw) * 0.35, P.z + Math.cos(P.yaw) * 0.35, P.speed > 1 ? 1.1 : 0.45); } }
  if (wet && play) { hint('h_water'); if (P.speed > 1 && Math.random() < dt * 26) pAlpha.spawn(P.x + (Math.random() - 0.5) * 0.5, WATER_Y + 0.05, P.z + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.5 - P.vx * 0.15, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5 - P.vz * 0.15, 0.5, 0.08, 0.2, 0.75, 0.85, 0.95, 0.7, 8, 0.5); if (P.speed > 1 && audio.on && Math.random() < dt * 3) audio.splash(0.12); }
  if (win) { P.yaw += angDiff(Math.atan2(STAS.x - P.x, STAS.z - P.z), P.yaw) * Math.min(1, dt * 5); G.hopV -= 16 * dt; G.hop = Math.max(0, G.hop + G.hopV * dt); G.party -= dt; if (G.endT < 5 && G.party <= 0) { G.party = 0.8; G.hopV = 4.2; G.hop = 0.01; audio.bark(0.95 + Math.random() * 0.2); dog.bark(); burst(P.x + (Math.random() - 0.5) * 5, P.y + 2.4 + Math.random(), P.z + (Math.random() - 0.5) * 5, [[5, 3.5, 1], [1.2, 3, 5], [5, 1.2, 1.6]][(Math.random() * 3) | 0], 40); } }
  dog.root.position.set(P.x, P.y + (win ? G.hop : 0), P.z); dog.root.rotation.y = P.yaw; dog.root.rotation.z = G.stun > 0 ? Math.sin(G.t * 40) * 0.12 : 0;
  dog.animate(dt, { speed: P.speed, grounded: !(win && G.hop > 0), vy: G.hopV, sit: G.mode === 'title' ? 1 : 0, happy: win ? 1 : 0.25, pant: !play, lookX: G.sniff * (0.55 + Math.sin(G.t * 11) * 0.06) });
  stepLife(dt, play, wet, sm(TIME - 70, TIME, G.time) * (G.mode === 'title' ? 0 : 1));
  mirror.visible = !mirror.userData.off && Math.abs(P.z - sZ(P.x)) < 9; if (mirror.visible) { dog.root.updateMatrixWorld(true); mirror.userData.sync(); }

  // ---- the nose: which smells are near, how strong Staś's is, and the haze itself
  nearT -= dt; if (nearT <= 0) { nearT = 0.2; near.length = 0; const cx = Math.floor((P.x + 160) / 8), cz = Math.floor((P.z + 160) / 8); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const l = grid.get((cx + i) * 64 + cz + j); if (l) for (const s of l) near.push(s); } }
  const fade = 1 - 0.55 * sm(TIME - 70, TIME, G.time), range = (G.boost > 0 ? 25 : 17) * (0.75 + 0.25 * fade); let best = 99, other = null, torn = false;
  for (const s of near) { const d = Math.hypot(s.x - P.x, s.z - P.z); if (s.kind === 'stas') { const e = s.gap ? d + 4.5 : d; if (e < best) { best = e; torn = s.gap; } } else if (d < 4.5) other = s.kind; }
  G.strength = play ? (1 - sm(1.5, 10, best)) * fade : 0;
  if (play && G.sniff > 0.6) {
    if (torn && best < 7) hint('h_gap');
    if (other) hint('h_' + other); if (Math.hypot(P.x - CROSS.x, P.z - CROSS.z) < 7) hint('h_cross');
  }
  if (G.sniff > 0.3 && near.length) {
    const open = 1 - forest(P.x, P.z), ws = 0.35 + open * 1.1; emit += dt * near.length * 2.2;
    while (emit > 1) { emit--; const s = near[(Math.random() * near.length) | 0], d = Math.hypot(s.x - P.x, s.z - P.z), vis = (1 - sm(range * 0.55, range, d)) * G.sniff * fade; if (vis < 0.03) continue;
      const k = 0.5 + Math.random() * 0.8, b = 0.55 + 0.45 * s.f; if (s.gap && Math.random() < 0.45) continue; const big = s.gap ? 1.7 : s.kind === 'saus' ? 1.2 : 1, jit = s.gap ? 6 : 0.5; pAdd.spawn(s.x + (Math.random() - 0.5) * jit, s.y + 0.1 + Math.random() * 0.3, s.z + (Math.random() - 0.5) * jit, wind.x * ws * k, 0.25 + Math.random() * 0.3, wind.z * ws * k, 1.6 + Math.random() * 1.2, 0.16 * big, (0.55 + s.f * 0.35) * big, s.c[0] * b, s.c[1] * b, s.c[2] * b, 0.4 * big * vis * (0.25 + 0.75 * s.f * s.f), 0, 0.15); }
  }
  // ---- the things Staś lost
  for (const it of ITEMS) {
    const d = Math.hypot(it.x - P.x, it.z - P.z);
    if (!it.found && G.sniff > 0.3 && d < range && Math.random() < dt * 30) pAdd.spawn(it.x + (Math.random() - 0.5) * 0.8, it.y + Math.random() * 0.4, it.z + (Math.random() - 0.5) * 0.8, 0, 0.9, 0, 1.2, 0.4, 0.1, 0.2, 0.8, 2.0, 0.7 * G.sniff, 0, 0);
    if (play && !it.found && d < 1.7) { it.found = true; G.found++; pick(T('items')[it.id]); hint('next', false); buzz(40); burst(it.x, it.y + 0.5, it.z, [1, 2.4, 5]); ring(it.x, it.z, 0x7ac0ff); if (audio.on) { audio.chime(G.found); audio.pickup('bone'); } if (Mi.aim === it) beam.visible = false; }
    it.m.position.y = it.y + (it.found ? 0 : Math.abs(Math.sin(G.t * 2.2)) * 0.06);
  }
  // ---- the picnic sausage, the fox, the boar
  if (play && sausage.visible && Math.hypot(PICNIC.x - P.x, PICNIC.z - P.z) < 1.8) { sausage.visible = false; G.boost = 60; pick(T('yum')); hint('h_eat', false); buzz(40); burst(PICNIC.x, P.y + 0.6, PICNIC.z, [5, 1.4, 0.4]); if (audio.on) audio.pickup('bone'); }
  // The fox prowls along its own trail. When Łatka comes near it circles her, crouches and pounces at where she is heading:
  // a sidestep spoils the pounce and a bark frightens it; after three tries (or one nip) it trots home, looking back.
  { const u = fox.userData, dx = P.x - Fx.x, dz = P.z - Fx.z, d = Math.hypot(dx, dz) || 1; let v = 0, face = null, crouch = 0, pitch = 0; Fx.y = 0;
    const go = (tx, tz, sp) => { const ex = tx - Fx.x, ez = tz - Fx.z, l = Math.hypot(ex, ez); if (l > 0.05) { const s = Math.min(l, sp * dt); Fx.x += ex / l * s; Fx.z += ez / l * s; v = sp; face = Math.atan2(ex, ez); } return l; };
    if (Fx.state === 'prowl') { const w = PROWL[Fx.wp]; if (go(w[0], w[1], 1.7) < 0.6) Fx.wp = (Fx.wp + 1) % PROWL.length; if (play && d < 14) { Fx.state = 'stalk'; Fx.t = 2.4; Fx.n = 0; Fx.dir = Math.random() < 0.5 ? 1 : -1; Fx.ang = Math.atan2(-dx, -dz); hint('h_foxStalk'); buzz(40); if (audio.on) audio.yip(1.2); } }
    else if (Fx.state === 'stalk') { Fx.ang += Fx.dir * dt * 0.8; go(P.x + Math.sin(Fx.ang) * 6, P.z + Math.cos(Fx.ang) * 6, 5.6); crouch = 0.35; Fx.t -= dt; if (!play || d > 24) { Fx.state = 'home'; Fx.t = 3; } else if (Fx.t <= 0 && d < 9) { Fx.state = 'crouch'; Fx.t = 0.8; if (audio.on) audio.yip(1.5); } }
    else if (Fx.state === 'crouch') { face = Math.atan2(dx, dz); crouch = 1; Fx.t -= dt; if (Fx.t <= 0) { Fx.state = 'leap'; Fx.t = 0; Fx.sx = Fx.x; Fx.sz = Fx.z; Fx.tx = P.x + P.vx * 0.4; Fx.tz = P.z + P.vz * 0.4; if (audio.on) audio.whoosh(); } }
    else if (Fx.state === 'leap') { Fx.t = Math.min(1, Fx.t + dt / 0.7); Fx.x = lerp(Fx.sx, Fx.tx, Fx.t); Fx.z = lerp(Fx.sz, Fx.tz, Fx.t); Fx.y = Math.sin(Fx.t * Math.PI) * 1.15; pitch = -Math.cos(Fx.t * Math.PI) * 0.75; face = Math.atan2(Fx.tx - Fx.sx, Fx.tz - Fx.sz); v = 3;
      if (Fx.t >= 1) { Fx.n++; const e = Math.hypot(P.x - Fx.x, P.z - Fx.z) || 1; for (let i = 0; i < 8; i++) pAlpha.spawn(Fx.x + (Math.random() - 0.5) * 0.6, H(Fx.x, Fx.z) + 0.1, Fx.z + (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 2, 0.6 + Math.random(), (Math.random() - 0.5) * 2, 0.7, 0.2, 0.6, 0.5, 0.42, 0.3, 0.35, 1, 1.5);
        if (play && e < 1.05) { Fx.state = 'home'; Fx.t = 3; G.time += 8; G.stun = 0.6; G.knX = (P.x - Fx.x) / e * 5; G.knZ = (P.z - Fx.z) / e * 5; G.knT = 0.3; pick(T('foxHit')); hint('h_foxGone', false); buzz([80, 40, 80]); $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 300); if (audio.on) audio.yelp(); }
        else { Fx.state = 'land'; Fx.t = 0.9; if (play && e < 5) pick(T('foxMiss')); } } }
    else if (Fx.state === 'land') { crouch = 0.6; Fx.t -= dt; if (Fx.t <= 0) { if (Fx.n >= 3 || !play) { Fx.state = 'home'; Fx.t = 3; if (play) hint('h_foxGone', false); } else { Fx.state = 'stalk'; Fx.t = 1.7; Fx.dir = -Fx.dir; Fx.ang = Math.atan2(-dx, -dz); } } }
    else if (Fx.state === 'home') { Fx.t -= dt; if (Fx.t <= 0) Fx.t = 3; if (Fx.t < 0.9 && d < 30) face = Math.atan2(dx, dz); else if (go(DEN.x, DEN.z + 0.6, 5.2) < 0.5) { Fx.state = 'in'; Fx.cd = 40; fox.visible = false; } }
    else { Fx.cd -= dt; if (Fx.cd <= 0 && play && Math.hypot(P.x - DEN.x, P.z - DEN.z) > 30) { Fx.state = 'prowl'; Fx.wp = 0; fox.visible = true; } }
    if (face !== null) Fx.yaw += angDiff(face, Fx.yaw) * Math.min(1, dt * 9); const k = Math.min(1, dt * 10), air = Fx.state === 'leap', b = u.body;
    fox.position.set(Fx.x, H(Fx.x, Fx.z) + Fx.y, Fx.z); fox.rotation.y = Fx.yaw; b.position.y += (-0.055 * crouch - b.position.y) * k; b.rotation.x += (pitch - b.rotation.x) * k; b.rotation.y = Fx.state === 'crouch' ? Math.sin(G.t * 24) * 0.07 : Fx.state === 'land' ? Math.sin(G.t * 30) * 0.1 * Math.min(1, Fx.t * 2) : 0;
    if (air) u.legs.forEach((l, i) => { l.rotation.x += ((i < 2 ? -1.1 : 1.1) - l.rotation.x) * k; }); else if (v) gait(u, dt, v, 0.75, 2.4); else u.legs.forEach((l, i) => { l.rotation.x += ((i < 2 ? -0.6 : 0.6) * crouch - l.rotation.x) * k; });
    u.head.rotation.y += (clamp(angDiff(Math.atan2(dx, dz), Fx.yaw), -1.3, 1.3) * (d < 30 && !air ? 1 : 0) - u.head.rotation.y) * k; u.head.rotation.x = crouch * 0.3 - pitch * 0.5; u.tail.rotation.y = Math.sin(G.t * (crouch === 1 ? 9 : 3)) * (air ? 0.05 : 0.35); u.tail.rotation.x = air ? 0 : -0.3 + crouch * 0.35; }


  { const dx = P.x - Bo.x, dz = P.z - Bo.z, d = Math.hypot(dx, dz) || 1; Bo.cd = Math.max(0, Bo.cd - dt); let v = 0, tx = dx, tz = dz;
    if (Bo.state === 'idle') { Bo.yaw += Math.sin(G.t * 0.7) * dt * 0.3; if (play && d < 11 && Bo.cd <= 0) { Bo.state = 'warn'; Bo.t = 1.1; hint('h_boarWarn', false); buzz(80); if (audio.on) { audio.tone(95, 0.5, 'sawtooth', 0.22, 0.8); audio.tone(120, 0.3, 'sawtooth', 0.16, 0.7, 0.4); } } tx = 0; }
    else if (Bo.state === 'warn') { Bo.t -= dt; if (Bo.t <= 0) { Bo.state = 'charge'; Bo.t = 4; } }
    else if (Bo.state === 'charge') { v = 7.6; Bo.t -= dt; if (Bo.t <= 0 || !play) Bo.state = 'back';
      if (play && d < 1.15) { Bo.state = 'back'; Bo.cd = 8; G.stun = 1; G.knX = dx / d * 7; G.knZ = dz / d * 7; G.knT = 0.45; G.time += 15; pick(T('boarHit')); buzz([120, 60, 120]); $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 300); if (audio.on) audio.yelp(); } }
    else if (Bo.state === 'flee') { v = 9; tx = -dx; tz = -dz; Bo.t -= dt; if (Bo.t <= 0) { Bo.state = 'back'; Bo.cd = 14; } }
    else { tx = WALLOW.x - Bo.x; tz = WALLOW.z - Bo.z; v = 4; if (Math.hypot(tx, tz) < 0.5) { Bo.state = 'idle'; v = 0; Bo.cd = Math.max(Bo.cd, 5); } }
    if (tx || tz) { const l = Math.hypot(tx, tz) || 1; Bo.yaw += angDiff(Math.atan2(tx, tz), Bo.yaw) * Math.min(1, dt * 6); Bo.x += tx / l * v * dt; Bo.z += tz / l * v * dt; }
    boar.position.set(Bo.x, H(Bo.x, Bo.z), Bo.z); boar.rotation.y = Bo.yaw; boar.rotation.x = 0;
    const u = boar.userData, s = Bo.state; gait(u, dt, v, 0.7, 1.45); if (!v) for (const l of u.legs) l.rotation.x *= 1 - Math.min(1, dt * 8);
    if (s === 'warn') { u.legs[0].rotation.x = -0.45 + Math.sin(G.t * 15) * 0.45; if (Math.random() < dt * 30) pAlpha.spawn(Bo.x + Math.sin(Bo.yaw) * 0.4, H(Bo.x, Bo.z) + 0.1, Bo.z + Math.cos(Bo.yaw) * 0.4, -Math.sin(Bo.yaw) * 2 + (Math.random() - 0.5), 0.8 + Math.random(), -Math.cos(Bo.yaw) * 2 + (Math.random() - 0.5), 0.8, 0.2, 0.7, 0.42, 0.34, 0.24, 0.4, 1.5, 1.5); }
    if ((s === 'charge' || s === 'flee') && Math.random() < dt * 24) pAlpha.spawn(Bo.x + (Math.random() - 0.5) * 0.5, H(Bo.x, Bo.z) + 0.1, Bo.z + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5), 0.5 + Math.random() * 0.6, (Math.random() - 0.5), 0.9, 0.25, 0.9, 0.42, 0.34, 0.24, 0.3, 0.5, 1.5);
    const hx = s === 'charge' ? 0.32 : s === 'warn' ? 0.12 : s === 'idle' ? 0.4 + Math.sin(G.t * 1.3) * 0.14 : -0.1; u.head.rotation.x += (hx - u.head.rotation.x) * Math.min(1, dt * 6); u.head.rotation.y = s === 'warn' ? Math.sin(G.t * 26) * 0.1 : s === 'idle' ? Math.sin(G.t * 0.9) * 0.25 : 0; u.tail.rotation.z = Math.sin(G.t * 9) * 0.5; u.body.position.y = v ? Math.abs(Math.sin(u.ph)) * 0.04 : 0; }
  // ---- Mila: waits on her stump; once Łatka reaches her she runs to the next thing Staś lost and sits there under a purple light
  { let ty = H(Mi.x, Mi.z);
    if (Mi.state === 'wait') { ty += 0.57; if (play && Math.hypot(Mi.x - P.x, Mi.z - P.z) < 2.8) { Mi.state = 'run'; Mi.aim = ITEMS[2].found ? null : ITEMS[2]; const a = Mi.aim || STAS; Mi.tx = a.x + 0.9; Mi.tz = a.z + 0.9; hint('h_milaGo', false); buzz(40); if (audio.on) audio.meow(1.1); beam.visible = true; } cat.root.rotation.y += angDiff(Math.atan2(P.x - Mi.x, P.z - Mi.z), cat.root.rotation.y) * Math.min(1, dt * 3); }
    else if (Mi.state === 'run') { const dx = Mi.tx - Mi.x, dz = Mi.tz - Mi.z, d = Math.hypot(dx, dz); if (d < 0.4) { Mi.state = 'there'; Mi.sp = 0; if (audio.on && Math.hypot(Mi.x - P.x, Mi.z - P.z) < 40) audio.meow(1); } else { Mi.sp = 9.5; Mi.x += dx / d * Mi.sp * dt; Mi.z += dz / d * Mi.sp * dt; cat.root.rotation.y = Math.atan2(dx, dz); } }
    else cat.root.rotation.y += angDiff(Math.atan2(P.x - Mi.x, P.z - Mi.z), cat.root.rotation.y) * Math.min(1, dt * 3);
    cat.root.position.set(Mi.x, Math.max(ty, WATER_Y), Mi.z); cat.animate(dt, { speed: Mi.state === 'run' ? Mi.sp : 0, grounded: true, sit: Mi.state === 'run' ? 0 : 1 });
    if (beam.visible) { beam.position.set(Mi.x, ty, Mi.z); beam.material.uniforms.uStrength.value = 2.6 + Math.sin(G.t * 3) * 0.6; }
    camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); tmpV.set(Mi.x, ty + 0.6, Mi.z).project(camera); const off = beam.visible && play && (Math.abs(tmpV.x) > 0.93 || Math.abs(tmpV.y) > 0.9 || tmpV.z > 1), el = $('nCat');
    if (off !== shown.catOn) { shown.catOn = off; el.style.opacity = off ? 1 : 0; }
    if (off) { const k = 0.86 / Math.max(Math.abs(tmpV.x), Math.abs(tmpV.y), 1e-3), bx = (tmpV.z > 1 ? -tmpV.x : tmpV.x) * k, by = (tmpV.z > 1 ? -tmpV.y : tmpV.y) * k; el.style.left = (50 + bx * 50) + '%'; el.style.top = (50 - by * 50) + '%'; } }
  // ---- Staś under the hunting tower
  { const d = Math.hypot(STAS.x - P.x, STAS.z - P.z), u = stas.userData, wave = win ? 1 : d < 16 ? 1 : 0;
    if (d < 30) stas.rotation.y += angDiff(Math.atan2(P.x - STAS.x, P.z - STAS.z), stas.rotation.y) * Math.min(1, dt * 4);
    u.arms.forEach((a, i) => { const sx = i ? 1 : -1, t = wave ? sx * (2.5 + Math.sin(G.t * 9 + i) * 0.35) : sx * 0.18; a.rotation.z += (t - a.rotation.z) * Math.min(1, dt * 7); });
    u.eyes.scale.y = Math.abs(G.t) % 3.7 < 0.12 ? 0.12 : 1; u.head.rotation.z = Math.sin(G.t * 2.1) * (wave ? 0.09 : 0.03); u.head.rotation.x = d < 6 ? 0.25 : 0; stas.position.y = H(STAS.x, STAS.z) + (win ? Math.abs(Math.sin(G.endT * 6)) * 0.14 : 0);
    if (play && d < 2.3) { G.mode = 'win'; G.endT = 0; G.party = 0; G.sniffOn = false; pick(T('stas')); pickT = 3; for (const id of [...HUD, 'hint', 'nCat']) $(id).style.opacity = 0; buzz([60, 40, 60, 40, 120]); if (audio.on) audio.fanfare(); } }

  // ---- the weather closes in; at the end of the time it rains
  if (play) { G.time += dt; if (G.time > TIME - 70 && !G.rained) { G.rained = true; hint('h_rain', false); } if (G.time >= TIME) { G.mode = 'lose'; G.endT = 0; G.sniffOn = false; if (audio.on) audio.night(); } }
  const cl = sm(0.15, 1, G.time / TIME), deep = sm(-45, -85, P.z), fogD = lerp(0.0055, 0.014, cl) + deep * 0.008 + G.sniff * 0.004;
  scene.fog.density = fogD; fogUniforms.uFogDensity.value = fogD; scene.fog.color.setRGB(lerp(0.66, 0.4, cl), lerp(0.76, 0.43, cl), lerp(0.88, 0.47, cl)).multiplyScalar(1 - G.sniff * 0.62); fogUniforms.uFogColor.value.copy(scene.fog.color);
  sun.intensity = lerp(2.7, 0.35, cl); hemi.intensity = lerp(0.46, 0.5, cl); renderer.toneMappingExposure = lerp(1.05, 0.8, cl); scene.environmentIntensity = lerp(0.45, 0.3, cl); overcast.material.opacity = Math.max(cl * 0.96, G.sniff * 0.9); overcast.material.color.copy(scene.fog.color);
  uLit.value = (1 - cl) * (1 - G.sniff); uDog.value.set(P.x, P.y + 0.55, P.z); shafts.material.uniforms.uK.value = (1 - cl) * (1 - cl) * (1 - G.sniff); shafts.visible = shafts.material.uniforms.uK.value > 0.01; clouds.position.copy(camera.position); clouds.material.uniforms.uCover.value = lerp(0.36, 1, cl); clouds.material.uniforms.uDim.value = lerp(0.8, 0.42, cl) * (1 - G.sniff * 0.75);
  if (deep > 0.1 && Math.random() < dt * 7 * deep) { const x = P.x + (Math.random() - 0.5) * 44, z = P.z + (Math.random() - 0.5) * 44; pAlpha.spawn(x, H(x, z) + 0.5, z, wind.x * 0.3, 0.03, wind.z * 0.3, 8, 3.5, 7, 0.75, 0.8, 0.86, 0.09 * (1 - G.sniff), 0, 0); }       // mist drifting over the ground in the hollow
  const rain = sm(TIME - 70, TIME, G.time) * (G.mode === 'title' ? 0 : 1);
  if (rain > 0) { if (Math.random() < dt * rain * 5) { const x = P.x + (Math.random() - 0.5) * 18; ripple(x, sZ(x) + (Math.random() - 0.5) * 9, 0.5); } let n = rain * 900 * dt; while (n > Math.random()) { n--; pAlpha.spawn(camera.position.x + (Math.random() - 0.5) * 26 + fx * 9, camera.position.y + 5 + Math.random() * 4, camera.position.z + (Math.random() - 0.5) * 26 + fz * 9, wind.x * 2, -17, wind.z * 2, 0.55, 0.1, 0.07, 0.8, 0.86, 0.95, 0.75, 0, 0); } }
  if (Math.random() < dt * 3 && !rain) { const a = Math.random() * 6.28, d = 4 + Math.random() * 16; pAdd.spawn(P.x + Math.cos(a) * d, P.y + 0.6 + Math.random() * 2, P.z + Math.sin(a) * d, wind.x * 0.5, 0.1, wind.z * 0.5, 4, 0.06, 0.03, 1.2, 1.1, 0.7, 0.5 * (1 - G.sniff), 0, 0); }   // pollen and midges in the sun

  stepExtras(dt, play, cl, rain, win);

  // ---- rings, particles, camera, light
  for (const q of rings) if (q.t > 0) { q.t -= dt * 1.1; const e = 1 - q.t; q.m.scale.setScalar(0.3 + e * 3.4); q.m.material.opacity = Math.max(0, q.t) * 0.8; if (q.t <= 0) q.m.visible = false; }
  pAdd.update(dt); pAlpha.update(dt); nose.uniforms.uSniff.value = G.sniff; printU.uTime.value = G.t; printU.uSniff.value = G.sniff * fade; printU.uPos.value.set(P.x, P.y, P.z); printU.uRange.value = range;
  for (const q of marks) { const d = Math.hypot(q.x - P.x, q.z - P.z), o = d < range ? G.sniff * fade * (1 - sm(range * 0.6, range, d)) * sm(1.2, 3, d) * sm(3.5, 6.5, Math.hypot(q.x - camera.position.x, q.z - camera.position.z)) : 0; q.m.visible = o > 0.02; if (q.m.visible) { q.m.material.opacity = o; q.m.position.set(q.x, q.y + Math.sin(G.t * 1.6 + q.ph) * 0.1, q.z); } }
  if (G.mode === 'title') { tmpV.set(P.x + 2.2, P.y + 1.3, P.z - 5.2); look.set(P.x - 0.7, P.y + 0.85, P.z); }
  else if (win) { const a = Math.sin(G.endT * 0.45) * 0.7, cx = (P.x + STAS.x) / 2, cz = (P.z + STAS.z) / 2; tmpV.set(cx + Math.sin(a) * 4.6, P.y + 1.7, cz + Math.cos(a) * 4.6); look.lerp(new THREE.Vector3(cx, P.y + 0.9, cz), Math.min(1, dt * 4)); }
  else { const tall = camera.aspect < 1 ? 1.5 : 0, D = lerp(7 + tall, 5.4 + tall, G.sniff), ht = lerp(3 + tall * 0.8, 2.5 + tall * 0.8, G.sniff); tmpV.set(P.x - fx * D, P.y + ht, P.z - fz * D); look.lerp(new THREE.Vector3(P.x + fx * 1.5, P.y + 0.7, P.z + fz * 1.5), Math.min(1, dt * 8)); }
  const clearOf = (v) => { for (const c of circles) { const rad = c.cam || c.r + 0.8, dx = v.x - c.x, dz = v.z - c.z, d2 = dx * dx + dz * dz; if (d2 < rad * rad && d2 > 1e-6) { const d = Math.sqrt(d2), k = (rad - d) / d; v.x += dx * k; v.z += dz * k; } } };      // the camera goes round trunks, boughs and boulders, never through them
  clearOf(tmpV); tmpV.y = Math.max(tmpV.y, H(tmpV.x, tmpV.z) + 0.8, WATER_Y + 0.8); camera.position.lerp(tmpV, Math.min(1, dt * (G.mode === 'title' ? 2 : 6))); clearOf(camera.position); camera.lookAt(look);
  sun.target.position.set(P.x, P.y, P.z); sun.position.copy(sun.target.position).addScaledVector(SUN, 70); sun.target.updateMatrixWorld(); overcast.position.copy(camera.position);
  // ---- place names, endings, HUD, sound
  if (play) { const z = P.z < -52 && P.x < 6 ? 2 : forest(P.x, P.z) > 0.8 ? 1 : P.z < 66 ? 0 : -1; if (z > G.zone) { G.zone = z; place(T('zoneK'), T('zones')[z]); } }
  if (win || G.mode === 'lose') { G.endT += dt; if (G.endT > (win ? 6.5 : 2.2) && $('end').classList.contains('hidden')) finish(win); }
  hud(); if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').style.opacity = 0; } if (pickT > 0) { pickT -= dt; if (pickT <= 0) $('pick').style.opacity = 0; }
  if (audio.on) {
    audio.update(dt, { tunnel: 0, night: cl * 0.45, win, lost: G.mode === 'lose', dFall: 1e4, dRiver: Math.abs(P.z - sZ(P.x)) * 2.5, dSock: 1e4, dFire: 1e4, onBridge: false, moving: P.speed > 1, stepRate: 0, lead: 'flute', sparse: G.sniffOn, vol: G.sniffOn ? 0.6 : 1 });
    if (P.speed > 1 && play && !wet) { stepAcc -= dt * (2 + P.speed); if (stepAcc <= 0) { stepAcc = 1; audio.step(false); } }
    if (G.sniffOn && play) { sniffAcc -= dt; if (sniffAcc <= 0) { sniffAcc = 0.85; audio.burst(2500, 2.5, 0.07, 0.035); audio.burst(2800, 2.5, 0.07, 0.035, 'bandpass', 0.15); } }
  }
  $('touch').classList.toggle('on', play);
}

// ------------------------------------------------------------------ reeds, dragonflies, wind, thunder, a rainbow
let flies = [], rainbow = null, boltT = 6, flashK = 0; const tmpC = new THREE.Color();
function buildExtras() {
  // ---- the plants of the stream bank, each built leaf by leaf: sweet flag, bulrush, common reed, soft rush, yellow iris,
  // marsh marigold on the wet ground, water lilies afloat. Everything leans with the gusts like the grass does.
  const R = rng(77), pos = [], col = [], tip = [], nor = [], lite = isTouch ? 0.55 : HQ ? 1 : 0.8;
  const vtx = (x, y, z, nx, ny, nz, c, t) => { pos.push(x, y, z); nor.push(nx, ny, nz); col.push(c[0], c[1], c[2]); tip.push(t); };
  const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // a ribbon leaf: rises h, leans `lean` and droops `droop` towards `ang`, keeps its width and then tapers to a point
  const blade = (bx, by, bz, ang, h, w, lean, droop, c0, c1, seg = 5, sway = 1, taper = 2.2) => { const dx = Math.cos(ang), dz = Math.sin(ang), wx = -dz, wz = dx; let P0 = null;
    for (let i = 0; i <= seg; i++) { const t = i / seg, o = (lean * t + droop * t * t) * h, y = by + h * (t - droop * 0.45 * t * t * t), hw = i === seg ? 0 : w * (1 - Math.pow(t, taper)) * (0.75 + 0.25 * Math.min(1, t * 4)), cx = bx + dx * o, cz = bz + dz * o;
      const sl = lean + 2 * droop * t, il = 1 / Math.hypot(1, sl), c = mixC(c0, c1, t), tp = sway * t * t * h * 0.8, row = [cx - wx * hw, y, cz - wz * hw, cx + wx * hw, y, cz + wz * hw, -dx * il, sl * il, -dz * il, c, tp];
      if (P0) { const a = P0, b = row; vtx(a[0], a[1], a[2], a[6], a[7], a[8], a[9], a[10]); vtx(a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10]); vtx(b[0], b[1], b[2], b[6], b[7], b[8], b[9], b[10]);
        if (i < seg) { vtx(a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10]); vtx(b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10]); vtx(b[0], b[1], b[2], b[6], b[7], b[8], b[9], b[10]); } }
      P0 = row; } };
  // a round stem or seed head between two points
  const tube = (x0, y0, z0, x1, y1, z1, r0, r1, c0, c1, t0, t1, n = 5) => { for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, c = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)];
    vtx(x0 + c[0] * r0, y0, z0 + c[1] * r0, c[0], 0.1, c[1], c0, t0); vtx(x0 + c[2] * r0, y0, z0 + c[3] * r0, c[2], 0.1, c[3], c0, t0); vtx(x1 + c[0] * r1, y1, z1 + c[1] * r1, c[0], 0.1, c[1], c1, t1);
    if (r1 > 0) { vtx(x0 + c[2] * r0, y0, z0 + c[3] * r0, c[2], 0.1, c[3], c0, t0); vtx(x1 + c[2] * r1, y1, z1 + c[3] * r1, c[2], 0.1, c[3], c1, t1); vtx(x1 + c[0] * r1, y1, z1 + c[1] * r1, c[0], 0.1, c[1], c1, t1); } } };
  // a flat round leaf or petal ring lying (or tilted) at a point; `cut` leaves the notch of a lily pad
  const disc = (x, y, z, r, c, cut = 0, tx = 0, tz = 0, t = 0, n = 9) => { const il = 1 / Math.hypot(1, tx, tz), a0 = R() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + cut + i / n * (6.283 - 2 * cut), b = a0 + cut + (i + 1) / n * (6.283 - 2 * cut), ca = Math.cos(a) * r, sa = Math.sin(a) * r, cb = Math.cos(b) * r, sb = Math.sin(b) * r;
    vtx(x, y, z, -tx * il, il, -tz * il, sh(c, 0.82), t); vtx(x + cb, y + cb * tx + sb * tz, z + sb, -tx * il, il, -tz * il, c, t); vtx(x + ca, y + ca * tx + sa * tz, z + sa, -tx * il, il, -tz * il, c, t); } };
  const sweetFlag = (x, y, z) => { const n = 8 + (R() * 7 | 0), k = 0.85 + R() * 0.3; for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.16, h = 0.65 + R() * 0.75; blade(x + Math.cos(a) * d, y, z + Math.sin(a) * d, a, h, 0.02 + R() * 0.012, 0.1 + R() * 0.22, R() * 0.12, sh([0.1, 0.26, 0.05], k), sh([0.42, 0.62, 0.14], k), 5, 1, 3.2); }
    if (R() < 0.5) { const a = R() * 6.283, hx = x + Math.cos(a) * 0.05, hz = z + Math.sin(a) * 0.05; tube(hx, y + 0.42, hz, hx + Math.cos(a) * 0.07, y + 0.52, hz + Math.sin(a) * 0.07, 0.012, 0.005, [0.5, 0.56, 0.16], [0.62, 0.6, 0.2], 0.2, 0.3, 5); } };
  const bulrush = (x, y, z) => { const n = 5 + (R() * 5 | 0), k = 0.85 + R() * 0.3; for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.2, h = 1.3 + R() * 0.8; blade(x + Math.cos(a) * d, y, z + Math.sin(a) * d, a, h, 0.013 + R() * 0.006, 0.05 + R() * 0.12, 0.1 + R() * 0.3, sh([0.1, 0.24, 0.1], k), sh([0.36, 0.52, 0.24], k), 6, 1, 4); }
    for (let j = 1 + (R() * 3 | 0); j > 0; j--) { const a = R() * 6.283, d = R() * 0.14, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, h = 1.25 + R() * 0.6, lx = (R() - 0.5) * 0.16, lz = (R() - 0.5) * 0.16, at = (t) => [bx + lx * t * t, y + h * t, bz + lz * t * t], p0 = at(0.72), p1 = at(0.86), p2 = at(0.88), p3 = at(1), sw = (t) => t * t * h * 0.8;
      tube(bx, y, bz, p0[0], p0[1], p0[2], 0.008, 0.006, [0.2, 0.34, 0.12], [0.36, 0.46, 0.18], 0, sw(0.72), 4); tube(p0[0], p0[1], p0[2], p0[0], p0[1] + 0.012, p0[2], 0.008, 0.026, [0.2, 0.1, 0.04], [0.24, 0.12, 0.05], sw(0.72), sw(0.73), 7);
      tube(p0[0], p0[1] + 0.012, p0[2], p1[0], p1[1], p1[2], 0.026, 0.026, [0.24, 0.12, 0.05], [0.3, 0.16, 0.07], sw(0.73), sw(0.86), 7); tube(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 0.026, 0.006, [0.3, 0.16, 0.07], [0.26, 0.15, 0.07], sw(0.86), sw(0.88), 7);
      tube(p2[0], p2[1], p2[2], p3[0], p3[1], p3[2], 0.005, 0, [0.5, 0.44, 0.24], [0.56, 0.5, 0.28], sw(0.88), sw(1), 4); } };
  const reed = (x, y, z) => { const n = Math.max(2, Math.round((4 + R() * 5) * lite)), wa = R() * 6.283; for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.3, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, h = 1.7 + R() * 0.9, lx = Math.cos(wa) * (0.12 + R() * 0.2), lz = Math.sin(wa) * (0.12 + R() * 0.2), k = 0.85 + R() * 0.3;
      const at = (t) => [bx + lx * t * t, y + h * t, bz + lz * t * t], sw = (t) => t * t * h * 0.8; let p = at(0); for (let s = 1; s <= 3; s++) { const q = at(s / 3 * 0.9); tube(p[0], p[1], p[2], q[0], q[1], q[2], 0.009 - s * 0.0015, 0.0075 - s * 0.0015, sh([0.3, 0.36, 0.14], k), sh([0.5, 0.52, 0.24], k), sw((s - 1) / 3 * 0.9), sw(s / 3 * 0.9), 4); p = q; }
      for (let l = 0; l < 6; l++) { const t = 0.24 + l * 0.11, q = at(t), la = wa + (l % 2 ? 1.9 : -1.9) + (R() - 0.5); blade(q[0], q[1], q[2], la, 0.3 + R() * 0.16, 0.014, 0.7, 0.9, sh([0.2, 0.36, 0.12], k), sh([0.46, 0.58, 0.22], k), 3, 0.5 + sw(t) * 2, 1.6); }
      const q = at(0.9); for (let l = 0; l < 6; l++) blade(q[0], q[1], q[2], wa + (R() - 0.5) * 1.5, 0.2 + R() * 0.14, 0.012 + R() * 0.008, 0.25, 0.9, [0.36, 0.24, 0.26], l % 2 ? [0.72, 0.62, 0.5] : [0.5, 0.36, 0.4], 3, 3.2, 1.2); } };
  const rush = (x, y, z) => { const n = Math.round((14 + R() * 10) * lite), k = 0.8 + R() * 0.4; for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.07, h = 0.35 + R() * 0.45; blade(x + Math.cos(a) * d, y, z + Math.sin(a) * d, a, h, 0.006, 0.12 + R() * 0.5, R() * 0.25, sh([0.06, 0.2, 0.07], k), sh([0.2, 0.4, 0.14], k), 2, 1, 1.2);
      if (j % 4 === 0) { const o = (0.12 + 0.3) * h * 0.55; disc(x + Math.cos(a) * (d + o * 0.6), y + h * 0.72, z + Math.sin(a) * (d + o * 0.6), 0.016, [0.34, 0.2, 0.08], 0, 0.6, 0.4, 0.3 * h, 5); } } };
  const iris = (x, y, z) => { const n = 5 + (R() * 4 | 0); for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.1; blade(x + Math.cos(a) * d, y, z + Math.sin(a) * d, a, 0.55 + R() * 0.45, 0.022, 0.12 + R() * 0.2, R() * 0.2, [0.1, 0.27, 0.11], [0.34, 0.56, 0.26], 5, 1, 3.2); }
    for (let j = 1 + (R() * 2 | 0); j > 0; j--) { const bx = x + (R() - 0.5) * 0.12, bz = z + (R() - 0.5) * 0.12, h = 0.7 + R() * 0.3, t = h * h * 0.8, ye = [0.95, 0.74, 0.06], yd = [0.8, 0.5, 0.03]; tube(bx, y, bz, bx, y + h, bz, 0.007, 0.005, [0.14, 0.32, 0.1], [0.3, 0.5, 0.16], 0, t, 4);
      for (let p = 0; p < 3; p++) { const a = p * 2.094 + R(); blade(bx, y + h, bz, a, 0.1, 0.03, 1.1, 1.6, yd, ye, 3, 0, 1.5); for (let e = tip.length - 15; e < tip.length; e++) tip[e] = t; blade(bx, y + h, bz, a + 1.047, 0.085, 0.014, 0.25, 0.2, ye, [1, 0.86, 0.3], 2, 0, 1.5); for (let e = tip.length - 9; e < tip.length; e++) tip[e] = t; } } };
  const marigold = (x, y, z) => { const n = 5 + (R() * 5 | 0); for (let j = 0; j < n; j++) { const a = R() * 6.283, d = 0.04 + R() * 0.2, k = 0.8 + R() * 0.4; disc(x + Math.cos(a) * d, y + 0.05 + R() * 0.1, z + Math.sin(a) * d, 0.05 + R() * 0.035, sh([0.1, 0.3, 0.07], k), 0.35, Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.02, 7); }
    for (let j = 2 + (R() * 4 | 0); j > 0; j--) { const a = R() * 6.283, d = R() * 0.18, fx = x + Math.cos(a) * d, fz = z + Math.sin(a) * d, h = 0.16 + R() * 0.12; tube(fx, y, fz, fx, y + h, fz, 0.004, 0.003, [0.16, 0.34, 0.1], [0.26, 0.44, 0.12], 0, 0.04, 3); disc(fx, y + h, fz, 0.032, [1, 0.8, 0.06], 0, (R() - 0.5) * 0.5, (R() - 0.5) * 0.5, 0.04, 5); disc(fx, y + h + 0.004, fz, 0.011, [0.9, 0.5, 0.04], 0, 0, 0, 0.04, 5); } };
  const lilies = (x, z) => { const n = 3 + (R() * 5 | 0), y = WATER_Y + 0.014, t0 = tip.length; for (let j = 0; j < n; j++) { const a = R() * 6.283, d = R() * 0.75, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (H(px, pz) > WATER_Y - 0.06) continue; const k = 0.8 + R() * 0.4, r = 0.13 + R() * 0.12; disc(px, y + j * 0.0015, pz, r, R() < 0.2 ? [0.3, 0.3, 0.1] : sh([0.08, 0.3, 0.1], k), 0.22, 0, 0, 0, 10);
      if (R() < 0.28) { const wh = R() < 0.6, c0 = wh ? [0.95, 0.94, 0.9] : [0.98, 0.82, 0.12], c1 = wh ? [1, 0.84, 0.88] : [0.9, 0.6, 0.05], fx = px + r * 0.7, fz = pz + r * 0.5; for (let p = 0; p < 9; p++) blade(fx, y + 0.01, fz, p * 0.698 + (p % 2) * 0.3, 0.075, 0.02, p % 2 ? 0.5 : 1.1, 0.5, c1, c0, 2, 0, 1.6); disc(fx, y + 0.03, fz, 0.02, [0.98, 0.76, 0.1], 0, 0, 0, 0, 6); } } for (let e = t0; e < tip.length; e++) tip[e] = -1; };   // -1: afloat, rides the waves
  // three belts on each bank: lilies afloat, plants standing in the shallows and at the water's edge, plants of the damp bank
  for (let x = -98; x < 98; x += (0.4 + R() * 0.4) / lite) for (const side of [-1, 1]) for (const [lo, hi, pr] of [[1.2, 2.5, 0.14], [2.55, 3.65, 0.85], [3.65, 5.1, 0.5]]) { if (R() > pr) continue; const z = sZ(x) + side * (lo + R() * (hi - lo)), y = H(x, z), d = y - WATER_Y, t = R(); if (!clear(x, z)) continue;
    if (lo < 2) { if (d < -0.2) lilies(x, z); }
    else if (d < -0.1) (t < 0.42 ? bulrush : t < 0.8 ? reed : sweetFlag)(x, y, z);
    else if (d < 0.2) (t < 0.4 ? sweetFlag : t < 0.58 ? bulrush : t < 0.7 ? reed : t < 0.85 ? iris : rush)(x, Math.max(y, WATER_Y - 0.03) - 0.02, z);
    else if (d < 0.85) (t < 0.36 ? rush : t < 0.58 ? marigold : t < 0.78 ? sweetFlag : t < 0.9 ? iris : reed)(x, y - 0.02, z); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
    const mat = patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }), RU, { cloud: 0.3, cs: 0.006 }), base = mat.onBeforeCompile;
    // the leaves sway in the gusts, part to the sides where she pushes through, and the lily pads ride the rings on the water
    mat.onBeforeCompile = (sh) => { base(sh); sh.uniforms.uGust = uGust; sh.uniforms.uBend = benders; sh.uniforms.uRip = uRip; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTip; uniform float uTime, uGust; uniform vec4 uBend[4]; uniform vec4 uRip[14]; float ripH(vec2 p) { float o = 0.0; for (int i = 0; i < 14; i++) { vec4 r = uRip[i]; float age = uTime - r.z; if (age < 0.0 || age > 3.2) continue; float d = length(p - r.xy) + 1e-4, w = d - age * 1.6; o += sin(w * 6.5) * exp(-w * w * 1.6) * r.w * (1.0 - age / 3.2) / (1.0 + d * 0.45); } return o; }')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float tp = max(aTip, 0.0), afl = step(aTip, -0.5), gw = uGust * (0.55 + 0.45 * sin(uTime * 0.8 - position.x * 0.11 - position.z * 0.07));
          transformed.xz += tp * (0.045 + gw * 0.1) * vec2(sin(uTime * 1.3 + position.x * 0.5), cos(uTime * 1.1 + position.z * 0.4)) + tp * gw * vec2(0.26, 0.1);
          for (int i = 0; i < 4; i++) { vec2 dv = position.xz - uBend[i].xy; float l = length(dv), k = (i == 0 ? 1.0 : uBend[i].w) * (1.0 - smoothstep(0.0, uBend[i].z * 1.5 + 0.25, l)), f = min(tp, 1.3) * k; transformed.xz += dv / max(l, 0.05) * (f * 0.42 + afl * k * 0.1); transformed.y -= f * 0.16; }
          transformed.y += afl * (ripH(position.xz) * 0.055 + 0.004 * sin(uTime * 1.7 + position.x * 2.3 + position.z * 1.9)); }`); };
    mat.customProgramCacheKey = () => 'reeds3'; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); for (const c of chunk(m, 26)) { c.geometry.boundingSphere.radius += 0.8; } }
  // ---- dragonflies over the water: a thorax, a head that is mostly eyes, a long banded abdomen, six legs tucked under and four veined wings
  { const wt = canvasTex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(214,236,246,0.2)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(32,40,44,0.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 5); c.lineTo(w, 5); c.stroke();
      c.lineWidth = 1.1; for (const y of [16, 27, 39, 52]) { c.beginPath(); c.moveTo(0, 12 + (y - 12) * 0.25); c.bezierCurveTo(w * 0.4, y, w * 0.8, y, w, y * 0.9 + 3); c.stroke(); }
      c.lineWidth = 0.7; c.strokeStyle = 'rgba(32,40,44,0.5)'; const q = rng(5); for (let x = 6; x < w; x += 6 + q() * 5) { c.beginPath(); c.moveTo(x, 5); c.lineTo(x + (q() - 0.5) * 6, h); c.stroke(); } c.beginPath(); c.moveTo(w * 0.42, 5); c.lineTo(w * 0.44, 20); c.stroke();
      c.fillStyle = 'rgba(40,26,20,0.92)'; c.fillRect(w * 0.8, 3, w * 0.085, 7); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,210,120,0.22)'); gr.addColorStop(0.25, 'rgba(255,210,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const wp = [], wu = [], ws = [], wing = (sx, z0, len, sweep, chord, ph) => { const N = 7; let a = null; for (let i = 0; i <= N; i++) { const t = i / N, x = sx * (0.012 + len * t), zc = z0 + sweep * t, w = chord * (0.34 + 0.66 * Math.sin(Math.min(1, t * 1.25) * 1.5708)) * (t > 0.82 ? Math.sqrt(Math.max(0, 1 - ((t - 0.82) / 0.18) ** 2)) * 0.9 + 0.1 : 1), b = [x, zc + w * 0.36, zc - w * 0.64, t];
        if (a) for (const [p, e] of [[a, 1], [a, 2], [b, 1], [a, 2], [b, 2], [b, 1]]) { wp.push(p[0], 0.014, p[e]); wu.push(p[3], e === 1 ? 0.96 : 0.02); ws.push(sx, ph); } a = b; } };
    for (const sx of [-1, 1]) { wing(sx, 0.05, 0.2, 0.022, 0.046, 0); wing(sx, 0.022, 0.19, -0.026, 0.056, 1.7); }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); wg.setAttribute('aW', new THREE.Float32BufferAttribute(ws, 2)); wg.computeVertexNormals(); wg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0.03), 0.3);
    const wingM = new THREE.MeshBasicMaterial({ map: wt, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xffffff });
    wingM.onBeforeCompile = (sh) => { sh.uniforms.uTime = RU.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aW; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float a = (0.12 + sin(uTime * 58.0 + aW.y) * 0.5) * aW.x, r = transformed.x; transformed.x = r * cos(a); transformed.y += r * sin(a); }'); }; wingM.customProgramCacheKey = () => 'flywing';
    const bodyM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.25 }), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), C = new THREE.Color();
    const body = ([main, dark, eye]) => { const parts = [], add = (g, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { g = g.toNonIndexed(); g.applyMatrix4(M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz))); C.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g); };
      const sp = () => new THREE.SphereGeometry(1, 10, 8), cy = (a, b) => new THREE.CylinderGeometry(a, b, 1, 7).rotateX(Math.PI / 2);
      add(sp(), main, 0, 0, 0.034, 0.02, 0.022, 0.036); add(sp(), dark, 0, 0.012, 0.03, 0.014, 0.014, 0.026); add(sp(), dark, 0, -0.002, 0.074, 0.014, 0.013, 0.012);
      for (const s of [-1, 1]) { add(sp(), eye, s * 0.011, 0.004, 0.08, 0.0135, 0.0135, 0.0125); for (let l = 0; l < 3; l++) { const z = 0.052 - l * 0.014; add(new THREE.BoxGeometry(0.0025, 0.0025, 0.03), 0x15120f, s * 0.016, -0.026, z + 0.004, 1, 1, 1, 0.5, 0, s * 0.9); add(new THREE.BoxGeometry(0.002, 0.002, 0.026), 0x15120f, s * 0.021, -0.036, z + 0.02, 1, 1, 1, -0.9, 0, s * 0.3); } }
      for (let i = 0; i < 9; i++) { const z0 = 0.004 - i * 0.0235, r = i === 0 ? 0.0105 : i > 6 ? 0.0062 : 0.0075 - i * 0.0003, y = -0.002 - i * i * 0.00025; add(cy(r, r * 0.92), i % 2 || i === 8 ? main : dark, 0, y, z0 - 0.0105, 1, 1, 0.0205); add(cy(r * 1.08, r * 1.08), dark, 0, y, z0 - 0.0215, 1, 1, 0.003); }
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.002, 0.002, 0.016), 0x15120f, s * 0.004, -0.022, -0.214, 1, 1, 1, 0, s * 0.25, 0);
      const g = mergeGeometries(parts); g.computeVertexNormals(); return g; };
    const kinds = [[0x2f8fd8, 0x10161c, 0x3fb7c8], [0xc8301c, 0x4a1408, 0x7a3418], [0x6fae22, 0x14180c, 0x4f9a52]].map(body);
    for (let i = 0; i < 10; i++) { const g = new THREE.Group(), b = new THREE.Mesh(kinds[i % 3], bodyM), w = new THREE.Mesh(wg, wingM); w.renderOrder = 6; g.add(b, w);
      g.scale.setScalar(1.35); scene.add(g); noRefl.push(g); flies.push({ g, off: (i - 4.5) * 7 + R() * 4, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, t: 0, yaw: 0, roll: 0, init: false }); } }
  // a rainbow for the happy ending
  rainbow = new THREE.Mesh(new THREE.RingGeometry(150, 172, 64, 1, 0, Math.PI), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uK; varying vec2 vP; void main(){ float r = (length(vP) - 150.0) / 22.0, h = (1.0 - r) * 0.78; vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
      float a = smoothstep(0.0, 0.25, r) * smoothstep(1.0, 0.75, r) * smoothstep(0.0, 45.0, vP.y); gl_FragColor = vec4(c * a * uK * 0.42, 1.0); }` })); rainbow.renderOrder = 5; rainbow.frustumCulled = false; rainbow.visible = false; scene.add(rainbow); noRefl.push(rainbow);
}
function stepExtras(dt, play, cl, rain, win) {
  // the wind rises as the clouds close in
  uGust.value += (sm(0.3, 0.95, cl) * (G.mode === 'title' ? 0 : 1) - uGust.value) * Math.min(1, dt * 0.5);
  // dragonflies keep to the stretch of stream near Łatka and hide when it rains
  const show = rain < 0.05 && G.sniff < 0.5;
  for (const f of flies) { f.g.visible = show; if (!show) continue; f.t -= dt;
    if (f.t <= 0 || !f.init || Math.abs(f.x - P.x) > 40) { const x = P.x + ((((f.off + G.t * 0.3) % 70) + 70) % 70) - 35 + (Math.random() - 0.5) * 3; f.tx = clamp(x, -96, 96); f.tz = sZ(f.tx) + (Math.random() - 0.5) * 4; f.ty = WATER_Y + 0.3 + Math.random() * 0.9; f.t = 0.5 + Math.random() * 1.6; if (!f.init || Math.abs(f.x - P.x) > 40) { f.x = f.tx; f.y = f.ty; f.z = f.tz; f.init = true; } }
    const k = Math.min(1, dt * 4.2), dx = f.tx - f.x, dz = f.tz - f.z, sp = Math.hypot(dx, dz); f.x += dx * k; f.y += (f.ty - f.y) * k; f.z += dz * k; f.g.position.set(f.x, Math.max(f.y, H(f.x, f.z) + 0.25) + Math.sin(G.t * 5 + f.off) * 0.025, f.z);
    let dy = sp > 0.2 ? Math.atan2(dx, dz) - f.yaw : 0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const turn = dy * Math.min(1, dt * 9); f.yaw += turn; f.roll += (clamp(-turn / Math.max(dt, 1e-3) * 0.12, -0.6, 0.6) - f.roll) * Math.min(1, dt * 6);
    f.g.rotation.set(-0.08 + Math.min(0.25, sp * 0.06), f.yaw, f.roll, 'YXZ'); }
  // morning mist lying on the stream while the sun is still out
  if (cl < 0.6 && G.mode !== 'title' && Math.abs(P.z - sZ(P.x)) < 34 && Math.random() < dt * 5 * (1 - cl)) { const x = P.x + (Math.random() - 0.5) * 50; pAlpha.spawn(x, WATER_Y + 0.35, sZ(x) + (Math.random() - 0.5) * 5, wind.x * 0.25, 0.02, wind.z * 0.25, 7, 2.5, 5.5, 0.86, 0.9, 0.95, 0.07 * (1 - G.sniff), 0, 0); }
  // thunder and lightning once the rain is near
  if ((rain > 0.12 && play) || G.mode === 'lose') { boltT -= dt * (0.6 + rain); if (boltT <= 0) { boltT = 5 + Math.random() * 8; flashK = 1; if (audio.on) { const d = 0.4 + Math.random() * 1.3; audio.burst(75, 0.6, 2.2, 0.5, 'lowpass', d); audio.burst(140, 0.8, 0.9, 0.28, 'lowpass', d + 0.05, 0.5); } } }
  if (flashK > 0) { flashK = Math.max(0, flashK - dt * 2.6); const b = flashK * flashK * (0.55 + 0.45 * Math.sin(G.t * 55)) * (1 - G.sniff * 0.8); hemi.intensity += b * 2.6; renderer.toneMappingExposure += b * 0.3; clouds.material.uniforms.uDim.value += b * 1.3; overcast.material.color.lerp(tmpC.setRGB(0.9, 0.93, 1), b * 0.6); }
  // the rainbow comes out when Staś is found
  const rk = rainbow.material.uniforms.uK; rk.value += ((win ? 1 : 0) - rk.value) * Math.min(1, dt * 0.8); rainbow.visible = rk.value > 0.01;
  if (rainbow.visible) { rainbow.position.set(camera.position.x - 30, -18, camera.position.z - 300); }
}

// ------------------------------------------------------------------ boot
let last = 0, fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
  if (document.hidden) return;
  step(dt); draw();
  fpsAcc += dt; fpsN++; if (fpsAcc > 2.5) { if (fpsAcc / fpsN > 0.03 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio * 0.85); resize(); } fpsAcc = 0; fpsN = 0; }
}
async function boot() {
  document.body.classList.add('scent'); if (isTouch) document.body.classList.add('touch');
  await new Promise((r) => setTimeout(r, 30));
  tex = createTextures();
  scene.fog = new THREE.FogExp2(0xa9c6e6, 0.0055); fogUniforms.uFogColor.value.copy(scene.fog.color); fogUniforms.uFogDensity.value = 0.0055;
  daySky(renderer, scene, SUN, { gain: 0.36, size: 450, turbidity: 2.4, rayleigh: 2.6 }); scene.environmentIntensity = 0.45;
  overcast = new THREE.Mesh(new THREE.SphereGeometry(380, 16, 10), new THREE.MeshBasicMaterial({ color: 0x8a9096, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false })); overcast.renderOrder = -19; overcast.frustumCulled = false; scene.add(overcast);
  sun = new THREE.DirectionalLight(0xfff0d8, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.07; scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xbcd8ff, 0x55683a, 0.3); scene.add(hemi);
  laySmells(); buildWorld(); buildGrass(); buildPrints(); buildExtras();
  clouds = new THREE.Mesh(new THREE.SphereGeometry(370, 32, 12, 0, 6.283, 0, 1.6), new THREE.ShaderMaterial({ uniforms: { uCloud: RU.uCloud, uTime: RU.uTime, uCover: { value: 0.4 }, uDim: { value: 1 } }, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uCloud; uniform float uTime, uCover, uDim; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); vec2 uv = d.xz / (d.y + 0.22) * 0.16 + uTime * vec2(0.004, 0.0015);
        float n = texture2D(uCloud, uv).r * 0.62 + texture2D(uCloud, uv * 2.7 + 0.3).r * 0.38, a = smoothstep(0.78 - uCover * 0.62, 0.95 - uCover * 0.55, n) * smoothstep(0.0, 0.16, d.y);
        gl_FragColor = vec4(mix(vec3(1.0, 0.98, 0.95), vec3(0.46, 0.5, 0.56), clamp((n - 0.45) * 2.2 + uCover * 0.6, 0.0, 1.0)) * uDim, a * 0.93); }` })); clouds.renderOrder = -18; clouds.frustumCulled = false; scene.add(clouds);
  { const R = rng(55), pos = [], uv = [], idx = [], sd = new THREE.Vector3(); let n = 0;                 // shafts of sunlight slanting down between the trees
    for (let i = 0; i < 400 && n < 34 * 8; i++) { const x = -90 + R() * 180, z = -98 + R() * 100; if (forest(x, z) < 0.9) continue; const y = H(x, z) - 0.5, w = 0.7 + R() * 1.1, len = 13 + R() * 6;
      for (const ang of [0.3, 1.87]) { sd.set(Math.cos(ang), 0, Math.sin(ang)); sd.addScaledVector(SUN, -sd.dot(SUN)).normalize().multiplyScalar(w); pos.push(x - sd.x, y - sd.y, z - sd.z, x + sd.x, y + sd.y, z + sd.z, x - sd.x + SUN.x * len, y - sd.y + SUN.y * len, z - sd.z + SUN.z * len, x + sd.x + SUN.x * len, y + sd.y + SUN.y * len, z + sd.z + SUN.z * len); uv.push(0, 0, 1, 0, 0, 1, 1, 1); idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); n += 4; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    shafts = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying float vF; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vF = 1.0 - smoothstep(30.0, 75.0, distance(cameraPosition, wp.xyz)); gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'uniform float uK; varying vec2 vUv; varying float vF; void main(){ float s = sin(vUv.x * 3.1416), a = s * s * smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.3, 1.0, vUv.y)) * uK * vF; gl_FragColor = vec4(1.0, 0.9, 0.62, a * 0.085); }' })); shafts.frustumCulled = false; shafts.renderOrder = 7; scene.add(shafts); }
  dog = buildDog(tex, {}); scene.add(dog.root); if (HQ) addFur(dog.root, DOG_FUR);
  cat = buildCat({ scale: 1.2 }); scene.add(cat.root); if (HQ) addFur(cat.root, CAT_FUR);
  stas = buildStas(); stas.position.set(STAS.x, H(STAS.x, STAS.z), STAS.z); scene.add(stas);
  boar = buildBoar(); scene.add(boar); fox = buildFox(); scene.add(fox); mirror = buildMirror(); scene.add(mirror); noRefl.push(mirror); buildLife(nearTrees);
  if (HQ && !isTouch) { reflRT = new THREE.WebGLRenderTarget(640, 360, { type: THREE.HalfFloatType }); uRefl.value = reflRT.texture; reflCam = camera.clone(); }
  beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 26, 16, 1, true).translate(0, 13, 0), beamMaterial(0xb060ff, 2.6, RU.uTime)); beam.visible = false; beam.renderOrder = 9; scene.add(beam);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 28), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 6; scene.add(m); rings.push({ m, t: 0 }); }
  pAdd = new Particles(2600, true); pAlpha = new Particles(1800, false); scene.add(pAdd.mesh, pAlpha.mesh); noRefl.push(pAdd.mesh, pAlpha.mesh, shafts);
  reset(); G.mode = 'title'; applyLang();
  $('start').addEventListener('click', startGame);
  $('lang').addEventListener('click', () => { lang = lang === 'pl' ? 'en' : 'pl'; applyLang(); });
  $('again').addEventListener('click', () => { toTitle(); startGame(); });
  $('menu').addEventListener('click', toTitle);
  $('bJump').innerHTML = '<span style="font:normal 38px/1 system-ui, sans-serif">👃</span>'; $('nAlert').querySelector('i').textContent = '👃';
  $('flash').style.background = 'radial-gradient(ellipse at center, rgba(200,30,20,0) 40%, rgba(200,30,20,.55))';
  step(0.016); look.set(P.x - 0.7, P.y + 0.85, P.z); camera.position.set(P.x + 2.2, P.y + 1.3, P.z - 5.2); camera.lookAt(look); renderer.compile(scene, camera); draw();
  window.__scent = { get flies() { return flies; }, G, P, H, sZ, ROUTE, ITEMS, STAS, samples, Mi, Bo, Fx, input, audio, step, startGame, reset, toTitle, bark, setSniff, blocked, renderer, scene, camera, draw,
    tp: (x, z) => { P.x = x; P.z = z; },
    sim: (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); draw(); return { mode: G.mode, x: +P.x.toFixed(1), z: +P.z.toFixed(1), found: G.found, time: +G.time.toFixed(0), strength: +G.strength.toFixed(2) }; },
    // walks in a straight line towards a point (collisions on, sidestepping what is in the way); returns true when it gets there
    walk: (x, z, max = 40, dt = 1 / 60) => { let stuck = 0; for (let t = 0; t < max && G.mode === 'play'; t += dt) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d < 0.5) { input.wx = input.wz = 0; return true; } const px = P.x, pz = P.z; input.wx = dx / d + (stuck > 0 ? -dz / d * 1.5 : 0); input.wz = dz / d + (stuck > 0 ? dx / d * 1.5 : 0); step(dt); stuck = Math.hypot(P.x - px, P.z - pz) < 0.3 * dt ? 0.6 : stuck - dt; } input.wx = input.wz = 0; return false; } };
  $('title').classList.remove('hidden'); $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 1100);
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

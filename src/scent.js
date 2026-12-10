// Level 9 – "Na tropie Stasia": Staś went mushroom picking and has not come back. Łatka follows his scent across the
// meadow, over the stream and through the old forest before the rain washes it away. With her nose down (Space) the
// world goes grey and every smell hangs in the air as a coloured haze that drifts on the wind: blue is Staś, the other
// colours lead somewhere else (a sausage, Mila, a fox, a boar). The trail breaks where the wind scattered it and where
// Staś waded through the water, and it crosses itself in the forest, where the brighter branch is the fresher one.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createTextures, sm, lerp, clamp, rng, fbm } from './textures.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR, CAT_FUR } from './fur.js';
import { buildCat } from './cat.js';
import { Particles, fogUniforms, beamMaterial } from './fx.js';
import { AudioSys } from './audio.js';
import {} from './testmode.js';
import { record } from './records.js';
import { makeUniforms, patchMat, waterMat, daySky, plantTrees, leafBlob } from './real.js';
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
    h_foxGone: 'To tylko lis. Czmychnął do nory.', h_boarWarn: 'Dzik szarżuje! Zaszczekaj (H)!', h_boarWarn_t: 'Dzik szarżuje! Zaszczekaj!', h_boarRun: 'Dzik uciekł. Dzielna Łatka!',
    h_eat: 'Pyszna kiełbasa! Przez minutę węszysz w biegu i czujesz dalej.', h_milaGo: 'Mila wie, dokąd poszedł Staś! Biegnij do fioletowego światła.', h_call: 'Staś woła z daleka! To już niedaleko.',
    h_rain: 'Zaczyna kropić. Trop słabnie!', items: { cap: 'Czapka Stasia!', boot: 'Kalosz Stasia!', basket: 'Koszyk z grzybami!' }, next: 'Zapach jest tu świeży. Szukaj dalej!',
    boarHit: 'Auć! Dzik!', yum: 'Mniam!', woof: 'Hau!', stas: '„Łatka!”',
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
    h_foxGone: 'Only a fox. It slipped into its den.', h_boarWarn: 'The boar is charging! Bark (H)!', h_boarWarn_t: 'The boar is charging! Bark!', h_boarRun: 'The boar ran off. Brave Łatka!',
    h_eat: 'A delicious sausage! For a minute you can sniff at a run and smell further.', h_milaGo: 'Mila knows where Staś went! Run to the purple light.', h_call: 'Staś is calling from afar! Not far now.',
    h_rain: 'It is starting to drizzle. The trail is fading!', items: { cap: 'Staś\'s cap!', boot: 'Staś\'s wellie!', basket: 'A basket of mushrooms!' }, next: 'The scent is fresh here. Keep looking!',
    boarHit: 'Ouch! The boar!', yum: 'Yum!', woof: 'Woof!', stas: '"Łatka!"',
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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 500);
// The picture passes through the "nose" filter: with the nose down everything turns grey and dim except the scents.
// Scents are drawn additively, which leaves an alpha above 1 in the picture; that is the mark the filter keeps in colour.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const nose = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSniff: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSniff; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)), m = smoothstep(0.0, 0.07, c.a - 1.0); vec2 q = vUv - 0.5;
      vec3 grey = mix(vec3(l), c.rgb, 0.12) * vec3(0.46, 0.5, 0.6) * (1.0 - dot(q, q) * 1.4), sc = c.rgb * min(1.0, 1.15 / max(mx, 1e-3));
      gl_FragColor = vec4(mix(c.rgb, mix(grey, sc, m), uSniff), 1.0); }` });
composer.addPass(nose);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.6, 0.95));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; float v = 1.0 - dot(q, q) * 0.7; gl_FragColor = vec4(max(c.rgb * v, 0.0), 1.0); }' }));
composer.addPass(new OutputPass());
const draw = () => composer.render();
function resize() { const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); composer.setPixelRatio(pixelRatio); composer.setSize(w, h); }
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ state and the lie of the land
const TIME = 360, WATER_Y = -0.25, START = { x: 1, z: 80 }, STAS = { x: -40, z: -90 };
const G = { mode: 'load', t: 0, time: 0, sniff: 0, sniffOn: false, found: 0, stun: 0, barkCd: 0, boost: 0, camYaw: Math.PI, camHold: 0, hints: new Set(), zone: -1, endT: 0, strength: 0, hadT: 0, knT: 0, knX: 0, knZ: 0, hop: 0, hopV: 0, party: 0 };
const P = { x: START.x, z: START.z, y: 0, yaw: Math.PI, speed: 0 };
const input = { x: 0, y: 0, wx: 0, wz: 0 }, keys = {}, touch = { x: 0, y: 0 };
const audio = new AudioSys();
let dog, cat, tex, pAdd, pAlpha, sun, hemi, RU, overcast, stas, boar, fox, beam, sausage;
const circles = [], boxes = [], rings = [], keep = [];
// the stream winds from west to east; z = sZ(x) is its middle
const sZ = (x) => 10 + Math.sin(x * 0.045) * 7 + Math.sin(x * 0.11 + 1) * 2.5;
const forest = (x, z) => sm(4, 12, sZ(x) - z);                 // 0 on the meadow side of the stream, 1 in the forest north of it
function H(x, z) {
  let h = 1.5 + (fbm(x * 0.012 + 5, z * 0.012 + 9, 3, 2) - 0.5) * 8 + (fbm(x * 0.06, z * 0.06, 2, 7) - 0.5) * 0.9 + sm(-10, -80, z) * 4;
  h = lerp(h, 1.6, sm(26, 14, Math.hypot(x, z - 84)));         // the yard is level
  const d = Math.abs(z - sZ(x)); h = lerp(h, 0.5, sm(16, 6, d)); return lerp(h, -0.9, sm(5.2, 1.4, d));
}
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
const PICNIC = { x: 46, z: 47 }, STUMP = { x: 60, z: -8 }, DEN = { x: 74, z: -60 }, WALLOW = { x: -58, z: -45 };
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
  for (const kind of ['saus', 'mila', 'fox', 'boar']) { const r = spaced(SMELL[kind].pts), tr = { kind, pts: [] }; tracks.push(tr); r.forEach((p, i) => { const f = 0.35 + 0.65 * i / r.length; put(kind, p.x, p.z, f); tr.pts.push({ x: p.x, z: p.z, f, s: i * 0.5 }); }); }
  { const st = samples.filter((s) => s.kind === 'stas'); let best = 9; for (let i = 0; i < st.length; i++) for (let j = i + 60; j < st.length; j++) { const d = Math.hypot(st[i].x - st[j].x, st[i].z - st[j].z); if (d < best && st[i].z < 0 && st[i].z > -40) { best = d; CROSS.x = st[i].x; CROSS.z = st[i].z; } } }   // where the trail crosses itself
  for (const q of [...ITEMS, PICNIC, STUMP, DEN, WALLOW, STAS]) keep.push({ x: q.x, z: q.z, r: 5 });
}
// What the nose shows on the ground: glowing footprints of whoever left the smell (Staś's shoes, Mila's and the fox's
// paws, the boar's hooves), lighting up in a wave that runs the way they went, and a little picture floating over each trail.
const printU = { uTime: { value: 0 }, uSniff: { value: 0 }, uPos: { value: new THREE.Vector3() }, uRange: { value: 14 }, uMap: { value: null } }, marks = [];
function buildPrints() {
  printU.uMap.value = canvasTex(640, 128, (c) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 128); c.strokeStyle = '#fff'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(576, 20, 62, 0.9, 2.25); c.stroke(); c.fillStyle = '#fff'; const e = (x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 6.283); c.fill(); };
    e(62, 50, 21, 36, 0.06); e(66, 106, 16, 14);                                                                                   // a shoe: sole and heel
    e(192, 84, 24, 19); for (const [x, y] of [[160, 54], [180, 34], [204, 34], [224, 54]]) e(x, y, 10, 11);                          // a cat's paw
    e(320, 88, 19, 17); for (const [x, y, a] of [[294, 60, -0.3], [310, 38, -0.1], [330, 38, 0.1], [346, 60, 0.3]]) { e(x, y, 8, 13, a); e(x + a * 12, y - 19, 2.5, 5, a); }   // a fox's paw, with claws
    e(434, 58, 14, 36, -0.1); e(462, 58, 14, 36, 0.1); e(424, 112, 6, 8); e(472, 112, 6, 8);                                         // a boar's cloven hoof; the fifth picture, drawn first, is a sausage
  });
  const M = [], D = [], C = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
  for (const tr of tracks) {
    const S = SMELL[tr.kind], p = tr.pts; let next = 0, side = 1;
    for (let i = 0; i < p.length; i++) {
      if (i % 26 === 13) marks.push({ kind: tr.kind, x: p[i].x, z: p[i].z, y: H(p[i].x, p[i].z) + 1.25, ph: i });
      if (S.cell === undefined || p[i].s < next) continue; next = p[i].s + S.gap; side = -side;
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l, x = p[i].x - dz * side * (S.cell ? 0.07 : 0.11), z = p[i].z + dx * side * (S.cell ? 0.07 : 0.11), y = H(x, z);
      if (y < WATER_Y + 0.05) continue;
      Y.set(H(x - 0.3, z) - H(x + 0.3, z), 0.6, H(x, z - 0.3) - H(x, z + 0.3)).normalize(); Z.set(-dx, 0, -dz); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
      m4.makeBasis(X, Y, Z).scale(sc.set(S.size * (S.cell ? 1 : side), 1, S.size)).setPosition(pos.set(x, y, z).addScaledVector(Y, 0.05)); M.push(...m4.elements); D.push(S.cell, p[i].f, p[i].s, 0); C.push(...S.c);
    }
  }
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)); g.instanceCount = D.length / 4;
  g.setAttribute('iM', new THREE.InstancedBufferAttribute(new Float32Array(M), 16)); g.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(D), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 3));
  const mat = new THREE.ShaderMaterial({ uniforms: printU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute mat4 iM; attribute vec4 iD; attribute vec3 iC; uniform float uTime, uSniff, uRange; uniform vec3 uPos; varying vec2 vUv; varying vec4 vC;
      void main(){ vec4 wp = iM * vec4(position, 1.0); vUv = vec2((uv.x + iD.x) * 0.2, uv.y);
        float d = distance(wp.xz, uPos.xz), wave = pow(max(0.0, sin(iD.z * 0.55 - uTime * 3.2)), 3.0);
        vC = vec4(iC * (0.9 + 1.3 * wave), uSniff * (1.0 - smoothstep(uRange * 0.6, uRange, d)) * (0.3 + 0.7 * iD.y * iD.y)); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; varying vec4 vC; void main(){ float a = texture2D(uMap, vUv).r * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); }' });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 8; scene.add(m);
  // the little pictures: drawn so that they too leave the mark the nose filter keeps in colour
  const texOf = {}; for (const k in SMELL) texOf[k] = canvasTex(128, 128, (c) => { const q = SMELL[k].c, col = `rgb(${q.map((v) => Math.min(255, 60 + v * 110) | 0).join(',')})`; c.fillStyle = 'rgba(8,10,20,.72)'; c.beginPath(); c.arc(64, 64, 54, 0, 6.283); c.fill(); c.lineWidth = 7; c.strokeStyle = col; c.stroke(); c.font = '64px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SMELL[k].icon, 64, 69); });
  for (const q of marks) { q.m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOf[q.kind], transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor })); q.m.scale.setScalar(0.8); q.m.visible = false; q.m.renderOrder = 12; scene.add(q.m); }
}
const clear = (x, z) => !keep.some((k) => (x - k.x) ** 2 + (z - k.z) ** 2 < k.r * k.r);
const near = []; let nearT = 0, emit = 0;

// ------------------------------------------------------------------ the world
const ell = (b, r, sx, sy, sz, x, y, z, col, jit = 0.05) => b.add(new THREE.IcosahedronGeometry(r, 1).scale(sx, sy, sz), col, x, y, z, 0, jit);
function buildWorld() {
  const b = new Builder(19), r = b.r, R = rng(31);
  RU = makeUniforms(); patchMat(worldMat, RU, { grain: 0.4, cloud: 0.3, cs: 0.006 });
  // ---- the ground: meadow south of the stream, forest floor north of it, mud on the banks, packed earth in the yard
  { const N = 270, g = new THREE.PlaneGeometry(290, 290, N, N); g.rotateX(-Math.PI / 2); g.translate(0, 0, -12);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z));
      const n = 0.72 + fbm(x * 0.08, z * 0.08, 3, 4) * 0.56, F = forest(x, z), dry = sm(0.45, 0.7, fbm(x * 0.025 + 3, z * 0.025, 2, 6)) * (1 - F), d = Math.abs(z - sZ(x)), mud = sm(5.6, 3.2, d), yard = sm(15, 10, Math.hypot(x, z - 84));
      let cr = lerp(lerp(0.17, 0.3, dry), 0.15, F) * n, cg = lerp(lerp(0.4, 0.36, dry), 0.165, F) * n, cb = lerp(0.07, 0.07, F) * n;
      cr = lerp(cr, 0.33 * n, mud); cg = lerp(cg, 0.27 * n, mud); cb = lerp(cb, 0.17 * n, mud); const k = Math.max(yard, sm(1.6, 0.6, Math.abs(x - 1)) * sm(64, 68, z) * sm(84, 80, z));
      col[i * 3] = lerp(cr, 0.4 * n, k); col[i * 3 + 1] = lerp(cg, 0.31 * n, k); col[i * 3 + 2] = lerp(cb, 0.19 * n, k);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const t = canvasTex(256, 256, (c, w, h) => { const im = c.createImageData(w, h), d = im.data, q = rng(4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 150 + fbm(x * 0.06, y * 0.06, 4, 9) * 70 + q() * 50, i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } c.putImageData(im, 0, 0); }, 90, 90);
    const m = new THREE.Mesh(g, patchMat(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 1, color: new THREE.Color(1.25, 1.25, 1.25) }), RU, { grain: 0.7, cloud: 0.3, cs: 0.006 })); m.receiveShadow = true; scene.add(m); }
  { const pos = [], idx = []; let n = 0; for (let x = -146; x <= 146; x += 2, n++) { const z = sZ(x); pos.push(x, WATER_Y, z - 5.6, x, WATER_Y, z + 5.6); if (n) { const i = n * 2; idx.push(i - 2, i - 1, i, i, i - 1, i + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, waterMat(RU, { color: 0x35594c, flow: 1.3, scale: 2.2, strength: 0.2 })); m.material.transparent = true; m.material.opacity = 0.82; m.receiveShadow = true; scene.add(m); }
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
  const TREES = [];
  for (let i = 0; i < 4200; i++) {
    const x = -140 + R() * 280, z = -150 + R() * 262, F = forest(x, z), far = Math.abs(x) > 97 || z < -103 || (z > 71 && Math.abs(x) > 17), grove = Math.hypot(x + 52, z - 24) < 13, q = R(), kind = R(), sc = 0.55 + R() * 0.45;
    if (q > (far ? 0.6 : F > 0.5 ? 0.42 : grove ? 0.3 : 0.012) || Math.abs(z - sZ(x)) < 6.5 || Math.hypot(x, z - 84) < 21 || !clear(x, z) || z > 108) continue;
    TREES.push([x, H(x, z), z, F > 0.5 || far ? (kind < 0.45 ? 1 : kind < 0.8 ? 2 : 0) : 0, sc]); if (!far) circles.push({ x, z, r: 0.42 * sc });
  }
  plantTrees(scene, TREES, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }), RU, { cloud: 0.3, cs: 0.006 }), rng(77), 1);
  // ---- undergrowth, rocks, toadstools and fallen logs in the forest; flowers and bushes on the meadow
  for (let i = 0; i < 900; i++) {
    const x = -95 + R() * 190, z = -100 + R() * 168, F = forest(x, z), y = H(x, z), d = Math.abs(z - sZ(x)), q = R(); if (d < 4.5 || Math.hypot(x, z - 84) < 16) continue;
    if (F > 0.5) {
      if (q < 0.4) b.add(leafBlob(0.3 + R() * 0.3, 0.5, i, 1), R() < 0.5 ? 0x27482a : 0x31552c, x, y + 0.12, z, R() * 6, 0.12);                               // ferns
      else if (q < 0.5 && clear(x, z)) { const s = 0.5 + R() * 0.9; ell(b, s, 1.2, 0.7, 1, x, y + s * 0.2, z, 0x6f716c, 0.1); circles.push({ x, z, r: s * 0.9 }); }      // boulders
      else if (q < 0.62) { b.cyl(0.03, 0.04, 0.14, x, y, z, 0xf2ecdc, 6); b.add(new THREE.SphereGeometry(0.1, 8, 5, 0, 6.283, 0, 1.6), R() < 0.6 ? 0xc0392b : 0x8a5a2a, x, y + 0.13, z, 0, 0.05); }   // toadstools
      else if (q < 0.66 && clear(x, z)) { const a = R() * 3.14, lg = new THREE.CylinderGeometry(0.22, 0.26, 3.4, 8).rotateZ(Math.PI / 2); b.add(lg, 0x4a3a2a, x, y + 0.2, z, a, 0.08); circles.push({ x, z, r: 0.5 }, { x: x + Math.cos(a) * 1.2, z: z - Math.sin(a) * 1.2, r: 0.45 }, { x: x - Math.cos(a) * 1.2, z: z + Math.sin(a) * 1.2, r: 0.45 }); }
    } else if (F < 0.1) {
      if (q < 0.7) b.add(new THREE.IcosahedronGeometry(0.07 + R() * 0.04, 0), [0xf4d44a, 0xf2f2f2, 0xe85d8f, 0xc77dff, 0xf4d44a][i % 5], x, y + 0.2 + R() * 0.15, z, 0, 0.1);
      else if (q < 0.76 && clear(x, z)) { for (let k = 0; k < 4; k++) b.add(leafBlob(0.6 + R() * 0.3, 0.8, i + k, 1), k % 2 ? 0x356b33 : 0x40783a, x + (R() - 0.5) * 1.3, y + 0.5, z + (R() - 0.5) * 1.3, R() * 3, 0.12); circles.push({ x, z, r: 0.9 }); }
    }
  }
  ell(b, 2.6, 1.3, 0.8, 1, 36, H(36, -35) + 0.7, -35, 0x73756f, 0.08); ell(b, 1.5, 1, 0.8, 1.2, 38.6, H(38.6, -33) + 0.4, -33, 0x6a6c66, 0.08); circles.push({ x: 36, z: -35, r: 3.1 }, { x: 38.6, z: -33, r: 1.6 });   // the big rock Staś walked round
  for (let k = 0; k < 7; k++) { const x = 2.4 + k * 0.5 + (r() - 0.5) * 0.3, z = lerp(16.4, 9.8, k / 6); ell(b, 0.42 + r() * 0.12, 1.1, 0.45, 1, x, Math.max(H(x, z), WATER_Y) + 0.02, z, 0x8a8c86, 0.08); }           // stepping stones
  for (let i = 0; i < 70; i++) { const x = -95 + R() * 190, z = sZ(x) + (R() < 0.5 ? -1 : 1) * (3.3 + R() * 1.2), y = H(x, z); for (let k = 0; k < 5; k++) b.box(0.03, 0.7 + R() * 0.7, 0.03, x + (R() - 0.5) * 0.5, y, z + (R() - 0.5) * 0.5, 0x5a7a34, R(), 0.15); }   // reeds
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
  scene.add(b.mesh());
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
  mat.onBeforeCompile = (sh) => { base(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTip; uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xz += aTip * 0.09 * vec2(sin(uTime * 1.9 + position.x * 0.7 + position.z * 0.5), cos(uTime * 1.4 + position.z * 0.6 - position.x * 0.3));'); };
  mat.customProgramCacheKey = () => 'meadowblades';
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
}
function buildStas() {
  const g = new THREE.Group(), M = (c, ro = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: ro }), skin = M(0xf2c9a0, 0.7), red = M(0xd43a2c), blue = M(0x2c4f9a, 0.85), hair = M(0x6a4424, 0.9), white = M(0xf4f1ea), dark = M(0x1c1a1c, 0.6);
  const add = (geo, m, par = g) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; par.add(o); return o; };
  add(new THREE.CylinderGeometry(0.075, 0.07, 0.56, 10).translate(-0.1, 0.36, 0), blue); add(new THREE.BoxGeometry(0.12, 0.08, 0.24).translate(-0.1, 0.045, 0.04), white);
  add(new THREE.CylinderGeometry(0.075, 0.07, 0.56, 10).translate(0.1, 0.36, 0), blue); add(new THREE.BoxGeometry(0.12, 0.3, 0.14).translate(0.1, 0.16, 0), M(0xf2c21a));       // one sock, one wellie
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.52, 14).translate(0, 0.88, 0), red); for (const y of [0.74, 0.9, 1.06]) add(new THREE.CylinderGeometry(0.19 - (y - 0.74) * 0.09, 0.195 - (y - 0.74) * 0.09, 0.06, 14).translate(0, y, 0), white);
  add(new THREE.SphereGeometry(0.17, 12, 8, 0, 6.2832, 0, 1.6).translate(0, 1.13, 0), red); add(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 10).translate(0, 1.2, 0), skin);
  const head = new THREE.Group(); head.position.y = 1.4; g.add(head); add(new THREE.SphereGeometry(0.19, 20, 16), skin, head); add(new THREE.SphereGeometry(0.2, 20, 14, 0, 6.2832, 0, 1.75).rotateX(-0.35), hair, head);
  for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.024, 8, 6).translate(sx * 0.07, 0.02, 0.175), dark, head); add(new THREE.SphereGeometry(0.04, 8, 6).scale(0.5, 1, 1).translate(sx * 0.19, 0, 0), skin, head); }
  add(new THREE.SphereGeometry(0.03, 8, 6).translate(0, -0.03, 0.19), skin, head); add(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, -0.06, 0.165), dark, head);
  const arms = [-1, 1].map((sx) => { const a = new THREE.Group(); a.position.set(sx * 0.21, 1.1, 0); add(new THREE.CylinderGeometry(0.055, 0.05, 0.4, 10).translate(0, -0.2, 0), red, a); add(new THREE.SphereGeometry(0.06, 10, 8).translate(0, -0.42, 0), skin, a); g.add(a); return a; });
  g.userData = { head, arms }; g.scale.setScalar(1.12); return g;
}
function buildBoar() {
  const b = new Builder(8), c = 0x3a2e26; ell(b, 0.5, 0.78, 0.8, 1.5, 0, 0.66, 0, c); ell(b, 0.3, 0.85, 0.9, 1.25, 0, 0.6, 0.86, 0x33281f); b.add(new THREE.CylinderGeometry(0.09, 0.14, 0.3, 8).rotateX(Math.PI / 2), 0x6a5346, 0, 0.52, 1.28, 0, 0.03);
  b.box(0.07, 0.14, 1.3, 0, 1.0, -0.1, 0x241b15, 0, 0.05); for (const sx of [-1, 1]) { b.add(new THREE.ConeGeometry(0.03, 0.14, 6), 0xf2ecdc, sx * 0.12, 0.56, 1.24, 0, 0); b.add(new THREE.ConeGeometry(0.07, 0.16, 5), 0x2a2019, sx * 0.17, 0.9, 0.72, 0, 0); for (const z of [-0.5, 0.5]) b.cyl(0.07, 0.05, 0.42, sx * 0.22, 0, z, 0x1f1712, 6); b.blob(0.025, sx * 0.13, 0.7, 1.06, 0x050505); }
  const g = new THREE.Group(); g.add(b.mesh()); return g;
}
function buildFox() {
  const b = new Builder(9), c = 0xc8601e; ell(b, 0.24, 0.8, 0.8, 1.7, 0, 0.36, 0, c); ell(b, 0.15, 1, 0.9, 1.1, 0, 0.5, 0.42, c); b.add(new THREE.ConeGeometry(0.07, 0.2, 8).rotateX(Math.PI / 2), 0xf2ecdc, 0, 0.47, 0.62, 0, 0.02); b.blob(0.025, 0, 0.48, 0.72, 0x111111);
  ell(b, 0.13, 0.8, 0.8, 2.2, 0, 0.36, -0.6, c); ell(b, 0.09, 0.9, 0.9, 1.2, 0, 0.36, -0.88, 0xf2ecdc); for (const sx of [-1, 1]) { b.add(new THREE.ConeGeometry(0.05, 0.13, 5), 0x2a1a10, sx * 0.09, 0.66, 0.4, 0, 0); for (const z of [-0.25, 0.25]) b.cyl(0.035, 0.03, 0.26, sx * 0.1, 0, z, 0x2a1a10, 6); }
  const g = new THREE.Group(); g.add(b.mesh()); return g;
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
const Mi = { x: 0, z: 0, state: 'wait', tx: 0, tz: 0, aim: null, sp: 0 }, Bo = { x: 0, z: 0, yaw: 0, state: 'idle', t: 0, cd: 0 }, Fx = { x: 0, z: 0, state: 'out' };
function reset() {
  Object.assign(G, { t: 0, time: 0, sniff: 0, sniffOn: false, found: 0, stun: 0, barkCd: 0, boost: 0, camYaw: Math.PI, camHold: 0, zone: -1, endT: 0, strength: 0, hadT: 0, knT: 0, hop: 0, hopV: 0, party: 0, rained: false }); G.hints.clear();
  Object.assign(P, { x: START.x, z: START.z, yaw: Math.PI, speed: 0 }); P.y = H(P.x, P.z);
  for (const it of ITEMS) { it.found = false; it.m.position.y = it.y; }
  Object.assign(Mi, { x: STUMP.x, z: STUMP.z, state: 'wait', aim: null, sp: 0 }); Object.assign(Bo, { x: WALLOW.x, z: WALLOW.z, yaw: 1, state: 'idle', t: 0, cd: 0 }); Object.assign(Fx, { x: DEN.x - 1, z: DEN.z + 3.4, state: 'out' });
  fox.visible = true; sausage.visible = true; beam.visible = false; $('bJump').classList.remove('down'); camera.position.set(P.x + 2.2, P.y + 1.3, P.z - 5.2);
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
  if (G.knT > 0) { G.knT -= dt; const kx = G.knX * dt, kz = G.knZ * dt; if (!blocked(P.x + kx, P.z)) P.x += kx; if (!blocked(P.x, P.z + kz)) P.z += kz; }
  const wet = H(P.x, P.z) < WATER_Y - 0.05; let sp = 0;
  if (play && G.stun <= 0 && ml > 0.05) {
    sp = (G.sniffOn && G.boost <= 0 ? 2.9 : 6.4) * Math.min(1, ml) * (wet ? 0.55 : 1); const dx = mx / ml * sp * dt, dz = mz / ml * sp * dt;
    if (!blocked(P.x + dx, P.z)) P.x += dx; if (!blocked(P.x, P.z + dz)) P.z += dz; P.x = clamp(P.x, -93, 93); P.z = Math.max(P.z, -99);
    P.yaw += angDiff(Math.atan2(mx, mz), P.yaw) * Math.min(1, dt * 10);
    if (G.camHold <= 0) { const d = angDiff(P.yaw, G.camYaw); if (Math.abs(d) < 2.3) G.camYaw += d * Math.min(1, dt * 1.3); }
  }
  P.speed += (sp - P.speed) * Math.min(1, dt * 10); P.y = Math.max(H(P.x, P.z), WATER_Y - 0.42);
  if (wet && play) { hint('h_water'); if (P.speed > 1 && Math.random() < dt * 22) pAlpha.spawn(P.x + (Math.random() - 0.5) * 0.5, WATER_Y + 0.05, P.z + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 1.5, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5, 0.5, 0.08, 0.2, 0.75, 0.85, 0.95, 0.7, 8, 0.5); if (P.speed > 1 && audio.on && Math.random() < dt * 3) audio.splash(0.12); }
  if (win) { P.yaw += angDiff(Math.atan2(STAS.x - P.x, STAS.z - P.z), P.yaw) * Math.min(1, dt * 5); G.hopV -= 16 * dt; G.hop = Math.max(0, G.hop + G.hopV * dt); G.party -= dt; if (G.endT < 5 && G.party <= 0) { G.party = 0.8; G.hopV = 4.2; G.hop = 0.01; audio.bark(0.95 + Math.random() * 0.2); dog.bark(); burst(P.x + (Math.random() - 0.5) * 5, P.y + 2.4 + Math.random(), P.z + (Math.random() - 0.5) * 5, [[5, 3.5, 1], [1.2, 3, 5], [5, 1.2, 1.6]][(Math.random() * 3) | 0], 40); } }
  dog.root.position.set(P.x, P.y + (win ? G.hop : 0), P.z); dog.root.rotation.y = P.yaw; dog.root.rotation.z = G.stun > 0 ? Math.sin(G.t * 40) * 0.12 : 0;
  dog.animate(dt, { speed: P.speed, grounded: !(win && G.hop > 0), vy: G.hopV, sit: G.mode === 'title' ? 1 : 0, happy: win ? 1 : 0.25, pant: !play, lookX: G.sniff * (0.55 + Math.sin(G.t * 11) * 0.06) });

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
  if (Fx.state === 'out') { if (play && Math.hypot(Fx.x - P.x, Fx.z - P.z) < 10) { Fx.state = 'run'; hint('h_foxGone', false); if (audio.on) audio.yip(1.2); } fox.rotation.y = Math.atan2(P.x - Fx.x, P.z - Fx.z); }
  else if (Fx.state === 'run') { const dx = DEN.x - Fx.x, dz = DEN.z + 0.5 - Fx.z, d = Math.hypot(dx, dz); if (d < 0.4) { Fx.state = 'in'; fox.visible = false; } else { Fx.x += dx / d * 9 * dt; Fx.z += dz / d * 9 * dt; fox.rotation.y = Math.atan2(dx, dz); } }
  fox.position.set(Fx.x, H(Fx.x, Fx.z) + (Fx.state === 'run' ? Math.abs(Math.sin(G.t * 16)) * 0.12 : 0), Fx.z);
  { const dx = P.x - Bo.x, dz = P.z - Bo.z, d = Math.hypot(dx, dz) || 1; Bo.cd = Math.max(0, Bo.cd - dt); let v = 0, tx = dx, tz = dz;
    if (Bo.state === 'idle') { Bo.yaw += Math.sin(G.t * 0.7) * dt * 0.3; if (play && d < 11 && Bo.cd <= 0) { Bo.state = 'warn'; Bo.t = 1.1; hint('h_boarWarn', false); buzz(80); if (audio.on) { audio.tone(95, 0.5, 'sawtooth', 0.22, 0.8); audio.tone(120, 0.3, 'sawtooth', 0.16, 0.7, 0.4); } } tx = 0; }
    else if (Bo.state === 'warn') { Bo.t -= dt; if (Bo.t <= 0) { Bo.state = 'charge'; Bo.t = 4; } }
    else if (Bo.state === 'charge') { v = 7.6; Bo.t -= dt; if (Bo.t <= 0 || !play) Bo.state = 'back';
      if (play && d < 1.15) { Bo.state = 'back'; Bo.cd = 8; G.stun = 1; G.knX = dx / d * 7; G.knZ = dz / d * 7; G.knT = 0.45; G.time += 15; pick(T('boarHit')); buzz([120, 60, 120]); $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 300); if (audio.on) audio.yelp(); } }
    else if (Bo.state === 'flee') { v = 9; tx = -dx; tz = -dz; Bo.t -= dt; if (Bo.t <= 0) { Bo.state = 'back'; Bo.cd = 14; } }
    else { tx = WALLOW.x - Bo.x; tz = WALLOW.z - Bo.z; v = 4; if (Math.hypot(tx, tz) < 0.5) { Bo.state = 'idle'; v = 0; Bo.cd = Math.max(Bo.cd, 5); } }
    if (tx || tz) { const l = Math.hypot(tx, tz) || 1; Bo.yaw += angDiff(Math.atan2(tx, tz), Bo.yaw) * Math.min(1, dt * 6); Bo.x += tx / l * v * dt; Bo.z += tz / l * v * dt; }
    boar.position.set(Bo.x, H(Bo.x, Bo.z) + (v ? Math.abs(Math.sin(G.t * 14)) * 0.1 : 0), Bo.z); boar.rotation.y = Bo.yaw; boar.rotation.x = Bo.state === 'warn' ? Math.sin(G.t * 30) * 0.05 : 0; }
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
    stas.position.y = H(STAS.x, STAS.z) + (win ? Math.abs(Math.sin(G.endT * 6)) * 0.14 : 0);
    if (play && d < 2.3) { G.mode = 'win'; G.endT = 0; G.party = 0; G.sniffOn = false; pick(T('stas')); pickT = 3; for (const id of [...HUD, 'hint', 'nCat']) $(id).style.opacity = 0; buzz([60, 40, 60, 40, 120]); if (audio.on) audio.fanfare(); } }

  // ---- the weather closes in; at the end of the time it rains
  if (play) { G.time += dt; if (G.time > TIME - 70 && !G.rained) { G.rained = true; hint('h_rain', false); } if (G.time >= TIME) { G.mode = 'lose'; G.endT = 0; G.sniffOn = false; if (audio.on) audio.night(); } }
  const cl = sm(0.15, 1, G.time / TIME), deep = sm(-45, -85, P.z), fogD = lerp(0.0055, 0.014, cl) + deep * 0.008 + G.sniff * 0.004;
  scene.fog.density = fogD; fogUniforms.uFogDensity.value = fogD; scene.fog.color.setRGB(lerp(0.66, 0.4, cl), lerp(0.76, 0.43, cl), lerp(0.88, 0.47, cl)).multiplyScalar(1 - G.sniff * 0.62); fogUniforms.uFogColor.value.copy(scene.fog.color);
  sun.intensity = lerp(2.7, 0.35, cl); hemi.intensity = lerp(0.3, 0.5, cl); renderer.toneMappingExposure = lerp(1.05, 0.8, cl); scene.environmentIntensity = lerp(0.45, 0.3, cl); overcast.material.opacity = Math.max(cl * 0.96, G.sniff * 0.9); overcast.material.color.copy(scene.fog.color);
  const rain = sm(TIME - 70, TIME, G.time) * (G.mode === 'title' ? 0 : 1);
  if (rain > 0) { let n = rain * 900 * dt; while (n > Math.random()) { n--; pAlpha.spawn(camera.position.x + (Math.random() - 0.5) * 26 + fx * 9, camera.position.y + 5 + Math.random() * 4, camera.position.z + (Math.random() - 0.5) * 26 + fz * 9, wind.x * 2, -17, wind.z * 2, 0.55, 0.1, 0.07, 0.8, 0.86, 0.95, 0.75, 0, 0); } }
  if (Math.random() < dt * 3 && !rain) { const a = Math.random() * 6.28, d = 4 + Math.random() * 16; pAdd.spawn(P.x + Math.cos(a) * d, P.y + 0.6 + Math.random() * 2, P.z + Math.sin(a) * d, wind.x * 0.5, 0.1, wind.z * 0.5, 4, 0.06, 0.03, 1.2, 1.1, 0.7, 0.5 * (1 - G.sniff), 0, 0); }   // pollen and midges in the sun

  // ---- rings, particles, camera, light
  for (const q of rings) if (q.t > 0) { q.t -= dt * 1.1; const e = 1 - q.t; q.m.scale.setScalar(0.3 + e * 3.4); q.m.material.opacity = Math.max(0, q.t) * 0.8; if (q.t <= 0) q.m.visible = false; }
  pAdd.update(dt); pAlpha.update(dt); nose.uniforms.uSniff.value = G.sniff; printU.uTime.value = G.t; printU.uSniff.value = G.sniff * fade; printU.uPos.value.set(P.x, P.y, P.z); printU.uRange.value = range;
  for (const q of marks) { const d = Math.hypot(q.x - P.x, q.z - P.z), o = d < range ? G.sniff * fade * (1 - sm(range * 0.6, range, d)) * sm(1.2, 3, d) * sm(3.5, 6.5, Math.hypot(q.x - camera.position.x, q.z - camera.position.z)) : 0; q.m.visible = o > 0.02; if (q.m.visible) { q.m.material.opacity = o; q.m.position.set(q.x, q.y + Math.sin(G.t * 1.6 + q.ph) * 0.1, q.z); } }
  if (G.mode === 'title') { tmpV.set(P.x + 2.2, P.y + 1.3, P.z - 5.2); look.set(P.x - 0.7, P.y + 0.85, P.z); }
  else if (win) { const a = Math.sin(G.endT * 0.45) * 0.7, cx = (P.x + STAS.x) / 2, cz = (P.z + STAS.z) / 2; tmpV.set(cx + Math.sin(a) * 4.6, P.y + 1.7, cz + Math.cos(a) * 4.6); look.lerp(new THREE.Vector3(cx, P.y + 0.9, cz), Math.min(1, dt * 4)); }
  else { const tall = camera.aspect < 1 ? 1.5 : 0, D = lerp(7 + tall, 5.4 + tall, G.sniff), ht = lerp(3 + tall * 0.8, 2.5 + tall * 0.8, G.sniff); tmpV.set(P.x - fx * D, P.y + ht, P.z - fz * D); look.lerp(new THREE.Vector3(P.x + fx * 1.5, P.y + 0.7, P.z + fz * 1.5), Math.min(1, dt * 8)); }
  tmpV.y = Math.max(tmpV.y, H(tmpV.x, tmpV.z) + 0.8, WATER_Y + 0.8); camera.position.lerp(tmpV, Math.min(1, dt * (G.mode === 'title' ? 2 : 6))); camera.lookAt(look);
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

// ------------------------------------------------------------------ boot
let last = 0, fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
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
  laySmells(); buildWorld(); buildGrass(); buildPrints();
  dog = buildDog(tex, {}); scene.add(dog.root); if (HQ) addFur(dog.root, DOG_FUR);
  cat = buildCat({ scale: 1.2 }); scene.add(cat.root); if (HQ) addFur(cat.root, CAT_FUR);
  stas = buildStas(); stas.position.set(STAS.x, H(STAS.x, STAS.z), STAS.z); scene.add(stas);
  boar = buildBoar(); scene.add(boar); fox = buildFox(); scene.add(fox);
  beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 26, 16, 1, true).translate(0, 13, 0), beamMaterial(0xb060ff, 2.6, RU.uTime)); beam.visible = false; beam.renderOrder = 9; scene.add(beam);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 28), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 6; scene.add(m); rings.push({ m, t: 0 }); }
  pAdd = new Particles(2600, true); pAlpha = new Particles(1400, false); scene.add(pAdd.mesh, pAlpha.mesh);
  reset(); G.mode = 'title'; applyLang();
  $('start').addEventListener('click', startGame);
  $('lang').addEventListener('click', () => { lang = lang === 'pl' ? 'en' : 'pl'; applyLang(); });
  $('again').addEventListener('click', () => { toTitle(); startGame(); });
  $('menu').addEventListener('click', toTitle);
  $('bJump').innerHTML = '<span style="font:normal 38px/1 system-ui, sans-serif">👃</span>'; $('nAlert').querySelector('i').textContent = '👃';
  $('flash').style.background = 'radial-gradient(ellipse at center, rgba(200,30,20,0) 40%, rgba(200,30,20,.55))';
  step(0.016); look.set(P.x - 0.7, P.y + 0.85, P.z); camera.position.set(P.x + 2.2, P.y + 1.3, P.z - 5.2); camera.lookAt(look); renderer.compile(scene, camera); draw();
  window.__scent = { G, P, H, sZ, ROUTE, ITEMS, STAS, samples, Mi, Bo, Fx, input, audio, step, startGame, reset, toTitle, bark, setSniff, blocked, renderer, scene, camera, draw,
    tp: (x, z) => { P.x = x; P.z = z; },
    sim: (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); draw(); return { mode: G.mode, x: +P.x.toFixed(1), z: +P.z.toFixed(1), found: G.found, time: +G.time.toFixed(0), strength: +G.strength.toFixed(2) }; },
    // walks in a straight line towards a point (collisions on, sidestepping what is in the way); returns true when it gets there
    walk: (x, z, max = 40, dt = 1 / 60) => { let stuck = 0; for (let t = 0; t < max && G.mode === 'play'; t += dt) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d < 0.5) { input.wx = input.wz = 0; return true; } const px = P.x, pz = P.z; input.wx = dx / d + (stuck > 0 ? -dz / d * 1.5 : 0); input.wz = dz / d + (stuck > 0 ? dx / d * 1.5 : 0); step(dt); stuck = Math.hypot(P.x - px, P.z - pz) < 0.3 * dt ? 0.6 : stuck - dt; } input.wx = input.wz = 0; return false; } };
  $('title').classList.remove('hidden'); $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 1100);
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

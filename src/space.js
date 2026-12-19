// Level 8 – "Łatka w kosmosie" (Łatka in space).
// Seven little planets, each with its own pull. Łatka runs right round them (the camera turns with her, so "down" is
// always the planet under her paws), gathers three power cells on each to wake its launch pad, and is thrown on to the
// next. Two of the planets are twins close enough to jump between. Half-way there is a stretch with no gravity at all:
// she crosses an asteroid field with a jet pack. On the last planet Mila waits by Staś's rocket, which needs fuelling.
// Everything is made here in code: planets, sky, props, creatures, the rocket.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createTextures, sm, lerp, clamp, rng, fbm, hash } from './textures.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR, CAT_FUR } from './fur.js';
import { buildCat } from './cat.js';
import { Particles, fogUniforms } from './fx.js';
import { AudioSys } from './audio.js';
import { spared } from './testmode.js';
import { record } from './records.js';
import { TILT, askTilt, calibrate } from './tilt.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { plantTrees } from './real.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const $ = (id) => document.getElementById(id);
const TXT = {
  pl: {
    over: 'Poziom 8', title: 'Łatka w kosmosie', start: 'Start!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Mila schowała się w rakiecie Stasia i odleciała między gwiazdy. Łatka zakłada hełm i rusza za nią: z planetki na planetkę, przez pole asteroid z plecakiem odrzutowym, aż do rakiety, którą trzeba zatankować na drogę do domu.',
    keys: 'A / D lub ← → — obrót · W / S lub ↑ ↓ — bieg · Spacja — skok · z plecakiem: strzałki — kierunek, Spacja — ciąg, Shift — hamulec · M — muzyka',
    keys_t: 'Lewy kciuk — bieg i obrót · łapa — skok · z plecakiem: przechylaj telefon — kierunek, łapa (trzymaj) — ciąg',
    k_place: 'Planetka', p0: 'Zielona Górka', p1: 'Serowy Księżyc', p2: 'Bliźniak Fioletowy', p3: 'Bliźniak Turkusowy', p4: 'Lodowa Kula', pj: 'Pole asteroid', p5: 'Żużlowa Kuźnia', p6: 'Planeta Mili',
    bones: (n) => `Kości: ${n}`, time: (t) => `Czas: ${t}`, cellsL: (n, a, b, c) => `Planetka ${n}/7 · ogniwa ${a}/${b}${c}`, jetL: (m) => `Do planety: ${m} m`, bark: 'Hau!', brake: 'Stop',
    h_start: 'Biegnij dookoła planetki i zbierz 3 świecące ogniwa — obudzą wyrzutnię.', h_start_t: 'Biegnij dookoła planetki i zbierz 3 świecące ogniwa — obudzą wyrzutnię.',
    h_pad: 'Wyrzutnia świeci na zielono — wskocz na nią!', h_locked: 'Wyrzutnia śpi. Brakuje ogniw!', h_low: 'Tu grawitacja jest słaba — skacz wysoko po ogniwa!',
    h_twin: 'Bliźniacze planetki są blisko. Stań na świecącym kręgu i skocz na drugą! Różowy przycisk otwiera ogniwo zamknięte w krysztale.', h_ice: 'Ślisko! Na zaspach śniegu łapy trzymają. Kosmiczne ślimaki przeskakuj albo przegoń szczekaniem (H).', h_ice_t: 'Ślisko! Na zaspach śniegu łapy trzymają. Kosmiczne ślimaki przeskakuj albo przegoń szczekaniem („Hau!”).',
    h_jet: 'Nieważkość! Strzałki — kierunek, Spacja — ciąg plecaka. Kości to paliwo — leć po nich i omijaj asteroidy.', h_jet_t: 'Nieważkość! Kciuk — kierunek, trzymaj łapę — ciąg plecaka. Kości to paliwo — leć po nich i omijaj asteroidy.',
    h_tilt: 'Nieważkość! Przechylaj telefon jak kierownicę i od siebie / do siebie — tak lecisz. Trzymaj łapę — ciąg plecaka. Kości to paliwo!',
    ring: 'Dopalacz!', scared: 'Ślimak ucieka!', comet: (n) => `Na ogonie komety! +${n} kości`, medal: (t) => `🏅 Medal za czas! ${t}`, h_comet: 'Kometa! Podskocz, gdy przelatuje nad tobą — zabierze cię na skróty z workiem kości.', h_ring: 'Bramka z małych skał z bursztynowymi światełkami to dopalacz i paliwo — przeleć przez sam środek!',
    h_pond: 'Staw sprężynuje! Skocz z wody, a polecisz dużo wyżej — tak dosięgniesz ogniwa wiszącego nad stawem.', swOn: 'Kryształ pękł! Ogniwo na bliźniaku jest wolne.', h_lockc: 'To ogniwo jest zamknięte w krysztale. Otwiera je różowy przycisk na drugim bliźniaku — szukaj różowego słupa światła.', h_gey: 'Gejzery pary co chwilę wyrzucają wysoko w górę — stań na jednym: przeniesie cię nad lawą i dosięgniesz ogniwa nad nim.', found: 'Jest ogniwo!', puff: 'Puf! Pusty grzyb.',
    h_chute: 'Lodowa rynna! Wskocz na błękitny tor — poniesie cię szybko po rzędzie kości. Ślimaki na torze przeskakuj.', milaRun: 'Mila porwała ostatnie ogniwo!', h_mila: 'Dogoń Milę — po chwili biegu się męczy. Albo szczekaj (H): spłoszona ucieka prosto pod rakietę.', h_mila_t: 'Dogoń Milę — po chwili biegu się męczy. Albo szczekaj („Hau!”): spłoszona ucieka prosto pod rakietę.', milaGot: 'Mam cię, Mila! Ogniwo odzyskane.', milaHome: 'Mila zaniosła ogniwo pod rakietę!', milaShoo: 'Mila zmyka w stronę rakiety!', mapT: 'Twoja podróż', mapL: '🏅 medal za czas · 🦴 złota kość · wyblakłe — jeszcze do zdobycia',
    h_far: 'Za daleko! Wracaj na szlak z kości.', h_lava: 'Gorąco! Omijaj lawę i uciekaj z migających czerwonych kręgów — tam spadnie meteor.', h_rocket: 'Mila! Paliwo do rakiety to 3 ogniwa: dwa schowały się pod wielkimi grzybami (trącaj je; Mila pokaże właściwy), a trzecie… zobaczysz.', h_go: 'Rakieta zatankowana — biegnij do niej!',
    gold: (n) => `Złota kość ${n}/7!`, shield: 'Tarcza!', shieldPop: 'Tarcza pękła — uff!', h_gold: 'Na każdej planetce jest ukryta złota kość. Zajrzyj na drugą stronę!', h_fuel: 'Brak paliwa! Zbieraj kości — to paliwo do plecaka.', cell: 'Ogniwo!', padOn: 'Wyrzutnia gotowa!', fuel: 'Rakieta zatankowana!', jetGot: 'Plecak odrzutowy!', slug: 'Auć! Kosmiczny ślimak!', rock: 'Bum! Asteroida!', lava: 'Auć! Gorąca lawa!', meteor: 'Bum! Meteor!',
    winT: 'Wracamy do domu!', winX: (t, b, s, g, m) => `Łatka i Mila wróciły rakietą Stasia prosto na Ziemię. Czas: ${t} · kości: ${b} · złote kości: ${g}/7 · medale za czas: ${m}/7. ${s}`,
    loseT: 'Zgubiona wśród gwiazd…', loseX: (n) => `Łatka utknęła na planetce ${n} z 7. Hełm jeszcze trzyma — spróbuj jeszcze raz!`,
  },
  en: {
    over: 'Level 8', title: 'Łatka in space', start: 'Lift off!', again: 'Once more', menu: 'Menu',
    story: 'Mila hid in Staś\'s rocket and flew off among the stars. Łatka puts on a helmet and goes after her: from planet to little planet, across an asteroid field with a jet pack, all the way to the rocket, which needs fuelling for the way home.',
    keys: 'A / D or ← → — turn · W / S or ↑ ↓ — run · Space — jump · with the jet pack: arrows — aim, Space — thrust, Shift — brake · M — music',
    keys_t: 'Left thumb — run and turn · paw — jump · with the jet pack: tilt the phone — aim, paw (hold) — thrust',
    k_place: 'Planet', p0: 'Green Knoll', p1: 'Cheese Moon', p2: 'Purple Twin', p3: 'Turquoise Twin', p4: 'Ice Ball', pj: 'Asteroid field', p5: 'Cinder Forge', p6: 'Mila\'s Planet',
    bones: (n) => `Bones: ${n}`, time: (t) => `Time: ${t}`, cellsL: (n, a, b, c) => `Planet ${n}/7 · cells ${a}/${b}${c}`, jetL: (m) => `To the planet: ${m} m`, bark: 'Woof!', brake: 'Stop',
    h_start: 'Run right round the planet and collect 3 glowing cells — they wake the launch pad.', h_start_t: 'Run right round the planet and collect 3 glowing cells — they wake the launch pad.',
    h_pad: 'The launch pad glows green — hop on!', h_locked: 'The pad is asleep. Cells are missing!', h_low: 'Gravity is weak here — jump high for the cells!',
    h_twin: 'The twin planets are close. Stand on the glowing circle and jump across! The pink button opens the cell shut in a crystal.', h_ice: 'Slippery! Paws grip on the snow drifts. Jump over the space slugs, or bark (H) to chase them off.', h_ice_t: 'Slippery! Paws grip on the snow drifts. Jump over the space slugs, or bark (“Woof!”) to chase them off.',
    h_jet: 'No gravity! Arrows — aim, Space — jet thrust. Bones are fuel — follow them and dodge the asteroids.', h_jet_t: 'No gravity! Thumb — aim, hold the paw — jet thrust. Bones are fuel — follow them and dodge the asteroids.',
    h_tilt: 'No gravity! Tilt the phone like a steering wheel, and away from you or towards you — that is how you fly. Hold the paw — jet thrust. Bones are fuel!',
    ring: 'Boost!', scared: 'The slug runs away!', comet: (n) => `Riding the comet! +${n} bones`, medal: (t) => `🏅 Time medal! ${t}`, h_comet: 'A comet! Jump as it passes overhead — it gives you a lift, a short cut and a sack of bones.', h_ring: 'A gate of small rocks with amber lights gives a boost and fuel — fly right through the middle!',
    h_pond: 'The pond is springy! Jump from the water and you fly much higher — that is how to reach the cell hanging over the pond.', swOn: 'The crystal cracked! The cell on the twin is free.', h_lockc: 'This cell is shut in a crystal. The pink button on the other twin opens it — look for the pink pillar of light.', h_gey: 'Steam geysers shoot high up every few seconds — stand on one: it carries you over the lava, and up to the cell above it.', found: 'A cell!', puff: 'Puff! An empty mushroom.',
    h_chute: 'An ice chute! Jump onto the blue track — it carries you fast along a row of bones. Jump over the slugs on it.', milaRun: 'Mila ran off with the last cell!', h_mila: 'Catch Mila — she tires after a short run. Or bark (H): frightened, she runs straight to the rocket.', h_mila_t: 'Catch Mila — she tires after a short run. Or bark (“Woof!”): frightened, she runs straight to the rocket.', milaGot: 'Got you, Mila! The cell is back.', milaHome: 'Mila carried the cell to the rocket!', milaShoo: 'Mila dashes for the rocket!', mapT: 'Your journey', mapL: '🏅 time medal · 🦴 golden bone · faded — still to be won',
    h_far: 'Too far! Back to the trail of bones.', h_lava: 'Hot! Keep off the lava and get out of the flashing red rings — a meteor lands there.', h_rocket: 'Mila! The rocket needs 3 cells: two are hidden under the big mushrooms (bump them; Mila shows the right one), and the third… you will see.', h_go: 'The rocket is fuelled — run to it!',
    gold: (n) => `Golden bone ${n}/7!`, shield: 'A shield!', shieldPop: 'The shield burst — phew!', h_gold: 'Every planet hides one golden bone. Look round the far side!', h_fuel: 'Out of fuel! Collect bones — they fuel the jet pack.', cell: 'A cell!', padOn: 'Launch pad ready!', fuel: 'Rocket fuelled!', jetGot: 'A jet pack!', slug: 'Ouch! A space slug!', rock: 'Bang! An asteroid!', lava: 'Ouch! Hot lava!', meteor: 'Bang! A meteor!',
    winT: 'Homeward bound!', winX: (t, b, s, g, m) => `Łatka and Mila rode Staś's rocket straight back to Earth. Time: ${t} · bones: ${b} · golden bones: ${g}/7 · time medals: ${m}/7. ${s}`,
    loseT: 'Lost among the stars…', loseX: (n) => `Łatka got stuck on planet ${n} of 7. The helmet still holds — try again!`,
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
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a);
const camera = new THREE.PerspectiveCamera(64, 1, 0.2, 9000);
let composer = null;
if (HQ) {                                                    // cells, pads, lava, flames and the sun glow
  const PV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, camera));
  composer.addPass(hazePass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uHeat: { value: 0 }, uTime: { value: 0 } }, vertexShader: PV, fragmentShader: 'uniform sampler2D tDiffuse; uniform float uHeat; uniform float uTime; varying vec2 vUv; void main(){ float hk = uHeat * smoothstep(0.9, 0.2, vUv.y) * 0.001; vec2 hu = vUv + hk * vec2(sin(vUv.y * 120.0 - uTime * 4.5) + sin(vUv.y * 53.0 - uTime * 2.8 + vUv.x * 9.0), 0.5 * cos(vUv.x * 85.0 + uTime * 3.2)); vec4 c = texture2D(tDiffuse, hu); c.rgb = min(max(c.rgb, 0.0), 30.0); if (!(c.r + c.g + c.b < 1e5)) c.rgb = vec3(0.0); gl_FragColor = vec4(c.rgb, 1.0); }' }));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.7, 1.0));
  composer.addPass(new OutputPass());
}
// far planets: the plain ball, and no blades of grass or pebbles (at that distance they are less than a pixel)
const draw = () => { for (const pl of PL) { if (!pl.low) continue; const far = camera.position.distanceTo(pl.c) > pl.R * 4 + 22; pl.mesh.visible = !far; pl.low.visible = far; if (pl.tufts) pl.tufts.visible = !far; }
  if (rocks.meshes) { const ab = tmpV.copy(J1).sub(J0), t = Math.min(1, Math.max(0, tmpV2.copy(camera.position).sub(J0).dot(ab) / ab.lengthSq())), far = P.mode !== 'jet' && tmpV2.copy(J0).addScaledVector(ab, t).distanceTo(camera.position) > 190; for (const m of rocks.meshes) m.geometry = far ? m.userData.lo : m.userData.hi; }
  if (composer) composer.render(); else renderer.render(scene, camera); };
function resize() { const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(pixelRatio); composer.setSize(w, h); } }
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ the little solar system
const V = (x, y, z) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), XA = V(1, 0, 0);
const TW = V(1, 0.25, -0.35).normalize();                                   // the way from one twin to the other
const PL = [
  { key: 'p0', c: V(0, 0, 0), R: 12, g: 17, kind: 'grass', glow: 0x7fc8ff },
  { key: 'p1', c: V(42, 26, -78), R: 9, g: 7, kind: 'cheese', glow: 0xffe9a0 },
  { key: 'p2', c: V(-14, 52, -158), R: 8, g: 10.5, kind: 'purple', glow: 0xc79bff },
  { key: 'p3', c: V(-14, 52, -158).addScaledVector(TW, 8 + 8 + 5.5), R: 8, g: 10.5, kind: 'teal', glow: 0x7ff0e0 },
  { key: 'p4', c: V(64, 30, -262), R: 13, g: 15, kind: 'ice', glow: 0xbfe4ff },
  { key: 'p5', c: V(-40, 120, -770), R: 12, g: 14, kind: 'lava', glow: 0xff8a4a },
  { key: 'p6', c: V(34, 176, -868), R: 14, g: 15, kind: 'home', glow: 0x9fffd0 },
];
for (const p of PL) { p.flat = []; p.craters = []; }
const GRP = [0, 1, 2, 2, 3, 4, 5];                                          // which set of cells each planet belongs to (the twins share one)
const dirTo = (a, b) => b.clone().sub(a).normalize();
const START = V(0.2, 1, 0.35).normalize();
// launch pads: from, to, the spot on the planet (pointing at where it throws her), and where she lands
const PADS = [{ pl: 0, to: 1 }, { pl: 1, to: 2 }, { pl: 3, to: 4 }, { pl: 4, to: 'jet' }, { pl: 5, to: 6 }];
for (const p of PADS) { p.n = dirTo(PL[p.pl].c, PL[p.to === 'jet' ? 5 : p.to].c); if (p.to !== 'jet') p.m = dirTo(PL[p.to].c, PL[p.pl].c); }
const J0 = PL[4].c.clone().addScaledVector(PADS[3].n, 62), M5 = dirTo(PL[5].c, J0), J1 = PL[5].c.clone().addScaledVector(M5, PL[5].R + 12);      // the weightless stretch: from, to
const LAND = [START, PADS[0].m, PADS[1].m, TW.clone().negate(), PADS[2].m, M5, PADS[4].m];        // where she first touches each planet
const ROCKET = (() => { const m = LAND[6].clone().negate(); return m.addScaledVector(perp(m), 0.5).normalize(); })();
function perp(n) { const a = Math.abs(n.y) < 0.8 ? YA : XA; return a.clone().cross(n).normalize(); }
const surf = (i, dir, h = 0, out = V()) => out.copy(PL[i].c).addScaledVector(dir, PL[i].R + hgt(i, dir) + h);      // a spot on the ground (hills and hollows counted)
// the path through the asteroid field: a lazy corkscrew between J0 and J1
const JE1 = perp(dirTo(J0, J1)), JE2 = dirTo(J0, J1).cross(JE1).normalize();
const jetPath = (u, out = V()) => { const k = Math.sin(Math.PI * clamp(u, 0, 1)); return out.copy(J0).lerp(J1, u).addScaledVector(JE1, Math.sin(u * 9.4) * 24 * k).addScaledVector(JE2, Math.sin(u * 6.3 + 1) * 15 * k); };
const JLEN = J0.distanceTo(J1);

const G = { mode: 'load', t: 0, time: 0, lives: 3, bones: 0, inv: 0, shake: 0, endT: 0, hints: new Set(), bot: false, noHit: false, streak: 0, streakT: 0, stage: 0 };
// Łatka: where she is, how she moves, which way she faces, which planet holds her
const P = { p: V(), v: V(), h: V(0, 0, -1), up: V(0, 1, 0), cur: 0, ground: true, mode: 'walk', q: new THREE.Quaternion(), fly: null, hasJet: false, spin: 0 };
let touchShown = null;
const keys = {}, touch = { x: 0, y: 0, jump: false, brake: false }, input = { x: 0, y: 0, thrust: false, brake: false };
const audio = new AudioSys();
let dog, cat, tex, pAdd, lamp, sun, sunGlow, skyG, boneMesh, jetpack, rocket, earth;
const tmpV = V(), tmpV2 = V(), tmpV3 = V(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4(), dummy = new THREE.Object3D(), camUp = V(0, 1, 0), camLook = V(), camY = V(), camOff = V(), lookOff = V(), tmpV4 = V();
var hazePass;      // (made where the renderer is set up, above)
// how the theme sounds in each place
const MOOD = { grass: { tunnel: 0.15, night: 0.85, rev: 0.05 }, cheese: { tunnel: 0.15, night: 0.85, tr: 5, tempo: 0.84, lead: 'flute', rev: 0.25 }, purple: { tunnel: 0.1, night: 0.85, tr: 3, oct: 12, tempo: 1.05, rev: 0.15 }, teal: { tunnel: 0.1, night: 0.85, tr: 3, oct: 12, tempo: 1.05, rev: 0.15 },
  ice: { tunnel: 0.1, night: 0.85, tr: 7, oct: 12, tempo: 0.78, sparse: true, rev: 0.4 }, jet: { tunnel: 0.9, night: 1, vol: 0.4, tempo: 0.7, sparse: true, rev: 0.6 }, lava: { tunnel: 0.3, night: 0.2, tr: -5, tempo: 1.1, heavy: true, drums: 1.3, rev: 0.12 }, home: { tunnel: 0, night: 0.4, rev: 0.05 } };
const golds = [], shields = [], CATH = { d: V(), home: V(), meow: 0 }, TUN = { c: V(), q: new THREE.Quaternion(), qi: new THREE.Quaternion(), R: 10, r: 4, k: 2.4, m: null };
const snowAt = (a, b) => sm(0.53, 0.6, a) * sm(0.42, 0.5, b + (a - 0.5));      // where snow lies on the ice planet (paws grip there)
let aura = null, fuelEl = null;
const cells = [], bones = [], slugs = [], obstacles = PL.map(() => []), lavas = [], meteors = [], rocks = [], padM = [], markers = [];
const SUN = V(0.55, 0.62, 0.56).normalize();
// the level in seven stretches (the twins count as one, the flight through the asteroids as one), each with a time to beat for a medal
const PAR = [20, 32, 36, 40, 30, 26, 30], SEG = [0, 1, 2, 2, 3, 5, 6];
const hugP = new THREE.Vector3(); const CHUTES = []; let MC = null, mapEl = null;      // ice chutes on the ice planet; the cell Mila runs off with; the map on the last screen
const HI = new Map(), GEY = [], SHR = [], SW = { dir: null, on: false, cell: null };      // cells hung high (over a pond, over a geyser); geysers; big mushrooms; the switch on the twins
const rings = [], crystals = [], COM = { e1: V(), e2: V(), a: 0, p: V(), v: V(0, 0, 1), m: null, ride: false, cd: 0 };
let catMark = null, medEl = null, medT = 0, crackEl = null, jetLight = null, giant = null, skyM = null, cheeseRing = null, flies = null, spdEl = null, inCab = false, cabCut = false;
const STARS = [], ORBS = [], POP = [], COM_U = { value: new THREE.Vector3() }, skyC = new THREE.Color(1, 1, 1);
const SKYT = { grass: [1, 1, 1], cheese: [1.3, 1.12, 0.78], purple: [1.2, 0.85, 1.4], teal: [0.78, 1.25, 1.25], ice: [0.72, 0.98, 1.5], lava: [1.75, 0.82, 0.5], home: [0.9, 1.15, 0.95], jet: [1, 1, 1.1] };      // the gas between the stars takes a little of each planet's colour

// ------------------------------------------------------------------ building
const randDir = (r) => { const z = 2 * r() - 1, a = 6.2832 * r(), s = Math.sqrt(1 - z * z); return V(s * Math.cos(a), z, s * Math.sin(a)); };
function pickDirs(r, n, minAng, avoid, ok) { const out = [], cm = Math.cos(minAng); for (let tries = 0; out.length < n && tries < 4000; tries++) { const d = randDir(r); if (avoid.every((a) => a.dot(d) < cm) && out.every((a) => a.dot(d) < cm) && (!ok || ok(d))) out.push(d); } return out; }
const orient = (dir, spin = 0, out = new THREE.Quaternion()) => out.setFromUnitVectors(YA, dir).multiply(tmpQ.setFromAxisAngle(YA, spin));
const tint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const n3 = (x, y, z, o, s) => (fbm(x + 11, y + 7, o, s) + fbm(y + 3, z + 19, o, s + 1) + fbm(z + 5, x + 13, o, s + 2)) / 3;      // noise with no seam on a ball

// ---- the lie of the land: every planet has hills and hollows of its own. relief() gives the height of the ground above
// the plain ball at a spot (and leaves in RF what the painter needs to know about it); hgt() also levels the places
// where something stands (pads, landing spots, lava pools, the rocket).
const RF = { a: 0, b: 0, m: 0, r: 0 };
function relief(i, x, y, z) {
  const pl = PL[i], k = pl.kind, s = 40 + i * 13, a = n3(x * 1.6, y * 1.6, z * 1.6, 3, s), b = n3(x * 5, y * 5, z * 5, 3, s + 9); let h = 0, m = 0;
  if (k === 'grass' || k === 'home') { const r = (a - pl.wl) * 7; RF.r = r; if (r < 0) { m = 1; h = -0.1 - 0.24 * sm(0, 0.6, -r); } else h = sm(pl.kn, pl.kn + 0.8, r) * 0.5 + ((b - 0.5) * 0.22 - 0.1 * sm(0.25, 0, r)) * sm(0, 0.3, r) - 0.1 * (1 - sm(0, 0.3, r)); }      // a ball still: a few low knolls, and shallow ponds
  else if (k === 'cheese') { const pit = sm(0.57, 0.64, b); h = -pit * 0.14; m = pit * 0.6;                                        // holes, as cheese should have
    for (const c of pl.craters) { const dt = x * c.d.x + y * c.d.y + z * c.d.z; if (dt < c.co) continue; const t = Math.acos(Math.min(1, dt)) / c.ang, bowl = 1 - sm(0.4, 1, t); h += c.dep * (0.36 * Math.exp(-(((t - 1.05) / 0.2) ** 2)) - bowl); if (bowl > m) m = bowl; } }
  else if (k === 'purple' || k === 'teal') { let q = (a - 0.5) * 13; q = clamp(q > 0 ? Math.max(0, q - 1.1) : Math.min(0, q + 1.3), -1, 2); const fl = Math.floor(q), fr = q - fl; h = (fl + sm(0.3, 0.7, fr)) * 0.26; m = sm(0.15, 0.5, fr) * sm(0.85, 0.5, fr); RF.r = fl; }      // level ground, with a crystal terrace or a sunken floor here and there
  else if (k === 'ice') { m = sm(0.022, 0, Math.abs(b - 0.5)); h = (a - 0.5) * 0.7 - m * 0.06; }                                  // all but smooth, with hairline cracks
  else { const c = n3(x * 3 + 2, y * 3, z * 3, 3, s + 5); m = sm(0.03, 0, Math.abs(a - 0.5)); h = sm(0.56, 0.68, c) * 0.55 + (b - 0.5) * 0.45 - m * 0.28; RF.r = c; }      // rough underfoot, a few slag heaps, lava running in shallow grooves
  RF.a = a; RF.b = b; RF.m = m; return h;
}
function hgt3(i, x, y, z) { let h = relief(i, x, y, z); for (const f of PL[i].flat) { const dt = x * f.d.x + y * f.d.y + z * f.d.z; if (dt > f.c1) h = lerp(h, f.h, sm(f.c1, f.c0, dt)); } return h; }
function hgt(i, d) { return hgt3(i, d.x, d.y, d.z); }
function addFlat(i, d, r) { const R = PL[i].R; PL[i].flat.push({ d: d.clone(), h: hgt(i, d), c0: Math.cos(r / R), c1: Math.cos((r + 2.2) / R) }); }
for (let i = 0; i < PL.length; i++) { const pl = PL[i]; pl.wl = pl.kn = 0; if (pl.kind !== 'grass' && pl.kind !== 'home') continue; const r = rng(31 + i), as = []; for (let k = 0; k < 3000; k++) { const d = randDir(r); as.push(n3(d.x * 1.6, d.y * 1.6, d.z * 1.6, 3, 40 + i * 13)); } as.sort((a, b) => a - b); pl.wl = as[300]; pl.kn = (as[2520] - pl.wl) * 7; }      // ponds fill the lowest tenth of the land, knolls stand on the highest sixth
const firm = (i) => (d) => { relief(i, d.x, d.y, d.z); const k = PL[i].kind; return !((k === 'grass' || k === 'home' || k === 'cheese') && RF.m > 0.2); };      // not in a pond, not in a hole

let grain = null;
function grainTex(rx, ry) {      // fine grain that repeats without a seam, to roughen the ground close up
  if (!grain) { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    const pn = (x, y, p, s) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), w = (q) => ((q % p) + p) % p, A = hash(w(ix), w(iy), s), B = hash(w(ix + 1), w(iy), s), C = hash(w(ix), w(iy + 1), s), D = hash(w(ix + 1), w(iy + 1), s); return A + (B - A) * ux + (C - A) * uy + (A - B - C + D) * ux * uy; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 0.4 * pn(x / 32, y / 32, 8, 1) + 0.3 * pn(x / 16, y / 16, 16, 2) + 0.2 * pn(x / 8, y / 8, 32, 3) + 0.1 * pn(x / 4, y / 4, 64, 4), i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v * 255; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); grain = new THREE.CanvasTexture(c); }
  const t = grain.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return t;
}
function planetTex(i) {
  const kind = PL[i].kind, W = HQ ? 1024 : 512, H = W / 2, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const c = mk(), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, rc = mk(), rim = rc.getContext('2d').createImageData(W, H), rd = rim.data, pr = rng(700 + i);
  let e = null, ed = null; if (kind === 'lava' || kind === 'purple' || kind === 'teal') { e = mk(); ed = e.getContext('2d').createImageData(W, H); }
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const lo = x / W * 6.2832, la = (y / H - 0.5) * 3.1416, cl = Math.cos(la), nx = cl * Math.cos(lo), ny = Math.sin(la), nz = cl * Math.sin(lo);
    const WATER = 0, KN = PL[i].kn, h = relief(i, nx, ny, nz), a = RF.a, b = RF.b, m = RF.m, r = RF.r; let col, em = 0, ro = 0.92;
    if (kind === 'grass' || kind === 'home') { const G = kind === 'grass';
      col = mix(G ? [44, 102, 44] : [30, 128, 120], G ? [136, 188, 76] : [156, 216, 120], sm(WATER, KN + 0.5, r)); col = mix(col, G ? [38, 88, 40] : [24, 104, 104], sm(0.5, 0.4, b) * 0.45);      // darker in the dips, lighter on the hills
      if (G) col = mix(col, [150, 122, 78], sm(0.57, 0.63, b) * 0.65); else col = mix(col, [236, 150, 190], sm(0.58, 0.64, b) * 0.85);      // bare earth / pink meadows
      col = mix(col, G ? [156, 150, 138] : [244, 236, 204], sm(KN + 0.5, KN + 1.1, r) * 0.8);                                                    // stony tops
      col = mix(col, G ? [218, 200, 144] : [240, 224, 196], sm(WATER + 0.2, WATER + 0.03, r));                                     // a sandy shore
      if (m) { col = mix(col, G ? [96, 132, 110] : [150, 126, 170], sm(0, 0.6, -r) * 0.8); ro = 0.75; } }      // the bed of a pond: wet sand going darker as it deepens (the water itself is laid over it)
    else if (kind === 'cheese') { col = mix([230, 176, 52], [251, 224, 116], sm(0.38, 0.62, a)); col = mix(col, [166, 108, 24], Math.min(1, m) * 0.85); ro = 0.62 + m * 0.3; }
    else if (kind === 'purple' || kind === 'teal') { const A = kind === 'purple' ? [[46, 26, 84], [150, 100, 206]] : [[14, 70, 82], [84, 196, 182]]; col = mix(A[0], A[1], clamp(0.38 + r * 0.24 + (b - 0.5) * 0.9, 0, 1)); col = mix(col, A[0], m * 0.6);
      em = Math.max(sm(0.016, 0.0, Math.abs(b - 0.5)) * 0.5, sm(0.75, 1, m) * 0.85); col = mix(col, [240, 230, 255], em * 0.6); ro = 0.42 + m * 0.4; }      // every step up glows along its edge
    else if (kind === 'ice') { const snow = snowAt(a, b); col = mix([58, 128, 196], [168, 214, 240], sm(0.38, 0.62, b)); col = mix(col, [226, 244, 255], m * 0.85); col = mix(col, [247, 251, 255], snow); ro = 0.07 + snow * 0.75 + m * 0.2; }      // blue glass ice, white cracks, drifts of snow
    else { const wide = sm(0.1, 0.03, Math.abs(a - 0.5)); col = mix([32, 26, 28], [124, 102, 94], sm(0.36, 0.64, r)); col = mix(col, [16, 10, 10], wide * 0.75); em = m; col = mix(col, [255, 130, 34], em); ro = 0.95 - wide * 0.5; }
    const q = (y * W + x) * 4, gr = (pr() - 0.5) * 12; d[q] = col[0] + gr; d[q + 1] = col[1] + gr; d[q + 2] = col[2] + gr; d[q + 3] = 255; rd[q] = rd[q + 1] = rd[q + 2] = ro * 255; rd[q + 3] = 255;
    if (ed) { const o = ed.data, k = em * 255; if (kind === 'lava') { o[q] = k; o[q + 1] = k * (0.36 + 0.3 * em * em); o[q + 2] = k * 0.08; } else if (kind === 'purple') { o[q] = k * 0.7; o[q + 1] = k * 0.4; o[q + 2] = k; } else { o[q] = k * 0.3; o[q + 1] = k; o[q + 2] = k * 0.85; } o[q + 3] = 255; }
  }
  g.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  rc.getContext('2d').putImageData(rim, 0, 0); const roughnessMap = new THREE.CanvasTexture(rc); roughnessMap.anisotropy = 4;
  let emissiveMap = null; if (e) { e.getContext('2d').putImageData(ed, 0, 0); emissiveMap = new THREE.CanvasTexture(e); emissiveMap.colorSpace = THREE.SRGBColorSpace; }
  return { map, roughnessMap, emissiveMap };
}
// molten rock that moves: dark crust drifting on a bright flow, hottest at the shore
function lavaMat() {
  return new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vP; varying vec2 vO; void main(){ vP = position.xz / 1.7; vO = modelMatrix[3].xz * 0.37; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime; varying vec2 vP; varying vec2 vO;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fb(vec2 p){ return 0.5 * n(p) + 0.3 * n(p * 2.1 + 3.0) + 0.2 * n(p * 4.3 + 7.0); }
      void main(){ float t = uTime, r = length(vP); vec2 p = vP * 2.4 + vO; vec2 q = p + 0.9 * vec2(fb(p + vec2(0.0, t * 0.35)), fb(p + vec2(5.2, -t * 0.3)));
        float v = fb(q * 1.4 + vec2(t * 0.16, -t * 0.11)), crust = smoothstep(0.46, 0.6, v), hot = smoothstep(0.44, 0.24, v);
        vec3 c = mix(vec3(2.2, 0.36, 0.03), vec3(3.6, 1.7, 0.3), hot); c = mix(c, vec3(0.2, 0.02, 0.005), crust * 0.92);
        c += vec3(1.3, 0.25, 0.02) * smoothstep(0.62, 1.0, r) * (0.65 + 0.35 * sin(t * 5.0)); c *= 0.82 + 0.18 * sin(t * 2.6 + v * 9.0);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
function lavaTeeth() { const r = rng(55), gs = []; for (let k = 0; k < 15; k++) { const a = k / 15 * 6.2832 + r() * 0.2, h = 0.35 + r() * 0.75, g = new THREE.ConeGeometry(0.2 + r() * 0.16, h, 5).translate(0, h / 2 - 0.08, 0).rotateZ(-0.45 - r() * 0.3).rotateY(-a).translate(Math.cos(a) * 1.82, 0, Math.sin(a) * 1.82); gs.push(g); } return mergeGeometries(gs); }
// where a meteor is about to land: a red patch that flashes faster and faster, rings rushing in to its middle, turning hazard marks round its edge, and one bright ring closing as the stone comes down
function warnMat() {
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz / 2.3; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uTime; uniform float uFade; varying vec2 vP;
      void main(){ float r = length(vP), a = atan(vP.y, vP.x); if (r > 1.0) discard;
        float fill = 0.16 + 0.3 * uT, waves = smoothstep(0.6, 1.0, sin((r * 4.0 + uTime * 5.0) * 3.1416)) * 0.35;
        float marks = step(0.8, r) * step(0.0, sin(a * 9.0 + uTime * 4.0)), edge = smoothstep(0.95, 1.0, r);
        float rr = 1.0 - uT, closing = smoothstep(0.09, 0.0, abs(r - rr)) * step(uT, 0.999), xh = (smoothstep(0.03, 0.0, abs(vP.x)) + smoothstep(0.03, 0.0, abs(vP.y))) * step(r, 0.45) * 0.6;
        float blink = 0.55 + 0.45 * sin(uTime * (9.0 + 34.0 * uT * uT));
        float k = (fill + waves + marks * 0.75 + edge + xh) * blink + closing * 1.4;
        vec3 c = mix(vec3(1.5, 0.07, 0.03), vec3(2.2, 1.0, 0.12), clamp(closing + marks * 0.3, 0.0, 1.0));
        gl_FragColor = vec4(c * k * uFade, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
// shallow water lying in the ponds: it swells gently by itself, glints in the sun, and carries the waves her paws make
const WL = -0.055, RIP = Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, -99)), WATER_U = { uTime: { value: 0 }, uRip: { value: RIP }, uSun: { value: SUN }, uDog: { value: V() }, uDog2: { value: V() } }, GRASS_U = { uDog: { value: V(0, 9999, 0) } };
let ripK = 0;
function ripple(p, c) { RIP[ripK = (ripK + 1) % RIP.length].set(p.x - c.x, p.y - c.y, p.z - c.z, G.t); }
function buildWater(i) {
  const pl = PL[i], sw = HQ ? 260 : 180, g = new THREE.SphereGeometry(1, sw, sw * 0.58 | 0), pos = g.attributes.position, dep = new Float32Array(pos.count), R = pl.R + WL;
  for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k); dep[k] = WL - hgt3(i, x, y, z); pos.setXYZ(k, x * R, y * R, z * R); }
  const ix = g.index.array, keep = []; for (let k = 0; k < ix.length; k += 3) if (dep[ix[k]] > -0.04 || dep[ix[k + 1]] > -0.04 || dep[ix[k + 2]] > -0.04) keep.push(ix[k], ix[k + 1], ix[k + 2]);
  g.setIndex(keep); g.setAttribute('aD', new THREE.BufferAttribute(dep, 1)); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const home = pl.kind === 'home', mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...WATER_U, uShallow: { value: new THREE.Color(home ? 0xb7a2f0 : 0x6fd2d6) }, uDeep: { value: new THREE.Color(home ? 0x4a3cae : 0x1560a4) } },
    vertexShader: 'attribute float aD; varying vec3 vP; varying vec3 vW; varying float vD; void main(){ vP = position; vD = aD; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime; uniform vec4 uRip[10]; uniform vec3 uSun; uniform vec3 uDog; uniform vec3 uDog2; uniform vec3 uShallow; uniform vec3 uDeep; varying vec3 vP; varying vec3 vW; varying float vD;
      void main(){ vec3 N = normalize(vP), g = vec3(0.0); float crest = 0.0;
        vec3 k1 = vec3(2.1, 1.3, -1.7), k2 = vec3(-1.4, 2.6, 1.1), k3 = vec3(3.9, -2.2, 2.9), k4 = vec3(-5.1, 3.7, 4.3);
        g += k1 * 0.012 * cos(dot(vP, k1) * 1.6 + uTime * 1.3) + k2 * 0.010 * cos(dot(vP, k2) * 2.1 - uTime * 1.7) + k3 * 0.007 * cos(dot(vP, k3) * 2.4 + uTime * 2.3) + k4 * 0.004 * cos(dot(vP, k4) * 2.9 - uTime * 3.1);
        float wob = 0.10 * sin(dot(vP, vec3(2.3, 1.1, 1.9)) * 1.7 + 1.0) + 0.07 * sin(dot(vP, vec3(-1.3, 2.9, 2.2)) * 2.6) + 0.035 * sin(dot(vP, vec3(4.1, -3.3, 5.2)) * 2.2 + uTime * 0.7);      // no wave travels at quite the same speed everywhere, so no ring stays a perfect circle
        for (int i = 0; i < 10; i++) { float age = uTime - uRip[i].w; if (age < 0.0 || age > 3.4) continue; vec3 dv = vP - uRip[i].xyz; float d = length(dv) + 0.001, x = d * (1.0 + wob) - age * 1.45;
          float e = exp(-x * x * (x > 0.0 ? 5.0 : 0.8)), amp = 0.085 * exp(-age * 1.0) / (0.55 + d) * smoothstep(0.0, 0.18, age), ph = x * 13.0; g += dv / d * amp * 9.0 * cos(ph) * e; crest += amp * max(sin(ph), 0.0) * e; }
        vec3 n = normalize(N - (g - N * dot(g, N)) * 1.3), V = normalize(cameraPosition - vW); float day = smoothstep(-0.2, 0.25, dot(N, uSun)), diff = max(dot(n, uSun), 0.0), fres = pow(1.0 - max(dot(n, V), 0.0), 3.0), deep = smoothstep(0.02, 0.26, vD);
        float spec = pow(max(dot(reflect(-uSun, n), V), 0.0), 120.0) * 3.5 + pow(max(dot(reflect(-uSun, n), V), 0.0), 18.0) * 0.25;
        vec3 Rf = reflect(-V, n); float ru = max(dot(Rf, N), 0.0);      // what the water mirrors: the sky, lighter towards the horizon, and the clouds drifting over
        vec3 sky = mix(vec3(0.42, 0.62, 0.95), vec3(0.06, 0.09, 0.24), smoothstep(0.0, 0.7, ru)) * (0.2 + 0.8 * day);
        float cl = smoothstep(0.35, 0.85, sin(dot(vP + Rf * 5.5, vec3(0.9, 0.5, 0.7)) + uTime * 0.06) * sin(dot(vP + Rf * 5.5, vec3(-0.6, 0.8, 0.4)) * 1.3 + 2.0)); sky = mix(sky, vec3(0.95) * (0.25 + 0.75 * day), cl * 0.55);
        vec3 c = mix(uShallow, uDeep, deep) * (0.22 + 0.9 * diff); c = mix(c, sky, clamp(0.1 + fres * 0.85, 0.0, 1.0)); c += vec3(1.0, 0.96, 0.88) * spec * day + vec3(1.0) * crest * 2.2 * (0.3 + 0.7 * day);
        gl_FragColor = vec4(c, smoothstep(0.0, 0.045, vD) * clamp(0.42 + deep * 0.34 + fres * 0.3 + crest * 4.0, 0.0, 0.96));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(g, mat); m.position.copy(pl.c); m.renderOrder = 1; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), pl.R + 1); scene.add(m); pl.water = m;
}
function cloudTex(seed) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const lo = x / W * 6.2832, la = (y / H - 0.5) * 3.1416, cl = Math.cos(la), nx = cl * Math.cos(lo), ny = Math.sin(la), nz = cl * Math.sin(lo), f = n3(nx * 2.2, ny * 2.2, nz * 2.2, 4, seed), w = n3(nx * 6, ny * 6, nz * 6, 3, seed + 4), i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 * 0.8 * sm(0.55, 0.66, f + (w - 0.5) * 0.25); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// small things underfoot, so the ground is not bare close up: tufts of grass on the green planets, crumbs, cinders, splinters of ice and crystal on the others
let TUFT = null;
function tuftGeo() { if (TUFT) return TUFT; const r = rng(12), pos = [], col = [], nor = [];      // a tuft: blades that widen at the foot, bend over at the tip and take the light like the ground under them
  for (let k = 0; k < (HQ ? 7 : 4); k++) { const a = r() * 6.28, h = 0.16 + r() * 0.24, w = 0.022 + r() * 0.016, lx = Math.cos(a), lz = Math.sin(a), ox = (r() - 0.5) * 0.2, oz = (r() - 0.5) * 0.2, lean = 0.05 + r() * 0.13, mx = ox + lx * lean * 0.35, mz = oz + lz * lean * 0.35, tx = ox + lx * lean, tz = oz + lz * lean, t = 0.86 + r() * 0.28;
    const A = [ox - lz * w, 0, oz + lx * w], B = [ox + lz * w, 0, oz - lx * w], C = [mx - lz * w * 0.7, h * 0.55, mz + lx * w * 0.7], D = [mx + lz * w * 0.7, h * 0.55, mz - lx * w * 0.7], E = [tx, h, tz];
    const tri = [[A, 0.58], [B, 0.58], [C, 0.9], [B, 0.58], [D, 0.9], [C, 0.9], [C, 0.9], [D, 0.9], [E, 1.18]]; for (let j = 0; j < 9; j += 3) tri.push(tri[j + 1], tri[j], tri[j + 2]);      // each face both ways round, so the far side is lit like the near one
    for (const [q, c] of tri) { pos.push(q[0], q[1], q[2]); col.push(c * t, c * t, c * t * 0.92); nor.push(lx * 0.25, 0.95, lz * 0.25); } }
  TUFT = new THREE.BufferGeometry(); TUFT.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); TUFT.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); TUFT.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return TUFT; }
function litter(i, keep) {
  const pl = PL[i], k = pl.kind, r = rng(4000 + i), green = k === 'grass' || k === 'home', n = Math.round((green ? (HQ ? 6000 : 2400) : (HQ ? 800 : 400)) * (pl.R / 12) ** 2), dry = firm(i), cm = Math.cos(2.6 / pl.R);
  const geo = green ? tuftGeo() : new THREE.IcosahedronGeometry(0.07, 0).scale(1, 0.6, 1), mat = green ? new THREE.MeshStandardMaterial({ color: k === 'grass' ? 0x6cbf4a : 0x58c9a0, vertexColors: true, roughness: 0.9 }) : new THREE.MeshStandardMaterial({ color: { cheese: 0xe9b848, purple: 0xb98cff, teal: 0x7ff0df, ice: 0xdff2ff, lava: 0x2a2224 }[k], roughness: k === 'ice' ? 0.2 : 0.9, flatShading: true, emissive: k === 'purple' ? 0x4a20a0 : k === 'teal' ? 0x108878 : 0x000000 });
  if (green) mat.onBeforeCompile = (sh) => { sh.uniforms.uDog = GRASS_U.uDog;      // the grass leans away from her paws as she runs through it
    sh.vertexShader = 'uniform vec3 uDog;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n mvPosition = instanceMatrix * mvPosition;\n#endif\n vec4 wpG = modelMatrix * mvPosition; vec3 ddG = wpG.xyz - uDog; float llG = length(ddG); wpG.xyz += ddG / max(llG, 0.001) * (1.0 - smoothstep(0.12, 0.85, llG)) * 0.3 * clamp(position.y * 3.5, 0.0, 1.0);\n mvPosition = viewMatrix * wpG; gl_Position = projectionMatrix * mvPosition;'); };
  const m = new THREE.InstancedMesh(geo, mat, n); m.receiveShadow = true; let q = 0;
  for (let t = 0; q < n && t < n * 4; t++) { const d = randDir(r); if (!dry(d) || (green && RF.r < 0.4) || keep.some((a) => a.dot(d) > cm)) continue; surf(i, d, -0.02, dummy.position); orient(d, r() * 6.28, dummy.quaternion); dummy.scale.setScalar(green ? 0.38 + r() * 0.5 : 0.5 + r() * 1.6); dummy.updateMatrix(); m.setMatrixAt(q++, dummy.matrix); }      // no grass in the water, nor on the wet sand beside it
  m.count = q; dummy.scale.setScalar(1); scene.add(m); pl.tufts = m;
}
// marks she leaves: rings spreading on the ponds, paw prints and long scratches on the ice
// what her paws leave on each kind of ground: prints (colour of the mark), and what they kick up (colour, life, size from and to, how many, how high, how solid)
const MARK = { ice: [0.55, 0.55, 0.55], cheese: [0.4, 0.32, 0.13], lava: [0.9, 0.26, 0.04], purple: [0.4, 0.2, 0.8], teal: [0.15, 0.6, 0.5] };
const DUST = { cheese: [1.5, 1.2, 0.45, 0.7, 0.14, 0.5, 2, 0.8, 0.3], lava: [5, 1.6, 0.3, 0.5, 0.07, 0.02, 3, 2.6, 1], grass: [0.5, 1.5, 0.4, 0.45, 0.07, 0.03, 2, 2, 0.8], home: [0.4, 1.5, 1, 0.45, 0.07, 0.03, 2, 2, 0.8], purple: [2.2, 1.2, 4, 0.5, 0.07, 0.02, 2, 1.6, 0.9], teal: [0.8, 3, 2.6, 0.5, 0.07, 0.02, 2, 1.6, 0.9] };
const FX = { tint: [], deb: [], debK: 0, star: null, waves: [], dustT: 0, starT: 3, ringT: 0, splT: 0, marks: null, mark: [], mk: 0, markT: 0, side: 1, streak: null, st: [] };
function buildFx() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#fff';      // left half: a paw; right half: two scratch lines
  g.beginPath(); g.ellipse(32, 24, 13, 11, 0, 0, 6.3); g.fill(); for (const [x, y] of [[14, 40], [26, 50], [38, 50], [50, 40]]) { g.beginPath(); g.ellipse(x, y, 5, 6.5, 0, 0, 6.3); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(80, 0, 5, 64); g.fillRect(106, 0, 5, 64);
  const t = new THREE.CanvasTexture(c), N = 96, pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), uv = new Float32Array(N * 2), mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aHalf;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv.x = vMapUv.x * 0.5 + aHalf * 0.5;'); };
  pg.setAttribute('aHalf', new THREE.InstancedBufferAttribute(new Float32Array(N), 1)); FX.marks = new THREE.InstancedMesh(pg, mat, N); FX.marks.frustumCulled = false; FX.marks.renderOrder = 2; dummy.scale.setScalar(0.0001); dummy.updateMatrix(); for (let k = 0; k < N; k++) { FX.marks.setMatrixAt(k, dummy.matrix); FX.marks.setColorAt(k, new THREE.Color(0, 0, 0)); FX.mark.push(0); } dummy.scale.setScalar(1); scene.add(FX.marks);
  // lines of light that rush past when she flies fast
  const sg = new THREE.BoxGeometry(0.035, 0.035, 1), sm2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2, 2.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); FX.streak = new THREE.InstancedMesh(sg, sm2, 70); FX.streak.frustumCulled = false; FX.streak.visible = false; scene.add(FX.streak); const r = rng(5); for (let k = 0; k < 70; k++) FX.st.push({ a: r() * 6.28, rad: 2.2 + r() * 9, z: -12 + r() * 60, l: 0.6 + r() });
}
const tmpC = new THREE.Color();
function stepFx(dt, play) {
  const walk = play && P.mode === 'walk', kind = PL[P.cur].kind, sp = P.v.length(); let wet = false;
  if (walk && (kind === 'grass' || kind === 'home')) { relief(P.cur, P.up.x, P.up.y, P.up.z); wet = RF.m > 0; }
  if (walk && wet && P.cur === 0) hint('h_pond');
  if (walk && wet && P.ground && !FX.wasWet) { ripple(P.p, PL[P.cur].c); ripple(tmpV.copy(P.p).addScaledVector(P.h, 0.3), PL[P.cur].c); for (let k = 0; k < 16; k++) { tmpV.copy(perp(P.up)).applyAxisAngle(P.up, Math.random() * 6.28).multiplyScalar(1 + Math.random() * 2).addScaledVector(P.up, 2 + Math.random() * 3); pAdd.spawn(P.p.x, P.p.y, P.p.z, tmpV.x, tmpV.y, tmpV.z, 0.6, 0.14, 0.03, 1.4, 1.9, 2.2, 0.9, 0, 0.5); } if (audio.on) audio.splash(0.3); }
  FX.wasWet = wet && P.ground;
  if (walk && wet && P.ground && sp > 1.2) { FX.ringT -= dt; if (FX.ringT <= 0) { FX.ringT = 0.17; ripple(tmpV.copy(P.p).addScaledVector(P.h, 0.25).addScaledVector(tmpV2.copy(P.up).cross(P.h), (Math.random() - 0.5) * 0.3), PL[P.cur].c); if (audio.on && (FX.splT = (FX.splT + 1) % 2) === 0) audio.splash(0.12); }      // paws in the pond
    for (let k = 0; k < 2; k++) if (Math.random() < dt * 40) { tmpV.copy(P.h).applyAxisAngle(P.up, (Math.random() - 0.5) * 2.4).multiplyScalar(-1 - Math.random() * 1.5).addScaledVector(P.up, 1.6 + Math.random() * 2.2); pAdd.spawn(P.p.x, P.p.y, P.p.z, tmpV.x, tmpV.y, tmpV.z, 0.45, 0.1, 0.02, 1.4, 1.9, 2.2, 0.9, 0, 0.5); } }
  WATER_U.uTime.value = G.t; WATER_U.uDog.value.copy(P.p).addScaledVector(P.up, 0.32); WATER_U.uDog2.value.copy(P.p).addScaledVector(P.up, 0.5).addScaledVector(P.h, 0.3); GRASS_U.uDog.value.copy(P.p);
  // on the ice: prints where she runs, scratches where she slides
  if (walk && MARK[kind] && P.ground && sp > 1) { FX.markT -= dt * sp; if (FX.markT <= 0) { const vd = tmpV.copy(P.v).normalize(), slide = kind === 'ice' && (vd.dot(P.h) < 0.93 || input.y <= 0), k = FX.mk = (FX.mk + 1) % FX.mark.length; FX.markT = slide ? 0.5 : 0.42; FX.side = -FX.side;
      const z = slide ? vd : tmpV2.copy(P.h), x = tmpV3.copy(P.up).cross(z).normalize(); tmpM.makeBasis(x, P.up, tmpV2.copy(x).cross(P.up)); dummy.quaternion.setFromRotationMatrix(tmpM); dummy.position.copy(P.p).addScaledVector(P.up, 0.02).addScaledVector(x, slide ? 0 : FX.side * 0.09); dummy.scale.set(slide ? 0.3 : 0.2, 1, slide ? 0.75 : 0.2); dummy.updateMatrix(); FX.marks.setMatrixAt(k, dummy.matrix); FX.marks.instanceMatrix.needsUpdate = true; FX.marks.geometry.attributes.aHalf.setX(k, slide ? 1 : 0); FX.marks.geometry.attributes.aHalf.needsUpdate = true; FX.mark[k] = 1; FX.tint[k] = MARK[kind]; dummy.scale.setScalar(1); } }
  if (walk && P.ground && !wet && sp > 1 && audio.on) { FX.stepT = (FX.stepT || 0) - dt * sp; if (FX.stepT <= 0) { FX.stepT = 1.25; let g = kind === 'cheese' ? 'cheese' : kind === 'purple' || kind === 'teal' ? 'crystal' : kind === 'lava' ? 'rock' : 'grass'; if (kind === 'ice') { relief(P.cur, P.up.x, P.up.y, P.up.z); g = snowAt(RF.a, RF.b) > 0.5 ? 'snow' : 'ice'; } audio.paw(g); } }      // the sound of her paws
  { let any = false; for (let k = 0; k < FX.mark.length; k++) if (FX.mark[k] > 0) { FX.mark[k] = Math.max(0, FX.mark[k] - dt / 9); const v = Math.min(1, FX.mark[k] * 3), c = FX.tint[k] || MARK.ice; FX.marks.setColorAt(k, tmpC.setRGB(v * c[0], v * c[1], v * c[2])); any = true; } if (any) FX.marks.instanceColor.needsUpdate = true; }
  // dust, sparks and blades of grass kicked up behind her; snow drifting down on the ice planet
  if (walk && P.ground && !wet && sp > 3 && DUST[kind]) { FX.dustT -= dt * sp; if (FX.dustT <= 0) { FX.dustT = 0.8; const D = DUST[kind]; for (let k = 0; k < D[6]; k++) { tmpV.copy(P.h).multiplyScalar(-0.8 - Math.random()).addScaledVector(P.up, D[7] * (0.5 + Math.random())).addScaledVector(tmpV2.copy(P.up).cross(P.h), (Math.random() - 0.5) * 1.6); pAdd.spawn(P.p.x - P.h.x * 0.2, P.p.y - P.h.y * 0.2, P.p.z - P.h.z * 0.2, tmpV.x, tmpV.y, tmpV.z, D[3], D[4], D[5], D[0], D[1], D[2], D[8], 0, 2); } } }
  if (walk && kind === 'ice') for (let k = 0; k < 2; k++) if (Math.random() < dt * 22) { tmpV.copy(perp(P.up)).applyAxisAngle(P.up, Math.random() * 6.28).multiplyScalar(Math.random() * 8).addScaledVector(P.up, 0.3 + Math.random() * 4.5).add(P.p); tmpV2.copy(P.up).cross(SUN).normalize(); pAdd.spawn(tmpV.x, tmpV.y, tmpV.z, tmpV2.x * 0.7 - P.up.x * 0.5, tmpV2.y * 0.7 - P.up.y * 0.5, tmpV2.z * 0.7 - P.up.z * 0.5, 2.6, 0.06, 0.05, 1.6, 1.8, 2.1, 0.8, 0, 0); }
  // speed lines
  { const fast = play && (P.mode === 'fly' || P.mode === 'jet') ? sm(13, 28, sp) : 0; FX.streak.visible = fast > 0.02; if (FX.streak.visible) { FX.streak.material.opacity = 0.55 * fast; const dir = tmpV.copy(P.v).normalize(), e1 = tmpV2.copy(perp(dir)), e2 = tmpV3.copy(dir).cross(e1); dummy.quaternion.setFromUnitVectors(ZA, dir); let k = 0;
      for (const q of FX.st) { q.z -= sp * 1.5 * dt; if (q.z < -12) q.z += 60; dummy.position.copy(camera.position).addScaledVector(dir, q.z).addScaledVector(e1, Math.cos(q.a) * q.rad).addScaledVector(e2, Math.sin(q.a) * q.rad); dummy.scale.set(1, 1, q.l * (1.5 + fast * 6)); dummy.updateMatrix(); FX.streak.setMatrixAt(k++, dummy.matrix); } FX.streak.instanceMatrix.needsUpdate = true; dummy.scale.setScalar(1); } }
  for (const pl of PL) if (pl.clouds) pl.clouds.rotation.y += dt * 0.012;
}
// the ball itself, pushed in and out to the shape of the land; the normals come straight from the slope of the ground
function planetGeo(i) {
  const R = PL[i].R, sw = HQ ? 240 : 168, g = new THREE.SphereGeometry(R, sw, sw * 0.58 | 0), pos = g.attributes.position, nor = g.attributes.normal, e = 0.011;
  for (let k = 0; k < pos.count; k++) { const x = pos.getX(k) / R, y = pos.getY(k) / R, z = pos.getZ(k) / R, h = hgt3(i, x, y, z);
    let tx = z, tz = -x; const tl = Math.hypot(tx, tz); if (tl < 1e-4) { tx = 1; tz = 0; } else { tx /= tl; tz /= tl; } const ux = y * tz, uy = z * tx - x * tz, uz = -y * tx;
    let ax = x + tx * e, ay = y, az = z + tz * e, l = Math.hypot(ax, ay, az); const g1 = (hgt3(i, ax / l, ay / l, az / l) - h) / (e * R);
    ax = x + ux * e; ay = y + uy * e; az = z + uz * e; l = Math.hypot(ax, ay, az); const g2 = (hgt3(i, ax / l, ay / l, az / l) - h) / (e * R);
    const mx = x - tx * g1 - ux * g2, my = y - uy * g2, mz = z - tz * g1 - uz * g2, ml = Math.hypot(mx, my, mz); nor.setXYZ(k, mx / ml, my / ml, mz / ml); pos.setXYZ(k, x * (R + h), y * (R + h), z * (R + h)); }
  g.computeBoundingSphere();
  // a plainer copy for when the planet is far off: every fourth vertex of the same grid, one sixteenth of the triangles
  const sh2 = sw * 0.58 | 0, W = sw + 1, rows = [], idx = []; for (let y = 0; y < sh2; y += 4) rows.push(y); rows.push(sh2);
  for (let q = 0; q + 1 < rows.length; q++) for (let x = 0; x < sw; x += 4) { const a = rows[q] * W + x + 4, b = rows[q] * W + x, c = rows[q + 1] * W + x, d = rows[q + 1] * W + x + 4; idx.push(a, b, d, b, c, d); }
  const low = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) low.setAttribute(k, g.attributes[k]); low.setIndex(idx); low.boundingSphere = g.boundingSphere.clone(); g.userData.low = low; return g;
}


function buildSky() {
  skyG = new THREE.Group(); scene.add(skyG);
  { // the dark between the stars is not quite black: faint clouds of colour, and the pale band of the galaxy
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const lo = x / W * 6.2832, la = (y / H - 0.5) * 3.1416, cl = Math.cos(la), nx = cl * Math.cos(lo), ny = Math.sin(la), nz = cl * Math.sin(lo);
      const a = sm(0.5, 0.72, n3(nx * 1.3, ny * 1.3, nz * 1.3, 3, 71)), b = sm(0.5, 0.75, n3(nx * 1.7, ny * 1.7, nz * 1.7, 3, 88)), band = Math.exp(-((nx * 0.3 + ny * 0.9 - nz * 0.3) ** 2) * 14) * (0.35 + 0.65 * n3(nx * 4, ny * 4, nz * 4, 3, 5));
      const i = (y * W + x) * 4; d[i] = 4 + a * 46 + b * 8 + band * 40; d[i + 1] = 5 + a * 14 + b * 34 + band * 38; d[i + 2] = 12 + a * 60 + b * 52 + band * 50; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.SphereGeometry(7000, 40, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -5; skyG.add(m); skyM = m.material;
  }
  const r = rng(404);
  for (const [n, size, br] of [[2600, 1.5, 0.75], [520, 2.6, 1.2], [70, 4.2, 2.2]]) { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const d = randDir(r).multiplyScalar(6000); pos.set([d.x, d.y, d.z], i * 3); const w = r(), k = br * (0.5 + r() * 0.7); col.set([k * (0.85 + 0.15 * w), k * 0.9, k * (1 - 0.25 * w)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const ph = new Float32Array(n); for (let i = 0; i < n; i++) ph[i] = r(); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    const mat = size < 2 ? new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, depthWrite: false, fog: false, transparent: true }) : new THREE.ShaderMaterial({ uniforms: { uTime: WATER_U.uTime, uSize: { value: size * 1.7 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aPh; attribute vec3 color; uniform float uTime, uSize; varying vec3 vC; void main() { float tw = 0.68 + 0.32 * sin(uTime * (1.2 + aPh * 3.4) + aPh * 50.0) * sin(uTime * 0.7 + aPh * 21.0); vC = color * tw; gl_PointSize = uSize * (0.8 + 0.4 * tw); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * 1.5, smoothstep(0.5, 0.12, d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const pts = new THREE.Points(g, mat); pts.renderOrder = -4; pts.frustumCulled = false; skyG.add(pts); STARS.push({ pts, f: size < 2 ? 0 : size < 3 ? 1.6 : 4.2 }); }      // the nearer the layer, the more it slides as she travels
  { // the sun
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.08, 'rgba(255,246,214,1)'); gr.addColorStop(0.22, 'rgba(255,214,140,.35)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(3, 2.8, 2.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sunGlow.scale.setScalar(1700); sunGlow.position.copy(SUN).multiplyScalar(5600); sunGlow.renderOrder = -3; skyG.add(sunGlow);
  }
  { // home: the Earth, far off and enormous
    const W = HQ && !isTouch ? 2048 : 1024, H = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) { const la = (y / H - 0.5) * 3.1416, cl = Math.cos(la), ny = Math.sin(la); for (let x = 0; x < W; x++) { const lo = x / W * 6.2832, nx = cl * Math.cos(lo), nz = cl * Math.sin(lo);
      // continents with ragged coasts, shelf seas, forest, steppe, desert and snowy ranges; then weather on top
      const f = n3(nx * 2.1, ny * 2.1, nz * 2.1, 7, 301), land = sm(0.5, 0.508, f), hgt = sm(0.508, 0.68, f), dry = n3(nx * 4 + 9, ny * 4, nz * 4, 4, 340), al = Math.abs(ny), fine = n3(nx * 14, ny * 14, nz * 14, 3, 355);
      const wx = n3(nx * 2.2 + 3, ny * 2.2, nz * 2.2, 3, 318) - 0.5, cloud = sm(0.535, 0.68, n3(nx * 3.4 + wx * 2.4, ny * 5 + 4, nz * 3.4 - wx * 2.4, 6, 322)) * (0.75 + 0.5 * fine), ice = Math.max(sm(0.8, 0.86, al + (fine - 0.5) * 0.12), land * sm(0.66, 0.76, al + hgt * 0.12));
      const sea = sm(0.4, 0.5, f); let R = lerp(8, 34, sea * sea), Gc = lerp(38, 112, sea * sea), B = lerp(104, 168, sea * sea);
      if (land > 0) { const arid = sm(0.5, 0.62, dry) * sm(0.55, 0.2, Math.abs(al - 0.34)), k = 0.82 + fine * 0.36; let r = lerp(46, 92, hgt) * k, gg = lerp(104, 112, hgt) * k, bb = lerp(40, 58, hgt) * k;
        r = lerp(r, 196, arid); gg = lerp(gg, 164, arid); bb = lerp(bb, 104, arid); const rock = sm(0.6, 0.85, hgt + (fine - 0.5) * 0.3); r = lerp(r, 128, rock); gg = lerp(gg, 116, rock); bb = lerp(bb, 104, rock); const snow = sm(0.86, 0.96, hgt + al * 0.2); r = lerp(r, 240, snow); gg = lerp(gg, 242, snow); bb = lerp(bb, 246, snow);
        R = lerp(R, r, land); Gc = lerp(Gc, gg, land); B = lerp(B, bb, land); }
      const w = Math.max(Math.min(1, cloud) * 0.9, ice); R = lerp(R, 246, w); Gc = lerp(Gc, 248, w); B = lerp(B, 252, w);
      const i = (y * W + x) * 4; d[i] = R; d[i + 1] = Gc; d[i + 2] = B; d[i + 3] = 255; } }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
    earth = new THREE.Mesh(new THREE.SphereGeometry(520, 96, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, fog: false })); earth.position.set(-1500, -700, -2400); scene.add(earth);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(560, 48, 32), haloMat(0x5aa8ff, 0.8, 0.36)); earth.add(halo);
  }
  { // and a ringed giant on the other side of the sky
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r2 = rng(9); for (let y = 0; y < 256; y++) { const k = fbm(y / 22, 3, 3, 12); g.fillStyle = `rgb(${200 + k * 50 - r2() * 8 | 0},${150 + k * 60 | 0},${96 + k * 70 | 0})`; g.fillRect(0, y, 512, 1); }
    for (let k = 0; k < 70; k++) { const x = r2() * 512, y = 30 + r2() * 196, w = 14 + r2() * 46; g.fillStyle = r2() < 0.5 ? 'rgba(255,236,200,.16)' : 'rgba(120,70,40,.14)'; g.beginPath(); g.ellipse(x, y, w, 2 + r2() * 4, 0, 0, 6.3); g.fill(); if (x < 60) { g.beginPath(); g.ellipse(x + 512, y, w, 3, 0, 0, 6.3); g.fill(); } }      // streaks and storms in the bands, so you can see it turn
    g.fillStyle = 'rgba(176,64,36,.75)'; g.beginPath(); g.ellipse(170, 150, 26, 12, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgba(226,120,70,.6)'; g.beginPath(); g.ellipse(170, 150, 15, 6, 0, 0, 6.3); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; giant = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, fog: false })); giant.position.set(1900, 900, -1700); giant.rotation.z = 0.4; scene.add(giant);
    const rc = document.createElement('canvas'); rc.width = 256; rc.height = 4; const rg = rc.getContext('2d'); for (let x = 0; x < 256; x++) { const a = (0.25 + 0.75 * fbm(x / 9, 1, 3, 40)) * sm(0, 14, x) * sm(256, 236, x) * (x > 120 && x < 136 ? 0.1 : 1); rg.fillStyle = `rgba(232,210,170,${a.toFixed(3)})`; rg.fillRect(x, 0, 1, 4); }
    const rgeo = new THREE.RingGeometry(380, 640, 96, 1), uv = rgeo.attributes.uv, pp = rgeo.attributes.position; for (let i = 0; i < uv.count; i++) { const rr = Math.hypot(pp.getX(i), pp.getY(i)); uv.setXY(i, (rr - 380) / 260, 0.5); }
    const ring = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); ring.rotation.x = Math.PI / 2 - 0.25; giant.add(ring);
  }
  sun = new THREE.DirectionalLight(0xfff3dc, 2.7); sun.castShadow = true; sun.shadow.mapSize.setScalar(HQ ? 2048 : 1024); const sc = sun.shadow.camera; sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 1; sc.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xa8c0ff, 0x4a3c5c, 0.5), new THREE.AmbientLight(0x7080b0, 0.42));      // little fill light: day and night are clearly two halves of each planet
  lamp = new THREE.PointLight(0xfff0d8, 14, 15, 1.4); scene.add(lamp);      // the lamp on her helmet: the far side of a planet is never quite dark
}

// a planet's thin air: a glow that hugs the edge of the ball and fades outwards (and, seen from the ground, a soft band along the horizon)
function haloMat(color, strength, peak = 0.5) {
  return new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: strength }, uP: { value: peak }, uSun: { value: SUN } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vW = normalize(mat3(modelMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uK; uniform float uP; uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float t = clamp(-dot(normalize(vN), normalize(vV)), 0.0, 1.0); float a = smoothstep(0.0, uP, t) * (1.0 - smoothstep(uP, min(1.0, uP * 1.9), t)); float day = 0.4 + 0.75 * smoothstep(-0.4, 0.5, dot(normalize(vW), uSun)); gl_FragColor = vec4(uC * a * uK * day, a * uK * day); }' });      // brighter on the side the sun is on
}
const vcMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
function instanced(geo, mat, i, dirs, opt = {}) {
  const pl = PL[i], r = rng(900 + i * 31 + dirs.length), m = new THREE.InstancedMesh(geo, mat, dirs.length); m.castShadow = opt.shadow !== false; m.receiveShadow = true;
  dirs.forEach((d, k) => { const s = (opt.s || 1) * (0.75 + r() * 0.5); surf(i, d, opt.h === undefined ? -0.07 : opt.h, dummy.position); orient(d, r() * 6.28, dummy.quaternion); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); if (opt.solid) obstacles[i].push({ dir: d, r: opt.solid * s, w: (opt.cw || 0) * s, h: (opt.ch || 0) * s }); });
  scene.add(m); return m;
}
const PROP = {};
function makeProps() {
  const cyl = (r0, r1, h, y, c, seg = 7) => tint(new THREE.CylinderGeometry(r0, r1, h, seg).translate(0, y, 0), c), cone = (r, h, y, c, seg = 7) => tint(new THREE.ConeGeometry(r, h, seg).translate(0, y, 0), c), ball = (r, y, c, sx = 1, sy = 1) => tint(new THREE.IcosahedronGeometry(r, 1).scale(sx, sy, sx).translate(0, y, 0), c);
  PROP.tree = mergeGeometries([cyl(0.12, 0.17, 1, 0.5, 0x6b4a2e), cone(0.75, 1.3, 1.4, 0x2f7a3a), cone(0.58, 1.1, 2.1, 0x3c9146), cone(0.38, 0.9, 2.75, 0x4fa856)]);
  PROP.rock = mergeGeometries([tint(new THREE.IcosahedronGeometry(0.55, 0).scale(1, 0.7, 0.85).translate(0, 0.2, 0), 0x8a8f96)]);
  PROP.flower = mergeGeometries([cyl(0.015, 0.015, 0.3, 0.15, 0x3c8a3a, 4), ball(0.07, 0.33, 0xffd84a), ...[0, 1, 2, 3, 4].map((k) => tint(new THREE.IcosahedronGeometry(0.06, 0).translate(Math.cos(k * 1.257) * 0.1, 0.33, Math.sin(k * 1.257) * 0.1), 0xf6f2ff))]);
  PROP.crystal = mergeGeometries([tint(new THREE.OctahedronGeometry(0.4, 0).scale(1, 2.6, 1).translate(0, 0.8, 0), 0xffffff), tint(new THREE.OctahedronGeometry(0.26, 0).scale(1, 2.2, 1).rotateZ(0.5).translate(0.35, 0.45, 0.1), 0xffffff), tint(new THREE.OctahedronGeometry(0.2, 0).scale(1, 2, 1).rotateZ(-0.6).translate(-0.3, 0.35, -0.1), 0xffffff)]);
  PROP.spike = mergeGeometries([cone(0.42, 2.2, 1.1, 0xd8efff, 6), cone(0.26, 1.3, 0.65, 0xb4dcf8, 5).translate(0.42, 0, 0.1), cone(0.2, 0.9, 0.45, 0xc6e6fb, 5).translate(-0.34, 0, -0.2)]);
  PROP.pillar = mergeGeometries([cyl(0.38, 0.6, 2.2, 1.1, 0x3a3034, 6), cyl(0.26, 0.4, 1.1, 0.55, 0x2c2428, 5).translate(0.6, 0, 0.2), tint(new THREE.IcosahedronGeometry(0.4, 0).translate(0, 2.3, 0), 0x4a3c3c)]);
  PROP.puff = mergeGeometries([cyl(0.1, 0.15, 1.5, 0.75, 0xf4efe6), ball(0.62, 1.8, 0xe86aa8, 1, 0.85), ball(0.34, 1.35, 0xf08fc0).translate(0.4, 0, 0.1), ball(0.3, 1.25, 0xd8559a).translate(-0.36, 0, -0.14)]);
  PROP.shroom = mergeGeometries([cyl(0.07, 0.09, 0.34, 0.17, 0xfff6e0), tint(new THREE.SphereGeometry(0.24, 9, 6, 0, 6.2832, 0, 1.6).translate(0, 0.3, 0), 0x46c8ff)]);
}

function buildPlanets() {
  makeProps();
  PL.forEach((pl, i) => {
    const halo = new THREE.Mesh(new THREE.SphereGeometry(pl.R * 1.16, 48, 32), haloMat(pl.glow, 0.55)); halo.position.copy(pl.c); scene.add(halo); 
    // what must stay clear: where she lands, the pad or jump circle, the rocket
    const r = rng(60 + i), keep = [LAND[i]]; const pad = PADS.find((q) => q.pl === i); if (pad) keep.push(pad.n); if (i === 2) keep.push(TW); if (i === 3) keep.push(TW.clone().negate()); if (i === 6) { keep.push(ROCKET); const p = rocketPt0(0, 0, 4.2); keep.push(p.sub(pl.c).normalize()); }
    // the lie of the land first, because everything else stands on it: craters on the cheese moon, lava pools on the forge, and level ground wherever something is built
    const dry = firm(i);
    if (pl.kind === 'cheese') for (const d of pickDirs(r, 15, 0.3, keep)) { const cr = 0.9 + r() * 1.3; pl.craters.push({ d, ang: cr / pl.R, co: Math.cos(cr / pl.R * 1.6), dep: cr * 0.27 }); }
    const ld = pl.kind === 'lava' ? pickDirs(r, 9, 0.5, keep) : [];
    keep.forEach((d, k) => addFlat(i, d, k === 0 ? 1.6 : d === ROCKET ? 4.2 : 2.3)); for (const d of ld) addFlat(i, d, 2);
    { const t = planetTex(i), mat = new THREE.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, roughness: 1, metalness: pl.kind === 'ice' ? 0.12 : 0, bumpMap: grainTex(Math.round(pl.R * 1.8), Math.round(pl.R * 0.9)), bumpScale: pl.kind === 'ice' ? 0.6 : 2.2 });
      mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 0.62 + 0.5 * texture2D(bumpMap, vBumpMapUv).r + 0.26 * texture2D(bumpMap, vBumpMapUv * 0.27).r;');
        sh.uniforms.uTime = WATER_U.uTime; sh.uniforms.uCom = COM_U; sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position;'); sh.fragmentShader = 'uniform float uTime; uniform vec3 uCom; varying vec3 vOP;\n' + sh.fragmentShader;
        if (pl.kind === 'cheese') sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.972, 0.996, dot(normalize(vOP), uCom));');      // the comet's shadow races round under it
        else if (pl.kind !== 'lava') sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 nd = normalize(vOP); float cs = sin(dot(nd, vec3(2.1, 1.3, -1.7)) * 2.3 + uTime * 0.13) + sin(dot(nd, vec3(-1.4, 2.2, 1.1)) * 3.1 - uTime * 0.09) + sin(dot(nd, vec3(0.9, -1.8, 2.3)) * 1.7 + uTime * 0.07); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.9, 1.9, cs); }');      // shadows of clouds drift over the ground
        if (pl.kind === 'lava') {       // the lava in the grooves creeps along: bright swells travel down it, and it breathes
          sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float lf = sin(dot(vOP, vec3(1.3, 0.7, -0.9)) * 1.5 - uTime * 1.3 + 1.6 * sin(dot(vOP, vec3(-0.6, 1.1, 0.8)) * 2.1 + uTime * 0.5)), lg = sin(dot(vOP, vec3(0.4, -1.2, 1.0)) * 5.0 - uTime * 2.2); totalEmissiveRadiance *= 0.5 + 0.55 * (lf * 0.5 + 0.5) + 0.22 * (lg * 0.5 + 0.5); totalEmissiveRadiance.g *= 0.8 + 0.5 * (lf * 0.5 + 0.5);'); } };      // the same grain in the colour, so the ground is not a blur under her paws
      if (t.emissiveMap) { mat.emissiveMap = t.emissiveMap; mat.emissive = new THREE.Color(pl.kind === 'lava' ? 0xffffff : 0x9a9a9a); mat.emissiveIntensity = pl.kind === 'lava' ? 2.6 : 1.3; }
      const m = new THREE.Mesh(planetGeo(i), mat); m.position.copy(pl.c); m.receiveShadow = true; scene.add(m); pl.mesh = m; pl.low = new THREE.Mesh(m.geometry.userData.low, mat); pl.low.position.copy(pl.c); pl.low.receiveShadow = true; pl.low.visible = false; scene.add(pl.low); }
    if (pl.kind === 'grass' || pl.kind === 'home') { pl.clouds = new THREE.Mesh(new THREE.SphereGeometry(pl.R + 5.5, 48, 32), new THREE.MeshStandardMaterial({ map: cloudTex(90 + i), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1, color: pl.kind === 'home' ? 0xffeef6 : 0xffffff })); pl.clouds.position.copy(pl.c); pl.clouds.renderOrder = 1; scene.add(pl.clouds); }      // a thin layer of cloud, drifting
    litter(i, keep); if (pl.kind === 'grass' || pl.kind === 'home') buildWater(i);
    // power cells: three to a set (the twins share theirs: one on the first, two on the second)
    const nC = i === 2 ? 1 : i === 3 ? 2 : 3, cd = pickDirs(r, nC, 1.0, keep, dry);
    if (i === 0) { const r5 = rng(55); let bd = null, bs = 0; for (let t = 0; t < 6000; t++) { const d = randDir(r5); relief(0, d.x, d.y, d.z); if (RF.m - RF.r > bs && keep.every((q) => q.dot(d) < 0.86) && cd.slice(1).every((q) => q.dot(d) < 0.7)) { bd = d; bs = RF.m - RF.r; } } if (bd) { cd[0] = bd; HI.set(bd, 4.4); } }      // one cell hangs high over the middle of a pond: only a jump off the springy water reaches it
    if (i === 5) { HI.set(cd[0], 5.2); GEY.push({ dir: cd[0] }); }      // and one high over a geyser on the forge planet
    cd.forEach((d) => { const h = HI.get(d) || (pl.kind === 'cheese' ? 5.3 + r() * 0.3 : 0.95), cm = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 5, 6.5) })); const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), new THREE.MeshBasicMaterial({ color: 0x66e8ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); cm.add(sh); const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.16, 34, 14, 1, true).translate(0, 17.3, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 3.4, 4.6), transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cm.add(glow); cm.userData.glow = glow;      // a thin pillar of light above each one, to find it from the far side of the hill
      surf(i, d, h, cm.position); orient(d, 0, cm.quaternion); scene.add(cm); const post = pl.kind === 'cheese' || HI.has(d) ? null : new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.5, 6).translate(0, 0.25, 0), new THREE.MeshStandardMaterial({ color: 0x8892a0, metalness: 0.7, roughness: 0.4 })); if (post) { surf(i, d, 0, post.position); orient(d, 0, post.quaternion); scene.add(post); }
      cells.push({ pl: i, dir: d, h, got: false, m: cm, post }); keep.push(d); });
    // ice chutes: three stretches of a great circle, clear of everything that stands on the planet
    if (i === 4) { const r6 = rng(46), far = Math.cos(0.3); for (let t = 0; t < 600 && CHUTES.length < 3; t++) { const a = randDir(r6), ax = perp(a).applyAxisAngle(a, r6() * 6.28), ang = 1.0 + r6() * 0.3, pts = []; for (let k = 0; k <= 8; k++) pts.push(a.clone().applyAxisAngle(ax, ang * k / 8));
        if (pts.some((q) => keep.some((w) => w.dot(q) > far))) continue; CHUTES.push({ a, ax, ang, pts }); for (const q of pts) keep.push(q); } }
    // scenery
    const free = (n, ang) => pickDirs(r, n, ang, keep.concat(ld), dry);
    if (pl.kind === 'grass') { instanced(PROP.tree, vcMat, i, free(16, 0.3), { solid: 0.3, cw: 0.8, ch: 3.3 }); instanced(PROP.rock, vcMat, i, free(12, 0.22), { solid: 0.45 }); instanced(PROP.flower, vcMat, i, pickDirs(r, 90, 0.06, [], dry), { shadow: false, s: 0.6 }); }
    else if (pl.kind === 'cheese') { instanced(PROP.rock, new THREE.MeshStandardMaterial({ color: 0xe0b040, roughness: 0.9, flatShading: true }), i, free(10, 0.25), { solid: 0.45 }); }
    else if (pl.kind === 'purple' || pl.kind === 'teal') { const cm = new THREE.MeshStandardMaterial({ color: pl.kind === 'purple' ? 0xb98cff : 0x7ff0df, emissive: pl.kind === 'purple' ? 0x7a3cff : 0x18c8b0, emissiveIntensity: 1.5, roughness: 0.25, flatShading: true }); { const o0 = obstacles[i].length, cds = free(13, 0.34), cmesh = instanced(PROP.crystal, cm, i, cds, { solid: 0.42 });      // each crystal can be lit on its own: it flares when she brushes it, and the flash runs on round the planet from one to the next
        cm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif'); };
        cds.forEach((d, k) => { cmesh.setColorAt(k, new THREE.Color(1, 1, 1)); crystals.push({ pl: i, dir: d, k, mesh: cmesh, r: obstacles[i][o0 + k].r, vis: false, cd: 0, p: surf(i, d, 0) }); }); } instanced(PROP.shroom, vcMat, i, pickDirs(r, 40, 0.1, keep), { shadow: false }); }
    else if (pl.kind === 'ice') { instanced(PROP.spike, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.1, flatShading: true }), i, free(20, 0.3), { solid: 0.42, cw: 0.5, ch: 2.3 }); instanced(PROP.rock, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: 0.5, flatShading: true }), i, free(14, 0.2), { solid: 0.45 }); }
    else if (pl.kind === 'lava') { instanced(PROP.pillar, vcMat, i, free(14, 0.33), { solid: 0.55, cw: 0.7, ch: 2.8 }); const lm = lavaMat(), fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.55, 0.08), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }), gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.1, 0.03), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), fg = new THREE.ConeGeometry(0.2, 1, 7).translate(0, 0.5, 0);
      // a volcano: a cone of black rock with a crater; the lava wells up in it out of the ground, swells, spills over the rim and runs down the flanks in three tongues; now and then it throws up a fountain and glowing lumps
      const wob = (a, y) => 1 + 0.06 * Math.sin(3 * a + 1.3) + 0.04 * Math.sin(7 * a + y * 2.5), PF = [[2.75, -1.1], [2.45, -0.62], [2.2, -0.3], [1.8, 0.12], [1.45, 0.5], [1.12, 0.9], [0.9, 1.22], [0.8, 1.34], [0.68, 1.3], [0.6, 1.12], [0.56, 0.95]];
      const coneG = new THREE.LatheGeometry(PF.map(([x, y]) => new THREE.Vector2(x, y)), 30), cp = coneG.attributes.position; for (let k = 0; k < cp.count; k++) { const x = cp.getX(k), z = cp.getZ(k), y = cp.getY(k), f = wob(Math.atan2(z, x), y) * (1 + 0.05 * (hash(x * 9.1 + y * 3.3, z * 7.7) - 0.5)); cp.setX(k, x * f); cp.setZ(k, z * f); } coneG.computeVertexNormals();
      const tp = [], tu = [], ti = [], TP = [[0.64, 1.16], [0.74, 1.37], [0.86, 1.36], [0.98, 1.2], [1.2, 0.9], [1.53, 0.52], [1.86, 0.1], [2.1, -0.2], [2.3, -0.3], [2.4, -0.5]]; [0.4, 2.5, 4.5].forEach((a0, t) => { const b = tp.length / 3; TP.forEach(([rr, y], jn) => { const sN = jn / (TP.length - 1), hw = (0.13 + 0.3 * sN) / rr, am = a0 + 0.13 * Math.sin(sN * 5 + a0 * 3) * sN; for (let u = -1; u <= 1; u++) { const a = am + u * hw, f = wob(a, y) * rr + 0.05; tp.push(Math.cos(a) * f, y + (u ? -0.05 : 0.09), Math.sin(a) * f); tu.push(u * 0.5 + 0.5, sN); } if (jn) { const o = b + jn * 3; ti.push(o - 3, o, o - 2, o, o + 1, o - 2, o - 2, o + 1, o - 1, o + 1, o + 2, o - 1); } }); });
      const tongueG = new THREE.BufferGeometry(); tongueG.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tongueG.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); tongueG.setIndex(ti);
      const flowM = new THREE.ShaderMaterial({ uniforms: { uTime: WATER_U.uTime }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uTime; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
          void main(){ float t = uTime; vec2 p = vec2(vUv.x * 2.2, vUv.y * 5.5 - t * 0.5); float v = 0.6 * n(p * 1.6) + 0.4 * n(p * 3.7 + 2.0), edge = abs(vUv.x - 0.5) * 2.0, crust = smoothstep(0.5, 0.72, v + edge * 0.36 + vUv.y * 0.2), hot = smoothstep(0.5, 0.2, v);
            vec3 c = mix(vec3(2.4, 0.42, 0.04), vec3(3.8, 1.8, 0.35), hot); c = mix(c, vec3(0.16, 0.02, 0.005), crust * 0.93); c *= 0.8 + 0.3 * sin(vUv.y * 9.0 - t * 2.2); gl_FragColor = vec4(c, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
      const glowG = new THREE.RingGeometry(1.7, 2.3, 44, 3).rotateX(-Math.PI / 2), gp = glowG.attributes.position; for (let k = 0; k < gp.count; k++) { const rr = Math.hypot(gp.getX(k), gp.getZ(k)); gp.setY(k, -0.045 - rr * rr / (2 * pl.R)); }      // the glow round the foot lies on the round ground, not on a flat plate above it
      const rockM = new THREE.MeshStandardMaterial({ color: 0x241b1c, roughness: 1, flatShading: true }), domeG = new THREE.SphereGeometry(0.6, 16, 10, 0, 6.2832, 0, Math.PI / 2);
      ld.forEach((d) => { const q = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24).rotateX(-Math.PI / 2).translate(0, 1.0, 0), lm); surf(i, d, 0.06, q.position); orient(d, r() * 6, q.quaternion); const cone = new THREE.Mesh(coneG, rockM); cone.castShadow = cone.receiveShadow = true; q.add(cone, new THREE.Mesh(tongueG, flowM));
        const dome = new THREE.Mesh(domeG, lm); dome.position.y = 1.0; dome.scale.set(1, 0.3, 1); q.add(dome); const glow = new THREE.Mesh(glowG, gm); q.add(glow); q.add(new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.07, 6, 28).rotateX(Math.PI / 2).translate(0, 1.33, 0), gm)); const flames = [];
        for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(fg, fm), a = r() * 6.28, rr = k ? 0.12 + r() * 0.36 : 0; f.position.set(Math.cos(a) * rr, 1.05, Math.sin(a) * rr); f.userData = { ph: r() * 6.28, h: 0.7 + r() * 0.9, w: 5 + r() * 5 }; q.add(f); flames.push(f); }
        scene.add(q); lavas.push({ dir: d, r: 1.9, m: q, flames, glow, dome, t: r() * 3, er: 1 + r() * 5, top: surf(i, d, 1.4) }); keep.push(d); });
      { const N = ld.length * 5, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.2, 0.2) }), N); im.frustumCulled = false; dummy.scale.setScalar(0.0001); dummy.updateMatrix(); for (let k = 0; k < N; k++) im.setMatrixAt(k, dummy.matrix); dummy.scale.setScalar(1); scene.add(im); FX.bombs = { im, it: Array.from({ length: N }, () => ({ p: V(), v: V(), on: false, s: 1 })) }; }
      pl.lavaMat = lm; pl.glowMat = gm; }
    else { instanced(PROP.puff, vcMat, i, free(18, 0.3), { solid: 0.3, cw: 0.75, ch: 2.5 }); instanced(PROP.shroom, vcMat, i, pickDirs(r, 50, 0.09, keep, dry), { shadow: false }); instanced(PROP.flower, vcMat, i, pickDirs(r, 80, 0.06, [], dry), { shadow: false, s: 0.6 }); }
    // bones: two rings round the planet at different tilts
    for (let ring = 0; ring < 2; ring++) { const ax = randDir(r), e1 = perp(ax), e2 = ax.clone().cross(e1), n = Math.round(pl.R * 0.75), a0 = r() * 6; for (let k = 0; k < n; k++) { const a = a0 + k / n * (ring ? 3.6 : 6.2832), d = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); if (keep.some((q) => q.dot(d) > 0.985)) continue; bones.push({ p: surf(i, d, 0.75), n: d, got: false }); } }
    if (i === 4) for (const c of CHUTES) { for (let k = 1; k <= 10; k++) { const d = c.a.clone().applyAxisAngle(c.ax, c.ang * k / 11); bones.push({ p: surf(4, d, 0.55), n: d, got: false }); }      // a row of bones down each chute, and a slug that plods to and fro across it
      const e1 = c.a.clone().applyAxisAngle(c.ax, c.ang * 0.62), tn = c.ax.clone().cross(e1).normalize(); slugs.push({ pl: 4, e1, e2: tn.clone().cross(e1).normalize(), a: 0, w: 1e-6, osc: true, ph: r() * 6, g: makeSlug(), p: V() }); }
    // space slugs: they go round and round on their own great circle, well away from the pad
    const nS = [1, 0, 0, 1, 3, 1, 2][i]; for (let k = 0; k < nS; k++) { const ax = (pad ? pad.n : LAND[i]).clone().addScaledVector(randDir(r), 0.45).normalize(), e1 = perp(ax), e2 = ax.clone().cross(e1); slugs.push({ pl: i, e1, e2, a: r() * 6.28, w: (0.28 + r() * 0.14) * (k % 2 ? -1 : 1) * (i === 0 ? 0.6 : 1), g: makeSlug(), p: V() }); }
    // one golden bone, hidden on the side she does not land on; and on the two hardest planets a shield to pick up
    { const d = pickDirs(r, 1, 0.42, keep, (q) => dry(q) && q.dot(LAND[i]) < 0.1 && (!pad || q.dot(pad.n) < 0.6))[0] || pickDirs(r, 1, 0.3, keep)[0], m = new THREE.Mesh(boneGeo(), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.9, 0.6) })); m.scale.setScalar(2.7);
      m.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }))); surf(i, d, 0.85, m.position); orient(d, 0, m.quaternion); scene.add(m); golds.push({ pl: i, p: m.position, n: d, got: false, m }); }
    if (i === 4 || i === 5) addShield(surf(i, pickDirs(r, 1, 0.5, keep, dry)[0], 0.9));
  });
  addShield(jetPath(0.3).addScaledVector(JE2, 4));
  // pads
  PADS.forEach((pd) => { const g = new THREE.Group(); surf(pd.pl, pd.n, 0, g.position); orient(pd.n, 0, g.quaternion);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.3, 24).translate(0, 0.15, 0), new THREE.MeshStandardMaterial({ color: 0x4a5160, metalness: 0.8, roughness: 0.35 })); base.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.11, 8, 36).rotateX(Math.PI / 2).translate(0, 0.33, 0), new THREE.MeshBasicMaterial({ color: 0xff3020 }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 28).rotateX(-Math.PI / 2).translate(0, 0.31, 0), new THREE.MeshBasicMaterial({ color: 0x301010 }));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.05, 26, 20, 1, true).translate(0, 13.3, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.6, 1.1), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.visible = false;
    g.add(base, ring, disc, beam); scene.add(g); padM.push({ pd, g, ring, disc, beam, on: false }); });
  // the circles to jump from, on both twins
  [[2, TW], [3, TW.clone().negate()]].forEach(([i, d]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 0.6) })); surf(i, d, 0.12, m.position); orient(d, 0, m.quaternion); scene.add(m); markers.push({ pl: i, dir: d, m }); });
  // bones along every throw, and a bridge of them between the twins
  PADS.forEach((pd) => { if (pd.to === 'jet') return; const b = bez(pd); for (let k = 1; k <= 9; k++) bones.push({ p: bezAt(b, k / 10), n: YA, got: false }); });
  for (let k = 1; k <= 4; k++) bones.push({ p: surf(2, TW, 0.6 + k * 0.95), n: TW, got: false });
  for (let k = 1; k <= 46; k++) bones.push({ p: jetPath(k / 47), n: YA, got: false, jet: true });
  { const bg = boneGeo();
    boneMesh = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffd35a, emissive: 0xffa41c, emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.3 }), bones.length); boneMesh.frustumCulled = false; scene.add(boneMesh); }
  // the asteroid field
  { const r = rng(777), rt = rockTex(), rmat = new THREE.MeshStandardMaterial({ map: rt, bumpMap: rt, bumpScale: 4, vertexColors: true, roughness: 0.96 });
    { jetPath(0.5, TUN.c); const tg = jetPath(0.51).sub(jetPath(0.49)).normalize(); TUN.q.setFromUnitVectors(ZA, tg); TUN.qi.copy(TUN.q).invert();      // the tunnel: one great lumpy rock with a hole right through it, and the trail runs through the hole
      const tgm = new THREE.TorusGeometry(TUN.R, TUN.r, 30, 88), tp = tgm.attributes.position, tc = new Float32Array(tp.count * 3);
      for (let k = 0; k < tp.count; k++) { tmpV.fromBufferAttribute(tp, k); const rho = Math.hypot(tmpV.x, tmpV.y), ox = tmpV.x / rho * TUN.R, oy = tmpV.y / rho * TUN.R, c = ((tmpV.x - ox) * ox + (tmpV.y - oy) * oy) / (TUN.R * TUN.r), out = sm(-0.35, 0.5, c);      // the inside of the hole keeps its shape; the outside swells into humps and hollows
        const nb = n3(tmpV.x * 0.11, tmpV.y * 0.11, tmpV.z * 0.11, 3, 61), ns = n3(tmpV.x * 0.5, tmpV.y * 0.5, tmpV.z * 0.5, 3, 64), nz = n3(ox * 0.17, oy * 0.17, 1.5, 3, 70), sc = 0.95 + (ns - 0.5) * 0.55 + out * (0.55 + (nb - 0.5) * 4.2);
        tp.setXYZ(k, ox + (tmpV.x - ox) * sc, oy + (tmpV.y - oy) * sc, tmpV.z * sc * TUN.k * (1 + out * (nz - 0.5) * 2.2)); const v = 0.62 + ns * 0.7 + (nb - 0.5) * 0.8; tc[k * 3] = v; tc[k * 3 + 1] = v * 0.95; tc[k * 3 + 2] = v * 0.88; }
      tgm.setAttribute('color', new THREE.BufferAttribute(tc, 3)); tgm.computeVertexNormals(); const tt = rt.clone(); tt.repeat.set(9, 3); tt.needsUpdate = true;
      const tm = new THREE.Mesh(tgm, new THREE.MeshStandardMaterial({ map: tt, bumpMap: tt, bumpScale: 5, vertexColors: true, roughness: 0.96 })); tm.position.copy(TUN.c); tm.quaternion.copy(TUN.q); tm.castShadow = tm.receiveShadow = true; scene.add(tm); TUN.m = tm;
      const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 4, 5) }); for (const z of [-8.5, 8.5]) for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), lm); l.position.set(Math.cos(k * 0.628) * 6.7, Math.sin(k * 0.628) * 6.7, z); tm.add(l); } }
    const N = 110, meshes = [11, 23, 37, 51].map((sd) => { const m = new THREE.InstancedMesh(asteroidGeo(sd), rmat, N); m.userData.hi = m.geometry; m.userData.lo = asteroidGeo(sd, 4); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; }); let n = 0;      // never culled: the field is a sight from every planet
    for (let tries = 0; n < N && tries < 5000; tries++) { const u = 0.04 + r() * 0.9, big = r() < 0.12, rad = big ? 6 + r() * 7 : 1.3 + r() * 2.8, a = r() * 6.28, off = (big ? 34 : 6) + r() * (big ? 40 : 46), p = V().copy(J0).lerp(J1, u).addScaledVector(JE1, Math.cos(a) * off).addScaledVector(JE2, Math.sin(a) * off);
      let ok = true; for (let q = -3; q <= 3 && ok; q++) if (jetPath(u + q * 0.012, tmpV).distanceTo(p) < rad + 7.5) ok = false; if (!ok || p.distanceTo(TUN.c) < rad + 24 || rocks.some((o) => o.p.distanceTo(p) < o.r + rad + 2)) continue;
      rocks.push({ p, p0: p.clone(), mv: !big && r() < 0.4 ? { ax: randDir(r), amp: 3 + r() * 4, w: 0.5 + r() * 0.6, ph: r() * 6.28 } : null, r: rad * 0.95, ax: randDir(r), w: (r() - 0.5) * 0.5, a: r() * 6, s: rad, g: n % 4, k: meshes[n % 4].count++ }); n++; }
    rocks.meshes = meshes;
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.4, 150, 16, 1, true).translate(0, 75, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.2, 0.3), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); surf(5, M5, 0, beacon.position); FX.beacon = beacon; orient(M5, 0, beacon.quaternion); scene.add(beacon); }
  // meteors for the forge planet: a ring that warns, and the stone that comes
  for (let k = 0; k < 3; k++) { const ring = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40).rotateX(-Math.PI / 2), warnMat()), stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 2.8, 0.6) }));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 46, 14, 1, true).translate(0, 23, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.1, 0.04), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); ring.add(beam); ring.renderOrder = 2;
    ring.visible = stone.visible = false; scene.add(ring, stone); meteors.push({ t: 9, dir: V(), ring, stone, beam }); }
  // Staś's rocket, and the way home
  buildRocket();
}
// Staś's rocket: riveted hull, portholes, a paw on its side, three fins to stand on, a door that swings open and steps that slide out
const RS = 1.2, SILL = 1.45, STEP_N = 6;
function buildRocket() {
  rocket = new THREE.Group(); const U = rocket.userData, M = (o) => new THREE.MeshStandardMaterial(o);
  // what the polished parts mirror: sky above, a bright horizon, ground below, the sun
  const env = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#22346a'); gr.addColorStop(0.47, '#b9d6f6'); gr.addColorStop(0.5, '#f4f8ff'); gr.addColorStop(0.54, '#7d9a78'); gr.addColorStop(1, '#2b3a30'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    const sg = g.createRadialGradient(70, 34, 0, 70, 34, 26); sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(0.3, 'rgba(255,246,220,.9)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = sg; g.fillRect(0, 0, 256, 128);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(renderer), e = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return e; })();
  // the skin of the hull: plates of slightly different white, the lines where they meet, rows of rivets, a few streaks of weather
  const plate = (() => { const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(404); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) { const y0 = row * H / 4, off = (row % 2) * 43; for (let k = 0; k < 12; k++) { const x0 = k * W / 12 + off, v = 240 + Math.floor(r() * 15); g.fillStyle = `rgb(${v},${v},${v + 1})`; g.fillRect(x0 + 1, y0 + 1, W / 12 - 2, H / 4 - 2); if (x0 + W / 12 > W) g.fillRect(x0 + 1 - W, y0 + 1, W / 12 - 2, H / 4 - 2);
        g.fillStyle = 'rgba(70,80,96,.4)'; g.fillRect(x0 % W, y0, 2, H / 4); g.fillStyle = 'rgba(40,46,58,.22)'; for (let q = 8; q < H / 4; q += 16) { g.fillRect((x0 + 6) % W, y0 + q, 2, 2); g.fillRect((x0 + W / 12 - 6) % W, y0 + q, 2, 2); } }
      g.fillStyle = 'rgba(70,80,96,.4)'; g.fillRect(0, y0, W, 2); g.fillStyle = 'rgba(40,46,58,.22)'; for (let q = 8; q < W; q += 16) { g.fillRect(q, y0 + 6, 2, 2); g.fillRect(q, y0 + H / 4 - 7, 2, 2); } }
    for (let k = 0; k < 26; k++) { const x = r() * W, y = r() * H * 0.8, l = 30 + r() * 90, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(96,92,86,.09)'); gr.addColorStop(1, 'rgba(96,92,86,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 5, l); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
  const paint = (o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xf3f4f6, map: plate, bumpMap: plate, bumpScale: 0.7, roughness: 0.34, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.2 }, o));
  const white = paint({}), red = new THREE.MeshPhysicalMaterial({ color: 0xea4330, roughness: 0.36, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: 0x1c0604 }), dark = M({ color: 0x30343c, roughness: 0.5, metalness: 0.6 }), steel = M({ color: 0xc4cad4, roughness: 0.28, metalness: 0.85 }), seam = M({ color: 0x8e949c, roughness: 0.6, metalness: 0.4 });
  const glass = M({ color: 0xffe6b0, emissive: 0xffc468, emissiveIntensity: 1.7, roughness: 0.1, metalness: 0.4 }), add = (g, m, par = rocket) => { const o = new THREE.Mesh(g, m); par.add(o); return o; };
  const prof = [[0.0, 5.62], [0.1, 5.54], [0.3, 5.15], [0.52, 4.6], [0.72, 3.95], [0.86, 3.2], [0.9, 2.6], [0.9, 1.35], [0.82, 0.85], [0.62, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)), rAt = (y) => { for (let k = 1; k < prof.length; k++) if (y >= prof[k].y) return lerp(prof[k].x, prof[k - 1].x, (y - prof[k].y) / (prof[k - 1].y - prof[k].y)); return 0.62; };
  const DA = 0.43, dy0 = SILL, dy1 = SILL + 1.08, v2 = (x, y) => new THREE.Vector2(x, y);
  const lathe = (pts, ...a) => new THREE.LatheGeometry(pts.slice().reverse(), ...a);      // from the bottom up, so the skin faces outwards
  add(lathe([...prof.slice(0, 7), v2(0.9, dy1)], 44), white); add(lathe([v2(0.9, dy1), v2(0.9, dy0)], 40, DA, 6.2832 - 2 * DA), white); add(lathe([v2(0.9, dy0), ...prof.slice(7)], 44), white);      // the hull, with the doorway left open
  const nose = add(lathe(prof.slice(0, 4), 44), red); nose.scale.set(1.02, 1, 1.02); nose.position.y = 0.004;
  add(new THREE.CylinderGeometry(0.012, 0.018, 0.6, 6).translate(0, 5.85, 0), steel); add(new THREE.SphereGeometry(0.055, 12, 8).translate(0, 6.17, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.8, 0.5) }));      // the aerial, with a little red light on top
  add(new THREE.CylinderGeometry(0.916, 0.916, 0.16, 44).translate(0, 1.3, 0), red); add(new THREE.CylinderGeometry(rAt(2.72) + 0.014, rAt(2.6) + 0.014, 0.12, 44).translate(0, 2.66, 0), red);
  for (const y of [0.87, 2.56, 3.2, 3.95, 4.58]) add(new THREE.TorusGeometry(rAt(y) + 0.004, 0.012, 6, 44).rotateX(Math.PI / 2).translate(0, y, 0), seam);       // where the plates of the hull meet
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 6.2832; if (Math.abs(Math.sin(a / 2)) < 0.3 || Math.cos(a / 2) < -0.95) continue; add(new THREE.BoxGeometry(0.014, 1.13, 0.014).translate(Math.sin(a) * 0.903, 1.97, Math.cos(a) * 0.903), seam); }
  { const rg = new THREE.SphereGeometry(0.02, 6, 4), rows = [[1.42, 28], [2.5, 28], [3.26, 24], [4.0, 18]], n = rows.reduce((q, r) => q + r[1], 0), rv = new THREE.InstancedMesh(rg, steel, n); let q = 0;      // rivets
    for (const [y, c] of rows) for (let k = 0; k < c; k++) { const a = k / c * 6.2832, rr = rAt(y) + 0.004; if (y > dy0 && y < dy1 && Math.cos(a) > Math.cos(DA + 0.07)) { dummy.scale.setScalar(0.0001); dummy.updateMatrix(); rv.setMatrixAt(q++, dummy.matrix); continue; } dummy.position.set(Math.sin(a) * rr, y, Math.cos(a) * rr); dummy.quaternion.identity(); dummy.scale.setScalar(1); dummy.updateMatrix(); rv.setMatrixAt(q++, dummy.matrix); } rocket.add(rv); }
  const port = (y, ang, r) => { const g = new THREE.Group(), z = rAt(y) - r * 0.26; add(new THREE.SphereGeometry(r, 18, 12).scale(1, 1, 0.35).translate(0, y, z), glass, g); add(new THREE.TorusGeometry(r * 1.06, r * 0.19, 8, 24).translate(0, y, z + r * 0.12), steel, g); for (let k = 0; k < 8; k++) add(new THREE.SphereGeometry(r * 0.07, 6, 4).translate(Math.cos(k * 0.785) * r * 1.06, y + Math.sin(k * 0.785) * r * 1.06, z + r * 0.3), dark, g); g.rotation.y = ang; rocket.add(g); };
  port(3.42, 0, 0.3); port(3.3, 2.094, 0.26); port(3.3, -2.094, 0.26); port(4.25, 1.05, 0.15); port(4.25, -1.05, 0.15);
  for (const a of [2.6, -2.6]) { add(new THREE.CylinderGeometry(0.035, 0.035, 1.75, 8).translate(Math.sin(a) * 0.945, 1.85, Math.cos(a) * 0.945), steel); for (const y of [1.05, 1.85, 2.65]) add(new THREE.TorusGeometry(0.045, 0.014, 6, 10).rotateX(Math.PI / 2).translate(Math.sin(a) * 0.945, y, Math.cos(a) * 0.945), dark); }      // fuel pipes up the back
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#1d3f7a'; g.beginPath(); g.ellipse(96, 150, 44, 38, 0, 0, 6.3); g.fill(); for (const [x, y, r] of [[44, 92, 17], [80, 66, 18], [118, 68, 18], [150, 96, 17]]) { g.beginPath(); g.ellipse(x, y, r * 0.85, r, 0, 0, 6.3); g.fill(); }      // a paw, and her name
    g.font = '900 96px Georgia, serif'; g.textBaseline = 'middle'; g.fillText('STAŚ 1', 186, 128); g.fillStyle = '#d43a2c'; g.fillRect(186, 190, 300, 12);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; for (const a0 of [0.3, -1.3]) add(new THREE.CylinderGeometry(0.87, 0.897, 0.42, 20, 1, true, a0, 1.0).translate(0, 2.95, 0), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 })); }
  // little things that make it a machine: steering jets round the nose, a dish, a cable duct, handles by the door, lights on the fins, soot round the engine
  for (let k = 0; k < 4; k++) { const g = new THREE.Group(), rr = rAt(4.72); add(new THREE.BoxGeometry(0.15, 0.13, 0.07).translate(0, 4.72, rr + 0.012), dark, g); for (const [x, y, rz] of [[-0.085, 4.72, 1.5708], [0.085, 4.72, -1.5708], [0, 4.795, 0]]) { const n = add(new THREE.CylinderGeometry(0.014, 0.03, 0.05, 8), steel, g); n.position.set(x, y, rr + 0.03); n.rotation.z = rz; } g.rotation.y = 0.785 + k * 1.5708; rocket.add(g); }
  { const g = new THREE.Group(), rr = rAt(4.35); add(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6).rotateX(Math.PI / 2).translate(0, 4.35, rr + 0.07), steel, g); const bowl = add(new THREE.SphereGeometry(0.17, 18, 8, 0, 6.2832, 0, 0.95).rotateX(-Math.PI / 2), M({ color: 0xe8ecf2, roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide }), g); bowl.position.set(0, 4.35, rr + 0.3); bowl.rotation.x = -0.5; add(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 5).rotateX(Math.PI / 2).translate(0, 0, -0.1), dark, bowl); g.rotation.y = Math.PI; rocket.add(g); }
  for (const a of [1.5708, -1.5708]) { const g = new THREE.Group(); add(new THREE.BoxGeometry(0.07, 1.16, 0.03).translate(0, 1.98, 0.912), seam, g); for (const y of [1.5, 1.98, 2.46]) add(new THREE.BoxGeometry(0.1, 0.03, 0.036).translate(0, y, 0.914), steel, g); g.rotation.y = a; rocket.add(g); }
  for (const sx of [-1, 1]) { const g = new THREE.Group(); add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8).translate(0, SILL + 0.55, 0.955), steel, g); for (const y of [0.32, 0.78]) add(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 6).rotateX(Math.PI / 2).translate(0, SILL + y, 0.928), steel, g); g.rotation.y = sx * (DA + 0.13); rocket.add(g); }
  { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(30,26,24,.8)'); gr.addColorStop(0.45, 'rgba(44,38,34,.3)'); gr.addColorStop(1, 'rgba(44,38,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const so = add(lathe([v2(0.9, 1.2), v2(0.9, 1.0), v2(0.82, 0.85), v2(0.62, 0.6)], 44), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); so.scale.set(1.004, 1, 1.004); U.soot = so; }
  // the engine
  add(new THREE.LatheGeometry([[0.34, 0.66], [0.38, 0.5], [0.5, 0.24], [0.66, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)), 28), M({ color: 0x30343c, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide }));
  for (const y of [0.5, 0.24, 0.05]) add(new THREE.TorusGeometry(y > 0.4 ? 0.385 : y > 0.2 ? 0.505 : 0.665, 0.02, 6, 28).rotateX(Math.PI / 2).translate(0, y, 0), steel);
  U.glow = add(new THREE.CircleGeometry(0.36, 20).rotateX(Math.PI / 2).translate(0, 0.45, 0), new THREE.MeshBasicMaterial({ color: 0x40160a }));
  for (let k = 0; k < 3; k++) { const f = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.0, -0.75); sh.lineTo(1.0, -0.1); sh.lineTo(0.25, 1.5); sh.lineTo(0, 1.5);      // fins: none of them in front of the door
    add(new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }).translate(0.78, 0.75, -0.045), red, f); add(new THREE.BoxGeometry(0.5, 0.05, 0.11).rotateZ(-1.13).translate(1.42, 1.02, 0), white, f);
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 14).translate(1.76, 0.035, 0), dark, f); add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).translate(1.76, 0.3, 0), steel, f); add(new THREE.CapsuleGeometry(0.07, 0.3, 4, 10).translate(1.83, 0.75, 0), steel, f); (U.nav = U.nav || []).push(add(new THREE.SphereGeometry(0.04, 10, 8).translate(1.8, 1.42, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(...[[4, 0.5, 0.4], [0.4, 3.4, 0.8], [3, 3, 3]][k]) }), f)); f.rotation.y = k * 2.094 + 0.52 + Math.PI; rocket.add(f); }
  // the door: what is behind it (warm light), the frame round it, the leaf on its hinge
  const seg = (r, a, y0, y1) => new THREE.CylinderGeometry(r, r, y1 - y0, 12, 1, true, -a, a * 2).translate(0, (y0 + y1) / 2, 0);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.05, dy1 - dy0 + 0.1, 0.07).translate(0, (dy0 + dy1) / 2, 0.895).rotateY(sx * (DA + 0.02)), dark); add(seg(0.912, DA + 0.04, dy1, dy1 + 0.05), dark);
  { const cab = new THREE.Group(), wall = M({ color: 0xf1dfba, emissive: 0xa87838, emissiveIntensity: 0.5, roughness: 0.8, side: THREE.BackSide }), lit = (c, e = 0.5) => M({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.7 }), bas = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });      // the cabin: warm walls, two seats, the control desk
    add(new THREE.CylinderGeometry(0.875, 0.875, dy1 - dy0, 36, 1, true).translate(0, (dy0 + dy1) / 2, 0), wall, cab); const flr = add(new THREE.CircleGeometry(0.88, 36).rotateX(-Math.PI / 2).translate(0, dy0 + 0.004, 0), lit(0x7a8088, 0.35), cab), cel = add(new THREE.CircleGeometry(0.88, 36).rotateX(Math.PI / 2).translate(0, dy1 - 0.004, 0), lit(0xd8c8a4, 0.5), cab);
    add(new THREE.SphereGeometry(0.09, 12, 8).scale(1, 0.5, 1).translate(0, dy1 - 0.04, 0), bas(3, 2.3, 1.2), cab);
    { // what it is all made of: panelled walls with seams, rivets, padding, vents and stencilled labels; a tread-plate floor; a ceiling with strip lights; stitched seats with harnesses
      const tx = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, skin = (t, e, extra = {}) => M(Object.assign({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: e, roughness: 0.8 }, extra)), q = rng(77);
      const wt = tx(1024, 256, (g, w, h) => { const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#e6e9ec'); bg.addColorStop(1, '#cdd2d7'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
        for (let k = 0; k < 8; k++) { const x0 = k * 128; if (k % 3 !== 1) { g.save(); g.beginPath(); g.rect(x0 + 8, 92, 112, 100); g.clip(); g.fillStyle = '#eef0f1'; g.fillRect(x0, 90, 128, 104); g.strokeStyle = 'rgba(120,130,140,.45)'; g.lineWidth = 1; for (let d = -120; d < 240; d += 16) { g.beginPath(); g.moveTo(x0 + d, 92); g.lineTo(x0 + d + 100, 192); g.moveTo(x0 + d + 100, 92); g.lineTo(x0 + d, 192); g.stroke(); } g.restore(); g.strokeStyle = '#9aa2aa'; g.lineWidth = 2; g.strokeRect(x0 + 8, 92, 112, 100); }      // quilted padding
          else { g.fillStyle = '#2c3138'; g.fillRect(x0 + 30, 22, 68, 34); g.fillStyle = '#596270'; for (let y = 26; y < 54; y += 6) g.fillRect(x0 + 33, y, 62, 2); g.strokeStyle = '#8b939c'; g.lineWidth = 2; g.strokeRect(x0 + 30, 22, 68, 34); }      // a vent
          g.fillStyle = 'rgba(60,70,80,.55)'; g.fillRect(x0 - 1, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x0 + 1, 0, 1, h); for (const [rx, ry] of [[7, 8], [121, 8], [7, 76], [121, 76], [7, 206], [121, 206]]) { g.fillStyle = '#8d959e'; g.beginPath(); g.arc(x0 + rx, ry, 2.6, 0, 7); g.fill(); g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(x0 + rx - 0.8, ry - 0.8, 1, 0, 7); g.fill(); } }
        for (const y of [84, 198]) { g.fillStyle = 'rgba(60,70,80,.5)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, y + 2, w, 1); }
        g.fillStyle = '#8f979f'; g.fillRect(0, 214, w, 42); g.fillStyle = 'rgba(40,46,54,.35)'; for (let y = 218; y < 256; y += 6) g.fillRect(0, y, w, 2);      // the kick plate
        g.font = 'bold 12px monospace'; g.fillStyle = '#3c4654'; [['O₂ 21%', 150, 74], ['CIŚNIENIE 1.0', 262, 74], ['STAŚ 1', 420, 74], ['ZAWÓR 3', 548, 74], ['NIE DOTYKAĆ', 644, 74], ['TLEN', 790, 74], ['▲ GÓRA', 900, 74]].forEach(([t, x, y]) => g.fillText(t, x, y));
        for (const x of [404, 628]) { g.fillStyle = '#d83a2a'; g.beginPath(); g.moveTo(x, 76); g.lineTo(x + 7, 63); g.lineTo(x + 14, 76); g.fill(); }
        for (const x of [78, 936]) { g.save(); g.beginPath(); g.rect(x, 0, 10, h); g.clip(); g.fillStyle = '#e8b820'; g.fillRect(x, 0, 10, h); g.fillStyle = '#16181c'; for (let y = -10; y < h; y += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 10); g.lineTo(x + 10, y + 18); g.lineTo(x, y + 8); g.fill(); } g.restore(); }      // hazard stripes by the door
        for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${q() < 0.5 ? '0,0,0' : '255,255,255'},${(0.02 + q() * 0.05).toFixed(3)})`; g.fillRect(q() * w, q() * h, 2 + q() * 14, 1 + q() * 2); }
        for (let k = 0; k < 40; k++) { const x = q() * w, y0 = [0, 86, 200][k % 3], l = 14 + q() * 46, st = g.createLinearGradient(0, y0, 0, y0 + l); st.addColorStop(0, 'rgba(50,44,36,.22)'); st.addColorStop(1, 'rgba(50,44,36,0)'); g.fillStyle = st; g.fillRect(x, y0, 1.5 + q() * 2.5, l); }      // streaks of grime under the seams
        const ao = g.createLinearGradient(0, 0, 0, h); ao.addColorStop(0, 'rgba(10,14,22,.5)'); ao.addColorStop(0.16, 'rgba(10,14,22,0)'); ao.addColorStop(0.8, 'rgba(10,14,22,0)'); ao.addColorStop(1, 'rgba(10,14,22,.55)'); g.fillStyle = ao; g.fillRect(0, 0, w, h); });      // and shade where wall meets ceiling and floor
      wt.wrapS = THREE.RepeatWrapping; wt.repeat.x = -1; Object.assign(wall, { map: wt, emissiveMap: wt, emissiveIntensity: 0.19, bumpMap: wt, bumpScale: 1.2 }); wall.color.set(0xffffff); wall.emissive.set(0xffffff);      // (seen from inside, so turned round to read the right way)
      const ft = tx(256, 256, (g, w) => { g.fillStyle = '#676d75'; g.fillRect(0, 0, w, w); for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { g.save(); g.translate(5 + x * 10, 5 + y * 10); g.rotate((x + y) % 2 ? 0.785 : -0.785); g.fillStyle = '#8a919a'; g.fillRect(-3.4, -1, 6.8, 2); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-3.4, -1, 6.8, 0.7); g.restore(); }
        g.strokeStyle = 'rgba(30,34,40,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, w); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke(); const e = g.createRadialGradient(128, 128, 60, 128, 128, 128); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = e; g.fillRect(0, 0, w, w); });
      ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(2.5, 2.5); flr.material = skin(ft, 0.15, { roughness: 0.42, metalness: 0.6, envMap: env, envMapIntensity: 0.6, bumpMap: ft, bumpScale: 1.5 });
      const ct = tx(256, 256, (g, w) => { g.fillStyle = '#b9bec3'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(70,78,88,.6)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, w); g.moveTo(0, k * 64); g.lineTo(w, k * 64); g.stroke(); }
        for (const x of [44, 180]) { g.fillStyle = '#5d646c'; g.fillRect(x - 4, 60, 40, 136); const l = g.createLinearGradient(x, 0, x + 32, 0); l.addColorStop(0, '#fff3d0'); l.addColorStop(0.5, '#ffffff'); l.addColorStop(1, '#fff3d0'); g.fillStyle = l; g.fillRect(x, 64, 32, 128); } });      // two strip lights
      cel.material = skin(ct, 0.4);
      const st2 = tx(64, 64, (g) => { g.fillStyle = '#b53a2c'; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 13) { g.fillStyle = 'rgba(60,10,6,.55)'; g.fillRect(0, y, 64, 2); g.fillStyle = 'rgba(255,170,150,.25)'; g.fillRect(0, y + 2, 64, 2); } for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(0,0,0,${(q() * 0.1).toFixed(3)})`; g.fillRect(q() * 64, q() * 64, 1, 1); } }), cloth = skin(st2, 0.42, { roughness: 0.95 }), frameM = lit(0x30343b, 0.3), strap = lit(0x15171b, 0.2), chrome = M({ color: 0xc4ccd6, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.3, emissive: 0x30343a, emissiveIntensity: 0.4 });
      for (const sx of [-1, 1]) { const X = sx * 0.4;      // a proper seat: cushion with side bolsters, a raked back, a headrest, a harness, all on a pedestal and rails
        add(new THREE.BoxGeometry(0.3, 0.02, 0.4).translate(X, dy0 + 0.012, -0.36), frameM, cab); add(new THREE.CylinderGeometry(0.05, 0.07, 0.1, 10).translate(X, dy0 + 0.07, -0.36), chrome, cab);
        add(new THREE.BoxGeometry(0.36, 0.03, 0.36).translate(X, dy0 + 0.125, -0.35), frameM, cab); add(new THREE.BoxGeometry(0.32, 0.07, 0.32).translate(X, dy0 + 0.165, -0.34), cloth, cab);
        for (const b of [-1, 1]) add(new THREE.BoxGeometry(0.035, 0.1, 0.3).translate(X + b * 0.172, dy0 + 0.19, -0.34), cloth, cab);
        add(new THREE.BoxGeometry(0.36, 0.44, 0.03).rotateX(-0.13).translate(X, dy0 + 0.39, -0.565), frameM, cab); add(new THREE.BoxGeometry(0.32, 0.4, 0.05).rotateX(-0.13).translate(X, dy0 + 0.4, -0.535), cloth, cab);
        add(new THREE.BoxGeometry(0.19, 0.11, 0.06).rotateX(-0.13).translate(X, dy0 + 0.675, -0.578), cloth, cab);
        for (const b of [-1, 1]) add(new THREE.BoxGeometry(0.035, 0.4, 0.008).rotateX(-0.13).translate(X + b * 0.085, dy0 + 0.41, -0.505), strap, cab); add(new THREE.BoxGeometry(0.06, 0.045, 0.014).translate(X, dy0 + 0.26, -0.49), chrome, cab); }
      const PI = Math.PI, arc = (y, a0, len, col, r2 = 0.008) => add(new THREE.TorusGeometry(0.855, r2, 5, 40, len).rotateX(PI / 2).rotateY(a0).translate(0, y, 0), lit(col, 0.45), cab);      // cables run round under the ceiling
      arc(dy1 - 0.13, 0.9, 4.6, 0xc8342a); arc(dy1 - 0.15, 1.4, 3.6, 0x2a6ac8); arc(dy1 - 0.17, 0.7, 5.0, 0xe8b020); arc(dy1 - 0.19, 2.2, 2.6, 0x16181d, 0.012);
      for (const sg of [-1, 1]) { const a = sg * 0.56, x = Math.sin(a) * 0.8, z = Math.cos(a) * 0.8; add(new THREE.CylinderGeometry(0.013, 0.013, 0.46, 8).translate(x, dy0 + 0.62, z), lit(0xe8b020, 0.55), cab); for (const y of [0.41, 0.83]) add(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 6).rotateZ(PI / 2).rotateY(a - PI / 2).translate(Math.sin(a) * 0.835, dy0 + y, Math.cos(a) * 0.835), chrome, cab); }      // grab rails by the door
      for (const [x, col] of [[-0.09, 0x3a9a5a], [0.09, 0xe8ecf0]]) { add(new THREE.CapsuleGeometry(0.05, 0.2, 4, 10).translate(x, dy0 + 0.17, -0.79), lit(col, 0.4), cab); add(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 8).translate(x, dy0 + 0.34, -0.79), chrome, cab); } add(new THREE.BoxGeometry(0.3, 0.03, 0.02).translate(0, dy0 + 0.2, -0.735), strap, cab); }      // air bottles strapped under the desk
    { const PI = Math.PI, pol = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], chrome = M({ color: 0xc4ccd6, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.3, emissive: 0x30343a, emissiveIntensity: 0.4 });      // the last fittings: bolts round the portholes, conduits up the wall, lockers overhead with latches, foot rails
        for (const sg of [-1, 1]) { const k = PI - sg * 1.08; for (let b = 0; b < 10; b++) { const a = b / 10 * 6.2832, off = Math.cos(a) * 0.158 / 0.85; add(new THREE.SphereGeometry(0.011, 6, 4).translate(...pol(k + off, 0.838, dy0 + 0.84 + Math.sin(a) * 0.158)), chrome, cab); }
          const c = PI - sg * 1.36; for (const [da, col] of [[0, 0x9aa2ae], [0.045, 0xb87333]]) add(new THREE.CylinderGeometry(0.014, 0.014, dy1 - dy0 - 0.02, 8).translate(...pol(c + da * sg, 0.85, (dy0 + dy1) / 2)), lit(col, 0.4), cab); for (const y of [0.2, 0.55, 0.9]) add(new THREE.BoxGeometry(0.09, 0.02, 0.03).rotateY(c).translate(...pol(c + 0.022 * sg, 0.848, dy0 + y)), chrome, cab);
          const l = sg * 1.57; add(new THREE.BoxGeometry(0.5, 0.13, 0.14).rotateY(l + PI).translate(...pol(l, 0.79, dy1 - 0.085)), lit(0xd9dde2, 0.4), cab); for (const dx of [-0.125, 0.125]) { add(new THREE.BoxGeometry(0.23, 0.105, 0.006).rotateY(l + PI).translate(...pol(l + dx / 0.72, 0.722, dy1 - 0.085)), lit(0xeef0f2, 0.42), cab); add(new THREE.BoxGeometry(0.05, 0.016, 0.012).rotateY(l + PI).translate(...pol(l + dx / 0.72, 0.714, dy1 - 0.12)), chrome, cab); }
          add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).rotateZ(PI / 2).translate(sg * 0.4, dy0 + 0.06, -0.12), chrome, cab); }
      }
    // fitted out: screens on the walls, desks at the sides, a rack of computers, a yoke and throttles between the seats, switches overhead
    { const PI = Math.PI, ring = (geo, ang, r, y, mat) => add(geo.rotateY(ang + PI).translate(Math.sin(ang) * r, y, Math.cos(ang) * r), mat, cab), leds = [];
      const scr = (draw, gain = 1.5, w = 128, h = 80) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); if (gain > 1.3) { g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); const gl = g.createLinearGradient(0, 0, w * 0.7, h); gl.addColorStop(0, 'rgba(255,255,255,.2)'); gl.addColorStop(0.3, 'rgba(255,255,255,.03)'); gl.addColorStop(0.31, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h); }      // a screen is glass: scan lines, dark corners, a streak of glare
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(gain, gain, gain) }); };
      const grid = (g, w, h, col) => { g.strokeStyle = col; g.lineWidth = 1; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } };
      const sMap = scr((g, w, h) => { g.fillStyle = '#061226'; g.fillRect(0, 0, w, h); grid(g, w, h, '#12305a'); const pts = [[12, 60], [30, 34], [50, 52], [60, 40], [80, 22], [98, 48], [116, 26]], col = ['#58c46a', '#f2d36b', '#b48cf2', '#5fd9c9', '#cfeaff', '#ff7a3c', '#8fe8a8']; g.strokeStyle = '#7fd8ff'; g.setLineDash([3, 3]); g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.setLineDash([]); pts.forEach((q, k) => { g.fillStyle = col[k]; g.beginPath(); g.arc(q[0], q[1], k === 6 ? 6 : 4, 0, 7); g.fill(); }); g.fillStyle = '#7fd8ff'; g.font = 'bold 9px monospace'; g.fillText('STAŚ 1 · KURS: ZIEMIA', 6, 11); });
      const sRad = scr((g, w, h) => { g.fillStyle = '#04160c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2ee66a'; g.lineWidth = 1.5; for (const r of [12, 24, 36]) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(w / 2 - 38, h / 2); g.lineTo(w / 2 + 38, h / 2); g.moveTo(w / 2, 2); g.lineTo(w / 2, h - 2); g.stroke(); g.fillStyle = '#b8ffc8'; for (const q of [[78, 28], [50, 54], [88, 50]]) { g.beginPath(); g.arc(q[0], q[1], 2.5, 0, 7); g.fill(); } });
      const sOsc = scr((g, w, h) => { g.fillStyle = '#1a1004'; g.fillRect(0, 0, w, h); grid(g, w, h, '#4a3210'); for (const [col, a, f, o] of [['#ffc840', 16, 0.16, 28], ['#ff7a3c', 9, 0.31, 56]]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w; x += 2) { const y = o + Math.sin(x * f) * a * (0.6 + 0.4 * Math.sin(x * 0.05)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
      const sBar = scr((g, w, h) => { g.fillStyle = '#081420'; g.fillRect(0, 0, w, h); [0.9, 0.7, 0.82, 0.45, 0.6, 0.95, 0.3].forEach((v, k) => { g.fillStyle = v < 0.4 ? '#ff5040' : k % 2 ? '#40d8ff' : '#58e080'; g.fillRect(8 + k * 17, h - 8 - v * 56, 11, v * 56); }); g.fillStyle = '#9fdcff'; g.font = '8px monospace'; g.fillText('PALIWO · TLEN · KOŚCI', 8, 10); });
      const sTxt = scr((g, w, h) => { g.fillStyle = '#06101c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) { g.fillStyle = k === 2 ? '#ffd060' : k === 5 ? '#ff6050' : '#5fe0c0'; g.fillRect(6, 7 + k * 9, 30 + ((k * 37) % 70), 4); } });
      const sBtn = scr((g, w, h) => { g.fillStyle = '#2a2e38'; g.fillRect(0, 0, w, h); const col = ['#ff4a3a', '#ffd040', '#40e070', '#40c8ff', '#e8e8f0', '#ff8a30']; for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) { const k = (x * 7 + y * 5) % 11; g.fillStyle = k > 5 ? '#14161c' : col[k]; if ((x + y) % 4 === 3) { g.beginPath(); g.arc(11 + x * 13, 11 + y * 19, 4.5, 0, 7); g.fill(); } else g.fillRect(6 + x * 13, 5 + y * 19, 9, 11); } }, 1.25);
      const portM = scr((g, w, h) => { const sky = g.createLinearGradient(0, 192, 0, 288); sky.addColorStop(0, '#5aa8ee'); sky.addColorStop(0.55, '#bfe2ff'); g.fillStyle = '#03060f'; g.fillRect(0, 0, w, 192); g.fillStyle = sky; g.fillRect(0, 192, w, 96); g.fillStyle = '#4fae4a'; g.fillRect(0, 250, w, 38);
        for (let k = 0; k < 70; k++) { const b = 120 + (k * 53) % 135; g.fillStyle = `rgb(${b},${b},${Math.min(255, b + 30)})`; g.fillRect((k * 37) % w, (k * 61) % 150, 1 + k % 2, 1 + k % 2); }
        const gl = g.createRadialGradient(w / 2, 330, 150, w / 2, 330, 190); gl.addColorStop(0, '#59c26a'); gl.addColorStop(0.72, '#3f9c58'); gl.addColorStop(0.8, '#9fe8d0'); gl.addColorStop(1, 'rgba(120,220,255,0)'); g.save(); g.beginPath(); g.rect(0, 96, w, 96); g.clip(); g.fillStyle = gl; g.beginPath(); g.arc(w / 2, 330, 190, 0, 7); g.fill(); g.restore(); }, 1.3, 96, 288);
      portM.map.repeat.set(1, 1 / 3); portM.map.offset.y = 1 / 3; U.port = portM.map; U.glassM = glass;
      const dk = lit(0x3a3f4a, 0.4), st = lit(0x9aa2ae, 0.35), blk = lit(0x16181d, 0.2), frame = (w, h, ang, y) => ring(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.02), ang, 0.862, y, blk);
      { // the main instrument panel behind the seats: an artificial horizon, eight round dials with needles, a computer screen, rows of switches with their lamps, a guarded red button; a hood over it
        const sDash = scr((g, w, h) => { g.fillStyle = '#23272e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 2) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
          const bez = (x, y, ww, hh) => { g.fillStyle = '#0c0e12'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.strokeStyle = '#59616c'; g.lineWidth = 2; g.strokeRect(x - 4, y - 4, ww + 8, hh + 8); };
          bez(16, 16, 118, 92); g.save(); g.beginPath(); g.rect(16, 16, 118, 92); g.clip(); g.translate(75, 62); g.rotate(-0.16); g.fillStyle = '#3d8fe0'; g.fillRect(-120, -120, 240, 120); g.fillStyle = '#8a5a2c'; g.fillRect(-120, 0, 240, 120); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-120, 0); g.lineTo(120, 0); g.stroke(); g.lineWidth = 1; for (const d of [-30, -15, 15, 30]) { g.beginPath(); g.moveTo(-14, d); g.lineTo(14, d); g.stroke(); } g.restore(); g.strokeStyle = '#ffd040'; g.lineWidth = 3; g.beginPath(); g.moveTo(45, 62); g.lineTo(65, 62); g.lineTo(75, 70); g.lineTo(85, 62); g.lineTo(105, 62); g.stroke();
          const lab = ['PRĘDK.', 'WYSOK.', 'PALIWO', 'TLEN', 'CIŚN.', 'TEMP.', 'MOC', 'KOŚCI']; for (let k = 0; k < 8; k++) { const cx = 180 + (k % 4) * 58, cy = 38 + Math.floor(k / 4) * 60, a = -2.3 + ((k * 37) % 10) / 10 * 4.0; g.fillStyle = '#0a0c10'; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill(); g.strokeStyle = '#aab2bc'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.stroke();
            g.strokeStyle = '#e8ecf0'; g.lineWidth = 1.2; for (let t = 0; t <= 10; t++) { const ta = -3.9 + t * 0.47; g.beginPath(); g.moveTo(cx + Math.cos(ta) * 17, cy + Math.sin(ta) * 17); g.lineTo(cx + Math.cos(ta) * 21, cy + Math.sin(ta) * 21); g.stroke(); } g.strokeStyle = k % 4 === 2 ? '#40e070' : '#ff5a40'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 20, 0.2, 0.75); g.stroke();
            g.strokeStyle = '#ffb030'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - 1.57) * 18, cy + Math.sin(a - 1.57) * 18); g.stroke(); g.fillStyle = '#d0d6dc'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill(); g.fillStyle = '#9fb0c0'; g.font = '7px monospace'; g.textAlign = 'center'; g.fillText(lab[k], cx, cy + 14); }
          bez(420, 16, 78, 92); g.fillStyle = '#04140a'; g.fillRect(420, 16, 78, 92); g.fillStyle = '#3ae070'; g.font = '7px monospace'; g.textAlign = 'left'; ['> KURS ZIEMIA', '> SILNIK  OK', '> KADŁUB  OK', '> ZAŁOGA  2', '> TLEN   98%', '> ETA  00:42', '> _'].forEach((t, k) => g.fillText(t, 425, 28 + k * 11));
          for (let k = 0; k < 20; k++) { const x = 22 + k * 22; g.fillStyle = ['#40e070', '#ffd040', '#ff5040', '#40c8ff'][(k * 3) % 4]; g.globalAlpha = (k * 7) % 5 ? 1 : 0.25; g.beginPath(); g.arc(x, 128, 3, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#0c0e12'; g.fillRect(x - 5, 138, 10, 22); g.fillStyle = '#c8d0d8'; g.fillRect(x - 2, (k * 5) % 3 ? 140 : 150, 4, 9); }
          g.fillStyle = '#e8b820'; g.fillRect(462, 122, 38, 44); g.fillStyle = '#16181c'; for (let d = -44; d < 44; d += 10) { g.beginPath(); g.moveTo(462 + d, 166); g.lineTo(472 + d, 166); g.lineTo(516 + d, 122); g.lineTo(506 + d, 122); g.fill(); } g.fillStyle = '#23272e'; g.fillRect(500, 118, 14, 52); g.fillRect(448, 118, 14, 52); g.fillStyle = '#e02818'; g.beginPath(); g.arc(481, 144, 12, 0, 7); g.fill(); g.fillStyle = '#ff8a70'; g.beginPath(); g.arc(478, 140, 4, 0, 7); g.fill(); }, 1.25, 512, 176);
        add(new THREE.BoxGeometry(0.9, 0.34, 0.1).rotateX(-0.2).translate(0, dy0 + 0.6, -0.755), dk, cab); add(new THREE.PlaneGeometry(0.86, 0.3).rotateX(-0.2).translate(0, dy0 + 0.6, -0.7), sDash, cab); add(new THREE.BoxGeometry(0.94, 0.022, 0.2).rotateX(0.1).translate(0, dy0 + 0.783, -0.7), blk, cab);
        for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.36, 0.16).translate(sx * 0.46, dy0 + 0.61, -0.72), blk, cab); }
      frame(0.52, 0.27, PI, dy0 + 0.92); ring(new THREE.PlaneGeometry(0.52, 0.27), PI, 0.85, dy0 + 0.92, sMap);      // the big chart of the way home, over the desk
      [[PI - 0.66, sRad], [PI + 0.66, sOsc]].forEach(([a, m]) => { frame(0.3, 0.2, a, dy0 + 0.84); ring(new THREE.PlaneGeometry(0.3, 0.2), a, 0.85, dy0 + 0.84, m); });
      { const sw = new THREE.Mesh(new THREE.CircleGeometry(0.072, 10, 0, 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 0.9), transparent: true, opacity: 0.5, depthWrite: false })), a = PI - 0.66; sw.position.set(Math.sin(a) * 0.846, dy0 + 0.84, Math.cos(a) * 0.846); sw.rotation.y = a + PI; cab.add(sw); U.sweep = sw; }      // the radar's turning beam
      for (const sg of [-1, 1]) { const a = sg * 1.57;      // a desk at each side: keys on top, a screen over it, a little stick to steer by
        ring(new THREE.BoxGeometry(0.5, 0.5, 0.13), a, 0.8, dy0 + 0.25, dk); ring(new THREE.BoxGeometry(0.54, 0.03, 0.17), a, 0.79, dy0 + 0.515, st); ring(new THREE.PlaneGeometry(0.46, 0.12).rotateX(-PI / 2), a, 0.79, dy0 + 0.532, sBtn);
        frame(0.34, 0.2, a, dy0 + 0.8); ring(new THREE.PlaneGeometry(0.34, 0.2), a, 0.85, dy0 + 0.8, sg < 0 ? sBar : sTxt); ring(new THREE.PlaneGeometry(0.4, 0.1), a, 0.733, dy0 + 0.36, sBtn);
        const b = a + sg * 0.42; ring(new THREE.CylinderGeometry(0.01, 0.014, 0.11, 6), b, 0.74, dy0 + 0.585, blk); ring(new THREE.SphereGeometry(0.024, 8, 6), b, 0.74, dy0 + 0.65, lit(0xc8342a, 0.6));
        const k = PI - sg * 1.08; ring(new THREE.BoxGeometry(0.2, 0.62, 0.1), k, 0.81, dy0 + 0.31, dk);      // and a rack of computers in the corner, lights winking
        for (let r = 0; r < 3; r++) { ring(new THREE.BoxGeometry(0.17, 0.012, 0.012), k, 0.757, dy0 + 0.14 + r * 0.17, st); for (let c = 0; c < 4; c++) leds.push(ring(new THREE.BoxGeometry(0.018, 0.018, 0.01), k + (c - 1.5) * 0.045, 0.757, dy0 + 0.22 + r * 0.17, bas(...[[2.4, 0.4, 0.3], [0.4, 2.4, 0.7], [2.4, 1.8, 0.3], [0.4, 1.6, 2.6]][(r + c) % 4]))); }
        ring(new THREE.TorusGeometry(0.125, 0.022, 8, 24), k, 0.85, dy0 + 0.84, st); ring(new THREE.CircleGeometry(0.125, 24), k, 0.856, dy0 + 0.84, portM); }      // a porthole over it: the planet falls away in it at the launch
      add(new THREE.BoxGeometry(0.16, 0.38, 0.3).translate(0, dy0 + 0.19, -0.44), dk, cab); add(new THREE.PlaneGeometry(0.13, 0.12).rotateX(-PI / 2).translate(0, dy0 + 0.382, -0.5), sBtn, cab);      // between the seats: throttles and the yoke
      for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.014, 0.13, 0.014).rotateX(0.5 * sx - 0.1).translate(sx * 0.035, dy0 + 0.43, -0.38), st, cab); add(new THREE.SphereGeometry(0.022, 8, 6).translate(sx * 0.035, dy0 + 0.495, -0.38 + (0.5 * sx - 0.1) * 0.07), lit(sx < 0 ? 0xc8342a : 0xe8b020, 0.6), cab); }
      add(new THREE.CylinderGeometry(0.014, 0.018, 0.3, 8).rotateX(0.55).translate(0, dy0 + 0.5, -0.27), st, cab); add(new THREE.TorusGeometry(0.085, 0.014, 6, 16, PI * 1.25).rotateZ(-PI * 0.125).rotateX(0.55 - PI / 2 + PI / 2).translate(0, dy0 + 0.63, -0.19), blk, cab); add(new THREE.BoxGeometry(0.17, 0.02, 0.02).translate(0, dy0 + 0.63, -0.19), blk, cab);
      add(new THREE.BoxGeometry(0.5, 0.035, 0.26).translate(0, dy1 - 0.022, -0.38), dk, cab); add(new THREE.PlaneGeometry(0.46, 0.22).rotateX(PI / 2).translate(0, dy1 - 0.041, -0.38), sBtn, cab);      // switches overhead
      for (let k = 0; k < 6; k++) leds.push(add(new THREE.SphereGeometry(0.012, 6, 4).translate(-0.2 + k * 0.08, dy1 - 0.045, -0.26), bas(...(k % 2 ? [0.4, 2.4, 0.7] : [2.4, 1.6, 0.3])), cab));
      for (const y of [dy0 + 0.03, dy1 - 0.09]) add(new THREE.TorusGeometry(0.862, 0.012, 6, 44).rotateX(PI / 2).translate(0, y, 0), y < dy0 + 0.5 ? st : lit(0xb87333, 0.4), cab);      // a skirting rail and a copper pipe round the top
      for (const a of [0.62, 1.05, 2.1, 2.72, -0.62, -1.05, -2.1, -2.72]) ring(new THREE.BoxGeometry(0.035, dy1 - dy0, 0.025), a, 0.862, (dy0 + dy1) / 2, st);      // ribs
      ring(new THREE.CylinderGeometry(0.035, 0.035, 0.17, 10), 0.8, 0.82, dy0 + 0.34, lit(0xd02a20, 0.5)); ring(new THREE.CylinderGeometry(0.014, 0.02, 0.05, 8), 0.8, 0.82, dy0 + 0.45, blk);      // a fire extinguisher by the door
      ring(new THREE.BoxGeometry(0.15, 0.11, 0.04), -0.8, 0.845, dy0 + 0.6, lit(0xf2f2f2, 0.5)); ring(new THREE.BoxGeometry(0.07, 0.022, 0.006), -0.8, 0.822, dy0 + 0.6, lit(0xd02a20, 0.7)); ring(new THREE.BoxGeometry(0.022, 0.07, 0.006), -0.8, 0.822, dy0 + 0.6, lit(0xd02a20, 0.7));      // and a first-aid box
      add(new THREE.RingGeometry(0.2, 0.225, 28).rotateX(-PI / 2).translate(0, dy0 + 0.007, 0.3), lit(0xe8b020, 0.5), cab); U.leds = leds; }
    rocket.add(cab); U.inside = cab; }
  { const hx = Math.sin(-DA) * 0.92, hz = Math.cos(-DA) * 0.92, d = new THREE.Group(); d.position.set(hx, 0, hz); const leaf = add(seg(0.916, DA, dy0, dy1).translate(-hx, 0, -hz), white, d); leaf.material = paint({ side: THREE.DoubleSide });
    add(seg(0.92, DA, dy0 + 0.08, dy0 + 0.16).translate(-hx, 0, -hz), red, d); add(new THREE.SphereGeometry(0.15, 14, 10).scale(1, 1, 0.3).translate(-hx, dy0 + 0.72, 0.9 - hz), glass, d); add(new THREE.TorusGeometry(0.16, 0.03, 6, 18).translate(-hx, dy0 + 0.72, 0.925 - hz), steel, d); add(new THREE.BoxGeometry(0.05, 0.16, 0.05).translate(0.27 - hx, dy0 + 0.5, 0.89 - hz), steel, d);
    for (const y of [dy0 + 0.2, dy1 - 0.2]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8).translate(0, y, 0.01), dark, d); rocket.add(d); U.door = d; }
  add(new THREE.BoxGeometry(0.84, 0.05, 0.32).translate(0, SILL - 0.025, 0.99), steel);      // the sill
  // the steps, a folding ladder in two sections kept in a housing under the sill. It works as such a thing would: the folded ladder slides straight out, a pair of rams lowers it on its hinge
  // (every tread on its own pivot, so they all stay level), the lower section runs out of the upper one down to the ground, and last the handrails swing up and lock
  add(new THREE.BoxGeometry(0.9, 0.14, 0.26).translate(0, SILL - 0.12, 0.985), dark); add(new THREE.BoxGeometry(0.8, 0.012, 0.012).translate(0, SILL - 0.185, 1.116), red);
  { const st = new THREE.Group(), zf = 1.15 + STEP_N * 0.27, gy = rocketGround(0, zf + 0.1), drop = SILL - gy, rise = drop / (STEP_N + 1), py = SILL - 0.04, pz = 1.13; U.foot = { z: zf + 0.3, y: gy }; U.top = { z: 1.15, y: SILL };
    const L = Math.hypot(drop - rise * 0.5, STEP_N * 0.27), ang = Math.atan2(drop - rise * 0.5, STEP_N * 0.27), L1 = L * 0.53, ca = Math.cos(ang), sa = Math.sin(ang), half = STEP_N / 2;
    const lad = new THREE.Group(), A = new THREE.Group(), B = new THREE.Group(); lad.position.set(0, py, pz); lad.add(A); A.add(B); st.add(lad); const treads = [], railsF = [];
    for (let k = 1; k <= STEP_N; k++) { const dy = SILL - k * rise - py, dz = 1.15 + (k - 0.5) * 0.27 - pz, low = k > half, w = low ? 0.63 : 0.71, t = new THREE.Group(); t.position.set(0, dy * ca + dz * sa, -dy * sa + dz * ca - (low ? L - L1 : 0));
      add(new THREE.BoxGeometry(w, 0.04, 0.25), steel, t); add(new THREE.BoxGeometry(w, 0.012, 0.03).translate(0, 0.026, 0.11), red, t); for (const z of [-0.06, 0, 0.06]) add(new THREE.BoxGeometry(w - 0.06, 0.006, 0.012).translate(0, 0.022, z), dark, t); for (const x of [-1, 1]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8).rotateZ(Math.PI / 2).translate(x * (w / 2 + 0.01), 0, 0), dark, t); (low ? B : A).add(t); treads.push(t); }
    for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.035, 0.075, L1).translate(sx * 0.375, -0.02, L1 / 2), dark, A); add(new THREE.BoxGeometry(0.028, 0.055, L1).translate(sx * 0.338, -0.02, L1 / 2), steel, B); add(new THREE.BoxGeometry(0.05, 0.085, 0.05).translate(sx * 0.37, -0.02, L1 - 0.03), steel, A);      // side beams; the collar the lower section runs through
      const fp = new THREE.Group(); fp.position.set(sx * 0.338, -0.03, L1); add(new THREE.BoxGeometry(0.11, 0.03, 0.17).translate(0, -0.03, 0), dark, fp); B.add(fp); treads.push(fp);      // feet, level like the treads
      const mkRail = (par, x, y, z0, z1, posts) => { const r = new THREE.Group(); r.position.set(x, y, 0); add(new THREE.CylinderGeometry(0.017, 0.017, z1 - z0, 6).rotateX(Math.PI / 2).translate(0, 0.5, (z0 + z1) / 2), steel, r); for (const q of posts) { add(new THREE.CylinderGeometry(0.013, 0.013, 0.5, 6).translate(0, 0.25, lerp(z0, z1, q)), steel, r); add(new THREE.BoxGeometry(0.03, 0.03, 0.04).translate(0, 0.012, lerp(z0, z1, q)), dark, r); } par.add(r); railsF.push({ r, sx }); };
      mkRail(A, sx * 0.375, 0.03, 0.1, L1 - 0.05, [0, 0.5, 1]); mkRail(B, sx * 0.338, 0.015, L1 * 2 - L + 0.06, L1, [0.12, 1]); }
    const rams = [-1, 1].map((sx) => { const g = new THREE.Group(); g.position.set(sx * 0.3, SILL - 0.6, 0.83); add(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10).rotateX(Math.PI / 2).translate(0, 0, 0.18), dark, g); add(new THREE.SphereGeometry(0.04, 10, 8), steel, g); const rod = add(new THREE.CylinderGeometry(0.014, 0.014, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.5), steel, g), mid = add(new THREE.CylinderGeometry(0.021, 0.021, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.5), seam, g), eye = add(new THREE.SphereGeometry(0.03, 8, 6), steel, g); st.add(g); return { g, rod, mid, eye, sx }; });
    rocket.add(st); U.stairs = st; U.lad = { lad, A, B, treads, railsF, rams, L, L1, ang, py, pz, e: 0, t: 0 }; }
  const flame = add(new THREE.ConeGeometry(0.5, 3.2, 16).rotateX(Math.PI).translate(0, -1.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3.6, 0.9), transparent: true, opacity: 0.9, depthWrite: false })); flame.visible = false; U.flame = flame;
  rocket.traverse((o) => { if (o.isMesh && o !== flame && !o.material.isMeshBasicMaterial) { o.castShadow = o !== U.soot; o.receiveShadow = true; } });
  { const inner = new Set(); U.inside.traverse((o) => inner.add(o)); rocket.traverse((o) => { if (o.isMesh && !inner.has(o) && o.material.isMeshStandardMaterial && !o.material.envMap) { o.material.envMap = env; o.material.envMapIntensity = o.material.metalness > 0.5 ? 1.0 : 0.35; } }); }
  rocket.scale.setScalar(RS); surf(6, ROCKET, 0, rocket.position); orient(ROCKET, 0.6, rocket.quaternion); U.home = rocket.position.clone(); U.q0 = rocket.quaternion.clone(); scene.add(rocket); rocket.updateMatrixWorld(true); setBoard(0, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.1, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3020 })); surf(6, ROCKET, 0.1, ring.position); orient(ROCKET, 0, ring.quaternion); scene.add(ring); U.ring = ring;
}
const rocketPt0 = (x, y, z) => V(x, y, z).multiplyScalar(RS).applyQuaternion(orient(ROCKET, 0.6, new THREE.Quaternion())).addScaledVector(ROCKET, PL[6].R).add(PL[6].c);      // the same before the land is laid (near enough)
// a point given in the rocket's own measure (x to its right, z out of the door), set down in the world; and how high the ground is there, in the same measure
const rkQ = new THREE.Quaternion(), rkV = V(), RK = { land: false, o: V(0, -5000, 0) }, meadowY = (rho) => -1.2 * (1 - Math.exp(-rho * rho / 33.6));      // the meadow rises to a low mound just as round as Mila's planet, so the steps reach the grass
function rocketPt(x, y, z, out) { if (RK.land) return out.set(x, y, z).multiplyScalar(RS).add(RK.o); orient(ROCKET, 0.6, rkQ); return out.set(x, y, z).multiplyScalar(RS).applyQuaternion(rkQ).add(surf(6, ROCKET, 0, rkV)); }
function rocketGround(x, z) { if (RK.land) return meadowY(RS * Math.hypot(x, z)) / RS; const p = rocketPt(x, 0, z, V()), d = p.clone().sub(PL[6].c).normalize(); return surf(6, d, 0, V()).sub(surf(6, ROCKET, 0, rkV)).dot(ROCKET) / RS; }
// door (0 shut .. 1 open) and steps (0 folded away .. 1 down)
function setBoard(door, steps) {
  const U = rocket.userData, S = U.lad; U.door.rotation.y = -1.95 * sm(0, 1, door); U.inside.visible = door > 0.02 || inCab; U.stairs.visible = steps > 0.01;
  const e = clamp(steps, 0, 1), out = sm(0, 0.28, e), down = sm(0.28, 0.6, e), run = sm(0.58, 0.88, e), up = sm(0.86, 1, e), phi = S.ang * down;
  S.A.position.z = -S.L1 * (1 - out); S.lad.rotation.x = phi; S.B.position.z = (S.L - S.L1) * run; for (const t of S.treads) t.rotation.x = -phi; for (const q of S.railsF) q.r.rotation.z = q.sx * 1.5708 * (1 - up);
  for (const q of S.rams) { const lz = S.A.position.z + S.L1 * 0.62, ty = S.py - Math.sin(phi) * lz - Math.cos(phi) * 0.02, tz = S.pz + Math.cos(phi) * lz - Math.sin(phi) * 0.02; tmpV.set(q.sx * 0.375 - q.g.position.x, ty - q.g.position.y, tz - q.g.position.z); const d = tmpV.length();      // the rams reach from the hull to the upper section and push it down
    q.g.quaternion.setFromUnitVectors(ZA, tmpV.divideScalar(d)); q.rod.scale.z = d; q.mid.scale.z = Math.min(d, 0.36 + (d - 0.36) * 0.5); q.eye.position.z = d; q.g.visible = out > 0.55; }
  if (e !== S.e) { const now = performance.now(), ph = (x) => (x < 0.28 ? 0 : x < 0.6 ? 1 : x < 0.87 ? 2 : x < 1 ? 3 : 4);      // the sound of it: a motor running, and a clunk as each stage locks
    if (audio.on && G.mode !== 'title') { if (ph(e) !== ph(S.e)) { audio.burst(420, 1.2, 0.07, 0.09, 'lowpass'); audio.tone(95, 0.09, 'square', 0.035, 0.6); } else if (now - S.t > 110 && e > 0 && e < 1) { S.t = now; audio.tone([70, 52, 88, 120][ph(e)] || 70, 0.13, 'sawtooth', 0.016, 1.04); } } S.e = e; }
}
// where an animal is on its way aboard: u 0..1 round to the foot of the steps, 1..2 up them, 2..3 in through the door
function board(a, u, dt, speed) {
  const U = rocket.userData, F = a.from, up = RK.land ? YA : ROCKET; let x = 0, y, z, k = 1, sit = 0;
  if (u < 1) { const g = sm(0, 1, u), ang = F.ang * (1 - sm(0.1, 1, u)), rad = lerp(lerp(F.rad, Math.max(F.rad, lerp(F.rad, 2.5, Math.min(1, Math.abs(F.ang) * 2))), sm(0, 0.25, u)), U.foot.z, g); x = Math.sin(ang) * lerp(rad, U.foot.z, sm(0.7, 1, u)); z = Math.cos(ang) * lerp(rad, U.foot.z, sm(0.7, 1, u)); y = rocketGround(x, z); }
  else if (u < 2) { const t = u - 1; z = lerp(U.foot.z, U.top.z, t); y = lerp(U.foot.y, U.top.y, sm(0.04, 0.96, t)) + Math.abs(Math.sin(t * Math.PI * STEP_N)) * 0.05; }
  else { const t = sm(0, 1, Math.min(1, u - 2)); z = lerp(U.top.z, -0.3, t); x = F.seat * t; y = SILL + 0.2 * sm(0.72, 1, t); k = 1 - 0.18 * t; sit = u >= 3 ? 1 : 0; }      // in through the door, to a seat
  rocketPt(x, y, z, tmpV); const mv = tmpV2.copy(tmpV).sub(a.root.position); a.root.position.copy(tmpV); a.root.scale.setScalar(a.s0 * k); a.root.visible = true;
  mv.addScaledVector(up, -mv.dot(up)); if (sit) rocketPt(0, 0, 1, mv).sub(rocketPt(0, 0, 0, tmpV3)); if (mv.lengthSq() > 1e-7) { mv.normalize(); if (!a.face) a.face = mv.clone(); else a.face.lerp(mv, Math.min(1, dt * 10)).normalize(); }
  if (a.face) { tmpM.makeBasis(tmpV3.copy(up).cross(a.face).normalize(), up, tmpV.copy(a.face)); a.root.quaternion.setFromRotationMatrix(tmpM); }
  a.animate(dt, { speed: sit || u <= 0 ? 0 : speed, grounded: true, vy: 0, sit, happy: 1, pant: true });
}
// ---- home: a meadow on Earth, where Staś is waiting
let meadow = null, stas = null, fadeEl = null;
function buildEarth() {
  meadow = new THREE.Group(); meadow.position.copy(RK.o); meadow.visible = false; scene.add(meadow); const r = rng(2026), M = (o) => new THREE.MeshStandardMaterial(o);
  { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2f78d0'); gr.addColorStop(0.42, '#7fb8ea'); gr.addColorStop(0.5, '#dcecf6'); gr.addColorStop(1, '#dcecf6'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    meadow.add(new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }))); }
  { const N = 150, g = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), pos = g.attributes.position, col = new Float32Array(pos.count * 3), w = (u) => Math.sign(u) * Math.abs(u) ** 2.6 * 700;      // the ground: finely made near the rocket, rolling away to far hills
    for (let k = 0; k < pos.count; k++) { const x = w(pos.getX(k)), z = w(pos.getZ(k)), rho = Math.hypot(x, z), f = fbm(x * 0.05 + 9, z * 0.05 + 4, 3, 77), f2 = fbm(x * 0.6, z * 0.6, 2, 78); pos.setXYZ(k, x, meadowY(rho) + sm(30, 260, rho) * (fbm(x * 0.006 + 3, z * 0.006, 3, 80) - 0.42) * 70, z); const sh = 0.8 + f * 0.5 + (f2 - 0.5) * 0.2; col[k * 3] = 0.2 * sh; col[k * 3 + 1] = 0.5 * sh; col[k * 3 + 2] = 0.13 * sh; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M({ vertexColors: true, roughness: 1, bumpMap: grainTex(500, 500), bumpScale: 1.5 })); m.receiveShadow = true; meadow.add(m); }
  const scatter = (geo, mat, n, r0, r1, s0, s1, shadow) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let k = 0; k < n; k++) { const a = r() * 6.2832, rad = r0 + (r1 - r0) * Math.sqrt(r()); dummy.position.set(Math.cos(a) * rad, meadowY(rad) - 0.03, Math.sin(a) * rad); dummy.quaternion.setFromAxisAngle(YA, r() * 6.28); dummy.scale.setScalar(s0 + r() * (s1 - s0)); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); } m.castShadow = !!shadow; m.receiveShadow = true; m.frustumCulled = false; meadow.add(m); dummy.scale.setScalar(1); };
  scatter(tuftGeo(), M({ color: 0x74c64e, vertexColors: true, roughness: 0.9 }), HQ ? 22000 : 5000, 2.4, 30, 0.5, 1.05); scatter(PROP.flower, vcMat, 260, 2.6, 24, 0.5, 0.9); { const list = [], far = [], tm = M({ vertexColors: true, roughness: 0.94 });      // real trees round the meadow: a few near, a wood closing the far side
    for (let k = 0; k < 40; k++) { const a = r() * 6.2832, rad = 20 + 110 * Math.sqrt(r()); const x = Math.cos(a) * rad, z = Math.sin(a) * rad; list.push([x, meadowY(rad) + sm(30, 260, rad) * (fbm(x * 0.006 + 3, z * 0.006, 3, 80) - 0.42) * 70, z, (r() * 3) | 0, 0.55 + r() * 0.4]); }
    for (let k = 0; k < 150; k++) { const a = r() * 6.2832, rad = 130 + 190 * r(), x = Math.cos(a) * rad, z = Math.sin(a) * rad; far.push([x, meadowY(rad) + sm(30, 260, rad) * (fbm(x * 0.006 + 3, z * 0.006, 3, 80) - 0.42) * 70, z, (r() * 3) | 0, 0.8 + r() * 0.5]); }
    plantTrees(meadow, list, tm, r, 2.6, false); plantTrees(meadow, far, tm, r, 2.6, true); } scatter(PROP.rock, vcMat, 14, 8, 60, 0.8, 2, true);
  { const cg = mergeGeometries([[0, 0, 0, 1], [0.9, -0.15, 0.2, 0.75], [-0.85, -0.2, -0.1, 0.7], [0.3, 0.25, -0.5, 0.65], [-0.3, 0.1, 0.55, 0.6]].map(([x, y, z, q]) => new THREE.SphereGeometry(q, 12, 9).translate(x, y, z))), m = new THREE.InstancedMesh(cg, M({ color: 0xffffff, emissive: 0xbfd0e4, emissiveIntensity: 0.55, roughness: 1 }), 16);      // fair-weather clouds
    for (let k = 0; k < 16; k++) { const a = r() * 6.2832, rad = 160 + r() * 520; dummy.position.set(Math.cos(a) * rad, 70 + r() * 90, Math.sin(a) * rad); dummy.quaternion.identity(); const q = 16 + r() * 26; dummy.scale.set(q * 1.7, q * 0.6, q); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); } m.frustumCulled = false; meadow.add(m); dummy.scale.setScalar(1); }
  // Staś: a boy in a striped jumper, waving
  { stas = new THREE.Group(); const skin = M({ color: 0xf2c9a0, roughness: 0.7 }), redm = M({ color: 0xd43a2c, roughness: 0.8 }), blue = M({ color: 0x2c4f9a, roughness: 0.85 }), hair = M({ color: 0x6a4424, roughness: 0.9 }), whitem = M({ color: 0xf4f1ea, roughness: 0.8 }), darkm = M({ color: 0x1c1a1c, roughness: 0.6 }), add = (g, m, par = stas) => { const o = new THREE.Mesh(g, m); o.castShadow = true; par.add(o); return o; };
    for (const sx of [-1, 1]) { add(new THREE.CylinderGeometry(0.075, 0.07, 0.56, 10).translate(sx * 0.1, 0.36, 0), blue); add(new THREE.BoxGeometry(0.12, 0.08, 0.24).translate(sx * 0.1, 0.045, 0.04), whitem); }
    add(new THREE.CylinderGeometry(0.17, 0.2, 0.52, 14).translate(0, 0.88, 0), redm); for (const y of [0.74, 0.9, 1.06]) add(new THREE.CylinderGeometry(0.19 - (y - 0.74) * 0.09, 0.195 - (y - 0.74) * 0.09, 0.06, 14).translate(0, y, 0), whitem); add(new THREE.SphereGeometry(0.17, 12, 8, 0, 6.2832, 0, 1.6).translate(0, 1.13, 0), redm);
    add(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 10).translate(0, 1.2, 0), skin); const head = new THREE.Group(); head.position.y = 1.4; stas.add(head); add(new THREE.SphereGeometry(0.19, 20, 16), skin, head); add(new THREE.SphereGeometry(0.2, 20, 14, 0, 6.2832, 0, 1.75).rotateX(-0.35), hair, head);
    for (const sx of [-1, 1]) { add(new THREE.SphereGeometry(0.024, 8, 6).translate(sx * 0.07, 0.02, 0.175), darkm, head); add(new THREE.SphereGeometry(0.04, 8, 6).scale(0.5, 1, 1).translate(sx * 0.19, 0, 0), skin, head); } add(new THREE.SphereGeometry(0.03, 8, 6).translate(0, -0.03, 0.19), skin, head); add(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, -0.06, 0.165), darkm, head);
    stas.userData.head = head; stas.userData.arms = [-1, 1].map((sx) => { const a = new THREE.Group(); a.position.set(sx * 0.21, 1.1, 0); add(new THREE.CylinderGeometry(0.055, 0.05, 0.4, 10).translate(0, -0.2, 0), redm, a); add(new THREE.SphereGeometry(0.06, 10, 8).translate(0, -0.42, 0), skin, a); a.rotation.z = sx * 0.18; stas.add(a); return a; });
    const sp = V(2.4 * RS, 0, 4.9 * RS); stas.position.set(sp.x, meadowY(Math.hypot(sp.x, sp.z)), sp.z); stas.rotation.y = Math.atan2(-sp.x * 0.6, -sp.z + 2.5); stas.scale.setScalar(1.12); meadow.add(stas);
    { const kids = stas.children.slice(), legs = new THREE.Group(), body = new THREE.Group(); kids.forEach((o, k) => (k < 4 ? legs : body).add(o)); stas.add(legs, body); Object.assign(stas.userData, { legs, body, yaw0: stas.rotation.y }); } }      // legs apart from the rest, so that he can kneel
  fadeEl = document.createElement('div'); fadeEl.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:3'; document.body.appendChild(fadeEl);
}
function toEarth(on) {      // change the set: from space to the meadow at home, and back
  RK.land = on; meadow.visible = on; skyG.visible = !on; const U = rocket.userData; stas.userData.d0 = stas.userData.c0 = null; stas.rotation.y = stas.userData.yaw0; if (on) { rocket.quaternion.identity(); for (const a of [dog, cat]) a.face = null; dog.from = { ang: Math.atan2(1.5, 4.0), rad: Math.hypot(1.5, 4.0), seat: -0.4 }; cat.from = { ang: Math.atan2(2.9, 3.6), rad: Math.hypot(2.9, 3.6), seat: 0.4 }; jetpack.visible = false; } else { rocket.quaternion.copy(U.q0); if (fadeEl) fadeEl.style.opacity = 0; }
  rocket.userData.ring.visible = !on;
}

let BONE_G = null;
function boneGeo() { return BONE_G || (BONE_G = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.06, 0.36, 6).rotateZ(Math.PI / 2), ...[[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([a, b]) => new THREE.SphereGeometry(0.09, 7, 5).translate(a * 0.19, b * 0.07, 0))])); }
// a shield to pick up: a bubble with a blue heart of light; it takes one knock for her
function addShield(p) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.6, 2.6), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); m.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0).scale(1, 1.25, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.6, 5) })), new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 30), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 3.5, 5) }))); m.position.copy(p); scene.add(m); shields.push({ p: m.position, got: false, m }); }
// asteroid rock: grey-brown, mottled, pitted with craters big and small
function rockTex() {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = rng(321);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = fbm(x / 60, y / 60, 4, 5), f2 = fbm(x / 11, y / 11, 3, 6), f3 = fbm(x / 3, y / 3, 2, 7), v = 66 + f * 74 + (f2 - 0.5) * 44 + (f3 - 0.5) * 26, i = (y * W + x) * 4; d[i] = v; d[i + 1] = v * 0.93; d[i + 2] = v * 0.84; d[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  for (let k = 0; k < 190; k++) { const x = r() * W, y = r() * H, q = k < 14 ? 16 + r() * 22 : 2.5 + r() * 9, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(22,18,14,.6)'); gr.addColorStop(0.62, 'rgba(26,21,16,.38)'); gr.addColorStop(0.8, 'rgba(238,228,208,.42)'); gr.addColorStop(1, 'rgba(238,228,208,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, q, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.anisotropy = 4; return t;
}
// one asteroid: a lumpy, lopsided body with a few real craters knocked into it (four different ones are made)
function asteroidGeo(seed, detail = 7) {
  const r = rng(seed), g = new THREE.IcosahedronGeometry(1, detail), pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3), S = [0.85 + r() * 0.4, 0.62 + r() * 0.3, 0.8 + r() * 0.35], cr = []; let bowl = 0;
  for (let k = 0; k < 6; k++) { const a = 0.22 + r() * 0.36; cr.push({ d: randDir(r), a, co: Math.cos(a * 1.5), dep: a * (0.35 + r() * 0.25) }); }
  const f = (x, y, z) => { let h = 1 + (n3(x * 1.15, y * 1.15, z * 1.15, 3, seed) - 0.5) * 2.3 + (n3(x * 3.3, y * 3.3, z * 3.3, 3, seed + 3) - 0.5) * 0.6; bowl = 0; for (const c of cr) { const dt = x * c.d.x + y * c.d.y + z * c.d.z; if (dt < c.co) continue; const t = Math.acos(Math.min(1, dt)) / c.a, b = 1 - sm(0.3, 1, t); h += c.dep * (0.3 * Math.exp(-(((t - 1.05) / 0.18) ** 2)) - b); if (b > bowl) bowl = b; } return Math.max(0.35, h); };
  const P3 = (x, y, z, o) => { const l = Math.hypot(x, y, z), h = f(x / l, y / l, z / l); return o.set(x / l * h * S[0], y / l * h * S[1], z / l * h * S[2]); }, a = V(), b = V(), c = V(), e = 0.02;
  for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k); let tx = z, tz = -x; const tl = Math.hypot(tx, tz); if (tl < 1e-4) { tx = 1; tz = 0; } else { tx /= tl; tz /= tl; } const ux = y * tz, uy = z * tx - x * tz, uz = -y * tx;
    P3(x + tx * e, y, z + tz * e, b); P3(x + ux * e, y + uy * e, z + uz * e, c); P3(x, y, z, a); const bw = bowl, v = 0.72 + n3(x * 2.4, y * 2.4, z * 2.4, 3, seed + 7) * 0.7 - bw * 0.3; b.sub(a); c.sub(a); b.cross(c).normalize(); if (b.dot(a) < 0) b.negate();
    pos.setXYZ(k, a.x, a.y, a.z); nor.setXYZ(k, b.x, b.y, b.z); col[k * 3] = v; col[k * 3 + 1] = v * 0.95; col[k * 3 + 2] = v * 0.88; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
}
function makeSlug() {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0x8a4fd0, emissive: 0x5a1fa8, emissiveIntensity: 0.6, roughness: 0.35 }), spot = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.4, 1.4) });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12).scale(0.9, 0.62, 1.35).translate(0, 0.28, 0), skin), tail = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8).scale(0.8, 0.5, 1.4).translate(0, 0.16, -0.62), skin); g.add(body, tail);
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 6).translate(0, 0.21, 0), skin); st.position.set(s * 0.16, 0.42, 0.38); st.rotation.z = -s * 0.25; const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })); eye.position.y = 0.46; const pu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x101018 })); pu.position.set(0, 0.47, 0.075); st.add(eye, pu); g.add(st); }
  for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), spot); d.position.set(Math.sin(k * 2.2) * 0.26, 0.5 + Math.cos(k * 1.7) * 0.05, -0.3 + k * 0.14); g.add(d); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
// the curve of a throw from a pad: out along the pad, round in a lazy arc, in along the landing
function bez(pd) { const n = pd.n, p0 = surf(pd.pl, n, 0.5);
  if (pd.to === 'jet') { const p3 = J0.clone(), d = p0.distanceTo(p3); return { p0, p1: p0.clone().addScaledVector(n, d * 0.33), p2: p3.clone().addScaledVector(n, -d * 0.33), p3, T: 2.4 }; }
  const p3 = surf(pd.to, pd.m, 0), d = p0.distanceTo(p3), side = perp(n);
  return { p0, p1: p0.clone().addScaledVector(n, d * 0.36).addScaledVector(side, d * 0.2), p2: p3.clone().addScaledVector(pd.m, d * 0.36).addScaledVector(side, d * 0.2), p3, T: clamp(d / 30, 2.4, 4.2) }; }
function bezAt(b, t, out = V()) { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(b.p0, u * u * u).addScaledVector(b.p1, 3 * u * u * t).addScaledVector(b.p2, 3 * u * t * t).addScaledVector(b.p3, t * t * t); }

function dressAnimals() {
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false }), collar = new THREE.MeshStandardMaterial({ color: 0xd8dde6, metalness: 0.7, roughness: 0.3 });
  const envT = (() => { const W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(31), at = (d) => [(Math.atan2(d.z, d.x) / 6.2832 + 0.5) * W, (0.5 - Math.asin(d.y) / Math.PI) * H];      // what the glass of a helmet mirrors: the stars, the sun, the Earth
    g.fillStyle = '#04060f'; g.fillRect(0, 0, W, H); for (let k = 0; k < 150; k++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * W, r() * H, 1.3, 1.3); }
    const blob = (d, rad, c0, c1) => { const [x, y] = at(d), gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, c0); gr.addColorStop(0.35, c1); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
    blob(V(-1500, -700, -2400).normalize(), 20, 'rgba(120,180,255,.9)', 'rgba(50,110,220,.55)'); blob(SUN, 15, 'rgba(255,255,255,1)', 'rgba(255,220,150,.6)'); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; })();
  const refl = new THREE.ShaderMaterial({ uniforms: { uEnv: { value: envT } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D uEnv; varying vec3 vN; varying vec3 vP; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vP), R = reflect(-V, N); vec2 uv = vec2(atan(R.z, R.x) / 6.2832 + 0.5, asin(clamp(R.y, -1.0, 1.0)) / 3.1416 + 0.5); vec3 c = texture2D(uEnv, uv).rgb; float f = pow(1.0 - max(dot(N, V), 0.0), 2.2); gl_FragColor = vec4(c * (0.3 + 0.9 * f) + pow(c, vec3(5.0)) * 2.4 + vec3(0.45, 0.65, 1.0) * f * 0.2, 1.0); }' });
  const hel = (r) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), glass); b.renderOrder = 3; { const rf = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 28, 18), refl); rf.renderOrder = 4; g.add(rf); } const c = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, r * 0.11, 8, 24).rotateX(Math.PI / 2).translate(0, -r * 0.72, 0), collar); g.add(b, c); return g; };
  const dh = hel(0.2); dh.position.set(0, 0.0, 0.07); dog.head.add(dh); const ch = hel(0.2); ch.position.set(0, 0.02, 0.03); cat.head.add(ch);
  // the jet pack: two tanks on her back, two nozzles, two flames
  jetpack = new THREE.Group(); const steel = new THREE.MeshStandardMaterial({ color: 0xd9dde4, metalness: 0.8, roughness: 0.3 }), red = new THREE.MeshStandardMaterial({ color: 0xd43a2c, roughness: 0.5 }), fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.5, 0.35), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }), fc = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.4, 3.6), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }); jetpack.userData.flames = [];
  for (const s of [-1, 1]) { const tk = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 12).rotateX(Math.PI / 2), steel); tk.position.set(s * 0.068, 0, 0); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.057, 10, 8).translate(0, 0, 0.1), red); cap.position.x = s * 0.068; const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.07, 10).rotateX(Math.PI / 2).translate(0, 0, -0.18), new THREE.MeshStandardMaterial({ color: 0x2c2e34, roughness: 0.4 })); nz.position.x = s * 0.068;
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.42, 10).rotateX(-Math.PI / 2).translate(0, 0, -0.42), fm); fl.position.x = s * 0.068; fl.visible = false; const co = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.26, 8).rotateX(-Math.PI / 2).translate(0, 0, -0.33), fc); co.position.x = s * 0.068; co.visible = false; jetpack.add(tk, cap, nz, fl, co); jetpack.userData.flames.push(fl, co); }      // each flame: a white-blue core inside an orange cone
  jetpack.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.05).translate(0, -0.045, 0.02), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.9 })));
  jetpack.traverse((o) => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); jetpack.position.set(0, 0.215, -0.03); jetpack.scale.setScalar(1.25); jetpack.visible = false; dog.body.add(jetpack);
}

// ------------------------------------------------------------------ HUD and input
let hintT = 0, pickT = 0;
function hint(key, once = true) { if (once) { if (G.hints.has(key)) return; G.hints.add(key); } $('hint').textContent = T(key); $('hint').style.opacity = 1; hintT = 4.2; }
function pick(text) { $('pick').textContent = text; $('pick').style.opacity = 1; pickT = 1.8; }
function place(name) { const el = $('place'); $('placeKind').textContent = T('k_place'); $('placeName').textContent = name; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); if (audio.on) audio.placeChime(); }
const buzz = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (_) { /* not supported */ } };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const helmIcon = '<svg viewBox="0 0 32 32"><circle cx="16" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path fill="currentColor" d="M8 24h16v4H8z"/></svg>';
const shown = {};
const cellsOf = (g) => cells.filter((c) => GRP[c.pl] === g), stageOf = () => (P.mode === 'jet' ? 5 : P.cur + (P.cur >= 5 ? 1 : 0));
function hud(force) {
  const set = (id, v, html) => { if (!force && shown[id] === v) return; shown[id] = v; if (html) $(id).innerHTML = v; else $(id).textContent = v; };
  set('rScore', T('bones', G.bones)); set('rSub', T('time', clock(G.time)) + ` · 🦴 ${G.gold}/7 · 🏅 ${G.medals}`); const sg = G.seg, st = Math.floor(G.segT[sg]), sw = G.segDone[sg] ? '' : ` · ⏱ ${st}${st <= PAR[sg] ? '/' + PAR[sg] : ''} s`;      // the stopwatch for this stretch, and the time that earns its medal
  { const jet = P.mode === 'jet' && G.mode === 'play'; fuelEl.style.opacity = jet ? 1 : 0; if (jet) { fuelEl.firstChild.style.width = Math.round(G.fuel * 100) + '%'; fuelEl.firstChild.style.background = G.fuel < 0.2 ? '#ff3b2a' : 'linear-gradient(90deg,#ff7a2a,#ffd35a)'; } }
  set('rLives', [0, 1, 2].map((i) => `<span class="${i < G.lives ? '' : 'lost'}" style="color:#9fe4ff">${helmIcon}</span>`).join(''), true);
  if (P.mode === 'jet') set('rLabel', T('jetL', Math.max(0, Math.round((P.p.distanceTo(PL[5].c) - PL[5].R) / 10) * 10)) + sw);
  else { const cs = cellsOf(GRP[P.cur]), got = cs.filter((c) => c.got).length; set('rLabel', T('cellsL', P.cur + 1, got, cs.length, got === cs.length ? ' ✓' : '') + sw); }
  const k = Math.round(clamp(stageOf() / 7 + (P.mode === 'jet' ? clamp(1 - P.p.distanceTo(J1) / JLEN, 0, 1) / 7 : 0), 0, 1) * 100); if (shown.prog !== k) { shown.prog = k; $('rDog').style.left = k + '%'; }
}
function applyLang() {
  $('title').querySelector('h1').innerHTML = `<small>${T('over')}</small>${T('title')}`;
  $('title').querySelector('.story').textContent = T('story'); $('start').textContent = T('start'); $('title').querySelector('.keys').textContent = T('keys');
  $('again').textContent = T('again'); $('menu').textContent = T('menu'); $('lang').textContent = lang === 'pl' ? 'EN' : 'PL'; shown.bark = null; hud(true);
}
function jump() {
  if (G.mode !== 'play' || P.mode !== 'walk' || !P.ground) return;
  let v0 = 8.6; if (P.cur === 0) { relief(0, P.up.x, P.up.y, P.up.z); if (RF.m > 0) { v0 = 15; ripple(P.p, PL[0].c); ripple(tmpV.copy(P.p).addScaledVector(P.h, 0.4), PL[0].c); if (audio.on) { audio.splash(0.5); audio.tone(170, 0.35, 'sine', 0.12, 2.8); }      // the ponds of the green planet are springy: a jump from the water goes far higher
      for (let k = 0; k < 22; k++) { tmpV.copy(perp(P.up)).applyAxisAngle(P.up, Math.random() * 6.28).multiplyScalar(1 + Math.random() * 2.5).addScaledVector(P.up, 3 + Math.random() * 5); pAdd.spawn(P.p.x, P.p.y, P.p.z, tmpV.x, tmpV.y, tmpV.z, 0.7, 0.16, 0.03, 1.4, 1.9, 2.2, 0.9, 0, 0.5); } } }
  P.ground = false; P.v.addScaledVector(P.up, v0 - P.v.dot(P.up)); if (audio.on) audio.jump();
  for (let k = 0; k < 6; k++) { const a = Math.random() * 6.28; tmpV.copy(P.h).applyAxisAngle(P.up, a); pAdd.spawn(P.p.x, P.p.y, P.p.z, tmpV.x * 2, tmpV.y * 2, tmpV.z * 2, 0.4, 0.15, 0.5, 1.2, 1.2, 1.3, 0.35, 0, 2); }
}
function bark() { if (G.mode !== 'play') return; dog.bark(); if (audio.on) audio.bark();
  if (P.mode !== 'walk') return; if (P.cur === 4) breath(7); let any = false;
  if (CATH.run === 1 && P.cur === 6 && cat.root.position.distanceTo(P.p) < 10) { CATH.herd = 2.8; CATH.tired = 0; pick(T('milaShoo')); if (audio.on) audio.meow(1.5); }      // a bark sends Mila running for the rocket      // a bark frightens the slugs near by: they turn tail and hurry off, and cannot hurt her while they do
  for (const q of slugs) if (q.pl === P.cur && q.p.distanceTo(P.p) < 7) { const z = tmpV.copy(q.e1).multiplyScalar(-Math.sin(q.a)).addScaledVector(q.e2, Math.cos(q.a)).multiplyScalar(Math.sign(q.w)); if (z.dot(tmpV2.copy(P.p).sub(q.p)) > 0) q.w = -q.w; q.scare = 3.2; any = true;
    for (let k = 0; k < 12; k++) pAdd.spawn(q.p.x + P.up.x * 0.6, q.p.y + P.up.y * 0.6, q.p.z + P.up.z * 0.6, (Math.random() - 0.5) * 4 + P.up.x * 3, (Math.random() - 0.5) * 4 + P.up.y * 3, (Math.random() - 0.5) * 4 + P.up.z * 3, 0.5, 0.16, 0.02, 3, 4, 1.2, 1, 0, 1.5); }
  if (any) { pick(T('scared')); if (audio.on) audio.yip(2.6); }
}
// a stretch of the level is over: was it quick enough for a medal?
function segEnd(a) { if (G.segDone[a]) return; G.segDone[a] = true; if (G.segT[a] > PAR[a] || G.segT[a] < 0.5) return; G.medals++; G.medalOf[a] = true; medEl.textContent = T('medal', clock(G.segT[a])); medEl.style.opacity = 1; medT = 2.8; if (audio.on) { audio.chime(4); audio.coin(5); } }
function clearCracks() { if (crackEl) crackEl.innerHTML = ''; }
// a rock struck her: bits fly, and the knock leaves a crack in the glass of her helmet for the rest of the flight
function rockHit() { const l0 = G.lives; hurt('rock'); if (G.lives >= l0) return; shatter(P.p, 9, 7);
  const w = window.innerWidth, h = window.innerHeight, cx = w * (0.12 + Math.random() * 0.76), cy = h * (Math.random() < 0.5 ? 0.14 + Math.random() * 0.2 : 0.6 + Math.random() * 0.2), f = (v) => v.toFixed(1); let d = '';
  for (let k = 0; k < 7; k++) { let a = k / 7 * 6.28 + Math.random() * 0.6, x = cx, y = cy; const len = 30 + Math.random() * 100; d += `M${f(x)} ${f(y)}`; for (let j = 0; j < 4; j++) { a += (Math.random() - 0.5) * 0.9; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; d += `L${f(x)} ${f(y)}`; if (j === 1 && Math.random() < 0.6) { const b = a + (Math.random() < 0.5 ? 0.8 : -0.8); d += `l${f(Math.cos(b) * len / 5)} ${f(Math.sin(b) * len / 5)}M${f(x)} ${f(y)}`; } } }
  crackEl.insertAdjacentHTML('beforeend', `<svg style="position:absolute;left:0;top:0;width:100%;height:100%"><path d="${d}" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.6" stroke-linecap="round" style="filter:drop-shadow(0 0 2px rgba(160,220,255,.9))"/></svg>`);
}
// splinters of rock, and a puff of dust
function shatter(p, n, sp) {
  for (let k = 0; k < n; k++) { const q = FX.deb[FX.debK = (FX.debK + 1) % FX.deb.length]; q.p.copy(p).add(tmpV.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)); q.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(sp * (0.3 + Math.random())); q.ax.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); q.s = 0.1 + Math.random() * 0.32; q.life = q.l0 = 1.4 + Math.random() * 1.4; }
  for (let k = 0; k < 10; k++) pAdd.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * sp, (Math.random() - 0.5) * sp, (Math.random() - 0.5) * sp, 0.9 + Math.random() * 0.6, 0.3, 1.5, 0.5, 0.45, 0.4, 0.4, 0, 1.5);
}
// she caught the comet: it carries her off the cheese moon, round to the twins, with a sack of bones for the ride
function rideComet() {
  const p3 = surf(2, LAND[2], 0), p0 = P.p.clone(), d = p0.distanceTo(p3); COM.ride = true;
  P.fly = { b: { p0, p1: p0.clone().addScaledVector(P.up, d * 0.3).addScaledVector(COM.v, d * 0.2), p2: p3.clone().addScaledVector(LAND[2], d * 0.36), p3, T: 4.6 }, t: 0, pre: 0, pd: { to: 2, m: LAND[2], n: COM.v.clone() }, up0: P.up.clone(), comet: true };
  P.mode = 'fly'; P.ground = false; G.bones += 20; G.shake = 0.3; pick(T('comet', 20)); buzz([30, 30, 60]); if (audio.on) { audio.whoosh(); audio.chime(5); audio.bark(); } dog.bark();
}
window.addEventListener('keydown', (e) => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'Space') { if (G.mode === 'title') startGame(); else jump(); e.preventDefault(); }
  if (e.code === 'Enter' && G.mode === 'title') startGame();
  if (e.code === 'KeyH') bark();
  if (e.code === 'KeyM' && audio.on) audio.toggleMusic();
  if (e.code === 'KeyP') document.body.classList.toggle('clean');
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
// a code for testing: typing "next" puts her straight on the next planet (on the last one it hands over the cells that are left)
let typed = '';
window.addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return; typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'next') { typed = ''; skipPlanet(); } });
function skipPlanet() {
  if (G.mode !== 'play') return;
  if (P.cur === 6 && P.mode === 'walk' && !P.fly) { for (const c of cells) if (c.pl === 6 && !c.got) { c.got = true; c.hid = c.wait = false; c.m.visible = false; } CATH.run = 2; rocket.userData.fuel = true;      // and on the last planet: straight to the rocket, and aboard
    rocketPt(1.3, 0, 3.6, tmpV).sub(PL[6].c).normalize(); P.up.copy(tmpV); surf(6, P.up, 0, P.p); P.v.set(0, 0, 0); P.ground = true; P.h.copy(ROCKET).addScaledVector(P.up, -ROCKET.dot(P.up)).normalize(); G.segDone[6] = true; G.mode = 'win'; G.endT = 0; if (audio.on) audio.fanfare(); for (const id of ['rTop', 'rLives', 'rMila', 'hint', 'pick']) $(id).style.opacity = 0; return; }
  const i = P.fly ? (typeof P.fly.pd.to === 'number' ? P.fly.pd.to : 5) : P.mode === 'jet' ? 5 : P.cur + 1;
  P.fly = null; P.spin = 0; COM.ride = false; for (const f of jetpack.userData.flames) f.visible = false; G.segDone[G.seg] = true; G.seen[i] = true;      // no medal for a stretch that was skipped
 
  for (const c of cells) if (c.pl < i && !c.got) { c.got = true; c.m.visible = false; }      // what was left behind counts as done, so nothing ahead waits on it
  if (i >= 3 && !SW.on) { SW.on = true; SW.cell.lock = false; SW.cage.visible = false; SW.btn.material.color.setRGB(0.4, 3, 1); SW.btn.position.y = -0.1; SW.beam.visible = SW.icon.visible = false; }
  P.up.copy(LAND[i]); surf(i, P.up, 0.05, P.p); P.h.copy(perp(P.up)); arrive(i);
}
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; touch.x = touch.y = 0; touch.jump = touch.brake = false; });
{
  const zone = $('joyZone'), base = $('joy'), knob = $('joyKnob'), R = 50, NP = { passive: false }; let id = null, ox = 0, oy = 0;
  const each = (e, fn) => { e.preventDefault(); for (const t of e.changedTouches) fn(t); };
  const set = (dx, dy) => { const l = Math.hypot(dx, dy) || 1, k = Math.min(1, R / l); dx *= k; dy *= k; knob.style.transform = `translate(${dx}px, ${dy}px)`; touch.x = Math.abs(dx) < 7 ? 0 : dx / R; touch.y = Math.abs(dy) < 7 ? 0 : -dy / R; };
  zone.addEventListener('touchstart', (e) => each(e, (t) => { if (id !== null) return; id = t.identifier; const r = zone.getBoundingClientRect(); ox = t.clientX; oy = t.clientY; base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('act'); set(0, 0); }), NP);
  zone.addEventListener('touchmove', (e) => each(e, (t) => { if (t.identifier === id) set(t.clientX - ox, t.clientY - oy); }), NP);
  const end = (e) => each(e, (t) => { if (t.identifier !== id) return; id = null; base.classList.remove('act'); base.style.left = base.style.top = ''; set(0, 0); });
  zone.addEventListener('touchend', end, NP); zone.addEventListener('touchcancel', end, NP);
  $('bJump').addEventListener('touchstart', (e) => { e.preventDefault(); touch.jump = true; jump(); }, NP);
  $('bBark').addEventListener('touchstart', (e) => { e.preventDefault(); touch.brake = true; if (P.mode !== 'jet') bark(); }, NP);
  for (const ev of ['touchend', 'touchcancel']) { $('bJump').addEventListener(ev, (e) => { e.preventDefault(); touch.jump = false; }, NP); $('bBark').addEventListener(ev, (e) => { e.preventDefault(); touch.brake = false; }, NP); }
  $('bMusic').addEventListener('touchstart', (e) => { e.preventDefault(); if (audio.on) $('bMusic').classList.toggle('off', !audio.toggleMusic()); }, NP);
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, (e) => e.preventDefault());
}

// ------------------------------------------------------------------ game flow
function reset() {
  G.seen = PL.map((_, i) => i === 0); Object.assign(G, { t: 0, time: 0, lives: 3, bones: 0, inv: 0, shake: 0, endT: 0, streak: 0, streakT: 0, metT: 2, cabT: 0, eng: 0, far: 0, fuel: 1, gold: 0, shield: false }); G.hints.clear(); G.seg = 0; G.segT = PAR.map(() => 0); G.segDone = PAR.map(() => false); G.medalOf = PAR.map(() => false); if (mapEl) { mapEl.remove(); mapEl = null; } G.medals = 0; G.boost = 0; for (const q of rings) { q.used = false; q.m.visible = true; } for (const q of slugs) q.scare = 0; for (const c of crystals) c.vis = false; FX.waves.length = 0; COM.ride = false; COM.cd = 0; clearCracks(); if (medEl) { medEl.style.opacity = 0; medT = 0; } for (const g of golds) { g.got = false; g.m.visible = true; } for (const q of shields) { q.got = false; q.m.visible = true; }
  Object.assign(P, { cur: 0, ground: true, mode: 'walk', fly: null, hasJet: false, spin: 0 }); surf(0, START, 0, P.p); P.v.set(0, 0, 0); P.up.copy(START); P.h.copy(perp(START));
  for (const c of cells) { c.got = false; c.m.visible = true; } for (const b of bones) b.got = false; for (const q of padM) setPad(q, false); for (const m of meteors) { m.t = 9; m.ring.visible = m.stone.visible = false; } for (let k = 0; k < FX.mark.length; k++) if (FX.mark[k] > 0) FX.mark[k] = 0.001;
  toEarth(false); rocket.position.copy(rocket.userData.home); setBoard(0, 0); rocket.userData.glow.material.color.set(0x40160a); dog.from = cat.from = dog.face = cat.face = null; rocket.userData.flame.visible = false; rocket.userData.ring.material.color.set(0xff3020); rocket.userData.fuel = false;
  scene.add(dog.root, cat.root); dog.root.visible = cat.root.visible = true; dog.root.scale.setScalar(dog.s0); cat.root.scale.setScalar(cat.s0); jetpack.visible = false; for (const f of jetpack.userData.flames) f.visible = false;
  { const d = rocketPt(1.9, 0, 2.0, V()).sub(PL[6].c).normalize(); CATH.d.copy(d); CATH.home.copy(d); CATH.z = null; CATH.meow = 0; surf(6, d, 0, cat.root.position); const z = dirTo(cat.root.position, surf(6, LAND[6], 0, tmpV)); z.addScaledVector(d, -z.dot(d)).normalize(); tmpM.makeBasis(tmpV2.copy(d).cross(z), d, z); cat.root.quaternion.setFromRotationMatrix(tmpM); }
  resetPlanets();
  camUp.copy(P.up); camera.position.copy(P.p).addScaledVector(P.up, 3).addScaledVector(P.h, -6); camLook.copy(P.p);
}
function setPad(q, on) { q.on = on; q.ring.material.color.set(on ? 0x20ff70 : 0xff3020); if (on) q.ring.material.color.multiplyScalar(4); q.disc.material.color.set(on ? 0x0c5a2c : 0x301010); q.beam.visible = on; }
function startGame() {
  if (G.mode !== 'title') return;
  if (isTouch) askTilt();      // for the flight through the asteroids; asked here because it has to come from a tap
  audio.start(); G.mode = 'play'; $('title').classList.add('hidden'); for (const id of ['rTop', 'rLives', 'rMila']) $(id).style.opacity = 1;
  setTimeout(() => { if (G.mode === 'play') { place(T('p0')); hint('h_start'); } }, 600); setTimeout(() => { if (G.mode === 'play' && P.cur === 0) hint('h_gold'); }, 6500); audio.bark(); dog.bark();
}
function toTitle() { reset(); G.mode = 'title'; $('end').classList.add('hidden'); $('title').classList.remove('hidden'); for (const id of ['rTop', 'rLives', 'rMila']) $(id).style.opacity = 0; }
function finish(win) {
  const n = 1 + (G.lives >= 2 ? 1 : 0) + (G.gold === 7 ? 1 : 0), stars = win ? '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n) : ''; if (win) record(8, n, -G.time, clock(G.time), G.medals);      // one star for getting home, one for keeping two helmets, one for all seven golden bones
  $('endTitle').textContent = T(win ? 'winT' : 'loseT'); $('endText').textContent = win ? T('winX', clock(G.time), G.bones, stars, G.gold, G.medals) : T('loseX', P.cur + 1);
  if (mapEl) { mapEl.remove(); mapEl = null; }
  if (win) { const col = ['#58c46a', '#f2d36b', '#b48cf2', '#5fd9c9', '#cfeaff', '#ff7a3c', '#8fe8a8'], dim = 'opacity:.22;filter:grayscale(1)', cell = (disc, name, medal, gold) => `<div style="width:74px;text-align:center;font-size:10px;line-height:1.25">${disc}<div style="margin-top:4px;opacity:.9">${name}</div><div style="font-size:15px;margin-top:2px"><span style="${medal ? '' : dim}">🏅</span>${gold === null ? '' : `<span style="${gold ? '' : dim}">🦴</span>`}</div></div>`; let h = '';      // the journey at a glance: every planet, and what is still to be won on it
    PL.forEach((pl, i) => { if (i === 5) h += cell('<div style="height:38px;font-size:24px;line-height:38px">☄️</div>', T('pj'), G.medalOf[4], null); const g = golds.find((q) => q.pl === i);
      h += cell(`<div style="width:38px;height:38px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 34% 30%,#ffffffb0,${col[i]} 46%,#00000090 100%);box-shadow:0 0 10px ${col[i]}80"></div>`, T(pl.key), G.medalOf[SEG[i]], !!(g && g.got)); });
    mapEl = document.createElement('div'); mapEl.style.cssText = 'max-width:700px;margin:8px auto 14px;padding:12px 14px 10px;border-radius:16px;background:rgba(8,12,30,.62);border:1px solid rgba(255,255,255,.14)'; mapEl.innerHTML = `<div style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;opacity:.75;margin-bottom:8px">${T('mapT')}</div><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 2px">${h}</div><div style="font-size:12px;opacity:.75;margin-top:8px">${T('mapL')}</div>`; $('end').insertBefore(mapEl, $('again').parentNode); }
  $('end').classList.remove('hidden'); $('menu').style.display = ''; for (const id of ['rTop', 'rLives', 'rMila', 'hint', 'pick']) $(id).style.opacity = 0;
}
function hurt(text, nx, ny, nz) {
  if (G.inv > 0 || G.noHit || G.mode !== 'play') return;
  if (G.shield) { G.shield = false; text = 'shieldPop'; for (let k = 0; k < 30; k++) pAdd.spawn(P.p.x, P.p.y, P.p.z, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, 0.6, 0.25, 0.05, 1, 3.5, 5, 1, 0, 1); } else G.lives--;
  G.inv = 2; G.shake = 0.7; buzz(150); pick(T(text)); if (audio.on) { audio.crack(); audio.yelp(); }
  $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 200);
  for (let k = 0; k < 24; k++) pAdd.spawn(P.p.x, P.p.y, P.p.z, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, 0.5 + Math.random() * 0.4, 0.2, 0.05, 5, 2.4, 0.6, 1, 0, 0.5);
  if (P.mode === 'walk') { P.ground = false; P.v.set(0, 0, 0).addScaledVector(P.up, 6.5); if (nx !== undefined) P.v.addScaledVector(tmpV.set(nx, ny, nz), 5); else P.v.addScaledVector(P.h, -4.5); }
  if (G.lives <= 0 && !spared(G)) { G.mode = 'over'; G.endT = 0; if (audio.on) audio.night(); }
}
function gotBone(b) { b.got = true; G.bones++; if (b.jet) G.fuel = Math.min(1, G.fuel + 0.05); G.streak = G.streakT > 0 ? G.streak + 1 : 0; G.streakT = 0.6; if (audio.on) audio.coin(G.streak); for (let k = 0; k < 5; k++) pAdd.spawn(b.p.x, b.p.y, b.p.z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.45, 0.2, 0.02, 4, 3, 1, 1, 0, 1); }
function arrive(i) {
  P.cur = i; P.mode = 'walk'; P.ground = true; P.v.set(0, 0, 0); G.shake = Math.max(G.shake, 0.35); place(T(PL[i].key)); if (audio.on) audio.land();
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; tmpV.copy(perp(P.up)).applyAxisAngle(P.up, a); pAdd.spawn(P.p.x, P.p.y, P.p.z, tmpV.x * 4, tmpV.y * 4, tmpV.z * 4, 0.6, 0.2, 0.9, 1.3, 1.3, 1.4, 0.4, 0, 2.5); }
  hint(['h_start', 'h_low', 'h_twin', 'h_twin', 'h_ice', 'h_lava', 'h_rocket'][i]);
}

// ------------------------------------------------------------------ things that are only there to be looked at
function buildPretty() {
  const r = rng(909), rock = new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: 1, flatShading: true });
  const band = (c1, c2, seed) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'), q = rng(seed); for (let y = 0; y < 64; y++) { const k = 0.5 + 0.5 * Math.sin(y * 0.33 + Math.sin(y * 0.11 + seed) * 2.5); g.fillStyle = `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], k))).join(',')})`; g.fillRect(0, y, 128, 1); }
    for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(${q() < 0.5 ? '255,255,255' : '0,0,0'},0.16)`; g.beginPath(); g.ellipse(q() * 128, 8 + q() * 48, 5 + q() * 12, 2 + q() * 3, 0, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const moon = (at, dist, rad, w, tilt) => { const pv = new THREE.Group(); pv.position.copy(at); pv.rotation.set(tilt, r() * 6, tilt * 0.6); const g = new THREE.IcosahedronGeometry(rad, 1), pp = g.attributes.position; for (let k = 0; k < pp.count; k++) { tmpV.fromBufferAttribute(pp, k); const q = 0.85 + 0.3 * hash(tmpV.x * 7.1 + tmpV.y * 3.3, tmpV.z * 5.7 + rad); pp.setXYZ(k, tmpV.x * q, tmpV.y * q, tmpV.z * q); } g.computeVertexNormals(); const m = new THREE.Mesh(g, rock); m.position.set(dist, 0, 0); pv.add(m); scene.add(pv); ORBS.push({ o: pv, w }, { o: m, w: w * 2.3 }); };
  // far worlds that turn, each with a moon going round; a moon for the ringed giant; and a little rock in orbit round the green planet and the ice one
  [[-1300, 1500, 1900, 150, [196, 120, 84], [236, 190, 140], 0.06], [700, -1900, 1500, 100, [70, 110, 190], [150, 200, 235], 0.09]].forEach(([x, y, z, R, c1, c2, w], k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshStandardMaterial({ map: band(c1, c2, 11 + k * 7), roughness: 0.9, fog: false })); m.position.set(x, y, z); m.rotation.z = 0.3 + k * 0.5; scene.add(m); ORBS.push({ o: m, w }); moon(m.position, R * 2.1, R * 0.16, 0.1 + k * 0.05, 0.35); });
  moon(giant.position, 780, 36, 0.045, 0.3); moon(PL[0].c, PL[0].R * 2.3, 0.65, 0.2, 0.5); moon(PL[4].c, PL[4].R * 2.2, 0.75, -0.16, -0.4);
  { // a ring of dust and small stones round the cheese moon
    const R = PL[1].R, r0 = R * 1.8, r1 = R * 2.6, c = document.createElement('canvas'); c.width = 256; c.height = 4; const g = c.getContext('2d'); for (let x = 0; x < 256; x++) { const u = x / 255, a = sm(0, 0.08, u) * sm(1, 0.9, u) * (0.25 + 0.75 * fbm(x / 9, 3, 3, 17)) * (Math.abs(u - 0.58) < 0.035 ? 0.08 : 1); g.fillStyle = `rgba(${240 - u * 30},${214 - u * 40},${150 - u * 30},${(a * 0.6).toFixed(3)})`; g.fillRect(x, 0, 1, 4); }
    const geo = new THREE.RingGeometry(r0, r1, 72, 1), uv = geo.attributes.uv, pp = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.hypot(pp.getX(i), pp.getY(i)) - r0) / (r1 - r0), 0.5);
    cheeseRing = new THREE.Group(); cheeseRing.position.copy(PL[1].c); cheeseRing.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.42, 0.85, 0.3).normalize()); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.renderOrder = 2; cheeseRing.add(m);
    const N = 90, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), rock, N); for (let k = 0; k < N; k++) { const a = r() * 6.2832, rr = lerp(r0 + 0.5, r1 - 0.5, r()); dummy.position.set(Math.cos(a) * rr, Math.sin(a) * rr, (r() - 0.5) * 0.5); dummy.rotation.set(r() * 6, r() * 6, r() * 6); dummy.scale.setScalar(0.07 + r() * r() * 0.26); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); } dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); im.frustumCulled = false; cheeseRing.add(im); scene.add(cheeseRing); }
  { // fireflies over Mila's planet: they keep to their own spots and dart away from her paws
    const N = 46, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts);
    flies = { pts, pos, col, it: Array.from({ length: N }, () => ({ d: randDir(r), off: V(), v: V(), h: 0.5 + r() * 1.3, ph: r() * 6.28, sc: 0 })), done: false }; }
  { // the ring of light that runs out over the ground from a cell just taken
    const S = 56, pos = [], idx = []; for (let k = 0; k <= S; k++) { const a = k / S * 6.2832; pos.push(Math.cos(a), 0, Math.sin(a), Math.cos(a), 1, Math.sin(a)); if (k < S) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTh: { value: 0 }, uR: { value: 10 }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float uTh, uR; varying float vRow; void main() { vRow = position.y; float th = uTh + position.y * (0.02 + uTh * 0.05); vec3 p = vec3(position.x * sin(th), cos(th), position.z * sin(th)) * uR; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform float uA; varying float vRow; void main() { float a = pow(sin(vRow * 3.14159), 1.5) * uA; gl_FragColor = vec4(vec3(0.45, 1.25, 1.6) * a, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.visible = false; m.frustumCulled = false; m.renderOrder = 3; scene.add(m); POP.push({ m, t: 9 }); } }
  // streaks at the edges of the picture when she goes really fast
  spdEl = document.createElement('div'); spdEl.style.cssText = 'position:fixed;inset:-25%;pointer-events:none;z-index:1;opacity:0;will-change:opacity,transform;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,0) 0deg 2.1deg,rgba(235,248,255,.4) 2.4deg,rgba(255,255,255,0) 2.8deg 5.2deg);-webkit-mask-image:radial-gradient(circle,transparent 42%,#000 78%);mask-image:radial-gradient(circle,transparent 42%,#000 78%)'; document.body.appendChild(spdEl); FX.spd = 0;
}
function breath(n) { const mx = P.p.x + P.up.x * 0.62 + P.h.x * 0.6, my = P.p.y + P.up.y * 0.62 + P.h.y * 0.6, mz = P.p.z + P.up.z * 0.62 + P.h.z * 0.6; for (let k = 0; k < n; k++) { const j = () => (Math.random() - 0.5) * 0.7; pAdd.spawn(mx, my, mz, P.h.x * 1.5 + P.up.x * 0.35 + j() + P.v.x * 0.6, P.h.y * 1.5 + P.up.y * 0.35 + j() + P.v.y * 0.6, P.h.z * 1.5 + P.up.z * 0.35 + j() + P.v.z * 0.6, 0.7 + Math.random() * 0.5, 0.12, 0.75, 0.75, 0.85, 1.0, 0.2, 0, 2.2); } }      // a puff of breath in the cold
function popRing(c) { const q = POP.reduce((a, b) => (b.t > a.t ? b : a)), pl = PL[c.pl], d = tmpV4.copy(c.m.position).sub(pl.c).normalize(); q.t = 0; q.m.visible = true; q.m.position.copy(pl.c); q.m.quaternion.setFromUnitVectors(YA, d); q.m.material.uniforms.uR.value = pl.R + hgt(c.pl, d) + 0.3; FX.flash = 1;
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; tmpV.copy(perp(d)).applyAxisAngle(d, a).multiplyScalar(3.2).addScaledVector(d, 2 + Math.random() * 2); pAdd.spawn(c.m.position.x, c.m.position.y, c.m.position.z, tmpV.x, tmpV.y, tmpV.z, 0.5 + Math.random() * 0.3, 0.3, 0.02, 1.2, 2.6, 3.2, 0.9, 0, 2); } }
function stepPretty(dt, play) {
  FX.beacon.visible = !(P.cur === 5 && P.mode === 'walk');      // the light that shows where to come down goes out once she is down, so she never stands inside it
  for (const q of ORBS) q.o.rotateY(dt * q.w); cheeseRing.rotateZ(dt * 0.045);
  if (COM.m && COM.m.visible && !COM.ride) COM_U.value.copy(COM.p).sub(PL[1].c).normalize(); else COM_U.value.set(0, 0, 0);
  { const t = SKYT[G.mode === 'win' ? 'home' : P.mode === 'jet' ? 'jet' : PL[P.cur].kind]; skyM.color.lerp(skyC.setRGB(t[0], t[1], t[2]), Math.min(1, dt * 0.9)); }
  for (const L of STARS) if (L.f) L.pts.position.copy(camera.position).multiplyScalar(-L.f);
  const U = rocket.userData; U.glassM.emissiveIntensity = 1.7 + 0.3 * Math.sin(G.t * 6.3) * Math.sin(G.t * 2.1); U.port.offset.y = RK.land ? 0 : inCab ? 2 / 3 : 1 / 3;
  for (const q of POP) if (q.t < 1) { q.t += dt / 0.95; const u = q.m.material.uniforms; u.uTh.value = 0.06 + 0.8 * (1 - (1 - Math.min(1, q.t)) ** 2.2); u.uA.value = 0.75 * Math.max(0, 1 - q.t) ** 1.4; if (q.t >= 1) q.m.visible = false; }
  const walk = play && P.mode === 'walk' && !P.fly;
  { const want = !play ? 0 : walk && P.cur === 4 && P.ground && FX.inCh ? 0.85 : P.mode === 'jet' ? 0.9 * sm(0, 0.6, G.boost || 0) : 0; FX.spd += (want - FX.spd) * Math.min(1, dt * (want > FX.spd ? 7 : 3)); const o = FX.spd < 0.02 ? 0 : FX.spd; if (o !== FX.spdO) { FX.spdO = o; spdEl.style.opacity = o.toFixed(2); } if (o) spdEl.style.transform = `rotate(${(Math.random() * 5.2).toFixed(2)}deg) scale(${(1 + Math.random() * 0.06).toFixed(3)})`; }
  if (walk && P.cur === 5) for (const l of lavas) if (Math.random() < dt * 5.5) { const a = Math.random() * 6.2832, rr = Math.sqrt(Math.random()) * 0.5; tmpV.copy(perp(l.dir)).applyAxisAngle(l.dir, a); surf(5, l.dir, 1.2, tmpV2).addScaledVector(tmpV, rr); const up = 1.3 + Math.random() * 2.4, hot = Math.random();      // embers rise off the lava and go out
    pAdd.spawn(tmpV2.x, tmpV2.y, tmpV2.z, l.dir.x * up + tmpV.x * 0.5, l.dir.y * up + tmpV.y * 0.5, l.dir.z * up + tmpV.z * 0.5, 1.1 + Math.random() * 1.3, 0.13, 0.015, 4.2, 1.3 + hot * 1.5, 0.25 + hot * 0.4, 0.95, 0, 0.45); }
  if (FX.bombs && (P.cur === 5 || P.mode === 'jet')) { const B = FX.bombs, c5 = PL[5].c, R5 = PL[5].R;      // the volcanoes: the lava swells in the crater, then up goes a fountain and a handful of glowing lumps
    lavas.forEach((l, li) => { l.er -= dt; const sw = sm(1.2, 0, l.er); l.dome.scale.set(1 + 0.08 * sw, 0.26 + 0.42 * sw + 0.05 * Math.sin(G.t * 2.7 + li), 1 + 0.08 * sw);
      if (l.er <= 0) { l.er = 3.2 + Math.random() * 4.5; for (let k = 0; k < 5; k++) { const b = B.it[li * 5 + k], a = Math.random() * 6.2832; b.on = true; b.s = 0.6 + Math.random() * 0.9; b.p.copy(l.top); b.v.copy(perp(l.dir)).applyAxisAngle(l.dir, a).multiplyScalar(0.5 + Math.random() * 1.5).addScaledVector(l.dir, 4.5 + Math.random() * 3.5); }
        for (let k = 0; k < 18; k++) { const a = Math.random() * 6.2832, up = 3 + Math.random() * 5, hot = Math.random(); tmpV.copy(perp(l.dir)).applyAxisAngle(l.dir, a).multiplyScalar(Math.random() * 1.4); pAdd.spawn(l.top.x, l.top.y, l.top.z, l.dir.x * up + tmpV.x, l.dir.y * up + tmpV.y, l.dir.z * up + tmpV.z, 0.6 + Math.random() * 0.7, 0.5, 0.06, 4.2, 1.2 + hot * 1.6, 0.25 + hot * 0.4, 0.9, 0, 1.6); }
        if (audio.on && walk && l.top.distanceToSquared(P.p) < 150) audio.rumble(0.25); } });
    for (let k = 0; k < B.it.length; k++) { const b = B.it[k]; if (b.on) { tmpV.copy(b.p).sub(c5); const d = tmpV.length(); b.v.addScaledVector(tmpV, -14 * dt / d); b.p.addScaledVector(b.v, dt); if (d < R5 + 0.12 && b.v.dot(tmpV) < 0) { b.on = false; for (let q = 0; q < 3; q++) pAdd.spawn(b.p.x, b.p.y, b.p.z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.4, 0.2, 0.02, 4, 1.5, 0.3, 0.9, 0, 2); } }
      dummy.position.copy(b.p); dummy.scale.setScalar(b.on ? b.s : 0.0001); dummy.updateMatrix(); B.im.setMatrixAt(k, dummy.matrix); } dummy.scale.setScalar(1); B.im.instanceMatrix.needsUpdate = true; }
  if (walk && P.cur === 4) { FX.brT = (FX.brT || 0) - dt; if (FX.brT <= 0) { FX.brT = 1.9 + Math.random() * 0.8; breath(2); } }
  if (flies && (P.cur === 6 || !flies.done)) { flies.done = true; const pl = PL[6], near = walk && P.cur === 6; for (let k = 0; k < flies.it.length; k++) { const f = flies.it[k], d = tmpV.copy(f.d).add(f.off).normalize(); const wob = G.t * 0.5 + f.ph, R = pl.R + hgt(6, d) + f.h + Math.sin(G.t * 1.3 + f.ph) * 0.22; tmpV2.copy(pl.c).addScaledVector(d, R).addScaledVector(perp(f.d), Math.sin(wob) * 0.35);
      if (near) { const dx = tmpV3.copy(tmpV2).sub(P.p), l2 = dx.lengthSq(); if (l2 < 9) { dx.addScaledVector(d, -dx.dot(d)); if (dx.lengthSq() < 1e-4) dx.copy(perp(d)); f.v.addScaledVector(dx.normalize(), dt * 1.5 * (1 - l2 / 9) * 3); f.sc = 1; } }
      f.v.addScaledVector(f.off, -1.1 * dt).multiplyScalar(Math.exp(-1.6 * dt)); f.off.addScaledVector(f.v, dt); f.sc = Math.max(0, f.sc - dt * 0.8);
      const b = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(G.t * 2.3 + f.ph * 7))) * (1 + f.sc * 1.3); flies.pos[k * 3] = tmpV2.x; flies.pos[k * 3 + 1] = tmpV2.y; flies.pos[k * 3 + 2] = tmpV2.z; flies.col[k * 3] = 2.3 * b; flies.col[k * 3 + 1] = 2.4 * b; flies.col[k * 3 + 2] = 0.25 * b; }
    flies.pts.geometry.attributes.position.needsUpdate = flies.pts.geometry.attributes.color.needsUpdate = true; }
}

// ------------------------------------------------------------------ movement
const RUN = 8.2;
// is this spot in an ice chute? (leaves which way it runs, and how far off its middle the spot is)
const CH = { t: V(), off: 0, c: null };
function chuteAt(up) { for (const c of CHUTES) { const lat = up.dot(c.ax); if (Math.abs(lat) > 0.085) continue; const x = up.dot(c.a), y = up.dot(tmpV4.copy(c.ax).cross(c.a)), ph = Math.atan2(y, x); if (ph < -0.03 || ph > c.ang + 0.02) continue; CH.t.copy(c.ax).cross(up).normalize(); CH.off = lat * PL[4].R; CH.c = c; return CH; } return null; }
function stepWalk(dt) {
  let pl = PL[P.cur]; const up = P.up, ice = pl.kind === 'ice';
  up.copy(P.p).sub(pl.c); let d = up.length(); up.divideScalar(d);
  P.h.addScaledVector(up, -P.h.dot(up)); if (P.h.lengthSq() < 1e-6) P.h.copy(perp(up)); P.h.normalize().applyAxisAngle(up, -input.x * 2.7 * dt);
  let vr = P.v.dot(up); const vt = tmpV.copy(P.v).addScaledVector(up, -vr), want = tmpV2.copy(P.h).multiplyScalar(input.y > 0 ? input.y * RUN : input.y * 4);
  let grip = 11; if (ice) { relief(P.cur, up.x, up.y, up.z); const sn = snowAt(RF.a, RF.b); grip = lerp(0.3, 9, sn); if (sn > 0.5 && P.ground && vt.lengthSq() > 9 && Math.random() < dt * 14) pAdd.spawn(P.p.x, P.p.y, P.p.z, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 0.5, 0.2, 0.5, 1.5, 1.6, 1.8, 0.5, 0, 2); }
  if (ice && P.ground) { const c = chuteAt(up); if (c) { want.copy(c.t).multiplyScalar(17).addScaledVector(c.c.ax, -c.off * 4 - input.x * 3); grip = 4.5; P.h.lerp(c.t, Math.min(1, dt * 5)).normalize(); hint('h_chute'); if (!FX.inCh) { FX.inCh = true; if (audio.on) { audio.whoosh(); audio.scrape(); } buzz(25); }      // in a chute: off she goes, faster than she can run
      for (let k = 0; k < 2; k++) if (Math.random() < dt * 50) pAdd.spawn(P.p.x, P.p.y, P.p.z, -c.t.x * 4 + (Math.random() - 0.5) * 3 + up.x * 2, -c.t.y * 4 + (Math.random() - 0.5) * 3 + up.y * 2, -c.t.z * 4 + (Math.random() - 0.5) * 3 + up.z * 2, 0.5, 0.12, 0.02, 1.2, 2.4, 3.4, 0.9, 0, 1); } else FX.inCh = false; }
  vt.lerp(want, Math.min(1, dt * (P.ground ? grip : 2.2)));      // on the ice her paws find almost nothing to push against
  if (!P.ground) { const cap = Math.sqrt(pl.g * d) * 0.58, l = vt.length(); if (l > cap) vt.multiplyScalar(cap / l); }      // never fast enough sideways to go into orbit
  if (!P.ground) vr -= pl.g * (d - pl.R > 9 ? 2.5 : 1) * dt; else vr = 0;      // the same pull at any height: with a pull that faded, one running jump on the weak moon was enough to fly off for good
  P.v.copy(vt).addScaledVector(up, vr); P.p.addScaledVector(P.v, dt);
  // things that stand in the way
  if (P.ground || d - pl.R < 1.6) for (const o of obstacles[P.cur]) { surf(P.cur, o.dir, 0, tmpV3); const dx = tmpV2.copy(P.p).sub(tmpV3), l = dx.length(); if (l < o.r + 0.3 && l > 1e-4) P.p.addScaledVector(dx, (o.r + 0.3 - l) / l); }
  d = P.p.distanceTo(pl.c); const gr = pl.R + hgt(P.cur, tmpV3.copy(P.p).sub(pl.c).divideScalar(d)); P.gh = gr;      // how high the ground is under her
  if (P.ground || d <= gr) { if (!P.ground) { P.ground = true; if (audio.on) audio.land(); for (let k = 0; k < 5; k++) pAdd.spawn(P.p.x, P.p.y, P.p.z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.4, 0.15, 0.5, 1.2, 1.2, 1.3, 0.3, 0, 2); }
    up.copy(P.p).sub(pl.c).normalize(); P.p.copy(pl.c).addScaledVector(up, gr); P.v.addScaledVector(up, -P.v.dot(up)); }
  else { // in the air: whichever planet pulls hardest has her (this is how she crosses between the twins)
    const mine = pl.g * (pl.R / d) ** 2; for (let j = 0; j < PL.length; j++) { if (j === P.cur) continue; const dj = P.p.distanceTo(PL[j].c); if (dj < PL[j].R * 3 && PL[j].g * (PL[j].R / dj) ** 2 > mine * 0.92) { P.cur = j; pl = PL[j]; if (!G.seen[j]) { G.seen[j] = true; place(T(pl.key)); hint('h_twin'); } break; } } }
  // cells, pads, the jump circles, the rocket
  for (const c of cells) if (!c.got && !c.hid && c.pl === P.cur && c.m.position.distanceToSquared(tmpV.copy(P.p).addScaledVector(up, 0.4)) < (c.lock ? 4 : c.pl === 6 ? 2.4 : 1.35)) { if (c.lock) { hint('h_lockc', false); continue; } c.got = true; c.m.visible = false; popRing(c); pick(T('cell')); if (audio.on) audio.chime(cells.filter((q) => q.got && GRP[q.pl] === GRP[c.pl]).length + 1);
    for (let k = 0; k < 18; k++) pAdd.spawn(c.m.position.x, c.m.position.y, c.m.position.z, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.7, 0.25, 0.03, 1, 4.5, 6, 1, 0, 1.2);
    if (cellsOf(GRP[c.pl]).every((q) => q.got)) { if (GRP[c.pl] === 5) { rocket.userData.fuel = true; rocket.userData.ring.material.color.set(0x20ff70).multiplyScalar(4); pick(T('fuel')); hint('h_go'); } else { const q = padM.find((m) => GRP[m.pd.pl] === GRP[c.pl]); setPad(q, true); pick(T('padOn')); hint('h_pad', false); } if (audio.on) audio.fanfare(); } }
  if (P.ground) {
    for (const q of padM) if (q.pd.pl === P.cur && q.pd.n.dot(up) > Math.cos(1.25 / pl.R)) { if (q.on) launch(q.pd); else hint('h_locked', false); }
    if (P.cur === 6 && ROCKET.dot(up) > Math.cos(2.7 / pl.R)) { if (rocket.userData.fuel) { segEnd(6); G.mode = 'win'; G.endT = 0; if (audio.on) audio.fanfare(); for (const id of ['rTop', 'rLives', 'rMila', 'hint', 'pick']) $(id).style.opacity = 0; } else hint('h_rocket', false);
      const dx = tmpV2.copy(P.p).sub(rocket.userData.home), l = dx.length(); if (G.mode !== 'win' && l < 1.5) P.p.addScaledVector(dx, (1.5 - l) / l); }
    for (const l of lavas) if (P.cur === 5 && surf(5, l.dir, 0, tmpV3).distanceTo(P.p) < l.r) hurt('lava');
  }
  for (const s of slugs) if (s.pl === P.cur && !(s.scare > 0) && s.p.distanceToSquared(tmpV.copy(P.p).addScaledVector(up, 0.25)) < 0.72) { tmpV2.copy(P.p).sub(s.p).normalize(); hurt('slug', tmpV2.x, tmpV2.y, tmpV2.z); }
}
function launch(pd) {      // first a moment on the pad: it hums, lifts her, and the camera swings up to where she is going
  segEnd(G.seg); P.mode = 'fly'; P.fly = { b: bez(pd), t: 0, pd, up0: P.up.clone(), pre: 1.05 }; P.ground = false; P.v.set(0, 0, 0); buzz(30); if (audio.on) audio.tone(120, 1.0, 'sawtooth', 0.03, 3.5);
}
function blast(f) {
  const pd = f.pd, b = f.b; G.shake = 0.5; buzz([40, 30, 80]); if (audio.on) { audio.whoosh(); audio.rumble(0.7); audio.bark(); } dog.bark();
  for (let k = 0; k < 26; k++) { tmpV.copy(perp(pd.n)).applyAxisAngle(pd.n, k / 26 * 6.28); pAdd.spawn(b.p0.x, b.p0.y, b.p0.z, tmpV.x * 6 + pd.n.x * 3, tmpV.y * 6 + pd.n.y * 3, tmpV.z * 6 + pd.n.z * 3, 0.7, 0.3, 1.2, 0.6, 3.5, 1.4, 0.7, 0, 2); }
  if (pd.to === 'jet' && !P.hasJet) { P.hasJet = true; jetpack.visible = true; pick(T('jetGot')); }
}
function stepFly(dt) {
  const f = P.fly;
  if (f.pre > 0) { f.pre -= dt; G.time -= dt; P.p.lerp(f.b.p0, Math.min(1, dt * 5)); P.v.set(0, 0, 0);
    for (let k = 0; k < 2; k++) { tmpV.copy(perp(f.pd.n)).applyAxisAngle(f.pd.n, Math.random() * 6.28).multiplyScalar(1.3); pAdd.spawn(f.b.p0.x + tmpV.x, f.b.p0.y + tmpV.y, f.b.p0.z + tmpV.z, -tmpV.x * 2.4 + f.pd.n.x * 2, -tmpV.y * 2.4 + f.pd.n.y * 2, -tmpV.z * 2.4 + f.pd.n.z * 2, 0.45, 0.14, 0.02, 0.6, 3.5, 1.4, 0.9, 0, 0); }
    if (f.pre <= 0) blast(f); return; }
  { const e0 = Math.min(1, f.t / f.b.T); f.t += dt * (f.comet ? 1 : 1 - 0.6 * Math.exp(-(((e0 - 0.5) / 0.07) ** 2))); }      // at the top of the arc time slows for a breath
  const e = Math.min(1, f.t / f.b.T), s = e * e * (3 - 2 * e) * 0.6 + e * 0.4; tmpV.copy(P.p); bezAt(f.b, s, P.p);
  P.v.copy(P.p).sub(tmpV).divideScalar(Math.max(dt, 1e-4)); P.spin = f.comet ? 0 : e < 0.75 ? e / 0.75 * 6.2832 * 2 : 0;
  const upT = f.pd.to === 'jet' ? f.up0 : f.pd.m; P.up.copy(f.up0).lerp(upT, sm(0.25, 0.9, e)).normalize();
  if (P.v.lengthSq() > 0.01) { P.h.copy(P.v).normalize(); }
  if (Math.random() < dt * 40) pAdd.spawn(P.p.x, P.p.y, P.p.z, (Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5), 0.7, 0.3, 0.02, 0.8, 3.6, 5, 0.8, 0, 0.5);
  if (e < 0.92 && !f.comet) { const vd = tmpV.copy(P.v).normalize(); for (let k = 0; k < 3; k++) if (Math.random() < dt * 75) { const hot = Math.random(); pAdd.spawn(P.p.x - vd.x * 0.5, P.p.y - vd.y * 0.5, P.p.z - vd.z * 0.5, -vd.x * 5 + (Math.random() - 0.5) * 2, -vd.y * 5 + (Math.random() - 0.5) * 2, -vd.z * 5 + (Math.random() - 0.5) * 2, 0.35 + Math.random() * 0.35, 0.5, 0.05, 4, 1.2 + hot * 1.6, 0.25 + hot * 0.5, 0.8, 0, 0.6); } }      // a tail of fire behind her
  if (e >= 1) { P.spin = 0;
    if (f.pd.to === 'jet') { P.mode = 'jet'; P.v.copy(f.pd.n).multiplyScalar(9); const z = f.pd.n, y = tmpV2.copy(f.up0).addScaledVector(z, -f.up0.dot(z)).normalize(); tmpM.makeBasis(tmpV.copy(y).cross(z), y, z); P.q.setFromRotationMatrix(tmpM); place(T('pj')); calibrate(); hint(TILT.on ? 'h_tilt' : 'h_jet'); }
    else { P.up.copy(f.pd.m); P.h.copy(P.p).sub(camera.position).addScaledVector(P.up, -tmpV.copy(P.p).sub(camera.position).dot(P.up)); if (P.h.lengthSq() < 1e-3) P.h.copy(perp(P.up)); P.h.normalize(); arrive(f.pd.to); }      // she lands facing away from the camera, so the picture does not swing round
    P.fly = null; }
}
function stepJet(dt) {
  tmpQ.setFromAxisAngle(YA, -input.x * 1.9 * dt); P.q.multiply(tmpQ); tmpQ.setFromAxisAngle(XA, input.y * 1.5 * dt); P.q.multiply(tmpQ).normalize();      // like a pilot's stick: up dips the nose, down lifts it
  const fw = tmpV.set(0, 0, 1).applyQuaternion(P.q); P.up.set(0, 1, 0).applyQuaternion(P.q); P.h.copy(fw);
  const burn = input.thrust && G.fuel > 0.004; if (burn) { P.v.addScaledVector(fw, 20 * dt); G.fuel = Math.max(0, G.fuel - dt / 4.5); } else { G.fuel = Math.min(1, G.fuel + dt * 0.03); if (input.thrust) hint('h_fuel', false); }      // the tank is small: bones fill it up again
  if (input.brake) P.v.multiplyScalar(Math.exp(-2.4 * dt));
  const par = P.v.dot(fw); tmpV2.copy(P.v).addScaledVector(fw, -par).multiplyScalar(Math.exp(-1.7 * dt)); P.v.copy(fw).multiplyScalar(par).add(tmpV2).multiplyScalar(Math.exp(-0.12 * dt)); if (G.boost > 0) { G.boost -= dt; P.v.addScaledVector(fw, 36 * dt); }
  const cap = 30 + 15 * sm(0, 0.5, G.boost), sp = P.v.length(); if (sp > cap) P.v.multiplyScalar(cap / sp);
  for (const q of rings) { if (q.used) continue; const dq = tmpV2.copy(P.p).sub(q.p), zq = dq.dot(q.n), l2 = dq.lengthSq(); if (l2 < 3600) hint('h_ring');
    if (Math.abs(zq) < 1.3 + sp * dt && l2 - zq * zq < 3.5 * 3.5) { q.used = true; q.m.visible = false; G.boost = 1.3; G.fuel = Math.min(1, G.fuel + 0.4); G.shake = Math.max(G.shake, 0.25); pick(T('ring')); buzz(40); if (audio.on) { audio.whoosh(); audio.chime(3); }
      for (let k = 0; k < 40; k++) { tmpV3.copy(perp(q.n)).applyAxisAngle(q.n, k / 40 * 6.28).multiplyScalar(3.3); pAdd.spawn(q.p.x + tmpV3.x, q.p.y + tmpV3.y, q.p.z + tmpV3.z, tmpV3.x * 1.5 + q.n.x * 9, tmpV3.y * 1.5 + q.n.y * 9, tmpV3.z * 1.5 + q.n.z * 9, 0.7, 0.3, 0.03, 4, 2.6, 0.7, 1, 0, 1); }
      for (let k = 0; k < 4; k++) shatter(tmpV3.copy(perp(q.n)).applyAxisAngle(q.n, k * 1.57 + 0.5).multiplyScalar(3.6).add(q.p), 4, 9); } }
  // do not let her wander off: past the edge of the field something pushes her gently back to the trail
  const ax = tmpV2.copy(J1).sub(J0), u = clamp(tmpV3.copy(P.p).sub(J0).dot(ax) / ax.lengthSq(), 0, 1), back = jetPath(u, tmpV3).sub(P.p), off = back.length();
  if (off > 62) { P.v.addScaledVector(back, 16 * dt / off); hint('h_far', false); }
  P.p.addScaledVector(P.v, dt);
  for (const o of rocks) { const dx = tmpV2.copy(P.p).sub(o.p), l = dx.length(); if (l < o.r + 0.55) { dx.divideScalar(l); P.p.copy(o.p).addScaledVector(dx, o.r + 0.6); const vn = P.v.dot(dx); if (vn < 0) P.v.addScaledVector(dx, -1.6 * vn); if (vn < -4) rockHit(); } }
  { const lp = tmpV2.copy(P.p).sub(TUN.c).applyQuaternion(TUN.qi), rho = Math.hypot(lp.x, lp.y) || 1e-4, dz = lp.z / TUN.k, q = Math.hypot(rho - TUN.R, dz);      // the tunnel rock: solid all round, open through the middle
    const re = TUN.r * (1 + sm(-0.35, 0.5, (rho - TUN.R) / (q || 1)) * 0.55);      // thicker on the outside, where the humps are
    if (q < re + 0.5) { const nr = (rho - TUN.R) / q, nz = dz / q, r2 = TUN.R + nr * (re + 0.55), nrm = tmpV3.set(lp.x / rho * nr, lp.y / rho * nr, nz / TUN.k).normalize().applyQuaternion(TUN.q); lp.set(lp.x / rho * r2, lp.y / rho * r2, nz * (re + 0.55) * TUN.k).applyQuaternion(TUN.q); P.p.copy(TUN.c).add(lp); const vn = P.v.dot(nrm); if (vn < 0) P.v.addScaledVector(nrm, -1.6 * vn); if (vn < -4) rockHit(); } }
  for (const f of jetpack.userData.flames) { f.visible = burn; const k = 0.8 + Math.random() * 0.5; f.scale.set(k, k, (0.7 + Math.random() * 0.7) * (1 + 1.3 * sm(0, 0.5, G.boost))); }
  if (burn && Math.random() < dt * 34) pAdd.spawn(P.p.x - fw.x * 0.6 + P.up.x * 0.3, P.p.y - fw.y * 0.6 + P.up.y * 0.3, P.p.z - fw.z * 0.6 + P.up.z * 0.3, -fw.x * 0.8, -fw.y * 0.8, -fw.z * 0.8, 1.9, 0.14, 0.9, 0.2, 0.22, 0.28, 0.1, 0, 0.3);      // smoke that stays behind, hanging where it was left
  if (burn) { G.eng -= dt; if (G.eng <= 0 && audio.on) { G.eng = 0.07; audio.tone(52 + sp * 1.4, 0.09, 'sawtooth', 0.03); }
    for (let k = 0; k < 2; k++) pAdd.spawn(P.p.x - fw.x * 0.35 + P.up.x * 0.3, P.p.y - fw.y * 0.35 + P.up.y * 0.3, P.p.z - fw.z * 0.35 + P.up.z * 0.3, -fw.x * 6 + (Math.random() - 0.5) * 2, -fw.y * 6 + (Math.random() - 0.5) * 2, -fw.z * 6 + (Math.random() - 0.5) * 2, 0.5, 0.25, 0.9, 5, 2.4, 0.6, 0.7, 0, 1); }
  // the forge planet takes hold
  const d5 = P.p.distanceTo(PL[5].c); if (d5 < PL[5].R + 15) { P.mode = 'walk'; P.cur = 5; P.ground = false; for (const f of jetpack.userData.flames) f.visible = false; P.up.copy(P.p).sub(PL[5].c).normalize(); P.h.addScaledVector(P.up, -P.h.dot(P.up)); if (P.h.lengthSq() < 1e-4) P.h.copy(perp(P.up)); P.h.normalize(); const sp2 = P.v.length(); if (sp2 > 9) P.v.multiplyScalar(9 / sp2); G.seen[5] = true; place(T('p5')); hint('h_lava'); }
}

// Mila helps on the last planet: she runs to the nearest power cell still lying about, sits by it and meows; when all are found she goes back to the rocket
function catHelp(dt, play) {
  const R = PL[6].R, d = CATH.d; let tg = CATH.home, stop = 0.05, at = false;
  if (play && P.cur === 6 && P.mode === 'walk') { let best = -2; for (const c of cells) if (c.pl === 6 && !c.got && !c.mila && c.dir.dot(d) > best) { best = c.dir.dot(d); tg = c.dir; stop = 1.15 / R; } }
  // the last cell: when the other two are found she snatches it and runs. Catch her (she tires), or bark and she bolts for the rocket and drops it there
  if (play && P.cur === 6 && CATH.run === 0 && !MC.got && cells.every((c) => c.pl !== 6 || c.mila || c.got)) { CATH.run = 1; CATH.st = 5; CATH.grace = 1.7; MC.wait = false; MC.m.visible = true; pick(T('milaRun')); hint('h_mila', false); if (audio.on) { audio.meow(1.3); audio.chime(2); } buzz([30, 40, 30]);
    for (let k = 0; k < 24; k++) pAdd.spawn(cat.root.position.x + d.x, cat.root.position.y + d.y, cat.root.position.z + d.z, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.7, 0.2, 0.02, 1.4, 5, 6.5, 1, 0, 1.2); }
  let runV = 0;
  if (CATH.run === 1) { const u = P.up, dist = Math.acos(clamp(d.dot(u), -1, 1)) * R, w = tmpV.copy(d).multiplyScalar(d.dot(u)).sub(u); CATH.herd = Math.max(0, CATH.herd - dt);
    CATH.grace = Math.max(0, (CATH.grace || 0) - dt); if (CATH.grace > 0) runV = RUN * 1.4;      // a head start: she is off before Łatka can turn round
    else if (CATH.herd > 0) { w.copy(ROCKET).addScaledVector(d, -ROCKET.dot(d)); runV = RUN; } else if (play && dist < (CATH.flee ? 11 : 8)) { CATH.flee = true; if (CATH.tired > 0) { CATH.tired -= dt; runV = RUN * 0.42; if (CATH.tired <= 0) CATH.st = 4.5; } else { runV = RUN * 0.86; CATH.st -= dt; if (CATH.st <= 0) CATH.tired = 2.4; } } else { CATH.flee = false; CATH.st = Math.min(5, CATH.st + dt); }
    if (runV > 0 && w.lengthSq() > 1e-6) { w.normalize(); if (CATH.herd <= 0 && CATH.grace <= 0) w.applyAxisAngle(d, Math.sin(G.t * 1.7) * 0.7); const ax = tmpV3.copy(d).cross(w).normalize(); d.applyAxisAngle(ax, runV * dt / R).normalize(); tg = tmpV4.copy(d).addScaledVector(w, 0.2).normalize(); } else tg = d;
    if (CATH.tired > 0 && Math.random() < dt * 8) pAdd.spawn(cat.root.position.x + d.x * 0.8, cat.root.position.y + d.y * 0.8, cat.root.position.z + d.z * 0.8, d.x, d.y, d.z, 0.7, 0.08, 0.2, 1.6, 1.8, 2, 0.5, 0, 1);      // puffing
    surf(6, d, 1.05 + Math.sin(G.t * 6) * 0.06, MC.m.position); MC.dir.copy(d);
    const done = (key) => { CATH.run = 2; MC.hid = false; pick(T(key)); buzz([40, 30, 80]); if (audio.on) { audio.meow(1.1); audio.bark(); } dog.bark(); for (let k = 0; k < 30; k++) pAdd.spawn(cat.root.position.x + d.x, cat.root.position.y + d.y, cat.root.position.z + d.z, (Math.random() - 0.5) * 5 + d.x * 3, (Math.random() - 0.5) * 5 + d.y * 3, (Math.random() - 0.5) * 5 + d.z * 3, 0.9, 0.2, 0.03, 5, 1.2, 2.2, 1, 0, 1.2); };
    if (play && P.mode === 'walk' && CATH.grace <= 0 && cat.root.position.distanceToSquared(P.p) < 2.0) done('milaGot'); else if (CATH.herd > 0 && Math.acos(clamp(d.dot(ROCKET), -1, 1)) * R < 3.6) { surf(6, d, 0.95, MC.m.position); done('milaHome'); } }
  const ang = Math.acos(clamp(d.dot(tg), -1, 1)), go = CATH.run === 1 ? runV > 0 : ang > stop + 0.004;
  if (go && CATH.run !== 1) { const ax = tmpV.copy(d).cross(tg); if (ax.lengthSq() < 1e-8) ax.copy(perp(d)); d.applyAxisAngle(ax.normalize(), Math.min(ang - stop, 6 * dt / R)).normalize(); } else at = tg !== CATH.home;
  surf(6, d, 0, cat.root.position); const look = go ? tg : tmpV2.copy(P.p).sub(PL[6].c).normalize(), z = tmpV.copy(look).addScaledVector(d, -look.dot(d)); if (z.lengthSq() < 1e-6) z.copy(perp(d)); z.normalize();
  if (!CATH.z) CATH.z = z.clone(); else CATH.z.lerp(z, Math.min(1, dt * 8)).addScaledVector(d, -CATH.z.dot(d)).normalize(); tmpM.makeBasis(tmpV3.copy(d).cross(CATH.z), d, CATH.z); cat.root.quaternion.setFromRotationMatrix(tmpM);
  catMark.visible = play && P.cur === 6; if (catMark.visible) { catMark.position.copy(cat.root.position); orient(d, G.t * 1.5, catMark.quaternion); catMark.children[1].position.y = Math.sin(G.t * 3) * 0.12; catMark.children[0].material.opacity = 0.17 + 0.05 * Math.sin(G.t * 2.2); }
  cat.animate(dt, { speed: go ? (CATH.run === 1 ? runV : 6) : 0, grounded: true, vy: 0, sit: go ? 0 : 1, happy: at ? 1 : 0.3, lookY: go ? 0 : Math.sin(G.t * 0.7) * 0.4 });
  if (at && play && P.cur === 6) { CATH.meow -= dt; if (CATH.meow <= 0) { CATH.meow = 2.4; if (audio.on) audio.meow(1 + Math.random() * 0.15); for (let k = 0; k < 6; k++) pAdd.spawn(cat.root.position.x + d.x * 1.1, cat.root.position.y + d.y * 1.1, cat.root.position.z + d.z * 1.1, (Math.random() - 0.5) * 2 + d.x * 2, (Math.random() - 0.5) * 2 + d.y * 2, (Math.random() - 0.5) * 2 + d.z * 2, 0.6, 0.16, 0.02, 5, 4, 1, 1, 0, 0.5); } }
}
// rings to fly through, the comet over the cheese moon, the medal note
function buildExtras() {
  { const rr = rng(88), gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 1.45, 0.45) }), rmat = rocks.meshes[0].material;      // gates in the field: a loose ring of small rocks, a few with an amber light, turning slowly
    for (const u of [0.1, 0.2, 0.36, 0.43, 0.6, 0.7, 0.82, 0.9]) { const p = jetPath(u), n = jetPath(u + 0.01).sub(jetPath(u - 0.01)).normalize(), m = new THREE.Group();
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.2832 + rr() * 0.3, sc = 0.42 + rr() * 0.4, q = new THREE.Mesh(rocks.meshes[k % 4].geometry, rmat); q.position.set(Math.cos(a) * 3.6, Math.sin(a) * 3.6, (rr() - 0.5) * 0.9); q.scale.setScalar(sc); q.rotation.set(rr() * 6, rr() * 6, rr() * 6); q.castShadow = true; m.add(q);
        if (k % 3 === 0) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gm); l.position.set(Math.cos(a) * (3.6 - sc * 0.95), Math.sin(a) * (3.6 - sc * 0.95), q.position.z); m.add(l); } }
      m.position.copy(p); m.quaternion.setFromUnitVectors(ZA, n); scene.add(m); rings.push({ p, n, m, used: false }); } }
  { // the comet: a dark, pitted lump of rock and dirty ice, two lobes stuck together; bright where fresh ice shows; a soft head of gas round it, and two tails: broad pale dust that curves away, and a thin straight blue one
    const add = (o) => Object.assign({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }, o), g = new THREE.Group(), ng = new THREE.SphereGeometry(0.5, 48, 32), np = ng.attributes.position;
    for (let k = 0; k < np.count; k++) { tmpV.fromBufferAttribute(np, k).normalize(); const lobe = 0.78 + 0.34 * Math.exp(-((tmpV.x - 0.75) ** 2) * 3) + 0.2 * Math.exp(-((tmpV.x + 0.8) ** 2) * 3.5) - 0.16 * Math.exp(-(tmpV.x ** 2) * 9), q = lobe * (0.86 + 0.22 * n3(tmpV.x * 2.2, tmpV.y * 2.2, tmpV.z * 2.2, 3, 17) + 0.07 * n3(tmpV.x * 7, tmpV.y * 7, tmpV.z * 7, 2, 5)); np.setXYZ(k, tmpV.x * 0.62 * q * 1.25, tmpV.y * 0.62 * q, tmpV.z * 0.62 * q); } ng.computeVertexNormals();
    const W = 256, H = 128, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, cc = mk(), ce = mk(), cb = mk(), gc = cc.getContext('2d'), ge = ce.getContext('2d'), gb = cb.getContext('2d'), ic = gc.createImageData(W, H), ie = ge.createImageData(W, H), ib = gb.createImageData(W, H), q = rng(313);
    const cr = Array.from({ length: 44 }, () => ({ x: q() * W, y: 10 + q() * (H - 20), r: 2.5 + q() * q() * 12 }));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = fbm(x / 26, y / 26, 4, 3), b = fbm(x / 7, y / 7, 3, 9), ice = sm(0.34, 0.56, fbm(x / 34 + 9, y / 20, 4, 41)) * (0.7 + 0.3 * b); let h = 0.45 + 0.4 * a + 0.2 * b, sh = 1;
        for (const c of cr) { let dx = Math.abs(x - c.x); if (dx > W / 2) dx = W - dx; const d = Math.hypot(dx, y - c.y) / c.r; if (d < 1.25) { h += d < 1 ? -0.3 * (1 - d * d) : 0.16 * (1.25 - d) * 4; sh *= d < 0.9 ? 0.72 + 0.28 * d : 1; } }
        const k = (y * W + x) * 4, base = (0.2 + 0.2 * a + 0.12 * b) * sh * (0.82 + 0.36 * hash(x * 1.7, y * 2.3)); const frost = (0.78 + 0.22 * b) * (0.8 + 0.2 * sh); ic.data[k] = 255 * lerp(base * 1.5 + 0.12, 0.86 * frost, ice); ic.data[k + 1] = 255 * lerp(base * 1.45 + 0.13, 0.94 * frost, ice); ic.data[k + 2] = 255 * lerp(base * 1.4 + 0.15, 1.0 * frost, ice); const gl = (0.22 + 0.78 * ice) * sh; ie.data[k] = 95 * gl; ie.data[k + 1] = 165 * gl; ie.data[k + 2] = 240 * gl; const hb = 255 * clamp(h + ice * 0.12, 0, 1); ib.data[k] = ib.data[k + 1] = ib.data[k + 2] = hb; ic.data[k + 3] = ie.data[k + 3] = ib.data[k + 3] = 255; }
    gc.putImageData(ic, 0, 0); ge.putImageData(ie, 0, 0); gb.putImageData(ib, 0, 0); const tc = new THREE.CanvasTexture(cc), te = new THREE.CanvasTexture(ce), tb = new THREE.CanvasTexture(cb); tc.colorSpace = te.colorSpace = THREE.SRGBColorSpace; for (const t of [tc, te, tb]) t.wrapS = THREE.RepeatWrapping;
    const nuc = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ map: tc, bumpMap: tb, bumpScale: 6, roughness: 0.95, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 1.9, color: new THREE.Color(1.6, 1.6, 1.6) }));
    const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.18, 'rgba(200,235,255,.45)'); gr.addColorStop(0.5, 'rgba(120,190,255,.14)'); gr.addColorStop(1, 'rgba(80,150,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    const coma = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: new THREE.Color(0.6, 1.3, 2.1), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 })); coma.scale.setScalar(5.4);
    const tailT = (seed) => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64, 256), r2 = rng(seed), col = Array.from({ length: 64 }, () => 0.45 + 0.55 * r2()); for (let k = 0; k < 3; k++) for (let u = 0; u < 64; u++) col[u] = (col[(u + 63) % 64] + col[u] * 2 + col[(u + 1) % 64]) / 4 + (k ? 0 : 0.25 * (r2() - 0.5));
      for (let v = 0; v < 256; v++) for (let u = 0; u < 64; u++) { const t = 1 - v / 255, a = Math.pow(1 - t, 2.6) * sm(0, 0.05, t) * clamp(col[u] * (0.75 + 0.25 * fbm(u / 5, v / 40, 2, seed)), 0, 1), k = (v * 64 + u) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255 * a; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; };
    const dustG = new THREE.CylinderGeometry(2.3, 0.4, 10, 24, 10, true).translate(0, 5, 0), dp = dustG.attributes.position; for (let k = 0; k < dp.count; k++) { const y = dp.getY(k); dp.setX(k, dp.getX(k) + 0.022 * y * y); dp.setZ(k, dp.getZ(k) * 0.55); }      // flattened, and swept to one side
    const dust = new THREE.Mesh(dustG, new THREE.MeshBasicMaterial(add({ map: tailT(5), color: new THREE.Color(1.5, 1.4, 1.15), opacity: 0.2 }))), ion = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.22, 15, 16, 1, true).translate(0, 7.5, 0), new THREE.MeshBasicMaterial(add({ map: tailT(8), color: new THREE.Color(0.45, 1.2, 3.0), opacity: 0.27 })));
    g.add(nuc, coma, dust, ion);
    scene.add(g); COM.m = g; COM.e1.copy(LAND[1]); COM.e2.copy(perp(LAND[1]));
    const track = new THREE.Mesh(new THREE.TorusGeometry(PL[1].R + 4.3, 0.035, 4, 140), new THREE.MeshBasicMaterial(add({ color: new THREE.Color(0.5, 1.4, 2.6), opacity: 0.13 }))); track.position.copy(PL[1].c); track.quaternion.setFromUnitVectors(ZA, COM.e1.clone().cross(COM.e2).normalize()); scene.add(track); }      // a faint line shows where the comet runs
  // northern lights over the ice planet: curtains that stand straight up from the sky above the ground (each ray points away from the middle of the planet, as real ones follow the pull of the pole),
  // wander in folds round the pole, sway, and are made of fine rays of uneven height that brighten and fade; every edge of every curtain melts away to nothing
  { const pl = PL[4], A = perp(LAND[4]), E1 = perp(A), E2 = A.clone().cross(E1), NU = 220, NV = 14;
    const mk = (sgn, th0, ph0, span, H, seed, bright) => { const pos = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), nor = new Float32Array((NU + 1) * (NV + 1) * 3), idx = [], dirAt = (u, o) => { const th = th0 + 0.13 * Math.sin(u * 7 + seed) + 0.06 * Math.sin(u * 17 + seed * 2.3) + 0.03 * Math.sin(u * 41 + seed * 5), ph = ph0 + u * span + 0.05 * Math.sin(u * 23 + seed); return o.copy(A).multiplyScalar(sgn * Math.cos(th)).addScaledVector(E1, Math.sin(th) * Math.cos(ph)).addScaledVector(E2, Math.sin(th) * Math.sin(ph)); };
      for (let a = 0; a <= NU; a++) { const u = a / NU, d = dirAt(u, V()), d2 = dirAt(u + 0.004, V()), nn = d2.sub(d).cross(d).normalize(); for (let b = 0; b <= NV; b++) { const v = b / NV, k = (a * (NV + 1) + b), rr = pl.R + 2.6 + v * H; pos.set([d.x * rr, d.y * rr, d.z * rr], k * 3); nor.set([nn.x, nn.y, nn.z], k * 3); uv.set([u, v], k * 2); if (a < NU && b < NV) idx.push(k, k + NV + 1, k + 1, k + 1, k + NV + 1, k + NV + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: WATER_U.uTime, uS: { value: seed }, uK: { value: bright }, uL: { value: span * (pl.R + 2.6) * Math.sin(th0) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        vertexShader: 'uniform float uTime; uniform float uS; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position + normal * (sin(uv.x * 23.0 + uTime * 0.55 + uS) * 0.3 + sin(uv.x * 9.0 - uTime * 0.33 + uS * 2.0) * 0.55) * (0.25 + uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
        fragmentShader: `uniform float uTime; uniform float uS; uniform float uK; uniform float uL; varying vec2 vUv;
          float hh(float n){ return fract(sin(n * 12.9898) * 43758.5453); } float vn(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hh(i), hh(i + 1.0), f); }
          void main(){ float x = vUv.x * uL, v = vUv.y;
            float n1 = vn(x * 0.55 + uTime * 0.16 + uS * 11.0), n2 = vn(x * 2.3 - uTime * 0.38 + uS * 3.0), n3 = vn(x * 7.0 + uTime * 0.9 + uS * 7.0);
            float rays = smoothstep(0.22, 0.9, n1 * 0.5 + n2 * 0.33 + n3 * 0.17) * (0.55 + 0.45 * n3);
            float pch = smoothstep(0.25, 0.7, vn(x * 0.13 + uTime * 0.05 + uS * 5.0));
            float tall = 0.1 + 0.3 * n1 * n1 + 0.1 * n2, prof = smoothstep(0.0, 0.05, v) * exp(-v / tall) * (1.0 - smoothstep(0.7, 1.0, v));
            float ends = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
            vec3 col = mix(vec3(0.1, 1.0, 0.45), vec3(0.1, 0.75, 0.75), smoothstep(0.05, 0.3, v)); col = mix(col, vec3(0.62, 0.2, 0.95), smoothstep(0.22, 0.6, v));
            gl_FragColor = vec4(col * (rays * pch * prof * ends * uK + prof * ends * pch * 0.05 * uK), 1.0); }` }));
      m.position.copy(pl.c); m.renderOrder = 1; m.frustumCulled = false; scene.add(m); };
    mk(1, 0.95, 0.2, 3.3, 11, 1.3, 1.25); mk(1, 0.82, 0.5, 2.6, 9, 4.1, 0.95); mk(1, 0.62, 3.6, 2.9, 10, 7.7, 1.1); mk(1, 1.12, 3.2, 2.4, 12, 2.9, 1.0); mk(1, 0.4, 1.8, 3.6, 8, 9.2, 0.85); mk(-1, 0.85, 1.0, 3.0, 10, 5.5, 1.1); mk(-1, 0.6, 4.2, 2.6, 9, 8.3, 0.85); }
  // far clouds of coloured gas, set in the scene itself and not on the sky, so they slide against the stars as she travels
  { const tex2 = (seed) => { const W = 192, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W), d = im.data; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const rx = x / W - 0.5, ry = y / W - 0.5, a = sm(0.5, 0.12, Math.hypot(rx, ry)) * sm(0.3, 0.75, fbm(x / 34, y / 34, 4, seed)) * (0.6 + 0.4 * fbm(x / 9, y / 9, 2, seed + 1)), i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255 * a; d[i + 3] = 255; } g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); }, tx = [tex2(51), tex2(77)];
    [[-1500, 500, -1000, 1900, 0.55, 0.2, 0.75], [1500, -400, -500, 1700, 0.16, 0.45, 0.8], [200, 1500, -1700, 2200, 0.7, 0.3, 0.22], [-1700, -1900, 300, 2000, 0.15, 0.6, 0.45], [900, 700, -2600, 2400, 0.4, 0.25, 0.8]].forEach(([x, y, z, sc, r, g2, b], k) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx[k % 2], color: new THREE.Color(r, g2, b), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, rotation: k * 1.3, opacity: 0.4 })); sp.position.set(x, y, z); sp.scale.setScalar(sc); sp.renderOrder = -2; scene.add(sp); }); }
  buildPretty();
  FX.star = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); FX.star.visible = false; FX.star.renderOrder = -3; skyG.add(FX.star); FX.star.userData = { d: V(), v: V(), t: 9 };      // a shooting star, now and then
  { const dg = new THREE.IcosahedronGeometry(1, 0), dp = dg.attributes.position; for (let k = 0; k < dp.count; k++) { tmpV.fromBufferAttribute(dp, k); const q = 0.7 + 0.6 * hash(tmpV.x * 7 + tmpV.y * 13, tmpV.z * 5); dp.setXYZ(k, tmpV.x * q, tmpV.y * q * 0.8, tmpV.z * q); } dg.computeVertexNormals();      // splinters that fly when rocks knock together
    FX.debM = new THREE.InstancedMesh(dg, new THREE.MeshStandardMaterial({ color: 0x7d7268, roughness: 1, flatShading: true }), 64); FX.debM.frustumCulled = false; dummy.scale.setScalar(0.0001); dummy.updateMatrix(); for (let k = 0; k < 64; k++) { FX.debM.setMatrixAt(k, dummy.matrix); FX.deb.push({ p: V(), v: V(), ax: V(1, 0, 0), s: 0.2, life: 0, l0: 1 }); } dummy.scale.setScalar(1); scene.add(FX.debM); }
  buildPlanetToys();
  { catMark = new THREE.Group(); const am = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });      // so Mila can be found from far off: fainter and thinner than the pillars over the cells
    catMark.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.1, 26, 12, 1, true).translate(0, 14.6, 0), am(new THREE.Color(3.2, 1.9, 0.7), 0.2)), new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4).rotateX(Math.PI).translate(0, 1.75, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.8, 0.6) }))); catMark.visible = false; scene.add(catMark); }
  jetLight = new THREE.PointLight(0xffa860, 0, 46, 1); scene.add(jetLight);      // the flame of the jet pack lights the rocks she passes
  FX.cm = [...new Set(crystals.map((c) => c.mesh))];
  medEl = document.createElement('div'); medEl.style.cssText = 'position:fixed;left:50%;top:27%;transform:translateX(-50%);padding:7px 18px;border-radius:20px;background:rgba(12,9,6,.6);border:1.5px solid rgba(255,210,122,.7);color:#ffd27a;font:italic 600 clamp(15px,2.4vw,22px) Georgia,serif;white-space:nowrap;opacity:0;transition:opacity .35s;pointer-events:none;z-index:6'; document.body.appendChild(medEl);
  crackEl = document.createElement('div'); crackEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4'; document.body.appendChild(crackEl);
}
// what each planet has of its own: the pink switch and the crystal cage on the twins, geysers on the forge planet, big mushrooms on Mila's planet
function buildPlanetToys() {
  for (const c of CHUTES) { const NU = 70, pos = [], uv = [], idx = [], L = c.ang * PL[4].R;      // a band of blue ice along each chute, with arrows of light running down it
    for (let a = 0; a <= NU; a++) { const d = c.a.clone().applyAxisAngle(c.ax, c.ang * a / NU); for (let b = 0; b < 3; b++) { const q = d.clone().addScaledVector(c.ax, (b - 1) * 0.95 / PL[4].R).normalize(), p = surf(4, q, 0.07 + (b === 1 ? -0.04 : 0.05)); pos.push(p.x, p.y, p.z); uv.push(a / NU * L, b - 1); if (a < NU && b < 2) { const k = a * 3 + b; idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: WATER_U.uTime, uL: { value: L } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime; uniform float uL; varying vec2 vU; void main(){ float ay = abs(vU.y), ch = fract(vU.x * 0.42 - uTime * 1.7 + ay * 0.55), chev = smoothstep(0.0, 0.07, ch) * smoothstep(0.34, 0.16, ch), edge = smoothstep(0.7, 0.98, ay), ends = smoothstep(0.0, 1.4, vU.x) * smoothstep(uL, uL - 1.4, vU.x); vec3 c = vec3(0.2, 0.62, 1.15) * (0.4 + 0.95 * chev) + vec3(0.75, 1.2, 1.5) * edge; gl_FragColor = vec4(c, (0.42 + 0.4 * chev + 0.35 * edge) * ends); }' })); m.renderOrder = 1; scene.add(m); }
  const M = (o) => new THREE.MeshStandardMaterial(o), add = (o) => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }, o)), pink = new THREE.Color(2.6, 0.35, 2.1);
  { const d = pickDirs(rng(801), 1, 0.4, [LAND[2], TW, ...cells.filter((c) => c.pl === 2).map((c) => c.dir), ...crystals.filter((c) => c.pl === 2).map((c) => c.dir), ...golds.filter((q) => q.pl === 2).map((q) => q.n)], firm(2))[0], g = new THREE.Group(); SW.dir = d; surf(2, d, 0, g.position); orient(d, 0, g.quaternion);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.22, 0.18, 28).translate(0, 0.09, 0), M({ color: 0x4a5160, metalness: 0.7, roughness: 0.4 })); base.receiveShadow = true;
    SW.btn = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.82, 0.16, 28).translate(0, 0.24, 0), new THREE.MeshBasicMaterial({ color: pink.clone() }));
    SW.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.9, 30, 18, 1, true).translate(0, 15.3, 0), add({ color: new THREE.Color(1.8, 0.3, 1.5), opacity: 0.15 }));
    SW.icon = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0).scale(1, 1.45, 1), new THREE.MeshBasicMaterial({ color: pink.clone() })); SW.icon.position.y = 2.3;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.05, 8, 36).rotateX(Math.PI / 2).translate(0, 0.2, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(base, SW.btn, SW.beam, SW.icon, hoop); scene.add(g); SW.g = g;
    const c = SW.cell = cells.find((q) => q.pl === 3); SW.cage = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0).scale(1, 1.45, 1), M({ color: 0xff6ade, emissive: 0xb0209a, emissiveIntensity: 1.1, transparent: true, opacity: 0.62, roughness: 0.15, flatShading: true })); SW.cage.position.copy(c.m.position); orient(c.dir, 0.4, SW.cage.quaternion);
    SW.cage.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.9, 30, 18, 1, true).translate(0, 15.6, 0), add({ color: new THREE.Color(1.8, 0.3, 1.5), opacity: 0.1 }))); scene.add(SW.cage); }
  { const taken = [LAND[5], PADS[4].n, ...cells.filter((c) => c.pl === 5).map((c) => c.dir), ...lavas.map((l) => l.dir), ...golds.filter((q) => q.pl === 5).map((q) => q.n)]; for (const d of pickDirs(rng(71), 3, 0.5, taken, firm(5))) GEY.push({ dir: d });
    // a vent of cooled rock: a rough cone with a rim and a throat that glows from below (both faces drawn, so no wall is ever seen through)
    const vm = M({ color: 0x2a2022, roughness: 1, flatShading: true, side: THREE.DoubleSide }), vg = new THREE.LatheGeometry([[1.05, -0.12], [0.86, 0.14], [0.68, 0.36], [0.56, 0.43], [0.46, 0.38], [0.38, 0.2], [0.33, -0.05], [0.3, -0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
    { const vp = vg.attributes.position, vr = rng(7); const jit = []; for (let k = 0; k < vp.count; k++) { const key = (k % 8) + '_' + (((k / 8) | 0) % 18); if (jit[key] === undefined) jit[key] = 0.88 + vr() * 0.26; const j = jit[key]; vp.setXYZ(k, vp.getX(k) * j, vp.getY(k) + (j - 1) * 0.25, vp.getZ(k) * j); } vg.computeVertexNormals(); }
    const throatG = new THREE.CircleGeometry(0.4, 18).rotateX(-Math.PI / 2).translate(0, 0.02, 0), throatM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.36, 0.06) });
    GEY.forEach((q, k) => { q.ph = k * 0.9; q.p = surf(5, q.dir, 0); const g = new THREE.Group(); g.position.copy(q.p); orient(q.dir, k, g.quaternion); const vent = new THREE.Mesh(vg, vm); vent.castShadow = vent.receiveShadow = true; g.add(new THREE.Mesh(throatG, throatM));
      q.col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.32, 8, 14, 1, true).translate(0, 4.2, 0), add({ color: new THREE.Color(0.9, 0.95, 1), opacity: 0 })); q.col.visible = false; g.add(vent, q.col); scene.add(g); }); }
  { const cells6 = cells.filter((c) => c.pl === 6), taken = [LAND[6], ROCKET, rocketPt0(0, 0, 4.2).sub(PL[6].c).normalize(), ...cells6.map((c) => c.dir), ...golds.filter((q) => q.pl === 6).map((q) => q.n)], r = rng(91);
    const stem = M({ color: 0xf3e6cf, roughness: 0.8 }), caps = [0xff5f8f, 0xff8a3c, 0xb06cff].map((c) => M({ color: c, roughness: 0.55 })), dot = M({ color: 0xffffff, roughness: 0.6 }), sg = new THREE.CylinderGeometry(0.2, 0.3, 0.95, 12).translate(0, 0.47, 0), cg = new THREE.SphereGeometry(0.98, 20, 10, 0, 6.2832, 0, 1.72).scale(1, 0.66, 1).translate(0, 0.98, 0), ug = new THREE.CircleGeometry(0.95, 20).rotateX(Math.PI / 2).translate(0, 0.86, 0), dg = new THREE.SphereGeometry(0.11, 8, 6);
    MC = cells6[2]; MC.mila = true; if (MC.post) MC.post.visible = false;
    [...cells6.map((c) => [c.dir.clone(), c.mila ? null : c]), ...pickDirs(r, 6, 0.36, taken, firm(6)).map((d) => [d, null])].forEach(([d, c], k) => { const g = new THREE.Group(), sc = 0.9 + r() * 0.3; surf(6, d, -0.03, g.position); orient(d, r() * 6, g.quaternion); g.add(new THREE.Mesh(sg, stem), new THREE.Mesh(cg, caps[k % 3]), new THREE.Mesh(ug, stem));
      for (let j = 0; j < 7; j++) { const a = j * 0.9 + r(), t = 0.35 + r() * 0.9, q = new THREE.Mesh(dg, dot); q.position.set(Math.sin(t) * Math.cos(a) * 0.98, 0.98 + Math.cos(t) * 0.98 * 0.66, Math.sin(t) * Math.sin(a) * 0.98); q.scale.set(1.3, 0.5, 1.3); g.add(q); }
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(sc); scene.add(g); SHR.push({ dir: d, p: surf(6, d, 0), m: g, q0: g.quaternion.clone(), s0: sc, cell: c, wob: 0, gone: 0, cd: 0 }); }); }
}
function resetPlanets() {
  MC.hid = MC.wait = true; MC.m.visible = false; if (MC.post) MC.post.visible = false; Object.assign(CATH, { run: 0, st: 5, tired: 0, herd: 0 });
  SW.on = false; SW.cell.lock = true; SW.cage.visible = true; SW.btn.material.color.setRGB(2.6, 0.35, 2.1); SW.btn.position.y = 0; SW.beam.visible = SW.icon.visible = true;
  for (const q of SHR) { q.wob = q.gone = q.cd = q.rev = q.pop = 0; if (q.cell) { q.cell.m.scale.setScalar(1); q.cell.pop = false; } q.m.visible = true; q.m.scale.setScalar(q.s0); q.m.quaternion.copy(q.q0); if (q.cell) { q.cell.hid = true; q.cell.m.visible = false; if (q.cell.post) q.cell.post.visible = false; } }
}
function stepPlanets(dt, play) {
  const walk = play && P.mode === 'walk';
  // the switch: a wide pink button under a pillar of pink light; standing on it cracks the crystal round the cell on the other twin
  SW.icon.rotation.y += dt * 2; SW.icon.position.y = 2.3 + Math.sin(G.t * 2.5) * 0.18; if (!SW.on) { SW.beam.material.opacity = 0.13 + 0.06 * Math.sin(G.t * 4); SW.cage.rotateY(dt * 0.3);
    if (walk && P.cur === 2 && P.ground && Math.acos(clamp(SW.dir.dot(P.up), -1, 1)) * PL[2].R < 0.95) { SW.on = true; SW.cell.lock = false; SW.cage.visible = false; SW.btn.material.color.setRGB(0.4, 3, 1); SW.btn.position.y = -0.1; SW.beam.visible = SW.icon.visible = false; pick(T('swOn')); buzz([40, 40, 90]); G.shake = Math.max(G.shake, 0.3); if (audio.on) { audio.crack(); audio.chime(5); }
      const c = SW.cell.m.position; shatter(c, 14, 7); for (let k = 0; k < 40; k++) pAdd.spawn(c.x, c.y, c.z, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, 0.9, 0.3, 0.03, 4, 0.8, 3.4, 1, 0, 1); } }
  // geysers: a wisp of steam, then a rumble, then a column that throws her high
  if (P.cur === 5 || P.mode !== 'walk') for (const q of GEY) { const t = (G.t + q.ph * 1.3) % 3.8, up = q.dir, warn = t > 2.3 && t < 2.9, on = t >= 2.9, near = P.cur === 5 && q.p.distanceToSquared(P.p) < 400;
    q.col.visible = on; if (on) { q.col.material.opacity = 0.1 * Math.sin((t - 2.9) / 0.9 * Math.PI); q.col.scale.set(1 + 0.15 * Math.sin(G.t * 40), 0.6 + 0.4 * sm(2.9, 3.1, t), 1 + 0.15 * Math.cos(G.t * 37)); }
    const n = on ? 5 : warn ? 2 : 0.25; for (let k = 0; k < 5; k++) if (Math.random() < dt * 12 * n) { const sp = on ? 9 + Math.random() * 7 : warn ? 2.5 : 1.2; pAdd.spawn(q.p.x + (Math.random() - 0.5) * 0.5, q.p.y + (Math.random() - 0.5) * 0.5, q.p.z + (Math.random() - 0.5) * 0.5, up.x * sp + (Math.random() - 0.5) * 1.2, up.y * sp + (Math.random() - 0.5) * 1.2, up.z * sp + (Math.random() - 0.5) * 1.2, on ? 0.8 : 1.1, 0.25, on ? 1.3 : 0.7, 0.75, 0.8, 0.9, on ? 0.5 : 0.3, 0, 1.2); }
    if (near && audio.on) { if (!q.w && warn) audio.burst(140, 1, 0.5, 0.08, 'lowpass'); if (!q.o && on) audio.burst(1400, 0.7, 0.8, 0.1, 'highpass'); } q.w = warn; q.o = on;
    if (on && walk && P.cur === 5 && P.v.dot(P.up) < 11) { const dx = tmpV.copy(P.p).sub(q.p), hgt2 = dx.dot(up); if (hgt2 > -0.5 && hgt2 < 1.8 && dx.addScaledVector(up, -hgt2).lengthSq() < 0.9) { P.ground = false; P.v.addScaledVector(P.up, 14.5 - P.v.dot(P.up)); G.shake = Math.max(G.shake, 0.25); buzz(40); if (audio.on) audio.whoosh(); } } }
  // the big mushrooms on Mila's planet: bump one and it wobbles and puffs; if a cell was under it, the mushroom shrinks away and there it is
  if (P.cur === 6) for (const q of SHR) { q.cd -= dt;
    if (q.rev > 0 && (q.rev -= dt) <= 0) q.cell.hid = false;      // a second after it showed, the cell can be taken (at once, if she is still standing by it)
    if (q.pop > 0) { q.pop = Math.min(1, q.pop + dt * 3.5); const k = sm(0, 1, q.pop); q.cell.m.scale.setScalar(k * (1 + 0.35 * Math.sin(k * Math.PI))); q.cell.pop = q.pop < 1; if (q.pop >= 1) q.pop = 0; } if (q.gone > 0) { q.gone += dt * 2.4; const k = 1 - sm(0, 1, q.gone); q.m.scale.set(q.s0 * (0.3 + 0.7 * k), q.s0 * k, q.s0 * (0.3 + 0.7 * k)); if (q.gone >= 1) { q.m.visible = false; q.gone = -1; } }
    if (q.wob > 0) { q.wob = Math.max(0, q.wob - dt * 1.6); q.m.quaternion.copy(q.q0).multiply(tmpQ.setFromAxisAngle(XA, Math.sin(G.t * 19) * 0.22 * q.wob)); }
    if (walk && q.gone === 0 && q.cd <= 0 && q.p.distanceToSquared(P.p) < 1.05) { q.wob = 1; q.cd = 0.9; const c = q.m.position;
      for (let k = 0; k < 16; k++) pAdd.spawn(c.x + q.dir.x, c.y + q.dir.y, c.z + q.dir.z, (Math.random() - 0.5) * 4 + q.dir.x * 2, (Math.random() - 0.5) * 4 + q.dir.y * 2, (Math.random() - 0.5) * 4 + q.dir.z * 2, 0.9, 0.14, 0.03, 3, 1.4, 2.4, 0.9, 0, 1.5);
      if (q.cell && q.cell.hid) { const cl = q.cell, cp = cl.m.position; q.gone = 0.001; q.rev = 1; cl.m.visible = true; if (cl.post) cl.post.visible = true; q.pop = 0.001; cl.pop = true; cl.m.scale.setScalar(0.001); pick(T('found')); if (audio.on) audio.chime(4); for (let k = 0; k < 26; k++) pAdd.spawn(cp.x, cp.y, cp.z, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.7, 0.22, 0.02, 1.4, 5, 6.5, 1, 0, 1.5); } else { pick(T('puff')); if (audio.on) audio.tone(260, 0.18, 'sine', 0.1, 0.5); } } }
}
function stepExtras(dt, play) {
  if (hazePass) { const U = hazePass.uniforms, on = play && P.cur === 5 && P.mode === 'walk' ? 1 : 0; U.uTime.value = G.t; U.uHeat.value += (on - U.uHeat.value) * Math.min(1, dt * 1.5); }      // over the forge planet the hot air makes the picture quiver
  stepPlanets(dt, play); rocket.userData.sweep.rotation.z -= dt * 2.6; { const L = rocket.userData.leds, n = Math.floor(G.t * 5); for (let k = 0; k < L.length; k++) L[k].visible = ((k * 7 + n * (k % 3 + 1)) % 5) > 1; } rocket.userData.nav.forEach((m, k) => { m.visible = (G.t * 0.9 + k * 0.33) % 1 < 0.55; });
  // crystals on the twins: touched, one flares and stays a little brighter (so she can see where she has been); the flash runs round the planet and fades
  if (P.cur === 2 || P.cur === 3 || FX.waves.length) { while (FX.waves.length && G.t - FX.waves[0].t > 9) FX.waves.shift(); const walk = play && P.mode === 'walk';
    for (const c of crystals) { c.cd -= dt; if (walk && c.pl === P.cur && c.cd <= 0 && c.p.distanceToSquared(P.p) < (c.r + 0.62) ** 2) { c.cd = 1.4; c.vis = true; FX.waves.push({ pl: c.pl, d: c.dir, t: G.t }); if (audio.on) audio.chime(1 + c.k % 5); }
      let g = 0; for (const w of FX.waves) if (w.pl === c.pl) { const x = G.t - w.t - Math.acos(clamp(w.d.dot(c.dir), -1, 1)) * 1.1; if (x > 0) g += Math.min(1, x * 8) * Math.exp(-x * 1.2) * 1.5; }
      const b = (c.vis ? 1.3 : 1) + Math.min(g, 1.8); c.mesh.setColorAt(c.k, tmpC.setRGB(b * (c.vis ? 1.15 : 1), b, b * (c.vis ? 0.78 : 1))); }
    for (const m of FX.cm) m.instanceColor.needsUpdate = true; }
  // rocks that drift into one another bounce off, with splinters
  if (P.mode === 'jet') for (const o of rocks) { if (!o.mv) continue; o.cd = Math.max(0, (o.cd || 0) - dt); if (o.cd > 0 || o.p.distanceToSquared(P.p) > 22500) continue;
    for (const q of rocks) { if (q === o) continue; const rr = o.r + q.r; if (o.p.distanceToSquared(q.p) >= rr * rr) continue; const flip = (a) => { a.mv.ph = Math.PI - 2 * G.t * a.mv.w - a.mv.ph; a.cd = 1.5; }; flip(o); if (q.mv && !(q.cd > 0)) flip(q);
      shatter(tmpV3.copy(o.p).lerp(q.p, o.r / rr), 6, 5); if (audio.on && tmpV3.distanceTo(P.p) < 50) audio.burst(260, 1, 0.16, 0.07, 'lowpass'); break; } }
  { let any = false; FX.deb.forEach((q, k) => { if (q.life <= 0) return; any = true; q.life -= dt; q.p.addScaledVector(q.v, dt); dummy.position.copy(q.p); dummy.quaternion.setFromAxisAngle(q.ax, q.life * 4); dummy.scale.setScalar(q.life > 0 ? q.s * Math.min(1, q.life / q.l0 * 3) : 0.0001); dummy.updateMatrix(); FX.debM.setMatrixAt(k, dummy.matrix); }); if (any) { FX.debM.instanceMatrix.needsUpdate = true; dummy.scale.setScalar(1); } }
  { const on = play && P.mode === 'jet' && input.thrust && G.fuel > 0.004; jetLight.intensity += ((on ? 2 + Math.random() * 0.8 + 2.4 * sm(0, 0.5, G.boost) : 0) - jetLight.intensity) * Math.min(1, dt * 14); jetLight.position.copy(P.p).addScaledVector(P.h, -3).addScaledVector(P.up, 0.3); }
  { const S = FX.star, u = S.userData; u.t += dt; if (u.t > u.next || u.next === undefined) { u.t = 0; u.next = 2.5 + Math.random() * 5; u.d.copy(randDir(Math.random)).multiplyScalar(5200); u.v.copy(perp(tmpV.copy(u.d).normalize())).applyAxisAngle(tmpV, Math.random() * 6.28); }
    const life = 0.8; S.visible = u.t < life; if (S.visible) { const k = u.t / life; S.position.copy(u.d).addScaledVector(u.v, u.t * 2600); S.quaternion.setFromUnitVectors(ZA, u.v); S.scale.set(7, 7, 120 + 380 * Math.sin(k * Math.PI)); S.material.opacity = Math.sin(k * Math.PI) * 0.9; } }
  for (const q of rings) if (!q.used) { q.m.rotateZ(dt * 0.25); if (P.mode === 'jet' && Math.random() < dt * 9 && q.p.distanceToSquared(P.p) < 6400) { tmpV.copy(perp(q.n)).applyAxisAngle(q.n, Math.random() * 6.28).multiplyScalar(Math.random() * 2.6).add(q.p); pAdd.spawn(tmpV.x, tmpV.y, tmpV.z, q.n.x * 0.6, q.n.y * 0.6, q.n.z * 0.6, 1.3, 0.08, 0.02, 2.2, 1.5, 0.5, 0.8, 0, 0); } }      // motes of amber light drifting through the gap
  { const pl = PL[1], Rc = pl.R + 4.3;      // the comet: round and round the cheese moon, just at the top of a good jump
    if (COM.ride && !(P.fly && P.fly.comet)) { COM.ride = false; COM.cd = 5; }
    if (!COM.ride) { COM.a += 0.75 * dt; COM.cd = Math.max(0, COM.cd - dt); COM.p.copy(pl.c).addScaledVector(COM.e1, Math.cos(COM.a) * Rc).addScaledVector(COM.e2, Math.sin(COM.a) * Rc); COM.v.copy(COM.e1).multiplyScalar(-Math.sin(COM.a)).addScaledVector(COM.e2, Math.cos(COM.a));
      if (play && P.mode === 'walk' && P.cur === 1 && !P.ground && COM.cd <= 0 && COM.p.distanceToSquared(tmpV.copy(P.p).addScaledVector(P.up, 0.4)) < 3.8) rideComet(); }
    else { COM.p.copy(P.p).addScaledVector(P.up, -0.42); if (P.v.lengthSq() > 0.01) COM.v.copy(P.v).normalize(); }
    COM.m.position.copy(COM.p); COM.m.quaternion.setFromUnitVectors(YA, tmpV.copy(COM.v).negate()); COM.m.children[0].rotation.y = G.t * 0.7; COM.m.children[0].rotation.x = G.t * 0.23; if (Math.random() < dt * 26) { const j = () => (Math.random() - 0.5) * 1.6; pAdd.spawn(COM.p.x + j() * 0.3, COM.p.y + j() * 0.3, COM.p.z + j() * 0.3, -COM.v.x * 2.5 + j(), -COM.v.y * 2.5 + j(), -COM.v.z * 2.5 + j(), 0.7 + Math.random() * 0.8, 0.1, 0.01, 1.3, 1.9, 2.6, 0.85, 0, 0.8); }      // it tumbles slowly and sheds bright grains of ice COM.m.children[2].scale.y = COM.m.children[3].scale.y = COM.ride ? 0.3 : 1; COM.m.children[1].visible = !COM.ride;      // a short tail while she rides, so it does not hide the way ahead
    if (P.cur === 1 || COM.ride) for (let k = 0; k < 2; k++) if (Math.random() < dt * 60) pAdd.spawn(COM.p.x - COM.v.x * 0.6 + (Math.random() - 0.5) * 0.5, COM.p.y - COM.v.y * 0.6 + (Math.random() - 0.5) * 0.5, COM.p.z - COM.v.z * 0.6 + (Math.random() - 0.5) * 0.5, -COM.v.x * 3 + (Math.random() - 0.5), -COM.v.y * 3 + (Math.random() - 0.5), -COM.v.z * 3 + (Math.random() - 0.5), 0.9, 0.16, 0.02, 0.6, 1.3, 2, 0.6, 0, 0.5); }
}
// a stand-in player, for testing the whole level without hands (__space.G.bot)
function bot() {
  input.thrust = input.brake = false; input.x = input.y = 0;
  if (P.mode === 'jet') { const ax = tmpV2.copy(J1).sub(J0), u = clamp(tmpV3.copy(P.p).sub(J0).dot(ax) / ax.lengthSq(), 0, 1), tg = u > 0.93 ? tmpV3.copy(PL[5].c) : jetPath(u + 0.07, tmpV3), dl = tg.sub(P.p).normalize().applyQuaternion(tmpQ.copy(P.q).invert());
    input.x = clamp(-dl.x * 3, -1, 1); input.y = clamp(-dl.y * 3, -1, 1); input.thrust = dl.z > 0.6 && P.v.length() < 20; input.brake = dl.z < 0.2; return; }
  if (P.mode !== 'walk') return;
  const i = P.cur, pl = PL[i], left = cells.filter((c) => !c.got && !c.wait && c.pl === i); let tg = null, high = false, hop = false;
  if (left.length) { let best = -2; for (const c of left) { const q = c.dir.dot(P.up); if (q > best) { best = q; tg = c.dir; high = c.h > 1.6; } } }
  else if (i === 2 && !SW.on) tg = SW.dir;
  else if (cellsOf(GRP[i]).some((c) => !c.got) || i === 2) { tg = markers.find((m) => m.pl === i).dir; hop = true; }
  else if (i === 6) tg = ROCKET; else tg = PADS.find((p) => p.pl === i).n;
  const w = tmpV.copy(tg).addScaledVector(P.up, -tg.dot(P.up)), dist = Math.acos(clamp(tg.dot(P.up), -1, 1)) * pl.R; if (w.lengthSq() < 1e-6) w.copy(P.h); w.normalize();
  const sn = tmpV2.copy(P.h).cross(w).dot(P.up), cs = P.h.dot(w); input.x = cs < 0 ? (sn > 0 ? -1 : 1) : clamp(-sn * 3, -1, 1); input.y = cs > 0.5 ? 1 : 0.35;
  if (high) { input.y = P.ground ? clamp(dist / 3, 0.12, 1) * (cs > 0.5 ? 1 : 0.3) : 0; }
  if (P.ground) { if ((high && dist < 0.45) || (hop && dist < 0.7)) jump();
    for (const s of slugs) if (s.pl === i && s.p.distanceTo(P.p) < 2.8 && tmpV2.copy(s.p).sub(P.p).dot(P.h) > 0) jump();
    for (const l of lavas) if (i === 5 && surf(5, l.dir, 0, tmpV3).distanceTo(P.p) < l.r + 1.4 && tmpV2.copy(tmpV3).sub(P.p).dot(P.h) > 0) jump(); }
}

function step(dt) {
  G.t += dt; const play = G.mode === 'play', title = G.mode === 'title', win = G.mode === 'win';
  if (isTouch && touchShown !== play) { touchShown = play; $('touch').classList.toggle('on', play); }
  if (isTouch) { const k = P.mode === 'jet' ? 'brake' : 'bark'; if (shown.bark !== k + lang) { shown.bark = k + lang; $('bBark').textContent = T(k); } }
  { const j = P.mode === 'jet' && play; if (shown.jet !== j) { shown.jet = j; document.body.classList.toggle('jet', j); if (!j) clearCracks(); } }      // with the phone as the stick, only the jet button stays on the screen
  if (G.bot && play) bot();
  else { input.x = clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + touch.x, -1, 1); input.y = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touch.y, -1, 1); input.thrust = !!(keys.Space || touch.jump); input.brake = !!(keys.ShiftLeft || keys.ShiftRight || touch.brake);
    if (TILT.on && P.mode === 'jet') { input.x = clamp(input.x + TILT.x, -1, 1); input.y = clamp(input.y + TILT.y, -1, 1); } }      // among the asteroids the phone itself is the stick
  if (play) { G.time += dt; G.inv = Math.max(0, G.inv - dt); G.streakT -= dt;
    { const sg = P.mode === 'jet' ? 4 : P.mode === 'walk' ? SEG[P.cur] : -1; if (sg >= 0) { if (sg !== G.seg) { segEnd(G.seg); G.seg = sg; } if (!G.segDone[sg]) G.segT[sg] += dt; } if (P.cur === 1 && P.mode === 'walk' && G.segT[1] > 6) hint('h_comet'); if (P.cur === 5 && P.mode === 'walk' && G.segT[5] > 5) hint('h_gey'); }
    if (P.mode === 'walk') stepWalk(dt); else if (P.mode === 'fly') stepFly(dt); else stepJet(dt);
    for (const b of bones) if (!b.got && b.p.distanceToSquared(tmpV.copy(P.p).addScaledVector(P.up, 0.3)) < (P.mode === 'walk' ? 1.1 : 6.5)) gotBone(b);
    for (const g of golds) if (!g.got && g.pl === P.cur && P.mode === 'walk' && g.p.distanceToSquared(tmpV.copy(P.p).addScaledVector(P.up, 0.4)) < 1.7) { g.got = true; g.m.visible = false; G.gold++; pick(T('gold', G.gold)); buzz(60); if (audio.on) { audio.chime(5); audio.coin(6); } for (let k = 0; k < 26; k++) pAdd.spawn(g.p.x, g.p.y, g.p.z, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, 0.9, 0.3, 0.03, 5, 3.6, 0.8, 1, 0, 1.2); }
    for (const q of shields) if (!q.got && !G.shield && q.p.distanceToSquared(P.p) < (P.mode === 'walk' ? 1.7 : 9)) { q.got = true; q.m.visible = false; G.shield = true; pick(T('shield')); if (audio.on) audio.chime(3); }
    // meteors on the forge planet
    if (P.cur === 5 && P.mode === 'walk') { G.metT -= dt; if (G.metT <= 0) { G.metT = 2.1 + Math.random() * 1.9; const m = meteors.find((q) => q.t > 2.2); if (m) { m.t = 0; m.hit = false; m.dir.copy(P.up).addScaledVector(tmpV.copy(P.h).applyAxisAngle(P.up, Math.random() * 6.28), Math.random() < 0.14 ? Math.random() * 0.1 : 0.24 + Math.random() * 0.5).normalize(); if (PADS[4].n.dot(m.dir) > 0.97) m.t = 9; } } }      // most come down a few steps away; only now and then one is meant for her
  }
  for (const m of meteors) { if (m.t > 2.2) continue; const t0 = m.t; m.t += dt; const U = m.ring.material.uniforms; m.ring.visible = true; m.stone.visible = m.t > 0.35 && m.t < 1.6; m.beam.visible = m.t < 1.6; surf(5, m.dir, 0.1, m.ring.position); orient(m.dir, 0, m.ring.quaternion);
    U.uT.value = Math.min(1, m.t / 1.6); U.uTime.value = G.t; U.uFade.value = m.t < 1.6 ? Math.min(1, m.t * 6) : Math.max(0, 1 - (m.t - 1.6) / 0.55); m.beam.material.opacity = 0.1 + 0.07 * Math.sin(G.t * 26); if (m.t > 2.2) m.ring.visible = false;
    if (audio.on && play && P.cur === 5 && m.t < 1.6) for (const b of [0.02, 0.5, 0.85, 1.1, 1.3, 1.45]) if (t0 < b && m.t >= b) audio.tone(720 + b * 260, 0.07, 'square', 0.035);      // it beeps too, quicker and higher
    surf(5, m.dir, 46 * (1 - sm(0.35, 1.6, m.t)) + 0.5, m.stone.position); m.stone.rotation.x += dt * 5; m.stone.rotation.z += dt * 3; if (m.stone.visible) for (let q = 0; q < 3; q++) if (Math.random() < dt * 60) pAdd.spawn(m.stone.position.x + (Math.random() - 0.5) * 0.8, m.stone.position.y + (Math.random() - 0.5) * 0.8, m.stone.position.z + (Math.random() - 0.5) * 0.8, m.dir.x * 5, m.dir.y * 5, m.dir.z * 5, 0.45, 0.8, 0.1, 4, 1.4, 0.25, 0.8, 0, 0);
    if (!m.hit && m.t >= 1.6) { m.hit = true; surf(5, m.dir, 0, tmpV3); G.shake = Math.max(G.shake, 0.5); if (audio.on) { audio.rumble(0.6); audio.crack(); } for (let k = 0; k < 34; k++) { tmpV.copy(perp(m.dir)).applyAxisAngle(m.dir, Math.random() * 6.28).multiplyScalar(3 + Math.random() * 6).addScaledVector(m.dir, 2 + Math.random() * 7); pAdd.spawn(tmpV3.x, tmpV3.y, tmpV3.z, tmpV.x, tmpV.y, tmpV.z, 0.7 + Math.random() * 0.5, 0.5, 0.05, 6, 2.4, 0.5, 1, 0, 1.2); }
      if (play && P.cur === 5 && P.mode === 'walk' && tmpV3.distanceTo(P.p) < 2.3) { tmpV2.copy(P.p).sub(tmpV3).normalize(); hurt('meteor', tmpV2.x, tmpV2.y, tmpV2.z); } } }
  // creatures and things that turn
  for (const s of slugs) { s.scare = Math.max(0, (s.scare || 0) - dt); if (s.osc) { const a0 = s.a; s.ph += dt * (s.scare > 0 ? 2.4 : 0.8); s.a = Math.sin(s.ph) * 0.26; s.w = s.a >= a0 ? 1e-6 : -1e-6; } s.a += s.w * dt * (s.scare > 0 ? 3.2 : 1); const pl = PL[s.pl], d = tmpV.copy(s.e1).multiplyScalar(Math.cos(s.a)).addScaledVector(s.e2, Math.sin(s.a)), z = tmpV2.copy(s.e1).multiplyScalar(-Math.sin(s.a)).addScaledVector(s.e2, Math.cos(s.a)).multiplyScalar(Math.sign(s.w));
    surf(s.pl, d, 0, s.p); s.g.position.copy(s.p); tmpM.makeBasis(tmpV3.copy(d).cross(z), d, z); s.g.quaternion.setFromRotationMatrix(tmpM); const k = 1 + Math.sin(G.t * (s.scare > 0 ? 24 : 5) + s.a * 9) * 0.12; s.g.scale.set(1.15 / k, 1.15 * k, 1.15 * k); }
  stepExtras(dt, play);
  for (const c of cells) if (!c.got) { c.m.userData.glow.visible = GRP[c.pl] === GRP[P.cur] && P.mode === 'walk'; c.m.rotateY(dt * 1.8); if (!c.pop) c.m.scale.setScalar(1 + Math.sin(G.t * 3 + c.h * 7) * 0.08); }
  for (const g of golds) if (!g.got) { g.m.rotateY(dt * 2.4); if ((P.cur === g.pl || P.mode !== 'walk') && Math.random() < dt * 5) pAdd.spawn(g.p.x + (Math.random() - 0.5) * 0.9, g.p.y + (Math.random() - 0.5) * 0.9, g.p.z + (Math.random() - 0.5) * 0.9, 0, 0, 0, 0.5, 0.12, 0.0, 6, 5, 2, 1, 0, 0); }
  for (const q of shields) if (!q.got) { q.m.rotation.y += dt * 1.5; q.m.scale.setScalar(1 + 0.08 * Math.sin(G.t * 4)); }
  aura.visible = !!G.shield && play; if (aura.visible) { aura.position.copy(P.p).addScaledVector(P.up, 0.38); aura.scale.setScalar(1 + 0.05 * Math.sin(G.t * 6)); aura.rotation.y += dt; }
  for (const q of padM) if (q.on) { const far = Math.min(1, Math.max(0.22, (q.g.position.distanceTo(P.p) - 1.5) / 9)); q.beam.material.opacity = (0.16 + 0.08 * Math.sin(G.t * 5)) * far; q.ring.material.color.set(0x20ff70).multiplyScalar(1.4 + 2.6 * far);      // a beacon from afar, but dimmed once she stands in it, so she is not lost in the glare
    q.ring.scale.setScalar(1 + 0.05 * Math.sin(G.t * 7)); }
  for (const m of markers) m.m.scale.setScalar(1 + 0.1 * Math.sin(G.t * 4));
  if (PL[5].lavaMat) { PL[5].lavaMat.uniforms.uTime.value = G.t; PL[5].glowMat.opacity = 0.35 + 0.3 * Math.sin(G.t * 5); const near = P.cur === 5 || P.mode === 'jet';
    for (const l of lavas) { for (const f of l.flames) { const u = f.userData, k = 0.55 + 0.45 * Math.sin(G.t * u.w + u.ph) * Math.sin(G.t * u.w * 0.37 + u.ph * 2); f.scale.set(0.8 + k * 0.6, u.h * Math.max(0.15, k + 0.35), 0.8 + k * 0.6); f.rotation.z = Math.sin(G.t * 3 + u.ph) * 0.18; }
      if (!near) continue; const c = l.m.position, d = l.dir;
      if (Math.random() < dt * 7) { tmpV.copy(perp(d)).applyAxisAngle(d, Math.random() * 6.28).multiplyScalar(Math.random() * 1.4); pAdd.spawn(c.x + tmpV.x, c.y + tmpV.y, c.z + tmpV.z, d.x * (1.5 + Math.random() * 2) + tmpV.x * 0.3, d.y * (1.5 + Math.random() * 2) + tmpV.y * 0.3, d.z * (1.5 + Math.random() * 2) + tmpV.z * 0.3, 0.9 + Math.random() * 0.7, 0.13, 0.02, 4, 1.5, 0.25, 1, 0, 0.6); }      // sparks drifting up
      l.t -= dt; if (l.t <= 0) { l.t = 1.6 + Math.random() * 2.6; tmpV3.copy(perp(d)).applyAxisAngle(d, Math.random() * 6.28).multiplyScalar(Math.random() * 1.1).add(c);      // and now and then it spits
        for (let k = 0; k < 14; k++) { tmpV.copy(perp(d)).applyAxisAngle(d, Math.random() * 6.28).multiplyScalar(0.6 + Math.random() * 1.6).addScaledVector(d, 3 + Math.random() * 4); pAdd.spawn(tmpV3.x, tmpV3.y, tmpV3.z, tmpV.x, tmpV.y, tmpV.z, 0.6 + Math.random() * 0.5, 0.3, 0.05, 4, 1.5, 0.25, 1, 0, 1.4); }
        if (audio.on && P.cur === 5 && c.distanceTo(P.p) < 9) audio.burst(160 + Math.random() * 80, 1, 0.22, 0.12, 'lowpass'); } } }
  { let k = 0; const sp = G.t * 2.2; let n = 0; for (const b of bones) { const i = k++; if (b.got || b.p.distanceToSquared(camera.position) > 14400) continue; dummy.scale.setScalar(b.jet ? 2.2 : 1.25); dummy.position.copy(b.p); orient(b.n, sp + i * 0.7, dummy.quaternion); dummy.updateMatrix(); boneMesh.setMatrixAt(n++, dummy.matrix); } boneMesh.count = n; boneMesh.instanceMatrix.needsUpdate = true; dummy.scale.setScalar(1); }
  if (P.mode === 'jet' || P.mode === 'fly' || G.t < 0.1) { let k = 0; TUN.m.quaternion.copy(TUN.q).multiply(tmpQ.setFromAxisAngle(ZA, G.t * 0.05)); for (const o of rocks) { o.a += o.w * dt; if (o.mv) o.p.copy(o.p0).addScaledVector(o.mv.ax, Math.sin(G.t * o.mv.w + o.mv.ph) * o.mv.amp); dummy.position.copy(o.p); dummy.quaternion.setFromAxisAngle(o.ax, o.a); dummy.scale.setScalar(o.s); dummy.updateMatrix(); rocks.meshes[o.g].setMatrixAt(o.k, dummy.matrix); } for (const m of rocks.meshes) { m.instanceMatrix.needsUpdate = true; m.castShadow = P.mode === 'jet'; } dummy.scale.setScalar(1); }   // their shadows matter only while she flies among them
  earth.rotation.y += dt * 0.03; giant.rotateY(dt * 0.035); stepPretty(dt, G.mode === 'play');
  // ---- Łatka herself
  const up = P.up, z = tmpV.copy(P.h); if (P.mode === 'walk') z.addScaledVector(up, -z.dot(up)).normalize(); const yy = camY.copy(up); if (P.mode === 'fly') { yy.addScaledVector(z, -up.dot(z)); if (yy.lengthSq() < 0.04) yy.copy(camUp).addScaledVector(z, -camUp.dot(z)); if (yy.lengthSq() < 1e-4) yy.copy(perp(z)); yy.normalize(); }      // flying straight down at a planet, 'up' is whatever it was a moment ago
  if (!win) { tmpM.makeBasis(tmpV3.copy(yy).cross(z), yy, z); dog.root.quaternion.setFromRotationMatrix(tmpM); if (P.spin) dog.root.quaternion.multiply(tmpQ.setFromAxisAngle(XA, P.spin)); if (P.mode === 'jet') dog.root.quaternion.multiply(tmpQ.setFromAxisAngle(ZA, clamp(-input.x * 0.5, -0.5, 0.5)));
    dog.root.position.copy(P.p); dog.root.visible = !(play && G.inv > 0 && Math.floor(G.t * 14) % 2 === 0);
    const vr = P.v.dot(up), vt = Math.sqrt(Math.max(0, P.v.lengthSq() - vr * vr));
    if (P.mode === 'walk' || (P.fly && P.fly.pre > 0)) dog.animate(dt, { speed: title ? 0 : vt, grounded: P.ground || P.mode === 'fly', vy: vr, happy: title ? 0.8 : 0.4, pant: true, sit: title ? 1 : 0, lookY: clamp(-input.x * 0.5, -0.6, 0.6) }); else dog.animate(dt, { speed: 0, grounded: false, vy: P.mode === 'jet' ? (input.thrust ? 3 : 0.5) : 4, happy: 0.9, pant: true, wind: 0.7, lookY: clamp(-input.x * 0.5, -0.6, 0.6) }); }
  if (!win) catHelp(dt, play);
  // ---- the end
  if (win) { const CI = 3.6, hold = !RK.land && G.endT + dt >= 7.6 + 4.6 && (G.cabT || 0) < CI; if (hold) G.cabT = (G.cabT || 0) + dt; else G.endT += dt; inCab = hold; const e = G.endT, U = rocket.userData, home = U.home, T0 = 7.6, TS = T0 + 4.6, TL = TS + 3.6, was = e - dt, at = (t) => was < t && e >= t, fl = U.flame;
    // part one, on Mila's planet: the door opens, the steps come down, in they go, it all shuts, and off
    if (hold) { const c = G.cabT, up = 160;      // on the way: a look inside the cabin, between leaving Mila's planet and coming down at home
      U.inside.visible = true; rocket.position.copy(home).addScaledVector(ROCKET, up).addScaledVector(perp(ROCKET), Math.sin(G.t * 47) * 0.01); fl.visible = false; board(dog, 3, dt, 3); board(cat, 3, dt, 3); for (const a of [dog, cat]) a.root.position.addScaledVector(ROCKET, up);
      fadeEl.style.opacity = Math.max(1 - clamp(c / 0.6, 0, 1), clamp((c - (CI - 0.6)) / 0.55, 0, 1)); if (audio.on && Math.random() < dt * 5) audio.rumble(0.25); if (c >= CI) { dog.root.visible = cat.root.visible = false; U.inside.visible = false; }
    } else if (e < TS) {
      for (const a of [dog, cat]) if (!a.from) { const lp = rocket.worldToLocal(a.root.position.clone()); a.from = { ang: Math.atan2(lp.x, lp.z), rad: Math.max(1.5, Math.hypot(lp.x, lp.z)), seat: a === dog ? -0.4 : 0.4 }; a.face = null; }
      setBoard(e < 5 ? clamp((e - 0.1) / 1.1, 0, 1) : 1 - clamp((e - 6.0) / 0.9, 0, 1), e < 4 ? clamp((e - 0.25) / 2.1, 0, 1) : 1 - clamp((e - 5.5) / 1.3, 0, 1));
      const ud = e < 2.4 ? clamp((e - 0.15) / 2.25, 0, 1) : e < 3.8 ? 1 + (e - 2.4) / 1.4 : Math.min(3, 2 + (e - 3.8) / 0.6), uc = e < 3.3 ? clamp((e - 0.5) / 2.8, 0, 1) : e < 4.7 ? 1 + (e - 3.3) / 1.4 : Math.min(3, 2 + (e - 4.7) / 0.6);
      if (e < 7) { board(dog, ud, dt, e < 2.4 ? 4 : 3); board(cat, uc, dt, e < 3.3 ? 2.5 : 3); } else dog.root.visible = cat.root.visible = false;
      if (audio.on) { if (at(0.1)) audio.creak(); if (e > 0.8 && e < 2 && Math.floor(e * 6) !== Math.floor(was * 6)) audio.tone(300 + Math.random() * 60, 0.05, 'square', 0.03); if (e > 2.4 && e < 4.7 && Math.floor(e * 5) !== Math.floor(was * 5)) audio.step(true); if (at(3.9)) audio.bark(); if (at(5.5)) audio.creak(); if (at(6.9)) audio.land(); if (at(T0 - 0.4)) audio.ignite(); }
      const lift = Math.max(0, e - T0), h = 2.2 * lift * lift * (1 + lift * 0.5), burn = e > T0 - 0.4; rocket.position.copy(home).addScaledVector(ROCKET, h).addScaledVector(perp(ROCKET), burn && lift < 0.01 ? Math.sin(e * 60) * 0.03 : 0);
      fl.visible = burn; fl.scale.set(0.8 + Math.random() * 0.5, 0.7 + Math.random() * 0.8 + Math.min(1.5, lift), 0.8 + Math.random() * 0.5); if (burn) { U.glow.material.color.setRGB(6, 2.6, 0.6); G.shake = Math.max(G.shake, e < T0 + 2.1 ? 0.25 : 0); }
      if (burn) for (let q = 0; q < 3; q++) { tmpV.copy(perp(ROCKET)).applyAxisAngle(ROCKET, Math.random() * 6.28).multiplyScalar(lift < 0.6 ? 5 + Math.random() * 6 : 1.5).addScaledVector(ROCKET, -5); pAdd.spawn(rocket.position.x, rocket.position.y, rocket.position.z, tmpV.x, tmpV.y, tmpV.z, 0.9, 0.5, 2.2, 5, 2.6, 0.8, 0.6, 0, 1); }
      if (audio.on && burn && e < T0 + 4.1 && Math.random() < dt * 9) audio.rumble(0.5);
      fadeEl.style.opacity = clamp((e - (TS - 0.9)) / 0.8, 0, 1);
    } else {
      // part two, at home: down she comes on the meadow, the door opens, and out they run to Staś
      if (!RK.land) { toEarth(true); camera.position.copy(rocketPt(4.2, 1.5, 10.5, tmpV)); camLook.copy(RK.o).y += 30; camUp.set(0, 1, 0); pAdd.n = 0; if (audio.on) audio.whoosh(); }
      fadeEl.style.opacity = 1 - clamp((e - TS) / 0.9, 0, 1); const s = clamp((e - TS) / (TL - TS), 0, 1), h = 46 * (1 - s) ** 2.2, down = e < TL, t = e - TL;
      rocket.position.copy(RK.o).y += h; fl.visible = down; fl.scale.set(0.8 + Math.random() * 0.5, 0.5 + Math.random() * 0.6 + (1 - s) * 1.2, 0.8 + Math.random() * 0.5); U.glow.material.color.setRGB(down ? 6 : 0.25, down ? 2.6 : 0.09, down ? 0.6 : 0.04);
      if (down) { G.shake = Math.max(G.shake, 0.12 + 0.2 * s); if (audio.on && Math.random() < dt * 8) audio.rumble(0.4); if (h < 9) for (let q = 0; q < 4; q++) { const a = Math.random() * 6.28, sp = 4 + Math.random() * 7; pAdd.spawn(RK.o.x + Math.cos(a) * 0.8, RK.o.y + 0.2, RK.o.z + Math.sin(a) * 0.8, Math.cos(a) * sp, 0.6 + Math.random() * 1.5, Math.sin(a) * sp, 0.9, 0.5, 2.4, 0.75, 0.68, 0.5, 0.5, 0, 1.6); } }
      if (at(TL)) { G.shake = 0.5; if (audio.on) audio.land(); }
      setBoard(clamp((t - 0.5) / 1.1, 0, 1), clamp((t - 0.8) / 2.0, 0, 1));
      const out = (t0) => (t < t0 ? 3 : t < t0 + 0.6 ? 3 - (t - t0) / 0.6 : t < t0 + 2 ? 2 - (t - t0 - 0.6) / 1.4 : Math.max(0, 1 - (t - t0 - 2) / 1.5)), ud = out(2.3), uc = out(3.1);
      const SU = stas.userData, SP = stas.getWorldPosition(tmpV4), kn = sm(4.3, 5.2, t), hug = sm(6.3, 6.9, t);
      if (t > 0.4) {
        if (t < 5.8) { board(dog, ud, dt, ud > 0 ? (ud < 1 ? 5 : 3) : 0); if (t > 4.2) { const yw = Math.atan2(dog.root.position.x - SP.x, dog.root.position.z - SP.z); let dy = yw - stas.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); stas.rotation.y += dy * Math.min(1, dt * 4); } }      // he turns to her and kneels
        else { if (!SU.d0) SU.d0 = dog.root.position.clone(); const L = clamp((t - 5.8) / 0.62, 0, 1), dir = tmpV.copy(SU.d0).sub(SP).setY(0).normalize(), hold = tmpV2.copy(SP).addScaledVector(dir, 0.34); hold.y += 0.6;      // and she runs and leaps into his arms
          dog.root.position.lerpVectors(SU.d0, hold, sm(0, 1, L)); dog.root.position.y += Math.sin(L * Math.PI) * 0.5 + (L >= 1 ? Math.sin(G.t * 12) * 0.012 : 0); const fz = tmpV3.copy(dir).negate(); tmpM.makeBasis(tmpV.copy(YA).cross(fz).normalize(), YA, fz); dog.root.quaternion.setFromRotationMatrix(tmpM).multiply(tmpQ.setFromAxisAngle(XA, -0.8 * sm(0.3, 1, L)));
          dog.root.scale.setScalar(dog.s0); dog.root.visible = true; dog.animate(dt, { speed: L < 1 ? 4 : 0, grounded: L >= 1, vy: L < 1 ? 2 : 0, happy: 1, pant: true, sit: 0 }); }
        if (t < 6.6) board(cat, uc, dt, uc > 0 ? 3 : 0);
        else { if (!SU.c0) SU.c0 = cat.root.position.clone(); const g = sm(6.6, 7.6, t), a = stas.rotation.y + 2.4 + (t - 6.6) * 1.5, px = cat.root.position.x, pz = cat.root.position.z, x = lerp(SU.c0.x, SP.x + Math.sin(a) * 0.5, g), z = lerp(SU.c0.z, SP.z + Math.cos(a) * 0.5, g);      // Mila winds herself round his legs
          cat.root.position.set(x, RK.o.y + meadowY(Math.hypot(x - RK.o.x, z - RK.o.z)), z); const mv = tmpV.set(x - px, 0, z - pz); if (mv.lengthSq() > 1e-8) { mv.normalize(); if (!cat.face) cat.face = mv.clone(); else cat.face.lerp(mv, Math.min(1, dt * 8)).normalize(); tmpM.makeBasis(tmpV2.copy(YA).cross(cat.face).normalize(), YA, tmpV3.copy(cat.face)); cat.root.quaternion.setFromRotationMatrix(tmpM); }
          cat.root.scale.setScalar(cat.s0); cat.animate(dt, { speed: 1.6, grounded: true, vy: 0, sit: 0, happy: 1 }); if (Math.random() < dt * 3) pAdd.spawn(x, cat.root.position.y + 0.9, z, (Math.random() - 0.5) * 0.4, 0.9, (Math.random() - 0.5) * 0.4, 1.1, 0.12, 0.02, 5, 1.2, 2.2, 0.9, 0, 0.3); }
      } else dog.root.visible = cat.root.visible = false;
      if (audio.on) { if (at(TL + 0.5)) audio.creak(); if (t > 2.9 && t < 5.1 && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) audio.step(true); if (at(TL + 5.7) || at(TL + 6.7) || at(TL + 8.6)) audio.bark(); if (at(TL + 6.45)) audio.yip(1.6); if (at(TL + 7.3) || at(TL + 9.2)) audio.meow(); if (at(TL + 6.6)) audio.fanfare(); }
      const A = SU.arms, wave = t > 1.2 && t < 4.3 ? 1 : 0; SU.body.position.y = -0.34 * kn; SU.body.rotation.x = 0.2 * kn; SU.legs.scale.y = 1 - 0.46 * kn;      // he waves, then kneels with his arms out, and holds her tight
      A.forEach((arm, k) => { const sx = k ? 1 : -1, wz = k ? lerp(0.18, 2.5 + Math.sin(G.t * 9) * 0.35, wave) : -0.18; arm.rotation.z += (lerp(wz, sx * lerp(0.55, 0.1, hug), kn) - arm.rotation.z) * Math.min(1, dt * 8); arm.rotation.x = -lerp(1.15, 1.5, hug) * kn; });
      SU.head.rotation.x = -0.25 * (1 - s) * 1.6 + 0.12 * sm(4.5, 5.5, t) + 0.3 * hug + (hug > 0.9 ? Math.sin(G.t * 5) * 0.05 : 0);
      if (t > 10.8 && $('end').classList.contains('hidden')) finish(true);
    } }
  else { dog.from = cat.from = null; }
  if (G.mode === 'over') { G.endT += dt; if (G.endT > 1.6 && $('end').classList.contains('hidden')) finish(false); }
  // ---- camera: always behind her, with her "up" as its own
  G.shake = Math.max(0, G.shake - dt * 1.6); const sh = G.shake * G.shake * 0.5, tall = camera.aspect < 1 ? 1 : 0;
  if (win && RK.land) { rocketPt(4.2 - sm(11, 22, G.endT) * 1.2, 1.5, 10.5 - sm(15.8, 19, G.endT) * 2.2, tmpV2); camUp.set(0, 1, 0); tmpV3.copy(rocket.position).add(tmpV.set(0.9, 2.3 - sm(17, 20, G.endT) * 0.9, sm(17, 20, G.endT) * 3));      // on the meadow: watching her come down, then the door and Staś
    const hk = sm(20.6, 22.6, G.endT); if (hk > 0) { const SP = stas.getWorldPosition(tmpV4), fx = Math.sin(stas.rotation.y), fz = Math.cos(stas.rotation.y); tmpV2.lerp(hugP.set(SP.x + fx * 1.5 + fz * 2.7, SP.y + 1.0, SP.z + fz * 1.5 - fx * 2.7), hk); tmpV3.lerp(hugP.set(SP.x + fx * 0.3, SP.y + 0.72, SP.z + fz * 0.3), hk); }      // and round to the side for the hug
    camera.position.lerp(tmpV2, Math.min(1, dt * 2)); camLook.lerp(tmpV3, Math.min(1, dt * 4)); }
  else if (win && inCab) { rocket.updateMatrixWorld(); const c = G.cabT; rocket.localToWorld(camera.position.set(0.1 - 0.03 * c, SILL + 0.68, 0.78 - 0.035 * c)); camUp.copy(ROCKET); rocket.localToWorld(camLook.set(0, SILL + 0.52, -0.7)); }      // two seconds in the cabin: the two of them in their seats, every screen alight, the planet dropping away in the portholes
  else if (win) { const e = G.endT, far = sm(6.8, 9.2, e); rocketPt(lerp(3.4 - e * 0.25, 5, far), lerp(1.9, 2.8, far), lerp(6 + tall * 3, 10 + tall * 4, far), tmpV2); camera.position.lerp(tmpV2, cabCut ? 1 : Math.min(1, dt * 1.6));      // by the door while they go aboard, then back for the launch
    camUp.lerp(ROCKET, Math.min(1, dt * 2)).normalize(); camLook.lerp(tmpV3.copy(rocket.position).addScaledVector(ROCKET, lerp(1.9, 3, far)), cabCut ? 1 : Math.min(1, dt * 3)); if (cabCut) { camUp.copy(ROCKET); cabCut = false; } }
  else if (title) { const a = G.t * 0.16, side = tmpV.copy(perp(P.up)).applyAxisAngle(P.up, a); camera.position.copy(P.p).addScaledVector(side, 4.6).addScaledVector(P.up, 1.7); camUp.copy(P.up); camLook.copy(P.p).addScaledVector(P.up, 0.9); }
  else if (P.fly) { const f = P.fly, n = f.pd.n, pre = f.pre > 0, e = pre ? 0 : Math.min(1, f.t / f.b.T);      // thrown from planet to planet: one unbroken move. The camera is held by where it sits relative to her (not by a spot in space it has to catch up with),
    // so however fast she goes she stays in the middle of the picture; only that relative place glides: behind her on the pad, behind her flight, and at the end round to where it will be once she lands
    if (pre) { const k = sm(0, 1, 1 - f.pre / 1.05); tmpV.copy(P.h).multiplyScalar(-4.6 - tall * 2).addScaledVector(n, 1.6 - 0.5 * k); tmpV2.copy(n).multiplyScalar(0.7 + 1.4 * k); camUp.lerp(n, Math.min(1, dt * 4)).normalize(); }
    else { const land = f.pd.to === 'jet' ? 0 : sm(0.62, 1, e); tmpV.copy(P.h).multiplyScalar(-6 - tall * 2).addScaledVector(yy, 1.9); tmpV2.copy(yy).multiplyScalar(0.5).addScaledVector(P.h, 1.2); tmpV3.copy(yy);
      if (land > 0) { const m = f.pd.m, hc = tmpV4.copy(P.p).sub(camera.position); hc.addScaledVector(m, -hc.dot(m)); if (hc.lengthSq() < 0.01) hc.copy(perp(m)); hc.normalize(); tmpV.multiplyScalar(1 - land).addScaledVector(hc, -(4.1 + tall * 2) * land).addScaledVector(m, (1.9 + tall * 0.7) * land); tmpV2.multiplyScalar(1 - land).addScaledVector(m, 0.7 * land).addScaledVector(hc, 2.4 * land); tmpV3.lerp(m, land); }
      camUp.lerp(tmpV3, Math.min(1, dt * 3)).normalize(); }
    camOff.lerp(tmpV, Math.min(1, dt * (pre ? 3.5 : 1.1 + 1.7 * sm(0, 0.35, e)))); { const l = camOff.length(); if (l < 4 && l > 1e-3) camOff.multiplyScalar(4 / l); } lookOff.lerp(tmpV2, Math.min(1, dt * 5)); camera.position.copy(P.p).add(camOff); camLook.copy(P.p).add(lookOff);      // swinging round behind her it keeps its distance, and takes its time just after the blast
    for (const j of [P.cur, f.pd.to]) if (PL[j]) { const d = tmpV.copy(camera.position).sub(PL[j].c), l = d.length(), lo = PL[j].R + 1.1; if (l < lo) camera.position.copy(PL[j].c).addScaledVector(d, lo / l); } }      // never under the ground
  else { const jet = P.mode === 'jet', fly = P.mode === 'fly', back = (jet ? 2.9 : fly ? 5 : 4.1) + tall * 2, hi = jet ? 0.9 : fly ? 1.7 : 1.9 + tall * 0.7;
    const alt = P.mode === 'walk' ? Math.max(0, P.p.distanceTo(PL[P.cur].c) - Math.max(P.gh || 0, PL[P.cur].R)) : 0;      // a high jump: the camera climbs and looks down, so the planet stays in the picture
    tmpV.copy(P.p).addScaledVector(P.h, -back - alt * 0.45).addScaledVector(yy, hi + alt * 0.55); camera.position.lerp(tmpV, Math.min(1, dt * (jet ? 9 : fly ? 5 : 7))); camUp.lerp(yy, Math.min(1, dt * (fly ? 2.5 : 5))).normalize();
    camLook.lerp(tmpV2.copy(P.p).addScaledVector(yy, (jet ? 0.45 : 0.7) - alt * 0.55).addScaledVector(P.h, jet ? 6 : 2.4), Math.min(1, dt * 10)); }
  if (!win && !title && P.mode !== 'jet' && obstacles[P.cur]) for (const o of obstacles[P.cur]) { if (!o.w) continue; if (!o.b) o.b = surf(P.cur, o.dir, 0); const v = tmpV3.copy(camera.position).sub(o.b), al = v.dot(o.dir); if (al < -0.5 || al > o.h + 0.3) continue; v.addScaledVector(o.dir, -al); const rad = o.w * (1 - 0.5 * Math.min(1, Math.max(0, al / o.h))) + 1.0, l = v.length(); if (l < rad) camera.position.addScaledVector(l > 1e-3 ? v.multiplyScalar(1 / l) : P.h, rad - l); }      // the camera slides round a tree, a spike or a pillar instead of sitting inside it
  camOff.copy(camera.position).sub(P.p); lookOff.copy(camLook).sub(P.p);
  { const pre = P.fly && P.fly.pre > 0, fv = inCab && win ? 84 : pre ? 64 - 5 * sm(0.15, 0.9, 1 - P.fly.pre / 1.05) : P.fly ? 64 + 9 * Math.sin(Math.PI * Math.min(1, P.fly.t / P.fly.b.T)) : 64 + (P.mode === 'jet' ? 9 * sm(0, 0.6, G.boost || 0) : 0); if (Math.abs(camera.fov - fv) > 0.05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * (inCab || camera.fov > 80 ? 60 : 5)); camera.updateProjectionMatrix(); } }
  camera.up.copy(camUp); camera.lookAt(camLook); if (sh > 0) { camera.position.x += (Math.random() - 0.5) * sh; camera.position.y += (Math.random() - 0.5) * sh; }
  skyG.position.copy(camera.position); lamp.position.copy(P.p).addScaledVector(P.up, 1.6).addScaledVector(P.h, 0.6); FX.flash = (FX.flash || 0) * Math.exp(-5 * dt);
  if (win && !RK.land && (G.endT < 7.1 || inCab)) { rocket.localToWorld(lamp.position.set(0, SILL + 0.72, -0.2)); lamp.color.setRGB(0.7, 0.92, 1.0); lamp.intensity = 3.4 + 0.5 * Math.sin(G.t * 9) * Math.sin(G.t * 3.1); lamp.distance = 4; }      // the glow of the screens on their coats
  else { lamp.color.setRGB(1, 0.94 + 0.06 * FX.flash, 0.85 + 0.5 * FX.flash); lamp.intensity = (PL[P.cur] && PL[P.cur].kind === 'ice' ? 5 : 14) + 60 * FX.flash; lamp.distance = 15; } sun.target.position.copy(win ? rocket.position : P.p); sun.position.copy(sun.target.position).addScaledVector(SUN, 70);
  stepFx(dt, play); pAdd.update(dt);
  if (medT > 0) { medT -= dt; if (medT <= 0) medEl.style.opacity = 0; }
  if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').style.opacity = 0; } if (pickT > 0) { pickT -= dt; if (pickT <= 0) $('pick').style.opacity = 0; }
  if (audio.on) { const c = audio.ctx.currentTime; const MO = win ? MOOD.home : P.mode === 'jet' ? MOOD.jet : MOOD[PL[P.cur].kind]; audio.music(Object.assign({ win: win ? 1 : 0, lost: G.mode === 'over' }, MO)); if (shown.rev !== MO.rev) { shown.rev = MO.rev; audio.setReverb(MO.rev); } audio.wind.g.gain.setTargetAtTime(P.mode === 'walk' ? 0.012 : 0.05, c, 0.3); }
  hud();
}
const ZA = V(0, 0, 1);

let last = 0, fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  if (document.hidden) return;
  if (G.freeze) { draw(); return; }                        // testing: hold the picture still (__space.G.freeze)
  step(dt); draw();
  fpsAcc += dt; fpsN++; if (fpsAcc > 2.5) { if (fpsAcc / fpsN > 0.03 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio * 0.85); resize(); } fpsAcc = 0; fpsN = 0; }
}
async function boot() {
  document.body.classList.add('sled', 'space'); if (isTouch) document.body.classList.add('touch');
  await new Promise((r) => setTimeout(r, 30));
  fogUniforms.uFogDensity.value = 0;
  tex = createTextures();
  buildSky(); buildPlanets(); buildEarth();
  dog = buildDog(tex, {}); cat = buildCat({ scale: 1.15 }); if (HQ) { addFur(dog.root, DOG_FUR); addFur(cat.root, CAT_FUR); } dressAnimals(); dog.s0 = dog.root.scale.x; cat.s0 = cat.root.scale.x;
  pAdd = new Particles(1400, true); scene.add(pAdd.mesh); buildFx(); buildExtras();
  aura = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.3, 2.2), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); aura.add(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.02, 6, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3, 4.5) }))); aura.visible = false; scene.add(aura);
  fuelEl = document.createElement('div'); fuelEl.style.cssText = 'position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(44vw,300px);height:14px;border-radius:8px;border:2px solid rgba(255,255,255,.8);background:rgba(0,0,0,.45);overflow:hidden;opacity:0;transition:opacity .3s;pointer-events:none;z-index:6'; fuelEl.innerHTML = '<i style="display:block;height:100%;width:100%"></i>'; document.body.appendChild(fuelEl);
  $('rCat').textContent = '🚀'; $('rCat').style.left = '100%';
  reset(); G.mode = 'title'; applyLang();
  $('start').addEventListener('click', startGame);
  $('lang').addEventListener('click', () => { lang = lang === 'pl' ? 'en' : 'pl'; applyLang(); });
  $('again').addEventListener('click', () => { const bt = G.bot; toTitle(); G.bot = bt; startGame(); });
  $('menu').addEventListener('click', toTitle);
  step(0.016); renderer.compile(scene, camera); draw();
  window.__space = { draw, skipPlanet, CHUTES, chuteAt, get MC() { return MC; }, get stas() { return stas; }, cat: () => cat, finish, SW, GEY, SHR, LAND, perp, COM, rings, crystals, rockHit, bark, FX, G, P, PL, golds, shields, TUN, CATH, setBoard, hgt, relief, RF, PADS, cells, bones, slugs, rocks, lavas, padM, input, audio, step, startGame, reset, toTitle, jump, launch, arrive, setPad, renderer, scene, camera, surf, J0, J1, jetPath, rocket,
    sim: (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); draw(); return { mode: G.mode, pm: P.mode, cur: P.cur, lives: G.lives, bones: G.bones, cells: cells.filter((c) => c.got).length, time: +G.time.toFixed(0) }; } };
  $('title').classList.remove('hidden'); $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 1100);
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

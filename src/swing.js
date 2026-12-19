// Level 11 – "Smycz nad bagnem": Staś waits in the tree house on the far side of the swamp, and the only way there is
// through the air. The leash is a rope: in mid-air Space throws it at the nearest branch ahead, Łatka swings on it as a
// pendulum (left/right pump the swing, up/down shorten and lengthen the leash) and letting go flings her onward.
// Dry grey branches crack after a moment, lily pads sink, toadstools bounce, brambles sting; falling into the swamp
// puts her back on the last island with a lantern.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createTextures, sm, lerp, clamp, rng, fbm } from './textures.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR } from './fur.js';
import { Particles, fogUniforms, beamMaterial } from './fx.js';
import { record } from './records.js';
import { makeUniforms, patchMat, waterMat, daySky, plantTrees, leafBlob, chunk } from './real.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeShell, hexC, mixC, mulC, prim, ball, part, buildKid } from './shell.js';

const TXT = {
  pl: {
    over: 'Poziom 11', title: 'Smycz nad bagnem', start: 'Hop!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Staś czeka w domku na drzewie po drugiej stronie bagna. Ścieżki nie ma — jest tylko smycz! Zaczep ją o gałąź, rozhuśtaj się i puść w najwyższym punkcie.',
    keys: 'Strzałki / AD — bieg i bujanie · ↑ — skok · Spacja (przytrzymaj) — smycz na gałąź, puść: lot · na smyczy ↑ ↓ — krótsza / dłuższa · M — muzyka',
    keys_t: 'Lewy kciuk — bieg i bujanie, w górę: skok (na smyczy góra/dół: długość) · Łapka (przytrzymaj) — smycz na gałąź, puść: lot',
    count: (n, m, f, g, gm) => `Kości: ${n}/${m} · ⭐ ${g}/${gm} · chlupnięcia: ${f}`,
    h_start: 'Biegnij w prawo i skocz strzałką ↑. Potem przytrzymaj Spację — smycz złapie świecącą gałąź.', h_start_t: 'Biegnij w prawo i skocz (kciuk w górę). Potem przytrzymaj łapkę — smycz złapie świecącą gałąź.',
    h_grab: 'Teraz przytrzymaj Spację — smycz poleci do świecącej gałęzi.', h_grab_t: 'Teraz przytrzymaj łapkę — smycz poleci do świecącej gałęzi.',
    h_swing: 'Bujaj się strzałkami w lewo i prawo. Puść, gdy lecisz do przodu i w górę!', h_swing_t: 'Bujaj się kciukiem w lewo i prawo. Puść, gdy lecisz do przodu i w górę!',
    h_chain: 'W locie złap następną gałąź — przytrzymaj znowu.', h_reel: '↑ skraca smycz (wyżej i szybciej), ↓ wydłuża (niżej).',
    h_dry: 'Szara, sucha gałąź pęknie po chwili. Nie wiś na niej długo!', h_pad: 'Liść lilii tonie pod łapami — nie stój, skacz dalej!', h_shroom: 'Muchomor sprężynuje! Wskocz na kapelusz.',
    h_thorn: 'Jeżyny kłują. Przeleć nad nimi albo pod nimi.', h_cp: 'Latarenka zapalona — po chlupnięciu wrócisz tutaj.', h_miss: 'Za daleko od gałęzi. Smycz sięga tylko do tej, która świeci.',
    h_vine: 'Liana się buja — złap ją, gdy jest blisko.', combo: (n) => `Seria ×${n}!`, splash: 'Chlup!', ouch: 'Auć, kolce!', crack: 'Trach!', boing: 'Boing!', bone: (n) => `Kość! ${n}`, cp: 'Latarenka!',
    h_fork: 'Rozwidlenie! Górą: wysokie gałęzie i złote kości (trudniej). Dołem: lilie, żółwie i kłoda (łatwiej).', h_turtle: 'Żółw co chwilę się zanurza — bąbelki ostrzegają. Nie stój na nim długo!', h_log: 'Kłoda dryfuje. Poczekaj, aż podpłynie, i wskocz.',
    h_wind: 'Podmuchy wiatru spychają do tyłu. Ruszaj, gdy wiatr cichnie!', h_cat: 'Ugięta gałąź to katapulta — wbiegnij na jej koniec!', h_web: 'Pajęczyna sprężynuje jak trampolina.', h_fall: 'Wodospad zbija w dół. Przehuśtaj się przez niego na smyczy — nie puszczaj w strudze!',
    h_easy: 'Tryb łatwy: smycz sama łapie gałąź po skoku, kropki pokazują lot. Spacja — puść smycz.', h_easy_t: 'Tryb łatwy: smycz sama łapie gałąź po skoku, kropki pokazują lot. Łapka — puść smycz.',
    easyOn: 'Tryb łatwy włączony', easyOff: 'Tryb łatwy wyłączony', gold: (n, m) => `Złota kość! ${n}/${m}`, whee: 'Wiuuu!', medalDry: ' 🏅 Medal „Sucha łapa” — ani jednego chlupnięcia!', medalGold: ' 🏅 Medal za wszystkie złote kości!',
    h_croc: 'Ta kłoda ma oczy! Krokodyl po chwili kłapnie paszczą — nie stój na nim!', croc: 'Kłap! Krokodyl!', h_lift: 'Gałąź-winda podciąga w górę, dopóki na niej wisisz.', h_sway: 'Gałęzie kołyszą się na wietrze — celuj, gdy są blisko.',
    h_sky: 'Seria ×6! Nad koronami zapaliły się złote gałęzie — tajna trasa górą!', h_storm: 'Burza! Wyspy są śliskie od deszczu — hamuj wcześniej. Błyskawice pokazują gałęzie.',
    zoneK: 'Bagno', zones: ['Pierwsze huśtanie', 'Lilie i muchomory', 'Suche gałęzie', 'Jeżynowy gąszcz', 'Przelot w burzy', 'Rozbujane liany', 'Rozwidlenie', 'Wiatr i wodospad', 'Ostatnia prosta'],
    winT: 'Na drugim brzegu!', winX: (t, n, m, f, c, s, g, gm, md) => `Łatka wylądowała na tarasie domku, a Staś już ją ściska. Czas ${t}, kości ${n}/${m}, złote ${g}/${gm}, chlupnięcia: ${f}, najdłuższa seria: ${c}. ${s}${md}`,
  },
  en: {
    over: 'Level 11', title: 'Leash over the swamp', start: 'Hop!', again: 'Again', menu: 'Menu',
    story: 'Staś is waiting in the tree house on the far side of the swamp. There is no path — only the leash! Hook it on a branch, swing, and let go at the top.',
    keys: 'Arrows / AD — run and swing · ↑ — jump · Space (hold) — leash on a branch, release: fly · on the leash ↑ ↓ — shorter / longer · M — music',
    keys_t: 'Left thumb — run and swing, up: jump (on the leash up/down: length) · Paw (hold) — leash on a branch, release: fly',
    count: (n, m, f, g, gm) => `Bones: ${n}/${m} · ⭐ ${g}/${gm} · splashes: ${f}`,
    h_start: 'Run right and jump with ↑. Then hold Space — the leash grabs the glowing branch.', h_start_t: 'Run right and jump (thumb up). Then hold the paw — the leash grabs the glowing branch.',
    h_grab: 'Now hold Space — the leash flies to the glowing branch.', h_grab_t: 'Now hold the paw — the leash flies to the glowing branch.',
    h_swing: 'Swing with the left and right arrows. Let go while flying forwards and up!', h_swing_t: 'Swing with your thumb left and right. Let go while flying forwards and up!',
    h_chain: 'In flight, grab the next branch — hold again.', h_reel: '↑ shortens the leash (higher and faster), ↓ lengthens it (lower).',
    h_dry: 'A grey dry branch cracks after a moment. Do not hang on it for long!', h_pad: 'A lily pad sinks under her paws — do not stand, keep jumping!', h_shroom: 'The toadstool is springy! Jump on the cap.',
    h_thorn: 'Brambles sting. Fly over them or under them.', h_cp: 'Lantern lit — after a splash you come back here.', h_miss: 'Too far from a branch. The leash only reaches the one that glows.',
    h_vine: 'The liana sways — catch it when it is near.', combo: (n) => `Chain ×${n}!`, splash: 'Splash!', ouch: 'Ouch, thorns!', crack: 'Crack!', boing: 'Boing!', bone: (n) => `Bone! ${n}`, cp: 'Lantern!',
    h_fork: 'A fork! Up high: tall branches and golden bones (harder). Down low: lilies, turtles and a log (easier).', h_turtle: 'The turtle dives every now and then — bubbles warn you. Do not stand on it for long!', h_log: 'The log drifts. Wait until it comes close, then hop on.',
    h_wind: 'Gusts of wind push you back. Go when the wind drops!', h_cat: 'The bent branch is a catapult — run onto its tip!', h_web: 'The cobweb is springy like a trampoline.', h_fall: 'The waterfall knocks you down. Swing through it on the leash — do not let go in the stream!',
    h_easy: 'Easy mode: the leash grabs a branch by itself after a jump, dots show the flight. Space — let go.', h_easy_t: 'Easy mode: the leash grabs a branch by itself after a jump, dots show the flight. Paw — let go.',
    easyOn: 'Easy mode on', easyOff: 'Easy mode off', gold: (n, m) => `Golden bone! ${n}/${m}`, whee: 'Wheee!', medalDry: ' 🏅 "Dry paw" medal — not a single splash!', medalGold: ' 🏅 Medal for all the golden bones!',
    h_croc: 'That log has eyes! The crocodile snaps its jaws after a moment — do not stand on it!', croc: 'Snap! A crocodile!', h_lift: 'The lift branch hauls you up for as long as you hang on it.', h_sway: 'The branches sway in the wind — aim when they are near.',
    h_sky: 'Chain ×6! Golden branches have lit up above the crowns — a secret way up high!', h_storm: 'A storm! The islands are slippery with rain — brake early. Lightning shows the branches.',
    zoneK: 'Swamp', zones: ['First swings', 'Lilies and toadstools', 'Dry branches', 'Bramble thicket', 'Flight through the storm', 'Swaying lianas', 'The fork', 'Wind and waterfall', 'The home stretch'],
    winT: 'On the far side!', winX: (t, n, m, f, c, s, g, gm, md) => `Łatka landed on the tree-house deck and Staś is already hugging her. Time ${t}, bones ${n}/${m}, golden ${g}/${gm}, splashes: ${f}, longest chain: ${c}. ${s}${md}`,
  },
};
const HUD = ['nTop', 'nAlert'];
let held = false, easy = false, typed = ''; try { easy = localStorage.getItem('latka_easy11') === '1'; } catch (e) { /* private mode */ }
function setEasy(v) { easy = v; try { localStorage.setItem('latka_easy11', v ? '1' : '0'); } catch (e) { /* private mode */ } pick(T(v ? 'easyOn' : 'easyOff'), 2.5); if (v) hint(sh.isTouch ? 'h_easy_t' : 'h_easy', false); if (audio.on) audio.chime(v ? 3 : 0); hud(); }
const sh = makeShell({ cls: 'swing', TXT, hud: HUD, fov: 42, bloom: [0.42, 0.7, 1.1], exposure: 1.0, start: () => startGame(), reset: () => reset(), lang: () => hud(),
  key: (c) => { typed = (typed + (c.startsWith('Key') ? c[3].toLowerCase() : '?')).slice(-4); if (typed === 'easy') { typed = ''; setEasy(!easy); } },
  button: (n, d) => { if (n === 'jump') { if (easy) { if (d && !held) { if (P.rope >= 0) { release(); P.autoCd = 0.4; } else press(); } held = d; return; } if (d && !held) press(); if (!d && held) release(); held = d; } else if (n === 'bark' && d && sh.mode === 'play') { sh.audio.bark(); dog.bark(); } } });
const { $, scene, camera, renderer, audio, T, hint, pick, buzz } = sh;

// ------------------------------------------------------------------ the course
// islands [x0, x1, top, lantern]; the last one is the deck of the tree house
const S = 138;                                                 // the fork, the wind and the waterfall were let in before the home stretch
const PLAT = [[-6, 9, 1, 1], [22, 29, 1, 0], [50, 57, 1.2, 1], [71.6, 75.2, 0.9, 0], [90, 97, 1.5, 1], [132, 140, 1.2, 1], [172, 180, 1, 1], [197.5, 202, 0.9, 0], [239, 246, 1.2, 1], [278, 285, 1.2, 1],
  [302, 307, 0.9, 0], [323, 327, 0.9, 0], [342, 352, 1.2, 1], [372, 378, 1.2, 0], [416, 423, 1.2, 1], [322.5 + S, 327.4 + S, 0.9, 0], [338 + S, 349 + S, 7, 0]];
const PADS = [62.3, 67.6, 100.5, 185, 189, 257, 291, 337.5, 312.5 + S];
// things that move on the water [x, kind, reach]: 1 a drifting log, 2 a turtle that dives, 3 a crocodile that looks like a log
const MOVERS = [[296.8, 2], [314.5, 1, 3.6], [332.3, 2], [121.5, 3], [267.5, 3]];
const SHROOM = [[74.4, 0.9], [201.2, 0.9], [326.4 + S, 0.9]];
// branches [x, y, kind, high]: 0 a sound branch, 1 a dry one that cracks, 2 a liana that sways, 3 a branch tossed by the wind, 4 a lift that hauls her up;
// high: 1 the upper way of the fork, 2 the hidden way over the crowns, lit only for a chain of six
const ANCH = [[15.5, 8.5, 0], [36, 9, 0], [44, 9, 0], [79.5, 11, 0], [86.5, 9.5, 0], [104, 9, 1], [111.5, 9.5, 0], [119, 9, 1], [126.5, 9.5, 0], [144.5, 10.5, 0], [157, 12, 0], [168, 10, 0],
  [183.5, 9.5, 0], [192, 9.5, 1], [207, 11.5, 0], [215.5, 11, 0], [223.5, 10.5, 1], [231.5, 10, 0],
  [252, 10.5, 2], [262.5, 10.5, 2], [272, 11, 2],
  [290, 10.5, 0, 1], [298.5, 12.5, 0, 1], [307, 13, 1, 1], [315, 13, 0, 1], [323.5, 13, 1, 1], [332, 12.5, 0, 1], [339.5, 11, 0, 1],
  [358.5, 10, 3], [366, 10, 3], [397, 10.6, 4], [403, 11, 0], [410.5, 10.5, 0],
  [349, 15.5, 0, 2], [357.5, 16, 0, 2], [366, 16.2, 0, 2], [374.5, 16, 0, 2], [383, 15.5, 0, 2], [391, 15, 0, 2],
  [291 + S, 10, 0], [299 + S, 10, 1], [308 + S, 11.5, 2], [316.5 + S, 10.5, 1], [331.5 + S, 13.5, 0]];
// brambles [x, from, to]
const THORN = [[152.5, 0, 3.8], [161, 7, 15], [219.5, 0, 3], [303.5 + S, 0, 3]];
const GOLD = [[152.5, 5.6], [161, 4.5], [303, 7.2], [319.5, 7.4], [336, 6.8], [362, 5.2], [392.6, 10.4], [406, 6.5], [353.5, 10.6], [370.2, 10.9], [387, 10.2]];
const ZONES = [0, 58, 98, 141, 181, 247, 286, 351, 286 + S], END = 343 + S, VTOP = 17.5, WIND = [354, 371], CAT_I = 13, CATX = 377.3, WEB = { x: 387, y: 5, hw: 2.3 }, FALLX = 406;
const WATER = 0, GRAV = 24, RUN = 6.6, JUMP = 9.6, REACH = 10.5;
const bonesAt = [];
{ for (const [ax, ay] of ANCH) for (const a of [0, 0.6]) bonesAt.push([ax + Math.sin(a) * 6.3, Math.max(1.6, ay - Math.cos(a) * 6.3)]);
  for (const [x0, x1, y, , ] of PLAT.slice(1, -1)) bonesAt.push([(x0 + x1) / 2, y + 0.7]);
  for (const [x, y] of SHROOM) bonesAt.push([x, y + 3.6]); for (const x of PADS) bonesAt.push([x, 1.6]); for (const [x] of MOVERS) bonesAt.push([x, 1.7]); bonesAt.push([WEB.x, WEB.y + 2.5], [382, 6.4]);
  for (let i = bonesAt.length - 1; i >= 0; i--) if (THORN.some(([tx, a, b]) => Math.abs(bonesAt[i][0] - tx) < 1.6 && bonesAt[i][1] > a - 1 && bonesAt[i][1] < b + 1)) bonesAt.splice(i, 1); }

// ------------------------------------------------------------------ state
const G0 = () => ({ t: 0, time: 0, bones: 0, gold: 0, falls: 0, endT: 0, zone: -1, combo: 0, best: 0, catK: 0, webK: 0, wetT: 0, gust: 0, storm: 0, flash: 0, boltT: 2, stormWas: false, skimT: 0, mkX: 16, mkT: 9, mkFrom: 16 }), G = G0();
const P = { x: 0, y: 1, vx: 0, vy: 0, on: 0, pad: -1, rope: -1, L: 0, face: 1, cp: 0, stun: 0, sink: 0, ropeK: 0, air: 0, last: -1, lastT: 0, hung: 0, want: 0 };
const anch = ANCH.map(([x, y, k, hi], i) => ({ x, y, x0: x, len: VTOP - y, dry: k === 1, vine: k === 2, sway: k === 3, lift: k === 4, sky: hi === 2, y0: y, up: 0, hi: !!hi, shake: 0, ph: i * 1.7, t: 0, dead: 0, g: null })), pads = [...PADS.map((x) => ({ x, s: 0, m: null, kind: 0, hw: 1.0, top: 0.36, my: 0.3 })), ...MOVERS.map(([x, kind, amp = 0], i) => ({ x, x0: x, s: 0, m: null, kind, amp, hw: kind === 1 || kind === 3 ? 1.75 : 1.1, top: kind === 1 || kind === 3 ? 0.5 : 0.42, t: 0, snap: 0, my: 0, v: 0, ph: i * 2.1 }))], golds = GOLD.map(([x, y]) => ({ x, y, got: false })), shrooms = SHROOM.map(([x, y]) => ({ x, y: y + 0.75, k: 0, m: null })), bones = bonesAt.map(([x, y]) => ({ x, y, got: false }));
const uRefl = { value: null }, uReflM = { value: new THREE.Matrix4() }, uReflK = { value: 0 }, uRing = { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, -99, 0)) }, reflClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02)], noClip = [], noRefl = [];
let reflRT = null, reflCam = null, ringI = 0, reflN = 0;
function renderRefl() {                                         // the wood upside down, for the water to show
  if (!reflRT || (reflN++ & 1)) return; camera.updateMatrixWorld();   // every other frame is plenty: the picture and its matrix stay a pair
  camera.getWorldDirection(V); reflCam.position.set(camera.position.x, -camera.position.y, camera.position.z); reflCam.up.set(0, 1, 0);
  reflCam.lookAt(reflCam.position.x + V.x, reflCam.position.y - V.y, reflCam.position.z + V.z); reflCam.projectionMatrix.copy(camera.projectionMatrix); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  const vis = noRefl.map((o) => o.visible); for (const o of noRefl) o.visible = false; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = reflClip;
  renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, reflCam); renderer.setRenderTarget(null); renderer.clippingPlanes = noClip; renderer.shadowMap.autoUpdate = au; noRefl.forEach((o, i) => { o.visible = vis[i]; });
}
const uSwell = { value: [0, 1, 2, 3, 4, 5, 6].map(() => new THREE.Vector4(0, 0, -99, 0)) }, SWELL = `float swell(vec2 p) { float h = 0.0; for (int i = 0; i < 7; i++) { float a = uTime - uSwell[i].z; if (a < 0.0 || a > 7.0) continue; float d = length(p - uSwell[i].xy), q = d - a * 4.4;
        h += uSwell[i].w * exp(-a * 0.45) / (1.0 + d * 0.13) * smoothstep(0.0, 0.1, a) * (exp(-q * q * 0.3) * cos(q * 3.3) - 0.7 * exp(-d * d * 1.1) * exp(-a * 2.4)); } return h; }`; let swellM = null, swellI = 0;
const stormU = { value: new THREE.Vector2() }, uDog = { value: new THREE.Vector3(0, 0, 0) };
let lampL, rain, rainP, bolt, parrots = [], monkey, bflies = [], glowM, lampions = [], torch, torchBeam, skyP, goldMesh, dots, catG, webG, fallTex, frogs = [], flies = [], flyB, flyW, herons = [], fish, lens, dogMats = [], todShown = -1, taps = 0, tapT = 0, RU, tex, dog, outer, inner, blob, leash, ring, boneMesh, pFx, pGlow, stas, sun, hemi, lamps = [], rings = [], target = -1;
const skyU = { value: 0 }, SEG = 16, lp = new Float32Array((SEG + 1) * 2), C1 = new THREE.Color(), C2 = new THREE.Color(), ONE = new THREE.Vector3(1, 1, 1), E3 = new THREE.Euler();
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), look = new THREE.Vector3(), SUN = new THREE.Vector3(-0.35, 0.62, 0.45).normalize();

// ------------------------------------------------------------------ scenery
const bark = hexC(0x4a3626), barkD = hexC(0x2a1e16), moss = hexC(0x4f6a2a), dry = hexC(0x9a9488);
const limb = (x0, y0, z0, x1, y1, z1, r0, r1, col, seg = 7) => { const d = V.set(x1 - x0, y1 - y0, z1 - z0), len = d.length(), g = new THREE.CylinderGeometry(r1, r0, len, seg, 3).translate(0, len / 2, 0); Q.setFromUnitVectors(UP, d.normalize()); g.applyQuaternion(Q).translate(x0, y0, z0); return prim(g, col); };
const barkCol = (x, y, z) => mulC(mixC(mixC(barkD, bark, clamp(0.5 + 0.5 * Math.sin(x * 9 + z * 7 + y * 0.8), 0, 1)), moss, sm(0.45, 0.8, fbm(x * 0.6 + z, y * 0.25, 2, 4)) * 0.7), 0.8 + 0.4 * fbm(x * 3, y * 1.5 + z * 3, 2, 8));
const dryCol = (x, y, z) => mulC(dry, 0.75 + 0.4 * fbm(x * 4 + z * 3, y * 4, 2, 5));
function buildWorld() {
  const R = rng(11), woodM = patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), RU, { grain: 0.7, gs: 2 });
  // water
  // the swamp: dark peaty water that mirrors the wood (a second, mirrored render where the machine can afford it), slow
  // ripples, rafts of duckweed that do not shine, a paler shallow rim round the islands
  const wm = waterMat(RU, { color: 0x1c2a14, flow: 0.22, scale: 1.3, strength: 0.11 }), wbase = wm.onBeforeCompile; wm.roughness = 0.07; wm.metalness = 0; wm.envMapIntensity = 0.5;
  const isles = PLAT.slice(0, -1).map(([x0, x1]) => new THREE.Vector3((x0 + x1) / 2, (x1 - x0) / 2 + 0.5, Math.min(3.2, ((x1 - x0) / 2 + 0.5) * 0.9)));
  wm.onBeforeCompile = (sd) => { wbase(sd); sd.uniforms.uRefl = uRefl; sd.uniforms.uReflM = uReflM; sd.uniforms.uReflK = uReflK; sd.uniforms.uIsle = { value: isles }; sd.uniforms.uRing = uRing; sd.uniforms.uDog = uDog; sd.uniforms.uSwell = uSwell;
    sd.vertexShader = sd.vertexShader.replace('#include <common>', `#include <common>\nuniform mat4 uReflM; uniform vec4 uSwell[7]; uniform float uTime; varying vec4 vRefl;\n${SWELL}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvRefl = uReflM * modelMatrix * vec4(position, 1.0);\n transformed.y += swell((modelMatrix * vec4(position, 1.0)).xz) * (1.0 - smoothstep(10.5, 13.0, abs(position.x))) * (1.0 - smoothstep(6.0, 8.0, abs(position.z)));');
    sd.fragmentShader = sd.fragmentShader.replace('uniform float uTime;', `uniform float uTime; uniform sampler2D uRefl; uniform float uReflK; uniform vec3 uIsle[${isles.length}]; uniform vec4 uRing[6]; uniform vec4 uSwell[7]; uniform vec3 uDog; varying vec4 vRefl; vec2 gN2; float gDuck, gShore;\n${SWELL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float sh = 9.0; for (int i = 0; i < ${isles.length}; i++) { vec2 q = (vWp.xz - vec2(uIsle[i].x, -0.4)) / uIsle[i].yz; sh = min(sh, (length(q) - 1.0) * min(uIsle[i].y, uIsle[i].z)); } gShore = 1.0 - smoothstep(0.0, 1.6, sh);
        float big = texture2D(uCloud, vWp.xz * 0.021 + vec2(0.3, 0.1)).r, mid = texture2D(uCloud, vWp.xz * 0.09 + uTime * vec2(0.0015, 0.001)).r, fine = texture2D(uDetail, vWp.xz * 0.9 + uTime * vec2(0.004, 0.002)).r;
        gDuck = smoothstep(0.5, 0.62, big * 0.6 + mid * 0.5 + gShore * 0.16) * smoothstep(0.3, 0.52, fine);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.7 + 0.6 * big), vec3(0.2, 0.19, 0.07), gShore * 0.75);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.15, 0.28, 0.06) * (0.7 + 0.6 * fine), gDuck); }`)
      .replace('normal = normalize((viewMatrix', `{ for (int i = 0; i < 6; i++) { vec2 dv = vWp.xz - uRing[i].xy; float l = length(dv), age = uTime - uRing[i].z, w = sin((l - age * 2.2) * 7.0) * exp(-age * 1.6) * smoothstep(age * 2.2 + 0.4, age * 2.2 - 0.3, l) * uRing[i].w / (1.0 + l); n2 += dv / max(l, 0.05) * w * 0.5; } { float h0 = swell(vWp.xz); n2 -= vec2(swell(vWp.xz + vec2(0.07, 0.0)) - h0, swell(vWp.xz + vec2(0.0, 0.07)) - h0) * 11.0; } n2 *= 1.0 - gDuck * 0.8; gN2 = n2; } normal = normalize((viewMatrix`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, gDuck);')
      .replace('#include <opaque_fragment>', `{ float fr = 0.06 + 0.94 * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 4.0);
        if (uReflK > 0.0) { vec2 ruv = vRefl.xy / vRefl.w + gN2 * 0.16; vec3 rc = texture2D(uRefl, clamp(ruv, 0.003, 0.997)).rgb; outgoingLight = mix(outgoingLight, rc * vec3(0.84, 0.9, 0.8), clamp(fr * 1.25 + 0.16 + uDog.z * 0.55 * smoothstep(4.5, 0.8, length(vWp.xz - uDog.xy)), 0.0, 0.94) * (1.0 - gDuck * 0.92) * uReflK); }
        outgoingLight *= 1.0 - gShore * 0.12; }
#include <opaque_fragment>`); };
  wm.customProgramCacheKey = () => 'swampwater3';
  const water = new THREE.Mesh(new THREE.PlaneGeometry(860, 160).rotateX(-Math.PI / 2), wm); water.position.set(250, WATER, -50); water.receiveShadow = true; scene.add(water); noRefl.push(water);
  // where she falls in, the water itself heaves: a finely meshed sheet of the same water lies over the spot, and rings of real height roll out from it
  swellM = new THREE.Mesh(new THREE.PlaneGeometry(26, 16, HQ ? 156 : 104, HQ ? 96 : 64).rotateX(-Math.PI / 2), wm); swellM.position.set(0, WATER + 0.012, -2.5); swellM.receiveShadow = true; swellM.visible = false; scene.add(swellM); noRefl.push(swellM);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(860, 160).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0c1408 })); bed.position.set(250, -1.2, -50); scene.add(bed);
  // islands: a flat-topped mound with a grassy cap and muddy sides
  const isl = [];
  for (const [x0, x1, top] of PLAT.slice(0, -1)) { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2 + 0.5, g = new THREE.CylinderGeometry(1, 1.25, top + 1.2, 28, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = p.getY(i) > top / 2 + 0.55 ? 1 : 1 + (fbm(a * 1.4 + cx, p.getY(i) * 2, 2, 6) - 0.5) * 0.25; p.setXYZ(i, p.getX(i) * hw * k, p.getY(i) + (top - 1.2) / 2, p.getZ(i) * Math.min(3.2, hw * 0.9) * k); }
    g.computeVertexNormals(); g.translate(cx, 0, -0.4); isl.push(prim(g, (x, y, z) => (y > top - 0.12 ? mulC(hexC(0x55802a), 0.7 + 0.5 * fbm(x * 1.3, z * 1.3, 2, 3)) : mulC(mixC(hexC(0x3a2a1a), hexC(0x55802a), sm(top - 0.5, top - 0.1, y + fbm(x * 3, z * 3, 2, 2) * 0.3)), 0.7 + 0.5 * fbm(x * 2, y * 3 + z, 2, 9))))); }
  const im = new THREE.Mesh(mergeGeometries(isl), patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), RU, { grain: 0.8, gs: 1.5 })); im.receiveShadow = true; im.castShadow = true; scene.add(im);
  // grass and reeds on the islands, reeds in the foreground
  { const pos = [], col = [], nor = [], blade = (x, y, z, h, w, c) => { const a = R() * 6.28, cx = Math.cos(a) * w, sz = Math.sin(a) * w, k = 0.7 + R() * 0.6; pos.push(x - cx, y, z - sz, x + cx, y, z + sz, x + (R() - 0.5) * h * 0.5, y + h, z + (R() - 0.5) * h * 0.5); col.push(c[0] * k * 0.5, c[1] * k * 0.5, c[2] * k * 0.5, c[0] * k * 0.5, c[1] * k * 0.5, c[2] * k * 0.5, c[0] * k, c[1] * k, c[2] * k); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); };
    for (const [x0, x1, top] of PLAT.slice(0, -1)) { const n = (x1 - x0) * 160, hw = (x1 - x0) / 2 + 0.3; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = Math.sqrt(R()), x = (x0 + x1) / 2 + Math.cos(a) * r * hw, z = -0.4 + Math.sin(a) * r * Math.min(3, hw * 0.85), edge = r > 0.8 || Math.abs(z) > 1.3; blade(x, top, z, edge ? 0.3 + R() * 0.9 : 0.1 + R() * 0.2, edge ? 0.035 : 0.02, [0.3, 0.52, 0.12]); } }
    for (let i = 0; i < 3600; i++) { const x = -20 + R() * 535, z = 3.2 + R() * 3; if (R() < 0.25 + 0.25 * Math.sin(x * 0.21)) blade(x, 0, z, 0.4 + R() * 0.8, 0.05, [0.1, 0.2, 0.05]); }
    for (let i = 0; i < 3600; i++) { const x = -20 + R() * 535, z = -5 - R() * 12; if (R() < 0.5 + 0.5 * Math.sin(x * 0.13 + 2)) blade(x, 0, z, 0.8 + R() * 2, 0.06, [0.22, 0.36, 0.1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }))); }
  // the trees the branches belong to: a mossy trunk standing in the water behind the path, one long limb reaching over it
  const trunks = [], leaves = [];
  anch.forEach((a, i) => { if (a.vine) { const vc = (x, y, z) => mulC(hexC(0x4f7a2a), 0.7 + 0.5 * fbm(y * 2, x * 9 + z * 9, 2, 3)), geos = [limb(0, 0, 0, 0, -a.len + 0.2, 0, 0.07, 0.05, vc, 6), prim(new THREE.TorusGeometry(0.2, 0.05, 6, 14).translate(0, -a.len, 0), vc)];
      for (let k = 0; k < 9; k++) geos.push(ball(0.2, 1.5, 0.35, 1, (k % 2 ? 0.22 : -0.22), -1 - k * (a.len - 2) / 9, 0, () => mulC(hexC(0x5f9a34), 0.7 + R() * 0.5), 6, 4).rotateY(k));
      a.g = new THREE.Group(); part(geos, a.g, 0, 0, 0, woodM); a.g.position.set(a.x0, VTOP, 0); scene.add(a.g); leaves.push([a.x0, VTOP + 1.2, 0, 2.6], [a.x0 + 1.5, VTOP + 2, -1.5, 2.2]); return; }
    const side = i % 2 ? 1 : -1, tx = a.x + side * (1.6 + R() * 1.2), tz = -2.6 - R() * 1.2, r = 0.55 + R() * 0.25, h = a.y + 9;
    trunks.push(limb(tx, -1, tz, tx + (R() - 0.5), h, tz - 0.5, r, r * 0.55, barkCol, 10)); for (let k = 0; k < 5; k++) { const an = k * 1.26 + R(); trunks.push(limb(tx, 1.6, tz, tx + Math.cos(an) * (1.3 + R()), -0.6, tz + Math.sin(an) * (1.3 + R()), r * 0.5, r * 0.2, barkCol, 6)); }
    for (let k = 0; k < 3; k++) { const fy = 2.2 + k * 1.5 + R(), fx = tx + (R() - 0.5) * r * 0.9, fr = 0.22 + R() * 0.2; trunks.push(prim(new THREE.SphereGeometry(fr, 12, 5, 0, Math.PI).scale(1, 0.32, 0.9).translate(fx, fy, tz + r * 0.78), (x, y, z) => mixC(hexC(0xe8d8b0), hexC(0xc87a30), sm(0.45, 1, Math.hypot(x - fx, z - tz - r * 0.78) / fr) * 0.9 + (y < fy ? 0.3 : 0))));
 }
    const col = a.dry ? dryCol : barkCol, geos = [limb(tx, a.y + 1.3, tz, a.x, a.y + 0.12, 0, r * 0.42, 0.11, col, 7), limb(a.x, a.y + 0.12, 0, a.x - side * 1.1, a.y + 0.5, 0.9, 0.1, 0.03, col, 5), ball(0.17, 1, 1, 1, a.x, a.y, 0, col, 8, 6)];
    if (a.dry) for (let k = 0; k < 4; k++) geos.push(limb(lerp(tx, a.x, 0.3 + k * 0.17), lerp(a.y + 1.3, a.y + 0.12, 0.3 + k * 0.17), lerp(tz, 0, 0.3 + k * 0.17), lerp(tx, a.x, 0.3 + k * 0.17) + (R() - 0.5) * 1.2, a.y + 1.2 + R() * 1.2, lerp(tz, 0, 0.3 + k * 0.17) + (R() - 0.5), 0.045, 0.012, col, 4));
    a.g = new THREE.Group(); part(geos, a.g, 0, 0, 0, woodM); scene.add(a.g); a.side = side;
    for (let k = 0; k < (a.dry ? 5 : 9); k++) { const f = a.dry ? 0 : R() * 0.75, lx = lerp(tx, a.x, f) + (R() - 0.5) * 3.5, ly = (a.dry ? h - 2 : a.y + 2.6 + (1 - f) * 2) + R() * 3.5, lz = lerp(tz, 0, f) + (R() - 0.5) * 3 - 0.6; leaves.push([lx, ly, lz, 1.5 + R() * 1.6]); } });
  // more trunks further back and a few near the islands, so the swamp reads as a flooded wood
  for (let i = 0; i < 124; i++) { const x = -25 + R() * 545, z = -7 - R() * 26, r = 0.4 + R() * 0.5, h = 16 + R() * 8; trunks.push(limb(x, -1, z, x + (R() - 0.5) * 2, h, z, r, r * 0.6, barkCol, 7)); for (let k = 0; k < 3; k++) leaves.push([x + (R() - 0.5) * 6, 12 + R() * 8, z + (R() - 0.5) * 5, 2.2 + R() * 2.4]); }
  { const J = rng(21), jn = sh.isTouch ? 0.6 : 1, plants = [], vineC = (x, y, z) => mulC(hexC(0x56602a), 0.6 + 0.6 * fbm(x * 3, y * 2 + z, 2, 3));
    const frond = (x, y, z, sc, n, tilt, spread = 6.283) => { for (let k = 0; k < n; k++) { const g = new THREE.SphereGeometry(1, 6, 4).scale(0.17, 0.03, 0.5).translate(0, 0, 0.5), q = g.attributes.position; for (let v = 0; v < q.count; v++) { const zz = q.getZ(v); q.setY(v, q.getY(v) - zz * zz * 0.5); } g.computeVertexNormals(); const tone = 0.55 + J() * 0.7, hue = J() < 0.3 ? 0x5aa02e : 0x3a8a2c;
        g.scale(sc, sc, sc * 2).rotateX(-(tilt + J() * 0.5)).rotateY(k / n * spread + J() * 0.6).translate(x, y, z); plants.push(prim(g, (px, py, pz) => mulC(hexC(hue), tone * (0.65 + 0.45 * clamp(Math.hypot(px - x, pz - z) / (sc * 1.7), 0, 1))))); } };
    for (let i = 0; i < 48 * jn; i++) { const x = -20 + J() * 530, z = -5.5 - J() * 7.5, r = 0.6 + J() * 0.65, h = 20 + J() * 6, lx = x + (J() - 0.5) * 2.5; if (Math.abs(x - FALLX) < 8) continue;
      trunks.push(limb(x, -1, z, lx, h, z - 0.5, r, r * 0.6, barkCol, 9));
      for (let k = 0; k < 5; k++) { const an = k * 1.26 + J(), d = r * (2.2 + J() * 1.6); trunks.push(limb(x, 2.2 + J() * 1.2, z, x + Math.cos(an) * d, -0.7, z + Math.sin(an) * d, r * 0.42, r * 0.15, barkCol, 5)); }
      for (let k = 0; k < 3; k++) { const y0 = 5.5 + J() * 9, an = J() * 6.283, len = 3 + J() * 4.5, bx = x + (lx - x) * y0 / h, ex = bx + Math.cos(an) * len, ez = Math.min(-1.8, z + Math.sin(an) * len * 0.7), ey = y0 + 1 + J() * 2.5;
        trunks.push(limb(bx, y0, z, ex, ey, ez, r * 0.32, 0.08, barkCol, 6), limb(ex, ey, ez, ex + Math.cos(an + 0.8) * 1.8, ey + 1.3, Math.min(-1.8, ez + Math.sin(an + 0.8)), 0.08, 0.02, barkCol, 4), limb(lerp(bx, ex, 0.55), lerp(y0, ey, 0.55), lerp(z, ez, 0.55), lerp(bx, ex, 0.55) + Math.cos(an - 0.9) * 1.5, lerp(y0, ey, 0.55) + 1, Math.min(-1.8, lerp(z, ez, 0.55) + Math.sin(an - 0.9)), 0.06, 0.02, barkCol, 4));
        leaves.push([ex, ey + 1, ez, 1.5 + J()]); if (J() < 0.7) frond(bx + Math.cos(an) * r * 0.5, y0 + 0.2, z + r * 0.45, 0.6 + J() * 0.5, 6, 0.5); if (J() < 0.5) plants.push(limb(lerp(bx, ex, 0.7), lerp(y0, ey, 0.7), lerp(z, ez, 0.7), lerp(bx, ex, 0.7) + (J() - 0.5) * 0.5, lerp(y0, ey, 0.7) - 2 - J() * 4, lerp(z, ez, 0.7), 0.03, 0.012, vineC, 4)); }
      for (let k = 0; k < 2; k++) leaves.push([x + (J() - 0.5) * 5, h - 2 + J() * 3, z + (J() - 0.5) * 4, 2.6 + J() * 2]); }
    for (let i = 0; i < 18 * jn; i++) { const x = -15 + J() * 520, z = -4.5 - J() * 9, d = J() < 0.5 ? 1 : -1, len = 6 + J() * 6, ty = 2.5 + J() * 6; if (Math.abs(x - FALLX) < 12) continue; trunks.push(limb(x, -0.8, z, x + d * len, ty, z - 1 - J() * 2, 0.42 + J() * 0.2, 0.2, barkCol, 7), limb(x + d * len * 0.6, ty * 0.6, z - 1, x + d * len * 0.6 + d, ty * 0.6 + 1.6, z - 0.4, 0.1, 0.03, barkCol, 4)); frond(x + d * len * 0.45, ty * 0.45 + 0.2, z - 0.6, 0.6, 5, 0.6); }
    for (let i = 0; i < 30 * jn; i++) { const x = -15 + J() * 520, z = -3.4 - J() * 10, r = 0.35 + J() * 0.35, h = 0.7 + J() * 2.6; if (Math.abs(x - FALLX) < 6) continue; trunks.push(limb(x, -1, z, x + (J() - 0.5) * 0.4, h, z, r, r * 0.8, barkCol, 7)); for (let k = 0; k < 3; k++) trunks.push(limb(x + (J() - 0.5) * r, h - 0.15, z + (J() - 0.5) * r, x + (J() - 0.5) * r * 1.6, h + 0.3 + J() * 0.6, z, r * 0.3, 0.02, barkCol, 4)); if (J() < 0.6) frond(x, h - 0.05, z, 0.55 + J() * 0.3, 6, 0.75); }
    for (let i = 0; i < 64 * jn; i++) { const x0 = -20 + J() * 530, z0 = -1.8 - J() * 9, span = 5 + J() * 10, y0 = 13 + J() * 5, y1 = 13 + J() * 5, z1 = z0 + (J() - 0.5) * 3, sag = Math.min(y0 - (z0 > -3.5 ? 11.5 : 5), 2 + J() * 5), N = 9; let px = x0, py = y0, pz = z0;
      for (let k = 1; k <= N; k++) { const t = k / N, nx = x0 + span * t, ny = lerp(y0, y1, t) - Math.sin(Math.PI * t) * sag, nz = Math.min(-1.7, lerp(z0, z1, t)); plants.push(limb(px, py, pz, nx, ny, nz, 0.05, 0.05, vineC, 4)); if (k % 2 === 0 && k < N) plants.push(ball(0.22, 1.5, 0.3, 1, nx, ny - 0.16, nz, () => mulC(hexC(0x5a9a30), 0.6 + J() * 0.6), 5, 4)); if (k === 4 && J() < 0.5 && z0 < -3.5) plants.push(limb(nx, ny, nz, nx + (J() - 0.5) * 0.4, ny - 1.5 - J() * 3, nz, 0.03, 0.01, vineC, 4)); px = nx; py = ny; pz = nz; } }
    for (const [x0, x1, top] of PLAT.slice(0, -1)) for (let k = 0; k < 3; k++) frond(lerp(x0 + 0.5, x1 - 0.5, J()), top - 0.05, -1.7 - J() * 0.6, 0.8 + J() * 0.6, 7, 0.55);
    for (let i = 0; i < 80 * jn; i++) { const x = -20 + J() * 530, z = -3.2 - J() * 10; if (Math.abs(x - FALLX) < 3 && z > -6) continue; frond(x, 0.02, z, 0.8 + J() * 1.0, 6, 0.6); }
    for (let i = 0; i < 26 * jn; i++) frond(-20 + J() * 530, 0.02, 3.4 + J() * 2, 0.7 + J() * 0.5, 5, 0.7);
    const pm = new THREE.Mesh(mergeGeometries(plants), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })); pm.castShadow = true; pm.receiveShadow = true; scene.add(pm); }
  const tm = new THREE.Mesh(mergeGeometries(trunks), woodM); tm.castShadow = true; tm.receiveShadow = true; scene.add(tm);
  // a roof of leaves
  for (let i = 0; i < 262; i++) leaves.push([-25 + R() * 545, 15.5 + R() * 5, -9 + R() * 11, 2.4 + R() * 2.6]);
  { const leafMat = patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), RU, { cloud: 0.2, cs: 0.01, grain: 0.85, gs: 0.55 }), pm = leafMat.onBeforeCompile;      // the crowns are mottled like foliage (the grain is laid on upright, since they are seen from the side)
    leafMat.onBeforeCompile = (sd) => { pm(sd); sd.fragmentShader = sd.fragmentShader.split('texture2D(uDetail, vWp.xz').join('texture2D(uDetail, (vWp.xy + vWp.zz * 0.37)'); }; leafMat.customProgramCacheKey = () => 'swingleaf';
    const lm = new THREE.InstancedMesh(leafBlob(1, 0.75, 3, HQ ? 3 : 2), leafMat, leaves.length), c = new THREE.Color(), o = new THREE.Object3D();
    leaves.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(R() * 0.6, R() * 6.28, R() * 0.6); o.scale.set(s * 1.3, s * 0.8, s * 1.1); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, c.setHSL(0.24 + R() * 0.1, 0.45 + R() * 0.2, 0.2 + R() * 0.16)); }); lm.castShadow = true; lm.frustumCulled = false; scene.add(lm); }
  // hanging vines
  { const vg = []; for (let i = 0; i < 124; i++) { const x = -20 + R() * 535, z = -1.2 - R() * 7, top = 15 + R() * 3, len = 3 + R() * 6; if (z > -2 && anch.some((a) => Math.abs(a.x - x) < 1.2)) continue; vg.push(limb(x, top, z, x + (R() - 0.5) * 0.8, top - len, z, 0.03, 0.015, () => mulC(hexC(0x3f5a22), 0.6 + R() * 0.6), 4)); for (let k = 0; k < 3; k++) vg.push(ball(0.12, 1.4, 0.5, 1, x + (R() - 0.5) * 0.3, top - len * (0.4 + k * 0.25), z, () => hexC(0x5a8a2a), 5, 4)); }
    scene.add(new THREE.Mesh(mergeGeometries(vg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))); }
  // far wood
  const far = []; for (let i = 0; i < 124; i++) far.push([-60 + R() * 640, 0, -34 - R() * 60, (R() * 3) | 0, 1.4 + R() * 1.2]); plantTrees(scene, far, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }), RU, { cloud: 0.3, cs: 0.006 }), rng(3), 1);
  // lily pads: little ones for show, big ones to stand on
  { const lg = new THREE.CircleGeometry(1, 14, 0.3, 5.7).rotateX(-Math.PI / 2), lm = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: 0x4f8a2f, roughness: 0.6, side: THREE.DoubleSide }), 360), o = new THREE.Object3D();
    for (let i = 0; i < 360; i++) { o.position.set(-20 + R() * 535, 0.03, 2.6 - R() * R() * 22); if (Math.abs(o.position.z) < 1.1) o.position.z -= 2.2; o.rotation.y = R() * 6.28; o.scale.setScalar(0.25 + R() * 0.4); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); } lm.receiveShadow = true; scene.add(lm);
    const padM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
    for (const p of pads) if (p.kind) { p.m = new THREE.Group(); scene.add(p.m);
      if (p.kind === 3) { buildCroc(p.m); continue; }
      if (p.kind === 1) { const lc = (x, y, z) => { const end = Math.abs(x) > 1.74; return end ? mulC(hexC(0xc9a070), 0.7 + 0.3 * Math.sin(Math.hypot(y, z) * 40)) : mulC(mixC(hexC(0x4a3626), hexC(0x4f6a2a), sm(0.1, 0.4, y + fbm(x * 2, z * 4, 2, 3) * 0.3) * 0.8), 0.7 + 0.5 * fbm(x * 1.5, Math.atan2(y, z) * 3, 2, 5)); };
        part([prim(new THREE.CylinderGeometry(0.5, 0.5, 3.5, 14, 6).rotateZ(Math.PI / 2), lc), limb(0.9, 0.3, 0.2, 1.3, 0.95, 0.5, 0.09, 0.04, barkCol, 5), ball(0.22, 1.3, 0.4, 1, 1.3, 1.0, 0.5, () => hexC(0x5f9a34), 6, 4), ball(0.3, 1.6, 0.3, 1, -0.7, 0.47, 0.1, () => hexC(0x5a8a2a), 8, 5)], p.m, 0, 0, 0, woodM); }
      else { const scute = (u, w) => Math.pow(Math.abs(Math.sin(u * 6.6 + (Math.floor(w * 2.1 + 0.5) % 2 ? 1.57 : 0))) * Math.abs(Math.cos(w * 6.6)), 0.45), sc = (x, y, z) => { const hx = scute(x / 1.2, z / 0.95); return mulC(mixC(hexC(0x2a3418), mixC(hexC(0x5c6a2a), hexC(0xa88c3e), sm(0.8, 1.0, hx)), sm(0.35, 0.6, hx)), 0.72 + y * 0.85); };
        const skin = (x, y, z) => mulC(mixC(hexC(0x46562a), hexC(0xd6c64a), sm(0.62, 0.85, Math.sin(z * 44 + y * 26) * 0.5 + 0.5)), 0.8 + 0.4 * fbm(x * 9, z * 9 + y * 5, 2, 3)), one = (h) => () => hexC(h);
        const shell = new THREE.SphereGeometry(1, 56, 22, 0, 6.3, 0, 1.57), q = shell.attributes.position; for (let v = 0; v < q.count; v++) { const x = q.getX(v), y = q.getY(v), z = q.getZ(v), k = 1 + 0.035 * sm(0.3, 0.7, scute(x, z)) * sm(0.04, 0.3, y); q.setXYZ(v, x * k * 1.2, y * k * 0.5, z * k * 0.95); } shell.computeVertexNormals();
        part([prim(shell, sc), prim(new THREE.CylinderGeometry(1.24, 1.2, 0.09, 24).scale(1, 1, 0.8), (x, y, z) => mulC(hexC(0x8a8038), 0.7 + 0.45 * Math.abs(Math.sin(Math.atan2(z, x) * 9)))), limb(1.02, 0.1, 0, 1.46, 0.2, 0, 0.17, 0.13, skin, 8), ball(0.2, 1.35, 0.85, 0.92, 1.62, 0.22, 0, skin, 12, 9), ball(0.075, 1.1, 0.75, 1.2, 1.86, 0.18, 0, one(0x5a5a30), 7, 5),
          ...[-1, 1].flatMap((sd) => [ball(0.05, 1.7, 0.6, 0.35, 1.58, 0.26, sd * 0.165, one(0xc8401e), 7, 5), ball(0.042, 1, 1, 0.7, 1.73, 0.3, sd * 0.125, one(0xd8c030), 7, 5), ball(0.02, 1, 1, 0.7, 1.75, 0.3, sd * 0.152, one(0x050505), 5, 4)]),
          ...[[0.82, 0.86, 0.5], [0.82, -0.86, -0.5], [-0.8, 0.8, -0.4], [-0.8, -0.8, 0.4]].map(([x, z, r]) => ball(0.32, 1.45, 0.2, 0.7, 0, 0, 0, skin, 9, 5).rotateY(r).translate(x, 0.02, z)), prim(new THREE.ConeGeometry(0.1, 0.45, 5).rotateZ(Math.PI / 2).translate(-1.34, 0.05, 0), skin)], p.m, 0, 0, 0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); } }
    for (const p of pads) if (!p.kind) { p.m = new THREE.Group(); part([prim(new THREE.CylinderGeometry(1, 0.9, 0.12, 20, 1, false, 0.25, 5.8), (x, y, z) => mulC(hexC(0x5fa83a), 0.75 + 0.3 * Math.abs(Math.sin(Math.atan2(z, x) * 6)) + y)), ...[0, 1, 2, 3, 4, 5].map((k) => prim(new THREE.SphereGeometry(0.16, 6, 5).scale(0.55, 1.3, 0.55).rotateZ(0.5).rotateY(k * 1.05).translate(Math.cos(-k * 1.05) * 0.1 - 0.45, 0.2, Math.sin(-k * 1.05) * 0.1 - 0.5), () => hexC(0xf6c6dc))), ball(0.07, 1, 1, 1, -0.45, 0.26, -0.5, () => hexC(0xf6d83a), 6, 5)], p.m, 0, 0, 0, padM); p.m.position.set(p.x, 0.3, 0); scene.add(p.m); } }
  // toadstools
  for (const s of shrooms) { s.m = new THREE.Group(); const red = hexC(0xd8382a), white = hexC(0xf4eee0);
    part([prim(new THREE.CylinderGeometry(0.2, 0.3, 0.6, 10).translate(0, -0.45, 0), (x, y) => mulC(white, 0.85 + y * 0.2)), prim(new THREE.SphereGeometry(0.85, 18, 8, 0, 6.3, 0, 1.45).scale(1, 0.55, 1).translate(0, -0.47, 0), (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), dot = Math.hypot((a * 3 % 1.6) - 0.8, (r * 4 % 1.3) - 0.65) < 0.33; return dot ? white : mulC(red, 0.8 + y * 0.5 + 0.2); })], s.m, 0, 0, 0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); s.m.position.set(s.x, s.y, 0); scene.add(s.m); }
  // brambles: tangled stems with red-tipped thorns and dark berries
  { const tg = []; for (const [x, y0, y1] of THORN) { const n = Math.ceil((y1 - y0) * 5); for (let i = 0; i < n; i++) { const a = R() * 6.28, yy = y0 + (i / n) * (y1 - y0), x0 = x + Math.cos(a) * 0.5, z0 = Math.sin(a) * 0.5, x1 = x + (R() - 0.5) * 1.2, z1 = (R() - 0.5) * 1.2, yb = yy + 0.5 + R() * 0.8; tg.push(limb(x0, yy - 0.3, z0, x1, yb, z1, 0.07, 0.045, () => mulC(hexC(0x4a2a3a), 0.6 + R() * 0.6), 5));
        for (let k = 0; k < 3; k++) { const f = R(), tx = lerp(x0, x1, f), ty = lerp(yy - 0.3, yb, f), tz = lerp(z0, z1, f), an = R() * 6.28; tg.push(limb(tx, ty, tz, tx + Math.cos(an) * 0.28, ty + (R() - 0.5) * 0.3, tz + Math.sin(an) * 0.28, 0.04, 0.004, (px) => (Math.abs(px - tx) > 0.14 ? hexC(0xe2402f) : hexC(0x6a3a4a)), 4)); }
        if (R() < 0.4) tg.push(ball(0.09, 1, 1, 1, x1, yb, z1, () => hexC(0x2a1440), 6, 5)); if (R() < 0.5) tg.push(ball(0.2, 1.3, 0.3, 1, x0 + (R() - 0.5) * 0.4, yy, z0 + 0.3, () => mulC(hexC(0x3f6a2a), 0.7 + R() * 0.5), 5, 4)); } }
    const m = new THREE.Mesh(mergeGeometries(tg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); m.castShadow = true; scene.add(m); }
  // lantern posts on the islands that save the way
  const metal = hexC(0x2a2a30);
  PLAT.forEach(([x0, x1, top, cp], i) => { if (!cp) return; const g = new THREE.Group(), x = x0 + 1.2; part([limb(0, 0, 0, 0, 1.9, 0, 0.06, 0.05, () => hexC(0x6a4a2a), 6), limb(0, 1.85, 0, 0.5, 2.0, 0, 0.035, 0.03, () => metal, 5), prim(new THREE.CylinderGeometry(0.13, 0.1, 0.05, 8).translate(0.5, 1.87, 0), () => metal), prim(new THREE.ConeGeometry(0.15, 0.12, 8).translate(0.5, 1.99, 0).translate(0, -0.34 + 0.34, 0), () => metal)], g);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0x55504a, emissive: 0xffb040, emissiveIntensity: 0, roughness: 0.3 })); glass.position.set(0.5, 1.72, 0); g.add(glass); g.position.set(x, top, -1.1); scene.add(g); lamps[i] = { glass, on: 0, x: x + 0.5, y: top + 1.7 }; });
  lampL = new THREE.PointLight(0xffb050, 0, 9, 1.6); scene.add(lampL);              // one light for all the lanterns: it sits in the lit one nearest to Łatka
  // the tree house: a great trunk, a deck, a hut, a rope ladder, and Staś
  { const [x0, x1, top] = PLAT[PLAT.length - 1], cx = (x0 + x1) / 2, plank = (x, y, z) => mulC(hexC(0x9a7244), 0.75 + 0.35 * fbm(x * 0.6, z * 5 + y * 3, 2, 5) + 0.1 * Math.sin(x * 9));
    const g = [limb(cx + 1, -1, -3.4, cx + 1.4, 26, -3.6, 1.9, 1.2, barkCol, 14)]; for (let k = 0; k < 7; k++) { const an = k * 0.9; g.push(limb(cx + 1, 2.2, -3.4, cx + 1 + Math.cos(an) * 4, -0.8, -3.4 + Math.sin(an) * 3.4, 0.8, 0.3, barkCol, 7)); }
    g.push(prim(new THREE.BoxGeometry(x1 - x0 + 0.6, 0.22, 5.4).translate(cx, top - 0.11, -1.6), plank)); for (let x = x0; x <= x1; x += 2.2) { g.push(limb(x, top - 0.2, 0.9, cx + 1, top - 3.4, -2.6, 0.09, 0.09, plank, 5)); g.push(limb(x, top, 1.0, x, top + 1.0, 1.0, 0.05, 0.05, plank, 5)); } g.push(limb(x0 + 2.4, top + 1.0, 1.0, x1, top + 1.0, 1.0, 0.04, 0.04, plank, 5));
    g.push(prim(new THREE.BoxGeometry(4.6, 2.9, 3).translate(cx + 2.6, top + 1.45, -2.6), plank)); g.push(prim(new THREE.ConeGeometry(3.9, 1.9, 4).rotateY(Math.PI / 4).scale(1, 1, 0.8).translate(cx + 2.6, top + 3.85, -2.6), (x, y) => mulC(hexC(0xa6402e), 0.7 + (y - top - 3) * 0.3)));
    g.push(prim(new THREE.BoxGeometry(1.0, 1.9, 0.1).translate(cx + 1.6, top + 0.95, -1.08), () => hexC(0x3a2414))); g.push(prim(new THREE.BoxGeometry(0.9, 0.8, 0.1).translate(cx + 3.6, top + 1.7, -1.08), () => [1.6, 1.2, 0.5]));
    for (let k = 0; k < 9; k++) g.push(limb(x0 - 0.5, 0.3 + k * 0.75, 0.5 - 2.4, x0 - 0.5, 0.3 + k * 0.75, 1.1 - 2.4, 0.03, 0.03, plank, 4)); for (const z of [0.5, 1.1]) g.push(limb(x0 - 0.5, 0, z - 2.4, x0 - 0.5, top, z - 2.4, 0.02, 0.02, () => hexC(0xc9a86a), 4));
    const m = part(g, scene, 0, 0, 0, woodM); m.castShadow = true; for (let k = 0; k < 16; k++) leaves.push([cx + 1 + (R() - 0.5) * 12, 17 + R() * 6, -3 + (R() - 0.5) * 6, 3]);
    stas = buildKid(); stas.position.set(cx - 0.4, top, -0.7); stas.rotation.y = -1.0; scene.add(stas); const wl = new THREE.PointLight(0xffc070, 14, 12, 1.5); wl.position.set(cx + 3, top + 1.8, 0.4); scene.add(wl); }
  // the catapult: a sapling bent to the ground on the island before the wide gap
  { const top = PLAT[CAT_I][2], lf = (x, y, z) => mulC(hexC(0x6aa83a), 0.7 + 0.5 * fbm(x * 5, z * 5 + y * 3, 2, 3)); catG = new THREE.Group(); catG.position.set(CATX - 2.7, top, -0.55);
    part([limb(0, -0.2, 0, 0.4, 1.7, 0.1, 0.17, 0.13, barkCol, 7), limb(0.4, 1.7, 0.1, 1.8, 1.75, 0.3, 0.13, 0.09, barkCol, 6), limb(1.8, 1.75, 0.3, 2.8, 0.3, 0.55, 0.09, 0.05, barkCol, 6), ball(0.55, 1.2, 0.22, 0.9, 2.8, 0.2, 0.55, lf, 10, 6), ball(0.3, 1.3, 0.4, 1, 1.2, 1.95, 0.2, lf, 7, 5), ball(0.3, 1.3, 0.4, 1, 2.3, 1.3, 0.5, lf, 7, 5)], catG, 0, 0, 0, woodM); scene.add(catG); }
  // the cobweb trampoline, strung between dead trunks
  { const pts = [], rx = WEB.hw + 0.35, rz = 1.5, N = 16; for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = (i + 1) / N * 6.283; pts.push(0, 0, 0, Math.cos(a) * rx, 0, Math.sin(a) * rz); for (let k = 1; k <= 5; k++) { const f = k / 5; pts.push(Math.cos(a) * rx * f, 0, Math.sin(a) * rz * f, Math.cos(b) * rx * f, 0, Math.sin(b) * rz * f); } }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push(x * rx * 0.75, 0, z * rz * 0.72, x * (rx + 0.5), z < 0 ? 0.9 : -0.2, z * 1.9);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); webG = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.9 })); webG.position.set(WEB.x, WEB.y, 0); scene.add(webG);
    const posts = []; for (const sx of [-1, 1]) { posts.push(limb(WEB.x + sx * (rx + 0.5), -1, -1.9, WEB.x + sx * (rx + 0.6), WEB.y + 3.5, -2.0, 0.3, 0.14, dryCol, 7)); posts.push(limb(WEB.x + sx * (rx + 0.5), -1, 1.9, WEB.x + sx * (rx + 0.5), WEB.y - 0.2, 1.9, 0.09, 0.05, dryCol, 5)); } part(posts, scene, 0, 0, 0, woodM); }
  // the waterfall: a mossy crag behind the path and a sheet of water falling across it
  { const Rk = rng(31), rocks = [], ferns = [], rockC = (cy, sy) => (x, y, z) => { const up = (y - cy) / sy, band = 0.5 + 0.5 * Math.sin(y * 2.6 + fbm(x * 0.4, z * 0.4, 2, 5) * 5), m = sm(0.45, 0.8, up + (fbm(x * 0.9, z * 0.9 + y * 0.3, 2, 6) - 0.5) * 0.7); return mulC(mixC(mixC(hexC(0x4a4c52), hexC(0x77736c), band), hexC(0x4a6e2a), m * 0.85), 0.65 + 0.5 * fbm(x * 2.2, y * 2.2 + z * 2, 2, 8)); };
    const chunk = (cx, cy, cz, sx, sy, sz, det = 1) => { const g = new THREE.IcosahedronGeometry(1, det), q = g.attributes.position, seed = Rk() * 50; for (let i = 0; i < q.count; i++) { V.fromBufferAttribute(q, i); const k = 0.72 + 0.6 * fbm(V.x * 1.6 + seed, V.y * 1.6 + V.z * 1.6, 2, 4), fl = V.y > 0.45 ? 0.45 + (V.y - 0.45) * 0.35 : V.y; q.setXYZ(i, V.x * k * sx + cx, fl * (0.9 + 0.2 * k) * sy + cy, V.z * k * sz + cz); } g.deleteAttribute('normal'); g.computeVertexNormals(); rocks.push(prim(g, rockC(cy, sy))); };
    const X = FALLX; for (const c of [[X + 0.4, 2.2, -4.4, 6.2, 4.2, 3.4, 2], [X - 3.6, 1.0, -2.6, 2.4, 2.0, 1.9], [X + 4.2, 1.4, -2.8, 2.6, 2.6, 2.0], [X - 2.2, 5.6, -3.9, 3.0, 3.2, 2.2], [X + 2.6, 6.6, -4.2, 3.4, 3.4, 2.4], [X + 0.2, 8.6, -4.8, 4.0, 3.6, 2.6, 2], [X - 2.6, 10.6, -4.2, 2.4, 2.8, 2.0], [X + 3.0, 11.6, -4.4, 2.6, 3.0, 2.0], [X + 0.3, 13.4, -4.4, 3.8, 3.2, 2.6, 2], [X - 2.1, 15.6, -3.6, 2.2, 2.2, 1.9], [X + 2.3, 16.0, -3.6, 2.4, 2.4, 1.9], [X, 16.9, -1.9, 2.0, 0.9, 2.6], [X - 2.3, 0.2, 0.9, 1.0, 0.8, 0.8], [X + 2.4, 0.15, 1.1, 1.2, 0.7, 0.9], [X + 1.9, 0.1, -1.2, 0.9, 0.7, 0.8], [X - 1.8, 0.2, -1.4, 1.0, 0.9, 0.8]]) chunk(...c);
    for (let i = 0; i < 34; i++) { const fx = X + (Rk() - 0.5) * 9, fy = [3.4, 6.4, 8.2, 11.2, 13.0, 15.6, 17.2][(Rk() * 7) | 0] + Rk() * 0.6, fz = -2.4 - Rk() * 1.2, n = 5; if (Math.abs(fx - X) < 1.5 && fz > -3) continue;
      for (let k = 0; k < n; k++) { const g = new THREE.SphereGeometry(1, 6, 4).scale(0.13, 0.03, 0.5).translate(0, 0, 0.5), q = g.attributes.position; for (let v = 0; v < q.count; v++) { const zz = q.getZ(v); q.setY(v, q.getY(v) - zz * zz * 0.6); } g.computeVertexNormals(); const sc = 0.8 + Rk() * 0.9, tone = 0.6 + Rk() * 0.6; g.scale(sc, sc, sc * 1.8).rotateX(-0.4 - Rk() * 0.6).rotateY((k / n - 0.5) * 2.6 + (Rk() - 0.5) * 0.4).translate(fx, fy, fz); ferns.push(prim(g, () => mulC(hexC(0x4a9a30), tone))); } }
    const rm = part(rocks, scene, 0, 0, 0, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }), RU, { grain: 0.9, gs: 1.2 })); rm.castShadow = true; scene.add(new THREE.Mesh(mergeGeometries(ferns), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })));
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(190,225,240,0.5)'; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 160; i++) { const w = 1 + R() * 3, h = 20 + R() * 90, a = 0.25 + R() * 0.6; x.fillStyle = `rgba(255,255,255,${a})`; const px = R() * 64, py = R() * 256; x.fillRect(px, py, w, h); x.fillRect(px, py - 256, w, h); }
    fallTex = new THREE.CanvasTexture(c); fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping; fallTex.repeat.set(1, 2.5); fallTex.colorSpace = THREE.SRGBColorSpace;
    const fm = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
    for (const [z, w, h] of [[0.5, 2.3, 17.2], [-0.5, 2.5, 17.2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), fm); m.position.set(FALLX + (z < -1 ? (z < -1.7 ? 2.6 : -2.4) : 0), h / 2, z); m.renderOrder = 6; scene.add(m); } }
  // frogs on small lily pads beside the way, herons in the shallows, dragonflies, a fish
  { const fgc = (x, y, z) => mulC(mixC(mixC(hexC(0x4f8a2a), hexC(0xd2d894), sm(0.07, -0.01, y)), hexC(0x223c18), sm(0.56, 0.64, fbm(x * 38 + 3, z * 38, 2, 7)) * sm(0.08, 0.14, y) * 0.8), 0.78 + 0.45 * fbm(x * 30, z * 30, 2, 3)), eye = () => hexC(0xf0d030), dk = () => [0.02, 0.02, 0.02];
    const fg = mergeGeometries([ball(0.16, 1.25, 0.72, 1.02, 0, 0.1, 0, fgc, 12, 9), ball(0.105, 1.15, 0.75, 1.1, 0.15, 0.14, 0, fgc, 10, 7), ...[-1, 1].flatMap((sd) => [ball(0.045, 1, 1, 1, 0.17, 0.225, sd * 0.075, fgc, 7, 6), ball(0.03, 1, 1, 0.6, 0.185, 0.236, sd * 0.096, eye, 7, 5), ball(0.014, 1.7, 0.6, 0.6, 0.19, 0.237, sd * 0.11, dk, 5, 4), ball(0.022, 1, 1, 0.3, 0.1, 0.165, sd * 0.107, () => hexC(0x6a5a2a), 6, 4),
      ball(0.085, 1.6, 0.6, 0.75, -0.09, 0.06, sd * 0.165, fgc, 8, 6), limb(-0.19, 0.05, sd * 0.2, -0.02, 0.03, sd * 0.26, 0.035, 0.024, fgc, 5), limb(-0.02, 0.025, sd * 0.26, -0.17, 0.014, sd * 0.3, 0.022, 0.012, fgc, 4), ...[-0.5, 0, 0.5].map((a) => limb(-0.17, 0.012, sd * 0.3, -0.25 + Math.abs(a) * 0.03, 0.008, sd * (0.3 + a * 0.1 + 0.02), 0.01, 0.004, fgc, 3)),
      limb(0.13, 0.1, sd * 0.1, 0.19, 0.015, sd * 0.16, 0.03, 0.02, fgc, 5), ball(0.03, 1.5, 0.3, 1.2, 0.215, 0.012, sd * 0.166, fgc, 6, 4)])]);
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }), padG = new THREE.CircleGeometry(0.55, 14, 0.3, 5.7).rotateX(-Math.PI / 2), padM = new THREE.MeshStandardMaterial({ color: 0x5a9a34, roughness: 0.6, side: THREE.DoubleSide });
    for (const x of [12, 33, 60, 84, 110, 127, 150, 187, 212, 235, 259, 294, 310, 330, 368, 384, 432, 455]) { const z = 1.25 + R() * 0.7, m = new THREE.Mesh(fg, fm), pd = new THREE.Mesh(padG, padM); m.castShadow = true; m.position.set(x, 0.05, z); m.rotation.y = -0.6 - R() * 1.6; pd.position.set(x, 0.035, z); pd.rotation.y = R() * 6; scene.add(m, pd); frogs.push({ m, x, z, t: -1, hide: 0, ry: m.rotation.y }); }
    const hc = (x, y, z) => mulC(mixC(hexC(0x8a98a8), hexC(0xe8ecf0), sm(1.0, 1.3, y) * sm(0.2, 0.0, Math.abs(z))), 0.8 + 0.3 * fbm(x * 6, y * 6 + z * 4, 2, 3)), yel = () => hexC(0xe8b030), hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    for (const x of [40, 165, 300, 440]) { const g = new THREE.Group(), z = -4.2 - R() * 1.5;
      const nk = (x, y, z2) => mulC(hexC(0xe4e8ec), 0.84 + 0.26 * fbm(x * 8, y * 8 + z2 * 5, 2, 3)), dk = () => hexC(0x22272d), leg = () => hexC(0xa89a52), NP = [[0.4, 1.42, 0.12], [0.66, 1.72, 0.088], [0.69, 2.02, 0.07], [0.57, 2.27, 0.06], [0.62, 2.47, 0.056]];
      part([ball(0.42, 1.6, 0.8, 0.72, 0, 1.25, 0, hc, 14, 10), ...NP.slice(1).flatMap((q, k) => [limb(NP[k][0], NP[k][1], 0, q[0], q[1], 0, NP[k][2], q[2], nk, 8), ball(q[2], 1, 1, 1, q[0], q[1], 0, nk, 8, 6)]), ball(0.1, 1.5, 0.9, 0.9, 0.71, 2.53, 0, nk, 10, 7), ball(0.072, 1.7, 0.4, 0.95, 0.67, 2.605, 0, dk, 8, 5),
        limb(0.6, 2.61, 0.02, 0.28, 2.5, 0.05, 0.018, 0.004, dk, 4), limb(0.6, 2.61, -0.02, 0.24, 2.44, -0.05, 0.018, 0.004, dk, 4), prim(new THREE.ConeGeometry(0.042, 0.54, 7).rotateZ(-Math.PI / 2).translate(1.07, 2.5, 0), (x, y) => mulC(hexC(0xe2a22e), y > 2.5 ? 0.8 : 1.05)),
        ...[0, 1, 2, 3, 4].map((k) => limb(0.34 + k * 0.02, 1.22, (k - 2) * 0.07, 0.42, 0.82 + Math.abs(k - 2) * 0.05, (k - 2) * 0.1, 0.034, 0.004, nk, 4)), ball(0.2, 2, 0.3, 0.6, -0.7, 1.2, 0, hc, 7, 5),
        ...[-1, 1].flatMap((sd) => [ball(0.13, 1.5, 0.8, 0.5, 0.3, 1.44, sd * 0.2, dk, 8, 6), ball(0.019, 1, 1, 1, 0.775, 2.55, sd * 0.076, yel, 6, 5), ball(0.009, 1, 1, 1, 0.785, 2.55, sd * 0.09, () => [0.02, 0.02, 0.02], 5, 4),
          limb(-0.1, 1.52, sd * 0.1, -0.72, 1.3, sd * 0.15, 0.032, 0.005, () => hexC(0xc0cad4), 4), limb(-0.25, 1.5, sd * 0.05, -0.8, 1.36, sd * 0.06, 0.028, 0.005, () => hexC(0xc0cad4), 4),
          ball(0.11, 1, 1.5, 1, 0.05, 1.0, sd * 0.1, hc, 7, 6), limb(0.05, 0.95, sd * 0.1, 0.13, 0.46, sd * 0.1, 0.028, 0.02, leg, 5), ball(0.03, 1, 1, 1, 0.13, 0.46, sd * 0.1, leg, 6, 4), limb(0.13, 0.46, sd * 0.1, 0.06, -0.3, sd * 0.1, 0.02, 0.018, leg, 5)])], g, 0, 0, 0, hm);
      const wings = [-1, 1].map((sd) => { const w = part([ball(0.5, 1.9, 0.1, 0.8, -0.1, 0, 0.42, (wx2, wy2, wz2) => mulC(mixC(hexC(0x8a98a8), hexC(0x3a4450), sm(0.3, 0.8, wz2)), 0.9), 10, 6)], g, 0, 1.42, sd * 0.16, hm); w.scale.z = sd; w.material.side = THREE.DoubleSide; return w; });
      g.position.set(x, 0, z); g.scale.setScalar(1.25); scene.add(g); herons.push({ g, wings, x, z, t: -1 }); }
    flyB = new THREE.InstancedMesh(mergeGeometries([...[0, 1, 2, 3, 4, 5, 6].map((k) => new THREE.CylinderGeometry(0.0135 - k * 0.0011, 0.0125 - k * 0.0011, 0.05, 6).rotateZ(Math.PI / 2).translate(0.03 - k * 0.052, -k * k * 0.0006, 0)), new THREE.SphereGeometry(0.036, 8, 6).scale(1.5, 1, 1).translate(0.1, 0.004, 0), new THREE.SphereGeometry(0.024, 7, 5).translate(0.175, 0, 0),
      ...[-1, 1].map((sd) => new THREE.SphereGeometry(0.023, 7, 5).translate(0.185, 0.008, sd * 0.02)), ...[-1, 1].flatMap((sd) => [0.13, 0.1, 0.07].map((x) => new THREE.BoxGeometry(0.004, 0.05, 0.004).rotateX(sd * 0.5).translate(x, -0.04, sd * 0.022)))]), new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.45 }), 22); flyB.frustumCulled = false; scene.add(flyB);
    flyW = new THREE.InstancedMesh(mergeGeometries([-1, 1].flatMap((sd) => [[0.12, 0.25, 0.042, 0.12], [0.07, 0.235, 0.05, -0.16]].map(([x, len, ch, sw]) => { const g = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2).scale(ch, 1, len / 2).translate(0, 0, len / 2 + 0.012), q = g.attributes.position; for (let v = 0; v < q.count; v++) q.setX(v, q.getX(v) * (0.55 + 0.45 * Math.min(1, q.getZ(v) / len * 1.6)) + q.getZ(v) * sw); g.scale(1, 1, sd).translate(x, 0.02, 0); if (sd < 0) g.index.array.reverse(); return g; }))),
      new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }), 22); flyW.frustumCulled = false; scene.add(flyW);
    for (let i = 0; i < 22; i++) { flies.push({ x: 8 + i * 21 + R() * 10, y: 1.2 + R() * 3.5, z: -3 + R() * 4.5, ph: R() * 9, sp: 0.6 + R() * 0.6 }); flyB.setColorAt(i, C1.setHSL([0.55, 0.48, 0.02, 0.3][i % 4], 0.8, 0.45)); }
    fish = new THREE.Group(); const fin = () => hexC(0x8a7a4a); part([ball(0.22, 1.9, 0.9, 0.45, 0, 0, 0, (x, y) => mulC(mixC(mixC(hexC(0x4a5a4a), hexC(0x2a3a30), sm(0.3, 0.7, Math.sin(x * 26) * 0.5 + 0.5) * sm(0.0, 0.1, y)), hexC(0xe0e2d6), sm(0.04, -0.1, y)), 1), 14, 9),
      ...[0.5, -0.5].map((a) => prim(new THREE.ConeGeometry(0.11, 0.3, 4).scale(1, 1, 0.14).rotateZ(-Math.PI / 2 + a).translate(-0.5, a * 0.16, 0), fin)), prim(new THREE.ConeGeometry(0.12, 0.17, 4).scale(1, 1, 0.12).rotateZ(-0.5).translate(-0.02, 0.2, 0), fin), prim(new THREE.ConeGeometry(0.06, 0.12, 4).scale(1, 1, 0.12).rotateZ(Math.PI + 0.5).translate(-0.1, -0.19, 0), fin),
      ...[-1, 1].flatMap((sd) => [ball(0.026, 1, 1, 0.5, 0.3, 0.04, sd * 0.07, () => hexC(0xe8d060), 6, 5), ball(0.013, 1, 1, 0.5, 0.305, 0.04, sd * 0.08, () => [0.02, 0.02, 0.02], 5, 4), prim(new THREE.ConeGeometry(0.05, 0.14, 4).scale(1, 0.15, 1).rotateZ(Math.PI / 2).rotateY(sd * -0.6).translate(0.1, -0.06, sd * 0.11), fin)])], fish, 0, 0, 0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.5 })); fish.visible = false; fish.userData = { t: 9, next: 3 }; scene.add(fish); }
  skyP = new THREE.Mesh(new THREE.PlaneGeometry(1100, 300), new THREE.ShaderMaterial({ fog: false, depthWrite: false, uniforms: { uTod: skyU, uTime: RU.uTime, uStorm: stormU },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uTod, uTime;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p) { return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.3) * 0.15 + vn(p * 8.3) * 0.1; }
      uniform vec2 uStorm;
      void main() { float h = clamp((vUv.y - 0.25) / 0.75, 0.0, 1.0), ev = smoothstep(0.5, 1.0, uTod), mo = 1.0 - smoothstep(0.0, 0.5, uTod);
        vec3 hor = mix(mix(vec3(0.62, 0.78, 0.66), vec3(0.8, 0.86, 0.84), mo), vec3(1.0, 0.56, 0.2), ev), mid = mix(mix(vec3(0.5, 0.72, 0.78), vec3(0.66, 0.8, 0.88), mo), vec3(0.92, 0.42, 0.36), ev), top = mix(mix(vec3(0.3, 0.55, 0.8), vec3(0.42, 0.64, 0.86), mo), vec3(0.26, 0.24, 0.5), ev);
        vec3 col = mix(mix(hor, mid, smoothstep(0.0, 0.22, h)), top, smoothstep(0.16, 0.75, h));
        vec2 sp = vec2((vUv.x - 0.56) * 3.67, h - 0.045 - 0.1 * (1.0 - ev)); float d = length(sp);
        col += vec3(1.0, 0.62, 0.22) * exp(-d * d * 22.0) * 0.9 * ev + vec3(1.0, 0.85, 0.5) * exp(-d * d * 300.0) * 1.6 * ev + vec3(1.0, 0.5, 0.2) * exp(-abs(sp.y) * 9.0 - abs(sp.x) * 1.2) * 0.35 * ev;
        float c = fb(vec2(vUv.x * 26.0 + uTime * 0.004, h * 9.0)), band = smoothstep(0.03, 0.1, h) * (1.0 - smoothstep(0.3, 0.75, h)), cl = smoothstep(0.5, 0.72, c) * band, under = smoothstep(0.5, 0.6, c) * (1.0 - smoothstep(0.6, 0.72, c));
        vec3 cc = mix(vec3(1.0), mix(vec3(0.42, 0.3, 0.46), vec3(1.0, 0.6, 0.38), under), ev); col = mix(col, cc, cl * (0.5 + 0.35 * ev));
        col = mix(col, vec3(0.2, 0.24, 0.27) * (0.75 + 0.5 * fb(vUv * vec2(46.0, 10.0) + uTime * 0.012)), uStorm.x * 0.88) + uStorm.y * 0.65;
        gl_FragColor = vec4(col, 1.0); }` })); skyP.position.set(0, 75, -150); skyP.renderOrder = -5; skyP.frustumCulled = false; scene.add(skyP);
  // shafts of light through the leaves
  for (let i = 0; i < (HQ ? 22 : 11); i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 + R() * 0.5, 1.0 + R() * 0.9, 22, 12, 1, true), beamMaterial(0xfff0b8, 0.035, RU.uTime)); m.position.set(-10 + i * (HQ ? 23 : 46) + R() * 8, 9, -3 - R() * 9); m.rotation.z = 0.32; m.renderOrder = 8; m.frustumCulled = false; scene.add(m); }
}
function buildCroc(g) {                                        // a mossy log… with two bumps that blink, and a jaw
  const cc = (x, y, z) => mulC(mixC(hexC(0x4a3626), hexC(0x4f6a2a), sm(0.1, 0.4, y + fbm(x * 2, z * 4, 2, 3) * 0.3) * 0.8), 0.7 + 0.5 * fbm(x * 1.5, Math.atan2(y, z) * 3, 2, 5)), cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  part([prim(new THREE.CylinderGeometry(0.5, 0.5, 2.7, 14, 5).rotateZ(Math.PI / 2).translate(-0.45, 0, 0), cc), prim(new THREE.ConeGeometry(0.48, 1.2, 10).rotateZ(Math.PI / 2).translate(-2.35, -0.05, 0), cc), ball(0.5, 1.75, 0.5, 0.92, 1.5, -0.12, 0, cc, 14, 8),
    ...[-1.3, -0.6, 0.1].map((x) => ball(0.13, 1.6, 0.7, 1, x, 0.47, 0.05, cc, 6, 4))], g, 0, 0, 0, cm);
  const jaw = new THREE.Group(); jaw.position.set(0.85, 0.12, 0); g.add(jaw);
  part([ball(0.5, 1.75, 0.42, 0.95, 0.72, 0.1, 0, cc, 14, 8), ...[-1, 1].flatMap((sd) => [ball(0.15, 1.1, 1, 1, 0.22, 0.3, sd * 0.24, cc, 8, 6), ball(0.07, 1.4, 0.8, 1, 1.45, 0.2, sd * 0.13, cc, 6, 4), ...[0, 1, 2, 3, 4].map((k) => prim(new THREE.ConeGeometry(0.045, 0.16, 5).rotateZ(Math.PI).translate(0.45 + k * 0.24, -0.08, sd * 0.36), () => [1.2, 1.2, 1.1]))])], jaw, 0, 0, 0, cm);
  const eyes = new THREE.Group(); eyes.position.set(0.3, 0.33, 0); jaw.add(eyes); for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.2) })); e.position.set(0, 0.05, sd * 0.3); eyes.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), new THREE.MeshBasicMaterial({ color: 0x050505 })); pu.position.set(0.02, 0.06, sd * 0.36); pu.scale.set(0.6, 1.6, 0.6); eyes.add(pu); }
  g.userData = { jaw, eyes };
}
function buildExtras() {
  const R = rng(77), soft = (inner = 0.35) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(inner, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  // rain and lightning for the storm
  { const N = 420; rainP = new Float32Array(N * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rainP, 3)); rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc4d4e4, transparent: true, opacity: 0.5, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; rain.userData.d = Array.from({ length: N }, () => [R() * 46, R() * 18, -9 + R() * 14, 0.8 + R() * 0.5]); scene.add(rain);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 18), 3)); bolt = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 4), fog: false, side: THREE.DoubleSide })); bolt.frustumCulled = false; bolt.visible = false; scene.add(bolt); noRefl.push(rain); }
  // lianas in flower, mushrooms that glow in the evening
  { const lg = [], fl = [], fcol = [0xff7ab0, 0xffffff, 0xffa040, 0xc890ff, 0xfff07a], vineCol = (x, y, z) => mulC(hexC(0x4a6a2a), 0.7 + 0.5 * fbm(x * 3, y * 3 + z, 2, 4));
    for (let i = 0; i < 46; i++) { const x0 = -12 + i * 11.8 + R() * 6, w = 5 + R() * 5, y0 = 13 + R() * 4, y1 = 13 + R() * 4, sag = 2.5 + R() * 3, z = i % 7 === 3 ? 2.4 + R() : -2.5 - R() * 7; let px = x0, py = y0;
      for (let k = 1; k <= 12; k++) { const u = k / 12, x = x0 + w * u, y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * sag; lg.push(limb(px, py, z, x, y, z, 0.035, 0.035, vineCol, 4)); if (k % 2 === 0 && k < 12) fl.push([x, y - 0.05, z + 0.05, (i + k) % 5, 0.75 + R() * 0.6]); px = x; py = y; } }
    const vm = new THREE.Mesh(mergeGeometries(lg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); scene.add(vm);
    for (const a of anch) if (a.vine) for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 5), new THREE.MeshStandardMaterial({ color: fcol[k % 5], emissive: fcol[k % 5], emissiveIntensity: 0.25, roughness: 0.6 })); b.scale.set(1, 0.6, 1); b.position.set(k % 2 ? 0.1 : -0.1, -a.len * (0.2 + k * 0.17), 0.08); a.g.add(b); }
    const pg = mergeGeometries([0, 1, 2, 3, 4].map((k) => new THREE.SphereGeometry(0.09, 6, 4).scale(1, 0.35, 0.6).translate(0.09, 0, 0).rotateY(k * 1.2566)).concat(new THREE.SphereGeometry(0.045, 6, 4))), fm = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x302018, emissiveIntensity: 0.5 }), fl.length), o = new THREE.Object3D(), c = new THREE.Color();
    fl.forEach(([x, y, z, q, sc], i) => { o.position.set(x, y, z); o.rotation.set(1.2 + R() * 0.6, R() * 6, 0); o.scale.setScalar(sc * 1.5); o.updateMatrix(); fm.setMatrixAt(i, o.matrix); fm.setColorAt(i, c.setHex(fcol[q])); }); scene.add(fm);
    const mg = []; glowM = new THREE.MeshStandardMaterial({ color: 0x9adfe8, emissive: 0x30e8d0, emissiveIntensity: 0, roughness: 0.5 });
    const shr = (x, y, z, sc) => { mg.push(new THREE.CylinderGeometry(0.035 * sc, 0.05 * sc, 0.26 * sc, 6).translate(x, y + 0.13 * sc, z), new THREE.SphereGeometry(0.16 * sc, 9, 5, 0, 6.3, 0, 1.6).scale(1, 0.7, 1).translate(x, y + 0.24 * sc, z)); };
    for (const [x0, x1, top] of PLAT.slice(0, -1)) for (let k = 0; k < 6; k++) { const x = x0 + 0.4 + R() * (x1 - x0 - 0.8), z = -1.5 - R() * 1.1; for (let q = 0; q < 3; q++) shr(x + (R() - 0.5) * 0.5, top - 0.03, z + (R() - 0.5) * 0.4, 0.6 + R() * 0.9); }
    { const [x0, x1, top] = PLAT[PLAT.length - 1]; for (let k = 0; k < 10; k++) shr(x0 + R() * (x1 - x0), top + 0.02, -1.6 - R() * 0.6, 0.7 + R() * 0.8); }
    scene.add(new THREE.Mesh(mergeGeometries(mg.map((g) => { g.deleteAttribute('uv'); return g.toNonIndexed(); })), glowM)); }
  // butterflies, parrots on the boughs, a monkey that keeps ahead through the trees
  { const wing1 = (r, sx, sy, x, y) => { const g = new THREE.RingGeometry(0.0001, r, 12, 3).scale(sx, sy, 1).translate(x, y, 0), q = g.attributes.position, c = new Float32Array(q.count * 3); for (let v = 0; v < q.count; v++) { const d = Math.hypot((q.getX(v) - x) / sx, (q.getY(v) - y) / sy) / r, k = d > 0.9 ? 0.1 : d > 0.55 ? ((v % 3) ? 0.32 : 1.25) : 1; c[v * 3] = c[v * 3 + 1] = c[v * 3 + 2] = k; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
    const wg = mergeGeometries([wing1(0.13, 1, 0.8, 0.13, 0.07), wing1(0.1, 0.9, 1, 0.09, -0.08)]), bg = mergeGeometries([new THREE.CylinderGeometry(0.012, 0.007, 0.2, 5), new THREE.SphereGeometry(0.017, 6, 5).translate(0, 0.11, 0), ...[-1, 1].map((sd) => new THREE.CylinderGeometry(0.002, 0.002, 0.1, 3).rotateZ(sd * -0.45).translate(sd * 0.022, 0.165, 0))]), bm = new THREE.MeshBasicMaterial({ color: 0x1c1612 });
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: [0xffe14a, 0xff8ac0, 0x8ad8ff, 0xffa040, 0xffffff][i % 5], side: THREE.DoubleSide, vertexColors: true }), a = new THREE.Mesh(wg, m), b = new THREE.Mesh(wg, m); b.scale.x = -1; g.add(a, b, new THREE.Mesh(bg, bm)); g.rotation.x = -1.0; g.userData = { a, b, ox: R() * 40, y: 2 + R() * 7, z: -3 + R() * 4.5, ph: R() * 6, sp: 0.5 + R() * 0.5 }; scene.add(g); bflies.push(g); }
    const pm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), col = (h) => () => hexC(h);
    anch.forEach((a, i) => { if (a.vine || a.sky || i % 3 !== 1) return; const g = new THREE.Group(), c1 = i % 2 ? 0xd8281e : 0x2fae3a, c2 = i % 2 ? 0x2a5ad8 : 0xf2c21a;
      const c3 = i % 2 ? 0xf2a01a : 0xc8e03a, c4 = i % 2 ? 0xf2c21a : 0x1f7a34, body = (x, y, z) => mulC(mixC(hexC(c1), hexC(c3), sm(0.0, 0.14, z) * sm(0.44, 0.1, y) * 0.6), 0.82 + 0.3 * fbm(x * 30, y * 30 + z * 20, 2, 3)), bone = col(0xe6dcc2), dk = col(0x1a1a1c);
      part([ball(0.15, 1, 1.55, 1.08, 0, 0.23, 0, body, 12, 9), ball(0.112, 1, 1, 1.08, 0, 0.51, 0.045, body, 10, 8), ball(0.062, 0.85, 1.05, 1.25, 0, 0.5, 0.15, bone, 8, 6), prim(new THREE.ConeGeometry(0.036, 0.11, 6).rotateX(Math.PI - 0.35).translate(0, 0.44, 0.215), bone), ball(0.036, 0.9, 0.7, 1.1, 0, 0.445, 0.135, dk, 6, 5),
        limb(0, 0.12, -0.1, 0, -0.52, -0.3, 0.055, 0.012, col(c2), 5), limb(-0.035, 0.12, -0.1, -0.06, -0.36, -0.24, 0.04, 0.01, col(c1), 5), limb(0.035, 0.12, -0.1, 0.06, -0.36, -0.24, 0.04, 0.01, col(c1), 5),
        ...[-1, 1].flatMap((sd) => [ball(0.05, 0.5, 1, 1, sd * 0.085, 0.515, 0.085, col(0xf4f0e6), 7, 5), ball(0.016, 1, 1, 1, sd * 0.102, 0.525, 0.1, dk, 5, 4), ball(0.03, 1, 0.7, 1.5, sd * 0.05, 0.015, 0.03, col(0x4a4a50), 6, 4)])], g, 0, 0, 0, pm);
      const wings = [-1, 1].map((sd) => { const w = part([prim(new THREE.SphereGeometry(1, 10, 6).scale(0.21, 0.018, 0.105).translate(sd * 0.2, 0, -0.02), (x) => { const a = Math.abs(x); return hexC(a < 0.14 ? c1 : a < 0.27 ? c4 : c2); })], g, sd * 0.1, 0.3, -0.02, pm); w.userData.s = sd; return w; });
      g.userData = { wings, x: a.x0 + (a.side || 1) * 1.1, y: a.y0 + 0.42, z: -1.2, t: -1, i }; g.rotation.y = (a.side || 1) > 0 ? -0.6 : 0.6; g.scale.setScalar(1.25); scene.add(g); parrots.push(g); });
    buildMonkey(); }
  // the tree house at dusk: paper lanterns along the deck, and Staś waving a torch that shows from far off
  { const [x0, x1, top] = PLAT[PLAT.length - 1], cols = [0xff5a3a, 0xffd23a, 0x6ae06a, 0x5ab8ff, 0xff9a3a, 0xff7ac0];
    for (let k = 0; k < 9; k++) { const u = k / 8, x = x0 + 0.6 + u * (x1 - x0 - 1.2), y = top + 3.1 - Math.sin(u * Math.PI) * 0.55, c = new THREE.Color(cols[k % 6]), m = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8).scale(1, 1.25, 1), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, 1.0); m.userData = { c, ph: k }; scene.add(m); lampions.push(m);
      if (k < 8) { const u2 = (k + 1) / 8, g = limb(x, y + 0.22, 1.0, x0 + 0.6 + u2 * (x1 - x0 - 1.2), top + 3.32 - Math.sin(u2 * Math.PI) * 0.55, 1.0, 0.012, 0.012, () => hexC(0x2a2018), 4); scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }))); } }
    const ll = new THREE.PointLight(0xffb060, 0, 16, 1.4); ll.position.set((x0 + x1) / 2, top + 2.6, 1.2); scene.add(ll); lampions.light = ll;
    torch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soft(0.3), color: new THREE.Color(3, 2.4, 1.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); torch.renderOrder = 9; torch.visible = false; scene.add(torch);
    torchBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.5, 12, 12, 1, true).translate(0, -6, 0).rotateZ(-Math.PI / 2), beamMaterial(0xffe0a0, 0.1, RU.uTime)); torchBeam.renderOrder = 8; torchBeam.visible = false; torchBeam.frustumCulled = false; scene.add(torchBeam); noRefl.push(torch, torchBeam); }
}
function buildMonkey() {
  // a capuchin hanging from a liana: dark coat, cream face, chest and shoulders, long jointed limbs, a curling tail
  const dk = hexC(0x4a3222), cr = hexC(0xcdb486), skin = hexC(0xb08468), M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const fur = (x, y, z) => mulC(dk, 0.6 + 0.8 * fbm(x * 30 + z * 11, y * 12, 2, 3)), pale = (x, y, z) => mulC(cr, 0.75 + 0.4 * fbm(x * 26 + z * 9, y * 9, 2, 5)), coat = (x, y, z) => mulC(mixC(dk, cr, 0.75 * sm(0.07, 0.15, z) * sm(-0.12, 0.1, y) * sm(0.13, 0.05, Math.abs(x))), 0.62 + 0.76 * fbm(x * 30 + z * 11, y * 12, 2, 3));
  monkey = new THREE.Group(); const inner = new THREE.Group(); inner.position.set(-0.15, -0.98, 0); monkey.add(inner);
  part([ball(0.17, 0.85, 1.5, 0.82, 0, 0, 0, coat, 14, 10), ball(0.13, 1, 0.95, 0.88, 0, -0.25, -0.01, fur, 10, 8), ball(0.085, 1.75, 0.75, 0.95, 0, 0.2, 0.0, fur, 10, 6)], inner, 0, 0, 0, M);
  const head = new THREE.Group(); head.position.set(0, 0.31, 0.05); inner.add(head);
  part([ball(0.118, 1, 1, 1.06, 0, 0.09, 0, fur, 14, 10), ball(0.088, 1, 1.08, 0.5, 0, 0.082, 0.078, pale, 12, 8), ball(0.07, 1, 0.92, 0.5, 0, 0.08, 0.094, () => skin, 12, 8), ball(0.05, 1.12, 0.8, 1, 0, 0.034, 0.112, () => mulC(skin, 0.9), 10, 8),
    ball(0.013, 1.5, 0.8, 0.6, 0, 0.052, 0.16, () => [0.05, 0.03, 0.03], 6, 4), ball(0.02, 1.5, 0.14, 0.5, 0, 0.016, 0.151, () => [0.1, 0.05, 0.04], 6, 4), ball(0.03, 2.7, 0.42, 0.6, 0, 0.128, 0.108, fur, 8, 4),
    ...[-1, 1].flatMap((sd) => [ball(0.017, 1, 1, 0.7, sd * 0.034, 0.1, 0.125, () => [0.05, 0.028, 0.012], 8, 6), ball(0.005, 1, 1, 1, sd * 0.03, 0.105, 0.137, () => [1.5, 1.5, 1.5], 4, 3), ball(0.03, 0.5, 1, 0.8, sd * 0.116, 0.08, 0.0, () => mulC(skin, 0.85), 8, 6)])], head, 0, 0, 0, M);
  const seg = (len, r0, r1, col, end) => { const g = [limb(0, 0, 0, 0, -len, 0, r0, r1, col, 7)]; if (end) g.push(end); return g; }, sh = [], el = [], hip = [], kn = [];
  for (const sd of [-1, 1]) { const s1 = new THREE.Group(); s1.position.set(sd * 0.15, 0.21, 0); inner.add(s1); part([ball(0.055, 1, 1, 1, 0, 0, 0, fur, 8, 6), ...seg(0.38, 0.045, 0.036, fur)], s1, 0, 0, 0, M); const e1 = new THREE.Group(); e1.position.y = -0.38; s1.add(e1); part(seg(0.34, 0.04, 0.03, fur, ball(0.04, 0.8, 1.6, 0.6, 0, -0.38, 0, () => mulC(dk, 0.6), 6, 5)), e1, 0, 0, 0, M); sh.push(s1); el.push(e1);
    const h1 = new THREE.Group(); h1.position.set(sd * 0.1, -0.3, 0); inner.add(h1); part(seg(0.3, 0.065, 0.045, fur), h1, 0, 0, 0, M); const k1 = new THREE.Group(); k1.position.y = -0.3; h1.add(k1); part(seg(0.3, 0.043, 0.03, fur, ball(0.04, 0.8, 0.6, 1.9, 0, -0.31, 0.05, () => mulC(dk, 0.6), 6, 5)), k1, 0, 0, 0, M); hip.push(h1); kn.push(k1); }
  const tail = []; let tp = new THREE.Group(); tp.position.set(0, -0.3, -0.12); tp.rotation.x = 0.5; inner.add(tp); for (let i = 0; i < 9; i++) { part(seg(0.13, 0.034 - i * 0.0025, 0.032 - i * 0.0025, fur), tp, 0, 0, 0, M); tail.push(tp); const n = new THREE.Group(); n.position.y = -0.13; tp.add(n); tp = n; }
  const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9, 5).translate(0, 4.5, 0), new THREE.MeshStandardMaterial({ color: 0x4a6a2a, roughness: 0.9 })); scene.add(vine);
  monkey.userData = { sh, el, hip, kn, tail, head, vine }; monkey.rotation.y = 0.45; monkey.scale.setScalar(1.7); scene.add(monkey);
}
function buildActors() {
  dog = buildDog(tex, {}); outer = new THREE.Group(); inner = new THREE.Group(); inner.add(dog.root); outer.add(inner); outer.scale.setScalar(1.3); scene.add(outer);
  blob = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06100a, transparent: true, opacity: 0.4, depthWrite: false })); blob.renderOrder = 3; scene.add(blob); if (HQ) addFur(dog.root, DOG_FUR);
  leash = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xd8302a, roughness: 0.6, emissive: 0x400806 }), SEG); leash.visible = false; leash.castShadow = true; leash.frustumCulled = false; scene.add(leash);
  dog.root.traverse((o) => { const m = o.material; if (m && m.color && !m.isMeshBasicMaterial && !dogMats.some((q) => q.m === m)) dogMats.push({ m, c: m.color.clone() }); });
  ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.9, depthTest: false })); ring.renderOrder = 20; ring.visible = false; scene.add(ring);
  // a small glow on every branch tip so they read from far away
  for (const a of anch) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: a.sky ? 0xfff8c0 : a.dry ? 0xc8c4b8 : a.vine ? 0xb8f060 : 0xffd060, transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(a.x, a.y, 0.05); a.glow = m; scene.add(m); }
  const boneCol = (x, y, z) => mulC(hexC(0xfff0c8), 0.8 + y * 1.5 + z), bg = mergeGeometries([prim(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6).rotateZ(Math.PI / 2), boneCol), ...[-1, 1].flatMap((s) => [-1, 1].map((k) => ball(0.085, 1, 1, 0.9, s * 0.21, k * 0.06, 0, boneCol, 7, 5)))]);
  boneMesh = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0xa87820, emissiveIntensity: 0.9 }), bones.length); boneMesh.frustumCulled = false; scene.add(boneMesh);
  goldMesh = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.25, metalness: 0.6, emissive: 0xff9a00, emissiveIntensity: 1.3 }), golds.length); goldMesh.frustumCulled = false; scene.add(goldMesh);
  dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.85, depthTest: false }), 16); dots.count = 0; dots.frustumCulled = false; dots.renderOrder = 19; scene.add(dots);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfe0c0, transparent: true, opacity: 0, depthWrite: false })); m.position.y = 0.04; scene.add(m); rings.push({ m, t: 9 }); }
  pFx = new Particles(700, false); pGlow = new Particles(500, true); scene.add(pFx.mesh, pGlow.mesh);
}
function drawLeash(mx, my, ax, ay, k, slack, age) {             // from the mouth to the branch: sags when slack, ripples just after the throw
  const dx = ax - mx, dy = ay - my, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, sag = Math.min(1.6, Math.sqrt(Math.max(0, slack) * d) * 0.55), amp = 0.4 * Math.exp(-age * 3.5) + (1 - k) * 0.5 + 0.02;
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, t = u * k, e = Math.sin(Math.PI * u), w = Math.sin(u * 10 - G.t * 18) * amp * e; lp[i * 2] = mx + dx * t + nx * w; lp[i * 2 + 1] = my + dy * t + ny * w - sag * e * k; }
  for (let i = 0; i < SEG; i++) { V.set(lp[i * 2], lp[i * 2 + 1], 0); V2.set(lp[i * 2 + 2] - V.x, lp[i * 2 + 3] - V.y, 0); const len = V2.length() || 1e-4; Q.setFromUnitVectors(UP, V2.multiplyScalar(1 / len)); leash.setMatrixAt(i, M4.compose(V, Q, V2.set(1, len, 1))); }
  leash.instanceMatrix.needsUpdate = true; leash.visible = true;
}
// water on the lens: each drop is a little dome of glass that shows the wood upside down, with a bright fleck, a dark rim and a
// glint gathered at the bottom; the big ones creep down in fits and starts, all of them dry up
const lensD = [], lensU = { tDiffuse: { value: null }, uAsp: { value: 1 }, uDrop: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) } }; let lensPass = null;
function drops(n = 12, big = 1) { for (let i = 0; i < n; i++) { if (lensD.length >= 14) lensD.shift(); lensD.push({ x: 0.04 + Math.random() * 0.92, y: 0.12 + Math.random() * 0.84, r: (0.01 + Math.random() * Math.random() * 0.044) * big, life: 0, max: 2.4 + Math.random() * 2.6, ph: Math.random() * 9 }); } }
// the splash of a fall: beads of water fly up from where she went in, straight at the glass, and only burst into drops when they hit it
const fdD = []; let fdM = null; const fdA = new THREE.Vector3(), fdB = new THREE.Vector3(), fdO = new THREE.Object3D();
function flyDrops(x, n = 9) { if (!fdM) { fdM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8eef2, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.8, emissive: 0x39504c }), 12); fdM.frustumCulled = false; fdM.count = 0; fdM.renderOrder = 9; scene.add(fdM); noRefl.push(fdM); }
  for (let i = 0; i < n && fdD.length < 12; i++) fdD.push({ x0: x + (Math.random() - 0.5) * 0.7, z0: (Math.random() - 0.5) * 0.7, sx: 0.06 + Math.random() * 0.88, sy: 0.14 + Math.random() * 0.8, r: 0.014 + Math.random() * Math.random() * 0.04, t: -Math.random() * 0.22, dur: 0.42 + Math.random() * 0.4, arc: 0.5 + Math.random() * 1.3 }); }
function stepFly(dt) { if (!fdM) return; const D = 0.75, hs = 2 * D * Math.tan(camera.fov * Math.PI / 360); let n = 0;
  for (let i = fdD.length - 1; i >= 0; i--) { const d = fdD[i]; d.t += dt; if (d.t >= d.dur) { fdD.splice(i, 1); if (lensD.length >= 14) lensD.shift(); lensD.push({ x: d.sx, y: d.sy, r: d.r, life: 0, max: 2.6 + Math.random() * 2.6, ph: Math.random() * 9, pop: 1 });
      for (let k = 0; k < 2 && Math.random() < 0.6; k++) { if (lensD.length >= 14) lensD.shift(); const a = Math.random() * 6.28, q = d.r * (1.6 + Math.random() * 1.8); lensD.push({ x: d.sx + Math.cos(a) * q / camera.aspect, y: d.sy + Math.sin(a) * q, r: d.r * (0.22 + Math.random() * 0.22), life: 0, max: 1.6 + Math.random() * 1.6, ph: 0, pop: 1 }); } } }
  for (const d of fdD) { if (d.t < 0) continue; const u = d.t / d.dur, e = u * u * (3 - 2 * u); fdB.set(d.sx * 2 - 1, d.sy * 2 - 1, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(D).add(camera.position); fdA.set(d.x0, WATER + 0.1, d.z0).lerp(fdB, e); fdA.y += Math.sin(u * Math.PI) * d.arc * (1 - u * 0.5);
    fdO.position.copy(fdA); fdO.scale.setScalar(lerp(0.075, d.r * hs * 0.9, e)); fdO.updateMatrix(); fdM.setMatrixAt(n++, fdO.matrix); }
  fdM.count = n; fdM.visible = n > 0; fdM.instanceMatrix.needsUpdate = true; }
function stepLens(dt) {
  if (!lensPass) { lensPass = new ShaderPass({ uniforms: lensU, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec4 uDrop[14]; uniform float uAsp; varying vec2 vUv;
      void main() { vec2 uv = vUv; vec3 add = vec3(0.0); float dark = 0.0;
        for (int i = 0; i < 14; i++) { vec4 d = uDrop[i]; if (d.w <= 0.0) continue; vec2 q = (vUv - d.xy) * vec2(uAsp, 1.0) / d.z; q.y *= q.y > 0.0 ? 1.0 : 0.82;
          float a = atan(q.y, q.x), l = length(q) / (1.0 + 0.1 * sin(a * 3.0 + d.x * 40.0) + 0.06 * sin(a * 5.0 + d.y * 31.0)); if (l >= 1.0) continue;
          float m = smoothstep(1.0, 0.88, l) * d.w, lo = smoothstep(-0.15, -0.9, q.y / max(length(q), 0.01));
          uv = mix(uv, d.xy - q * (0.4 + 1.5 * l * l) * d.z * 1.8 / vec2(uAsp, 1.0), m);
          dark = max(dark, m * smoothstep(0.5, 1.0, l) * (0.5 - 0.35 * lo));
          add += m * (vec3(1.0) * smoothstep(0.17, 0.02, length(q - vec2(-0.36, 0.4))) * 0.85 + vec3(0.75, 0.9, 0.85) * smoothstep(0.45, 0.9, l) * lo * 0.4); }
        vec3 c = texture2D(tDiffuse, clamp(uv, 0.002, 0.998)).rgb * (1.0 - dark); gl_FragColor = vec4(c + add * (0.35 + dot(c, vec3(0.4))), 1.0); }` }); sh.composer.insertPass(lensPass, sh.composer.passes.length - 1); }
  lensPass.enabled = lensD.length > 0; if (!lensD.length) return; lensU.uAsp.value = camera.aspect;
  for (let i = lensD.length - 1; i >= 0; i--) { const d = lensD[i]; d.life += dt; if (d.life >= d.max) { lensD.splice(i, 1); continue; } if (d.r > 0.028) d.y -= dt * d.r * (Math.sin(G.t * 2.3 + d.ph) > 0.1 ? 3.2 : 0.25); }
  lensU.uDrop.value.forEach((v, i) => { const d = lensD[i]; if (!d) { v.w = 0; return; } v.set(d.x, d.y, d.r * (d.pop ? 1 + 0.4 * Math.max(0, 1 - d.life * 7) : 1), Math.min(1, d.life * (d.pop ? 30 : 9)) * clamp((d.max - d.life) / (d.max * 0.35), 0, 1)); });
}
const splash = (x, n = 26) => { for (let i = 0; i < n; i++) pFx.spawn(x + (Math.random() - 0.5) * 0.6, 0.1, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 4, 3 + Math.random() * 5, (Math.random() - 0.5) * 2, 0.9, 0.12, 0.03, 0.62, 0.72, 0.5, 0.9, 14, 0.3); const r = rings.reduce((a, b) => (a.t > b.t ? a : b)); r.t = 0; r.m.position.x = x; r.m.position.z = 0; wave(x, 0, n > 10 ? 1.6 : 0.7); if (n > 10 && swellM) { swellI = (swellI + 1) % 3; uSwell.value[swellI].set(x, 0, G.t, 0.5);  swellM.visible = true; G.swellT = 7; } };
const wave = (x, z, a) => { ringI = (ringI + 1) % 6; uRing.value[ringI].set(x, z, G.t, a); };
let wakeI = 0; const wake = (x, a) => { wave(x, 0, a * 3); if (!swellM) return; wakeI = (wakeI + 1) % 4; uSwell.value[3 + wakeI].set(x, 0, G.t, a); swellM.visible = true; G.swellT = Math.max(G.swellT || 0, 6); };      // a small swell from something afloat: slots 3–6, the first three are Łatka's falls

// ------------------------------------------------------------------ flow
function hud() { sh.set('nCount', T('count', G.bones, bones.length, G.falls, G.gold, golds.length)); sh.set('nSub', sh.clock(G.time) + (easy ? ' · easy' : '')); const a = Math.round(clamp((P.x / END) * 100, 0, 100)); if (hud.a !== a) { hud.a = a; $('nBar').style.width = a + '%'; } }
function toCp() { const [x0, , top] = PLAT[P.cp]; Object.assign(P, { x: x0 + 2.2, y: top, vx: 0, vy: 0, on: P.cp, pad: -1, rope: -1, face: 1, stun: 0, sink: 0, air: 0 }); leash.visible = false; P.retr = 0; }
function reset() {
  Object.assign(G, G0()); for (const b of golds) b.got = false; P.cp = 0; toCp(); P.x = 0; held = false;
  for (const a of anch) { a.t = 0; a.dead = 0; a.up = 0; a.y = a.y0; a.g.visible = true; a.g.rotation.set(0, 0, 0); if (!a.vine) a.g.position.set(0, 0, 0); } for (const p of pads) p.s = 0; for (const b of bones) b.got = false; lamps.forEach((l) => { if (l) { l.on = 0; } }); lamps[0].on = 1;
  for (const f of frogs) { f.t = -1; f.hide = 0; f.m.visible = true; f.m.position.set(f.x, 0.05, f.z); } for (const h of herons) { h.t = -1; h.g.visible = true; h.g.position.set(h.x, 0, h.z); h.g.rotation.z = 0; } lensD.length = 0; fdD.length = 0;
  camera.position.set(2, 5, 19); look.set(3, 4, 0);
}
function startGame() { hint('h_start'); if (easy) hint(sh.isTouch ? 'h_easy_t' : 'h_easy', false); audio.bark(); dog.bark(); }
function finish() { const n = 1 + (G.bones >= bones.length * 0.5 ? 1 : 0) + (G.falls <= 4 ? 1 : 0), dry = G.falls === 0, allG = G.gold === golds.length; record(11, n, Math.max(0, 3600 - G.time) + G.gold * 50, sh.clock(G.time), (dry ? 1 : 0) + (allG ? 1 : 0)); sh.finish(T('winT'), T('winX', sh.clock(G.time), G.bones, bones.length, G.falls, G.best, sh.stars(n), G.gold, golds.length, (dry ? T('medalDry') : '') + (allG ? T('medalGold') : ''))); }

// ------------------------------------------------------------------ the leash
function best() {                                               // the branch the leash would catch now
  let bi = -1, bs = 1e9; const dir = Math.abs(P.vx) > 1.5 ? Math.sign(P.vx) : P.face;
  anch.forEach((a, i) => { if (a.dead > 0 || (a.sky && G.combo < 6 && P.rope !== i)) return; const dx = a.x - P.x, dy = a.y - P.y, d = Math.hypot(dx, dy); if (d > REACH || dy < 1.4) return; const s = d + (dx * dir < -1.2 ? 8 : 0) - (dx * dir > 0 ? 1.5 : 0) + (i === P.last && G.t - P.lastT < 0.5 ? 6 : 0); if (s < bs) { bs = s; bi = i; } });
  return bi;
}
function jump() { if (sh.mode !== 'play' || P.stun > 0 || P.sink > 0 || !(P.on >= 0 || P.pad >= 0 || P.air < 0.09)) return false; P.vy = JUMP; P.on = -1; P.pad = -1; P.air = 1; if (audio.on) audio.jump(); hint('h_grab'); return true; }
function press(buffered = false) {
  if (sh.mode !== 'play' || P.stun > 0 || P.sink > 0) return;
  if (!buffered && jump()) { P.want = 0.9; P.wantJ = true; return; }
  const i = best(); if (i < 0) { if (!buffered) { P.want = 0.45; P.wantJ = false; } return; }
  P.want = 0; const a = anch[i]; a.shake = 1; for (let k = 0; k < 12; k++) pFx.spawn(a.x + (Math.random() - 0.5) * 2.4, a.y + 0.4 + Math.random() * 1.6, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.6, -0.4 - Math.random(), (Math.random() - 0.5), 1.6 + Math.random(), 0.11, 0.07, 0.3 + Math.random() * 0.25, 0.5, 0.12, 1, 2.2, 1.6); P.rope = i; P.L = clamp(Math.hypot(a.x - P.x, a.y - P.y), 2.4, REACH); P.ropeK = 0; P.hung = 0; G.combo++; G.best = Math.max(G.best, G.combo); if (G.combo >= 2) pick(T('combo', G.combo), 1.2); if (audio.on) { audio.whoosh(); audio.tone(660 * Math.pow(1.06, Math.min(12, G.combo)), 0.07, 'triangle', 0.09, 1.4, 0.07); } buzz(15); if (a.dry) hint('h_dry'); else if (i >= 1) hint('h_reel');
}
function release(boost = true) {
  if (P.rope < 0) return; P.retr = 0.22; P.rx = anch[P.rope].x; P.ry = anch[P.rope].y; P.last = P.rope; P.lastT = G.t; P.rope = -1; if (boost && P.vy > 0) { P.vx *= 1.12; P.vy = P.vy * 1.12 + 1.2; } if (boost) hint('h_chain'); if (audio.on) audio.whoosh();
}

// ------------------------------------------------------------------ one step
function bounce(s) { P.vy = 15.5; s.k = 1; release(false); pick(T('boing')); hint('h_shroom'); buzz(20); if (audio.on) audio.tone(220, 0.25, 'sine', 0.2, 2.2); }
function physics(dt, ix, iy) {
  const py = P.y, px = P.x;
  if (P.on >= 0 || P.pad >= 0) {                               // on the ground: run
    const tv = ix * RUN; P.vx += (tv - P.vx) * Math.min(1, dt * (G.storm > 0.5 && P.on >= 0 ? 2.2 : 12)); P.x += P.vx * dt; P.vy = 0; if (Math.abs(ix) > 0.1) P.face = Math.sign(ix); P.air = 0;
    if (P.on >= 0) { const [x0, x1, top] = PLAT[P.on]; P.y = top; if (P.x < x0 - 0.35 || P.x > x1 + 0.35) P.on = -1; }
    else { const p = pads[P.pad]; if (p.kind === 0) { p.s += dt * 0.42; hint('h_pad'); } else if (p.kind === 1) P.x += p.v * dt; else if (p.kind === 3) { p.t += dt; hint('h_croc'); if (p.t > 1.15) { p.t = 0; p.snap = 1; P.pad = -1; P.air = 1; P.vy = 13.5; P.vx = -3.5; P.stun = 0.45; G.combo = 0; pick(T('croc')); buzz([60, 40, 60]); sh.flash(); if (audio.on) { audio.yelp(); audio.splash(0.4); } wave(p.x, 0, 1); return; } } else hint('h_turtle'); P.y = p.top - p.s; if (Math.abs(P.x - p.x) > p.hw + 0.05) P.pad = -1; else if (p.s > 0.5) { P.pad = -1; P.y = -0.2; } }
    if (P.on === CAT_I && P.x > CATX - 0.6 && P.x < CATX + 1.2) { P.on = -1; P.air = 1; P.vx = 10.5; P.vy = 16.5; P.face = 1; G.catK = 1; pick(T('whee')); buzz(40); if (audio.on) { audio.whoosh(); audio.tone(300, 0.3, 'sine', 0.2, 3); } return; }
    if (P.x < -5.5) { P.x = -5.5; P.vx = 0; }
    if (P.on >= 0) for (const m of shrooms) if (Math.abs(P.x - m.x) < 0.7 && Math.abs(m.y - 0.75 - P.y) < 0.2) { P.on = -1; P.air = 1; bounce(m); }
    return;
  }
  P.air += dt; P.vy -= GRAV * dt; P.autoCd = Math.max(0, (P.autoCd || 0) - dt);
  if (easy && P.rope < 0 && P.autoCd <= 0 && P.vy < 2 && P.air > 0.12) { const i = best(); if (i >= 0 && !anch[i].hi && anch[i].x > P.x - 0.5) press(true); }
  if (P.x > WIND[0] && P.x < WIND[1]) P.vx -= 12 * G.gust * dt;
  if (Math.abs(P.x - FALLX) < 1.15) { G.wetT = 4; if (P.rope < 0) { P.vy -= 36 * dt; P.vx *= 1 - 2.5 * dt; } else P.vy -= 5 * dt; } if (P.want > 0 && P.rope < 0) { P.want -= dt; if (!held) P.want = 0; else if (!P.wantJ || P.vy < 2.5) press(true); if (P.want <= 0 && P.want > -1 && P.rope < 0 && held && !P.wantJ) { P.want = -2; hint('h_miss'); if (audio.on) audio.tone(180, 0.08, 'square', 0.05); } }
  if (P.rope >= 0) {
    const a = anch[P.rope]; P.vx += ix * 8.5 * dt; P.L = clamp(P.L - iy * 4 * dt, 2.4, REACH); P.vx *= 1 - 0.12 * dt; P.vy *= 1 - 0.12 * dt; P.x += P.vx * dt; P.y += P.vy * dt;
    const dx = P.x - a.x, dy = P.y - a.y, d = Math.hypot(dx, dy); if (d > P.L) { const nx = dx / d, ny = dy / d, vr = P.vx * nx + P.vy * ny; P.x = a.x + nx * P.L; P.y = a.y + ny * P.L; if (vr > 0) { P.vx -= vr * nx; P.vy -= vr * ny; } }
    if (Math.abs(P.vx) > 0.5) P.face = Math.sign(P.vx); P.hung += dt;
    if (a.dry) { a.t += dt; if (a.t > 1.5) { a.dead = 5; a.t = 0; release(false); pick(T('crack')); buzz([30, 30, 60]); if (audio.on) audio.crack(); for (let i = 0; i < 16; i++) pFx.spawn(a.x + (Math.random() - 0.5), a.y + Math.random() * 0.5, (Math.random() - 0.5), (Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 2, 1, 0.1, 0.03, 0.6, 0.58, 0.52, 1, 10, 0.5); } }
  } else { if (ix * P.vx < 0 || Math.abs(P.vx) < RUN) P.vx += ix * 7 * dt; P.vx *= 1 - 0.2 * dt; P.x += P.vx * dt; P.y += P.vy * dt; if (Math.abs(ix) > 0.1) P.face = Math.sign(ix); }
  if (P.x < -5.5) { P.x = -5.5; P.vx = Math.abs(P.vx) * 0.3; } if (P.x > END + 5.2) { P.x = END + 5.2; P.vx = -Math.abs(P.vx) * 0.2; }
  // landings: islands (and the deck) from above; the muddy side of an island stops her
  if (P.vy <= 0) {
    PLAT.forEach(([x0, x1, top], i) => { if (P.on < 0 && P.x > x0 - 0.3 && P.x < x1 + 0.3 && py >= top - 0.02 && P.y <= top) { P.y = top; P.on = i; P.vy = 0; G.combo = 0; release(false); if (audio.on) audio.land(); for (let k = 0; k < 6; k++) pFx.spawn(P.x, top + 0.05, 0.2, (Math.random() - 0.5) * 2, Math.random(), 0.3, 0.5, 0.12, 0.3, 0.5, 0.48, 0.36, 0.5, 1, 1);
      if (PLAT[i][3] && P.cp !== i && i > P.cp) { P.cp = i; lamps[i].on = 1; pick(T('cp')); hint('h_cp'); if (audio.on) audio.chime(2); } if (i === PLAT.length - 1) { sh.mode = 'win'; G.endT = 0; for (const id of [...HUD, 'hint', 'pick']) $(id).style.opacity = 0; if (audio.on) audio.fanfare(); } } });
    if (P.on < 0) pads.forEach((p, i) => { const top = p.top - p.s; if (Math.abs(P.x - p.x) < p.hw && py >= top - 0.02 && P.y <= top && p.s < 0.4) { P.y = top; P.pad = i; P.vy = 0; G.combo = 0; release(false); splash(p.x, 6); if (audio.on) audio.land(); } });
    if (P.on < 0 && P.pad < 0) for (const s of shrooms) if (Math.abs(P.x - s.x) < 0.95 && py >= s.y - 0.05 && P.y <= s.y) { P.y = s.y; bounce(s); }
    if (P.on < 0 && P.pad < 0 && P.vy <= 0 && Math.abs(P.x - WEB.x) < WEB.hw && py >= WEB.y - 0.02 && P.y <= WEB.y) { P.y = WEB.y; P.vy = 14.5; G.webK = 1; release(false); pick(T('boing')); hint('h_web'); buzz(20); if (audio.on) audio.tone(330, 0.3, 'sine', 0.2, 2.4); }
  }
  if (P.on < 0) for (const [x0, x1, top] of PLAT.slice(0, -1)) if (P.y < top - 0.25 && ((px <= x0 - 0.4 && P.x > x0 - 0.4) || (px >= x1 + 0.4 && P.x < x1 + 0.4)) ) { P.x = px; P.vx *= -0.2; }
  for (const [tx, a, b] of THORN) if (Math.abs(P.x - tx) < 0.95 && P.y > a - 0.5 && P.y < b + 0.2 && P.stun <= 0) { release(false); P.vx = (P.x < tx ? -1 : 1) * 6.5; P.vy = 3; P.stun = 0.6; pick(T('ouch')); sh.flash(); buzz([60, 40, 60]); if (audio.on) audio.yelp(); }
  if (P.y < WATER + 0.12) { release(false); G.combo = 0; P.sink = 1.0; P.vx = 0; P.vy = 0; G.falls++; G.wetT = 7; flyDrops(P.x); splash(P.x); pick(T('splash')); buzz(80); if (audio.on) audio.splash(); }
}
function step(dt) {
  G.t += dt; const play = sh.mode === 'play', win = sh.mode === 'win'; RU.uTime.value = G.t; const st = sh.stick(), ix = play && P.stun <= 0 ? st.x : 0, iy = play ? st.y : 0; P.stun = Math.max(0, P.stun - dt);
  { const up = play && st.y > 0.55; if (up && !P.upPrev) jump(); P.upPrev = up; }
  if (play) { G.time += dt; if (P.sink > 0) { P.sink -= dt; P.y -= dt * 0.9; if (P.sink <= 0) toCp(); } else { const n = Math.max(1, Math.ceil(dt / 0.009)); for (let i = 0; i < n && sh.mode === 'play' && P.sink <= 0; i++) physics(dt / n, ix, iy); }
    for (const b of bones) if (!b.got && Math.abs(b.x - P.x) < 1.0 && Math.abs(b.y - P.y - 0.4) < 1.1) { b.got = true; G.bones++; if (audio.on) audio.pickup('bone'); for (let i = 0; i < 8; i++) pGlow.spawn(b.x, b.y, 0.2, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0, 0.5, 0.18, 0.02, 4, 3, 1, 1, 0, 1); }
    for (const b of golds) if (!b.got && Math.abs(b.x - P.x) < 1.1 && Math.abs(b.y - P.y - 0.4) < 1.2) { b.got = true; G.gold++; pick(T('gold', G.gold, golds.length), 1.6); buzz([20, 20, 40]); if (audio.on) { audio.pickup('bone'); audio.chime(4); } for (let i = 0; i < 22; i++) pGlow.spawn(b.x, b.y, 0.2, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, 0, 0.8, 0.24, 0.02, 5, 3.4, 0.8, 1, 0, 1); }
    { const g = sm(0.25, 0.6, Math.sin(G.t * 1.3)), was = G.gust; G.gust = g; if (P.x > WIND[0] - 16 && P.x < WIND[1]) { hint('h_wind'); if (g > 0.3 && was <= 0.3 && audio.on) audio.whoosh(); } }
    if (P.x > 272 && P.x < 290) hint('h_fork'); if (P.x > 366 && P.x < 378) hint('h_cat'); if (P.x > 394 && P.x < 406) hint('h_fall'); if (P.x > 300 && P.x < 318) hint('h_log');
    let z = 0; for (let i = 0; i < ZONES.length; i++) if (P.x >= ZONES[i]) z = i; if (z > G.zone && (P.on >= 0 || G.zone < 0)) { G.zone = z; sh.place(T('zoneK'), T('zones')[z]); }
    for (const [tx] of THORN) if (Math.abs(tx - P.x) < 12) hint('h_thorn'); }
  else if (sh.mode === 'title') { P.vx = 0; }
  // branches, pads, toadstools, lanterns
  target = play && P.rope < 0 && P.sink <= 0 ? best() : -1;
  anch.forEach((a, i) => { if (a.vine) { const th = 0.33 * Math.sin(G.t * 0.95 + a.ph); a.x = a.x0 + Math.sin(th) * a.len; a.y = VTOP - Math.cos(th) * a.len; a.g.rotation.z = th; a.glow.position.set(a.x, a.y, 0.05); if (play && Math.abs(a.x0 - P.x) < 12) hint('h_vine'); a.glow.scale.setScalar((i === target ? 1.5 : 1) * (1 + 0.15 * Math.sin(G.t * 3 + i))); return; }
    if (a.dead > 0) { a.dead -= dt; a.g.visible = a.dead < 0.6; a.g.position.y = a.dead > 4 ? -(5 - a.dead) * 6 : 0; if (a.dead <= 0) a.t = 0; } else { a.shake = Math.max(0, a.shake - dt * 2.2); a.g.visible = true; a.g.position.y = Math.sin(a.shake * 34) * 0.07 * a.shake; if (P.rope !== i) a.t = Math.max(0, a.t - dt * 0.6); }
    a.g.rotation.z = a.dry && a.t > 0.3 && P.rope === i ? Math.sin(G.t * 45) * 0.006 * a.t : 0; a.glow.visible = a.g.visible; a.glow.scale.setScalar((i === target ? 1.5 : 1) * (1 + 0.15 * Math.sin(G.t * 3 + i)));
    if (a.sway) { a.x = a.x0 + Math.sin(G.t * 1.5 + a.ph) * (0.6 + 1.3 * G.gust); a.g.position.x = a.x - a.x0; a.glow.position.x = a.x; }
    if (a.lift) { a.up = clamp(a.up + (P.rope === i ? 2.3 : -1.5) * dt, 0, 3.4); a.y = a.y0 + a.up; a.g.position.y += a.up; a.glow.position.y = a.y; if (P.rope === i) hint('h_lift'); }
    if (a.sky) { const on = G.combo >= 6 || P.rope === i; a.g.visible = on && a.dead <= 0; a.glow.visible = a.g.visible; if (on && play && P.x > 330 && P.x < 352) hint('h_sky', false); } });
  if (target >= 0) { ring.visible = true; ring.position.set(anch[target].x, anch[target].y, 0.1); ring.scale.setScalar(1 + 0.12 * Math.sin(G.t * 9)); ring.rotation.z = G.t * 2; } else ring.visible = false;
  pads.forEach((p, i) => { const near = Math.abs(p.x - camera.position.x) < 24;      // the log pushes a bow wave, the turtle and the crocodile stir the water as they move
    if (p.kind === 0) { if (P.pad !== i) p.s = Math.max(0, p.s - dt * 0.35); }
    else if (p.kind === 1) { const a = G.t * 0.45 + p.ph; p.x = p.x0 + Math.sin(a) * p.amp; p.v = Math.cos(a) * p.amp * 0.45; p.m.rotation.x = Math.sin(G.t * 0.8) * 0.06; if (Math.abs(p.v) > 0.3 && near) { p.wk = (p.wk || 0) - dt; if (p.wk <= 0) { p.wk = 1.5; wake(p.x + Math.sign(p.v) * 1.85, 0.11); } } }
    else if (p.kind === 3) { if (P.pad !== i) p.t = Math.max(0, p.t - dt * 2); p.snap = Math.max(0, p.snap - dt * 1.3); const u = p.m.userData; u.jaw.rotation.z = Math.max(p.snap > 0 ? Math.sin(Math.min(1, p.snap * 1.5) * Math.PI) * 0.8 : 0, sm(0.45, 1.15, p.t) * 0.2); u.eyes.scale.y = p.t > 0.3 || p.snap > 0 || (G.t * 0.6 + p.ph) % 4.3 < 0.35 ? 1 : 0.08; const stir = p.snap > 0 ? 2 : (G.t * 0.6 + p.ph) % 4.3 < 0.35 ? 1 : 0; if (stir > (p.st || 0) && near) wake(p.x + 1.9, stir > 1 ? 0.2 : 0.08); p.st = stir; if (play && Math.abs(p.x - P.x) < 9) hint('h_croc'); }
    else { const c = (G.t + p.ph) % 6.5; p.s = c < 4 ? 0 : 0.95 * Math.sin((c - 4) / 2.5 * Math.PI); const ph2 = c < 2 ? 0 : c < 4 ? 1 : c < 5.2 ? 2 : 3; if (ph2 !== p.st && near) wake(p.x + (ph2 === 1 ? 1.3 : 0), ph2 > 1 ? 0.14 : 0.08); p.st = ph2; if (c > 3.1 && c < 4.2 && Math.random() < dt * 14) pFx.spawn(p.x + (Math.random() - 0.5) * 1.6, 0.05, 0.5 + Math.random() * 0.5, 0, 0.5, 0, 0.6, 0.04, 0.1, 0.8, 0.9, 0.85, 0.7, -1, 0); }
    p.m.position.set(p.x, p.my - p.s + Math.sin(G.t * 1.3 + i) * 0.015, 0); p.m.rotation.z = Math.sin(G.t * 1.1 + i) * 0.03; });
  G.catK = Math.max(0, G.catK - dt * 1.2); G.webK = Math.max(0, G.webK - dt * 2); G.wetT = Math.max(0, G.wetT - dt);
  { let n = 0; for (const b of golds) { if (b.got) continue; M4.makeRotationY(G.t * 2.6 + b.x).scale(V.set(1.7, 1.7, 1.7)).setPosition(b.x, b.y + Math.sin(G.t * 2.4 + b.x) * 0.14, 0); goldMesh.setMatrixAt(n++, M4); if (Math.random() < dt * 3 && Math.abs(b.x - P.x) < 30) pGlow.spawn(b.x + (Math.random() - 0.5) * 0.8, b.y + (Math.random() - 0.5) * 0.8, 0.2, 0, 0.3, 0, 0.7, 0.02, 0.14, 5, 3.6, 0.8, 0.9, 0, 0); } goldMesh.count = n; goldMesh.instanceMatrix.needsUpdate = true; }
  { let n = 0; if (easy && play && P.rope >= 0) { let x = P.x, y = P.y + 0.4, vx = P.vx, vy = P.vy; if (vy > 0) { vx *= 1.12; vy = vy * 1.12 + 1.2; } for (let k = 0; k < 16; k++) { for (let q = 0; q < 4; q++) { vy -= GRAV * 0.02; vx *= 1 - 0.2 * 0.02; x += vx * 0.02; y += vy * 0.02; } if (y < 0.2) break; const sc = 1 - k * 0.04; dots.setMatrixAt(n++, M4.makeScale(sc, sc, sc).setPosition(x, y, 0.1)); } } dots.count = n; dots.instanceMatrix.needsUpdate = true; }
  for (const s of shrooms) { s.k = Math.max(0, s.k - dt * 2.5); const q = Math.sin(s.k * 9) * s.k * 0.35; s.m.scale.set(1 + q, 1 - q, 1 + q); }
  lamps.forEach((l) => { if (!l) return; const t = l.on ? 1 : 0, v = l.glass.material.emissiveIntensity; l.glass.material.emissiveIntensity = lerp(v, t * 3.2, Math.min(1, dt * 4)); });
  { let b = null; for (const l of lamps) if (l && l.glass.material.emissiveIntensity > 0.02 && (!b || Math.abs(l.x - P.x) < Math.abs(b.x - P.x))) b = l; if (b) lampL.position.set(b.x, b.y, -0.5); lampL.intensity = b ? b.glass.material.emissiveIntensity * 3 : 0; }
  { let n = 0; for (const b of bones) { if (b.got) continue; M4.makeRotationY(G.t * 2 + b.x).setPosition(b.x, b.y + Math.sin(G.t * 2.4 + b.x) * 0.12, 0); boneMesh.setMatrixAt(n++, M4); } boneMesh.count = n; boneMesh.instanceMatrix.needsUpdate = true; }
  for (const r of rings) { r.t += dt; const k = r.t / 1.4; r.m.material.opacity = k < 1 ? (1 - k) * 0.6 : 0; r.m.scale.setScalar(0.4 + k * 2.6); }
  // ---- Łatka and the leash
  const swinging = P.rope >= 0, grounded = P.on >= 0 || P.pad >= 0, a = swinging ? anch[P.rope] : null;
  const lean = swinging ? Math.atan2(a.x - P.x, a.y - P.y) + clamp(P.vx * 0.035, -0.45, 0.45) : 0; outer.rotation.z += (-lean - outer.rotation.z) * Math.min(1, dt * 14);
  const hop = win ? Math.abs(Math.sin(G.endT * 7)) * 0.3 : 0; outer.position.set(P.x, P.y + hop + (swinging ? 0.45 : 0), 0); inner.position.y += ((swinging ? -0.62 : 0) - inner.position.y) * Math.min(1, dt * 12);
  const yaw = win ? -0.4 : P.face * Math.PI / 2 * 0.92; inner.rotation.y += (yaw - inner.rotation.y) * Math.min(1, dt * 12);
  const pitch = swinging ? -0.85 * P.ropeK : grounded ? 0 : clamp(-P.vy * 0.035, -0.5, 0.5); dog.root.rotation.x += (pitch - dog.root.rotation.x) * Math.min(1, dt * 10); dog.root.rotation.z = P.stun > 0 ? Math.sin(G.t * 40) * 0.2 : 0;
  dog.animate(dt, { fly: grounded || !play ? 0 : clamp(Math.hypot(P.vx, P.vy) / 11, 0, 1), speed: grounded ? Math.abs(P.vx) : swinging ? 2 : 0, grounded, vy: swinging ? -7 : P.vy, sit: sh.mode === 'title' ? 1 : 0, happy: win ? 1 : swinging ? 0.8 : 0.3, pant: !play, lookX: 0 });
  outer.visible = P.sink <= 0.55 || P.sink > 0.999;
  { let gy = WATER + 0.03; for (const [x0, x1, top] of PLAT) if (P.x > x0 - 0.5 && P.x < x1 + 0.5 && top <= P.y + 0.1) gy = top + 0.03; for (const q of pads) if (Math.abs(q.x - P.x) < 1) gy = Math.max(gy, 0.4 - q.s); const h = Math.max(0, P.y - gy), k = 1 / (1 + h * 0.16); blob.position.set(P.x, gy, 0); blob.scale.setScalar(0.7 + h * 0.07); blob.material.opacity = 0.5 * k; blob.visible = outer.visible; }
  if (play && !grounded && Math.hypot(P.vx, P.vy) > 9 && Math.random() < dt * 40) pFx.spawn(P.x + (Math.random() - 0.5) * 0.4, P.y + 0.3 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3, -P.vx * 0.1, -P.vy * 0.1, 0, 0.35, 0.07, 0.01, 1, 1, 0.9, 0.5, 0, 1);
  outer.updateMatrixWorld(true); dog.head.localToWorld(V.set(0, -0.035, 0.11)); const mx = V.x, my = V.y;
  if (swinging) { P.ropeK = Math.min(1, P.ropeK + dt * 7); drawLeash(mx, my, a.x, a.y, P.ropeK, P.L - Math.hypot(a.x - P.x, a.y - P.y) - 0.05, P.hung); if (P.hung > 0.25) hint('h_swing'); }
  else if (P.retr > 0) { P.retr -= dt; drawLeash(mx, my, P.rx, P.ry, Math.max(0.02, P.retr / 0.22), 0.6, 0); }
  else leash.visible = false;
  // wet after a splash or the waterfall: darker coat, drips
  { const w = Math.min(1, G.wetT / 2); if (Math.abs(w - (G.wetShown || 0)) > 0.02) { G.wetShown = w; for (const q of dogMats) q.m.color.copy(q.c).multiplyScalar(1 - 0.4 * w); } if (w > 0 && outer.visible && Math.random() < dt * 22 * w) pFx.spawn(P.x + (Math.random() - 0.5) * 0.8, P.y + 0.5 + Math.random() * 0.4, (Math.random() - 0.5) * 0.4, P.vx * 0.3, 0, 0, 0.6, 0.05, 0.03, 0.7, 0.8, 0.85, 0.8, 12, 0); }
  // the catapult, the web, the waterfall, the wind
  catG.rotation.z = G.catK > 0 ? G.catK * 0.55 + Math.sin(G.catK * 14) * 0.3 * G.catK : Math.sin(G.t * 1.2) * 0.012;
  webG.position.y = WEB.y - Math.sin(G.webK * Math.PI) * 0.55 * G.webK + Math.sin(G.t * 1.7) * 0.02; fallTex.offset.y = (G.t * 0.9) % 1;
  if (Math.abs(camera.position.x - FALLX) < 40) { for (let k = 0; k < 3; k++) if (Math.random() < dt * 60) pFx.spawn(FALLX + (Math.random() - 0.5) * 2.6, 0.2 + Math.random() * 0.6, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 3, 1 + Math.random() * 2.5, (Math.random() - 0.5) * 2, 0.9, 0.2, 0.7, 0.9, 0.95, 1, 0.5, 2, 0.5); if (Math.random() < dt * 2.5) wave(FALLX + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.2, 1.2); }
  if (G.gust > 0.2 && Math.abs(camera.position.x - (WIND[0] + WIND[1]) / 2) < 40) for (let k = 0; k < 2; k++) if (Math.random() < dt * 50 * G.gust) { const lf = Math.random() < 0.3; pFx.spawn(WIND[0] + Math.random() * (WIND[1] - WIND[0] + 6), 1 + Math.random() * 12, (Math.random() - 0.5) * 3, -15 - Math.random() * 6, (Math.random() - 0.5) * 1.5, 0, 0.7, lf ? 0.12 : 0.05, lf ? 0.1 : 0.03, lf ? 0.4 : 1, lf ? 0.55 : 1, lf ? 0.15 : 1, lf ? 1 : 0.45, 0.5, 0); }
  // frogs hop off their pads when Łatka comes near; herons fly up; dragonflies; a fish now and then
  for (const f of frogs) { if (f.t >= 0) { f.t += dt; const k = f.t / 0.55; f.m.position.set(f.x + Math.cos(f.ry) * k * 0.6, 0.05 + Math.sin(Math.PI * Math.min(1, k)) * 0.75, f.z - Math.sin(f.ry) * k * 1.5 + k * 0.6); f.m.rotation.z = 0.5 - k * 1.3; if (k >= 1) { f.t = -1; f.hide = 9 + Math.random() * 6; f.m.visible = false; wave(f.m.position.x, f.m.position.z, 0.9); for (let i = 0; i < 5; i++) pFx.spawn(f.m.position.x, 0.1, f.m.position.z, (Math.random() - 0.5) * 1.5, 1.5 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5, 0.5, 0.06, 0.02, 0.7, 0.8, 0.6, 0.8, 12, 0.3); if (audio.on && Math.abs(f.x - P.x) < 14) audio.tone(520, 0.07, 'sine', 0.06, 0.5); } }
    else if (f.hide > 0) { f.hide -= dt; if (f.hide <= 0 && Math.abs(f.x - P.x) > 6) { f.m.visible = true; f.m.position.set(f.x, 0.05, f.z); f.m.rotation.z = 0; } else if (f.hide <= 0) f.hide = 1; }
    else { const br = 1 + Math.max(0, Math.sin(G.t * 2.2 + f.x)) * 0.06; f.m.scale.set(1, br, 1); if (play && Math.abs(f.x - P.x) < 3 && P.y < 5.5) { f.t = 0; f.m.scale.set(1, 1, 1); } } }
  for (const h of herons) { if (h.t < 0) { h.wings[0].rotation.x = -1.35; h.wings[1].rotation.x = 1.35; h.g.rotation.y = Math.sin(G.t * 0.3 + h.x) * 0.3; if (play && P.x > h.x - 11 && P.x < h.x + 4) { h.t = 0; if (audio.on && Math.abs(h.x - P.x) < 16) audio.whoosh(); wave(h.x, h.z, 1.4); } }
    else if (h.t < 8) { h.t += dt; const v = Math.min(1, h.t / 1.2), fl = Math.sin(h.t * 8.5); h.g.position.x += dt * (2 + 6 * v); h.g.position.y += dt * (0.8 + 2.6 * v); h.g.position.z -= dt * 1.6 * v; h.g.rotation.z = 0.3 * v; h.g.rotation.y = 0; h.wings[0].rotation.x = -0.15 - fl * 0.8; h.wings[1].rotation.x = 0.15 + fl * 0.8; if (h.t >= 8) h.g.visible = false; } }
  flies.forEach((f, i) => { const t = G.t * f.sp + f.ph, dart = Math.floor(t * 0.5), hx = Math.sin(dart * 12.9898) * 2.6, hz = Math.sin(dart * 78.233) * 1.4, k = sm(0, 0.25, (t * 0.5) % 1), px2 = Math.sin((dart - 1) * 12.9898) * 2.6, pz2 = Math.sin((dart - 1) * 78.233) * 1.4, x = f.x + lerp(px2, hx, k), z = f.z + lerp(pz2, hz, k), y = f.y + Math.sin(t * 2.1) * 0.25;
    E3.set(0, Math.atan2(-(hz - pz2), hx - px2), 0); Q.setFromEuler(E3); flyB.setMatrixAt(i, M4.compose(V.set(x, y, z), Q, ONE)); E3.set(Math.sin(G.t * 70 + i) * 0.5, E3.y, 0); Q.setFromEuler(E3); flyW.setMatrixAt(i, M4.compose(V, Q, ONE)); }); flyB.instanceMatrix.needsUpdate = true; flyW.instanceMatrix.needsUpdate = true;
  { const u = fish.userData; u.t += dt; if (u.t > u.next) { u.t = 0; u.next = 3 + Math.random() * 5; u.x = camera.position.x + (Math.random() - 0.5) * 22; u.z = -1.8 - Math.random() * 4; u.d = Math.random() < 0.5 ? 1 : -1; wave(u.x, u.z, 1.1); } const k = u.t / 0.75; fish.visible = k < 1; if (k < 1) { fish.position.set(u.x + u.d * k * 1.5, Math.sin(Math.PI * k) * 0.95 - 0.1, u.z); fish.rotation.set(0, u.d > 0 ? 0 : Math.PI, Math.cos(Math.PI * k) * 0.9); } else if (!u.done || u.done !== u.next) { u.done = u.next; wave(u.x + u.d * 1.5, u.z, 1.0); } }
  stepFly(dt); stepLens(dt); if (swellM && swellM.visible) { swellM.position.x = Math.round(camera.position.x * 6) / 6; G.swellT = (G.swellT || 0) - dt; if (!(G.swellT > 0)) swellM.visible = false; }
  // ---- the storm over the long flight: rain, dark light, lightning
  { const cx = camera.position.x, st = play || win ? sm(178, 188, cx) * (1 - sm(240, 250, cx)) : 0; G.storm = st; stormU.value.x = st; G.flash = Math.max(0, G.flash - dt * 4.2); stormU.value.y = G.flash; rain.visible = st > 0.02; bolt.visible = G.flash > 0.5;
    if (st > 0.02) { rain.material.opacity = 0.5 * st; const d = rain.userData.d, t = G.t; for (let i = 0; i < d.length; i++) { const q = d[i], x = cx - 23 + ((q[0] - t * 3) % 46 + 46) % 46, y = 17 - ((q[1] + t * 27 * q[3]) % 18), o = i * 6; rainP[o] = x; rainP[o + 1] = y; rainP[o + 2] = q[2]; rainP[o + 3] = x + 0.1; rainP[o + 4] = y + 0.85; rainP[o + 5] = q[2]; } rain.geometry.attributes.position.needsUpdate = true;
      if (play) { hint('h_storm'); G.wetT = Math.max(G.wetT, 1.6 * st); if (Math.random() < dt * 0.9 * st) drops(1, 0.7); if (Math.random() < dt * 9 * st) wave(cx + (Math.random() - 0.5) * 26, -2 + Math.random() * 5, 0.3); G.boltT -= dt;
        if (st > 0.5 && G.boltT <= 0) { G.boltT = 2.4 + Math.random() * 3.2; G.flash = 1; buzz(30); if (audio.on) { audio.crack(); audio.burst(70, 1.2, 1.5, 0.55, 'lowpass', 0.3, 0.6); }
          const p = bolt.geometry.attributes.position; let x = cx + (Math.random() - 0.3) * 30, y = 34; for (let k = 0; k < 10; k++) { const nx = x + (Math.random() - 0.5) * 3.2, ny = y - 3.2, w = 0.22, o = k * 6; p.setXYZ(o, x - w, y, -30); p.setXYZ(o + 1, x + w, y, -30); p.setXYZ(o + 2, nx + w, ny, -30); p.setXYZ(o + 3, x - w, y, -30); p.setXYZ(o + 4, nx + w, ny, -30); p.setXYZ(o + 5, nx - w, ny, -30); x = nx; y = ny; } p.needsUpdate = true; } } } }
  // ---- evening glow, lanterns, the torch
  { const tod = Math.max(0, todShown), eve = sm(0.55, 0.95, tod);
    glowM.emissiveIntensity = eve * 2.6; for (const m of lampions) m.material.color.copy(m.userData.c).multiplyScalar(0.35 + eve * (1.5 + 0.25 * Math.sin(G.t * 2.1 + m.userData.ph))); lampions.light.intensity = eve * 9;
    const far = P.x > END - 130 && !win && sh.mode !== 'title'; torch.visible = torchBeam.visible = far; if (far) { const sw = Math.sin(G.t * 2.6), d = Math.max(4, stas.position.x - P.x); torch.position.set(stas.position.x - 0.35, stas.position.y + 1.75 + sw * 0.25, stas.position.z + 0.55 + Math.cos(G.t * 2.6) * 0.2); torch.quaternion.copy(camera.quaternion); torch.scale.setScalar(clamp(d * 0.045, 0.7, 4.5) * (0.8 + 0.2 * Math.sin(G.t * 11))); torchBeam.position.copy(torch.position); torchBeam.rotation.set(0, 0, sw * 0.22 - 0.12); } }
  // ---- skimming the water: rings under her, and the mirror shows her more clearly
  { const low = !grounded && P.sink <= 0 ? sm(6, 1.5, P.y) : 0; uDog.value.set(P.x, 0, low); G.skimT -= dt; if (play && low > 0.85 && Math.abs(P.vx) > 3 && G.skimT <= 0) { G.skimT = 0.14; wave(P.x, 0, 0.6); for (let k = 0; k < 3; k++) pFx.spawn(P.x + (Math.random() - 0.5) * 0.5, 0.08, (Math.random() - 0.5) * 0.5, -P.vx * 0.2 + (Math.random() - 0.5), 1.2 + Math.random() * 1.2, (Math.random() - 0.5), 0.4, 0.07, 0.02, 0.75, 0.85, 0.8, 0.6, 9, 0.5); } }
  // ---- butterflies, parrots, the monkey
  for (const f of bflies) { const u = f.userData, t = G.t * u.sp + u.ph, bx = camera.position.x - 20 + (((u.ox - camera.position.x * 0.35) % 40) + 40) % 40; f.position.set(bx + Math.sin(t * 0.7) * 1.6, u.y + Math.sin(t * 1.3) * 0.6 + Math.sin(t * 4.1) * 0.12, u.z + Math.cos(t * 0.5) * 1.2); f.rotation.y = Math.cos(t * 0.7) > 0 ? 1.2 : -1.2; const fl = Math.sin(G.t * 20 + u.ph); u.a.rotation.y = fl; u.b.rotation.y = -fl; }
  for (const g of parrots) { const u = g.userData; if (u.t < 0) { g.visible = true; g.position.set(u.x, u.y + Math.sin(G.t * 2 + u.i) * 0.015, u.z); g.rotation.z = Math.sin(G.t * 1.1 + u.i) * 0.08; for (const w of u.wings) w.rotation.z = w.userData.s * -1.35; if (play && Math.abs(u.x - P.x) < 5.5 && Math.abs(u.y - P.y) < 9) { u.t = 0; if (audio.on) { audio.tone(1900, 0.12, 'sawtooth', 0.05, 0.7); audio.tone(2300, 0.1, 'sawtooth', 0.04, 0.8, 0.12); } } }
    else if (u.t < 3) { u.t += dt; const k = u.t; g.position.set(u.x + k * 4.5 + Math.sin(k * 3) * 0.5, u.y + k * 2.2 + k * k * 0.5, u.z - k * 3); for (const w of u.wings) w.rotation.z = w.userData.s * Math.sin(G.t * 26) * 0.9; g.rotation.z = -0.3; } else g.visible = false; }
  { const u = monkey.userData, want = Math.min(camera.position.x + 9, END - 15); G.mkT += dt; if (G.mkT > 0.9 && want > G.mkX + 3) { G.mkFrom = G.mkX; G.mkX = Math.max(want, G.mkX + 5) + Math.random() * 2; G.mkT = 0; }
    const k = Math.min(1, G.mkT / 0.9), hang = k >= 1, x = lerp(G.mkFrom, G.mkX, k * k * (3 - 2 * k)), air = Math.sin(k * Math.PI), sw = hang ? Math.sin(G.t * 1.7 + x) * 0.17 * Math.min(1, (G.mkT - 0.9) * 2 + 0.3) : 0, scr = hang && (G.t + x) % 7 < 1.6;
    monkey.position.set(x, 11.2 + Math.sin(x * 0.37) * 0.7 + air * 1.2, -6.5); monkey.rotation.z = hang ? sw : -0.75 * air; u.vine.visible = hang; u.vine.position.copy(monkey.position); u.vine.rotation.z = -sw * 0.25;
    const L = (o, ax, v) => { o.rotation[ax] += (v - o.rotation[ax]) * Math.min(1, dt * 10); };
    L(u.sh[1], 'z', hang ? 3.08 : 2.5); L(u.sh[1], 'x', hang ? 0 : -0.7); L(u.el[1], 'x', hang ? -0.08 : -0.5);
    L(u.sh[0], 'z', hang ? (scr ? -2.35 : -0.22) : -2.5); L(u.sh[0], 'x', hang ? (scr ? -0.3 : -0.25) : -0.7); L(u.el[0], 'x', hang ? (scr ? -2.0 + Math.sin(G.t * 15) * 0.25 : -0.7) : -0.4);
    u.hip.forEach((h, i) => { L(h, 'x', hang ? -1.15 + Math.sin(G.t * 1.7 + i) * 0.08 : 0.5 - i * 0.5); L(u.kn[i], 'x', hang ? 1.75 : 0.5); });
    u.tail.forEach((t, i) => { t.rotation.x = (hang ? 0.3 : 0.12) + 0.1 * Math.sin(G.t * 1.6 - i * 0.7); }); u.head.rotation.y = hang ? Math.sin(G.t * 0.6) * 0.5 : 0; u.head.rotation.x = scr ? 0.2 : 0; }
  // ---- Staś, the end
  { const u = stas.userData, wave = win || P.x > END - 22; u.arms.forEach((ar, i) => { const s = i ? 1 : -1, t = wave ? s * (2.5 + Math.sin(G.t * 9 + i) * 0.35) : s * 0.18; ar.rotation.z += (t - ar.rotation.z) * Math.min(1, dt * 7); }); u.eyes.scale.y = G.t % 3.7 < 0.12 ? 0.12 : 1; stas.position.y = PLAT[PLAT.length - 1][2] + (win ? Math.abs(Math.sin(G.endT * 6)) * 0.14 : 0); }
  if (win) { G.endT += dt; P.vx = 0; if (Math.random() < dt * 30) pGlow.spawn(P.x + (Math.random() - 0.5) * 6, P.y + Math.random() * 4, 0.5, (Math.random() - 0.5), 1 + Math.random(), 0, 1.2, 0.2, 0.02, 4, 3 * Math.random() + 1, 1, 1, 1, 1); if (G.endT > 4.5 && $('end').classList.contains('hidden')) finish(); }
  // fireflies, midges over the water
  for (let k = 0; k < 5; k++) if (Math.random() < dt * (2.8 + 13 * sm(0.55, 1, todShown))) pGlow.spawn(camera.position.x + (Math.random() - 0.5) * 34, 0.4 + Math.random() * 9, -8 + Math.random() * 10, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 3.5, 0.02, 0.09, 2.2, 3.2, 0.7, 0.9, 0, 0);
  if (Math.random() < dt * 0.6) { const r = rings.reduce((q, b) => (q.t > b.t ? q : b)); r.t = 0.5; r.m.position.x = camera.position.x + (Math.random() - 0.5) * 24; r.m.position.z = -2 - Math.random() * 6; wave(r.m.position.x, r.m.position.z, 0.5); }
  pFx.update(dt); pGlow.update(dt); hud();
  // ---- camera, light, sound
  const wide = Math.min(1, camera.aspect / 1.6), dist = 17 / wide;
  if (sh.mode === 'title') { V.set(4, 2.2, 13 / wide); look.lerp(V2.set(5, 3.4, 0), Math.min(1, dt * 3)); }
  else if (win) { V.set(P.x - 1, P.y + 2.2, 11 / wide); look.lerp(V2.set(P.x + 0.5, P.y + 1.2, 0), Math.min(1, dt * 3)); }
  else { const lx = P.x + clamp(P.vx * 0.45, -3, 4) + 2.5, ly = clamp(P.y * 0.55 + 3.6, 4.4, 10 + sm(10, 14.5, P.y) * 3.2); V.set(lx, Math.max(1.5, ly - 2.6), dist); look.lerp(V2.set(lx, ly, 0), Math.min(1, dt * 5)); }
  camera.position.lerp(V, Math.min(1, dt * 4)); camera.lookAt(look);
  { const tod = clamp(camera.position.x / END, 0, 1); if (Math.abs(tod - todShown) > 0.003 || G.storm > 0 || G.stormWas) { todShown = tod; const q = Math.min(1, Math.floor(tod * 2)), f = tod * 2 - q, mix3 = (c, a) => c.setHex(a[q]).lerp(C2.setHex(a[q + 1]), f), num = (a) => lerp(a[q], a[q + 1], f);
      skyU.value = tod; mix3(scene.fog.color, [0xa6c2c0, 0x88a688, 0xd89468]); fogUniforms.uFogColor.value.copy(scene.fog.color); scene.fog.density = fogUniforms.uFogDensity.value = num([0.016, 0.013, 0.0075]); mix3(scene.background, [0xb6d0cc, 0x93b190, 0xf2c088]);
      mix3(sun.color, [0xf4f6ff, 0xffe2b0, 0xff8a3a]); sun.intensity = num([1.8, 2.3, 2.9]); mix3(hemi.color, [0xd4ecf4, 0xcfe6c8, 0xf6c888]); mix3(hemi.groundColor, [0x3a4a40, 0x3a4a2a, 0x503a22]); hemi.intensity = num([0.9, 0.75, 0.62]);
      SUN.set(num([-0.25, -0.35, -0.85]), num([0.75, 0.62, 0.28]), num([0.5, 0.45, 0.42])).normalize(); renderer.toneMappingExposure = num([0.97, 1.0, 1.02]); scene.environmentIntensity = num([0.6, 0.55, 0.45]); G.stormWas = G.storm > 0;
      if (G.storm > 0) { const s = G.storm, fl = G.flash; sun.intensity *= 1 - 0.72 * s; hemi.intensity = hemi.intensity * (1 - 0.45 * s) + fl * 2.8; scene.fog.color.lerp(C2.setHex(0x3a4648), 0.78 * s); fogUniforms.uFogColor.value.copy(scene.fog.color); scene.fog.density = fogUniforms.uFogDensity.value = scene.fog.density * (1 + 0.8 * s); scene.background.copy(scene.fog.color); renderer.toneMappingExposure *= 1 - 0.16 * s + fl * 0.45; scene.environmentIntensity *= 1 - 0.5 * s; } } }
  skyP.position.x = camera.position.x;
  sun.target.position.set(camera.position.x, 2, 0); sun.position.copy(sun.target.position).addScaledVector(SUN, 50); sun.target.updateMatrixWorld();
  if (audio.on) audio.update(dt, { tunnel: 0, night: 0.25, win, lost: false, dFall: 1e4, dRiver: 14, dSock: 1e4, dFire: 1e4, onBridge: false, moving: grounded && Math.abs(P.vx) > 1, stepRate: grounded ? Math.abs(P.vx) : 0, sparse: false, vol: 1 });
}

// ------------------------------------------------------------------ boot
async function boot() {
  await new Promise((r) => setTimeout(r, 30)); tex = createTextures(); RU = makeUniforms();
  scene.fog = new THREE.FogExp2(0x88a688, 0.013); fogUniforms.uFogColor.value.copy(scene.fog.color); fogUniforms.uFogDensity.value = 0.013;
  daySky(renderer, scene, new THREE.Vector3(-0.9, 0.42, -0.4).normalize(), { gain: 0.35, size: 450, turbidity: 6, rayleigh: 1.4 }); scene.environmentIntensity = 0.55; scene.background = new THREE.Color(0x93b190);
  sun = new THREE.DirectionalLight(0xffe2b0, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 22; sc.bottom = -14; sc.near = 1; sc.far = 130; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xcfe6c8, 0x3a4a2a, 0.75); scene.add(hemi);
  buildWorld(); buildActors(); buildExtras();
  // the wood is 500 m long and a tenth of it is in sight: cut the big still meshes into stretches the renderer can skip
  { const live = new Set([boneMesh, goldMesh, dots, leash, flyB, flyW]), M = new THREE.Matrix4();
    for (const o of [...scene.children]) { if (!o.isMesh || live.has(o) || o.material.transparent || !o.material.isMeshStandardMaterial) continue; const ge = o.geometry; let n = (ge.index ? ge.index.count : ge.attributes.position.count) / 3, a = 1e9, b = -1e9;
      if (o.isInstancedMesh) { n *= o.count; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); a = Math.min(a, M.elements[12]); b = Math.max(b, M.elements[12]); } } else { ge.computeBoundingBox(); a = ge.boundingBox.min.x; b = ge.boundingBox.max.x; }
      if (n > 2500 && b - a > 150) chunk(o, 48); } }
  reset(); sh.mode = 'title'; $('nAlert').querySelector('i').textContent = '🏠'; $('nAlert').className = 'ui warm'; $('flash').style.background = 'radial-gradient(ellipse at center, rgba(200,30,20,0) 40%, rgba(200,30,20,.55))';
  if (!sh.isTouch) { reflRT = new THREE.WebGLRenderTarget(HQ ? 960 : 640, HQ ? 540 : 360, { type: THREE.HalfFloatType }); uRefl.value = reflRT.texture; uReflK.value = 1; reflCam = camera.clone(); noRefl.push(ring, blob, pFx.mesh, ...rings.map((q) => q.m)); const d0 = sh.draw; sh.draw = () => { renderRefl(); d0(); }; }
  $('title').querySelector('h1').addEventListener('click', () => { const now = performance.now(); taps = now - tapT < 700 ? taps + 1 : 1; tapT = now; if (taps >= 5) { taps = 0; setEasy(!easy); } });
  step(0.016); renderer.compile(scene, camera); sh.draw();
  // a simple player for tests: runs, jumps at the edge, grabs the branch ahead and lets go on the way up
  const bot = () => { const k = sh.keys; k.ArrowRight = true; k.ArrowLeft = false; if (sh.mode !== 'play' || P.sink > 0) return;
    if (P.on >= 0) { const [, x1] = PLAT[P.on], sm2 = shrooms.find((s) => s.x > P.x && s.x < x1 + 2 && Math.abs(s.y - 0.75 - PLAT[P.on][2]) < 0.1); if (held) { release(); held = false; } if (P.x > x1 - 0.25 && !sm2) press(); }
    else if (P.pad >= 0) press();
    else if (P.rope < 0) { const i = best(); if (i >= 0 && anch[i].x > P.x - 1 && P.vy < 3) { press(); held = true; } }
    else { const a = anch[P.rope], ang = Math.atan2(P.x - a.x, a.y - P.y); if ((ang > (a.x === 339.5 ? 0.2 : 0.75) && P.vx > 0 && P.vy > 0) || (anch[P.rope].dry && anch[P.rope].t > 1.2 && P.vx > 0)) { release(); held = false; } } };
  window.__swing = { get monkey() { return monkey; }, get fish() { return fish; }, frogs, herons, bflies, parrots, lensD, uDog, G, P, sh, step, press, release, anch, pads, bones, golds, PLAT, setEasy, get easy() { return easy; }, WEB, FALLX, WIND, CATX, camera, renderer, bot, best,
    sim: (secs, useBot = false, dt = 1 / 60, draw = true) => { for (let t = 0; t < secs; t += dt) { if (useBot) bot(); step(dt); } if (draw) sh.draw(); return { mode: sh.mode, x: +P.x.toFixed(1), y: +P.y.toFixed(1), on: P.on, rope: P.rope, falls: G.falls, bones: G.bones, cp: P.cp, time: +G.time.toFixed(1) }; } };
  sh.run(step);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

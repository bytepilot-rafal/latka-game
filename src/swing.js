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
import { makeUniforms, patchMat, waterMat, daySky, plantTrees, leafBlob } from './real.js';
import { makeShell, hexC, mixC, mulC, prim, ball, part, buildKid } from './shell.js';

const TXT = {
  pl: {
    over: 'Poziom 11', title: 'Smycz nad bagnem', start: 'Hop!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Staś czeka w domku na drzewie po drugiej stronie bagna. Ścieżki nie ma — jest tylko smycz! Zaczep ją o gałąź, rozhuśtaj się i puść w najwyższym punkcie.',
    keys: 'Strzałki / AD — bieg i bujanie · ↑ — skok · Spacja (przytrzymaj) — smycz na gałąź, puść: lot · na smyczy ↑ ↓ — krótsza / dłuższa · M — muzyka',
    keys_t: 'Lewy kciuk — bieg i bujanie, w górę: skok (na smyczy góra/dół: długość) · Łapka (przytrzymaj) — smycz na gałąź, puść: lot',
    count: (n, m, f) => `Kości: ${n}/${m} · chlupnięcia: ${f}`,
    h_start: 'Biegnij w prawo i skocz strzałką ↑. Potem przytrzymaj Spację — smycz złapie świecącą gałąź.', h_start_t: 'Biegnij w prawo i skocz (kciuk w górę). Potem przytrzymaj łapkę — smycz złapie świecącą gałąź.',
    h_grab: 'Teraz przytrzymaj Spację — smycz poleci do świecącej gałęzi.', h_grab_t: 'Teraz przytrzymaj łapkę — smycz poleci do świecącej gałęzi.',
    h_swing: 'Bujaj się strzałkami w lewo i prawo. Puść, gdy lecisz do przodu i w górę!', h_swing_t: 'Bujaj się kciukiem w lewo i prawo. Puść, gdy lecisz do przodu i w górę!',
    h_chain: 'W locie złap następną gałąź — przytrzymaj znowu.', h_reel: '↑ skraca smycz (wyżej i szybciej), ↓ wydłuża (niżej).',
    h_dry: 'Szara, sucha gałąź pęknie po chwili. Nie wiś na niej długo!', h_pad: 'Liść lilii tonie pod łapami — nie stój, skacz dalej!', h_shroom: 'Muchomor sprężynuje! Wskocz na kapelusz.',
    h_thorn: 'Jeżyny kłują. Przeleć nad nimi albo pod nimi.', h_cp: 'Latarenka zapalona — po chlupnięciu wrócisz tutaj.', h_miss: 'Za daleko od gałęzi. Smycz sięga tylko do tej, która świeci.',
    h_vine: 'Liana się buja — złap ją, gdy jest blisko.', combo: (n) => `Seria ×${n}!`, splash: 'Chlup!', ouch: 'Auć, kolce!', crack: 'Trach!', boing: 'Boing!', bone: (n) => `Kość! ${n}`, cp: 'Latarenka!',
    zoneK: 'Bagno', zones: ['Pierwsze huśtanie', 'Lilie i muchomory', 'Suche gałęzie', 'Jeżynowy gąszcz', 'Wielki przelot', 'Rozbujane liany', 'Ostatnia prosta'],
    winT: 'Na drugim brzegu!', winX: (t, n, m, f, c, s) => `Łatka wylądowała na tarasie domku, a Staś już ją ściska. Czas ${t}, kości ${n}/${m}, chlupnięcia: ${f}, najdłuższa seria: ${c}. ${s}`,
  },
  en: {
    over: 'Level 11', title: 'Leash over the swamp', start: 'Hop!', again: 'Again', menu: 'Menu',
    story: 'Staś is waiting in the tree house on the far side of the swamp. There is no path — only the leash! Hook it on a branch, swing, and let go at the top.',
    keys: 'Arrows / AD — run and swing · ↑ — jump · Space (hold) — leash on a branch, release: fly · on the leash ↑ ↓ — shorter / longer · M — music',
    keys_t: 'Left thumb — run and swing, up: jump (on the leash up/down: length) · Paw (hold) — leash on a branch, release: fly',
    count: (n, m, f) => `Bones: ${n}/${m} · splashes: ${f}`,
    h_start: 'Run right and jump with ↑. Then hold Space — the leash grabs the glowing branch.', h_start_t: 'Run right and jump (thumb up). Then hold the paw — the leash grabs the glowing branch.',
    h_grab: 'Now hold Space — the leash flies to the glowing branch.', h_grab_t: 'Now hold the paw — the leash flies to the glowing branch.',
    h_swing: 'Swing with the left and right arrows. Let go while flying forwards and up!', h_swing_t: 'Swing with your thumb left and right. Let go while flying forwards and up!',
    h_chain: 'In flight, grab the next branch — hold again.', h_reel: '↑ shortens the leash (higher and faster), ↓ lengthens it (lower).',
    h_dry: 'A grey dry branch cracks after a moment. Do not hang on it for long!', h_pad: 'A lily pad sinks under her paws — do not stand, keep jumping!', h_shroom: 'The toadstool is springy! Jump on the cap.',
    h_thorn: 'Brambles sting. Fly over them or under them.', h_cp: 'Lantern lit — after a splash you come back here.', h_miss: 'Too far from a branch. The leash only reaches the one that glows.',
    h_vine: 'The liana sways — catch it when it is near.', combo: (n) => `Chain ×${n}!`, splash: 'Splash!', ouch: 'Ouch, thorns!', crack: 'Crack!', boing: 'Boing!', bone: (n) => `Bone! ${n}`, cp: 'Lantern!',
    zoneK: 'Swamp', zones: ['First swings', 'Lilies and toadstools', 'Dry branches', 'Bramble thicket', 'The long flight', 'Swaying lianas', 'The home stretch'],
    winT: 'On the far side!', winX: (t, n, m, f, c, s) => `Łatka landed on the tree-house deck and Staś is already hugging her. Time ${t}, bones ${n}/${m}, splashes: ${f}, longest chain: ${c}. ${s}`,
  },
};
const HUD = ['nTop', 'nAlert'];
let held = false;
const sh = makeShell({ cls: 'swing', TXT, hud: HUD, fov: 42, bloom: [0.5, 0.7, 0.85], exposure: 1.0, start: () => startGame(), reset: () => reset(), lang: () => hud(),
  button: (n, d) => { if (n === 'jump') { if (d && !held) press(); if (!d && held) release(); held = d; } else if (n === 'bark' && d && sh.mode === 'play') { sh.audio.bark(); dog.bark(); } } });
const { $, scene, camera, renderer, audio, T, hint, pick, buzz } = sh;

// ------------------------------------------------------------------ the course
// islands [x0, x1, top, lantern]; the last one is the deck of the tree house
const PLAT = [[-6, 9, 1, 1], [22, 29, 1, 0], [50, 57, 1.2, 1], [71.6, 75.2, 0.9, 0], [90, 97, 1.5, 1], [132, 140, 1.2, 1], [172, 180, 1, 1], [197.5, 202, 0.9, 0], [239, 246, 1.2, 1], [278, 285, 1.2, 1], [322.5, 327.4, 0.9, 0], [338, 349, 7, 0]];
const PADS = [62.3, 67.6, 100.5, 121.5, 185, 189, 257, 267.5, 312.5];
const SHROOM = [[74.4, 0.9], [201.2, 0.9], [326.4, 0.9]];
// branches [x, y, kind]: 0 a sound branch, 1 a dry one that cracks, 2 a liana that sways
const ANCH = [[15.5, 8.5, 0], [36, 9, 0], [44, 9, 0], [79.5, 11, 0], [86.5, 9.5, 0], [104, 9, 1], [111.5, 9.5, 0], [119, 9, 1], [126.5, 9.5, 0], [144.5, 10.5, 0], [157, 12, 0], [168, 10, 0],
  [183.5, 9.5, 0], [192, 9.5, 1], [207, 11.5, 0], [215.5, 11, 0], [223.5, 10.5, 1], [231.5, 10, 0],
  [252, 10.5, 2], [262.5, 10.5, 2], [272, 11, 2], [291, 10, 0], [299, 10, 1], [308, 11.5, 2], [316.5, 10.5, 1], [331.5, 13.5, 0]];
// brambles [x, from, to]
const THORN = [[152.5, 0, 3.8], [161, 7, 15], [219.5, 0, 3], [303.5, 0, 3]];
const ZONES = [0, 58, 98, 141, 181, 247, 286], END = 343, VTOP = 17.5;
const WATER = 0, GRAV = 24, RUN = 6.6, JUMP = 9.6, REACH = 10.5;
const bonesAt = [];
{ for (const [ax, ay] of ANCH) for (const a of [0, 0.6]) bonesAt.push([ax + Math.sin(a) * 6.3, Math.max(1.6, ay - Math.cos(a) * 6.3)]);
  for (const [x0, x1, y, , ] of PLAT.slice(1, -1)) bonesAt.push([(x0 + x1) / 2, y + 0.7]);
  for (const [x, y] of SHROOM) bonesAt.push([x, y + 3.6]); for (const x of PADS) bonesAt.push([x, 1.6]);
  for (let i = bonesAt.length - 1; i >= 0; i--) if (THORN.some(([tx, a, b]) => Math.abs(bonesAt[i][0] - tx) < 1.6 && bonesAt[i][1] > a - 1 && bonesAt[i][1] < b + 1)) bonesAt.splice(i, 1); }

// ------------------------------------------------------------------ state
const G = { t: 0, time: 0, bones: 0, falls: 0, endT: 0, zone: -1, combo: 0, best: 0 };
const P = { x: 0, y: 1, vx: 0, vy: 0, on: 0, pad: -1, rope: -1, L: 0, face: 1, cp: 0, stun: 0, sink: 0, ropeK: 0, air: 0, last: -1, lastT: 0, hung: 0, want: 0 };
const anch = ANCH.map(([x, y, k], i) => ({ x, y, x0: x, len: VTOP - y, dry: k === 1, vine: k === 2, ph: i * 1.7, t: 0, dead: 0, g: null })), pads = PADS.map((x) => ({ x, s: 0, m: null })), shrooms = SHROOM.map(([x, y]) => ({ x, y: y + 0.75, k: 0, m: null })), bones = bonesAt.map(([x, y]) => ({ x, y, got: false }));
const uRefl = { value: null }, uReflM = { value: new THREE.Matrix4() }, uReflK = { value: 0 }, uRing = { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, -99, 0)) }, reflClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02)], noClip = [], noRefl = [];
let reflRT = null, reflCam = null, ringI = 0;
function renderRefl() {                                         // the wood upside down, for the water to show
  if (!reflRT) return; camera.updateMatrixWorld(); camera.getWorldDirection(V); reflCam.position.set(camera.position.x, -camera.position.y, camera.position.z); reflCam.up.set(0, 1, 0);
  reflCam.lookAt(reflCam.position.x + V.x, reflCam.position.y - V.y, reflCam.position.z + V.z); reflCam.projectionMatrix.copy(camera.projectionMatrix); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  const vis = noRefl.map((o) => o.visible); for (const o of noRefl) o.visible = false; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = reflClip;
  renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, reflCam); renderer.setRenderTarget(null); renderer.clippingPlanes = noClip; renderer.shadowMap.autoUpdate = au; noRefl.forEach((o, i) => { o.visible = vis[i]; });
}
let RU, tex, dog, outer, inner, blob, leash, ring, boneMesh, pFx, pGlow, stas, sun, hemi, lamps = [], rings = [], target = -1;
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
  wm.onBeforeCompile = (sd) => { wbase(sd); sd.uniforms.uRefl = uRefl; sd.uniforms.uReflM = uReflM; sd.uniforms.uReflK = uReflK; sd.uniforms.uIsle = { value: isles }; sd.uniforms.uRing = uRing;
    sd.vertexShader = sd.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uReflM; varying vec4 vRefl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRefl = uReflM * modelMatrix * vec4(position, 1.0);');
    sd.fragmentShader = sd.fragmentShader.replace('uniform float uTime;', `uniform float uTime; uniform sampler2D uRefl; uniform float uReflK; uniform vec3 uIsle[${isles.length}]; uniform vec4 uRing[6]; varying vec4 vRefl; vec2 gN2; float gDuck, gShore;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float sh = 9.0; for (int i = 0; i < ${isles.length}; i++) { vec2 q = (vWp.xz - vec2(uIsle[i].x, -0.4)) / uIsle[i].yz; sh = min(sh, (length(q) - 1.0) * min(uIsle[i].y, uIsle[i].z)); } gShore = 1.0 - smoothstep(0.0, 1.6, sh);
        float big = texture2D(uCloud, vWp.xz * 0.021 + vec2(0.3, 0.1)).r, mid = texture2D(uCloud, vWp.xz * 0.09 + uTime * vec2(0.0015, 0.001)).r, fine = texture2D(uDetail, vWp.xz * 0.9 + uTime * vec2(0.004, 0.002)).r;
        gDuck = smoothstep(0.5, 0.62, big * 0.6 + mid * 0.5 + gShore * 0.16) * smoothstep(0.3, 0.52, fine);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.7 + 0.6 * big), vec3(0.2, 0.19, 0.07), gShore * 0.75);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.15, 0.28, 0.06) * (0.7 + 0.6 * fine), gDuck); }`)
      .replace('normal = normalize((viewMatrix', `{ for (int i = 0; i < 6; i++) { vec2 dv = vWp.xz - uRing[i].xy; float l = length(dv), age = uTime - uRing[i].z, w = sin((l - age * 2.2) * 7.0) * exp(-age * 1.6) * smoothstep(age * 2.2 + 0.4, age * 2.2 - 0.3, l) * uRing[i].w / (1.0 + l); n2 += dv / max(l, 0.05) * w * 0.5; } n2 *= 1.0 - gDuck * 0.8; gN2 = n2; } normal = normalize((viewMatrix`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, gDuck);')
      .replace('#include <opaque_fragment>', `{ float fr = 0.06 + 0.94 * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 4.0);
        if (uReflK > 0.0) { vec2 ruv = vRefl.xy / vRefl.w + gN2 * 0.16; vec3 rc = texture2D(uRefl, clamp(ruv, 0.003, 0.997)).rgb; outgoingLight = mix(outgoingLight, rc * vec3(0.84, 0.9, 0.8), clamp(fr * 1.25 + 0.16, 0.0, 0.94) * (1.0 - gDuck * 0.92) * uReflK); }
        outgoingLight *= 1.0 - gShore * 0.12; }
#include <opaque_fragment>`); };
  wm.customProgramCacheKey = () => 'swampwater';
  const water = new THREE.Mesh(new THREE.PlaneGeometry(620, 160).rotateX(-Math.PI / 2), wm); water.position.set(170, WATER, -50); water.receiveShadow = true; scene.add(water); noRefl.push(water);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(620, 160).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0c1408 })); bed.position.set(170, -1.2, -50); scene.add(bed);
  // islands: a flat-topped mound with a grassy cap and muddy sides
  const isl = [];
  for (const [x0, x1, top] of PLAT.slice(0, -1)) { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2 + 0.5, g = new THREE.CylinderGeometry(1, 1.25, top + 1.2, 28, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = p.getY(i) > top / 2 + 0.55 ? 1 : 1 + (fbm(a * 1.4 + cx, p.getY(i) * 2, 2, 6) - 0.5) * 0.25; p.setXYZ(i, p.getX(i) * hw * k, p.getY(i) + (top - 1.2) / 2, p.getZ(i) * Math.min(3.2, hw * 0.9) * k); }
    g.computeVertexNormals(); g.translate(cx, 0, -0.4); isl.push(prim(g, (x, y, z) => (y > top - 0.12 ? mulC(hexC(0x55802a), 0.7 + 0.5 * fbm(x * 1.3, z * 1.3, 2, 3)) : mulC(mixC(hexC(0x3a2a1a), hexC(0x55802a), sm(top - 0.5, top - 0.1, y + fbm(x * 3, z * 3, 2, 2) * 0.3)), 0.7 + 0.5 * fbm(x * 2, y * 3 + z, 2, 9))))); }
  const im = new THREE.Mesh(mergeGeometries(isl), patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), RU, { grain: 0.8, gs: 1.5 })); im.receiveShadow = true; im.castShadow = true; scene.add(im);
  // grass and reeds on the islands, reeds in the foreground
  { const pos = [], col = [], nor = [], blade = (x, y, z, h, w, c) => { const a = R() * 6.28, cx = Math.cos(a) * w, sz = Math.sin(a) * w, k = 0.7 + R() * 0.6; pos.push(x - cx, y, z - sz, x + cx, y, z + sz, x + (R() - 0.5) * h * 0.5, y + h, z + (R() - 0.5) * h * 0.5); col.push(c[0] * k * 0.5, c[1] * k * 0.5, c[2] * k * 0.5, c[0] * k * 0.5, c[1] * k * 0.5, c[2] * k * 0.5, c[0] * k, c[1] * k, c[2] * k); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); };
    for (const [x0, x1, top] of PLAT.slice(0, -1)) { const n = (x1 - x0) * 160, hw = (x1 - x0) / 2 + 0.3; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = Math.sqrt(R()), x = (x0 + x1) / 2 + Math.cos(a) * r * hw, z = -0.4 + Math.sin(a) * r * Math.min(3, hw * 0.85), edge = r > 0.8 || Math.abs(z) > 1.3; blade(x, top, z, edge ? 0.3 + R() * 0.9 : 0.1 + R() * 0.2, edge ? 0.035 : 0.02, [0.3, 0.52, 0.12]); } }
    for (let i = 0; i < 2600; i++) { const x = -20 + R() * 390, z = 3.2 + R() * 3; if (R() < 0.25 + 0.25 * Math.sin(x * 0.21)) blade(x, 0, z, 0.4 + R() * 0.8, 0.05, [0.1, 0.2, 0.05]); }
    for (let i = 0; i < 2600; i++) { const x = -20 + R() * 390, z = -5 - R() * 12; if (R() < 0.5 + 0.5 * Math.sin(x * 0.13 + 2)) blade(x, 0, z, 0.8 + R() * 2, 0.06, [0.22, 0.36, 0.1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }))); }
  // the trees the branches belong to: a mossy trunk standing in the water behind the path, one long limb reaching over it
  const trunks = [], leaves = [];
  anch.forEach((a, i) => { if (a.vine) { const vc = (x, y, z) => mulC(hexC(0x4f7a2a), 0.7 + 0.5 * fbm(y * 2, x * 9 + z * 9, 2, 3)), geos = [limb(0, 0, 0, 0, -a.len + 0.2, 0, 0.07, 0.05, vc, 6), prim(new THREE.TorusGeometry(0.2, 0.05, 6, 14).translate(0, -a.len, 0), vc)];
      for (let k = 0; k < 9; k++) geos.push(ball(0.2, 1.5, 0.35, 1, (k % 2 ? 0.22 : -0.22), -1 - k * (a.len - 2) / 9, 0, () => mulC(hexC(0x5f9a34), 0.7 + R() * 0.5), 6, 4).rotateY(k));
      a.g = new THREE.Group(); part(geos, a.g, 0, 0, 0, woodM); a.g.position.set(a.x0, VTOP, 0); scene.add(a.g); leaves.push([a.x0, VTOP + 1.2, 0, 2.6], [a.x0 + 1.5, VTOP + 2, -1.5, 2.2]); return; }
    const side = i % 2 ? 1 : -1, tx = a.x + side * (1.6 + R() * 1.2), tz = -2.6 - R() * 1.2, r = 0.55 + R() * 0.25, h = a.y + 9;
    trunks.push(limb(tx, -1, tz, tx + (R() - 0.5), h, tz - 0.5, r, r * 0.55, barkCol, 10)); for (let k = 0; k < 5; k++) { const an = k * 1.26 + R(); trunks.push(limb(tx, 1.6, tz, tx + Math.cos(an) * (1.3 + R()), -0.6, tz + Math.sin(an) * (1.3 + R()), r * 0.5, r * 0.2, barkCol, 6)); }
    const col = a.dry ? dryCol : barkCol, geos = [limb(tx, a.y + 1.3, tz, a.x, a.y + 0.12, 0, r * 0.42, 0.11, col, 7), limb(a.x, a.y + 0.12, 0, a.x - side * 1.1, a.y + 0.5, 0.9, 0.1, 0.03, col, 5), ball(0.17, 1, 1, 1, a.x, a.y, 0, col, 8, 6)];
    if (a.dry) for (let k = 0; k < 4; k++) geos.push(limb(lerp(tx, a.x, 0.3 + k * 0.17), lerp(a.y + 1.3, a.y + 0.12, 0.3 + k * 0.17), lerp(tz, 0, 0.3 + k * 0.17), lerp(tx, a.x, 0.3 + k * 0.17) + (R() - 0.5) * 1.2, a.y + 1.2 + R() * 1.2, lerp(tz, 0, 0.3 + k * 0.17) + (R() - 0.5), 0.045, 0.012, col, 4));
    a.g = new THREE.Group(); part(geos, a.g, 0, 0, 0, woodM); scene.add(a.g); a.side = side;
    for (let k = 0; k < (a.dry ? 5 : 9); k++) { const f = a.dry ? 0 : R() * 0.75, lx = lerp(tx, a.x, f) + (R() - 0.5) * 3.5, ly = (a.dry ? h - 2 : a.y + 2.6 + (1 - f) * 2) + R() * 3.5, lz = lerp(tz, 0, f) + (R() - 0.5) * 3 - 0.6; leaves.push([lx, ly, lz, 1.5 + R() * 1.6]); } });
  // more trunks further back and a few near the islands, so the swamp reads as a flooded wood
  for (let i = 0; i < 90; i++) { const x = -25 + R() * 400, z = -7 - R() * 26, r = 0.4 + R() * 0.5, h = 16 + R() * 8; trunks.push(limb(x, -1, z, x + (R() - 0.5) * 2, h, z, r, r * 0.6, barkCol, 7)); for (let k = 0; k < 3; k++) leaves.push([x + (R() - 0.5) * 6, 12 + R() * 8, z + (R() - 0.5) * 5, 2.2 + R() * 2.4]); }
  const tm = new THREE.Mesh(mergeGeometries(trunks), woodM); tm.castShadow = true; tm.receiveShadow = true; scene.add(tm);
  // a roof of leaves
  for (let i = 0; i < 190; i++) leaves.push([-25 + R() * 400, 15.5 + R() * 5, -9 + R() * 11, 2.4 + R() * 2.6]);
  { const lm = new THREE.InstancedMesh(leafBlob(1, 0.75, 3, 1), patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), RU, { cloud: 0.2, cs: 0.01 }), leaves.length), c = new THREE.Color(), o = new THREE.Object3D();
    leaves.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(R() * 0.6, R() * 6.28, R() * 0.6); o.scale.set(s * 1.3, s * 0.8, s * 1.1); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, c.setHSL(0.24 + R() * 0.1, 0.45 + R() * 0.2, 0.2 + R() * 0.16)); }); lm.castShadow = true; lm.frustumCulled = false; scene.add(lm); }
  // hanging vines
  { const vg = []; for (let i = 0; i < 90; i++) { const x = -20 + R() * 390, z = -1.2 - R() * 7, top = 15 + R() * 3, len = 3 + R() * 6; if (z > -2 && anch.some((a) => Math.abs(a.x - x) < 1.2)) continue; vg.push(limb(x, top, z, x + (R() - 0.5) * 0.8, top - len, z, 0.03, 0.015, () => mulC(hexC(0x3f5a22), 0.6 + R() * 0.6), 4)); for (let k = 0; k < 3; k++) vg.push(ball(0.12, 1.4, 0.5, 1, x + (R() - 0.5) * 0.3, top - len * (0.4 + k * 0.25), z, () => hexC(0x5a8a2a), 5, 4)); }
    scene.add(new THREE.Mesh(mergeGeometries(vg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))); }
  // far wood
  const far = []; for (let i = 0; i < 90; i++) far.push([-60 + R() * 480, 0, -34 - R() * 60, (R() * 3) | 0, 1.4 + R() * 1.2]); plantTrees(scene, far, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }), RU, { cloud: 0.3, cs: 0.006 }), rng(3), 1);
  // lily pads: little ones for show, big ones to stand on
  { const lg = new THREE.CircleGeometry(1, 14, 0.3, 5.7).rotateX(-Math.PI / 2), lm = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: 0x4f8a2f, roughness: 0.6, side: THREE.DoubleSide }), 260), o = new THREE.Object3D();
    for (let i = 0; i < 260; i++) { o.position.set(-20 + R() * 390, 0.03, 2.6 - R() * R() * 22); if (Math.abs(o.position.z) < 1.1) o.position.z -= 2.2; o.rotation.y = R() * 6.28; o.scale.setScalar(0.25 + R() * 0.4); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); } lm.receiveShadow = true; scene.add(lm);
    const padM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
    for (const p of pads) { p.m = new THREE.Group(); part([prim(new THREE.CylinderGeometry(1, 0.9, 0.12, 20, 1, false, 0.25, 5.8), (x, y, z) => mulC(hexC(0x5fa83a), 0.75 + 0.3 * Math.abs(Math.sin(Math.atan2(z, x) * 6)) + y)), ...[0, 1, 2, 3, 4, 5].map((k) => prim(new THREE.SphereGeometry(0.16, 6, 5).scale(0.55, 1.3, 0.55).rotateZ(0.5).rotateY(k * 1.05).translate(Math.cos(-k * 1.05) * 0.1 - 0.45, 0.2, Math.sin(-k * 1.05) * 0.1 - 0.5), () => hexC(0xf6c6dc))), ball(0.07, 1, 1, 1, -0.45, 0.26, -0.5, () => hexC(0xf6d83a), 6, 5)], p.m, 0, 0, 0, padM); p.m.position.set(p.x, 0.3, 0); scene.add(p.m); } }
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
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0x55504a, emissive: 0xffb040, emissiveIntensity: 0, roughness: 0.3 })); glass.position.set(0.5, 1.72, 0); g.add(glass); const l = new THREE.PointLight(0xffb050, 0, 9, 1.6); l.position.set(0.5, 1.7, 0.6); g.add(l); g.position.set(x, top, -1.1); scene.add(g); lamps[i] = { glass, l, on: 0 }; });
  // the tree house: a great trunk, a deck, a hut, a rope ladder, and Staś
  { const [x0, x1, top] = PLAT[PLAT.length - 1], cx = (x0 + x1) / 2, plank = (x, y, z) => mulC(hexC(0x9a7244), 0.75 + 0.35 * fbm(x * 0.6, z * 5 + y * 3, 2, 5) + 0.1 * Math.sin(x * 9));
    const g = [limb(cx + 1, -1, -3.4, cx + 1.4, 26, -3.6, 1.9, 1.2, barkCol, 14)]; for (let k = 0; k < 7; k++) { const an = k * 0.9; g.push(limb(cx + 1, 2.2, -3.4, cx + 1 + Math.cos(an) * 4, -0.8, -3.4 + Math.sin(an) * 3.4, 0.8, 0.3, barkCol, 7)); }
    g.push(prim(new THREE.BoxGeometry(x1 - x0 + 0.6, 0.22, 5.4).translate(cx, top - 0.11, -1.6), plank)); for (let x = x0; x <= x1; x += 2.2) { g.push(limb(x, top - 0.2, 0.9, cx + 1, top - 3.4, -2.6, 0.09, 0.09, plank, 5)); g.push(limb(x, top, 1.0, x, top + 1.0, 1.0, 0.05, 0.05, plank, 5)); } g.push(limb(x0 + 2.4, top + 1.0, 1.0, x1, top + 1.0, 1.0, 0.04, 0.04, plank, 5));
    g.push(prim(new THREE.BoxGeometry(4.6, 2.9, 3).translate(cx + 2.6, top + 1.45, -2.6), plank)); g.push(prim(new THREE.ConeGeometry(3.9, 1.9, 4).rotateY(Math.PI / 4).scale(1, 1, 0.8).translate(cx + 2.6, top + 3.85, -2.6), (x, y) => mulC(hexC(0xa6402e), 0.7 + (y - top - 3) * 0.3)));
    g.push(prim(new THREE.BoxGeometry(1.0, 1.9, 0.1).translate(cx + 1.6, top + 0.95, -1.08), () => hexC(0x3a2414))); g.push(prim(new THREE.BoxGeometry(0.9, 0.8, 0.1).translate(cx + 3.6, top + 1.7, -1.08), () => [1.6, 1.2, 0.5]));
    for (let k = 0; k < 9; k++) g.push(limb(x0 - 0.5, 0.3 + k * 0.75, 0.5 - 2.4, x0 - 0.5, 0.3 + k * 0.75, 1.1 - 2.4, 0.03, 0.03, plank, 4)); for (const z of [0.5, 1.1]) g.push(limb(x0 - 0.5, 0, z - 2.4, x0 - 0.5, top, z - 2.4, 0.02, 0.02, () => hexC(0xc9a86a), 4));
    const m = part(g, scene, 0, 0, 0, woodM); m.castShadow = true; for (let k = 0; k < 16; k++) leaves.push([cx + 1 + (R() - 0.5) * 12, 17 + R() * 6, -3 + (R() - 0.5) * 6, 3]);
    stas = buildKid(); stas.position.set(cx - 0.4, top, -0.7); stas.rotation.y = -1.0; scene.add(stas); const wl = new THREE.PointLight(0xffc070, 14, 12, 1.5); wl.position.set(cx + 3, top + 1.8, 0.4); scene.add(wl); }
  // shafts of light through the leaves
  for (let i = 0; i < (HQ ? 16 : 8); i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 + R() * 0.5, 1.0 + R() * 0.9, 22, 12, 1, true), beamMaterial(0xfff0b8, 0.035, RU.uTime)); m.position.set(-10 + i * (HQ ? 23 : 46) + R() * 8, 9, -3 - R() * 9); m.rotation.z = 0.32; m.renderOrder = 8; m.frustumCulled = false; scene.add(m); }
}
function buildActors() {
  dog = buildDog(tex, {}); outer = new THREE.Group(); inner = new THREE.Group(); inner.add(dog.root); outer.add(inner); outer.scale.setScalar(1.3); scene.add(outer);
  blob = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06100a, transparent: true, opacity: 0.4, depthWrite: false })); blob.renderOrder = 3; scene.add(blob); if (HQ) addFur(dog.root, DOG_FUR);
  leash = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xd8302a, roughness: 0.6, emissive: 0x400806 })); leash.visible = false; leash.castShadow = true; scene.add(leash);
  ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.9, depthTest: false })); ring.renderOrder = 20; ring.visible = false; scene.add(ring);
  // a small glow on every branch tip so they read from far away
  for (const a of anch) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: a.dry ? 0xc8c4b8 : a.vine ? 0xb8f060 : 0xffd060, transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(a.x, a.y, 0.05); a.glow = m; scene.add(m); }
  const boneCol = (x, y, z) => mulC(hexC(0xfff0c8), 0.8 + y * 1.5 + z), bg = mergeGeometries([prim(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6).rotateZ(Math.PI / 2), boneCol), ...[-1, 1].flatMap((s) => [-1, 1].map((k) => ball(0.085, 1, 1, 0.9, s * 0.21, k * 0.06, 0, boneCol, 7, 5)))]);
  boneMesh = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0xa87820, emissiveIntensity: 0.9 }), bones.length); boneMesh.frustumCulled = false; scene.add(boneMesh);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfe0c0, transparent: true, opacity: 0, depthWrite: false })); m.position.y = 0.04; scene.add(m); rings.push({ m, t: 9 }); }
  pFx = new Particles(700, false); pGlow = new Particles(500, true); scene.add(pFx.mesh, pGlow.mesh);
}
const splash = (x, n = 26) => { for (let i = 0; i < n; i++) pFx.spawn(x + (Math.random() - 0.5) * 0.6, 0.1, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 4, 3 + Math.random() * 5, (Math.random() - 0.5) * 2, 0.9, 0.12, 0.03, 0.62, 0.72, 0.5, 0.9, 14, 0.3); const r = rings.reduce((a, b) => (a.t > b.t ? a : b)); r.t = 0; r.m.position.x = x; r.m.position.z = 0; wave(x, 0, n > 10 ? 1.6 : 0.7); };
const wave = (x, z, a) => { ringI = (ringI + 1) % 6; uRing.value[ringI].set(x, z, G.t, a); };

// ------------------------------------------------------------------ flow
function hud() { sh.set('nCount', T('count', G.bones, bones.length, G.falls)); sh.set('nSub', sh.clock(G.time)); const a = Math.round(clamp((P.x / END) * 100, 0, 100)); if (hud.a !== a) { hud.a = a; $('nBar').style.width = a + '%'; } }
function toCp() { const [x0, , top] = PLAT[P.cp]; Object.assign(P, { x: x0 + 2.2, y: top, vx: 0, vy: 0, on: P.cp, pad: -1, rope: -1, face: 1, stun: 0, sink: 0, air: 0 }); leash.visible = false; }
function reset() {
  Object.assign(G, { t: 0, time: 0, bones: 0, falls: 0, endT: 0, zone: -1, combo: 0, best: 0 }); P.cp = 0; toCp(); P.x = 0; held = false;
  for (const a of anch) { a.t = 0; a.dead = 0; a.g.visible = true; a.g.rotation.set(0, 0, 0); if (!a.vine) a.g.position.set(0, 0, 0); } for (const p of pads) p.s = 0; for (const b of bones) b.got = false; lamps.forEach((l) => { if (l) { l.on = 0; } }); lamps[0].on = 1;
  camera.position.set(2, 5, 19); look.set(3, 4, 0);
}
function startGame() { hint('h_start'); audio.bark(); dog.bark(); }
function finish() { const n = 1 + (G.bones >= bones.length * 0.6 ? 1 : 0) + (G.falls <= 3 ? 1 : 0); record(11, n, Math.max(0, 3600 - G.time), sh.clock(G.time)); sh.finish(T('winT'), T('winX', sh.clock(G.time), G.bones, bones.length, G.falls, G.best, sh.stars(n))); }

// ------------------------------------------------------------------ the leash
function best() {                                               // the branch the leash would catch now
  let bi = -1, bs = 1e9; const dir = Math.abs(P.vx) > 1.5 ? Math.sign(P.vx) : P.face;
  anch.forEach((a, i) => { if (a.dead > 0) return; const dx = a.x - P.x, dy = a.y - P.y, d = Math.hypot(dx, dy); if (d > REACH || dy < 1.4) return; const s = d + (dx * dir < -1.2 ? 8 : 0) - (dx * dir > 0 ? 1.5 : 0) + (i === P.last && G.t - P.lastT < 0.5 ? 6 : 0); if (s < bs) { bs = s; bi = i; } });
  return bi;
}
function jump() { if (sh.mode !== 'play' || P.stun > 0 || P.sink > 0 || !(P.on >= 0 || P.pad >= 0 || P.air < 0.09)) return false; P.vy = JUMP; P.on = -1; P.pad = -1; P.air = 1; if (audio.on) audio.jump(); hint('h_grab'); return true; }
function press(buffered = false) {
  if (sh.mode !== 'play' || P.stun > 0 || P.sink > 0) return;
  if (!buffered && jump()) { P.want = 0.9; P.wantJ = true; return; }
  const i = best(); if (i < 0) { if (!buffered) { P.want = 0.45; P.wantJ = false; } return; }
  P.want = 0; const a = anch[i]; P.rope = i; P.L = clamp(Math.hypot(a.x - P.x, a.y - P.y), 2.4, REACH); P.ropeK = 0; P.hung = 0; G.combo++; G.best = Math.max(G.best, G.combo); if (G.combo >= 2) pick(T('combo', G.combo), 1.2); if (audio.on) { audio.whoosh(); audio.tone(660 * Math.pow(1.06, Math.min(12, G.combo)), 0.07, 'triangle', 0.09, 1.4, 0.07); } buzz(15); if (a.dry) hint('h_dry'); else if (i >= 1) hint('h_reel');
}
function release(boost = true) {
  if (P.rope < 0) return; P.last = P.rope; P.lastT = G.t; P.rope = -1; if (boost && P.vy > 0) { P.vx *= 1.12; P.vy = P.vy * 1.12 + 1.2; } if (boost) hint('h_chain'); if (audio.on) audio.whoosh();
}

// ------------------------------------------------------------------ one step
function bounce(s) { P.vy = 15.5; s.k = 1; release(false); pick(T('boing')); hint('h_shroom'); buzz(20); if (audio.on) audio.tone(220, 0.25, 'sine', 0.2, 2.2); }
function physics(dt, ix, iy) {
  const py = P.y, px = P.x;
  if (P.on >= 0 || P.pad >= 0) {                               // on the ground: run
    const tv = ix * RUN; P.vx += (tv - P.vx) * Math.min(1, dt * 12); P.x += P.vx * dt; P.vy = 0; if (Math.abs(ix) > 0.1) P.face = Math.sign(ix); P.air = 0;
    if (P.on >= 0) { const [x0, x1, top] = PLAT[P.on]; P.y = top; if (P.x < x0 - 0.35 || P.x > x1 + 0.35) P.on = -1; }
    else { const p = pads[P.pad]; p.s += dt * 0.42; P.y = 0.36 - p.s; hint('h_pad'); if (Math.abs(P.x - p.x) > 1.05) P.pad = -1; else if (p.s > 0.5) { P.pad = -1; P.y = -0.2; } }
    if (P.x < -5.5) { P.x = -5.5; P.vx = 0; }
    if (P.on >= 0) for (const m of shrooms) if (Math.abs(P.x - m.x) < 0.7 && Math.abs(m.y - 0.75 - P.y) < 0.2) { P.on = -1; P.air = 1; bounce(m); }
    return;
  }
  P.air += dt; P.vy -= GRAV * dt; if (P.want > 0 && P.rope < 0) { P.want -= dt; if (!held) P.want = 0; else if (!P.wantJ || P.vy < 2.5) press(true); if (P.want <= 0 && P.want > -1 && P.rope < 0 && held && !P.wantJ) { P.want = -2; hint('h_miss'); if (audio.on) audio.tone(180, 0.08, 'square', 0.05); } }
  if (P.rope >= 0) {
    const a = anch[P.rope]; P.vx += ix * 8.5 * dt; P.L = clamp(P.L - iy * 4 * dt, 2.4, REACH); P.vx *= 1 - 0.12 * dt; P.vy *= 1 - 0.12 * dt; P.x += P.vx * dt; P.y += P.vy * dt;
    const dx = P.x - a.x, dy = P.y - a.y, d = Math.hypot(dx, dy); if (d > P.L) { const nx = dx / d, ny = dy / d, vr = P.vx * nx + P.vy * ny; P.x = a.x + nx * P.L; P.y = a.y + ny * P.L; if (vr > 0) { P.vx -= vr * nx; P.vy -= vr * ny; } }
    if (Math.abs(P.vx) > 0.5) P.face = Math.sign(P.vx); P.hung += dt;
    if (a.dry) { a.t += dt; if (a.t > 1.5) { a.dead = 5; a.t = 0; release(false); pick(T('crack')); buzz([30, 30, 60]); if (audio.on) audio.crack(); for (let i = 0; i < 16; i++) pFx.spawn(a.x + (Math.random() - 0.5), a.y + Math.random() * 0.5, (Math.random() - 0.5), (Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 2, 1, 0.1, 0.03, 0.6, 0.58, 0.52, 1, 10, 0.5); } }
  } else { if (ix * P.vx < 0 || Math.abs(P.vx) < RUN) P.vx += ix * 7 * dt; P.vx *= 1 - 0.2 * dt; P.x += P.vx * dt; P.y += P.vy * dt; if (Math.abs(ix) > 0.1) P.face = Math.sign(ix); }
  if (P.x < -5.5) { P.x = -5.5; P.vx = Math.abs(P.vx) * 0.3; }
  // landings: islands (and the deck) from above; the muddy side of an island stops her
  if (P.vy <= 0) {
    PLAT.forEach(([x0, x1, top], i) => { if (P.on < 0 && P.x > x0 - 0.3 && P.x < x1 + 0.3 && py >= top - 0.02 && P.y <= top) { P.y = top; P.on = i; P.vy = 0; G.combo = 0; release(false); if (audio.on) audio.land(); for (let k = 0; k < 6; k++) pFx.spawn(P.x, top + 0.05, 0.2, (Math.random() - 0.5) * 2, Math.random(), 0.3, 0.5, 0.12, 0.3, 0.5, 0.48, 0.36, 0.5, 1, 1);
      if (PLAT[i][3] && P.cp !== i && i > P.cp) { P.cp = i; lamps[i].on = 1; pick(T('cp')); hint('h_cp'); if (audio.on) audio.chime(2); } if (i === PLAT.length - 1) { sh.mode = 'win'; G.endT = 0; for (const id of [...HUD, 'hint', 'pick']) $(id).style.opacity = 0; if (audio.on) audio.fanfare(); } } });
    if (P.on < 0) pads.forEach((p, i) => { const top = 0.36 - p.s; if (Math.abs(P.x - p.x) < 1.0 && py >= top - 0.02 && P.y <= top && p.s < 0.4) { P.y = top; P.pad = i; P.vy = 0; G.combo = 0; release(false); splash(p.x, 6); if (audio.on) audio.land(); } });
    if (P.on < 0 && P.pad < 0) for (const s of shrooms) if (Math.abs(P.x - s.x) < 0.95 && py >= s.y - 0.05 && P.y <= s.y) { P.y = s.y; bounce(s); }
  }
  if (P.on < 0) for (const [x0, x1, top] of PLAT.slice(0, -1)) if (P.y < top - 0.25 && ((px <= x0 - 0.4 && P.x > x0 - 0.4) || (px >= x1 + 0.4 && P.x < x1 + 0.4)) ) { P.x = px; P.vx *= -0.2; }
  for (const [tx, a, b] of THORN) if (Math.abs(P.x - tx) < 0.95 && P.y > a - 0.5 && P.y < b + 0.2 && P.stun <= 0) { release(false); P.vx = (P.x < tx ? -1 : 1) * 6.5; P.vy = 3; P.stun = 0.6; pick(T('ouch')); sh.flash(); buzz([60, 40, 60]); if (audio.on) audio.yelp(); }
  if (P.y < WATER + 0.12) { release(false); G.combo = 0; P.sink = 1.0; P.vx = 0; P.vy = 0; G.falls++; splash(P.x); pick(T('splash')); buzz(80); if (audio.on) audio.splash(); }
}
function step(dt) {
  G.t += dt; const play = sh.mode === 'play', win = sh.mode === 'win'; RU.uTime.value = G.t; const st = sh.stick(), ix = play && P.stun <= 0 ? st.x : 0, iy = play ? st.y : 0; P.stun = Math.max(0, P.stun - dt);
  { const up = play && st.y > 0.55; if (up && !P.upPrev) jump(); P.upPrev = up; }
  if (play) { G.time += dt; if (P.sink > 0) { P.sink -= dt; P.y -= dt * 0.9; if (P.sink <= 0) toCp(); } else { const n = Math.max(1, Math.ceil(dt / 0.009)); for (let i = 0; i < n && sh.mode === 'play' && P.sink <= 0; i++) physics(dt / n, ix, iy); }
    for (const b of bones) if (!b.got && Math.abs(b.x - P.x) < 1.0 && Math.abs(b.y - P.y - 0.4) < 1.1) { b.got = true; G.bones++; if (audio.on) audio.pickup('bone'); for (let i = 0; i < 8; i++) pGlow.spawn(b.x, b.y, 0.2, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0, 0.5, 0.18, 0.02, 4, 3, 1, 1, 0, 1); }
    let z = 0; for (let i = 0; i < ZONES.length; i++) if (P.x >= ZONES[i]) z = i; if (z > G.zone && (P.on >= 0 || G.zone < 0)) { G.zone = z; sh.place(T('zoneK'), T('zones')[z]); }
    for (const [tx] of THORN) if (Math.abs(tx - P.x) < 12) hint('h_thorn'); }
  else if (sh.mode === 'title') { P.vx = 0; }
  // branches, pads, toadstools, lanterns
  target = play && P.rope < 0 && P.sink <= 0 ? best() : -1;
  anch.forEach((a, i) => { if (a.vine) { const th = 0.33 * Math.sin(G.t * 0.95 + a.ph); a.x = a.x0 + Math.sin(th) * a.len; a.y = VTOP - Math.cos(th) * a.len; a.g.rotation.z = th; a.glow.position.set(a.x, a.y, 0.05); if (play && Math.abs(a.x0 - P.x) < 12) hint('h_vine'); a.glow.scale.setScalar((i === target ? 1.5 : 1) * (1 + 0.15 * Math.sin(G.t * 3 + i))); return; }
    if (a.dead > 0) { a.dead -= dt; a.g.visible = a.dead < 0.6; a.g.position.y = a.dead > 4 ? -(5 - a.dead) * 6 : 0; if (a.dead <= 0) a.t = 0; } else { a.g.visible = true; a.g.position.y = 0; if (P.rope !== i) a.t = Math.max(0, a.t - dt * 0.6); }
    a.g.rotation.z = a.dry && a.t > 0.3 && P.rope === i ? Math.sin(G.t * 45) * 0.006 * a.t : 0; a.glow.visible = a.g.visible; a.glow.scale.setScalar((i === target ? 1.5 : 1) * (1 + 0.15 * Math.sin(G.t * 3 + i))); });
  if (target >= 0) { ring.visible = true; ring.position.set(anch[target].x, anch[target].y, 0.1); ring.scale.setScalar(1 + 0.12 * Math.sin(G.t * 9)); ring.rotation.z = G.t * 2; } else ring.visible = false;
  pads.forEach((p, i) => { if (P.pad !== i) p.s = Math.max(0, p.s - dt * 0.35); p.m.position.y = 0.3 - p.s + Math.sin(G.t * 1.3 + i) * 0.015; p.m.rotation.z = Math.sin(G.t * 1.1 + i) * 0.03; });
  for (const s of shrooms) { s.k = Math.max(0, s.k - dt * 2.5); const q = Math.sin(s.k * 9) * s.k * 0.35; s.m.scale.set(1 + q, 1 - q, 1 + q); }
  lamps.forEach((l) => { if (!l) return; const t = l.on ? 1 : 0, v = l.glass.material.emissiveIntensity; l.glass.material.emissiveIntensity = lerp(v, t * 3.2, Math.min(1, dt * 4)); l.l.intensity = l.glass.material.emissiveIntensity * 3; });
  { let n = 0; for (const b of bones) { if (b.got) continue; M4.makeRotationY(G.t * 2 + b.x).setPosition(b.x, b.y + Math.sin(G.t * 2.4 + b.x) * 0.12, 0); boneMesh.setMatrixAt(n++, M4); } boneMesh.count = n; boneMesh.instanceMatrix.needsUpdate = true; }
  for (const r of rings) { r.t += dt; const k = r.t / 1.4; r.m.material.opacity = k < 1 ? (1 - k) * 0.6 : 0; r.m.scale.setScalar(0.4 + k * 2.6); }
  // ---- Łatka and the leash
  const swinging = P.rope >= 0, grounded = P.on >= 0 || P.pad >= 0, a = swinging ? anch[P.rope] : null;
  const lean = swinging ? Math.atan2(a.x - P.x, a.y - P.y) : grounded ? 0 : clamp(-P.vx * 0.04, -0.4, 0.4) * 0; outer.rotation.z += (-lean - outer.rotation.z) * Math.min(1, dt * 14);
  const hop = win ? Math.abs(Math.sin(G.endT * 7)) * 0.3 : 0; outer.position.set(P.x, P.y + hop + (swinging ? 0.45 : 0), 0); inner.position.y += ((swinging ? -0.45 : 0) - inner.position.y) * Math.min(1, dt * 12);
  const yaw = win ? -0.4 : P.face * Math.PI / 2 * 0.92; inner.rotation.y += (yaw - inner.rotation.y) * Math.min(1, dt * 12);
  const pitch = grounded || swinging ? 0 : clamp(-P.vy * 0.035, -0.5, 0.5); dog.root.rotation.x += (pitch - dog.root.rotation.x) * Math.min(1, dt * 10); dog.root.rotation.z = P.stun > 0 ? Math.sin(G.t * 40) * 0.2 : 0;
  dog.animate(dt, { speed: grounded ? Math.abs(P.vx) : swinging ? 2 : 0, grounded, vy: P.vy, sit: sh.mode === 'title' ? 1 : 0, happy: win ? 1 : swinging ? 0.8 : 0.3, pant: !play, lookX: 0 });
  outer.visible = P.sink <= 0.55 || P.sink > 0.999;
  { let gy = WATER + 0.03; for (const [x0, x1, top] of PLAT) if (P.x > x0 - 0.5 && P.x < x1 + 0.5 && top <= P.y + 0.1) gy = top + 0.03; for (const q of pads) if (Math.abs(q.x - P.x) < 1) gy = Math.max(gy, 0.4 - q.s); const h = Math.max(0, P.y - gy), k = 1 / (1 + h * 0.16); blob.position.set(P.x, gy, 0); blob.scale.setScalar(0.7 + h * 0.07); blob.material.opacity = 0.5 * k; blob.visible = outer.visible; }
  if (play && !grounded && Math.hypot(P.vx, P.vy) > 9 && Math.random() < dt * 40) pFx.spawn(P.x + (Math.random() - 0.5) * 0.4, P.y + 0.3 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3, -P.vx * 0.1, -P.vy * 0.1, 0, 0.35, 0.07, 0.01, 1, 1, 0.9, 0.5, 0, 1);
  if (swinging) { P.ropeK = Math.min(1, P.ropeK + dt * 9); V.set(P.x, P.y + 0.5, 0); V2.set(a.x, a.y, 0).sub(V); const len = V2.length() * P.ropeK; leash.visible = true; leash.position.copy(V); Q.setFromUnitVectors(UP, V2.normalize()); leash.quaternion.copy(Q); leash.scale.set(1, len, 1); if (P.hung > 0.25) hint('h_swing'); }
  else leash.visible = false;
  // ---- Staś, the end
  { const u = stas.userData, wave = win || P.x > END - 22; u.arms.forEach((ar, i) => { const s = i ? 1 : -1, t = wave ? s * (2.5 + Math.sin(G.t * 9 + i) * 0.35) : s * 0.18; ar.rotation.z += (t - ar.rotation.z) * Math.min(1, dt * 7); }); u.eyes.scale.y = G.t % 3.7 < 0.12 ? 0.12 : 1; stas.position.y = PLAT[PLAT.length - 1][2] + (win ? Math.abs(Math.sin(G.endT * 6)) * 0.14 : 0); }
  if (win) { G.endT += dt; P.vx = 0; if (Math.random() < dt * 30) pGlow.spawn(P.x + (Math.random() - 0.5) * 6, P.y + Math.random() * 4, 0.5, (Math.random() - 0.5), 1 + Math.random(), 0, 1.2, 0.2, 0.02, 4, 3 * Math.random() + 1, 1, 1, 1, 1); if (G.endT > 4.5 && $('end').classList.contains('hidden')) finish(); }
  // fireflies, midges over the water
  if (Math.random() < dt * 14) pGlow.spawn(camera.position.x + (Math.random() - 0.5) * 34, 0.4 + Math.random() * 9, -8 + Math.random() * 10, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 3.5, 0.02, 0.09, 2.2, 3.2, 0.7, 0.9, 0, 0);
  if (Math.random() < dt * 0.6) { const r = rings.reduce((q, b) => (q.t > b.t ? q : b)); r.t = 0.5; r.m.position.x = camera.position.x + (Math.random() - 0.5) * 24; r.m.position.z = -2 - Math.random() * 6; wave(r.m.position.x, r.m.position.z, 0.5); }
  pFx.update(dt); pGlow.update(dt); hud();
  // ---- camera, light, sound
  const wide = Math.min(1, camera.aspect / 1.6), dist = 17 / wide;
  if (sh.mode === 'title') { V.set(4, 2.2, 13 / wide); look.lerp(V2.set(5, 3.4, 0), Math.min(1, dt * 3)); }
  else if (win) { V.set(P.x - 1, P.y + 2.2, 11 / wide); look.lerp(V2.set(P.x + 0.5, P.y + 1.2, 0), Math.min(1, dt * 3)); }
  else { const lx = P.x + clamp(P.vx * 0.45, -3, 4) + 2.5, ly = clamp(P.y * 0.55 + 3.6, 4.4, 10); V.set(lx, Math.max(1.5, ly - 2.6), dist); look.lerp(V2.set(lx, ly, 0), Math.min(1, dt * 5)); }
  camera.position.lerp(V, Math.min(1, dt * 4)); camera.lookAt(look);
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
  buildWorld(); buildActors(); reset(); sh.mode = 'title'; $('nAlert').querySelector('i').textContent = '🏠'; $('nAlert').className = 'ui warm'; $('flash').style.background = 'radial-gradient(ellipse at center, rgba(200,30,20,0) 40%, rgba(200,30,20,.55))';
  if (!sh.isTouch) { reflRT = new THREE.WebGLRenderTarget(HQ ? 960 : 640, HQ ? 540 : 360, { type: THREE.HalfFloatType }); uRefl.value = reflRT.texture; uReflK.value = 1; reflCam = camera.clone(); noRefl.push(ring, blob, pFx.mesh, ...rings.map((q) => q.m)); const d0 = sh.draw; sh.draw = () => { renderRefl(); d0(); }; }
  step(0.016); renderer.compile(scene, camera); sh.draw();
  // a simple player for tests: runs, jumps at the edge, grabs the branch ahead and lets go on the way up
  const bot = () => { const k = sh.keys; k.ArrowRight = true; k.ArrowLeft = false; if (sh.mode !== 'play' || P.sink > 0) return;
    if (P.on >= 0) { const [, x1] = PLAT[P.on], sm2 = shrooms.find((s) => s.x > P.x && s.x < x1 + 2 && Math.abs(s.y - 0.75 - PLAT[P.on][2]) < 0.1); if (held) { release(); held = false; } if (P.x > x1 - 0.25 && !sm2) press(); }
    else if (P.pad >= 0) press();
    else if (P.rope < 0) { const i = best(); if (i >= 0 && anch[i].x > P.x - 1 && P.vy < 3) { press(); held = true; } }
    else { const a = anch[P.rope], ang = Math.atan2(P.x - a.x, a.y - P.y); if ((ang > 0.75 && P.vx > 0 && P.vy > 0) || (anch[P.rope].dry && anch[P.rope].t > 1.2 && P.vx > 0)) { release(); held = false; } } };
  window.__swing = { G, P, sh, step, press, release, anch, pads, bones, PLAT, camera, renderer, bot, best,
    sim: (secs, useBot = false, dt = 1 / 60, draw = true) => { for (let t = 0; t < secs; t += dt) { if (useBot) bot(); step(dt); } if (draw) sh.draw(); return { mode: sh.mode, x: +P.x.toFixed(1), y: +P.y.toFixed(1), on: P.on, rope: P.rope, falls: G.falls, bones: G.bones, cp: P.cp, time: +G.time.toFixed(1) }; } };
  sh.run(step);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

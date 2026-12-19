// Level 10 – "Kości dinozaura": Staś is sure a dinosaur lies under grandpa's garden. Łatka digs for its bones.
// The garden is seen in cross-section: a grid of earth cells, one metre each. Łatka digs sideways and down (and, with
// Up, overhead), falls when there is nothing under her and can climb a step one cell high – so a straight shaft is a
// trap and the way back has to be dug as stairs. Pale loose earth and boulders drop when dug under; moles push fresh
// earth into the tunnels and knock the bone out of her mouth. Each of the four bones is carried up to Staś in turn.
import * as THREE from 'three';
import { createTextures, sm, lerp, clamp, rng, fbm } from './textures.js';
import { buildDog } from './dog.js';
import { HQ, addFur, DOG_FUR } from './fur.js';
import { Particles, fogUniforms } from './fx.js';
import { record } from './records.js';
import { makeUniforms, patchMat, daySky, plantTrees } from './real.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeShell, hexC, mixC, mulC, loft, prim, ball, paintMat, part, buildKid } from './shell.js';

const GARDEN = (() => { try { return localStorage.getItem('latka_dig_won') === '1' && localStorage.getItem('latka_dig_garden') === '1' ? 1 : 0; } catch (e) { return 0; } })();   // 1: the neighbour's garden, a mirrored dig with a mammoth in it
const TXT = {
  pl: {
    over: 'Poziom 10', title: 'Kości dinozaura', start: 'Kop!', again: 'Jeszcze raz', menu: 'Menu',
    story: 'Staś jest pewien, że pod ogrodem dziadka Lesława leży dinozaur. Łatka kopie najlepiej w okolicy: znajdź cztery wielkie kości i wynieś je na górę. Tylko zaplanuj tunele tak, żeby dało się wrócić!',
    keys: 'Strzałki / WASD — ruch i kopanie · ↑ — kopanie nad głową, ↑ + bok — stopień w górę · Spacja — deska pod sypki strop albo latarenka · H — hau! (płoszy krety; dwa razy: lina od Stasia) · M — muzyka',
    keys_t: 'Lewy kciuk — ruch i kopanie (w górę + w bok: stopień) · łapka — deska pod sypki strop albo latarenka · Hau! — płoszy krety, dwa razy: lina od Stasia',
    count: (b, n, m) => `Kości: ${b}/4 · ciastka: ${n}/${m}`, depth: (d) => (d > 0 ? `głębokość: ${d} m` : 'w ogrodzie'), carry: 'niesiesz kość — na górę!',
    h_start: 'Kop w dół i na boki. Łatka wdrapie się tylko na jeden stopień — kop schodki, nie studnie!', h_loose: 'Jasna, sypka ziemia osuwa się, gdy ją podkopiesz. Nie stój pod nią!',
    h_boulder: 'Głaz! Spadnie, gdy wykopiesz ziemię pod nim. Może spaść też na kreta… Wolny głaz da się przepchnąć w bok.', h_rock: 'Skała — tędy się nie przekopiesz. Trzeba ją obejść.', h_clay: 'Czerwona glina jest twarda: kopie się wolniej i bardziej męczy.',
    h_mole: 'Kret! Zasypuje tunele i wytrąca kość z pyska. Zaszczekaj (H), to ucieknie.', h_mole_t: 'Kret! Zasypuje tunele i wytrąca kość z pyska. Zaszczekaj, to ucieknie.',
    h_bone: 'Kość dinozaura! Łatka uniesie tylko jedną — zanieś ją Stasiowi na górę.', h_tired: 'Łatka się męczy. Wróć na trawę odpocząć albo znajdź ciastko.', h_stuck: 'Nie ma wyjścia? Zaszczekaj dwa razy — Staś spuści linę.',
    h_up: 'Żeby wejść wyżej, wykop stopień: ↑ nad głową, potem ↑ + bok.', h_deliver: 'Brawo! Następna kość leży głębiej.', h_rest: 'Na trawie Łatka szybko odzyskuje siły.',
    h_water: 'Woda zalewa tunel od dołu! W wodzie Łatka szybko słabnie — uciekaj wyżej.', h_wet: 'Mokra, niebieskawa ziemia: za nią jest woda. Kop ją tylko wtedy, gdy masz drogę w górę.', h_plank: 'Sypka ziemia nad głową? Stań pod nią i naciśnij Spację: deska z szopy Stasia podeprze strop.', h_plank_t: 'Sypka ziemia nad głową? Stań pod nią i naciśnij łapkę: deska z szopy Stasia podeprze strop.',
    h_push: 'Głaz przepchnięty! Zepchnięty nad pustkę spadnie — także na kreta.', h_cave: 'Jaskinia z kryształami! Każdy kryształ dodaje sił.',
    gem: (n) => `Kryształ ${n}/6! +siły`, find: ['Stary but dziadka!', 'Srebrna moneta!', 'Zaginiona kaczuszka Stasia!'], plank: 'Strop podparty', noPlank: 'Deski się skończyły', noNeed: 'Tu nie ma czego podpierać', moleAte: 'Kret zjadł ciastko!', moleRob: 'Kret porwał kość! Zaszczekaj albo go dogoń!', moleDrop: 'Kret upuścił kość', splash: 'Chlup! Woda!',
    h_pipe: 'Stara rura z wodą! Przekopana zaleje tunel. Lepiej ją obejść.', h_cable: 'Żółto-czarny kabel! Przekopany zgasi lampkę Łatki na długą chwilę. Omiń go.', pipe: 'Rura pękła! Woda!', cable: 'Bzzzt! Lampka zgasła!', lampOn: 'Lampka znów świeci',
    h_jar: 'Ciemno? Spacja wiesza latarenkę ze świetlikami (pod pewnym stropem). Krety omijają światło. Spacja w tym samym miejscu zabiera ją z powrotem.', h_jar_t: 'Ciemno? Łapka wiesza latarenkę ze świetlikami (pod pewnym stropem). Krety omijają światło. Łapka w tym samym miejscu zabiera ją z powrotem.', jar: 'Latarenka zawieszona', jarBack: 'Latarenka zabrana', noJar: 'Nie masz już latarenek',
    h_treat: 'Masz ciastko dla kreta w okularach! Gdy do ciebie podejdzie, zje je i wykopie tunel: do najbliższej kości albo — gdy niesiesz kość — schodki w górę. Tylko na niego nie szczekaj!', helpGo: 'Kret w okularach kopie dla ciebie tunel!', helpDone: 'Tunel gotowy!', helpNo: 'Kret nie znalazł drogi',
    h_vault: 'Skarbiec! Przepchnij oba głazy na świecące płyty, a podłoga się otworzy.', vaultOpen: 'Skarbiec otwarty!', chest: 'Skrzynia smakołyków! Pełnia sił!', h_scent: 'Kość widać dopiero z bliska. Z daleka Łatka czuje ją nosem — idź za smużką zapachu.',
    garden: ['Ogród dziadka 🦖', 'Ogród sąsiadki 🦣'], unlock: ' Nowy ogród odblokowany: mamut u sąsiadki — wybierzesz go na ekranie startowym.', vaultWin: ' Skarbiec zdobyty!',
    bone: ['Czaszka!', 'Żebra!', 'Wielka kość nogi!', 'Ogon!'], yum: 'Mniam! +siły', ouch: 'Auć!', buried: 'Zasypało!', moleHit: 'Kret wytrącił kość!', moleOut: 'Kret ogłuszony!', rope: 'Staś spuścił linę', woof: 'Hau!', got: (n) => `Kość ${n}/4 na miejscu!`,
    zoneK: 'Warstwa', zones: ['Ogródek dziadka', 'Czerwona glina', 'Ciemna głębia'],
    winT: 'Dinozaur wykopany!', winX: (t, n, m, s, g, f) => `Szkielet stoi na trawniku, a Staś już szuka dla dinozaura imienia. Czas ${t}, ciastka ${n}/${m}, kryształy ${g}/6, znaleziska ${f}/3. ${s}`,
    loseT: 'Łatka opadła z sił', loseX: 'Staś wyciągnął zmęczoną Łatkę z dołu i dał jej miskę wody. Jutro kopiemy dalej — tylko częściej odpoczywaj na trawie!',
  },
  en: {
    over: 'Level 10', title: 'Dinosaur bones', start: 'Dig!', again: 'Again', menu: 'Menu',
    story: 'Staś is sure a dinosaur lies under grandpa Lesław\'s garden. Łatka is the best digger around: find the four great bones and carry them up. Just plan your tunnels so you can get back!',
    keys: 'Arrows / WASD — move and dig · ↑ — dig overhead, ↑ + side — a step up · Space — a plank under a loose roof, or a lantern · H — woof! (scares moles; twice: a rope from Staś) · M — music',
    keys_t: 'Left thumb — move and dig (up + sideways: a step) · paw — a plank under a loose roof, or a lantern · Woof — scares moles, twice: a rope from Staś',
    count: (b, n, m) => `Bones: ${b}/4 · biscuits: ${n}/${m}`, depth: (d) => (d > 0 ? `depth: ${d} m` : 'in the garden'), carry: 'carrying a bone — go up!',
    h_start: 'Dig down and sideways. Łatka can only climb one step — dig stairs, not wells!', h_loose: 'Pale loose earth slides down when you dig under it. Do not stand below!',
    h_boulder: 'A boulder! It falls when you dig the earth out from under it. It might fall on a mole, too… A free boulder can be pushed sideways.', h_rock: 'Rock — no digging through this. Go round.', h_clay: 'Red clay is hard: digging is slower and more tiring.',
    h_mole: 'A mole! It fills tunnels and knocks the bone out of her mouth. Bark (H) and it runs.', h_mole_t: 'A mole! It fills tunnels and knocks the bone out of her mouth. Bark and it runs.',
    h_bone: 'A dinosaur bone! Łatka can carry only one — take it up to Staś.', h_tired: 'Łatka is getting tired. Go back to the grass to rest, or find a biscuit.', h_stuck: 'No way out? Bark twice — Staś will lower a rope.',
    h_up: 'To get higher, dig a step: ↑ overhead, then ↑ + sideways.', h_deliver: 'Well done! The next bone lies deeper.', h_rest: 'On the grass Łatka gets her strength back quickly.',
    h_water: 'Water floods the tunnel from below! Łatka tires quickly in water — get higher.', h_wet: 'Wet, bluish earth: there is water behind it. Dig it only when you have a way up.', h_plank: 'Loose earth overhead? Stand under it and press Space: a plank from Staś\'s shed props the roof.', h_plank_t: 'Loose earth overhead? Stand under it and press the paw: a plank from Staś\'s shed props the roof.',
    h_push: 'Boulder pushed! Shoved over a gap it falls — on a mole, too.', h_cave: 'A crystal cave! Every crystal gives strength.',
    gem: (n) => `Crystal ${n}/6! +strength`, find: ['Grandpa\'s old boot!', 'A silver coin!', 'Staś\'s lost rubber duck!'], plank: 'Roof propped', noPlank: 'No planks left', noNeed: 'Nothing to prop here', moleAte: 'A mole ate a biscuit!', moleRob: 'The mole took the bone! Bark or catch it!', moleDrop: 'The mole dropped the bone', splash: 'Splash! Water!',
    h_pipe: 'An old water pipe! Dug through, it floods the tunnel. Better go round.', h_cable: 'A yellow-and-black cable! Dug through, it puts Łatka\'s lamp out for a long while. Avoid it.', pipe: 'The pipe burst! Water!', cable: 'Bzzzt! The lamp went out!', lampOn: 'The lamp is back',
    h_jar: 'Dark? Space hangs a firefly lantern (under a safe roof). Moles keep away from light. Space in the same place takes it back.', h_jar_t: 'Dark? The paw hangs a firefly lantern (under a safe roof). Moles keep away from light. The paw in the same place takes it back.', jar: 'Lantern hung', jarBack: 'Lantern taken', noJar: 'No lanterns left',
    h_treat: 'You have a biscuit for the mole in glasses! When it comes up to you it eats it and digs a tunnel: to the nearest bone or — when you carry a bone — stairs up. Just do not bark at it!', helpGo: 'The mole in glasses is digging you a tunnel!', helpDone: 'Tunnel ready!', helpNo: 'The mole found no way',
    h_vault: 'A vault! Push both boulders onto the glowing plates and the floor will open.', vaultOpen: 'The vault is open!', chest: 'A chest of treats! Full strength!', h_scent: 'A bone shows only from close by. From afar Łatka smells it — follow the wisp of scent.',
    garden: ['Grandpa\'s garden 🦖', 'The neighbour\'s garden 🦣'], unlock: ' New garden unlocked: the neighbour\'s mammoth — pick it on the start screen.', vaultWin: ' Vault taken!',
    bone: ['The skull!', 'Ribs!', 'A great leg bone!', 'The tail!'], yum: 'Yum! +strength', ouch: 'Ouch!', buried: 'Buried!', moleHit: 'The mole knocked the bone away!', moleOut: 'Mole knocked out!', rope: 'Staś lowered a rope', woof: 'Woof!', got: (n) => `Bone ${n}/4 in place!`,
    zoneK: 'Layer', zones: ['Grandpa\'s garden', 'Red clay', 'The dark deep'],
    winT: 'Dinosaur dug up!', winX: (t, n, m, s, g, f) => `The skeleton stands on the lawn and Staś is already looking for a name for the dinosaur. Time ${t}, biscuits ${n}/${m}, crystals ${g}/6, finds ${f}/3. ${s}`,
    loseT: 'Łatka ran out of strength', loseX: 'Staś pulled tired Łatka out of the hole and gave her a bowl of water. We dig on tomorrow — just rest on the grass more often!',
  },
};
if (GARDEN) {
  Object.assign(TXT.pl, { title: 'Mamut u sąsiadki', story: 'Dinozaur stoi już na trawniku dziadka, a pani Helena zza płotu mówi, że u niej pod rabatkami też coś chrzęści. Staś zagląda przez sztachety: to chyba mamut! Wykop cztery wielkie kości — ogród jest inny, a krety te same.',
    bone: ['Czaszka z ciosami!', 'Żebra!', 'Wielka kość nogi!', 'Kręgi ogona!'], zones: ['Rabatki pani Heleny', 'Czerwona glina', 'Ciemna głębia'], winT: 'Mamut wykopany!', winX: (t, n, m, s, g, f) => `Mamut stoi między rabatkami, a pani Helena piecze dla Łatki ciasteczka. Czas ${t}, ciastka ${n}/${m}, kryształy ${g}/6, znaleziska ${f}/3. ${s}` });
  Object.assign(TXT.en, { title: 'The neighbour\'s mammoth', story: 'The dinosaur already stands on grandpa\'s lawn, and Mrs Helena over the fence says something crunches under her flower beds, too. Staś peers through the pickets: a mammoth, surely! Dig up the four great bones — the garden is different, the moles are the same.',
    bone: ['The skull with tusks!', 'Ribs!', 'A great leg bone!', 'Tail bones!'], zones: ['Mrs Helena\'s flower beds', 'Red clay', 'The dark deep'], winT: 'Mammoth dug up!', winX: (t, n, m, s, g, f) => `The mammoth stands among the flower beds and Mrs Helena is baking biscuits for Łatka. Time ${t}, biscuits ${n}/${m}, crystals ${g}/6, finds ${f}/3. ${s}` });
}
const HUD = ['nTop', 'nAlert'];
const sh = makeShell({ cls: 'dig', TXT, hud: HUD, fov: 38, bloom: [0.35, 0.6, 1.25], exposure: 1.05, start: () => startGame(), reset: () => reset(), button: (n, d) => { if (n === 'bark' && d) bark(); if (n === 'jump' && d) plank(); }, lang: () => { hud(); if (gardenBtn) showGarden(); } });
const { $, scene, camera, renderer, audio, T, hint, pick, buzz } = sh;

// ------------------------------------------------------------------ the grid
const W = 21, D = 38, AIR = 0, SOIL = 1, CLAY = 2, ROCK = 3, LOOSE = 4, BOULDER = 5, DEEP = 6, WET = 7, PIPE = 8, CABLE = 9, HOME = 10;      // HOME: the column Łatka starts in
const grid = new Uint8Array(W * D), start = new Uint8Array(W * D), deco = new Uint8Array(W * D), occ = new Uint8Array(W * D);
const get = (x, y) => (x < 0 || x >= W || y >= D ? ROCK : y < 0 ? AIR : grid[y * W + x]);
const solid = (t) => t !== AIR, diggable = (t) => t === SOIL || t === CLAY || t === LOOSE || t === DEEP || t === WET || t === PIPE || t === CABLE;
const HARD = { 1: [0.2, 0.5], 2: [0.44, 1.1], 4: [0.15, 0.3], 6: [0.32, 0.8], 7: [0.25, 0.5], 8: [0.55, 1.2], 9: [0.4, 1] };                // seconds and strength per cell
const mx = (x) => (GARDEN ? W - 1 - x : x), mxy = (a) => a.map(([x, y]) => [mx(x), y]), NS = GARDEN ? 47 : 0;
const BONES = mxy([[16, 6], [3, 15], [17, 25], [8, 34]]), BIS = [], MOLE_HOME = mxy([[5, 8], [14, 18], [6, 28]]), CAVES = mxy([[11, 16], [13, 28], [3, 33]]), WETS = mxy([[2, 11], [3, 11], [2, 12], [18, 21], [18, 22], [17, 22], [2, 36], [3, 36], [2, 35]]), FINDS = mxy([[2, 6], [18, 13], [17, 29]]);
const PIPES = mxy([[9, 13], [10, 13], [11, 13], [12, 13], [13, 13], [14, 13]]), CABLES = mxy([[2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [12, 26], [13, 26], [14, 26], [15, 26]]);
// the vault at the bottom: a walled corridor with two boulders and two plates, a sealed chamber with a chest under it
const SOCK = mxy([[11, 33], [17, 33]]).map(([x, y]) => y * W + x), GATE = 34 * W + mx(14), DOOR = 35 * W + mx(10), CHEST = 35 * W + mx(12), noMole = new Set(), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function generate() {
  const R = rng(2024 + GARDEN);
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
    let t = y < 11 ? SOIL : y < 23 ? (fbm(x * 0.3 + NS, y * 0.3, 2, 3) > 0.62 ? SOIL : CLAY) : DEEP;
    const rk = fbm(x * 0.33 + 9 + NS, y * 0.33, 2, 7), ls = fbm(x * 0.4 + 30 + NS, y * 0.4 + 5, 2, 11);
    if (y > 2 && rk > 0.69 - y * 0.0035) t = ROCK; else if (y > 1 && ls > 0.66) t = LOOSE;
    if (x === 0 || x === W - 1 || y === D - 1) t = ROCK;
    grid[y * W + x] = t;
  }
  const shelf = (y, x0, x1) => { for (let x = x0; x <= x1; x++) grid[y * W + mx(x)] = ROCK; };                       // rock shelves that have to be walked round
  shelf(9, 1, 12); shelf(10, 5, 9); shelf(20, 8, 19); shelf(21, 12, 16); shelf(30, 1, 6); shelf(30, 11, 19);
  for (let y = 0; y < 3; y++) for (let x = HOME - 1; x <= HOME + 1; x++) grid[y * W + x] = SOIL;                // soft earth to start in
  for (const [x, y] of mxy([[12, 4], [6, 6], [15, 12], [9, 14], [4, 19], [13, 23], [16, 27], [5, 26], [4, 32]])) { grid[y * W + x] = BOULDER; if (grid[(y + 1) * W + x] === ROCK) grid[(y + 1) * W + x] = y < 11 ? SOIL : y < 23 ? CLAY : DEEP; }
  for (const [x, y] of mxy([[13, 3], [14, 3], [13, 2], [7, 12], [8, 12], [7, 11], [16, 16], [17, 16], [16, 15], [3, 22], [4, 22], [10, 26], [11, 26], [10, 25], [15, 31]])) grid[y * W + x] = LOOSE;
  for (const [x, y] of BONES) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (y + j) * W + x + i; if (grid[q] === ROCK && x + i > 0 && x + i < W - 1) grid[q] = y < 11 ? SOIL : y < 23 ? CLAY : DEEP; if (!i && !j) grid[q] = y < 11 ? SOIL : y < 23 ? CLAY : DEEP; }
  const soft = (y) => (y < 11 ? SOIL : y < 23 ? CLAY : DEEP), open = (x, y) => { const t = grid[y * W + x]; if (t === ROCK || t === BOULDER) grid[y * W + x] = soft(y); };
  for (let y = 7; y <= 12; y++) { open(mx(15), y); open(mx(16), y); } for (let y = 18; y <= 23; y++) { open(mx(4), y); open(mx(5), y); } for (let y = 28; y <= 32; y++) { open(mx(8), y); open(mx(9), y); }   // the ways round the shelves
  for (const [cx, cy] of CAVES) {                                // crystal caves: a low room with a floor that holds
    for (let i = -1; i <= 1; i++) { grid[cy * W + cx + i] = AIR; const f = (cy + 1) * W + cx + i; if (grid[f] !== ROCK) grid[f] = soft(cy + 1); } grid[(cy - 1) * W + cx] = AIR;
    for (const [i, j] of [[-1, -1], [1, -1], [0, -2], [-2, 0], [2, 0]]) { const q = (cy + j) * W + cx + i; if (grid[q] === LOOSE || grid[q] === BOULDER) grid[q] = soft(cy + j); } }
  for (const [x, y] of WETS) grid[y * W + x] = WET; for (const [x, y] of FINDS) grid[y * W + x] = soft(y);
  for (const [x, y] of PIPES) grid[y * W + x] = PIPE; for (const [x, y] of CABLES) grid[y * W + x] = CABLE;
  { const V = (x, y, t) => { grid[y * W + mx(x)] = t; };
    for (let x = 10; x <= 18; x++) { V(x, 32, ROCK); V(x, 34, ROCK); V(x, 36, ROCK); V(x, 33, x === 10 || x === 18 ? ROCK : x === 13 || x === 15 ? BOULDER : AIR); V(x, 35, x === 10 || x === 18 ? ROCK : AIR); for (let y = 32; y <= 36; y++) noMole.add(y * W + mx(x)); if (x < 18) { const q = 31 * W + mx(x); if (grid[q] === ROCK || grid[q] === BOULDER) grid[q] = DEEP; } }
    V(14, 32, DEEP); V(9, 35, DEEP); V(9, 34, DEEP); V(9, 33, DEEP); }
  for (const [bx, by] of BONES) {                                // every bone can be reached: if rock shuts it in, a way is opened towards it
    const seen = new Uint8Array(W * D), q = [HOME]; seen[HOME] = 1; let ok = false;
    while (q.length) { const i = q.pop(), x = i % W, y = (i / W) | 0; if (x === bx && y === by) { ok = true; break; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 1 || X >= W - 1 || Y < 0 || Y >= D - 1) continue; const j = Y * W + X, t = grid[j]; if (seen[j] || t === ROCK || t === BOULDER) continue; seen[j] = 1; q.push(j); } }
    if (!ok) { let x = bx, y = by; while (y > 0 && !seen[y * W + x]) { open(x, y); y--; } }
  }
  BIS.length = 0; let tries = 0;
  while (BIS.length < 16 && tries++ < 4000) { const x = 1 + ((R() * (W - 2)) | 0), y = 2 + ((R() * (D - 4)) | 0), t = grid[y * W + x]; if ((t === SOIL || t === CLAY || t === DEEP) && ![...BONES, ...FINDS].some((b) => b[0] === x && b[1] === y) && !BIS.some((b) => Math.abs(b[0] - x) + Math.abs(b[1] - y) < 4) && Math.abs(y - BIS.length * 2.1 - 2) < 5) BIS.push([x, y]); }
  { const Rd = rng(404); for (let y = 1; y < D - 1; y++) for (let x = 1; x < W - 1; x++) { const t = grid[y * W + x], r = Rd(); deco[y * W + x] = r > 0.11 ? 0 : t === SOIL && y < 11 ? (r < 0.06 ? 3 : 2) : t === CLAY ? (r < 0.05 ? 2 : 1) : t === DEEP || t === ROCK ? (r < 0.07 ? 1 : 0) : 0; } }
  start.set(grid);
}

// ------------------------------------------------------------------ state
const G0 = () => ({ t: 0, time: 0, bones: 0, bis: 0, endT: 0, barkT: 9, barkCd: 0, zone: -1, scan: 0, partyT: 0, dug: 0, planks: 5, gems: 0, finds: 0, stolen: 0, dirt: 0, dirtShown: -1, shakeT: 0, wasUnder: false, waterT: 0, tick: 0, wet: false, push: null, mapT: 0, roar: false, peek: 0, jars: 4, treats: 0, darkT: 0, vault: false, chest: false, stasK: 0, stasDir: 1, stasT: 0, scentT: 0, wetScan: 0, bird: 0, birdT: 3, birdS: 0 }), G = G0();
const P = { cx: HOME, cy: -1, fx: HOME, fy: -1, ax: HOME, ay: -1, state: 'idle', t: 0, dur: 0, face: 1, tilt: 0, carry: -1, stamina: 100, stun: 0, noPick: 0, digX: 0, digY: 0, digT: 0, moved: 0 };
const wob = new Map(), fallers = [], items = new Map(), moles = [], trail = new Float32Array(W * D), tmask = new Uint8Array(W * D), trailOn = new Set(), chunks = [], allItems = [], props = new Set(), water = new Float32Array(W * D), springs = [], heap = new Float32Array(W * D), heapOn = new Set(), damp = new Uint8Array(W * D), jarAt = [-1, -1, -1, -1], drips = [], dripSrc = [], puddles = [];
let heapMesh, puddleMesh, dripMesh, glint, jarG = [], jarL = [], shadowN = 0, plates = [], chestG, flies = [], bird, heapDirty = true, gardenBtn, propsDirty = true, dinoG, aNb, occTex, roots, rootsDirty = true, mound, hill, hillMole, dogMats = [], mapC, mapX, mapDirty = true, waterMesh, plankMesh, starMesh, debris, RU, tex, dog, dh, blocks, aInfo, aEdge, lumps, pDirt, pGlow, stas, sun, hemi, dino = [], barrow, rope, mouth, lampGlow;
const MUD = new THREE.Color(0.3, 0.19, 0.1), M4 = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), tmpV = new THREE.Vector3(), look = new THREE.Vector3(0, 0, 0), SUN = new THREE.Vector3(0.3, 0.75, 0.6).normalize();
const wx = (cx) => cx - HOME, wy = (cy) => -cy - 0.5;
// the lamp on Łatka's collar and the firefly lanterns: beyond their reach the deep earth is dark
const LU = { uLamp: { value: new THREE.Vector4(0, 0, 0, 7.5) }, uLan: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } };
const LAMP_GLSL = 'uniform vec4 uLamp; uniform vec3 uLan[4]; float lampLit(vec2 p) { float a = clamp((uLamp.w - length(p - uLamp.xy)) / (uLamp.w * 0.7), 0.0, 1.0), l = uLamp.z * a * a * (3.0 - 2.0 * a); for (int i = 0; i < 4; i++) { float b = clamp((4.8 - length(p - uLan[i].xy)) / 3.5, 0.0, 1.0); l = max(l, uLan[i].z * b * b * (3.0 - 2.0 * b)); } return l; }\n';

// ------------------------------------------------------------------ the earth: one instanced box per cell, painted by a shader in world space
function buildBlocks() {
  const N = W * D + 5, geo = new THREE.BoxGeometry(1, 1, 1.6);
  aInfo = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); aEdge = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); aNb = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); aInfo.setUsage(THREE.DynamicDrawUsage); aEdge.setUsage(THREE.DynamicDrawUsage); aNb.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aInfo', aInfo); geo.setAttribute('aEdge', aEdge); geo.setAttribute('aNb', aNb);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  mat.onBeforeCompile = (s) => { s.uniforms.uT = RU.uTime; s.uniforms.uLamp = LU.uLamp; s.uniforms.uLan = LU.uLan;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo, aEdge, aNb; varying vec4 vInfo, vEdge, vNb; varying vec3 vLp, vWq, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = aInfo; vEdge = aEdge; vNb = aNb; vLp = position; vNo = normal; vWq = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${LAMP_GLSL}uniform float uT; varying vec4 vInfo, vEdge, vNb; varying vec3 vLp, vWq, vNo; float digGlow = 0.0, n1, n2, n3, gr, peb, pl, front; vec3 st; vec2 uv;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p) { return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.3) * 0.15 + vn(p * 8.3) * 0.1; }
      vec3 vor(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(h21(i + g), h21(i + g + 17.3)) * 0.8 + 0.1; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = h21(i + g + 3.7); } else if (d < d2) d2 = d; } return vec3(d1, d2, id); }
      vec3 soil(float t, float own) { vec3 col; float kind = t; if (t > 7.5) t = vWq.y > -11.0 ? 1.0 : vWq.y > -23.0 ? 2.0 : 6.0;
        if (t < 1.5) { col = mix(vec3(0.36, 0.215, 0.11), vec3(0.25, 0.14, 0.075), smoothstep(0.35, 0.65, n1)) * (0.82 + 0.3 * n2) * (0.92 + 0.14 * sin(vWq.y * 6.3 + n3 * 7.0)); col *= 0.9 + 0.2 * gr; col = mix(col, mix(vec3(0.36, 0.3, 0.24), vec3(0.62, 0.58, 0.52), fract(st.z * 31.0)) * pl, peb * 0.9);
          float root = smoothstep(0.035, 0.01, abs(fract(uv.x * 0.9 + n3 * 0.9 + fb(vec2(uv.y * 0.9, 3.0)) * 0.5) - 0.5)) * smoothstep(-3.6, -0.6, vWq.y) * step(0.3, n1); col = mix(col, vec3(0.55, 0.42, 0.26), root * 0.8); }
        else if (t < 2.5) { float band = sin((vWq.y + fb(uv * 0.7) * 1.6) * 13.0); col = mix(vec3(0.6, 0.25, 0.11), vec3(0.4, 0.13, 0.07), smoothstep(-0.4, 0.4, band)) * (0.8 + 0.35 * n2) * (0.92 + 0.16 * gr); col = mix(col, vec3(0.74, 0.5, 0.3) * pl, peb * step(0.8, st.z)); }
        else if (t < 3.5) { vec3 v2 = vor(uv * 1.6 + 5.0); float crack = smoothstep(0.07, 0.0, v2.y - v2.x); col = mix(vec3(0.3, 0.31, 0.35), vec3(0.5, 0.5, 0.53), v2.z) * (0.78 + 0.4 * n2) * (0.9 + 0.2 * gr); col *= 1.0 - crack * 0.6; col += 0.1 * smoothstep(0.86, 0.9, gr * n2 + 0.45); }
        else if (t < 4.5) { vec3 v2 = vor(uv * 9.0); col = mix(vec3(0.72, 0.58, 0.34), vec3(0.56, 0.42, 0.22), v2.z) * (0.75 + 0.4 * smoothstep(0.5, 0.1, v2.x)) * (0.9 + 0.2 * gr); col *= 0.92 + 0.12 * sin((uv.x + uv.y) * 22.0); }
        else if (t < 6.5) { col = mix(vec3(0.15, 0.115, 0.14), vec3(0.085, 0.07, 0.1), smoothstep(0.35, 0.65, n1)) * (0.8 + 0.4 * n2) * (0.9 + 0.2 * gr); col = mix(col, vec3(0.3, 0.29, 0.32) * pl, peb * 0.8);
          vec3 v2 = vor(uv * 2.1 + 9.0); float cry = smoothstep(0.16, 0.05, v2.x) * step(0.8, v2.z); col = mix(col, vec3(0.3, 0.85, 0.95), cry); digGlow += own * cry * (0.5 + 0.5 * sin(v2.z * 90.0 + vWq.y)) * front; }
        else { vec3 v2 = vor(uv * 5.0 + vec2(0.0, uT * 0.25)); col = mix(vec3(0.1, 0.17, 0.24), vec3(0.17, 0.3, 0.4), n1) * (0.8 + 0.4 * n2); float drop = smoothstep(0.2, 0.08, v2.x) * step(0.55, v2.z); col = mix(col, vec3(0.45, 0.7, 0.9), drop * 0.8); col += vec3(0.1, 0.2, 0.3) * smoothstep(0.6, 1.0, sin(vWq.y * 9.0 - uT * 2.0 + n3 * 9.0)) * 0.5; digGlow += own * drop * 0.25 * front; }
        if (kind > 7.5) {                                        // an old water pipe with flanges, or a striped cable, running through the earth
          float cab = step(8.5, kind), py = vLp.y + cab * sin(vWq.x * 5.0) * 0.05, fl = smoothstep(0.4, 0.44, abs(vLp.x)), hw = mix(0.19 + 0.05 * fl, 0.07, cab), m = smoothstep(hw, hw - 0.025, abs(py)) * front, rd = sqrt(max(0.0, 1.0 - py * py / (hw * hw)));
          vec3 pc = mix(mix(vec3(0.2, 0.4, 0.36), vec3(0.42, 0.3, 0.18), smoothstep(0.45, 0.7, n2)) * (1.0 - 0.3 * fl), mix(vec3(0.05, 0.05, 0.06), vec3(0.95, 0.72, 0.08), step(0.5, fract(vWq.x * 3.0 + py * 3.0))), cab);
          pc = pc * (0.4 + 0.8 * rd) + 0.22 * smoothstep(0.05, 0.0, abs(py - hw * 0.45)); col = mix(col * (1.0 - 0.45 * smoothstep(hw + 0.1, hw, abs(py)) * front), pc, m); }
        return col; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float t = vInfo.x; front = step(0.5, vNo.z); uv = abs(vNo.z) > 0.5 ? vWq.xy : abs(vNo.x) > 0.5 ? vec2(vWq.z + 3.0, vWq.y) : vec2(vWq.x, vWq.z + 5.0);
        n1 = fb(uv * 1.7); n2 = fb(uv * 6.0 + 4.0); n3 = vn(uv * 0.45 + 2.0); gr = h21(floor(uv * 90.0)); float depth = clamp(-vWq.y / 38.0, 0.0, 1.0); st = vor(uv * 3.2);
        peb = smoothstep(0.0, 0.03, (0.05 + fract(st.z * 13.0) * 0.2) * step(0.78, st.z) - st.x); pl = clamp(0.75 + (0.2 - st.x) * 1.4, 0.4, 1.2);
        // the corners of a tunnel are worn round
        if (front > 0.5) { float r = 0.2 + 0.05 * n2; vec2 a = abs(vLp.xy) - (0.5 - r); float sx = vLp.x < 0.0 ? vEdge.x : vEdge.y, sy = vLp.y < 0.0 ? vEdge.w : min(vEdge.z, 1.0); if (sx > 0.5 && sy > 0.5 && a.x > 0.0 && a.y > 0.0 && length(a) > r) discard; }
        vec3 col = soil(t, 1.0);
        // one kind of earth runs into the next along a ragged line, not along the grid
        if (front > 0.5) { float wv = (n2 - 0.5) * 0.3 + (vn(uv * 3.1 + 9.0) - 0.5) * 0.34, d;
          if (abs(vNb.x - t) > 0.5) { d = (vLp.x + 0.5) - wv; if (d < 0.2) col = mix(col, soil(vNb.x, 0.0), 1.0 - smoothstep(-0.2, 0.2, d)); }
          if (abs(vNb.y - t) > 0.5) { d = (0.5 - vLp.x) + wv; if (d < 0.2) col = mix(col, soil(vNb.y, 0.0), 1.0 - smoothstep(-0.2, 0.2, d)); }
          float wh = (n2 - 0.5) * 0.3 + (vn(uv * 3.1 + 31.0) - 0.5) * 0.34;
          if (abs(vNb.z - t) > 0.5) { d = (0.5 - vLp.y) + wh; if (d < 0.2) col = mix(col, soil(vNb.z, 0.0), 1.0 - smoothstep(-0.2, 0.2, d)); }
          if (abs(vNb.w - t) > 0.5) { d = (vLp.y + 0.5) - wh; if (d < 0.2) col = mix(col, soil(vNb.w, 0.0), 1.0 - smoothstep(-0.2, 0.2, d)); } }
        // fossils and worms in the cut face
        if (vInfo.z > 0.5 && front > 0.5) { float ca = h21(floor(vWq.xy)) * 6.28, cs = cos(ca), sn = sin(ca); vec2 q = mat2(cs, -sn, sn, cs) * vLp.xy;
          if (vInfo.z < 1.5) { float r = length(q) / 0.27, a = atan(q.y, q.x), sp = fract(log(max(r, 0.05)) * 1.9 + a / 6.2832), m = 1.0 - smoothstep(0.92, 1.0, r); float seam = smoothstep(0.36, 0.46, abs(sp - 0.5)), rib = smoothstep(0.3, 0.9, sin(a * 16.0 + log(max(r, 0.05)) * 12.0));
            vec3 sc = vec3(0.74, 0.68, 0.52) * (0.75 + 0.25 * rib) * (1.0 - 0.6 * seam) * (0.8 + 0.3 * n2); col = mix(col, sc, m * 0.85 * smoothstep(0.06, 0.12, r)); }
          else if (vInfo.z < 2.5) { float hw = 0.14 * (1.0 - pow(abs(q.x) / 0.3, 2.0)), m = step(abs(q.x), 0.3) * smoothstep(0.0, 0.02, hw - abs(q.y)); float vein = max(smoothstep(0.012, 0.004, abs(q.y)), 0.7 * smoothstep(0.1, 0.03, abs(fract((q.x - abs(q.y) * 0.9) * 13.0) - 0.5)));
            col = mix(col, col * 0.5 + vec3(0.03, 0.025, 0.0), m * 0.8); col = mix(col, col * 2.0 + 0.05, m * vein * 0.55); }
          else { float y0 = sin(q.x * 13.0 + uT * 3.0) * 0.04, len = 0.2 + 0.04 * sin(uT * 1.7 + ca), m = smoothstep(0.03, 0.02, abs(q.y - y0)) * smoothstep(len, len - 0.03, abs(q.x)); col = mix(col, vec3(0.86, 0.5, 0.48) * (0.8 + 0.2 * step(0.0, sin(q.x * 110.0))), m); } }
        if (vInfo.w > 0.0 && front > 0.5) { float mk = floor(vInfo.w + 0.001), sg = clamp(fract(vInfo.w) / 0.99, 0.0, 1.0), d = 9.0; vec2 q = vLp.xy + (vec2(vn(uv * 4.0 + 3.0), vn(uv * 4.0 + 17.0)) - 0.5) * 0.16;
          if (mod(mk, 2.0) > 0.5) d = min(d, length(q - vec2(-1.0, 0.0) * clamp(-q.x, 0.0, 0.5))); if (mod(floor(mk / 2.0), 2.0) > 0.5) d = min(d, length(q - vec2(1.0, 0.0) * clamp(q.x, 0.0, 0.5)));
          if (mod(floor(mk / 4.0), 2.0) > 0.5) d = min(d, length(q - vec2(0.0, 1.0) * clamp(q.y, 0.0, 0.5))); if (mod(floor(mk / 8.0), 2.0) > 0.5) d = min(d, length(q - vec2(0.0, -1.0) * clamp(-q.y, 0.0, 0.5)));
          float wd = 0.035 + 0.05 * (1.0 - sg), core = 1.0 - smoothstep(wd * 0.4, wd, d), halo = 1.0 - smoothstep(wd, wd * 2.6, d), cr = vn(uv * 26.0);
          col = mix(col, col * 1.45 + 0.025, halo * sg * (0.45 + 0.4 * cr)); col = mix(col, col * 0.6, core * sg * sg * 0.7); }
        if (vInfo.y > 0.0) { vec3 ck = vor(uv * 3.3 + 11.0), ck2 = vor(uv * 7.0 + 5.0); float reach = smoothstep(vInfo.y * 0.95 + 0.12, vInfo.y * 0.95 - 0.1, length(vLp.xy)); float ln = max(smoothstep(0.02 + 0.07 * vInfo.y, 0.0, ck.y - ck.x), 0.6 * smoothstep(0.05 * vInfo.y, 0.0, ck2.y - ck2.x) * step(0.5, vInfo.y)); col = mix(col, col * 0.16, ln * reach * front); col *= 1.0 + 0.25 * vInfo.y * (ck.z - 0.4) * front; }
        float e = max(max(vEdge.x * smoothstep(-0.3, -0.5, vLp.x), vEdge.y * smoothstep(0.3, 0.5, vLp.x)), max(min(vEdge.z, 1.0) * smoothstep(0.3, 0.5, vLp.y), vEdge.w * smoothstep(-0.3, -0.5, vLp.y)));
        col = mix(col, col * 1.7 + 0.03, e * front * (0.45 + 0.5 * n2));
        if (vEdge.z > 1.5) { float g2 = smoothstep(0.3 - n2 * 0.22, 0.38, vLp.y); col = mix(col, vec3(0.17, 0.4, 0.08) * (0.7 + 0.6 * n2), g2); }
        col *= mix(0.45, 1.0, front) * mix(1.0, 0.5, smoothstep(0.03, 0.7, depth)); col *= 1.0 - 0.88 * smoothstep(3.0, 11.0, -vWq.y) * (1.0 - lampLit(vWq.xy)); diffuseColor.rgb = col; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.1, 0.6, 0.7) * digGlow;'); };
  mat.customProgramCacheKey = () => 'digearth4';
  blocks = new THREE.InstancedMesh(geo, mat, N); blocks.frustumCulled = false; blocks.receiveShadow = true; blocks.castShadow = !sh.isTouch; scene.add(blocks);
  // the earth to the left, to the right and below goes on: a grassy strip and bedrock under it on either side, bedrock underneath
  const fill = (i, x, y, sx, sy, t, top) => { blocks.setMatrixAt(i, M4.makeScale(sx, sy, 1).setPosition(x, y, 0)); aInfo.setXYZW(i, t, 0, 0, 0); aEdge.setXYZW(i, 0, 0, top, 0); aNb.setXYZW(i, t, t, t, t); };
  fill(W * D, -HOME - 0.5 - 30, -0.5, 60, 1, SOIL, 2); fill(W * D + 1, W - HOME - 0.5 + 30, -0.5, 60, 1, SOIL, 2); fill(W * D + 2, -HOME - 0.5 - 30, -1 - 30, 60, 60, ROCK, 0); fill(W * D + 3, W - HOME - 0.5 + 30, -1 - 30, 60, 60, ROCK, 0); fill(W * D + 4, 0, -D - 30, W + 121, 60, ROCK, 0);
  // falling earth and boulders: lumpy stones, a handful of instances rebuilt when something moves
  const lg = new THREE.IcosahedronGeometry(0.5, 2), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { tmpV.fromBufferAttribute(p, i); const k = 0.86 + 0.26 * fbm(tmpV.x * 2.1 + 4, tmpV.y * 2.1 + tmpV.z * 1.7, 2, 5); p.setXYZ(i, tmpV.x * k, tmpV.y * k * 0.94, tmpV.z * k * 1.25); } lg.computeVertexNormals();
  lumps = new THREE.InstancedMesh(lg, patchMat(new THREE.MeshStandardMaterial({ roughness: 0.9 }), RU, { grain: 0.8, gs: 3 }), 40); lumps.frustumCulled = false; lumps.castShadow = true; scene.add(lumps);
  // what Łatka digs out breaks into clods that tumble away and crumble to nothing
  { const dg = new THREE.DodecahedronGeometry(0.5, 0), q = dg.attributes.position; for (let i = 0; i < q.count; i++) { tmpV.fromBufferAttribute(q, i); const k = 0.75 + 0.5 * fbm(tmpV.x * 3.1 + 2, tmpV.y * 3.1 + tmpV.z * 2.3, 2, 9); q.setXYZ(i, tmpV.x * k * 1.25, tmpV.y * k * 0.8, tmpV.z * k); } dg.computeVertexNormals();
    debris = new THREE.InstancedMesh(dg, patchMat(new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), RU, { grain: 0.9, gs: 4 }), 160); debris.count = 0; debris.frustumCulled = false; debris.castShadow = true; scene.add(debris); debris.setColorAt(0, lumpCol); }
  // the back wall of the dig, seen through the tunnels
  occTex = new THREE.DataTexture(occ, W, D, THREE.RedFormat); occTex.magFilter = THREE.LinearFilter; occTex.minFilter = THREE.LinearFilter; occTex.needsUpdate = true;
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  bm.onBeforeCompile = (s) => { s.uniforms.uOcc = { value: occTex }; s.uniforms.uDetail = RU.uDetail; s.uniforms.uLamp = LU.uLamp; s.uniforms.uLan = LU.uLan;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWb = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LAMP_GLSL + 'uniform sampler2D uOcc, uDetail; varying vec3 vWb;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 c = vec2((vWb.x + ${(HOME + 0.5).toFixed(1)}) / ${W.toFixed(1)}, -vWb.y / ${D.toFixed(1)}), o = vec2(0.42 / ${W.toFixed(1)}, 0.42 / ${D.toFixed(1)});
        float oc = (texture2D(uOcc, c).r * 2.0 + texture2D(uOcc, c + vec2(o.x, 0.0)).r + texture2D(uOcc, c - vec2(o.x, 0.0)).r + texture2D(uOcc, c + vec2(0.0, o.y)).r * 1.6 + texture2D(uOcc, c - vec2(0.0, o.y)).r * 0.4) / 6.0;
        float n = texture2D(uDetail, vWb.xy * 0.19).r, m = texture2D(uDetail, vWb.xy * 0.71 + 0.4).r, big = texture2D(uDetail, vWb.xy * 0.045).g, depth = clamp(-vWb.y / ${D.toFixed(1)}, 0.0, 1.0);
        vec3 col = mix(mix(vec3(0.2, 0.125, 0.07), vec3(0.24, 0.1, 0.055), smoothstep(0.26, 0.34, depth)), vec3(0.075, 0.062, 0.08), smoothstep(0.56, 0.66, depth)) * (0.55 + 0.9 * n) * (0.8 + 0.4 * m) * (0.85 + 0.3 * big);
        col *= 0.92 + 0.12 * sin(vWb.y * 7.0 + big * 9.0); col += vec3(0.1, 0.09, 0.08) * smoothstep(0.7, 0.76, m) * smoothstep(0.5, 0.6, n);
        col *= mix(1.0, 0.3, smoothstep(0.08, 0.75, oc)); col *= 1.0 - 0.88 * smoothstep(3.0, 11.0, -vWb.y) * (1.0 - lampLit(vWb.xy)); diffuseColor.rgb = col; }`); };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + 6, D + 4), bm); back.position.set(0, -(D + 4) / 2 - 0.02, -0.79); back.receiveShadow = true; scene.add(back);
  // roots that hang into the tunnels near the surface
  { const rg = [], Rr = rng(8); for (let k = 0; k < 4; k++) { const len = 0.25 + Rr() * 0.4, g = new THREE.CylinderGeometry(0.012, 0.003, len, 4, 4).translate(0, -len / 2, 0), q = g.attributes.position, ph = Rr() * 6; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) + Math.sin(y * 9 + ph) * 0.04 * (-y / len)); } g.translate((k - 1.5) * 0.14 + (Rr() - 0.5) * 0.08, 0, (Rr() - 0.5) * 0.5); g.deleteAttribute('uv'); rg.push(g); }
    roots = new THREE.InstancedMesh(mergeGeometries(rg), new THREE.MeshStandardMaterial({ color: 0x9a7a52, roughness: 0.9 }), 70); roots.count = 0; roots.frustumCulled = false; scene.add(roots); }
}
function paint(x, y) {
  if (x < 0 || x >= W || y < 0 || y >= D) return; const i = y * W + x, t = grid[i];
  blocks.setMatrixAt(i, t === AIR || t === BOULDER ? ZERO : M4.makeTranslation(wx(x), wy(y), 0)); aInfo.setXYZW(i, t, 0, deco[i], trail[i] > 0 ? tmask[i] + trail[i] * 0.99 : 0); { const nb = (X, Y) => { const q = get(X, Y); return q === AIR || q === BOULDER || X < 0 || X >= W || Y >= D ? t : q; }; aNb.setXYZW(i, nb(x - 1, y), nb(x + 1, y), y === 0 ? t : nb(x, y - 1), nb(x, y + 1)); aNb.needsUpdate = true; }
  occ[i] = t === AIR ? 0 : 255; if (occTex) occTex.needsUpdate = true; mapDirty = true; if (y < 7) rootsDirty = true;
  aEdge.setXYZW(i, get(x - 1, y) === AIR ? 1 : 0, get(x + 1, y) === AIR ? 1 : 0, y === 0 ? 2 : get(x, y - 1) === AIR ? 1 : 0, get(x, y + 1) === AIR ? 1 : 0);
  blocks.instanceMatrix.needsUpdate = true; aInfo.needsUpdate = true; aEdge.needsUpdate = true;
}
function setCell(x, y, t) {
  grid[y * W + x] = t; paint(x, y); paint(x - 1, y); paint(x + 1, y); paint(x, y - 1); paint(x, y + 1); lumpsDirty = true;
  const it = items.get(y * W + x); if (it) { it.free = t === AIR; place(it); }
  if (t !== AIR) { const i = y * W + x; water[i] = 0; damp[i] = 0; if (props.delete(i)) propsDirty = true; if (heap[i] > 0) { heap[i] = 0; heapOn.delete(i); heapDirty = true; } const k = jarAt.indexOf(i); if (k >= 0) { jarAt[k] = -1; G.jars++; } }
}
const hangs = (x, y) => get(x, y + 1) === AIR && !props.has((y + 1) * W + x);
function drawRoots() {
  rootsDirty = false; let n = 0; for (let y = 0; y < 7; y++) for (let x = 1; x < W - 1; x++) { const t = grid[y * W + x]; if ((t === SOIL || t === LOOSE) && get(x, y + 1) === AIR && (x * 7 + y * 13) % 5 < 3 && n < 70) roots.setMatrixAt(n++, M4.makeScale(1, 0.7 + ((x * 5 + y * 3) % 4) * 0.3, 1).setPosition(wx(x), wy(y) - 0.5, 0)); }
  roots.count = n; roots.instanceMatrix.needsUpdate = true;
}
function drawProps() { propsDirty = false; let n = 0; for (const i of props) if (n < 12) plankMesh.setMatrixAt(n++, M4.makeTranslation(wx(i % W), wy((i / W) | 0), 0.2)); plankMesh.count = n; plankMesh.instanceMatrix.needsUpdate = true; }
// ---- water: a pocket that is dug into pours out, runs down and fills the tunnels from the bottom up
function burst(x, y, amount = 3.5) {
  const st = [[x, y]]; while (st.length) { const [a, b] = st.pop(); water[b * W + a] = 1; for (const [dx, dy] of DIRS) if (get(a + dx, b + dy) === WET) { setCell(a + dx, b + dy, AIR); shatter(a + dx, b + dy, WET, dx, dy); st.push([a + dx, b + dy]); } }
  springs.push({ i: y * W + x, left: amount }); G.wet = true; hint('h_water', false); pick(T('splash')); G.shake = 0.3; buzz(60); if (audio.on) audio.splash(0.5);
  for (let i = 0; i < 40; i++) pGlow.spawn(wx(x) + (Math.random() - 0.5), wy(y) + (Math.random() - 0.5), 0.6, (Math.random() - 0.5) * 5, Math.random() * 4, Math.random() * 2, 0.7, 0.14, 0.03, 0.5, 1.2, 2.4, 0.9, 9, 0.5);
}
function stepWater(dt, play) {
  if (!G.wet) { if (waterMesh.count) waterMesh.count = 0; return; }
  G.waterT -= dt;
  if (G.waterT <= 0) { G.waterT = 0.07; G.tick++; let any = false; mapDirty = true;
    for (const sp of springs) if (sp.left > 0 && grid[sp.i] === AIR && water[sp.i] < 1) { const a = Math.min(sp.left, 1 - water[sp.i], 0.3); water[sp.i] += a; sp.left -= a; any = true; }
    for (let y = D - 2; y >= 0; y--) for (let q = 1; q < W - 1; q++) { const x = G.tick & 1 ? q : W - 1 - q, i = y * W + x; let w = water[i]; if (w <= 0) continue; if (grid[i] !== AIR) { water[i] = 0; continue; } any = true;
      const b = i + W; if (grid[b] === AIR && water[b] < 1) { const a = Math.min(w, 1 - water[b]); water[b] += a; w -= a; }
      if (w > 0.03) for (const d of [1, -1]) { const j = i + d; if (grid[j] === AIR && water[j] < w) { const a = (w - water[j]) * 0.45; water[j] += a; w -= a; } }
      w -= 0.0005; if (w > 0.3) damp[i] = 1; water[i] = w < 0.012 ? 0 : w; }
    G.wet = any; }
  let n = 0; for (let y = 0; y < D - 1; y++) for (let x = 1; x < W - 1; x++) { const w = water[y * W + x]; if (w > 0.02 && n < 140) { const h = Math.min(1, w) * (1 + (w < 0.98 ? Math.sin(G.t * 3 + x * 1.7) * 0.03 : 0)); waterMesh.setMatrixAt(n++, M4.makeScale(1, h, 1).setPosition(wx(x), wy(y) - 0.5 + h / 2, 0)); } }
  waterMesh.count = n; waterMesh.instanceMatrix.needsUpdate = true;
  if (play && P.cy >= 0) { const w = water[P.cy * W + P.cx]; if (w > 0.3) { P.stamina -= dt * 5 * Math.min(1, w); G.dirt = Math.max(0, G.dirt - dt * 0.5); hint('h_water', false); if (Math.random() < dt * 14) pGlow.spawn(wx(P.fx) + (Math.random() - 0.5) * 0.6, wy(P.fy) - 0.5 + Math.min(1, w), 0.5, (Math.random() - 0.5) * 2, 1.5 + Math.random() * 1.5, 0.5, 0.5, 0.09, 0.02, 0.5, 1.2, 2.4, 0.8, 9, 0.5); } }
}
// ---- the map of the dig in the corner of the screen
const MAPC = ['#17110d', '#6b4424', '#8f3f22', '#54565e', '#c2a060', '#a09d98', '#2c2530', '#2f5f8a', '#35b89c', '#e8c020'];
function drawMap() {
  mapDirty = false; const c = mapX, k = 4; c.fillStyle = '#86b8e6'; c.fillRect(0, 0, W * k, k); c.fillStyle = '#4f8a2a'; c.fillRect(0, k - 1, W * k, 1);
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { const i = y * W + x; c.fillStyle = MAPC[grid[i]]; c.fillRect(x * k, (y + 1) * k, k, k); const w = water[i]; if (w > 0.05) { c.fillStyle = '#3f9ae8'; const h = Math.max(1, Math.round(Math.min(1, w) * k)); c.fillRect(x * k, (y + 2) * k - h, k, h); } }
  c.fillStyle = '#d9b070'; for (const i of props) c.fillRect((i % W) * k, (((i / W) | 0) + 1) * k, k, 1);
  for (const i of jarAt) if (i >= 0) { c.fillStyle = '#c8ff7a'; c.fillRect((i % W) * k + 1, (((i / W) | 0) + 1) * k, 2, 2); }
  for (const it of items.values()) { if (it.kind === 'bone') { if (!it.seen && !it.free) continue; c.fillStyle = '#ffffff'; } else if (it.kind === 'gem') c.fillStyle = '#6ff0ff'; else if (it.kind === 'chest') c.fillStyle = '#ffd24a'; else continue; c.fillRect((it.i % W) * k + 1, (((it.i / W) | 0) + 1) * k + 1, 2, 2); }
  for (const m of moles) { c.fillStyle = m.loot ? '#ffffff' : m.dizzy > 0 ? '#7a5a5a' : '#ff4a3a'; c.fillRect(Math.round(m.fx * k) + 1, Math.round((m.fy + 1) * k) + 1, 2, 2); }
  if (G.t % 0.6 < 0.4) { c.fillStyle = '#ffe14a'; c.fillRect(Math.round(P.fx * k), Math.round((P.fy + 1) * k), k, k); c.fillStyle = '#000'; c.fillRect(Math.round(P.fx * k) + 1, Math.round((P.fy + 1) * k) + 1, 2, 2); }
}
let lumpsDirty = true; const lumpCol = new THREE.Color(), E3 = new THREE.Euler(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3();
const TINT = { 3: [0.5, 0.5, 0.52], 1: [0.36, 0.22, 0.12], 2: [0.52, 0.2, 0.1], 4: [0.68, 0.55, 0.32], 6: [0.17, 0.14, 0.18], 7: [0.16, 0.24, 0.3], 8: [0.3, 0.42, 0.38], 9: [0.3, 0.26, 0.1] };
function shatter(cx, cy, t, dx, dy) {                          // the cell comes apart: a 3×3 of clods and some crumbs, thrown away from the paws
  const c = TINT[t] || TINT[1]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { if (chunks.length >= 160) return; const big = k === 0, ox = (i - 1) * 0.31 + (Math.random() - 0.5) * 0.1, oy = (j - 1) * 0.31 + (Math.random() - 0.5) * 0.1, b = 0.55 + Math.random() * 0.7;
    chunks.push({ x: wx(cx) + ox, y: wy(cy) + oy, z: big ? 0.25 + Math.random() * 0.4 : 0.6 + Math.random() * 0.3, vx: dx * (1.2 + Math.random() * 2) + ox * 5 + (Math.random() - 0.5) * 1.5, vy: -dy * (1 + Math.random() * 2) + oy * 4 + 1.5 + Math.random() * 2.5, vz: 0.4 + Math.random() * 1.6, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, sp: (Math.random() - 0.5) * 16, s: big ? 0.17 + Math.random() * 0.09 : k === 1 ? 0.09 + Math.random() * 0.05 : 0.04 + Math.random() * 0.03, life: 0, max: (big ? 0.55 : 0.4) + Math.random() * 0.45, r: c[0] * b, g: c[1] * b, b: c[2] * b }); }
}
function stepChunks(dt) {
  let n = 0; for (let i = chunks.length - 1; i >= 0; i--) { const q = chunks[i]; q.life += dt; if (q.life >= q.max) { chunks.splice(i, 1); continue; } q.vy -= 15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.sp * dt; q.rz += q.sp * 0.7 * dt;
    const fy = Math.floor(-q.y), fx2 = Math.round(q.x + HOME); if (q.vy < 0 && get(fx2, fy + 1) !== AIR && -q.y - fy > 1 - q.s * 0.5 - 0.02) { q.y = -(fy + 1 - q.s * 0.5); q.vy *= -0.3; q.vx *= 0.6; q.sp *= 0.5; }
    const k = q.s * sm(1, 0.55, q.life / q.max) * sm(0, 0.06, q.life + 0.03); debris.setMatrixAt(n, M4.compose(tmpV.set(q.x, q.y, q.z), Q4.setFromEuler(E3.set(q.rx, q.ry, q.rz)), S3.set(k, k, k))); debris.setColorAt(n, lumpCol.setRGB(q.r, q.g, q.b)); n++; }
  if (n || debris.count) { debris.count = n; debris.instanceMatrix.needsUpdate = true; if (debris.instanceColor) debris.instanceColor.needsUpdate = true; }
  for (const i of trailOn) { trail[i] = Math.max(0, trail[i] - dt / 9); if (grid[i] === AIR) trail[i] = 0; if (trail[i] <= 0) { tmask[i] = 0; trailOn.delete(i); } aInfo.setW(i, trail[i] > 0 ? tmask[i] + trail[i] * 0.99 : 0); aInfo.needsUpdate = true; }
}
function drawLumps() {
  let n = 0; const put = (x, y, r, col, rot) => { if (n >= 40) return; M4.makeRotationZ(rot).scale(tmpV.set(r, r, r)).setPosition(x, y, 0); lumps.setMatrixAt(n, M4); lumps.setColorAt(n, lumpCol.setHex(col)); n++; };
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (grid[y * W + x] === BOULDER) { const w = wob.get(y * W + x); put(wx(x) + (w !== undefined ? Math.sin(G.t * 50) * 0.04 : 0) - (G.push && G.push.i === y * W + x ? G.push.dx * (1 - sm(0, 0.3, G.push.t)) : 0), wy(y) - 0.03, 0.98, 0x8d8a86, (x * 7 + y * 3) % 6); }
  for (const f of fallers) put(wx(f.cx), wy(f.y), f.type === BOULDER ? 0.98 : 0.8, f.type === BOULDER ? 0x8d8a86 : 0xb89458, f.y * (f.type === BOULDER ? 0.5 : 1.3));
  lumps.count = n; lumps.instanceMatrix.needsUpdate = true; if (lumps.instanceColor) lumps.instanceColor.needsUpdate = true;
}

// ------------------------------------------------------------------ bones, biscuits, the dinosaur, Staś, moles
const bone = hexC(0xf1e9d2), boneD = hexC(0xb9ab8a);
const boneCol = (x, y, z) => mulC(mixC(boneD, bone, clamp(0.55 + y * 1.2 + z * 0.6, 0, 1)), 0.9 + 0.2 * fbm(x * 9, y * 9 + z * 5, 2, 3));
const stick = (len, r, x = 0, y = 0, rot = 0) => { const g = [prim(new THREE.CylinderGeometry(r * 0.75, r * 0.75, len, 8).rotateZ(Math.PI / 2), boneCol)]; for (const s of [-1, 1]) for (const k of [-1, 1]) g.push(ball(r * 1.25, 1, 1, 0.9, s * len / 2, k * r * 0.8, 0, boneCol, 8, 6)); return g.map((q) => q.rotateZ(rot).translate(x, y, 0)); };
const BONE_GEO = [
  () => [ball(0.3, 1.1, 0.95, 0.8, 0.1, 0.05, 0, boneCol, 14, 10), ball(0.2, 1.7, 0.75, 0.7, -0.32, -0.06, 0, boneCol, 12, 8), ball(0.07, 1, 1, 1.3, 0.12, 0.1, 0.2, () => hexC(0x1d1712), 8, 6), ...[-0.5, -0.38, -0.26, -0.14].map((x) => prim(new THREE.ConeGeometry(0.035, 0.11, 5).rotateZ(Math.PI).translate(x, -0.2, 0.05), boneCol))],
  () => [...stick(0.9, 0.05, 0, 0.26), ...[-0.3, -0.1, 0.1, 0.3].map((x) => prim(new THREE.TorusGeometry(0.26, 0.032, 6, 12, 2.6).rotateY(Math.PI / 2).rotateX(-0.2).translate(x, 0.02, 0), boneCol))],
  () => [...stick(0.84, 0.1, 0, 0, 0.5)],
  () => [0, 1, 2, 3, 4, 5].flatMap((i) => [ball(0.11 - i * 0.012, 1.15, 1, 0.9, -0.4 + i * 0.165, 0.12 - i * i * 0.014, 0, boneCol, 8, 6), prim(new THREE.ConeGeometry(0.03, 0.12 - i * 0.012, 5).translate(-0.4 + i * 0.165, 0.24 - i * i * 0.014 - i * 0.01, 0), boneCol)]),
];
const bisGeo = () => stick(0.3, 0.055).map((g) => prim(g, (x, y, z) => mulC(hexC(0xe2a03a), 0.85 + y * 2 + z)));
function place(it) { const [x, y] = [it.i % W, (it.i / W) | 0]; it.m.position.set(wx(x), wy(y) + (it.free ? -0.18 : 0), it.free ? 0.1 : 0.84); it.m.scale.setScalar(it.kind === 'bone' ? (it.free ? 0.8 : 0.92) : 1); }
function buildItems() {
  const boneM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x3a3020, emissiveIntensity: 0.6 }), bisM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x6a3a08, emissiveIntensity: 0.5 });
  BONES.forEach(([x, y], k) => { const g = new THREE.Group(); part(BONE_GEO[k](), g, 0, 0, 0, boneM); scene.add(g); items.set(y * W + x, { kind: 'bone', k, m: g, i: y * W + x, free: false, home: y * W + x }); });
  { const gemM = new THREE.MeshStandardMaterial({ color: 0x8ff0ff, emissive: 0x25c8ff, emissiveIntensity: 1.5, roughness: 0.15, flatShading: true }), pinkM = new THREE.MeshStandardMaterial({ color: 0xffa8e8, emissive: 0xff48c8, emissiveIntensity: 1.2, roughness: 0.15, flatShading: true }), Rc = rng(77);
    const shard = (r, h, x, y, z, rz, rx = 0) => new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0).rotateZ(rz).rotateX(rx).translate(x, y, z);
    CAVES.forEach(([cx, cy], q) => { for (const sd of [-1, 1]) { const g = new THREE.Group(); part([new THREE.OctahedronGeometry(0.15).scale(0.75, 1.25, 0.75), new THREE.OctahedronGeometry(0.09).scale(0.75, 1.2, 0.75).translate(0.14, -0.06, 0.03), new THREE.OctahedronGeometry(0.07).scale(0.75, 1.2, 0.75).translate(-0.12, -0.08, -0.03)].map((o) => o.toNonIndexed()), g, 0, 0, 0, gemM); scene.add(g); const i = cy * W + cx + sd; items.set(i, { kind: 'gem', m: g, i, free: true, home: i }); }
      const a = [], b = []; for (let n = 0; n < 16; n++) { const up = n % 3 === 0, x = wx(cx) + (Rc() - 0.5) * 2.7, h = 0.2 + Rc() * 0.5, o = shard(0.05 + Rc() * 0.07, h, x, up ? wy(cy) + 0.5 : wy(cy) - 0.5, -0.25 - Rc() * 0.45, (Rc() - 0.5) * 0.9 + (up ? Math.PI : 0)).toNonIndexed(); (n % 4 === 1 ? b : a).push(o); }
      scene.add(new THREE.Mesh(mergeGeometries(a), gemM), new THREE.Mesh(mergeGeometries(b), pinkM)); });
    const col = (h) => () => hexC(h), FG = [
      [ball(0.17, 1.5, 0.7, 0.8, 0.06, -0.1, 0, col(0x5a3a22), 10, 7), prim(new THREE.CylinderGeometry(0.11, 0.13, 0.3, 10).translate(-0.1, 0.08, 0), col(0x6a4628)), prim(new THREE.BoxGeometry(0.42, 0.04, 0.2).translate(0.06, -0.21, 0), col(0x2a1c12)), prim(new THREE.TorusGeometry(0.115, 0.02, 5, 10).rotateX(Math.PI / 2).translate(-0.1, 0.23, 0), col(0x8a6a48))],
      [prim(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 20).rotateX(Math.PI / 2), col(0xd8dce4)), prim(new THREE.TorusGeometry(0.15, 0.02, 6, 20), col(0xf4f6fa)), prim(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 5).rotateX(Math.PI / 2), col(0xa8b0bc))],
      [ball(0.16, 1.2, 0.9, 0.95, 0, -0.06, 0, col(0xf6d21e), 12, 8), ball(0.1, 1, 1, 1, 0.13, 0.11, 0, col(0xf8dc3a), 10, 8), prim(new THREE.ConeGeometry(0.045, 0.1, 6).rotateZ(-Math.PI / 2).translate(0.26, 0.1, 0), col(0xf08a1a)), ball(0.02, 1, 1, 1, 0.17, 0.15, 0.085, col(0x111111), 6, 5), prim(new THREE.ConeGeometry(0.06, 0.14, 5).rotateZ(Math.PI / 2 + 0.5).translate(-0.2, 0.0, 0), col(0xf6d21e))]];
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15, emissive: 0x302810, emissiveIntensity: 0.5 });
    FINDS.forEach(([x, y], k) => { const g = new THREE.Group(); part(FG[k], g, 0, 0, 0, fm); g.rotation.z = k === 0 ? -0.5 : 0; scene.add(g); items.set(y * W + x, { kind: 'find', k, m: g, i: y * W + x, free: false, home: y * W + x }); }); }
  const bg = bisGeo(); BIS.forEach(([x, y]) => { const g = new THREE.Group(); part(bg.map((q) => q.clone()), g, 0, 0, 0, bisM); g.rotation.z = (x * 13 + y * 7) % 3 - 1; scene.add(g); items.set(y * W + x, { kind: 'bis', m: g, i: y * W + x, free: false, home: y * W + x }); });
  { const g = new THREE.Group(), wd = (x, y, z) => mulC(hexC(0x7a4a22), 0.8 + 0.4 * fbm(x * 9, y * 30 + z * 4, 2, 6)), gd = () => hexC(0xffc83a);                 // the chest in the vault
    part([prim(new THREE.BoxGeometry(0.58, 0.3, 0.42).translate(0, -0.15, 0), wd), ball(0.21, 1.4, 0.72, 1.02, 0, 0.0, 0, wd, 12, 8), ...[-0.2, 0.2].map((x) => prim(new THREE.BoxGeometry(0.05, 0.47, 0.44).translate(x, -0.06, 0), gd)), prim(new THREE.BoxGeometry(0.1, 0.12, 0.05).translate(0, -0.03, 0.22), gd),
      ...[[-0.3, -0.26, 0.2], [0.34, -0.27, 0.12], [0.26, -0.27, 0.27], [-0.38, -0.27, 0.05]].map(([x, y, z]) => prim(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10).translate(x, y, z), gd))], g, 0, 0, 0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.3, emissive: 0x5a3a08, emissiveIntensity: 0.9 }));
    scene.add(g); items.set(CHEST, { kind: 'chest', m: g, i: CHEST, free: true, home: CHEST }); }
  allItems.push(...items.values());
  // the bone in Łatka's mouth, and the dinosaur that grows on the lawn as the bones come up
  mouth = new THREE.Group(); mouth.position.set(0, 0.47, 0.5); mouth.rotation.y = Math.PI / 2; mouth.scale.setScalar(0.42); mouth.visible = false; dog.root.add(mouth); BONE_GEO.forEach((f, k) => { const m = part(f(), mouth, 0, 0, 0, boneM); m.visible = false; m.userData.k = k; });
  const D0 = dinoG = new THREE.Group(); D0.position.set(-5.4, 0, -2.5); scene.add(D0);
  const vert = (x, y, r) => [ball(r, 1.15, 1, 0.9, x, y, 0, boneCol, 8, 6), prim(new THREE.ConeGeometry(r * 0.35, r * 1.5, 5).translate(x, y + r * 1.3, 0), boneCol), prim(new THREE.CylinderGeometry(r * 0.2, r * 0.2, r * 2.6, 5).rotateX(Math.PI / 2).translate(x, y, 0), boneCol)];
  const dark = () => hexC(0x1d1712), tooth = (x, y, up) => prim(new THREE.ConeGeometry(0.03, 0.12, 5).rotateZ(up ? 0 : Math.PI).translate(x, y, 0.09), boneCol), tooth2 = (x, y, up) => prim(new THREE.ConeGeometry(0.03, 0.12, 5).rotateZ(up ? 0 : Math.PI).translate(x, y, -0.09), boneCol);
  const toes = (x, z) => [-1, 0, 1].map((q) => prim(new THREE.ConeGeometry(0.035, 0.2, 5).rotateZ(Math.PI / 2).rotateY(q * 0.45).translate(x - 0.3, 0.04, z + q * 0.07), boneCol));
  const DINO = [
    // the skull: a deep head with a long snout, an eye socket, an open jaw full of teeth; and the neck
    [ball(0.36, 1.05, 0.95, 0.75, -2.55, 2.62, 0, boneCol, 16, 12), ball(0.25, 1.9, 0.72, 0.62, -3.0, 2.56, 0, boneCol, 14, 10), ball(0.21, 2.0, 0.34, 0.55, -2.93, 2.24, 0, boneCol, 12, 8), ball(0.13, 0.8, 1.3, 0.9, -2.5, 2.36, 0, boneCol, 8, 6),
      ...[-1, 1].flatMap((sd) => [ball(0.1, 1.1, 1, 0.6, -2.62, 2.7, sd * 0.22, dark, 10, 8), ball(0.035, 1.3, 1, 0.6, -3.34, 2.62, sd * 0.1, dark, 6, 5), prim(new THREE.TorusGeometry(0.12, 0.028, 6, 12).translate(-2.62, 2.7, sd * 0.24), boneCol)]),
      ...[0, 1, 2, 3, 4, 5, 6].flatMap((q) => [tooth(-3.36 + q * 0.11, 2.4, false), tooth2(-3.36 + q * 0.11, 2.4, false)]), ...[0, 1, 2, 3, 4, 5].flatMap((q) => [tooth(-3.26 + q * 0.11, 2.29, true), tooth2(-3.26 + q * 0.11, 2.29, true)]),
      ...[0, 1, 2, 3, 4, 5].flatMap((q) => vert(-2.2 + q * 0.2, 2.42 - q * 0.115 - Math.sin(q / 5 * Math.PI) * 0.05, 0.095))],
    // the back: vertebrae, a barrel of ribs, shoulder blades, the hips, two small arms
    [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((q) => vert(-0.98 + q * 0.21, 1.66 + Math.sin(q / 9 * Math.PI) * 0.13, 0.105)),
      ...[0, 1, 2, 3, 4, 5, 6].map((q) => prim(new THREE.TorusGeometry(0.3 + Math.sin((q + 0.5) / 7 * Math.PI) * 0.2, 0.03, 6, 18, Math.PI * 1.62).rotateZ(-0.31 * Math.PI).rotateY(Math.PI / 2).translate(-0.72 + q * 0.21, 1.3 - Math.sin((q + 0.5) / 7 * Math.PI) * 0.06, 0), boneCol)),
      ...[-1, 1].flatMap((sd) => [ball(0.2, 0.7, 1.3, 0.3, -0.8, 1.42, sd * 0.3, boneCol, 10, 8), ball(0.26, 1.2, 0.9, 0.3, 0.86, 1.46, sd * 0.3, boneCol, 10, 8), ...stick(0.34, 0.035, -0.98, 1.02, 1.1).map((g) => g.translate(0, 0, sd * 0.3)), ...stick(0.26, 0.03, -1.12, 0.84, 0.3).map((g) => g.translate(0, 0, sd * 0.3))])],
    // the legs, with three-toed feet
    [-0.62, 0.72].flatMap((x, q) => [-1, 1].flatMap((sd) => [...stick(0.72, 0.075 + q * 0.015, x - 0.08, 1.12, 1.25), ...stick(0.78, 0.06 + q * 0.01, x - 0.1, 0.45, 1.8), ...stick(0.34, 0.05, x - 0.14, 0.06, 0), ...toes(x - 0.02, 0)].map((g) => g.translate(sd * 0.04, 0, sd * 0.27)))),
    // the tail, long and tapering
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].flatMap((q) => vert(1.14 + q * 0.19, 1.6 - q * q * 0.0075 + Math.sin(q * 0.5) * 0.02, 0.1 - q * 0.0055)),
  ];
  const MAMMOTH = [
    // the skull: a high dome, a short jaw, two long curved tusks; and the neck
    [ball(0.42, 0.95, 1.15, 0.8, -1.95, 2.3, 0, boneCol, 16, 12), ball(0.24, 1.2, 1.3, 0.7, -2.2, 1.98, 0, boneCol, 12, 8), ball(0.17, 1.6, 0.5, 0.7, -2.12, 1.66, 0, boneCol, 10, 8),
      ...[-1, 1].flatMap((sd) => [ball(0.09, 1.1, 1, 0.6, -2.18, 2.22, sd * 0.25, dark, 10, 8), prim(new THREE.TorusGeometry(0.66, 0.062, 8, 24, 2.3).rotateZ(-2.6).rotateY(sd * 0.3).translate(-2.7, 2.2, sd * 0.2), boneCol), prim(new THREE.ConeGeometry(0.06, 0.2, 7).rotateZ(-0.5).translate(-3.3, 1.96, sd * 0.38), boneCol)]),
      ...[0, 1, 2].flatMap((q) => vert(-1.5 + q * 0.2, 2.1 - q * 0.1, 0.1))],
    // the back: a hump of tall vertebrae, a deep barrel of ribs, shoulder blades and hips
    [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((q) => vert(-0.98 + q * 0.21, 1.72 + Math.sin(q / 9 * Math.PI) * 0.1 + (q < 4 ? (4 - q) * 0.05 : 0), 0.11 + (q < 4 ? 0.02 : 0))),
      ...[0, 1, 2, 3, 4, 5, 6].map((q) => prim(new THREE.TorusGeometry(0.36 + Math.sin((q + 0.5) / 7 * Math.PI) * 0.2, 0.034, 6, 18, Math.PI * 1.62).rotateZ(-0.31 * Math.PI).rotateY(Math.PI / 2).translate(-0.72 + q * 0.21, 1.3 - Math.sin((q + 0.5) / 7 * Math.PI) * 0.06, 0), boneCol)),
      ...[-1, 1].flatMap((sd) => [ball(0.24, 0.7, 1.4, 0.3, -0.82, 1.45, sd * 0.33, boneCol, 10, 8), ball(0.28, 1.2, 0.9, 0.3, 0.86, 1.46, sd * 0.33, boneCol, 10, 8)])],
    // four legs like columns, with broad round feet
    [-0.7, 0.78].flatMap((x) => [-1, 1].flatMap((sd) => [...stick(0.7, 0.085, x, 1.02, Math.PI / 2), ...stick(0.62, 0.075, x, 0.4, Math.PI / 2), ball(0.15, 1.25, 0.5, 1.2, x - 0.03, 0.07, 0, boneCol, 10, 6)].map((g) => g.translate(0, 0, sd * 0.29)))),
    // the short tail
    [0, 1, 2, 3, 4, 5, 6, 7].flatMap((q) => vert(1.14 + q * 0.09, 1.56 - q * 0.115, 0.075 - q * 0.006)),
  ];
  if (GARDEN) DINO.splice(0, 4, ...MAMMOTH);
  const ghostM = new THREE.MeshBasicMaterial({ color: 0x20301c, transparent: true, opacity: 0.32, depthWrite: false });
  dino = DINO.map((geos) => { const m = part(geos, D0, 0, 0, 0, boneM), g = new THREE.Mesh(m.geometry, ghostM); D0.add(g); m.userData.ghost = g; m.visible = false; return m; });
  { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c9a46a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#4a2f14'; x.font = 'bold 54px Georgia, serif'; x.textAlign = 'center'; x.fillText(GARDEN ? 'MAMUT' : 'DINO', 128, 62); x.font = '30px Georgia, serif'; x.fillText('★ muzeum Stasia ★', 128, 106);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); pl.position.set(-2.4, 1.25, -1.37); scene.add(pl); }
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.3, 0.07).translate(0, 0.65, 0), new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.9 })); post.position.set(-2.4, 0, -1.45); post.castShadow = true; scene.add(post);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.66, 0.05), new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.85 })); sign.position.set(-2.4, 1.25, -1.4); scene.add(sign);
}
function buildMole(kind = 0) {
  // a velvet-black mole: a plump body with a paler belly, a pink pointed snout with whiskers, bead eyes, broad pink
  // spade paws with pale claws (they paddle while it digs), small hind feet and a stub of a tail
  const g = new THREE.Group(), body = new THREE.Group(), fur = hexC(0x2f262c), belly = hexC(0x5d4c53), pink = hexC(0xf0a39c), claw = hexC(0xf3e6cf), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  const furCol = (t, x, y, z) => { const st = 0.82 + 0.36 * fbm(x * 30 + z * 4, y * 30 + z * 22, 2, 3), bl = sm(0.16, 0.04, y) * 0.8, sn = sm(0.36, 0.46, z); return mixC(mulC(mixC(fur, belly, bl), st * (0.85 + 0.35 * clamp(t, 0, 1))), pink, sn); };
  const geos = [loft([[-0.36, 0.17, 0.05, 0.06], [-0.3, 0.19, 0.13, 0.13], [-0.16, 0.215, 0.2, 0.195], [0.02, 0.22, 0.215, 0.2], [0.18, 0.205, 0.185, 0.175], [0.3, 0.185, 0.13, 0.125], [0.39, 0.165, 0.075, 0.07], [0.47, 0.15, 0.04, 0.036], [0.52, 0.145, 0.022, 0.02]], furCol, 18),
    ball(0.027, 1, 1, 1, 0, 0.15, 0.535, () => hexC(0xd8605e), 8, 6), prim(new THREE.CylinderGeometry(0.02, 0.007, 0.17, 6).rotateX(Math.PI / 2 + 0.3).translate(0, 0.14, -0.42), () => pink)];
  for (const sd of [-1, 1]) { geos.push(ball(0.021, 1, 1, 1, sd * 0.072, 0.232, 0.345, () => [0.01, 0.01, 0.012], 8, 6), ball(0.007, 1, 1, 1, sd * 0.079, 0.241, 0.36, () => [1.6, 1.6, 1.6], 5, 4), ball(0.034, 1, 0.8, 0.6, sd * 0.13, 0.25, 0.2, (x, y, z) => mulC(belly, 0.8), 6, 5));
    for (let k = 0; k < 3; k++) geos.push(prim(new THREE.CylinderGeometry(0.003, 0.002, 0.15, 4).rotateZ(Math.PI / 2 + sd * (k - 1) * 0.35).rotateY(sd * -0.5).translate(sd * 0.085, 0.145 + (k - 1) * 0.012, 0.47), () => [0.85, 0.8, 0.76]));
    geos.push(ball(0.06, 1, 0.4, 1.5, sd * 0.15, 0.035, -0.2, () => pink, 8, 5)); for (let k = 0; k < 3; k++) geos.push(prim(new THREE.ConeGeometry(0.011, 0.045, 5).rotateX(Math.PI / 2).translate(sd * 0.15 + (k - 1) * 0.03, 0.03, -0.1), () => claw)); }
  part(geos, body, 0, 0, 0, mat);
  const paws = [-1, 1].map((sd) => { const q = [ball(0.1, 1.15, 0.3, 1.2, 0, 0, 0.09, (x, y, z) => mulC(pink, 0.85 + y * 3 + z), 10, 6)]; for (let k = 0; k < 4; k++) q.push(prim(new THREE.ConeGeometry(0.016, 0.085, 6).rotateX(Math.PI / 2 - 0.15).rotateY((k - 1.5) * 0.3).translate((k - 1.5) * 0.055, 0, 0.215 - Math.abs(k - 1.5) * 0.02), () => claw));
    const m = part(q, body, sd * 0.2, 0.08, 0.2, mat); m.rotation.y = sd * 0.55; m.userData.s = sd; return m; });
  { const gold = () => [0.95, 0.74, 0.15], blackC = () => [0.02, 0.02, 0.025], whiteC = () => [1.5, 1.5, 1.5], acc = [];
    if (kind === 0) { for (const sd of [-1, 1]) acc.push(prim(new THREE.TorusGeometry(0.05, 0.011, 6, 16).translate(sd * 0.078, 0.24, 0.372), gold), prim(new THREE.CircleGeometry(0.046, 14).translate(sd * 0.078, 0.24, 0.371), () => [0.75, 0.95, 1.25]), prim(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 4).rotateX(Math.PI / 2 - 0.25).translate(sd * 0.115, 0.25, 0.3), gold)); acc.push(prim(new THREE.CylinderGeometry(0.005, 0.005, 0.08, 5).rotateZ(Math.PI / 2).translate(0, 0.245, 0.375), gold)); }
    if (kind === 1) acc.push(ball(0.15, 1, 1.05, 1.1, 0, 0.38, -0.12, (x, y, z) => mulC(hexC(0xb89a66), 0.8 + 0.4 * fbm(x * 30, y * 30 + z * 9, 2, 5)), 10, 8), prim(new THREE.TorusGeometry(0.045, 0.014, 5, 10).rotateX(Math.PI / 2).translate(0, 0.52, -0.12), () => hexC(0x6a4a2a)), ball(0.05, 1, 0.7, 1, 0, 0.56, -0.12, () => hexC(0xb89a66), 6, 5));
    if (kind === 2) { acc.push(ball(0.082, 1.75, 0.34, 0.52, 0, 0.238, 0.332, blackC, 12, 6)); for (const sd of [-1, 1]) acc.push(ball(0.012, 1, 1, 1, sd * 0.072, 0.24, 0.376, whiteC, 6, 5)); }
    if (acc.length) part(acc, body, 0, 0, 0, mat);
    const sc = []; for (const sd of [-1, 1]) sc.push(ball(0.043, 1, 1.1, 0.8, sd * 0.076, 0.25, 0.352, whiteC, 10, 8), ball(0.017, 1, 1, 1, sd * 0.076, 0.25, 0.39, blackC, 6, 5)); sc.push(ball(0.036, 1, 1.3, 0.8, 0, 0.125, 0.47, () => [0.12, 0.02, 0.03], 8, 6));
    g.userData.scare = part(sc, body, 0, 0, 0, mat); g.userData.scare.visible = false; }
  if (kind) part([prim(new THREE.TorusGeometry(0.165, 0.035, 6, 14).translate(0, 0.19, 0.27), () => hexC(kind === 2 ? 0xd8281e : 0xf0c020)), prim(new THREE.ConeGeometry(0.07, 0.16, 4).rotateZ(Math.PI).translate(0, 0.03, 0.3), () => hexC(kind === 2 ? 0xd8281e : 0xf0c020))], body, 0, 0, 0, mat);
  g.add(body); g.userData = { body, paws, scare: g.userData.scare }; g.scale.setScalar(1.35); return g;
}

// ------------------------------------------------------------------ the garden above
function buildGarden() {
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(240, 120).rotateX(-Math.PI / 2), patchMat(new THREE.MeshStandardMaterial({ color: 0x4f8a2a, roughness: 1 }), RU, { grain: 0.9, cloud: 0.3, cs: 0.01 })); lawn.position.set(0, 0, -60.8); lawn.receiveShadow = true; scene.add(lawn);
  const R = rng(5), wood = new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.9 }), white = new THREE.MeshStandardMaterial({ color: GARDEN ? 0xe6cf86 : 0xd9d0bd, roughness: 0.9 }), red = new THREE.MeshStandardMaterial({ color: GARDEN ? 0x3f6f9a : 0xa63a2a, roughness: 0.8 });
  const props = [], add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; scene.add(o); props.push(o); return o; };
  for (let x = -40; x <= 40; x += 0.45) add(new THREE.BoxGeometry(0.3, 1.0 + (R() - 0.5) * 0.08, 0.05), wood, x, 0.5, -9); add(new THREE.BoxGeometry(81, 0.1, 0.07), wood, 0, 0.75, -9.06); add(new THREE.BoxGeometry(81, 0.1, 0.07), wood, 0, 0.3, -9.06);
  add(new THREE.BoxGeometry(9, 4.2, 7), white, 9, 2.1, -17); const roof = add(new THREE.ConeGeometry(7.2, 3.4, 4).rotateY(Math.PI / 4), red, 9, 5.9, -17); roof.scale.set(1, 1, 0.8);
  add(new THREE.BoxGeometry(1.1, 2.1, 0.1), wood, 7.5, 1.05, -13.45); for (const x of [10, 12]) add(new THREE.BoxGeometry(1.2, 1.2, 0.1), new THREE.MeshStandardMaterial({ color: 0x9fd0e8, roughness: 0.2 }), x, 2.4, -13.45);
  add(new THREE.BoxGeometry(1.4, 2.3, 0.06), red, 7.5, 1.1, -13.48); add(new THREE.BoxGeometry(1.7, 0.16, 0.6), white, 7.5, 0.08, -13.2); add(new THREE.BoxGeometry(0.75, 1.7, 0.75), red, 11.4, 6.0, -17.8); add(new THREE.BoxGeometry(0.9, 0.14, 0.9), white, 11.4, 6.9, -17.8);      // a door frame and a step, a chimney
  for (const x of [10, 12]) { add(new THREE.BoxGeometry(1.46, 1.46, 0.06), wood, x, 2.4, -13.48); add(new THREE.BoxGeometry(0.07, 1.2, 0.14), wood, x, 2.4, -13.44); add(new THREE.BoxGeometry(1.2, 0.07, 0.14), wood, x, 2.4, -13.44); add(new THREE.BoxGeometry(1.6, 0.1, 0.22), white, x, 1.72, -13.4); }      // window frames, glazing bars, sills
  // kennel, a vegetable bed, flowers
  add(new THREE.BoxGeometry(1.5, 1.1, 1.4), red, 6.9, 0.55, -3.6); add(new THREE.ConeGeometry(1.25, 0.8, 4).rotateY(Math.PI / 4), wood, 6.9, 1.5, -3.6); add(new THREE.CircleGeometry(0.33, 16), new THREE.MeshBasicMaterial({ color: 0x120c08 }), 6.9, 0.45, -2.89);
  for (let i = 0; i < 46; i++) { const x = -18 + R() * 36, z = -1.4 - R() * 6.5; if (Math.abs(x + 5) < 3.6 && z < -1.6 && z > -3.8) continue; const c = [0xf2d43a, 0xe86a8a, 0xffffff, 0xd84a3a, 0x8a6ad8][(R() * 5) | 0]; add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0x3f7a2a }), x, 0.15, z); add(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), x, 0.32, z); }
  // the pickets, the house, the kennel and the flowers were some 280 meshes of their own: baked into one, coloured by vertex
  { const gs = props.filter((o) => o.material.isMeshStandardMaterial && o.material.roughness > 0.5).map((o) => { o.updateMatrix(); const g = o.geometry.clone().applyMatrix4(o.matrix); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Float32Array(n * 3), k = o.material.color; for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); scene.remove(o); o.geometry.dispose(); return g; });
    const m = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })); m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  const trees = []; for (let i = 0; i < 46; i++) { const x = -70 + R() * 140, z = -24 - R() * 60; if (Math.abs(x - 9) < 8 && z > -26) continue; trees.push([x, 0, z, (R() * 3) | 0, 0.8 + R() * 0.5]); } for (const x of [-13, 15.5]) trees.push([x, 0, -6.5, 0, 0.55]);
  plantTrees(scene, trees, patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, color: new THREE.Color(1.05, 1.4, 0.72) }), RU, { cloud: 0.3, cs: 0.006 }), rng(7), 1.0);   // the sun stands behind them: tinted so the shaded side stays green, not grey
  // grass blades along the edge of the cut and over the near lawn
  { const pos = [], col = [], nor = [], Rg = rng(12); for (let i = 0; i < 9000; i++) { const x = -26 + Rg() * 52, z = 0.75 - Rg() * Rg() * 9, h = 0.1 + Rg() * 0.2, w = 0.02 + Rg() * 0.015, a = Rg() * 6.28, c = Math.cos(a) * w, s = Math.sin(a) * w, k = 0.7 + Rg() * 0.6; pos.push(x - c, 0, z - s, x + c, 0, z + s, x + (Rg() - 0.5) * 0.12, h, z + (Rg() - 0.5) * 0.12); col.push(0.13 * k, 0.3 * k, 0.06 * k, 0.13 * k, 0.3 * k, 0.06 * k, 0.26 * k, 0.5 * k, 0.1 * k); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); }
  if (GARDEN) for (let i = 0; i < 11; i++) { const x = -16 + i * 3.1 + R() * 0.8, h = 1.1 + R() * 0.5; add(new THREE.CylinderGeometry(0.025, 0.03, h, 6), new THREE.MeshStandardMaterial({ color: 0x3f7a2a }), x, h / 2, -8.5); add(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14).rotateX(Math.PI / 2 - 0.25), new THREE.MeshStandardMaterial({ color: 0xf6c21a, roughness: 0.7 }), x, h, -8.45); add(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12).rotateX(Math.PI / 2 - 0.25), new THREE.MeshStandardMaterial({ color: 0x4a2a12 }), x, h, -8.43); }
  // butterflies over the flowers, and a blackbird looking for worms on the lawn
  { const wg = new THREE.CircleGeometry(0.07, 5).scale(1, 1.3, 1).translate(0.07, 0, 0);
    for (let i = 0; i < 7; i++) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: [0xffe14a, 0xff8ac0, 0xffffff, 0x8ad0ff, 0xffa040][i % 5], side: THREE.DoubleSide }), a = new THREE.Mesh(wg, m), b = new THREE.Mesh(wg, m); b.scale.x = -1; g.add(a, b); g.rotation.x = -1.0; g.userData = { a, b, cx: -13 + R() * 26, cz: -1.8 - R() * 4.5, ph: R() * 6, sp: 0.5 + R() * 0.5 }; scene.add(g); flies.push(g); }
    bird = new THREE.Group(); const blk = () => hexC(0x17171a), bm2 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    const bb = part([ball(0.11, 1, 0.85, 1.5, 0, 0.15, 0, blk, 10, 8), ball(0.066, 1, 1, 1, 0, 0.25, 0.13, blk, 8, 6), prim(new THREE.ConeGeometry(0.02, 0.08, 5).rotateX(Math.PI / 2).translate(0, 0.25, 0.22), () => hexC(0xf2a81a)), prim(new THREE.BoxGeometry(0.075, 0.015, 0.17).translate(0, 0.17, -0.21), blk),
      ...[-1, 1].flatMap((sd) => [prim(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 4).translate(sd * 0.035, 0.045, 0), () => hexC(0xf2a81a)), ball(0.011, 1, 1, 1, sd * 0.045, 0.27, 0.165, () => hexC(0xf2c81a), 5, 4)])], bird, 0, 0, 0, bm2);
    const wings = [-1, 1].map((sd) => { const w = part([prim(new THREE.BoxGeometry(0.22, 0.012, 0.14).translate(sd * 0.11, 0, 0), blk)], bird, sd * 0.07, 0.2, -0.02, bm2); w.userData.s = sd; return w; });
    const worm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5).translate(0, 0.06, 0), new THREE.MeshStandardMaterial({ color: 0xe08a86 })); worm.position.set(0, 0, 0.25); bird.add(worm); bird.rotation.y = 0.7; bird.scale.setScalar(1.7); bird.userData = { bb, wings, worm }; scene.add(bird); }
  // Staś with his wheelbarrow, waiting by the hole
  stas = buildKid(); stas.position.set(2.2, 0, -1.5); stas.rotation.y = -0.5; scene.add(stas);
  barrow = new THREE.Group(); barrow.position.set(3.4, 0, -1.3); scene.add(barrow); const bm = new THREE.MeshStandardMaterial({ color: 0x3f7a5a, roughness: 0.7, side: THREE.DoubleSide });
  { const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.38, 0.4, 4, 1, true).rotateY(Math.PI / 4), bm); tub.position.y = 0.55; tub.scale.set(1.25, 1, 0.8); tub.castShadow = true; barrow.add(tub); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.8 })); wh.position.set(0.75, 0.26, 0); barrow.add(wh);
    { const ld = part([ball(0.42, 1.2, 0.6, 0.8, 0, 0.72, 0, (x, y, z) => mulC(hexC(0x6a4426), 0.7 + 0.6 * fbm(x * 5 + 3, z * 5 + y * 4, 2, 4)), 10, 7)], barrow); barrow.userData.load = ld; ld.visible = false; }
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).rotateZ(Math.PI / 2 - 0.25), wood); h.position.set(-0.55, 0.5, s * 0.3); barrow.add(h); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), wood); l.position.set(-0.45, 0.2, s * 0.3); barrow.add(l); } }
  // the heap of dug earth by the hole (it grows), a molehill with a nosy mole, planks, water, stars for dizzy moles, the map
  const earthCol = (x, y, z) => mulC(hexC(0x6a4426), 0.7 + 0.6 * fbm(x * 5 + 3, z * 5 + y * 4, 2, 4));
  mound = new THREE.Group(); part([ball(1, 1, 0.5, 0.8, 0, 0, 0, earthCol, 16, 10), ball(0.5, 1, 0.5, 0.9, 0.7, 0, 0.2, earthCol, 10, 8), ball(0.4, 1, 0.5, 0.9, -0.75, 0, -0.1, earthCol, 10, 8)], mound); mound.position.set(-1.9, 0, -1.0); scene.add(mound);
  hill = new THREE.Group(); part([ball(0.55, 1, 0.5, 1, 0, 0, 0, earthCol, 14, 9), prim(new THREE.TorusGeometry(0.16, 0.07, 6, 12).rotateX(Math.PI / 2).translate(0, 0.25, 0), earthCol)], hill); hill.position.set(6.4, 0, -0.9); scene.add(hill);
  hillMole = buildMole(0); hillMole.scale.setScalar(0.85); hillMole.rotation.x = -Math.PI / 2; hillMole.position.set(0, -0.6, 0.17); hill.add(hillMole);
  { const pg = mergeGeometries([new THREE.BoxGeometry(0.98, 0.09, 0.8).translate(0, 0.45, 0), new THREE.BoxGeometry(0.09, 0.9, 0.09).translate(-0.4, -0.05, 0.3), new THREE.BoxGeometry(0.09, 0.9, 0.09).translate(0.4, -0.05, 0.3), new THREE.BoxGeometry(0.09, 0.9, 0.09).translate(-0.4, -0.05, -0.3), new THREE.BoxGeometry(0.09, 0.9, 0.09).translate(0.4, -0.05, -0.3)]);
    plankMesh = new THREE.InstancedMesh(pg, patchMat(new THREE.MeshStandardMaterial({ color: 0xc09a62, roughness: 0.85 }), RU, { grain: 0.7, gs: 5 }), 12); plankMesh.count = 0; plankMesh.frustumCulled = false; plankMesh.castShadow = true; scene.add(plankMesh);
    const wg = new THREE.BoxGeometry(1, 1, 1.5); wg.setIndex([...wg.index.array].slice(12)); waterMesh = new THREE.InstancedMesh(wg, new THREE.MeshStandardMaterial({ color: 0x2f86d0, transparent: true, opacity: 0.58, roughness: 0.06, depthWrite: false, emissive: 0x0a2a50, emissiveIntensity: 0.3 }), 140); waterMesh.count = 0; waterMesh.frustumCulled = false; waterMesh.renderOrder = 3; scene.add(waterMesh);
    starMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075).scale(1, 1, 0.4), new THREE.MeshBasicMaterial({ color: 0xffe14a }), 12); starMesh.count = 0; starMesh.frustumCulled = false; scene.add(starMesh); }
  mapC = document.createElement('canvas'); mapC.width = W * 4; mapC.height = (D + 1) * 4; mapC.style.cssText = 'position:fixed;right:calc(18px + env(safe-area-inset-right));top:calc(46px + env(safe-area-inset-top));width:min(105px,13vw);image-rendering:pixelated;border:1px solid rgba(255,210,122,.6);border-radius:4px;opacity:0;transition:opacity .4s;pointer-events:none;z-index:4;box-shadow:0 2px 10px rgba(0,0,0,.5)'; document.body.appendChild(mapC); mapX = mapC.getContext('2d');
  rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.9 })); rope.visible = false; scene.add(rope);
}

function buildExtras() {
  // heaps of dug earth left in the tunnels, puddles and drips by wet earth, the lamp's glint on water
  heapMesh = new THREE.InstancedMesh(prim(new THREE.SphereGeometry(0.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.92, 0.62, 0.75), (x, y, z) => mulC([1, 1, 1], 0.7 + 0.6 * fbm(x * 7 + 2, z * 7 + y * 5, 2, 4))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 70); heapMesh.count = 0; heapMesh.frustumCulled = false; heapMesh.receiveShadow = true; scene.add(heapMesh); heapMesh.setColorAt(0, lumpCol);
  puddleMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 18).rotateX(-Math.PI / 2).scale(0.9, 1, 1.45), new THREE.MeshStandardMaterial({ color: 0x1c4468, roughness: 0.04, metalness: 0.4, envMapIntensity: 0.25, transparent: true, opacity: 0.85, depthWrite: false }), 40); puddleMesh.count = 0; puddleMesh.frustumCulled = false; puddleMesh.renderOrder = 2; scene.add(puddleMesh);
  dripMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 5).scale(0.8, 1.6, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.1, 1.7) }), 20); dripMesh.count = 0; dripMesh.frustumCulled = false; scene.add(dripMesh);
  { const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
    glint = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.45), map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); glint.renderOrder = 4; scene.add(glint); }
  // firefly lanterns
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe8e0, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), brassM = new THREE.MeshStandardMaterial({ color: 0xb08a3a, roughness: 0.5, metalness: 0.5 }), bugM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.8, 0.7) });
  for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), glass)); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.04, 10), brassM); lid.position.y = 0.12; g.add(lid); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), brassM); st.position.y = 0.25; g.add(st);
    const bugs = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), bugM); g.add(b); return b; }); g.visible = false; g.userData = { bugs }; scene.add(g); jarG.push(g); }
  for (let k = 0; k < 2; k++) { const l = new THREE.PointLight(0xc8ff7a, 0, 5.5, 1.6); scene.add(l); jarL.push(l); }   // two lights serve the four lanterns: they sit in the two nearest to Łatka; the earth itself is lit by its own shader
  // the plates of the vault
  for (const i of SOCK) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 1.1), new THREE.MeshStandardMaterial({ color: 0x8a6a20, emissive: 0xffb020, emissiveIntensity: 1.2, roughness: 0.4, metalness: 0.6 })); m.position.set(wx(i % W), wy((i / W) | 0) - 0.49, 0.05); scene.add(m); plates.push(m); }
  // the other garden, once the first skeleton stands
  gardenBtn = document.createElement('button'); gardenBtn.className = 'ghost'; gardenBtn.style.display = 'none'; $('start').parentNode.appendChild(gardenBtn);
  gardenBtn.addEventListener('click', () => { try { localStorage.setItem('latka_dig_garden', GARDEN ? '0' : '1'); } catch (e) { /* private mode */ } location.reload(); });
}
function showGarden() { let won = false; try { won = localStorage.getItem('latka_dig_won') === '1'; } catch (e) { /* private mode */ } gardenBtn.style.display = won ? '' : 'none'; gardenBtn.textContent = T('garden')[GARDEN ? 0 : 1]; }

// ------------------------------------------------------------------ HUD, flow
function hud() {
  sh.set('nCount', T('count', G.bones, G.bis, BIS.length)); let arrow = ''; if (P.carry < 0) { let bd = 1e9; const see = (x, y) => { const dx = x - P.cx, dy = y - P.cy, d = Math.hypot(dx, dy); if (d < bd) { bd = d; arrow = ' · 🦴 ' + '→↘↓↙←↖↑↗'[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; } };
    for (const it of items.values()) if (it.kind === 'bone' && (it.seen || it.free)) see(it.i % W, (it.i / W) | 0); for (const m of moles) if (m.loot) see(Math.round(m.fx), Math.round(m.fy)); }
  const ex = ` · 🪵${G.planks} · 🏮${G.jars}` + (G.treats ? ` · 🍪${G.treats}` : '') + (G.gems ? ` · 💎${G.gems}` : '') + (G.finds ? ' · ' + ['🥾', '🪙', '🦆'].filter((q, k) => G.finds >> k & 1).join('') : '');
  sh.set('nSub', (P.carry >= 0 ? T('carry') : T('depth', Math.max(0, P.cy + 1)) + arrow) + ex);
  const a = Math.round(clamp(P.stamina, 0, 100) / 4) * 4; if (hud.a !== a) { hud.a = a; $('nBar').style.width = a + '%'; $('nAlert').className = 'ui' + (a < 25 ? ' hot' : ' warm'); }
}
function reset() {
  grid.set(start); heap.fill(0); heapOn.clear(); heapDirty = true; damp.fill(0); jarAt.fill(-1); drips.length = 0; water.fill(0); springs.length = 0; props.clear(); propsDirty = true; trail.fill(0); tmask.fill(0); trailOn.clear(); chunks.length = 0; for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) paint(x, y); wob.clear(); fallers.length = 0; lumpsDirty = true;
  Object.assign(G, G0());
  Object.assign(P, { cx: HOME, cy: -1, fx: HOME, fy: -1, state: 'idle', t: 0, face: 1, tilt: 0, carry: -1, stamina: 100, stun: 0, noPick: 0, digT: 0, moved: 0 });
  items.clear(); for (const it of allItems) { it.i = it.home; it.free = grid[it.home] === AIR; it.held = false; it.gone = false; it.seen = false; it.m.visible = true; items.set(it.i, it); place(it); }
  moles.forEach((m, k) => Object.assign(m, { cx: MOLE_HOME[k][0], cy: MOLE_HOME[k][1], fx: MOLE_HOME[k][0], fy: MOLE_HOME[k][1], ax: MOLE_HOME[k][0], ay: MOLE_HOME[k][1], t: 1, dur: 1, state: 'roam', flee: 0, dizzy: 0, dx: 1, dy: 0, loot: null, lootT: 0, help: null, calm: 0, scareT: 0 }));
  for (const g of dino) { g.visible = false; g.userData.ghost.visible = true; g.position.y = 0; g.rotation.z = 0; g.userData.landed = false; } dinoG.scale.setScalar(1); mouth.visible = false; rope.visible = false; camera.position.set(0, 2.4, 15); look.set(0, 0.6, 0);
}
function startGame() { hint('h_start'); audio.bark(); dog.bark(); }
function finish(win) {
  const n = 1 + (G.bis >= Math.min(12, 0.75 * (BIS.length - G.stolen)) ? 1 : 0) + (G.time < 480 ? 1 : 0), nf = [0, 1, 2].filter((k) => G.finds >> k & 1).length;
  let first = false; if (win) { record(10, n, Math.max(0, 3600 - G.time) + G.gems * 40 + nf * 60 + (G.chest ? 300 : 0), sh.clock(G.time)); try { first = localStorage.getItem('latka_dig_won') !== '1'; localStorage.setItem('latka_dig_won', '1'); } catch (e) { /* private mode */ } showGarden(); }
  sh.finish(T(win ? 'winT' : 'loseT'), win ? T('winX', sh.clock(G.time), G.bis, BIS.length, sh.stars(n), G.gems, nf) + (G.chest ? T('vaultWin') : '') + (first && !GARDEN ? T('unlock') : '') : T('loseX'));
}
function bark() {
  if (sh.mode !== 'play' || G.barkCd > 0) return; G.barkCd = 0.35; audio.bark(); dog.bark();
  let any = false; for (const m of moles) if (m.dizzy <= 0 && Math.hypot(m.fx - P.fx, m.fy - P.fy) < 5.5) { m.flee = 5; m.scareT = 0.9; m.help = null; any = true; if (m.loot) { stash(m); if (!m.loot) pick(T('moleDrop')); } } if (any) { pick(T('woof')); if (audio.on) audio.yip(2); }
  if (G.barkT < 0.9 && P.cy >= 0 && P.state === 'idle') {                                                       // two barks: Staś lowers a rope down the home shaft
    P.state = 'rope'; P.t = 0; P.ax = P.fx; P.ay = P.fy; P.ropeX = P.cx; for (let d = 1; d < W; d++) { const c = [P.cx + d, P.cx - d].find((x) => x > 0 && x < W - 1 && get(x, 0) !== AIR); if (c !== undefined) { P.ropeX = c; break; } } pick(T('rope')); P.stamina = Math.max(8, P.stamina - 20); if (P.carry >= 0) drop();
  }
  G.barkT = 0;
}
function plank() {                                             // Space: a plank from the shed under a loose roof – anywhere else a firefly lantern is hung up, or taken back
  if (sh.mode !== 'play' || P.cy < 0 || P.state !== 'idle') return; const i = P.cy * W + P.cx, t = get(P.cx, P.cy - 1), k = jarAt.indexOf(i);
  if (k >= 0) { jarAt[k] = -1; G.jars++; mapDirty = true; pick(T('jarBack')); if (audio.on) audio.tone(520, 0.08, 'sine', 0.12); return; }
  if ((t === LOOSE || t === BOULDER) && !props.has(i)) { if (G.planks <= 0) { pick(T('noPlank')); return; }
    G.planks--; props.add(i); propsDirty = true; mapDirty = true; pick(T('plank')); buzz(30); wob.delete(i - W); paint(P.cx, P.cy - 1); if (audio.on) { audio.burst(700, 3, 0.06, 0.3, 'bandpass'); audio.burst(520, 3, 0.06, 0.3, 'bandpass', 0.12); } return; }
  if (G.jars <= 0) { pick(T('noJar')); return; } jarAt[jarAt.indexOf(-1)] = i; G.jars--; mapDirty = true; pick(T('jar')); buzz(20); if (audio.on) { audio.tone(660, 0.1, 'sine', 0.12); audio.tone(990, 0.16, 'sine', 0.1, 0, 0.08); }
}
// ---- the mole in glasses, fed a biscuit, digs a tunnel of steps Łatka can walk: to the nearest bone, or up when she carries one
function startHelp(m) {
  const sx = P.cx, sy = P.cy, fl = (x, y) => get(x, y) !== AIR; let tx = clamp(sx + (sx < HOME ? 1 : -1) * sy, 1, W - 2), ty = 0;   // up: a straight flight of steps towards the middle
  if (P.carry < 0) { let bd = 1e9; for (const it of items.values()) if (it.kind === 'bone') { const d = Math.hypot(it.i % W - sx, ((it.i / W) | 0) - sy); if (d < bd) { bd = d; tx = it.i % W; ty = (it.i / W) | 0; } } }
  const ok = (x, y) => { if (x < 1 || x > W - 2 || y < 0 || y > D - 2 || noMole.has(y * W + x)) return false; const t = get(x, y); return t === AIR || t === SOIL || t === CLAY || t === DEEP || t === LOOSE; };
  const prev = new Map(), q = [[sx, sy, 0]]; prev.set(sy * W + sx, null); let best = sy * W + sx, bd = Math.hypot(tx - sx, ty - sy);
  for (let h = 0; h < q.length && bd > 0; h++) { const [x, y, n] = q[h]; if (n >= 18) continue;
    for (const d of [1, -1]) for (const [nx, ny, dig, floor] of [[x + d, y, [[x + d, y]], fl(x + d, y + 1)], [x + d, y - 1, [[x, y - 1], [x + d, y - 1]], fl(x + d, y)], [x + d, y + 1, [[x + d, y], [x + d, y + 1]], fl(x, y + 1) && fl(x + d, y + 2)]]) {   // every step keeps a floor under it, so she can walk the tunnel both ways
      if (!floor || prev.has(ny * W + nx) || !dig.every(([a, b]) => ok(a, b))) continue; prev.set(ny * W + nx, { from: y * W + x, x: nx, y: ny, dig }); q.push([nx, ny, n + 1]); const dd = Math.hypot(tx - nx, ty - ny); if (dd < bd) { bd = dd; best = ny * W + nx; } } }
  const path = []; for (let c = prev.get(best); c; c = prev.get(c.from)) path.unshift(c);
  if (!path.length) { pick(T('helpNo')); m.flee = 4; return false; }
  m.cx = sx; m.cy = sy; m.fx = m.ax = sx; m.fy = m.ay = sy; m.t = 1; m.help = path; m.loot = null; pick(T('helpGo')); buzz(30); if (audio.on) audio.yip(1.3);
  for (let i = 0; i < 14; i++) pGlow.spawn(wx(sx), wy(sy), 0.9, (Math.random() - 0.5) * 3, Math.random() * 3, 0.5, 0.8, 0.2, 0.02, 4, 2.4, 0.6, 1, 3, 1); return true;
}
function zap(x, y) {                                            // a cable dug through: sparks, and the lamp goes out for a while
  G.darkT = 12; hurt(10, T('cable'), 0.6); G.shake = 0.3; if (audio.on) { audio.crack(); audio.burst(2400, 6, 0.25, 0.3, 'highpass'); }
  for (let i = 0; i < 40; i++) pGlow.spawn(wx(x), wy(y), 0.8, (Math.random() - 0.5) * 9, (Math.random() - 0.3) * 8, Math.random() * 2, 0.5 + Math.random() * 0.4, 0.12, 0.01, 4, 3.6, 1.2, 1, 12, 0.5);
}
function stash(m) {                                             // the robber mole lets go of the bone where it is
  const it = m.loot; if (!it) return; let x = clamp(Math.round(m.fx), 1, W - 2), y = Math.max(1, Math.round(m.fy));
  if (items.has(y * W + x)) for (const [dx, dy] of DIRS) { const t = get(x + dx, y + dy); if (t !== ROCK && t !== BOULDER && y + dy > 0 && x + dx > 0 && x + dx < W - 1 && !items.has((y + dy) * W + x + dx)) { x += dx; y += dy; break; } }
  if (items.has(y * W + x)) return; m.loot = null; it.i = y * W + x; it.free = grid[it.i] === AIR; items.set(it.i, it); place(it); mapDirty = true;
}
function knock(m) {                                             // a boulder on the head: the mole lies seeing stars for a while
  m.dizzy = 14; m.cx = clamp(Math.round(m.fx), 1, W - 2); m.cy = Math.round(m.fy); m.fx = m.ax = m.cx; m.fy = m.ay = m.cy; stash(m); pick(T('moleOut')); if (audio.on) audio.yip(2.4);
  for (let i = 0; i < 20; i++) pGlow.spawn(wx(m.fx), wy(m.fy), 0.9, (Math.random() - 0.5) * 3, Math.random() * 3, 0.5, 0.8, 0.2, 0.02, 4, 3.4, 0.6, 1, 3, 1);
}
function drop() { if (P.carry < 0) return; const it = allItems.find((q) => q.kind === 'bone' && q.k === P.carry && q.held); P.carry = -1; mouth.visible = false; if (!it) return; it.held = false; it.i = P.cy * W + P.cx; it.free = true; it.m.visible = true; items.set(it.i, it); place(it); P.noPick = 1.5; }

// ------------------------------------------------------------------ one step of the game
const dirt = (x, y, n, t, sp = 2.5) => { const c = t === CLAY ? [0.5, 0.2, 0.1] : t === LOOSE ? [0.66, 0.53, 0.31] : t === ROCK || t === BOULDER ? [0.5, 0.5, 0.52] : t === DEEP ? [0.2, 0.17, 0.2] : [0.36, 0.22, 0.12]; for (let i = 0; i < n; i++) pDirt.spawn(x + (Math.random() - 0.5) * 0.7, y + (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * sp, Math.random() * sp, Math.random() * 1.5, 0.5 + Math.random() * 0.4, 0.16, 0.05, c[0], c[1], c[2], 1, 9, 0.5); };
function hurt(n, text, stun) { P.stamina -= n; P.stun = stun; pick(text); buzz([80, 40, 80]); sh.flash(); if (audio.on) audio.yelp(); }
function arrive() {                                             // Łatka has come to rest in a cell: what lies here?
  const it = items.get(P.cy * W + P.cx);
  if (it && it.free && P.noPick <= 0) {
    if (it.kind === 'bis') { items.delete(it.i); it.m.visible = false; it.gone = true; G.bis++; if (G.treats < 3) { G.treats++; hint('h_treat', false); } P.stamina = Math.min(100, P.stamina + 14); pick(T('yum')); if (audio.on) audio.pickup('bone'); for (let i = 0; i < 14; i++) pGlow.spawn(wx(P.cx), wy(P.cy), 0.3, (Math.random() - 0.5) * 3, Math.random() * 3, Math.random(), 0.7, 0.2, 0.02, 4, 2.2, 0.5, 1, 3, 1); }
    else if (it.kind === 'gem') { items.delete(it.i); it.m.visible = false; it.gone = true; G.gems++; P.stamina = Math.min(100, P.stamina + 12); pick(T('gem', G.gems)); hint('h_cave'); buzz(30); if (audio.on) audio.chime(2 + (G.gems % 4)); for (let i = 0; i < 22; i++) pGlow.spawn(wx(P.cx), wy(P.cy), 0.4, (Math.random() - 0.5) * 4, Math.random() * 4, Math.random(), 0.9, 0.2, 0.02, 0.6, 3, 4, 1, 3, 1); }
    else if (it.kind === 'chest') { items.delete(it.i); it.m.visible = false; it.gone = true; G.chest = true; P.stamina = 100; G.treats = 3; pick(T('chest')); buzz([40, 30, 40, 30, 90]); if (audio.on) { audio.fanfare(); audio.pickup('bone'); } for (let i = 0; i < 50; i++) pGlow.spawn(wx(P.cx), wy(P.cy), 0.4, (Math.random() - 0.5) * 6, Math.random() * 5, Math.random(), 1.2, 0.24, 0.02, 4, 3, 0.6, 1, 3, 1); }
    else if (it.kind === 'find') { items.delete(it.i); it.m.visible = false; it.gone = true; G.finds |= 1 << it.k; pick(T('find')[it.k]); buzz([30, 30, 60]); if (audio.on) { audio.chime(4); audio.pickup('bone'); } for (let i = 0; i < 26; i++) pGlow.spawn(wx(P.cx), wy(P.cy), 0.4, (Math.random() - 0.5) * 4, Math.random() * 4, Math.random(), 1, 0.22, 0.02, 4, 3, 0.8, 1, 3, 1); }
    else if (P.carry < 0) { items.delete(it.i); it.m.visible = false; it.held = true; P.carry = it.k; mouth.visible = true; for (const c of mouth.children) c.visible = c.userData.k === it.k; pick(T('bone')[it.k]); hint('h_bone'); buzz(40); if (audio.on) audio.chime(it.k); }
  }
}
function act(ix, iy) {                                          // Łatka is idle: decide what the stick asks for
  const { cx, cy } = P, go = (x, y, dur, st = 'move') => { P.ax = cx; P.ay = cy; P.cx = x; P.cy = y; P.t = 0; P.dur = dur; P.state = st; P.moved = 0; };
  if (get(cx, cy + 1) === AIR) { go(cx, cy + 1, P.fallN > 0 ? 0.085 : 0.13, 'fall'); P.fallN = (P.fallN || 0) + 1; return; } if (P.fallN > 1) { dirt(wx(cx), wy(cy) - 0.4, 6, SOIL, 1.5); if (audio.on) audio.land(); } P.fallN = 0;
  const dig = (x, y) => { const t = get(x, y); if (!diggable(t)) { if (t === ROCK || t === BOULDER) { if (P.digT <= 0) { P.digT = 0.3; hint(t === ROCK ? 'h_rock' : 'h_boulder'); dirt(wx(x), wy(y), 3, ROCK, 1.2); if (audio.on) audio.burst(300, 2, 0.08, 0.2, 'lowpass'); } } return false; }
    P.state = 'dig'; P.t = 0; P.dur = HARD[t][0] * (P.stamina < 15 ? 2 : 1); P.digX = x; P.digY = y; if (t === CLAY) hint('h_clay'); if (t === WET) hint('h_wet'); if (t === PIPE) hint('h_pipe', false); if (t === CABLE) hint('h_cable', false); return true; };
  if (Math.abs(ix) > 0.4) {
    const dx = ix > 0 ? 1 : -1, tS = get(cx + dx, cy), A = get(cx, cy - 1), B = get(cx + dx, cy - 1); P.face = dx;
    if (tS === BOULDER && cy >= 0 && cx + 2 * dx > 0 && cx + 2 * dx < W - 1 && get(cx + 2 * dx, cy) === AIR && !wob.has(cy * W + cx + dx) && !items.has(cy * W + cx + 2 * dx) && !(A === AIR && B === AIR)) {   // a free boulder rolls one cell on
      setCell(cx + dx, cy, AIR); setCell(cx + 2 * dx, cy, BOULDER); G.push = { i: cy * W + cx + 2 * dx, dx, t: 0 }; P.stamina -= 1.2; go(cx + dx, cy, 0.34); hint('h_push'); dirt(wx(cx + dx), wy(cy) - 0.4, 6, ROCK, 1.5); if (audio.on) audio.rubble();
      for (const m of moles) if (m.dizzy <= 0 && Math.round(m.fx) === cx + 2 * dx && Math.round(m.fy) === cy) knock(m); return; }
    if (tS === AIR) { go(cx + dx, cy, cy < 0 ? 0.13 : 0.15); return; }
    if (A === AIR && B === AIR) { go(cx + dx, cy - 1, 0.24, 'climb'); return; }
    if (iy > 0.4 && cy >= 0) { if (A !== AIR) { P.tilt = -1; dig(cx, cy - 1); } else { P.tilt = -0.5; dig(cx + dx, cy - 1); } return; }
    if (cy >= 0) { P.tilt = 0; dig(cx + dx, cy); } return;
  }
  if (iy < -0.4) { P.tilt = 1; dig(cx, cy + 1); return; }
  if (iy > 0.4 && cy >= 0) { P.tilt = -1; if (get(cx, cy - 1) !== AIR) dig(cx, cy - 1); else hint('h_up'); }
}
function stepMoles(dt, play) {
  for (const m of moles) {
    const u0 = m.g.userData;
    if (m.dizzy > 0) { m.dizzy -= dt; const air = get(m.cx, m.cy) === AIR; m.g.position.set(wx(m.fx), wy(m.fy) - (air ? 0.5 : 0.22), air ? 0.15 : 0.92); u0.body.rotation.z += (Math.PI - u0.body.rotation.z) * Math.min(1, dt * 8); u0.body.rotation.x = 0; u0.body.position.y = 0.36 * Math.min(1, u0.body.rotation.z / 3); for (const pw of u0.paws) pw.rotation.y = pw.userData.s * (0.55 + 0.3 * Math.sin(G.t * 5 + pw.userData.s));
      if (get(m.cx, m.cy) === BOULDER || m.dizzy <= 0) { m.dizzy = 0; u0.body.position.y = 0; m.t = 1; if (get(m.cx, m.cy) === BOULDER) { m.cx = m.hx; m.cy = m.hy; m.fx = m.ax = m.cx; m.fy = m.ay = m.cy; } } continue; }
    m.scareT = Math.max(0, (m.scareT || 0) - dt); m.calm = Math.max(0, (m.calm || 0) - dt); u0.scare.visible = m.scareT > 0; u0.body.position.y = m.scareT > 0 ? Math.abs(Math.sin(m.scareT * 13)) * 0.16 : 0;
    if (m.loot) { m.lootT += dt; m.loot.m.position.set(m.g.position.x, m.g.position.y + 0.5, m.g.position.z + 0.15); m.loot.m.scale.setScalar(0.6); m.loot.m.rotation.y = 0; if (m.lootT > 30 || (m.cx === m.hx && m.cy === m.hy && m.t >= 1)) stash(m); }
    m.flee = Math.max(0, m.flee - dt); m.t += dt / m.dur; const k = Math.min(1, m.t); m.fx = lerp(m.ax, m.cx, k); m.fy = lerp(m.ay, m.cy, k);
    if (m.t >= 1 && m.help) {                                   // the helper: one step of its tunnel at a time
      const nx = m.help.shift(); if (!nx) { m.help = null; m.calm = 25; m.t = 0; m.dur = 0.5; m.ax = m.cx; m.ay = m.cy; pick(T('helpDone')); if (audio.on) audio.chime(3); }
      else { for (const [a, b] of nx.dig) { const t = get(a, b); if (t !== AIR) { setCell(a, b, AIR); shatter(a, b, t, nx.x - m.cx, 0); dirt(wx(a), wy(b), 5, t, 2); } } if (audio.on && Math.hypot(m.cx - P.cx, m.cy - P.cy) < 10) audio.burst(160, 1.2, 0.1, 0.16, 'lowpass'); m.ax = m.cx; m.ay = m.cy; m.dx = nx.x - m.cx; m.dy = nx.y - m.cy; m.cx = nx.x; m.cy = nx.y; m.t = 0; m.dur = 0.42; }
    } else
    if (m.t >= 1) {                                             // choose the next cell: towards Łatka when she is near and underground, away after a bark
      if (m.kind === 1) { const it = items.get(m.cy * W + m.cx); if (it && it.kind === 'bis') { items.delete(it.i); it.m.visible = false; it.gone = true; G.stolen++; if (play && Math.hypot(m.cx - P.cx, m.cy - P.cy) < 12) { pick(T('moleAte')); if (audio.on) audio.yip(1.6); } } }
      const was = get(m.cx, m.cy) === AIR, ox = m.cx, oy = m.cy, dP = Math.hypot(P.cx - m.cx, P.cy - m.cy), hunt = play && P.cy >= 1 && dP < 9 && m.flee <= 0 && !m.loot && m.calm <= 0, dH = Math.hypot(m.cx - m.hx, m.cy - m.hy); let best = null, bs = -1e9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = m.cx + dx, y = m.cy + dy, t = get(x, y); if (t === ROCK || t === BOULDER || t === PIPE || t === CABLE || noMole.has(y * W + x) || y < 1 || x < 1 || x > W - 2 || (Math.abs(y - m.hy) > 8 && !m.loot)) continue;
        let s = Math.random() * 2 + (dx === m.dx && dy === m.dy ? 1.2 : 0); const d2 = Math.hypot(P.cx - x, P.cy - y); if (hunt) s += (dP - d2) * 2.5; if (m.flee > 0) s += (d2 - dP) * 4; if (m.loot) s += (dH - Math.hypot(x - m.hx, y - m.hy)) * 5; if (m.kind === 1 && items.get(y * W + x)?.kind === 'bis') s += 3; if (water[y * W + x] > 0.3) s -= 4; for (const j of jarAt) if (j >= 0 && Math.hypot(j % W - x, ((j / W) | 0) - y) < 2.6) s -= 7; if (t === AIR && get(x, y + 1) === AIR) s -= 3; if (s > bs) { bs = s; best = [dx, dy]; } }
      if (best) { m.ax = m.cx; m.ay = m.cy; m.dx = best[0]; m.dy = best[1]; m.cx += best[0]; m.cy += best[1]; m.t = 0; m.dur = (get(m.cx, m.cy) === AIR ? 0.3 : 0.6) * (m.flee > 0 ? 0.6 : 1);
        if (was && (ox !== P.cx || oy !== P.cy) && Math.hypot(ox - P.cx, oy - P.cy) > 1.5 && Math.random() < 0.55 && !items.has(oy * W + ox) && !jarAt.includes(oy * W + ox) && !moles.some((q) => q !== m && q.cx === ox && q.cy === oy)) { setCell(ox, oy, LOOSE); dirt(wx(ox), wy(oy), 5, LOOSE, 1.5); } }   // a molehill left in the tunnel
      else { m.t = 0; m.dur = 0.5; m.ax = m.cx; m.ay = m.cy; }
    }
    const inAir = get(Math.round(m.fx), Math.round(m.fy)) === AIR; m.g.position.set(wx(m.fx), wy(m.fy) - (inAir ? 0.5 : 0.22), inAir ? 0.15 : 0.92); if (m.dx) m.face = m.dx; const yaw = (m.face || 1) * Math.PI / 2 * (inAir ? 1 : 0.6), u = m.g.userData; m.g.rotation.y += (yaw - m.g.rotation.y) * Math.min(1, dt * 10); u.body.rotation.x += ((inAir ? 0 : m.dy * 1.0) - u.body.rotation.x) * Math.min(1, dt * 8); u.body.rotation.z = inAir ? 0 : Math.sin(G.t * 9 + m.hx) * 0.1; m.g.scale.setScalar(inAir ? 1.35 : 1.1);
    for (const pw of u.paws) { const sw = Math.sin(G.t * (inAir ? 9 : 16) + (pw.userData.s > 0 ? 0 : Math.PI)); pw.rotation.y = pw.userData.s * (0.55 + (inAir ? 0.2 : 0.55) * sw); pw.position.z = 0.2 + (inAir ? 0.03 : 0.07) * sw; }
    if (!inAir) { const rx = Math.round(m.fx), ry = Math.round(m.fy), ti = ry * W + rx, bit = (dx, dy) => (dx < 0 ? 1 : dx > 0 ? 2 : dy < 0 ? 4 : dy > 0 ? 8 : 0);                       // a thin line of loosened earth along its way
      if (diggable(grid[ti])) { tmask[ti] |= rx === m.cx && ry === m.cy ? bit(m.ax - m.cx, m.ay - m.cy) : bit(m.cx - m.ax, m.cy - m.ay); trail[ti] = 1; trailOn.add(ti); } }
    if (!inAir && Math.random() < dt * 8) dirt(wx(m.fx), wy(m.fy), 1, get(Math.round(m.fx), Math.round(m.fy)), 1);
    if (play && Math.hypot(m.fx - P.fx, m.fy - P.fy) < 6) hint('h_mole');
    if (play && !m.help && m.kind === 0 && G.treats > 0 && m.flee <= 0 && m.calm <= 0 && P.cy >= 1 && P.state !== 'rope' && Math.hypot(m.fx - P.fx, m.fy - P.fy) < 1.25) { if (startHelp(m)) G.treats--; }
    else if (play && !m.help && m.calm <= 0 && m.flee <= 0 && P.stun <= 0 && P.state !== 'rope' && Math.hypot(m.fx - P.fx, m.fy - P.fy) < 0.6) { m.flee = 5; if (P.carry >= 0) { if (m.kind === 2) { const it = allItems.find((q) => q.kind === 'bone' && q.k === P.carry && q.held); P.carry = -1; mouth.visible = false; if (it) { it.held = false; it.m.visible = true; it.free = true; m.loot = it; m.lootT = 0; } hurt(5, T('moleRob'), 0.7); } else { drop(); hurt(8, T('moleHit'), 0.7); } } else hurt(8, T('ouch'), 0.5); }
  }
}
function stepEarth(dt, play) {
  // what hangs over nothing begins to tremble, then drops
  G.scan -= dt; if (G.scan <= 0) { G.scan = 0.1; for (let y = D - 2; y >= 0; y--) for (let x = 1; x < W - 1; x++) { const t = grid[y * W + x]; if ((t === LOOSE || t === BOULDER) && hangs(x, y) && !wob.has(y * W + x)) { wob.set(y * W + x, t === BOULDER ? 0.7 : 0.5); if (play && Math.hypot(x - P.cx, y - P.cy) < 7) { hint(t === BOULDER ? 'h_boulder' : 'h_loose'); } } else if (play && t === LOOSE && x === P.cx && y === P.cy - 1 && !props.has(P.cy * W + P.cx)) hint(sh.isTouch ? 'h_plank_t' : 'h_plank'); } }
  if (!G.vault && grid[SOCK[0]] === BOULDER && grid[SOCK[1]] === BOULDER) { G.vault = true; for (const i of [GATE, DOOR]) { const x = i % W, y = (i / W) | 0; setCell(x, y, AIR); shatter(x, y, ROCK, 0, 1); } pick(T('vaultOpen')); G.shake = 0.5; buzz([60, 40, 120]); if (audio.on) { audio.rubble(); audio.chime(4); } }
  if (play && noMole.has(P.cy * W + P.cx) && !G.vault) hint('h_vault', false);
  for (const i of heapOn) { if (grid[i] !== AIR) { heap[i] = 0; heapOn.delete(i); heapDirty = true; } else if (grid[i + W] === AIR) { heap[i + W] = Math.min(1, heap[i + W] + heap[i]); heapOn.add(i + W); heap[i] = 0; heapOn.delete(i); heapDirty = true; } }
  for (const [i, t] of wob) { const x = i % W, y = (i / W) | 0, ty = grid[i]; if ((ty !== LOOSE && ty !== BOULDER) || !hangs(x, y)) { wob.delete(i); paint(x, y); lumpsDirty = true; continue; }
    if (t - dt <= 0) { wob.delete(i); fallers.push({ type: ty, cx: x, y, v: 0 }); setCell(x, y, AIR); if (audio.on && Math.hypot(x - P.cx, y - P.cy) < 10) audio.rubble(); }
    else { wob.set(i, t - dt); if (ty === LOOSE) { blocks.setMatrixAt(i, M4.makeTranslation(wx(x) + Math.sin(G.t * 55 + x) * 0.035, wy(y), 0)); blocks.instanceMatrix.needsUpdate = true; if (Math.random() < dt * 20) dirt(wx(x), wy(y) - 0.5, 1, LOOSE, 0.8); } lumpsDirty = true; } }
  for (let k = fallers.length - 1; k >= 0; k--) { const f = fallers[k], r = Math.floor(f.y + 1e-6); f.v = Math.min(f.v + 24 * dt, 12); let ny = f.y + f.v * dt; lumpsDirty = true;
    if (Math.floor(ny + 1e-6) > r && get(f.cx, r + 1) !== AIR) { fallers.splice(k, 1); setCell(f.cx, r, f.type); dirt(wx(f.cx), wy(r) - 0.4, 10, f.type, 2); if (audio.on && Math.hypot(f.cx - P.cx, r - P.cy) < 12) audio.land(); if (Math.hypot(f.cx - P.cx, r - P.cy) < 6) { buzz(30); G.shake = f.type === BOULDER ? 0.35 : 0.15; } continue; }
    f.y = ny;
    if (play && P.state !== 'rope' && Math.abs(f.cx - P.fx) < 0.6 && f.y > P.fy - 0.9 && f.y < P.fy + 0.3) { fallers.splice(k, 1); dirt(wx(f.cx), wy(P.fy), 16, f.type, 3); if (f.type === BOULDER) hurt(24, T('ouch'), 1.2); else hurt(12, T('buried'), 1.0); continue; }
    if (f.type === BOULDER) { const m = moles.find((q) => q.dizzy <= 0 && Math.abs(f.cx - q.fx) < 0.6 && Math.abs(f.y - q.fy) < 0.6); if (m) { knock(m); fallers.splice(k, 1); shatter(f.cx, Math.round(f.y), ROCK, 0, -1); G.shake = 0.25; if (audio.on) audio.rubble(); } } }
  if (lumpsDirty) { drawLumps(); lumpsDirty = fallers.length > 0 || wob.size > 0; }
}
let stepAcc = 0;
function step(dt) {
  G.t += dt; const play = sh.mode === 'play', win = sh.mode === 'win'; RU.uTime.value = G.t;
  const st = sh.stick(), ix = play ? st.x : 0, iy = play ? st.y : 0; G.barkT += dt; G.barkCd = Math.max(0, G.barkCd - dt); P.stun = Math.max(0, P.stun - dt); P.noPick = Math.max(0, P.noPick - dt); P.digT = Math.max(0, P.digT - dt);
  // ---- Łatka
  let speed = 0;
  if (P.state === 'move' || P.state === 'fall' || P.state === 'climb') {
    P.t += dt / P.dur; const k = Math.min(1, P.t); speed = 5;
    if (P.state === 'climb') { P.fy = lerp(P.ay, P.cy, sm(0, 0.6, k)) - Math.sin(k * Math.PI) * 0.12; P.fx = lerp(P.ax, P.cx, sm(0.25, 1, k)); } else { P.fx = lerp(P.ax, P.cx, k); P.fy = lerp(P.ay, P.cy, k); }
    if (P.t >= 1) { P.fx = P.cx; P.fy = P.cy; P.state = 'idle'; P.tilt = 0; arrive(); }
  } else if (P.state === 'dig') {
    P.t += dt / P.dur; speed = 7; const t = get(P.digX, P.digY); if (Math.random() < dt * 26 && chunks.length < 150) { const c = TINT[t] || TINT[1], b = 0.6 + Math.random() * 0.6, bx = P.digX !== P.cx ? P.cx - P.digX : -P.face;   // the paws throw the earth out behind her
      chunks.push({ x: wx(P.cx) + bx * 0.15, y: wy(P.cy) - 0.3, z: 0.2 + Math.random() * 0.4, vx: bx * (1.6 + Math.random() * 2.6), vy: 1.2 + Math.random() * 2.4, vz: (Math.random() - 0.5) * 1.2, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, sp: (Math.random() - 0.5) * 16, s: 0.05 + Math.random() * 0.07, life: 0, max: 0.5 + Math.random() * 0.35, r: c[0] * b, g: c[1] * b, b: c[2] * b }); } if (Math.random() < dt * 40) dirt(lerp(wx(P.cx), wx(P.digX), 0.6), lerp(wy(P.cy), wy(P.digY), 0.6), 1, t); stepAcc -= dt * 9; if (stepAcc <= 0 && audio.on) { stepAcc = 1; audio.burst(500 + Math.random() * 300, 0.8, 0.07, t === CLAY ? 0.16 : 0.1, 'bandpass'); }
    if (diggable(t) && P.t < 1) { const di = P.digY * W + P.digX, a = 0.012 + 0.03 * P.t; blocks.setMatrixAt(di, M4.makeTranslation(wx(P.digX) + Math.sin(G.t * 83) * a, wy(P.digY) + Math.cos(G.t * 71) * a * 0.6, 0)); blocks.instanceMatrix.needsUpdate = true; aInfo.setY(di, Math.min(1, P.t)); aInfo.needsUpdate = true; }
    if (!diggable(t)) { P.state = 'idle'; paint(P.digX, P.digY); } else if (P.t >= 1) { P.stamina -= HARD[t][1]; dirt(wx(P.digX), wy(P.digY), 7, t); shatter(P.digX, P.digY, t, P.digX - P.cx, P.digY - P.cy); G.shake = Math.max(G.shake || 0, 0.06); if (audio.on) audio.burst(160, 1.2, 0.12, 0.22, 'lowpass'); setCell(P.digX, P.digY, AIR); G.dug++; G.dirt = Math.min(0.35 + 0.65 * clamp(P.cy / 30, 0, 1), G.dirt + 0.03); if (t === WET) burst(P.digX, P.digY); if (t === PIPE) { burst(P.digX, P.digY, 6.5); pick(T('pipe')); } if (t === CABLE) zap(P.digX, P.digY); if (P.cy >= 0) { const hi = P.cy * W + P.cx; heap[hi] = Math.min(1, heap[hi] + 0.34); heapOn.add(hi); heapDirty = true; } if (Math.random() < 0.5) dirt(mound.position.x, 0.3 + mound.scale.y * 0.4, 3, SOIL, 1.2); P.state = 'idle'; if (Math.abs(ix) < 0.4 && Math.abs(iy) < 0.4) P.tilt = 0; }
  } else if (P.state === 'rope') {                             // hauled up the shaft she is in, then set down by the hole
    P.t += dt; const up = clamp(P.t / 1.6, 0, 1); P.fy = lerp(P.ay, -1, sm(0, 1, up)); if (P.t > 1.6) P.fx = lerp(P.ax, P.ropeX, sm(1.6, 2.4, P.t)); rope.visible = true; rope.position.set(wx(P.fx), 6, 0); rope.scale.y = 6 - (wy(P.fy) - 0.1);
    if (P.t >= 2.4) { P.cx = P.ropeX; P.cy = -1; P.fx = P.cx; P.fy = -1; P.state = 'idle'; rope.visible = false; }
  }
  if (P.state === 'idle' && play && P.stun <= 0) { act(ix, iy); if (P.state === 'idle' && P.cy >= 0) { P.moved += dt; if (P.moved > 9 && (Math.abs(ix) > 0.4 || Math.abs(iy) > 0.4)) hint('h_stuck', false), P.moved = 0; } }
  else if (P.state === 'idle' && get(P.cx, P.cy + 1) === AIR) act(0, 0);
  const under = P.fy > -0.5;
  if (G.push) { G.push.t += dt; lumpsDirty = true; if (G.push.t > 0.34) G.push = null; }
  if (!under && G.wasUnder && G.dirt > 0.15) G.shakeT = 1.1; G.wasUnder = under;
  if (G.shakeT > 0) { G.shakeT -= dt; G.dirt = Math.max(0.03, G.dirt - dt * 0.9); if (Math.random() < dt * 60) dirt(wx(P.fx), wy(P.fy) - 0.1, 1, SOIL, 4); }
  if (Math.abs(G.dirt - G.dirtShown) > 0.01) { G.dirtShown = G.dirt; for (const q of dogMats) q.m.color.copy(q.c).lerp(MUD, G.dirt * 0.7); }
  { const s0 = 0.18 + 1.0 * Math.min(1, G.dug / 110); mound.scale.x += (s0 - mound.scale.x) * Math.min(1, dt * 3); mound.scale.y = mound.scale.z = mound.scale.x;
    const near = !under && Math.abs(wx(P.fx) - hill.position.x) < 2.6, want = !near && G.t % 7 < 3.2 ? 1 : 0; G.peek += (want - G.peek) * Math.min(1, dt * (want ? 3 : 9)); hillMole.position.y = -0.62 + G.peek * 0.6; hillMole.rotation.z = Math.sin(G.t * 1.7) * 0.5 * G.peek; for (const pw of hillMole.userData.paws) pw.rotation.y = pw.userData.s * (0.9 + 0.2 * Math.sin(G.t * 6)); }
  if (rootsDirty) drawRoots(); if (propsDirty) drawProps();
  { let n = 0; for (const m of moles) if (m.dizzy > 0) for (let k = 0; k < 3; k++) { const a = G.t * 5 + k * 2.094; starMesh.setMatrixAt(n++, M4.makeRotationZ(G.t * 3 + k).setPosition(m.g.position.x + Math.cos(a) * 0.4, m.g.position.y + 0.75 + Math.sin(a * 2) * 0.04, m.g.position.z + 0.1 + Math.sin(a) * 0.2)); } starMesh.count = n; if (n) starMesh.instanceMatrix.needsUpdate = true; }
  G.mapT -= dt; if (G.mapT <= 0) { G.mapT = 0.2; drawMap(); const o = play ? '0.92' : '0'; if (mapC.style.opacity !== o) mapC.style.opacity = o; }
  if (play) { G.time += dt; if (under) { P.stamina -= dt * 0.3; if (P.stamina < 30) hint('h_tired'); } else { if (P.stamina < 99) hint('h_rest'); P.stamina = Math.min(100, P.stamina + dt * 30); }
    if (!under && P.carry >= 0 && P.state === 'idle') { const k = P.carry; P.carry = -1; mouth.visible = false; dino[k].visible = true; dino[k].userData.ghost.visible = false; G.bones++; pick(T('got', G.bones)); buzz([40, 30, 80]); if (audio.on) { audio.chime(G.bones + 1); audio.pickup('bone'); } for (let i = 0; i < 40; i++) pGlow.spawn(-5.4 + (Math.random() - 0.5) * 5, 0.3 + Math.random() * 2.4, -2.3, (Math.random() - 0.5) * 2, Math.random() * 2, 0, 1, 0.25, 0.02, 4, 3, 1, 1, 2, 1);
      if (G.bones === 4) { sh.mode = 'win'; G.endT = 0; for (const id of [...HUD, 'hint']) $(id).style.opacity = 0; if (audio.on) audio.fanfare(); } else hint('h_deliver', false); }
    if (P.stamina <= 0) { sh.mode = 'lose'; G.endT = 0; if (audio.on) audio.night(); }
    const z = P.cy < 11 ? 0 : P.cy < 23 ? 1 : 2; if (z > G.zone) { G.zone = z; sh.place(T('zoneK'), T('zones')[z]); } }
  const hop = win ? Math.abs(Math.sin(G.endT * 7)) * 0.3 : 0;
  dh.position.set(wx(P.fx), wy(P.fy) - 0.5 + hop, 0.05); const yaw = win ? 0 : P.face * Math.PI / 2 * (P.cy < 0 && P.state === 'idle' && Math.abs(ix) < 0.1 ? 0.75 : 1); dh.rotation.y += (yaw - dh.rotation.y) * Math.min(1, dt * 14);
  const tilt = P.state === 'dig' ? P.tilt * 0.75 : P.state === 'fall' ? 0.35 : P.state === 'climb' ? -0.6 : 0; dog.root.rotation.x += (tilt - dog.root.rotation.x) * Math.min(1, dt * 14); dog.root.rotation.z = P.stun > 0 ? Math.sin(G.t * 40) * 0.15 : G.shakeT > 0 ? Math.sin(G.t * 46) * 0.32 * Math.min(1, G.shakeT * 2) : 0; dog.root.position.z = P.state === 'dig' ? Math.sin(G.t * 38) * 0.03 : 0;
  dog.animate(dt, { speed: P.state === 'dig' ? 0.4 : speed, dig: P.state === 'dig' ? 1 : 0, grounded: P.state !== 'fall', vy: -3, sit: sh.mode === 'title' || sh.mode === 'lose' ? 1 : 0, happy: win ? 1 : P.carry >= 0 ? 0.6 : 0.2, pant: P.stamina < 30 || !play, lookX: P.state === 'dig' ? 0.25 : 0 });
  if (G.darkT > 0) { G.darkT -= dt; if (G.darkT <= 0 && play) { pick(T('lampOn')); if (audio.on) audio.tone(880, 0.12, 'sine', 0.1); } }
  const lamp = G.darkT > 0 ? (G.darkT < 1.2 && Math.sin(G.t * 40) > 0.2 ? 0.6 : 0.03) : 1, deep = sm(0.5, 9, P.fy); if (dog.light) { dog.light.intensity = deep * 13 * lamp; dog.light.distance = 9; } lampGlow.intensity = deep * 3.4 * lamp; lampGlow.position.set(wx(P.fx), wy(P.fy), 1.6);
  LU.uLamp.value.set(wx(P.fx), wy(P.fy), lamp, 5.4); if (dog.flame) dog.flame.visible = lamp > 0.5;
  jarG.forEach((g, k) => { const i = jarAt[k], on = i >= 0; g.visible = on; LU.uLan.value[k].set(on ? wx(i % W) : 0, on ? wy((i / W) | 0) : 99, on ? 1 : 0); if (!on) return;
    g.position.set(wx(i % W) + 0.22, wy((i / W) | 0) + 0.14 + Math.sin(G.t * 1.3 + k) * 0.012, -0.2); g.rotation.z = Math.sin(G.t * 1.3 + k) * 0.06; g.userData.bugs.forEach((b, q) => b.position.set(Math.sin(G.t * (2.1 + q) + k) * 0.055, Math.sin(G.t * (3.3 + q * 0.7) + q) * 0.06, Math.cos(G.t * (2.6 + q) + k) * 0.055)); });
  { const lit = jarG.filter((g) => g.visible).sort((a, b) => Math.hypot(a.position.x - wx(P.fx), a.position.y - wy(P.fy)) - Math.hypot(b.position.x - wx(P.fx), b.position.y - wy(P.fy))); jarL.forEach((l, k) => { const g = lit[k]; l.intensity = g ? 5 + Math.sin(G.t * 3 + k) * 0.6 : 0; if (g) l.position.copy(g.position); }); }
  // shadows: above ground only the sun's; below, the sun's and the lamp's take turns (each map and its matrix stay a pair, so nothing swims)
  { const under = deep > 0.02, odd = (shadowN = (shadowN + 1) & 1) === 1; sun.shadow.autoUpdate = !under || !odd; if (dog.light && dog.light.castShadow) dog.light.shadow.autoUpdate = under && odd; }
  if (play && P.cy > 11) hint(sh.isTouch ? 'h_jar_t' : 'h_jar', false);
  plates.forEach((m, k) => { const on = grid[SOCK[k]] === BOULDER; m.material.emissive.setHex(on ? 0x40ff60 : 0xffb020); m.material.emissiveIntensity = on ? 1.6 : 0.9 + 0.5 * Math.sin(G.t * 3 + k); });
  // ---- heaps, puddles, drips, the lamp's glint on water
  if (heapDirty) { heapDirty = false; let n = 0; for (const i of heapOn) { if (n >= 70) break; const y = (i / W) | 0, k = Math.sqrt(heap[i]), c = TINT[y < 11 ? 1 : y < 23 ? 2 : 6], b = y < 23 ? 0.7 : 1.2; heapMesh.setMatrixAt(n, M4.makeScale(0.5 + 0.5 * k, k, 1).setPosition(wx(i % W) + ((i * 7) % 5 - 2) * 0.05, wy(y) - 0.5, -0.28)); heapMesh.setColorAt(n, lumpCol.setRGB(c[0] * b, c[1] * b, c[2] * b)); n++; } heapMesh.count = n; heapMesh.instanceMatrix.needsUpdate = true; if (heapMesh.instanceColor) heapMesh.instanceColor.needsUpdate = true; }
  G.wetScan -= dt; if (G.wetScan <= 0) { G.wetScan = 0.4; puddles.length = 0; dripSrc.length = 0;
    for (let y = 1; y < D - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (grid[i] !== AIR || water[i] > 0.05) continue; const up = grid[i - W] === WET; if (up) dripSrc.push(i); if (grid[i + W] !== AIR && (up || damp[i] || grid[i - 1] === WET || grid[i + 1] === WET)) puddles.push(i); }
    let n = 0; for (const i of puddles) if (n < 40) { const k = 0.7 + ((i * 13) % 7) * 0.05; puddleMesh.setMatrixAt(n++, M4.makeScale(k, 1, 1).setPosition(wx(i % W) + ((i * 5) % 3 - 1) * 0.06, wy((i / W) | 0) - 0.492, 0.02)); } puddleMesh.count = n; puddleMesh.instanceMatrix.needsUpdate = true; }
  for (const i of dripSrc) if (Math.random() < dt * 1.3 && drips.length < 20 && Math.abs(((i / W) | 0) - P.fy) < 9) drips.push({ x: wx(i % W) + (Math.random() - 0.5) * 0.6, y: wy((i / W) | 0) + 0.5, v: 0, z: (Math.random() - 0.5) * 0.9 });
  { let n = 0; for (let k = drips.length - 1; k >= 0; k--) { const d = drips[k]; d.v += 16 * dt; d.y -= d.v * dt; const cx = Math.round(d.x + HOME), cy = Math.floor(-d.y); if (get(cx, cy) !== AIR || water[cy * W + cx] > 0.3) { drips.splice(k, 1); for (let q = 0; q < 3; q++) pGlow.spawn(d.x, d.y + 0.06, d.z, (Math.random() - 0.5) * 1.2, 0.8 + Math.random(), 0, 0.3, 0.05, 0.01, 0.5, 1.1, 2, 0.7, 6, 0.5); if (audio.on && Math.hypot(cx - P.cx, cy - P.cy) < 5) audio.tone(1500 + Math.random() * 700, 0.04, 'sine', 0.035, 1.5); continue; }
      dripMesh.setMatrixAt(n++, M4.makeTranslation(d.x, d.y, d.z)); } dripMesh.count = n; dripMesh.instanceMatrix.needsUpdate = true; }
  { let gy = 0, gx = 0, bd = 9; if (under && lamp > 0.5) for (let dy = 0; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = P.cx + dx, y = P.cy + dy; if (x < 1 || x > W - 2 || y < 0 || y > D - 2) continue; const i = y * W + x, w = water[i]; let sy = null; if (w > 0.05 && (w < 0.98 || water[i - W] < 0.05)) sy = wy(y) - 0.5 + Math.min(1, w); else if (puddles.includes(i)) sy = wy(y) - 0.49; if (sy === null) continue; const d = Math.hypot(dx, dy * 1.5); if (d < bd) { bd = d; gy = sy; gx = clamp(wx(P.fx) + P.face * 0.3, wx(x) - 0.38, wx(x) + 0.38); } }
    const on = bd < 9 ? deep * (1 - bd / 4) : 0; glint.material.opacity += (on * 0.85 - glint.material.opacity) * Math.min(1, dt * 6); if (bd < 9) glint.position.set(gx + Math.sin(G.t * 2.3) * 0.04, gy + 0.01, 0.78); glint.scale.set(0.55 + 0.2 * Math.sin(G.t * 5.1) + 0.1 * Math.sin(G.t * 11.7), 0.11, 1); }
  // ---- the garden: butterflies, the blackbird
  for (const f of flies) { const u = f.userData, t = G.t * u.sp + u.ph; f.position.set(u.cx + Math.sin(t * 0.7) * 2.2 + Math.sin(t * 1.9) * 0.5, 0.55 + Math.sin(t * 1.3) * 0.25 + Math.sin(t * 4.1) * 0.08, u.cz + Math.cos(t * 0.5) * 1.3); f.rotation.y = Math.cos(t * 0.7) > 0 ? 1.2 : -1.2; const fl = Math.sin(G.t * 22 + u.ph) * 1.0; u.a.rotation.y = fl; u.b.rotation.y = -fl; }
  { const B = bird.userData, SP = [[-10.5, -1.5], [8.8, -2.0], [-9.2, -3.2], [11, -1.3]], sp = SP[G.birdS % 4], dir = sp[0] < 0 ? -1 : 1, near = !under && Math.abs(wx(P.fx) - sp[0]) < 3.6; G.birdT -= dt; let flap = 0;
    if (G.bird === 0) { const c = (G.t + G.birdS) % 2.8, peck = c < 0.9 ? Math.abs(Math.sin(c * 10.5)) : 0, pull = c > 1.4 && c < 2.3 ? Math.sin((c - 1.4) / 0.9 * Math.PI) : 0; bird.visible = true; bird.position.set(sp[0], c > 2.5 ? Math.sin((c - 2.5) / 0.3 * Math.PI) * 0.08 : 0, sp[1]); B.bb.rotation.x = peck * 0.85 - pull * 0.3; B.worm.scale.y = pull > 0 ? 0.3 + pull * 1.3 : 0.001; B.worm.visible = pull > 0; if (near) { G.bird = 1; G.birdT = 2.2; if (audio.on) audio.tone(2600, 0.09, 'sine', 0.05, 1.4); } }
    else if (G.bird === 1) { const u = 1 - G.birdT / 2.2; bird.position.set(sp[0] + dir * u * 9, 0.1 + u * 1.5 + u * u * 6, sp[1] - u * 8); flap = 1; B.bb.rotation.x = -0.3; B.worm.visible = false; if (G.birdT <= 0) { G.bird = 2; G.birdT = 7; bird.visible = false; G.birdS++; } }
    else if (G.bird === 2) { if (G.birdT <= 0 && !near) { G.bird = 3; G.birdT = 1.7; bird.visible = true; } }
    else { const u = Math.max(0, G.birdT / 1.7); bird.position.set(sp[0] - dir * u * 7, u * 1.5 + u * u * 5, sp[1] - u * 6); flap = 1; B.bb.rotation.x = 0.2; if (G.birdT <= 0) G.bird = 0; }
    for (const w of B.wings) { w.rotation.z = flap ? w.userData.s * Math.sin(G.t * 34) * 1.0 : w.userData.s * -1.25; w.position.y = flap ? 0.2 : 0.17; } }
  // ---- things in the cells
  { let bd = 1e9, bx = 0, by = 0; for (const it of items.values()) { if (it.kind !== 'bone') continue; const x = it.i % W, y = (it.i / W) | 0, d = Math.hypot(x - P.fx, y - P.fy); let near = it.free || d < 3.7; if (!near) for (const j of jarAt) if (j >= 0 && Math.hypot(j % W - x, ((j / W) | 0) - y) < 3.2) near = true; if (near && !it.seen) { it.seen = true; mapDirty = true; } it.m.visible = near; if (d < bd) { bd = d; bx = x - P.fx; by = y - P.fy; } }
    G.scentT -= dt; if (play && under && P.carry < 0 && bd > 3.7 && bd < 1e8 && G.scentT <= 0) { G.scentT = 0.16; hint('h_scent'); const k = 1 / bd, wv = Math.sin(G.t * 2.3) * 0.5, dx = (bx * k) - (by * k) * wv * 0.4, dy = -(by * k) - (bx * k) * wv * 0.4;
      pGlow.spawn(wx(P.fx) + dx * 0.7 + P.face * 0.25, wy(P.fy) - 0.1 + dy * 0.7, 0.85, dx * 1.5, dy * 1.5, 0, 1.25, 0.07, 0.3, 0.55, 0.8, 0.3, 0.3, 0, 0.6); } }
  for (const it of items.values()) { if (it.kind === 'chest') { it.m.position.y = wy((it.i / W) | 0) - 0.2; continue; } if (it.free) { it.m.position.y = wy((it.i / W) | 0) - 0.2 + Math.abs(Math.sin(G.t * 2.4 + it.i)) * 0.1; it.m.rotation.y = Math.sin(G.t * 1.5 + it.i) * 0.5; } else if (it.kind === 'bone' && it.m.visible && Math.random() < dt * 7) pGlow.spawn(wx(it.i % W) + (Math.random() - 0.5) * 0.9, wy((it.i / W) | 0) + (Math.random() - 0.5) * 0.9, 0.95, 0, 0.2, 0, 0.9, 0.02, 0.16, 3, 2.6, 1.4, 0.9, 0, 0); }
  stepMoles(dt, play); stepEarth(dt, play); stepWater(dt, play); stepChunks(dt);
  // ---- Staś, the end, camera, light
  { const u = stas.userData, wave = win || (!under && P.carry >= 0) || (play && !under && G.t % 9 < 1.5); u.arms.forEach((a, i) => { const s = i ? 1 : -1, t = wave ? s * (2.5 + Math.sin(G.t * 9 + i) * 0.35) : s * 0.18; a.rotation.z += (t - a.rotation.z) * Math.min(1, dt * 7); });
    u.eyes.scale.y = G.t % 3.7 < 0.12 ? 0.12 : 1; u.head.rotation.x = under ? 0.45 : 0.1; stas.position.y = win ? Math.abs(Math.sin(G.endT * 6)) * 0.14 : 0; const work = play && under && G.dug > 3, k0 = G.stasK; G.stasT += dt;
    if (work) { if (G.stasT > 0) { G.stasK = clamp(G.stasK + G.stasDir * dt * 0.24, 0, 1); if (G.stasK === 0 || G.stasK === 1) { G.stasT = -1.6; G.stasDir = -G.stasDir; if (G.stasK === 1) for (let i = 0; i < 12; i++) dirt(mound.position.x + 0.5, 0.5, 1, SOIL, 1.5); } } } else { G.stasK = Math.max(0, G.stasK - dt * 0.3); G.stasDir = 1; }
    const mv = G.stasK - k0, face = mv < 0 ? 1 : mv > 0 ? -1 : G.stasK > 0.5 ? -1 : 1, x = 2.2 - G.stasK * 2.5; stas.position.x = x; stas.position.y += mv ? Math.abs(Math.sin(G.t * 9)) * 0.035 : 0;
    const ry = mv ? face * Math.PI / 2 : G.stasK > 0.5 ? -1.2 : under ? 0.2 : -0.6; stas.rotation.y += (ry - stas.rotation.y) * Math.min(1, dt * (mv ? 7 : 3)); u.arms.forEach((a) => { a.rotation.x += ((mv || G.stasK > 0.02 ? -0.95 : 0) - a.rotation.x) * Math.min(1, dt * 7); });
    barrow.position.set(x + face * 1.2, 0, -1.4); barrow.rotation.y = face > 0 ? 0 : Math.PI; const tip = G.stasK === 1 && G.stasT < 0 ? Math.sin(Math.min(1, (G.stasT + 1.6) / 1.2) * Math.PI) : 0; barrow.rotation.z = (face > 0 ? -1 : 1) * tip * 0.5; barrow.userData.load.visible = work && G.stasDir > 0 && tip < 0.5 && G.stasK < 1; }
  if (win) { dino.forEach((m, k) => { const u = (G.endT - 0.6 - k * 0.8) / 0.75; m.visible = u > 0; if (u <= 0) return; const f = Math.max(0, 1 - u * 1.6); m.position.y = f > 0 ? 7 * f * f : u < 1 ? 0.22 * Math.sin((u - 0.625) / 0.375 * Math.PI) : 0; m.rotation.z = f * 0.5 * (k % 2 ? 1 : -1);
      if (f <= 0 && !m.userData.landed) { m.userData.landed = true; G.shake = 0.3; buzz(40); for (let i = 0; i < 26; i++) pDirt.spawn(-5.4 + (k - 1.5) * 1.3 + (Math.random() - 0.5) * 1.6, 0.15, -2.3, (Math.random() - 0.5) * 3, Math.random() * 2.5, Math.random(), 0.8, 0.22, 0.05, 0.5, 0.42, 0.25, 1, 5, 0.5); for (let i = 0; i < 16; i++) pGlow.spawn(-5.4 + (k - 1.5) * 1.3 + (Math.random() - 0.5) * 1.6, 0.4 + Math.random() * 2, -2.2, (Math.random() - 0.5) * 2, Math.random() * 2, 0, 1, 0.22, 0.02, 4, 3, 1, 1, 2, 1); if (audio.on) { audio.land(); audio.chime(k + 1); } } });
    const r = G.endT - 4.3; if (r > 0) { if (!G.roar) { G.roar = true; G.shake = 0.5; buzz([60, 40, 120]); if (audio.on) { audio.burst(90, 1.5, 1.1, 0.6, 'lowpass', 0, 0.6); audio.burst(180, 2, 0.9, 0.35, 'bandpass', 0.05, 0.5); } } const k = Math.exp(-r * 2.2) * Math.sin(r * 16); dinoG.scale.set(1 + k * 0.05, 1 - k * 0.05, 1); dinoG.rotation.z = k * 0.03; } }
  if (win || sh.mode === 'lose') { G.endT += dt; if (win && Math.random() < dt * 30) pGlow.spawn(-5.2 + (Math.random() - 0.5) * 5, 0.2 + Math.random() * 3, -2.4, (Math.random() - 0.5), 1 + Math.random(), 0, 1.2, 0.2, 0.02, 4, 3 * Math.random() + 1, 1, 1, 1, 1); if (G.endT > (win ? 7.2 : 2.2) && $('end').classList.contains('hidden')) finish(win); }
  pDirt.update(dt); pGlow.update(dt); hud();
  const wide = Math.min(1, camera.aspect / 1.5), dist = 13.5 / wide, half = Math.tan(camera.fov * Math.PI / 360) * dist * camera.aspect, lim = Math.max(0, W / 2 + 1.5 - half);
  if (sh.mode === 'title') { tmpV.set(-1.5, 2.6, 15.5 / wide); look.lerp(new THREE.Vector3(-1.5, 0.4, 0), Math.min(1, dt * 3)); }
  else if (win) { tmpV.set(-2.2, 2.0, 11 / wide); look.lerp(new THREE.Vector3(-2.4, 0.9, 0), Math.min(1, dt * 3)); }
  else { const cx2 = clamp(wx(P.fx), -lim, lim), cy2 = wy(P.fy) + (under ? 0.4 : 1.7); tmpV.set(cx2, cy2 + 0.6, dist); look.lerp(new THREE.Vector3(cx2, cy2 - 0.1, 0), Math.min(1, dt * 6)); }
  camera.position.lerp(tmpV, Math.min(1, dt * 5)); G.shake = Math.max(0, (G.shake || 0) - dt); if (G.shake > 0) { camera.position.x += (Math.random() - 0.5) * G.shake * 0.5; camera.position.y += (Math.random() - 0.5) * G.shake * 0.5; } camera.lookAt(look);
  const dk = sm(1, 12, -camera.position.y); const dk2 = sm(12, 30, -camera.position.y); sun.intensity = lerp(2.6, 1.5, dk) * lerp(1, 0.55, dk2); hemi.intensity = lerp(0.55, 0.3, dk) * lerp(1, 0.6, dk2); scene.environmentIntensity = lerp(0.5, 0.2, dk2);
  sun.target.position.set(camera.position.x, Math.min(0, camera.position.y), 0); sun.position.copy(sun.target.position).addScaledVector(SUN, 40); sun.target.updateMatrixWorld();
  if (audio.on) audio.update(dt, { tunnel: sm(0, 6, P.fy) * 0.8, night: 0, win, lost: sh.mode === 'lose', dFall: 1e4, dRiver: 1e4, dSock: 1e4, dFire: 1e4, onBridge: false, moving: speed > 0, stepRate: P.state === 'move' ? 5 : 0, sparse: under, vol: 1 });
}

// ------------------------------------------------------------------ boot
async function boot() {
  await new Promise((r) => setTimeout(r, 30)); tex = createTextures(); RU = makeUniforms(); generate();
  scene.fog = new THREE.FogExp2(0xa9c6e6, 0.003); fogUniforms.uFogColor.value.copy(scene.fog.color); fogUniforms.uFogDensity.value = 0.003;
  daySky(renderer, scene, new THREE.Vector3(0.3, 0.5, -0.6).normalize(), { gain: 0.4, size: 450, turbidity: 2.6, rayleigh: 2.2 }); scene.environmentIntensity = 0.5;
  sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 120; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xcfe2ff, 0x6a5a3a, 0.55); scene.add(hemi); lampGlow = new THREE.PointLight(0xffb060, 0, 7, 1.6); scene.add(lampGlow);
  buildBlocks(); buildGarden();
  dog = buildDog(tex, { lantern: true }); dh = new THREE.Group(); dh.add(dog.root); scene.add(dh); if (HQ) addFur(dog.root, DOG_FUR);
  dog.root.traverse((o) => { const m = o.material; if (m && m.color && !m.isMeshBasicMaterial && !dogMats.some((q) => q.m === m)) dogMats.push({ m, c: m.color.clone() }); });
  buildItems(); buildExtras(); showGarden();
  if (dog.light && !sh.isTouch) { const l = dog.light; l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.camera.near = 0.06; l.shadow.camera.far = 9; l.shadow.bias = -0.006; l.shadow.normalBias = 0.04; }
  MOLE_HOME.forEach(([x, y], k) => { const g = buildMole(k); scene.add(g); moles.push({ g, hx: x, hy: y, kind: k }); });
  pDirt = new Particles(900, false); pGlow = new Particles(600, true); scene.add(pDirt.mesh, pGlow.mesh);
  reset(); sh.mode = 'title'; $('nAlert').querySelector('i').textContent = '⚡'; $('flash').style.background = 'radial-gradient(ellipse at center, rgba(200,30,20,0) 40%, rgba(200,30,20,.55))';
  step(0.016); renderer.compile(scene, camera); sh.draw();
  window.__dig = { jarAt, heap, startHelp, SOCK, GATE, DOOR, CHEST, PIPES, CABLES, noMole, GARDEN, mx, arrive, G, P, sh, grid, get, moles, items, fallers, step, bark, setCell, water, props, plank, burst, allItems, CAVES, WETS, FINDS, dino, W, D, BONES, BIS, camera, renderer,
    sim: (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); sh.draw(); return { mode: sh.mode, cx: P.cx, cy: P.cy, st: +P.stamina.toFixed(0), bones: G.bones, bis: G.bis, carry: P.carry }; },
    press: (keys, secs, dt = 1 / 60) => { for (const k of keys) sh.keys[k] = true; for (let t = 0; t < secs; t += dt) step(dt); for (const k of keys) sh.keys[k] = false; sh.draw(); return { cx: P.cx, cy: P.cy, state: P.state }; } };
  sh.run(step);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Błąd: ' + e.message; });

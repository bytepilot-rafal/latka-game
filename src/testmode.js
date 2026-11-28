// Test mode, for trying the levels out: with it on, losing the last life does not end the game – the ride just goes on
// with no lives left. Switch it on or off by typing the word "test" on the keyboard (any screen), or by tapping the
// title five times quickly on a phone. The choice is remembered on this device, and a small TEST badge shows while it is on.
export const TEST = { on: false };
const KEY = 'latka-test';
try { TEST.on = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked */ }

const badge = document.createElement('div');
badge.textContent = 'TEST';
badge.style.cssText = 'position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));z-index:40;padding:4px 9px;border-radius:6px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.14em;color:#1a1408;background:#ffc93c;box-shadow:0 1px 6px rgba(0,0,0,.5);pointer-events:none;transition:opacity .25s';
const show = () => { badge.style.opacity = TEST.on ? 1 : 0; };
const add = () => { if (document.body && !badge.parentNode) document.body.appendChild(badge); show(); };
if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);

export function setTest(on) {
  TEST.on = !!on; try { localStorage.setItem(KEY, TEST.on ? '1' : '0'); } catch (e) { /* storage blocked */ }
  add(); badge.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 350, easing: 'ease-out' });
}
// called by a level when the lives have run out: true means "carry on" (and the count stays at nought)
export function spared(G) { if (!TEST.on) return false; G.lives = 0; return true; }

let typed = '';
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return;
  typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'test') { typed = ''; setTest(!TEST.on); }
});
let taps = 0, tapT = 0;
document.addEventListener('pointerdown', (e) => {
  if (!e.target || !e.target.closest || !e.target.closest('#title h1')) return;
  const now = performance.now(); taps = now - tapT < 600 ? taps + 1 : 1; tapT = now; if (taps >= 5) { taps = 0; setTest(!TEST.on); }
});

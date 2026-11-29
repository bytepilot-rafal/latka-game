// Steering by tilting the phone, for the levels that ask for it (the sledge and the mine cart).
// askTilt() has to be called from a tap (iOS only hands out the motion sensors after asking the player, and only then);
// once the first real reading arrives TILT.on turns true and the body gets the class "tilt", which hides the joystick.
// If the phone has no sensor, or the player says no, nothing changes and the on-screen joystick stays.
// TILT.x: -1 (left side down) … 1 (right side down), like turning a steering wheel; full lock at about 24 degrees.
// TILT.y: -1 (top edge towards the player) … 1 (top edge away), measured from how the phone was held when
// calibrate() was last called. Works whichever way round the phone is held, upright or on its side.
export const TILT = { on: false, x: 0, y: 0 };
const D = Math.PI / 180, dead = (v, d) => (Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d));
let asked = false, p0 = null, fx = 0, fy = 0, last = 0;
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta * D, g = e.gamma * D, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), uz = Math.cos(b) * Math.cos(g);      // which way is up, in the phone's own axes
  const a = ((screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : +window.orientation || 0)) * D;
  const sr = ux * Math.cos(a) - uy * Math.sin(a), su = ux * Math.sin(a) + uy * Math.cos(a);      // the same, across and up the screen as it is shown now
  const roll = Math.asin(Math.max(-1, Math.min(1, -sr))) / D, pitch = Math.atan2(uz, su) / D;      // pitch: 0 held upright, 90 lying flat
  if (p0 === null) p0 = pitch; let dp = pitch - p0; if (dp > 180) dp -= 360; if (dp < -180) dp += 360;
  const now = performance.now(), k = last ? Math.min(1, (now - last) / 70) : 1; last = now;      // a light smoothing: shaky hands, noisy sensors
  fx += (roll - fx) * k; fy += (dp - fy) * k;
  TILT.x = dead(Math.max(-1, Math.min(1, fx / 24)), 0.07); TILT.y = dead(Math.max(-1, Math.min(1, fy / 22)), 0.22);
  if (!TILT.on) { TILT.on = true; document.body.classList.add('tilt'); }
}
export function calibrate() { p0 = null; fy = 0; }
export function askTilt() {
  calibrate(); if (asked || typeof window.DeviceOrientationEvent === 'undefined') return; asked = true;
  const go = () => window.addEventListener('deviceorientation', onTilt);
  const E = window.DeviceOrientationEvent;
  if (typeof E.requestPermission === 'function') E.requestPermission().then((r) => { if (r === 'granted') go(); else asked = false; }).catch(() => { asked = false; });
  else go();
}

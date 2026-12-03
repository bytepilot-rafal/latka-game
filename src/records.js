// The best result on each level, kept in the browser and shown on the level buttons of the title screen.
// A result is better when it has more stars, or the same stars and a better score (a shorter time, more points).
const KEY = 'latka-records';
export function record(level, stars, score, label, medals) {      // medals (level 8): the most ever earned in one go is kept, whatever the rest of that go was like
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}'), old = all[level], m = Math.max(medals || 0, (old && old.m) || 0);
    if (old && (old.s > stars || (old.s === stars && old.v >= score))) { if (m > (old.m || 0)) { old.m = m; localStorage.setItem(KEY, JSON.stringify(all)); if (window.showRecords) window.showRecords(); } return false; }
    all[level] = { s: stars, v: score, l: String(label) }; if (m) all[level].m = m; localStorage.setItem(KEY, JSON.stringify(all));
    if (window.showRecords) window.showRecords();
    return true;
  } catch (e) { return false; /* storage blocked */ }
}
export const starCount = (s) => (String(s).match(/★/g) || []).length;

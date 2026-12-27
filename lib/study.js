// Shared rules for the experiment. The group comes from the visitor's random id, so the page can't pick one.
export const TARGET = 800, FEES = 48, LAST_DAY = Date.parse('2027-03-31T18:30Z'); // midnight in India
export const validId = id => /^[0-9a-f]{16}$/.test(id || '');
export const groupOf = id => parseInt(id[0], 16) % 2 ? 'upfront' : 'late';
const int = (v, a, b) => { const n = Number(v); return Number.isInteger(n) && n >= a && n <= b ? n : null };

// s2 and f2 hold visits to the current version. s and f were the first version (₹52 charges) and are not counted.
// A finished visit is stored as a file name: f2/<group>/<id>/<placed>_<basket>_<fee guess>_<clear>_<again>_<seconds>
export function finishPath(b) {
  if (!validId(b.id) || typeof b.placed !== 'boolean') return null;
  const basket = int(b.basket, 99, 4000), secs = int(b.secs, 0, 7200); if (basket === null || secs === null) return null;
  const opt = (v, a, z) => v === null || v === undefined ? 'x' : int(v, a, z);
  const g = opt(b.guess, 0, 999), c = opt(b.clear, 1, 5), a = opt(b.again, 1, 5); if (g === null || c === null || a === null) return null;
  return `f2/${groupOf(b.id)}/${b.id}/${b.placed ? 1 : 0}_${basket}_${g}_${c}_${a}_${secs}`;
}
const parse = p => { const [, group, id, r] = p.split('/'), [placed, , guess, clear, again] = r.split('_'); const n = v => v === 'x' ? null : +v; return { group, id, placed: +placed, guess: n(guess), clear: n(clear), again: n(again) } };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

export function summarise(starts, finishes, now = Date.now()) {
  const s = { late: new Set(), upfront: new Set() }, seen = new Map();
  for (const p of starts) { const [, g, id] = p.split('/'); s[g]?.add(id) }
  for (const p of finishes) { const r = parse(p), old = seen.get(r.id); if (!old || (old.clear === null && r.clear !== null)) seen.set(r.id, r) }
  const f = [...seen.values()], n = { late: s.late.size, upfront: s.upfront.size }, all = n.late + n.upfront;
  const z = all ? Math.abs(n.late - n.upfront) / Math.sqrt(all) : 0;
  const out = { target: TARGET, started: n, finished: f.length, splitOk: z < 3.29, done: f.length >= TARGET || (now >= LAST_DAY && f.length > 0) };
  if (out.done) for (const g of ['late', 'upfront']) { // results stay hidden until the target is met or the test closes
    const r = f.filter(x => x.group === g), guess = r.filter(x => x.guess !== null);
    (out.results ||= {})[g] = { n: n[g], placed: n[g] ? r.filter(x => x.placed).length / n[g] : null, feeMiss: mean(guess.map(x => Math.abs(x.guess - FEES))), clear: mean(r.filter(x => x.clear).map(x => x.clear)), again: mean(r.filter(x => x.again).map(x => x.again)) };
  }
  return out;
}

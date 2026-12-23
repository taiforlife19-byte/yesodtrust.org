/* Plays every song to the ear with recordings of a real grand piano, then plays wrong notes on purpose.
   node tests/ear.test.js <folder of piano samples as 48 kHz mono .f32, named by MIDI number> */
const fs = require('fs'), path = require('path');
const { songs } = require('../songs.js'), Ear = require('../ear.js');
const dir = process.argv[2], RATE = 48000, only = process.argv[3] && process.argv[3].split(',');
if (!dir) { console.log('Give the folder of .f32 samples'); process.exit(1); }
const S = {}; for (const f of fs.readdirSync(dir)) if (f.endsWith('.f32')) { const b = fs.readFileSync(path.join(dir, f)); S[parseInt(f)] = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const detune = +(process.env.CENTS || 12), NOISE = +(process.env.NOISE || .0008);
class Room {                                   // renders a performance piece by piece
  constructor() { this.v = []; this.n = 0; this.buf = new Float32Array(16384); this.hp = 0; this.px = 0; }
  strike(p, at, stop, gain = .7 + rnd() * .5) {
    const k = Object.keys(S).map(Number).sort((a, b) => Math.abs(a - p) - Math.abs(b - p))[0];
    this.v.push({ s: S[k], r: 2 ** ((p - k + detune / 100) / 12), at: at * RATE | 0, stop: stop * RATE | 0, gain });
  }
  step(len) {
    this.buf.copyWithin(0, len);
    for (let i = 0; i < len; i++, this.n++) {
      let x = (rnd() - .5) * NOISE * 2;
      for (const v of this.v) { const k = (this.n - v.at) * v.r | 0; if (k >= 0 && k < v.s.length) x += v.s[k] * v.gain * (this.n > v.stop ? Math.exp(-(this.n - v.stop) / 6000) : 1); }
      this.hp = .985 * (this.hp + x - this.px); this.px = x;      // small microphones lose the bass
      this.buf[16384 - len + i] = this.hp * .5;
    }
    this.v = this.v.filter(v => this.n < v.stop + 40000);
    return this.n / RATE;
  }
}
const stepsOf = (s, hand) => { const m = new Map(); for (const n of s.notes) if (hand === 'B' || n.h === hand) m.has(n.t) ? m.get(n.t).push(n.p) : m.set(n.t, [n.p]); return [...m].sort((a, b) => a[0] - b[0]).map(x => x[1]); };
const tot = {};
function play(steps, change) {               // change(step) => what the player really presses, null to skip
  const room = new Room(), ear = new Ear(RATE); let now = 0, ok = 0, tried = 0, wrongs = 0;
  for (let i = 0; i < 20; i++) ear.listen(room.buf, now = room.step(1440), []);
  let ringing = [];
  for (const want of steps) {
    const press = change ? change(want) : want; if (!press) continue;
    tried++; const t0 = now, got = new Set(); let done = false, wrong = false;
    press.forEach(p => room.strike(p, t0 + rnd() * .02, t0 + .55));
    while (now < t0 + (change ? .8 : .5)) {
      now = room.step(1440);
      const r = ear.listen(room.buf, now, done ? [] : want.filter(p => !got.has(p)), done ? [...want, ...ringing] : [...got, ...ringing], got.size > 0 && !done);
      r.hits.forEach(p => got.add(p));
      if (r.wrong !== null) { wrong = true; if (process.env.V && !change) console.log('  wrong', want, 'heard', r.wrong); }
      if (got.size === want.length) done = true;
    }
    if (done) ok++; else if (process.env.V && !change) console.log('  missed', want, [...got]);
    if (process.env.V && change && done) console.log('  fooled', want, press);
    if (wrong) wrongs++;
    ringing = press;
  }
  return { ok, tried, wrongs };
}
const pct = r => `${(100 * r.ok / r.tried).toFixed(1)}%`;
const add = (k, r) => { const t = tot[k] ??= { ok: 0, tried: 0, wrongs: 0 }; for (const x in t) t[x] += r[x]; };
const QUICK = !!process.env.QUICK;           // only right notes, for trying other rooms
for (const s of songs) {
  if (only && !only.includes(s.id)) continue;
  const line = [s.id.padEnd(16)];
  for (const h of ['R', 'B']) { const r = play(stepsOf(s, h).slice(0, 40)); add('right ' + h, r); line.push(`${h} ${pct(r)} heard, ${r.wrongs} false alarms`); }
  if (QUICK) { console.log(line.join(' | ')); continue; }
  const steps = stepsOf(s, 'R').filter(x => x.length === 1).slice(0, 16);
  for (const d of [1, -1, 2, 12, -12, 7]) { const r = play(steps, w => [w[0] + d]); add(`off by ${d}`, r); if (r.ok) line.push(`off by ${d}: fooled ${r.ok}/${r.tried}`); }
  const chords = stepsOf(s, 'B').filter(x => x.length > 1).slice(0, 16);
  if (chords.length) { const r = play(chords, w => w.slice(0, -1)); add('chord missing top', r); const r2 = play(chords, w => [w[0] + 1, ...w.slice(1)]); add('chord bass +1', r2); const r3 = play(chords, w => [...w.slice(0, -1), w.at(-1) + 1]); add('chord top +1', r3); line.push(`chord fooled ${r.ok}/${r2.ok}/${r3.ok} of ${r.tried}`); }
  console.log(line.join(' | '));
}
console.log('TOTALS ' + JSON.stringify(tot)); if (!process.env.QUIET) console.log('\nTotals (accepted / played, flagged wrong)'); if (!process.env.QUIET) for (const k in tot) console.log(k.padEnd(20), pct(tot[k]).padStart(7), `${tot[k].ok}/${tot[k].tried}`, 'flagged', tot[k].wrongs);

// node tests/songs.test.js  — every bar must add up, and both hands must be the same length.
const { raw, songs } = require('../songs.js');
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const barLens = v => { let d = 1; return v.split('|').map(b => b.trim().split(/\s+/).reduce((s, x) => { const l = x.split(':')[1]; if (l) d = l.includes('/') ? l.split('/')[0] / l.split('/')[1] : +l; return s + d; }, 0)); };
for (const s of raw) {
  const vs = [...[].concat(s.rh), ...[].concat(s.lh)].map(barLens), n = vs[0].length;
  vs.forEach((v, k) => {
    if (v.length !== n) fail(`${s.id} voice ${k}: ${v.length} bars, expected ${n}`);
    v.forEach((l, i) => {
      if (Math.abs(l - (vs[0][i] ?? l)) > 1e-6) fail(`${s.id} bar ${i} voice ${k}: ${l} vs ${vs[0][i]}`);
      if (i > 0 && i < n - 1 && Math.abs(l - s.beats) > 1e-6) fail(`${s.id} bar ${i} voice ${k}: ${l} beats, expected ${s.beats}`);
      if (l > s.beats + 1e-6) fail(`${s.id} bar ${i} voice ${k} too long`);
    });
  });
}
for (const s of songs) for (const n of s.notes) if (n.p < 21 || n.p > 108 || !(n.d > 0)) fail(`${s.id} bad note ${JSON.stringify(n)}`);
console.log(`${songs.length} songs, ${songs.reduce((a, s) => a + s.notes.length, 0)} notes, ${bad} problems`);
process.exit(bad ? 1 : 0);

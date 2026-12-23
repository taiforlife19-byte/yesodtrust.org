/* The ear: checks microphone sound against the notes a song expects next.
   Knowing the expected notes lets it confirm chords too: it looks for each note's own overtones
   and for a fresh key strike, then rules out octave and neighbour mix-ups. */
class Ear {
  constructor(rate) {
    this.rate = rate;
    this.big = Ear.plan(16384); this.small = Ear.plan(8192);
    this.tune = 0;            // how far this piano sits from A440, in cents
    this.reset();
  }
  reset() { this.hist = []; this.struck = {}; this.cand = {}; this.sure = {}; this.quiet = .0008; }

  static plan(n) {                            // a real-input FFT done as a complex one of half the size
    const m = n / 2, win = new Float32Array(n), rev = new Uint32Array(m), bits = Math.log2(m);
    const cos = new Float32Array(m), sin = new Float32Array(m), uc = new Float32Array(m), us = new Float32Array(m);
    for (let i = 0; i < n; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / n);
    for (let i = 0; i < m; i++) {
      let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << (bits - 1 - b);
      rev[i] = r; uc[i] = Math.cos(2 * Math.PI * i / n); us[i] = Math.sin(2 * Math.PI * i / n);
    }
    for (let h = 1; h < m; h *= 2) for (let j = 0; j < h; j++) { cos[h + j] = Math.cos(Math.PI * j / h); sin[h + j] = Math.sin(Math.PI * j / h); }
    return { n, m, win, cos, sin, uc, us, rev, re: new Float32Array(m), im: new Float32Array(m), mag: new Float32Array(m) };
  }
  static spectrum(p, x) {
    const { n, m, win, cos, sin, uc, us, rev, re, im, mag } = p, off = x.length - n;
    for (let i = 0; i < m; i++) { const r = rev[i], k = 2 * i; re[r] = x[off + k] * win[k]; im[r] = x[off + k + 1] * win[k + 1]; }
    for (let h = 1; h < m; h *= 2) for (let i = 0; i < m; i += 2 * h) for (let j = 0; j < h; j++) {
      const c = cos[h + j], w = sin[h + j], a = i + j, b = a + h;
      const tr = re[b] * c + im[b] * w, ti = im[b] * c - re[b] * w;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
    }
    mag[0] = 0;
    for (let k = 1; k < m; k++) {
      const j = m - k, ar = (re[k] + re[j]) / 2, ai = (im[k] - im[j]) / 2, br = (im[k] + im[j]) / 2, bi = (re[j] - re[k]) / 2;
      const r = ar + br * uc[k] + bi * us[k], i = ai + bi * uc[k] - br * us[k];
      mag[k] = Math.sqrt(r * r + i * i) * 4 / n;
    }
  }

  /* Height of a genuine spectral peak at f, or 0 if the nearest peak belongs to some other note. */
  peak(f, plan) {
    const df = this.rate / plan.n, m = plan.mag, tol = Math.max(f * .023, df * .55);
    const lo = Math.max(1, Math.floor((f - tol) / df)), hi = Math.min(m.length - 2, Math.ceil((f + tol) / df));
    let best = 0;
    for (let k = lo; k <= hi; k++) if (m[k] > best && m[k] >= m[k - 1] && m[k] >= m[k + 1]) {
      const a = m[k - 1], b = m[k], c = m[k + 1], at = (k + .5 * (a - c) / (a - 2 * b + c || 1)) * df;
      if (Math.abs(at - f) <= tol) { best = b; this.at = at; }
    }
    return best;
  }
  partials(p) {
    const f = 440 * 2 ** ((p - 69 + this.tune / 100) / 12), plan = p < 58 ? this.big : this.small, out = [];
    for (let h = 1; h <= 6; h++) out.push(this.peak(f * h * Math.sqrt(1 + .0004 * h * h), plan));
    return out;
  }

  /* x: the latest 16384 samples. want: pitches expected now. ringing: pitches that may still sound.
     begun: part of this chord is already confirmed. Returns { hits, wrong, level, top }. */
  listen(x, now, want, ringing = [], begun = false) {
    let sq = 0; for (let i = x.length - 4096; i < x.length; i++) sq += x[i] * x[i];
    const level = Math.sqrt(sq / 4096);
    this.quiet = Math.max(.0003, Math.min(level, this.quiet * 1.002));
    Ear.spectrum(this.big, x); Ear.spectrum(this.small, x);

    const P = {}, S = new Float32Array(109);
    let loud = 0, top = 0;
    for (let p = 28; p <= 103; p++) {
      const a = P[p] = this.partials(p);
      S[p] = a[0] + .8 * a[1] + .6 * a[2] + .4 * a[3] + .3 * a[4];
      loud = Math.max(loud, ...a);
    }
    const floor = Math.max(this.quiet * .12, loud * .012);
    const real = p => {                       // does this pitch have its own overtone series?
      const a = P[p], n = a.reduce((s, v) => s + (v > floor), 0);
      if (p < 48) return (a[0] > floor || a[2] > floor) && a[1] > floor && n >= 3 && (a[2] > floor || a[4] > floor);
      return a[0] > floor && (p > 84 ? n >= 1 : n >= 2) && a[0] > .06 * Math.max(a[1], a[2]);
    };
    const past = this.hist.filter(h => now - h.t < .45);
    const fresh = p => {                      // has it been struck, not just left ringing?
      const s = this.struck[p] ?? -9;
      if (now - s < .13) return false;
      let lo = Infinity;
      for (const h of past) if (h.t > s + .09) lo = Math.min(lo, h.S[p]);
      if (lo === Infinity) return now - s > 1;
      return S[p] > lo * 1.45 + floor * .5;
    };
    this.hist = past; past.push({ t: now, S });

    const awake = level > this.quiet * 2.5 && level > .0012, known = new Set([...want, ...ringing]);
    const over = [0, 12, 19, 24, 28, 31, 34, 36], told = new Set();
    for (const w of known) for (const o of over) told.add(w + o);
    const hits = [], live = {}, near = {};
    if (awake) {
      for (const p of want) {
        const anew = real(p) && fresh(p);
        if (!anew && !(begun && real(p) && now - (this.struck[p] ?? -9) < 3)) continue;   // a chord note still ringing from last time counts once the chord has begun
        // A lower key also sounds this pitch as an overtone. Overtones that nothing expected explains give it away.
        const lower = [12, 19, 24].some(k => {
          const q = p - k, b = P[q];
          if (!b || known.has(q)) return false;
          return b.filter((v, h) => h < 5 && !told.has(q + over[h]) && v > floor && v > .05 * P[p][0]).length >= 2;
        });
        // The key next door would be louder than the one we hoped for.
        const beside = [-2, -1, 1, 2].some(k => P[p + k] && !known.has(p + k) && S[p + k] > S[p] * .8 && real(p + k));
        const weak = P[p][0] < loud * (p < 48 ? .01 : p < 60 ? .04 : .07);
        if (lower || beside || weak) continue;
        near[p] = (this.sure[p] || 0) + 1;    // wait out the thump of the hammer before trusting it
        if (near[p] >= (anew ? 3 : 5)) hits.push(p);
      }
      let max = 0;
      for (let p = 36; p <= 96; p++) if (S[p] > max && real(p)) { max = S[p]; top = p; }
      for (let q = 36; q <= 96; q++) {
        if (known.has(q) || S[q] < max * .5 || !real(q) || !fresh(q)) continue;
        if (P[q][0] < loud * .25) continue;
        if ([...known].some(w => over.includes(q - w) && (hits.includes(w) || now - (this.struck[w] ?? -9) < 1.2))) continue;
        live[q] = (this.cand[q] || 0) + (told.has(q) ? .4 : 1);   // could be an overtone of the right key: wait longer
      }
    }
    for (const p of hits) {
      this.struck[p] = now;
      if (p > 52 && this.partials(p)[0]) {
        this.peak(440 * 2 ** ((p - 69 + this.tune / 100) / 12), this.small);
        const off = 1200 * Math.log2(this.at / (440 * 2 ** ((p - 69) / 12)));
        if (Math.abs(off) < 45) this.tune += (off - this.tune) * .08;
      }
    }
    this.cand = live; this.sure = near;
    let wrong = null;
    if (!hits.length) for (const q in live) if (live[q] >= 4 && (wrong === null || S[q] > S[wrong])) wrong = +q;
    if (wrong !== null) { this.struck[wrong] = now; this.cand = {}; this.sure = {}; this.hist = [{ t: now, S }]; }
    return { hits, wrong, level, top };
  }
}
if (typeof module !== 'undefined') module.exports = Ear;

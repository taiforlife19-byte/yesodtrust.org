{
const $ = id => document.getElementById(id);
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const name = p => NAMES[p % 12] + (Math.floor(p / 12) - 1), black = p => [1, 3, 6, 8, 10].includes(p % 12);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pianed-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pianed-' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
const C = { roll: '#ffd23f', R: '#2323a6', L: '#d92b2b', ink: '#15123f' };

/* ---------- sound ---------- */
const sound = {
  ctx: null, bank: {},
  wake() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
      for (let p = 30; p <= 102; p += 6) fetch(`sounds/${p}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => this.ctx.decodeAudioData(b)).then(b => this.bank[p] = b).catch(() => {});
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  play(p, secs = 1.2, gain = .8) {
    this.wake();
    const c = this.ctx, t = c.currentTime, g = c.createGain(), near = Object.keys(this.bank).sort((a, b) => Math.abs(a - p) - Math.abs(b - p))[0];
    g.connect(this.out);
    const end = t + Math.max(secs, .15);
    if (near && Math.abs(near - p) < 9) {
      const s = c.createBufferSource(); s.buffer = this.bank[near]; s.playbackRate.value = 2 ** ((p - near) / 12);
      s.connect(g); g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0, end, .12); s.start(t); s.stop(end + 1);
    } else {                                  // samples not here yet: a plain plucked tone
      g.gain.setValueAtTime(gain * .25, t); g.gain.exponentialRampToValueAtTime(.001, end + .6);
      [1, 2, 3].forEach(h => { const o = c.createOscillator(), a = c.createGain(); a.gain.value = 1 / h ** 1.6; o.frequency.value = 440 * 2 ** ((p - 69) / 12) * h; o.connect(a); a.connect(g); o.start(t); o.stop(end + .7); });
    }
    if (mic.on) mic.deaf = performance.now() + Math.min(secs, 1) * 1000 + 350;   // don't let the page hear itself
  },
  tick(hi) {
    if (mic.on) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.value = hi ? 1800 : 1300; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .05);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .06);
  }
};

/* ---------- the roll, the keys and the practice logic ---------- */
class Stage {
  constructor(canvas, on) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.on = on; this.held = new Map(); this.flash = {}; this.mode = 'idle'; this.pos = 0; this.notes = []; this.steps = []; this.bars = [];
    new ResizeObserver(() => this.size()).observe(canvas);
    canvas.addEventListener('pointerdown', e => { const p = this.keyAt(e); if (p === null) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); this.held.set(e.pointerId, p); this.press(p, true); });
    for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, e => this.held.delete(e.pointerId));
  }
  size() {
    const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5);
    this.W = r.width; this.H = r.height; this.c.width = r.width * d; this.c.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.layout();
  }
  load(song, hand, from, to) {
    Object.assign(this, { song, hand, from, to });
    const a = song.bars[from], b = song.bars[to + 1] ?? song.end;
    this.t0 = a; this.t1 = b;
    this.notes = song.notes.filter(n => n.t >= a - 1e-6 && n.t < b - 1e-6 && (hand === 'B' || n.h === hand)).map(n => ({ ...n }));
    this.bars = song.bars.filter(t => t >= a && t <= b);
    const by = new Map(); for (const n of this.notes) by.has(n.t) ? by.get(n.t).push(n) : by.set(n.t, [n]);
    this.steps = [...by].map(([t, notes]) => ({ t, notes }));
    let gaps = this.steps.slice(1).map((s, i) => s.t - this.steps[i].t).sort((x, y) => x - y);
    this.gap = gaps[gaps.length >> 2] || 1;
    this.layout(); this.start('idle');
  }
  layout() {
    if (!this.W) return;
    let lo = 60, hi = 72;
    if (this.notes.length) { lo = Math.min(...this.notes.map(n => n.p)); hi = Math.max(...this.notes.map(n => n.p)); }
    while (![0, 5].includes(lo % 12)) lo--; while (![4, 11].includes(hi % 12)) hi++;
    const least = this.W < 520 ? 14 : 21;
    const whites = () => { let n = 0; for (let p = lo; p <= hi; p++) n += !black(p); return n; };
    for (let up = true; whites() < least; up = !up) { if (up) do hi++; while (![4, 11].includes(hi % 12)); else do lo--; while (![0, 5].includes(lo % 12)); }
    this.lo = lo; this.hi = hi; this.ww = this.W / whites(); this.x = {}; let w = 0;
    for (let p = lo; p <= hi; p++) if (black(p)) this.x[p] = [w * this.ww - this.ww * .3, this.ww * .6]; else this.x[p] = [w++ * this.ww, this.ww];
    this.kh = Math.max(96, Math.min(170, this.H * .31)); this.rh = this.H - this.kh - 7;
    this.px = Math.max(this.rh / 9, Math.min(this.rh / 2.2, 44 / this.gap));
  }
  keyAt(e) {
    const r = this.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top - this.rh - 7;
    if (y < 0) return null;
    let hit = null;
    for (let p = this.lo; p <= this.hi; p++) { const [a, w] = this.x[p]; if (x >= a && x < a + w) { if (black(p)) { if (y < this.kh * .62) return p; } else hit = p; } }
    return hit;
  }
  start(mode) {
    this.mode = mode; this.i = 0; this.got = new Set(); this.flub = {}; this.tickAt = null; this.last = performance.now();
    this.notes.forEach(n => { n.hit = n.miss = n.rang = false; });
    this.pos = mode === 'time' ? this.t0 - Math.max(3, Math.min(4, this.song.beats * (this.song.beats < 2 ? 2 : 1))) : mode === 'hear' ? this.t0 - .5 : (this.steps[0]?.t ?? this.t0);
  }
  /* what the ear should check for right now */
  want() {
    if (this.mode === 'time') return [...new Set(this.notes.filter(n => !n.hit && !n.miss && Math.abs(n.t - this.pos + this.lag()) < this.tol()).map(n => n.p))];
    const s = this.steps[this.i]; return s && this.mode === 'learn' ? s.notes.map(n => n.p).filter(p => !this.got.has(p)) : [];
  }
  ringing() {
    if (this.mode === 'time') return this.notes.filter(n => n.hit && n.t > this.pos - 4).map(n => n.p);
    return [...this.got, ...this.steps.slice(Math.max(0, this.i - 4), this.i).flatMap(s => s.notes.map(n => n.p))];
  }
  rate() { return this.song.bpm / 60 * this.on.speed(); }                       // beats per second
  tol() { return Math.min(.3 * this.rate(), Math.max(.3, this.gap * .95)); }
  lag() { return mic.on ? .13 * this.rate() : 0; }                               // the ear needs a moment to be sure
  press(p, aloud) {
    if (aloud) sound.play(p);
    this.flash[p] = { at: performance.now(), ok: true };
    if (this.mode === 'learn') {
      const s = this.steps[this.i]; if (!s) return;
      if (s.notes.some(n => n.p === p)) {
        this.got.add(p);
        if (this.got.size === s.notes.length) { s.notes.forEach(n => n.hit = true); this.i++; this.got = new Set(); if (this.i === this.steps.length) return this.finish(); }
        this.on.say(this.ask());
      } else { this.flub[this.i] = 1; this.flash[p].ok = false; this.on.say(`That was ${name(p)}. ${this.ask()}`); }
    } else if (this.mode === 'time') {
      const at = this.pos - (aloud === false ? this.lag() : 0);
      const n = this.notes.filter(n => n.p === p && !n.hit && !n.miss && Math.abs(n.t - at) < this.tol()).sort((a, b) => Math.abs(a.t - at) - Math.abs(b.t - at))[0];
      if (n) { n.hit = true; const off = (at - n.t) / this.rate(); this.on.say(off < -.12 ? 'A little early' : off > .12 ? 'A little late' : 'On time'); }
      else if (this.pos >= this.t0) { this.flash[p].ok = false; this.on.say(`${name(p)} isn’t due now`); }
    }
  }
  ask() { const w = this.want().sort((a, b) => a - b).map(name); return w.length ? `Play ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w.at(-1) : w[0]}.` : ''; }
  finish() {
    const mode = this.mode; let score, bad;
    if (mode === 'time') { score = this.notes.filter(n => n.hit).length / this.notes.length; bad = this.notes.filter(n => !n.hit).map(n => n.t); }
    else { const f = Object.keys(this.flub); score = 1 - f.length / this.steps.length; bad = f.map(i => this.steps[i].t); }
    this.mode = 'idle';
    const count = {}; bad.forEach(t => { const b = this.song.bars.findLastIndex(x => x <= t + 1e-6); count[b] = (count[b] || 0) + 1; });
    this.on.done(mode, score, Object.keys(count).map(Number).sort((a, b) => count[b] - count[a]));
  }
  frame(now) {
    const dt = Math.min(.1, (now - this.last) / 1000); this.last = now;
    if (this.mode === 'learn') { const t = this.steps[this.i]?.t ?? this.t1; this.pos += calm.matches ? t - this.pos : (t - this.pos) * Math.min(1, dt * 14); }
    else if (this.mode === 'hear' || this.mode === 'time') {
      this.pos += dt * this.rate();
      if (this.mode === 'hear') { for (const n of this.notes) if (!n.rang && n.t <= this.pos) { n.rang = n.hit = true; sound.play(n.p, n.d / this.rate(), n.h === 'L' ? .55 : .8); this.flash[n.p] = { at: now, ok: true }; } }
      else {
        const beat = this.song.beats < 2 ? .5 : 1, k = Math.floor((this.pos - this.t0) / beat + 1e-6);
        if (k !== this.tickAt) { this.tickAt = k; sound.tick(this.bars.some(b => Math.abs(b - this.t0 - k * beat) < 1e-3)); if (k < 0) this.on.say(`Starting in ${-k}`); else if (k === 0) this.on.say('Go'); }
        for (const n of this.notes) if (!n.hit && n.t < this.pos - this.tol() - this.lag()) n.miss = true;
      }
      if (this.pos > Math.max(this.t1, (this.steps.at(-1)?.t ?? 0) + this.tol() + this.lag() + .05)) { if (this.mode === 'time') this.finish(); else { this.mode = 'idle'; this.on.done('hear'); } }
    }
    this.draw(now);
  }
  draw(now) {
    const { g, W, rh, kh, px, pos } = this; if (!W || !this.song) return;
    g.clearRect(0, 0, W, this.H);
    g.fillStyle = C.roll; g.fillRect(0, 0, W, rh);
    g.save(); g.beginPath(); g.rect(0, 0, W, rh); g.clip();
    g.font = '600 13px "Familjen Grotesk",system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    for (const b of this.bars) { const y = rh - (b - pos) * px; if (y < -5 || y > rh + 20 || b >= this.song.end) continue; g.fillStyle = 'rgba(21,18,63,.28)'; g.fillRect(0, y, W, 1.5); g.fillStyle = C.ink; const i = this.song.bars.indexOf(b), num = this.song.pickup ? i : i + 1; if (num) g.fillText(num, 6, y - 5); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const target = new Map();
    for (const n of this.notes) {
      const y1 = rh - (n.t - pos) * px, h = Math.max(Math.min(n.d, 8) * px - 5, 10), y0 = y1 - h; if (y1 < 0 || y0 > rh) continue;
      const [x, w] = this.x[n.p], ww = Math.max(w * (black(n.p) ? 1 : .74), 6), xx = x + (w - ww) / 2;
      g.globalAlpha = n.miss ? .28 : 1; g.fillStyle = C[n.h]; g.beginPath(); g.roundRect(xx, y0, ww, h, Math.min(ww / 2, 7)); g.fill(); g.globalAlpha = 1;
      if (ww > 15 && h > 17) { g.fillStyle = '#fff'; g.font = `600 ${ww > 24 ? 14 : 11}px "Familjen Grotesk",system-ui,sans-serif`; g.fillText(NAMES[n.p % 12], x + w / 2, y1 - 11); }
    }
    g.restore();
    const cur = this.mode === 'learn' ? this.steps[this.i]?.notes.filter(n => !this.got.has(n.p)) : this.mode === 'idle' || this.mode === 'hear' ? [] : this.notes.filter(n => !n.hit && !n.miss && n.t - pos < .12 * this.rate() && n.t - pos > -this.tol());
    cur?.forEach(n => target.set(n.p, n.h));
    g.fillStyle = C.L; g.fillRect(0, rh, W, 7);
    const top = rh + 7, down = new Set(this.held.values());
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(0, top, W, kh, [0, 0, 6, 6]); g.fill();
    const labels = [];
    for (const pass of [false, true]) for (let p = this.lo; p <= this.hi; p++) {
      if (black(p) !== pass) continue;
      const [x, w] = this.x[p], h = pass ? kh * .62 : kh, f = this.flash[p], lit = f && now - f.at < 260, on = target.get(p);
      g.fillStyle = lit ? (f.ok ? C.roll : C.L) : on ? C[on] : pass ? C.ink : '#fff';
      g.beginPath(); g.roundRect(x + (pass ? 0 : .75), top, w - (pass ? 0 : 1.5), h - (down.has(p) ? 0 : 3), [0, 0, pass ? 3 : 5, pass ? 3 : 5]); g.fill();
      if (pass && (lit || on)) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
      const label = on || lit ? NAMES[p % 12] : p % 12 === 0 ? name(p) : '';
      if (label && w > 9) labels.push(() => { g.fillStyle = lit && f.ok ? C.ink : on || lit ? '#fff' : C.ink; g.font = `600 ${Math.min(15, Math.max(9, w * .55))}px "Familjen Grotesk",system-ui,sans-serif`; g.fillText(label, x + w / 2, top + h - 16); });
    }
    labels.forEach(f => f());
  }
}

/* ---------- microphone ---------- */
const mic = {
  on: false, deaf: 0,
  async toggle() {
    if (this.on) return this.stop();
    sound.wake();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NotFoundError' };
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      return tell(e.name === 'NotFoundError' ? 'No microphone found. Plug one in, or tap the keys on screen.' : 'The microphone is blocked. Allow it for this page in your browser, then press the button again.');
    }
    const c = sound.ctx; this.src = c.createMediaStreamSource(this.stream); this.an = c.createAnalyser(); this.an.fftSize = 16384; this.src.connect(this.an);
    this.buf = new Float32Array(16384); this.ear = new Ear(c.sampleRate); this.on = true; this.was = false;
    this.stream.getAudioTracks()[0].onended = () => { this.stop(); tell('The microphone was disconnected.'); };
    this.timer = setInterval(() => this.hear(), 30); this.show();
    if (stage.mode === 'idle' && stage === big) begin('learn'); else tell('Listening. ' + stage.ask());
  },
  stop() { clearInterval(this.timer); this.stream?.getTracks().forEach(t => t.stop()); this.src?.disconnect(); this.on = false; this.show(); },
  show() {
    document.querySelectorAll('[data-mic]').forEach(b => { b.setAttribute('aria-pressed', this.on); b.textContent = this.on ? 'Listening (turn off)' : 'Turn on microphone'; });
    $('ear').hidden = !this.on;
  },
  hear() {
    if (performance.now() < this.deaf || stage.mode === 'hear') { this.was = true; return; }
    if (this.was) { this.ear.reset(); this.was = false; }
    this.an.getFloatTimeDomainData(this.buf);
    const w = stage.want(), r = this.ear.listen(this.buf, sound.ctx.currentTime, w, stage.ringing(), stage.got.size > 0);
    $('level').style.width = Math.min(100, Math.max(0, 100 + 28 * Math.log10(r.level + 1e-5))) + '%';
    if (r.top && (r.hits.length || r.wrong !== null)) $('heard').textContent = (r.hits.length ? r.hits : [r.wrong]).map(name).join(' ');
    r.hits.forEach(p => stage.press(p, false));
    if (r.wrong !== null && stage.mode !== 'idle') stage.press(r.wrong, false);
  }
};
document.querySelectorAll('[data-mic]').forEach(b => b.onclick = () => mic.toggle());

/* ---------- MIDI and computer keyboards ---------- */
const midiBtn = $('midi'); midiBtn.hidden = !navigator.requestMIDIAccess;
midiBtn.onclick = async () => {
  sound.wake();
  try {
    const m = await navigator.requestMIDIAccess(), join = () => {
      const all = [...m.inputs.values()];
      all.forEach(i => i.onmidimessage = e => { const [s, p, v] = e.data; if (s >> 4 === 9 && v) stage.press(p, null); });
      midiBtn.setAttribute('aria-pressed', !!all.length); midiBtn.textContent = all.length ? 'MIDI keyboard connected' : 'Connect MIDI keyboard';
      tell(all.length ? `Connected to ${all[0].name || 'your keyboard'}. ${stage.ask()}` : 'No MIDI keyboard found. Plug it in and switch it on; it will connect by itself.');
    };
    m.onstatechange = join; join();
  } catch { tell('This browser won’t allow MIDI keyboards here. Use the microphone or the keys on screen.'); }
};
const KEYS = 'awsedftgyhujkolp;\''; let shift = 0;
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'radio' && e.target.type !== 'range') return;
  const k = e.key.toLowerCase();
  if (k === 'z' || k === 'x') { shift += k === 'x' ? 12 : -12; return tell(`Computer keyboard now starts at ${name(base())}.`); }
  const i = KEYS.indexOf(k); if (i < 0 || k.length > 1) return;
  e.preventDefault(); stage.press(base() + i, true);
});
const base = () => { const l = stage.notes.length ? Math.min(...stage.notes.map(n => n.p)) : 60; return Math.max(24, Math.min(96, Math.floor(l / 12) * 12 + shift)); };

/* ---------- songs on the shelf ---------- */
let mine = store.get('mine', []), best = store.get('best', {});
const all = () => [...mine, ...PIANED.songs], find = id => all().find(s => s.id === id);
const LEVELS = [[0, 'Your songs'], [1, 'First songs'], [2, 'Easy'], [3, 'Moderate'], [4, 'Challenging']];
function strip(s) {
  const from = s.notes.find(n => n.h === 'R')?.t ?? 0, span = Math.min(16, Math.max(6, s.beats * 4)), ns = s.notes.filter(n => n.t >= from && n.t < from + span);
  const lo = Math.min(...ns.map(n => n.p)) - 2, hi = Math.max(...ns.map(n => n.p)) + 2, h = 100 / (hi - lo);
  return `<svg viewBox="0 0 300 104" preserveAspectRatio="none" aria-hidden="true">${ns.map(n => `<rect x="${(6 + (n.t - from) / span * 288).toFixed(1)}" y="${(2 + (hi - n.p - .5) * h).toFixed(1)}" width="${Math.max(3, Math.min(n.d, from + span - n.t) / span * 288 - 2.5).toFixed(1)}" height="${Math.min(h * 1.3, 7).toFixed(1)}" rx="2" fill="${C[n.h]}"/>`).join('')}</svg>`;
}
function shelves() {
  const q = $('find').value.trim().toLowerCase(), plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const got = all().filter(s => plain(s.title + ' ' + s.by).includes(plain(q)));
  $('shelves').innerHTML = LEVELS.map(([l, label]) => {
    const row = got.filter(s => s.level === l);
    return row.length ? `<div class="shelf"><h3>${label}</h3><div class="row">${row.map(s => `<div class="song"><a href="#${s.id}">${strip(s)}<strong>${esc(s.title)}</strong><span>${esc(s.by)}${s.note ? '. ' + s.note : ''}</span>${best[s.id] ? `<span class="best">Best run ${best[s.id]}%</span>` : ''}</a>${l ? '' : `<button type="button" data-del="${s.id}" aria-label="Remove ${esc(s.title)}">Remove</button>`}</div>`).join('')}</div></div>` : '';
  }).join('') || '<p class="none">No song matches that. If you have it as a MIDI file, add it below.</p>';
}
$('find').oninput = shelves;
$('shelves').onclick = e => { const id = e.target.dataset.del; if (id) { mine = mine.filter(s => s.id !== id); store.set('mine', mine); shelves(); } };
async function take(f) {
  if (!f) return;
  try {
    const s = PIANED.fromMidi(await f.arrayBuffer(), f.name);
    mine = [s, ...mine.filter(x => x.id !== s.id)];
    const kept = store.set('mine', mine);
    $('filesay').textContent = kept ? `Added ${s.title}` : `Added ${s.title}. This browser has no room to keep it, so it will be gone when you close the page.`;
    shelves(); location.hash = s.id;
  } catch (e) { $('filesay').textContent = e instanceof RangeError ? 'That file is damaged and can’t be read.' : e.message; }
}
$('file').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
const drop = $('drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); };

/* ---------- practice page ---------- */
const demo = new Stage($('demo'), { say: t => $('demo-say').textContent = t, speed: () => .7, done: () => { $('demo-say').textContent = 'That’s the opening of Für Elise. Pick a song to learn more.'; setTimeout(() => { if (stage === demo) demo.start('learn'); }, 2200); } });
const big = new Stage($('roll'), { say: t => $('say').textContent = t, speed: () => $('speed').value / 100, done: finished });
let stage = demo, song, parts;
const tell = t => stage.on.say(t), hand = () => document.querySelector('[name=hand]:checked').value;

function cut(s) {
  const n = s.beats <= 2 ? 8 : 4, out = [], first = s.pickup ? 1 : 0, total = s.bars.length;
  for (let a = first; a < total; a += n) out.push([a, Math.min(a + n, total) - 1]);
  if (out.length > 1 && out.at(-1)[1] - out.at(-1)[0] < 1) { const l = out.pop(); out.at(-1)[1] = l[1]; }
  if (s.pickup && out.length) out[0][0] = 0;
  if (out.length > 1) out.push([0, total - 1]);
  return out;
}
const barNo = i => song.pickup ? Math.max(i, 1) : i + 1;
const partName = ([a, b]) => a === 0 && b === song.bars.length - 1 ? 'Whole piece' : barNo(a) === barNo(b) ? `Bar ${barNo(a)}` : `Bars ${barNo(a)} to ${barNo(b)}`;
function setPart(p) {
  let i = parts.findIndex(x => x[0] === p[0] && x[1] === p[1]);
  if (i < 0) { parts.push(p); i = parts.length - 1; }
  $('part').innerHTML = parts.map((x, k) => `<option value="${k}">${partName(x)}</option>`).join(''); $('part').value = i;
}
function reload() {
  const [a, b] = parts[$('part').value]; big.load(song, hand(), a, b); $('done').hidden = true; modes();
  tell(big.steps.length ? 'Hear it first, or go straight to learning it.' : `The ${hand() === 'R' ? 'right' : 'left'} hand rests here. Choose another part or hand.`);
}
function modes() { document.querySelectorAll('[data-mode]').forEach(b => { const on = big.mode === b.dataset.mode; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Stop' : { hear: 'Hear it', learn: 'Learn it', time: 'Play in time' }[b.dataset.mode]; }); }
function begin(mode) {
  if (!big.steps.length) return;
  sound.wake(); $('done').hidden = true; big.start(mode); modes();
  tell(mode === 'learn' ? (mic.on ? 'Listening. ' : '') + big.ask() : mode === 'hear' ? 'Listen and watch the keys.' : 'Get ready');
}
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { if (big.mode === b.dataset.mode) { big.start('idle'); modes(); tell('Stopped.'); } else begin(b.dataset.mode); });
$('part').onchange = reload; $('hands').onchange = reload;
$('speed').oninput = e => $('speedout').textContent = e.target.value + '%';

function finished(mode, score, bad) {
  modes();
  if (mode === 'hear') return tell('Your turn. Press Learn it.');
  const pct = Math.round(score * 100), here = parts[$('part').value], i = parts.findIndex(p => p === here), whole = here[0] === 0 && here[1] === song.bars.length - 1;
  if (whole && pct > (best[song.id] || 0)) { best[song.id] = pct; store.set('best', best); }
  $('score').textContent = pct === 100 ? 'Every note right' : `${pct}% ${mode === 'time' ? 'of notes caught' : 'right first time'}`;
  const b = [...new Set(bad.map(barNo))].slice(0, 3);
  $('advice').textContent = b.length ? `Trickiest: bar${b.length > 1 ? 's' : ''} ${b.join(', ')}.` : mode === 'time' ? 'Try a faster speed, or the other hand.' : 'Now try it in time.';
  const acts = [];
  if (bad.length) acts.push([`Practise bar ${barNo(bad[0])}`, () => { setPart([bad[0], bad[0]]); reload(); begin('learn'); }]);
  else if (mode === 'learn') acts.push(['Play in time', () => begin('time')]);
  const nx = parts[i + 1]; if (!whole && nx && nx[0] === here[1] + 1) acts.push([`Next: ${partName(nx).toLowerCase()}`, () => { setPart(nx); reload(); begin('learn'); }]);
  acts.push(['Play it again', () => begin(mode)]);
  $('next').replaceChildren(...acts.map(([t, f], k) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn' + (k ? '' : ' main'); x.textContent = t; x.onclick = f; return x; }));
  $('done').hidden = false; $('next').firstChild.focus({ preventScroll: true }); tell('Finished.');
}

/* ---------- moving between pages ---------- */
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), s = find(id);
  $('home').hidden = !!s; $('practice').hidden = !s; shift = 0; big.start('idle'); demo.start('learn');
  if (s) {
    song = s; stage = big; parts = cut(s); $('title').textContent = s.title; $('by').textContent = s.by + (s.note ? '. ' + s.note : '');
    document.title = s.title + ' on Pianed'; document.querySelector('[name=hand][value=R]').checked = true;
    if (!s.notes.some(n => n.h === 'R')) document.querySelector('[name=hand][value=L]').checked = true;
    setPart(parts[0]); reload(); scrollTo(0, 0);
  } else { stage = demo; document.title = 'Pianed'; shelves(); if (id === 'songs' || id === 'add') $(id).scrollIntoView(); else scrollTo(0, 0); }
}
demo.load(find('fur-elise'), 'R', 0, 2);
big.load(PIANED.songs[0], 'R', 0, 3);
addEventListener('hashchange', route); route();
const loop = t => { stage.frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
window.pianed = { get stage() { return stage; }, mic };
}

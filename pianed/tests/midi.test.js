// node tests/midi.test.js — writes a small two-track MIDI file and reads it back
const { fromMidi } = require('../songs.js'), assert = require('assert');
const tr = (...e) => { const b = [...e.flat(), 0, 255, 47, 0]; return [77, 84, 114, 107, 0, 0, 0, b.length, ...b]; };
const file = [77, 84, 104, 100, 0, 0, 0, 6, 0, 1, 0, 3, 0, 96,
  ...tr([0, 255, 81, 3, 7, 161, 32], [0, 255, 88, 4, 3, 2, 24, 8]),
  ...tr([0, 0x90, 48, 80], [96, 48, 0]),                               // running status, velocity 0 = off
  ...tr([0, 0x91, 60, 80], [96, 0x81, 60, 0], [0, 0x91, 64, 80], [0x81, 0x40, 0x81, 64, 0])];
const s = fromMidi(Uint8Array.from(file).buffer, 'My_tune.mid');
assert.equal(s.title, 'My tune'); assert.equal(s.bpm, 120); assert.equal(s.beats, 3);
assert.deepEqual(s.notes, [{ p: 48, t: 0, d: 1, h: 'L' }, { p: 60, t: 0, d: 1, h: 'R' }, { p: 64, t: 1, d: 2, h: 'R' }]);
assert.throws(() => fromMidi(Uint8Array.from('hello there, not midi').buffer, 'x.mid'), /not a MIDI/);
console.log('midi ok');

/* Pianed song book. Every piece here is in the public domain.
   Notation: pitch:beats, + joins a chord, r is a rest, | ends a bar. A length carries on until the next one.
   rh / lh may be a list when a hand plays two voices. Beats are quarter notes. */
const PIANED = (() => {
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(s);
    if (!m) throw new Error('Bad note ' + s);
    return STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
  };
  const rep = (s, n) => Array(n).fill(s).join(' ');
  const bars = (...b) => b.join(' | ');
  const q = t => Math.round(t * 960) / 960;

  /* ---- building blocks for the longer pieces ---- */
  const preludeChords = `C4 E4 G4 C5 E5,C4 D4 A4 D5 F5,B3 D4 G4 D5 F5,C4 E4 G4 C5 E5,C4 E4 A4 E5 A5,C4 D4 F#4 A4 D5,B3 D4 G4 D5 G5,B3 C4 E4 G4 C5,A3 C4 E4 G4 C5,D3 A3 D4 F#4 C5,G3 B3 D4 G4 B4,G3 Bb3 E4 G4 C#5,F3 A3 D4 A4 D5,F3 Ab3 D4 F4 B4,E3 G3 C4 G4 C5,E3 F3 A3 C4 F4,D3 F3 A3 C4 F4,G2 D3 G3 B3 F4,C3 E3 G3 C4 E4,C3 G3 Bb3 C4 E4,F2 F3 A3 C4 E4,F#2 C3 A3 C4 Eb4,Ab2 F3 B3 C4 D4,G2 F3 G3 B3 D4,G2 E3 G3 C4 E4,G2 D3 G3 C4 F4,G2 D3 G3 B3 F4,G2 Eb3 A3 C4 F#4,G2 E3 G3 C4 G4,G2 D3 G3 C4 F4,G2 D3 G3 B3 F4,C2 C3 G3 Bb3 E4`.split(',').map(c => c.split(' '));
  const elise = {
    a: 'E5:.25 D#5 E5 B4 D5 C5 | A4:.5 r:.25 C4 E4 A4 | B4:.5 r:.25 E4 G#4 B4 | C5:.5 r:.25 E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:.5 r:.25 C4 E4 A4 | B4:.5 r:.25 E4 C5 B4',
    l: 'r:1.5 | A2:.25 E3 A3 r:.75 | E2:.25 E3 G#3 r:.75 | A2:.25 E3 A3 r:.75 | r:1.5 | A2:.25 E3 A3 r:.75 | E2:.25 E3 G#3 r:.75'
  };
  const turkR = 'C5:.5 r D5:.25 C5 B4 C5 | E5:.5 r F5:.25 E5 D#5 E5 | B5 A5 G#5 A5 B5 A5 G#5 A5';
  const turkL = 'A3:.5 C4+E4 C4+E4 C4+E4 | A3 C4+E4 C4+E4 C4+E4 | A3 C4+E4 A3 C4+E4';
  const ragA = 'E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5';
  const tri = (...g) => g.join(' ');
  const canonBass = 'D3:2 A2 | B2 F#2 | G2 D3 | G2 A2';
  const gymL = 'G2:1 B3+D4+F#4:2 | D2:1 A3+C#4+F#4:2';
  const waltz = (a, b) => `${a}:1 ${b} ${b}`;
  const swing = (a, b) => `${a}:.5 ${b} ${b}`;
  const kingR = 'B3:.5 C#4 D4 E4 F#4 D4 F#4:1 | F4:.5 C#4 F4:1 E4:.5 C4 E4:1 | B3:.5 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:2';
  const kingR2 = 'F#4:.5 G#4 A#4 B4 C#5 A#4 C#5:1 | D5:.5 A#4 D5:1 C#5:.5 A#4 C#5:1';
  const beat2 = (a, b) => `${a}:1 ${b} ${a} ${b}`;
  const swanR = 'F#5:2 B4:.5 C#5 D5 E5 | F#5:1.5 D5:.5 F#5:1.5 D5:.5 | F#5:1.5 B4:.5 D5 B4 G4 D5';
  const roll4 = (a, b, c) => `${a}:.5 ${b} ${c} ${b}`;
  const swanL = bars(rep(roll4('B2', 'F#3', 'B3'), 2), rep(roll4('B2', 'F#3', 'B3'), 2), roll4('B2', 'F#3', 'B3') + ' ' + roll4('G2', 'D3', 'G3'));
  const largo = 'E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 | D4:.75 E4:.25 G4:.75 E4:.25 D4:2 | E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 | D4:.75 E4:.25 D4:.75 C4:.25 C4:2';
  const largoL = 'C3+G3:4 | G2+G3:4 | C3+G3:4 | G2+F3:2 C3+E3';
  const morning = 'G5:.5 E5 D5 C5 D5 E5 | G5 E5 D5 C5 D5:.25 E5 D5 E5 | G5:.5 E5 G5 A5 E5 A5 | G5 E5 D5 C5:1.5';

  const raw = [
    { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', by: 'Traditional', level: 1, bpm: 96, beats: 4,
      rh: 'C4:1 C4 G4 G4 | A4 A4 G4:2 | F4:1 F4 E4 E4 | D4 D4 C4:2 | G4:1 G4 F4 F4 | E4 E4 D4:2 | G4:1 G4 F4 F4 | E4 E4 D4:2 | C4:1 C4 G4 G4 | A4 A4 G4:2 | F4:1 F4 E4 E4 | D4 D4 C4:2',
      lh: 'C3:2 E3 | F3 C3 | F3 C3 | G2 C3 | C3 G2 | C3 G2 | C3 G2 | C3 G2 | C3 E3 | F3 C3 | F3 C3 | G2 C3' },
    { id: 'ode-to-joy', title: 'Ode to Joy', by: 'Ludwig van Beethoven', level: 1, bpm: 108, beats: 4,
      rh: 'E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 | D4:1 D4 E4 C4 | D4 E4:.5 F4 E4:1 C4 | D4 E4:.5 F4 E4:1 D4 | C4 D4 G3:2 | E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2',
      lh: 'C3:4 | G2 | C3 | G2 | C3 | G2 | C3 | G2:2 C3 | G2:4 | G2 | G2 | C3:1 D3 G2:2 | C3:4 | G2 | C3 | G2:2 C3' },
    { id: 'jingle-bells', title: 'Jingle Bells', by: 'James Lord Pierpont', level: 1, bpm: 132, beats: 4,
      rh: 'E4:1 E4 E4:2 | E4:1 E4 E4:2 | E4:1 G4 C4:1.5 D4:.5 | E4:4 | F4:1 F4 F4:1.5 F4:.5 | F4:1 E4 E4 E4:.5 E4 | E4:1 D4 D4 E4 | D4:2 G4 | E4:1 E4 E4:2 | E4:1 E4 E4:2 | E4:1 G4 C4:1.5 D4:.5 | E4:4 | F4:1 F4 F4:1.5 F4:.5 | F4:1 E4 E4 E4:.5 E4 | G4:1 G4 F4 D4 | C4:4',
      lh: 'C3+G3:4 | C3+G3 | C3+G3 | C3+G3 | F3+A3 | C3+G3 | D3+A3 | G2+F3 | C3+G3 | C3+G3 | C3+G3 | C3+G3 | F3+A3 | C3+G3 | G2+F3 | C3+E3' },
    { id: 'happy-birthday', title: 'Happy Birthday', by: 'Patty and Mildred Hill', level: 1, bpm: 100, beats: 3,
      rh: 'G4:.75 G4:.25 | A4:1 G4 C5 | B4:2 G4:.75 G4:.25 | A4:1 G4 D5 | C5:2 G4:.75 G4:.25 | G5:1 E5 C5 | B4 A4 F5:.75 F5:.25 | E5:1 C5 D5 | C5:3',
      lh: 'r:1 | C3+G3:3 | G2+F3 | G2+F3 | C3+G3 | C3+E3 | F3+A3 | C3+G3:2 G2+F3:1 | C3+E3:3' },
    { id: 'silent-night', title: 'Silent Night', by: 'Franz Xaver Gruber', level: 1, bpm: 84, beats: 3,
      rh: 'G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3 | C5:1 G4 E4 | G4:1.5 F4:.5 D4:1 | C4:3',
      lh: 'C3+G3:3 | C3+G3 | C3+G3 | C3+G3 | G2+F3 | G2+F3 | C3+G3 | C3+G3 | F3+A3 | F3+A3 | C3+G3 | C3+G3 | F3+A3 | F3+A3 | C3+G3 | C3+G3 | G2+F3 | G2+F3 | C3+G3 | C3+G3 | C3+G3 | G2+F3 | C3+E3' },
    { id: 'amazing-grace', title: 'Amazing Grace', by: 'Traditional', level: 2, bpm: 84, beats: 3,
      rh: 'D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | G4:2 E4:1 | D4:2 D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | D5:3 | r:2 B4:1 | D5:2 B4:.5 G4 | B4:2 A4:1 | G4:2 E4:1 | D4:2 D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | G4:3',
      lh: 'r:1 | G2+D3:3 | G2+D3 | C3+G3 | G2+D3 | G2+D3 | E3+B3 | D3+A3 | D3+A3 | G2+D3 | G2+D3 | C3+G3 | G2+D3 | G2+D3 | D3+A3 | G2+D3' },
    { id: 'auld-lang-syne', title: 'Auld Lang Syne', by: 'Traditional Scottish', level: 2, bpm: 100, beats: 4,
      rh: 'C4:1 | F4:1.5 F4:.5 F4:1 A4 | G4:1.5 F4:.5 G4:1 A4 | F4:1.5 F4:.5 A4:1 C5 | D5:3 D5:1 | C5:1.5 A4:.5 A4:1 F4 | G4:1.5 F4:.5 G4:1 A4 | F4:1.5 D4:.5 D4:1 C4 | F4:3 D5:1 | C5:1.5 A4:.5 A4:1 F4 | G4:1.5 F4:.5 G4:1 D5 | C5:1.5 A4:.5 A4:1 C5 | D5:3 D5:1 | C5:1.5 A4:.5 A4:1 F4 | G4:1.5 F4:.5 G4:1 A4 | F4:1.5 D4:.5 D4:1 C4 | F4:3',
      lh: 'r:1 | F2+C3:4 | C3+G3 | F2+C3 | Bb2+F3 | F2+C3 | C3+G3 | Bb2+F3:2 C3+G3 | F2+C3:4 | F2+C3 | C3+G3 | F2+C3 | Bb2+F3 | F2+C3 | C3+G3 | Bb2+F3:2 C3+G3 | F2+C3:3' },
    { id: 'merry-christmas', title: 'We Wish You a Merry Christmas', by: 'Traditional English', level: 2, bpm: 132, beats: 3,
      rh: 'D4:1 | G4 G4:.5 A4 G4 F#4 | E4:1 E4 E4 | A4 A4:.5 B4 A4 G4 | F#4:1 D4 D4 | B4 B4:.5 C5 B4 A4 | G4:1 E4 D4:.5 D4 | E4:1 A4 F#4 | G4:2 D4:1 | G4 G4 G4 | F#4:2 F#4:1 | G4 F#4 E4 | D4:2 A4:1 | B4 A4 G4 | D5 D4 D4:.5 D4 | E4:1 A4 F#4 | G4:2',
      lh: 'r:1 | G2+D3:3 | C3+G3 | A2+E3 | D3+A3 | B2+F#3 | E3+B3 | C3+G3:2 D3:1 | G2+D3:3 | G2+D3 | D3+A3 | A2+E3 | D3+A3 | G2+D3 | G2+B3 | C3+G3:2 D3:1 | G2+D3:2' },
    { id: 'going-home', title: 'Largo from the New World Symphony', by: 'Antonín Dvořák', level: 2, bpm: 60, beats: 4,
      rh: bars(largo, 'A4:.5 C5 C5:1 B4:.5 G4 A4:1 | A4:.5 C5 B4 G4 A4:2 | A4:.5 C5 C5:1 B4:.5 G4 A4:1 | A4:.5 C5 B4 G4 A4:2', largo),
      lh: bars(largoL, 'F3+A3:2 E3+G3:1 F3+A3 | F3+A3 E3+G3 F3+A3:2 | F3+A3:2 E3+G3:1 F3+A3 | F3+A3 E3+G3 F3+A3:2', largoL) },
    { id: 'can-can', title: 'Can-Can', by: 'Jacques Offenbach', level: 2, bpm: 132, beats: 2,
      rh: 'C4:2 | D4:.5 F4 E4 D4 | G4:1 G4 | G4:.5 A4 E4 F4 | D4:1 D4 | D4:.5 F4 E4 D4 | C4 C5 B4 A4 | G4 F4 E4 D4 | C4:2 | D4:.5 F4 E4 D4 | G4:1 G4 | G4:.5 A4 E4 F4 | D4:1 D4 | D4:.5 F4 E4 D4 | C4 G4 D4 E4 | C4:2',
      lh: 'C3:.5 G3 C3 G3 | G2 F3 G2 F3 | C3 G3 C3 G3 | C3 G3 C3 G3 | G2 F3 G2 F3 | G2 F3 G2 F3 | C3 G3 C3 G3 | G2 F3 G2 F3 | C3 G3 C3 G3 | G2 F3 G2 F3 | C3 G3 C3 G3 | C3 G3 C3 G3 | G2 F3 G2 F3 | G2 F3 G2 F3 | C3 G3 G2 F3 | C3:2' },
    { id: 'brahms-lullaby', title: 'Lullaby', by: 'Johannes Brahms', level: 2, bpm: 76, beats: 3,
      rh: 'E4:.5 E4 | G4:1.5 E4:.5 E4:1 | G4:2 E4:.5 G4 | C5:1 B4:1.5 A4:.5 | A4:1 G4 D4:.5 E4 | F4:1.5 D4:.5 D4 E4 | F4:2 D4:.5 F4 | B4 A4 G4:1 B4 | C5:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 G4 A4 | G4:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 E4 D4 | C4:2',
      lh: bars('r:1', waltz('C3', 'G3'), waltz('C3', 'G3'), waltz('C3', 'G3'), waltz('C3', 'G3'), waltz('G2', 'F3'), waltz('G2', 'F3'), waltz('G2', 'F3'), waltz('C3', 'G3'), waltz('F3', 'A3'), waltz('C3', 'G3'), waltz('F3', 'A3'), waltz('C3', 'G3'), waltz('F3', 'A3'), waltz('C3', 'G3'), waltz('G2', 'F3'), 'C3+G3:2') },
    { id: 'morning-mood', title: 'Morning Mood', by: 'Edvard Grieg', level: 2, bpm: 80, beats: 3, note: 'Moved to C major',
      rh: bars(morning, morning), lh: bars('C3+G3:3 | C3+G3 | A2+E3 | C3+G3', 'C3+G3:3 | C3+G3 | A2+E3 | C3+G3') },
    { id: 'greensleeves', title: 'Greensleeves', by: 'Traditional English', level: 3, bpm: 84, beats: 3,
      rh: 'A4:.5 | C5:1 D5:.5 E5:.75 F5:.25 E5:.5 | D5:1 B4:.5 G4:.75 A4:.25 B4:.5 | C5:1 A4:.5 A4:.75 G#4:.25 A4:.5 | B4:1 G#4:.5 E4:1 A4:.5 | C5:1 D5:.5 E5:.75 F5:.25 E5:.5 | D5:1 B4:.5 G4:.75 A4:.25 B4:.5 | C5:.75 B4:.25 A4:.5 G#4:.75 F#4:.25 G#4:.5 | A4:3 | G5:1.5 G5:.75 F#5:.25 E5:.5 | D5:1 B4:.5 G4:.75 A4:.25 B4:.5 | C5:1 A4:.5 A4:.75 G#4:.25 A4:.5 | B4:1 G#4:.5 E4:1.5 | G5:1.5 G5:.75 F#5:.25 E5:.5 | D5:1 B4:.5 G4:.75 A4:.25 B4:.5 | C5:.75 B4:.25 A4:.5 G#4:.75 F#4:.25 G#4:.5 | A4:3',
      lh: 'r:.5 | A2+E3:3 | G2+D3 | A2+E3 | E3+B3 | A2+E3 | G2+D3 | A2+E3:1.5 E3+B3 | A2+E3:3 | C3+G3 | G2+D3 | A2+E3 | E3+B3 | C3+G3 | G2+D3 | A2+E3:1.5 E3+B3 | A2+E3:3' },
    { id: 'minuet-in-g', title: 'Minuet in G', by: 'Christian Petzold', level: 3, bpm: 112, beats: 3,
      rh: 'D5:1 G4:.5 A4 B4 C5 | D5:1 G4 G4 | E5 C5:.5 D5 E5 F#5 | G5:1 G4 G4 | C5 D5:.5 C5 B4 A4 | B4:1 C5:.5 B4 A4 G4 | F#4:1 G4:.5 A4 B4 G4 | A4:3 | D5:1 G4:.5 A4 B4 C5 | D5:1 G4 G4 | E5 C5:.5 D5 E5 F#5 | G5:1 G4 G4 | C5 D5:.5 C5 B4 A4 | B4:1 C5:.5 B4 A4 G4 | A4:1 B4:.5 A4 G4 F#4 | G4:3',
      lh: 'G3+B3+D4:2 A3:1 | B3:3 | C4 | B3 | A3 | G3 | D4:1 B3 G3 | D4 D3:.5 C4 B3 A3 | B3:2 A3:1 | G3 B3 G3 | C4:3 | B3:1 C4:.5 B3 A3 G3 | A3:2 F#3:1 | G3:2 B3:1 | C4 D4 D3 | G3:2 G2:1' },
    { id: 'mountain-king', title: 'In the Hall of the Mountain King', by: 'Edvard Grieg', level: 3, bpm: 120, beats: 4,
      rh: bars(kingR, kingR2, kingR2, kingR, 'B3:1 r:3'),
      lh: bars(rep(beat2('B2', 'F#2') + ' |', 4) + ' ' + rep(beat2('F#2', 'C#3') + ' |', 4) + ' ' + rep(beat2('B2', 'F#2') + ' |', 3) + ' ' + beat2('B2', 'F#2'), 'B2:1 r:3') },
    { id: 'swan-lake', title: 'Swan Lake Theme', by: 'Pyotr Ilyich Tchaikovsky', level: 3, bpm: 88, beats: 4,
      rh: bars(swanR, 'B4:2.5 E5:.5 D5 C#5', swanR, 'B4:4'), lh: bars(swanL, rep(roll4('B2', 'F#3', 'B3'), 2), swanL, 'B2+F#3:4') },
    { id: 'eine-kleine', title: 'Eine kleine Nachtmusik', by: 'Wolfgang Amadeus Mozart', level: 3, bpm: 126, beats: 4, note: 'Opening',
      rh: 'G5:1 r:.5 D5 G5:1 r:.5 D5 | G5 D5 G5 B5 D6:1 r | C6 r:.5 A5 C6:1 r:.5 A5 | C6 A5 F#5 A5 D5:1 r | G5:.5 r G5:1.5 B5:.5 A5 G5 | G5 F#5 F#5:1.5 A5:.5 C6 F#5 | A5 G5 G5:1.5 B5:.5 A5 G5 | G5 F#5 F#5:1.5 A5:.5 C6 F#5 | G5:2 r',
      lh: bars('G3:1 r:.5 D3 G3:1 r:.5 D3 | G3 D3 G3 B3 D4:1 r | C4 r:.5 A3 C4:1 r:.5 A3 | C4 A3 F#3 A3 D3:1 r', rep('G3:.5', 8), rep('D3:.5', 8), rep('G3:.5', 8), rep('D3:.5', 8), 'G3:2 r') },
    { id: 'canon-in-d', title: 'Canon in D', by: 'Johann Pachelbel', level: 3, bpm: 66, beats: 4,
      rh: bars('F#5:2 E5 | D5 C#5 | B4 A4 | B4 C#5', 'D5+F#5:2 C#5+E5 | B4+D5 A4+C#5 | G4+B4 F#4+A4 | G4+B4 E4+C#5', 'D5:1 F#5 A5 G5 | F#5 D5 F#5 E5 | D5 B4 D5 A5 | G5 B5 A5 G5',
        'D5:.5 C#5 D5 D4 C#4 A4 E4 F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4 G4 F#4 E4',
        'A5:.5 F#5:.25 G5 A5:.5 F#5:.25 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 | F#5:.5 D5:.25 E5 F#5:.5 F#4:.25 G4 A4 B4 A4 G4 A4 F#4 G4 A4 | G4:.5 B4:.25 A4 G4:.5 F#4:.25 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 | G4:.5 B4:.25 A4 B4:.5 C#5:.25 D5 A4 B4 C#5 D5 E5 F#5 G5 A5', 'D5+F#5:4'),
      lh: bars(canonBass, canonBass, canonBass, canonBass, canonBass, 'D3:4') },
    { id: 'gymnopedie', title: 'Gymnopédie No. 1', by: 'Erik Satie', level: 3, bpm: 72, beats: 3, note: 'Opening',
      rh: 'r:3 | r | r | r | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | F#4 | r | r | r | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3',
      lh: rep(gymL + ' |', 7) + ' ' + gymL },
    { id: 'fur-elise', title: 'Für Elise', by: 'Ludwig van Beethoven', level: 4, bpm: 66, beats: 1.5, note: 'Main theme',
      rh: bars('E5:.25 D#5', elise.a, 'A4:.5 r:.25 B4 C5 D5 | E5:.75 G4:.25 F5 E5 | D5:.75 F4:.25 E5 D5 | C5:.75 E4:.25 D5 C5 | B4:.5 r:.25 E4 E5 r | r E5 E6 r r D#5 | E5 r r D#5 E5 D#5', elise.a, 'A4:1'),
      lh: bars('r:.5', elise.l, 'A2:.25 E3 A3 r:.75 | C3:.25 G3 C4 r:.75 | G2:.25 G3 B3 r:.75 | A2:.25 E3 A3 r:.75 | E2:.25 E3 E4 r:.5 E4:.25 | E5 r:.5 D#5:.25 E5 r | r D#5 E5 r:.75', elise.l, 'A2:.25 E3 A3:.5') },
    { id: 'prelude-in-c', title: 'Prelude in C Major', by: 'Johann Sebastian Bach', level: 4, bpm: 66, beats: 4, note: 'Complete',
      rh: bars(...preludeChords.map(c => rep(`r:.5 ${c[2]}:.25 ${c[3]} ${c[4]} ${c[2]} ${c[3]} ${c[4]}`, 2)), 'r:.5 F3:.25 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3', 'r:.5 G4:.25 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4', 'E4+G4+C5:4'),
      lh: bars(...preludeChords.map(c => rep(`${c[0]}:.25 ${c[1]}:1.75`, 2)), 'C2:.25 C3:3.75', 'C2:.25 B2:3.75', 'C2+C3:4') },
    { id: 'entertainer', title: 'The Entertainer', by: 'Scott Joplin', level: 4, bpm: 72, beats: 2, note: 'Main theme',
      rh: bars('D4:.25 D#4', ragA, 'C5:1.25 C5:.25 D5 D#5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5 D4:.25 D#4', ragA, 'C5:1.5 A4:.25 G4 | F#4 A4 C5 E5:.5 D5:.25 C5 A4 | D5:1.5 D4:.25 D#4', ragA, 'C5:1.25 C5:.25 D5 D#5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5 C5:.25 D5 | E5 C5 D5 E5:.5 C5:.25 D5 C5 | E5 C5 D5 E5:.5 C5:.25 D5 C5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5'),
      ties: true,
      lh: 'r:.5 | C3:.5 E3+G3 C3 E3+Bb3 | F3 A3 E3 G3 | G2 E3+G3 G2 F3+G3 | C3 E3+G3 C3:1 | C3:.5 E3+G3 C3 E3+Bb3 | F3 A3 E3 G3 | D3 F#3+A3 D3 F#3+A3 | G2 F3+G3 G2:1 | C3:.5 E3+G3 C3 E3+Bb3 | F3 A3 E3 G3 | G2 E3+G3 G2 F3+G3 | C3 E3+G3 C3:1 | C3:.5 E3+G3 Bb2 E3+G3 | A2 F3+A3 Ab2 F3+Ab3 | G2 E3+G3 G2 F3+G3 | C3 G2 C3' },
    { id: 'moonlight', title: 'Moonlight Sonata', by: 'Ludwig van Beethoven', level: 4, bpm: 54, beats: 4, note: 'Opening of the first movement',
      rh: [bars(tri('G#3:1/3 C#4 E4', rep('G#3 C#4 E4', 3)), rep('G#3 C#4 E4', 4), rep('A3 C#4 E4', 2) + ' ' + rep('A3 D4 F#4', 2), 'G#3 C4 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 C4 D#4',
        'E3 G#3 C#4 ' + rep('G#3 C#4 E4', 3), rep('G#3 D#4 F#4', 4), rep('G#3 C#4 E4', 2) + ' ' + rep('A3 C#4 F#4', 2), rep('G#3 B3 E4', 2) + ' ' + rep('A3 B3 D#4', 2), 'G#3+B3+E4:4'),
        'r:4 | r | r | r | r:3 G#4:.75 G#4:.25 | G#4:3 G#4:.75 G#4:.25 | G#4:2 A4 | G#4:2 F#4:1 B4 | r:4'],
      lh: 'C#2+C#3:4 | B1+B2 | A1+A2:2 F#1+F#2 | G#1+G#2 G#1+G#2 | C#2+C#3:4 | C2+C3 | C#2+C#3:2 F#1+F#2 | B1+B2 B1+B2 | E2+E3:4' },
    { id: 'nocturne', title: 'Nocturne in E-flat, Op. 9 No. 2', by: 'Frédéric Chopin', level: 4, bpm: 66, beats: 6, note: 'Opening, simplified left hand',
      rh: 'Bb4:.5 | G5:2 F5:.5 G5 F5:1.5 Eb5:1 Bb4:.5 | G5:1 C5:.5 C6:1 G5:.5 Bb5:1.5 Ab5:1 G5:.5 | F5:1.5 G5:1 D5:.5 Eb5:1.5 C5 | Bb4:.5 D6 C6 Bb5:.25 Ab5 G5 Ab5 C5 D5 Eb5:3',
      lh: bars('r:.5', [swing('Eb3', 'G3+Bb3'), swing('Eb3', 'G3+Bb3'), swing('Bb2', 'F3+Ab3'), swing('Eb3', 'G3+Bb3')].join(' '), [swing('C3', 'E3+Bb3'), swing('C3', 'E3+Bb3'), swing('F2', 'C3+Ab3'), swing('F2', 'C3+Ab3')].join(' '),
        [swing('Bb2', 'F3+Ab3'), swing('Bb2', 'F3+Ab3'), swing('C3', 'Eb3+G3'), swing('C3', 'Eb3+G3')].join(' '), [swing('Bb2', 'F3+Ab3'), swing('Bb2', 'F3+Ab3'), 'Eb3:1.5 Eb2+Eb3:1.5'].join(' ')) },
    { id: 'turkish-march', title: 'Turkish March', by: 'Wolfgang Amadeus Mozart', level: 4, bpm: 112, beats: 2, note: 'First two sections',
      rh: bars('B4:.25 A4 G#4 A4', turkR, 'C6:1 A5:.5 C6 | B5 A5 G5 A5 | B5 A5 G5 A5 | B5 A5 G5 F#5 | E5:1 E5:.5 F5 | G5 G5 A5:.25 G5 F5 E5 | D5:1 E5:.5 F5 | G5 G5 A5:.25 G5 F5 E5 | D5:1 C5:.5 D5 | E5 E5 F5:.25 E5 D5 C5 | B4:1 C5:.5 D5 | E5 E5 F5:.25 E5 D5 C5 | B4:1 B4:.25 A4 G#4 A4', turkR, 'C6:1 A5:.5 B5 | C6 B5 A5 G#5 | A5 E5 F5 D5 | C5:1 B4 | A4:1'),
      lh: bars('r:1', turkL, 'A3 C4+E4 C4+E4 C4+E4 | E3 B3+E4 B3+E4 B3+E4 | E3 B3+E4 B3+E4 B3+E4 | E3 B3+E4 B2 B3 | E3:1 r | C3:.5 C4 E3 E4 | G3:1 r | C3:.5 C4 E3 E4 | G3:1 r | A2:.5 A3 C3 C4 | E3:1 r | A2:.5 A3 C3 C4 | E3:1 r', turkL, 'F3 A3+D#4 A3+D#4 A3+D#4 | E3 A3+E4 D3 F3+B3 | C3 E3+A3 D3 F3+B3 | E3 E3+A3 E3 E3+G#3 | A2+A3:1') }
  ];

  function voice(text, hand, out) {
    let t = 0, dur = 1;
    const ends = [];
    for (const bar of text.split('|')) {
      for (const tok of bar.trim().split(/\s+/)) {
        const [names, len] = tok.split(':');
        if (len) dur = len.includes('/') ? +len.split('/')[0] / +len.split('/')[1] : +len;
        if (names !== 'r') for (const n of names.split('+')) out.push({ p: midi(n), t: q(t), d: dur, h: hand });
        t = q(t + dur);
      }
      ends.push(t);
    }
    return ends;
  }

  /* Cut a note short when the same key is struck again, and drop exact doubles between hands. */
  function tidy(notes) {
    notes.sort((a, b) => a.t - b.t || a.p - b.p);
    const last = {}, out = [];
    for (const n of notes) {
      const o = last[n.p];
      if (o && Math.abs(o.t - n.t) < 1e-6) { o.d = Math.max(o.d, n.d); continue; }
      if (o && o.t + o.d > n.t) o.d = n.t - o.t;
      out.push(last[n.p] = n);
    }
    return out;
  }

  function build(s) {
    let notes = [], ends;
    for (const v of [].concat(s.rh)) ends = voice(v, 'R', notes);
    for (const v of [].concat(s.lh)) voice(v, 'L', notes);
    if (s.ties) { // the held C in The Entertainer: join notes tied over the bar line
      const r = notes.filter(n => n.h === 'R');
      r.forEach((n, i) => {
        const b = r[i - 1];
        if (b && b.p === n.p && ends.includes(n.t) && b.d === .25 && n.d > 1) { b.d += n.d; n.gone = 1; }
      });
      notes = notes.filter(n => !n.gone);
    }
    return { id: s.id, title: s.title, by: s.by, level: s.level, bpm: s.bpm, beats: s.beats, note: s.note || '',
      notes: tidy(notes), bars: [0, ...ends.slice(0, -1)], end: ends[ends.length - 1], pickup: ends[0] < s.beats };
  }

  /* Standard MIDI file -> song */
  function fromMidi(buf, name) {
    const d = new DataView(buf), str = (o, n) => String.fromCharCode(...new Uint8Array(buf, o, n));
    if (buf.byteLength < 14 || str(0, 4) !== 'MThd') throw new Error('That is not a MIDI file. Look for a name ending in .mid.');
    const div = d.getUint16(12);
    if (div & 0x8000) throw new Error('This MIDI file counts time in video frames, which Pianed can’t read.');
    let o = 8 + d.getUint32(4), tempo = 0, sig = 0;
    const tracks = [];
    while (o + 8 <= buf.byteLength) {
      const id = str(o, 4), end = Math.min(o + 8 + d.getUint32(o + 4), buf.byteLength); o += 8;
      if (id !== 'MTrk') { o = end; continue; }
      const notes = [], open = {}; let t = 0, st = 0;
      const vl = () => { let v = 0, b; do { b = d.getUint8(o++); v = v * 128 + (b & 127); } while (b & 128); return v; };
      while (o < end) {
        t += vl();
        if (d.getUint8(o) & 128) st = d.getUint8(o++);
        if (st === 255) {
          const k = d.getUint8(o++), n = vl();
          if (k === 81 && !tempo) tempo = 6e7 / ((d.getUint8(o) << 16) | (d.getUint8(o + 1) << 8) | d.getUint8(o + 2));
          if (k === 88 && !sig) sig = d.getUint8(o) * 4 / 2 ** d.getUint8(o + 1);
          o += n;
        } else if (st === 240 || st === 247) { const n = vl(); o += n; }
        else {
          const k = st >> 4, ch = st & 15, a = d.getUint8(o++), b = k === 12 || k === 13 ? 0 : d.getUint8(o++), key = ch * 128 + a;
          if (k === 8 || k === 9) {
            if (open[key]) { open[key].d = Math.max((t - open[key].tk) / div, .1); delete open[key]; }
            if (k === 9 && b && ch !== 9 && a >= 21 && a <= 108) notes.push(open[key] = { p: a, tk: t, t: q(Math.round(t / div * 24) / 24), d: .5 });
          }
        }
      }
      o = end;
      if (notes.length) tracks.push(notes);
    }
    if (!tracks.length) throw new Error('There are no piano notes in that file.');
    const mean = a => a.reduce((s, n) => s + n.p, 0) / a.length;
    if (tracks.length === 2) {
      tracks.sort((a, b) => mean(b) - mean(a));
      tracks.forEach((tr, i) => tr.forEach(n => n.h = i ? 'L' : 'R'));
    } else tracks.flat().forEach(n => n.h = n.p >= 60 ? 'R' : 'L');
    const beats = sig || 4;
    let notes = tracks.flat().map(({ p, t, d, h }) => ({ p, t, d, h }));
    const skip = Math.floor(Math.min(...notes.map(n => n.t)) / beats) * beats;
    notes.forEach(n => n.t = q(n.t - skip));
    notes = tidy(notes);
    const end = Math.ceil(Math.max(...notes.map(n => n.t + n.d)) / beats - 1e-6) * beats;
    const bars = []; for (let b = 0; b < end; b += beats) bars.push(b);
    const title = name.replace(/\.midi?$/i, '').replace(/[_-]+/g, ' ').trim() || 'My song';
    return { id: 'my-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title, by: 'Added by you', level: 0, bpm: Math.round(tempo || 100), beats, note: '', notes, bars, end, pickup: false };
  }

  return { raw, songs: raw.map(build), build, fromMidi, midi };
})();
if (typeof module !== 'undefined') module.exports = PIANED;

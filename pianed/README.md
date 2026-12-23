# Pianed

A piano practice site that listens. Self-contained: it shares nothing with the Yesod Trust pages around it.

- `songs.js`: the 25 songs, written as text, plus the MIDI file reader. To add a song, copy an entry; the format is explained at the top.
- `ear.js`: decides from microphone sound whether the expected notes were played.
- `app.js`, `style.css`, `index.html`: the site.
- `sounds/`: piano samples from Salamander Grand Piano by Alexander Holm, CC BY 3.0 (shortened and compressed).

Run it with `python3 -m http.server` in this folder, then open http://localhost:8000. Microphones need https or localhost.

Tests: `node tests/songs.test.js`, `node tests/midi.test.js`, and `tests/ear-all.sh <folder>`, where the folder holds 48 kHz mono `.f32` piano samples named by MIDI number.

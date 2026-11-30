// Generates SYNC_MAP.json: frame-accurate shots, captions, dialogue and music-synced visual events.
'use strict';
const fs = require('fs');
const C = require('../src/core');
const TL = require('../src/timeline');
const SC = require('../src/scenes_c');
const { T, EV, FPS, BEAT } = C;
const fr = (t) => Math.round(t * FPS);
const tf = (t) => ({ time: +t.toFixed(4), frame: fr(t) });
const shots = TL.SHOTS.map((s, i) => ({ index: i + 1, name: s.name, start: tf(s.t0), end: tf(Math.min(60, s.t1)), frames: fr(Math.min(60, s.t1)) - fr(s.t0) }));
const captions = TL.CAPS.map(([text, a, b]) => ({ text: text.replace(/\*([^*:]+):\w+\*/g, '$1'), in: tf(a), out: tf(Math.min(60, b + 0.3)) }));
const dialogue = [
  ['Leo', "Hi! I'm Leo.", T(10) + 0.7], ['Mia', "I'm Mia :)", T(10) + 1.5], ['Leo', 'Can I get your number?', T(10) + 2.25],
  ['Leo (text)', SC.DRAFT2, T(16, 6)], ['Mia (text)', 'Hey! I was hoping you’d text me :)', T(18)],
  ['Leo', 'I really like you.', T(27) + 0.45], ['Mia', 'I like you too.', T(28)], ['Leo', 'Will you be my girlfriend?', T(28) + 4 * BEAT], ['Mia', 'Yes!', T(28) + 6 * BEAT],
].map(([who, line, t]) => Object.assign({ who, line }, tf(t)));
const syncs = [];
const add = (t, what) => syncs.push(Object.assign(tf(t), { what }));
add(0.2, 'Narration starts: “Imagine you fell in love.” (Kokoro bm_george)');
EV.heart.forEach((t) => add(t, 'Heartbeat in music → heartbeat flush / pupil dilation / heart glow'));
add(0.95, 'Eye contact: crowd slows to 13% speed, colour drains, she stays lit');
add(T(1, 8), 'Heartbeat hit: pupils dilate, camera dives into his eye');
add(T(2), 'Drop + crash: white flash, neuron fly-through, brain reveal');
EV.melody.filter((m) => m > T(2) + 0.45 && m < T(3, 8)).forEach((m) => add(m, 'Melody note → dopamine pulse fires VTA → nucleus accumbens'));
EV.kick.filter((k) => k >= T(3, 8) && k < T(5)).forEach((k) => add(k, 'Kick → flowers bloom on facades'));
EV.kick.filter((k) => k >= T(5) && k < T(6, 12)).forEach((k) => add(k, 'Kick → heart contraction + shock ring + ECG spike'));
EV.tom.forEach((t) => add(t, 'Tom fill → transition accent'));
EV.melody.filter((m) => m > T(8) + 0.9 && m < T(10)).forEach((m) => add(m, 'Melody note → a butterfly emerges from gut–brain signals'));
SC.CLICKS.forEach((c) => add(c, 'Typing click in music → keystroke on phone'));
add(T(16, 6), 'Message sent (send button pressed on the beat)');
EV.chime.forEach((c, i) => add(c, i ? 'Chime 2 → notification banner drops in' : 'Chime 1 → phone lights up, “typing…” dots'));
add(T(18), 'Drop: reply bubble pops, room turns cool → warm');
[T(23), T(23, 8), T(24)].forEach((t) => add(t, 'Date montage cut (every 2 beats)'));
add(T(24, 8) + 2 * BEAT + 0.22, 'Hands brush on the kick');
add(T(27), 'Snare roll + ascending run → confession, slow push-in on her reaction');
add(T(28), 'Key change + impact → “I like you too.” golden flare');
add(T(28) + 6 * BEAT, '“Yes!” heart burst');
[T(30), T(30, 8), T(31), T(31, 8)].forEach((t) => add(t, 'Couple montage cut (every 2 beats)'));
add(T(32), 'Final cadence → the kiss, heart pop');
syncs.sort((a, b) => a.time - b.time);
const beats = C.MAP.beats.map((b) => ({ bar: b.bar, beat: b.beat, downbeat: b.downbeat, time: b.time, frame: fr(b.time) }));
const out = { title: 'Imagine You Fell in Love', fps: FPS, frames: 3600, resolution: '1080x1920', bpm: C.BPM, beat_frames: +(BEAT * FPS).toFixed(4), shots, captions, dialogue, synced_events: syncs, beats };
fs.writeFileSync(process.argv[2] || 'SYNC_MAP.json', JSON.stringify(out, null, 1));
console.log('shots', shots.length, 'events', syncs.length);

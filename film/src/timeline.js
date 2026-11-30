// Master timeline: shots (frame-accurate on the music grid) + caption track.
'use strict';
const C = require('./core');
const { T } = C;
const A = require('./scenes_a');
let Bs = {}, Cs = {}, Ds = {};
try { Bs = require('./scenes_b'); } catch (e) { if (!/Cannot find module/.test(e.message)) throw e; }
try { Cs = require('./scenes_c'); } catch (e) { if (!/Cannot find module/.test(e.message)) throw e; }
try { Ds = require('./scenes_d'); } catch (e) { if (!/Cannot find module/.test(e.message)) throw e; }

const SHOTS = [
  ['s1a first sight (wide, slow-mo)', 0, T(1), A.s1a],
  ['s1b her (close-up)', T(1), T(1, 8), A.s1b],
  ['s1c his eye -> dive', T(1, 8), T(2), A.s1c],
  ['s2 brain reward system', T(2), T(3, 8), A.s2],
  ['s3 euphoria', T(3, 8), T(5), A.s3],
  ['s4 heart', T(5), T(6, 12), Bs.s4],
  ['s5 nervous excitement', T(6, 12), T(8), Bs.s5],
  ['s6 butterflies / gut-brain', T(8), T(10), Bs.s6],
  ['s7 hello', T(10), T(12), Bs.s7],
  ['s8 constant thoughts', T(12), T(13, 8), Cs.s8],
  ['s9 sleepless', T(13, 8), T(15), Cs.s9],
  ['s10 the message', T(15), T(16, 8), Cs.s10],
  ['s11 waiting', T(16, 8), T(18), Cs.s11],
  ['s12 the reply', T(18), T(20), Cs.s12],
  ['s13 her side', T(20), T(21, 12), Ds.s13],
  ['s14 two hearts', T(21, 12), T(23), Ds.s14],
  ['s15 first date', T(23), T(24, 8), Ds.s15],
  ['s16 holding hands / oxytocin', T(24, 8), T(26), Ds.s16],
  ['s17 deeper bond', T(26), T(27), Ds.s17],
  ['s18 confession', T(27), T(28), Ds.s18],
  ['s19 mutual + embrace', T(28), T(30), Ds.s19],
  ['s20 couple montage', T(30), T(32), Ds.s20],
  ['s21 final kiss', T(32), 60.0001, Ds.s21],
].map(([name, t0, t1, fn]) => ({ name, t0, t1, fn }));

// captions: [text with *word:color* highlights, in, out]
const CAPS = [
  ['Imagine you fell in love.', 0.2, 3.35, { times: [0.2, 1.19, 1.35, 1.72, 1.84], dur: 0.35 }],
  ["Your brain's *reward system:gold* activates.", T(2) + 0.05, T(3, 6)],
  ['*Dopamine:gold* makes you want to see her again.', T(3, 8) + 0.06, T(5) - 0.25],
  ['Your *heart:rose* starts racing.', T(5) + 0.45, T(6, 10)],
  ['Your body enters a state of *excitement.:peach*', T(6, 12) + 0.04, T(8) - 0.2],
  ['Even your *stomach:pink* feels different.', T(8) + 0.05, T(10) - 0.3],
  ['You finally say *hello.:pink*', T(10) + 0.05, T(12) - 0.25],
  ['Your mind keeps *returning:violet* to her.', T(12) + 0.05, T(13, 8) - 0.2],
  ['You might even lose *sleep.:ice*', T(13, 8) + 0.05, T(15) - 0.2],
  ['Even one message feels *terrifying.:ice*', T(15) + 0.05, T(16, 8) - 0.15],
  ["What if she doesn't *feel the same?:ice*", T(16, 8) + 0.05, T(17, 12) - 0.05],
  ['One message changes *everything.:gold*', T(18) + 0.1, T(20) - 0.2],
  ["But you weren't the *only one.:pink*", T(20) + 0.08, T(21, 12) - 0.15],
  ['She feels it *too.:rose*', T(21, 12) + 0.05, T(23) - 0.15],
  ['Attraction becomes *connection.:gold*', T(23) + 0.06, T(24, 8) - 0.15],
  ['Touch can release *oxytocin.:pink*', T(24, 8) + 0.05, T(26) - 0.15],
  ['Helping you build a deeper *bond.:violet*', T(26) + 0.05, T(27) - 0.1],
  ["And that's how your *love story:pink* begins.", T(32) + 0.1, 61, { y: 1380 }],
];

function shotAt(t) { for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s; return SHOTS[SHOTS.length - 1]; }

module.exports = { SHOTS, CAPS, shotAt };

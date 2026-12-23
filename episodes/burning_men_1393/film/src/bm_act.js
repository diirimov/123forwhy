// ============================================================================
// THE BURNING MEN · acting. Expressions for the house face rig as key-framed tracks, musical blinks, light set-ups.
// ============================================================================
'use strict';
const EX = {
    calm: { smile: 0.12, open: 0, browIn: 0, browOut: 0, lidU: 1 },
    joy: { smile: 0.95, open: 0.34, cheek: 0.7, browOut: 0.25, browIn: 0.1, lidU: 0.95, lidL: 0.25, upper: 0.25 },
    laugh: { smile: 1.05, open: 0.86, cheek: 1, browOut: 0.42, browIn: 0.3, lidU: 0.74, lidL: 0.5, upper: 0.55, wide: 0.2 },
    grin: { smile: 0.8, open: 0.10, cheek: 0.55, browOut: 0.2, lidU: 0.94, lidL: 0.2 },
    crook: { smile: 0.74, open: 0.03, cheek: 0.5, skew: 1.6, browInL: 0.25, browOut: 0.22, lidU: 0.9, lidL: 0.12 },
    awe: { smile: 0.42, open: 0.22, browOut: 0.6, browIn: 0.45, lidU: 1.22, pupil: 1.12 },
    soft: { smile: 0.34, open: 0.02, cheek: 0.2, browOut: 0.12, lidU: 0.94 },
    terror: { browIn: 1.25, browPinch: 0.95, lidU: 1.62, open: 1.02, wide: 0.42, sad: 0.25, upper: 0.42, pupil: 0.6, nose: 0.7, wet: 0.7, smile: 0 },
    pain: { browIn: 1.2, browPinch: 1.1, lidU: 0.82, lidL: 0.55, open: 0.85, wide: 0.7, sad: 0.4, upper: 0.8, pupil: 0.65, nose: 1, wet: 0.7, smile: 0 },
    gasp: { browIn: 1.1, browOut: 0.7, browPinch: 0.5, lidU: 1.5, open: 0.62, wide: 0.05, sad: 0.2, pupil: 0.7, smile: 0, wet: 0.4 },
    dread: { browIn: 0.9, browPinch: 0.7, lidU: 1.3, open: 0.22, sad: 0.35, pupil: 0.75, smile: 0, wet: 0.4 },
};
const exT = (t, K) => { const o = track(t, K); return Object.assign({}, o); };
function exLive(e, t, seed, o = {}) { const b = o.blink === 0 ? 0 : gzBlink(t, seed), s = gzSacc(t, seed); e.blink = Math.max(e.blink || 0, b); e.lookX = clamp((e.lookX || 0) + (s[0] || 0) * 0.10, -1, 1); e.lookY = clamp((e.lookY || 0) + (s[1] || 0) * 0.08, -1, 1); return e; }
const LTF = { x: 0.72, rim: '#ff9a3a', rimK: 1.0, amb: '#3a1624', sh: 1.05, glint: '#ffc46a' };             // inside the fire
const LTB = { x: 0.6, rim: '#ffd28e', rimK: 0.65, amb: '#3c2238', sh: 0.9, glint: '#ffe2ae' };               // the ball
const LTC = { x: 0.7, rim: '#ffc070', rimK: 0.6, amb: '#2c1c26', sh: 1.05, glint: '#ffd9a0' };               // the chamber

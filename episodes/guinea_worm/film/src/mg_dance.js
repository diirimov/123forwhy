// ============================================================================
// THE DEAD QUEEN'S DANCE · V2 choreography: weight-transfer dancing for mg_body.js figures.
//
// Every style is built on one stepping engine (stepper):
//   * feet are PLANTED: a foot only moves while it is in the air; it leaves the ground heel first (push-off)
//     and lands on a contact time (the beat grid, or a list of musical events such as woodblock hits)
//   * the pelvis travels over the standing foot after each contact (weight transfer), the free hip drops,
//     the ribcage counter-shifts and counter-tilts (contrapposto), the knees absorb the landing (dip) and
//     the body rises through the swing (anticipation of the next contact)
//   * arms run a little later than the legs (overlapping action); mgSecondary adds the follow-through
// Styles: sway (trance), tremble (first symptoms), stamp (kitsika stamping), wings (lamba spread), whirl (spin),
//   possessed (frenzy), clap (step-touch), march (procession, travelling), exhausted, unison (shared routine).
// ============================================================================
'use strict';

const _grid = {};
function beatGrid(per, off = 0) {
    const k = per.toFixed(5) + '_' + off.toFixed(4); if (_grid[k]) return _grid[k];
    const L = []; for (let x = off - per * 8; x < BM.duration + 8; x += per) L.push(x); return (_grid[k] = L);
}
const bump = (u, c, w) => Math.exp(-((u - c) / w) * ((u - c) / w));

// contacts: sorted times; returns the stepping state at t
function stepper(t, C, o = {}) {
    let i = evIdx(C, t); if (i < 0) i = 0;
    const c0 = C[i], c1 = C[i + 1] ?? c0 + 0.5, dur = Math.max(0.05, c1 - c0), u = clamp((t - c0) / dur);
    const par = (i + (o.parity || 0)) % 2;
    const sup = par === 0 ? -1 : 1;                 // the foot that landed at c0 (-1 = left)
    const width = o.width ?? 40, us = o.us ?? 0.3;
    const plant = (side, m) => side * width + (o.pat ? o.pat(m, side) : 0) + (o.travel ? o.travel(C[m] ?? c0, side) : 0);
    const supX = plant(sup, i), swFrom = plant(-sup, i - 1), swTo = plant(-sup, i + 1);
    const v = clamp((u - us) / (1 - us));
    const lift = (o.lift ?? 30) * (o.liftMod ? o.liftMod(i + 1) : 1);
    let ly;
    if (o.shape === 'stamp') ly = v < 0.5 ? easeOut(v / 0.5, 2) : 1 - Math.pow((v - 0.5) / 0.5, 2.2);
    else ly = Math.sin(v * Math.PI);
    const swX = lerp(swFrom, swTo, easeInOut(v, 2)) + (o.swingIn ?? 0) * Math.sin(v * Math.PI) * sup;   // the swing foot passes under the body
    const swY = u < us ? 0 : -ly * lift;
    const preHeel = u < us ? easeIn(u / us, 2) : 1;  // heel peels off before toe-off
    const heelSw = (o.flatFoot ? 0 : preHeel) * (u < us ? 0.8 : 0.6);
    // weight: from the old foot to the new standing foot during the first third of the beat
    const e = easeInOut(clamp(u / (o.transfer ?? 0.38)), 2);
    const W = sup * (2 * e - 1);
    const feet = {};
    feet[sup < 0 ? 'footL' : 'footR'] = [supX, 0];
    feet[sup < 0 ? 'footR' : 'footL'] = [swX, swY];
    feet[sup < 0 ? 'heelL' : 'heelR'] = (o.supHeel ?? 0) * bump(u, 0.65, 0.25);
    feet[sup < 0 ? 'heelR' : 'heelL'] = heelSw;
    const mid = (feet.footL[0] + feet.footR[0]) / 2;
    const absorb = bump(u, 0.14, 0.12) * (u > 0 ? 1 : 0);
    const rise = bump(u, 0.62, 0.2);
    return Object.assign(feet, { i, u, v, sup, W, mid, absorb, rise, ly: swY ? ly : 0, c0, c1, dur });
}
function swingSide(st) { return -st.sup; }

// ---------------------------------------------------------------- the generic body on top of a stepper state
function bodyFrom(st, k, o = {}) {
    const sh = (o.shift ?? 26) * k, depth = (o.depth ?? 26) * k, rise = (o.riseAmt ?? 12) * k, base = o.crouch ?? 14;
    const W = st.W;
    return {
        footL: st.footL, footR: st.footR, heelL: st.heelL, heelR: st.heelR,
        hipX: st.mid + W * sh, bob: base + st.absorb * depth - st.rise * rise,
        hipRot: -W * (o.hipRot ?? 0.12) * k,
        chestRot: W * (o.chestRot ?? 0.08) * k,
        chestX: -W * sh * (o.counter ?? 0.55),
        lean: -W * 0.025 * k,
        liftAny: st.ly * 30,
        pitch: st.absorb * (o.nod ?? 0.08) * k,
    };
}

// ---------------------------------------------------------------- faces (the emotional arc)
const EMO = {
    calm: {},
    confusion: { browIn: 0.55, browL: 0.35, browR: -0.1, lidL: 1.05, lidR: 0.95, mouthOpen: 0.08 },
    worry: { browIn: 0.85, browOut: 0.15, lidL: 0.95, lidR: 0.95, mouthOpen: 0.06 },
    fear: { browIn: 0.95, browOut: 0.85, lidL: 1.3, lidR: 1.3, pupil: 0.7, mouthOpen: 0.28, mouthWide: 0.15 },
    terror: { browIn: 1, browOut: 1, lidL: 1.45, lidR: 1.45, pupil: 0.5, mouthOpen: 0.6, mouthWide: 0.3 },
    trance: { lidL: 0.42, lidR: 0.42, browOut: 0.25, mouthOpen: 0.14, smile: 0.12, lookY: -0.35, pupil: 1.2 },
    frenzy: { lidL: 1.2, lidR: 1.2, browOut: 0.7, browIn: 0.3, mouthOpen: 0.55, mouthWide: 0.45, smile: 0.25, pupil: 0.75 },
    ecstasy: { lidL: 0.35, lidR: 0.35, browOut: 0.6, mouthOpen: 0.45, smile: 0.35, lookY: -0.6 },
    exhaustion: { lidL: 0.4, lidR: 0.4, lidLow: 0.25, browIn: 0.55, mouthOpen: 0.32, lookY: 0.4 },
    anger: { browDown: 0.95, browIn: 0.6, lidL: 0.82, lidR: 0.82, mouthWide: 0.3, jaw: 0.2 },
    contempt: { browDown: 0.4, browL: 0.5, lidL: 0.75, lidR: 0.7, smile: 0.12 },
    awe: { browOut: 0.95, browIn: 0.3, lidL: 1.25, lidR: 1.25, mouthOpen: 0.35, lookY: -0.6, pupil: 1.25 },
    grief: { browIn: 1, browOut: 0.1, lidL: 0.6, lidR: 0.6, tear: 0.6, mouthOpen: 0.14, lookY: 0.3 },
    stern: { browDown: 0.5, browIn: 0.2, lidL: 0.85, lidR: 0.85 },
};
// set the face: m is a preset name, {a, b, k} for a blend, or an object; scales by k
function emote(p, m, k = 1) {
    if (!m) return p;
    let E = typeof m === 'string' ? EMO[m] : m;
    if (m && m.a) { const A = EMO[m.a] || {}, Bq = EMO[m.b] || {}; E = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(Bq)])) {
        const d = (key.startsWith('lid') || key === 'pupil') ? 1 : 0; E[key] = lerp(A[key] ?? d, Bq[key] ?? d, m.k); } }
    for (const key in E) {
        const d = (key.startsWith('lid') && key !== 'lidLow') || key === 'pupil' ? 1 : 0;
        p[key] = d + (E[key] - d) * k + (key === 'lookY' || key === 'lookX' ? (p[key] || 0) * 0.5 : 0);
    }
    p.smile = Math.min(p.smile || 0, (E.smile ?? 0) + 0.05);    // the old rig's default grin is gone
    return p;
}

// ---------------------------------------------------------------- arms (chest space; y down)
const A = (x, y, side, bend) => ({ ik: [x, y], bend: bend ?? (y > -70 ? -side : side) });
const lerpA = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// ---------------------------------------------------------------- styles
const STY = {};
// trance: half-time weight shifts, rolling hips and shoulders, floating arms with soft wrists, the head lolling
STY.sway = (t, P, k, o) => {
    const C = beatGrid(BEAT * 2, o.off ?? 0), st = stepper(t, C, { width: 46, lift: 14 * k, us: 0.45, transfer: 0.55 });
    const p = bodyFrom(st, k, { shift: 34, depth: 16, riseAmt: 8, hipRot: 0.16, chestRot: 0.1, counter: 0.7 });
    const ta = t - 0.12, ph = ta / (BEAT * 4) * TAU + P.seed;
    const wl = Math.sin(ph), wr = Math.sin(ph + 1.3);
    p.armL = A(-170 - 30 * wl * k, 110 - 60 * k - 50 * wl * k, -1); p.armR = A(170 + 30 * wr * k, 110 - 60 * k - 50 * wr * k, 1);
    p.handL = { curl: [0.1, 0.15, 0.25, 0.3, 0.2], spread: 0.25, rot: -0.4 + 0.5 * wl }; p.handR = { curl: [0.1, 0.15, 0.25, 0.3, 0.2], spread: 0.25, rot: 0.4 - 0.5 * wr };
    p.head = st.W * 0.14 * k + Math.sin(ph * 0.5) * 0.06; p.pitch = (p.pitch || 0) - 0.12 * k; p.neck = st.W * 0.05;
    p.shL = Math.max(0, -st.W) * 0.4; p.shR = Math.max(0, st.W) * 0.4;
    p.handDrag = 0.9; p.headLoose = 1.6;
    return p;
};
// tremble: feet glued, shaking knees and hands on the shaker 16ths, a stumble step on each woodblock
STY.tremble = (t, P, k, o) => {
    const C = o.steps || beatGrid(BEAT * 4, o.off ?? 0), st = stepper(t, C, { width: 38, lift: 16 * k, us: 0.65, transfer: 0.3 });
    const p = bodyFrom(st, k * 0.7, { shift: 18, depth: 30, riseAmt: 4, crouch: 22 });
    const sh = accentList(EVT('shk'), t, { antic: 0.02, decay: 0.05, dip: 0.3 }) * k;
    const nz = (a) => (hash(Math.floor(t / S16) * 7.1 + a + P.seed) - 0.5);
    p.bob += sh * 6; p.hipX += nz(1) * 5 * k;
    const hx = nz(2) * 14 * k, hy = nz(3) * 12 * k;
    p.armL = A(-46 + hx, -14 + hy, -1); p.armR = A(56 - hx, 4 - hy, 1);
    p.handL = { curl: [0.5, 0.4, 0.5, 0.6, 0.5], spread: 0.15, rot: -0.9 + nz(4) * 0.3 * k }; p.handR = { curl: [0.6, 0.5, 0.6, 0.7, 0.5], spread: 0.1, rot: 0.9 + nz(5) * 0.3 * k };
    p.head = nz(6) * 0.05 * k + Math.sin(t * 2.3 + P.seed) * 0.06; p.pitch = 0.06; p.chestY = 8 * k; p.shL = 0.3 * k; p.shR = 0.3 * k;
    p.handDrag = 0.2; p.headLoose = 0.6;
    return p;
};
// stamp (kitsika): a high knee on every beat, the stamp lands on the kick, the torso hunches into it, fists pump down
STY.stamp = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0), st = stepper(t, C, { width: 44, lift: 92 * k, us: 0.18, shape: 'stamp', transfer: 0.25, flatFoot: true, swingIn: 10 });
    const p = bodyFrom(st, k, { shift: 22, depth: 40, riseAmt: 18, hipRot: 0.1, chestRot: 0.12, nod: 0.18 });
    const up = st.ly, sw = swingSide(st);
    p.hipRot += sw * up * 0.12 * k;                         // the lifting hip hikes
    p.chestY = st.absorb * 22 * k; p.lean += sw * up * 0.04;
    // contralateral arms: the arm opposite the lifted knee punches down at the stamp, the other swings back up
    const ta = clamp(st.u - 0.06);
    const pump = bump(ta, 0.12, 0.12), recov = Math.sin(clamp(ta) * Math.PI);
    const aDown = sw * -1;   // side of the punching arm
    const hand = (side) => side === aDown ? A(side * (70 + 30 * recov), 200 - 90 * recov * k + 20 * pump, side) : A(side * (130 - 20 * up), -40 + 120 * pump - 110 * up * k, side);
    p.armL = hand(-1); p.armR = hand(1);
    p.handL = H_FIST; p.handR = H_FIST;
    p.head = -st.W * 0.05; p.pitch += 0.06 * k;
    p.shL = (aDown === -1 ? 0.4 : -0.1) * k * up; p.shR = (aDown === 1 ? 0.4 : -0.1) * k * up;
    p.handDrag = 0.6;
    return p;
};
// wings: the lamba held out between the hands, slow wingbeats on the 2-beat cycle, a full turn every second bar
STY.wings = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0), st = stepper(t, C, { width: 40, lift: 30 * k, us: 0.35, transfer: 0.4 });
    const p = bodyFrom(st, k, { shift: 24, depth: 24, riseAmt: 14 });
    const ta = t - 0.09 - P.lag, ph = ta / (BEAT * 2) * TAU;
    const beatW = Math.sin(ph), elbowLead = Math.sin(ph + 0.6);
    // wings: the elbows lead, the hands follow (wrist drag) — the arm curves like a wing on the way up and down
    p.armL = A(-225 - 15 * beatW, 10 - 90 * beatW * k, -1, 1); p.armR = A(225 + 15 * beatW, 10 - 90 * beatW * k, 1, -1);
    p.handL = { curl: [0.6, 0.7, 0.75, 0.8, 0.6], spread: 0, rot: 0.3 * elbowLead }; p.handR = { curl: [0.6, 0.7, 0.75, 0.8, 0.6], spread: 0, rot: -0.3 * elbowLead };
    p.chestY = -beatW * 6 * k; p.pitch = (p.pitch || 0) - beatW * 0.08 * k;
    p.lamba = 'held';
    // the turn: beats 3-4 of every other bar
    const bar = Math.floor((t + 1e-4) / BAR), bu = (t - bar * BAR) / BAR;
    if ((bar + (o.turnPar ?? 0)) % 2 === 1 && bu > 0.5 && o.turn !== false) { const a = easeInOut((bu - 0.5) / 0.5, 2) * TAU; p.sx = Math.cos(a); p.yaw = Math.sin(a) * 0.8; p.flare = Math.sin(a / 2) * 0.35 * k; }
    p.handDrag = 0.8; p.headLoose = 1.2;
    return p;
};
// whirl: continuous spin on quick steps, the dress flares, arms open and trailing
STY.whirl = (t, P, k, o) => {
    const C = beatGrid(BEAT / 2, o.off ?? 0), st = stepper(t, C, { width: 30, lift: 20 * k, us: 0.3 });
    const p = bodyFrom(st, k, { shift: 10, depth: 12, riseAmt: 8 });
    const a = (t - (o.t0 || 0)) / (BEAT * 2) * TAU * (o.dir || 1);
    p.sx = Math.cos(a); p.yaw = Math.sin(a) * 0.7; p.flare = (0.45 + 0.25 * Math.abs(Math.sin(a))) * k;
    const op = 0.7 + 0.3 * Math.sin(a * 0.5);
    p.armL = A(-200 * op, -60 + 30 * Math.sin(a), -1); p.armR = A(200 * op, -100 - 30 * Math.sin(a), 1);
    p.handL = H_OPEN; p.handR = H_OPEN; p.pitch = -0.18 * k; p.head = 0.15 * Math.sin(a * 0.5);
    p.lamba = o.lamba || 'held'; p.handDrag = 1.0; p.headLoose = 1.4;
    return p;
};
// possessed: irregular, too-wide steps, arms flung overhead in alternation, the back arches and the head snaps back on bells
STY.possessed = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0);
    const st = stepper(t, C, { width: 52, lift: 64 * k, us: 0.22, shape: 'stamp', transfer: 0.2, pat: (m, s) => (hash(m * 3.7 + P.seed) - 0.5) * 60 * k, liftMod: m => 0.6 + hash(m * 1.3 + P.seed) * 0.8 });
    const p = bodyFrom(st, k, { shift: 34, depth: 44, riseAmt: 24, hipRot: 0.16, chestRot: 0.14, nod: 0.25 });
    const bell = Math.max(decayFrom('bell', t, 0.5), decayFrom('acc_drop', t, 0.6), decayFrom('acc_twist', t, 0.6), o.arch || 0);
    const sw = swingSide(st), up = st.ly;
    const fl = (side) => { const on = side === sw ? 1 : 0; const r = hash(st.i * 5.1 + side + P.seed);
        return lerpA([side * 150, 120], [side * (60 + r * 120), -280 + r * 40], clamp((on ? up : 0.35 * (1 - up)) * 1.2 * k + bell)); };
    const aL = fl(-1), aR = fl(1);
    p.armL = A(aL[0], aL[1], -1); p.armR = A(aR[0], aR[1], 1);
    p.handL = { curl: [0.05, 0, 0.1, 0.15, 0.1], spread: 0.5, rot: -0.3 }; p.handR = { curl: [0.05, 0, 0.1, 0.15, 0.1], spread: 0.5, rot: 0.3 };
    const shim = Math.sin(t / S16 * Math.PI) * 0.35 * k;
    p.shL = shim; p.shR = -shim;
    p.chestY = -bell * 16; p.pitch = (p.pitch || 0) - bell * 0.5 + st.absorb * 0.1; p.head = Math.sin(t * 7.3 + P.seed) * 0.12 * k + sw * up * 0.12;
    p.lean += Math.sin(t * 3.1 + P.seed) * 0.05 * k;
    p.handDrag = 0.9; p.headLoose = 2.0;
    return p;
};
// clap: step-touch side to side, the claps land on the clap track (hands meet in front of the chest)
STY.clap = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0);
    const st = stepper(t, C, { width: 34, lift: 22 * k, us: 0.35, pat: (m, s) => ((Math.floor(m / 2) % 2) ? 1 : -1) * 34 });
    const p = bodyFrom(st, k, { shift: 26, depth: 26, riseAmt: 10 });
    const cl = Math.max(accentList(EVT('clap'), t, { antic: 0.16, decay: 0.12, dip: 0.6 }), o.clapAll ? accent('beat', t, { antic: 0.16, decay: 0.12, dip: 0.6 }) : 0);
    const open = 1 - clamp(cl);
    p.armL = A(-24 - 120 * open, -10 - 30 * cl, -1); p.armR = A(24 + 120 * open, -10 - 30 * cl, 1);
    p.handL = { curl: [0.05, 0.05, 0.1, 0.1, 0.1], spread: 0.2, rot: -1.2 }; p.handR = { curl: [0.05, 0.05, 0.1, 0.1, 0.1], spread: 0.2, rot: 1.2 };
    p.head = -st.W * 0.08; p.pitch += cl * 0.05;
    return p;
};
// march: the procession step (travels with o.vx px/s), arms carry a load overhead or swing
STY.march = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0), s = o.s || 1, vx = o.vx || 0;
    const st = stepper(t, C, { width: 30, lift: 40 * k, us: 0.25, transfer: 0.35, travel: (tc, side) => vx ? ((tc + BEAT * 0.5) - t) * vx / s * 0.6 : 0 });
    const p = bodyFrom(st, k, { shift: 16, depth: 22, riseAmt: 10 });
    const sw = swingSide(st);
    if (o.carry) { p.armL = A(-70, -300, -1); p.armR = A(70, -300, 1); p.handL = H_GRIP; p.handR = H_GRIP; p.pitch = -0.05; }
    else { const g = Math.sin(st.u * Math.PI) * sw; p.armL = A(-90 + 40 * g, 150 - 30 * Math.abs(g), -1); p.armR = A(90 + 40 * g, 150 - 30 * Math.abs(g), 1); p.handL = H_REL; p.handR = H_REL; }
    p.lean += (vx > 0 ? 1 : vx < 0 ? -1 : 0) * 0.04;
    return p;
};
// exhausted: heavy half-time steps, knees deep, arms hanging and swinging, head down
STY.exhausted = (t, P, k, o) => {
    const C = beatGrid(BEAT * 2, o.off ?? 0), st = stepper(t, C, { width: 46, lift: 12, us: 0.5, transfer: 0.6 });
    const p = bodyFrom(st, 1, { shift: 30, depth: 30, riseAmt: 4, crouch: 46, hipRot: 0.1, chestRot: 0.14, counter: 0.3 });
    const g = Math.sin((t - 0.2) / (BEAT * 2) * Math.PI);
    p.armL = A(-80 + g * 30, 175, -1); p.armR = A(80 + g * 30, 175, 1); p.handL = H_REL; p.handR = H_REL;
    p.pitch = 0.32; p.head = st.W * 0.18; p.chestY = 22; p.shL = -0.3; p.shR = -0.3; p.lean += st.W * 0.05;
    p.handDrag = 1.2; p.headLoose = 2.2;
    return p;
};
// unison: one shared routine for a formation (half-bar blocks): stamp, wings up, spin, arms thrown up
STY.unison = (t, P, k, o) => {
    const seq = o.seq || ['stamp', 'possessed', 'stamp', 'whirl'];
    const blk = BAR / 2, q = Math.floor((t - (o.t0 || 0)) / blk), bu = (t - (o.t0 || 0)) / blk - q;
    const cur = seq[((q % seq.length) + seq.length) % seq.length], prv = seq[(((q - 1) % seq.length) + seq.length) % seq.length];
    const PP = Object.assign({}, P, { lag: 0, seed: 7 });
    const a = STY[cur](t, PP, k, Object.assign({}, o, { turn: false, t0: q * blk + (o.t0 || 0) }));
    if (bu < 0.18 && prv !== cur) return blendPoses(STY[prv](t, PP, k, Object.assign({}, o, { turn: false })), a, easeInOut(bu / 0.18, 2));
    return a;
};
// idle watcher: weight on one leg, occasional shift, arms folded or hanging (spectators, officials)
STY.stand = (t, P, k, o) => {
    const C = beatGrid(BAR * 2, (P.seed % 7) * 0.31), st = stepper(t, C, { width: 36, lift: 6, us: 0.7, transfer: 0.7 });
    const p = bodyFrom(st, 1, { shift: 14, depth: 4, riseAmt: 2, crouch: 6, hipRot: 0.08, chestRot: 0.05 });
    p.armL = A(-100, 165, -1); p.armR = A(100, 165, 1); p.handL = H_REL; p.handR = H_REL;
    p.handDrag = 0.3;
    return p;
};

function blendPoses(a, b, k) {
    const o = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const x = a[key], y = b[key];
        if (typeof x === 'number' && typeof y === 'number') o[key] = lerp(x, y, k);
        else if (Array.isArray(x) && Array.isArray(y)) o[key] = x.map((v, i) => lerp(v, y[i], k));
        else if (x && y && typeof x === 'object' && x.ik && y.ik) o[key] = { ik: [lerp(x.ik[0], y.ik[0], k), lerp(x.ik[1], y.ik[1], k)], bend: k < 0.5 ? x.bend : y.bend };
        else if (x && y && typeof x === 'object' && x.curl && y.curl) o[key] = { curl: x.curl.map((v, i) => lerp(v, y.curl[i], k)), spread: lerp(x.spread || 0, y.spread || 0, k), rot: lerp(x.rot || 0, y.rot || 0, k) };
        else o[key] = k < 0.5 ? (x ?? y) : (y ?? x);
    }
    if ((a.sx ?? 1) !== (b.sx ?? 1)) o.sx = lerp(a.sx ?? 1, b.sx ?? 1, k);
    return o;
}

// ---------------------------------------------------------------- entry: a pose function for mgPerson
// o: { style | styles:[[t0, style], ...], k, x, y, s, light, flip, emo, look (screen-direction -1..1), lamba, vx, carry, pose }
function dz(seed, o = {}) {
    const P = pers(seed);
    return tt => {
        const t = tt - P.lag * 0.6;
        let p;
        const k = typeof o.k === 'function' ? o.k(tt) : (o.k ?? 1);
        if (o.styles) {
            let j = 0; for (let i = 0; i < o.styles.length; i++) if (tt >= o.styles[i][0]) j = i;
            const [t0, s0] = o.styles[j]; p = STY[s0](t, P, k, o);
            const bl = o.blend ?? 0.35;
            if (j > 0 && tt - t0 < bl) p = blendPoses(STY[o.styles[j - 1][1]](t, P, k, o), p, easeInOut((tt - t0) / bl, 2));
        } else p = STY[o.style || 'sway'](t, P, k, o);
        p = P_(Object.assign(p, o.pose || {}));
        p.x = typeof o.x === 'function' ? o.x(tt) : (o.x || 0); p.y = o.y || 0; p.s = o.s || 1; p.light = o.light || LT.torch;
        if (o.flip) p.flip = true;
        if (o.sil) p.sil = o.sil;
        if (o.lamba) p.lamba = o.lamba;
        life(p, tt, P, { lookAt: o.look });
        const em = typeof o.emo === 'function' ? o.emo(tt) : o.emo;
        if (em) emote(p, em, o.emoK ?? 1); else p.smile = 0;
        if (o.after) o.after(p, tt);
        p.t = tt;
        return p;
    };
}

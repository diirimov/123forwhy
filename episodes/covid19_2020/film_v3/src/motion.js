// ============================================================================
// MOTION — the animation layer that replaces the old "rotate the arms on the beat" puppetry.
//   * personas: every character has its own energy, timing offset, groove feel, move set and blink rhythm
//   * a constant body groove: knee bounce, weight shift from foot to foot, hips against shoulders, head follow-through
//   * planted-feet walking (feet stay on the ground while the body passes over them)
//   * a move library with anticipation, snap and overshoot (clap, V-arms, pump, whirl, spin, hop, shimmy,
//     drummer, cymbal player, aulos player, spectator)
//   * life: blinks, saccades, breathing, micro head drift
//   All functions are pure in t, so any frame renders on its own.
// ============================================================================
'use strict';

const BEAT = BM.beat, BAR = BM.bar, S16 = BM.s16;
const _evc = {};
function EVT(name) { return _evc[name] || (_evc[name] = (BM.events[name] || []).map(e => e.t).sort((a, b) => a - b)); }
function evIdx(list, t) { let lo = 0, hi = list.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function lastEv(name, t) { const L = EVT(name), i = evIdx(L, t); return i < 0 ? -1e9 : L[i]; }
function nextEv(name, t) { const L = EVT(name), i = evIdx(L, t); return i + 1 < L.length ? L[i + 1] : 1e9; }
function countEv(name, t0, t) { const L = EVT(name); return evIdx(L, t) - evIdx(L, t0); }
function evsIn(name, a, b, filt) { return (BM.events[name] || []).filter(e => e.t >= a - 1e-6 && e.t < b - 1e-6 && (!filt || filt(e))); }
const SB = i => BM.bars[i];                     // bar start
const ST = (bar, step) => BM.bars[bar] + step * S16 + ((Math.floor(step) % 2 === 1) ? (BM.swing - 0.5) * 2 * S16 : 0);   // swung 16th, as the music

// ------------------------------------------------------------------ accent envelopes
// anticipation (pull back) -> snap -> damped overshoot. Returns roughly -dip..1.
function accentAt(t, te, o = {}) {
    const a = o.antic ?? 0.1, d = o.decay ?? 0.2, dip = o.dip ?? 0.22, w = o.wob ?? 2.0, snap = o.snap ?? 0.045;
    const x = t - te;
    if (x < -a || x > d * 6) return 0;
    if (x < 0) { const u = (x + a) / a; return -dip * Math.sin(u * Math.PI * 0.5); }
    if (x < snap) return lerp(-dip, 1, easeOut(x / snap, 2));
    const y = x - snap; return Math.exp(-y / d) * Math.cos(y * TAU * w * 0.5);
}
function accent(name, t, o = {}) {        // nearest event (so the anticipation of the next one is included)
    const nx = nextEv(name, t), ls = lastEv(name, t);
    return (nx - t < (o.antic ?? 0.1)) ? accentAt(t, nx, o) : accentAt(t, ls, o);
}
function accentList(list, t, o = {}) {
    let i = evIdx(list, t); const nx = i + 1 < list.length ? list[i + 1] : 1e9, ls = i >= 0 ? list[i] : -1e9;
    return (nx - t < (o.antic ?? 0.1)) ? accentAt(t, nx, o) : accentAt(t, ls, o);
}
function decayFrom(name, t, tau = 0.15) { const e = lastEv(name, t); return e < -1e8 ? 0 : Math.exp(-(t - e) / tau); }

// ------------------------------------------------------------------ hands & arms
const H_OPEN = { curl: [0.05, 0.05, 0.1, 0.15, 0.1], spread: 0.35 };
const H_REL = { curl: [0.3, 0.35, 0.4, 0.45, 0.3], spread: 0.1 };
const H_FIST = { curl: [0.95, 1, 1, 1, 0.8], spread: 0 };
const H_GRIP = { curl: [0.75, 0.8, 0.85, 0.85, 0.6], spread: 0 };
const H_POINT = { curl: [0.9, 0.0, 1, 1, 0.9], spread: 0 };
const H_CUP = { curl: [0.45, 0.5, 0.55, 0.55, 0.3], spread: 0.05 };
// arm(x, y, side): hand target in chest space; the elbow always bends outward (down-pointing arms and raised arms
// need opposite IK bend signs, which made arms cross in an X before)
const arm = (x, y, side) => ({ ik: [x, y], bend: y > -70 ? -side : side });
const REST_L = [-102, 170], REST_R = [102, 170];

// ------------------------------------------------------------------ persona
const MOVESETS = {
    ecstatic: ['vArms', 'clap', 'whirl', 'pump', 'spin', 'shimmy', 'hop'],
    gallus: ['whirl', 'vArms', 'spin', 'whirl', 'hop'],
    crowd: ['clap', 'pump', 'groove', 'vArms', 'shimmy', 'clap', 'hop'],
    shy: ['groove', 'clap', 'groove', 'sway'],
    watcher: ['watch', 'watch', 'clap', 'watch'],
};
function persona(seed, o = {}) {
    const r = rngFrom(seed * 9973 + 17);
    const P = {
        seed, energy: 0.7 + r() * 0.55, lag: (r() - 0.35) * 0.06, amp: 0.8 + r() * 0.45,
        feel: r() < 0.6 ? 'down' : 'up',                // knee bounce on the beat or on the off-beat
        hand: r() < 0.5 ? -1 : 1, stance: 34 + r() * 22,
        blink: 2.4 + r() * 2.6, blinkOff: r() * 7, gazeRate: 0.7 + r() * 1.2, gazeAmt: 0.5 + r() * 0.5,
        moveset: 'crowd', phrase: 2 + Math.floor(r() * 2), offset: Math.floor(r() * 4),
        headStyle: r(), shimmyAmt: r(), smile: r() * 0.6, rr: r,
        buddy: r() < 0.5 ? -1 : 1, glanceOff: r() * 8, expr: ['joy', 'joy', 'trance', 'cool', 'joy'][Math.floor(r() * 5)], idleStyle: Math.floor(r() * 4),
    };
    Object.assign(P, o);
    P.moves = o.moves || MOVESETS[P.moveset] || MOVESETS.crowd;
    return P;
}

// ------------------------------------------------------------------ life: blinks, gaze, breathing
function life(p, t, P, o = {}) {
    // blinks: one every ~P.blink s with jitter, sometimes a double blink; 120 ms close/open
    const k = Math.floor((t + P.blinkOff) / P.blink);
    let lid = 1;
    for (let j = k - 1; j <= k; j++) {
        const tb = j * P.blink - P.blinkOff + hash(j * 7.3 + P.seed) * P.blink * 0.5;
        const dts = [0, hash(j + P.seed * 3) < 0.25 ? 0.2 : null];
        for (const dt of dts) { if (dt === null) continue; const x = t - tb - dt; if (x > 0 && x < 0.14) lid = Math.min(lid, Math.abs(x - 0.06) / 0.06); }
    }
    lid = clamp(lid);
    p.lidL = Math.min(p.lidL ?? 1, lid); p.lidR = Math.min(p.lidR ?? 1, lid);
    // gaze: holds then quick saccades (stepwise noise), plus a target if given
    const gk = Math.floor(t * P.gazeRate + P.seed), gu = t * P.gazeRate + P.seed - gk;
    const g0 = [hash(gk * 3.1 + P.seed) - 0.5, hash(gk * 5.7 + P.seed) - 0.5], g1 = [hash((gk + 1) * 3.1 + P.seed) - 0.5, hash((gk + 1) * 5.7 + P.seed) - 0.5];
    const sw = easeInOut(clamp((gu - 0.85) / 0.15), 2);
    const gx = lerp(g0[0], g1[0], sw) * P.gazeAmt, gy = lerp(g0[1], g1[1], sw) * P.gazeAmt * 0.5;
    if (o.lookAt !== undefined) { p.lookX = clamp(o.lookAt + gx * 0.25, -1, 1); p.yaw = (p.yaw || 0) + o.lookAt * 0.35; }
    else { p.lookX = (p.lookX || 0) + gx; }
    p.lookY = (p.lookY || 0) + gy;
    // breathing + micro drift
    p.chestY = (p.chestY || 0) + Math.sin(t * TAU / (3.4 + P.energy)) * 2.2;
    p.head = (p.head || 0) + (fbm(t * 0.35, P.seed) - 0.5) * 0.06;
    return p;
}

// ------------------------------------------------------------------ the body groove (always under the moves)
function groove(t, P, k = 1) {
    const tt = t - P.lag, b = tt / BEAT;
    const e = P.energy * k;
    // knee bounce: a dip that lands on the beat ("down") or on the off-beat ("up"), with a soft rebound
    const ph = (P.feel === 'down' ? b : b + 0.5) % 1;
    const dipAt = q => Math.pow(Math.max(0, Math.cos((((q % 1) + 1) % 1) * Math.PI)), 3);
    const dip = dipAt(ph);
    const dipLate = dipAt(ph - 0.14);                                   // the head and shoulders arrive a little after the knees
    const bob = (dip * 22 - 6) * e * P.amp;
    // weight shift over two beats: the hips travel to the standing leg, the shoulders answer the other way
    const w = Math.sin((b / 2) * Math.PI + P.seed) * e;
    const fig8 = Math.sin(b * TAU + P.seed * 2) * 5 * e * P.amp;      // small hip figure-eight on every beat
    const st = P.stance;
    const footL = [-st + Math.min(0, w) * 6, -Math.max(0, w) * 7 * e], footR = [st + Math.max(0, w) * 6, -Math.max(0, -w) * 7 * e];
    return {
        bob, hipX: w * 22 * P.amp + fig8, chestX: -w * 11 * P.amp - fig8 * 0.5, lean: w * 0.03,
        spine: -w * 0.05,                                                // contrapposto: hips one way, chest curving back
        shL: Math.max(0, -w) * 0.5 + dipLate * 0.22 * e, shR: Math.max(0, w) * 0.5 + dipLate * 0.22 * e,
        head: -w * 0.07 + Math.sin(b * Math.PI + 0.6) * 0.035 * e, pitch: dipLate * 0.13 * e,
        footL, footR,
    };
}

// ------------------------------------------------------------------ moves
// each returns pose fields (absolute arms, offsets merged by addPose)
const MOVES = {
    groove(t, P, k) {
        const b = (t - P.lag) / BEAT, w = Math.sin(b / 2 * Math.PI + P.seed);
        return { armL: arm(REST_L[0] - 6 + w * 16, REST_L[1] - 18 + Math.abs(w) * 10, -1), armR: arm(REST_R[0] + 6 + w * 16, REST_R[1] - 18 + Math.abs(w) * 10, 1), handL: H_REL, handR: H_REL };
    },
    sway(t, P, k) {
        const b = (t - P.lag) / BEAT, w = Math.sin(b / 4 * Math.PI * 2 + P.seed);
        return { armL: { ik: [-250, -40 + w * 70 * k], bend: 1 }, armR: { ik: [250, -40 - w * 70 * k], bend: -1 }, handL: { ...H_OPEN, rot: w * 0.4 }, handR: { ...H_OPEN, rot: w * 0.4 }, lean: w * 0.08, head: w * 0.12, smile: 0.5, lidL: 0.7, lidR: 0.7 };
    },
    clap(t, P, k) {     // claps on the claps and the bell accents, arms swinging out between
        const L = EVT('clap'); const c = clamp(accentList(L, t - P.lag, { antic: 0.12, decay: 0.12, dip: 0.0, wob: 0 }));
        const open = 1 - c; const y = lerp(-20, -70, 0.5 + 0.5 * Math.sin((t / BEAT) * Math.PI)) * k;
        const yy = lerp(-118, -60, open) + (y + 45) * 0.5;   // hands meet in front of the chest, open out wide and low between claps (no akimbo)
        return { armL: { ik: [lerp(-44, -210, open), yy], bend: -1 }, armR: { ik: [lerp(44, 210, open), yy + 6 * Math.sin(t * 7)], bend: 1 }, handL: { ...H_OPEN, rot: -0.6 }, handR: { ...H_OPEN, rot: 0.6 }, smile: 0.6, mouthOpen: c * 0.25, pitch: c * 0.1 };
    },
    vArms(t, P, k) {    // high V; wrists roll with the bells, arms rise further on bell accents
        const tt = t - P.lag, bl = decayFrom('bell', tt, 0.22), roll = Math.sin(tt / BEAT * Math.PI + P.seed) * 22;
        const ac = accent('bell', tt, { antic: 0.08, decay: 0.18, dip: 0.15 });
        const hi = lerp(-120, -300, k) - ac * 30;
        return { armL: arm(-120 - roll, hi + roll * 0.4, -1), armR: arm(120 - roll, hi - roll * 0.4, 1), handL: H_OPEN, handR: H_OPEN, head: -roll * 0.004, pitch: -0.25 * k, smile: 0.7, mouthOpen: 0.15 + bl * 0.2, browOut: 0.3 };
    },
    pump(t, P, k) {     // one fist pumps on the kicks, the other hand on the hip
        const tt = t - P.lag, ac = accent('kick', tt, { antic: 0.08, decay: 0.12, dip: 0.3 });
        const side = P.hand;
        const up = arm(side * 70, lerp(-80, -300, k) - ac * 70, side), hip = arm(-side * 120, 120, -side);
        return side > 0 ? { armR: up, armL: hip, handR: H_FIST, handL: H_REL, pitch: ac * 0.25, mouthOpen: Math.max(0, ac) * 0.35, smile: 0.5 }
            : { armL: up, armR: hip, handL: H_FIST, handR: H_REL, pitch: ac * 0.25, mouthOpen: Math.max(0, ac) * 0.35, smile: 0.5 };
    },
    whirl(t, P, k) {    // the galli's ecstatic head whirl: head circles, arms out, hair flying
        const tt = t - P.lag, a = tt / (BEAT * 2) * TAU + P.seed;
        const ac = accent('bell', tt, { antic: 0.06, decay: 0.25, dip: 0.1 });
        return { head: Math.sin(a) * 0.42 * k, pitch: Math.cos(a) * 0.5 * k, lean: Math.sin(a) * 0.12 * k,
            armL: arm(-170 + Math.cos(a) * 30, -40 - ac * 60 + Math.sin(a) * 40, -1), armR: arm(170 + Math.cos(a) * 30, -40 - ac * 60 - Math.sin(a) * 40, 1),
            handL: H_OPEN, handR: H_OPEN, lidL: 0.35, lidR: 0.35, mouthOpen: 0.25, smile: 0.3 };
    },
    spin(t, P, k) {     // a full turn over two beats, every second bar
        const tt = t - P.lag, bar = Math.floor(tt / BAR), inBar = tt - bar * BAR;
        const turning = (bar + P.offset) % 2 === 0 && inBar > BAR / 2;
        const u = turning ? easeInOut((inBar - BAR / 2) / (BAR / 2), 2) : 0;
        const th = u * TAU, sx = Math.cos(th);
        return { sx: Math.max(0.12, Math.abs(sx)), flip: sx < 0, flare: Math.sin(u * Math.PI) * 1.1,
            armL: arm(-190, -30 - Math.sin(u * Math.PI) * 40, -1), armR: arm(190, -30 - Math.sin(u * Math.PI) * 40, 1), handL: H_OPEN, handR: H_OPEN,
            head: Math.sin(u * TAU) * 0.15, smile: 0.8, mouthOpen: Math.sin(u * Math.PI) * 0.3 };
    },
    shimmy(t, P, k) {   // shoulders alternate on the 8ths, hands on the hips
        const tt = t - P.lag, e = Math.sin(tt / (BEAT / 2) * Math.PI);
        const lo = Math.sin(tt / (BEAT * 2) * Math.PI);    // forearms in front of the chest, pumping with the shoulders; hands drift down and up over two beats
        return { shL: e * 0.9, shR: -e * 0.9, chestX: e * 12, hipX: -e * 8, armL: arm(-70 - e * 18, -50 + e * 30 + lo * 24, -1), armR: arm(70 - e * 18, -50 - e * 30 + lo * 24, 1),
            handL: { ...H_REL, rot: -0.3 + e * 0.3 }, handR: { ...H_REL, rot: 0.3 + e * 0.3 }, head: -e * 0.08, smile: 0.8, browOut: 0.4, mouthOpen: 0.12 };
    },
    hop(t, P, k) {      // jumps on the bell "ping" (the high note at step 14) with a squat before it
        const pings = EVT('ping'), tt = t - P.lag;
        const i = evIdx(pings, tt + 0.2), te = i >= 0 ? pings[i] : -9;
        const x = tt - te;
        let y = 0, squat = 0, lift = 0;
        if (x > -0.2 && x < 0) squat = Math.sin((x + 0.2) / 0.2 * Math.PI * 0.5) * 40;
        else if (x >= 0 && x < 0.34) { const u = x / 0.34; y = -Math.sin(u * Math.PI) * 120 * k; lift = Math.sin(u * Math.PI) * 30; squat = u > 0.85 ? (u - 0.85) / 0.15 * 30 : -10; }
        else if (x >= 0.34 && x < 0.5) squat = (1 - (x - 0.34) / 0.16) * 30;
        const up = clamp(-y / 120);
        const sw = Math.sin((tt - P.lag) / BEAT * Math.PI + P.seed) * (1 - up);     // between jumps the arms swing loosely with the groove
        const sq = squat / 40;                                                    // and pull back as the knees load
        return { y, bob: squat, armL: arm(lerp(-100 + sw * 34 - sq * 24, -130, up), lerp(172 - Math.abs(sw) * 26 - sq * 20, -300, up), -1), armR: arm(lerp(100 + sw * 34 + sq * 24, 130, up), lerp(172 - Math.abs(sw) * 26 - sq * 20, -300, up), 1), handL: up > 0.3 ? H_OPEN : H_REL, handR: up > 0.3 ? H_OPEN : H_REL,
            liftAll: lift, mouthOpen: up * 0.5, smile: 0.9, browOut: up * 0.6 };
    },
    watch(t, P, k) {    // spectator: arms folded / hand on hip, nods with the kick, cheers on the crash
        const tt = t - P.lag, nod = accent('kick', tt, { antic: 0.06, decay: 0.1, dip: 0.2 }) * 0.12 * P.energy;
        const ch = decayFrom('crash', tt, 0.5);
        const fold = P.seed % 2 === 0;
        const aL = ch > 0.2 ? arm(-80, lerp(60, -260, ch), -1) : fold ? arm(30, 40, -1) : arm(-120, 110, -1);
        const aR = ch > 0.2 ? arm(80, lerp(60, -260, ch), 1) : fold ? arm(-30, 46, 1) : arm(84, 150, 1);
        return { pitch: nod, armL: aL, armR: aR, handL: ch > 0.2 ? H_OPEN : fold ? H_REL : H_FIST, handR: ch > 0.2 ? H_OPEN : H_REL, mouthOpen: ch * 0.4, smile: 0.25 + ch * 0.5 };
    },
    drum(t, P, k) {     // tympanum held high in the left hand, struck by the right on kicks and doums
        const tt = t - P.lag;
        const L = (P._drumList || (P._drumList = [...EVT('kick'), ...EVT('doum')].sort((a, b) => a - b)));
        const ac = accentList(L, tt, { antic: 0.12, decay: 0.09, dip: 0.6, wob: 0 });
        const strike = clamp(ac), wind = clamp(-ac / 0.6);
        return { armL: arm(-40, -150, -1), handL: { ...H_GRIP, prop: 'tympanum', rot: -0.3 }, armR: arm(lerp(20, 120, wind), lerp(-120, -40, wind) - strike * 20, 1), handR: H_OPEN,
            drumHit: strike, head: wind * -0.08 + strike * 0.06, pitch: strike * 0.15, mouthOpen: strike * 0.2, smile: 0.4 };
    },
    cymbal(t, P, k) {   // bronze cymbals: wide on the up-beat, clash on claps and bell accents
        const tt = t - P.lag;
        const L = (P._cymList || (P._cymList = [...EVT('clap'), ...EVT('ping')].sort((a, b) => a - b)));
        const ac = accentList(L, tt, { antic: 0.16, decay: 0.14, dip: 0.9, wob: 0 });
        const close = clamp(ac), open = clamp(-ac / 0.9);
        const x = lerp(36, 150, Math.max(open, 1 - close)) ;
        return { armL: arm(-x, -60 - open * 40, -1), armR: arm(x, -60 - open * 40, 1), handL: { ...H_GRIP, prop: 'cymbal', rot: 0.2 }, handR: { ...H_GRIP, prop: 'cymbal', rot: -0.2 },
            cymFlash: close, cymTilt: open * 0.4, head: close * 0.1, pitch: -open * 0.15 + close * 0.12, lidL: 1 - close * 0.6, lidR: 1 - close * 0.6, smile: 0.5 };
    },
    aulos(t, P, k) {    // double pipe at the mouth; fingers lift on reed notes, body leans into long notes
        const tt = t - P.lag, n = decayFrom('reed', tt, 0.25);
        const sw = Math.sin(tt / BEAT * Math.PI) * 0.08;
        return { armL: arm(-84, 64, -1), armR: arm(90, 84, 1), handL: { ...H_GRIP, prop: 'aulosL', curl: [0.6, 0.2 + n * 0.5, 0.6, 0.7, 0.5] }, handR: { ...H_GRIP, prop: 'aulosR', curl: [0.6, 0.6, 0.2 + n * 0.5, 0.6, 0.5] },
            lean: sw - n * 0.05, head: sw * 0.5, pitch: -0.1 - n * 0.1, puff: 0.6, lidL: 0.6, lidR: 0.6 };
    },
};

// ------------------------------------------------------------------ pose arithmetic
const ADDKEYS = ['bob', 'hipX', 'chestX', 'chestY', 'lean', 'spine', 'head', 'pitch', 'yaw', 'shL', 'shR', 'y'];
function mergePose(base, mv) {           // base groove + move: offsets add, everything else the move sets
    const o = Object.assign({}, base);
    for (const k in mv) {
        if (ADDKEYS.includes(k)) o[k] = (o[k] || 0) + mv[k];
        else o[k] = mv[k];
    }
    if (mv.liftAll) { o.footL = [o.footL[0], o.footL[1] - mv.liftAll]; o.footR = [o.footR[0], o.footR[1] - mv.liftAll]; }
    return o;
}
function lerpVal(a, b, k) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerpVal(v, b[i], k));
    if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? lerpVal(a[key], b[key], k) : (k < 0.5 ? (key in a ? a[key] : b[key]) : (key in b ? b[key] : a[key])); return o; }
    return k < 0.5 ? a : b;
}
function blendPose(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? lerpVal(a[key], b[key], k) : (key in b ? (k > 0.5 ? b[key] : a[key] ?? b[key]) : a[key]); return o; }

// which move a persona dances at t: changes every P.phrase bars (personal offset), 0.3 s blend
function moveAt(P, t, list) {
    const L = list || P.moves, ph = P.phrase * BAR;
    const tt = t + P.offset * BAR * 0.5 + P.seed * 0.37;
    const i = Math.floor(tt / ph), u = tt - i * ph;
    const pick = j => L[Math.floor(hash(j * 13.1 + P.seed * 1.7) * L.length) % L.length];
    return { cur: pick(i), prev: pick(i - 1), k: clamp(u / 0.3) };
}

// main entry: a dancer pose at t. o: { move (force), k intensity, lookAt, x, y, s, light, face... }
function dancer(t, P, o = {}) {
    const k = o.k ?? 1;
    const base = groove(t, P, o.grooveK ?? k);
    let mv;
    if (o.move) mv = MOVES[o.move](t, P, k);
    else {
        const m = moveAt(P, t, o.moves);
        const A = MOVES[m.cur](t, P, k);
        mv = m.k < 1 ? blendPose(MOVES[m.prev](t, P, k), A, easeInOut(m.k, 2)) : A;
    }
    const p = P_(Object.assign(mergePose(base, mv), o.pose || {}));
    p.x = (o.x || 0); p.y = (o.y || 0) + (mv.y || 0) * (o.s || 1); p.s = o.s || 1; if (o.light) p.light = o.light;
    if (o.flip !== undefined && !mv.flip) p.flip = o.flip;
    if (mv.flip) p.flip = o.flip ? !mv.flip : mv.flip;
    p.smile = Math.max(p.smile || 0, P.smile * 0.6);
    respond(p, t, P, o);
    return life(p, t, P, o);
}
// shared reactions: big hits lift the whole body, faces respond, and neighbours glance at each other
function respond(p, t, P, o = {}) {
    const tt = t - P.lag * 0.5;
    const hit = Math.max(decayFrom('crash', tt, 0.35), decayFrom('impact', tt, 0.4));
    const calm = !!o.calm;     // listeners / serious scenes: react with the body and brows, never a forced smile
    if (hit > 0.01) { p.bob = (p.bob || 0) - hit * (calm ? 6 : 16); p.pitch = (p.pitch || 0) - hit * (calm ? 0.06 : 0.16); p.browOut = Math.max(p.browOut || 0, hit * (calm ? 0.5 : 0.8)); if (!calm) { p.mouthOpen = Math.max(p.mouthOpen || 0, hit * 0.45); p.smile = Math.max(p.smile || 0, hit * 0.8); } }
    const bl = decayFrom('ping', tt, 0.25); if (bl > 0.01) p.browOut = Math.max(p.browOut || 0, bl * 0.45);
    // personality
    if (calm) { /* keep the scene's expression */ }
    else if (P.expr === 'trance') { p.lidL = Math.min(p.lidL ?? 1, 0.55); p.lidR = Math.min(p.lidR ?? 1, 0.55); p.head = (p.head || 0) + 0.05; p.smile = Math.max(p.smile || 0, 0.35); }
    else if (P.expr === 'cool') { p.browL = (p.browL || 0) + 0.25; p.smile = Math.max(p.smile || 0, 0.45); }
    else { p.smile = Math.max(p.smile || 0, 0.6); }
    // glance at a neighbour for about a bar every few bars (not when the scene directs the gaze)
    if (o.lookAt === undefined && !o.noGlance) {
        const per = 3 * BAR + (P.seed % 3) * BAR, u = ((t + P.glanceOff) % per) / per, win = clamp(Math.min((u - 0.55) / 0.06, (0.85 - u) / 0.06));
        if (win > 0) { p.lookX = (p.lookX || 0) + P.buddy * 0.9 * win; p.yaw = (p.yaw || 0) + P.buddy * 0.22 * win; p.head = (p.head || 0) + P.buddy * 0.06 * win; if (!calm) p.smile = Math.max(p.smile || 0, 0.5 + 0.4 * win); p.browOut = Math.max(p.browOut || 0, 0.3 * win); }
    }
    return p;
}
function P_(o) { const p = P(o); p.pray = false; return p; }

// ------------------------------------------------------------------ walking with planted feet
// path: X(t) world x of the pelvis (px), y ground (px). step: seconds per step (default one beat).
// returns pose fields; feet are in the character's local units (divide by scale).
function walk(t, P, o) {
    const X = o.X, s = o.s || 1, step = o.step || BEAT, t0 = o.t0 ?? 0, dir = Math.sign(X(t + 0.05) - X(t - 0.05)) || (o.dir || 1);
    const tt = t - P.lag * 0.5;
    const n = Math.floor((tt - t0) / step), u = ((tt - t0) / step) - n;
    // foot of parity q lands at times T(n) for n%2==q; planted position = X(T) + dir * reach
    const reach = (o.reach ?? 0.3) * Math.abs(X(t0 + step) - X(t0)) + 6;
    const T = m => t0 + m * step;
    const footWorld = (q) => {
        // the foot q's last landing m (m%2==q, m<=n) and its next landing m+2
        let m = n - ((n - q) % 2 + 2) % 2;
        const land = X(T(m)) + dir * reach, nextLand = X(T(m + 2)) + dir * reach;
        // stance from T(m) to T(m+1)+0.15step, swing until T(m+2)
        const ts = (tt - T(m)) / step;
        if (ts < 1.15) return [land, 0];
        const v = clamp((ts - 1.15) / 0.85);
        const e = easeInOut(v, 2);
        return [lerp(land, nextLand, e), -Math.sin(v * Math.PI) * (o.lift ?? 34)];
    };
    const fl = footWorld(0), fr = footWorld(1);
    const x = X(t);
    const sideL = -(o.width ?? 26), sideR = (o.width ?? 26);
    const fs = o.foreshorten ?? 0.38;
    const footL = [(fl[0] - x) / s * fs + sideL, fl[1]], footR = [(fr[0] - x) / s * fs + sideR, fr[1]];
    if (footL[0] > footR[0] - 24) { const m = (footL[0] + footR[0]) / 2; footL[0] = m - 12; footR[0] = m + 12; }   // never scissor
    // stance foot = the one that most recently landed
    const stanceLeft = n % 2 === 0;
    const bob = (Math.abs(Math.cos(u * Math.PI)) * 16 - 8) * (o.bounce ?? 1);     // lowest at contact
    const sway = (stanceLeft ? -1 : 1) * Math.sin(u * Math.PI) * 15;
    const swing = Math.cos((tt - t0) / step * Math.PI) * (o.armSwing ?? 1);       // arms opposite to the legs
    return {
        footL, footR, bob, hipX: sway, chestX: -sway * 0.45 + swing * 4 * dir, lean: dir * 0.05 * (o.leanK ?? 1), spine: -sway * 0.002,
        shL: stanceLeft ? 0.25 : -0.1, shR: stanceLeft ? -0.1 : 0.25,
        armL: arm(-104 + swing * 30 * dir, 172 - Math.max(0, swing) * 24, -1), armR: arm(104 - swing * 30 * dir, 172 - Math.max(0, -swing) * 24, 1),
        head: -sway * 0.005, pitch: -bob * 0.006 + 0.03, yaw: dir * 0.35 * (o.yawK ?? 1),
    };
}

// a whole walker pose (persona + life)
function walker(t, P, o) {
    const w = walk(t, P, o);
    const p = P_(Object.assign(w, o.pose || {}));
    p.x = o.X(t); p.y = o.y; p.s = o.s || 1; if (o.light) p.light = o.light;
    p.flip = o.flip ?? false;
    return life(p, t, P, o);
}

// standing idle with weight shifts (for listeners, merchants, guards)
function idle(t, P, o = {}) {
    const g = groove(t, P, (o.k ?? 0.3));
    const nod = accent('kick', t - P.lag, { antic: 0.05, decay: 0.12, dip: 0.1 }) * 0.04 * (o.k ?? 0.3) / 0.3;
    // each listener has a resting habit: arms down, hands clasped, a hand on the hip, or arms folded
    const st = o.style ?? P.idleStyle;
    const AR = [[arm(...REST_L, -1), arm(...REST_R, 1)], [arm(-24, 150, -1), arm(24, 156, 1)], [arm(-124, 112, -1), arm(...REST_R, 1)], [arm(30, 40, -1), arm(-30, 46, 1)]][st] || [arm(...REST_L, -1), arm(...REST_R, 1)];
    const arms = { armL: AR[0], armR: AR[1], handL: st === 2 ? H_FIST : H_REL, handR: H_REL };
    const p = P_(Object.assign(g, arms, { pitch: (g.pitch || 0) + nod }, o.pose || {}));
    p.x = o.x || 0; p.y = o.y || 0; p.s = o.s || 1; if (o.light) p.light = o.light; if (o.flip !== undefined) p.flip = o.flip;
    if (!o.noReact) respond(p, t, P, Object.assign({ noGlance: o.lookAt !== undefined, calm: true }, o));
    return life(p, t, P, o);
}
function noteOn(name, t, tau = 0.1) { return decayFrom(name, t, tau); }

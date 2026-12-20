// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · V3, the corridor (15.2174-22.6087), fork B.
// What he imagines vs what happens:
//   b1 15.217-17.826  SUBJECTIVE POV down the corridor, walking (steps on the kicks): the people ahead are busy with
//                     each other, then one by one their heads turn to him (15.65, 15.78, 15.9, 16.1, 16.3, 16.52), two
//                     girls whisper with their eyes on him (16.09), a pair giggles on the glock (16.956); on the bar
//                     (17.391) his eyes drop to the floor and his steps slow
//   b2 17.826-18.696  POV, longer lens: Maya by the window looks up from her phone, her face lights up, she waves his
//                     way (the wave on the lead notes 17.826 / 18.261); her eyes are a little past him
//   b3 18.696-19.130  the reverse, close: hope; a small lopsided smile, his right hand comes up in a shy wave; deep
//                     behind him, soft, a boy (Ethan) is running up the corridor toward the lens
//   b4 19.130-20.435  over Maya's shoulder (her back soft in the foreground): Ethan runs past him and into her hug (lands
//                     on the lead note 20.0); his hand hangs in the air, the smile dies, the hand changes course into
//                     his hair (20.08)
//   b5 20.435-21.739  close, from low on his right: the cringe on the giggle (20.435), the hand slides to the back of
//                     his head and rubs (20.75), drops (21.25), a breath out, eyes down, he turns away to the door
//   b6 21.739-22.609  OBJECTIVE: high and wide behind him, natural colour, deep focus: nobody noticed; everyone is busy
//                     with their own lives (Maya and Ethan walk off talking, phones, a locker, a chat); he slips into B10
// Globals here are prefixed s3b / S3B.
// ============================================================================
'use strict';
saClearShots(15.2174, 22.6087);
const S3B_T0 = 15.2174, S3B_STOP = [17.391, 18.261];
// ---------------------------------------------------------------- the new faces
const S3B_CAST = (() => {
    const pickArr = (a, k) => a[((k * 7919) >>> 0) % a.length];
    const mk = (seed, female, over) => saStudent(seed, { female, over: Object.assign({ legs: pickArr(SA_LEGCOL, seed), shoeCol: pickArr(['#ecebe6', '#2a2a2e', '#8a6a48', '#c8c8cc', '#e8e2d6'], seed * 3) }, over || {}) });
    return {
        // Maya: warm, open; a coral hoodie, dark hair up in a bun
        maya: mk(4401, true, { name: 'Maya', hair: 'bun', hairCol: '#2a1a12', skin: TT_SKIN.s2, top: 'hoodie', hoodCol: '#de8a6c', iris: '#3a2010', w: 0.88, jawW: 0.82, lipT: 1.1, freckles: 0, glasses: undefined, hoop: false, eyeS: 1.06 }),
        // Ethan: tall, easy; sandy quiff, a teal hoodie
        ethan: mk(4402, false, { name: 'Ethan', hair: 'quiff', hairCol: '#9a7448', skin: TT_SKIN.p4, top: 'hoodie', hoodCol: '#3c7a70', iris: '#4e7896', w: 0.96, jawW: 1.0, glasses: undefined }),
        a1: mk(4411, true, { hair: 'long', hairCol: '#120c0a', skin: TT_SKIN.s3, top: 'cardigan', knit: '#6a5a8a', tee: '#efe6d6' }),
        a2: mk(4412, true, { hair: 'pony', hairCol: '#b08a5a', skin: TT_SKIN.s1, top: 'tee', topCol: '#2a2a32', hoodCol: '#2a2a32' }),
        a3: mk(4413, false, { hair: 'messy', hairCol: '#2e1c12', skin: TT_SKIN.s5, top: 'hoodie', hoodCol: '#8a8a92' }),
        a4: mk(4414, true, { hair: 'curls', hairCol: '#1a120c', skin: TT_SKIN.s6, top: 'shirt', shirtCol: '#e8e2d6' }),
        a5: mk(4415, false, { hair: 'buzz', hairCol: '#1a120c', skin: TT_SKIN.s2, top: 'tee', topCol: '#b8603e', hoodCol: '#b8603e' }),
        a6: mk(4416, false, { hair: 'sidesweep', hairCol: '#6a4426', skin: TT_SKIN.s4, top: 'shirt', shirtCol: '#4a6a9a', glasses: 'wire' }),
        a7: mk(4417, true, { hair: 'bob', hairCol: '#4a2c18', skin: TT_SKIN.p1 || TT_SKIN.s1, top: 'hoodie', hoodCol: '#e0c8d8' }),
        a8: mk(4418, false, { hair: 'curls', hairCol: '#120c0a', skin: TT_SKIN.s3, top: 'cardigan', knit: '#384050', tee: '#e8e2d6' }),
        a9: mk(4419, true, { hair: 'long', hairCol: '#8a6240', skin: TT_SKIN.s4, top: 'top', topCol: '#7a9a6a', hoodCol: '#7a9a6a' }),
        a10: mk(4420, false, { hair: 'quiff', hairCol: '#2a2420', skin: TT_SKIN.s6, top: 'tee', topCol: '#f0eadc', hoodCol: '#f0eadc' }),
        // V4: the friend a3 shows his clip to (b1, by the window)
        a11: mk(4421, true, { hair: 'long', hairCol: '#2a1a12', skin: TT_SKIN.s5, top: 'hoodie', hoodCol: '#a8c890' }),
    };
})();
// ---------------------------------------------------------------- his path: walking on (15.2-17.4), slowing to a stop
// as he sees the wave (17.4-18.26), standing; then (21.3) a brisk walk to the door of B10 and through it (22.4)
function s3bWalkK(t) { return t < S3B_STOP[0] ? 1 : t < S3B_STOP[1] ? 1 - smooth((t - S3B_STOP[0]) / (S3B_STOP[1] - S3B_STOP[0])) : 0; }
function s3bNZ(t) {
    const z0 = sa2cNZ(S3B_T0), v = 1.2, T = S3B_STOP[1] - S3B_STOP[0];
    if (t < S3B_STOP[0]) return z0 - v * (t - S3B_T0);
    const z1 = z0 - v * (S3B_STOP[0] - S3B_T0), u = clamp((t - S3B_STOP[0]) / T);
    return z1 - v * T * (u - u * u / 2);
}
const S3B_NZSTOP = (() => { const z0 = sa2cNZ(S3B_T0), T = S3B_STOP[1] - S3B_STOP[0]; return z0 - 1.2 * (S3B_STOP[0] - S3B_T0) - 1.2 * T * 0.5; })();
// the escape: from where he stood to the doorway of B10 (left wall, z -2.7..-1.7), aimed at its far half, and on into
// the room; 1.75 m/s after a 0.3 s start; steps on the kicks (a beat each)
const S3B_DOOR = { v: 1.9, a: [SA2C_NX, S3B_NZSTOP], b: [-1.55, -1.98] };
function s3bDoorAt(d) { const D = S3B_DOOR, dx = D.b[0] - D.a[0], dz = D.b[1] - D.a[1], L = Math.hypot(dx, dz); return [D.a[0] + dx / L * d, D.a[1] + dz / L * d, d]; }
function s3bDoorPos(t) { return t < 21.739 ? s3bDoorAt(0.32 * smooth(clamp((t - 21.42) / 0.32))) : s3bDoorAt(0.6 + S3B_DOOR.v * (t - 21.739)); }
// a planted look: k(t) 0 = the head follows the body, 1 = turned to the lens (headK 1 - k); eyes come with it
function s3bTurn(t, t0, d = 0.22, t1 = 99) { return easeInOut(clamp((t - t0) / d), 2) * (1 - easeInOut(clamp((t - t1) / 0.3), 2)); }
// ---------------------------------------------------------------- Maya and Ethan
// Maya stands by the near window; Ethan runs up from behind Noah (lane x 0.76) and lands in her hug on the lead (20.0)
const S3B_MAYA = { X: 0.85, Z: -3.75 }, S3B_TH = 20.0, S3B_EV = 3.27, S3B_ED = 0.35, S3B_EHUG = { X: 0.72, Z: -3.45 };
function s3bEthZ(t) { const u = Math.max(0, S3B_TH - t); return S3B_EHUG.Z + (u < S3B_ED ? S3B_EV * u * u / (2 * S3B_ED) : S3B_EV * S3B_ED / 2 + S3B_EV * (u - S3B_ED)); }
function s3bEthX(t) { return lerp(0.77, S3B_EHUG.X, smooth(clamp((t - 19.3) / 0.65))); }
function s3bEthSpeed(t) { const u = S3B_TH - t; return u <= 0 ? 0 : u < S3B_ED ? u / S3B_ED : 1; }
// after the hug they walk off together toward the near end (+z), talking, from the bar 20.87
const S3B_OFF = { t0: 20.87, v: 0.85 };
function s3bOffZ(t, z0) { return z0 + S3B_OFF.v * Math.max(0, t - S3B_OFF.t0); }
// ---------------------------------------------------------------- the people ahead of him (seen in his POV, looking
// -z): each has their own business (a chat, a locker, a phone, a walk), turned toward each other; in his head they turn
// to him one after another. subj 0: the objective version (nobody turns)
function s3bAhead(t, o = {}) {
    const K = S3B_CAST, L = [], subj = o.subj ?? 1;
    const add = (P, X, Z, hd, life, arms, q = {}) => L.push(Object.assign({ P, X, Z, hd, life, arms }, q));
    const look = (t0, d, t1) => tt => subj * s3bTurn(tt, t0, d, t1);
    const stare = (kf, ex0) => (tt, life) => { const k = kf(tt); return Object.assign({ lookX: lerp(life.lookX || 0, 0, k), lookY: lerp(life.lookY || 0, -0.02, k), pitch: lerp(life.pitch || 0, 0.02, k) }, ex0 ? ex0(tt, k) : {}); };
    // the two girls just past the door of B10, face to face: talking, then both look; a1 leans to a2's ear (16.09)
    { const kA = look(15.65, 0.24), kB = look(15.78, 0.2), wh = tt => easeInOut(clamp((tt - 16.09) / 0.2), 2) * (1 - easeInOut(clamp((tt - 16.85) / 0.3), 2)) * subj;
      add(K.a1, -1.05, -3.35, 1.35, { talk: 1 }, SA_ARMS.books(), { headK: tt => 1 - kA(tt), ex: (tt, life) => Object.assign(stare(kA)(tt, life), { roll: 0.14 * wh(tt), yaw: 0.12 * wh(tt), jaw: (life.jaw || 0) * (1 - 0.6 * kA(tt)) + 0.1 * wh(tt) * Math.max(0, Math.sin(tt * 17)), talk: 0.4 * wh(tt) }) });
      add(K.a2, -0.66, -3.05, -1.35, { listen: 1 }, SA_ARMS.pockets(), { headK: tt => 1 - kB(tt), ex: (tt, life) => Object.assign(stare(kB)(tt, life), { smile: lerp(life.smile || 0, 0.14, kB(tt)), browUp: 0.1 * wh(tt) }) }); }
    // a boy packing his bag at the lockers (facing them), turns over his shoulder (16.3)
    { const k = look(16.3, 0.25); add(K.a6, -0.98, -4.15, -1.5, {}, SA_ARMS.books(), { headK: tt => 1 - k(tt), ex: (tt, life) => Object.assign(stare(k)(tt, life), { pitch: lerp(0.22, 0.02, k(tt)), lookY: lerp(0.5, -0.02, k(tt)) }) }); }
    // a boy leaning by the window with his phone: looks up (16.52)
    { const k = look(16.52, 0.18); add(K.a3, 1.12, -1.45, -0.9, { phone: 1 }, SA_ARMS.phone(), { phone: '#2a2a32', headK: tt => 1 - k(tt), ex: (tt, life) => Object.assign(stare(k)(tt, life), { pitch: lerp(0.3, 0.02, k(tt)), lookY: lerp(0.75, -0.02, k(tt)) }) }); }
    // a pair mid-corridor: he tells something, she laughs; on the glock (16.956) both look at him, giggling
    { const k = look(16.9, 0.14), gg = tt => subj * Math.exp(-Math.max(0, tt - 16.956) / 0.5) * (tt > 16.94 ? 1 : 0);
      add(K.a4, -0.18, -5.35, 1.4, { listen: 1 }, SA_ARMS.hang(), { headK: tt => 1 - k(tt), ex: (tt, life) => Object.assign(stare(k)(tt, life), { smile: 0.25 + 0.45 * gg(tt), cheek: 0.35 * gg(tt), squint: 0.25 * gg(tt), jaw: 0.08 * gg(tt) * (0.5 + 0.5 * Math.sin(tt * 31)), shut: 0, shoulders: 0.18 * gg(tt) }) });
      add(K.a5, 0.2, -5.6, -1.4, { talk: 1 }, SA_ARMS.gesture(t, 5), { headK: tt => 1 - k(tt) * 0.9, ex: (tt, life) => Object.assign(stare(k)(tt, life), { smile: 0.2 + 0.4 * gg(tt), cheek: 0.3 * gg(tt) }) }); }
    // a girl walking up the corridor (lane x -0.2, steps on the kicks), glances at him as she passes (16.1)
    if (o.a7 !== false) { const z0 = -6.4, v = 0.95, k = look(16.1, 0.2, 16.9), Z = z0 + v * (t - S3B_T0);
      add(K.a7, -0.2, Z, 0.05, {}, SA_ARMS.strap(1), { walk: { dir: 1, v, t0: S3B_T0 + BM.beat * 0.5, z0, ref: S3B_T0 }, pack: true, headK: tt => 1 - k(tt), ex: stare(k) }); }
    // far end: two at the vending machine, one at the stairwell window on his phone
    add(K.a8, -0.75, -6.15, 1.2, { talk: 1 }, SA_ARMS.gesture(t, 3));
    add(K.a9, -0.3, -6.45, -1.2, { listen: 1 }, SA_ARMS.books());
    { const k = look(15.9, 0.3); add(K.a10, 0.95, -6.7, -0.5, { phone: 1 }, SA_ARMS.phone(), { phone: '#c83a36', headK: tt => 1 - k(tt), ex: (tt, life) => Object.assign(stare(k)(tt, life), { pitch: lerp(0.3, 0.02, k(tt)), lookY: lerp(0.75, 0, k(tt)) }) }); }
    // Maya by the near window, on her phone (smiling at it): the wave is shot b2
    if (o.maya !== false) add(K.maya, S3B_MAYA.X, S3B_MAYA.Z, 0.5, { phone: 1 }, SA_ARMS.phone(), { phone: '#f2d6c8', ex: (tt, life) => ({ smile: 0.3 + 0.08 * Math.sin(tt * 1.7) }) });
    if (o.rich) s3b4Enrich(L, t, subj);   // V4: b1 and b2 only
    return L;
}

// ============================================================================ V4 polish (BRIEF_POLISH.md, point 2)
// "Add subtle independent movements to background students. Include blinking, head turns, conversations, phone
// interaction and natural weight shifting." Used by b1 and b2 only (s3bAhead(t, { rich: true })), so the later corridor
// shots keep their V3 pixels. Every student runs on their own seeded clocks:
//   blinks 1.0-2.6 s apart, some doubled; glances (the eyes jump first, the head follows ~0.3 s later: a friend, down
//   the corridor, a locker, the floor); a weight shift from foot to foot every 1.3-2.6 s (the hip rides over, the free
//   knee eases, a small dip as the weight passes); conversations in phrases (the speaker's mouth on syllables, brows
//   and a beat gesture on the stressed word, the listener nodding at the end of each phrase, a laugh at a punchline);
//   phones (lids lowered to the screen; each thumb flick tips the phone and sends the eyes back up it; typing with
//   glances up; a friend leaning in over a shoulder to watch a clip). The imagined turns of b1 (headK / ex) still win over all of it.
const S3B4_W = [14.6, 19.0];
const s3b4R = (seed, salt) => rngFrom(seed * 977 + salt * 131 + 7);
function s3b4Blinks(seed) {
    const r = s3b4R(seed, 1), L = []; let tt = S3B4_W[0] + r() * 1.2;
    while (tt < S3B4_W[1]) { L.push(tt); if (r() < 0.28) L.push(tt + 0.21 + 0.05 * r()); tt += 1.0 + 1.6 * r(); }
    return L;
}
// gaze targets [lookX, lookY] relative to where the body faces; o.min/o.span the dwell; yawK/pitchK how far the head goes
function s3b4Look(seed, t, o = {}) {
    const r = s3b4R(seed, 2), T = o.targets || [[0, 0.05], [0.32, 0.04], [-0.3, 0.1], [0.12, 0.45], [-0.12, -0.06]], keys = [[S3B4_W[0], T[0][0], T[0][1]]];
    let tt = S3B4_W[0] + 0.2 + r() * 0.9, last = 0;
    while (tt < S3B4_W[1]) { let i = Math.floor(r() * T.length); if (i === last) i = (i + 1) % T.length; last = i; keys.push([tt, T[i][0] + 0.06 * (r() - 0.5), T[i][1] + 0.05 * (r() - 0.5)]); tt += (o.min ?? 0.5) + (o.span ?? 0.9) * r(); }
    const g = saGaze(t, keys); let hx = keys[0][1], hy = keys[0][2];
    for (let i = 1; i < keys.length; i++) { const k = easeInOut(clamp((t - keys[i][0] - 0.05) / 0.32), 2); hx = lerp(hx, keys[i][1], k); hy = lerp(hy, keys[i][2], k); }
    return { lookX: g[0], lookY: g[1], yaw: (o.yawK ?? 0.6) * hx, pitch: (o.pitchK ?? 0.3) * hy };
}
// the weight passing from foot to foot (v -1 .. +1), with a small dip of the hips as it passes
function s3b4Idle(seed, t, k = 1) {
    const r = s3b4R(seed, 3), ph = r() * TAU, fr = 0.8 + 0.5 * r(); let side = r() < 0.5 ? -1 : 1, v = side, dip = 0, tt = S3B4_W[0] + r() * 1.4;
    while (tt <= t && tt < S3B4_W[1]) { const u = (t - tt) / 0.55; side = -side; v = lerp(v, side, easeInOut(clamp(u), 2)); dip = Math.max(dip, Math.sin(Math.PI * clamp(u))); tt += 1.3 + 1.3 * r(); }
    const sw = Math.sin(t * fr + ph);
    return { weight: k * 0.42 * v, hipX: k * (13 * v + 3 * sw), bodyYaw: k * (0.035 * v + 0.03 * sw), roll: k * (-0.02 * v + 0.012 * sw), pitch: k * 0.015 * Math.sin(t * 1.3 + ph), dip: k * dip, v };
}
// a speaker's phrases (0.45-1.3 s, pauses 0.2-0.7 s): on, syl (the mouth), stress (the stressed word), nod (just after
// each phrase ends: what a listener nods to)
function s3b4Phr(seed, t) {
    const r = s3b4R(seed, 4); let tt = S3B4_W[0] + r() * 0.6, on = 0, stress = 0, nod = 0, gest = 0;
    while (tt < S3B4_W[1] && tt < t + 0.6) {
        const d = 0.45 + 0.85 * r(), gap = 0.2 + 0.5 * r(), ts = tt + d * (0.25 + 0.5 * r());
        on = Math.max(on, clamp((t - tt) / 0.06) * clamp((tt + d - t) / 0.08));
        stress = Math.max(stress, Math.exp(-Math.abs(t - ts) / 0.13));
        gest = Math.max(gest, t < ts - 0.16 ? 0 : t < ts ? easeOut((t - ts + 0.16) / 0.16, 2) : Math.exp(-(t - ts) / 0.45));
        nod = Math.max(nod, Math.sin(Math.PI * clamp((t - tt - d - 0.05) / 0.4)));
        tt += d + gap;
    }
    const syl = on * Math.pow(Math.abs(Math.sin(t * Math.PI * 5.2 + seed)), 0.7) * (0.72 + 0.28 * Math.sin(t * TAU * 1.7 + seed * 3));
    return { on, syl, stress, nod, gest };
}
function s3b4Laugh(t, tp, d = 0.7) {
    const u = t - tp; if (u < -0.06) return { v: 0, kick: 0 };
    const v = clamp((u + 0.06) / 0.09) * Math.exp(-Math.max(0, u - 0.22) / (d * 0.6));
    return { v, kick: v * Math.max(0, Math.sin(u * TAU * 4.3)) };
}
// thumb flicks every a..a+b s: tip (the phone tips on the flick), read (0 just after a flick, eyes at the top of the
// screen .. 1 down it)
function s3b4Flicks(seed, t, a = 0.32, b = 0.55) {
    const r = s3b4R(seed, 5); let tt = S3B4_W[0] + r() * 0.5, tip = 0, since = 1;
    while (tt <= t && tt < S3B4_W[1]) { const u = t - tt; tip = u < 0.18 ? Math.sin(Math.PI * u / 0.18) : 0; since = u; tt += a + b * r(); }
    return { tip, read: clamp(since / 0.65) };
}
// glances up from a phone (typing / reading): 0..1 bumps of ~0.45 s, every 1.1-2.2 s
function s3b4Ups(seed, t) {
    const r = s3b4R(seed, 6); let tt = S3B4_W[0] + 0.4 + r() * 1.2, up = 0;
    while (tt < S3B4_W[1] && tt < t + 0.1) { const d = 0.35 + 0.25 * r(); up = Math.max(up, easeInOut(clamp((t - tt) / 0.1), 2) * (1 - easeInOut(clamp((t - tt - d) / 0.14), 2))); tt += 1.1 + 1.1 * r(); }
    return up;
}
// the face layers (they add to life; the imagined turn blends them away later)
function s3b4TalkFace(life, seed, t, w = 1) {
    const P = s3b4Phr(seed, t), v = P.syl * w;
    life.jaw = 0.03 + 0.2 * v; life.talk = 0.55 * v; life.shut = v > 0.06 ? 0 : 1; life.browUp = (life.browUp || 0) * 0.3 + 0.3 * P.stress * w;
    life.pitch = (life.pitch || 0) + 0.06 * P.stress * w - 0.02 * P.on * w; life.roll = (life.roll || 0) + 0.025 * Math.sin(t * 2.1 + seed) * P.on * w;
    return P;
}
function s3b4ListenFace(life, spSeed, t, w = 1) {
    const P = s3b4Phr(spSeed, t);
    life.pitch = (life.pitch || 0) + 0.1 * P.nod * w; life.smile = (life.smile || 0.2) + 0.1 * P.nod * w; life.browUp = (life.browUp || 0) + 0.12 * P.stress * w;
    return P;
}
function s3b4LaughFace(life, L, k = 1) {
    const v = L.v * k, kk = L.kick * k;
    Object.assign(life, { smile: clamp(Math.max(life.smile || 0, 0.3 + 0.62 * v)), cheek: clamp(Math.max(life.cheek || 0, 0.62 * v)), squint: clamp(0.42 * v), eyeSm: clamp(0.45 * v), lg: clamp(0.8 * v),
        jaw: clamp(Math.max(life.jaw || 0, 0.08 * v + 0.14 * kk)), talk: 0, shut: v > 0.12 ? 0 : life.shut, shoulders: clamp((life.shoulders || 0) + 0.3 * kk), browUp: (life.browUp || 0) + 0.15 * v });
    life.pitch = (life.pitch || 0) - 0.07 * v + 0.03 * kk;
}
// arms: a phone in two hands at the chest, moved by q = {dx, dy, rot} (face units)
function s3b4PhoneArms(q) {
    return (hp, s) => { const cx = hp[0] + q.dx * s, cy = hp[1] + (760 + q.dy) * s;
        return { L: { w: [cx - 50 * s, cy - 50 * q.rot * s], elbow: [hp[0] - 270 * s + 0.45 * q.dx * s, hp[1] + (900 + 0.3 * q.dy) * s], hand: { pose: 'hold', roll: 0.7 }, handRot: 0.3 + q.rot },
            R: { w: [cx + 50 * s, cy + 50 * q.rot * s], elbow: [hp[0] + 270 * s + 0.45 * q.dx * s, hp[1] + (900 + 0.3 * q.dy) * s], hand: { pose: 'hold', roll: 0.7 }, handRot: -0.3 + q.rot } }; };
}
// the phone in the hands (its back to us: the screen faces the holder), tipped by q
function s3b4Phone(ctx, hp, s, q, caseCol) { saPhoneAt(ctx, hp[0] + q.dx * s, hp[1] + (690 + q.dy) * s, s, q.rot, caseCol); }
// one student of b1/b2 (sa2cPerson with the V4 clocks; p.biz says what they are doing)
function s3b4Person(ctx, C, p, t, Lt) {
    const B = p.biz || {}, seed = p.P.seed, hk = p.headK === undefined ? 1 : typeof p.headK === 'function' ? p.headK(t) : p.headK;
    const life = saLife(seed, t, p.life), lf = p.life || {};
    life.blink = saBlink(t, s3b4Blinks(seed));
    if (!lf.phone) { const G = s3b4Look(seed, t, B.look); life.lookX = G.lookX; life.lookY = (life.lookY || 0) + G.lookY; life.pitch = (life.pitch || 0) + G.pitch; life.yaw = (life.yaw || 0) + G.yaw * hk; }
    if (B.talk) s3b4TalkFace(life, seed, t, typeof B.talk === 'function' ? B.talk(t) : 1);
    if (B.listen) s3b4ListenFace(life, B.listen, t, B.listenW ? B.listenW(t) : 1);
    let q = null;
    if (B.phone) { q = B.phone(t, life); }
    if (B.laugh) for (const [tp, d, k] of B.laugh) { const L = s3b4Laugh(t, tp, d); if (L.v > 0.01) s3b4LaughFace(life, L, k ?? 1); }
    const o = { armsFn: B.arms ? B.arms(t) : q ? s3b4PhoneArms(q) : p.arms, pack: p.pack };
    if (!p.walk && p.idle !== false) {
        const I = s3b4Idle(seed, t, B.idleK ?? 1), wP = Math.max(0, I.weight), wN = Math.max(0, -I.weight);
        o.fo = { weight: I.weight, hipX: I.hipX, legs: { L: { th: 0.02, kn: 0.04 + 0.16 * wP + 0.05 * I.dip, fd: -0.35, fa: 0.12 * wP }, R: { th: -0.04, kn: 0.04 + 0.16 * wN + 0.05 * I.dip, fd: 0.4, fa: 0.12 * wN } } };
        life.bodyYaw = (life.bodyYaw || 0) + I.bodyYaw; life.roll = (life.roll || 0) + I.roll; life.pitch = (life.pitch || 0) + I.pitch; life.breath = (life.breath || 0) + 0.15 * I.dip;
    }
    if (B.body) B.body(t, life, o);
    const ef = B.ex || p.ex; if (ef) Object.assign(life, ef(t, life));
    if (B.post) B.post(t, life, 1 - hk);
    if (p.headK !== undefined) o.headK = hk;
    if (p.walk) { const Wl = saWalkLegs(t, p.walk.t0), b = Wl.bob; o.fo = { legs: Wl.legs, weight: Wl.weight, hipX: 0 }; life.breath = 0.3 * b;
        const kk = Math.floor((t - p.walk.t0) / BM.beat), tc = p.walk.t0 + kk * BM.beat, zc = p.walk.z0 + p.walk.dir * p.walk.v * (tc - (p.walk.ref ?? SA2C_T0)) + p.walk.dir * 0.32;
        const fb = saP(C, p.X, 0, p.Z), fc = saP(C, p.X, 0, zc); o.anchor = [fb[0], fc[1]]; o.eyeY = (p.P.female ? 1.53 : 1.6) + 0.02 * b; }
    if (q) o.after = (hp, s) => s3b4Phone(ctx, hp, s, q, p.phone);
    else if (p.phone) o.after = (hp, s) => saPhoneAt(ctx, hp[0], hp[1] + 690 * s, s, 0, p.phone);
    return saFigAt(ctx, C, p.X, p.Z, B.hd ?? p.hd, p.P, life, Lt, t, o);
}
// phone business: 'scroll' (flicks), 'type' (thumbs, glances up); returns the hold q and sets the face
function s3b4PhoneUse(seed, mode, o = {}) {
    return (t, life) => {
        const F = s3b4Flicks(seed, t), up = mode === 'type' || o.ups ? s3b4Ups(seed, t) : 0, typ = mode === 'type' ? Math.sin(t * TAU * 7.3 + seed) * Math.sin(t * TAU * 1.1 + seed) : 0;
        life.lookY = lerp(mode === 'scroll' ? 0.58 + 0.26 * F.read : 0.78 + 0.04 * typ, -0.04, up); life.lookX = 0.04 * Math.sin(t * 9 + seed) * (1 - up) + (o.upX || 0) * up;
        life.pitch = lerp(0.36, 0.06, up) + 0.02 * F.tip; life.yaw = (life.yaw || 0) + (o.upYaw || 0) * up;
        life.open = lerp(mode === 'scroll' ? 0.56 + 0.12 * (1 - F.read) : 0.55, 1, up);   // lids drop to the screen
        if (o.smile !== undefined) life.smile = o.smile;
        return { dx: 0, dy: mode === 'scroll' ? -10 * F.tip : 4 * typ, rot: mode === 'scroll' ? 0.07 * F.tip : 0.02 * typ };
    };
}
// a talker's beat gesture: the free hand (screen side sd) lifts and opens on the stressed word
function s3b4GestArms(seed, sd = 1, other) {
    return t => { const P = s3b4Phr(seed, t), g = P.gest * (0.55 + 0.45 * P.on), dr = 0.25 * Math.sin(t * 1.9 + seed) * P.on;
        return (hp, s, e) => { const side = sd > 0 ? 'R' : 'L', o2 = sd > 0 ? 'L' : 'R';
            const w = [hp[0] + sd * (225 + 120 * g + 30 * dr) * s, hp[1] + (930 - 230 * g - 40 * dr) * s], el = [hp[0] + sd * (320 + 30 * g) * s, hp[1] + (860 - 10 * g) * s];
            const A = { [side]: { w, elbow: el, hand: { poseA: 'relaxed', poseB: 'open', k: clamp(0.3 + g), roll: 0.6 + 0.3 * g }, handRot: sd * (-0.45 - 0.35 * g) } };
            A[o2] = other ? other(hp, s, e)[o2] : { swing: 0 };
            return A; }; };
}
// what each student of s3bAhead is doing (V4; b1 and b2 only). The near pair by the window (a11 peeks at a3's clip, she
// leans in, both laugh) is new; a3 now faces her
function s3b4Enrich(L, t, subj) {
    const K = S3B_CAST, kOf = p => tt => p.headK === undefined ? 0 : 1 - (typeof p.headK === 'function' ? p.headK(tt) : p.headK);
    const keepMax = (p, keys) => (tt, life) => { const r = p.ex(tt, life); for (const k of keys) if (life[k] !== undefined) r[k] = Math.max(r[k] ?? 0, life[k]); return r; };
    const stareFrom = p => { const k = kOf(p); return (tt, life) => { const kk = k(tt); return { lookX: lerp(life.lookX || 0, 0, kk), lookY: lerp(life.lookY || 0, -0.02, kk), pitch: lerp(life.pitch || 0, 0.02, kk), open: lerp(life.open ?? 1, 1, kk) }; }; };
    for (const p of L) {
        const P = p.P, k = kOf(p);
        if (P === K.a1) p.biz = { talk: tt => 1 - clamp((tt - 15.5) / 0.12), look: { targets: [[-0.22, 0.04], [-0.04, 0.12], [-0.3, 0.1], [0.14, 0.28]], min: 0.45, span: 0.6 },
            ex: (tt, life) => { const r = p.ex(tt, life); r.talk = Math.max(r.talk || 0, (life.talk || 0) * (1 - k(tt))); return r; } };
        else if (P === K.a2) p.biz = { listen: K.a1.seed, laugh: [[15.42, 0.55, 0.7]], look: { targets: [[0.25, 0.04], [0.05, 0.1], [0.3, 0.14]], min: 0.5, span: 0.7 },
            post: (tt, life, kk) => { const g = Math.sin(Math.PI * clamp((tt - 16.42) / 0.42)); life.lookX = (life.lookX || 0) + 0.38 * g * kk; life.yaw = (life.yaw || 0) + 0.1 * g * kk; } };
        else if (P === K.a6) p.biz = { look: { targets: [[0, 0.35], [0.12, 0.5], [-0.12, 0.28], [0.05, 0.6]], min: 0.4, span: 0.6, pitchK: 0.4 },
            arms: tt => { const rv = Math.pow(Math.max(0, Math.sin(TAU * (tt - 15.05) / 1.15)), 0.8) * (1 - k(tt)), base = SA_ARMS.books();
                return (hp, s, e) => { const A = base(hp, s, e); A.R = { w: [hp[0] + (270 + 170 * rv) * s, hp[1] + (900 - 300 * rv) * s], hand: { poseA: 'relaxed', poseB: 'hold', k: rv, roll: 1.2 - 0.4 * rv } }; return A; }; },
            ex: (tt, life) => { const kk = k(tt), r = p.ex(tt, life); r.pitch = lerp(0.12 + (life.pitch || 0), 0.02, kk); r.lookY = lerp(0.2 + (life.lookY || 0), -0.02, kk); return r; } };
        else if (P === K.a3) {
            // he grins at a clip; tips the phone toward his friend as she leans in over his shoulder; both crack up; he
            // glances round at her, grinning, and back to the screen
            const tilt = tt => easeInOut(clamp((tt - 15.5) / 0.22), 2) * (1 - easeInOut(clamp((tt - 16.25) / 0.3), 2)), use = s3b4PhoneUse(P.seed, 'scroll');
            const atHer = tt => easeInOut(clamp((tt - 15.98) / 0.14), 2) * (1 - easeInOut(clamp((tt - 16.3) / 0.16), 2));
            p.biz = { hd: -0.1, laugh: [[15.84, 0.7, 0.7]], ex: stareFrom(p),
                phone: (tt, life) => { const k2 = tilt(tt), b = use(tt, life), h = atHer(tt);
                    life.smile = Math.max(life.smile || 0, 0.3 + 0.12 * k2); life.lookX = lerp(life.lookX, -0.42, h); life.lookY = lerp(life.lookY, 0.1, h); life.pitch = lerp(life.pitch, 0.12, h); life.yaw = (life.yaw || 0) - 0.16 * h;
                    return { dx: b.dx - 25 * k2, dy: b.dy - 40 * k2, rot: b.rot - 0.14 * k2 }; } };
        }
        else if (P === K.a4) p.biz = { listen: K.a5.seed, laugh: [[15.95, 0.5, 0.5]], look: { targets: [[0.25, 0.05], [0.05, 0.12], [-0.2, 0.06]] }, ex: keepMax(p, ['smile', 'cheek', 'squint']) };
        else if (P === K.a5) p.biz = { talk: tt => 1 - 0.8 * k(tt), arms: s3b4GestArms(P.seed, 1), look: { targets: [[-0.22, 0.04], [0, 0.1], [-0.3, 0.12], [0.2, 0.05]], min: 0.45, span: 0.7 } };
        else if (P === K.a7) p.biz = { look: { targets: [[0.35, 0.12], [-0.3, 0.06], [0, 0.2], [0.1, 0.4]], min: 0.4, span: 0.6 } };
        else if (P === K.a8) p.biz = { talk: 1, arms: s3b4GestArms(P.seed, 1), look: { targets: [[0.2, 0.06], [0, 0.1], [0.32, 0.12]] } };
        else if (P === K.a9) p.biz = { listen: K.a8.seed, laugh: [[16.55, 0.6, 0.8]], look: { targets: [[-0.22, 0.06], [0, 0.12], [-0.3, 0.1]] } };
        else if (P === K.a10) p.biz = { phone: (tt, life) => s3b4PhoneUse(P.seed, 'type', { upYaw: 0.12 })(tt, life), ex: stareFrom(p) };
        else if (P === K.maya) p.biz = { phone: s3b4PhoneUse(P.seed, 'scroll', { ups: false }), laugh: [[16.42, 0.55, 0.45]], ex: keepMax(p, ['smile', 'cheek', 'squint']) };
        p.draw = (ctx, C, tt, Lt) => s3b4Person(ctx, C, p, tt, Lt);
    }
    // the friend at his side by the window: looks round, sees him grinning at the phone, leans in for the clip, laughs
    const lean = tt => easeInOut(clamp((tt - 15.47) / 0.24), 2) * (1 - easeInOut(clamp((tt - 16.22) / 0.3), 2));
    const f = { P: K.a11, X: 1.4, Z: -1.68, hd: -0.6, life: { listen: 1 }, arms: SA_ARMS.pockets(),
        biz: { look: { targets: [[-0.25, 0.08], [0.3, 0.06], [0.05, 0.25], [0.35, 0.3]], min: 0.35, span: 0.5 }, laugh: [[15.78, 0.9, 1]],
            body: (tt, life, o) => { const l = lean(tt); life.bodyYaw = (life.bodyYaw || 0) + 0.3 * l; life.roll = (life.roll || 0) + 0.08 * l; life.pitch = (life.pitch || 0) + 0.12 * l;
                life.lookY = lerp(life.lookY || 0, 0.55, l); life.lookX = lerp(life.lookX || 0, 0.3, l); life.yaw = (life.yaw || 0) + 0.12 * l; if (o.fo) o.fo.hipX = (o.fo.hipX || 0) - 18 * l; } } };
    f.draw = (ctx, C, tt, Lt) => s3b4Person(ctx, C, f, tt, Lt);
    L.push(f);
}


// ---------------------------------------------------------------- b1 (15.217-17.826): his POV, subjective
shot(S3B_T0, 17.826, (ctx, lt, t) => {
    const Lt = LT_SA_COR_B, g = sa2cGait(t), wk = s3bWalkK(t), Z = s3bNZ(t), X = SA2C_NX + 0.02 * g.lat * wk;
    const down = easeInOut(clamp((t - 17.42) / 0.3), 2), sub = clamp(lt / 2.3);
    const pushK = easeInOut(clamp((t - 15.45) / 1.9), 2);
    const C = saCam({ pos: [X - 0.02, 1.6 - 0.022 * g.h * wk, Z - 0.1], yaw: Math.PI - 0.025 + 0.018 * g.latF + 0.012 * Math.sin(t * 0.9), pitch: -0.035 - 0.26 * down + 0.006 * g.hit, f: 1150 + 420 * pushK, cy: 880, roll: 0.007 * g.latF * wk });
    C.nw = { z0: Z - 0.6, len: -7, n: 0.24 * pushK, xc: 0, yc: 1.4 };
    saBlurLayer(ctx, 's3b1', 1.3 + 0.8 * sub, x => { saCorridor(x, C, t, {}); sa2cSunPools(x, C, t, 1.25); sa2cFalloff(x, C, 0.7); sa2cBeams(x, C, t, 1.0);
        sa2cPeople(x, C, s3bAhead(t, { rich: true }), t, Lt); });
    sa2cMotes(ctx, C, t, 55, 0.7);
    saKeyWash(ctx, 0, 0.28, '#ffe8c8', '#1c2030');
    saTunnel(ctx, 0.22 + 0.38 * sub + 0.1 * down, { cx: 540, cy: 860, r: 600, blur: 9 });
}, { post: lt => ({ grade: saGradeMix(0.35 + 0.4 * clamp(lt / 2.4)), vig: 1.0 + 0.25 * clamp(lt / 2.4), grain: 0.065 }) });

// ---------------------------------------------------------------- Maya's wave (b2): her right hand up, palm to him,
// fingers together and a little open; the wrist rocks side to side on the beat; the left hand lowers the phone
function s3bWaveAmt(t) { return easeOut(clamp((t - 17.86) / 0.16), 2); }
function s3bMayaWaveArms(t) {
    const up = s3bWaveAmt(t), rock = up * (0.28 * Math.sin((t - 17.95) * TAU / 0.4348) * (1 - 0.3 * clamp((t - 18.4) / 0.3)));
    return (hp, s) => {
        const w = [lerp(hp[0] - 170 * s, hp[0] - 300 * s, up), lerp(hp[1] + 900 * s, hp[1] + 60 * s, up)], el = [lerp(hp[0] - 270 * s, hp[0] - 360 * s, up), lerp(hp[1] + 760 * s, hp[1] + 520 * s, up)];
        return { L: { w, elbow: el, hand: { poseA: 'hold', poseB: 'open', k: up, roll: lerp(0.7, Math.PI - 0.25, up), pitch: 0.1 }, handRot: lerp(0.3, -0.18 + rock, up) },
            R: { w: [hp[0] + 60 * s, hp[1] + lerp(760, 880, up) * s], elbow: [hp[0] + 270 * s, hp[1] + 920 * s], hand: { pose: 'hold', roll: 0.7 }, handRot: -0.3 } };
    };
}
function s3bMayaEx(t, o = {}) {
    const up = s3bWaveAmt(t), see = easeOut(clamp((t - 17.83) / 0.08), 2);
    const e = saLife(S3B_CAST.maya.seed, t, {});
    return Object.assign(e, { smile: lerp(0.3, 0.86, see), cheek: 0.5 * see, squint: 0.18 * see, browUp: 0.15 + 0.45 * see * (1 - 0.5 * clamp((t - 18.3) / 0.4)), jaw: 0.14 * see * (1 + 0.5 * Math.sin(Math.PI * clamp((t - 17.95) / 0.3))), shut: see > 0.2 ? 0 : 1,
        lookX: lerp(0, o.lookX ?? -0.22, see), lookY: lerp(0.75, -0.05, see), pitch: lerp(0.28, -0.03, see), roll: -0.05 * up + 0.02 * Math.sin(t * 3), blink: saBlink(t, [18.38]) });
}
// ---------------------------------------------------------------- b2 (17.826-18.696): POV, the long lens on Maya
shot(17.826, 18.696, (ctx, lt, t) => {
    const Lt = LT_SA_COR_B, g = sa2cGait(t), wk = s3bWalkK(t), Z = s3bNZ(t), X = SA2C_NX + 0.02 * g.lat * wk;
    const eye = [X, 1.6 - 0.02 * g.h * wk, Z - 0.1], M = S3B_MAYA, yaw = saHead(M.X - eye[0], M.Z - eye[2]);
    const C = saCam({ pos: eye, yaw: yaw + 0.012 * Math.sin(t * 1.3) + 0.004 * g.latF * wk, pitch: -0.045 + 0.004 * g.hit * wk, f: 2350 + 120 * lt, cy: 860 });
    saBlurLayer(ctx, 's3b2bg', 7, x => { saCorridor(x, C, t, {}); sa2cSunPools(x, C, t, 1.3); sa2cBeams(x, C, t, 1.2);
        sa2cPeople(x, C, s3bAhead(t, { maya: false, subj: 0, rich: true }).filter(p => p.Z < M.Z - 0.6), t, Lt); });
    saLightPool(ctx, 760, 560, 560, 760, '#fff0d8', 0.22);   // the window's bloom behind her (screen right, toward the window wall)
    const ex = s3bMayaEx(t);
    saFigAt(ctx, C, M.X, M.Z, 0.5, S3B_CAST.maya, ex, Lt, t, { armsFn: s3bMayaWaveArms(t), after: (hp, s) => { const up = s3bWaveAmt(t); saPhoneAt(ctx, hp[0] + 60 * s, hp[1] + lerp(700, 820, up) * s, s, -0.1, '#f2d6c8'); } });
    saKeyWash(ctx, 0, 0.25, '#ffe8c8', '#1c2030');
}, { post: lt => ({ grade: saGradeMix(0.3 - 0.2 * clamp(lt / 0.5)), vig: 0.95, grain: 0.06 }) });

// ============================================================================ Noah standing / walking toward the lens
// (a generalisation of sa2cNoahWalk: walk amount wk blends the gait into a settled stance; armL(hp, s, e, sk) may give
// his right arm (screen left) a spec; o.handOver redraws that hand after the head (a hand in his hair))
const S3B_WAVEH = { f: [0.12, 0.1, 0.13, 0.18], sp: 0.03, th: { abd: 0.38, opp: 0.08, flex: 0.12 } };   // a shy open hand
function s3bNoahFig(ctx, C, t, ex, Lt, o = {}) {
    const P = SA_NOAH, g = sa2cGait(t), wk = o.wk ?? s3bWalkK(t), st = 1 - wk;
    const Z = o.Z ?? s3bNZ(t), X = (o.X ?? SA2C_NX) + 0.018 * g.lat * wk;
    const Wl = saWalkLegs(t, o.t0 ?? SA2C_T0, { amp: 0.92 * wk });
    // standing: the weight settles onto his left leg (screen right), the free knee eases; a slow sway, never parked
    const sway = 0.08 * Math.sin(t * 1.05 + 0.4) + 0.03 * Math.sin(t * 2.3);
    Wl.legs.L.kn += 0.03 * st; Wl.legs.R.kn += (0.12 + 0.06 * sway) * st; Wl.legs.R.fa = (Wl.legs.R.fa || 0) + 0.06 * st;
    const e = Object.assign({}, ex);
    e.breath = (ex.breath ?? 0) + 0.25 * g.h * wk; e.roll = (ex.roll || 0) + (0.022 * g.latF + 0.008 * g.hit) * wk + 0.012 * sway * st;
    e.bodyYaw = (ex.bodyYaw || 0) + 0.07 * g.yawB * wk; e.yaw = (ex.yaw || 0) - 0.03 * g.yawB * wk;
    e.pitch = (ex.pitch || 0) + (0.025 * g.hit - 0.01 * g.h) * wk;
    const eyeY = 1.6 - 0.017 * g.h * wk - 0.012 * (e.hunch || 0);
    const ft = saP(C, X, 0, Z), ey = saP(C, X, eyeY, Z); if (ft[2] < 0.25) return null;
    const hc = saHead(C.pos[0] - X, C.pos[2] - Z), rel = -saWrap((o.hd ?? Math.PI) - hc) * 0.85;
    e.yaw = clamp(rel * (o.headK ?? 1) + (e.yaw || 0), -0.5, 0.5);
    const fo = { bodyYaw: clamp(rel * 0.9 + e.bodyYaw, -0.6, 0.6), legs: Wl.legs, weight: Wl.weight * 0.8 * wk + st * (0.32 + sway), hipX: (10 * g.lat) * wk + st * (8 + 30 * sway), ex: e };
    const S = cvFig2Solve(P, fo), s = (ft[1] - ey[1]) / S.low, fx = ft[0] + g.lat * 6 * s * wk, fy = ft[1], hp = [fx, fy - S.low * s];
    e.bodyYaw = S.by;
    const sw = g.arm * wk, sk = cv2Socket(hp[0], hp[1], s, P, e, { kind: S.G.kind }, -1);
    let spec = o.armL ? o.armL(hp, s, e, sk) : null; const rec = {};
    if (!spec) spec = { w: [sk[0] - (14 - 14 * sw) * s, sk[1] + (905 - 90 * Math.max(0, sw) - 30 * Math.max(0, -sw)) * s], elbow: [sk[0] - (40 - 12 * sw) * s, sk[1] + (480 - 30 * Math.max(0, sw)) * s], handFn: sa2cHandFn(P.skin, Lt, { pose: SA2C_HANG, roll: 1.5 - 0.15 * sw, pitch: 0.2 * sw, size: 1.08, bend: 0.1 }) };
    if (o.handOver && spec.handFn) { const hf = spec.handFn; spec.handFn = (c, q) => { rec.M = c.getTransform(); rec.q = Object.assign({}, q); rec.fn = hf; return hf(c, q); }; }
    fo.arms = { L: spec, R: false };
    ctx.save(); ctx.translate((g.latF - g.lat) * 14 * s * wk, g.packD * 16 * s * wk); saPackTop(ctx, hp[0], hp[1], s, P, e, Lt, { kind: S.G.kind }); ctx.restore();
    const out = {}; fo.out = out; cvFig2(ctx, fx, fy, s, P, fo, Lt, t);
    saStraps(ctx, hp[0], hp[1], s, P, e, Lt, t, { kind: S.G.kind, pull: { L: (0.15 + 0.35 * clamp(g.packD)) * wk + 0.15 * st, R: 0 } }, [-1]);
    const G = sa2cNoahGrip(ctx, hp, s, e, Lt, t, Object.assign({ kind: S.G.kind, sq: 0.55, pull: (4 + 14 * clamp(g.packD)) * wk + 4 * st }, o.grip || {}));
    if (rec.fn) { ctx.save(); ctx.setTransform(rec.M); rec.fn(ctx, rec.q); ctx.restore(); }
    return { s, e, hp, out, G, g, sk };
}
// his right arm (screen left) in face units from the socket: hanging -> the shy wave (elbow by the ribs, forearm up,
// palm out, the hand beside his shoulder) -> held in the air -> into his hair (elbow out, fingers into the fringe from
// the side, the wrist clear of the head) -> the back of his head (behind it) -> down
const S3B_ARM = {   // [wrist x, y, elbow x, y, handRot, roll, pose k (0 hang .. 1 wave .. 2 stroke)] relative to the socket
    hang: [-14, 905, -40, 480, -Math.PI - 0.08, 1.5, 0],   // the fingers down (rot 0 points them up); -pi, so the rise turns the hand out and up
    chest: [-230, 520, -60, 500, -0.55, 1.9, 0.45],
    wave: [-150, 20, -64, 455, -0.08, Math.PI - 0.35, 1],
    hold: [-140, 60, -60, 470, -0.02, Math.PI - 0.5, 1],
    hair: [-60, -470, -400, -110, 0.95, 0.35, 2],
    back: [84, -350, -320, -250, 1.38, 0.2, 2],
    out: [-330, -170, -430, 70, 0.55, 0.3, 0.3],   // (integration fix) the hand leaves the back of the head outward, beside the ear, never across the throat
    drop: [-280, 260, -160, 480, 4.08, 1.35, 0.3],   // on the way down: the elbow drops first, the hand passes outside the shoulder, the fingers down (4.08 = -2.2 + 2pi: they turn down, never up)
};
function s3bArmPose(key) { return S3B_ARM[key].slice(); }
function s3bArmMix(A, B, k) { return A.map((v, i) => lerp(v, B[i], k)); }
function s3bArmSpec(v, sk, s, Lt, o = {}) {
    const P = SA_NOAH, pk = v[6], pose = pk <= 1 ? cv2PoseMix(SA2C_HANG, S3B_WAVEH, clamp(pk)) : cv2PoseMix(S3B_WAVEH, CV2_POSES.stroke, clamp(pk - 1));
    const ho = { pose, roll: v[5], size: 1.08 };
    return { w: [sk[0] + v[0] * s, sk[1] + v[1] * s], elbow: [sk[0] + v[2] * s, sk[1] + v[3] * s], hand: ho, handRot: v[4],
        handFn: (c, A) => cvHand2(c, A.wx + A.fwdx * 6 * s, A.wy + A.fwdy * 6 * s, s, v[4], 1, P.skin, Lt, ho) };
}
// the arm through b3-b5 (one clock): rise 18.72-18.95, wave (a small waggle) to 19.45, held and sinking a little,
// 20.08-20.3 into his hair, 20.45-20.72 to the back of his head, rubs, 21.25-21.5 down to his side
function s3bArmAt(t) {
    const A = S3B_ARM; let v;
    if (t < 18.72) v = s3bArmPose('hang');
    else if (t < 18.84) v = s3bArmMix(A.hang, A.chest, easeInOut((t - 18.72) / 0.12, 2));
    else if (t < 18.98) v = s3bArmMix(A.chest, A.wave, easeOut((t - 18.84) / 0.14, 2));
    else if (t < 19.5) { v = s3bArmPose('wave'); const wg = Math.sin((t - 18.98) * TAU / 0.26) * (1 - clamp((t - 19.3) / 0.2)); v[4] += 0.17 * wg; v[0] += 10 * wg; }
    else if (t < 20.08) { v = s3bArmMix(A.wave, A.hold, easeInOut(clamp((t - 19.5) / 0.3), 2)); v[1] += 30 * clamp((t - 19.8) / 0.28); }
    else if (t < 20.3) v = s3bArmMix(s3bArmMix(A.wave, A.hold, 1), A.hair, easeInOut((t - 20.08) / 0.22, 2));
    else if (t < 20.45) { v = s3bArmPose('hair'); v[1] += 14 * Math.sin((t - 20.3) * 30); }
    else if (t < 20.72) v = s3bArmMix(A.hair, A.back, easeInOut((t - 20.45) / 0.27, 2));
    else if (t < 21.25) { v = s3bArmPose('back'); const r = Math.sin((t - 20.72) * TAU / 0.21); v[0] += 10 * r; v[1] += 18 * r; v[4] += 0.06 * r; }
    else if (t < 21.34) { const e = easeInOut((t - 21.25) / 0.09, 2); v = s3bArmMix(A.back, A.out, e); v[4] = lerp(A.back[4], A.out[4], e); }   // the hand lifts off the head outward, the fingers up beside the ear (never pointing across the face),
    else if (t < 21.4) { const e = easeInOut((t - 21.34) / 0.06, 2); v = s3bArmMix(A.out, A.drop, e); v[4] = lerp(A.out[4] + TAU, A.drop[4], e); }   // then falls outside the shoulder, the fingers swinging outward and down,
    else { const H = A.hang.slice(); H[4] += TAU; v = s3bArmMix(A.drop, H, easeInOut(clamp((t - 21.4) / 0.2), 2)); }   // then hangs
    return v;
}
// his face through b3-b5: hope (a lopsided smile, brows up) -> the boy passes -> the smile dies -> the cringe -> down
function s3bNoahEx(t) {
    const hope = easeOut(clamp((t - 18.7) / 0.2), 2), die = easeInOut(clamp((t - 19.55) / 0.4), 2), real = easeOut(clamp((t - 19.98) / 0.1), 2);
    const cr = easeOut(clamp((t - 20.435) / 0.07), 2) * (1 - 0.55 * easeInOut(clamp((t - 21.0) / 0.35), 2)), out = Math.sin(Math.PI * clamp((t - 21.12) / 0.3));
    const sw = saSwallow(t, 20.25), dn = easeInOut(clamp((t - 21.0) / 0.3), 2);
    // the gaze: at Maya (screen right of the lens), then after Ethan (19.18 he flashes past on his left), to the hug,
    // down (20.3), shut (the cringe), down and away toward the door (21.38)
    const gz = saGaze(t, [[18.6, 0.3, 0.1], [18.75, 0.36, -0.04], [19.18, 0.62, 0.05], [19.3, 0.5, -0.02], [19.6, 0.42, 0.0], [19.98, 0.46, 0.02], [20.3, 0.18, 0.55], [21.0, 0.1, 0.9], [21.38, -0.55, 0.6]]);
    const smile = (0.36 * hope) * (1 - die) + 0.12 * cr, asym = 0.45 * hope * (1 - die) - 0.3 * cr;
    return Object.assign({}, SA_EX.anxious, {
        smile, asym, cheek: 0.18 * hope * (1 - die), browUp: 0.45 + 0.2 * hope * (1 - die) + 0.25 * real * (1 - cr) - 0.25 * cr, browIn: 0.5 - 0.2 * hope * (1 - die) + 0.35 * cr, fearBrow: 0.25 + 0.2 * real * (1 - cr),
        wide: 0.18 * real * (1 - cr), jaw: 0.05 * real * (1 - cr) + 0.06 * out, shut: real > 0.2 && cr < 0.1 ? 0 : 1, press: 0.15 + 0.5 * cr + sw.press, neck: sw.neck,
        squint: 0.5 * cr, blink: Math.max(saBlink(t, [18.92, 19.72, 20.33, 21.55]), cr > 0.3 && t < 20.95 ? 1 : 0),
        lookX: gz[0], lookY: gz[1], pitch: 0.04 + 0.1 * clamp((t - 20.3) / 0.15) * (1 - cr) + 0.12 * cr + 0.12 * dn + sw.pitch, roll: 0.03 * hope * (1 - die) - 0.04 * cr,
        shoulders: 0.4 - 0.1 * hope * (1 - die) + 0.45 * cr, hunch: 0.25 + 0.35 * cr + 0.1 * dn, breath: 0.45 * Math.sin(t * 3.1) * (1 - cr) - 0.4 * out });
}
// ---------------------------------------------------------------- Ethan: a jog toward the lens, a step every half beat
// (on the kicks and the off-beats), the arms pumping; at the hug he slows, the arms open
function s3bEthanFig(ctx, C, t, Lt, o = {}) {
    const P = S3B_CAST.ethan, sp = s3bEthSpeed(t), t0 = 18.261, tt = t0 + (t - t0) * 2, Wl = saWalkLegs(tt, t0, { amp: 1.25 * sp });
    const X = o.X ?? s3bEthX(t), Z = o.Z ?? s3bEthZ(t), ph = Wl.ph, sw = Math.sin(TAU * ph) * sp, op = easeInOut(clamp((t - 19.78) / 0.18), 2);
    const hgE = easeInOut(clamp((t - 19.97) / 0.14), 2), shutE = t > 20.04 ? 1 : 0;
    const e = Object.assign(saLife(P.seed, t, {}), { smile: 0.65 + 0.25 * op, cheek: 0.4 + 0.3 * op, squint: 0.15 + 0.3 * op, jaw: 0.1 * sp + 0.08 * op * (1 - hgE), shut: hgE > 0.5 ? 1 : 0, browUp: 0.3, lookX: 0.05, lookY: 0.0,
        pitch: -0.02 + 0.05 * sp * Math.sin(TAU * ph * 2) + 0.08 * hgE, roll: 0.2 * hgE + 0.05 * sw, yaw: 0.18 * hgE - 0.06 * sw, bodyYaw: 0.2 * sw, lean: 0.18 * sp + 0.25 * hgE, breath: 0.6 * sp }, shutE ? { blink: 1 } : {}, o.ex || {});
    const arms = (hp, s) => {
        const pump = sd => { const k = sd * sw, wx = sd * (250 - 35 * k), wy = 790 - 150 * k, ex = sd * (395 + 20 * k), ey = 905 + 55 * k;   // forearms angled in across the belly, the fist along them
            return { w: [hp[0] + wx * s, hp[1] + wy * s], elbow: [hp[0] + ex * s, hp[1] + ey * s], hand: { pose: 'fist', roll: 0.2 }, handRot: Math.atan2(wy - ey, wx - ex) + Math.PI / 2 + 0.25 * sd }; };
        const open = sd => ({ w: [hp[0] + sd * 470 * s, hp[1] + 600 * s], elbow: [hp[0] + sd * 420 * s, hp[1] + 820 * s], hand: { pose: 'open', roll: 1.2 }, handRot: sd * 1.1 });
        const hold = sd => ({ w: [hp[0] + sd * 330 * s, hp[1] + 760 * s], elbow: [hp[0] + sd * 400 * s, hp[1] + 820 * s], hand: { pose: 'relaxed', roll: 1.3 }, handRot: sd * 1.4 });
        const mixA = (A, B, k) => ({ w: [lerp(A.w[0], B.w[0], k), lerp(A.w[1], B.w[1], k)], elbow: [lerp(A.elbow[0], B.elbow[0], k), lerp(A.elbow[1], B.elbow[1], k)], hand: k < 0.5 ? A.hand : B.hand, handRot: lerp(A.handRot, B.handRot, k), noHand: k > 0.6 && B.noHand });
        const hg = easeInOut(clamp((t - 19.97) / 0.1), 2), H = o.hug;
        const round = (sd, A) => H ? { w: H[sd < 0 ? 'L' : 'R'], elbow: [lerp(A.elbow[0], H[sd < 0 ? 'L' : 'R'][0], 0.35) + sd * 90 * s, lerp(A.elbow[1], H[sd < 0 ? 'L' : 'R'][1], 0.5) + 60 * s], hand: { pose: 'relaxed', roll: 0.3 }, handRot: sd * 1.4, noHand: true } : hold(sd);
        return { L: mixA(mixA(pump(-1), open(-1), op), round(-1, open(-1)), hg), R: mixA(mixA(pump(1), open(1), op), round(1, open(1)), hg) };
    };
    const fo = { legs: Wl.legs, weight: Wl.weight * sp, hipX: 0 };
    const eyeY = 1.7 + 0.05 * Math.abs(Math.sin(TAU * ph)) * sp - 0.02 * sp - 0.03 * Math.sin(Math.PI * clamp((t - 19.97) / 0.22));
    return saFigAt(ctx, C, X, Z, o.hd ?? Math.PI, P, e, Lt, t, { armsFn: arms, fo, eyeY, headK: o.headK });
}

// ---------------------------------------------------------------- b3 (18.696-19.130): the reverse, close. He has
// stopped; hope: brows up, a lopsided smile, the hand comes up in a shy wave. Soft, deep behind him: Ethan running.
shot(18.696, 19.130, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Zn = S3B_NZSTOP, dr = saDrift(t, 0.008, 61), push = easeInOut(clamp(lt / 0.43), 2);
    const C = saCam({ pos: [0.3 + dr.x, 1.5 + dr.y, Zn - 1.2 + 0.06 * push], yaw: -0.03, pitch: 0.02, f: 1750, cy: 760 });
    const dN = Zn - C.pos[2], blurAt = Z => 11 * Math.abs(1 / Math.max(0.3, Z - C.pos[2]) - 1 / dN) * dN;
    saBlurLayer(ctx, 's3b3bg', 4.5, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cSunPools(x, C, t, 1.2); sa2cFalloff(x, C, 1); sa2cBeams(x, C, t, 0.9);
        sa2cPeople(x, C, sa2cNear(C, sa2cBackPeople(t), 6), t, Lt); });
    // Ethan, coming up behind him (soft: his own depth of field)
    saBlurLayer(ctx, 's3b3e', blurAt(s3bEthZ(t)), x => s3bEthanFig(x, C, t, Lt));
    sa2cMotes(ctx, C, t, 30, 0.5);
    const ex = s3bNoahEx(t);
    const R = s3bNoahFig(ctx, C, t, ex, Lt, { wk: 0, Z: Zn, hd: Math.PI + 0.1, armL: (hp, s, e, sk) => s3bArmSpec(s3bArmAt(t), sk, s, Lt) });
    saKeyWash(ctx, Math.PI, 0.25, '#ffe8c8', '#1c2030');
    if (R) saTunnel(ctx, 0.15, { cx: R.hp[0], cy: R.hp[1] + 100, r: 700, blur: 8 });
}, { post: lt => ({ grade: saGradeMix(0.1), vig: 0.9, grain: 0.06 }) });

// ---------------------------------------------------------------- Maya from behind (the soft foreground of b4): the
// coral hoodie with its hood bunched at the nape, the neck, a dark bun; her right arm up waving (the back of the hand
// to us), then both arms come up and go round him; Ethan's hands land on her back
function s3bMayaBack(ctx, C, t, Lt, o = {}) {
    const M = S3B_MAYA, hug = easeInOut(clamp((t - 19.9) / 0.12), 2), toe = 0.025 * hug, lean = 0.02 * hug + 0.012 * Math.sin(Math.PI * clamp((t - 19.98) / 0.3));
    const hp = saP(C, M.X, 1.53 + toe, M.Z - lean), s = saScaleAt(C, M.X, 1.53, M.Z - lean); if (hp[2] < 0.2) return;
    const P = S3B_CAST.maya, hc = P.hairCol, cc = P.hoodCol, sk = P.skin, rock = 0.02 * Math.sin(t * 2.2) - 0.06 * hug + 0.04 * hug * Math.sin((t - 20.0) * 5.5) * Math.exp(-Math.max(0, t - 20.0) / 0.5);
    const U = (x, y) => [hp[0] + x * s, hp[1] + y * s];
    // her arms first (her back covers their roots and whatever goes in front of her): the right (screen right) up,
    // waving (the back of the hand to us); in the hug both rise round his neck, the elbows out at her shoulders
    const wave = 1 - hug, wv = Math.sin((t - 19.13) * TAU / 0.4348) * (1 - clamp((t - 19.75) / 0.15));
    if (wave > 0.01) { const S0 = U(300, 400), w = U(370 + 40 * wv, -120), el = U(450, 230);
        cvArm2(ctx, S0[0], S0[1], lerp(S0[0], w[0], wave), lerp(S0[1] + 600 * s, w[1], wave), s, 1, P, Lt, { sleeve: 'hoodie', col: cc, kind: 'adult', elbow: [lerp(S0[0] + 40 * s, el[0], wave), lerp(S0[1] + 400 * s, el[1], wave)], hand: { pose: 'open', roll: 0.1 }, handRot: -0.12 + 0.22 * wv }); }
    if (hug > 0.01) for (const sd of [-1, 1]) { const S0 = U(sd * 300, 400), el = U(sd * lerp(380, 500, hug), lerp(700, 230, hug)), w = U(sd * lerp(380, 260, hug), lerp(1000, 60, hug));
        cvArm2(ctx, S0[0], S0[1], w[0], w[1], s, sd, P, Lt, { sleeve: 'hoodie', col: cc, kind: 'adult', elbow: el, noHand: true }); }
    ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(rock * 0.5); ctx.scale(s, s);
    // the back and shoulders (they lift into the hug)
    const shU = 40 * hug;
    ctx.fillStyle = lg(ctx, -360, 0, 380, 0, [[0, shade(cc, 0.35)], [0.45, cc], [0.8, shade(cc, 0.12)], [1, shade(cc, 0.4)]]);
    smoothPath(ctx, [[-120, 250 - shU * 0.5], [-300, 330 - shU], [-380, 480 - shU], [-400, 1400], [400, 1400], [390, 480 - shU], [310, 330 - shU], [130, 250 - shU * 0.5]], true, 0.45); ctx.fill();
    ctx.strokeStyle = col(shade(cc, 0.5), 0.5); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 560); ctx.quadraticCurveTo(-30, 900, 0, 1300); ctx.stroke();   // the spine fold
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(shade(cc, 0.45), 0.35 + 0.3 * hug); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * 330, 470 - shU); ctx.quadraticCurveTo(sd * 200, 600, sd * 90, 640 - 40 * hug); ctx.stroke(); }   // folds from the raised arms
    // the hood, bunched at the nape
    ctx.fillStyle = lg(ctx, 0, 220, 0, 470, [[0, shade(cc, 0.05)], [1, shade(cc, 0.3)]]); smoothPath(ctx, [[-200, 290], [-160, 230], [0, 215], [160, 230], [205, 295], [150, 450], [0, 500], [-150, 450]], true, 0.6); ctx.fill();
    ctx.strokeStyle = col(shade(cc, 0.55), 0.55); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-150, 300); ctx.quadraticCurveTo(0, 420, 150, 300); ctx.stroke();
    // the neck and the ears
    ctx.fillStyle = lg(ctx, -70, 0, 80, 0, [[0, shade(sk.base, 0.25)], [1, sk.base]]); smoothPath(ctx, [[-72, 90], [74, 90], [86, 250], [-84, 250]], true, 0.5); ctx.fill();
    for (const sd of [-1, 1]) { ctx.fillStyle = shade(sk.base, 0.1); ctx.beginPath(); ctx.ellipse(sd * 138, 20, 24, 44, -sd * 0.15, 0, TAU); ctx.fill(); }
    // the head: hair drawn up to the bun (a nape hairline, combed strands), the bun with a tie
    ctx.fillStyle = rg(ctx, 30, -120, 20, 280, [[0, col(_lt(hc, 0.16))], [0.6, hc], [1, col(_dk(hc, 0.35))]]); ctx.beginPath(); ctx.ellipse(0, -30, 140, 175, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = hc; smoothPath(ctx, [[-120, 30], [120, 30], [96, 112], [40, 140], [-40, 140], [-96, 112]], true, 0.6); ctx.fill();
    ctx.strokeStyle = col(_lt(hc, 0.3), 0.35); ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = -2.9 + i * 0.25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 130, -30 + Math.sin(a) * 160 + 40); ctx.quadraticCurveTo(Math.cos(a) * 60, -60, 8, -175); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, 0, -230, 10, 90, [[0, col(_lt(hc, 0.2))], [1, hc]]); ctx.beginPath(); ctx.ellipse(6, -205, 74, 62, 0.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(_dk(hc, 0.4), 0.6); ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(6, -205, 64 - i * 13, 52 - i * 11, 0.1 + i * 0.4, 0.4, 2.6); ctx.stroke(); }
    ctx.fillStyle = '#e8b0a0'; ctx.beginPath(); ctx.ellipse(4, -150, 46, 13, 0.05, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,200,0.45)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(0, -30, 136, 172, 0, -0.9, 0.5); ctx.stroke();   // the window's rim on her hair
    ctx.restore();
    // Ethan's hands on her back (his forearms come round her sides): his right (screen left) between her shoulder
    // blades, his left (screen right) lower; they press in a little on the landing
    if (o.ethHands && t > 19.97) { const E = S3B_CAST.ethan, k = easeOut(clamp((t - 19.97) / 0.12), 2), sq = Math.sin(Math.PI * clamp((t - 20.04) / 0.35));
        for (const [sd, yy, rot, side] of [[-1, 600, 1.25, 1], [1, 860, -1.35, -1]]) {
            const edge = U(sd * 430, yy + 70), wr = U(sd * lerp(420, 230 + 15 * sq, k), yy + 10);
            ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = shade(E.hoodCol, 0.2); ctx.lineWidth = 105 * s; ctx.beginPath(); ctx.moveTo(edge[0] + sd * 80 * s, edge[1] + 30 * s); ctx.lineTo(wr[0], wr[1]); ctx.stroke();
            ctx.strokeStyle = shade(E.hoodCol, 0.38); ctx.lineWidth = 22 * s; ctx.beginPath(); ctx.moveTo(lerp(edge[0], wr[0], 0.75), lerp(edge[1], wr[1], 0.75) - 40 * s); ctx.lineTo(lerp(edge[0], wr[0], 0.75), lerp(edge[1], wr[1], 0.75) + 40 * s); ctx.stroke(); ctx.restore();   // the cuff
            cvHand2(ctx, wr[0] - sd * 30 * s, wr[1], s * 1.1, rot, side, E.skin, Lt, { pose: 'relaxed', roll: 0.12, size: 1.0 }); }
    }
}
// ---------------------------------------------------------------- b4 (19.130-20.435): over Maya's shoulder. He is
// still waving; Ethan flashes past him on his left and runs into her arms (20.0). His hand hangs in the air; the smile
// dies; the hand changes course into his hair (20.08). Focus on him; Maya and the hug soft in the foreground.
shot(19.130, 20.435, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Zn = S3B_NZSTOP, dr = saDrift(t, 0.008, 67), push = easeInOut(clamp(lt / 1.3), 2);
    const cp = [0.25 + dr.x, 1.62 + dr.y, -5.4 + 0.08 * push], yaw = saHead(SA2C_NX - cp[0], Zn - cp[2]) + 0.07;
    const C = saCam({ pos: cp, yaw, pitch: -0.01, f: 1550 + 200 * push, cy: 800 });
    const dN = Zn - C.pos[2], blurAt = Z => 12 * Math.abs(1 / Math.max(0.3, Z - C.pos[2]) - 1 / dN) * dN / 3;
    const near = s3bAhead(t, { subj: 0, maya: false, a7: false }).filter(p => p.Z > C.pos[2] + 0.8 && p.P !== S3B_CAST.a3);
    saBlurLayer(ctx, 's3b4bg', 2.2, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cSunPools(x, C, t, 1.25); sa2cFalloff(x, C, 1); sa2cBeams(x, C, t, 1.0);
        sa2cPeople(x, C, sa2cBackPeople(t).concat(near.filter(p => p.Z > Zn)), t, Lt); });
    sa2cMotes(ctx, C, t, 40, 0.6);
    sa2cPeople(ctx, C, near.filter(p => p.Z <= Zn), t, Lt);
    // Noah: the wave, held, into his hair (the hand drawn over his head)
    const ex = s3bNoahEx(t), v = s3bArmAt(t);
    s3bNoahFig(ctx, C, t, ex, Lt, { wk: 0, Z: Zn, hd: saHead(S3B_MAYA.X - SA2C_NX, S3B_MAYA.Z - Zn), armL: (hp, s, e, sk) => s3bArmSpec(v, sk, s, Lt), handOver: t > 20.12 });
    // Ethan (sharp as he passes him, softer as he nears the lens), then Maya's back, the softest
    const eZ = s3bEthZ(t);
    const hugP = { L: saP(C, S3B_MAYA.X - 0.21, 1.12, S3B_MAYA.Z + 0.06), R: saP(C, S3B_MAYA.X + 0.05, 1.05, S3B_MAYA.Z + 0.12) };
    saBlurLayer(ctx, 's3b4e', blurAt(eZ), x => s3bEthanFig(x, C, t, Lt, { headK: 1 - 0.6 * easeInOut(clamp((t - 19.95) / 0.15), 2), hug: hugP }));
    saBlurLayer(ctx, 's3b4m', blurAt(S3B_MAYA.Z), x => s3bMayaBack(x, C, t, Lt, { ethHands: true }));
    saKeyWash(ctx, 0, 0.22, '#ffe8c8', '#1c2030');
}, { post: lt => ({ grade: saGradeMix(0.1 + 0.45 * clamp((lt - 0.85) / 0.5)), vig: 0.95 + 0.15 * clamp((lt - 0.85) / 0.5), grain: 0.06 }) });

// ---------------------------------------------------------------- b5 (20.435-21.739): close on him, low from his
// right: the cringe hits on the giggle (eyes squeezed, lips pressed, the head pulled into the shoulders); the hand slides
// from his hair to the back of his head and rubs; drops (21.25); a breath out; eyes down; he turns to the door (21.38)
shot(20.435, 21.739, (ctx, lt, t) => {
    const Lt = LT_SA_COR, Zn = S3B_NZSTOP, dr = saDrift(t, 0.01, 71), hit = Math.exp(-Math.max(0, t - 20.435) / 0.09);
    const go = s3bDoorPos(t), pan = clamp((t - 21.32) / 0.42);
    const C = saCam({ pos: [0.04 + dr.x + 0.4 * (go[0] - SA2C_NX) * pan, 1.4 + dr.y, Zn - 1.08], yaw: 0.12 - 0.08 * easeInOut(pan, 2), pitch: 0.07, f: 1800 - 90 * hit, cy: 720, roll: -0.025 + 0.01 * hit });
    saBlurLayer(ctx, 's3b5bg', 8, x => { saCorridor(x, C, t, { openB: { i: 7, k: 1, a: 1 } }); sa2cSunPools(x, C, t, 1.0); sa2cFalloff(x, C, 1);
        sa2cPeople(x, C, sa2cNear(C, sa2cBackPeople(t), 4), t, Lt); });
    const ex = s3bNoahEx(t);
    // the turn away: head first (21.38), then the body; the first step on the kick 21.739 (b6)
    const tn = easeInOut(clamp((t - 21.38) / 0.3), 2);
    ex.yaw = (ex.yaw || 0) - 0.12 * tn; ex.bodyYaw = (ex.bodyYaw || 0) - 0.16 * easeInOut(clamp((t - 21.48) / 0.26), 2);   // only the start of the turn (the eyes lead; this close the rig's 3/4 head distorts): the cut to b6 completes it
    s3bNoahFig(ctx, C, t, ex, Lt, { wk: 0, X: go[0], Z: go[1], hd: Math.PI + 0.1, armL: (hp, s, e, sk) => s3bArmSpec(s3bArmAt(t), sk, s, Lt), grip: { sq: 0.7 + 0.2 * (1 - hit) * clamp((t - 20.44) / 0.1), tremor: 0.8 } });
    saKeyWash(ctx, Math.PI, 0.3, '#ffe8c8', '#1c2030');
    saTunnel(ctx, 0.45 + 0.2 * hit, { cx: 520, cy: 640, r: 620, blur: 10 });
}, { post: lt => ({ grade: saGradeMix(0.7 + 0.15 * clamp(lt / 0.6)), vig: 1.15 + 0.1 * clamp(lt / 0.6), grain: 0.065 }) });

// ---------------------------------------------------------------- Noah from behind (b6, small in a wide): the pack on
// his back, the hood bunched under it, the backs of his arms and hands swinging, his trainers' soles as he steps; head
// down. Steps on the kicks (a beat each); ph = the walk phase
function s3bNoahBack(ctx, C, X, Z, t, o = {}) {
    const P = SA_NOAH, hp = saP(C, X, 1.6, Z), ft = saP(C, X, 0, Z); if (hp[2] < 0.3) return null;
    const s = saScaleAt(C, X, 1.6, Z), Hh = (ft[1] - hp[1]) / s, st = (t - 21.739) / (BM.beat / 2), ph = ((st % 2) + 2) % 2, wk = o.wk ?? 1;
    const bob = -Math.cos(TAU * (st - 0.15)) * 18 * wk, sway = Math.sin(Math.PI * st) * 14 * wk, turn = o.turn || 0;
    ctx.save(); ctx.translate(hp[0], hp[1] + bob * s); ctx.scale(s, s);
    // legs (trousers) and trainers: the swing leg's heel lifts (its sole shows), the stance leg straight
    const hipY = 1330, legs = [];
    for (const [sd, off] of [[-1, 0], [1, 1]]) { const p = ((ph + off) % 2) / 2, swing = p < 0.5 ? Math.sin(p / 0.5 * Math.PI) : 0;
        legs.push({ sd, swing, x: sd * 78 + sway * 0.3, lift: 150 * swing * wk, kneeX: sd * 6 * swing }); }
    for (const L of legs.sort((a, b) => a.swing - b.swing)) {
        const top = [L.x, hipY], knee = [L.x + L.kneeX, lerp(hipY, Hh, 0.5) - L.lift * 0.3], ank = [L.x * 0.9, Hh - 60 - L.lift];
        ctx.strokeStyle = shade(P.legs, 0.1 + 0.15 * L.swing); ctx.lineCap = 'round'; ctx.lineWidth = 150; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(knee[0], knee[1]); ctx.stroke();
        ctx.lineWidth = 125; ctx.beginPath(); ctx.moveTo(knee[0], knee[1]); ctx.lineTo(ank[0], ank[1]); ctx.stroke();
        ctx.fillStyle = '#d8d6d0'; ctx.beginPath(); ctx.ellipse(ank[0], ank[1] + 60, 72, 46 + 20 * L.swing, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = L.swing > 0.2 ? '#8a8a88' : '#f4f2ec'; ctx.beginPath(); ctx.ellipse(ank[0], ank[1] + 82, 66, 22 + 22 * L.swing, 0, 0, TAU); ctx.fill(); }
    // the hoodie: shoulders to hips
    const hc = P.hoodCol; ctx.fillStyle = lg(ctx, -340, 0, 340, 0, [[0, shade(hc, 0.3)], [0.5, hc], [1, shade(hc, 0.35)]]);
    smoothPath(ctx, [[-130, 240], [-320, 330], [-350, 700], [-300, 1400], [300, 1400], [350, 700], [320, 330], [130, 240]], true, 0.4); ctx.fill();
    ctx.fillStyle = shade(hc, 0.4); ctx.fillRect(-300, 1330, 600, 70);   // the waistband
    // arms: the backs of the sleeves, swinging opposite the legs; the backs of the hands
    for (const sd of [-1, 1]) { const a = Math.sin(Math.PI * st + (sd > 0 ? 0 : Math.PI)) * wk, sx = sd * 330, sy = 380, wx = sd * (360 - 10 * a) + turn * 40, wy = 1260 - 60 * Math.abs(a);
        ctx.strokeStyle = shade(hc, 0.18 - 0.1 * a); ctx.lineCap = 'round'; ctx.lineWidth = 120; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sd * 380, 820, wx, wy); ctx.stroke();
        ctx.fillStyle = shade(hc, 0.4); ctx.beginPath(); ctx.ellipse(wx, wy + 40, 66, 34, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = shade(P.skin.base, 0.15); ctx.beginPath(); ctx.ellipse(wx + sd * 4, wy + 120, 52, 80, sd * 0.1, 0, TAU); ctx.fill(); }
    // the pack: a dark slab with a zip arc and a grab loop; the straps over the shoulders
    ctx.fillStyle = lg(ctx, -240, 0, 240, 0, [[0, '#1e2126'], [0.5, '#3a3f48'], [1, '#1c1f24']]); ctx.beginPath(); ctx.roundRect(-235, 380, 470, 760, 90); ctx.fill();
    ctx.strokeStyle = col('#9aa0aa', 0.3); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-170, 520); ctx.quadraticCurveTo(0, 430, 170, 520); ctx.stroke();
    ctx.fillStyle = '#2a2d34'; ctx.beginPath(); ctx.roundRect(-150, 760, 300, 260, 40); ctx.fill();
    ctx.strokeStyle = '#2a2d34'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-30, 385); ctx.quadraticCurveTo(0, 330, 30, 385); ctx.stroke();
    // the hood bunched above the pack, the neck, the head down (the crown and the back of his hair), the ears
    ctx.fillStyle = shade(hc, 0.12); smoothPath(ctx, [[-190, 300], [-140, 240], [0, 228], [140, 240], [190, 300], [120, 400], [-120, 400]], true, 0.6); ctx.fill();
    ctx.fillStyle = shade(P.skin.base, 0.2); ctx.fillRect(-70, 140, 140, 120);
    for (const sd of [-1, 1]) { ctx.fillStyle = shade(P.skin.base, 0.1); ctx.beginPath(); ctx.ellipse(sd * 142 + turn * 20, 10, 24, 44, 0, 0, TAU); ctx.fill(); }
    const hcl = P.hairCol; ctx.fillStyle = rg(ctx, 20, -100, 20, 260, [[0, col(_lt(hcl, 0.15))], [1, hcl]]); ctx.beginPath(); ctx.ellipse(turn * 14, -40, 150, 178, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(_dk(hcl, 0.35), 0.5); ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.3; ctx.beginPath(); ctx.moveTo(turn * 14 + Math.cos(a) * 60, -120 + Math.sin(a) * 40); ctx.quadraticCurveTo(turn * 14 + Math.cos(a) * 140, -40 + Math.sin(a) * 120, turn * 14 + Math.cos(a) * 150, 60 + Math.sin(a) * 40); ctx.stroke(); }
    ctx.restore();
    return { hp, s, ft };
}
// the open doorway of B10: a lit classroom beyond (a warm wall, the light of its windows, a desk's edge)
function s3bDoorway(ctx, C, t) {
    const x = SA_COR.x0 + 0.004, za = -2.7, zb = -1.7, h = 2.1;
    if (!saPath(ctx, C, [[x, 0, za], [x, 0, zb], [x, h, zb], [x, h, za]])) return;
    const a = saP(C, x, h, za), b = saP(C, x, 0, zb); ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, '#f6ead2'], [0.55, '#e2cfaa'], [1, '#9a8a6c']]); ctx.fill();
    ctx.save(); ctx.clip();
    const fl0 = saP(C, x - 3, 0, za), fl1 = saP(C, x - 3, 0, zb); ctx.fillStyle = '#b8a688'; ctx.beginPath(); ctx.moveTo(a[0] - 400, Math.min(fl0[1], fl1[1]) - 10); ctx.lineTo(b[0] + 400, Math.min(fl0[1], fl1[1]) - 10); ctx.lineTo(b[0] + 400, b[1] + 50); ctx.lineTo(a[0] - 400, b[1] + 50); ctx.closePath(); ctx.fill();
    const w0 = saP(C, x - 3.2, 2.0, za - 0.6), w1 = saP(C, x - 3.2, 0.95, za + 0.6); ctx.fillStyle = 'rgba(255,250,236,0.85)'; ctx.fillRect(Math.min(w0[0], w1[0]), w0[1], Math.abs(w1[0] - w0[0]) + 4, w1[1] - w0[1]);
    for (const [dx, dz] of [[-0.8, za + 0.2], [-1.9, za + 0.5]]) { const d0 = saP(C, x + dx, 0.74, dz), d1 = saP(C, x + dx - 0.5, 0.74, dz + 0.45), g0 = saP(C, x + dx, 0, dz), r = 1 / Math.max(0.5, d0[2]);
        ctx.fillStyle = '#7a5a3c'; ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.lineTo(d1[0], d1[1] + 20 * r); ctx.lineTo(d0[0], d0[1] + 20 * r); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3a3e44'; ctx.fillRect(d0[0] - 4 * r, d0[1], 8 * r, g0[1] - d0[1]);
        const hd = saP(C, x + dx - 0.25, 1.2, dz + 0.5); ctx.fillStyle = '#4a3a30'; ctx.beginPath(); ctx.ellipse(hd[0], hd[1], 60 * r, 70 * r, 0, 0, TAU); ctx.fill(); ctx.fillStyle = dx < -1 ? '#6a7a5a' : '#a85a4a'; ctx.beginPath(); ctx.ellipse(hd[0], hd[1] + 190 * r, 120 * r, 130 * r, 0, Math.PI, 0); ctx.fill(); }
    ctx.restore();
    // the leaf, swung in against the inner wall (its edge shows at the near jamb), the frame
    const j0 = saP(C, x, 0, zb), j1 = saP(C, x, h, zb), k0 = saP(C, x - 0.12, 0, zb - 0.04), k1 = saP(C, x - 0.12, h, zb - 0.04);
    ctx.fillStyle = '#9a7046'; ctx.beginPath(); ctx.moveTo(j0[0], j0[1]); ctx.lineTo(j1[0], j1[1]); ctx.lineTo(k1[0], k1[1]); ctx.lineTo(k0[0], k0[1]); ctx.closePath(); ctx.fill();
    // light spilling onto the corridor floor
    const f0 = saP(C, x, 0, za), f1 = saP(C, x + 0.9, 0, (za + zb) / 2), f2 = saP(C, x, 0, zb);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,236,200,0.18)'; ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f2[0], f2[1]); ctx.closePath(); ctx.fill(); ctx.restore();
}
// loose walking arms for a figure coming toward us: nearly straight, the elbows soft and close, the hands relaxed by
// the thighs (the thumb side to the lens), a small swing against the stride (k = -1..1)
function s3bLooseArms(k) {
    return (hp, s) => { const arm = sd => { const q = sd * k, wx = sd * (290 + 8 * q), wy = 1330 - 25 * Math.abs(q) - 20 * q, ex = sd * 325, ey = 880;
        return { w: [hp[0] + wx * s, hp[1] + wy * s], elbow: [hp[0] + ex * s, hp[1] + ey * s], hand: { pose: cv2PoseMix('relaxed', 'drape', 0.6), roll: 1.35 }, handRot: Math.atan2(wy - ey, wx - ex) + Math.PI / 2 + 0.16 * sd }; };
        return { L: arm(-1), R: arm(1) }; };
}

// ---------------------------------------------------------------- b6 (21.739-22.609): OBJECTIVE. High and wide behind
// him, natural colour, deep focus: nobody noticed. The pair by the door talk on, the boy at the lockers packs his bag,
// the boy at the window scrolls, Maya and Ethan walk off talking; he slips through the door of B10 (gone by 22.55)
shot(21.739, 22.6087, (ctx, lt, t) => {
    const Lt = LT_SA_COR_B, dr = saDrift(t, 0.01, 73), push = easeInOut(clamp(lt / 0.87), 2);
    const C = saCam({ pos: [0.5 + dr.x, 1.95 + dr.y - 0.03 * push, 1.0 - 0.15 * push], yaw: Math.PI + 0.24 + 0.04 * push, pitch: -0.13, f: 1050, cy: 820 });
    const pos = s3bDoorPos(t), inside = pos[0] < SA_COR.x0 + 0.02;
    // the people: everyone busy (subj 0), Maya and Ethan walking off toward the lens
    const L = s3bAhead(t, { subj: 0, maya: false, a7: false });
    const mZ = s3bOffZ(t, S3B_MAYA.Z), eZ = s3bOffZ(t, S3B_EHUG.Z + 0.25);
    L.push({ P: S3B_CAST.maya, X: S3B_MAYA.X, Z: mZ, hd: 0.15, life: { listen: 1 }, arms: SA_ARMS.phone(), phone: '#f2d6c8', walk: { dir: 1, v: S3B_OFF.v, t0: S3B_OFF.t0, z0: S3B_MAYA.Z, ref: S3B_OFF.t0 }, ex: (tt, life) => ({ smile: 0.6, cheek: 0.35, lookX: -0.5, lookY: 0.1, pitch: 0.05 }) });
    L.push({ P: S3B_CAST.ethan, X: 0.5, Z: eZ, hd: -0.15, life: { talk: 1 }, arms: s3bLooseArms(Math.sin(Math.PI * (t - S3B_OFF.t0) / BM.beat)), walk: { dir: 1, v: S3B_OFF.v, t0: S3B_OFF.t0 + BM.beat, z0: S3B_EHUG.Z + 0.25, ref: S3B_OFF.t0 }, ex: (tt, life) => ({ smile: 0.5, lookX: 0.5, pitch: 0.02 }) });
    saBlurLayer(ctx, 's3b6', 0.6, x => {
        saCorridor(x, C, t, {}); s3bDoorway(x, C, t); sa2cSunPools(x, C, t, 1.15); sa2cFalloff(x, C, 0.8); sa2cBeams(x, C, t, 0.8);
        // depth order: people further than him, him, the nearer ones
        const dz = p => saToCam(C, p.X, 1, p.Z)[2], dN = saToCam(C, pos[0], 1, pos[1])[2];
        sa2cPeople(x, C, L.filter(p => dz(p) > dN), t, Lt);
        x.save();
        if (inside) { const a = saP(C, SA_COR.x0, -0.5, -1.7), b = saP(C, SA_COR.x0, 2.1, -1.7); x.beginPath(); x.moveTo(a[0], a[1] + 400); x.lineTo(b[0], b[1]); x.lineTo(b[0] - 3000, b[1]); x.lineTo(a[0] - 3000, a[1] + 400); x.closePath(); x.clip(); }
        const ft = saP(C, pos[0], 0, pos[1]); saContactShadow(x, ft[0], ft[1], 90 / ft[2] * 3, 30 / ft[2] * 3, 0.3, 6);
        s3bNoahBack(x, C, pos[0], pos[1], t, { turn: -0.6 });
        x.restore();
        sa2cPeople(x, C, L.filter(p => dz(p) <= dN), t, Lt); });
    sa2cMotes(ctx, C, t, 40, 0.5);
}, { post: lt => ({ grade: SA_GRADE.real, vig: 0.85, grain: 0.055 }) });

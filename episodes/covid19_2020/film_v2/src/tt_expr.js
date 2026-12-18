// ============================================================================
// TETANUS · expression presets and the animated tetanus face drivers (lockjaw attempt, risus onset, paroxysm).
// All pure functions of t. Channels are documented in tt_face.js.
// ============================================================================
'use strict';
const TT_EX = {
    neutral:   {},
    work:      { browDown: 0.35, browIn: 0.2, squint: 0.25, press: 0.35, lookY: 0.35, sweat: 0.35 },
    content:   { smile: 0.7, cheek: 0.55, squint: 0.2, browUp: 0.1 },
    laugh:     { smile: 0.95, cheek: 0.85, jaw: 0.32, squint: 0.45, browUp: 0.2 },
    pain:      { browDown: 0.55, browIn: 0.9, squint: 0.95, teethOnly: 0.85, nostril: 0.9, flare: 0.8, shoulders: 0.35, asym: 0.4, frown: 0.3 },
    unease:    { browIn: 0.55, browUp: 0.3, lookX: -0.35, lookY: 0.15, press: 0.45, frown: 0.45 },
    stiff:     { chew: 0.7, strain: 0.35, lock: 0.6, browIn: 0.45, browDown: 0.25, press: 0.3, lookY: 0.2 },
    attempt:   { lock: 0.95, strain: 1, jaw: 0.8, teethOnly: 0.75, browUp: 0.55, browIn: 0.8, wide: 0.35, neck: 0.55, flare: 0.7, veins: 0.45, sweat: 0.45, lookY: 0.1 },
    panic:     { lock: 1, clench: 0.7, wide: 1, open: 1.3, browUp: 1, browIn: 0.9, flare: 1, nostril: 0.6, sweat: 0.6, neck: 0.5, pallor: 0.15 },
    risus:     { risus: 1, clench: 1, lock: 1, browUp: 1, browIn: 0.9, open: 1.3, wide: 0.85, neck: 0.65, sweat: 0.5, flush: 0.12 },
    spasm:     { risus: 1, clench: 1, lock: 1, pitch: -0.55, neck: 1, veins: 1, flush: 0.5, spasm: 1, wide: 0.85, open: 1.25, browUp: 1, browIn: 1, tear: 0.5, sweat: 0.9 },
    trapped:   { risus: 0.85, clench: 1, lock: 1, tear: 0.85, stream: 0.6, browIn: 0.95, browUp: 0.6, open: 1.05, sweat: 0.6, pallor: 0.2, neck: 0.4 },
    breathless:{ risus: 0.8, clench: 1, lock: 1, cyan: 0.75, pallor: 0.4, wide: 0.7, open: 1.2, flare: 1, neck: 1, browUp: 0.8, browIn: 0.8, sweat: 0.7 },
    exhausted: { risus: 0.55, clench: 0.7, lock: 1, open: 0.5, browIn: 0.5, browUp: 0.3, sweat: 0.8, pallor: 0.45, cyan: 0.15, tear: 0.4, lookY: 0.2 },
    // family / doctor
    fear:      { browIn: 1, browUp: 0.8, wide: 0.5, open: 1.15, press: 0.35, tear: 0.55, flare: 0.3 },
    grief:     { browIn: 1, browUp: 0.55, squint: 0.35, tear: 0.9, stream: 0.7, frown: 0.6, press: 0.3, lookY: 0.4 },
    grave:     { browDown: 0.3, browIn: 0.45, press: 0.5, lookY: 0.25, frown: 0.25 },
    // V3: a child's happy face: a sweet closed-lip smile with round cheeks, a hint of teeth when she giggles (no adult laugh)
    sweet:     { smile: 0.9, cheek: 0.45, jaw: 0.07, squint: 0.1, browUp: 0.3, flush: 0.25 },
    giggle:    { smile: 1, cheek: 0.55, jaw: 0.14, squint: 0.3, browUp: 0.35, flush: 0.35 },
    hope:      { smile: 0.35, browUp: 0.35, browIn: 0.3, cheek: 0.2, open: 1.05 },
};
// blend two expressions (k 0 = a, 1 = b)
function ttMix(a, b, k) { const o = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]); for (const n of keys) { const va = a[n] ?? TT_EX0[n] ?? 0, vb = b[n] ?? TT_EX0[n] ?? 0; o[n] = (typeof va === 'number' && typeof vb === 'number') ? lerp(va, vb, k) : (k < 0.5 ? va : vb); } return o; }
// ---------------------------------------------------------------- lockjaw: he tries to open his mouth and cannot
// u: 0..1 across the attempt (about 2.6 s): intention -> effort -> the jaw quivers a few millimetres -> fails -> panic
function ttLockjaw(u, t) {
    const intent = smooth(span(u, 0.0, 0.18)), effort = smooth(span(u, 0.12, 0.45)), fail = smooth(span(u, 0.55, 0.75)), panic = smooth(span(u, 0.7, 0.95));
    const tryJaw = effort * (1 - fail * 0.6);
    return {
        lock: 0.95, jaw: 0.85 * tryJaw, strain: effort * (1 - panic * 0.4), clench: fail * 0.35, teethOnly: 0.8 * effort,
        browUp: 0.25 * intent + 0.35 * effort + 0.45 * panic, browIn: 0.3 * intent + 0.5 * effort + 0.2 * panic, browDown: 0.2 * intent * (1 - effort),
        lookY: 0.25 * intent * (1 - panic) - 0.1 * panic, lookX: 0.25 * panic * Math.sin(t * 5.5),
        wide: 0.2 * effort + 0.8 * panic, open: 1 + 0.25 * panic - 0.1 * effort * (1 - panic), squint: 0.25 * effort * (1 - panic),
        neck: 0.6 * effort, veins: 0.5 * effort, flare: 0.5 * effort + 0.6 * panic, nostril: 0.6 * panic, sweat: 0.3 + 0.3 * effort, flush: 0.25 * effort,
        shoulders: 0.25 * effort, pitch: -0.12 * effort, roll: 0.03 * Math.sin(t * 2.1),
    };
}
// ---------------------------------------------------------------- risus sardonicus creeping in (u 0..1)
function ttRisusOnset(u, t) {
    const a = smooth(span(u, 0, 0.6)), b = smooth(span(u, 0.35, 1));
    return ttMix(ttMix(TT_EX.unease, { lock: 1, clench: 0.8, risus: 0.55, browIn: 0.7, browUp: 0.5, wide: 0.2 }, a), TT_EX.risus, b);
}
// ---------------------------------------------------------------- the paroxysm, driven by the soundtrack's signature
// hits: on each gasp (inhale event) the eyes fly open and the nostrils flare; on the CLANG every muscle cramps at once
// (grin, clench, neck cords, head thrown back), then it eases back to the sustained risus over ~1.2 s.
function ttParoxysm(t, base = TT_EX.risus, o = {}) {
    const sig = (BM.events.sig || []).filter(e => e.t <= t + 0.5);
    let hit = 0, gasp = 0;
    for (const e of sig) {
        const d = t - e.t; if (d >= -0.02 && d < 3) hit = Math.max(hit, d < 0 ? 1 + d / 0.02 : Math.exp(-d / (o.tau ?? 0.55)));
        if (e.gasp != null) { const g = t - e.gasp; if (g >= 0 && t < e.t) gasp = Math.max(gasp, smooth(clamp(g / Math.max(0.1, e.t - e.gasp)))); }
    }
    const ex = ttMix(base, TT_EX.spasm, hit);
    ex.wide = clamp((ex.wide || 0) + gasp * 0.8); ex.flare = clamp((ex.flare || 0) + gasp); ex.nostril = gasp; ex.browUp = clamp((ex.browUp || 0) + gasp * 0.3);
    ex.pitch = (ex.pitch || 0) + gasp * 0.1; ex.shoulders = (ex.shoulders || 0) + gasp * 0.5 + hit * 0.3;
    ex.spasm = Math.max(ex.spasm || 0, hit * 0.9, (o.tremor ?? 0.15));
    return ex;
}

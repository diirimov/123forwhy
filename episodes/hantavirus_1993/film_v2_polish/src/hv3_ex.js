// ============================================================================
// HANTAVIRUS · V2 polish · the expression library: one preset per emotional beat, so every face in the film is
// acted, not defaulted. The old film reused one "fear" face (brows up, eyes wide, mouth open) almost everywhere.
// These presets use the whole Tetanus/Kuru channel set (smile, cheek, press, frown, squint, lid, teethOnly, lift,
// asym, lookX/Y, pitch, roll) so happiness, concern, exhaustion, panic, grief and determination read differently
// even at phone size. Channels are documented in tt_face.js.
// ============================================================================
'use strict';
const HX = {
    // happiness: a real (Duchenne) smile, cheeks up, eyes narrowed by the cheeks, brows relaxed
    joy:       { smile: 0.9, cheek: 0.8, squint: 0.35, browUp: 0.15, jaw: 0.1, flush: 0.1 },
    laughing:  { smile: 1, cheek: 0.95, squint: 0.6, browUp: 0.25, jaw: 0.3, pitch: -0.06, flush: 0.15 },
    tender:    { smile: 0.45, cheek: 0.35, squint: 0.15, browUp: 0.2, browIn: 0.15, lookY: 0.1 },
    // concern: inner brows knit, lips pressed, the gaze held (not wide)
    concern:   { browIn: 0.75, browUp: 0.3, press: 0.55, frown: 0.25, squint: 0.15, lookY: 0.05 },
    worry:     { browIn: 0.9, browUp: 0.55, fearBrow: 0.35, press: 0.35, frown: 0.35, lift: 0.1, asym: 0.2 },
    // illness: heavy lids, glassy unfocused eyes, slack mouth, sweat and pallor
    fever:     { open: 0.62, squint: 0.1, browIn: 0.35, browUp: 0.2, jaw: 0.08, sweat: 0.9, pallor: 0.25, flush: 0.35, lookY: 0.15, breath: 0.6 },
    exhausted: { open: 0.48, browIn: 0.3, browUp: 0.15, jaw: 0.16, frown: 0.2, sweat: 0.8, pallor: 0.4, cyan: 0.15, lookY: 0.3, pitch: 0.1 },
    // breathlessness, rising: concern -> effort -> panic (lips pulled back from the teeth, nostrils flared, eyes wide)
    effort:    { browIn: 0.8, browDown: 0.3, squint: 0.45, teethOnly: 0.5, lift: 0.3, asym: 0.3, nostril: 0.8, flare: 0.6, neck: 0.6, sweat: 0.7, strain: 0.4 },
    panic:     { fearBrow: 1, browIn: 1, browUp: 0.7, wide: 0.9, fearMouth: 0.8, jaw: 0.35, teethOnly: 0.4, nostril: 1, flare: 1, neck: 0.9, sweat: 0.9, pallor: 0.2, cyan: 0.25 },
    gasp:      { browIn: 0.9, browUp: 0.5, squint: 0.9, jaw: 0.75, fearMouth: 0.6, pitch: -0.22, neck: 1, nostril: 1, flare: 0.8, sweat: 0.9, cyan: 0.3 },
    pleading:  { fearBrow: 1, browIn: 1, wide: 0.25, jaw: 0.18, fearMouth: 0.5, tear: 0.8, stream: 0.6, lookY: -0.25, cyan: 0.25, neck: 0.5 },
    // grief: the face crumples: brows knit and up, eyes squeezed, mouth corners down and trembling, chin wrinkled
    sob:       { browIn: 1, browUp: 0.85, fearBrow: 0.6, squint: 0.9, frown: 1, fearMouth: 0.5, jaw: 0.14, strain: 0.35, tear: 1, stream: 1, lookY: 0.35, pitch: 0.12 },
    numb:      { open: 0.72, browIn: 0.25, frown: 0.35, press: 0.2, tear: 0.6, stream: 0.4, lookY: 0.15, lookX: 0.15 },
    // the doctors: shock / realisation / resolve
    shock:     { wide: 0.75, browUp: 0.9, browIn: 0.2, jaw: 0.22, lookY: -0.05 },
    realize:   { wide: 0.45, browUp: 0.45, browIn: 0.6, press: 0.15, jaw: 0.08, lookY: 0.0 },
    determined:{ browDown: 0.8, browIn: 0.7, press: 0.9, squint: 0.35, frown: 0.15, lookY: 0.0, flare: 0.3 },
    focus:     { browDown: 0.35, browIn: 0.4, squint: 0.4, press: 0.4, lookY: 0.35 },
    listening: { browUp: 0.35, browIn: 0.3, press: 0.3, lookX: -0.3, pitch: 0.06, roll: -0.04 },
    // the elder: wise, grave, knowing; speaking
    knowing:   { browDown: 0.2, browIn: 0.35, squint: 0.35, press: 0.4, frown: 0.3, lookY: 0.05 },
    speaking:  { browIn: 0.4, browUp: 0.2, squint: 0.25, jaw: 0.12, frown: 0.2 },
    sorrow:    { browIn: 0.7, browUp: 0.45, open: 0.78, frown: 0.55, press: 0.3, lookY: 0.3, tear: 0.4 },
    // resolve under the mask (eyes only)
    resolve:   { browDown: 0.45, browIn: 0.5, squint: 0.3, lookY: 0.05 },
};
// blend presets: hx('joy', 'concern', k) or hx(objA, objB, k); extra fields merged on top
function hx(a, b, k = 0, extra) { const A = typeof a === 'string' ? HX[a] : a, B = typeof b === 'string' ? HX[b] : (b || A); const o = ttMix(A, B, clamp(k)); return extra ? Object.assign(o, extra) : o; }
// talking: the jaw moves on syllables (deterministic), for a character who speaks under the music
function hxTalk(t, k = 1, seed = 1) { const s = Math.max(0, Math.sin(t * 13 + seed) * 0.6 + Math.sin(t * 7.3 + seed * 2) * 0.4); return 0.05 + 0.18 * s * k; }
// a blink track (deterministic): returns 0..1
function hxBlink(t, seed = 1, period = 3.1) { const ph = ((t + hash(seed) * period) % period) / period; return ph > 0.955 ? Math.sin((ph - 0.955) / 0.045 * Math.PI) : 0; }

// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · cast. Personas for the Tetanus V4 face/body engine (tt_face.js, tt_body.js),
// re-dressed for northern Italy in the 1980s, plus the illness as expression channels.
//
// The illness (fatal familial insomnia) is drawn with the channels added to tt_face.js for this film:
//   ins   sleeplessness: violet-brown crescents under the eyes, hollow cheeks and temples, red sclera
//   pin   miosis: pinpoint pupils (an early autonomic sign)
//   droop heavy upper lids that never close
// plus the engine's own sweat, pallor, tremor (spasm), wide, browIn/browUp, tear.
// One number, the stage u (0 healthy .. 1 the end), drives all of them through ffIll(u, t).
// ============================================================================
'use strict';
const FF_SKIN = {
    father: { base: '#c99872', dark: '#5e3826', light: '#ecc6a2', lip: '#9a5c4c', lipL: '#b87a68', gum: '#c07a74' },
    mother: { base: '#d9a888', dark: '#6e4232', light: '#f6d4b8', lip: '#b05a58', lipL: '#cc8078', gum: '#cc8282' },
    girl:   { base: '#e0b090', dark: '#744836', light: '#fadcc2', lip: '#bc6662', lipL: '#d88c84', gum: '#d08886' },
    docA:   { base: '#d2a48a', dark: '#644034', light: '#f0d0ba', lip: '#9c5e56', lipL: '#b87e72', gum: '#c08080' },
    docB:   { base: '#c08a68', dark: '#563220', light: '#e6bc98', lip: '#8e5446', lipL: '#ac7060', gum: '#b87470' },
    anc:    { base: '#caa080', dark: '#5a3a2a', light: '#ecc8aa', lip: '#98605a', lipL: '#b47a70', gum: '#b87878' },
};
// The father: dark side-parted hair greying at the temples, a full moustache, brown eyes, a strong jaw. Striped pyjamas
// at night, a brown cardigan by day. His identity marker: the moustache + the grey wings at the temples.
const FATHER = { name: 'father', skin: FF_SKIN.father, hair: 'side', hairCol: '#2a1c16', grey: 0.35, female: false, w: 1.0, jawW: 1.06, chin: 1.06, eyeS: 1.0, noseW: 1.1,
    lipT: 0.85, age: 0.42, neck: 1.08, iris: '#5a3a22', moustache: 0.95, browW: 1.25, seed: 7, stubble: 0.2, pyjama: { base: '#d4dae4', stripe: '#3e5486' },
    outfit: 'plain', colors: { shirt: '#d4dae4', stripe: '#3e5486', trousers: '#c8cfdb', boots: '#3a2a22', collar: '#d4dae4' } };
const FATHER_DAY = Object.assign({}, FATHER, { pyjama: null, cardigan: '#6e5640', shirt: '#e4dccc', tie: false,
    colors: { shirt: '#e4dccc', cardigan: '#6e5640', trousers: '#4a4038', boots: '#2a1e16', collar: '#e4dccc' } });
// The mother: dark hair up, warm hazel eyes, a burgundy blouse and a small gold cross.
const MOTHER = { name: 'mother', skin: FF_SKIN.mother, hair: 'curls', hairCol: '#3a2418', female: true, w: 0.92, jawW: 0.88, chin: 1.02, eyeS: 1.08, noseW: 0.92, lipT: 1.06,
    age: 0.36, neck: 0.9, iris: '#6a4a26', seed: 23, blouse: '#7e3040', necklace: true, colors: { dress: '#7e3040', apron: '#7e3040', shawl: '#5a2a32', boots: '#1e1610' } };
// The daughter: about twenty, the same brown eyes as her father (the inheritance is in the eyes), a blue blouse.
const DAUGHTER = { name: 'daughter', skin: FF_SKIN.girl, hair: 'long', hairCol: '#4a2a1a', female: true, w: 0.92, jawW: 0.84, chin: 0.98, eyeS: 1.14, noseW: 0.88, lipT: 1.0,
    age: 0.04, neck: 0.86, iris: '#5a3a22', seed: 37, blouse: '#3e6a8e', colors: { dress: '#2e4a66', apron: '#2e4a66', shawl: '#2e4a66', boots: '#1e1610' } };
// The neurologist (grey, big 1980s frames) and his younger colleague (dark, clean-shaven).
const DOC_A = { name: 'neurologist', skin: FF_SKIN.docA, hair: 'side', hairCol: '#8a8478', grey: 0.9, female: false, w: 1.0, jawW: 1.0, chin: 1.02, eyeS: 0.94, noseW: 1.04, lipT: 0.8,
    age: 0.6, neck: 1.0, iris: '#4a3222', glasses: 'frames', frameCol: '#4a3426', moustache: 0.0, chops: 0, seed: 41, labcoat: true, shirt: '#dfe6ee', tie: '#2e3a5e',
    outfit: 'coat', colors: { coat: '#e8e6e0', vest: '#dfe6ee', shirt: '#dfe6ee', trousers: '#3a3c44', shoes: '#141210' } };
const DOC_B = { name: 'young doctor', skin: FF_SKIN.docB, hair: 'side', hairCol: '#1e1410', female: false, w: 0.93, jawW: 0.94, chin: 1.14, eyeS: 0.98, noseW: 0.96, lipT: 0.85,
    age: 0.2, neck: 1.0, iris: '#3a2416', seed: 53, labcoat: true, shirt: '#e8eef4', tie: '#6a2a2a', stubble: 0.55, moustache: 0.55, chops: 0.7,
    outfit: 'coat', colors: { coat: '#ebe9e3', vest: '#e8eef4', shirt: '#e8eef4', trousers: '#2e3036', shoes: '#141210' } };
// Ancestors for the portrait wall: the same brown eyes and the same sleepless stare, across two centuries.
const ANC = [
    { yr: '1765', name: 'the Venetian doctor', skin: FF_SKIN.anc, hair: 'side', hairCol: '#d8d2c6', female: false, w: 1.02, jawW: 1.04, chin: 1.08, eyeS: 0.98, noseW: 1.12, lipT: 0.8, age: 0.5, neck: 1.0, iris: '#5a3a22', seed: 61, coat: '#3a2436', style: 'oil' },
    { yr: '1830', name: 'a daughter', skin: FF_SKIN.anc, hair: 'bun', hairCol: '#3a2418', female: true, w: 0.92, jawW: 0.86, chin: 1.0, eyeS: 1.1, noseW: 0.94, lipT: 1.0, age: 0.3, neck: 0.9, iris: '#5a3a22', seed: 67, collar: '#2a2a3a', shawl: '#4a3a3a', style: 'oil' },
    { yr: '1890', name: 'a grandson', skin: FF_SKIN.anc, hair: 'side', hairCol: '#2a1c14', female: false, w: 1.0, jawW: 1.04, chin: 1.04, eyeS: 1.0, noseW: 1.06, lipT: 0.8, age: 0.38, neck: 1.0, iris: '#5a3a22', seed: 71, moustache: 1.0, coat: '#1e1c22', style: 'sepia' },
    { yr: '1925', name: 'a great-aunt', skin: FF_SKIN.anc, hair: 'bun', hairCol: '#2a1810', female: true, w: 0.94, jawW: 0.88, chin: 1.0, eyeS: 1.08, noseW: 0.92, lipT: 1.02, age: 0.34, neck: 0.9, iris: '#5a3a22', seed: 79, collar: '#3a3a3a', style: 'bw' },
    { yr: '1955', name: 'his father', skin: FF_SKIN.anc, hair: 'side', hairCol: '#1e1612', grey: 0.2, female: false, w: 1.02, jawW: 1.06, chin: 1.06, eyeS: 1.0, noseW: 1.08, lipT: 0.82, age: 0.45, neck: 1.04, iris: '#5a3a22', seed: 83, moustache: 0.7, coat: '#2a2a30', style: 'bw' },
];
// ---------------------------------------------------------------- lights
const LT_MOON = { x: 0.6, key: '#a9bcff', amb: '#0a0c1e', rim: '#b8c8ff', rimK: 0.95, k: 0.75 };
const LT_LAMP = { x: -0.55, key: '#ffc27a', amb: '#1a1218', rim: '#a9bcff', rimK: 0.8, k: 1 };
const LT_DAWN = { x: 0.62, key: '#ffd9a8', amb: '#2a2230', rim: '#ffe6c0', rimK: 0.85, k: 0.95 };
const LT_DAY = { x: 0.55, key: '#fff0dc', amb: '#3a3430', rim: '#fff4e0', rimK: 0.75, k: 1 };
const LT_HOSP = { x: -0.3, key: '#e8f4ee', amb: '#1e2a2a', rim: '#bfe8e0', rimK: 0.7, k: 0.95 };
const LT_GHOST = { x: 0.2, key: '#9ab8ff', amb: '#060818', rim: '#d0dcff', rimK: 1, k: 0.6 };
// ---------------------------------------------------------------- the illness: stage u (0..1) -> expression
// 0.0 a tired man  · 0.25 first months: dark circles, sweat, pinpoint pupils  · 0.5 tremor, red eyes, hollow
// 0.75 he cannot stand: grey skin, lids heavy, the stare  · 1.0 the end: absent, still, eyes open
function ffIll(u, t, o = {}) {
    u = clamp(u); const seed = o.seed ?? 7;
    const e = {
        ins: clamp(0.25 + u * 0.95), pin: clamp(0.2 + u * 1.2), droop: clamp(u * 0.9 - 0.05) * (1 - (o.wake || 0)),
        sweat: clamp(0.35 + u * 0.6), pallor: clamp(u * 0.7), browIn: 0.35 + 0.35 * u, browUp: 0.25 + 0.25 * u - 0.3 * clamp(u - 0.7),
        press: 0.25, frown: 0.2 + 0.2 * u, lookY: 0.05 + 0.1 * u, spasm: clamp(0.05 + u * 0.35) * (o.tremor ?? 1),
        wide: clamp(0.15 + 0.2 * (1 - u)) + (o.wake || 0) * 0.6, open: 1.05 - 0.1 * u, flush: 0.1 * (1 - u),
    };
    // the eyes never rest: slow drifts, then a jump (insomnia's hypervigilance); late, the gaze is fixed and far
    const dart = (1 - smooth(span(u, 0.6, 0.95))) * (o.dart ?? 1);
    e.lookX = 0.22 * dart * Math.sign(Math.sin(t * 1.7 + seed)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.7))) + 0.06 * fbm(t * 0.5, seed);
    e.lookY = (e.lookY || 0) + 0.05 * fbm(t * 0.4, seed + 3);
    e.blink = o.blink === false ? 0 : (u > 0.7 ? 0 : blinkAt(t, seed, 4.6) * (1 - u));   // he blinks less and less
    return Object.assign(e, o.over || {});
}
// a figure pose for an ill man standing / walking unsteadily (u = stage)
function ffSway(t, u, seed = 7) { return { x: fbm(t * 0.9, seed) * 26 * u, r: fbm(t * 0.7, seed + 4) * 0.06 * u }; }
// eye-catch on the hook notes: on each "head" note (3+3+2 repeats) the eyes snap wider for an instant
function headPulse(t, tau = 0.16) { return evPulse('head', t, tau, 0.8); }
function kickPulse(t, tau = 0.09) { return evPulse('kick', t, tau, 0.6); }

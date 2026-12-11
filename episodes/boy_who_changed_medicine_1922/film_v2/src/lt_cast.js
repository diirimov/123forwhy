// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · the cast (personas for tt_face / tt_body, forked from TETANUS).
// Identity markers (each readable in every shot):
//   Leonard Thompson (14): chestnut side-parted hair with a cowlick, hazel-green eyes, light freckles, a cream collar
//     under a brown knit sweater (healthy) / blue-striped hospital pyjamas (ill). `waste` 0..1 drives his illness.
//   His mother: dark-blonde low bun, grey-blue eyes, slate cardigan with a string of pale beads.
//   His father: dark hair, small moustache, waistcoat and a narrow burgundy tie.
//   Frederick Banting (30): dark slicked side parting, strong brows, white lab coat.
//   Charles Best (22): fair hair, round face, lab coat, younger.
//   The ward doctor: greying temples, spectacles, white coat and stethoscope. The nurse: cap, pale-blue uniform.
// The family is drawn from history (Leonard, his parents); faces are invented: no portrait of them is copied.
// ============================================================================
'use strict';
const LT_SKIN = {
    leo:  { base: '#ecc0a2', dark: '#8a5442', light: '#fde4cf', lip: '#c27a6c', lipL: '#df9c8c', gum: '#d89090' },
    mom:  { base: '#e8bc9e', dark: '#7e4c3c', light: '#fcdcc6', lip: '#b6665e', lipL: '#d48c82', gum: '#d08886' },
    dad:  { base: '#d8a684', dark: '#6c4030', light: '#f4d0b4', lip: '#a46a5a', lipL: '#c08a78', gum: '#c88080' },
    bant: { base: '#dcae90', dark: '#6e4636', light: '#f6d6c0', lip: '#a8685c', lipL: '#c68a7c', gum: '#c88080' },
    best: { base: '#efc8ac', dark: '#8a5a48', light: '#fee8d6', lip: '#c27c70', lipL: '#de9e90', gum: '#d89090' },
    doc:  { base: '#d6a88e', dark: '#6a4436', light: '#f2d2bc', lip: '#a06058', lipL: '#bc8074', gum: '#c08080' },
    nurse:{ base: '#f0c8b0', dark: '#8a5a4a', light: '#fee6d6', lip: '#c4726a', lipL: '#e09488', gum: '#d89090' },
};
const LEO = { name: 'Leonard', skin: LT_SKIN.leo, hair: 'side', hairCol: '#5a3220', female: false, child: true, w: 1.0, jawW: 0.84, chin: 0.86, eyeS: 1.45, noseW: 0.82, lipT: 1.0,
    age: 0, neck: 0.86, iris: '#6a7a48', seed: 101, freckles: 0.35, shW: 285, kid: 0.9, wear: 'sweater', sweater: '#6e4c36',
    colors: { shirt: '#6e4c36', trousers: '#4a4440', boots: '#2a1e16' }, outfit: 'smith', noApron: true };
const MOM = { name: 'Mrs Thompson', skin: LT_SKIN.mom, hair: 'bun', hairCol: '#8a6a42', female: true, w: 0.9, jawW: 0.86, chin: 1.02, eyeS: 1.2, noseW: 0.88, lipT: 1.06,
    age: 0.2, neck: 0.88, iris: '#5c7488', seed: 111, wear: 'cardigan', cardigan: '#5e6e7e', blouse: '#ebe2d2', collar: '#5e6e7e', shawl: '#5e6e7e',
    colors: { dress: '#5e6e7e', apron: '#ebe2d2', boots: '#1e1610' } };
const DAD = { name: 'Mr Thompson', skin: LT_SKIN.dad, hair: 'side', hairCol: '#2e1e16', female: false, w: 1.0, jawW: 1.04, chin: 1.08, eyeS: 0.98, noseW: 1.06, lipT: 0.85,
    age: 0.35, neck: 1.05, iris: '#4e3a2a', seed: 121, moustache: 0.55, stubble: 0.15, wear: 'vest', vestCol: '#3a3e46', tieCol: '#6a2a2a',
    colors: { coat: '#4a3e34', vest: '#3a3e46', shirt: '#ece6d8', trousers: '#3a3e46', shoes: '#1a1410' }, outfit: 'coat' };
const BANT = { name: 'Banting', skin: LT_SKIN.bant, hair: 'side', hairCol: '#20140e', female: false, w: 0.98, jawW: 1.06, chin: 1.12, eyeS: 0.96, noseW: 1.08, lipT: 0.82,
    age: 0.28, neck: 1.04, iris: '#3e3028', seed: 131, browW: 1.25, wear: 'labcoat', tieCol: '#2a3448', coat: null, colors: { coat: '#eeece4', vest: '#d8d6ce', shirt: '#f4f2ec', trousers: '#3a3a3e', shoes: '#141012' }, outfit: 'coat' };
const BEST = { name: 'Best', skin: LT_SKIN.best, hair: 'side', hairCol: '#b08a58', female: false, w: 1.0, jawW: 0.95, chin: 0.98, eyeS: 1.1, noseW: 0.94, lipT: 0.95,
    age: 0.05, neck: 0.98, iris: '#4e6e8a', seed: 141, wear: 'labcoat', tieCol: '#4a2a3a', colors: { coat: '#eeece4', vest: '#d8d6ce', shirt: '#f4f2ec', trousers: '#4a4a50', shoes: '#141012' }, outfit: 'coat' };
const DOCW = { name: 'Dr Campbell', skin: LT_SKIN.doc, hair: 'side', hairCol: '#6a625a', female: false, w: 1.0, jawW: 1.0, chin: 1.04, eyeS: 0.94, noseW: 1.02, lipT: 0.82,
    age: 0.5, neck: 1.0, iris: '#4a3828', seed: 151, glasses: 'pince', moustache: 0.7, wear: 'doctor', tieCol: '#2a2a3a', colors: { coat: '#eeece4', vest: '#d8d6ce', shirt: '#f4f2ec', trousers: '#3a3a40', shoes: '#141012' }, outfit: 'coat' };
const NURSE = { name: 'the nurse', skin: LT_SKIN.nurse, hair: 'bun', hairCol: '#5a3a26', female: true, w: 0.92, jawW: 0.86, chin: 0.98, eyeS: 1.18, noseW: 0.88, lipT: 1.04,
    age: 0.12, neck: 0.9, iris: '#5a4a3a', seed: 161, wear: 'nurse', nurseCap: true, colors: { dress: '#9fb6cc', apron: '#f6f6f2', boots: '#1a1612' } };
// Leonard's illness over the film (0 healthy .. 1 the starvation ward, 65 lb) and his recovery after insulin.
// Pure function of film time: the waste he carries in each act, and how pale he is.
function leoWaste(t) {
    if (t < 3.582) return 0.95;                                    // the hook: dying (flash-forward to the ward)
    if (t < 14.33) return 0;                                       // before the illness
    if (t < 30.45) return lerp(0.15, 0.62, smooth(span(t, 14.33, 30.45)));
    if (t < 48.36) return lerp(0.75, 1.0, smooth(span(t, 30.45, 41.19)));
    return lerp(1.0, 0.55, smooth(span(t, 48.36, 62.0)));            // recovering (weight comes back slowly)
}
function leoPale(t) {
    if (t < 3.582) return 0.55;
    if (t < 14.33) return 0;
    if (t < 48.36) return lerp(0.12, 0.6, smooth(span(t, 14.33, 41.19)));
    return lerp(0.6, 0.0, smooth(span(t, 49.5, 56)));
}
const LT_EX = {
    happy:   { smile: 0.8, cheek: 0.5, jaw: 0.055, squint: 0.1, browUp: 0.3, flush: 0.22 },
    laugh:   { smile: 1, cheek: 0.6, jaw: 0.14, squint: 0.22, browUp: 0.35, flush: 0.3 },
    calm:    { smile: 0.2, browUp: 0.1 },
    thirst:  { browIn: 0.5, browUp: 0.35, jaw: 0.12, lookY: -0.1, press: 0.1 },
    weary:   { open: 0.62, browIn: 0.45, browUp: 0.3, lookY: 0.25, press: 0.3, shoulders: 0.15 },
    dying:   { open: 0.32, browIn: 0.35, browUp: 0.25, jaw: 0.06, lookY: 0.1, press: 0.05 },
    worry:   { browIn: 0.9, browUp: 0.7, press: 0.45, frown: 0.35, lookY: 0.05 },
    grief:   { browIn: 1, browUp: 0.6, squint: 0.3, tear: 0.8, stream: 0.5, frown: 0.55, press: 0.3, lookY: 0.35 },
    hope:    { smile: 0.3, browUp: 0.55, browIn: 0.45, open: 1.08, tear: 0.35 },
    joyTears:{ smile: 0.85, cheek: 0.5, squint: 0.12, browUp: 0.45, browIn: 0.28, tear: 0.85, stream: 0.4, flush: 0.3, jaw: 0.045 },
    // V2 acting set
    tender:  { smile: 0.5, cheek: 0.3, browUp: 0.35, browIn: 0.3, squint: 0.05, flush: 0.12 },
    relief:  { smile: 0.75, cheek: 0.45, jaw: 0.09, browUp: 0.55, browIn: 0.4, tear: 0.7, stream: 0.3, flush: 0.25 },
    sob:     { smile: 0, jaw: 0.09, browUp: 0.75, browIn: 0.8, squint: 0.3, tear: 1, stream: 0.8, flush: 0.35, frown: 0.55, press: 0.1 },
    effort:  { press: 0.55, browIn: 0.55, browDown: 0.2, squint: 0.2, lookY: 0.35, flush: 0.12 },
    proud:   { smile: 0.65, cheek: 0.4, jaw: 0.03, browUp: 0.25, squint: 0.08, flush: 0.18 },
    wonder:  { smile: 0.2, jaw: 0.07, browUp: 0.6, browIn: 0.15, wide: 0.15 },
    gasp:    { jaw: 0.16, browUp: 0.8, browIn: 0.45, wide: 0.35, open: 1.1 },
    focus:   { browDown: 0.35, browIn: 0.3, squint: 0.2, press: 0.3, lookY: 0.2 },
    grave:   { browDown: 0.3, browIn: 0.45, press: 0.5, lookY: 0.15, frown: 0.25 },
    kind:    { smile: 0.45, cheek: 0.3, browUp: 0.2, browIn: 0.1 },
};
// Leonard's expression at film time t with the illness layered on top
function leoEx(base, t, o = {}) { return Object.assign({}, base, { waste: o.waste ?? leoWaste(t), pallor: o.pale ?? leoPale(t) }, o.over || {}); }
// V2: Leonard on his feet in the ward (full body): blue-striped pyjamas, bare feet
const LEO_PJ = Object.assign({}, LEO, { colors: { shirt: '#dfe4ec', trousers: '#dfe4ec', stripes: '#7a8cb0', barefoot: true, cuff: '#dfe4ec', boots: '#2a1e16' }, outfit: 'smith', noApron: true });
// V2: James Collip (29), the biochemist who purified the extract: dark hair brushed back, a long face, lab coat
const COLLIP = { name: 'Collip', skin: { base: '#e2b496', dark: '#704838', light: '#f8dcc6', lip: '#b07064', lipL: '#cc9082', gum: '#c88080' }, hair: 'side', hairCol: '#2a1c14', female: false, w: 0.95, jawW: 0.96, chin: 1.1, eyeS: 1.0, noseW: 1.0, lipT: 0.85,
    age: 0.22, neck: 0.98, iris: '#3e4a3a', seed: 171, wear: 'labcoat', tieCol: '#2a3a2a', colors: { coat: '#eeece4', vest: '#d8d6ce', shirt: '#f4f2ec', trousers: '#3a3a3e', shoes: '#141012' }, outfit: 'coat' };

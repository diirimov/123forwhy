// ============================================================================
// THE STROKE · cast. Original faces built on the Tetanus V4 face rig (tt_face.js) as extended by Black Death; no
// persona is reused from another episode. Identity markers:
//   DAVID (about 50): tired, hooded eyes with bags; short dark hair going grey at the temples (side parting); a long
//     nose with a broken hump; a square, heavy jaw; grey stubble; warm brown eyes; slate-blue knit.
//   MAYA, his daughter (about 20, never named on screen): a mop of dark curls, his brown eyes, freckles, a small nose,
//     mustard knit sweater.
//   The ER doctor (a woman, 40s, navy scrubs, glasses-free, hair in a bun), the paramedic (green uniform), the
//     physiotherapist (teal polo, close-cropped hair).
// ============================================================================
'use strict';
const ST_SKIN = {
    david: { base: '#d9a888', dark: '#6e4434', light: '#f3cfb2', lip: '#a86a5c', lipL: '#c08676', gum: '#c87a78' },
    maya:  { base: '#e2b394', dark: '#7a4a38', light: '#f9d9bf', lip: '#b8665e', lipL: '#d68c82', gum: '#d08886' },
    doc:   { base: '#8e5c40', dark: '#3e2216', light: '#c08a66', lip: '#6e3a30', lipL: '#8c5448', gum: '#a05a5a' },
    medic: { base: '#cfa07c', dark: '#5e3a28', light: '#ebc6a4', lip: '#9a6050', lipL: '#b47a6a', gum: '#c07a78' },
    physio:{ base: '#b07a58', dark: '#4c2c1c', light: '#dca482', lip: '#86483c', lipL: '#a06456', gum: '#b06a66' },
};
const DAVID = { name: 'David', skin: ST_SKIN.david, hair: 'side', hairCol: '#2e2622', grey: 0.62, female: false, w: 0.94, jawW: 1.07, chin: 1.12,
    eyeS: 1.07, noseW: 1.08, noseLong: 0.75, noseBump: 0.75, noseCrook: 0.35, lipT: 0.82, age: 0.5, neck: 1.1, stubble: 0.45, eyeBag: 0.75, lidHood: 0.35,
    iris: '#6a4426', browW: 1.2, seed: 107, modern: true, collar: '#4a6276', sleeve: '#4a6276', asymSide: -1, earS: 1.06 };
const MAYA = { name: 'Maya', skin: ST_SKIN.maya, hair: 'curly', hairCol: '#2a1a14', female: true, w: 0.92, jawW: 0.86, chin: 0.98, eyeS: 1.14,
    noseW: 0.9, lipT: 1.1, age: 0.04, neck: 0.86, iris: '#6a4426', seed: 211, freckles: 0.45, modern: true, collar: '#c8902e', sleeve: '#c8902e', earring: true };
const ER_DOC = { name: 'Dr Okafor', skin: ST_SKIN.doc, hair: 'bun', hairCol: '#140c0a', female: true, w: 0.95, jawW: 0.92, chin: 1.0, eyeS: 1.02,
    noseW: 1.08, lipT: 1.15, age: 0.32, neck: 0.92, iris: '#2a160c', seed: 313, scrubs: true, collar: '#2c3e66', sleeve: '#2c3e66' };
const MEDIC = { name: 'the paramedic', skin: ST_SKIN.medic, hair: 'side', hairCol: '#6a4a2e', female: false, w: 1.0, jawW: 1.05, chin: 1.04, eyeS: 0.98,
    noseW: 1.0, lipT: 0.85, age: 0.3, neck: 1.05, stubble: 0.3, iris: '#3e5a6a', seed: 419, modern: true, collar: '#2e5a3e', sleeve: '#2e5a3e', beard: 0 };
const PHYSIO = { name: 'the physiotherapist', skin: ST_SKIN.physio, hair: 'curly', hairCol: '#1a120e', female: false, w: 1.0, jawW: 1.02, chin: 1.02, eyeS: 1.0,
    noseW: 1.04, lipT: 1.0, age: 0.22, neck: 1.05, iris: '#2a180e', seed: 523, modern: true, collar: '#2a8a86', sleeve: '#2a8a86' };
// full-body outfits (tt_body ttFigure 'smith' outfit without the apron = shirt + trousers + shoes; colours modern)
const ST_FIT = {
    david: { outfit: 'smith', colors: { shirt: '#4a6276', trousers: '#3a3a44', boots: '#1a1614', noApron: true, noScarf: true } },
    davidRehab: { outfit: 'smith', colors: { shirt: '#8a96a0', trousers: '#2e3440', boots: '#e8e8e8', noApron: true, noScarf: true } },
    maya: { outfit: 'dress', colors: { dress: '#2e3a4e', apron: '#2e3a4e', shawl: '#c8902e', boots: '#1e1610' } },
};
// expressions for this film (merged over TT_EX0 by ttFace)
const ST_EX = {
    laugh:   { smile: 1, cheek: 0.85, jaw: 0.3, squint: 0.5, browUp: 0.25 },
    warm:    { smile: 0.6, cheek: 0.5, squint: 0.2, browUp: 0.15 },
    puzzled: { browIn: 0.5, browUp: 0.35, press: 0.2, lookY: 0.1 },
    // the stroke: one side of the lower face droops (dSide), the eyes are frightened, he tries to speak
    droop:   { droop: 1, dSide: -1, browIn: 0.55, browUp: 0.55, wide: 0.25, open: 1.05, jaw: 0.12 },
    fear:    { browIn: 1, browUp: 0.8, wide: 0.55, open: 1.15, press: 0.3, flare: 0.3 },
    alarm:   { browIn: 0.8, browUp: 0.9, wide: 0.6, open: 1.2, jaw: 0.18, flare: 0.4 },
    focus:   { browIn: 0.6, browDown: 0.2, press: 0.45, lookY: 0.05 },
    calm:    { browIn: 0.25, browUp: 0.15, smile: 0.1 },
    effort:  { browIn: 0.8, browDown: 0.35, squint: 0.4, press: 0.75, flare: 0.5, veins: 0.3, sweat: 0.3, droop: 0.35, dSide: -1 },
    relief:  { smile: 0.4, cheek: 0.3, browUp: 0.35, browIn: 0.25, tear: 0.35, droop: 0.3, dSide: -1 },
    hope:    { smile: 0.3, browUp: 0.4, browIn: 0.35, tear: 0.55, open: 1.05 },
    ask:     { browUp: 0.35, browIn: 0.3, jaw: 0.18, lookY: 0 },
};
// light rigs for the film (lx = key direction in face space)
const ST_LT = {
    kitchen: { x: 0.55, key: '#ffd29a', amb: '#3a2a26', rim: '#ffe6c0', rimK: 0.85, k: 1.0 },
    kitchenL: { x: -0.55, key: '#ffd29a', amb: '#3a2a26', rim: '#ffe6c0', rimK: 0.85, k: 1.0 },
    hosp:    { x: 0.35, key: '#e8f2ff', amb: '#26323c', rim: '#c8e4ff', rimK: 0.7, k: 0.95 },
    monitor: { x: -0.6, key: '#9ad8ff', amb: '#0c1622', rim: '#6ac8ff', rimK: 0.9, k: 0.85 },
    siren:   { x: 0.6, key: '#ffd0b0', amb: '#141a2a', rim: '#6a8aff', rimK: 0.9, k: 0.9 },
    rehab:   { x: 0.6, key: '#fff0d6', amb: '#3a4040', rim: '#fff6e0', rimK: 0.9, k: 1.0 },
    rehabL:  { x: -0.6, key: '#fff0d6', amb: '#3a4040', rim: '#fff6e0', rimK: 0.9, k: 1.0 },
};

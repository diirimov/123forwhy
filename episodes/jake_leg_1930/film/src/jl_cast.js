// ============================================================================
// JAKE LEG · the cast. Fictional people of Oklahoma City, February 1930.
//   Walter Boone, 35, a working man (the lead): broad cheekbones, a nose broken once, tired hazel eyes with heavy
//     lids, short dark-brown hair, stubble; olive tweed cap, cream shirt rolled to the elbow, oxblood braces, brown trousers.
//   Others are built to differ in face, build, age, hair, clothes and in how the illness has them.
// ============================================================================
'use strict';
const JL_SKIN = {
    walter: { base: '#d8a57e', dark: '#6b3a28', light: '#f6cfa6', lip: '#a9705a', lipL: '#c48f74', gum: '#c07468' },
    amos:   { base: '#8a5a3c', dark: '#3a2016', light: '#c08a60', lip: '#6e3e34', lipL: '#94594a', gum: '#9a5850' },
    hank:   { base: '#d99a80', dark: '#74382c', light: '#f7c8ac', lip: '#aa5e54', lipL: '#c88074', gum: '#c07068' },
    eli:    { base: '#e2b898', dark: '#7a4a3a', light: '#fadcc0', lip: '#b0706a', lipL: '#cc9088', gum: '#c88080' },
    old:    { base: '#cf9f80', dark: '#623a2a', light: '#f0ccac', lip: '#965a50', lipL: '#b07a6c', gum: '#b07068' },
    doc:    { base: '#dcae90', dark: '#6e4032', light: '#f8d4b6', lip: '#b07a66', lipL: '#c4937c', gum: '#d08886' },
};
const JLP = {
    walter: { name: 'Walter', seed: 57, skin: JL_SKIN.walter, hair: 'short50', hairCol: '#2e1e14', female: false, w: 0.99, jawW: 1.0, chin: 1.03, eyeS: 1.0, eyeH: 0.92, lidHood: 0.3, eyeBag: 0.75, eyeBagY: 30, eyeBagCol: '#6a3c3a', noseW: 1.08, noseLong: 0.45, noseBump: 0.5, lipT: 0.66, gsSoftNose: true, age: 0.36, gaunt: 0.12, neck: 1.02, earS: 1.06, iris: '#6e5634', browW: 1.22, stubble: 1.5, asymSide: 1, teethIrr: 1,
        cap30: true, hatCol: '#625c44', fit: 'shirt', braces: true, openNeck: true, sweat: 0.6, patch: true, colors: { shirt: '#e6d6b2', braces: '#6a2622', trousers: '#6a4d35', shoes: '#6b3f24', sole: '#38241a', socks: '#4a4438' } },
    amos: { name: 'Amos', seed: 23, skin: JL_SKIN.amos, hair: 'short50', hairCol: '#1a1210', female: false, w: 1.04, jawW: 1.08, chin: 1.06, eyeS: 0.96, noseW: 1.3, noseLong: 0.2, lipT: 1.0, gsSoftNose: true, age: 0.5, neck: 1.1, earS: 1, iris: '#3a2214', browW: 1.1, stubble: 0.1, clipped: 0.9, moustache: 0,
        trilby: true, hatCol: '#4a3a30', fit: 'jacket', shW: 0.185, girth: 1.06, legW: 1.04, colors: { jacket: '#4c5548', shirt: '#cdbb98', trousers: '#3f3a44', shoes: '#2c1c14', socks: '#5a3030' } },
    hank: { name: 'Hank', seed: 88, skin: JL_SKIN.hank, hair: 'side', hairCol: '#a06a38', female: false, w: 1.12, jawW: 1.2, chin: 0.98, eyeS: 0.88, noseW: 1.2, noseLong: 0.1, lipT: 0.62, gsSoftNose: true, age: 0.45, neck: 1.25, earS: 1.1, iris: '#54708a', browW: 1.0, stubble: 0.35, neckW: 0.068,
        fit: 'overalls', shW: 0.195, girth: 1.3, belly: 1.18, legW: 1.18, armW: 1.2, handS: 1.06, openNeck: true, colors: { shirt: '#9c4a36', trousers: '#4b5d74', shoes: '#4a2e1c', socks: '#8a8070' } },
    eli: { name: 'Eli', seed: 41, skin: JL_SKIN.eli, hair: 'tousled', hairCol: '#5a3416', female: false, w: 0.9, jawW: 0.86, chin: 1.04, eyeS: 1.08, noseW: 0.9, noseLong: 0.5, lipT: 0.7, gsSoftNose: true, age: 0.05, neck: 0.9, earS: 1.16, iris: '#4e7050', browW: 1.0, gaunt: 0.25, freckles: 0.5, neckW: 0.05,
        fit: 'vest', shW: 0.158, girth: 0.88, legW: 0.88, armW: 0.86, openNeck: true, colors: { shirt: '#c9d0d4', vest: '#5a3a3e', trousers: '#5e5a50', shoes: '#5a3822', socks: '#7a6a52' } },
    silas: { name: 'Silas', seed: 66, skin: JL_SKIN.old, hair: 'side', hairCol: '#b8b0a4', female: false, w: 0.97, jawW: 0.94, chin: 1.0, eyeS: 0.9, noseW: 1.12, noseLong: 0.8, lipT: 0.8, age: 0.86, neck: 0.96, iris: '#4a5a66', moustache: 1, chops: 0.4, browW: 1.3,
        trilby: true, hatCol: '#6e5a44', fit: 'jacket', shW: 0.165, girth: 0.98, colors: { jacket: '#6a4a3a', shirt: '#e0d6c0', tie: '#3a2a34', trousers: '#4e463c', shoes: '#2a1a12', socks: '#3a3a40' } },
    joe: { name: 'Joe', seed: 72, skin: JL_SKIN.hank, hair: 'short50', hairCol: '#1c1412', female: false, w: 1.0, jawW: 1.1, chin: 1.1, eyeS: 0.94, noseW: 1.0, noseLong: 0.6, lipT: 0.64, gsSoftNose: true, age: 0.3, neck: 1.1, iris: '#4a3220', browW: 1.5, stubble: 0.9,
        cap30: true, hatCol: '#3c4656', fit: 'vest', shW: 0.178, girth: 1.0, openNeck: true, colors: { shirt: '#b8a888', vest: '#38424e', trousers: '#45403c', shoes: '#33211a', socks: '#6a5a44' } },
    // the doctor: about sixty, long intelligent face, silver hair combed back, round tortoiseshell glasses, white coat
    doc: { name: 'the doctor', seed: 34, skin: JL_SKIN.doc, hair: 'short50', hairCol: '#8a8078', female: false, w: 0.94, jawW: 0.92, chin: 1.08, eyeS: 0.95, noseW: 0.98, noseLong: 0.75, noseBump: 0.35, lipT: 0.6, gsSoftNose: true, age: 0.55, neck: 0.98, iris: '#3e566a', browW: 1.15, glasses: 'round', stubble: 0,
        fit: 'jacket', shW: 0.168, girth: 0.95, colors: { jacket: '#e4dccb', shirt: '#dfe4e2', tie: '#5e2226', trousers: '#3a3a44', shoes: '#241812', socks: '#2a2a30' } },
};
const JL_LT = { street: { x: -0.55, key: '#ffd49a', amb: '#3a2230', rim: '#ffcf94', rimK: 0.95, k: 1 }, office: { x: -0.5, key: '#ffdca4', amb: '#1e1a24', rim: '#ffd9a0', rimK: 0.75, k: 1 } };
// arms that catch the balance: driven by the same steps, a little late, never the same twice. a = how desperate
function jlArms(G, t, sd = 1, a = 1, o = {}) { const w = G.lag(0.09), j = G.hit, n = q => fbm(t * 1.3 + q * 9, sd + q) * 0.05, mk = (m) => { const hi = clamp(-m * w), lo = clamp(m * w), up = (hi * 0.2 + 0.05 * lo + j * 0.05) * a; return { t: [0.13 + 0.06 * hi - 0.1 * lo + n(m) + 0.05 * j, -0.5 + up + n(m + 2), m * (0.29 + (0.18 * hi + 0.02 * lo) * a + 0.02 * j)], pole: [-0.95, -0.35 + 0.25 * hi, m * 0.3], pose: gsPoseMix(gsPoseMix('relax', 'open', clamp(0.25 + 0.75 * hi)), 'rest', 0.3), dorsal: [0.15, 1, 0.35 * m] }; }; return { armL: Object.assign(mk(1), o.L || {}), armR: Object.assign(mk(-1), o.R || {}) }; }
JLP.watch = { name: 'the passer-by', seed: 91, skin: JL_SKIN.eli, hair: 'side', hairCol: '#4a3a2a', female: false, w: 1.02, jawW: 1.02, chin: 1.02, eyeS: 0.98, noseW: 1.05, noseLong: 0.3, lipT: 0.62, gsSoftNose: true, age: 0.48, neck: 1.05, iris: '#5a4a36', browW: 1.1, clipped: 1, moustache: 0, trilby: true, hatCol: '#5a5e66', fit: 'jacket', shW: 0.178, girth: 1.08, colors: { jacket: '#48566a', shirt: '#e6e0d0', tie: '#6a2a2e', trousers: '#3e4652', shoes: '#201612', socks: '#2a2a30' } };

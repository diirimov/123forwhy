// ============================================================================
// THE VAMPIRE EPIDEMIC — 1732 · cast
// Leads keep fixed identities (silhouette markers: hat, beard, scarf colour) so they read across cuts.
// The village comes from a generator: men and women of all ages, sheepskin vests, sashes, fur caps,
// felt hats, coloured headscarves.
// ============================================================================
'use strict';
const SKN = ['#e6c2a2', '#d9ad88', '#c99872', '#f0d2b8', '#dcb294', '#c08a66'];
const IRS = ['#3a2a1c', '#2b1b12', '#4b3a2a', '#4d6d78', '#5c7a46', '#6a4a2c'];
const NIGHT = { x: 0.6, warm: '#9fb4ff', rim: '#b9c8ff', k: 0.9, cool: '#05081a' };          // moonlight from the right
const TORCH = { x: -0.7, warm: '#ffb45a', rim: '#ffb066', k: 1.1, cool: '#1a0608' };         // torchlight from the left
const TORCHR = { x: 0.7, warm: '#ffb45a', rim: '#ffb066', k: 1.1, cool: '#1a0608' };
const BLOOD = { x: 0.2, warm: '#ff6a4a', rim: '#ff5a3a', k: 1.0, cool: '#1a0206' };          // under the red moon
const CANDLE = { x: -0.4, warm: '#ffc070', rim: '#ffcf8a', k: 1.0, cool: '#0e0608' };

const VC = {
    // Miloš: the young farmer whose eyes we follow through the panic
    milos: { name: 'Miloš', costume: 'townman', male: true, h: 1.02, hair: 'short', hat: 'furcap', hatCol: '#2a1d16', vest: '#6a4a2e', sash: '#9e1f22', legCol: '#d8ceb8', cloth: '#d6cbb2',
        face: { w: 0.98, jaw: 0.6, chin: 1.05, cheek: 1.0, eye: 1.12, eyeSp: 1.0, tilt: 0.0, lid: 0.15, brow: 1.4, arch: 0.8, nose: 1.1, noseW: 1.0, hook: 0.3, mouthW: 1.0, lip: 0.95, age: 0.12, freckle: 0, skin: '#ddb08a', iris: '#4b3a2a', beard: 'moustache', beardCol: '#2a1a10' } },
    // Jelena: his wife, red headscarf
    jelena: { name: 'Jelena', costume: 'townwoman', male: false, h: 0.95, cloth: '#5a2a30', scarf: '#a8242a', scarfDots: '#f0d6a0',
        face: { w: 0.96, jaw: 0.15, chin: 1.0, cheek: 1.15, eye: 1.18, eyeSp: 1.02, tilt: 0.1, lid: 0.05, brow: 0.8, arch: 1.15, nose: 0.92, noseW: 0.95, hook: 0.05, mouthW: 0.95, lip: 1.15, age: 0.05, freckle: 0.25, skin: '#eac6a8', iris: '#3d5b80' } },
    // their daughter Ana
    ana: { name: 'Ana', costume: 'townwoman', male: false, h: 0.74, cloth: '#3d4a5e', scarf: '#e8d6a8',
        face: { w: 1.08, jaw: 0.0, chin: 0.85, cheek: 1.3, eye: 1.32, eyeSp: 1.04, tilt: 0.05, lid: 0, brow: 0.6, arch: 1.2, nose: 0.75, noseW: 0.85, hook: 0, mouthW: 0.85, lip: 1.1, age: 0, freckle: 0.6, skin: '#f0d0b6', iris: '#4d6d78' } },
    // baba Milica: the old woman who first says the dead are walking
    baba: { name: 'Milica', costume: 'townwoman', male: false, h: 0.9, cloth: '#1e1a1e', scarf: '#14110f',
        face: { w: 0.94, jaw: 0.5, chin: 1.12, cheek: 0.85, eye: 0.92, eyeSp: 1.0, tilt: -0.15, lid: 0.55, brow: 0.9, arch: 0.8, nose: 1.2, noseW: 1.05, hook: 0.6, mouthW: 0.9, lip: 0.7, age: 1.0, freckle: 0, skin: '#d9b496', iris: '#3a2a1c', mole: [-16, 18] } },
    // Father Stefan, the Orthodox priest
    priest: { name: 'Fr. Stefan', costume: 'cassock', male: true, h: 1.04, hair: 'grey', hat: 'kamilavka',
        face: { w: 1.0, jaw: 0.7, chin: 1.0, cheek: 0.95, eye: 0.95, eyeSp: 1.0, tilt: -0.1, lid: 0.45, brow: 1.5, arch: 0.7, nose: 1.15, noseW: 1.05, hook: 0.4, mouthW: 1.0, lip: 0.85, age: 0.7, freckle: 0, skin: '#ddb497', iris: '#2a1d14', beard: 'full', beardCol: '#8a8278' } },
    // Imperial officials sent from Belgrade: an officer (white coat, red facings) and the regimental surgeon (dark coat, grey wig)
    officer: { name: 'Officer', costume: 'townman', male: true, h: 1.08, hair: 'grey', hat: 'tricorne', hatCol: '#14110f', hatTrim: '#d9b25c', coat: '#e4ddcc', facing: '#a3202a', legCol: '#e8e0cc', shoeCol: '#0e0a08', cloth: '#e4ddcc',
        face: { w: 0.96, jaw: 0.85, chin: 1.15, cheek: 0.9, eye: 0.9, eyeSp: 0.98, tilt: -0.2, lid: 0.55, brow: 1.4, arch: 0.6, nose: 1.25, noseW: 0.95, hook: 0.7, mouthW: 0.95, lip: 0.7, age: 0.45, freckle: 0, skin: '#e4c2a8', iris: '#3c4a5a' } },
    surgeon: { name: 'Surgeon', costume: 'townman', male: true, h: 1.0, hair: 'grey', hat: 'tricorne', hatCol: '#0e0b0a', coat: '#2a2430', facing: '#3e3448', legCol: '#2a2430', shoeCol: '#0e0a08', cloth: '#2a2430', button: '#c8c8c8',
        face: { w: 1.04, jaw: 0.5, chin: 0.95, cheek: 1.05, eye: 1.0, eyeSp: 1.04, tilt: 0.0, lid: 0.35, brow: 1.1, arch: 0.9, nose: 1.05, noseW: 1.1, hook: 0.2, mouthW: 0.92, lip: 0.85, age: 0.55, freckle: 0, skin: '#e8c8b0', iris: '#4d6d78' } },
    // the dead man (the 1732 report names a hajduk who died and "returned"): grey skin, sunken eyes, blood at the lips
    revenant: { name: 'Revenant', costume: 'chemise', male: true, h: 1.04, hair: 'long',
        face: { w: 0.92, jaw: 0.75, chin: 1.15, cheek: 0.8, eye: 1.05, eyeSp: 1.0, tilt: -0.2, lid: 0.5, brow: 1.3, arch: 0.6, nose: 1.15, noseW: 0.95, hook: 0.4, mouthW: 1.0, lip: 0.8, age: 0.4, freckle: 0, skin: '#b9c2b8', iris: '#8a1a14', undead: 1, beard: 'short', beardCol: '#1e1a18' } },
};

// villagers: varied ages, both sexes, Balkan peasant dress
function villager(seed) {
    const r = rngFrom(seed * 7919 + 101); r(); r();
    const male = r() < 0.52, pick = a => a[Math.floor(r() * a.length)];
    const age = r() < 0.3 ? 0.6 + r() * 0.4 : r() * 0.45;
    const face = {
        w: 0.88 + r() * 0.24, jaw: male ? 0.45 + r() * 0.5 : r() * 0.4, chin: 0.9 + r() * 0.25, cheek: 0.9 + r() * 0.3,
        eye: 0.92 + r() * 0.28, eyeSp: 0.95 + r() * 0.1, tilt: (r() - 0.5) * 0.35, lid: r() * 0.5, brow: male ? 1.1 + r() * 0.6 : 0.6 + r() * 0.4,
        arch: 0.6 + r() * 0.7, nose: 0.92 + r() * 0.35, noseW: 0.9 + r() * 0.3, hook: r() * 0.6, mouthW: 0.85 + r() * 0.25, lip: 0.8 + r() * 0.45,
        age, freckle: r() < 0.15 ? r() * 0.7 : 0, skin: pick(SKN), iris: pick(IRS),
        beard: male && r() < 0.75 ? (age > 0.55 ? 'full' : r() < 0.6 ? 'moustache' : 'short') : null,
    };
    face.beardCol = age > 0.6 ? pick(['#8a8278', '#a8a096', '#6a625c']) : pick(['#1e140e', '#2e1c10', '#3e2614', '#151010']);
    const h = (male ? 0.98 : 0.92) + r() * 0.12;
    if (male) return { name: 'v' + seed, costume: 'townman', male, h, face, hair: age > 0.6 ? 'grey' : 'short', hat: pick(['furcap', 'furcap', true, 'none']), hatCol: pick(['#2a1d16', '#1a1410', '#3a2a1e']),
        vest: r() < 0.6 ? pick(['#6a4a2e', '#4a3220', '#7a5a3a', '#2e221a']) : null, sash: pick(['#9e1f22', '#7a1a1a', '#2a2a4a', '#5a3a1a', null]), cloth: pick(['#d6cbb2', '#cfc3a6', '#bfb39a', '#4a3a2a']), legCol: pick(['#d8ceb8', '#3a3028', '#c8bca4']) };
    return { name: 'v' + seed, costume: 'townwoman', male, h, face, cloth: pick(['#5a2a30', '#2e3a4e', '#3a2e22', '#4a2a3e', '#1e1a1e', '#5a4a2e']),
        scarf: age > 0.6 ? pick(['#14110f', '#2a2226', '#3a2e2a']) : pick(['#a8242a', '#e8d6a8', '#2e4a6a', '#7a5a2a', '#cfc3a6', '#5a1a2a']), scarfDots: r() < 0.4 ? '#f0d6a0' : null };
}
const VCROWD = {};
function crowd(n, seed0 = 1) { const k = n + ':' + seed0; return VCROWD[k] || (VCROWD[k] = Array.from({ length: n }, (_, i) => villager(seed0 + i * 37))); }

// ---------------------------------------------------------------- fear poses (pure in t)
// expression presets layered over idle(): terror, dread, grief, anger, shock (eyes wide, tiny pupils)
const EXPR = {
    terror: { browIn: 1.7, browOut: 1.2, lidL: 1.42, lidR: 1.42, pupil: 0.4, mouthOpen: 1.05, mouthWide: 0.55 },
    dread: { browIn: 1.4, browOut: 0.1, lidL: 1.2, lidR: 1.2, pupil: 0.55, mouthOpen: 0.3, mouthWide: 0.35 },
    shock: { browIn: 1.0, browOut: 1.6, lidL: 1.45, lidR: 1.45, pupil: 0.35, mouthOpen: 1.15, mouthWide: 0.05 },
    grief: { browIn: 1.6, browOut: -0.3, lidL: 0.6, lidR: 0.6, pupil: 0.9, mouthOpen: 0.25, mouthWide: 0.4, tear: 1, lookY: 0.4 },
    anger: { browDown: 1.4, browIn: -0.2, lidL: 0.85, lidR: 0.85, pupil: 0.7, mouthOpen: 0.45, mouthWide: 0.6 },
    stern: { browDown: 0.6, lidL: 0.8, lidR: 0.8, pupil: 0.8, mouthOpen: 0, mouthWide: 0.1 },
    resolve: { browDown: 0.5, browIn: 0.3, lidL: 0.95, lidR: 0.95, pupil: 0.7, mouthOpen: 0.05 },
};
// tremble: fast small shaking of head and hands (fear), stronger right after a hit
function tremble(t, seed, k = 1) { return { head: fbm(t * 11, seed) * 0.05 * k, bob: fbm(t * 13, seed + 4) * 3 * k, chestX: fbm(t * 9, seed + 9) * 3 * k }; }
// a villager pose: idle + expression + optional extra (arms etc.), with trembling and hit recoil
function scared(t, Pp, o = {}) {
    const e = Object.assign({}, EXPR[o.expr || 'dread'], o.pose || {});
    const tr = tremble(t, Pp.seed, o.shake ?? 0.6);
    const hit = Math.max(decayFrom('crash', t, 0.3), decayFrom('impact', t, 0.35), o.hitK ? decayFrom(o.hitK, t, 0.25) : 0);
    e.head = (e.head || 0) + tr.head; e.bob = (e.bob || 0) + tr.bob - hit * 14; e.chestX = (e.chestX || 0) + tr.chestX;
    e.pitch = (e.pitch || 0) - hit * 0.12;
    return idle(t, Pp, Object.assign({}, o, { pose: e, noReact: true, k: o.k ?? 0.12 }));
}
// arms presets (chest space)
const ARMS = {
    torchUp: s => ({ ['arm' + (s > 0 ? 'R' : 'L')]: arm(s * 120, -180, s), ['hand' + (s > 0 ? 'R' : 'L')]: { ...H_GRIP, prop: 'torch2', rot: -s * 0.3 } }),
    cover: () => ({ armL: arm(-70, -40, -1), armR: arm(70, -36, 1), handL: { ...H_FIST, rot: 0.6 }, handR: { ...H_FIST, rot: -0.6 } }),
    mouthCover: () => ({ armL: arm(-24, -96, -1), handL: { ...H_OPEN, rot: 1.9 }, armR: arm(70, 60, 1), handR: H_REL }),
    clutch: () => ({ armL: arm(-26, 10, -1), armR: arm(26, 14, 1), handL: H_FIST, handR: H_FIST }),
    recoil: () => ({ armL: arm(-150, -90, -1), armR: arm(150, -86, 1), handL: H_OPEN, handR: H_OPEN }),
    point: s => ({ ['arm' + (s > 0 ? 'R' : 'L')]: arm(s * 260, -110, s), ['hand' + (s > 0 ? 'R' : 'L')]: H_POINT }),
    cross: () => ({ armR: arm(185, -95, 1), handR: { ...H_GRIP, prop: 'ocross', rot: -0.4 }, armL: arm(-80, 80, -1), handL: H_REL }),
    pray: () => ({ pray: true }),
};

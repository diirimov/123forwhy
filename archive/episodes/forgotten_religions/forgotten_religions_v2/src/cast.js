// ============================================================================
// FORGOTTEN RELIGIONS — cast. Leads have fixed identities (recognisable silhouette markers);
// crowds come from per-culture generators with individual faces, builds, clothes and both genders.
// ============================================================================
'use strict';
const SK = ['#e8c4a4', '#d9ad88', '#c89670', '#b98260', '#f0d2b8', '#a8714e', '#dcb294'];
const HAIRC = ['#1e140e', '#2e1c10', '#3e2614', '#4e3420', '#151010', '#5a4030'];
const IRIS = ['#3a2a1c', '#2b1b12', '#4b3a2a', '#4d6d78', '#5c7a46', '#6a4a2c'];

const C2 = {
    // Story 1 — Marcus: an ordinary young Roman citizen (ochre tunic, dark curls, freckles, hazel eyes)
    marcus: { name: 'Marcus', costume: 'tunic', male: true, h: 1.0, hair: 'curly', hairCol: '#2a1a0f', cloth: '#c08a3a', trim: '#8e2a1c',
        face: { w: 0.96, jaw: 0.45, chin: 1.0, cheek: 1.08, eye: 1.14, eyeSp: 1.02, tilt: 0.08, lid: 0.1, brow: 1.1, arch: 1.0, nose: 1.0, noseW: 0.95, hook: 0.15, mouthW: 0.98, lip: 1.05, age: 0.05, freckle: 0.55, skin: '#e2b896', iris: '#6a4a24' } },
    // the Galli, priests of Cybele: saffron and crimson robes, Phrygian caps, gold pectorals
    gallus1: { name: 'Gallus 1', costume: 'gallus', male: true, h: 1.06, hat: 'phrygian', hatCol: '#a3202a', cloth: '#d27a1e', palla: '#8e1a24',
        face: { w: 0.98, jaw: 0.35, chin: 1.08, cheek: 1.05, eye: 1.0, eyeSp: 1.0, tilt: 0.2, lid: 0.4, brow: 0.8, arch: 1.3, nose: 1.1, noseW: 0.9, hook: 0.4, mouthW: 0.95, lip: 1.15, age: 0.35, freckle: 0, skin: '#d6a884', iris: '#2b1b12' } },
    gallus2: { name: 'Gallus 2', costume: 'gallus', male: true, h: 0.98, hat: 'phrygian', hatCol: '#d6a23a', hatTrim: '#8e1a24', cloth: '#b23a22', palla: '#d6a23a',
        face: { w: 1.06, jaw: 0.25, chin: 0.95, cheek: 1.2, eye: 1.06, eyeSp: 1.04, tilt: 0.1, lid: 0.25, brow: 0.7, arch: 1.2, nose: 0.95, noseW: 1.05, hook: 0.1, mouthW: 1.0, lip: 1.2, age: 0.15, freckle: 0, skin: '#c48e6a', iris: '#3a2a1c' } },
    gallus3: { name: 'Gallus 3', costume: 'gallus', male: true, h: 1.1, hat: 'phrygian', hatCol: '#5e1a4a', cloth: '#e09a3a', palla: '#6a1830',
        face: { w: 0.92, jaw: 0.55, chin: 1.15, cheek: 0.95, eye: 0.95, eyeSp: 0.98, tilt: -0.05, lid: 0.55, brow: 1.0, arch: 0.9, nose: 1.25, noseW: 1.0, hook: 0.6, mouthW: 0.92, lip: 0.9, age: 0.7, freckle: 0, skin: '#dcb090', iris: '#4b3a2a' } },
    // Story 2 — Gaius: a Roman soldier (red tunic, dark red sagum cloak, short beard, grey-green eyes)
    gaius: { name: 'Gaius', costume: 'soldier', male: true, h: 1.05, hair: 'curly', hairCol: '#1c120c', cloak: '#5e1a18',
        face: { w: 1.02, jaw: 0.85, chin: 1.08, cheek: 0.98, eye: 0.98, eyeSp: 1.0, tilt: -0.08, lid: 0.35, brow: 1.45, arch: 0.75, nose: 1.12, noseW: 1.05, hook: 0.3, mouthW: 1.0, lip: 0.9, age: 0.3, freckle: 0, skin: '#d4a682', iris: '#5c6a5a', beard: 'short', beardCol: '#1c120c' } },
    pater: { name: 'Pater', costume: 'initiate', male: true, h: 1.04, hat: 'phrygian', hatCol: '#7a1a22', cloth: '#4a2a5a', cloak: '#2a1a3a',
        face: { w: 1.0, jaw: 0.7, chin: 1.1, cheek: 0.95, eye: 0.9, eyeSp: 1.0, tilt: -0.15, lid: 0.6, brow: 1.3, arch: 0.6, nose: 1.2, noseW: 1.05, hook: 0.5, mouthW: 0.95, lip: 0.8, age: 0.8, freckle: 0, skin: '#d8ae8c', iris: '#3c3c40', beard: 'full', beardCol: '#8a827a' } },
    // Story 3 — Mani: white robe with a gold border, black beard, a halo (as painted in Manichaean art)
    mani: { name: 'Mani', costume: 'mani', male: true, h: 1.06, hair: 'long', hat: 'turban', hatCol: '#f2ead6',
        face: { w: 0.98, jaw: 0.6, chin: 1.1, cheek: 0.95, eye: 1.05, eyeSp: 1.0, tilt: 0.05, lid: 0.45, brow: 1.3, arch: 0.9, nose: 1.12, noseW: 0.95, hook: 0.35, mouthW: 0.95, lip: 0.95, age: 0.35, freckle: 0, skin: '#d2a07a', iris: '#2b1b12', beard: 'full', beardCol: '#140e0c' } },
};

function person(seed, culture) {
    const r = rngFrom(seed * 7919 + 13); r(); r();
    const male = culture === 'initiate' ? r() < 0.92 : r() < 0.5;
    const pick = a => a[Math.floor(r() * a.length)];
    const face = {
        w: 0.88 + r() * 0.24, jaw: male ? 0.45 + r() * 0.5 : r() * 0.4, chin: 0.9 + r() * 0.25, cheek: 0.9 + r() * 0.3,
        eye: 0.88 + r() * 0.3, eyeSp: 0.95 + r() * 0.1, tilt: (r() - 0.5) * 0.35, lid: r() * 0.55, brow: male ? 1 + r() * 0.6 : 0.6 + r() * 0.4,
        arch: 0.6 + r() * 0.7, nose: 0.9 + r() * 0.35, noseW: 0.9 + r() * 0.3, hook: r() * 0.6, mouthW: 0.85 + r() * 0.25, lip: 0.8 + r() * 0.45,
        age: r() * 0.85, freckle: r() < 0.15 ? r() * 0.7 : 0, skin: pick(SK), iris: pick(IRIS),
        beard: male && r() < 0.45 ? (r() < 0.6 ? 'short' : 'full') : null,
    };
    face.beardCol = pick(HAIRC);
    const h = (male ? 0.98 : 0.92) + r() * 0.14;
    if (culture === 'roman') {
        if (male) return { name: 'rom' + seed, costume: 'tunic', male, h, face, hair: 'curly', hairCol: pick(HAIRC), cloth: pick(['#b06a2a', '#8e3a22', '#c99a4a', '#6e5a3a', '#a84a2e', '#7a3a2a']), trim: pick(['#7a1a14', '#3a2a5a', '#2a1a10']) };
        return { name: 'rom' + seed, costume: 'stola', male, h, face, hair: 'bun', hairCol: pick(HAIRC), cloth: pick(['#b8502e', '#c8843a', '#9a2a2e', '#d6a85a', '#8a3a4a']), palla: pick(['#6e2238', '#8e1a24', '#5a2a1a', '#c27a2a', '#4a1a2a']), trim: '#e2b24a', hat: r() < 0.35 ? 'veil' : undefined };
    }
    if (culture === 'initiate') {   // soldiers, freedmen, merchants: tunics, cloaks
        return { name: 'ini' + seed, costume: male ? (r() < 0.45 ? 'soldier' : 'initiate') : 'stola', male, h, face, hair: male ? 'curly' : 'bun', hairCol: pick(HAIRC),
            cloth: pick(['#5a4a3a', '#6a3a2a', '#3e3a4a', '#5a2a22', '#4a4030']), cloak: pick(['#2a1a2a', '#3a1a14', '#1e2a3a', '#4a2a16']), trim: '#b8923a', palla: '#3a1a2a' };
    }
    if (culture === 'elect') return { name: 'el' + seed, costume: 'elect', male, h, face, hat: 'tallwhite', hair: male ? 'short' : 'wavy', hairCol: pick(HAIRC), cloth: pick(['#efe9da', '#e8e0cc', '#f3eee2']) };
    // hearers: Persian / Sogdian kaftans
    return { name: 'he' + seed, costume: 'hearer', male, h, face, hat: male ? (r() < 0.6 ? 'turban' : undefined) : 'veil', hatCol: pick(['#e6d6b6', '#7a2a3a', '#3a4a6a', '#c8a24a']),
        hair: male ? 'short' : 'wavy', hairCol: pick(HAIRC), cloth: pick(['#6a3a5e', '#2e4a6a', '#7a2a2a', '#3e5a3a', '#8a5a2a', '#4a2a6a']), trim: pick(['#d9b25c', '#e8d8b0', '#c86a3a']), palla: pick(['#d9c8a8', '#6a2a3a', '#2a3a5a']) };
}
const CROWD = {};
function crowdOf(culture, n, seed0 = 1) {
    const key = culture + n + ':' + seed0;
    return CROWD[key] || (CROWD[key] = Array.from({ length: n }, (_, i) => person(seed0 + i * 31, culture)));
}

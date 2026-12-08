// ============================================================================
// HANTAVIRUS 1993 · cast. The Four Corners (Arizona, New Mexico, Colorado, Utah), May–June 1993.
// The leads are fictional composites (no real patient is named): a young runner, his fiancée, a Navajo
// grandmother, an Indian Health Service doctor, an ER nurse, CDC field investigators and a lab scientist.
// Faces use the shared rig identity parameters (rig.js drawFace); bodies and clothes use hv_body.js.
// ============================================================================
'use strict';
const HV_SKIN_NAV = ['#b07a52', '#a8704a', '#9a6844', '#c18a60', '#a06a46', '#b8845a'];
const HV_SKIN_ALL = ['#b07a52', '#a8704a', '#9a6844', '#c18a60', '#e6c4a8', '#efcfb4', '#d9a888', '#c99a74', '#8a5a3a', '#e9c2a2', '#b8845a', '#d4a888'];
const HV_SHIRT = ['#8a2a24', '#2a4a7a', '#e8e0d0', '#3a5a3a', '#6a2a4a', '#c8a050', '#1e2a3a', '#a84a2a', '#5a6a8a', '#e2c8a0', '#2a6a6a'];
const HV_PLAID = [['#8a1e1e', '#1a1418', '#e8d8a0'], ['#2a4a7a', '#101820', '#c8d8e8'], ['#3a5a2a', '#141810', '#e8d890'], ['#6a2a4a', '#1a1016', '#e0c8d8'], ['#a8641e', '#201408', '#f0e0b0']];
const HV_JEANS = ['#3a5a86', '#2e4a72', '#4a6a96', '#25385a', '#5a7aa6', '#3a4a5a'];
const HV_HAT = ['#c8a878', '#e8dcc0', '#3a2a1e', '#8a6a48', '#f0ebe0', '#5a4632'];

const HVC = {
    // the runner: 19, a cross-country athlete; red headband over a long black ponytail (his silhouette marker), dark brown eyes, an easy upright stance
    runner: { name: 'runner', male: true, h: 1.05, build: 0.98, hair: 'pony', hairCol: '#0e0a08', hairLen: 200, tieCol: '#c8282a', headband: '#c8282a',
        top: 'tank', topCol: '#c8282a', bib: '93', legs: 'shorts', legCol: '#1e2a4a', shoes: 'sneakers', shoeStripe: '#c8282a',
        face: { w: 0.95, jaw: 0.62, chin: 1.04, cheek: 1.1, eye: 1.08, eyeSp: 1.0, tilt: 0.06, lid: 0.25, brow: 1.25, arch: 0.85, nose: 1.0, noseW: 1.1, hook: 0.2, mouthW: 0.98, lip: 1.05, age: 0.1, freckle: 0, skin: '#b07a52', dark: true, iris: '#24140c' } },
    // the same young man dressed for the spring dance at the fairground: black western shirt, jeans, boots (headband kept)
    runnerDance: null,
    // his fiancée: 20, long black hair, turquoise earrings and strand, a denim jacket over a white tee
    fiancee: { name: 'fiancee', male: false, h: 0.95, hair: 'long', hairCol: '#0e0a08', hairLen: 250, earrings: true, necklace: 'strand',
        top: 'denim', topCol: '#4a6a9a', shirtCol: '#f0ebe0', legs: 'jeans', legCol: '#25385a', shoes: 'boots', shoeCol: '#7a4a2a',
        face: { w: 0.92, jaw: 0.15, chin: 1.0, cheek: 1.2, eye: 1.2, eyeSp: 1.02, tilt: 0.14, lid: 0.08, brow: 0.85, arch: 1.15, nose: 0.92, noseW: 1.1, hook: 0, mouthW: 0.95, lip: 1.25, age: 0.05, freckle: 0, skin: '#a8704a', dark: true, iris: '#20120a' } },
    // a Navajo grandmother: velvet blouse with silver buttons, tiered satin skirt, squash-blossom necklace, grey bun
    elder: { name: 'elder', male: false, h: 0.9, build: 1.08, hair: 'grey_bun', hairCol: '#b8b4ac', necklace: 'squash', bracelet: true,
        top: 'velvet', topCol: '#5a1a4a', legs: 'skirt', skirtCol: '#2a6a5a', skirtTrim: '#e8c870', shoes: 'moc',
        face: { w: 1.06, jaw: 0.4, chin: 0.98, cheek: 1.15, eye: 0.9, eyeSp: 1.02, tilt: -0.1, lid: 0.65, brow: 0.9, arch: 0.7, nose: 1.02, noseW: 1.3, hook: 0.1, mouthW: 0.95, lip: 0.9, age: 0.9, freckle: 0, skin: '#9a6844', dark: true, iris: '#1a100a' } },
    // the Indian Health Service doctor who noticed the cluster: glasses, moustache, white coat, stethoscope
    doctor: { name: 'doctor', male: true, h: 1.03, build: 1.04, hair: 'short', hairCol: '#5a4a3a', glasses: true, steth: true, badge: '#2a5aa0', pens: true, watch: true,
        top: 'labcoat', coatCol: '#f4f3ee', shirtCol: '#b8c8e0', tie: '#7a2430', legs: 'slacks', legCol: '#4a4a52', shoes: 'boots', shoeCol: '#2a1a12',
        face: { w: 1.0, jaw: 0.7, chin: 1.05, cheek: 0.95, eye: 0.95, eyeSp: 1.0, tilt: -0.05, lid: 0.4, brow: 1.3, arch: 0.75, nose: 1.12, noseW: 1.05, hook: 0.3, mouthW: 1.0, lip: 0.85, age: 0.5, freckle: 0.2, skin: '#e6c4a8', iris: '#4d6d88', beard: 'moustache', beardCol: '#5a4a3a' } },
    // ER nurse: teal scrubs and cap, hair in a bun
    nurse: { name: 'nurse', male: false, h: 0.96, hair: 'bun', hairCol: '#3a2418', hat: 'scrubcap', capCol: '#5aa0b0', badge: '#3a8a5a', watch: true,
        top: 'scrubs', topCol: '#3a8a8a', legs: 'scrubs', legCol: '#3a8a8a', shoes: 'sneakers', shoeStripe: '#3a8a8a',
        face: { w: 0.96, jaw: 0.25, chin: 1.0, cheek: 1.1, eye: 1.1, eyeSp: 1.0, tilt: 0.05, lid: 0.2, brow: 0.9, arch: 1.05, nose: 0.98, noseW: 1.0, hook: 0.1, mouthW: 0.95, lip: 1.1, age: 0.3, freckle: 0, skin: '#d9a888', iris: '#3a2414' } },
    // ER doctor: blue scrubs, stethoscope
    erdoc: { name: 'erdoc', male: true, h: 1.04, hair: 'crew', hairCol: '#0e0a08', steth: true, badge: '#2a5aa0',
        top: 'scrubs', topCol: '#3a5a9a', legs: 'scrubs', legCol: '#3a5a9a', shoes: 'sneakers',
        face: { w: 1.0, jaw: 0.7, chin: 1.05, cheek: 1.0, eye: 1.0, eyeSp: 1.0, tilt: 0, lid: 0.3, brow: 1.3, arch: 0.8, nose: 1.0, noseW: 1.25, hook: 0, mouthW: 1.0, lip: 1.2, age: 0.25, freckle: 0, skin: '#7a4c32', dark: true, iris: '#1a100a', beard: 'goatee', beardCol: '#0e0a08' } },
    // lab scientist (CDC Special Pathogens Branch, Atlanta): 1990s perm, glasses, lab coat
    scientist: { name: 'scientist', male: false, h: 0.97, hair: 'perm', hairCol: '#6a4a2a', glasses: true, badge: '#c8282a', gloves: true, gloveCol: '#e8e4d8',
        top: 'labcoat', coatCol: '#f6f6f2', shirtCol: '#c8a0b8', legs: 'slacks', legCol: '#3a3a4a', shoes: 'sneakers',
        face: { w: 0.95, jaw: 0.3, chin: 1.05, cheek: 1.05, eye: 1.05, eyeSp: 0.98, tilt: 0.0, lid: 0.25, brow: 0.9, arch: 1.1, nose: 1.0, noseW: 0.92, hook: 0.2, mouthW: 0.92, lip: 1.0, age: 0.4, freckle: 0.5, skin: '#efcfb4', iris: '#5c7a46' } },
};
HVC.runnerDance = Object.assign({}, HVC.runner, { top: 'western', topCol: '#1a1a22', yokeCol: '#c8282a', bib: null, legs: 'jeans', legCol: '#2e4a72', shoes: 'boots', shoeCol: '#4a2a18', buckle: true });
HVC.runnerSick = Object.assign({}, HVC.runner, { top: 'tee', topCol: '#7a8a9a', headband: null, legs: 'jeans', legCol: '#2e4a72', shoes: 'sneakers' });
HVC.fianceeSick = Object.assign({}, HVC.fiancee, { top: 'tee', topCol: '#e8e0d0' });
// CDC field team in Tyvek and half-face respirators (each a different face behind the mask)
const HV_CDC = [0, 1, 2, 3].map(i => ({ name: 'cdc' + i, male: i !== 1, h: [1.03, 0.97, 1.06, 1.0][i], top: 'tyvek', legs: 'tyvek', shoes: 'tyvek', gloves: true, gloveCol: '#e8e4d8', mask: 'resp', glasses: i === 2,
    face: { w: 0.98 + i * 0.03, jaw: [0.6, 0.2, 0.8, 0.5][i], chin: 1, cheek: 1, eye: [1.0, 1.12, 0.92, 1.0][i], eyeSp: 1, tilt: [0, 0.1, -0.1, 0][i], lid: 0.3, brow: [1.2, 0.85, 1.4, 1.1][i], arch: 0.9, nose: 1, noseW: 1, hook: 0, mouthW: 1, lip: 1, age: [0.4, 0.3, 0.55, 0.35][i], freckle: 0,
        skin: ['#e6c4a8', '#c99a74', '#efcfb4', '#8a5a3a'][i], iris: ['#4d6d78', '#3a2414', '#5c7a46', '#1a100a'][i] } }));

// ---------------------------------------------------------------- townsfolk: the Four Corners, 1993 (seeded: varied faces, both genders, ages, builds)
function hvTown(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 101); r(); r();
    const male = o.male ?? ((seed * 5) % 9 < 4 || (seed % 7 === 3));
    const age = o.age ?? (r() < 0.2 ? 0.55 + r() * 0.4 : r() * 0.42);
    const navajo = o.navajo ?? r() < 0.62;
    const skin = navajo ? HV_SKIN_NAV[Math.floor(r() * HV_SKIN_NAV.length)] : HV_SKIN_ALL[Math.floor(r() * HV_SKIN_ALL.length)];
    const dark = ['#9a6844', '#8a5a3a', '#a06a46', '#a8704a'].includes(skin);
    const topK = r(), top = topK < 0.38 ? 'western' : topK < 0.66 ? 'flannel' : topK < 0.86 ? 'tee' : (male ? 'denim' : 'velvet');
    const pl = HV_PLAID[Math.floor(r() * HV_PLAID.length)];
    const grey = age > 0.68;
    const hairM = ['short', 'crew', 'pony', 'short', 'long'][Math.floor(r() * 5)], hairF = ['long', 'pony', 'perm', 'long', 'braid', 'bun'][Math.floor(r() * 6)];
    const ch = {
        name: 'town' + seed, male, h: (male ? 1.0 : 0.94) + r() * 0.09, build: 0.92 + r() * 0.2,
        top, topCol: top === 'flannel' ? pl[0] : HV_SHIRT[Math.floor(r() * HV_SHIRT.length)], plaid: pl[1], plaid2: pl[2], yokeCol: r() < 0.5 ? 'rgba(255,240,220,0.6)' : HV_SHIRT[Math.floor(r() * HV_SHIRT.length)],
        shirtCol: HV_SHIRT[Math.floor(r() * HV_SHIRT.length)],
        legs: (!male && r() < 0.28) ? 'skirt' : 'jeans', legCol: HV_JEANS[Math.floor(r() * HV_JEANS.length)], skirtCol: ['#2a6a5a', '#6a2a5a', '#8a5a1a', '#2a3a6a', '#7a1e2a'][Math.floor(r() * 5)],
        shoes: r() < 0.7 ? 'boots' : 'sneakers', shoeCol: ['#5a3420', '#3a2414', '#7a4a2a', '#2a1a12'][Math.floor(r() * 4)],
        hair: grey ? (male ? 'grey' : 'grey_bun') : (male ? hairM : hairF), hairCol: grey ? '#b0aca4' : (navajo ? '#0e0a08' : ['#2a1a10', '#5a3a20', '#8a6a3a', '#1a120c', '#a8782a'][Math.floor(r() * 5)]),
        hat: male ? (r() < 0.55 ? 'cowboy' : r() < 0.3 ? 'cap' : null) : (r() < 0.22 ? 'cowboy' : null), hatCol: HV_HAT[Math.floor(r() * HV_HAT.length)], hatBand: ['#3a2414', '#8a2a24', '#c8a050', '#2a4a6a'][Math.floor(r() * 4)],
        capText: ['', 'NM', 'AZ', ''][Math.floor(r() * 4)],
        earrings: !male && r() < 0.6, necklace: !male && r() < 0.35 ? (r() < 0.4 ? 'squash' : 'strand') : null, bracelet: r() < 0.3,
        buckle: male && r() < 0.7, watch: r() < 0.4, glasses: r() < 0.12, headband: r() < 0.06 ? '#c8282a' : null,
        face: { w: 0.92 + r() * 0.18, jaw: male ? 0.45 + r() * 0.45 : r() * 0.35, chin: 0.92 + r() * 0.18, cheek: 1 + r() * 0.25, eye: 0.95 + r() * 0.28, eyeSp: 0.97 + r() * 0.1,
            tilt: (r() - 0.35) * 0.3, lid: r() * 0.5, brow: male ? 1.1 + r() * 0.45 : 0.7 + r() * 0.4, arch: 0.7 + r() * 0.6, nose: 0.9 + r() * 0.25, noseW: navajo ? 1.05 + r() * 0.3 : 0.9 + r() * 0.25, hook: r() * 0.4,
            mouthW: 0.9 + r() * 0.2, lip: 0.95 + r() * 0.3, age, freckle: navajo ? 0 : r() * 0.5, skin, dark, iris: navajo || dark ? '#20140e' : ['#3a2a1c', '#4d6d78', '#5c7a46', '#2b1b12'][Math.floor(r() * 4)],
            beard: male && r() < 0.25 ? (r() < 0.6 ? 'moustache' : 'short') : null, beardCol: grey ? '#9a948a' : '#1a120e' },
    };
    if (ch.hat && ['perm', 'bun', 'grey_bun'].includes(ch.hair)) ch.hat = null;
    return Object.assign(ch, o.over || {});
}
// the band on the fairground stage
const HV_BAND = { gtr: hvTown(901, { male: true, age: 0.35, over: { hat: 'cowboy', hatCol: '#1a1414', top: 'western', topCol: '#e8e0d0' } }),
    fid: hvTown(902, { male: false, age: 0.3, over: { top: 'western', topCol: '#7a1e2a', hat: null, hair: 'long' } }),
    drm: hvTown(903, { male: true, age: 0.25, over: { hat: 'cap', hatCol: '#2a4a7a', top: 'tee', topCol: '#1a1a1a' } }),
    bass: hvTown(904, { male: true, age: 0.5, over: { hat: 'cowboy', hatCol: '#e8dcc0', top: 'flannel' } }) };

// ---------------------------------------------------------------- 1993 line dance (elbows down, thumbs-in-belt / claps on 2 & 4)
// step-touch side to side on the beat, heel tap on the "and", a clap on the clap track with the hands meeting at the sternum
STY.line = (t, P, k, o) => {
    const C = beatGrid(BEAT, o.off ?? 0);
    const st = stepper(t, C, { width: 50, lift: 18 * k, us: 0.32, pat: (m, s) => ((Math.floor(m / 2) % 2) ? 1 : -1) * 30 * (o.travel ?? 1) });
    const p = bodyFrom(st, k, { shift: 22, depth: 18, riseAmt: 9, hipRot: 0.12, chestRot: 0.08, counter: 0.6 });
    const cl = Math.max(accentList(EVT('clap'), t, { antic: 0.14, decay: 0.13, dip: 0.6 }), 0);
    const open = 1 - clamp(cl), sw = st.W;
    if (o.thumbs) {   // thumbs hooked in the belt, the elbows swing with the hips
        p.armL = A(-78 - 8 * sw, 168, -1, 1); p.armR = A(78 - 8 * sw, 168, 1, -1); p.handL = Object.assign({ rot: 0.6 }, HV_HANG); p.handR = Object.assign({ rot: -0.6 }, HV_HANG);
    } else {
        p.armL = A(-14 - 62 * open, 30 + 70 * open, -1, 1); p.armR = A(14 + 62 * open, 30 + 70 * open, 1, -1);
        p.handL = { curl: [0.15, 0.1, 0.15, 0.2, 0.2], spread: 0.02, rot: -1.25 + 0.3 * open }; p.handR = { curl: [0.15, 0.1, 0.15, 0.2, 0.2], spread: 0.02, rot: 1.25 - 0.3 * open };
    }
    p.head = -sw * 0.07 + Math.sin(t * 1.7 + P.seed) * 0.04; p.pitch += cl * 0.04 - 0.02;
    p.handDrag = 0.5; p.headLoose = 0.9;
    return p;
};
// two-step partner turn: the lead raises one hand, the follower spins under it on beats 3-4 of every other bar
STY.twirl = (t, P, k, o) => {
    const p = STY.line(t, P, k * 0.8, o);
    const bar = Math.floor((t + 1e-4) / BAR), bu = (t - bar * BAR) / BAR;
    if ((bar + (o.turnPar ?? 0)) % 2 === 1 && bu > 0.45) { const a = easeInOut(clamp((bu - 0.45) / 0.5), 2) * TAU; p.sx = Math.cos(a); p.yaw = Math.sin(a) * 0.8; p.flare = Math.sin(a / 2) * 0.4;
        p.armR = A(40, -250, 1, 1); p.handR = { curl: [0.4, 0.5, 0.55, 0.6, 0.5], spread: 0, rot: 0 }; }
    return p;
};

// ============================================================================
// THE BLACK DEATH · the cast (fictional; they stand for ordinary people of 1347-1351).
//   the family:  Piero (father, baker; dark curly hair + short beard, linen coif, ochre tunic, brown eyes),
//                Agnese (mother; linen veil + wimple, green-blue kirtle, hazel eyes),
//                Bianca (daughter, ~7; chestnut braids, red kirtle with a linen apron, freckles).
//   others:      the sick sailor, sailors, Central Asian caravan merchants, Caffa porters, the physician
//                (round red cap, long dark-red robe -- NO beaked mask: that costume is 17th-century), a priest,
//                townspeople (seeded generator: both sexes, ages, builds, clothes), a modern scientist and clinician.
// Expressions add to TT_EX: fever, chills, worry, pray, dread.
// ============================================================================
'use strict';
const BD_SKIN = {
    piero:  { base: '#d4a07e', dark: '#6a3e2c', light: '#f2ccaa', lip: '#a86a5a', lipL: '#c48a78', gum: '#c87a78' },
    agnese: { base: '#e8bca0', dark: '#80503e', light: '#fde0ca', lip: '#b8605a', lipL: '#d88a82', gum: '#d08886' },
    bianca: { base: '#f0c6aa', dark: '#8a5644', light: '#fde8d6', lip: '#c8706a', lipL: '#e49a92', gum: '#d89090' },
    sailorSick: { base: '#b0906c', dark: '#4a3020', light: '#d2b28e', lip: '#9a7a72', lipL: '#b0908a', gum: '#b08080' },
    sailor: { base: '#c08a66', dark: '#5a321e', light: '#e0b08c', lip: '#94564a', lipL: '#b07262', gum: '#b87070' },
    asia:   { base: '#c99672', dark: '#5e3a24', light: '#e8be98', lip: '#9a5c4c', lipL: '#b47a68', gum: '#b87878' },
    pale:   { base: '#e2bea6', dark: '#76503e', light: '#f8dcc8', lip: '#a87068', lipL: '#c48c82', gum: '#c88888' },
    dark:   { base: '#9a6a4a', dark: '#46281a', light: '#c89470', lip: '#7a463a', lipL: '#946054', gum: '#a06060' },
};
const BD_PERS = {
    piero:  { name: 'Piero', skin: BD_SKIN.piero, hair: 'curly', hairCol: '#1c120c', female: false, w: 1.05, jawW: 1.1, chin: 1.0, eyeS: 0.94, eyeH: 0.9, eyeTilt: -0.25, noseW: 1.18, noseLong: 0.35, lipT: 1.0, age: 0.38, neck: 1.12, beard: 0.95, moustache: 0.9, iris: '#5a3014', browW: 1.45, earS: 1.0, flour: 1, seed: 111,
              head: 'none', outfit: 'smith', colors: { tunic: true, shirt: '#b88a3a', trousers: '#5a4636', boots: '#2a1c12', belt: '#3a2416', trim: '#7a2a1e' } },
    agnese: { name: 'Agnese', skin: BD_SKIN.agnese, hair: 'bun', hairCol: '#4a2a1a', female: true, w: 0.86, jawW: 0.84, chin: 1.08, eyeS: 1.0, eyeH: 0.92, eyeTilt: -0.35, noseW: 0.86, noseLong: 0.5, noseBump: 0.3, lipT: 1.1, age: 0.28, neck: 0.9, iris: '#6a8a6a', freckles: 0.45, seed: 121,
              head: 'veil', wimple: false, outfit: 'dress', colors: { dress: '#3e5a5e', apron: '#3e5a5e', shawl: '#6a4a3a', boots: '#1e1610' } },
    bianca: { name: 'Bianca', skin: BD_SKIN.bianca, hair: 'braids', hairCol: '#2a1810', female: true, child: true, w: 1.0, jawW: 0.84, chin: 0.82, eyeS: 1.16, eyeTilt: -0.2, noseW: 0.82, lipT: 0.95, age: 0, neck: 0.78, iris: '#5a3014', seed: 131, freckles: 0.9,
              outfit: 'child', colors: { dress: '#9a3428', apron: '#ece4d4', stockings: '#5a4a44', boots: '#22160e' } },
    sailor: { name: 'the sick sailor', skin: BD_SKIN.sailorSick, hair: 'lank', hairCol: '#2a2018', grey: 0.1, female: false, w: 0.9, jawW: 1.0, chin: 1.1, eyeS: 0.86, eyeH: 0.78, eyeTilt: 0.7, lidHood: 0.55, eyeBag: 1, noseW: 0.9, noseLong: 1, noseBump: 1, noseCrook: 1, lipT: 0.62, dryLips: 1, age: 0.5, gaunt: 1, earS: 1.04, earring: 1, scar: 1, browW: 1.25, neck: 1.0, stubble: 1.1, stubblePatch: 1, iris: '#6a6a3a', seed: 141,
              head: 'none', headCol: '#6a5038', outfit: 'smith', colors: { tunic: true, shirt: '#7a6a52', trousers: '#4a3e34', boots: '#22180e' } },
    doc:    { name: 'the physician', skin: BD_SKIN.pale, hair: 'side', hairCol: '#7a7268', female: false, w: 1.0, jawW: 1.0, chin: 1.04, eyeS: 0.94, noseW: 1.02, lipT: 0.8, age: 0.6, neck: 1.0, iris: '#4a3222', moustache: 0.6, chops: 0.5, seed: 151,
              head: 'none', headCol: '#6a1a1e', outfit: 'dress', colors: { dress: '#5a1c22', apron: '#5a1c22', shawl: '#3a1418', boots: '#140c0a' } },
    priest: { name: 'the priest', skin: BD_SKIN.pale, hair: 'side', hairCol: '#5a5048', female: false, w: 1.02, jawW: 1.0, chin: 1.0, eyeS: 0.95, noseW: 1.05, lipT: 0.8, age: 0.5, neck: 1.0, iris: '#3a3a2a', seed: 161,
              head: 'none', headCol: '#2a2420', outfit: 'dress', colors: { dress: '#2a2420', apron: '#2a2420', shawl: '#e8e0cc', boots: '#140c0a' } },
    scientist: { name: 'the scientist', skin: TT_SKIN.nurse, hair: 'bun', hairCol: '#140c08', female: true, w: 0.96, jawW: 0.9, chin: 0.96, eyeS: 1.04, noseW: 1.0, lipT: 1.1, age: 0.2, neck: 0.9, iris: '#2a160c', seed: 171, collar: '#ece8e0' },
    clinician: { name: 'the clinician', skin: BD_SKIN.pale, hair: 'side', hairCol: '#2a1e16', female: false, w: 1.0, jawW: 1.0, chin: 1.0, eyeS: 1.0, noseW: 1.0, lipT: 0.9, age: 0.3, neck: 1.0, iris: '#3a4a5a', seed: 181, collar: '#3a8a8a' },
};
// the busts (close-ups) take the outfit colour from collar; give the family medieval necklines
for (const k of ['piero', 'agnese', 'bianca', 'sailor', 'doc', 'priest']) BD_PERS[k].medieval = true;
BD_PERS.piero.trim = '#7a2a1e'; BD_PERS.agnese.shawl = '#6a4a3a'; BD_PERS.piero.collar = '#b88a3a'; BD_PERS.agnese.collar = '#3e5a5e'; BD_PERS.bianca.collar = '#9a3428'; BD_PERS.sailor.collar = '#7a6a52'; BD_PERS.doc.collar = '#5a1c22'; BD_PERS.priest.collar = '#2a2420';

Object.assign(TT_EX, {
    fever:  { sweat: 0.95, flush: 0.55, squint: 0.35, browIn: 0.55, browUp: 0.25, open: 0.8, lookY: 0.2, jaw: 0.06, frown: 0.25 },
    chills: { sweat: 0.7, pallor: 0.35, browIn: 0.7, browUp: 0.45, press: 0.6, clench: 0.4, shoulders: 0.5, frown: 0.35 },
    sick:   { sweat: 0.9, pallor: 0.55, flush: 0.2, open: 0.55, browIn: 0.6, browUp: 0.3, lookY: 0.35, jaw: 0.12, tear: 0.2 },
    worry:  { browIn: 0.85, browUp: 0.6, press: 0.45, wide: 0.2, frown: 0.35, lookY: 0.05 },
    pray:   { browIn: 0.6, browUp: 0.5, open: 0.6, lookY: -0.6, press: 0.3, tear: 0.3 },
    dread:  { browIn: 0.9, browUp: 0.9, wide: 0.7, open: 1.15, press: 0.2, flare: 0.3, pallor: 0.15 },
});
// seeded townsperson: sex, age, build, skin, headwear and clothes vary; never two identical in a row
const BD_TOWN_COL = ['#7a5a3a', '#5a6a4a', '#8a6a3a', '#4a5a6a', '#6a3a2e', '#7a7058', '#3e4a3a', '#8a7a5a', '#5a4a5e', '#9a6a40'];
function bdTownsperson(seed, o = {}) {   // o.sex: 'm' | 'f' forces it; o.adult: no children; o.head forces the headwear
    const r = rngFrom(seed * 7919 + 13), f0 = r() < 0.5, k0 = r() < 0.12, f = o.sex ? o.sex === 'f' : f0, kid = o.adult ? false : k0, age = kid ? 0 : r() * 0.8;
    const skins = [BD_SKIN.piero, BD_SKIN.agnese, BD_SKIN.sailor, BD_SKIN.pale, BD_SKIN.asia, TT_SKIN.old, TT_SKIN.anna, TT_SKIN.smith];
    const hairC = ['#2a1a12', '#5a3020', '#7a5a3a', '#3a2a1a', '#9a948c', '#1a120c', '#8a5a2a'][Math.floor(r() * 7)];
    const c1 = BD_TOWN_COL[Math.floor(r() * BD_TOWN_COL.length)], c2 = BD_TOWN_COL[Math.floor(r() * BD_TOWN_COL.length)];
    const P = { name: 'town' + seed, skin: age > 0.6 ? TT_SKIN.old : skins[Math.floor(r() * skins.length)], hairCol: age > 0.6 ? '#a49c92' : hairC, female: f, child: kid,
        w: 0.9 + r() * 0.16, jawW: f ? 0.84 + r() * 0.08 : 0.98 + r() * 0.12, chin: 0.9 + r() * 0.2, eyeS: 0.94 + r() * 0.16, noseW: 0.88 + r() * 0.26, lipT: 0.85 + r() * 0.25,
        age, neck: f ? 0.88 : 1.0 + r() * 0.1, iris: ['#5a3a22', '#4a5a6a', '#5a6a48', '#3a2a1a'][Math.floor(r() * 4)], seed: seed * 3 + 1, stubble: f ? 0 : r() * 0.8 };
    if (kid) Object.assign(P, { hair: f ? 'braids' : 'tousled', outfit: 'child', jawW: 0.82, chin: 0.84, eyeS: 1.16, colors: { dress: c1, apron: '#e0d6c2', stockings: '#5a4a44', boots: '#22160e' } });
    else if (f) Object.assign(P, { hair: 'bun', head: r() < 0.55 ? 'veil' : 'kerchief', headCol: r() < 0.5 ? undefined : '#d8c8a8', outfit: 'dress', colors: { dress: c1, apron: r() < 0.5 ? '#d8ccb2' : c1, shawl: c2, boots: '#1e1610' } });
    else Object.assign(P, { hair: r() < 0.5 ? 'tousled' : 'side', head: 'none', headCol: ['#5a4632', '#6a3a2a', '#4a5a4a', '#7a6a4a', '#3a3a4a'][Math.floor(r() * 5)],
        moustache: r() < 0.3 ? 0.7 : 0, outfit: 'smith', colors: { tunic: true, shirt: c1, trousers: c2 === c1 ? '#4a3e34' : c2, boots: '#24180f', belt: '#3a2416', purse: r() < 0.5 } });
    if (o.head) P.head = o.head;
    P.medieval = true; P.collar = P.colors.shirt || P.colors.dress;
    return P;
}

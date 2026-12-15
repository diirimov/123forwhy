// ============================================================================
// ALZHEIMER'S — THE MEMORY THAT FADED · cast. Original faces on the Stroke V4 rig (tt_face + st2_body); no persona
// is reused from another episode. One family, two ages each for the mother:
//   MOM (about 80): silver hair in a soft low set, hazel-green eyes (the family eyes), a round gentle face, a small
//     straight nose, pearl studs, a dusty-rose cardigan over a cream blouse with a small gold brooch.
//   DAUGHTER (about 42): the SAME hazel-green eyes, nose, brows and face shape as her mother; warm chestnut hair worn
//     loose to the shoulders; a sage-green knit; small gold studs. Never named on screen ("Mom?").
//   YOUNG MOM (about 22, the 1960s): Mom's face young; auburn hair in a soft retro wave with a ribbon; a cream dress
//     with a rounded collar (dance), a lace wedding dress and veil (wedding).
//   HIM (about 24, her first love, later her husband): dark side-parted hair, warm brown eyes, an open kind smile;
//     a charcoal suit, white shirt and a slim tie.
// ============================================================================
'use strict';
const AZ_SKIN = {
    mom:   { base: '#e0b8a2', dark: '#77503f', light: '#f6dccd', lip: '#b27c72', lipL: '#c9978c', gum: '#c88a86' },
    dtr:   { base: '#e4b597', dark: '#7a4c3a', light: '#f9dac4', lip: '#bb6c62', lipL: '#d68c82', gum: '#d08886' },
    young: { base: '#efc4a8', dark: '#87543f', light: '#fde3d0', lip: '#c4645e', lipL: '#de8a82', gum: '#d89090' },
    him:   { base: '#d9a684', dark: '#6c4230', light: '#f3cdb0', lip: '#a86a5c', lipL: '#c08676', gum: '#c87a78' },
    baby:  { base: '#f2cbb2', dark: '#8a5a48', light: '#ffe8d8', lip: '#d8847c', lipL: '#e8a098', gum: '#e09a98' },
};
// shared family face: the daughter and the young mother inherit these
const AZ_FAMILY = { depth: 1, browK: 1.8, mouthK: 1.6, lashW: 3.0, lashC: '#1e1210', lipLine: 0.55, w: 0.92, jawW: 0.88, chin: 0.98, eyeS: 1.1, noseW: 0.9, noseLong: 0.15, lipT: 1.04, iris: '#6e7a42', browW: 0.95, eyeTilt: 0.04 };
const AZ_MOM = Object.assign({}, AZ_FAMILY, { name: 'Mom', skin: AZ_SKIN.mom, hair: 'azSet', hairCol: '#cfcac4', female: true,
    lashW: 2.4, age: 0.9, smooth: 0.35, lidHood: 0.4, eyeBag: 0.28, neck: 0.86, lipT: 0.9, w: 0.95, jawW: 0.93, chin: 0.95, seed: 701, earring: 'pearl', modern: true,
    knit: '#b98e90', collar: '#b98e90', sleeve: '#b98e90', garment: 'cardigan', blouse: '#efe6d6', brooch: true, bodyW: 0.96 });
AZ_MOM.hair = 'bun'; AZ_MOM.hairCol = '#d6d2cc'; AZ_MOM.combDark = 0.45;
const AZ_DTR = Object.assign({}, AZ_FAMILY, { name: 'Daughter', skin: AZ_SKIN.dtr, hair: 'azLong', hairCol: '#5a3222', female: true,
    age: 0.14, smooth: 0.7, neck: 0.88, seed: 733, earring: true, modern: true, knit: '#7e9480', collar: '#7e9480', sleeve: '#7e9480', bodyW: 0.98 });
const AZ_MOM_CURLY = Object.assign({}, AZ_MOM, { hair: 'bun', hairCol: '#cdc8c2' });
const AZ_YOUNG = Object.assign({}, AZ_FAMILY, { name: 'Young Mom', skin: AZ_SKIN.young, hair: 'azRetro', hairCol: '#8a4a2a', female: true,
    age: 0.0, smooth: 0.9, neck: 0.84, seed: 709, earring: 'pearl', modern: true, knit: '#f1e4cc', collar: '#f1e4cc', sleeve: '#f1e4cc', garment: 'dress', ribbon: '#c4505a', bodyW: 0.94 });
const AZ_BRIDE = Object.assign({}, AZ_YOUNG, { knit: '#f6f1e8', collar: '#f6f1e8', sleeve: '#f6f1e8', garment: 'lace', veil: true, ribbon: null });
const AZ_HIM = { depth: 1, browK: 1.6, mouthK: 1.5, lashW: 2.6, lashC: '#1a100c', lipLine: 0.55, name: 'Him', skin: AZ_SKIN.him, hair: 'azGent', hairCol: '#2c1e16', female: false, w: 0.95, jawW: 1.02, chin: 1.06, eyeS: 1.04,
    noseW: 1.0, noseLong: 0.3, lipT: 0.9, age: 0.06, smooth: 0.75, neck: 1.0, iris: '#5a3a22', browW: 1.1, seed: 757, modern: true,
    knit: '#3a3e48', collar: '#3a3e48', sleeve: '#3a3e48', garment: 'suit', shirt: '#f4f0e6', tie: '#7a2e34', bodyW: 1.0 };
// light rigs (lx = key direction in face space): the cold present, the warm past
const AZ_LT = {
    day:   { x: 0.55, key: '#e6eef8', amb: '#2a3240', rim: '#dce8ff', rimK: 0.75, k: 0.92 },
    dayL:  { x: -0.55, key: '#e6eef8', amb: '#2a3240', rim: '#dce8ff', rimK: 0.75, k: 0.92 },
    gold:  { x: 0.55, key: '#ffd49a', amb: '#3a2418', rim: '#ffe2b0', rimK: 1.0, k: 1.05 },
    goldL: { x: -0.55, key: '#ffd49a', amb: '#3a2418', rim: '#ffe2b0', rimK: 1.0, k: 1.05 },
    rose:  { x: 0.5, key: '#ffc8b0', amb: '#3a2026', rim: '#ffd8c8', rimK: 0.95, k: 1.0 },
    roseL: { x: -0.5, key: '#ffc8b0', amb: '#3a2026', rim: '#ffd8c8', rimK: 0.95, k: 1.0 },
};
// expressions (merged over TT_EX0 by ttFace)
const AZ_EX = {
    hopeful: { smile: 0.42, cheek: 0.35, browUp: 0.45, browIn: 0.25, wide: 0.08 },
    lost:    { browUp: 0.38, browIn: 0.26, open: 0.95, smile: 0.12, jaw: 0.05, lookY: 0.08 },
    dreamy:  { smile: 0.38, cheek: 0.3, browUp: 0.3, open: 0.82, squint: 0.12, lookY: -0.08 },
    blank:   { browUp: 0.12, open: 0.95, press: 0.05 },
    laugh:   { smile: 0.78, cheek: 0.75, jaw: 0.07, squint: 0.4, browUp: 0.18 },
    joy:     { smile: 0.72, cheek: 0.65, jaw: 0.04, squint: 0.3, browUp: 0.16 },
    tender:  { smile: 0.5, cheek: 0.45, squint: 0.2, browUp: 0.22, open: 0.9 },
    hurt:    { browIn: 0.75, browUp: 0.7, press: 0.35, tear: 0.5, open: 1.02, smile: -0.05 },
    falling: { browIn: 0.6, browUp: 0.55, press: 0.2, jaw: 0.04, open: 1.06, tear: 0.25 },
};

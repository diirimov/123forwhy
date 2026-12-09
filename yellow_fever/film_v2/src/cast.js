// ============================================================================
// YELLOW FEVER V2 · cast. The Wren family (fictional composite) and the people of Philadelphia, 1793.
// ============================================================================
'use strict';
const SKINS = {
    fair: { base: '#efc4a2', lip: '#c4706a', blush: '#e88a78' },
    fairR: { base: '#f2c8aa', lip: '#c8726a', blush: '#ee8c7c' },          // Mary: rosy, freckled
    warm: { base: '#e0ae88', lip: '#b8665c', blush: '#d87a62' },
    olive: { base: '#cf9f78', lip: '#a85e52', blush: '#c8745c' },
    tan: { base: '#c08a62', lip: '#9a5448', blush: '#b8664e' },
    brown: { base: '#8a5a3c', lip: '#6a3a32', blush: '#9a5040', shadow: '#4a2a22' },
    deep: { base: '#6a422c', lip: '#4e2a26', blush: '#7a3e30', shadow: '#341c14' },
    aged: { base: '#e6b896', lip: '#b07068', blush: '#d88070' },
};
const CAST = {
    // THOMAS WREN — cooper on the Delaware wharves, ~35. Auburn queue, stubble, red neckerchief, leather apron.
    thomas: {
        name: 'Thomas', seed: 11, h: 760, build: 1.12, female: false, skin: SKINS.warm, iris: '#4a6a7a',
        face: { w: 1.02, jaw: 1.1, chin: 1.04, cheek: 1.0, eye: 0.95, eyeSp: 1.0, noseL: 1.08, noseW: 1.1, mouthW: 1.02, lips: 0.85, brow: 1.25, stubble: 0.55, age: 0.25, blush: 0.12 },
        hair: { style: 'queue', color: '#8a4a26', ribbon: '#2a1c18' },
        cos: { kind: 'worker', shirt: '#ece3d0', vest: '#5e6a46', vestB: '#c8b070', breeches: '#5a4a3a', stock: '#d8d0c0', shoes: '#2a1e18', neck: '#a8322a', apron: '#7a5232', sleeves: 'rolled' },
    },
    // HANNAH WREN — ~32. Dark hair under a mob cap with a blue ribbon, blue short gown, striped petticoat.
    hannah: {
        name: 'Hannah', seed: 22, h: 690, build: 0.92, female: true, skin: SKINS.fair, iris: '#5a3a24',
        face: { w: 0.96, jaw: 0.88, chin: 0.98, cheek: 1.02, eye: 1.08, eyeSp: 1.0, eyeTilt: 0.2, noseL: 0.95, noseW: 0.9, mouthW: 0.95, lips: 1.1, brow: 0.9, blush: 0.25 },
        hair: { style: 'capped', color: '#3a2418' },
        hat: { style: 'mob', color: '#f3eee4', ribbon: '#3a5f96' },
        cos: { kind: 'woman', gown: '#3e5e8e', gownB: '#2c4470', petti: '#b8a888', stripe: '#8a3a34', apron: '#efe8da', fichu: '#f4efe6', shoes: '#2a1e18' },
    },
    // MARY WREN — 9. Copper curls, freckles, green ribbon, rose dress with a white pinafore.
    mary: {
        name: 'Mary', seed: 33, h: 470, build: 0.82, female: true, child: true, skin: SKINS.fairR, iris: '#4a7a5a',
        face: { w: 1.0, jaw: 0.82, chin: 0.86, cheek: 1.1, eye: 1.22, eyeSp: 1.04, eyeTilt: 0.1, noseL: 0.78, noseW: 0.85, mouthW: 0.88, lips: 1.0, brow: 0.8, freckles: 0.9, blush: 0.35, crown: 1.05 },
        hair: { style: 'curls', color: '#b8582a', ribbon: '#3f7a4a' },
        cos: { kind: 'girl', gown: '#c0645e', gownB: '#a04a46', apron: '#f2ece0', fichu: '#f4efe6', shoes: '#3a2418' },
    },
    // THE DOCTOR — ~55. Powdered wig, black coat, spectacles, tricorn, a leather bag.
    doctor: {
        name: 'Doctor', seed: 44, h: 740, build: 1.0, female: false, skin: SKINS.aged, iris: '#4a4a40',
        face: { w: 0.98, jaw: 0.96, chin: 1.1, cheek: 0.92, eye: 0.88, eyeSp: 0.98, noseL: 1.18, noseW: 1.0, hook: 1, mouthW: 0.92, lips: 0.75, brow: 1.1, age: 0.75, blush: 0.18 },
        hair: { style: 'wig', color: '#e6e0d4' }, brow: '#8a8478',
        hat: { style: 'tricorn', color: '#1c181a', trim: '#8a7a5a' },
        glasses: true,
        cos: { kind: 'gentleman', coat: '#22201f', coatL: '#2e2a28', vest: '#2a2624', shirt: '#efe8dc', breeches: '#22201e', stock: '#d0cabc', shoes: '#1a1412', neck: '#f0ece2', buttons: '#9a8a60' },
    },
    // ABSALOM — a free Black nurse/volunteer of the Free African Society (they nursed and buried the sick in 1793)
    absalom: {
        name: 'Nurse', seed: 55, h: 750, build: 1.05, female: false, skin: SKINS.deep, iris: '#2a1a10',
        face: { w: 1.02, jaw: 1.04, chin: 1.0, eye: 1.0, noseW: 1.25, noseL: 0.98, lips: 1.25, mouthW: 1.05, brow: 1.1, age: 0.45, stubble: 0.3 },
        hair: { style: 'short', color: '#1a1210' },
        cos: { kind: 'tradesman', shirt: '#e6dccb', vest: '#7a3a2a', coat: '#3c3a44', short: true, breeches: '#2e2a26', stock: '#9a8a76', shoes: '#22180e', neck: '#e6dccb', buttons: '#8a7a5a' },
    },
    sarah: {   // a nurse at Bush Hill
        name: 'Sarah', seed: 66, h: 680, build: 0.98, female: true, skin: SKINS.brown, iris: '#2a1a10',
        face: { w: 1.0, jaw: 0.92, eye: 1.05, noseW: 1.15, lips: 1.25, brow: 0.95, blush: 0.1 },
        hair: { style: 'wrap', color: '#a33a2c', stripe: '#e0b84a' },
        cos: { kind: 'woman', gown: '#6a5a48', gownB: '#4a3e32', petti: '#8a7a62', stripe: null, apron: '#ece4d6', fichu: '#efe8dc', shoes: '#22180e' },
    },
};
// a generator for the townspeople: varied faces, clothes, builds, ages and both sexes
const TOWN_COLS = {
    coats: ['#6a3a2a', '#2e3a52', '#4a5a3a', '#5a4632', '#7a5a3a', '#3a2e2a', '#6a6a5a', '#8a3a2e', '#2a4a4a'],
    vests: ['#b89a5a', '#7a2a2a', '#d8c8a0', '#4a5a6a', '#8a6a3a', '#c8b898', '#5a3a4a'],
    gowns: ['#8a3a3a', '#4a6a8a', '#7a6a3a', '#5a7a5a', '#a86a4a', '#6a4a6a', '#3a5a6a', '#b8885a', '#9a5a6a', '#6a7a8a'],
    pettis: ['#c8b898', '#8a6a4a', '#6a7a6a', '#b89a7a', '#7a5a4a', '#a8a088', '#5a4a5a'],
    hairs: ['#2a1a12', '#4a2e1c', '#6a4426', '#8a5a2e', '#b88a50', '#3a2a22', '#9a9088', '#d8d0c4', '#1a1210', '#7a3a1e'],
};
function townie(seed, o = {}) {
    const r = rngFrom(seed * 97 + 13);
    const female = o.female ?? r() < 0.5, child = o.child ?? r() < 0.1, old = !child && (o.old ?? r() < 0.2);
    const sk = o.skin || pick(r, ['fair', 'fair', 'warm', 'warm', 'olive', 'tan', 'brown', 'deep', 'aged']);
    const hcol = old ? pick(r, ['#9a9088', '#d8d0c4', '#bab2a8']) : pick(r, TOWN_COLS.hairs);
    const C = {
        name: 'townie' + seed, seed, female, child, h: child ? 420 + r() * 80 : (female ? 640 + r() * 70 : 700 + r() * 90), build: child ? 0.8 : 0.85 + r() * 0.35,
        skin: SKINS[sk], iris: pick(r, ['#3a2a1a', '#4a6a7a', '#5a4a2a', '#2a1a10', '#4a5a3a']),
        face: {
            w: 0.92 + r() * 0.16, jaw: female ? 0.84 + r() * 0.14 : 0.98 + r() * 0.2, chin: 0.9 + r() * 0.2, cheek: 0.9 + r() * 0.2,
            eye: (child ? 1.15 : 0.88) + r() * 0.2, eyeSp: 0.94 + r() * 0.12, eyeTilt: (r() - .5) * 0.4, noseL: 0.85 + r() * 0.35, noseW: 0.85 + r() * 0.35,
            hook: r() < 0.2 ? r() : 0, mouthW: 0.88 + r() * 0.2, lips: 0.8 + r() * 0.4, brow: female ? 0.8 + r() * 0.2 : 1 + r() * 0.35,
            age: old ? 0.6 + r() * 0.3 : r() * 0.3, stubble: !female && !child && r() < 0.4 ? r() * 0.6 : 0, freckles: r() < 0.12 ? r() : 0, blush: 0.12 + r() * 0.15,
        },
    };
    if (female) {
        C.hair = { style: (sk === 'brown' || sk === 'deep') && r() < 0.6 ? 'wrap' : 'capped', color: hcol, stripe: pick(r, ['#e0b84a', '#4a6a9a', '#eae0c8']) };
        if (C.hair.style === 'wrap') C.hair.color = pick(r, ['#a33a2c', '#3a5a8a', '#c8862a', '#5a7a4a']);
        else C.hat = { style: r() < 0.25 ? 'straw' : 'mob', color: pick(r, ['#f2ede2', '#ece4d4', '#f6f2ea']), ribbon: pick(r, ['#8a2a2a', '#3a5a8a', '#4a6a3a', '#6a3a5a', '#c8862a']) };
        C.cos = { kind: child ? 'girl' : 'woman', gown: pick(r, TOWN_COLS.gowns), petti: pick(r, TOWN_COLS.pettis), stripe: r() < 0.35 ? pick(r, ['#8a3a34', '#3a4a6a', '#5a6a3a']) : null, apron: r() < 0.7 ? pick(r, ['#efe8da', '#e4dccb', '#c8bca4']) : null, fichu: pick(r, ['#f4efe6', '#ece4d4', '#e8d8c8']), shoes: '#2a1e18' };
        C.cos.gownB = shade(C.cos.gown, -0.2);
    } else {
        const kind = o.kind || (child ? 'boy' : pick(r, ['worker', 'worker', 'tradesman', 'gentleman', 'sailor', 'quaker']));
        C.hair = { style: old && r() < 0.6 ? 'bald' : (kind === 'gentleman' && r() < 0.5 ? 'wig' : (r() < 0.6 ? 'queue' : 'short')), color: hcol, recede: old ? 0.6 : r() * 0.3 };
        if (C.hair.style === 'wig') C.hair.color = '#e6e0d4';
        C.cos = { kind, shirt: pick(r, ['#ece3d0', '#e4dac6', '#f0eadc', '#d8ccb6']), vest: pick(r, TOWN_COLS.vests), coat: pick(r, TOWN_COLS.coats), breeches: pick(r, ['#5a4a3a', '#2a2a2e', '#7a6a50', '#c8b898', '#4a4036']), stock: pick(r, ['#e6dccb', '#d8d0c0', '#5a5048', '#7a6a5a']), shoes: '#22180e', neck: r() < 0.5 ? pick(r, ['#a8322a', '#2a3a5a', '#e8e0d0', '#3a5a3a']) : '#efe8dc', sleeves: kind === 'worker' && r() < 0.5 ? 'rolled' : 'full', apron: kind === 'worker' && r() < 0.4 ? pick(r, ['#7a5232', '#d8cdb8']) : null };
        C.cos.coatL = shade(C.cos.coat, 0.1); C.cos.buttons = pick(r, ['#b8a060', '#8a8a8a', '#3a2a1a']);
        if (kind === 'gentleman' && r() < 0.7) C.hat = { style: 'tricorn', color: '#1c181a', trim: r() < 0.5 ? '#b8a060' : '#3a3030' };
        else if (kind === 'quaker') { C.hat = { style: 'round', color: '#3a342e', brim: 150 }; C.cos.coat = pick(r, ['#5a5448', '#4a4a44', '#6a6052']); C.cos.vest = C.cos.coat; }
        else if (kind === 'sailor') { C.hat = r() < 0.5 ? { style: 'knit', color: pick(r, ['#7a2a26', '#2a3a5a', '#4a4a3a']) } : { style: 'round', color: '#2a2622', brim: 110, crownH: 40 }; C.cos.breeches = pick(r, ['#d8d0bc', '#c8bca0']); C.cos.long = true; C.cos.coat = pick(r, ['#2a3450', '#1e2838']); C.cos.short = true; }
        else if (r() < 0.45) C.hat = { style: 'round', color: pick(r, ['#3a2e26', '#4a3e30', '#2a2420']), brim: 110 + r() * 30 };
        if (kind === 'worker' || kind === 'boy') C.cos.coat = r() < 0.4 ? C.cos.coat : null;
    }
    if (o.cos) Object.assign(C.cos, o.cos);
    if (o.hat !== undefined) C.hat = o.hat;
    return C;
}

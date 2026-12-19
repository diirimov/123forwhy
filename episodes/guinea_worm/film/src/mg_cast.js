// ============================================================================
// THE DEAD QUEEN'S DANCE — cast: Imerina (central Madagascar), 1861-1863.
// Faces use the shared rig (rig.js). Skin, hair and dress follow 19th-century Merina dress:
// the white lamba over the shoulders, women's braids gathered into small knots, men's straw hats,
// the court in European-style uniforms, the queen in a gown, crown and the red silk lamba (lamba mena).
// ============================================================================
'use strict';
const MG_SKIN = ['#b07a52', '#9a6844', '#c18a60', '#8a5a3a', '#a87048', '#7a4c32', '#c9946a', '#6e4630'];
const MG_DRESS = ['#e8dfca', '#efe6d2', '#3a4a6e', '#7a2a22', '#2e4a3a', '#4e2e52', '#8a5a2a', '#e2d6bc', '#5a2a3a', '#d9cdb2'];
const MG_SHIRT = ['#ece2cc', '#e4d8be', '#f2ead8', '#d8ccb0', '#6a4a30', '#e0d2b4'];
const MG_LAMBA = ['#f3ecdc', '#efe6d2', '#f6f0e2', '#e9dfc8', '#f0e6cf', '#e6d8bc'];
const MG_STRIPE = ['#8a2a24', '#2a3a6a', '#6a4a1a', '#4a2a4a', '#2e5a3a', '#b0802a'];

// a Merina villager: seed -> identity (varied faces, both genders, ages, builds)
function mg(seed, o = {}) {
    const r = rngFrom(seed * 7919 + 31); r(); r();
    const male = o.male ?? ((seed * 5) % 9 < 4);
    const age = o.age ?? (r() < 0.18 ? 0.6 + r() * 0.35 : r() * 0.45);
    const skin = MG_SKIN[Math.floor(r() * MG_SKIN.length)];
    const dark = ['#8a5a3a', '#7a4c32', '#6e4630', '#9a6844'].includes(skin);
    const ch = {
        name: 'mg' + seed, costume: 'mlamba', male, h: (male ? 0.98 : 0.93) + r() * 0.1,
        cloth: male ? MG_SHIRT[Math.floor(r() * MG_SHIRT.length)] : MG_DRESS[Math.floor(r() * MG_DRESS.length)],
        lamba: MG_LAMBA[Math.floor(r() * MG_LAMBA.length)], stripe: MG_STRIPE[Math.floor(r() * MG_STRIPE.length)],
        hair: male ? 'crop' : 'knots', hairCol: age > 0.7 ? '#7a746c' : '#120c0a',
        hat: male && r() < 0.6 ? 'straw' : null, hatCol: ['#c9a462', '#b89050', '#d8b878', '#a88040'][Math.floor(r() * 4)],
        beads: !male && r() < 0.4 ? ['#c8a040', '#b8302a', '#e8e0d0'][Math.floor(r() * 3)] : null,
        face: { w: 0.92 + r() * 0.2, jaw: male ? 0.45 + r() * 0.45 : r() * 0.35, chin: 0.9 + r() * 0.2, cheek: 1 + r() * 0.3, eye: 0.95 + r() * 0.3, eyeSp: 0.98 + r() * 0.1,
            tilt: (r() - 0.3) * 0.3, lid: r() * 0.5, brow: male ? 1.1 + r() * 0.5 : 0.7 + r() * 0.4, arch: 0.7 + r() * 0.6, nose: 0.85 + r() * 0.25, noseW: 1.05 + r() * 0.35, hook: 0,
            mouthW: 0.9 + r() * 0.25, lip: 1.05 + r() * 0.35, age, freckle: 0, skin, dark, iris: '#20140e',
            beard: male && age > 0.5 && r() < 0.4 ? 'short' : null, beardCol: age > 0.7 ? '#8a847a' : '#1a120e' },
    };
    if (ch.lamba && r() < 0.12 && !male) ch.lamba = '#d8c8a8';
    return Object.assign(ch, o.over || {});
}

const MGC = {
    // Queen Ranavalona I (reigned 1828-1861): an old, severe monarch; gown, crown, the red silk lamba
    queen: { name: 'Ranavalona I', costume: 'queen', h: 0.98, hair: 'knots', hairCol: '#1a1210', hat: 'crown', beads: null,
        face: { w: 1.02, jaw: 0.45, chin: 1.05, cheek: 1.0, eye: 0.92, eyeSp: 1.0, tilt: -0.18, lid: 0.6, brow: 1.1, arch: 0.55, nose: 1.0, noseW: 1.25, hook: 0, mouthW: 0.92, lip: 1.0, age: 0.82, freckle: 0, skin: '#9a6844', dark: true, iris: '#1a100a' } },
    // Radama II (reigned 1861-1863): a young king, European uniform, moustache
    king: { name: 'Radama II', costume: 'king', male: true, h: 1.04, hair: 'crop', hairCol: '#120c0a', legCol: '#e8e0cc', shoeCol: '#0c0808', coat: '#1c2340',
        face: { w: 0.98, jaw: 0.65, chin: 1.08, cheek: 0.95, eye: 1.02, eyeSp: 1.0, tilt: 0.05, lid: 0.25, brow: 1.3, arch: 0.8, nose: 1.0, noseW: 1.15, hook: 0, mouthW: 1.0, lip: 1.05, age: 0.18, freckle: 0, skin: '#a87048', dark: true, iris: '#1a100a', beard: 'moustache', beardCol: '#120a08' } },
    // the first dancer: a young woman of the village (dark red dress, white lamba, braided knots)
    rasoa: { name: 'Rasoa', costume: 'mlamba', h: 0.95, cloth: '#7a1e26', lamba: '#f3ecdc', stripe: '#b0802a', hair: 'knots', hairCol: '#0e0908', beads: '#e2b450',
        face: { w: 0.94, jaw: 0.15, chin: 0.98, cheek: 1.18, eye: 1.2, eyeSp: 1.02, tilt: 0.1, lid: 0.05, brow: 0.85, arch: 1.15, nose: 0.9, noseW: 1.2, hook: 0, mouthW: 0.95, lip: 1.3, age: 0.05, freckle: 0, skin: '#a87048', dark: true, iris: '#20120a' } },
    elder: { name: 'elder', costume: 'mlamba', male: true, h: 0.98, cloth: '#d8ccb0', lamba: '#efe6d2', stripe: '#4a2a4a', hair: 'crop', hairCol: '#8a847a',
        face: { w: 1.0, jaw: 0.6, chin: 1.0, cheek: 0.9, eye: 0.88, eyeSp: 1.02, tilt: -0.15, lid: 0.7, brow: 1.4, arch: 0.5, nose: 1.05, noseW: 1.3, hook: 0, mouthW: 0.95, lip: 0.9, age: 0.95, freckle: 0, skin: '#8a5a3a', dark: true, iris: '#1a100a', beard: 'short', beardCol: '#9a948a' } },
    elder2: { name: 'elder2', costume: 'mlamba', male: true, h: 0.95, cloth: '#e4d8be', lamba: '#e9dfc8', stripe: '#8a2a24', hair: 'crop', hairCol: '#a09a90', hat: 'straw',
        face: { w: 1.08, jaw: 0.5, chin: 0.92, cheek: 1.0, eye: 0.85, eyeSp: 1.04, tilt: -0.2, lid: 0.8, brow: 1.2, arch: 0.6, nose: 0.95, noseW: 1.35, hook: 0, mouthW: 1.0, lip: 0.95, age: 0.9, freckle: 0, skin: '#9a6844', dark: true, iris: '#1a100a' } },
    missionary: { name: 'missionary', costume: 'foreign', male: true, h: 1.06, hair: 'short', hat: 'top', legCol: '#2a2628', book: true,
        face: { w: 0.95, jaw: 0.7, chin: 1.1, cheek: 0.9, eye: 0.9, eyeSp: 0.96, tilt: -0.05, lid: 0.4, brow: 1.2, arch: 0.8, nose: 1.2, noseW: 1.0, hook: 0.4, mouthW: 0.9, lip: 0.7, age: 0.55, freckle: 0, skin: '#e6c4a8', iris: '#4d6d78', beard: 'full', beardCol: '#6a5040' } },
    trader: { name: 'trader', costume: 'foreign', male: true, h: 1.0, cloth: '#1e2a48', vestCol: '#8a6a3a', hair: 'short', hat: 'top', hatCol: '#3a2e26', legCol: '#cfc4ae',
        face: { w: 1.05, jaw: 0.8, chin: 0.95, cheek: 1.1, eye: 0.95, eyeSp: 1.0, tilt: 0, lid: 0.3, brow: 1.3, arch: 0.9, nose: 1.1, noseW: 1.1, hook: 0.2, mouthW: 1.05, lip: 0.8, age: 0.35, freckle: 0.3, skin: '#efcfb4', iris: '#3a2a1c', beard: 'moustache', beardCol: '#5a3a24' } },
    officer: { name: 'officer', costume: 'officer', male: true, h: 1.03, hair: 'crop', hat: 'bicorne', legCol: '#e8e0cc', coat: '#7a1a1e',
        face: { w: 1.0, jaw: 0.75, chin: 1.0, cheek: 0.95, eye: 0.9, eyeSp: 1.0, tilt: -0.12, lid: 0.5, brow: 1.4, arch: 0.6, nose: 1.0, noseW: 1.2, hook: 0, mouthW: 0.95, lip: 0.95, age: 0.5, freckle: 0, skin: '#9a6844', dark: true, iris: '#1a100a', beard: 'moustache', beardCol: '#1a120e' } },
    minister: { name: 'minister', costume: 'officer', male: true, h: 1.0, cloth: '#1e2a24', hair: 'crop', hairCol: '#4a4440', legCol: '#d8d0bc', coat: '#1e2a24',
        face: { w: 1.08, jaw: 0.8, chin: 0.95, cheek: 1.05, eye: 0.85, eyeSp: 1.02, tilt: -0.2, lid: 0.65, brow: 1.5, arch: 0.5, nose: 1.0, noseW: 1.3, hook: 0, mouthW: 1.0, lip: 0.9, age: 0.65, freckle: 0, skin: '#8a5a3a', dark: true, iris: '#1a100a', beard: 'moustache', beardCol: '#3a3430' } },
};
// musicians (sodina flute, valiha zither, hazolahy drum, kabosy lute, kaiamba rattle)
const MUS = {
    sodina: mg(301, { male: true, age: 0.3, over: { hat: 'straw', cloth: '#e4d8be' } }),
    valiha: mg(302, { male: false, age: 0.2, over: { cloth: '#2e4a3a' } }),
    drum: mg(303, { male: true, age: 0.25, over: { hat: null, cloth: '#e8dcc4' } }),
    kabosy: mg(304, { male: true, age: 0.55, over: { hat: 'straw', cloth: '#d8ccb0' } }),
    rattle: mg(305, { male: false, age: 0.4, over: { cloth: '#4e2e52' } }),
};

// ---------------------------------------------------------------- dance vocabulary for the possession dance
// tremble: the first symptom — shoulders and hands shiver on the shaker 16ths, the head jerks on the riq
MOVES.tremble = function (t, P, k) {
    const sh = decayFrom('shk', t, 0.05), rq = decayFrom('riq', t, 0.08);
    const j = Math.sin(t * 61 + P.seed) * 0.5 + Math.sin(t * 37 + P.seed * 2) * 0.5;
    return { armL: arm(-70 - j * 8 * k, 120 - j * 14 * k, -1), armR: arm(70 + j * 8 * k, 126 + j * 12 * k, 1), handL: { ...H_OPEN, rot: j * 0.4 }, handR: { ...H_OPEN, rot: -j * 0.4 },
        shL: j * 0.6 * k, shR: -j * 0.6 * k, head: j * 0.05 * k + rq * 0.08 * k, pitch: sh * 0.06 * k, browIn: 0.6, lidL: 0.75, lidR: 0.75, mouthOpen: 0.15 };
};
// the lamba dance: arms lift the lamba ends like wings on the melody, wrists roll on the pings
MOVES.wings = function (t, P, k) {
    const tt = t - P.lag, b = tt / BEAT, ac = accent('ping', tt, { antic: 0.1, decay: 0.22, dip: 0.15 });
    const w = Math.sin(b * Math.PI / 2 + P.seed);
    const hi = lerp(-20, -150, k) - ac * 40;
    return { armL: arm(-250 + w * 16, hi + w * 40, -1), armR: arm(250 + w * 16, hi - w * 40, 1), handL: { ...H_OPEN, rot: -0.5 + w * 0.4 }, handR: { ...H_OPEN, rot: 0.5 + w * 0.4 },
        lean: w * 0.06, head: -w * 0.1, pitch: -0.15 * k, lidL: 0.55, lidR: 0.55, smile: 0.2 };
};
// possessed sway: head rolls on the bar, arms float up and fall on the bells, eyes rolled up
MOVES.possessed = function (t, P, k) {
    const tt = t - P.lag, a = tt / BAR * TAU + P.seed, bl = accent('bell', tt, { antic: 0.12, decay: 0.3, dip: 0.2 });
    return { head: Math.sin(a) * 0.3 * k, pitch: -0.2 + Math.cos(a) * 0.2, lean: Math.sin(a) * 0.1 * k, spine: -Math.sin(a) * 0.05,
        armL: arm(-150 - Math.cos(a) * 30, -60 - bl * 120 + Math.sin(a) * 40, -1), armR: arm(150 - Math.cos(a) * 30, -60 - bl * 120 - Math.sin(a) * 40, 1),
        handL: { ...H_OPEN, rot: Math.sin(a) * 0.5 }, handR: { ...H_OPEN, rot: -Math.sin(a) * 0.5 }, lidL: 0.32, lidR: 0.32, lookY: -0.8, mouthOpen: 0.2 };
};
// stamp: knee-lift stomps on the kicks (Malagasy dance footwork: the heel stamps, the body drops into it)
MOVES.stamp = function (t, P, k) {
    const tt = t - P.lag, i = Math.floor(tt / BEAT), u = tt / BEAT - i, side = (i + P.offset) % 2 ? 1 : -1;
    const lift = Math.sin(clamp(u / 0.75) * Math.PI) * 70 * k;
    const ac = accent('kick', tt, { antic: 0.08, decay: 0.12, dip: 0.3 });
    const o = { bob: Math.max(0, ac) * 14, pitch: ac * 0.12, armL: arm(-150, 40 - Math.max(0, -ac) * 40 + side * 30, -1), armR: arm(150, 40 - Math.max(0, -ac) * 40 - side * 30, 1), handL: H_FIST, handR: H_FIST, mouthOpen: Math.max(0, ac) * 0.3, browDown: 0.3 };
    o.liftL = side < 0 ? lift : 0; o.liftR = side > 0 ? lift : 0;
    return o;
};
// carry: a basket of the queen's belongings held high on the head with both hands; walk-dance on the beats
MOVES.carry = function (t, P, k) {
    const tt = t - P.lag, w = Math.sin(tt / BEAT * Math.PI);
    return { armL: arm(-60, -230 + w * 6, -1), armR: arm(60, -230 - w * 6, 1), handL: H_GRIP, handR: H_GRIP, head: w * 0.03, pitch: 0.02, lidL: 0.5, lidR: 0.5, carry: true };
};
MOVESETS.possess = ['wings', 'possessed', 'stamp', 'wings', 'clap', 'shimmy', 'possessed'];
MOVESETS.climax = ['stamp', 'wings', 'clap', 'vArms', 'possessed', 'stamp', 'hop', 'spin'];
MOVESETS.timid = ['groove', 'sway', 'clap', 'groove'];

// a liftable foot (stamp): the rig reads footL/footR; convert liftL/R into foot positions
const _dancer0 = dancer;
dancer = function (t, P, o = {}) {
    const p = _dancer0(t, P, o);
    if (p.liftL) p.footL = [p.footL ? p.footL[0] + 10 : -40, -p.liftL];
    if (p.liftR) p.footR = [p.footR ? p.footR[0] - 10 : 40, -p.liftR];
    return p;
};

// ---------------------------------------------------------------- musicians: Malagasy instruments played on the score's own notes
// sodina (end-blown flute): fingers lift on the recorder notes, the body leans into long notes
MOVES.sodina = function (t, P, k) {
    const tt = t - P.lag, n = decayFrom('mel', tt, 0.18), sw = Math.sin(tt / BEAT * Math.PI) * 0.07;
    return { armL: arm(34, 0, -1), armR: arm(70, 120, 1), handL: { ...H_GRIP, rot: 0.4, curl: [0.6, 0.2 + n * 0.6, 0.6, 0.7, 0.5] }, handR: { ...H_GRIP, prop: 'sodina', curl: [0.6, 0.6, 0.2 + n * 0.6, 0.6, 0.5] },
        lean: sw - n * 0.04, head: sw * 0.6, pitch: 0.15 - n * 0.06, puff: 0.5, lidL: 0.5, lidR: 0.5 };
};
// kaiamba (reed-raft rattle): shaken on the shaker 16ths, a bigger throw on the kicks
MOVES.kaiamba = function (t, P, k) {
    const tt = t - P.lag, sh = decayFrom('shk', tt, 0.05), kk = accent('kick', tt, { antic: 0.08, decay: 0.1, dip: 0.4 });
    const y = -10 + sh * 14 - kk * 30, x = Math.sin(tt / BEAT * Math.PI) * 20;
    return { armL: arm(-60 + x, y + 20, -1), armR: arm(70 + x, y, 1), handL: H_GRIP, handR: H_GRIP, rattle: { sh, x }, head: kk * 0.06, pitch: -kk * 0.08, smile: 0.4, lidL: 0.7, lidR: 0.7,
        prop: { before: true, after: (cx, B) => { const c = V.add(B.chest, [x + 6, y + 6]); cx.save(); cx.translate(c[0], c[1]); cx.rotate(Math.sin(tt * 40) * 0.05 * sh);
            cx.fillStyle = '#b8924a'; cx.strokeStyle = INK; cx.lineWidth = 2.5; cx.fillRect(-90, -52, 180, 104); cx.strokeRect(-90, -52, 180, 104);
            cx.strokeStyle = 'rgba(70,40,14,0.7)'; cx.lineWidth = 3; for (let i = -80; i <= 80; i += 14) { cx.beginPath(); cx.moveTo(i, -50); cx.lineTo(i, 50); cx.stroke(); }
            cx.fillStyle = '#6a3a14'; cx.fillRect(-92, -6, 184, 12); cx.restore(); } } };
};
// valiha (bamboo tube zither): held upright against the chest, both hands pluck on the lute notes
MOVES.valiha = function (t, P, k) {
    const tt = t - P.lag, pl = accent('lute', tt, { antic: 0.05, decay: 0.08, dip: 0.6 }), f = clamp(-pl / 0.6), alt = countEv('lute', 0, tt) % 2;
    return { armL: arm(-46, 70 + (alt ? f * 14 : 0), -1), armR: arm(40, 150 - (alt ? 0 : f * 14), 1), handL: { ...H_OPEN, rot: 0.9, curl: [0.4, alt ? 0.2 + f * 0.6 : 0.3, 0.4, 0.5, 0.5] }, handR: { ...H_OPEN, rot: -0.9, curl: [0.4, alt ? 0.3 : 0.2 + f * 0.6, 0.4, 0.5, 0.5] },
        head: 0.12 + Math.sin(tt / BAR * TAU) * 0.06, pitch: 0.2, lidL: 0.45, lidR: 0.45, smile: 0.2,
        prop: { before: true, after: (cx, B) => { const a = V.add(B.chest, [-30, -40]), b = V.add(B.chest, [30, 420]); cx.save(); cx.lineCap = 'round';
            cx.strokeStyle = INK; cx.lineWidth = 62; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
            const g = cx.createLinearGradient(a[0] - 30, 0, a[0] + 30, 0); g.addColorStop(0, '#7a5a20'); g.addColorStop(0.45, '#e0c070'); g.addColorStop(1, '#8a6a28');
            cx.strokeStyle = g; cx.lineWidth = 54; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
            cx.strokeStyle = 'rgba(80,50,10,0.8)'; cx.lineWidth = 4; [0.25, 0.6].forEach(u => { const m = V.lerp ? V.lerp(a, b, u) : [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; cx.beginPath(); cx.moveTo(m[0] - 28, m[1]); cx.lineTo(m[0] + 28, m[1] + 2); cx.stroke(); });
            cx.strokeStyle = 'rgba(255,240,200,0.7)'; cx.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { cx.beginPath(); cx.moveTo(a[0] + i * 7, a[1] + 20); cx.lineTo(b[0] + i * 7, b[1] - 20); cx.stroke(); }
            cx.restore(); } } };
};
// hazolahy (big double-headed drum hung at the waist): alternate hands strike on kicks and tabor
MOVES.hazo = function (t, P, k) {
    const tt = t - P.lag;
    const Lk = (P._hz || (P._hz = [...EVT('kick'), ...EVT('tabor')].sort((a, b) => a - b)));
    const ac = accentList(Lk, tt, { antic: 0.1, decay: 0.08, dip: 0.7, wob: 0 }), n = countEv('kick', 0, tt) + countEv('tabor', 0, tt), side = n % 2 ? 1 : -1;
    const up = clamp(-ac / 0.7), hit = clamp(ac);
    const hand = s => s === side ? arm(s * 70, 262 - up * 190 + hit * 6, s) : arm(s * 100, 236, s);
    return { armL: hand(-1), armR: hand(1), handL: H_FIST, handR: H_FIST, drumHit: hit, lean: 0.08 + hit * 0.05, pitch: 0.12 + hit * 0.1, head: side * up * 0.06, mouthOpen: hit * 0.25, browDown: 0.3, bob: hit * 8,
        prop: { after: (cx, B) => { const c = V.add(B.chest, [0, 300]); cx.save(); cx.translate(c[0], c[1]);
            cx.fillStyle = '#5a2e14'; cx.strokeStyle = INK; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-120, -10); cx.lineTo(120, -10); cx.quadraticCurveTo(140, 90, 120, 190); cx.lineTo(-120, 190); cx.quadraticCurveTo(-140, 90, -120, -10); cx.closePath(); cx.fill(); cx.stroke();
            cx.strokeStyle = '#d8c090'; cx.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = -110 + i * 36; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 18, 180); cx.stroke(); }
            cx.fillStyle = '#e8d0a0'; ellipse(cx, 0, -10, 122, 26); cx.fill(); cx.stroke();
            if (hit > 0.05) { cx.strokeStyle = `rgba(255,240,200,${0.6 * hit})`; cx.lineWidth = 3; ellipse(cx, 0, -10, 70 * (1 + hit * 0.3), 14); cx.stroke(); }
            cx.restore(); } } };
};

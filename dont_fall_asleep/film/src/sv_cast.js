// ============================================================================
// THE SLEEPING VILLAGE · cast. Kalachi (Akmola region, Kazakhstan), 2013: a mixed Kazakh / Russian / German village
// of about 600 people beside the closed Krasnogorsk uranium mine. Faces use the Tetanus V4 rig (tt_face.js, forked
// here with P.mono / P.tilt for Central Asian lids); bodies use tt_body.js with P.modern (2013 clothes).
// Identity markers (each character reads at thumbnail size):
//   Bolat   (tea man, 50s, Kazakh): grey-black crop, moustache, stubble, check flannel shirt + brown knitted vest
//   Apa     (grandmother, 70s, Kazakh): white-and-red kerchief tied at the nape, deep lines, plum cardigan
//   Gulnara (cook, 40s, Kazakh): green paisley kerchief, apron, rolled sleeves
//   Aigerim (schoolgirl, 9): black braids with big white nylon bows, navy school dress, white collar
//   Viktor  (mine-town worker, 40s, Russian): fair stubble, flat cap, padded grey work jacket
//   Lyuda   (shop woman, 50s, Russian): hennaed red bob, gold earrings, blue tabard
//   Dr Ainur (doctor, 30s, Kazakh woman): white coat, tall white cap, hair in a low knot
//   Sergei  (scientist, 40s): glasses, beard, blue field jacket, respirator around the neck
//   Daulet  (son / driver, 20s, Kazakh): black side parting, dark puffer jacket
// ============================================================================
'use strict';
const SV_SKIN = {
    kzM:   { base: '#c99470', dark: '#5e3624', light: '#eec29e', lip: '#9a5e4e', lipL: '#b47a68', gum: '#c07a76' },
    kzF:   { base: '#d9a682', dark: '#6e4030', light: '#f6d2b4', lip: '#b0645c', lipL: '#cc8478', gum: '#cc8484' },
    kzOld: { base: '#bd8a68', dark: '#55301e', light: '#e2b896', lip: '#8e5448', lipL: '#a86e62', gum: '#b47474' },
    kzKid: { base: '#e2b290', dark: '#7a4a36', light: '#fadcc2', lip: '#c47468', lipL: '#de9488', gum: '#d68c8c' },
    ruM:   { base: '#dcae92', dark: '#6e4434', light: '#f8d6c0', lip: '#ae6c60', lipL: '#c88a7c', gum: '#cc8686' },
    ruF:   { base: '#e6b8a0', dark: '#7a4c3c', light: '#fcdeca', lip: '#b8605c', lipL: '#d4847c', gum: '#d08886' },
};
const SV_PERS = {
    bolat:   { name: 'Bolat', skin: SV_SKIN.kzM, hair: 'side', hairCol: '#26201c', grey: 0.55, female: false, w: 1.02, jawW: 1.1, chin: 1.0, eyeS: 0.9, noseW: 1.12, lipT: 0.85, age: 0.55, neck: 1.08, iris: '#2a160c', mono: 0.8, tilt: 0.05, moustache: 0.85, stubble: 0.55, seed: 101, asymSide: 1, teethIrr: 1.1,
               outfit: 'coat', modern: true, noTails: true, colors: { coat: '#5a4030', vest: '#7a5a40', shirt: '#6a3a34', trousers: '#2e2c30', shoes: '#1a1612' }, plaid: ['#7a2a26', '#2a2a3a'] },
    apa:     { name: 'Apa', skin: SV_SKIN.kzOld, hair: 'kerchief', hairCol: '#6a6460', scarf: ['#d8d0c2', '#5a6e9a'], female: true, w: 0.96, jawW: 0.92, chin: 0.95, eyeS: 0.86, noseW: 1.1, lipT: 0.8, age: 0.9, neck: 0.92, iris: '#24140a', mono: 0.9, tilt: 0.04, seed: 111,
               outfit: 'dress', colors: { dress: '#5a2c44', apron: '#3e3a44', shawl: '#6a3a52', boots: '#1a1412' } },
    gulnara: { name: 'Gulnara', skin: SV_SKIN.kzF, hair: 'kerchief', hairCol: '#1e1612', scarf: ['#3a6a4a', '#e0c070'], female: true, w: 0.95, jawW: 0.92, chin: 1.0, eyeS: 0.96, noseW: 1.02, lipT: 1.05, age: 0.4, neck: 0.9, iris: '#2a160c', mono: 0.75, tilt: 0.06, seed: 121,
               outfit: 'dress', colors: { dress: '#8a4a2a', apron: '#d8cdb8', shawl: '#8a4a2a', boots: '#1a1412' } },
    aigerim: { name: 'Aigerim', skin: SV_SKIN.kzKid, hair: 'braids', hairCol: '#18120e', bows: true, female: true, child: true, w: 1.0, jawW: 0.84, chin: 0.84, eyeS: 1.08, noseW: 0.9, lipT: 0.95, age: 0, neck: 0.78, iris: '#2a160c', mono: 0.7, tilt: 0.06, seed: 131, collar: '#1e2a4a',
               outfit: 'child', colors: { dress: '#1e2a4a', apron: '#1e2a4a', stockings: '#e8e4dc', boots: '#141010' } },
    viktor:  { name: 'Viktor', skin: SV_SKIN.ruM, hair: 'tousled', hairCol: '#8a7a5a', hat: 'cap', female: false, w: 1.0, jawW: 1.12, chin: 1.08, eyeS: 0.94, noseW: 1.1, lipT: 0.8, age: 0.45, neck: 1.12, iris: '#5a6e7a', stubble: 0.8, seed: 141, asymSide: -1,
               outfit: 'coat', modern: true, noTails: true, colors: { coat: '#4a4e4a', vest: '#2e3a4a', shirt: '#3a4a5a', trousers: '#2a2a2e', shoes: '#18140f' } },
    lyuda:   { name: 'Lyuda', skin: SV_SKIN.ruF, hair: 'bun', hairCol: '#9a3a22', female: true, w: 0.98, jawW: 0.96, chin: 1.0, eyeS: 1.0, noseW: 1.0, lipT: 1.0, age: 0.55, neck: 0.95, iris: '#4a5e46', seed: 151, collar: '#3a5a8a', earrings: true,
               outfit: 'dress', colors: { dress: '#3a5a8a', apron: '#3a5a8a', shawl: '#3a5a8a', boots: '#1a1412' } },
    ainur:   { name: 'Dr Ainur', skin: SV_SKIN.kzF, hair: 'bun', hairCol: '#14100c', hat: 'medcap', female: true, w: 0.92, jawW: 0.88, chin: 1.02, eyeS: 0.98, noseW: 0.96, lipT: 1.0, age: 0.28, neck: 0.88, iris: '#24140a', mono: 0.8, tilt: 0.07, seed: 161, modern: true, collar: '#eef0ee', medic: true,
               outfit: 'coat', noTails: true, colors: { coat: '#e8ecea', vest: '#5a7a9a', shirt: '#d8e4ec', trousers: '#3a3e48', shoes: '#e0e0dc', badge: true } },
    sergei:  { name: 'Sergei', skin: SV_SKIN.ruM, hair: 'side', hairCol: '#5a4434', female: false, w: 1.0, jawW: 1.04, chin: 1.0, eyeS: 0.92, noseW: 1.05, lipT: 0.85, age: 0.42, neck: 1.0, iris: '#4a5a6a', glasses: 'round', moustache: 0.6, beard: 0.7, seed: 171, modern: true, collar: '#2a4a6a',
               outfit: 'coat', noTails: true, colors: { coat: '#2a4a6a', vest: '#5a5a52', shirt: '#c8c0b0', trousers: '#2a2a2e', shoes: '#18140f' } },
    daulet:  { name: 'Daulet', skin: SV_SKIN.kzM, hair: 'side', hairCol: '#120e0c', female: false, w: 0.98, jawW: 1.02, chin: 1.04, eyeS: 0.96, noseW: 1.04, lipT: 0.9, age: 0.12, neck: 1.0, iris: '#24140a', mono: 0.85, tilt: 0.06, seed: 181, modern: true, collar: '#1e2228',
               outfit: 'coat', noTails: true, colors: { coat: '#1e2228', vest: '#5a2a2a', shirt: '#2a2a30', trousers: '#22242a', shoes: '#141210' } },
    kenzhe:  { name: 'Kenzhe', skin: SV_SKIN.kzOld, hair: 'side', hairCol: '#8a8680', grey: 0.8, hat: 'fur', female: false, w: 1.0, jawW: 1.0, chin: 0.98, eyeS: 0.86, noseW: 1.12, lipT: 0.75, age: 0.85, neck: 1.0, iris: '#24140a', mono: 0.85, tilt: 0.05, moustache: 0.7, chops: 0.5, seed: 201, modern: true,
               outfit: 'coat', noTails: true, colors: { coat: '#3a3430', vest: '#5a4a3a', shirt: '#8a8478', trousers: '#2a2622', shoes: '#141210' } },
    nurse:   { name: 'nurse', skin: SV_SKIN.ruF, hair: 'bun', hairCol: '#c8a070', hat: 'medcap', female: true, w: 0.94, jawW: 0.9, chin: 0.98, eyeS: 1.02, noseW: 0.96, lipT: 1.0, age: 0.3, neck: 0.9, iris: '#5a7a8a', seed: 191, modern: true, collar: '#eef0ee', medic: true,
               outfit: 'coat', noTails: true, colors: { coat: '#e8ecea', vest: '#e8ecea', shirt: '#e8ecea', trousers: '#e8ecea', shoes: '#e0e0dc' } },
};
// expressions for this film: drowsiness is not neutral; the lids fall, the brows lift to fight it, the head drops
Object.assign(TT_EX, {
    drowsy:   { open: 0.42, browUp: 0.45, browIn: 0.15, lookY: 0.25, jaw: 0.04, press: 0.1 },
    heavy:    { open: 0.16, browUp: 0.7, browIn: 0.1, lookY: 0.4, jaw: 0.08 },
    asleep:   { open: 0, blink: 1, browUp: 0, jaw: 0.1, pitch: 0.05 },
    dazed:    { open: 0.62, browIn: 0.55, browUp: 0.45, squint: 0.15, jaw: 0.06, lookX: -0.2 },
    alarm:    { browIn: 0.8, browUp: 0.9, wide: 0.6, open: 1.2, jaw: 0.18 },
    worried:  { browIn: 0.85, browUp: 0.6, press: 0.45, frown: 0.35, lookY: 0.2 },
    focus:    { browDown: 0.35, browIn: 0.35, squint: 0.3, press: 0.3, lookY: 0.3 },
});
// fighting sleep: k 0 awake .. 1 asleep; the lids sink in steps on the accents (acc = pulses), each step half-recovered
function svSleepEx(k, t, base = TT_EX.neutral, o = {}) {
    const ex = ttMix(base, k < 0.5 ? ttMix(TT_EX.neutral, TT_EX.drowsy, k * 2) : ttMix(TT_EX.drowsy, k < 0.85 ? TT_EX.heavy : TT_EX.asleep, (k - 0.5) / 0.5), clamp(k * 1.4));
    const flut = k > 0.3 && k < 0.95 ? 0.08 * Math.max(0, Math.sin(t * 17)) * (1 - k) : 0;   // lids flutter as they fight
    ex.open = clamp((ex.open ?? 1) + flut, 0, 1.2) * (1 - (o.jolt || 0) * 0) + (o.jolt || 0) * 0.7;
    ex.blink = 0; ex.pitch = (ex.pitch || 0) + 0.22 * smooth(k) - 0.1 * (o.jolt || 0); ex.lookY = (ex.lookY || 0) + 0.35 * k;
    return ex;
}
// ---------------------------------------------------------------- hats (drawn in the figure's frame at the head)
function svHat(ctx, hX, hY, tilt, kind, P) {
    if (!kind || kind === 'top') return;
    ctx.save(); ctx.translate(hX + 2, hY - 50); ctx.rotate(tilt * 0.5);
    if (kind === 'cap') {   // flat cap (kepka): a soft crown sloping to a short brim
        ctx.fillStyle = lg(ctx, -60, -40, 60, 10, [[0, '#5a5650'], [0.6, '#3e3c38'], [1, '#22201e']]);
        ctx.beginPath(); ctx.moveTo(-52, 4); ctx.quadraticCurveTo(-58, -40, -10, -48); ctx.quadraticCurveTo(40, -50, 66, -16); ctx.lineTo(86, -2); ctx.quadraticCurveTo(60, 10, 20, 8); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, -46); ctx.quadraticCurveTo(10, -30, 60, -14); ctx.stroke();
    } else if (kind === 'medcap') {   // the tall white doctor's cap of post-Soviet clinics
        ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#b8c0c0'], [0.5, '#f4f6f4'], [1, '#a8b0b0']]); ctx.beginPath(); ctx.moveTo(-50, 6); ctx.lineTo(-46, -62); ctx.quadraticCurveTo(0, -72, 46, -62); ctx.lineTo(50, 6); ctx.quadraticCurveTo(0, 14, -50, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(80,90,90,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, -10); ctx.quadraticCurveTo(0, -2, 48, -10); ctx.stroke();
    } else if (kind === 'fur') {   // a brown fur cap (old men in winter)
        ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#3a2a1e'], [0.5, '#6a5038'], [1, '#2a1e14']]); ctx.beginPath(); ctx.moveTo(-60, 14); ctx.quadraticCurveTo(-64, -60, 0, -66); ctx.quadraticCurveTo(64, -60, 60, 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(160,130,100,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 30; k++) { const a = Math.PI + k / 29 * Math.PI, rr = 58 + (k % 3) * 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr * 0.9, Math.sin(a) * rr * 0.9); ctx.lineTo(Math.cos(a) * (rr + 6), Math.sin(a) * (rr + 6)); ctx.stroke(); }
    } else if (kind === 'knit') {
        ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#2a2a3a'], [0.5, '#4a4a5e'], [1, '#22222e']]); ctx.beginPath(); ctx.moveTo(-54, 10); ctx.quadraticCurveTo(-56, -58, 0, -62); ctx.quadraticCurveTo(56, -58, 54, 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3a3a4c'; ctx.fillRect(-55, -6, 110, 18);
    }
    ctx.restore();
}
// head-scale hats for close-ups (face space: eye line 0, crown about -240)
function svHatFace(ctx, P, e, fx) {
    if (P.hat === 'medcap') { ctx.save(); ctx.translate(fx(-8), -150);
        ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, '#a8b2b2'], [0.45, '#f6f8f6'], [1, '#98a2a2']]); ctx.beginPath(); ctx.moveTo(-158, 10); ctx.lineTo(-148, -200); ctx.quadraticCurveTo(0, -232, 148, -200); ctx.lineTo(158, 10); ctx.quadraticCurveTo(0, 36, -158, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(90,100,100,0.35)'; ctx.lineWidth = 4; for (const y of [-30, -150]) { ctx.beginPath(); ctx.moveTo(-152, y); ctx.quadraticCurveTo(0, y + 18, 152, y); ctx.stroke(); }
        ctx.restore(); }
    if (P.hat === 'fur') { ctx.save(); ctx.translate(fx(-8), -170);
        ctx.fillStyle = rg(ctx, -30, -80, 10, 220, [[0, '#7a5e44'], [0.6, '#4a3626'], [1, '#22180e']]); ctx.beginPath(); ctx.moveTo(-180, 40); ctx.quadraticCurveTo(-200, -130, 0, -140); ctx.quadraticCurveTo(200, -130, 180, 40); ctx.quadraticCurveTo(0, 70, -180, 40); ctx.fill();
        for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * 190, 60, 10, 160, [[0, '#6a5038'], [1, '#2a1e12']]); ctx.beginPath(); ctx.moveTo(sd * 150, 10); ctx.quadraticCurveTo(sd * 225, 40, sd * 212, 190); ctx.quadraticCurveTo(sd * 190, 240, sd * 150, 220); ctx.quadraticCurveTo(sd * 140, 120, sd * 150, 10); ctx.fill();
            ctx.strokeStyle = 'rgba(170,140,110,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 26; k++) { const yy = 30 + k * 7; ctx.beginPath(); ctx.moveTo(sd * (205 - Math.abs(yy - 110) * 0.12), yy); ctx.lineTo(sd * (216 - Math.abs(yy - 110) * 0.12), yy + 6); ctx.stroke(); } }
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-180, 34); ctx.quadraticCurveTo(0, 64, 180, 34); ctx.lineTo(180, 48); ctx.quadraticCurveTo(0, 80, -180, 48); ctx.fill();
        const r = rngFrom(9); ctx.strokeStyle = 'rgba(170,140,110,0.45)'; ctx.lineWidth = 2.5; for (let k = 0; k < 220; k++) { const x = -180 + r() * 360, y = -130 + r() * 170, a = -1.6 + (x / 180) * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); ctx.stroke(); }
        ctx.restore(); }
    if (P.hat === 'cap') { ctx.save(); ctx.translate(fx(-6), -170);
        ctx.fillStyle = lg(ctx, -170, -80, 170, 40, [[0, '#6a665e'], [0.55, '#46443e'], [1, '#262420']]); ctx.beginPath(); ctx.moveTo(-170, 30); ctx.quadraticCurveTo(-190, -110, -20, -126); ctx.quadraticCurveTo(150, -128, 178, -20); ctx.quadraticCurveTo(170, 30, 120, 40); ctx.quadraticCurveTo(0, 56, -170, 30); ctx.fill();
        ctx.fillStyle = '#2a2824'; ctx.beginPath(); ctx.moveTo(-120, 36); ctx.quadraticCurveTo(fx(40), 96, 150, 34); ctx.quadraticCurveTo(fx(30), 62, -120, 36); ctx.fill();
        const r = rngFrom(4); ctx.strokeStyle = 'rgba(20,18,16,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 60; k++) { const x = -150 + r() * 300, y = -110 + r() * 130; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y + 4); ctx.stroke(); }
        ctx.restore(); }
}
// ---------------------------------------------------------------- the kerchief (oramal / platok), tied at the nape
function svKerchiefBack(ctx, P, e, Lt, t, fx) {
    const [c1, c2] = P.scarf, wind = fbm(t * 1.3, P.seed || 1) * 10 + (e.hairLag || 0) * 20;
    ctx.save(); ctx.translate(fx(-30), 0);
    ctx.fillStyle = lg(ctx, -200, 0, 200, 0, [[0, ttD(c1, 0.55)], [0.5, ttD(c1, 0.25)], [1, ttD(c1, 0.6)]]);
    ctx.beginPath(); ctx.moveTo(-170, -40); ctx.quadraticCurveTo(-182, 80, -140, 150); ctx.quadraticCurveTo(-40, 190 + wind * 0.5, 60, 170); ctx.quadraticCurveTo(150, 140, 170, 60); ctx.quadraticCurveTo(184, 0, 166, -60); ctx.closePath(); ctx.fill();
    // the knot's tails, hanging behind the neck
    ctx.fillStyle = ttD(c1, 0.35); for (const [dx, a] of [[-130, -0.25], [-100, 0.1]]) { ctx.save(); ctx.translate(dx, 150); ctx.rotate(a + wind * 0.004); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(10, 110); ctx.lineTo(-12, 104); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
function svKerchief(ctx, P, e, Lt, t, fx) {
    // a cotton oramal tied at the nape: it sits back from the hairline (a band of hair and the parting show), rolls into
    // a soft hem along the face, swells over the crown, and falls loose past the jaw on both sides with a wavy edge
    const [c1, c2] = P.scarf, lx = Lt.x ?? 0.5, key = Lt.key || '#ffe0b0', sway = fbm(t * 1.1, (P.seed || 1) + 4) * 6 + (e.hairLag || 0) * 14;
    // the hair band under the hem, with a centre parting
    ctx.fillStyle = P.hairCol || '#2a1a12'; ctx.beginPath(); ctx.moveTo(-136 + fx(-6), -96); ctx.quadraticCurveTo(-120 + fx(0), -168, fx(6), -184); ctx.quadraticCurveTo(120 + fx(0), -168, 136 + fx(-6), -96); ctx.quadraticCurveTo(110 + fx(0), -140, fx(6), -150); ctx.quadraticCurveTo(-110 + fx(0), -140, -136 + fx(-6), -96); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(fx(6) + sd * 6, -180 + k * 3); ctx.quadraticCurveTo(sd * (50 + k * 14) + fx(2), -170 + k * 5, sd * (120 - k * 4) + fx(-4), -110 + k * 4); ctx.stroke(); }
    ctx.strokeStyle = col(ttLt(P.skin.base, 0.1), 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx(6), -184); ctx.lineTo(fx(6), -152); ctx.stroke();
    const pts = [[-150 + fx(-12), 150], [-178 + fx(-16), 40], [-182 + fx(-14), -90], [-146 + fx(-10), -236], [fx(-8), -292], [146 + fx(-10), -236], [184 + fx(-14), -90], [182 + fx(-16), 40], [196 + fx(-14) + sway, 196], [176 + fx(-12) + sway * 0.6, 214], [158 + fx(-12), 200], [148 + fx(-10), 90],
        [146 + fx(-8), -40], [132 + fx(-4), -150], [70 + fx(2), -196], [fx(6), -204], [-70 + fx(2), -196], [-132 + fx(-4), -150], [-146 + fx(-8), -40], [-150 + fx(-10), 90], [-160 + fx(-12), 200], [-178 + fx(-12) + sway * 0.6, 214], [-198 + fx(-14) + sway, 196]];
    const path = () => smoothPath(ctx, pts, true, 0.55);
    ctx.save(); ctx.translate(0, 16); ctx.globalAlpha = 0.32; ctx.filter = 'blur(8px)'; path(); ctx.fillStyle = col(P.skin.dark); ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = rg(ctx, (lx - 0.5) * 160, -230, 10, 330, [[0, ttLt(c1, 0.14)], [0.6, c1], [1, ttD(c1, 0.5)]]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // the print: paisley drops (buta) and small rosettes in the second colour, a border band along the hem
    const r = rngFrom((P.seed || 1) * 3); for (let k = 0; k < 70; k++) { const x = -200 + r() * 400, y = -300 + r() * 520, sz = 7 + r() * 6, a = r() * 6;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col(c2, 0.42); ctx.beginPath(); ctx.moveTo(0, -sz); ctx.bezierCurveTo(sz * 1.2, -sz * 0.6, sz * 0.8, sz, 0, sz); ctx.bezierCurveTo(-sz * 0.9, sz * 0.8, -sz * 0.7, -sz * 0.2, 0, -sz); ctx.fill();
        ctx.fillStyle = col(ttD(c1, 0.4), 0.5); ellipse(ctx, 0, sz * 0.2, sz * 0.3, sz * 0.3); ctx.fill(); ctx.restore(); }
    for (let k = 0; k < 40; k++) { const x = -200 + r() * 400, y = -300 + r() * 520; ctx.fillStyle = col(ttLt(c1, 0.55), 0.45); for (let q = 0; q < 5; q++) { ellipse(ctx, x + Math.cos(q * 1.257) * 4, y + Math.sin(q * 1.257) * 4, 2.2, 2.2); ctx.fill(); } }
    // creases: from the temples sweeping back and down to the knot, and loose ones in the hanging sides
    ctx.lineCap = 'round'; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { ctx.strokeStyle = col(ttD(c1, 0.6), 0.32); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (40 + k * 30) + fx(-4), -250 + k * 18); ctx.quadraticCurveTo(sd * (150 + k * 6) + fx(-10), -150 + k * 40, sd * (168 - k * 6) + fx(-14), 20 + k * 50); ctx.stroke();
        ctx.strokeStyle = col(ttLt(c1, 0.25), 0.18); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * (52 + k * 30) + fx(-4), -246 + k * 18); ctx.quadraticCurveTo(sd * (160 + k * 6) + fx(-10), -146 + k * 40, sd * (176 - k * 6) + fx(-14), 24 + k * 50); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, (lx - 0.5) * 140, -230, 4, 190, [[0, col(key, 0.2 * (Lt.k ?? 1))], [1, col(key, 0)]]); ctx.fillRect(-230, -330, 460, 560);
    ctx.fillStyle = lg(ctx, 0, 0, 0, 220, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(-230, 0, 460, 230);
    ctx.restore();
    // the rolled hem along the face: a light ridge with a soft shadow under it on the hair and brow
    const hem = () => { ctx.beginPath(); ctx.moveTo(-150 + fx(-10), 110); ctx.quadraticCurveTo(-148 + fx(-8), -110, -96 + fx(-2), -176); ctx.quadraticCurveTo(fx(6), -214, 96 + fx(-2), -176); ctx.quadraticCurveTo(148 + fx(-8), -110, 150 + fx(-10), 110); };
    ctx.save(); ctx.globalAlpha = 0.35; ctx.filter = 'blur(5px)'; ctx.translate(0, 10); hem(); ctx.strokeStyle = 'rgba(0,0,0,1)'; ctx.lineWidth = 16; ctx.stroke(); ctx.restore();
    hem(); ctx.strokeStyle = ttD(c1, 0.15); ctx.lineWidth = 18; ctx.stroke(); hem(); ctx.strokeStyle = col(ttLt(c1, 0.3), 0.7); ctx.lineWidth = 5; ctx.stroke();
    hem(); ctx.strokeStyle = col(c2, 0.55); ctx.setLineDash([10, 9]); ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = col(ttD(c1, 0.5), 0.35); ctx.lineWidth = 2; path(); ctx.stroke();
}
// white nylon school bows (bantiki) on the braids
function svBows(ctx, P, e, t, fx) {
    for (const sd of [-1, 1]) { const x = sd * 172 + fx(-10), y = -150, wob = Math.sin(t * 3 + sd) * 0.06 + (e.hairLag || 0) * 0.3 * sd;
        ctx.save(); ctx.translate(x, y); ctx.rotate(sd * 0.3 + wob); ctx.scale(0.8, 0.8);
        for (const [a, s] of [[0, 1], [1.3, 0.9], [-1.3, 0.9], [2.6, 0.8], [-2.6, 0.8], [3.14, 0.7]]) { ctx.save(); ctx.rotate(a); ctx.fillStyle = lg(ctx, 0, -10, 0, -80 * s, [[0, '#d8dcdc'], [0.6, '#ffffff'], [1, '#c8d0d0']]);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-46 * s, -50 * s, -10 * s, -86 * s); ctx.quadraticCurveTo(0, -70 * s, 10 * s, -86 * s); ctx.quadraticCurveTo(46 * s, -50 * s, 0, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(150,160,170,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = '#e8ecec'; ellipse(ctx, 0, 0, 14, 12); ctx.fill(); ctx.restore(); }
}
// hook the kerchief, bows, earrings and hats into the forked face rig
{
    const hair0 = ttHair, back0 = ttHairBack;
    ttHairBack = function (ctx, P, e, Lt, t, fx) { if (P.hair === 'kerchief') return svKerchiefBack(ctx, P, e, Lt, t, fx); back0(ctx, P, e, Lt, t, fx); };
    ttHair = function (ctx, P, e, Lt, t, fx) {
        if (P.hair === 'kerchief') svKerchief(ctx, P, e, Lt, t, fx); else hair0(ctx, P, e, Lt, t, fx);
        if (P.bows) svBows(ctx, P, e, t, fx);
        if (P.earrings) for (const sd of [-1, 1]) { const x = sd * 150 * P.w - fx(sd > 0 ? 10 : 30); if (Math.abs(e.yaw || 0) > 0.3 && sd * (e.yaw || 0) < 0) continue; ctx.fillStyle = '#d8a840'; ellipse(ctx, x, 76, 7, 9); ctx.fill(); ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2; ctx.stroke(); }
        svHatFace(ctx, P, e, fx);
    };
}
// ---------------------------------------------------------------- busts: 2013 clothes for the close-ups
// drawn in face space BEFORE ttFace (call ttFace with {bust:false}); shoulders at y ~ 300
function svBust(ctx, x, y, s, P, ex, Lt, t) {
    const S = P.skin, lx = Lt.x ?? 0.5, sh = -(ex.shoulders || 0) * 34 + Math.sin(t * 2 + (P.seed || 1)) * 5, br = (ex.breath || 0) * 16;
    const shW = (P.child ? 250 : 330) * (P.female ? 0.95 : 1.1), top = 300 + sh - br, nk = 68 * P.neck, yaw = ex.yaw || 0;
    ctx.save(); ctx.translate(x + yaw * 40 * s, y); ctx.scale(s, s); ctx.rotate((ex.roll || 0) * 0.3);
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, 0.4)], [0.5 + lx * 0.2, shade(S.base, 0.1)], [1, shade(S.base, 0.45)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 120); ctx.lineTo(-nk - 8, top + 10); ctx.lineTo(nk + 8, top + 10); ctx.lineTo(nk, 120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 200, 4, 110, [[0, col(S.dark, 0.55)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 206, 90, 60); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(-nk - 10, top - 6); ctx.quadraticCurveTo(-shW * 0.7, top - 10, -shW, top + 60); ctx.quadraticCurveTo(-shW - 30, top + 260, -shW - 40, top + 900); ctx.lineTo(shW + 40, top + 900); ctx.quadraticCurveTo(shW + 30, top + 260, shW, top + 60); ctx.quadraticCurveTo(shW * 0.7, top - 10, nk + 10, top - 6); ctx.closePath(); };
    const C = P.colors || {};
    if (P.plaid) {   // Bolat: check flannel shirt under a brown knitted vest
        body(); ctx.fillStyle = P.plaid[0]; ctx.fill(); ctx.save(); body(); ctx.clip();
        for (let k = -12; k < 12; k++) { ctx.fillStyle = col(P.plaid[1], 0.45); ctx.fillRect(k * 70, top - 40, 26, 1000); ctx.fillRect(-900, top + k * 70 + 400, 1800, 26); ctx.fillStyle = 'rgba(240,220,190,0.18)'; ctx.fillRect(k * 70 + 40, top - 40, 6, 1000); ctx.fillRect(-900, top + k * 70 + 440, 1800, 6); }
        ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, 'rgba(0,0,0,0.5)'], [0.55 + lx * 0.15, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); ctx.fillRect(-shW - 60, top - 40, shW * 2 + 120, 1000);
        // the vest: V neck, rib knit
        ctx.fillStyle = C.vest || '#7a5a40'; ctx.beginPath(); ctx.moveTo(-shW * 0.62, top + 30); ctx.lineTo(-nk * 0.9, top + 10); ctx.lineTo(0, top + 230); ctx.lineTo(nk * 0.9, top + 10); ctx.lineTo(shW * 0.62, top + 30); ctx.lineTo(shW * 0.75, top + 900); ctx.lineTo(-shW * 0.75, top + 900); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(ttD(C.vest || '#7a5a40', 0.4), 0.22); ctx.lineWidth = 3; for (let k = -9; k <= 9; k++) { ctx.beginPath(); ctx.moveTo(k * 30, top + 120 + Math.abs(k) * 4); ctx.lineTo(k * 31, top + 900); ctx.stroke(); }
        ctx.strokeStyle = ttD(C.vest || '#7a5a40', 0.3); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-nk * 0.9, top + 10); ctx.lineTo(0, top + 230); ctx.lineTo(nk * 0.9, top + 10); ctx.stroke();
        ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, 'rgba(0,0,0,0.45)'], [0.55 + lx * 0.15, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(-shW - 60, top - 40, shW * 2 + 120, 1000);
        ctx.restore();
        // the shirt collar points
        ctx.fillStyle = P.plaid[0]; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk - 4), top - 20); ctx.lineTo(sd * (nk + 50), top + 40); ctx.lineTo(sd * 18, top + 70); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    } else if (P.medic) {   // white coat over a blue top; a name badge
        body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, '#9aa4a4'], [0.55 + lx * 0.15, '#f2f4f2'], [1, '#8a9494']]); ctx.fill();
        ctx.fillStyle = C.vest || '#5a7a9a'; ctx.beginPath(); ctx.moveTo(-nk - 4, top); ctx.lineTo(0, top + 170); ctx.lineTo(nk + 4, top); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,130,130,0.6)'; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 6), top - 4); ctx.lineTo(sd * 70, top + 220); ctx.lineTo(sd * 12, top + 300); ctx.stroke(); }
        ctx.fillStyle = '#f4f6f4'; ctx.fillRect(110, top + 200, 90, 44); ctx.fillStyle = '#2a5a8a'; ctx.fillRect(110, top + 200, 90, 12); ctx.fillStyle = '#5a6a7a'; ctx.fillRect(122, top + 222, 60, 5); ctx.fillRect(122, top + 232, 40, 5);
    } else if (P.hair === 'kerchief' || P.female) {   // cardigan over a blouse
        const c = C.shawl || C.dress || '#5a2c44'; body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, ttD(c, 0.5)], [0.55 + lx * 0.15, c], [1, ttD(c, 0.55)]]); ctx.fill();
        ctx.fillStyle = P.child ? '#f2f0ea' : ttLt(C.apron || '#d8cdb8', 0.2); ctx.beginPath(); ctx.moveTo(-nk - 6, top - 4); ctx.quadraticCurveTo(0, top + 60, nk + 6, top - 4); ctx.lineTo(nk - 10, top + 140); ctx.quadraticCurveTo(0, top + 170, -nk + 10, top + 140); ctx.closePath(); ctx.fill();
        if (P.child) { ctx.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, top + 30); ctx.quadraticCurveTo(sd * 90, top - 6, sd * 110, top + 40); ctx.quadraticCurveTo(sd * 80, top + 90, 0, top + 60); ctx.fill(); ctx.strokeStyle = 'rgba(150,150,150,0.6)'; ctx.lineWidth = 2; ctx.stroke(); } }
        else { ctx.strokeStyle = col(ttD(c, 0.35), 0.16); ctx.lineWidth = 6; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-shW + k * 50, top + 60); ctx.lineTo(-shW + k * 52, top + 900); ctx.stroke(); }
            ctx.fillStyle = ttD(c, 0.4); for (let k = 0; k < 4; k++) { ellipse(ctx, nk + 6, top + 180 + k * 90, 8, 8); ctx.fill(); } }
    } else {   // jacket over a sweater / T-shirt
        const c = C.coat || '#3a3a3a', v = C.vest || '#5a2a2a'; body(); ctx.fillStyle = lg(ctx, -shW, 0, shW, 0, [[0, ttD(c, 0.55)], [0.55 + lx * 0.15, ttLt(c, 0.06)], [1, ttD(c, 0.6)]]); ctx.fill();
        ctx.fillStyle = v; ctx.beginPath(); ctx.moveTo(-nk - 6, top - 4); ctx.quadraticCurveTo(0, top + 40, nk + 6, top - 4); ctx.lineTo(nk + 30, top + 900); ctx.lineTo(-nk - 30, top + 900); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ttD(v, 0.35); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-nk - 6, top - 2); ctx.quadraticCurveTo(0, top + 40, nk + 6, top - 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top); ctx.lineTo(sd * (nk + 40), top + 900); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(200,200,200,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nk + 36, top + 30); ctx.lineTo(nk + 62, top + 900); ctx.stroke();   // the zip
    }
    // rim light on the key side of the shoulders
    ctx.save(); body(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(Lt.rim || '#fff0c8', 0.18 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 26; ctx.beginPath(); if (lx > 0) { ctx.moveTo(nk, top); ctx.quadraticCurveTo(shW * 0.7, top - 10, shW, top + 60); ctx.lineTo(shW + 30, top + 600); } else { ctx.moveTo(-nk, top); ctx.quadraticCurveTo(-shW * 0.7, top - 10, -shW, top + 60); ctx.lineTo(-shW - 30, top + 600); } ctx.stroke(); ctx.restore();
    ctx.restore();
}
// a full close-up: bust + face (shoulders and head move together)
function svHead(ctx, x, y, s, P, ex, Lt, t, o = {}) { svBust(ctx, x, y, s, P, ex, Lt, t); ttFace(ctx, x, y, s, P, ex, Lt, t, Object.assign({ bust: false }, o)); }
// ---------------------------------------------------------------- tea: the piala (cotton-pattern bowl), the teapot
// the 'Pakhta' cotton-boll pattern in cobalt and gold is the tea set in nearly every Kazakh home. Origin at the base.
function svPiala(ctx, x, y, s, rot = 0, tea = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const bowl = () => { ctx.beginPath(); ctx.moveTo(-70, -78); ctx.quadraticCurveTo(-66, -10, -28, -4); ctx.lineTo(28, -4); ctx.quadraticCurveTo(66, -10, 70, -78); ctx.closePath(); };
    ctx.fillStyle = '#e8ecf0'; ctx.fillRect(-30, -6, 60, 8);
    bowl(); ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#a8b4c4'], [0.35, '#f6f8fa'], [0.7, '#dde4ec'], [1, '#8a98aa']]); ctx.fill();
    ctx.save(); bowl(); ctx.clip();
    // cobalt net
    ctx.strokeStyle = '#1e3a9a'; ctx.lineWidth = 3.2; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 22 - 30, -84); ctx.lineTo(k * 22 + 30, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 22 + 30, -84); ctx.lineTo(k * 22 - 30, 0); ctx.stroke(); }
    ctx.fillStyle = '#d8a83a'; for (let k = -6; k <= 6; k++) for (let j = 0; j < 4; j++) { ellipse(ctx, k * 22 + (j % 2) * 11, -70 + j * 18, 2.6, 2.6); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-36, -46, 10, 26, 0.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#c8962a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -78, 70, 12, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#eef2f6'; ellipse(ctx, 0, -78, 68, 11); ctx.fill();
    if (tea > 0) { ctx.fillStyle = rg(ctx, -10, -78, 2, 64, [[0, '#d6a47a'], [1, '#a06a44']]); ellipse(ctx, 0, -76 + 10 * (1 - tea), 62 * (0.85 + 0.15 * tea), 9 * (0.85 + 0.15 * tea)); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,220,0.4)'; ellipse(ctx, -18, -78 + 10 * (1 - tea), 16, 3); ctx.fill(); }
    ctx.restore();
}
function svTeapot(ctx, x, y, s, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-90, -10); ctx.bezierCurveTo(-120, -90, -80, -170, 0, -170); ctx.bezierCurveTo(80, -170, 120, -90, 90, -10); ctx.closePath(); };
    ctx.strokeStyle = '#e6eaee'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(84, -120); ctx.quadraticCurveTo(150, -110, 100, -40); ctx.stroke();
    ctx.fillStyle = '#dfe5ea'; ctx.beginPath(); ctx.moveTo(-90, -70); ctx.quadraticCurveTo(-150, -100, -170, -150); ctx.lineTo(-156, -158); ctx.quadraticCurveTo(-130, -120, -80, -110); ctx.closePath(); ctx.fill();
    body(); ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, '#9aa6b6'], [0.35, '#f8fafc'], [1, '#7a8698']]); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = '#1e3a9a'; ctx.lineWidth = 4; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 28 - 40, -170); ctx.lineTo(k * 28 + 40, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 28 + 40, -170); ctx.lineTo(k * 28 - 40, 0); ctx.stroke(); }
    ctx.fillStyle = '#d8a83a'; for (let k = -6; k <= 6; k++) for (let j = 0; j < 6; j++) { ellipse(ctx, k * 28 + (j % 2) * 14, -150 + j * 26, 3, 3); ctx.fill(); } ctx.restore();
    ctx.fillStyle = '#eef2f6'; ellipse(ctx, 0, -170, 50, 12); ctx.fill(); ctx.fillStyle = '#c8962a'; ellipse(ctx, 0, -186, 12, 10); ctx.fill();
    ctx.restore();
}
// steam: soft rising wisps (time-driven, deterministic)
function svSteam(ctx, t, x, y, s = 1, a = 0.25, n = 5) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) { const ph = (t * 0.45 + k / n) % 1, yy = y - ph * 220 * s, xx = x + Math.sin(t * 1.3 + k * 2.1 + ph * 5) * 26 * s * ph;
        ctx.strokeStyle = `rgba(240,240,240,${a * Math.sin(ph * Math.PI)})`; ctx.lineWidth = (10 + 30 * ph) * s; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 20 * s * Math.sin(k + t), yy - 40 * s, xx - 6 * s, yy - 80 * s); ctx.stroke(); }
    ctx.restore();
}
// baursaks (fried dough) in a bowl, bread, a sugar bowl
function svBaursak(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, '#8a98aa'], [0.4, '#f2f4f6'], [1, '#7a8698']]); ctx.beginPath(); ctx.moveTo(-150, -50); ctx.quadraticCurveTo(-120, 30, 0, 32); ctx.quadraticCurveTo(120, 30, 150, -50); ctx.closePath(); ctx.fill();
    const r = rngFrom(5); for (let k = 0; k < 13; k++) { const bx = -110 + r() * 220, by = -60 - r() * 50 + Math.abs(bx) * 0.25; ctx.fillStyle = rg(ctx, bx - 8, by - 10, 2, 34, [[0, '#f0c070'], [0.6, '#c8843a'], [1, '#8a501e']]); ctx.beginPath(); ctx.roundRect(bx - 30, by - 22, 58 + r() * 8, 42, 14); ctx.fill(); }
    ctx.strokeStyle = '#1e3a9a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-146, -44); ctx.quadraticCurveTo(0, -24, 146, -44); ctx.stroke();
    ctx.restore();
}
// the oilcloth tablecloth (kleyonka): a faded floral print on cream; world rect, perspective via a vertical squash
function svOilcloth(ctx, x, y, w, h, seed = 3, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#d8cfb8'], [1, '#b8ae98']]); ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const r = rngFrom(seed), rows = Math.ceil(h / 60);
    for (let j = 0; j < rows; j++) for (let i = 0; i < Math.ceil(w / 90); i++) { const px = x + i * 90 + (j % 2) * 45 + r() * 8, py = y + j * 60 + r() * 6, sc = 0.6 + 0.4 * (j / rows);
        ctx.fillStyle = col(['#b84a3a', '#c8783a', '#6a8a4a'][(i + j) % 3], 0.55); for (let p = 0; p < 5; p++) { ellipse(ctx, px + Math.cos(p * 1.256) * 9 * sc, py + Math.sin(p * 1.256) * 5 * sc, 6 * sc, 4 * sc); ctx.fill(); }
        ctx.fillStyle = col('#4a6a3a', 0.45); ellipse(ctx, px + 16 * sc, py + 8 * sc, 9 * sc, 3 * sc, 0.5); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,250,235,0.08)'; ctx.fillRect(x, y, w, h * 0.3);
    ctx.restore();
}

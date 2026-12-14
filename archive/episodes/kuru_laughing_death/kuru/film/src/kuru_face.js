// ============================================================================
// KURU · PORTRAIT — large painted faces for the close-ups (the faces the story is told with).
// Deep brown skin lit by firelight: warm key from one side, cool ambient fill, rim light, specular sheen.
// Expression controls:  smile, open (jaw), wide (eyes), browUp (inner brows, fear/grief), browKnit, browDown,
//                       lid (1 open, 0 shut), squint, lookX/lookY, tear, cry (red rims), sweat, clay (mourning),
//                       age, gaunt, tremor, yaw, tilt
// Units: the head is about 470 tall (forehead -230 .. chin +235); origin = between the cheekbones.
// ============================================================================
'use strict';
const SK = {   // skin tones and identities for the portraits
    yagi: { skin: '#563626', hi: '#a8704c', dark: '#24130c', lip: '#3f201b', lipHi: '#8a5040', hair: '#0b0807', iris: '#2b170d', fw: 1.0, jaw: 0.95, nose: 1.0, lipK: 1.05, male: false, beads: '#efe5cf', cloth: '#7a4a2c', strap: '#a8542a' },
    girl: { skin: '#5e3c2a', hi: '#b07a54', dark: '#2a160e', lip: '#47241e', lipHi: '#94584a', hair: '#0d0908', iris: '#2e190e', fw: 0.94, jaw: 0.8, nose: 0.88, lipK: 0.95, male: false, child: true, beads: '#d8b24a', cloth: '#8a5a34' },
    man: { skin: '#523222', hi: '#a86a42', dark: '#1e100a', lip: '#3a1d18', lipHi: '#7a4636', hair: '#0a0706', iris: '#26140b', fw: 1.06, jaw: 1.12, nose: 1.1, lipK: 1.0, male: true, beads: '#e9dfc6', cloth: '#523222', beard: 0.85 },
    elder: { skin: '#4e3020', hi: '#9c6440', dark: '#1c0f09', lip: '#3a1e19', lipHi: '#704234', hair: '#0c0908', iris: '#28160c', fw: 0.98, jaw: 0.9, nose: 1.05, lipK: 0.9, male: false, beads: '#cfc2a2', cloth: '#5a3a26', age: 0.85 },
};
function sheen(ctx, x, y, rx, ry, c, a) {
    if (a <= 0.003) return; const g = ctx.createRadialGradient(x, y, 0, x, y, rx); const cc = mix(_fc(c), [255, 255, 255], 0.45);
    g.addColorStop(0, rgba(cc, a)); g.addColorStop(1, rgba(cc, 0)); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore();
}
function _fc(c) { return typeof c === 'string' ? hex2rgb(c) : c; }
function skinMix(a, b, k) { return col(mix(_fc(a), _fc(b), clamp(k))); }

// e: expression (see header). L: { x: key side -1..1, key: '#ffa050', k: key strength, rim: '#9fc0ff', rimK, amb: '#203040' }
function portrait(ctx, x, y, s, who, e = {}, L = {}, t = 0) {
    const S = Object.assign({}, typeof who === 'string' ? SK[who] : who);
    const age = clamp((e.age ?? S.age ?? 0)), gaunt = clamp(e.gaunt ?? age * 0.5);
    const lx = L.x ?? -0.7, key = L.key || '#ffa050', kk = L.k ?? 1, rim = L.rim || '#ffcf90', rimK = L.rimK ?? 0.7, amb = L.amb || '#20324a';
    const smile = clamp(e.smile || 0), open = clamp(e.open || 0, 0, 1.2), wide = e.wide || 0, tear = clamp(e.tear || 0);
    const yaw = clamp(e.yaw || 0, -0.6, 0.6), tr = e.tremor || 0;
    const fw = S.fw * (1 - gaunt * 0.06), jawW = 132 * S.jaw * (1 - gaunt * 0.08);
    // tremor: fast small shaking of the whole head + jaw chatter
    const jx = tr ? fbm(t * 19, 3.1) * 7 * tr : 0, jy = tr ? fbm(t * 23, 7.7) * 5 * tr : 0, jr = tr ? fbm(t * 17, 11.3) * 0.02 * tr : 0;
    const chinDrop = open * 62, chinY = 232 + chinDrop * 0.85;
    const X = (px, depth = 1) => px * (1 - Math.abs(yaw) * 0.18 * (Math.sign(px) === Math.sign(yaw) ? -0.4 : 1)) + yaw * 46 * depth;   // 2.5D turn
    ctx.save(); ctx.translate(x + jx * s, y + jy * s); ctx.rotate((e.tilt || 0) + jr); ctx.scale(s, s);
    const skin = S.skin, skinLit = skinMix(skin, key, 0.42 * kk), skinHi = skinMix(S.hi, key, 0.35 * kk), skinDk = skinMix(S.dark, amb, 0.25);
    const hairCol = age > 0.55 ? col(mix(_fc(S.hair), [92, 88, 84], (age - 0.55) * 2.2)) : S.hair;

    // ------------------------------------------------ body: neck, shoulders, cloth, strap, beads
    if (e.body !== false) {
        const sh = () => { ctx.beginPath(); ctx.moveTo(X(-86, 0.3), 150); ctx.bezierCurveTo(X(-90, 0.3), 260, X(-130, 0.2), 330, -330 + yaw * 20, 400); ctx.bezierCurveTo(-470, 440, -520, 560, -540, 1000); ctx.lineTo(540, 1000); ctx.bezierCurveTo(520, 560, 470, 440, 330 + yaw * 20, 400); ctx.bezierCurveTo(X(130, 0.2), 330, X(90, 0.3), 260, X(86, 0.3), 150); ctx.closePath(); };
        const g = ctx.createLinearGradient(-500 * lx, 0, 500 * lx, 0); g.addColorStop(0, skinLit); g.addColorStop(0.55, skin); g.addColorStop(1, skinDk);
        sh(); ctx.fillStyle = g; ctx.fill();
        // neck shadow under the jaw + collarbones
        ctx.save(); sh(); ctx.clip();
        const ng = ctx.createLinearGradient(0, 150, 0, 330); ng.addColorStop(0, 'rgba(10,4,2,0.75)'); ng.addColorStop(1, 'rgba(10,4,2,0)'); ctx.fillStyle = ng; ctx.fillRect(-200, 150, 400, 180);
        ctx.strokeStyle = col(skinMix(skin, key, 0.6), 0.0);
        ctx.strokeStyle = 'rgba(255,190,130,0.16)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 40 + yaw * 20, 400); ctx.quadraticCurveTo(sd * 150, 380, sd * 270, 410); ctx.stroke(); });
        glow(ctx, -lx * -260, 520, 260, key, 0.18 * kk, 'source-over');
        // cloth: bark-cloth wrap over one shoulder, diagonal across the chest
        if (S.cloth && !S.male) {
            const cl = () => { ctx.beginPath(); ctx.moveTo(-560, 520); ctx.bezierCurveTo(-300, 470, -80, 520, 120, 600); ctx.bezierCurveTo(260, 650, 380, 560, 460, 420); ctx.lineTo(560, 470); ctx.lineTo(560, 1000); ctx.lineTo(-560, 1000); ctx.closePath(); };
            const cg = ctx.createLinearGradient(-500 * lx, 400, 500 * lx, 900); cg.addColorStop(0, skinMix(S.cloth, key, 0.35 * kk)); cg.addColorStop(0.6, S.cloth); cg.addColorStop(1, skinMix(S.cloth, '#000000', 0.6));
            cl(); ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,5,3,0.8)'; ctx.stroke();
            ctx.save(); cl(); ctx.clip(); ctx.strokeStyle = 'rgba(20,10,4,0.35)'; ctx.lineWidth = 5;
            for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-500 + i * 150, 560 + i * 8); ctx.bezierCurveTo(-420 + i * 150, 700, -380 + i * 140, 820, -400 + i * 150, 1000); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(230,180,110,0.18)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(-560, 580 + i * 26); ctx.lineTo(560, 520 + i * 30 + Math.sin(i) * 10); ctx.stroke(); }   // beaten bark texture
            ctx.restore();
        }
        if (S.strap) {   // bilum strap from the forehead down behind the shoulder
            ctx.strokeStyle = S.strap; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(X(150, 0.6), -40); ctx.bezierCurveTo(X(190, 0.4), 120, 300, 300, 380, 520); ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
        // seed / shell necklace
        if (S.beads) {
            for (let i = 0; i <= 22; i++) { const a = 0.25 + i / 22 * (Math.PI - 0.5), bx = X(Math.cos(a) * 150, 0.2), by = 330 + Math.sin(a) * 120;
                ctx.fillStyle = S.beads; ellipse(ctx, bx, by, 11, 9); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,5,0.8)'; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, bx - 3 * lx, by - 3, 3.5, 2.5); ctx.fill(); }
        }
    }
    // ------------------------------------------------ hair mass behind (close-cropped tight curls)
    const hairPath = (grow = 0) => {
        ctx.beginPath(); const n = 64;
        for (let i = 0; i <= n; i++) {
            const a = Math.PI * (0.9 + i / n * 1.2), r = 228 + grow + Math.sin(i * 2.7) * 3 + (i % 2) * 4;
            const px = X(Math.cos(a) * r * fw * 0.86, 0.5), py = -100 + Math.sin(a) * r * (S.male ? 0.86 : 0.94);
            i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath();
    };
    hairPath(); ctx.fillStyle = hairCol; ctx.fill();
    // ------------------------------------------------ ears
    [-1, 1].forEach(sd => {
        const ex = X(sd * 178 * fw, 0.3), far = sd === Math.sign(yaw) ? 1 : (yaw === 0 ? 1 : 0.85);
        ctx.fillStyle = sd * lx > 0 ? skinMix(skin, key, 0.2 * kk) : skinMix(skin, S.dark, 0.55);
        ellipse(ctx, ex, 0, 30 * far, 56); ctx.fill(); ctx.strokeStyle = 'rgba(10,4,2,0.7)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(10,4,2,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex + sd * 4, -2, 16, -1.2, 1.2 * (sd > 0 ? 1 : -1) + (sd < 0 ? Math.PI : 0)); ctx.stroke();
    });
    // ------------------------------------------------ face
    const cheekB = smile * 10 + open * 2;
    const face = () => {
        ctx.beginPath();
        ctx.moveTo(X(0), -210);
        ctx.bezierCurveTo(X(110 * fw), -212, X(168 * fw), -160, X(172 * fw), -70);
        ctx.bezierCurveTo(X((176 - gaunt * 10) * fw), 0, X((168 - gaunt * 16) * fw), 60, X(jawW + 8), 130 + chinDrop * 0.4);
        ctx.bezierCurveTo(X(jawW - 14), 180 + chinDrop * 0.6, X(70), chinY - 4, X(0, 1.1), chinY);
        ctx.bezierCurveTo(X(-70), chinY - 4, X(-jawW + 14), 180 + chinDrop * 0.6, X(-jawW - 8), 130 + chinDrop * 0.4);
        ctx.bezierCurveTo(X(-(168 - gaunt * 16) * fw), 60, X(-(176 - gaunt * 10) * fw), 0, X(-172 * fw), -70);
        ctx.bezierCurveTo(X(-168 * fw), -160, X(-110 * fw), -212, X(0), -210);
        ctx.closePath();
    };
    {
        const g = ctx.createRadialGradient(X(lx * 70), -40, 20, X(0), 0, 300);
        g.addColorStop(0, skinLit); g.addColorStop(0.55, skin); g.addColorStop(1, skinDk);
        face(); ctx.fillStyle = g; ctx.fill();
    }
    ctx.save(); face(); ctx.clip();
    // far side falloff (cool ambient) and the key side warmth
    { const g = ctx.createLinearGradient(X(lx * 180), 0, X(-lx * 200), 0); g.addColorStop(0, col(key, 0.10 * kk)); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,4,10,0.62)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 700); }
    glow(ctx, X(-lx * 150), 40, 170, amb, 0.22, 'source-over');
    // forehead plane catches the light; temples recede
    glow(ctx, X(lx * 30), -130, 120, S.hi, 0.22 * kk, 'source-over');
    // specular sheen (dark skin reads through its highlights): forehead, cheekbone on the key side
    sheen(ctx, X(lx * 50), -140, 70, 38, key, 0.22 * kk); sheen(ctx, X(lx * 112), 18 - smile * 10, 34, 22, key, 0.26 * kk);
    // eye sockets
    [-1, 1].forEach(sd => { glow(ctx, X(sd * 72), -36, 92, S.dark, 0.5, 'source-over'); });
    // cheekbones (rise with the smile) + hollows below them
    [-1, 1].forEach(sd => {
        const lit = sd * lx > 0 ? 1 : 0.35;
        glow(ctx, X(sd * 108), 40 - cheekB, 78, S.hi, (0.32 + smile * 0.25) * lit * kk, 'source-over');
        glow(ctx, X(sd * 130), 112 + gaunt * 10, 70, S.dark, 0.25 + gaunt * 0.35, 'source-over');
    });
    // nasolabial folds (deepen with the smile)
    ctx.lineCap = 'round';
    [-1, 1].forEach(sd => {
        const k = 0.06 + smile * 0.6 + age * 0.35;
        ctx.strokeStyle = `rgba(14,6,3,${k})`; ctx.lineWidth = 7 + smile * 3;
        ctx.beginPath(); ctx.moveTo(X(sd * 46), 66); ctx.quadraticCurveTo(X(sd * (88 + smile * 16)), 112 - smile * 6, X(sd * (74 + smile * 22)), 156 + open * 18); ctx.stroke();
        if (sd * lx > 0) { ctx.strokeStyle = `rgba(255,190,130,${0.12 + smile * 0.12})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(sd * 54), 62); ctx.quadraticCurveTo(X(sd * (98 + smile * 16)), 108 - smile * 6, X(sd * (84 + smile * 22)), 150 + open * 18); ctx.stroke(); }
    });
    // jaw underside shadow
    { const g = ctx.createLinearGradient(0, chinY - 70, 0, chinY + 10); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,3,2,0.55)'); ctx.fillStyle = g; ctx.fillRect(-300, chinY - 70, 600, 90); }
    // age: forehead lines, under-eye bags, crow's feet
    if (age > 0.05 || (e.browUp || 0) > 0.6) {
        const k = Math.max(age, ((e.browUp || 0) - 0.6) * 0.8);
        ctx.strokeStyle = `rgba(14,6,3,${0.5 * k})`; ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X(-70 + i * 6), -150 + i * 22); ctx.quadraticCurveTo(X(0), -162 + i * 22 - (e.browUp || 0) * 6, X(70 - i * 6), -150 + i * 22); ctx.stroke(); }
        ctx.strokeStyle = `rgba(14,6,3,${0.55 * age})`; ctx.lineWidth = 3.5;
        [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(X(sd * 44), 8); ctx.quadraticCurveTo(X(sd * 74), 26, X(sd * 106), 6); ctx.stroke();
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X(sd * 124), -40 + i * 16); ctx.lineTo(X(sd * 146), -48 + i * 22); ctx.stroke(); } });
    }
    // sweat sheen
    if (e.sweat) { for (let i = 0; i < 18; i++) { const bx = X((hash(i * 3.1) - 0.5) * 230), by = -170 + hash(i * 7.7) * 90 + ((t * 30 * hash(i)) % 30); ctx.fillStyle = `rgba(255,236,210,${0.5 * e.sweat})`; ellipse(ctx, bx, by, 3.5, 5); ctx.fill(); } }
    // mourning clay: grey-white clay smeared over the face (Fore mourners)
    if (e.clay) {
        ctx.save(); ctx.globalAlpha = e.clay;
        const r = rngFrom(77); ctx.fillStyle = 'rgba(205,196,176,0.55)';
        for (let i = 0; i < 26; i++) { const bx = X((r() - 0.5) * 300), by = -200 + r() * 330; ellipse(ctx, bx, by, 30 + r() * 40, 20 + r() * 30, r() * 3); ctx.fill(); }
        ctx.strokeStyle = 'rgba(225,215,195,0.6)'; ctx.lineWidth = 14; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(X(sd * 150), -20); ctx.lineTo(X(sd * 70), 40); ctx.stroke(); });
        ctx.restore();
    }
    ctx.restore();
    // rim light along the silhouette on the rim side
    { const rg = ctx.createLinearGradient(X(-lx * 200), 0, X(lx * 60), 0); rg.addColorStop(0, col(rim, 0.75 * rimK)); rg.addColorStop(0.35, col(rim, 0.2 * rimK)); rg.addColorStop(1, col(rim, 0)); ctx.save(); face(); ctx.clip(); face(); ctx.lineWidth = 18; ctx.strokeStyle = rg; ctx.stroke(); ctx.restore(); }
    { const kg = ctx.createLinearGradient(X(lx * 200), 0, X(0), 0); kg.addColorStop(0, col(key, 0.16 * kk)); kg.addColorStop(1, col(key, 0)); ctx.save(); face(); ctx.clip(); face(); ctx.lineWidth = 26; ctx.strokeStyle = kg; ctx.stroke(); ctx.restore(); }
    face(); ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(8,3,2,0.85)'; ctx.stroke();
    // ------------------------------------------------ hair front (hairline with curl texture)
    {
        const hl = () => { ctx.beginPath(); ctx.moveTo(X(-176 * fw, 0.6), -40); ctx.bezierCurveTo(X(-186 * fw, 0.6), -170, X(-120, 0.6), -236, X(0, 0.6), -236);
            ctx.bezierCurveTo(X(120, 0.6), -236, X(186 * fw, 0.6), -170, X(176 * fw, 0.6), -40); ctx.bezierCurveTo(X(170 * fw), -90, X(150), -130, X(110), -150);
            ctx.bezierCurveTo(X(60), -166, X(-60), -166, X(-110), -150); ctx.bezierCurveTo(X(-150), -130, X(-170 * fw), -90, X(-176 * fw, 0.6), -40); ctx.closePath(); };
        hl(); ctx.fillStyle = hairCol; ctx.fill();
        ctx.save(); hairPath(); ctx.clip();
        ctx.save();
        // tight curls: small arcs catching the key light
        const r = rngFrom(13);
        for (let i = 0; i < 1600; i++) {
            const a = Math.PI * (0.9 + r() * 1.2), rr = 40 + Math.sqrt(r()) * 200, px = X(Math.cos(a) * rr * fw, 0.55), py = -100 + Math.sin(a) * rr * 0.98;
            const lit = clamp(0.1 + (px * lx) / 300 + (-py - 120) / 500);
            ctx.strokeStyle = age > 0.55 ? `rgba(225,220,212,${0.18 + lit * 0.3})` : (r() < 0.6 ? `rgba(58,40,32,${0.22 + lit * 0.25})` : col(mix(_fc(key), [255, 255, 255], 0.2), (0.02 + lit * 0.12) * kk));
            ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(px, py, 2.2 + r() * 2.4, r() * 6, r() * 6 + 4); ctx.stroke();
        }
        ctx.restore(); ctx.restore();
        // soft hairline edge
        ctx.strokeStyle = col(hairCol, 0.6); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X(-170 * fw), -80); ctx.bezierCurveTo(X(-150), -130, X(-110), -150, X(0), -162); ctx.bezierCurveTo(X(110), -150, X(150), -130, X(170 * fw), -80); ctx.stroke();
    }
    if (e.headband) {   // bilum strap across the crown / a band of seeds
        ctx.strokeStyle = e.headband; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(X(-180), -120); ctx.bezierCurveTo(X(-120), -196, X(120), -196, X(180), -120); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([9, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
    // ------------------------------------------------ brows
    const bUp = e.browUp || 0, bKn = e.browKnit || 0, bDn = e.browDown || 0;
    [-1, 1].forEach(sd => {
        const iy = -86 - bUp * 26 + bDn * 14 - smile * 4, oy = -92 - bUp * 2 + bDn * 2 + (wide > 0 ? -wide * 10 : 0) - smile * 6;
        const ix = X(sd * (34 - bKn * 10)), ox = X(sd * 126);
        ctx.fillStyle = S.hair; ctx.beginPath();
        ctx.moveTo(ix, iy + 8); ctx.quadraticCurveTo(X(sd * 70), Math.min(iy, oy) - 18 - bUp * 6, ox, oy + 10);
        ctx.quadraticCurveTo(X(sd * 76), Math.min(iy, oy) - 2 - bUp * 6, ix, iy + 22); ctx.closePath(); ctx.fill();
        if (bUp > 0.3 || bKn > 0.3) { ctx.strokeStyle = `rgba(10,4,2,${0.35 * Math.max(bUp, bKn)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(sd * 14), -96 - bUp * 10); ctx.lineTo(X(sd * 20), -60); ctx.stroke(); }
    });
    // ------------------------------------------------ eyes
    const lid = clamp(e.lid ?? 1, 0, 1), sq = clamp((e.squint || 0) + smile * 0.35 - wide * 0.4, -0.5, 0.9);
    [-1, 1].forEach(sd => drawBigEye(ctx, X(sd * 72), -32, sd, S, e, L, t, lid, sq, wide, tear, yaw));
    // ------------------------------------------------ nose (broad, rounded)
    {
        const nx = X(0, 1.25), ny = 62, nW = 50 * S.nose;
        // bridge
        ctx.strokeStyle = 'rgba(12,5,3,0.25)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(X(-lx * 20, 1.1) , -40); ctx.quadraticCurveTo(X(-lx * 28, 1.2), 10, nx - lx * 30, 40); ctx.stroke();
        sheen(ctx, X(lx * 8, 1.15), 6, 14, 44, key, 0.18 * kk);
        // soft shadow under the nose, then the broad tip and wings (no hard outlines)
        glow(ctx, nx - lx * 10, ny + 40, 70, S.dark, 0.45, 'source-over');
        [-1, 1].forEach(sd => { const lit = sd * lx > 0; sheen(ctx, nx + sd * nW * 0.8, ny + 22 - smile * 4, 30, 24, lit ? key : S.dark, lit ? 0.18 * kk : 0.35); });
        sheen(ctx, nx + lx * 4, ny + 10, 34 * S.nose, 26, key, 0.28 * kk);
        ctx.strokeStyle = 'rgba(10,4,2,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        [-1, 1].forEach(sd => { const ax = nx + sd * nW * 0.86, ay = ny + 24 - smile * 4; ctx.beginPath(); ctx.moveTo(ax - sd * 6, ay - 22); ctx.bezierCurveTo(ax + sd * 18, ay - 18, ax + sd * 20, ay + 10, ax - sd * 4, ay + 18); ctx.stroke(); });
        ctx.fillStyle = 'rgba(8,3,2,0.8)'; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(nx + sd * 21, ny + 41 - smile * 3, 12, 5, sd * -0.3, 0, TAU); ctx.fill(); });
        ctx.strokeStyle = 'rgba(10,4,2,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx - 30, ny + 40); ctx.quadraticCurveTo(nx, ny + 54, nx + 30, ny + 40); ctx.stroke();
        ctx.fillStyle = col(mix(_fc(key), [255, 255, 255], 0.5), 0.5 * kk); ellipse(ctx, nx + lx * 10, ny + 4, 7, 5); ctx.fill();
    }
    // ------------------------------------------------ mouth
    drawBigMouth(ctx, X(0, 1.15), 140, S, e, L, smile, open, t);
    // short beard + moustache (men): dense curl stipple along the jaw, leaving the mouth clear
    if (S.beard) {
        const bk = S.beard, mw = 74 + smile * 30 + (e.mWide || 0) * 20, mcy = 146 + open * 26, mry = 22 + open * 46;
        ctx.save(); face(); ctx.clip();
        const bg = ctx.createLinearGradient(0, 70, 0, chinY + 10); bg.addColorStop(0, 'rgba(8,4,3,0)'); bg.addColorStop(0.3, `rgba(8,4,3,${0.6 * bk})`); bg.addColorStop(0.6, `rgba(8,4,3,${0.88 * bk})`); bg.addColorStop(1, `rgba(8,4,3,${0.96 * bk})`);
        ctx.beginPath(); ctx.rect(-300, 60, 600, 400); ctx.ellipse(X(0, 1.15), mcy, mw, mry, 0, 0, TAU); ctx.fillStyle = bg; ctx.fill('evenodd');
        const r = rngFrom(91); ctx.lineWidth = 2;
        for (let i = 0; i < 900; i++) {
            const px = (r() - 0.5) * 380, py = 80 + r() * 260, dx = (px - X(0, 1.15)) / mw, dy = (py - mcy) / mry;
            if (dx * dx + dy * dy < 1.15) continue;
            if (py < 150 && Math.abs(px) > 110) continue;
            const lit = clamp(0.1 + px * lx / 300);
            ctx.strokeStyle = r() < 0.85 ? `rgba(6,3,2,${0.5 * bk})` : col(key, (0.03 + lit * 0.08) * kk);
            ctx.beginPath(); ctx.arc(X(px), py, 2 + r() * 2.5, r() * 6, r() * 6 + 4); ctx.stroke();
        }
        ctx.restore();
    }
    // chin highlight
    glow(ctx, X(lx * 20, 1.1), chinY - 34, 46, S.hi, 0.3 * kk, 'source-over');
    // tears running down (wet streak + drop sliding on the beat-timed loop)
    if (tear > 0) {
        [-1, 1].forEach(sd => {
            const x0 = X(sd * 84), y0 = 4, len = 40 + tear * 100, ph = ((t * 0.9 + (sd > 0 ? 0.5 : 0)) % 1);
            ctx.strokeStyle = `rgba(200,220,245,${0.22 * tear})`; ctx.lineWidth = 10; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sd * 26, y0 + len * 0.35, x0 + sd * 30, y0 + len * 0.7, x0 + sd * 46, y0 + len); ctx.stroke();
            ctx.strokeStyle = `rgba(255,255,255,${0.32 * tear})`; ctx.lineWidth = 2.5; ctx.stroke();
            const dy = y0 + len * ph, dx = x0 + sd * (46 * Math.pow(ph, 1.4));
            ctx.fillStyle = `rgba(230,240,255,${0.7 * tear})`; ellipse(ctx, dx, dy, 6.5, 9); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.95 * tear})`; ellipse(ctx, dx - 2, dy - 3, 3, 4); ctx.fill();
        });
    }
    ctx.restore();
}

function drawBigEye(ctx, x, y, sd, S, e, L, t, lid, sq, wide, tear, yaw) {
    const lx = L.x ?? -0.7, key = L.key || '#ffa050', kk = L.k ?? 1;
    const w = 50 * (S.child ? 1.08 : 1), h0 = 26 * (1 + wide * 0.55) * (S.child ? 1.12 : 1);
    const open = lid * (1 - Math.max(0, sq) * 0.55) + Math.min(0, sq) * -0.3;
    const top = -h0 * open * 1.15, bot = h0 * (0.75 - Math.max(0, sq) * 0.45 + wide * 0.25) * Math.max(0.25, open);
    ctx.save(); ctx.translate(x, y);
    // upper lid fold (skin) + lower lid
    ctx.strokeStyle = 'rgba(10,4,2,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * sd * 0.95, -6); ctx.quadraticCurveTo(0, -h0 * 1.9 - wide * 8, w * sd * 1.05, -10); ctx.stroke();
    if (open < 0.08) {   // shut: thick lash line, wet when crying
        ctx.strokeStyle = '#090504'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-w * sd, 0); ctx.quadraticCurveTo(0, 12, w * sd, -4); ctx.stroke();
        if (tear > 0) { ctx.strokeStyle = `rgba(230,240,255,${0.6 * tear})`; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.restore(); return;
    }
    const alm = () => { ctx.beginPath(); ctx.moveTo(-w * sd, 4); ctx.bezierCurveTo(-w * 0.45 * sd, top, w * 0.5 * sd, top, w * sd, -4); ctx.bezierCurveTo(w * 0.5 * sd, bot, -w * 0.45 * sd, bot, -w * sd, 4); ctx.closePath(); };
    alm(); ctx.fillStyle = e.cry ? '#e2c2b0' : '#ece0cf'; ctx.fill();
    ctx.save(); alm(); ctx.clip();
    // sclera shading + red rims when crying
    { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, w * 1.1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, e.cry ? `rgba(170,40,40,${0.5 * e.cry})` : 'rgba(60,30,20,0.35)'); ctx.fillStyle = g; ctx.fillRect(-w * 1.2, -h0 * 2, w * 2.4, h0 * 4); }
    const ir = 21 * (S.child ? 1.12 : 1), ix = clamp((e.lookX || 0) + yaw * 0.3, -1, 1) * w * 0.45 + fbm(t * 3, sd + 2) * (e.dart || 0) * 14, iy = (e.lookY || 0) * 10;
    const pup = 8.5 * clamp(e.pupil ?? 1, 0.4, 1.6);
    const g = ctx.createRadialGradient(ix, iy, 2, ix, iy, ir); g.addColorStop(0, '#5a3220'); g.addColorStop(0.6, S.iris); g.addColorStop(1, '#0a0503');
    ctx.fillStyle = g; ellipse(ctx, ix, iy, ir, ir); ctx.fill();
    ctx.fillStyle = '#030101'; ellipse(ctx, ix, iy, pup, pup); ctx.fill();
    ctx.fillStyle = col(mix(_fc(key), [255, 255, 255], 0.55), 0.95); ellipse(ctx, ix + lx * 7 - 2, iy - 8, 6.5, 6); ctx.fill();   // key catchlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, ix - lx * 8, iy + 7, 2.6, 2.6); ctx.fill();
    // upper lid shadow on the eyeball
    ctx.fillStyle = 'rgba(30,12,6,0.45)'; ctx.fillRect(-w * 1.2, top - 30, w * 2.4, 30 + 10);
    // wet lower rim (tears pooling)
    if (tear > 0) { ctx.fillStyle = `rgba(220,235,255,${0.45 * tear})`; ctx.beginPath(); ctx.moveTo(-w * sd, 4); ctx.bezierCurveTo(-w * 0.45 * sd, bot - 4, w * 0.5 * sd, bot - 4, w * sd, -4); ctx.bezierCurveTo(w * 0.5 * sd, bot + 2, -w * 0.45 * sd, bot + 2, -w * sd, 4); ctx.fill(); }
    ctx.restore();
    // lash line, lashes
    ctx.strokeStyle = '#080403'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-w * sd - sd * 3, 5); ctx.bezierCurveTo(-w * 0.45 * sd, top, w * 0.5 * sd, top, w * sd + sd * 6, -6); ctx.stroke();
    ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const u = 0.45 + i * 0.13, lxp = lerp(-w, w, u) * sd, lyp = lerp(top, -4, Math.pow(Math.abs(u - 0.35) / 0.65, 2)) - 1; ctx.beginPath(); ctx.moveTo(lxp, lyp); ctx.lineTo(lxp + sd * 7, lyp - 6); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(10,4,2,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * sd * 0.8, bot * 0.5 + 6); ctx.bezierCurveTo(-w * 0.3 * sd, bot + 4, w * 0.4 * sd, bot + 4, w * sd * 0.9, 0); ctx.stroke();
    // lower-lid highlight (wet)
    ctx.strokeStyle = tear > 0 ? `rgba(240,248,255,${0.15 + 0.3 * tear})` : col(key, 0.18 * kk); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * sd * 0.6, bot + 8); ctx.quadraticCurveTo(0, bot + 12, w * sd * 0.6, bot + 4); ctx.stroke();
    // smile cheek push (under-eye crease)
    if (sq > 0.2) { ctx.strokeStyle = `rgba(10,4,2,${0.4 * sq})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * sd * 0.7, bot + 22); ctx.quadraticCurveTo(0, bot + 34, w * sd * 0.9, bot + 14); ctx.stroke(); }
    ctx.restore();
}

function drawBigMouth(ctx, x, y, S, e, L, smile, open, t) {
    const lx = L.x ?? -0.7, key = L.key || '#ffa050', kk = L.k ?? 1;
    const w = (62 + smile * 30 + (e.mWide || 0) * 20) * (S.child ? 0.9 : 1), cy = -smile * 26 + (e.frown || 0) * 18;   // corners
    const oh = open * 92, lip = 15 * S.lipK;
    // corner twitch (the laugh that is not a laugh)
    const tw = (e.twitch || 0) * fbm(t * 14, 5) * 8;
    ctx.save(); ctx.translate(x, y);
    if (open > 0.05) {
        const outer = () => { ctx.beginPath(); ctx.moveTo(-w, cy + tw); ctx.bezierCurveTo(-w * 0.6, -lip * 1.6 - oh * 0.05, -w * 0.2, -lip * 1.9, 0, -lip * 1.4); ctx.bezierCurveTo(w * 0.2, -lip * 1.9, w * 0.6, -lip * 1.6 - oh * 0.05, w, cy - tw);
            ctx.bezierCurveTo(w * 0.7, oh * 0.9 + lip, w * 0.3, oh * 1.15 + lip * 1.8, 0, oh * 1.15 + lip * 1.8); ctx.bezierCurveTo(-w * 0.3, oh * 1.15 + lip * 1.8, -w * 0.7, oh * 0.9 + lip, -w, cy + tw); ctx.closePath(); };
        const inner = () => { ctx.beginPath(); ctx.moveTo(-w * 0.9, cy * 0.9 + 2 + tw); ctx.bezierCurveTo(-w * 0.5, -lip * 0.2, w * 0.5, -lip * 0.2, w * 0.9, cy * 0.9 + 2 - tw);
            ctx.bezierCurveTo(w * 0.6, oh * 0.85, w * 0.25, oh * 1.05, 0, oh * 1.05); ctx.bezierCurveTo(-w * 0.25, oh * 1.05, -w * 0.6, oh * 0.85, -w * 0.9, cy * 0.9 + 2 + tw); ctx.closePath(); };
        outer(); ctx.fillStyle = S.lip; ctx.fill();
        inner(); ctx.fillStyle = '#1a0606'; ctx.fill();
        ctx.save(); inner(); ctx.clip();
        // throat dark, tongue, upper teeth band, a hint of lower teeth
        ctx.fillStyle = '#4a1414'; ellipse(ctx, 0, oh * 1.0 + 10, w * 0.55, oh * 0.32 + 8); ctx.fill();
        ctx.fillStyle = '#7a3030'; ellipse(ctx, 0, oh * 1.0 + 16, w * 0.42, oh * 0.22 + 6); ctx.fill();
        const tg = ctx.createLinearGradient(0, -10, 0, 30); tg.addColorStop(0, '#d8cbb6'); tg.addColorStop(0.5, '#e6dac6'); tg.addColorStop(1, '#a8957e');
        ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(-w * 0.85, cy * 0.9 - 6); ctx.bezierCurveTo(-w * 0.5, -lip * 0.3 - 6, w * 0.5, -lip * 0.3 - 6, w * 0.85, cy * 0.9 - 6);
        ctx.lineTo(w * 0.8, cy * 0.85 + 22); ctx.bezierCurveTo(w * 0.4, 18 + Math.min(oh, 30) * 0.1, -w * 0.4, 18 + Math.min(oh, 30) * 0.1, -w * 0.8, cy * 0.85 + 22); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(90,70,60,0.22)'; ctx.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { const tx = i * w * 0.18; ctx.beginPath(); ctx.moveTo(tx, -4); ctx.lineTo(tx * 1.02, 22 - Math.abs(i) * 2); ctx.stroke(); }
        if (oh > 40) { ctx.fillStyle = '#d8ccb8'; ctx.beginPath(); ctx.moveTo(-w * 0.45, oh * 1.05 + 4); ctx.bezierCurveTo(-w * 0.2, oh * 0.92, w * 0.2, oh * 0.92, w * 0.45, oh * 1.05 + 4); ctx.lineTo(w * 0.45, oh * 1.2); ctx.lineTo(-w * 0.45, oh * 1.2); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        // lip shading + sheen
        ctx.save(); outer(); ctx.clip();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w - 10, -lip * 2, w * 2 + 20, lip * 1.4);
        ctx.restore();
        ctx.strokeStyle = col(S.lipHi, 0.7 * kk); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.3, oh * 1.15 + lip * 1.2); ctx.quadraticCurveTo(lx * 10, oh * 1.15 + lip * 1.6, w * 0.35, oh * 1.15 + lip * 1.1); ctx.stroke();
        outer(); ctx.strokeStyle = 'rgba(8,3,2,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    } else {
        const up = () => { ctx.beginPath(); ctx.moveTo(-w, cy + tw); ctx.bezierCurveTo(-w * 0.55, -lip * 1.3, -w * 0.2, -lip * 1.7, 0, -lip * 1.1); ctx.bezierCurveTo(w * 0.2, -lip * 1.7, w * 0.55, -lip * 1.3, w, cy - tw); ctx.quadraticCurveTo(0, 6 - smile * 8, -w, cy + tw); ctx.closePath(); };
        const lo = () => { ctx.beginPath(); ctx.moveTo(-w, cy + tw); ctx.quadraticCurveTo(0, 6 - smile * 8, w, cy - tw); ctx.bezierCurveTo(w * 0.6, lip * 2.2, -w * 0.6, lip * 2.2, -w, cy + tw); ctx.closePath(); };
        up(); ctx.fillStyle = S.lip; ctx.fill(); lo(); ctx.fillStyle = skinMix(S.lip, S.lipHi, 0.25); ctx.fill();
        ctx.strokeStyle = 'rgba(8,3,2,0.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w, cy + tw); ctx.quadraticCurveTo(0, 6 - smile * 8, w, cy - tw); ctx.stroke();
        ctx.strokeStyle = col(S.lipHi, 0.75 * kk); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.35, lip * 1.2); ctx.quadraticCurveTo(lx * 10, lip * 1.6, w * 0.35, lip * 1.1); ctx.stroke();
    }
    ctx.restore();
}

// large painted hand for the close-ups (palm-down by default). curl 0..1, palm lighter, nails pale
function bigHand(ctx, x, y, s, rot, o = {}, L = {}, t = 0) {
    const S = SK[o.who || 'yagi'], lx = L.x ?? -0.7, key = L.key || '#ffa050', kk = L.k ?? 1, curl = o.curl ?? 0.25, side = o.side || 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * side);
    const skin = S.skin, lit = skinMix(skin, key, 0.45 * kk), dk = skinMix(S.dark, '#000000', 0.15), OL = 'rgba(8,3,2,0.8)';
    const grad = (y0, y1) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, lit); g.addColorStop(0.45, skin); g.addColorStop(1, dk); return g; };
    ctx.fillStyle = grad(-70, 70); ctx.beginPath(); ctx.moveTo(-460, -74); ctx.bezierCurveTo(-300, -70, -120, -56, 0, -48); ctx.lineTo(0, 50); ctx.bezierCurveTo(-120, 58, -300, 74, -460, 84); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.stroke();
    sheen(ctx, -200, -40, 160, 16, key, 0.25 * kk);
    const palm = () => { ctx.beginPath(); ctx.moveTo(-6, -50); ctx.bezierCurveTo(50, -66, 120, -72, 158, -62); ctx.bezierCurveTo(176, -30, 178, 30, 162, 62); ctx.bezierCurveTo(110, 74, 40, 70, -6, 52); ctx.closePath(); };
    palm(); ctx.fillStyle = grad(-70, 70); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = col(lit, 0.6); ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(20, -26 + i * 18); ctx.lineTo(140, -48 + i * 33); ctx.stroke(); }
    { const c = clamp(curl * 0.8); let px = 36, py = 46, a = 0.9 - c * 0.7; const pts = [[px, py]]; [62, 52].forEach(l => { px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); a -= 0.45 + c * 0.4; });
        ctx.lineCap = 'round'; ctx.strokeStyle = OL; ctx.lineWidth = 42; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
        ctx.strokeStyle = skin; ctx.lineWidth = 36; ctx.stroke(); ctx.strokeStyle = col(lit, 0.8); ctx.lineWidth = 12; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1] - 8) : ctx.moveTo(q[0], q[1] - 8)); ctx.stroke(); }
    const F = [[154, -46, 150], [166, -14, 168], [166, 18, 158], [154, 46, 124]];
    F.forEach(([bx, by, len], i) => {
        const c = clamp(curl + (o.tremor || 0) * 0.16 * fbm(t * 15 + i * 3, i));
        let px = bx, py = by, a = (i - 1.5) * 0.07 * (o.spread || 1) + (o.tremor || 0) * 0.04 * fbm(t * 13 + i, i + 4);
        const pts = [[px, py]]; [0.44, 0.32, 0.24].forEach(f => { a += c * 1.0; px += Math.cos(a) * len * f; py += Math.sin(a) * len * f; pts.push([px, py]); });
        const wF = 34 - i * 2.5;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = OL; ctx.lineWidth = wF + 5; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
        ctx.strokeStyle = skin; ctx.lineWidth = wF; ctx.stroke();
        ctx.strokeStyle = col(lit, 0.85); ctx.lineWidth = wF * 0.4; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1] - wF * 0.2) : ctx.moveTo(q[0], q[1] - wF * 0.2)); ctx.stroke();
        const q = pts[3], q2 = pts[2], na = Math.atan2(q[1] - q2[1], q[0] - q2[0]);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(na); ctx.fillStyle = '#a88a76'; ellipse(ctx, -7, -wF * 0.12, 10, wF * 0.26); ctx.fill(); ctx.restore();
        ctx.strokeStyle = 'rgba(10,4,2,0.35)'; ctx.lineWidth = 2.5; [1, 2].forEach(j => { const pa = Math.atan2(pts[j + 1][1] - pts[j - 1][1], pts[j + 1][0] - pts[j - 1][0]); ctx.save(); ctx.translate(pts[j][0], pts[j][1]); ctx.rotate(pa); ctx.beginPath(); ctx.moveTo(-3, -wF * 0.35); ctx.quadraticCurveTo(2, 0, -3, wF * 0.35); ctx.stroke(); ctx.restore(); });
    });
    ctx.restore();
}

// ---------------------------------------------------------------------------- full-body cast (rig) for wides & mid-shots
const FFACE = (o) => Object.assign({ w: 1.04, jaw: 0.5, chin: 0.95, cheek: 1.1, eye: 1.08, eyeSp: 1.04, tilt: 0, lid: 0.1, brow: 1.1, arch: 0.8, nose: 1.0, noseW: 1.55, hook: 0, mouthW: 1.08, lip: 1.35, age: 0.1, freckle: 0, skin: '#5a3826', iris: '#2b170d', dark: true, lipCol: '#3e201b' }, o);
const FC = {
    yagi: { name: 'Yagi', costume: 'fore', male: false, h: 0.94, hair: 'curly', hairCol: '#0b0807', cloth: '#7a4a2c', skirt: '#9a7a42', beads: '#efe5cf', bilum: '#a8542a', face: FFACE({ w: 1.0, jaw: 0.3, eye: 1.16, skin: '#563626' }) },
    husband: { name: 'Aiyu', costume: 'fore', male: true, h: 1.02, hair: 'curly', hairCol: '#0a0706', cloth: '#523222', skirt: '#7a6236', beads: '#e9dfc6', face: FFACE({ w: 1.08, jaw: 0.8, brow: 1.5, skin: '#523222', beard: 'short', beardCol: '#0c0806', age: 0.25 }) },
    girl: { name: 'Nema', costume: 'fore', male: false, h: 0.72, hair: 'curly', hairCol: '#0d0908', cloth: '#8a5a34', skirt: '#a8884a', beads: '#d8b24a', face: FFACE({ w: 1.1, jaw: 0, eye: 1.3, chin: 0.85, skin: '#5e3c2a', age: 0 }) },
    elder: { name: 'Elder', costume: 'fore', male: false, h: 0.9, hair: 'curly', hairCol: '#5a5652', cloth: '#5a3a26', skirt: '#8a7040', beads: '#cfc2a2', face: FFACE({ age: 0.9, eye: 0.95, lid: 0.5, skin: '#4e3020' }) },
};
function foreVillager(seed) {
    const r = rngFrom(seed * 7919 + 101); r(); r();
    const male = r() < 0.5, pick = a => a[Math.floor(r() * a.length)];
    const age = r() < 0.25 ? 0.6 + r() * 0.4 : r() * 0.4;
    const skin = pick(['#563626', '#4e3020', '#5e3c2a', '#4a2e1e', '#603e2a']);
    return { name: 'f' + seed, costume: 'fore', male, h: (male ? 0.98 : 0.9) + r() * 0.1, hair: 'curly', hairCol: age > 0.65 ? '#5a5652' : '#0b0807',
        cloth: male ? skin : pick(['#7a4a2c', '#6a4430', '#8a5a34', '#5a3a26', '#7a3a2a']), skirt: pick(['#9a7a42', '#8a6a3a', '#a8884a', '#7a6236']),
        beads: r() < 0.6 ? pick(['#efe5cf', '#d8b24a', '#c84a2a']) : null, bilum: !male && r() < 0.5 ? pick(['#a8542a', '#c8a050', '#6a3a8a', '#3a6a5a']) : null,
        face: FFACE({ w: 0.95 + r() * 0.18, jaw: male ? 0.5 + r() * 0.5 : r() * 0.4, eye: 0.95 + r() * 0.25, brow: male ? 1.3 + r() * 0.4 : 0.9 + r() * 0.3, nose: 0.9 + r() * 0.2, age, skin,
            beard: male && r() < 0.6 ? (r() < 0.5 ? 'short' : 'moustache') : null, beardCol: '#0c0806' }) };
}
const FCROWD = {}; function foreCrowd(n, seed0 = 1) { const k = n + ':' + seed0; return FCROWD[k] || (FCROWD[k] = Array.from({ length: n }, (_, i) => foreVillager(seed0 + i * 37))); }
const FIRE_L = { x: -0.7, warm: '#ffa050', rim: '#ffb066', k: 1.1, cool: '#140806' };
const FIRE_R = { x: 0.7, warm: '#ffa050', rim: '#ffb066', k: 1.1, cool: '#140806' };
const DUSK_L = { x: 0.6, warm: '#ffb070', rim: '#ffc890', k: 0.9, cool: '#0a1014' };
const PP = {}; function per(seed, o) { return PP[seed] || (PP[seed] = persona(seed, o)); }

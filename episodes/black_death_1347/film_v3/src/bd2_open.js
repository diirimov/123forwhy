// ============================================================================
// THE BLACK DEATH · V2 opening (0 – 7.164 s). Narration: "In 1347, a ship brought death to Europe."
// (voice 0.06 – 3.16 s: "In 1347" 0.06–1.40, "a ship" 1.61–1.95, "brought" 2.03–2.25, "death" 2.25–2.48 = beat 2.239,
//  "to Europe" 2.52–3.10).
//  O1 0 – 3.582  one continuous move. Frame 0: extreme close-up of the sick sailor in the dark. A lantern swings
//                past out of frame and its light sweeps across his face on the hook; fever sweat, frightened darting
//                eyes, shallow quick breaths, a shiver. On "a ship" (bar 2) the camera pulls back fast and reveals
//                him slumped against the mast on the deck of the cog, a crewmate at the rail, Messina's torches
//                across the black water. On "death" he doubles over in a cough and the crewmate backs away.
//  O2 3.582 – 5.373  TITLE. Water level: the cog slides out of the fog, lantern swinging at the stern, the sail's
//                red cross catching the torchlight; waves slap the lens; THE BLACK DEATH / 1347–1351.
//  O3 5.373 – 7.164  THE QUAY. Torch-bearers and dock workers stop; two sailors half carry the sick man down the
//                gangplank; a woman pulls her child back; rats pour down the mooring rope.
// ============================================================================
'use strict';
const SAILOR = BD_PERS.sailor;
const BEATS2 = (BM.beats || []).map(b => b.t ?? b);
// ---------------------------------------------------------------- O1 · ECU -> reveal (0 – 3.582)
function SAILOR_ST(t) { const d = t - 0.1; return d < 0 ? 0 : (1 - Math.exp(-d / 0.045)) * Math.exp(-d / 0.55); }
function SAILOR_LURCH(t) { const d = t - 0.62; return d < 0 ? 0 : Math.sin(clamp(d / 0.9) * Math.PI) * Math.exp(-d / 1.2); }
function sailorEx(t) {
    // fear + fever. Breath: shallow and quick (about 2.2 per second), the mouth parted; the eyes dart on the beats
    // of bar 1 and then lift to the light; one heavy blink; a shiver runs through on the hook's held note.
    const br = 0.5 + 0.5 * Math.sin(TAU * 2.2 * t);
    const ex = Object.assign({}, TT_EX.fear); ex.press = 0; ex.frown = 0.55; ex.smile = 0; ex.risus = 0;
    const cough = t >= 2.239 ? Math.exp(-(t - 2.239) / 0.32) * (1 - Math.exp(-(t - 2.239) / 0.04)) : 0;
    const cough2 = t >= 2.687 ? Math.exp(-(t - 2.687) / 0.28) * (1 - Math.exp(-(t - 2.687) / 0.04)) : 0;
    const ck = Math.max(cough, 0.8 * cough2);
    ex.sweat = 1; ex.pallor = 0.38; ex.flush = 0.25; ex.tear = 0.25;
    ex.browUp = clamp((ex.browUp || 0) + 0.55 - 0.4 * ck); ex.browIn = clamp((ex.browIn || 0) + 0.55 + 0.3 * ck); ex.wide = clamp(0.35 + 0.25 * (t < 1.8 ? 1 : 0) - 0.5 * ck);
    ex.jaw = clamp(0.16 + 0.1 * br + 0.5 * ck); ex.teethOnly = 0; ex.breath = 0.35 * br; ex.shoulders = 0.12 * br + 0.5 * ck; ex.flare = 0.3 * br;
    const look = [[0, -0.32, 0.06], [0.448, 0.28, 0.02], [0.896, -0.12, -0.04], [1.343, 0.34, -0.1], [1.791, 0.05, -0.14], [2.239, 0.0, 0.2], [2.9, -0.2, -0.05]];
    let lk = look[0]; for (const L_ of look) if (t >= L_[0] - 0.03) lk = L_;
    ex.lookX = lk[1]; ex.lookY = lk[2];
    ex.blink = t > 1.05 && t < 1.2 ? Math.sin((t - 1.05) / 0.15 * Math.PI) : 0;
    ex.openL = (0.78 - 0.04 * br) * (1 - 0.85 * ck); ex.openR = 1 - 0.85 * ck; ex.squint = 0.2 + 0.6 * ck;
    ex.browAsym = 0.45 - 0.3 * ck; ex.asym = 0.35 + 0.2 * ck;   // one lid heavier, one brow higher, the mouth pulled lower on one side
    ex.spasm = 0.06 + 0.25 * smooth(span(t, 0.9, 1.3)) * (1 - smooth(span(t, 1.6, 1.9))) + 0.3 * ck;
    ex.pitch = 0.25 * ck - 0.04; ex.roll = 0.04 * Math.sin(t * 1.1) + 0.05 * ck; ex.yaw = -0.12 + 0.05 * Math.sin(t * 0.8) - 0.1 * ck;
    // V3: the startle in the first half second - a sharp gasp (0.10 s), the eyes snap wide and dart, the brows shoot up,
    // then the face locks in tension: lips pressed and trembling, a swallow, the lurch of the loss of balance at 0.6 s
    const st = SAILOR_ST(t);
    ex.wide = clamp(ex.wide + 0.75 * st); ex.browUp = clamp(ex.browUp + 0.45 * st); ex.browIn = clamp(ex.browIn + 0.2 * st);
    ex.jaw = clamp(ex.jaw + 0.35 * st * (t < 0.35 ? 1 : 0.3)); ex.breath += 0.8 * st; ex.shoulders += 0.45 * st; ex.flare += 0.6 * st;
    ex.openL = clamp(ex.openL + 0.3 * st); ex.openR = clamp(ex.openR + 0.2 * st);
    if (t < 0.12) { ex.lookX = -0.05; ex.lookY = 0.0; } else if (t < 0.448) { ex.lookX = 0.55; ex.lookY = 0.12; }   // the dart toward the crewmate
    const tens = smooth(span(t, 0.35, 0.6)) * (1 - smooth(span(t, 1.9, 2.1)));
    ex.press = clamp(ex.press + 0.35 * tens); ex.lip = (ex.lip || 0) + 0.25 * tens; ex.jaw = clamp(ex.jaw - 0.08 * tens + 0.025 * Math.sin(t * 41) * (0.4 + tens));
    ex.asym = clamp(ex.asym + 0.15 * tens + 0.05 * Math.sin(t * 29));
    ex.roll += 0.09 * SAILOR_LURCH(t); ex.yaw += 0.08 * st;
    return ex;
}
shot(0, BAR_T(2), (ctx, lt, t) => {
    // camera: ECU on the face (z 2.25 -> 2.36), then the pull-back on "a ship" (1.70 -> 2.45), then a slow drift
    const fx = 410, fy = 1060, zE = 2.5 + 0.12 * clamp(t / 1.7), u = easeOut(clamp((t - 1.70) / 0.78), 3);
    const z = lerp(zE, 1.0, u) - 0.04 * clamp((t - 2.5) / 1.1);
    const cx = (fx - W / 2) - (820 - H / 2 + 0) * 0, camX = lerp(fx - W / 2 - (W / 2 - W / 2), -10, u), sy0 = 830;
    // for the ECU the face sits at screen (540, 820): cam.x = fx - 540 - 0 ... derived from layer(): sx = W/2 + z (x - W/2 - cam.x)
    const camEx = fx - W / 2 - (540 - W / 2) / zE, camEy = fy - H / 2 - (sy0 - H / 2) / zE;
    const roll = 0.018 * Math.sin(t * 1.15) + 0.008 * Math.sin(t * 0.47 + 1);
    const cam = { x: lerp(camEx, 20, u), y: lerp(camEy, 40, u), z, r: roll };
    // the lantern: hangs from the yard above the rail, swings through the key light (one swing per bar)
    const sw = bd2Swing(t, 0.62, BAR_T(1), -0.9), piv = [620, 380];
    const lan = [piv[0] + Math.sin(sw) * 330, piv[1] + Math.cos(sw) * 330];
    const lanS = bd2Scr(cam, 1, lan[0], lan[1]), faceS = bd2Scr(cam, 1, fx, fy);
    const Lt = Object.assign({}, BD2_LT.lantern, { x: clamp((lan[0] - fx) / 380, -0.9, 0.9), k: 1.05 * bd2Flick(t, 3, 0.7) });
    // far: Messina across the water, the moon, torches (deep blur at the ECU, softer at the wide)
    bd2Dof(ctx, 'o1far', 7, 3, u, c => layer(c, cam, 0.35, () => { bd2NightSea(c, t, 980, 2600, { moonX: 860 }); bd2NightTown(c, t, 990, { moonX: 860, moonY: 300 }); fogLayer(c, t, 1000, 380, 'rgb(120,130,160)', 0.22, 14, 3, 1.3); }));
    // the deck, the bulwark, the mast (blurred at the ECU: the focus is on his eyes)
    bd2Dof(ctx, 'o1deck', 5, 1, u, c => layer(c, cam, 1, () => bd2Deck(c, t, { railY: 1110, mastX: 300, mastW: 130 })));
    // the crewmate at the rail (right): hauling the line, then, on "death", he backs off and covers his mouth
    const recoil = smooth(span(t, 2.27, 2.75));
    bd2Dof(ctx, 'o1crew', 4, 1.4, u, c => layer(c, cam, 1.0, () => {
        const P = bdTownsperson(2101, { sex: 'm', adult: true }), haul = pls(KICKS, t, 0.22);
        const pose = ttIdlePose(t, { dir: -1, turn: lerp(0.15, -0.35, recoil), seed: 4, ex: ttMix(TT_EX.work || {}, TT_EX.fear || {}, recoil),
            handN: [lerp(170, 60, recoil), lerp(20 + 30 * haul, -140, recoil)], handF: [lerp(140, 40, recoil), lerp(60 + 30 * haul, 120, recoil)],
            over: { lean: lerp(0.08 + 0.05 * haul, -0.24, recoil) } });
         ttFigure(c, 790 + 110 * recoil, 1700 - 10 * recoil, 0.86, P, pose, Lt, t);
        bd2Shroud(c, 560, 1880, 1.0, t); bdRat(c, 1010 - 500 * smooth(span(t, 2.6, 3.5)), 1086, 0.5, t, { dir: -1, seed: 3 });
    }));
    // light pass 1 (the environment): night ambient, the lantern pool, the town glow, a cool moon fill
    const zz = bd2Zoom(cam, 1), lk = bd2Flick(t, 5, 0.8);
    bd2Light(ctx, '#283148', [
        { x: lanS[0], y: lanS[1], r: 700 * zz, c: '#ffc080', k: 1.2 * lk },
        { x: faceS[0] - 260 * zz, y: faceS[1] - 400 * zz, r: 700 * zz, c: '#3e4e78', k: 0.45 },
        { x: W * 0.75, y: bd2Scr(cam, 0.35, 0, 990)[1], r: 700, c: '#ff8a40', k: 0.35 }], { bloom: false });
    // the lantern itself (visible once the camera pulls back)
    layer(ctx, cam, 1, () => bd2HangLantern(ctx, piv[0], piv[1], 330, sw, 1.0, t, 1));
    // the sailor: bust against the mast; his near hand comes up to his mouth on the cough
    layer(ctx, cam, 1, () => {
        const ex = sailorEx(t), sh = ttJit(t, 0.12 + 0.3 * smooth(span(t, 0.9, 1.3)) * (1 - smooth(span(t, 1.6, 1.9))), 9);
        const lur = SAILOR_LURCH(t), st = SAILOR_ST(t), bx = fx + sh.x * 0.6 + 34 * lur - 10 * st, by = fy + sh.y * 0.6 + 4 * Math.sin(TAU * 2.2 * t) - 22 * st + 14 * lur; bd2SailorBust(ctx, bx, by, 0.95, Object.assign({}, TT_EX0, ex), Lt, t); ttFace(ctx, bx, by, 0.95, SAILOR, ex, Lt, t, { bust: false });
        // the hand: rests on his chest, rises to cover the cough (fingers together, the back of the hand to us)
        // the hand: a small anticipation dip, an ease-out rise that slightly overshoots, then it rides the coughs
        // (each cough jolts the fist toward the mouth) and finally sinks to clutch the shirt over the chest
        // V3 hand: at 0.25 s it flies up to the side of his neck (the swelling) with urgency - anticipation dip, fast
        // ease-out with overshoot - and clutches it, trembling; on 1.98 it leaves the neck for the mouth and rides the
        // two coughs; then it sinks to clutch the shirt over the chest.
        const up1 = clamp((t - 0.25) / 0.3), a1 = up1 <= 0 ? 0 : (up1 < 1 ? 1 - Math.pow(1 - up1, 3) * (1 + 1.4 * up1) : 1);
        const toM = clamp((t - 1.98) / 0.3), a2 = toM <= 0 ? 0 : (toM < 1 ? 1 - Math.pow(1 - toM, 3) * (1 + 1.2 * toM) : 1);
        const jolt = (t >= 2.239 ? Math.exp(-(t - 2.239) / 0.12) * Math.sin(clamp((t - 2.239) / 0.24) * Math.PI) : 0) + 0.8 * (t >= 2.687 ? Math.exp(-(t - 2.687) / 0.12) * Math.sin(clamp((t - 2.687) / 0.24) * Math.PI) : 0);
        const dn = smooth(span(t, 2.95, 3.45)), trem = (1 - a2) * a1 * 5;
        const neck = [bx + 150, by + 205], mouth = [bx + 95, by + 205], chest = [bx + 160, by + 440], rest = [bx + 300, by + 820];
        let hx = lerp(rest[0], neck[0], a1), hy = lerp(rest[1], neck[1], a1); hx = lerp(hx, mouth[0], a2) - 10 * jolt + trem * Math.sin(t * 47); hy = lerp(hy, mouth[1], a2) - 14 * jolt + trem * Math.cos(t * 53);
        hx = lerp(hx, chest[0], dn); hy = lerp(hy, chest[1], dn) + 6 * Math.sin(TAU * 2.2 * t) * dn;
        const rot = lerp(lerp(lerp(0.5, -0.35, a1), -0.6, a2) - 0.08 * jolt, 0.2, dn), cu = lerp(lerp(lerp(0.4, 0.75, a1), 0.95, a2), 0.85, dn);
        if (a1 > 0.01 || dn > 0) armHand(ctx, hx, hy, 1.15, rot, 1, SAILOR.skin, Lt, { curl: cu, spread: 0.0, armLen: 330 }, '#3e3226', null);
        // sweat: beads that gather at the temple and the brow and run down the cheek, each leaving a wet trail
        for (const [x0, y0, t0, dur, sd] of [[95, -150, 0.05, 1.5, 1], [-120, -110, 0.55, 1.7, 2], [60, -60, 1.15, 1.4, 3], [-60, -170, 1.6, 1.8, 4]]) {
            const q = clamp((t - t0) / dur); if (q <= 0 || q >= 1) continue; const e2 = q * q * (1.2 - 0.2 * q), dx = Math.sin(q * 3 + sd) * 8, yy = y0 + e2 * 300, xx = x0 + dx + (x0 > 0 ? 10 : -10) * q;
            const X = bx + xx * 0.95, Y = by + yy * 0.95, Yt = by + y0 * 0.95;
            ctx.save(); ctx.strokeStyle = 'rgba(255,236,210,0.22)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + x0 * 0.95, Yt); ctx.quadraticCurveTo(lerp(bx + x0 * 0.95, X, 0.5) + 4, lerp(Yt, Y, 0.5), X, Y - 6); ctx.stroke();
            ctx.fillStyle = 'rgba(255,240,220,0.75)'; ellipse(ctx, X, Y, 5, 7.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, X - 1.6, Y - 2.6, 1.6, 2.2); ctx.fill(); ctx.restore(); }
        // fever sheen on the brow, caught by the lantern
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, fx + 70 * Lt.x, fy - 150, 4, 120, [[0, 'rgba(255,220,180,0.20)'], [1, 'rgba(255,220,180,0)']]); ctx.fillRect(fx - 200, fy - 300, 400, 300); ctx.restore();
    });
    // light pass 2 (the people): lighter ambient so faces keep their colour; the lantern is the key and sweeps
    bd2Light(ctx, '#7a84a6', [
        { x: lanS[0], y: lanS[1], r: 620 * zz, c: '#ffd0a0', k: 0.9 * lk, bloom: 120 * zz },
        { x: faceS[0] - 300 * zz, y: faceS[1] - 300 * zz, r: 600 * zz, c: '#5a6a98', k: 0.25 }]);
    // the warm key on the lit side of his face (strongest when the lantern swings close)
    { const d = Math.hypot(lanS[0] - faceS[0], lanS[1] - faceS[1]) / (zz * 600), kk = clamp(1.15 - d) * lk;
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, lerp(faceS[0], lanS[0], 0.35), lerp(faceS[1], lanS[1], 0.25), 10, 520 * zz, [[0, `rgba(255,190,120,${0.75 * kk})`], [1, 'rgba(255,190,120,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // fog over the water, a wisp crossing in front of the face, damp specks in the lantern light
    bd2Fog(ctx, t * 1.4, 1500, 700, 'rgb(90,100,130)', 0.10, 22, 7, 1.6);
    bd2Specks(ctx, t, 60, '#ffd8a8', 0.35, 11, 18, 2.6);
    // a rope in the foreground, out of focus, swaying across the lower frame at the wide
    if (u > 0.05) soft(ctx, 'o1rope', 8, c => { c.strokeStyle = 'rgba(30,22,14,0.95)'; c.lineWidth = 34; c.beginPath(); c.moveTo(1180, -100); c.quadraticCurveTo(900 + 40 * Math.sin(t * 1.3), 900, 760 + 30 * Math.sin(t * 1.1), 2100); c.stroke(); }, u);
}, { post: { grade: 'rgba(20,50,80,0.30)', vig: 1.0 }, name: 'O1 ECU sailor -> deck reveal' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(2));

// ---------------------------------------------------------------- the sick sailor's clothes (close-up bust)
// a coarse linen shirt open at the throat (laces hanging), a heavy wool cloak with the hood thrown back bunched round
// his neck, damp and dark. Drawn in the head's local space (eye line y=0, chin ~200), behind the head.
function bd2SailorBust(ctx, x, y, s, e, Lt, t) {
    const P = SAILOR, S = P.skin, nk = 68 * P.neck, top = 300 - e.shoulders * 34 - e.breath * 16, lx = Lt.x ?? 0.5, sg = lx >= 0 ? 1 : -1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.roll || 0); ctx.scale(s, s); ctx.translate(0, -(e.pitch || 0) * 6);
    // neck (shadowed under the jaw, sweat beads)
    ctx.fillStyle = lg(ctx, -nk, 0, nk, 0, [[0, shade(S.base, sg > 0 ? 0.55 : 0.2)], [0.5 + lx * 0.25, S.base], [1, shade(S.base, sg > 0 ? 0.2 : 0.55)]]);
    ctx.beginPath(); ctx.moveTo(-nk, 110); ctx.lineTo(-nk - 14, top + 30); ctx.lineTo(nk + 14, top + 30); ctx.lineTo(nk, 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, 0, 190, 4, 120, [[0, col(S.dark, 0.7)], [1, col(S.dark, 0)]]); ellipse(ctx, 0, 200 + 40 * (e.jaw || 0), 100, 70); ctx.fill();
    const r = rngFrom(17); for (let k = 0; k < 10; k++) { ctx.fillStyle = 'rgba(255,240,220,0.45)'; ellipse(ctx, (r() - 0.5) * nk * 1.7, 170 + r() * 150, 2.4, 3.8); ctx.fill(); }
    // chest skin in the open neck
    ctx.fillStyle = lg(ctx, 0, top, 0, top + 300, [[0, S.base], [1, shade(S.base, 0.6)]]); ctx.beginPath(); ctx.moveTo(-nk - 40, top); ctx.quadraticCurveTo(-30, top + 160, 0, top + 300); ctx.quadraticCurveTo(30, top + 160, nk + 40, top); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, top + 60); ctx.quadraticCurveTo(0, top + 80, 30, top + 60); ctx.stroke();
    // the shirt: off-white, grimy, two lapels of the slit falling open, laces
    const lin = '#8a8272';
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 40, 0, sd * 420, 0, [[0, sd === sg ? tint(lin, 0.15) : shade(lin, 0.35)], [1, shade(lin, 0.6)]]);
        ctx.beginPath(); ctx.moveTo(sd * (nk + 10), top - 20); ctx.quadraticCurveTo(sd * 30, top + 150, sd * 6, top + 320); ctx.lineTo(sd * 6, 1400); ctx.lineTo(sd * 460, 1400); ctx.lineTo(sd * 420, top + 120); ctx.quadraticCurveTo(sd * 260, top + 10, sd * (nk + 10), top - 20); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(lin, 0.7), 0.7); ctx.lineWidth = 3; ctx.stroke();
        for (let k = 0; k < 5; k++) { ctx.strokeStyle = col(shade(lin, 0.6), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * (70 + k * 50), top + 60 + k * 30); ctx.quadraticCurveTo(sd * (100 + k * 50), top + 250, sd * (80 + k * 46), top + 520); ctx.stroke(); }
        ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sd * 14, top + 130); ctx.quadraticCurveTo(sd * 24, top + 220 + Math.sin(t * 2 + sd) * 6, sd * 18, top + 290); ctx.stroke(); }
    // grime and sweat stains on the linen
    for (let k = 0; k < 9; k++) { ctx.fillStyle = rg(ctx, (r() - 0.5) * 700, top + 120 + r() * 500, 2, 70, [[0, 'rgba(60,46,30,0.22)'], [1, 'rgba(60,46,30,0)']]); ctx.fillRect(-500, top, 1000, 900); }
    // the cloak over the shoulders and the hood bunched behind the neck
    const wool = '#3e3226';
    for (const sd of [-1, 1]) { ctx.fillStyle = lg(ctx, sd * 200, top, sd * 520, top + 300, [[0, sd === sg ? tint(wool, 0.12) : shade(wool, 0.3)], [1, shade(wool, 0.7)]]);
        ctx.beginPath(); ctx.moveTo(sd * (nk + 30), top - 70); ctx.bezierCurveTo(sd * 220, top - 100, sd * 400, top - 20, sd * 470, top + 140); ctx.lineTo(sd * 560, 1400); ctx.lineTo(sd * 300, 1400); ctx.bezierCurveTo(sd * 330, top + 400, sd * 300, top + 160, sd * 190, top + 40); ctx.quadraticCurveTo(sd * 120, top - 10, sd * (nk + 30), top - 70); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(10,6,4,0.7)'; ctx.lineWidth = 4; ctx.stroke();
        for (let k = 0; k < 4; k++) { ctx.strokeStyle = 'rgba(10,6,4,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * (240 + k * 50), top - 30 + k * 30); ctx.quadraticCurveTo(sd * (330 + k * 40), top + 300, sd * (320 + k * 50), top + 700); ctx.stroke(); } }
    // the hood: a thick roll of wool behind and around the neck
    ctx.fillStyle = lg(ctx, 0, top - 140, 0, top + 10, [[0, shade(wool, 0.15)], [1, shade(wool, 0.55)]]);
    ctx.beginPath(); ctx.moveTo(-nk - 70, top - 40); ctx.bezierCurveTo(-nk - 110, top - 150, nk + 110, top - 150, nk + 70, top - 40); ctx.quadraticCurveTo(nk + 20, top - 70, 0, top - 66); ctx.quadraticCurveTo(-nk - 20, top - 70, -nk - 70, top - 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,4,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    // the light falls off down the body
    ctx.fillStyle = lg(ctx, 0, top + 40, 0, top + 900, [[0, 'rgba(6,8,16,0)'], [1, 'rgba(6,8,16,0.85)']]); ctx.fillRect(-700, top - 200, 1400, 1700);
    ctx.restore();
}

// a body wrapped in sailcloth on the deck (seen lengthways, head to the left), roped at the neck, waist and ankles
function bd2Shroud(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, 40, 18, 420, 30); ctx.fill();
    const pts = [[-380, -20], [-350, -78], [-280, -92], [-220, -70], [-120, -96], [40, -104], [180, -86], [300, -70], [380, -50], [410, -10], [380, 14], [-360, 16]];
    smoothPath(ctx, pts, true, 0.6); ctx.fillStyle = lg(ctx, 0, -110, 0, 20, [[0, '#b0a68c'], [0.5, '#8a8068'], [1, '#3e382c']]); ctx.fill(); ctx.strokeStyle = '#1a140c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,32,20,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { const xx = -300 + k * 80; ctx.beginPath(); ctx.moveTo(xx, -90 + (k % 2) * 8); ctx.quadraticCurveTo(xx + 30, -40, xx + 10, 12); ctx.stroke(); }
    ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 8; for (const xx of [-230, 60, 330]) { ctx.beginPath(); ctx.moveTo(xx - 6, -100); ctx.quadraticCurveTo(xx + 10, -40, xx - 4, 16); ctx.stroke(); }
    ctx.restore();
}

// ---------------------------------------------------------------- O2 · TITLE: the cog out of the fog (3.582 – 5.373)
function bd2Waves(ctx, t, y, k = 1, seed = 1) {
    // close foreground swell at lens height: dark rolling crests with lit edges
    const r = rngFrom(seed);
    for (let j = 0; j < 4; j++) { const yy = y + j * 70, amp = 30 + j * 24, sp = 0.9 + j * 0.25, ph = r() * 9;
        ctx.fillStyle = ttHex(mix('#0e1624', '#03060c', j / 3)); ctx.beginPath(); ctx.moveTo(-200, H + 200);
        for (let x = -200; x <= W + 200; x += 20) ctx.lineTo(x, yy + Math.sin(x * 0.006 + t * sp + ph) * amp + Math.sin(x * 0.017 - t * 1.7 + ph) * amp * 0.3);
        ctx.lineTo(W + 200, H + 200); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(150,170,210,${0.18 * k})`; ctx.lineWidth = 3 + j; ctx.beginPath();
        for (let x = -200; x <= W + 200; x += 20) { const yv = yy + Math.sin(x * 0.006 + t * sp + ph) * amp + Math.sin(x * 0.017 - t * 1.7 + ph) * amp * 0.3; x === -200 ? ctx.moveTo(x, yv) : ctx.lineTo(x, yv); } ctx.stroke(); }
}
shot(BAR_T(2), BAR_T(3), (ctx, lt, t, dur) => {
    const cam = { x: -30 + lt * 26, y: -40 - lt * 10, z: 1.0 + lt * 0.035, r: 0.012 * Math.sin(t * 0.9) };
    // low angle from the water by the bow: the hull looms, the sail is cropped; the crew are not "standing in a row":
    // one hangs over the rail retching, one kneels by a shrouded body, one points at the harbour, one holds the lantern
    const shipX = lerp(420, 560, easeOut(clamp(lt / dur), 1.6)), shipY = 1640, ss = 1.12;
    soft(ctx, 'o2far', 4, c => layer(c, cam, 0.3, () => { bd2NightTown(c, t, 1180, { moonX: 640, moonY: 520, seed: 37 }); bd2NightSea(c, t, 1180, 2600, { moonX: 640 }); fogLayer(c, t, 1150, 400, 'rgb(110,120,150)', 0.35, 12, 5, 1.4); glow(c, 640, 760, 900, '#9aa8e0', 0.55, 'screen'); fogLayer(c, t, 900, 600, 'rgb(150,160,200)', 0.3, 14, 6, 1.4); }));
    const sw = bd2Swing(t, 0.3, BAR_T(1) * 0.5, 0.4);
    const retch = 0.5 + 0.5 * Math.sin(t * 5.2);
    bd2Silhouette(ctx, 'o2sil', '#0a0d16', 'rgba(160,185,240,0.9)', 3, { glow: 'rgba(120,150,230,0.55)' }, cx => layer(cx, cam, 0.85, () => {
        bdCog(cx, shipX, shipY, ss, t, { sail: 0.62, dir: 1, lantern: false, cross: false, crew: (c, deck) => {
            const P = k => Object.assign({}, bdTownsperson(300 + k, { sex: 'm', adult: true }), { medieval: true });
            // shrouded body on the deck (aft), a kneeling man beside it
            bd2Shroud(c, -330, deck + 2, 0.32, t);
            ttFigure(c, -200, deck, 0.24, P(1), ttIdlePose(t, { dir: -1, turn: 0.1, seed: 1, ex: TT_EX.grief, handN: [40, 120], handF: [20, 130], over: { kneel: 1, lean: 0.25 } }), BD2_LT.lantern, t);
            // a man pointing at the harbour (fore)
            ttFigure(c, 240, deck, 0.24, P(2), ttIdlePose(t, { dir: 1, turn: 0.3, seed: 2, ex: TT_EX.fear, handN: [230, -150], handF: [30, 150] }), BD2_LT.lantern, t);
            // a sick man folded over the rail (amidships)
            ttFigure(c, 40, deck, 0.24, P(3), ttIdlePose(t, { dir: 1, turn: 0.7, seed: 3, ex: TT_EX.fear, handN: [130, 120 + 10 * retch], handF: [100, 140], over: { lean: 0.55 + 0.08 * retch, tremor: 0.6 } }), BD2_LT.lantern, t);
        } }); }));
    layer(ctx, cam, 0.85, () => {
        bd2HangLantern(ctx, shipX - 420 * ss, shipY - 330 * ss, 70, sw, 1.0, t, 1);
        bd2HangLantern(ctx, shipX + 420 * ss, shipY - 300 * ss, 60, sw * 0.8, 0.9, t, 1);
    });
    const sL = bd2Scr(cam, 0.85, shipX - 420 * ss + Math.sin(sw) * 70, shipY - 330 * ss + 70), bL = bd2Scr(cam, 0.85, shipX + 420 * ss, shipY - 240 * ss);
    // a mist bank the ship pushes through, close to the water
    bd2Fog(ctx, t * 1.2, 1350, 500, 'rgb(120,130,160)', 0.28, 26, 9, 1.6);
    bd2Light(ctx, '#323e58', [
        { x: sL[0], y: sL[1], r: 700, c: '#ffbe78', k: 1.1 * bd2Flick(t, 2), bloom: 140 },
        { x: bL[0], y: bL[1], r: 620, c: '#ffbe78', k: 1.0 * bd2Flick(t, 8), bloom: 120 },
        { x: 860, y: 300, r: 900, c: '#5a6a98', k: 0.5 },
        { x: W / 2, y: 1250, r: 900, c: '#ff8a40', k: 0.25, sy: 0.4 }]);
    { const m = bd2Scr(cam, 0.3, 640, 520); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); glow(ctx, m[0], m[1] + 500, 900, '#4a5a90', 0.3, 'screen'); ctx.restore(); }
    // waves at the lens, out of focus; a slap of spray on the kick at bar 3 beat 3
    soft(ctx, 'o2fg', 5, c => bd2Waves(c, t, 1790, 1.6, 4));
    const sp = pls(KICKS, t, 0.25); if (sp > 0.02) soft(ctx, 'o2spray', 4, c => { const r = rngFrom(Math.floor(since(KICKS, t) * 0) + 3); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(190,205,235,${0.35 * sp})`; c.beginPath(); c.arc(r() * W, 1500 + r() * 420 - (1 - sp) * 200 * r(), 6 + r() * 18, 0, TAU); c.fill(); } });
    bd2Specks(ctx, t, 40, '#c8d4ff', 0.25, 21, 40, 2.2);
}, { post: { grade: 'rgba(20,50,80,0.30)', vig: 1.0 }, name: 'O2 title: cog out of the fog' });

const TORCH_O3 = [330, 1150];
// ---------------------------------------------------------------- O3 · THE QUAY (5.373 – 7.164)
// Off the gangplank the sick sailor drops to his knees on the wet stones; a crewman bends over him, a hand on his
// back. The dock master leans in with his torch and stops dead; a woman pulls her child back; rats pour down the
// mooring rope on the kicks. Behind: the black hull of the cog and its gangplank, Messina's torches in the fog.
shot(BAR_T(3), BAR_T(4), (ctx, lt, t, dur) => {
    const cam = { x: 30 - lt * 40, y: 20, z: 1.04 + lt * 0.03, r: 0 };
    soft(ctx, 'o3far', 3, c => layer(c, cam, 0.45, () => { bd2NightTown(c, t, 980, { moonX: 920, moonY: 260, seed: 41 }); bd2NightSea(c, t, 980, 2400, { moonX: 920 }); }));
    // the hull (left half) and the gangplank, softened (second plane)
    soft(ctx, 'o3hull', 1.4, c => layer(c, cam, 0.75, () => {
        c.save(); c.beginPath(); c.moveTo(-500, 1330); c.quadraticCurveTo(150, 1360, 520, 1250); c.lineTo(560, 300); c.quadraticCurveTo(100, 240, -500, 260); c.closePath(); c.clip();
        ttFillTile(c, bd2WoodTile('#3a2818', 5), -500, 200, 1100, 1200, 1.3); c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(-500, 200, 1100, 1200);
        for (let k = 0; k < 9; k++) { c.strokeStyle = 'rgba(8,4,2,0.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-500, 360 + k * 110); c.quadraticCurveTo(150, 350 + k * 118, 560, 300 + k * 108); c.stroke(); }
        c.restore(); c.fillStyle = '#20140a'; c.fillRect(-500, 250, 1080, 40);
        c.fillStyle = lg(c, 0, 300, 0, 1400, [[0, '#4a3420'], [1, '#2a1a0e']]); c.beginPath(); c.moveTo(380, 290); c.lineTo(470, 290); c.lineTo(760, 1330); c.lineTo(620, 1330); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(10,6,2,0.8)'; c.lineWidth = 4; for (let k = 1; k < 12; k++) { const u = k / 12; c.beginPath(); c.moveTo(lerp(380, 620, u), lerp(290, 1330, u)); c.lineTo(lerp(470, 760, u), lerp(290, 1330, u)); c.stroke(); }
        for (const [x, k] of [[60, 0], [250, 1]]) ttFigure(c, x, 270, 0.3, bdTownsperson(320 + k, { sex: 'm', adult: true }), ttIdlePose(t + k, { turn: 0.3, seed: 8 + k, handN: [90, 20], handF: [70, 40] }), BD2_LT.lantern, t);
    }));
    // rack focus: the kneeling sailor (sharp) -> the dock master's face (sharp) on bar 4 beat 2
    const rack = smooth(span(t, BAR_T(3) + 0.55, BAR_T(3) + 0.95));
    bd2Dof(ctx, 'o3mid', 0.6, 2.0, rack, c => layer(c, cam, 1, () => {
        c.save(); c.beginPath(); c.rect(-600, 1320, W + 1200, 900); c.clip(); ttFillTile(c, ttStoneTile('#4a4440'), -600, 1320, W + 1200, 900, 1.2);
        c.fillStyle = lg(c, 0, 1320, 0, 1920, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0.15)']]); c.fillRect(-600, 1320, W + 1200, 900);
        c.globalCompositeOperation = 'screen'; c.fillStyle = rg(c, 380, 1640, 2, 330, [[0, 'rgba(255,150,80,0.25)'], [1, 'rgba(255,150,80,0)']]); ellipse(c, 380, 1640, 330, 60); c.fill(); c.restore();
        ttBarrel(c, 70, 1440, 0.9, '#3e2a1a', 0.5); ttSack(c, 170, 1470, 0.9, '#6a5a44', 3);
        const dropK = smooth(span(t, BAR_T(3) + 0.05, BAR_T(3) + 0.4)), heave = pls(KICKS, t, 0.3);
        const Ps = bdTownsperson(330, { sex: 'm', adult: true }), Pc = bdTownsperson(331, { sex: 'm', adult: true });
        ttFigure(c, 600, 1620, 0.78, Pc, ttIdlePose(t, { dir: -1, turn: 0.2, seed: 3, ex: TT_EX.fear, handN: [140, 70], handF: [110, 140], over: { lean: 0.3 } }), BD2_LT.torch, t);
        ttFigure(c, 420, 1650, 0.8, Ps, ttIdlePose(t, { dir: 1, turn: 0.15, seed: 7, ex: Object.assign({}, TT_EX.fear, { sweat: 1, pallor: 0.45, lookY: 0.55, squint: 0.4, jaw: 0.25 + 0.2 * heave }),
            handN: [120, lerp(60, 230, dropK)], handF: [60, 200], over: { kneel: dropK, lean: 0.3 + 0.2 * dropK + 0.06 * heave, tremor: 0.4 } }), BD2_LT.torch, t);
        // rats spill off the plank onto the quay on the kicks
        for (let i = 0; i < 4; i++) { const ti = BAR_T(3) + 0.15 + i * BM.beat, q = clamp((t - ti) / 1.0); if (q <= 0 || q >= 1) continue; bdRat(c, lerp(700, 1150, q), 1560 + i * 40, 0.42, t + i, { dir: 1, seed: i }); }
    }));
    // the dock master: a bust in the right foreground, torch held off-frame left. He leans in, then recoils and
    // brings his hand to his mouth on beat 3, his eyes still on the sailor.
    const rec = smooth(span(t, BAR_T(3) + 0.8, BAR_T(3) + 1.15)), DM = Object.assign({}, bdTownsperson(342, { sex: 'm', adult: true }), { medieval: true, collar: '#4a3a2a', hood: '#2e3a3a', stubble: 1.0, age: 0.55, female: false, child: false, hair: 'tousled', hairCol: '#2a1e16', moustache: 0.9, jawW: 1.12, chin: 1.1, w: 1.02, browW: 1.25, skin: BD_SKIN.sailor });
    bd2Dof(ctx, 'o3fg', 2.2, 0.6, rack, c => layer(c, cam, 1.3, () => {
        const ex = ttMix(TT_EX.grave, TT_EX.fear, rec); ex.lookX = -0.55; ex.lookY = 0.25; ex.yaw = -0.28 + 0.06 * rec; ex.pitch = -0.05 * rec; ex.shoulders = 0.25 * rec; ex.wide = 0.3 * rec;
        ex.blink = (t > BAR_T(3) + 1.4 && t < BAR_T(3) + 1.52) ? Math.sin((t - BAR_T(3) - 1.4) / 0.12 * Math.PI) : 0;
        const bx = 800 + 30 * rec, by = 900 - 20 * (1 - rec);
        ttFace(c, bx, by, 0.92, DM, ex, Object.assign({}, BD2_LT.torch, { x: -0.8 }), t);
        if (rec > 0.02) armHand(c, lerp(bx - 60, bx - 40, rec), lerp(by + 700, by + 175, rec), 1.1, lerp(-0.2, -0.55, rec), -1, DM.skin, Object.assign({}, BD2_LT.torch, { x: -0.8 }), { curl: 0.45, spread: 0.02, armLen: 320 }, '#4a3020', null);
    }));
    TORCH_O3[0] = 120; TORCH_O3[1] = 900;
    const tS = [TORCH_O3[0], TORCH_O3[1]];
    bd2Light(ctx, '#323a52', [
        { x: tS[0], y: tS[1], r: 1000, c: '#ff9a50', k: 1.25 * bd2Flick(t, 4), bloom: 170 },
        { x: 900, y: 300, r: 800, c: '#5a6a98', k: 0.45 },
        { x: 560, y: 820, r: 420, c: '#ffbe78', k: 0.35 }]);
    bd2Fog(ctx, t, 1250, 500, 'rgb(110,115,140)', 0.12, 18, 13, 1.5);
    bd2Specks(ctx, t, 50, '#ffcf90', 0.3, 33, -50, 2.4);
}, { post: { grade: 'rgba(40,40,60,0.26)', vig: 1.0 }, name: 'O3 the quay' });
BD2_COVER = Math.max(BD2_COVER, BAR_T(4));

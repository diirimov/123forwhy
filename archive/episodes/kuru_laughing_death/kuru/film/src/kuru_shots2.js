// ============================================================================
// KURU · shot list, part 2: the laugh (18.86 – 24.0), into the eye (24.0 – 27.43), the brain (27.43 – 32.57),
// the investigation (32.57 – 36.0), the funeral rites (36.0 – 41.14)
// ============================================================================
'use strict';
// place a portrait so that its local point (fx, fy) lands on screen (sx, sy)
function faceAt(ctx, who, e, L, t, fx, fy, s, sx = 540, sy = 960) { portrait(ctx, sx - fx * s, sy - fy * s, s, who, e, L, t); }
const GIG = EVT('accent').concat(EVT('giggle')).sort((a, b) => a - b);

// ------------------------------------------------------------------ S12 18.86–20.57  on the ground, held by her family: laughing, crying, terrified
shot(B(11), B(12), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: 0, y: 0, z: lerp(1.0, 1.08, u) }, t, { kick: 0.02 });
    // earth + dusk light + blurred legs of the kneeling family
    at1(ctx, cam, () => {
        ctx.fillStyle = vgr(ctx, -200, 2100, [[0, '#2a1a10'], [0.5, '#3a2616'], [1, '#140a06']]); ctx.fillRect(-300, -300, 1700, 2500);
        const r = rngFrom(12); for (let i = 0; i < 200; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(220,160,100,0.07)'; ellipse(ctx, r() * 1080, r() * 1920, 4 + r() * 14, 2 + r() * 7, r() * 3); ctx.fill(); }
        lightPool(ctx, 760, 800, 900, '#ffb070', 0.3);
        portrait(ctx, 560, 930, 2.2, 'yagi', Object.assign(wrongLaugh(t, 1, S16L), { tilt: -0.42, lookX: 0.5 }), Object.assign({}, L_DUSK, { x: 0.8 }), t);
        // husband's hand cradling her head; the daughter's hand on her shoulder
        bigHand(ctx, 120, 330, 1.1, 0.75, { curl: 0.45, tremor: 0.25, who: 'man' }, Object.assign({}, L_DUSK, { x: 0.8 }), t);
        bigHand(ctx, 1080, 1560, 1.0, Math.PI + 0.55, { curl: 0.35, tremor: 0.3, who: 'girl', side: -1 }, Object.assign({}, L_DUSK, { x: 0.8 }), t);
    });
    bokeh(ctx, t, 10, 0.3, 21, '#ffb070');
}, { post: { grade: 'rgba(90,50,30,0.16)' }, flash: 0.3 });

// ------------------------------------------------------------------ S13 20.57–22.29  extreme close-ups on every beat: eyes / laughing mouth / eyes / the whole face
shot(B(12), B(13), (ctx, tl, t) => {
    const b = clamp(Math.floor(tl / BEAT), 0, 3), lt = tl - b * BEAT;
    const cam = bcam({ x: 0, y: 0, z: 1.0 + 0.05 * easeOut(lt / BEAT, 2) }, t, { kick: 0.03, punch: 0.06 });
    ctx.fillStyle = '#0a0604'; ctx.fillRect(0, 0, W, H);
    const L = Object.assign({}, withK(L_FIRE, t)), e = wrongLaugh(t, 1, S16L);
    at1(ctx, cam, () => {
        if (b === 0 || b === 2) { e.tear = 1; e.cry = 1; e.browUp = 1.3; e.wide = 0.8; e.pupil = 0.55; faceAt(ctx, 'yagi', e, L, t, b === 0 ? -72 : 0, -36, b === 0 ? 8.5 : 5.6); }
        else if (b === 1) { e.open = 0.75 + 0.25 * Math.abs(Math.sin(t * 22)); faceAt(ctx, 'yagi', e, L, t, 0, 150, 7.0); }
        else { hutInterior(ctx, t, { x: 0, y: 0, z: 1 }, { fireX: 100, fireY: 1400, post: false }); e.open = 0.8; portrait(ctx, 560, 900, lerp(2.9, 2.3, easeOut(lt / BEAT, 2)), 'yagi', e, L, t); }
    });
    cutFlash(ctx, lt, 0.3);
}, { post: { grade: 'rgba(90,40,20,0.2)' } });

// ------------------------------------------------------------------ S14 22.29–24.00  her daughter and husband: the faces of the family watching
shot(B(13), B(14), (ctx, tl, t) => {
    const h = tl < BAR / 2 ? 0 : 1, lt = tl - h * BAR / 2;
    const cam = bcam({ x: (h ? -1 : 1) * 30 * easeOut(lt / (BAR / 2), 2), y: 0, z: 1.0 + 0.06 * lt }, t);
    at1(ctx, cam, () => {
        vista(ctx, t, { x: 0, y: 200, z: 1.2 }, { tod: 'dusk' });
        ctx.fillStyle = 'rgba(10,6,4,0.45)'; ctx.fillRect(-300, -300, 1700, 2600);
        if (!h) portrait(ctx, 540, 900, 2.05, 'girl', { browUp: 1.4, browKnit: 0.8, wide: 0.3, open: 0.55 + 0.15 * Math.sin(t * 9), frown: 0.8, tear: 1, cry: 1, tremor: 0.5, lookX: 0.4, lookY: 0.5, mWide: 0.4 }, L_DUSK, t);
        else portrait(ctx, 540, 900, 1.95, 'man', { browUp: 1.1, browKnit: 1.0, wide: 0.9, open: 0.45, tremor: 0.4, lookX: -0.4, lookY: 0.5, tear: 0.5, cry: 0.3, frown: 0.4 }, Object.assign({}, L_DUSK, { x: -0.6 }), t);
    });
    bokeh(ctx, t, 12, 0.35, 5 + h, '#ffb070');
    cutFlash(ctx, lt, 0.3);
}, { post: { grade: 'rgba(90,50,30,0.16)' } });

// ------------------------------------------------------------------ S15 24.00–27.43  "But nothing was funny": the camera jumps into her eye on the five hemiola hits
const HEMI = EVT('hemiola');            // 24.0 24.643 25.286 25.929 26.571
shot(B(14), B(16), (ctx, tl, t) => {
    const steps = [1.45, 2.1, 3.3, 5.4, 9.5, 17], ev = HEMI;
    let i = -1; for (let k = 0; k < ev.length; k++) if (t >= ev[k] - 1e-6) i = k;
    const t0 = i < 0 ? B(14) : ev[i];
    let s = lerp(steps[Math.max(0, i)], steps[Math.min(steps.length - 1, i + 1)], easeOut(clamp((t - t0) / 0.14), 3));
    const dive = easeIn(span(t, 26.75, 27.214), 2); s *= 1 + dive * 5;           // the final dive into the pupil
    const shk = shake(t, 10 * decayFrom('hemiola', t, 0.12), 3, 14);
    ctx.fillStyle = '#060302'; ctx.fillRect(0, 0, W, H);
    if (t < 27.214) {
        if (s < 3) hutInterior(ctx, t, { x: 0, y: 0, z: 1 + (s - 1.45) * 0.2 }, { fireX: 80, fireY: 1300, post: false });
        const e = { smile: 0.9, open: 0.25, browUp: 1.25, browKnit: 0.5, wide: 0.7, tear: 1, cry: 0.8, tremor: 0.25, pupil: 0.8 + dive * 1.2 + (i + 1) * 0.08, lookX: 0.0, twitch: 0.5 };
        const fx = -72 - 0.0, fy = -32, mixK = clamp((s - 1.45) / 6);
        // the focus slides from the face centre to the left eye as we push in
        faceAt(ctx, 'yagi', e, withK(L_FIRE, t), t, lerp(0, fx, mixK), lerp(60, fy, mixK), s, 540 + shk.x, 960 + shk.y);
        if (dive > 0) { ctx.fillStyle = `rgba(0,0,0,${dive})`; ctx.fillRect(0, 0, W, H); }
    } else {
        // the gap: darkness, one spark
        const k = span(t, 27.214, B(16)); glow(ctx, 540, 960, 40 + 200 * k, '#9ad0ff', 0.8 * k);
    }
    // each hemiola hit: white rim flash + speed lines
    const hf = decayFrom('hemiola', t, 0.1); if (hf > 0.02 && t < 27.2) { flash(ctx, hf * 0.25, '255,240,225'); speedLines(ctx, 540, 960, hf * 0.5, t, '255,240,220', 50); }
}, { post: { grade: 'rgba(80,30,20,0.2)' } });

// ------------------------------------------------------------------ S16 27.43–29.14  out of the dark: the brain
function darkField(ctx, t, c1 = '#05060c', c2 = '#120610') { ctx.fillStyle = vgr(ctx, 0, H, [[0, c1], [1, c2]]); ctx.fillRect(0, 0, W, H); motes(ctx, t, 70, 0.35, 4, '150,190,255', [0, 0, W, H], 6); }
shot(B(16), B(17), (ctx, tl, t) => {
    const u = tl / BAR, cam = bcam({ x: 0, y: 0, z: lerp(0.8, 1.0, easeOut(u, 3)), r: lerp(-0.06, 0, easeOut(u, 2)) }, t, { punch: 0.08 });
    darkField(ctx, t);
    at1(ctx, cam, () => brainView(ctx, 540, 900, 1.45, t, { decay: lerp(0, 0.14, u), glow: easeOut(span(tl, 0, 0.4), 2) }));
    const imp = decayFrom('impact', t, 0.2); if (imp > 0.01) flash(ctx, imp * 0.5, '180,210,255');
}, { post: { grade: 'rgba(40,30,70,0.2)', grain: 0.07 } });

// ------------------------------------------------------------------ S17 29.14–30.86  E-flat: holes open in the tissue on every beat, red creeps in
shot(B(17), B(18), (ctx, tl, t) => {
    const u = tl / BAR, b = Math.floor(tl / BEAT), dec = 0.18 + (b + easeOut((tl % BEAT) / 0.12, 2)) * 0.12;
    const cam = bcam({ x: lerp(-60, 40, u), y: lerp(-30, 30, u), z: lerp(1.7, 1.95, u) }, t, { kick: 0.03 });
    darkField(ctx, t, '#0a0406', '#1a0406');
    at1(ctx, cam, () => brainView(ctx, 540, 900, 1.45, t, { decay: dec, red: clamp((dec - 0.2) * 2) }));
    glow(ctx, 540, 960, 900, '#ff2a10', 0.12 * kickEnv(t, 0.2));
}, { post: { grade: 'rgba(80,20,20,0.2)' } });

// ------------------------------------------------------------------ S18 30.86–32.57  the neurons go dark one by one
shot(B(18), B(19), (ctx, tl, t) => {
    const u = tl / BAR, dec = clamp(u * 0.95 + 0.05 * kickEnv(t, 0.1));
    const cam = bcam({ x: 0, y: lerp(100, -60, u), z: lerp(1.15, 1.0, u), r: lerp(0.04, -0.03, u) }, t);
    darkField(ctx, t, '#03050c', '#0c0306');
    at1(ctx, cam, () => neuronField(ctx, t, { decay: dec }));
    glow(ctx, 540, 960, 1000, '#ff2a10', 0.18 * u);
}, { post: { grade: 'rgba(50,30,60,0.2)' } });

// ------------------------------------------------------------------ S19 32.57–34.29  "What was causing it?": the field desk, the map, pins on each beat
const MAPM = { x: -480, y: -300, k: 80, lon0: 140.5, lat0: -2.2 };
function mapSheet(ctx, t, o = {}) {
    paper(ctx, 540, 900, 1060, 1100, -0.02, { seed: 4, draw: (c, w, h) => {
        c.save();
        ngMap(c, MAPM, { foreGlow: o.foreGlow || 0, marks: o.marks || 0 });
        c.restore();
        c.fillStyle = 'rgba(40,30,20,0.85)'; c.font = '700 40px "Cormorant Garamond"'; c.textAlign = 'center'; c.fillText(o.head || 'TERRITORY OF PAPUA AND NEW GUINEA', 0, -h / 2 + 70);
        c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = 2; c.strokeRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48);
    } });
}
shot(B(19), B(20), (ctx, tl, t) => {
    const u = tl / BAR, b = Math.floor(tl / BEAT);
    const cam = bcam({ x: lerp(0, -70, easeInOut(u, 2)), y: lerp(0, 40, easeInOut(u, 2)), z: lerp(1.0, 1.45, easeInOut(u, 2)) }, t, { punch: 0.04 });
    at1(ctx, cam, () => {
        desk(ctx, t, { lampX: 900, lampY: 300 });
        mapSheet(ctx, t, { foreGlow: easeOut(span(t, BT(19, 1), BT(19, 1) + 0.3), 2), marks: (i, r) => { const ti = B(19) + BEAT * 1.5 + i * (BEAT * 2.4 / KURU_MARKS.length); return easeOut(span(t, ti, ti + 0.08), 2); } });
        // notes + pencil + magnifier
        paper(ctx, 200, 1580, 420, 520, 0.12, { c: '#efe6d0', seed: 9, draw: (c, w, h) => { c.fillStyle = 'rgba(30,30,70,0.85)'; c.font = 'italic 700 46px "Cormorant Garamond"'; c.textAlign = 'left'; c.fillText('Fore — "kuru"', -w / 2 + 30, -h / 2 + 70); c.font = 'italic 600 30px "Cormorant Garamond"'; c.fillText('= to shake, to tremble', -w / 2 + 30, -h / 2 + 116); scribbles(c, -w / 2 + 30, -h / 2 + 170, w - 60, 8, 12); } });
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(520, 1500); ctx.lineTo(820, 1700); ctx.stroke(); ctx.strokeStyle = '#d8a030'; ctx.lineWidth = 10; ctx.stroke();
        const mk = easeInOut(span(t, B(19), BT(19, 2)), 2), mx = lerp(760, 470, mk) + Math.sin(t * 1.3) * 12, my = lerp(600, 950, mk) + Math.cos(t) * 10; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(mx + 80, my + 80); ctx.lineTo(mx + 220, my + 220); ctx.stroke();
        ctx.strokeStyle = '#a08040'; ctx.lineWidth = 10; ellipse(ctx, mx, my, 110, 110); ctx.stroke(); ctx.fillStyle = 'rgba(200,230,255,0.08)'; ctx.fill(); glow(ctx, mx - 30, my - 30, 60, '#ffffff', 0.15);
    });
    if (b >= 1) { const pin = decayFrom('kick', t, 0.08); flash(ctx, pin * 0.08, '255,220,180'); }
}, { post: { grade: 'rgba(90,60,30,0.16)' }, flash: 0.3 });

// ------------------------------------------------------------------ S20 34.29–36.00  photographs slap onto the desk on the kalimba answers (field work, 1957)
function researcherPhoto(c, w, h, t) {   // two doctors in khaki with notebooks among Fore villagers
    c.fillStyle = '#8a8a80'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.9); c.scale(w / 1080, w / 1080);
    vista(c, 0, { x: 0, y: -400, z: 1 }, { tod: 'day' });
    c.restore();
    c.save(); c.translate(0, 0); const sc = w / 1080;
    const doc = (x, glasses) => ({ name: 'doc', costume: 'townman', male: true, h: 1.02, hair: 'short', cloth: '#b8a47a', legCol: '#8a7a56', shoeCol: '#2a1a10', face: { w: 1.0, jaw: 0.6, chin: 1, cheek: 1, eye: 1, eyeSp: 1, tilt: 0, lid: 0.3, brow: 1.2, arch: 0.8, nose: 1.1, noseW: 1, hook: 0.2, mouthW: 1, lip: 0.9, age: 0.3, freckle: 0, skin: '#e0b898', iris: '#3a4a5a' } });
    [[w * 0.3, doc(0)], [w * 0.62, doc(1)]].forEach(([x, ch], i) => fig(c, ch, tt => idle(tt, per(300 + i), { x, y: h * 0.95, s: sc * 0.62, light: DUSK_L, style: 1, pose: { armR: arm(60, 20, 1), handR: { ...H_GRIP, prop: 'book' }, lookX: i ? -0.6 : 0.6 } }), 1));
    foreCrowd(3, 141).forEach((ch, i) => fig(c, ch, tt => idle(tt, per(310 + i), { x: w * (0.1 + i * 0.4) + (i === 1 ? w * 0.36 : 0), y: h * 0.98, s: sc * 0.56, light: DUSK_L, style: i % 4 }), 1));
    c.restore();
}
function patientPhoto(c, w, h, t) {     // a woman who can no longer walk, supported by two relatives
    c.fillStyle = '#7a7a70'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.9); c.scale(w / 1080, w / 1080); vista(c, 0, { x: 0, y: -300, z: 1 }, { tod: 'day' }); c.restore();
    const sc = w / 1080;
    fig(c, foreCrowd(2, 151)[0], tt => idle(tt, per(320), { x: w * 0.3, y: h * 0.97, s: sc * 0.7, light: DUSK_L, pose: { armR: arm(150, -20, 1), lookX: 0.6 } }), 1);
    fig(c, FC.elder, tt => { const p = idle(tt, per(321), { x: w * 0.52, y: h * 0.97, s: sc * 0.64, light: DUSK_L, pose: Object.assign({}, EXPR.dread, { armL: arm(-150, -40, -1), armR: arm(150, -40, 1) }) }); p.lean = 0.2; p.bob = 30; return p; }, 1);
    fig(c, foreCrowd(2, 151)[1], tt => idle(tt, per(322), { x: w * 0.74, y: h * 0.97, s: sc * 0.7, light: DUSK_L, flip: true, pose: { armR: arm(150, -20, 1), lookX: 0.6 } }), 1);
}
function hutPhoto(c, w, h, t) { c.fillStyle = '#8a8a80'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * 0.9); c.scale(w / 1080, w / 1080); vista(c, 0, { x: 0, y: -500, z: 1 }, { tod: 'day' }); c.restore(); hut(c, w * 0.35, h * 0.92, w / 600, { t: 0, lit: 0, smoke: 0 }); hut(c, w * 0.8, h * 0.85, w / 900, { t: 0, lit: 0 }); }
shot(B(20), B(21), (ctx, tl, t) => {
    const u = tl / BAR;
    const cam = bcam({ x: 0, y: 0, z: lerp(1.08, 1.0, u), r: lerp(0.02, -0.01, u) }, t, { punch: 0.05 });
    const slaps = [B(20), 35.143 - 0.0, BT(20, 3), 35.85];
    at1(ctx, cam, () => {
        desk(ctx, t, { lampX: 300, lampY: 300 });
        mapSheet(ctx, t, { foreGlow: 1, marks: 1 });
        const P = [[300, 560, 560, 640, -0.1, hutPhoto, 'Okapa, 1957'], [770, 860, 560, 640, 0.08, researcherPhoto, 'Gajdusek & Zigas, 1957'], [330, 1300, 560, 640, 0.06, patientPhoto, 'Fore patient, 1957'], [800, 1520, 460, 560, -0.12, null, null]];
        P.forEach(([x, y, w, h, rot, fn, cap], i) => {
            const ts = slaps[i], k = easeOut(span(t, ts - 0.12, ts), 2); if (t < ts - 0.12) return;
            const lift = 1 - k, sc = 1 + lift * 0.5;
            ctx.save(); ctx.translate(x + lift * 300 * (i % 2 ? 1 : -1), y - lift * 200); ctx.scale(sc, sc); ctx.rotate(lift * 0.4);
            if (fn) photo(ctx, 0, 0, w, h, rot, (c, iw, ih) => fn(c, iw, ih, t), { caption: cap, pin: i === 1 });
            else paper(ctx, 0, 0, w, h, rot, { c: '#efe6d0', seed: 17, draw: (c, ww, hh) => { c.fillStyle = 'rgba(120,20,15,0.9)'; c.font = '800 92px "Cormorant Garamond"'; c.textAlign = 'center'; c.fillText('KURU', 0, -hh / 2 + 120); c.fillStyle = 'rgba(30,30,70,0.8)'; c.font = 'italic 600 32px "Cormorant Garamond"'; c.fillText('tremor · laughter · death', 0, -hh / 2 + 175); scribbles(c, -ww / 2 + 40, -hh / 2 + 230, ww - 80, 7, 21); } });
            ctx.restore();
        });
    });
    const sl = Math.max(...slaps.map(s => t >= s ? Math.exp(-(t - s) / 0.08) : 0)); flash(ctx, sl * 0.12, '255,230,200');
}, { post: { grade: 'rgba(90,60,30,0.16)' } });

// ------------------------------------------------------------------ the night ceremony set (respectful: mourners around the fire, the dead wrapped in bark cloth)
function ceremony(ctx, t, cam, o = {}) {
    vista(ctx, t, cam, { tod: 'night', yOff: o.yOff || 0 });
    village(ctx, t, cam, { tod: 'night', huts: o.huts || [[120, 1540, 0.95, 1], [980, 1580, 1.1, 1]] });
    at1(ctx, cam, () => {
        const fx = o.fx ?? 540, fy = o.fy ?? 1640, fk = (o.fire ?? 1);
        lightPool(ctx, fx, fy, 1100, '#ff7a2a', 0.55 * flick(t, 2) * fk);
        // ring of mourners (back half), kneeling, swaying on the beat, rim-lit by the fire
        const ring = foreCrowd(9, 201);
        const pos = o.pos || [[180, 1590, 0.5], [320, 1560, 0.48], [460, 1550, 0.46], [620, 1550, 0.46], [760, 1560, 0.48], [900, 1590, 0.5]];
        pos.forEach(([x, y, s], i) => { const ch = ring[i];
            fig(ctx, ch, tt => { const p = idle(tt, per(400 + i), { x, y, s, light: x < fx ? FIRE_R : FIRE_L, style: 1, k: 0.15, pose: Object.assign({}, EXPR.grief, { kneel: 1, lidL: 0.15, lidR: 0.15 }) });
                const sw = Math.sin((tt - i * 0.05) / BEAT * Math.PI) * 0.05; p.lean = (p.lean || 0) + sw + 0.12; p.head = (p.head || 0) + 0.15; if (o.sil) p.sil = '#0a0604'; return p; }, t); });
        if (o.body !== false) {   // the dead, wrapped in bark cloth and leaves on a low platform
            ctx.fillStyle = '#1a100a'; ctx.fillRect(fx - 230, fy - 90, 460, 26);
            const g = ctx.createLinearGradient(0, fy - 170, 0, fy - 90); g.addColorStop(0, '#8a6a46'); g.addColorStop(1, '#3a2618');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx - 220, fy - 94); ctx.bezierCurveTo(fx - 230, fy - 170, fx + 180, fy - 180, fx + 230, fy - 120); ctx.quadraticCurveTo(fx + 240, fy - 94, fx + 200, fy - 92); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(fx - 180 + k * 70, fy - 160 + Math.abs(k - 2.5) * 6); ctx.lineTo(fx - 170 + k * 70, fy - 96); ctx.stroke(); }
            for (let k = 0; k < 9; k++) { bananaLeaf(ctx, fx - 200 + k * 50, fy - 150 + Math.sin(k) * 10, -0.4 + (k % 3) * 0.3, 90, k % 2 ? '#2e4a24' : '#3e5a2c', rngFrom(k), null, 1); }
        }
        if (o.fireOn !== false) campfire(ctx, fx, fy + 120, 1.0 * fk, t, fk, 9);
    });
}
// ------------------------------------------------------------------ S21 36.00–37.71  "The answer was hidden in funeral rituals": into a photograph, which comes alive at night
function ceremonyPhoto(c, w, h, t) { c.save(); c.scale(w / 1080, h / 1920); ceremony(c, t, { x: 0, y: 380, z: 1.25 }, { body: true }); c.restore(); }
shot(B(21), B(22), (ctx, tl, t) => {
    const sw = BT(21, 2);   // photo -> colour, on beat 3
    if (t < sw) {
        const k = (t - B(21)) / (sw - B(21)), z = lerp(1.0, 2.4, easeIn(k, 2));
        at1(ctx, bcam({ x: 0, y: 0, z }, t), () => { desk(ctx, t, { lampX: 540, lampY: 400 }); photo(ctx, 540, 900, 760, 980, 0.03, (c, iw, ih) => ceremonyPhoto(c, iw, ih, t), { caption: 'Mourning rites, Okapa' }); });
    } else {
        const k = (t - sw) / (B(22) - sw);
        const cam = bcam({ x: 0, y: lerp(340, 300, k), z: lerp(1.45, 1.3, easeOut(k, 2)) }, t);
        ceremony(ctx, t, cam, {});
        flash(ctx, (1 - clamp((t - sw) / 0.18)) * 0.6, '255,190,120');
    }
}, { post: { grade: 'rgba(90,40,20,0.2)' } });

// ------------------------------------------------------------------ S22 37.71–39.43  mourners' faces, clay-whitened, eyes closed, firelit
shot(B(22), B(23), (ctx, tl, t) => {
    const h = tl < BAR / 2 ? 0 : 1, lt = tl - h * BAR / 2;
    const cam = bcam({ x: (h ? 1 : -1) * 20 * lt, y: 0, z: 1.0 + 0.07 * lt }, t);
    at1(ctx, cam, () => {
        ceremony(ctx, t, { x: 0, y: 500, z: 1.6 }, { body: false });
        ctx.fillStyle = 'rgba(6,3,2,0.55)'; ctx.fillRect(-300, -300, 1700, 2600);
        const L = withK(h ? L_FIREr : L_FIRE, t);
        if (!h) portrait(ctx, 540, 900, 2.0, 'elder', { clay: 1, lid: 0.05, tear: 0.9, browUp: 1.0, browKnit: 0.6, open: 0.08, frown: 0.5, tremor: 0.1, tilt: -0.08 }, L, t);
        else portrait(ctx, 540, 900, 2.0, 'yagi', { clay: 0.7, lid: 0.12, tear: 1, browUp: 1.2, browKnit: 0.7, open: 0.3, frown: 0.7, cry: 0.6, tilt: 0.1, headband: '#c8a050' }, L, t);
    });
    emberRise(ctx, t, 30, 0.8, 7 + h, [0, 1000, W, 920]);
    cutFlash(ctx, lt, 0.2, '255,180,110');
}, { post: { grade: 'rgba(90,40,20,0.2)' } });

// ------------------------------------------------------------------ S23 39.43–41.14  the fire; hands joined around it; the camera rises with the embers into the build
shot(B(23), B(24), (ctx, tl, t) => {
    const u = tl / BAR, rise = easeIn(u, 2);
    const cam = bcam({ x: 0, y: lerp(260, -700, rise), z: lerp(1.6, 1.15, u) }, t, { kick: 0.02 });
    ceremony(ctx, t, cam, { body: false, fire: 1.3 + u * 0.6 });
    // a circle of joined hands in silhouette across the foreground
    layer(ctx, cam, 1.4, () => {
        ctx.fillStyle = '#050302';
        for (let i = 0; i < 6; i++) { const x = -120 + i * 260, y = 1980 + Math.sin(i * 1.7 + t * 2) * 10 + Math.sin(t / BEAT * Math.PI + i) * 8;
            ctx.save(); ctx.translate(x, y); ctx.rotate(i % 2 ? -0.5 : 0.5); ctx.beginPath(); ctx.ellipse(0, 0, 160, 46, 0, 0, TAU); ctx.fill(); ctx.restore(); }
        glow(ctx, 540, 1900, 600, '#ff6a20', 0.25 * flick(t, 4));
    });
    emberRise(ctx, t, 90, 0.9 + u * 0.4, 13, [100, 0, 880, 1920]);
    if (u > 0.7) flash(ctx, easeIn((u - 0.7) / 0.3, 3) * 0.35, '255,170,90');
}, { post: { grade: 'rgba(90,40,20,0.2)' } });

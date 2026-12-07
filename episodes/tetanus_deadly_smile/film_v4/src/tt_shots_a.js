// ============================================================================
// TETANUS — THE DEADLY SMILE · shots 1–9 (hook, forge, family, the nail, inside the body)
// Every shot: shot(a, b, fn(ctx, lt, t, dur), {post}) — lt is local time, t is film time. See STORYBOARD.md.
// ============================================================================
'use strict';
const E_ = TT_PERS.smith, ANNA = TT_PERS.anna, LENA = TT_PERS.lena, DOC = TT_PERS.doc;
const LT_FIRE = { x: -0.7, key: '#ff9a48', amb: '#1a1014', rim: '#ffb870', rimK: 0.7, k: 1 };
const LT_DAY = { x: 0.6, key: '#ffe2b0', amb: '#2a2420', rim: '#fff0c8', rimK: 0.85, k: 0.95 };
const LT_NIGHT = { x: -0.62, key: '#ffc27a', amb: '#141830', rim: '#a9bcff', rimK: 0.85, k: 1 };
const LT_MOON = { x: 0.6, key: '#a9bcff', amb: '#0a0c1a', rim: '#c8d8ff', rimK: 0.9, k: 0.7 };
const LT_CANDLE = { x: -0.5, key: '#ffc27a', amb: '#1a1210', rim: '#ffd8a0', rimK: 0.7, k: 1 };
const LT_DUSK = { x: 0.6, key: '#ffb47a', amb: '#1c1a24', rim: '#ffcf98', rimK: 0.8, k: 0.9 };
const EVT_ = k => (BM.events[k] || []).map(e => e.t ?? e);
const KICKS = EVT_('kick'), SIGS = EVT_('sig'), CLICKS = EVT_('click'), TINKS = EVT_('tink'), PINGS = EVT_('ping');
// time since the last event of a layer before t (Infinity if none) and a decaying pulse
function since(list, t) { let d = Infinity; for (const x of list) if (x <= t + 1e-6) d = t - x; return d; }
function pls(list, t, tau = 0.12) { const d = since(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
// half-time strikes: every other kick from a start
const STRIKES = KICKS.filter((k, i) => i % 2 === 0);
function fig(ctx, x, y, s, P, pose, Lt, t, sh = 1) { if (sh) contactShadow(ctx, x, y + 4, 200 * s * sh, 0.55); return ttFigure(ctx, x, y, s, P, pose, Lt, t); }
// the smith at the anvil: the anvil is scaled and placed so the hammer really lands on its face. Returns {face, hit}
function smithAtAnvil(ctx, t, fx, fy, s, strikes, o = {}) {
    const as = s * 1.62, hx = fx + 372 * s, ax = hx - 30 * as - 10 * s, ay = fy + 6 * s;
    contactShadow(ctx, ax + 20 * as, ay + 4, 220 * as, 0.7); ttAnvil(ctx, ax, ay, as, t, o.heat ?? 0.7);
    const face = [ax + 30 * as, ay - 274 * as];
    // the iron on the anvil: a glowing bar (or a horseshoe bending, o.shoe 0..1), held by the tongs of the far hand
    const pose = ttForgePose(t, strikes, Object.assign({ ex: o.ex || TT_EX.work, heat: 1, turn: o.turn ?? 0.2 }, o.pose || {}));
    pose.tongs = null; const P = fig(ctx, fx, fy, s, E_, pose, o.Lt || LT_FIRE, t, 0.9);
    const heat = o.iron ?? 1, ic = mix('#ffe0a0', '#ff5a1a', 1 - heat * 0.85);
    // tongs from the far hand to the iron
    const th = P.handF, ix = face[0] - 20 * s, iy = face[1] - 6 * s;
    ctx.strokeStyle = '#1e1a18'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; for (const d of [-5, 5]) { ctx.beginPath(); ctx.moveTo(th[0], th[1] + d * s); ctx.quadraticCurveTo(lerp(th[0], ix, 0.5), lerp(th[1], iy, 0.5) + d * 1.5 * s, ix - 30 * s, iy + d * 0.6 * s); ctx.stroke(); }
    ctx.save(); ctx.translate(ix, iy); const bend = o.shoe ?? 0;
    ctx.strokeStyle = col(ic); ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-34 * s, 0);
    if (bend > 0) { const R = lerp(400, 60, bend) * s; ctx.arc(-34 * s + R * 0 + 110 * s, -R + 0, R, Math.PI / 2 + 0.55 * (1 - bend) + 0.3, Math.PI / 2 - (0.55 + 1.2 * bend), true); }
    else ctx.lineTo(190 * s, 0);
    ctx.stroke(); ctx.restore(); glow(ctx, ix + 80 * s, iy, 180 * s * heat, '#ff9a48', 0.5 * heat); glow(ctx, ix + 80 * s, iy, 50 * s, '#fff0c0', 0.5 * heat);
    // sparks and a flash where the hammer lands
    for (const st of strikes) if (t >= st && t < st + 1.1) ttSparks(ctx, hx, face[1] - 10 * s, t, st, o.sparks ?? 60, 3, s * 1.2);
    return { face, hit: P, pose };
}
function warmFx(ctx, t, x, y, k) { glow(ctx, x, y, 500, '#ff8a3a', 0.25 * k); }

// ---------------------------------------------------------------- 1 · THE HOOK (0 – 3.529)
// ECU, night. The dulcimer stutter makes his face muscles twitch one group at a time; the grin takes him over; he
// fights it and loses; the gasp; on the impact the frame flashes and cuts into the forge sparks.
const STUT = [0.0, 0.32, 0.666, 0.88], DESC = [1.322, 1.548, 1.764, 1.986, 2.204, 2.426, 2.644];
function hookFace(t, o = {}) {
    // V2: the face is already mid-contraction on frame 0 (note 0 is sampled 0.07 s in); each stutter note fires ONE
    // muscle group, hard and asymmetric, while the eyes stay full of fear the whole time (the contrast is the hook).
    const p = (i, lead = 0) => { const d = t - STUT[i] + lead; return d < 0 ? 0 : Math.exp(-d / 0.24) * (1 - Math.exp(-d / 0.025)); };
    const n0 = p(0, 0.07), n1 = p(1), n2 = p(2), n3 = p(3);
    const grin = smooth(span(t, 1.05, 2.1)), fight = smooth(span(t, 2.25, 2.55)) * (1 - smooth(span(t, 3.0, 3.26)));
    const desc = DESC.reduce((m, x) => Math.max(m, t >= x ? Math.exp(-(t - x) / 0.1) : 0), 0);   // each falling note: a jolt
    const ex = ttMix(TT_EX.unease, TT_EX.risus, grin * (1 - 0.3 * fight));
    // fear in the eyes from the first frame: wide, wet, the inner brows up, darting
    const fear = 0.75 + 0.25 * grin;
    ex.wide = clamp((ex.wide || 0) + 0.5 * fear + 0.3 * fight + 0.35 * n2); ex.browUp = clamp((ex.browUp || 0) + 0.55 * fear); ex.browIn = clamp((ex.browIn || 0) + 0.5 * fear + 0.5 * n1);
    ex.tear = 0.3 + 0.6 * smooth(span(t, 1.2, 2.8)); ex.sweat = 0.5 + 0.3 * grin;
    // note 0: the masseter clamps and the left cheek is yanked up (a one-sided tic)
    ex.clench = clamp((ex.clench || 0) + 1.0 * n0 + 0.35 * fight); ex.lock = Math.max(ex.lock || 0, 0.8 * n0, 0.6 * n1, grin);
    ex.asym = clamp((ex.asym || 0) + 0.9 * n0 - 0.8 * n1 + 0.25 * grin, -1, 1);
    ex.risus = clamp((ex.risus || 0) + 0.55 * n0 + 0.25 * n1 + 0.85 * n2 + 0.12 * desc); ex.cheek = clamp((ex.cheek || 0) + 0.7 * n0 + 0.5 * n2);
    // note 1: the brow knots and one eye squeezes (the other stays wide with fear)
    ex.openL = 1 - 0.45 * n1 + 0.15 * fear; ex.openR = 1.15 + 0.2 * n2;
    // note 2: the grin flashes across the whole mouth for an instant (teeth), then lets go
    ex.teethOnly = clamp((ex.teethOnly || 0) + 0.6 * n2);
    // note 3: the neck cords stand out, the chin lifts, the nostrils flare
    ex.neck = clamp((ex.neck || 0) + 0.9 * n3 + 0.3 * fight + 0.2 * n0); ex.flare = clamp((ex.flare || 0) + 0.8 * n3); ex.nostril = clamp(0.6 * n3);
    ex.pitch = -0.08 * n3; ex.veins = 0.35 * n3 + 0.45 * fight;
    ex.strain = clamp(fight + 0.3 * grin + 0.3 * n0); ex.jaw = 0.3 * fight * (0.5 + 0.5 * Math.sin(t * 23));
    const sacc = t < 1.2 ? (t < 0.24 ? -0.32 : t < 0.5 ? 0.38 : t < 0.8 ? -0.2 : 0.28) : 0.12 * Math.sin(t * 3.1);
    ex.lookX = sacc; ex.lookY = t < 1.2 ? 0.02 : -0.05;
    ex.spasm = 0.15 + 0.35 * fight + 0.3 * desc + 0.5 * Math.max(n0, n1, n2, n3);
    ex.lift = 0.7 * n0 + 0.3 * n2; ex.roll = 0.07 * n0 - 0.06 * n1 + 0.04 * n3; ex.yaw = 0.06 * n1 - 0.05 * n0;
    ex.blink = 0;
    const g = smooth(span(t, 3.269, 3.52)); ex.wide = clamp(ex.wide + 0.6 * g); ex.flare = clamp(ex.flare + g); ex.shoulders = 0.4 * g; ex.browUp = clamp(ex.browUp + 0.4 * g);
    return ex;
}
function nightECU(ctx, t, lt, ex, o = {}) {
    const camB = { x: 120 + lt * 8, y: -60, z: 1.35, r: 0 };
    soft(ctx, 'ecubg' + (o.key || ''), 6, c => { ttRoomW(c, t, camB, { candle: 1, op: o.op ?? 0.3 }); layer(c, camB, 1, () => ttNightstand(c, t, -30, 1600, 1.0, {})); });
    ctx.fillStyle = 'rgba(6,8,20,0.3)'; ctx.fillRect(0, 0, W, H);
    // candle bokeh at the left edge, the moon window glow at the right
    glow(ctx, 90, 980, 260, '#ffb060', 0.35 * (0.85 + 0.15 * fbm(t * 4, 2))); glow(ctx, 980, 420, 300, '#7a90e0', 0.18);
    const z = o.z ?? 2.08 + 0.1 * easeInOut(clamp(lt / 3.4), 2), hs = o.shake || { x: 0, y: 0, r: 0 };
    ctx.save(); ctx.translate(hs.x, hs.y); ctx.rotate(hs.r); ttFace(ctx, (o.x ?? 545) + fbm(t * 0.8, 5) * 6, (o.y ?? 800) + fbm(t * 0.7, 6) * 6, z, E_, ex, LT_NIGHT, t, { night: true }); ctx.restore();
    // a warm candle edge on his cheek that flickers
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 160, 820, 10, 520, [[0, `rgba(255,170,90,${0.16 * (0.8 + 0.2 * fbm(t * 5, 3))})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
shot(0, 3.529, (ctx, lt, t) => {
    const ex = hookFace(t), kick = STUT.reduce((m, x, i) => Math.max(m, t >= x - (i ? 0 : 0.07) ? Math.exp(-(t - x + (i ? 0 : 0.07)) / 0.09) : 0), 0);
    const hs = shake(t, 3 + 9 * kick + 10 * smooth(span(t, 2.3, 3.2)), 3, 16);
    nightECU(ctx, t, lt, ex, { shake: hs, key: 'h', z: 2.12 + 0.05 * kick + 0.1 * easeInOut(clamp(lt / 3.4), 2) });
}, { post: { grade: 'rgba(30,40,110,0.24)' }, name: 'hook ECU' });

// ---------------------------------------------------------------- 2 · FORGE, LOW ANGLE + TITLE (3.529 – 5.294)
// The flash from the hook becomes the spark burst of a hammer blow. Low camera: the anvil and the man tower.
shot(3.529, 5.294, (ctx, lt, t) => {
    const cam = { x: -60 + lt * 14, y: 200 - lt * 10, z: 1.18, r: -0.02 };
    ttForgeW(ctx, t, cam, { v: 'day', anvil: false });
    layer(ctx, cam, 1.0, () => { smithAtAnvil(ctx, t, 250, 1720, 0.98, STRIKES.filter(x => x < 7.1), { heat: 0.8, iron: 1, ex: TT_EX.work }); });
    ttForgeAir(ctx, t, cam, { v: 'day' });
    ttForgeFG(ctx, t, cam, 'tongs', 4);
}, { post: { grade: 'rgba(90,40,10,0.18)' }, name: 'forge low' });

// ---------------------------------------------------------------- 3 · INSERT: HAMMER, TONGS, HORSESHOE (5.294 – 7.059)
shot(5.294, 7.059, (ctx, lt, t) => {
    const cam = { x: 90 + lt * 10, y: 250 - lt * 12, z: 2.15 + lt * 0.06, r: 0.03 };
    soft(ctx, 'ins3', 3, c => ttForgeW(c, t, cam, { v: 'day', anvil: false }));
    const strikes = KICKS.filter(x => x >= 5.29 && x < 7.0), nb = strikes.filter(x => x <= t).length;
    layer(ctx, cam, 1.0, () => { smithAtAnvil(ctx, t, 250, 1720, 0.98, strikes, { heat: 0.9, iron: 1 - lt * 0.15, shoe: clamp(nb * 0.25 + 0.1), sparks: 80 }); });
    ttForgeAir(ctx, t, cam, { v: 'day' });
}, { post: { grade: 'rgba(90,40,10,0.18)' }, name: 'forge insert' });

// ---------------------------------------------------------------- 4 · LENA RUNS IN; HIS REAL SMILE (7.059 – 8.824)
shot(7.059, 8.824, (ctx, lt, t) => {
    // V2: closer and lower (the figures fill the frame); the poses are functions of time so figF can give the head a
    // lead over the body, the hands drag, the skirt and braids lag the run
    const cam = { x: -110 - lt * 24, y: 90, z: 1.22 + lt * 0.03, r: 0 };
    ttForgeW(ctx, t, cam, { v: 'day', anvil: false, fire: 0.8 });
    layer(ctx, cam, 1.0, () => {
        // Emil at the anvil: the hammer comes down to rest, he hears her, the head turns first, then the shoulders and
        // hips; he sets the hammer down and opens his free arm to her as his real smile breaks (7.957 leap)
        const emil = tt => { const l = tt - 7.059, turn = smooth(span(l, 0.2, 0.7)), open = smooth(span(tt, 7.95, 8.35)), smile = smooth(span(tt, 7.86, 8.15));
            const ex = ttMix(ttMix(TT_EX.work, { lookX: 0.4, browUp: 0.3 }, turn), TT_EX.laugh, smile * 0.85); ex.lookX = 0.35;
            const hamA = lerp(0.3, 1.45, smooth(span(l, 0, 0.5)));
            return ttIdlePose(tt, { turn: lerp(0.15, 0.55, turn), weight: -0.6 * turn, handN: [lerp(210, 120, turn), lerp(270, 310, turn)], handF: [lerp(40, 230, open), lerp(300, 60, open)], over: { hammer: { a: hamA, blur: 0 }, lean: -0.04 * open }, ex }); };
        const as = 0.98 * 1.62; contactShadow(ctx, 250 + 372 * 0.98 - 30 * as, 1730, 220 * as, 0.7); ttAnvil(ctx, 250 + 372 * 0.98 - 30 * as - 10, 1726, as, t, 0.5);
        figF(ctx, 250, 1720, 0.98, E_, emil, LT_FIRE, t);
        // Lena: from the bright doorway, running, braids flying; she slows into him (weight back on the last steps)
        const run = clamp(lt / 1.25), lx = lerp(1460, 720, easeOut(run, 1.6));
        const lena = tt => { const r = clamp((tt - 7.059) / 1.25), p = ttWalkPose(tt * 1.8, { dir: -1, cad: 1.35, step: 200 * (1 - 0.6 * r * r), ex: TT_EX.giggle, turn: 0.4, armK: 1.4 * (1 - 0.5 * r) }); p.lean = 0.12 * (1 - r) - 0.05 * smooth(span(r, 0.8, 1)); p.hx = (p.hx || 0); return p; };
        figF(ctx, lx, 1700, 0.92, LENA, lena, LT_DAY, t, { vx: -600 * (1 - run) });
    });
    ttForgeAir(ctx, t, cam, { v: 'day' });
    ttForgeFG(ctx, t, cam, 'chain', 4);
}, { post: { grade: 'rgba(110,70,30,0.14)' }, name: 'Lena runs in' });

// ---------------------------------------------------------------- 5 · THE NOSE BOOP, LAUGHING TOGETHER (8.824 – 10.588), V2
// A two-shot of the faces (he kneels to her height), 3/4 toward each other, eye contact. 0.0–0.38 his sooty index
// finger travels to her nose (anticipation: it pulls back first); boop on the kick at 9.265; her nose wrinkles, she
// grabs his finger with her whole hand; she bursts out laughing first and his laugh follows 0.12 s later (eyes crinkle);
// both heads bob on the beat, hers tips toward him. A soot dot stays on her nose. The forge is soft behind them, the
// anvil horn blurred in the near foreground. Reused (golden, slower) as the memory in shot 30.
function famTwoShot(ctx, t, lt, o = {}) {
    const Lt = o.Lt || LT_FIRE, LtL = o.LtL || LT_DAY, mem = !!o.memory, cam = { x: 130 + lt * 10, y: 60, z: 1.5, r: 0 };
    soft(ctx, 'fam2bg' + (mem ? 'm' : ''), 7, c => ttForgeW(c, t, cam, { v: mem ? 'memory' : 'day', anvil: false, fire: 1 }));
    ctx.fillStyle = 'rgba(30,14,6,0.18)'; ctx.fillRect(0, 0, W, H);
    glow(ctx, 120, 700, 600, '#ff8a3a', 0.22 * (0.9 + 0.1 * fbm(t * 4, 3)));        // the fire, off left: their key light
    const BT = o.boop ?? 0.44, pre = smooth(span(lt, 0.0, 0.22)), go = easeOut(clamp((lt - 0.22) / (BT - 0.22)), 2.2), held = lt >= BT;
    const grab = smooth(span(lt, BT + 0.05, BT + 0.25)), lL = smooth(span(lt, BT + 0.1, BT + 0.3)), lE = smooth(span(lt, BT + 0.22, BT + 0.45));
    const beat = 60 / 136, bob = k => Math.abs(Math.sin((t - 8.824) * Math.PI / beat + k));
    const ft = mem ? 0.35 : 0;   // the memory starts mid-laugh
    // Lena (right): head tips toward him as she laughs; her eyes on his face, then shut tight with laughter
    const exL = ttMix(ttMix(TT_EX.content, { lookX: -0.45, lookY: -0.12, browUp: 0.3 }, 1), TT_EX.giggle, Math.max(lL, ft));
    exL.yaw = -0.36; exL.roll = -0.06 * Math.max(lL, ft) - 0.03 * bob(0.3) * lL; exL.bob = bob(0.2) * Math.max(lL, ft);
    if (held && lt < BT + 0.2) { const q = 1 - (lt - BT) / 0.2; exL.squint = clamp((exL.squint || 0) + 0.8 * q); exL.nostril = 0.8 * q; exL.browDown = 0.4 * q; exL.blink = 0.6 * q; }
    const lx = 790, ly = 790 + 10 * Math.max(lL, ft);
    ttFace(ctx, lx, ly, 0.82, LENA, exL, LtL, t);
    if (lt >= BT || mem) { ctx.fillStyle = 'rgba(40,28,22,0.45)'; ellipse(ctx, lx - 30, ly + 24, 6, 5); ctx.fill(); }   // the soot dot
    // Emil (left), kneeling: turned to her; his attention on her the whole time
    const exE = ttMix(ttMix(TT_EX.content, { lookX: 0.42, lookY: 0.08, smile: 0.5, cheek: 0.3 }, 1), TT_EX.laugh, Math.max(lE, ft));
    exE.yaw = 0.34; exE.bob = 0.6 * bob(0) * Math.max(lE, ft); exE.roll = 0.04 * Math.max(lE, ft); exE.pitch = 0.04;
    exE.browUp = clamp((exE.browUp || 0) + 0.35 * pre * (1 - lE));     // the mock-serious "ready?" before the boop
    ttFace(ctx, 330, 820, 1.08, E_, exE, Lt, t);
    // his hand: index finger out, pulls back (anticipation), travels to her nose, presses (a tiny squash), stays as
    // she grabs it; the soot on the finger and the knuckles
    const tip = [lx - 30, ly + 22], back_ = [470, 1260], start = [430, 1500];
    let hx, hy; if (lt < 0.22) { hx = lerp(start[0], back_[0], pre); hy = lerp(start[1], back_[1], pre); } else { hx = lerp(back_[0], tip[0] - 52, go); hy = lerp(back_[1], tip[1] + 70, go); }
    if (held) { const dn = smooth(span(lt, BT + 0.2, BT + 0.55)); hx += 4 * Math.sin((lt - BT) * 30) * Math.exp(-(lt - BT) / 0.15) - 40 * dn; hy += 3 * bob(0) * lE + 190 * dn; }
    if (mem) { hx = tip[0] - 92; hy = tip[1] + 260; }
    const hs = 0.8, rot = 0.55 + 0.1 * go;
    armIK(ctx, ttShoulder(330, 820, 1.08, E_, 1), hx, hy, hs, 1, E_.skin, Lt, { curl: 0.85, spread: 0, wiggle: [-0.85, 0, 0, 0] }, SL_EMIL, '#b8ac90', BEND_E, 240, 300);   // foreshortened: the arm reaches toward the camera   // V3: from his shoulder
    ctx.fillStyle = 'rgba(30,22,18,0.35)'; ellipse(ctx, hx + 16, hy - 40, 26, 18); ctx.fill();   // soot on the knuckles
    // her hand closes round his finger (her small fist on top of it), the arm from the lower right
    if (grab > 0 || mem) { const g = mem ? 1 : grab; armIK(ctx, ttShoulder(lx, ly, 0.82, LENA, -1), lerp(lx - 60, hx + 60, easeOut(g, 2)), lerp(ly + 470, hy - 50, easeOut(g, 2)), 0.5, -1, LENA.skin, LtL, { curl: lerp(0.3, 0.92, g), spread: 0 }, SL_LENA, '#e8e0d0', BEND_L); }   // V3: from her shoulder
    // foreground: the anvil horn and a hanging chain, very soft; dust motes in the window light
    soft(ctx, 'fam2fg' + (mem ? 'm' : ''), 9, c => { c.strokeStyle = '#2a2420'; c.lineWidth = 18; for (let k = 0; k < 10; k++) { c.beginPath(); c.ellipse(1010 + Math.sin(t * 0.8) * 4, k * 60, 16, 30, 0, 0, TAU); c.stroke(); } });
    ttMotes(ctx, t, 0, 0, W, H, 30, mem ? '#ffe8c0' : '#ffe0b0', 0.4, 5);
}
// V3: a whole arm from its shoulder: upper-arm sleeve -> elbow -> forearm + hand (armHand), solved with 2-bone IK
// (core.js ik), so an arm never floats free of its body. sh = shoulder joint [x, y]; (hx, hy) = hand origin; s = hand
// scale; bend = +-1 picks the elbow side. Lu/Lf = upper arm / elbow-to-hand length at s = 1.
let BEND_E = -1, BEND_L = 1;
function ttShoulder(x, y, s, P, sd) { const shW = (P.child ? 250 : 330) * (P.female ? 0.95 : 1.1); return [x + sd * 0.74 * shW * s, y + 395 * s]; }
function armIK(ctx, sh, hx, hy, s, side, S, Lt, o, sleeve, cuff, bend = 1, Lu = 330, Lf = 390) {
    const [ex, ey, hx2, hy2] = ik(sh[0], sh[1], hx, hy, Lu * s, Lf * s, bend);
    const dx = ex - hx2, dy = ey - hy2, d = Math.hypot(dx, dy) || 1, rot = Math.atan2(-dx, dy);
    const ux = ex - sh[0], uy = ey - sh[1], ul = Math.hypot(ux, uy) || 1, nx = -uy / ul, ny = ux / ul;
    ctx.fillStyle = lg(ctx, sh[0] - nx * 74 * s, sh[1] - ny * 74 * s, sh[0] + nx * 74 * s, sh[1] + ny * 74 * s, [[0, ttD(sleeve, 0.55)], [0.5, sleeve], [1, ttD(sleeve, 0.45)]]);
    tube(ctx, sh[0], sh[1], ex, ey, 70 * s, 60 * s, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = sleeve; ellipse(ctx, ex, ey, 62 * s, 62 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3 * s; for (let k = 0; k < 3; k++) { const f = 0.62 + k * 0.12; ctx.beginPath(); ctx.moveTo(sh[0] + ux * f - nx * 40 * s, sh[1] + uy * f - ny * 40 * s); ctx.quadraticCurveTo(sh[0] + ux * (f + 0.06), sh[1] + uy * (f + 0.06), sh[0] + ux * f + nx * 46 * s, sh[1] + uy * f + ny * 46 * s); ctx.stroke(); }
    armHand(ctx, hx2, hy2, s, rot, side, S, Lt, Object.assign({}, o, { armLen: d / s - 20 }), sleeve, cuff);
    return { elbow: [ex, ey], hand: [hx2, hy2], rot };
}
shot(8.824, 10.588, (ctx, lt, t) => { famTwoShot(ctx, t, lt, {}); }, { post: { grade: 'rgba(110,70,30,0.14)' }, name: 'the nose boop' });

// ---------------------------------------------------------------- 6 · THE NAIL (10.588 – 12.353)
// floor level behind a plank: the boot comes down on a kick onto a rusty nail; a jerk; dust; restraint (no blood)
const STEP_T = 11.029;
// a work boot in profile (toe to +x), drawn with its trouser leg: leather shaft, laces and eyelets, toe cap, welt,
// heel block; key light from the left (the forge), a rim on the right. Origin at the sole under the ball of the foot.
function bigBoot(ctx, x, y, s, rot, lit = 0.6, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const ink = '#1a100a';
    // trouser leg (wool, dark grey-brown) from far above down over the boot top, with folds that break on the shaft
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, '#5a4a3e'], [0.45, '#3c3028'], [1, '#1c1612']]); ctx.beginPath(); ctx.moveTo(-96, -1400); ctx.lineTo(92, -1400); ctx.lineTo(98, -330); ctx.quadraticCurveTo(10, -300, -104, -318); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(14,10,8,0.55)'; ctx.lineWidth = 4; for (const [x0, y0, x1, y1] of [[-40, -1300, -30, -700], [30, -900, 50, -420], [-70, -560, -20, -360], [60, -620, 20, -350]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 20, (y0 + y1) / 2, x1, y1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,190,120,0.12)'; ctx.fillRect(-96, -1400, 40, 1070);
    // the boot: shaft + vamp + toe as one leather shape
    ctx.fillStyle = lg(ctx, -120, -300, 300, 40, [[0, '#6a4a30'], [0.35, '#4a3020'], [0.75, '#2e1e14'], [1, '#160e08']]);
    ctx.beginPath(); ctx.moveTo(-92, -330); ctx.lineTo(84, -340); ctx.quadraticCurveTo(92, -200, 96, -150); ctx.quadraticCurveTo(180, -128, 262, -86); ctx.quadraticCurveTo(318, -60, 316, -16); ctx.lineTo(-96, -10); ctx.quadraticCurveTo(-112, -110, -100, -200); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    // toe cap seam, heel counter seam, shine on the toe and the shaft
    ctx.strokeStyle = 'rgba(20,12,6,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(200, -108); ctx.quadraticCurveTo(220, -50, 214, -14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-96, -150); ctx.quadraticCurveTo(-30, -130, -10, -14); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,160,0.3)'; ellipse(ctx, 262, -66, 40, 12, -0.4); ctx.fill(); ctx.fillStyle = 'rgba(255,214,160,0.16)'; ellipse(ctx, -60, -240, 14, 70, 0.05); ctx.fill();
    // creases across the instep
    ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(98 + k * 18, -146 + k * 6); ctx.quadraticCurveTo(110 + k * 18, -110, 104 + k * 22, -70); ctx.stroke(); }
    // laces: eyelets up the front of the shaft and criss-cross lacing
    for (let k = 0; k < 6; k++) { const yy = -170 - k * 30; ctx.fillStyle = '#b89a60'; ellipse(ctx, 74, yy, 5, 5); ctx.fill(); ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(74, yy); ctx.lineTo(96, yy - 18); ctx.stroke(); }
    // welt and sole, heel block (with hobnails)
    ctx.fillStyle = '#2a1c12'; ctx.beginPath(); ctx.moveTo(-104, -14); ctx.lineTo(322, -18); ctx.quadraticCurveTo(334, -4, 322, 8); ctx.lineTo(-104, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#120c08'; ctx.fillRect(-100, 8, 120, 40); ctx.fillRect(120, 8, 196, 18); ctx.strokeStyle = 'rgba(200,170,120,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-100, 8); ctx.lineTo(316, 6); ctx.stroke();
    ctx.fillStyle = 'rgba(200,190,170,0.6)'; for (let k = 0; k < 5; k++) { ellipse(ctx, -86 + k * 22, 46, 4, 3); ctx.fill(); }
    // rim light on the back edge
    ctx.strokeStyle = 'rgba(255,200,140,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-94, -320); ctx.quadraticCurveTo(-112, -110, -98, -16); ctx.stroke();
    ctx.restore(); }
shot(10.588, 12.353, (ctx, lt, t) => {
    // floor level: the camera lies on the forge floor among scraps; the anvil base and the fire glow far behind (soft)
    const d = t - STEP_T, hit = d >= 0 ? Math.exp(-d / 0.12) : 0, cam = { x: 330 + lt * 18, y: 860, z: 1.9, r: 0 };
    soft(ctx, 'nailbg', 7, c => { ttForgeW(c, t, cam, { v: 'day', anvil: false, fire: 1 }); });
    ctx.fillStyle = 'rgba(20,10,4,0.35)'; ctx.fillRect(0, 0, W, H);
    glow(ctx, 160, 700, 520, '#ff8a3a', 0.28 * (0.9 + 0.1 * fbm(t * 5, 2)));
    const py = 1180, sh = shake(t, 16 * hit, 2);
    ctx.save(); ctx.translate(sh.x, sh.y);
    // the floor: packed earth with cinders, a loose board with the nail, scrap and dropped horseshoe nails
    ctx.fillStyle = lg(ctx, 0, py - 60, 0, H, [[0, '#3a2a1e'], [0.3, '#2a1d14'], [1, '#0e0906']]); ctx.fillRect(0, py - 60, W, H);
    const r = rngFrom(31); for (let k = 0; k < 160; k++) { const yy = py - 50 + Math.pow(r(), 1.6) * 760, xx = r() * W, sz = (1 + (yy - py) / 300) * (1.5 + r() * 3); ctx.fillStyle = r() < 0.5 ? 'rgba(10,6,4,0.6)' : 'rgba(120,90,60,0.35)'; ellipse(ctx, xx, yy, sz * 1.6, sz * 0.7); ctx.fill(); }
    for (let k = 0; k < 7; k++) { const xx = 60 + r() * 960, yy = py + 30 + r() * 420, a = r() * 3; ctx.save(); ctx.translate(xx, yy); ctx.rotate(a); ctx.strokeStyle = '#3a3836'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke(); ctx.fillStyle = '#4a4846'; ctx.fillRect(-22, -5, 7, 10); ctx.restore(); }
    ctx.save(); ctx.translate(880, py + 170); ctx.rotate(-0.2); ctx.strokeStyle = '#2e2a28'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 70, 0.4, Math.PI * 2 - 0.4); ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,130,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 80, 3.6, 5.2); ctx.stroke(); ctx.restore();
    // the board (an old crate slat) and the nail standing up out of it: rusted, bent, crisp
    ctx.fillStyle = lg(ctx, 0, py - 30, 0, py + 50, [[0, '#7a5a38'], [1, '#3a2614']]); ctx.beginPath(); ctx.moveTo(140, py - 6); ctx.lineTo(1000, py - 40); ctx.lineTo(1010, py + 20); ctx.lineTo(150, py + 56); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a100a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,18,8,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(150, py + 6 + k * 12); ctx.lineTo(1004, py - 28 + k * 12); ctx.stroke(); }
    const nx = 560, ny = py - 14;
    ctx.strokeStyle = lg(ctx, nx, ny - 130, nx, ny, [[0, '#9a5a28'], [0.4, '#7a3c18'], [1, '#3a2010']]); ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 6, ny - 110); ctx.quadraticCurveTo(nx + 10, ny - 132, nx + 26, ny - 134); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,160,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx - 3, ny - 6); ctx.lineTo(nx + 2, ny - 108); ctx.stroke();
    ctx.fillStyle = 'rgba(170,80,30,0.65)'; for (let k = 0; k < 7; k++) { ellipse(ctx, nx + 2 + hash(k) * 6, ny - 18 - k * 15, 6, 3.5); ctx.fill(); }
    if (d < 0) glow(ctx, nx + 14, ny - 120, 70, '#ffd8a0', 0.3 + 0.2 * Math.sin(t * 9));   // a glint warns us
    // the boot: hangs in anticipation, drops on the kick, the weight goes in, then jerks up and back off the nail
    const down = d < 0 ? easeIn(clamp((t - (STEP_T - 0.42)) / 0.42), 2.2) : 1, jerk = d > 0.06 ? easeOut(clamp((d - 0.06) / 0.28), 2) : 0;
    const by = lerp(py - 820, ny + 4, down) - jerk * 190, bx = 430 + 30 * down - jerk * 150, rot = -0.08 + 0.08 * down + 0.3 * jerk;
    contactShadow(ctx, bx + 120, ny + 30, 260 * (0.5 + 0.5 * down), 0.5 * down);
    bigBoot(ctx, bx, by, 1.0, rot);
    // the other boot planted behind (softer, darker)
    soft(ctx, 'nailfg', 3, c => { bigBoot(c, 830, py - 26, 0.86, 0.02); c.fillStyle = 'rgba(10,6,4,0.35)'; c.fillRect(600, 0, 480, py); });
    if (d > 0 && d < 0.6) { const q = rngFrom(5); for (let k = 0; k < 30; k++) { const a = Math.PI + q() * Math.PI, sp = 200 + q() * 520; ctx.fillStyle = `rgba(170,140,110,${0.55 * (1 - d / 0.6)})`; ellipse(ctx, nx + Math.cos(a) * sp * d, ny + Math.sin(a) * sp * d * 0.4 + 300 * d * d, 3 + q() * 5, 3 + q() * 4); ctx.fill(); } }
    ctx.restore();
    flash(ctx, 0.14 * hit, '255,230,210');
}, { post: { grade: 'rgba(80,40,20,0.2)' }, name: 'the nail' });

// ---------------------------------------------------------------- 7 · HE WAVES IT OFF (12.353 – 14.118)
shot(12.353, 14.118, (ctx, lt, t) => {
    const fill = smooth(span(t, 13.677, 14.1)), cam = { x: 120 - 230 * fill, y: lerp(300, 690, fill), z: 1.3 + 0.75 * fill, r: 0 };
    ttForgeW(ctx, t, cam, { v: 'day', anvil: false, fire: 0.7 });
    layer(ctx, cam, 1.0, () => {
        // the bench: Emil sitting, rubbing his boot; he looks up and waves it off with a grin ("it's nothing"); Lena,
        // standing close, frowns and shifts her weight; on the fill the camera dives to the boot
        ttBeam(ctx, 180, 1450, 520, 34, '#4a2e18', 0.8, 5); for (const lx_ of [210, 640]) ttBeam(ctx, lx_, 1484, 28, 220, '#3a2414', 0.5, lx_, true);
        const emil = tt => { const l = tt - 12.353, up = smooth(span(l, 0.1, 0.4)), wave = Math.sin(l * 9) * smooth(span(l, 0.25, 0.5)) * (1 - smooth(span(l, 1.1, 1.3)));
            const exE = ttMix(ttMix(TT_EX.pain, TT_EX.content, up), { smile: 0.6, cheek: 0.3, browIn: 0.35, squint: 0.3, asym: 0.4 }, 0.6 * up); exE.lookX = 0.35 * up; exE.lookY = 0.3 * (1 - up) + 0.1;
            return Object.assign(ttIdlePose(tt, { turn: 0.45, ex: exE, handN: [lerp(260, 230, up) + 30 * wave, lerp(380, -10, up) + 20 * wave], handF: [260, 420] }), { sit: 1, lean: 0.12 * (1 - up) }); };
        figF(ctx, 360, 1720, 0.96, E_, emil, LT_FIRE, t);
        const lena = tt => { const l = tt - 12.353, exL = ttMix(TT_EX.neutral, TT_EX.fear, 0.45); exL.lookX = -0.4; exL.lookY = 0.15; exL.frown = 0.6;
            return ttIdlePose(tt, { dir: -1, turn: 0.5, ex: exL, weight: 0.5 * Math.sin(l * 2.2), handN: [40, 120], handF: [-10, 140] }); };
        figF(ctx, 840, 1730, 0.96, LENA, lena, LT_DAY, t);
    });
    ttForgeAir(ctx, t, cam, { v: 'day' });
    ttForgeFG(ctx, t, cam, 'tongs', 4);
}, { post: { grade: 'rgba(100,60,30,0.16)' }, name: 'waves it off' });

// ---------------------------------------------------------------- 8 · INSIDE THE WOUND (14.118 – 17.647), V2: two set-ups
// 8a (14.118 – 15.882) wide, travelling down the puncture channel with the spores; 8b (15.882 – 17.647) a macro on
// the airless pocket from a tilted angle, the back tissue thrown out of focus: the spore coats crack, rods grow, and
// on the 17.206 ping the toxin glows and starts to leave.
shot(14.118, 15.882, (ctx, lt, t) => {
    const U = (t - 14.118) / 3.529, cam = { x: 40 * Math.sin(lt * 0.5) - 60, y: lerp(-260, 40, easeInOut(lt / 1.765, 2)), z: lerp(0.95, 1.1, lt / 1.765), r: 0.02 * Math.sin(lt * 0.7) };
    ttMicroM(ctx, t, cam, { u: U, ping: (17.206 - 14.118) / 3.529 });
}, { post: { grade: 'rgba(110,30,40,0.12)', grain: 0.06 }, name: 'micro: the channel' });
shot(15.882, 17.647, (ctx, lt, t) => {
    const U = (t - 14.118) / 3.529, q = easeInOut(lt / 1.765, 2), cam = { x: lerp(-130, -110, q), y: lerp(380, 420, q), z: lerp(2.05, 2.3, q), r: lerp(-0.16, -0.1, q) };
    ttMicroM(ctx, t, cam, { u: U, ping: (17.206 - 14.118) / 3.529 });
    // depth of field: the edges go soft (a lens vignette of blur), so the eye stays on the pocket
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 540, 900, 300, 1100, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(90,40,60,1)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    flash(ctx, 0.25 * pls([17.206], t, 0.08), '255,120,90');
}, { post: { grade: 'rgba(110,30,40,0.12)', grain: 0.06 }, name: 'micro: germination' });

// ---------------------------------------------------------------- 9 · THE NERVE (17.647 – 21.176), V2: three set-ups
// 9a (17.647 – 19.412) wide: the toxin climbs the motor nerve from the muscle into the cord; 9b (19.412 – 20.900)
// close on the blue "relax" synapse as it jams (the ping at 20.735 locks it); 9c (20.900 – 21.176) a match dissolve
// from the red-glowing soma to Emil's jaw muscle clamping shut in the firelight: the inside becomes the outside.
shot(17.647, 19.412, (ctx, lt, t) => {
    const U = (t - 17.647) / 3.529, cam = { x: lerp(160, 60, easeInOut(lt / 1.765, 2)), y: lerp(300, 200, easeInOut(lt / 1.765, 2)), z: lerp(0.92, 1.0, lt / 1.765), r: 0 };
    ttNerveM(ctx, t, cam, { u: U });
}, { post: { grade: 'rgba(30,40,110,0.16)', grain: 0.06 }, name: 'nerve: the toxin climbs' });
function jawLink(ctx, t, a) {   // Emil's face, 3/4, the masseter glowing as it locks (used for the dissolve)
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#140a08'; ctx.fillRect(0, 0, W, H); glow(ctx, 160, 800, 700, '#ff8a3a', 0.3);
    const ex = ttMix(TT_EX.stiff, { lock: 1, clench: 0.9, strain: 0.6, lookX: 0.2, wide: 0.4, browIn: 0.5 }, 1); ex.yaw = 0.32;
    ttFace(ctx, 520, 760, 2.2, E_, ex, LT_FIRE, t);
    const pulse = 0.6 + 0.4 * Math.sin(t * 26); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 330, 1010, 10, 200, [[0, `rgba(255,70,40,${0.5 * pulse})`], [1, 'rgba(255,70,40,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.restore(); }
shot(19.412, 21.176, (ctx, lt, t) => {
    const U = (t - 17.647) / 3.529, q = easeInOut(clamp(lt / 1.3), 2), cam = { x: lerp(-180, -250, q), y: lerp(-80, -160, q), z: lerp(2.0, 2.6, q), r: 0.06 };
    ttNerveM(ctx, t, cam, { u: U });
    flash(ctx, 0.2 * pls([20.735], t, 0.08), '255,110,80');
    const d = smooth(span(t, 20.9, 21.1)); if (d > 0) jawLink(ctx, t, d);
}, { post: { grade: 'rgba(30,40,110,0.16)', grain: 0.06 }, name: 'nerve: the synapse jams → jaw' });



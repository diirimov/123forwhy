// ============================================================================
// HYDROPHOBIA V2 · PART D · 47.826 – 61.739 s : the island-wide epidemic, the clinic, the 104, prevention, the loop.
// Music: kempur 47.826, fill 50.87, GONG 51.304, angsel 54.13/54.456, kempur 54.783, riser 56.957, fill 57.391,
// fill 59.13, GONG + FINAL HIT 60.0, the last four drops 60.87 / 61.087 / 61.304 / 61.522, loop to 0.
// Facts: Putra et al. 2013 (EID): rabies confirmed in 221 villages by Sept 2010. Susilawathi et al. 2012 (BMC Inf Dis):
// 104 clinically diagnosed human cases Nov 2008 – Nov 2010, all fatal. The first cases were on the Bukit peninsula
// (south); how the virus reached the island is not known.
// ============================================================================
'use strict';
// Bali, stylised (west to east, Bukit peninsula at the south), in a 1000 × 600 box
const BALI = [[0, 300], [80, 262], [180, 246], [300, 232], [420, 214], [540, 186], [640, 160], [740, 148], [830, 160], [900, 196], [960, 236], [1000, 292], [972, 350], [920, 392], [850, 430], [780, 470], [710, 512], [650, 548], [610, 590], [600, 640], [640, 690], [590, 724], [520, 712], [500, 676], [530, 634], [470, 590], [400, 540], [300, 470], [190, 404], [80, 352]];
function inBali(x, y) { let c = false; for (let i = 0, j = BALI.length - 1; i < BALI.length; j = i++) { const [xi, yi] = BALI[i], [xj, yj] = BALI[j]; if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const HP_VILL = (() => { const r = rngFrom(221), v = []; while (v.length < 150) { const x = r() * 1000, y = 140 + r() * 600; if (inBali(x, y)) v.push([x, y, r()]); } return v; })();
// the island at night from high above (oblique): sea, coast glow, Agung, village lights; inf (0..1) turns villages red,
// spreading outward from the south (Bukit)
function hpIsland(ctx, t, inf, o = {}) {
    ctx.save(); ctx.translate(o.x ?? 40, o.y ?? 700); ctx.scale(o.s ?? 1, (o.s ?? 1) * (o.squash ?? 1.1));
    // sea with moonlit swell
    ctx.fillStyle = rg(ctx, 500, 400, 50, 1400, [[0, '#14203a'], [1, '#04060e']]); ctx.fillRect(-800, -1200, 2600, 3000);
    ctx.strokeStyle = 'rgba(140,170,230,0.10)'; ctx.lineWidth = 2; for (let k = 0; k < 40; k++) { const y = -500 + k * 40; ctx.beginPath(); for (let x = -600; x <= 1600; x += 40) ctx.lineTo(x, y + Math.sin(x / 90 + t + k) * 4); ctx.stroke(); }
    const path = () => { ctx.beginPath(); BALI.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = 'rgba(120,170,255,0.6)'; ctx.shadowBlur = 40; path(); ctx.fillStyle = '#0e1a14'; ctx.fill(); ctx.restore();
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = rg(ctx, 760, 230, 10, 500, [[0, '#2a3a2a'], [1, '#0a140e']]); ctx.fillRect(-100, 0, 1200, 900);
    // ridges and Agung / Batur
    for (const [mx, my, mr] of [[770, 230, 90], [640, 220, 60], [420, 280, 70]]) { ctx.fillStyle = rg(ctx, mx - 20, my - 20, 5, mr, [[0, '#4a5048'], [1, 'rgba(20,30,24,0)']]); ellipse(ctx, mx, my, mr * 1.4, mr); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(160,200,255,0.55)'; ctx.lineWidth = 3; path(); ctx.stroke();
    // villages: warm lights; red when infected (front spreads from the south peninsula at (560, 690))
    const front = inf * 900;
    for (const [x, y, r] of HP_VILL) {
        const d = Math.hypot(x - 560, (y - 690) * 1.3) + r * 160, k = clamp((front - d) / 60);
        const pulse = decayFrom('drop_melody', t + r * 0.2, 0.2) * k;
        glow(ctx, x, y, 22 + 30 * k + 30 * pulse, k > 0.5 ? '#ff2a1a' : '#ffc070', 0.6 + 0.3 * pulse);
        ctx.fillStyle = k > 0.5 ? '#ff6a50' : '#fff0c8'; ellipse(ctx, x, y, 4 + 2 * k, 4 + 2 * k); ctx.fill();
    }
    ctx.restore();
}

// ---------------------------------------------------------------- 47.826 – 49.565  KEMPUR · the island at night: villages turn red on the drops
shot(47.826, 49.565, (ctx, tl, t) => {
    const u = span(t, 47.826, 49.565), inf = 0.1 + 0.55 * easeIn(u, 1.3) + 0.04 * countEv('drop_melody', 47.826, t);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.12 }]], tl, t, { drift: 3 });
    L(ctx, c, 1.0, () => { hpIsland(ctx, t, inf, { x: 40, y: 560, s: 1.0, squash: 1.25 });
        // clouds drifting over, close to the lens
        fogLayer(ctx, t, 300, 300, '#20283c', 0.4, 30, 5); fogLayer(ctx, t, 1700, 300, '#20283c', 0.5, 40, 6); });
    // a thin label for the first cases (south)
    ctx.save(); ctx.globalAlpha = clamp((t - 48.1) / 0.3) * (1 - clamp((t - 49.4) / 0.2)); ctx.font = '700 34px Inter'; ctx.fillStyle = '#ffb0a0'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText('FIRST CASES · LATE 2008', 640, 1530); ctx.fillText('FIRST CASES · LATE 2008', 640, 1530); ctx.restore();
}, { post: { grade: 'rgba(30,30,90,0.12)', vig: 1.05 } });

// ---------------------------------------------------------------- 49.565 – 51.304  low over a village street: doors closing, children pulled inside; the count lands on 221 at the fill
shot(49.565, 51.304, (ctx, tl, t) => {
    const c = hpCam([[0, { x: -100, y: -200, z: 1.15 }], [1.739, { x: 100, y: 0, z: 1.0 }]], tl, t, { drift: 4 });
    setStreet(ctx, t, c, { tod: 'night', near: false });
    L(ctx, c, 1.0, () => {
        const k = easeOut(span(t, 49.7, 50.6), 2);
        // a mother pulling her son toward the gate on the left; a man herding a dog away with a stick on the right
        hpFig(ctx, bali(901, { male: false }), HPOSE(901, { style: 'march', vx: -400, x: lerp(520, 200, k), y: 1500, s: 0.8, light: LT.nightB, emo: 'fear', emoK: 0.8, look: -1, after: (p) => { p.armR = { ik: [130, 40], bend: -1 }; p.handR = H_GRIP; p.flip = true; } }), t);
        hpFig(ctx, bali(902, { child: true, male: true }), HPOSE(902, { style: 'march', vx: -400, x: lerp(640, 330, k), y: 1520, s: 0.8, light: LT.nightB, emo: 'fear', flip: true, after: (p) => { p.armL = { ik: [-110, 0], bend: 1 }; } }), t);
        hpFig(ctx, bali(903, { male: true }), HPOSE(903, { x: 860, y: 1600, s: 0.85, light: LT.nightB, emo: 'anger', emoK: 0.7, look: 1, after: (p, tt) => { const h = decayFrom('clap', tt, 0.2); p.armR = { ik: [140, -40 - 60 * h], bend: -1 }; p.handR = Object.assign({}, H_GRIP, { prop: 'staff' }); } }), t);
        hpDog(ctx, 1040, 1680, 0.5, t, { dir: 1, phase: 0.3, moving: 0, head: 0.1, snarl: 0.7, ears: -0.4, hackles: 1, drool: 0.8, eye: 0.6, rim: '#a8c0ff' });
    });
    // the gate doors swing shut on the fill (50.87)
    const sh = easeIn(span(t, 50.6, 50.87), 2);
    L(ctx, c, 0.78, () => { if (sh > 0) { ctx.fillStyle = '#2a1408'; ctx.fillRect(90 - 35 * 0.62, 1330 - 0.62 * 260, 70 * 0.62 * sh, 200 * 0.62); } });
    // the count (top of frame, clear of the caption)
    const n = Math.round(221 * easeOut(span(t, 49.6, 50.87), 2.5)), land = decayFrom('kendang_fill', t, 0.3) * (t >= 50.87 ? 1 : 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.translate(540, 330); const sc = 1 + 0.15 * land; ctx.scale(sc, sc);
    ctx.font = '900 190px Inter'; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = '#ff5a46'; ctx.fillText(String(n), 0, 0);
    ctx.font = '800 46px Inter'; ctx.lineWidth = 10; ctx.strokeText('VILLAGES', 0, 70); ctx.fillStyle = '#fff'; ctx.fillText('VILLAGES', 0, 70);
    ctx.restore();
}, { post: { grade: 'rgba(40,40,120,0.16)', vig: 1.0 } });

// ---------------------------------------------------------------- 51.304 – 53.043  GONG · the hospital corridor: families waiting, a nurse walking on the kicks
shot(51.304, 53.043, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: -30, z: 1.1 }]], tl, t, { drift: 3 });
    setClinic(ctx, t, c, {});
    L(ctx, c, 1.0, () => {
        const ppl = [];
        // two rows of waiting families on both sides (seated = kneeling crouch), staggered
        [[911, 120, 1500, 0.62], [912, 230, 1440, 0.55], [913, 860, 1460, 0.58], [914, 960, 1520, 0.64], [915, 330, 1330, 0.45], [916, 740, 1330, 0.45], [917, 60, 1700, 0.8], [918, 1020, 1720, 0.82]].forEach(([sd, x, y, s], i) =>
            ppl.push({ ch: bali(sd, { male: i % 2 === 0, child: i === 4 }), y, pose: HPOSE(sd, { x, y, s, light: LT.clinic, emo: i % 3 ? 'worry' : 'grief', emoK: 0.8, look: x < 540 ? 1 : -1, after: (p) => { if (i % 2) { p.armL = { ik: [-20, -40], bend: 1 }; p.handL = H_CUP; } } }) }));
        // the nurse walking toward camera down the middle, steps on the kicks
        ppl.push({ ch: HPC.nurse, y: lerp(1300, 1640, span(t, 51.3, 53.0)), pose: HPOSE(31, { style: 'march', x: 560, y: lerp(1300, 1640, span(t, 51.3, 53.0)), s: lerp(0.55, 0.9, span(t, 51.3, 53.0)), light: LT.clinic, emo: 'stern', emoK: 0.6, after: (p) => { p.mask = true; } }) });
        hpCrowd(ctx, t, ppl);
    });
}, { post: { grade: 'rgba(40,80,70,0.12)', vig: 0.95 } });

// ---------------------------------------------------------------- 53.043 – 54.783  the isolation room: Ayu at the bed; the masked nurse turns on the angsel
shot(53.043, 54.783, (ctx, tl, t) => {
    const turn = easeOut(span(t, 54.13, 54.3), 3);
    const c = hpCam([[0, { x: 40, y: 0, z: 1.05 }], [1.739, { x: -40, y: 0, z: 1.0 }]], tl, t, { drift: 2 });
    setClinic(ctx, t, { x: c.x, y: c.y - 200, z: c.z * 1.6, r: 0 }, { flicker: 1 });
    hpBlurAll(ctx, 8);
    L(ctx, c, 1.0, () => {
        hpHospBed(ctx, 560, 1180, 1.0, t, { iv: true });
        // Made under the sheet (lying, rotated), Ayu sitting by him holding his hand
        ctx.save(); ctx.translate(360, 1120); ctx.rotate(Math.PI / 2); ctx.translate(-360, -1120);
        hpFig(ctx, HP2.made, HPOSE(3, { x: 360, y: 1120, s: 0.62, light: LT.clinic, emo: 'exhaustion', emoK: 1, after: (p) => { Object.assign(p, { sick: 0.95, lidL: 0.2, lidR: 0.2 }); p.armL = { ik: [-60, 120], bend: 1 }; } }), t); ctx.restore();
        ctx.fillStyle = '#e8ece8'; ctx.beginPath(); ctx.moveTo(470, 1100); ctx.quadraticCurveTo(700, 1070, 890, 1110); ctx.lineTo(890, 1160); ctx.lineTo(470, 1160); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; ctx.stroke();
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 180, y: 1760, s: 1.0, light: LT.clinic, emo: 'grief', emoK: 1, look: 1, after: (p) => { p.tear = 1; p.lean = 0.25; p.armR = { ik: [170, -120], bend: -1 }; p.handR = H_GRIP; } }), t);
        hpFig(ctx, HPC.nurse, HPOSE(31, { x: 880, y: 1820, s: 1.05, light: LT.clinic, emo: 'worry', emoK: 0.8, flip: turn < 0.5, after: (p) => { p.mask = true; p.lookX = turn > 0.5 ? -0.8 : 0.3; p.handR = Object.assign({}, H_GRIP, { prop: 'syringe' }); p.armR = { ik: [60, 40], bend: -1 }; } }), t);
    });
}, { post: { grade: 'rgba(40,80,70,0.14)', vig: 1.0 } });

// ---------------------------------------------------------------- 54.783 – 55.652  KEMPUR · dawn: the empty bed, the untouched glass
shot(54.783, 55.652, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 0, y: 0, z: 1.06 }]], tl, t, { drift: 1 });
    setClinic(ctx, t, { x: c.x, y: c.y - 200, z: c.z * 1.6, r: 0 }, { flicker: 0 });
    ctx.fillStyle = 'rgba(255,200,150,0.18)'; ctx.fillRect(0, 0, W, H);
    hpBlurAll(ctx, 7);
    L(ctx, c, 1.0, () => { hpHospBed(ctx, 540, 1500, 1.0, t, { empty: true });
        // a sunbeam across the sheet; the bedside table with the full glass, perfectly still
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,210,160,0.3)'; ctx.beginPath(); ctx.moveTo(1100, 300); ctx.lineTo(1100, 600); ctx.lineTo(200, 1700); ctx.lineTo(-100, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(800, 1340, 220, 30); }, '#8a9a94'); ctx.fillStyle = '#6a7a74'; ctx.fillRect(820, 1370, 180, 300);
        hpGlass(ctx, 910, 1340, 110, 180, { level: 0.85, t: 0, tremble: 0 });
    });
}, { post: { grade: 'rgba(120,90,60,0.12)', vig: 1.0 } });

// ---------------------------------------------------------------- 55.652 – 56.522  104 lamps on the temple steps go out, row by row, on the kotekan
shot(55.652, 56.522, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.08 }], [0.87, { x: 0, y: -30, z: 1.0 }]], tl, t, { drift: 2 });
    L(ctx, c, 0.6, () => { ctx.fillStyle = vgr(ctx, -300, 2200, [[0, '#0a0610'], [1, '#1a1010']]); ctx.fillRect(-300, -300, 1700, 2600); hpCandiBentar(ctx, 540, 820, 0.7, { c: '#1a0e10', rim: 'rgba(255,160,100,0.4)', brick: true }); });
    L(ctx, c, 1.0, () => {
        // stone steps
        for (let k = 0; k < 8; k++) { const y = 900 + k * 120; ctx.fillStyle = col(mix('#2a2428', '#4a4044', k / 8)); ctx.fillRect(-200, y, 1500, 120); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-200, y, 1500, 10); }
        // 104 clay lamps: 8 rows of 13; each goes out at its own kotekan note, front row last
        const ko = evsIn('kotekan', 55.652, 56.45).map(e => e.t); let idx = 0;
        for (let k = 0; k < 8; k++) for (let i = 0; i < 13; i++, idx++) {
            const s = 0.55 + k * 0.07, x = 540 + (i - 6) * (66 + k * 8), y = 1000 + k * 120 - 14;
            const off = ko.length ? ko[Math.floor((103 - idx) / 104 * ko.length)] : 56.4, lit = t < off ? 1 : Math.exp(-(t - off) / 0.08);
            ctx.fillStyle = '#5a3a24'; ellipse(ctx, x, y, 22 * s, 9 * s); ctx.fill();
            if (lit > 0.02) { glow(ctx, x, y - 24 * s, 70 * s, '#ffa040', 0.5 * lit); flame(ctx, x, y - 6 * s, 6 * s * lit, 22 * s * lit, t + idx, 1, idx); }
            else hpSmoke(ctx, x, y - 8 * s, t, 0.3 * clamp(1 - (t - off) / 0.6), idx, 80 * s);
        }
    });
}, { post: { grade: 'rgba(80,40,30,0.14)', vig: 1.1 } });

// ---------------------------------------------------------------- 56.522 – 58.261  mourning at the family shrine; incense; the camera lifts on the fill
shot(56.522, 58.261, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 100, z: 1.05 }], [0.87, { x: 0, y: 60, z: 1.05 }], [1.739, { x: 0, y: -260, z: 1.0 }]], tl, t, { drift: 2 });
    setCourt(ctx, t, c, { tod: 'dawn', statues: false, puddles: [[540, 1800, 300, 40]] });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 420, y: 1620, s: 0.95, light: LT.duskB, emo: 'grief', emoK: 1, after: (p) => { p.tear = 1; p.handR = Object.assign({}, H_GRIP, { prop: 'incense' }); p.armR = { ik: [40, -60], bend: -1 }; p.armL = { ik: [-10, -60], bend: 1 }; p.handL = H_OPEN; p.pitch = 0.15; } }), t);
        hpFig(ctx, HPC.putu, HPOSE(21, { x: 600, y: 1660, s: 0.95, light: LT.duskB, emo: 'grief', emoK: 1, after: (p) => { p.tear = 1; p.armR = { ik: [-60, 60], bend: -1 }; p.pitch = 0.1; } }), t);
        hpFig(ctx, HPC.wayan, HPOSE(41, { x: 820, y: 1580, s: 0.85, light: LT.duskB, emo: 'grief', emoK: 0.8, after: (p) => { p.armL = { ik: [-14, -60], bend: 1 }; p.armR = { ik: [14, -60], bend: -1 }; p.handL = H_OPEN; p.handR = H_OPEN; p.pitch = 0.2; } }), t);
    });
}, { post: { grade: 'rgba(120,70,60,0.12)', vig: 0.95 } });

// ---------------------------------------------------------------- 58.261 – 59.13  the fight back: a line of village dogs being vaccinated, red collars
shot(58.261, 59.13, (ctx, tl, t) => {
    const c = hpCam([[0, { x: -60, y: 0, z: 1.0 }], [0.87, { x: 60, y: 0, z: 1.04 }]], tl, t, { drift: 2 });
    setStreet(ctx, t, c, { tod: 'day', near: false, puddles: [[300, 1800, 160, 30]] });
    L(ctx, c, 1.0, () => {
        hpFig(ctx, HPC.vacc, HPOSE(51, { x: 760, y: 1620, s: 0.95, light: LT.day, emo: 'calm', look: -1, flip: true, after: (p) => { p.lean = 0.3; p.handR = Object.assign({}, H_GRIP, { prop: 'syringe' }); p.armR = { ik: [100, 160], bend: -1 }; } }), t);
        [[560, 1720, 0.55], [340, 1700, 0.5], [130, 1690, 0.48]].forEach(([x, y, s], i) => { hpDog(ctx, x, y, s, t, { dir: 1, phase: 0.2 + i * 0.3, moving: 0, head: 0.05, ears: 0.8, tail: 0.9, wag: 1.5 });
            ctx.fillStyle = '#d82a2a'; ctx.beginPath(); ctx.ellipse(x + 130 * s, y - 230 * s, 22 * s, 30 * s, 0.4, 0, TAU); ctx.lineWidth = 9 * s; ctx.strokeStyle = '#d82a2a'; ctx.stroke(); });
        [[961, 240, 1610], [962, 440, 1600]].forEach(([sd, x, y]) => hpFig(ctx, bali(sd, { male: sd % 2 === 1 }), HPOSE(sd, { x, y, s: 0.75, light: LT.day, emo: 'calm', look: 1, after: (p) => { p.armR = { ik: [100, 130], bend: -1 }; p.handR = H_GRIP; } }), t));
    });
}, { post: { grade: 'rgba(80,80,40,0.06)', vig: 0.8 } });

// ---------------------------------------------------------------- 59.13 – 60.0  after a bite: wash it at once with soap and running water — then the vaccine
shot(59.13, 60.0, (ctx, tl, t) => {
    const u = span(t, 59.13, 60.0);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: 0, y: 0, z: 1.08 }]], tl, t, { drift: 2 });
    ctx.fillStyle = rg(ctx, 540, 900, 50, 1200, [[0, '#4a5a5a'], [1, '#141c1c']]); ctx.fillRect(0, 0, W, H);
    L(ctx, c, 1.0, () => {
        // a tap pouring a clear stream over a forearm with a small wound; soap foam
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(440, 180, 240, 60); ctx.rect(520, 240, 60, 90); }, '#a8b0b4');
        ctx.fillStyle = 'rgba(190,225,245,0.75)'; ctx.fillRect(536, 330, 28, 600); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(542, 330, 6, 600);
        // a villager's forearm and open hand under the tap (the rig, the body off frame left)
        hpFig(ctx, bali(971, { male: true, over: { top: '#c8d8e0' } }), HPOSE(971, { x: -300, y: 2856, s: 3.0, light: LT.day, after: (p) => { p.armR = { ik: [287, -49], bend: -1 }; p.handR = H_OPEN; p.armL = { ik: [-100, 165], bend: 1 }; } }), t);
        ctx.fillStyle = 'rgba(160,40,40,0.8)'; for (let k = 0; k < 4; k++) { ellipse(ctx, 330 + k * 26, 968 + (k % 2) * 22, 6, 4); ctx.fill(); }
        const r = rngFrom(7); for (let i = 0; i < 26; i++) { const x = 300 + r() * 300, y = 930 + r() * 70, rr = 10 + r() * 20 + Math.sin(t * 6 + i) * 2; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ellipse(ctx, x, y, rr, rr * 0.8); ctx.fill(); ctx.strokeStyle = 'rgba(180,200,210,0.6)'; ctx.lineWidth = 2; ctx.stroke(); }
        for (const e of evsIn('kick', t - 0.5, t + 0.01)) hpSplash(ctx, 550, 920, t, e.t, 1.2, Math.floor(e.t * 10), { n: 16, power: 0.9 });
        // the vaccine syringe slides in at the back half
        const sv = easeOut(span(t, 59.55, 59.8), 3); if (sv > 0) { ctx.save(); ctx.translate(lerp(1300, 820, sv), 1350); ctx.rotate(-0.4); ctx.fillStyle = 'rgba(230,240,245,0.95)'; ctx.fillRect(-160, -26, 320, 52); ctx.strokeStyle = HP2_INK; ctx.lineWidth = 3; ctx.strokeRect(-160, -26, 320, 52); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(-100, -18, 180, 36); ctx.fillStyle = '#2a6ab0'; ctx.fillRect(160, -34, 20, 68); ctx.fillRect(180, -8, 120, 16); ctx.strokeStyle = '#c8d0d8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-160, 0); ctx.lineTo(-260, 0); ctx.stroke(); ctx.restore(); }
    });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.font = '800 42px Inter'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineJoin = 'round'; ctx.globalAlpha = clamp((t - 59.2) / 0.1);
    ctx.strokeText('SOAP + RUNNING WATER · 15 MIN', 540, 1640); ctx.fillStyle = '#bfe6ff'; ctx.fillText('SOAP + RUNNING WATER · 15 MIN', 540, 1640);
    ctx.globalAlpha = clamp((t - 59.6) / 0.1); ctx.strokeText('THEN THE VACCINE', 540, 1700); ctx.fillStyle = '#f2c063'; ctx.fillText('THEN THE VACCINE', 540, 1700); ctx.restore();
}, { post: { grade: 'rgba(40,60,60,0.08)', vig: 0.9 } });

// ---------------------------------------------------------------- 60.0 – 61.739  FINAL HIT · the bale again: a full glass on the mat in the lamplight, the last four drops ring it;
// the frame closes on the hook's room and the glass where his hand will hold it at frame 0 (the loop)
shot(60.0, 61.739, (ctx, tl, t) => {
    const back = easeInOut(span(t, 61.1, 61.739), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [1.739, { x: 0, y: 30, z: 1.0 }]], tl, t, { drift: 2, kick: 0 });
    setBale(ctx, t, c, { lampX: 170, lampY: 900, rain: 1, doorX: 800 });
    L(ctx, c, 1.0, () => {
        // the low table / mat edge and the glass at the frame-0 glass position
        ctx.fillStyle = vgr(ctx, 1240, 1920, [[0, '#3a2412'], [1, '#160c06']]); ctx.fillRect(-200, 1240, 1500, 800);
        const gx = 640, gy = 1240;
        hpGlass(ctx, gx, gy, 170, 280, { level: 0.75, t, tremble: 0 });
        for (const e of evsIn('final_hit', 59.9, t + 0.01).concat(evsIn('water', 60.8, t + 0.01))) { hpRipple(ctx, gx, gy - 280 * 0.75 + 4, t, e.t, 70, 0.18, 2, 0.7); }
        for (const te of [60.87, 61.087, 61.304, 61.522]) hpFallingDrop(ctx, gx, -60, gy - 280 * 0.75, t, te, 1.2, { splash: false, ripple: false });
        // the empty mat where he sat, his udeng folded beside the glass
        hpInk(ctx, () => { ctx.beginPath(); ctx.ellipse(340, 1215, 110, 40, 0, 0, TAU); }, '#efe8d8');
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(340, 1215, 100 - k * 25, 34 - k * 9, 0, Math.PI, TAU); ctx.stroke(); }
    });
    // for the loop: fade toward the opening's warm darkness in the last half second
    if (back > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(10,5,3,${0.35 * back})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    impactBloom(ctx, t, 60.0, '#ffe0b0', 0.4, 0.4);
}, { post: { grade: 'rgba(120,60,20,0.16)', vig: 0.95 } });

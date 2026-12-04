// ============================================================================
// KURU V2 film · reusable sets. The Fore hamlet on its ridge (one consistent geography reused by many shots, so
// the village becomes a place the viewer knows), the forest edge, a house interior by the fire.
// World coordinates: x 0..1080 is the frame at cam {x:0,y:0,z:1}; the mid ground line is y≈1240, the near line y≈1700.
// ============================================================================
'use strict';
const TODL = { dawn: 'dusk', morning: 'sun', day: 'sun', dusk: 'dusk', night: 'night', storm: 'shade' };
function todLight(tod) { return LIGHTS[TODL[tod] || 'sun']; }
// house plan of the hamlet (x, groundY, scale, seed, eraSwitch): eraSwitch = when (0..1 of o.era) it becomes an iron-roofed house
const HAMLET_FAR = [[150, 1262, 0.42, 3, 0.55], [330, 1250, 0.36, 8, 0.8], [700, 1255, 0.38, 6, 0.35], [880, 1268, 0.44, 4, 0.7]];
const HAMLET_MID = [[90, 1460, 0.72, 11, 0.6], [930, 1440, 0.78, 5, 0.45]];
function hamletHouse(ctx, x, y, s, seed, sw, era, t, o = {}) {
    const k = clamp((era - sw) / 0.04);
    if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; roundHouse(ctx, x, y, s, { t, seed, smoke: o.smoke ?? 0.45, lit: o.lit ?? 0.35, lx: o.lx ?? 0.5, dark: o.dark ?? 0, bag: o.bag, rim: o.rim }); ctx.restore(); }
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; tinHouse(ctx, x, y, s * 0.9, { t, lx: o.lx ?? 0.5, dark: o.dark ?? 0, rust: 0.2 + era * 0.4, smoke: (o.smoke ?? 0.45) * 0.6 }); ctx.restore(); }
}
// o: tod, era 0..1 (1950s -> 2000s), green 0..1 (season), mist, wind, sunX/sunY, mid(ctx) / near(ctx) callbacks for people,
//    fires (night), noFg, smoke, rain
function villageSet(ctx, t, cam, o = {}) {
    const tod = o.tod || 'morning', T = TOD[tod], era = o.era || 0, night = tod === 'night', dusk = tod === 'dusk' || tod === 'dawn';
    const g = o.green ?? 0.6, wind = (o.wind || 0) + beatWind(t);
    const p2 = fpal(tod, 0.5, { dark: night ? 0.55 : 0 }), p1 = fpal(tod, 0.25, { dark: night ? 0.5 : 0 }), p0 = fpal(tod, 0.05, { dark: night ? 0.45 : 0 });
    const dk = night ? 0.55 : dusk ? 0.2 : 0, lx = (o.sunX ?? 820) > 540 ? 0.5 : -0.5;
    const back = (c) => {
        highlands(c, t, cam, { tod, sunX: o.sunX ?? 820, sunY: o.sunY ?? 560, sunA: o.sunA, mist: o.mist ?? 1, moon: night ? [780, 300] : null });
        // forest wall behind the hamlet
        L(c, cam, 0.5, () => {
            for (let i = 0; i < 8; i++) bigTree(c, -260 + i * 220 + (i % 3) * 30, 1170 + (i % 2) * 26, 460 + (i % 3) * 90, 40 + i, p2, t, { lx, wind });
            for (let i = 0; i < 5; i++) treeFern(c, -100 + i * 300, 1190, 260, 60 + i, p2, t, { wind });
            fogLayer(c, t, 1130, 240, T.fog, (night ? 0.18 : 0.32) * (o.mist ?? 1), 10, 4, 1.3);
        });
        // the hamlet ground: gardens, fences, far houses, casuarinas
        L(c, cam, 0.78, () => {
            groundPlane(c, 1230, col(mix(mix('#6a5a38', '#4a5a2a', g * 0.6), '#000', dk)), col(mix('#3a2a18', '#000', dk)), { seed: 4, grass: 0.55 + g * 0.3, depth: 700 });
            kaukau(c, -300, 420, 1248, 8, { leaf: p1.leaf, lite: p1.lite, soil: shade('#3a2618', dk), soilL: shade('#6a4a30', dk) }, t, { s: 0.55 });
            kaukau(c, 640, 1400, 1252, 9, { leaf: p1.leaf, lite: p1.lite, soil: shade('#3a2618', dk), soilL: shade('#6a4a30', dk) }, t, { s: 0.55 });
            stakeFence(c, -300, 440, 1238, 54, shade('#4a3420', dk), t);
            casuarina2(c, 40, 1240, 520, 7, p1, t, { wind }); casuarina2(c, 1010, 1250, 600, 9, p1, t, { wind }); 
            HAMLET_FAR.forEach(([x, y, s, seed, sw]) => hamletHouse(c, x, y, s, seed, sw, era, t, { dark: dk, lit: night ? 0.9 : 0.3, smoke: o.smoke ?? 0.45, lx }));
            sugarcane(c, 470, 1262, 160, 3, p1, t); cordyline(c, 250, 1270, 110, 5, p1, t); banana2(c, 1040, 1280, 260, 4, p1, t, { wind });
            if (o.farPeople) o.farPeople(c);
        });
    };
    if (o.dof) soft(ctx, 'vdof' + (o.dofKey || ''), o.dof, back); else back(ctx);
    // the yard: two near houses, the path, plants
    L(ctx, cam, 1, () => {
        path2(ctx, [[560, 2400], [560, 1900], [575, 1600], [560, 1330]], 230, 50, shade('#7a5a3a', dk), shade('#4a3220', dk));
        HAMLET_MID.forEach(([x, y, s, seed, sw], i) => hamletHouse(ctx, x, y, s, seed, sw, era, t, { dark: dk, lit: night ? 1 : 0.45, smoke: o.smoke ?? 0.5, bag: i === 1, lx }));
        cordyline(ctx, 260, 1490, 180, 3, p0, t, { wind }); cordyline(ctx, 790, 1480, 170, 4, p0, t, { wind });
        treeFern(ctx, -40, 1500, 420, 9, p0, t, { wind });
        if (o.fires) o.fires.forEach(([x, y, s]) => firePit(ctx, x, y, s, t, 1, x));
        groundDetail(ctx, -200, 1300, 1330, 1560, 7, p0, t, { n: 50, s: 0.7, avoid: (x) => Math.abs(x - 565) < 110 });
        if (o.mid) o.mid(ctx);
    });
    // near ground and the foreground people
    L(ctx, cam, 1.2, () => {
        banana2(ctx, -80, 1980, 820, 11, p0, t, { wind }); banana2(ctx, 1170, 2000, 760, 14, p0, t, { wind });
        groundDetail(ctx, -300, 1400, 1700, 2100, 17, p0, t, { n: 60, s: 1.1, avoid: (x) => Math.abs(x - 560) < 160 });
        kunai(ctx, 120, 2060, 300, 4, p0, t, 26, wind * 0.2); kunai(ctx, 990, 2080, 320, 5, p0, t, 26, wind * 0.2);
        if (o.near) o.near(ctx);
    });
    // air
    if (o.mistLow !== 0) groundMist(ctx, t, 1560 - (cam.y || 0) * 0.3, { a: (night ? 0.08 : 0.2) * (o.mistLow ?? 1), c: night ? '120,140,170' : '240,236,224' });
    if (!night) { shafts(ctx, t, { x: (o.sunX ?? 820) - 80, y: -200, ang: (o.sunX ?? 820) > 540 ? -0.33 : 0.33, n: 7, a: (dusk ? 0.16 : 0.2) * (1 + 0.6 * Es('fl', t, 0.3)), w: 80, c: T.sun }); spores(ctx, t, { n: 50, a: 0.5 });
        if (o.life !== false) { midges(ctx, t, (o.sunX ?? 820) - 200, 900, { n: 30 }); butterflies(ctx, t, { n: o.bflies ?? 2, region: [80, 700, 920, 700] }); if (!dusk) dragonfly(ctx, t, { s: 0.9 }); fallingLeaves(ctx, t, { n: 4 }); } }
    else { fireflies(ctx, t, { n: 50, region: [0, 900, W, 900] }); }
    if (o.rain) rain(ctx, t, o.rain);
    airWash(ctx, { haze: T.fog, hazeY: 1150, hazeA: night ? 0.08 : 0.22, warm: night ? '#ff8a40' : T.sun, wx: o.sunX ?? 820, wy: o.sunY ?? 400, warmA: night ? 0.2 : 0.4, cool: '#0a1410', coolA: 0.45 });
    if (!o.noFg) fgFrame(ctx, t, Object.assign({ px: -(cam.x || 0) * 0.35 * (cam.z || 1), py: -(cam.y || 0) * 0.12, vines: true, vineX: [70, 1010], vineL: [560, 400], s: 0.8, left: false, blur: 5, wind, c: night ? { dark: '#020403', mid: '#050a06', lite: '#0e1a10', vein: 'rgba(80,120,80,0.1)' } : undefined }, o.fg || {}));
}
// inside a round house at night: the hearth in the middle, smoke under the thatch, sleeping mats, the walls in firelight
function hutInterior(ctx, t, cam, o = {}) {
    const k = o.fire ?? 1, fl = flick(t, 3) * k;
    L(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#0a0604'; ctx.fillRect(-1000, -1000, 3200, 4000);
        // curved wall of upright cane, lit from the hearth
        ctx.save(); const r = rngFrom(4);
        for (let i = -30; i < 60; i++) { const x = i * 26 + r() * 6, d = Math.abs(x - 540) / 900; ctx.strokeStyle = col(mix('#6a4428', '#120a06', clamp(d * 1.3 + 0.2)), 0.9); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 1500); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 9, 600); ctx.lineTo(x + 9, 1500); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,10,4,0.8)'; ctx.lineWidth = 10; [800, 1100, 1350].forEach(y => { ctx.beginPath(); ctx.moveTo(-200, y); ctx.quadraticCurveTo(540, y + 40, 1300, y); ctx.stroke(); });
        // thatch underside with smoke-blackened rafters
        ctx.fillStyle = vgr(ctx, 0, 700, [[0, '#050302'], [1, '#2a1a0e']]); ctx.beginPath(); ctx.moveTo(-400, 700); ctx.quadraticCurveTo(540, 380, 1500, 700); ctx.lineTo(1500, -400); ctx.lineTo(-400, -400); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(70,45,25,0.6)'; ctx.lineWidth = 12; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(540, 100); ctx.lineTo(540 + i * 200, 720); ctx.stroke(); }
        // things hanging: net bags, bundles, a bow
        bilum(ctx, 230, 820, 0.45, t, 1); bilum(ctx, 860, 840, 0.4, t + 1, 1, { col: '#a07a48' });
        ctx.restore();
        glow(ctx, 540, 1200, 1000, '#ff7a2a', 0.35 * fl, 'lighter');
        thatchSmoke(ctx, 540, 520, 400, 300, t, 0.6, '#5a4a40', 5);
    });
    L(ctx, cam, 0.85, () => {
        ctx.fillStyle = vgr(ctx, 1450, 2100, [[0, '#2a1a10'], [1, '#0a0604']]); ctx.fillRect(-1000, 1450, 3200, 2000);
        lightPool(ctx, 540, 1520, 900, '#ff8a3a', 0.35 * fl);
        // sleeping mats of pandanus leaf
        ctx.fillStyle = 'rgba(140,110,60,0.35)'; ctx.save(); ctx.translate(180, 1560); ctx.rotate(-0.06); ctx.fillRect(-200, -26, 340, 52); ctx.restore();
    });
    if (o.hearth !== false) L(ctx, cam, 1, () => firePit(ctx, o.fx ?? 540, o.fy ?? 1560, o.fs ?? 0.8, t, k, 3));
}
// the classic film-like letterbox-free framing helper: vertical gradient to darken the top or bottom of frame
function edgeDark(ctx, top = 0.35, bot = 0.45) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (top > 0) { ctx.fillStyle = vgr(ctx, 0, H * 0.3, [[0, `rgba(0,0,0,${top})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H * 0.3); }
    if (bot > 0) { ctx.fillStyle = vgr(ctx, H * 0.62, H, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${bot})`]]); ctx.fillRect(0, H * 0.62, W, H * 0.38); }
    ctx.restore();
}
// a close-up backdrop: soft, blurred village/jungle bokeh behind a face
function cuBackdrop(ctx, t, o = {}) {
    const tod = o.tod || 'morning', T = TOD[tod], night = tod === 'night';
    soft(ctx, 'cub' + (o.key || ''), o.blur ?? 10, x => {
        x.fillStyle = vgr(x, 0, H, night ? [[0, '#05070c'], [0.6, '#0c0a0a'], [1, '#050302']] : [[0, col(T.sky[1][1])], [0.45, col(mix(T.far, T.haze, 0.4))], [0.6, '#3a4a2a'], [1, '#1a140c']]);
        x.fillRect(0, 0, W, H);
        const r = rngFrom(o.seed ?? 9), cam = { x: o.camX || 0, y: o.camY || 0, z: 1, r: 0 };
        layer(x, cam, 0.4, () => { for (let i = 0; i < 9; i++) { x.fillStyle = col(mix(night ? '#10160e' : '#2e4a24', '#000', r() * 0.4)); ellipse(x, -100 + i * 160, 500 + r() * 300, 160 + r() * 80, 200 + r() * 100); x.fill(); } });
        layer(x, cam, 0.7, () => { if (o.house !== false) roundHouse(x, o.houseX ?? 820, 1300, 1.1, { t, seed: 5, smoke: 0, lit: night ? 1 : 0.4, dark: night ? 0.6 : 0.1 }); if (o.fire) firePit(x, o.fireX ?? 250, 1500, 1.2, t, 1, 2); });
        if (!night) { glow(x, o.sunX ?? 900, 300, 700, T.sun, 0.5, 'screen'); }
        const r2 = rngFrom(3); for (let i = 0; i < 18; i++) { const px = r2() * W, py = r2() * H * 0.8; glow(x, px + Math.sin(t * 0.3 + i) * 20, py, 30 + r2() * 60, night ? '#ff9a4a' : '#fff0c0', (night ? 0.25 : 0.18) * (0.5 + 0.5 * Math.sin(t + i)), 'screen'); }
    });
}

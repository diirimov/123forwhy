// ============================================================================ timeline, captions, render entry
'use strict';
const CTX = document.getElementById('c').getContext('2d');
const B = n => +(n * BAR).toFixed(4);
const M0 = 49.412, MS = BEAT * 2;

const G = {
  gold: { grade: '#ff9040', gradeA: .28, vig: .7 },
  warmIn: { grade: '#c86a30', gradeA: .3, vig: .85 },
  body: { grade: '#ff3040', gradeA: .2, vig: .9 },
  water: { grade: '#2080c0', gradeA: .25, vig: .9 },
  hosp: { grade: '#40c0a0', gradeA: .22, vig: .85 },
  shed: { grade: '#d08040', gradeA: .3, vig: .85 },
  sci: { grade: '#60c080', gradeA: .15, vig: .8 },
  night: { grade: '#3050a0', gradeA: .3, vig: .9 },
};
const SHOTS = [
  // 1 HOOK
  { t0: 0, fn: shotHookWide, post: G.gold, flash: .9, punch: .08 },
  { t0: B(1), fn: shotHookFace, post: G.gold, flash: .35 },
  { t0: 3.0, fn: shotHookChest, post: G.warmIn, flash: .25 },
  // 2 TOWN
  { t0: B(3), fn: shotTownWide, post: G.gold, flash: .7, punch: .06 },
  { t0: B(4), fn: shotTownMedium, post: G.gold, flash: .25 },
  { t0: B(5), fn: shotTownCough, post: G.gold, flash: .25 },
  // 3 SYMPTOMS
  { t0: B(6), fn: shotSickRoom, post: G.warmIn, flash: .35 },
  { t0: B(7), fn: shotHands, post: G.warmIn, flash: .2 },
  { t0: 13.676, fn: shotBlurPOV, post: G.warmIn, flash: .2 },
  { t0: 15.441, fn: shotFaceLabored, post: G.warmIn, flash: .2 },
  // 4 INSIDE THE BODY
  { t0: B(10), fn: shotLungsReveal, post: G.body, flash: .5, punch: .0 },
  { t0: B(12), fn: shotAlveoli, post: G.body, flash: .45 },
  { t0: 24.706, fn: shotUnderwater, post: G.water, flash: .35 },
  // 5 HOSPITAL
  { t0: B(15), fn: shotXrayLightbox, post: G.hosp, flash: .6 },
  { t0: B(16), fn: shotCorridor, post: G.hosp, flash: .9, punch: .1 },
  { t0: 30.882, fn: shotPatient, post: G.hosp, flash: .3 },
  { t0: B(19), fn: shotDoctors, post: G.hosp, flash: .3 },
  // 6 SOURCE
  { t0: B(20), fn: shotSweep, post: G.shed, flash: .5 },
  { t0: 37.941, fn: shotUnderFloor, post: G.shed, flash: .2, punch: .02 },
  { t0: 39.706, fn: shotInhale, post: G.shed, flash: .25 },
  // 7 VIRUS
  { t0: B(24), fn: shotMouseHero, post: G.shed, flash: .8, punch: .08 },
  { t0: 44.559, fn: shotMicroscope, post: G.sci, flash: .5 },
  { t0: 46.765, fn: shotSpread, post: G.shed, flash: .3 },
  // 8 MONTAGE (2 beats each)
  { t0: M0, fn: mLungs, post: G.body, flash: 1, punch: .12 },
  { t0: M0 + MS, fn: (c, l, t) => mMaskFace(c, l, t, 0), post: G.hosp, flash: .4, punch: .08 },
  { t0: M0 + MS * 2, fn: mMonitor, post: G.hosp, flash: .4, punch: .08 },
  { t0: M0 + MS * 3, fn: mDoctor, post: G.hosp, flash: .4, punch: .08 },
  { t0: M0 + MS * 4, fn: mXray, post: G.hosp, flash: .6, punch: .08 },
  { t0: M0 + MS * 5, fn: mHand, post: G.hosp, flash: .4, punch: .08 },
  { t0: M0 + MS * 6, fn: (c, l, t) => mMaskFace(c, l, t, 1), post: G.hosp, flash: .3, punch: .05 },
  { t0: M0 + MS * 7, fn: mDark, post: G.night, flash: 0, punch: 0 },
  // 9 ENDING
  { t0: B(32), fn: shotNightHouse, post: G.night, flash: .25, punch: .02 },
  { t0: B(34), fn: shotNightFloor, post: G.night, flash: .2, punch: .02 },
  { t0: B(36), fn: shotFinal, post: G.night, flash: .9, punch: .06 },
];

// captions: each line has its own entrance time (synced to narration words)
const HI = '#ffb347', HI2 = '#9be86a';
const CAPS = [
  { t0: .30, t1: 5.15, lines: [['PEOPLE BEGAN ', ['DROWNING', HI]], ['WITHOUT TOUCHING ', ['WATER', HI]]], at: [.30, 2.65] },
  { t0: 5.74, t1: 10.45, lines: [['IT STARTED'], ['LIKE THE ', ['FLU', HI]]], at: [5.74, 6.39] },
  { t0: 11.03, t1: 14.0, lines: [[['FEVER', HI]], [['MUSCLE PAIN', HI]], [['COUGH', HI]]], at: [11.03, 11.91, 12.79] },
  { t0: 14.12, t1: 17.45, lines: [['THEN SOMETHING'], [['MUCH WORSE', HI]]], at: [14.12, 14.56] },
  { t0: 18.09, t1: 26.3, lines: [['THEIR ', ['LUNGS', HI], ' FILLED'], ['WITH ', ['FLUID', '#7fd4ff']]], at: [18.09, 19.2] },
  { t0: 26.91, t1: 35.1, lines: [['DOCTORS HAD ', ['NEVER', HI]], ['SEEN THIS BEFORE']], at: [26.91, 27.8] },
  { t0: 35.74, t1: 42.2, lines: [['THE ', ['KILLER', HI], ' WAS HIDING'], ['BENEATH THEIR FEET']], at: [35.74, 36.85] },
  { t0: 42.79, t1: 49.25, lines: [[['HANTAVIRUS', HI2]], ['CARRIED BY ', ['DEER MICE', HI]]], at: [42.79, 43.9] },
  { t0: 49.85, t1: 56.3, lines: [['FOR MANY VICTIMS'], ['THE ', ['LUNGS', HI], ' FAILED']], at: [49.85, 51.18] },
  { t0: 56.91, t1: 63.2, lines: [['IT STILL ', ['EXISTS', HI]], ['TODAY']], at: [56.91, 58.0] },
];
const TAGS = [
  { t0: .35, t1: 4.9, a: '1993', b: 'AMERICAN SOUTHWEST', y: 250 },
  { t0: 5.6, t1: 10.3, a: 'FOUR CORNERS REGION', b: 'MAY 1993', y: 250, type: true },
  { t0: 42.6, t1: 44.45, a: 'DEER MOUSE', b: 'Peromyscus maniculatus', y: 260, italic: true },
  { t0: 44.75, t1: 46.65, a: 'SIN NOMBRE VIRUS', b: 'a hantavirus · identified 1993', y: 230, italic: true },
];

function segs(line) { return line.map(p => typeof p === 'string' ? [p, '#ffffff'] : p); }
function drawCaptions(ctx, t) {
  for (const c of CAPS) {
    if (t < c.t0 - .01 || t > c.t1 + .2) continue;
    const out = seg(t, c.t1, c.t1 + .18);
    const n = c.lines.length, size = n >= 3 ? 96 : 92, lh = size * 1.14;
    const yC = 1490, y0 = yC - (n - 1) * lh / 2;
    // readability band
    ctx.save(); ctx.globalAlpha = (1 - out) * clamp((t - c.t0) / .15);
    ctx.fillStyle = lg(ctx, 0, y0 - 220, 0, y0 + n * lh + 160, [[0, 'rgba(0,0,0,0)'], [.35, 'rgba(0,0,0,.42)'], [.7, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(0, y0 - 220, W, n * lh + 380); ctx.restore();
    c.lines.forEach((line, i) => {
      const ta = c.at[i]; if (t < ta) return;
      const p = seg(t, ta, ta + .24), a = clamp((t - ta) / .09) * (1 - out);
      const sc = lerp(1.22, 1, E.outBack(p)) * (1 - out * .05);
      const parts = segs(line);
      ctx.save();
      ctx.font = `900 ${size}px "Inter Display"`; ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle';
      const widths = parts.map(q => ctx.measureText(q[0]).width), tot = widths.reduce((x, y) => x + y, 0);
      const fit = Math.min(1, 980 / tot);
      const y = y0 + i * lh + (1 - E.out(p)) * 26;
      ctx.translate(W / 2, y); ctx.scale(sc * fit, sc * fit); ctx.globalAlpha = a;
      let x = -tot / 2;
      parts.forEach((q, k) => {
        const hi = q[1] !== '#ffffff';
        ctx.save();
        if (hi) { const pk = 1 + kick(t, .12) * .035; ctx.translate(x + widths[k] / 2, 0); ctx.scale(pk, pk); ctx.translate(-(x + widths[k] / 2), 0); }
        ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.92)'; ctx.lineWidth = 16; ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
        ctx.strokeText(q[0], x, 0); ctx.shadowColor = 'transparent';
        ctx.fillStyle = q[1]; ctx.fillText(q[0], x, 0);
        if (hi) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * .25 * (.4 + kick(t)); ctx.shadowColor = q[1]; ctx.shadowBlur = 30; ctx.fillText(q[0], x, 0); }
        ctx.restore();
        x += widths[k];
      });
      ctx.restore();
    });
  }
}
function drawTags(ctx, t) {
  for (const g of TAGS) {
    if (t < g.t0 || t > g.t1 + .2) continue;
    const a = clamp((t - g.t0) / .2) * (1 - seg(t, g.t1, g.t1 + .2));
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let txt = g.a; if (g.type) txt = g.a.slice(0, Math.floor(clamp((t - g.t0) / .7) * g.a.length));
    ctx.font = '800 50px "Inter Display"'; ctx.letterSpacing = '12px';
    ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffe2bc'; ctx.fillText(txt, W / 2, g.y);
    const w = ctx.measureText(g.a).width;
    ctx.fillStyle = HI; ctx.fillRect(W / 2 - w / 2 * E.out(seg(t, g.t0, g.t0 + .5)), g.y + 44, w * E.out(seg(t, g.t0, g.t0 + .5)), 4);
    ctx.font = `${g.italic ? 'italic ' : ''}600 38px Inter`; ctx.letterSpacing = g.italic ? '1px' : '8px'; ctx.fillStyle = 'rgba(255,236,210,.85)';
    if (!g.type || t > g.t0 + .7) ctx.fillText(g.b, W / 2, g.y + 96);
    ctx.restore();
  }
}
function drawTitle(ctx, t) {
  const t0 = B(36); if (t < t0) return;
  const p = seg(t, t0, t0 + .35), a = clamp((t - t0) / .06) * (1 - seg(t, DURATION - .55, DURATION - .05));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sc = lerp(1.35, 1, E.outExpo(p));
  ctx.translate(W / 2, 900); ctx.scale(sc, sc);
  ctx.font = '900 150px "Inter Display"'; ctx.letterSpacing = '6px';
  ctx.shadowColor = 'rgba(255,140,40,.7)'; ctx.shadowBlur = 50;
  ctx.fillStyle = lg(ctx, 0, -70, 0, 70, [[0, '#fff3dc'], [1, '#ffb347']]); ctx.fillText('HANTAVIRUS', 0, 0);
  ctx.shadowBlur = 0; ctx.font = '700 50px "Inter Display"'; ctx.letterSpacing = '14px'; ctx.fillStyle = '#e8dccb';
  ctx.globalAlpha = a * clamp((t - t0 - .2) / .3); ctx.fillText('DROWNING ON DRY LAND', 0, 130);
  ctx.fillStyle = HI; ctx.fillRect(-220 * E.out(seg(t, t0 + .2, t0 + .7)), 80, 440 * E.out(seg(t, t0 + .2, t0 + .7)), 4);
  ctx.restore();
}

function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (x.t0 <= t + 1e-6) s = x; return s; }
window.render = function (t) {
  const ctx = CTX;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sh = shotAt(t), lt = t - sh.t0;
  ctx.save();
  const punch = 1 + (sh.punch ?? .05) * Math.exp(-lt / .12);
  ctx.translate(W / 2, H / 2); ctx.scale(punch, punch); ctx.translate(-W / 2, -H / 2);
  sh.fn(ctx, lt, t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  post(ctx, t, sh.post);
  // cut flash
  const fl = (sh.flash ?? .3) * Math.exp(-lt / .09);
  if (fl > .005) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,210,${fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  drawTags(ctx, t);
  drawCaptions(ctx, t);
  drawTitle(ctx, t);
  if (t > DURATION - .6) { ctx.fillStyle = `rgba(0,0,0,${seg(t, DURATION - .6, DURATION - .05)})`; ctx.fillRect(0, 0, W, H); }
};
window.init = async function (d) {
  KICKS = d.kicks; DURATION = d.duration;
  initGrain();
  await Promise.all(['900 92px "Inter Display"', '800 50px "Inter Display"', '700 50px "Inter Display"', '600 38px Inter', 'italic 600 38px Inter', '700 46px "JetBrains Mono"', '500 26px "JetBrains Mono"'].map(f => document.fonts.load(f)));
};

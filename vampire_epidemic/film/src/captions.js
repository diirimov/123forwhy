// ============================================================================
// TEXT — the whole on-screen text timeline in one place.
//   * the hook line slams in word by word on the hook's own notes (0.000 / 0.345 / 0.672 / 1.016 / 1.343)
//   * captions: one idea each, 4-9 plain words, max two lines, >= 2.3 s on screen (most 3+ s), ~10-15 chars/s,
//     placed in the lower third clear of the TikTok/Shorts UI, never touching the edges
//   * the ending line arrives on the post-freeze bomb (59.10) and holds 3.4 s; the title closes the loop
// ============================================================================
'use strict';
// narration (Kokoro bm_george): "Serbia. Seventeen thirty-two. The dead would not stay buried."  starts at NARR_T0
const NARR_T0 = 2.20;
const NW = w => NARR_T0 + w;     // word onsets measured from the voice file
const CAPTIONS = [
    [NW(0.02), NW(2.18), ['Serbia, 1732.'], ['1732.'], { wordTimes: [[NW(0.02), NW(0.62)]], size: 84 }],
    [NW(2.30), 7.05, ['The dead would not', 'stay buried.'], ['dead', 'buried.'], { wordTimes: [[NW(2.32), NW(2.52), NW(2.78), NW(3.06)], [NW(3.22), NW(3.48)]], size: 76 }],
    [7.25, 10.45, ['People said the dead', 'were returning.'], ['dead', 'returning.']],
    [12.65, 15.90, ['Then villagers', 'started dying.'], ['dying.']],
    [18.00, 21.35, ['No one dared', 'go out at night.'], ['night.']],
    [21.55, 24.15, ['The village', 'demanded answers.'], ['answers.']],
    [25.20, 28.55, ['So they opened', 'the graves.'], ['graves.']],
    [28.75, 31.75, ['Imperial officials', 'came to watch.'], ['officials']],
    [32.30, 35.70, ['What they found', 'terrified Europe.'], ['terrified']],
    [35.90, 39.30, ['The bodies looked fresh,', 'with blood on their lips.'], ['fresh,', 'blood']],
    [39.50, 42.90, ['So they drove stakes', 'through their hearts.'], ['stakes', 'hearts.']],
    [43.10, 46.45, ['They cut off the heads', 'and burned the bodies.'], ['burned']],
    [46.70, 49.95, ['The ashes were thrown', 'into the river.'], ['ashes']],
    [52.05, 55.40, ['The report spread', 'across Europe.'], ['Europe.']],
    [55.60, 58.85, ['The vampire panic', 'had begun.'], ['vampire', 'panic']],
];
CAPTIONS.forEach(([a, b, lines, hl, o]) => cap(a, b, lines, hl.map(h => h.replace(/[.,]/g, '')), Object.assign({ hlCol: '#ff5a46' }, o || {})));

// ---------------------------------------------------------------- big gothic statements (hook, ending, title)
// words: [[text, t_on, line]], lines: sizes; each word slams in (scale 1.6 -> 1, blur-free), blood glow behind red words
function drawStatement(ctx, t, T) {
    if (t < T.t0 - 0.02 || t > T.t1 + 0.35) return;
    const out = easeIn(span(t, T.t1, T.t1 + 0.3), 2);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // backing band for contrast
    const a0 = easeOut(span(t, T.t0, T.t0 + 0.15)) * (1 - out);
    const top = T.y - T.sizes[0] * 0.9, bot = T.y + T.sizes.reduce((x, y) => x + y * 1.12, 0) - T.sizes[0] * 0.2;
    const g = ctx.createLinearGradient(0, top - 120, 0, bot + 120); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.25, `rgba(0,0,0,${0.55 * a0})`); g.addColorStop(0.75, `rgba(0,0,0,${0.55 * a0})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, top - 120, W, bot - top + 240);
    // lay out each line
    const lines = []; T.words.forEach(([w, ton, li, red]) => { (lines[li] = lines[li] || []).push({ w, ton, red }); });
    let y = T.y;
    lines.forEach((L, li) => {
        const size = T.sizes[li]; ctx.font = `800 ${size}px Cinzel`;
        const sp = size * 0.32, ws = L.map(o => ctx.measureText(o.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (L.length - 1);
        let scl = Math.min(1, (W - 160) / tot); let x = W / 2 - tot * scl / 2;
        L.forEach((o, i) => {
            const k = span(t, o.ton, o.ton + 0.16), a = smooth(span(t, o.ton - 0.01, o.ton + 0.05)) * (1 - out);
            if (a > 0.003) {
                const sc = scl * (1 + 0.28 * (1 - easeOut(k, 3))), cx = x + ws[i] * scl / 2, cy = y + (out * -20);
                ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha = a;
                if (o.red) glow(ctx, 0, 0, ws[i] * 0.8, '#ff1a10', 0.35 * a);
                ctx.lineWidth = size * 0.16; ctx.strokeStyle = 'rgba(0,0,0,0.95)'; ctx.strokeText(o.w, 0, 0);
                const gg = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
                if (o.red) { gg.addColorStop(0, '#ffb0a0'); gg.addColorStop(0.5, '#ff2a1c'); gg.addColorStop(1, '#8a0608'); } else { gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.6, '#f1e6d6'); gg.addColorStop(1, '#bfae96'); }
                ctx.fillStyle = gg; ctx.fillText(o.w, 0, 0);
                ctx.restore();
            }
            x += (ws[i] + sp) * scl;
        });
        y += (size + (T.sizes[li + 1] ?? size)) / 2 * 1.35;
    });
    ctx.restore();
}
const HK = EVT('hook');
TITLES.push({ draw: drawStatement, t0: 0.0, t1: 2.2, y: 330, sizes: [72, 100],
    words: [['IN', HK[0], 0], ['1732,', HK[0], 0], ['EUROPE', HK[1], 0], ['FEARED', HK[2], 0], ['THE', HK[3], 1, 1], ['DEAD', HK[3], 1, 1], ['WERE', HK[4], 1, 1], ['RISING', HK[4], 1, 1]] });
TITLES.push({ draw: drawStatement, t0: B(33), t1: 62.55, y: 300, sizes: [64, 64, 96],
    words: [['AND', B(33), 0], ['EUROPE', B(33) + BM.beat, 0], ['NEVER', B(33) + BM.beat * 2, 1], ['FORGOT', B(33) + BM.beat * 3, 1], ['THE', B(34), 2, 1], ['VAMPIRE', B(34), 2, 1], ['PANIC', B(34) + BM.beat, 2, 1]] });
// closing title (the loop back to the grave)
TITLES.push({ draw: drawStatement, t0: B(35) + 0.05, t1: BM.duration + 1, y: 300, sizes: [84, 64],
    words: [['THE', HK[5], 0], ['VAMPIRE', HK[6], 0, 1], ['EPIDEMIC', HK[7], 0, 1], ['—', HK[8], 1], ['1732', HK[8], 1], ['—', HK[8], 1]] });

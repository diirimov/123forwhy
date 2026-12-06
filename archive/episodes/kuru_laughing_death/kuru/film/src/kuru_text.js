// ============================================================================
// KURU · TEXT: the narration subtitles (word by word, on the voice), the title slams, the story captions.
//   captions: lower third (CAP_Y), Inter 800, black stroke + band, >= 2.5 s each, max two lines;
//   two-part lines reveal their second line on the downbeat where the picture turns.
// ============================================================================
'use strict';
// opening voice-over (Kokoro bm_george, speed 1.4), placed at NARR_T0 in the mix; onsets measured from its envelope
const NARR_T0 = 0.06;
const NW = w => NARR_T0 + w;
const HL = '#ff8a3c';
// narration, word-synced
cap(NW(0.0), NW(2.5), ['In the 1950s,', 'a mysterious disease'], ['1950s', 'mysterious'], { hlCol: HL, wordTimes: [[NW(0.03), NW(0.14), NW(0.25)], [NW(1.50), NW(1.58), NW(2.08)]] });
cap(NW(2.6), NW(3.5), ['in Papua New Guinea'], ['Papua', 'New', 'Guinea'], { hlCol: HL, wordTimes: [[NW(2.62), NW(2.70), NW(2.95), NW(3.08)]] });
cap(NW(3.55), 5.62, ['made people laugh', 'uncontrollably', 'before they died.'], ['laugh', 'died'], { hlCol: '#ff4a36', size: 66, wordTimes: [[NW(3.55), NW(3.69), NW(3.82)], [NW(4.11)], [NW(4.95), NW(5.15), NW(5.25)]] });

// story captions (no more voice): [t0, t1, lines, highlighted words, second-line time]
const STORY = [
    [5.75, B(5) - 0.05, ['Deep in the mountains', 'of Papua New Guinea...'], ['mountains']],
    [B(5), B(7) - 0.05, ['A strange disease', 'was spreading.'], ['disease']],
    [B(7), 15.35, ['It began', 'with shaking.'], ['shaking']],
    [15.45, B(11) - 0.05, ['Then they', 'lost control.'], ['control']],
    [B(11), B(14) - 0.05, ['Some laughed...', 'even as they were dying.'], ['laughed', 'dying'], B(12)],
    [B(14), B(16) - 0.12, ['But nothing', 'was funny.'], ['nothing']],
    [B(16) + 0.1, B(19) - 0.05, ['Their brains were', 'slowly being destroyed.'], ['brains', 'destroyed']],
    [B(19), B(21) - 0.05, ['What was', 'causing it?'], ['causing']],
    [B(21), B(24) - 0.05, ['The answer was hidden', 'in funeral rituals.'], ['funeral', 'rituals']],
    [B(24), B(27) - 0.05, ['They consumed the dead...', 'as an act of love and respect.'], ['love', 'respect'], B(25)],
    [B(27), B(29) - 0.05, ['But infected tissue', 'carried prions.'], ['prions'], 47.571],
    [B(29), B(31) - 0.05, ['They could hide', 'for decades.'], ['decades']],
    [B(31), B(33) - 0.05, ['Once symptoms appeared...', 'there was no cure.'], ['no', 'cure'], B(32)],
    [B(33), B(35) - 0.05, ['The ritual', 'ended.'], ['ended']],
    [B(35), B(37) - 0.1, ['The disease began', 'to disappear.'], ['disappear']],
];
STORY.forEach(([a, b, lines, hl, t2]) => {
    const o = { hlCol: HL };
    if (t2) o.wordTimes = [lines[0].split(' ').map(() => a), lines[1].split(' ').map((w, i) => t2 + i * S16)];
    cap(a, b, lines, hl, o);
});

// ---------------------------------------------------------------- title slams (Cinzel; red glow behind the red words)
function drawStatement(ctx, t, T) {
    if (t < T.t0 - 0.02 || t > T.t1 + 0.35) return;
    const out = easeIn(span(t, T.t1, T.t1 + 0.3), 2);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const a0 = easeOut(span(t, T.t0, T.t0 + 0.15)) * (1 - out);
    const top = T.y - T.sizes[0] * 0.9, bot = T.y + T.sizes.reduce((x, y) => x + y * 1.12, 0) - T.sizes[0] * 0.2;
    const g = ctx.createLinearGradient(0, top - 120, 0, bot + 120); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.25, `rgba(0,0,0,${0.55 * a0})`); g.addColorStop(0.75, `rgba(0,0,0,${0.55 * a0})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, top - 120, W, bot - top + 240);
    const lines = []; T.words.forEach(([w, ton, li, red]) => { (lines[li] = lines[li] || []).push({ w, ton, red }); });
    let y = T.y;
    const pulse = T.pulse ? 1 + 0.03 * kickEnv(t, 0.12) : 1;
    lines.forEach((L, li) => {
        const size = T.sizes[li]; ctx.font = `800 ${size}px Cinzel`;
        const sp = size * 0.32, ws = L.map(o => ctx.measureText(o.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (L.length - 1);
        const scl = Math.min(1, (W - 140) / tot); let x = W / 2 - tot * scl / 2;
        L.forEach((o, i) => {
            const k = span(t, o.ton, o.ton + 0.16), a = smooth(span(t, o.ton - 0.01, o.ton + 0.05)) * (1 - out);
            if (a > 0.003) {
                const sc = scl * pulse * (1 + 0.35 * (1 - easeOut(k, 3))), cx = x + ws[i] * scl / 2, cy = y - out * 20;
                ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha = a;
                if (o.red) glow(ctx, 0, 0, ws[i] * 0.8, '#ff3a10', 0.4 * a);
                ctx.lineWidth = size * 0.16; ctx.strokeStyle = 'rgba(0,0,0,0.95)'; ctx.strokeText(o.w, 0, 0);
                const gg = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
                if (o.red) { gg.addColorStop(0, '#ffd0a0'); gg.addColorStop(0.5, '#ff5a1c'); gg.addColorStop(1, '#9a1008'); } else { gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.6, '#f1e6d6'); gg.addColorStop(1, '#bfae96'); }
                ctx.fillStyle = gg; ctx.fillText(o.w, 0, 0);
                ctx.restore();
            }
            x += (ws[i] + sp) * scl;
        });
        y += (size + (T.sizes[li + 1] ?? size)) / 2 * 1.3;
    });
    ctx.restore();
}
// the title lands on the last narration words ("...before they died") = the first downbeat of the groove
TITLES.push({ draw: drawStatement, t0: B(3), t1: B(5) - 0.15, y: 300, sizes: [190, 76], pulse: 1,
    words: [['KURU', B(3), 0, 1], ['THE', BT(3, 1), 1], ['LAUGHING', BT(3, 1) + S16 * 2, 1], ['DEATH', BT(3, 2), 1, 1]] });
// closing title on the final hit, held to the end
TITLES.push({ draw: drawStatement, t0: B(38), t1: 99, y: 300, sizes: [200, 76],
    words: [['KURU', B(38), 0, 1], ['THE', B(38) + S16 * 2, 1], ['LAUGHING', BT(38, 1), 1], ['DEATH', BT(38, 1) + S16 * 2, 1, 1]] });

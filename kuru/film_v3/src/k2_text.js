// ============================================================================
// KURU V2 film · subtitles and titles. One lower-third position inside the TikTok safe zone (y≈1390, width ≤ 820 px).
// Opening narration lines reveal word by word with the voice (word starts measured from the Kokoro bm_george take,
// +0.06 s placement). After the narration: English subtitles only, each held long enough to read.
// ============================================================================
'use strict';
const VO = 0.06;   // voice placement in the mix
// narration (word-synced)
cap(VO + 0.03, VO + 2.62, ['In the 1950s,', 'a deadly disease'], ['1950s'], { wordTimes: [[0.03, 0.15, 0.25].map(x => x + VO), [1.39, 1.48, 1.85].map(x => x + VO)] });
cap(VO + 2.66, VO + 3.62, ['in Papua New Guinea'], [], { wordTimes: [[2.35, 2.72, 3.05, 3.18].map(x => x + VO)] });
cap(VO + 3.66, 6.0, ['caused uncontrollable', 'laughter.'], ['laughter'], { wordTimes: [[3.69, 4.12].map(x => x + VO), [4.75].map(x => x + VO)] });
// village life
cap(9.05, 11.45, ['The Fore people', 'of the Eastern Highlands.'], ['Fore']);
// symptoms
cap(13.75, 15.6, ['It began with trembling.'], ['trembling']);
cap(15.66, 17.5, ['Then they lost their balance.'], ['balance']);
cap(17.56, 20.1, ['Their bodies', 'stopped obeying them.'], ['obeying']);
cap(20.62, 22.9, ['Some laughed', 'uncontrollably.'], ['laughed']);
// inside the brain
cap(27.5, 29.85, ['A misfolded protein,', 'a prion,'], ['prion']);
cap(29.9, 32.45, ['forced healthy proteins', 'to misfold too.'], ['misfold']);
cap(32.6, 34.2, ['The brain filled', 'with tiny holes.'], ['holes']);
// the mystery
cap(34.5, 36.75, ['Doctors arrived', 'in 1957.'], ['1957']);
cap(36.85, 39.25, ['It struck mostly', 'women and children.'], ['women', 'children']);
cap(39.45, 41.0, ['But where did it', 'come from?'], ['where']);
// the funeral
cap(41.25, 42.85, ['It was a', 'funeral tradition.'], ['funeral']);
cap(42.95, 44.5, ['A final act', 'of respect.'], ['respect']);
cap(44.62, 46.85, ['But infected tissue', 'carried prions.'], ['prions']);
// hidden for decades
cap(48.25, 51.3, ['The disease could', 'remain hidden'], ['hidden']);
cap(51.36, 53.9, ['for over 50 years.'], ['50']);
// climax
cap(55.0, 57.7, ['Once symptoms appeared,'], ['symptoms']);
cap(57.76, 60.6, ['there was no cure.'], ['no', 'cure']);
// ending
cap(61.8, 63.35, ['The practice ended.'], ['ended']);
cap(63.45, 65.0, ['Cases slowly declined.'], ['declined']);
// ---------------------------------------------------------------- titles
// THE LAUGHING DEATH on the bar-5 impact; KURU / THE LAUGHING DEATH on the final hit
function bigTitle(ctx, t, t0, t1, o = {}) {
    if (t < t0 - 0.02 || t > t1 + 0.6) return;
    const inA = easeOut(span(t, t0, t0 + 0.12), 3), outA = easeIn(span(t, t1, t1 + 0.5), 2), a = inA * (1 - outA); if (a <= 0.003) return;
    const y = (o.y ?? 560) + (o.dy ? o.dy(t) : 0), hit = Math.exp(-Math.max(0, t - t0) / 0.18) * (o.hitK ?? 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // dark band
    ctx.globalAlpha = a; ctx.fillStyle = vgr(ctx, y - 300, y + 300, [[0, 'rgba(0,0,0,0)'], [0.35, 'rgba(0,0,0,0.42)'], [0.65, 'rgba(0,0,0,0.42)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, y - 300, W, 600);
    const sc = 1 + 0.12 * hit + 0.06 * (1 - inA);
    ctx.translate(W / 2, y); ctx.scale(sc, sc);
    if (o.kuru) {
        ctx.font = '700 236px Cinzel'; const tr = 0.06 * hit; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.font = '700 236px Cinzel';
        const g = ctx.createLinearGradient(0, -230, 0, 10); g.addColorStop(0, '#fff4d8'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#9a5a1a'); ctx.fillStyle = g;
        spacedFill(ctx, 'KURU', 0, -110, 22 + 30 * (1 - inA), true); ctx.restore();
        ctx.font = '700 70px Cinzel'; ctx.fillStyle = '#f3e6cc'; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 10; spacedFill(ctx, 'THE LAUGHING DEATH', 0, 50, 8, true);
        const rw = 330 * easeOut(span(t, t0 + 0.05, t0 + 0.6), 3); ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, 0); ctx.lineTo(rw, 0); ctx.moveTo(-rw, 104); ctx.lineTo(rw, 104); ctx.stroke();
    } else {
        ctx.font = '700 104px Cinzel'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        const g = ctx.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, '#fff4d8'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#9a5a1a'); ctx.fillStyle = g;
        // the words arrive one per eighth note, rising into place as the camera rises
        [['THE', -118, 14, 0], ['LAUGHING', 0, 10, 1], ['DEATH', 118, 14, 2]].forEach(([w, yy, sp, k]) => { const ta = t0 + k * (o.stagger ?? 0), q = easeOut(span(t, ta, ta + 0.35), 3); if (q <= 0) return;
            ctx.save(); ctx.globalAlpha = a * q; spacedFill(ctx, w, 0, yy + 40 * (1 - q), sp + 18 * (1 - q), true); ctx.restore(); });
        const rw = 300 * easeOut(span(t, t0 + 0.05, t0 + 0.6), 3); ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-rw, -190); ctx.lineTo(rw, -190); ctx.moveTo(-rw, 190); ctx.lineTo(rw, 190); ctx.stroke();
    }
    ctx.restore();
    if (hit > 0.02 && o.flash !== false) flash(ctx, hit * 0.35 * a, '255,236,200');
}
function spacedFill(ctx, s, x, y, sp, stroke) {
    const ws = [...s].map(ch => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (s.length - 1); let cx = x - tot / 2;
    [...s].forEach((ch, i) => { const px = cx + ws[i] / 2; if (stroke) ctx.strokeText(ch, px, y); ctx.fillText(ch, px, y); cx += ws[i] + sp; });
}
// year / place stamp (typewriter, small, top of frame safe zone)
function stamp(ctx, t, t0, t1, txt, o = {}) {
    if (t < t0 || t > t1 + 0.3) return; const a = easeOut(span(t, t0, t0 + 0.15)) * (1 - easeIn(span(t, t1, t1 + 0.3)));
    const n = Math.floor(clamp((t - t0) / (o.type ?? 0.35)) * txt.length), s = txt.slice(0, Math.max(1, n));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.font = `600 ${o.size || 46}px "Cormorant Garamond"`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(s, o.x ?? W / 2, o.y ?? 300); ctx.fillStyle = o.c || '#f3e6cc'; ctx.fillText(s, o.x ?? W / 2, o.y ?? 300);
    ctx.restore();
}

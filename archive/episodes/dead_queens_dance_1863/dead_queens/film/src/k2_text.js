// ============================================================================
// THE DEAD QUEEN'S DANCE · subtitles and titles. One lower-third position inside the TikTok safe zone
// (y≈1390, width ≤ 850 px), Inter 800, white with one gold key word, black outline and a dark band.
// The opening line reveals word by word with the voice (Kokoro bm_george placed at VO in the film mix).
// ============================================================================
'use strict';
const VO = 0.138;   // voice placement in the mix (tools/mix_film.py)
// narration: word onsets measured on the take (voice time) + VO
cap(VO + 0.0, 3.85, ['In 1863, Madagascar', 'danced for its dead queen.'], ['1863,', 'queen.', '1863', 'queen'],
    { wordTimes: [[0.0, 0.12, 1.38].map(x => x + VO), [2.0, 2.33, 2.48, 2.73, 2.95].map(x => x + VO)] });
cap(3.76, 7.08, ['The queen had died', 'two years earlier.'], ['died']);
cap(7.42, 12.45, ['Her son began', 'changing the kingdom.'], ['changing']);
cap(12.82, 17.5, ['Rumors spread that', 'her spirit had returned.'], ['spirit']);
cap(20.0, 25.05, ['People began dancing', 'uncontrollably.'], ['uncontrollably']);
cap(25.42, 30.5, ['Musicians played to', 'release the spirits.'], ['release']);
cap(32.62, 37.7, ['Within weeks,', 'hundreds were dancing.'], ['hundreds']);
cap(38.05, 43.1, ['They claimed the queen', 'had sent them.'], ['sent']);
cap(45.3, 50.3, ['They marched toward', 'the capital.'], ['capital']);
cap(50.72, 55.7, ['In May 1863,', 'the king was overthrown.'], ['overthrown']);
cap(56.1, 58.65, ['A dead queen.'], ['queen']);
cap(58.9, 61.2, ['A fallen king.'], ['king']);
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

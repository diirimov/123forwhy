// ============================================================================
// THE SLEEPING VILLAGE · shots 32.6 – 64.6 s: the search (doctors, samples, the lab), the abandoned uranium mine,
// the suspected gases (not proven), families leaving, the empty village at dusk, the eye that opens (loop).
//   32.571 kobyz peak · 34.286 faster exchange · 37.714 unison · 41.143 RETURN impact · 44.357 two-step stop
//   48.0 flicks · 54.857 FINALE impact · 58.286 the torrent · 61.714 ending hit · 62.571 FINAL HIT
// ============================================================================
'use strict';
// ---------------------------------------------------------------- T · 37.714 – 41.143: the mine, wide. Clouds race,
// the warning sign swings, dust streams off the spoil heaps toward the village.
shot(37.7143, 41.1429, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 120 - 160 * u, y: -120 + 60 * u, z: 1.0 + 0.08 * u, r: 0 };
    svMine(ctx, t, cam, { wind: 110 });
}, { post: { grade: 'rgba(90,80,60,0.22)' }, name: 'T the mine, wide' });

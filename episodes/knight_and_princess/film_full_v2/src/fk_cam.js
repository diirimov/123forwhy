// THE FULL FILM · the camera of the new sets, shared by painters and figures.
// cam = { x, y, z, f, t0 }: a point (X, Y) of the world at the depth of the actors stands at ((X - 540 - x) z + 540, (Y - 960 - y) z + 960) on the screen. x, y in world pixels, z zoom, f focus on the actors 0 (all sharp) .. 1 (a close-up: what is behind is far out of focus)
// depth d of a layer: 0 infinitely far .. 1 at the actors .. 1.6 close to the lens. fcam(ctx, cam, d) sets the transform of that layer (call between save and restore)
'use strict';
const fcamZ = (cam, d) => 1 + ((cam.z ?? 1) - 1) * (d < 1 ? lerp(0.30, 1, d) : lerp(1, 1.9, d - 1));
function fcam(ctx, cam, d = 1) { const z = fcamZ(cam, d); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540 - (cam.x || 0) * d, -960 - (cam.y || 0) * d); return z; }
const fcamP = (cam, X, Y, d = 1) => { const z = fcamZ(cam, d); return [(X - 540 - (cam.x || 0) * d) * z + 540, (Y - 960 - (cam.y || 0) * d) * z + 960]; };

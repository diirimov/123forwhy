// V2: drop the V1 shots that the V2 files replace (those starting before BD2_COVER), keep the rest for now.
'use strict';
for (let i = BD2_FIRST - 1; i >= 0; i--) if (SHOTS[i].a < BD2_COVER - 1e-6) SHOTS.splice(i, 1);

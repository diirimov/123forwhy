// the film V2 keeps the approved opening (0-15 s). The shots of V1 after it leave the table; their functions stay for reuse
'use strict';
const SH_V1 = SH.filter(s => s.a >= bt(33) - 1e-6); for (let i = SH.length - 1; i >= 0; i--) if (SH[i].a >= bt(33) - 1e-6) SH.splice(i, 1);

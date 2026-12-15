// PTSD · every text on screen, in one place (times in seconds on the soundtrack clock).
'use strict';
const PT_VOICE = 0.05;   // the narrator starts here; word times measured on assets/narration.wav
const PT_CAP_CAR = 1196;   // in the car the hands and the wheel own the lower third: these two captions sit on the bonnet line
function ptCaptions() {
    // the narrated hook, subtitled in two captions split at the voice's pause
    cap(PT_VOICE + 0.02, 2.30, ['The crash happened', 'five years ago.'], ['crash'], { hlCol: '#ff5a46' });
    cap(2.42, PT_T.mem - 0.04, ["He's still there."], ['still'], { hlCol: '#f2c063' });
    cap(PT_T.mem + 0.2, 6.0, ['Five years earlier.'], ['Five', 'years'], { y: PT_CAP_CAR });
    cap(7.1, 10.0, ['He survived', 'a car crash.'], ['survived'], { y: PT_CAP_CAR });
    cap(PT_T.table + 0.3, 15.0, ['His heart', 'starts racing.'], ['heart', 'racing'], { hlCol: '#ff5a46' });
}
window.ptCaptions = ptCaptions;
// the title sits over the opening scene, above the faces
window.ptOver = (ctx, t) => ptTitle(ctx, t, 0.32, 3.22);

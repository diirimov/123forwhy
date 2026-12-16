// PTSD · every text on screen, in one place (times in seconds on the soundtrack clock).
'use strict';
const PT_VOICE = 0.05;   // the narrator starts here; word times measured on assets/narration.wav
const PT_CAP_CAR = 1196;   // in the car the hands and the wheel own the lower third: these two captions sit on the bonnet line
function ptCaptions() {
    // the narrated hook (voice 0.10-2.44 and 2.83-4.38), subtitled in two captions split at the voice's pause
    cap(PT_VOICE + 0.02, 2.56, ['He came home from war', 'five years ago.'], ['war'], { hlCol: '#ff5a46' });
    cap(2.80, 4.46, ['But part of him', 'never left.'], ['never', 'left.'], { hlCol: '#f2c063' });
    cap(4.62, 6.42, ['Five years earlier.'], ['Five', 'years']);
    cap(7.18, 9.48, ['They promised', 'to go home together.'], ['home', 'together.']);
    cap(10.62, 12.9, ['Only one came home.'], ['one'], { hlCol: '#ff5a46' });
    cap(PT_T.face + 0.06, 15.9, ['His heart', 'starts racing.'], ['heart', 'racing'], { hlCol: '#ff5a46' });
}
window.ptCaptions = ptCaptions;
// the title sits over the opening scene, above the faces
window.ptOver = (ctx, t) => ptTitle(ctx, t, 0.32, 3.22);

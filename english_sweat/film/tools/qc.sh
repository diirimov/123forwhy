#!/bin/bash
# QC of the final film: specs, loudness after AAC, black frames, audio identity vs the approved soundtrack
F=${1:-THE_ENGLISH_SWEAT_FINAL_1080P60.mp4}
cd "$(dirname "$0")/.."
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,profile,sample_rate,channels,bit_rate:format=duration,size,bit_rate -of default=nw=1 "$F"
ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|LRA:" | tail -3
ffmpeg -hide_banner -nostats -i "$F" -vf blackdetect=d=0.1:pix_th=0.06 -an -f null - 2>&1 | grep blackdetect | head
ffmpeg -v error -y -i "$F" -vn -ac 2 -ar 48000 -c:a pcm_f32le /tmp/_film_audio.wav
python3 - <<'PY'
import soundfile as sf, numpy as np
a,_=sf.read('/tmp/_film_audio.wav'); b,_=sf.read('audio/THE_ENGLISH_SWEAT_FINAL.wav')
n=min(len(a),len(b)); a=a[:n]; b=b[:n]
# alignment (AAC priming) by cross-correlation on a music-only window
w=slice(48000*10,48000*14)
c=np.correlate(a[w,0],b[w.start-2000:w.stop+2000,0],'valid'); lag=int(np.argmax(c))-2000
print('audio lag vs master (samples):',lag)
if lag>0: a=a[lag:]; b=b[:len(a)]
elif lag<0: b=b[-lag:]; a=a[:len(b)]
m=slice(48000*4, len(a)-48000)
r=np.corrcoef(a[m,0],b[m,0])[0,1]; d=20*np.log10(np.sqrt(np.mean(a[m]**2))/np.sqrt(np.mean(b[m]**2)))
print(f'outside the narration: correlation r={r:.5f}, level difference {d:+.3f} dB')
PY

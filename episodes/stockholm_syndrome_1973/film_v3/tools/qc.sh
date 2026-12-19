#!/bin/bash
# qc.sh FINAL.mp4 [SHEET.png]   verify the delivered file
F=$1; SHEET=${2:-${F%.mp4}_qc_sheet.png}
echo "== streams"; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,sample_rate,channels -show_entries format=duration,size,bit_rate -of compact "$F"
echo "== loudness (after AAC)"; ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|Peak:"
echo "== black frames (d>=0.1s)"; ffmpeg -hide_banner -nostats -i "$F" -vf blackdetect=d=0.1:pix_th=0.05 -an -f null - 2>&1 | grep blackdetect || echo none
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
ffmpeg -loglevel error -y -i "$F" -vf "fps=12/$D,scale=270:480,tile=6x2:padding=4" -frames:v 1 "$SHEET" && echo "== sheet: $SHEET"
SZ=$(stat -c %s "$F"); [ "$SZ" -gt 100000000 ] && echo "WARNING: over GitHub's 100 MB limit ($SZ bytes)"
echo "if Peak > -1 dBFS:  ffmpeg -i in.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af volume=-1.6dB -c:a aac -b:a 320k -ar 48000 -movflags +faststart out.mp4"

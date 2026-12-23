# bash tools/finish.sh SEGMENTS_PARENT_DIR SUBDIR: concat, 601 -> 709, final encode, sound
S=$1; R=$2; E=$(cd "$(dirname "$0")/../.." && pwd); O=$E/JUMPING_FRENCHMEN_OPENING_PREVIEW_15S_1080P60.mp4
for i in $(seq 0 14); do echo "file '$S/$R/seg_$i.mp4'"; done > $S/$R/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $S/$R/l.txt -i $E/film/assets/voice/PREVIEW_MIX.wav -map 0:v -map 1:a -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset slower -crf 16 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -profile:v high -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart $O
ls -la $O

# bash tools/finish.sh SEGMENTS_DIR : V2 picture + the APPROVED SOUND of the first preview, copied as it is (no decoding, no encoding)
D=$1; E=$(cd "$(dirname "$0")/../.." && pwd); V1=$E/JUMPING_FRENCHMEN_OPENING_PREVIEW_15S_1080P60.mp4; O=$E/JUMPING_FRENCHMEN_OPENING_PREVIEW_V2_15S_1080P60.mp4
for i in $(seq 0 14); do echo "file '$D/seg_$i.mp4'"; done > $D/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/l.txt -i $V1 -map 0:v -map 1:a -c:v libx264 -preset slower -crf 16 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -profile:v high -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a copy -movflags +faststart $O
ls -la $O; for f in $V1 $O; do echo "sound of $(basename $f): packets $(ffmpeg -v error -i $f -map 0:a -c copy -f md5 -) samples $(ffmpeg -v error -i $f -map 0:a -f md5 -)"; done

#!/bin/bash
# deliver.sh SEG_LIST AUDIO.wav OUT.mp4 N_FRAMES : final H.264. The picture is encoded with half a second of held last frame after the end and then
# cut exactly, so the rate control has no reason to starve the closing frames (it did in the first draft).
# -aac_tns 0: with TNS the ffmpeg encoder threw single 50 ms windows up to +1..+3 dBFS from a clean -1.3 dBTP mix
# CRF, MAXRATE, BUFSIZE may be set in the environment (the 60 s film: MAXRATE=12.2M BUFSIZE=24M keeps the file under 100 MB)
L=$1; A=$2; O=$3; N=$4; T=$(mktemp -d); D=$(python3 -c "print($N/60)")
ffmpeg -v error -y -f concat -safe 0 -i "$L" -vf "tpad=stop_mode=clone:stop_duration=0.5" -c:v libx264 -preset slow -crf ${CRF:-18} -maxrate ${MAXRATE:-24M} -bufsize ${BUFSIZE:-48M} -bf 2 -x264-params "keyint=60:open-gop=0" -pix_fmt yuv420p -profile:v high -level 4.2 -force_key_frames $D -r 60 "$T/v.mp4"
ffmpeg -v error -y -i "$T/v.mp4" -i "$A" -map 0:v -map 1:a -c:v copy -frames:v $N -c:a aac -b:a 320k -aac_tns 0 -ar 48000 -t $D -movflags +faststart "$O"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate -of csv=p=0 "$O"; ffprobe -v error -select_streams v -show_entries packet=size -of csv=p=0 "$O" | tail -6 | tr '\n' ' '; echo; ls -la "$O" | awk '{print $5/1e6 " MB"}'

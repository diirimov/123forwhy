#!/bin/bash
# The V2 excerpt of the supplied recording: 15.000 s from sample 237993 (5.3967 s of the file), decoded once, nothing applied (no gain, no fade, no resampling, no pitch change).
set -e; D=$(cd "$(dirname "$0")/../../music" && pwd); ffmpeg -v error -y -i "$D/SOURCE_golden_brown_slowed_reverb.mp3" -map 0:a -af "atrim=start_sample=237993:end_sample=899493,asetpts=PTS-STARTPTS" -c:a pcm_s24le "$D/OPENING_EXCERPT_V2_15S.wav"; ffprobe -v error -show_entries stream=sample_rate,channels,duration -of default=nw=1 "$D/OPENING_EXCERPT_V2_15S.wav"

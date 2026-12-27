#!/bin/bash
# The excerpt of the supplied recording: 15.000 s from 0.830 s of the file, decoded once, nothing applied (no gain, no fade, no resampling).
set -e; D=$(cd "$(dirname "$0")/../../music" && pwd); ffmpeg -v error -y -i "$D/SOURCE_golden_brown_slowed_reverb.mp3" -map 0:a -af "atrim=start=0.830:duration=15,asetpts=PTS-STARTPTS" -c:a pcm_s24le "$D/OPENING_EXCERPT_15S.wav"; ffprobe -v error -show_entries stream=sample_rate,channels,duration_ts,duration -of default=nw=1 "$D/OPENING_EXCERPT_15S.wav"

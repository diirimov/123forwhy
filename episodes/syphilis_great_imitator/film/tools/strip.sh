#!/bin/bash
# strip.sh VIDEO OUT.jpg START(frame) STEP COUNT COLS WIDTH [crop w:h:x:y]
v=$1; o=$2; s=$3; k=$4; n=$5; c=$6; w=$7; cr=${8:+crop=$8,}
ffmpeg -loglevel error -y -i $v -vf "select='gte(n\,$s)*not(mod(n-$s\,$k))',${cr}scale=$w:-1,tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 -q:v 3 $o

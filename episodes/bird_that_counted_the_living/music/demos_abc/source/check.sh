#!/usr/bin/env bash
# bash check.sh a b c: render with stems into $CENSUS_TMP, then every meter at once (about a minute)
cd "$(dirname "$0")"; export CENSUS_TMP=${CENSUS_TMP:-/tmp/census}; mkdir -p $CENSUS_TMP; python3 render.py "$@" --tmp --stems 2>&1 | grep -v Warn | tail -8
for x in "$@"; do python3 look.py $x > $CENSUS_TMP/look_$x.txt 2>&1 & done; python3 tune_heard.py "$@" > $CENSUS_TMP/heard.txt 2>&1 &
W=(); for x in "$@"; do W+=($(ls $CENSUS_TMP/${x^^}_*.wav)); done; S=$PWD; python3 ears.py "${W[@]}" 2>/dev/null > $CENSUS_TMP/ears.txt & wait
for x in "$@"; do cut -c1-420 $CENSUS_TMP/look_$x.txt; done; grep -v Warn $CENSUS_TMP/heard.txt | tail -4; grep SCORE $CENSUS_TMP/ears.txt; python3 grit_check.py "${W[@]}"

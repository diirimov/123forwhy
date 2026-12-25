#!/usr/bin/env bash
# bash check.sh a b c: render with stems into $CENSUS_TMP, then every meter at once
cd "$(dirname "$0")"; export CENSUS_TMP=${CENSUS_TMP:-/tmp/census}; PY=${PY:-python3}; mkdir -p $CENSUS_TMP; [ -n "$NORENDER" ] || { for x in "$@"; do rm -f $CENSUS_TMP/THE_FIRST_FAVELA_${x^^}.wav; done; $PY render.py "$@" --tmp --stems > $CENSUS_TMP/render.txt 2>&1; grep FAVELA_. $CENSUS_TMP/render.txt; for x in "$@"; do [ -s $CENSUS_TMP/THE_FIRST_FAVELA_${x^^}.wav ] || { echo "RENDER OF $x FAILED"; grep -E "Error|line" $CENSUS_TMP/render.txt | tail -5; exit 1; }; done; }
W=(); for x in "$@"; do f=$CENSUS_TMP/THE_FIRST_FAVELA_${x^^}.wav; W+=($f@4.6 $f@0); $PY look.py $x > $CENSUS_TMP/look_$x.txt 2>&1 & $PY clash.py $x > $CENSUS_TMP/clash_$x.txt 2>&1 & done; $PY tune_heard.py "$@" > $CENSUS_TMP/heard.txt 2>&1 &
$PY ears.py "${W[@]}" 2>/dev/null > $CENSUS_TMP/ears.txt & $PY grit_check.py "${W[@]%@*}" > $CENSUS_TMP/grit.txt 2>&1 & wait
for x in "$@"; do cut -c1-430 $CENSUS_TMP/look_$x.txt; done; grep -v Warn $CENSUS_TMP/heard.txt | tail -4; grep SCORE $CENSUS_TMP/ears.txt; sort -u $CENSUS_TMP/grit.txt; for x in "$@"; do head -${CL:-14} $CENSUS_TMP/clash_$x.txt; done

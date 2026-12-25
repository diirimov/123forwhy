#!/usr/bin/env bash
# bash check.sh a b c: render with stems into $CENSUS_TMP, then every meter at once
cd "$(dirname "$0")"; export CENSUS_TMP=${CENSUS_TMP:-/tmp/census}; PY=${PY:-python3}; mkdir -p $CENSUS_TMP; [ -n "$NORENDER" ] || $PY render.py "$@" --tmp --stems 2>&1 | grep -v Warn | tail -8
W=(); for x in "$@"; do W+=($CENSUS_TMP/${x^^}_ROTTING_FACTORY_GIRLS.wav); $PY look.py $x > $CENSUS_TMP/look_$x.txt 2>&1 & done; $PY tune_heard.py "$@" > $CENSUS_TMP/heard.txt 2>&1 &
$PY narrate.py "$@" --tmp > $CENSUS_TMP/nar.txt 2>&1 & $PY ears.py "${W[@]/%/@6}" 2>/dev/null > $CENSUS_TMP/ears.txt & $PY grit_check.py "${W[@]}" > $CENSUS_TMP/grit.txt & wait
for x in "$@"; do cut -c1-430 $CENSUS_TMP/look_$x.txt; done; grep -v Warn $CENSUS_TMP/heard.txt | tail -4; grep SCORE $CENSUS_TMP/ears.txt; cat $CENSUS_TMP/grit.txt $CENSUS_TMP/nar.txt

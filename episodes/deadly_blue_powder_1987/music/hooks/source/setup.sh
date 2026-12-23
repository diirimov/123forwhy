#!/usr/bin/env bash
# Rendering the previews needs only:  pip install numpy scipy soundfile numba pyloudnorm praat-parselmouth
# (every synthesiser part is stored in ../parts, every recording in ../../samples).
# This script is for CHANGING synthesiser parts (Surge XT) and for the listening checks (ears.py, about 1.1 GB in ~/.cache/hms).
set -euo pipefail
pip install pedalboard mido librosa tensorflow-cpu tf_keras sentencepiece
T=$(mktemp -d); curl -fsSL -o "$T/surge.deb" https://github.com/surge-synthesizer/releases-xt/releases/download/1.3.4/surge-xt-linux-x64-1.3.4.deb
dpkg-deb -x "$T/surge.deb" "$T/x"; mkdir -p /usr/lib/vst3 /usr/share; cp -r "$T/x/usr/lib/vst3/." /usr/lib/vst3/; cp -r "$T/x/usr/share/surge-xt" /usr/share/; rm -r "$T"
H="$HOME/.cache/hms/models"; mkdir -p "$H"; cd "$H"; g(){ [ -s "$2" ] || curl -fsSL -o "$2" "$1"; }
g https://storage.googleapis.com/audioset/yamnet.h5 yamnet.h5; for f in yamnet.py params.py features.py yamnet_class_map.csv; do g "https://raw.githubusercontent.com/tensorflow/models/master/research/audioset/yamnet/$f" "$f"; done
M=savedmodels/musiccoca_mv212f_cpu_novocab; mkdir -p "coca/$M/variables" coca/vocabularies; B=https://storage.googleapis.com/magenta-rt-public
for f in "$M/saved_model.pb" "$M/fingerprint.pb" "$M/variables/variables.index" "$M/variables/variables.data-00000-of-00001" vocabularies/musiccoca_mv212f_vocab.model; do g "$B/$f" "coca/$f"; done
echo done

#!/usr/bin/env bash
# Rendering needs nothing from here: the voices, drum hits and grooves in use are in ../samples.
#   pip install numpy scipy soundfile numba pyloudnorm praat-parselmouth
# This script fetches what the LISTENERS and the CASTING need (about 2.5 GB in ~/.cache/hms).
#   pip install librosa tensorflow-cpu tf_keras sentencepiece sherpa-onnx mido
set -euo pipefail
H="$HOME/.cache/hms"; mkdir -p "$H/models" "$H/data"; cd "$H/models"; g(){ [ -s "$2" ] || curl -fsSL -o "$2" "$1"; }
# 1. YAMNet (AudioSet classifier) and MusicCoCa (music + text space of Google Magenta RealTime, CC BY 4.0)
g https://storage.googleapis.com/audioset/yamnet.h5 yamnet.h5; for f in yamnet.py params.py features.py yamnet_class_map.csv; do g "https://raw.githubusercontent.com/tensorflow/models/master/research/audioset/yamnet/$f" "$f"; done
M=savedmodels/musiccoca_mv212f_cpu_novocab; mkdir -p "coca/$M/variables" coca/vocabularies; B=https://storage.googleapis.com/magenta-rt-public
for f in "$M/saved_model.pb" "$M/fingerprint.pb" "$M/variables/variables.index" "$M/variables/variables.data-00000-of-00001" vocabularies/musiccoca_mv212f_vocab.model; do g "$B/$f" "coca/$f"; done
# 2. Whisper base, to check that the words are understood
[ -d sherpa-onnx-whisper-base ] || { curl -fsSL -o wb.tbz https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.tar.bz2; tar xjf wb.tbz; rm wb.tbz; }
# 3. the voices to cast from: Multilingual Spoken Words Corpus (CC BY 4.0) pt + ha, Speech Commands v0.02 (CC BY 4.0); human drumming: Groove MIDI Dataset (CC BY 4.0)
cd "$H/data"; W=https://storage.googleapis.com/public-datasets-mswc/audio; for l in pt ha; do [ -d $l ] || { mkdir $l; curl -fsSL $W/$l.tar.gz | tar xz -C $l; }; done
[ -d sc ] || { mkdir sc; curl -fsSL https://storage.googleapis.com/download.tensorflow.org/data/speech_commands_v0.02.tar.gz | tar xz -C sc ./happy ./follow; }
g https://storage.googleapis.com/magentadata/datasets/groove/groove-v1.0.0-midionly.zip gmd.zip; [ -d gmd ] || { mkdir gmd; (cd gmd && unzip -q ../gmd.zip); }
echo done

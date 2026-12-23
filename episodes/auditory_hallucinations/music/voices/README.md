# V3 INSIDE YOUR HEAD: 15 s voice preview (awaiting approval)

- `../VOICES_V3_WITH_WHISPERS_15S.wav` full mix; `../VOICES_V3_VOCALS_ONLY.wav` voices at mix level, same start point.
- Instrumental: the approved `hooks/VOICES_MUSIC_V3_INSIDE_YOUR_HEAD.wav`, read as is. Under words only, 500 Hz-6 kHz dips by up to 8 dB.
- `takes/`: Kokoro speech (female `af_nicole`; male `am_onyx` + 35 % breathy style), a recorded giggle the user supplied
  for Kuru, a recorded male breath from Medieval Medicine. `voices_cues.json`: timings.
- Kokoro gives soft, breathy, *voiced* murmurs, not true whispers. Recordings to replace them: see the list below.
- Rebuild: `python3 source/make_takes.py <kokoro models dir>` then `python3 source/mix_voices.py`.
- Lesson: a word that starts exactly on a downbeat hit loses its first consonant on a phone; start it 50-70 ms later.

## ElevenLabs recordings wanted (dry, mono, 48 kHz WAV, no music, no reverb, 3 takes each)
| File | Voice | Text and direction | Max length |
|---|---|---|---|
| F_daniel_1 | woman, about 30 | [whispers] "Daniel..." unvoiced, lips at the microphone, tender | 0.8 s |
| F_look | same woman | [whispers] "Look at him." quiet, to someone else | 0.85 s |
| F_daniel_2 | same woman | [whispers] "Daniel..." slower, almost a sigh | 1.1 s |
| M_see | man, about 40 | "See? He can hear us." low, calm, half smiling | 1.8 s |
| M_listening | same man | [whispers] "He's listening." very close, small breath in first | 1.6 s |
| M_daniel | same man | [whispers] "Daniel..." flat, patient | 0.9 s |

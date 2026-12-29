"""Looks for intelligible talk in the sounds: a small speech recogniser (Whisper, on this machine only) reads every file that could hold voices.
  data/raw/audio/venv/bin/python -I tools/assets-audio/speech.py [name ...]
It cannot prove that nothing is understandable; it finds clear speech. Such models invent words from noise, so look at the confidence:
'sure' counts words above 0.6."""
import sys, json, os
from faster_whisper import WhisperModel
D = 'public/assets/audio'; T = json.load(open(f'{D}/audio.json'))['sounds']; want = sys.argv[1:] or [n for n, s in T.items() if s['c'] in ('bed', 'crowd', 'azaan', 'metro', 'door', 'machine') or n.startswith(('horn_b', 'horn_a', 'horn_c', 'eng_a', 'eng_b', 'eng_c', 'start', 'tea', 'temple', 'bird_e', 'bird_m', 'shutter'))]
m = WhisperModel(os.environ.get('MODEL', 'base'), device='cpu', compute_type='int8', cpu_threads=3, download_root='data/raw/audio/whisper')
for n in want:
    seg, info = m.transcribe(n if os.path.exists(n) else f"{D}/{T[n]['f']}", beam_size=1, condition_on_previous_text=False, word_timestamps=True, no_speech_threshold=1.1, log_prob_threshold=None); out, sure = [], 0
    for s in seg: w = [x for x in (s.words or []) if x.probability > 0.6]; sure += len(w); out.append(f"[{s.start:.0f}-{s.end:.0f} p{s.avg_logprob:.1f} sure {len(w)}/{len(s.words or [])}] {s.text.strip()[:60]}")
    print(f"{n:16} {info.language} {info.language_probability:.2f} sure {sure:2} |", ' || '.join(out[:3]))

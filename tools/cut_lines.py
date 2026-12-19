"""Cut one ElevenLabs voice take into per-line clips at 1.3x, with caption word times.

Usage (repo root):  python3 tools/cut_lines.py episodes/epNN/voice
Needs in that folder:
  take.mp3        the single voice take (all lines, in order)
  words_raw.txt   "word start end|word start end|..."  (seconds, from the ElevenLabs words field; audio tags removed)
  lines.json      [{"id": "n1a", "words": [first_index, last_index]}, ...]  (0-based, inclusive, in take order)
Writes: <id>.wav per line, timeline.json (gapless say() start times), vow.json (per-line caption word starts + end, seconds after the clip's nominal
start, already /1.3), lead.json (how far each clip really starts before its nominal start, /1.3).
In scene.js paste VOW = vow.json and call say(id, t0, dur, 'TEXT', ...) with one caption word per spoken word.
ElevenLabs word starts often run ~0.1-0.25 s late, so each cut walks back to real silence (no clipped first syllable).
"""
import sys, os, json, subprocess, wave, numpy as np
# SP = per-clip speed-up (default 1.3). For an already-fast owner-recorded take use e.g. SP=0.85 (env var).
D = sys.argv[1]; SP = float(os.environ.get('SP', 1.3)); SR = 44100
subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', f'{D}/take.mp3', '-ac', '1', '-ar', str(SR), f'{D}/take.wav'], check=True)
w = wave.open(f'{D}/take.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
words = [x.rsplit(' ', 2) for x in open(f'{D}/words_raw.txt').read().strip().split('|')]
words = [(t, float(s), float(e)) for t, s, e in words]
lines = json.load(open(f'{D}/lines.json'))
def db(t, win=0.04):
    i = max(0, int(t * SR)); s = a[i:i + int(win * SR)]
    return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9) if len(s) else -120
vow, lead = {}, {}
prev_end = 0.0
for k, L in enumerate(lines):
    i0, i1 = L['words']
    nom = words[i0][1] - 0.04
    start = nom
    while start - 0.01 > prev_end + 0.01 and db(start - 0.04) > -45: start -= 0.01   # walk back into silence
    end = words[i1][2]
    nxt = words[lines[k + 1]['words'][0]][1] if k + 1 < len(lines) else len(a) / SR
    while end < nxt - 0.06 and db(end) > -45: end += 0.01                              # let the tail ring out
    end = min(end + 0.06, nxt - 0.02)
    prev_end = end
    dur = end - start
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', f'{D}/take.wav', '-af',
                    f'atrim=start={start:.3f}:end={end:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0, dur - 0.04):.3f}:d=0.04,atempo={SP}',
                    f"{D}/{L['id']}.wav"], check=True)
    vow[L['id']] = [round((words[j][1] - nom) / SP, 3) for j in range(i0, i1 + 1)] + [round((words[i1][2] - nom) / SP, 3)]
    lead[L['id']] = round(max(0.0, nom - start) / SP, 3)
    print(f"{L['id']:5s} {' '.join(words[j][0] for j in range(i0, i1 + 1))!r:45s} {start:6.2f}-{end:6.2f}  lead {lead[L['id']]}")
json.dump(vow, open(f'{D}/vow.json', 'w')); json.dump(lead, open(f'{D}/lead.json', 'w'))
# Back-to-back timeline with NO dead air: each line's audio starts GAP s after the previous one ends.
GAP = 0.03; t = 0.12; tl = {}
for L in lines:
    w2 = wave.open(f"{D}/{L['id']}.wav"); ln = w2.getnframes() / w2.getframerate()
    tl[L['id']] = round(t + lead[L['id']], 3); t = t + ln + GAP
json.dump(tl, open(f'{D}/timeline.json', 'w'))
print('timeline.json (say() start times, zero pauses):', json.dumps(tl), f' total {t:.2f}s scene time = {t/1.3:.2f}s final')
print('VOW =', json.dumps(vow))

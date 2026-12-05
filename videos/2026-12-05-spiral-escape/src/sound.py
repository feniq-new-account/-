# Sound for "1 ball vs 50 rings": every bounce plays the next note of a pentatonic tune (it climbs as rings fall),
# every break is a glass chime + a short crack, the escape is a big bell chord. All synthesized from events.json
# (exported from sim.js, same run as the picture). No noise bed.
# python sound.py events.json draft.wav  →  then scripts/loudness.py draft.wav sound-full.wav
import sys, json, wave, numpy as np

SR = 48000
ev = json.load(open(sys.argv[1]))
END = ev['end']
out = np.zeros((int(SR * (END + 1)), 2))
rng = np.random.default_rng(5)

def add(sig, t, pan=0.0):
    i = int(t * SR); n = min(len(sig), len(out) - i)
    if n <= 0: return
    out[i:i + n, 0] += sig[:n] * (1 - pan) ** .5 * .9
    out[i:i + n, 1] += sig[:n] * (1 + pan) ** .5 * .9

def pluck(f, amp, dur=.45):
    # marimba-ish: fundamental + 4th harmonic that dies fast, soft attack, no harsh top
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / .16) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / .03)
    return amp * s * np.minimum(1, t / .002)

def chime(f, amp, dur=1.2):
    # glass bell: inharmonic partials
    n = int(SR * dur); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .18)
         + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .07))
    return amp * s * np.minimum(1, t / .003)

def crack(amp, dur=.07):
    # smoothed noise burst: the ring snapping (short, not a bed)
    n = int(SR * dur); t = np.arange(n) / SR
    nz = np.convolve(rng.standard_normal(n), np.ones(6) / 6, 'same')
    return amp * nz * np.exp(-t / .015)

def boom(amp, dur=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 90 * np.exp(-t / .25) + 45
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .35) * np.minimum(1, t / .005)

PENTA = [0, 2, 4, 7, 9]                       # major pentatonic
def note(step, base=60):                      # step through the scale → MIDI → Hz
    o, d = divmod(step, 5); return 440 * 2 ** ((base + 12 * o + PENTA[d] - 69) / 12)
TUNE = [0, 2, 4, 2, 3, 4, 6, 4, 5, 3, 4, 2]  # an original climbing figure, repeated

nb = 0
for e in ev['events']:
    if e['type'] == 'bounce':
        lift = e['ring'] // 10                # every 10 rings the tune moves up a step: tension builds
        f = note(TUNE[nb % len(TUNE)] + lift)
        add(pluck(f, .32 + .28 * (e['v'] or .5)), e['t'], pan=((nb * 7) % 9 - 4) / 10)
        nb += 1
    else:
        r = e['ring']
        add(chime(note(5 + r // 5, 60), .38), e['t'], pan=((r * 5) % 9 - 4) / 12)
        add(crack(.22), e['t'])
        if r == 49: add(boom(.7), e['t'])

# escape: a big chord, then the tail rings out to the end
T = ev['escapedAt']
for k, m in enumerate([72, 76, 79, 84, 88]):
    add(chime(440 * 2 ** ((m - 69) / 12), .30, dur=3.2), T + .04 + k * .05, pan=(k - 2) / 4)

n = int(SR * END); out = out[:n]
fade = int(SR * .4); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out = out / (np.max(np.abs(out)) + 1e-9) * .5
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('ok', round(END, 2), 's,', nb, 'bounces')

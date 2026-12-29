"""Makes every sound of the home page from nothing but numbers.

No recordings and no samples are used, so nobody else's licence applies.
    python make.py [new]  (needs numpy, scipy and ffmpeg)
writes public/sound/*.mp3. Loops carry a little of themselves on both sides
(LEAD seconds), because an mp3 never starts exactly where its music does;
src/components/kitchen/sound.js loops the part in between.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import fftconvolve, lfilter

SR = 44100
LEAD = 0.15
OUT = Path(__file__).resolve().parents[2] / 'public' / 'sound'
rng = np.random.default_rng(7)


def secs(d):
    return np.arange(int(round(d * SR))) / SR


def noise(d, low, high, soft=0.35):
    """Noise between two frequencies; it repeats without a seam."""
    n = int(round(d * SR))
    f = np.fft.rfftfreq(n, 1 / SR)
    with np.errstate(divide='ignore'):
        x = np.log2(np.maximum(f, 1e-3))
    shape = 1 / (1 + np.exp(-(x - np.log2(low)) / soft)) / (1 + np.exp((x - np.log2(high)) / soft))
    spec = shape * np.exp(2j * np.pi * rng.random(len(f)))
    y = np.fft.irfft(spec, n)
    return y / np.sqrt(np.mean(y**2))


def grains(d, rate, decay):
    """How rough paper, salt or a peel feels: many small random bumps."""
    n = int(round(d * SR))
    hits = (rng.random(n) < rate / SR) * rng.exponential(1, n)
    return lfilter([1], [1, -np.exp(-1 / (decay * SR))], hits)


def fade(y, a=0.004, b=0.02):
    y = y.copy()
    i, j = int(a * SR), int(b * SR)
    y[:i] *= np.linspace(0, 1, i)
    y[-j:] *= np.linspace(1, 0, j)
    return y


def save(name, y, peak, loop=False, rate='96k'):
    y = y / np.max(np.abs(y)) * peak
    if loop:
        k = int(LEAD * SR)
        y = np.concatenate([y[-k:], y, y[:k]])
    OUT.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
           '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', rate, str(OUT / f'{name}.mp3')]
    subprocess.run(cmd, input=pcm, check=True)


# ---- a pencil on paper: short strokes, each a little different -------------
def pencil(d, bright):
    t = secs(d) / d
    hand = np.sin(np.pi * t**0.8) ** 0.8  # presses down, moves, lifts
    tooth = 0.45 + 0.55 * np.minimum(grains(d, 900, 0.0011), 2.2)
    lead = noise(d, 1700 * bright, 5200 * bright) * tooth
    paper = 0.35 * noise(d, 350, 1100)
    return fade((lead + paper) * hand)


# ---- potatoes ---------------------------------------------------------------
def peel(d, tone):
    t = secs(d) / d
    ridges = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(np.linspace(85, 135, len(t))) / SR)
    blade = noise(d, 1100 * tone, 3400 * tone) * ridges * (0.5 + 0.5 * np.minimum(grains(d, 500, 0.002), 2))
    return fade((blade + 0.5 * noise(d, 280, 700)) * np.sin(np.pi * t**0.6) ** 0.7)


def motor():
    d = 2.0  # every frequency fits a whole number of times
    t = secs(d)
    wobble = 0.12 * np.sin(2 * np.pi * 7 * t)
    y = sum(np.sin(2 * np.pi * 96 * n * t + n * wobble + n * n) / n**1.25 for n in range(1, 13))
    y += 0.16 * np.sin(2 * np.pi * 768 * t + 2 * wobble)
    y *= 1 + 0.16 * np.sin(2 * np.pi * 12 * t)
    return y + 0.35 * noise(d, 300, 1500) * (1 + 0.5 * np.sin(2 * np.pi * 6 * t))


# ---- the pot ----------------------------------------------------------------
def blob(f0, f1, d):
    """A bubble: a round note that slides up as it shrinks."""
    t = secs(d)
    f = f0 + (f1 - f0) * (t / d) ** 1.4
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.3)) * np.minimum(1, t / 0.004)


def simmer():
    d = 4.0
    y = 0.05 * noise(d, 120, 420)
    for _ in range(52):
        f = rng.uniform(260, 760)
        b = blob(f, f * rng.uniform(1.3, 1.9), rng.uniform(0.07, 0.17)) * rng.uniform(0.15, 0.7)
        at = rng.integers(len(y))
        y[(at + np.arange(len(b))) % len(y)] += b
    return y


def pop(k):
    b = blob(300 * k, 860 * k, 0.17)
    lips = noise(0.012, 700, 2600) * np.linspace(1, 0, int(0.012 * SR)) ** 2 * 0.12
    b[: len(lips)] += lips
    return fade(b)


def steam():
    d = 1.5
    t = secs(d)
    k = np.clip(t / 0.5, 0, 1)
    low, high = noise(d, 300, 1100), noise(d, 1500, 6000)
    return fade((low * (1 - 0.6 * k) + high * (0.15 + 0.5 * k)) * np.minimum(1, t / 0.12) ** 1.5 * np.exp(-np.maximum(0, t - 0.25) / 0.33), 0.004, 0.2)


def whoosh():
    """Between two scenes: warm air that swells, spreads out and is gone. The
    screen is covered after 0.6 s, and that is where it is fullest."""
    d = 1.5
    t = secs(d)
    x = np.clip(t / 0.6, 0, 1)
    swell = (x * x * (3 - 2 * x)) ** 1.3 * np.exp(-np.maximum(0, t - 0.6) / 0.24)
    open_ = np.exp(-(((t - 0.66) / 0.3) ** 2))  # brighter in the middle
    breath = 1 + 0.12 * np.interp(t, np.linspace(0, d, 14), rng.normal(size=14))
    y = 0.75 * noise(d, 160, 520, 0.5) + 0.75 * noise(d, 420, 1250, 0.5) * (0.35 + 0.65 * open_) + 0.22 * noise(d, 1300, 3800, 0.6) * open_
    return fade(y * swell * breath, 0.02, 0.35)


def pour(d=2.7):
    """Hot water into a cup: the stream, the bubbles it drags under, and the
    hollow of the cup, whose note climbs as it fills. Hot water sounds low."""
    n = int(d * SR)
    t = secs(d)[:n]
    flow = np.clip(t / 0.16, 0, 1) ** 1.5 * np.clip((d - 0.3 - t) / 0.35, 0, 1)
    wobble = 1 + 0.22 * np.interp(t, np.linspace(0, d, 34), rng.normal(size=34))
    y = (0.5 * noise(d, 420, 1900, 0.5)[:n] + 0.13 * noise(d, 2000, 6000, 0.5)[:n]) * wobble
    bubbles = np.zeros(n)
    for _ in range(round(620 * d / 2.7)):
        at = rng.uniform(0.05, d - 0.35)
        f = np.exp(rng.normal(np.log(620 + 330 * at / d), 0.42))
        b = blob(f, f * rng.uniform(1.05, 1.5), rng.uniform(0.02, 0.075)) * rng.exponential(0.32)
        i = int(at * SR)
        b = b[: n - i]
        bubbles[i : i + len(b)] += b
    y = (y + bubbles) * flow
    # the hollow above the water
    hollow, step = np.zeros(n + 2048), 1024
    window = np.hanning(2048)
    for i in range(0, n - 2048, step):
        w = 2 * np.pi * (430 + 620 * (i / n) ** 1.3) / SR
        a = np.sin(w) / 9
        piece = np.concatenate([y[max(0, i - 2048) : i], y[i : i + 2048]])
        hollow[i : i + 2048] += lfilter([a, 0, -a], [1 + a, -2 * np.cos(w), 1 - a], piece)[-2048:] * window
    y = 0.7 * y + 1.5 * hollow[:n]
    for at, f in [(d - 0.27, 900), (d - 0.12, 1050)]:  # the last drops
        b = blob(f, f * 1.7, 0.08) * 0.55 * np.max(np.abs(y))
        i = int(at * SR)
        y[i : i + len(b)] += b
    return fade(y, 0.01, 0.03)


# ---- the plate --------------------------------------------------------------
def plop():
    y = np.zeros(int(0.5 * SR))
    for at, size, wet in [(0, 1, 1), (0.105, 0.55, 1.3)]:
        d = 0.13
        t = secs(d)
        thud = np.sin(2 * np.pi * np.cumsum(np.linspace(190, 95, len(t))) / SR) * np.exp(-t / 0.035)
        slap = 0.3 * noise(d, 350 * wet, 1900 * wet) * np.exp(-t / 0.018)
        i = int(at * SR)
        y[i : i + len(t)] += size * fade(thud + slap, 0.002, 0.03)
    t = secs(0.36)
    china = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, a, q in [(1870, 0.06, 0.08), (3120, 0.035, 0.05), (4630, 0.015, 0.03)])
    i = int(0.012 * SR)
    y[i : i + len(t)] += china
    return fade(y)


def sprinkle():
    d = 0.95
    t = secs(d)
    shakes = sum(np.exp(-(((t - at) / 0.085) ** 2)) * s for at, s in [(0.13, 1), (0.42, 0.85), (0.71, 0.65)])
    return fade(noise(d, 3200, 8500) * np.minimum(grains(d, 1500, 0.0009), 2.5) * shakes)


# ---- a ukulele --------------------------------------------------------------
def pluck(midi, d, hard):
    """One nylon string: its overtones, the higher ones dying away first."""
    f0 = 440 * 2 ** ((midi - 69) / 12)
    t = secs(d)
    y = np.zeros(len(t))
    ring = 0.95 * (392 / f0) ** 0.35
    for n in range(1, 15):
        f = f0 * n * np.sqrt(1 + 0.00012 * n * n)
        if f > 9000:
            break
        a = np.sin(n * np.pi * 0.23) / n ** (1.75 - 0.35 * hard)
        q = ring / (1 + 0.42 * (n - 1))
        # the string swings in two directions that are not quite in tune
        y += a * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.0011 * t + 1)) * np.exp(-t / q)
    nail = noise(d, 900, 3800) * np.exp(-t / 0.004) * 0.05
    return fade((y * np.minimum(1, t / 0.0022) + nail) * hard, 0.001, 0.05)


def body(y):
    """The small wooden box it is held against."""
    out = 0.75 * y
    for f, q, g in [(410, 6, 0.5), (720, 8, 0.28), (1250, 7, 0.16)]:
        w = 2 * np.pi * f / SR
        a = np.sin(w) / (2 * q)
        out += g * lfilter([a, 0, -a], [1 + a, -2 * np.cos(w), 1 - a], y)
    return out


# strings from nearest the chin to the floor: G C E A, with the G high
CHORDS = {'C': [67, 60, 64, 72], 'Am': [69, 60, 64, 69], 'F': [69, 60, 65, 69], 'G7': [67, 62, 65, 71], 'Em': [67, 64, 67, 71], 'Dm': [69, 62, 65, 69]}
BARS = ['C', 'Em', 'F', 'C', 'Am', 'Dm', 'F', 'G7']
# the tune on the top string: (eighth in the bar, note)
TUNE = [
    [(0, 72), (3, 76), (6, 74)],
    [(0, 71), (3, 74), (6, 71)],
    [(0, 72), (3, 69), (6, 72)],
    [(0, 67), (4, 72)],
    [(0, 72), (3, 76), (6, 72)],
    [(0, 74), (3, 72), (6, 69)],
    [(0, 69), (3, 72), (6, 74)],
    [(0, 71), (3, 74), (5, 71), (6, 67)],
]
PICK = [1, 2, 0, 2, 1, 2, 0, 2]


def ukulele():
    beat = 60 / 88
    total = int(round(len(BARS) * 4 * beat * SR))
    y = np.zeros(total)

    def play(at, midi, hard):
        note = pluck(midi, 1.9, hard)
        i = int((at + rng.uniform(0, 0.009)) * SR)
        y[(i + np.arange(len(note))) % total] += note  # rings on into the next round

    for b, (name, tune) in enumerate(zip(BARS, TUNE)):
        strings = CHORDS[name]
        for e in range(8):
            at = (b * 4 + e / 2 + (0.07 if e % 2 else 0)) * beat  # a little lilt
            if e == 0:
                for s in range(3):  # the thumb rolls over the chord
                    play(at + s * 0.021, strings[s], 0.42)
            else:
                play(at, strings[PICK[e]], 0.3 * rng.uniform(0.85, 1.1))
            for when, midi in tune:
                if when == e:
                    play(at + (0.063 if e == 0 else 0), midi, 0.66 * rng.uniform(0.92, 1.05))
    y = body(y)
    # a small room, also carried round the loop
    t = secs(0.55)
    room = rng.normal(size=len(t)) * np.exp(-t / 0.11)
    room = lfilter([0.25], [1, -0.75], room)
    wet = fftconvolve(np.concatenate([y[-len(room):], y]), room)[len(room) : len(room) + total]
    return y + wet * 0.16 * np.std(y) / np.std(wet)


def new():
    save('steam-whoosh', whoosh(), 0.5)
    save('tea-pour', pour(), 0.6)


if __name__ == '__main__':
    if sys.argv[1:] == ['new']:  # only the two later sounds
        new()
        sys.exit()
    new()
    for i, (d, b) in enumerate([(0.24, 1), (0.34, 0.9), (0.19, 1.12), (0.42, 0.95), (0.28, 1.06), (0.16, 0.98)]):
        save(f'pencil-{i}', pencil(d, b), 0.5)
    for i, (d, k) in enumerate([(0.26, 1), (0.3, 0.9), (0.24, 1.12)]):
        save(f'peel-{i}', peel(d, k), 0.5)
    for i, k in enumerate([1, 1.26, 1.5]):
        save(f'pop-{i}', pop(k), 0.6)
    save('plop', plop(), 0.6)
    save('sprinkle', sprinkle(), 0.5)
    save('steam', steam(), 0.5)
    save('motor', motor(), 0.5, loop=True)
    save('simmer', simmer(), 0.5, loop=True)
    save('ukulele', ukulele(), 0.6, loop=True, rate='112k')

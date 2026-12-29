"""The small sounds of every page, made from nothing but numbers like the kitchen's.

Three are recordings, beside this file, in the public domain (CC0 1.0), by way of
the npm package game-sound-effects 0.2.6 (public/sounds/...):
pour-into-cup-cc0.mp3 and water-pour-cc0.mp3, the pouring, from OpenGameArt
(opengameart/pour-2.mp3 and water_flow-2.mp3);
cloth-cc0.mp3, the cloth in `collect`, by Kenney, kenney.nl (rpg-audio/cloth2.mp3).

    python tools/page-sounds/make.py [folder]     (needs numpy, scipy and ffmpeg)
writes public/sound/page-*.mp3. Loudness is set here, by measurement: LOUD is
how loud the loudest tenth of a second of each file is (K-weighted, like LUFS).
src/components/kitchen/effects.js plays them as they are.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/kitchen-sounds'))
import make as kitchen  # noqa: E402
from make import SR, blob, fade, grains, noise, pencil, secs  # noqa: E402

rng = np.random.default_rng(21)


# ---- tools ------------------------------------------------------------------
def ring(d, modes, strike=0.0015):
    """A struck thing: (frequency, strength, seconds it rings)."""
    t = secs(d)
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau) for f, a, tau in modes)
    return y * np.minimum(1, t / strike)


def lay(d, *parts):
    """Puts (start, strength, sound) after one another in d seconds."""
    y = np.zeros(int(d * SR))
    for start, k, x in parts:
        i = int(start * SR)
        x = x[: len(y) - i]
        y[i : i + len(x)] += k * x
    return y


def curve(d, *points):
    at, value = zip(*points)
    return np.interp(secs(d), at, value)


def paper(d, crackle=700, low=700, high=4800):
    """Paper moving: air, and many tiny bends."""
    bends = np.minimum(grains(d, crackle, 0.0016), 2.4)
    return noise(d, low, high, 0.5) * (0.3 + 0.7 * bends)


def wood(f, d=0.2, dull=0.5):
    modes = [(f, 1, 0.032), (f * 2.42, 0.45, 0.018), (f * 4.1, 0.2, 0.009), (f * 0.52, 0.5, 0.05)]
    t = secs(d)
    return ring(d, modes) + dull * noise(d, 300, 2200) * np.exp(-t / 0.007) * 0.4


def china(f, d=0.3, soft=1.0):
    """A glazed cup: short, bright, and held by something."""
    t = secs(d)
    modes = [(f, 1, 0.05 * soft), (f * 1.62, 0.5, 0.032 * soft), (f * 2.55, 0.28, 0.02), (f * 3.7, 0.12, 0.012), (f * 0.31, 0.6, 0.022)]
    return ring(d, modes, 0.0008) + 0.12 * noise(d, 1500, 5000) * np.exp(-t / 0.003)


def creak(d, low, high, seed):
    """Wood that sticks and slips: clicks that quicken and slow, in a box."""
    r = np.random.default_rng(seed)
    n = int(d * SR)
    rate = np.interp(np.linspace(0, 1, n), [0, 0.35, 0.75, 1], [low, high, high * 0.8, low * 0.8])
    rate *= 1 + 0.12 * np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 12), r.normal(size=12))
    turns = np.cumsum(rate) / SR
    hits = np.diff(np.floor(turns), prepend=0) * (0.7 + 0.3 * r.random(n))
    y = np.zeros(n)
    for f, q, g in [(310, 9, 1), (540, 11, 0.8), (930, 12, 0.45), (1480, 12, 0.2)]:
        w = 2 * np.pi * f / SR
        a = np.sin(w) / (2 * q)
        y += g * lfilter([a, 0, -a], [1 + a, -2 * np.cos(w), 1 - a], hits)
    return y / np.max(np.abs(y)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6


# ---- on every page ----------------------------------------------------------
def tap():
    """A finger on a disc of thick paper."""
    d = 0.11
    t = secs(d)
    return fade(ring(d, [(205, 1, 0.014), (410, 0.4, 0.008)]) + 0.5 * noise(d, 700, 2900) * np.exp(-t / 0.006), 0.001, 0.03)


def say():
    """Somebody small opens their mouth."""
    return fade(lay(0.26, (0, 0.8, blob(330, 470, 0.13)), (0.085, 1, blob(430, 690, 0.15))))


def recording(name):
    """One of the recordings beside this file, without the rumble below."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(Path(__file__).parent / name), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return sosfilt(butter(2, 200, 'hp', fs=SR, output='sos'), np.frombuffer(raw, '<f4').astype(float))


def collect():
    """Into the pocket, as in a game: real cloth rubs as it slips in, one round
    little pop, and a soft pat as it lies at the bottom."""
    cloth = sosfilt(butter(1, 5000, 'lp', fs=SR, output='sos'), recording('cloth-cc0.mp3'))
    cloth = cloth / np.abs(cloth).max()
    t = secs(0.16)
    pat = ring(0.16, [(150, 1, 0.03), (240, 0.5, 0.02)], 0.004) + 0.3 * noise(0.16, 300, 1200) * np.exp(-t / 0.03)
    return fade(lay(0.45, (0, 0.6, cloth), (0.07, 0.6, blob(340, 560, 0.13)), (0.2, 0.55, pat)), 0.004, 0.08)


def star_chime():
    """Everything is found: a wind chime swept upwards, then stars that go on
    twinkling. In C and a little flat, like the song that starts with it."""
    r = np.random.default_rng(8)
    scale = [0, 2, 4, 7, 9]  # C D E G A: no two of them quarrel
    c6 = 440 * 2 ** ((15 - 0.15) / 12)

    def star(step, long=1.0):
        f = c6 * 2 ** ((step // 5 * 12 + scale[step % 5]) / 12)
        beat = f + 1.6  # two thin bars never agree quite: that is the shimmer
        tau = long * 0.62 * (c6 / f) ** 0.45
        return ring(2.4, [(f, 0.6, tau), (beat, 0.4, tau * 0.9), (f * 2.76, 0.16, tau * 0.3), (f * 5.4, 0.05, tau * 0.1)], 0.001)

    sweep = [(0.055 * i + 0.012 * r.random(), 0.45 + 0.04 * i, star(i)) for i in range(11)]
    late = [(0.75 + 0.155 * i + 0.09 * r.random(), 0.5 * 0.86 ** i * (0.6 + 0.4 * r.random()), star(int(r.integers(5, 14)))) for i in range(12)]
    last = [(0.62, 0.8, star(10, 1.5)), (0.62, 0.5, star(7, 1.5))]
    return fade(lay(3.9, *sweep, *last, *late), 0.001, 0.9)


# ---- coming in --------------------------------------------------------------
def enter_home():
    """A wooden spoon, knocked off twice on the rim of the pot."""
    pot = [(520, 1, 0.13), (1130, 0.45, 0.09), (1790, 0.22, 0.05), (2650, 0.1, 0.03)]
    knock = lambda k: lay(0.55, (0, 0.8, wood(390 * k)), (0, 0.55, ring(0.5, [(f * k, a, q) for f, a, q in pot])))
    return fade(lay(0.85, (0.01, 0.9, knock(1)), (0.2, 1, knock(1.015)), (0.33, 0.25, knock(0.99))), 0.001, 0.15)


def enter_room():
    """The ladles on their rail, touched by the door's draught."""
    parts = []
    for at, f, k in [(0.02, 1310, 0.8), (0.17, 1720, 0.6), (0.27, 1475, 0.75), (0.49, 2040, 0.42), (0.63, 1310, 0.38), (0.86, 1720, 0.22)]:
        parts.append((at, k, ring(0.75, [(f, 1, 0.17), (f * 2.71, 0.3, 0.08), (f * 5.1, 0.08, 0.03), (f * 0.5, 0.2, 0.05)], 0.003)))
    return fade(lay(1.5, *parts), 0.002, 0.3)


def enter_fridge():
    """The door's rubber lets go and closes, and the motor hums behind it."""
    d = 2.1
    t = secs(d)
    seal = noise(0.16, 250, 1300) * curve(0.16, (0, 0), (0.05, 1), (0.16, 0))
    thud = ring(0.4, [(74, 1, 0.075), (118, 0.7, 0.055), (196, 0.35, 0.03), (330, 0.15, 0.015)], 0.003)
    jars = ring(0.3, [(2350, 1, 0.035), (3280, 0.5, 0.025)], 0.002)
    hum = sum(a * np.sin(2 * np.pi * f * t + f) for f, a in [(100, 0.5), (150, 0.2), (200, 0.7), (300, 0.35), (400, 0.2), (600, 0.06)])
    hum = (hum + 0.12 * noise(d, 180, 900)) * curve(d, (0, 0), (0.35, 0), (0.75, 1), (1.2, 0.9), (d, 0))
    return fade(lay(d, (0, 0.28, seal), (0.13, 1, thud), (0.16, 0.05, jars), (0.215, 0.035, jars), (0, 0.13, hum)), 0.004, 0.2)


def enter_pantry():
    """A cupboard's door: it creaks open and touches the wall."""
    return fade(lay(1.15, (0, 0.62, creak(0.72, 26, 62, 5)), (0.79, 0.85, wood(178, 0.3)), (0.885, 0.3, wood(196, 0.25))), 0.004, 0.1)


def enter_coffee():
    """A cup is set on its saucer, and settles."""
    return fade(lay(0.75, (0.005, 0.8, china(1240)), (0.115, 1, china(1090, 0.4, 1.5)), (0.19, 0.3, china(1180)), (0.245, 0.17, china(1205)), (0.285, 0.1, china(1190))), 0.001, 0.15)


# ---- the recipe book --------------------------------------------------------
def book_open():
    """1.15 s, as the cover takes: the spine gives, pages breathe, it lies."""
    d = 1.4
    sweep = paper(d, 260, 350, 2600) * curve(d, (0, 0), (0.15, 0.2), (0.62, 1), (0.98, 0.35), (1.1, 0), (d, 0))
    board = ring(0.3, [(108, 1, 0.045), (171, 0.6, 0.03), (290, 0.25, 0.015)], 0.003)
    return fade(lay(d, (0.02, 0.2, creak(0.34, 38, 74, 9)), (0, 0.13, sweep), (1.02, 0.85, board), (1.03, 0.1, paper(0.16) * np.exp(-secs(0.16) / 0.03))), 0.01, 0.1)


def page_turn():
    """Lifted at its corner, through the air, laid down."""
    d = 0.78
    lift = paper(0.16, 900, 1300, 6000) * curve(0.16, (0, 0), (0.03, 1), (0.16, 0))
    air = noise(d, 350, 2100, 0.6) * curve(d, (0, 0), (0.1, 0.1), (0.4, 1), (0.6, 0.35), (0.7, 0), (d, 0))
    down = paper(0.14, 800, 500, 3600) * np.exp(-secs(0.14) / 0.028)
    return fade(lay(d, (0, 0.5, lift), (0, 0.34, air), (0.59, 0.6, down)), 0.004, 0.05)


def page_riffle():
    d = 0.72
    flicks = []
    at = 0.01
    for i in range(9):
        x = paper(0.09, 900, 900, 5200) * np.exp(-secs(0.09) / 0.014)
        flicks.append((at, 0.55 + 0.45 * np.sin(np.pi * (i + 1) / 10), x))
        at += 0.066 - 0.003 * i + rng.uniform(-0.006, 0.006)
    return fade(lay(d, *flicks, (0, 0.2, noise(d, 400, 2200, 0.6) * np.sin(np.pi * secs(d) / d))), 0.002, 0.08)


# ---- the pantry -------------------------------------------------------------
def open_can():
    """The lid is let go with a click, bends, and rings a little."""
    tin = [(860, 1, 0.07), (1490, 0.6, 0.06), (2380, 0.4, 0.045), (3650, 0.18, 0.025)]
    rip = noise(0.3, 1500, 5200) * (0.4 + 0.6 * np.sin(2 * np.pi * np.cumsum(np.linspace(60, 120, len(secs(0.3)))) / SR) ** 2) * curve(0.3, (0, 0), (0.05, 0.7), (0.24, 1), (0.3, 0))
    return fade(lay(0.75, (0.01, 0.7, ring(0.12, [(1900, 1, 0.008), (3100, 0.6, 0.006), (700, 0.7, 0.012)])), (0.07, 0.17, rip), (0.33, 0.8, ring(0.4, tin))), 0.001, 0.12)


def open_bag():
    """Foil that crinkles, and tears from left to right."""
    d = 0.62
    crinkle = noise(d, 1800, 6500) * np.minimum(grains(d, 95, 0.0045), 2.6) * curve(d, (0, 0.6), (0.12, 1), (0.3, 0.5), (0.5, 0.35), (d, 0))
    tear = noise(0.32, 1100, 4800) * (0.45 + 0.55 * np.minimum(grains(0.32, 420, 0.002), 2.2)) * curve(0.32, (0, 0), (0.06, 0.6), (0.25, 1), (0.32, 0))
    return fade(lay(d, (0, 0.75, crinkle), (0.07, 0.6, tear)), 0.004, 0.08)


def open_box():
    """Cardboard rubs on cardboard, and the lid gives."""
    rub = noise(0.26, 350, 1900) * (0.5 + 0.5 * np.minimum(grains(0.26, 300, 0.004), 2)) * curve(0.26, (0, 0), (0.08, 0.8), (0.22, 1), (0.26, 0))
    flap = ring(0.25, [(168, 1, 0.03), (265, 0.6, 0.02), (520, 0.3, 0.01)], 0.002) + 0.3 * noise(0.25, 500, 2600) * np.exp(-secs(0.25) / 0.01)
    return fade(lay(0.55, (0, 0.3, rub), (0.25, 1, flap), (0.33, 0.25, flap)), 0.004, 0.08)


def put_back():
    """Set down on the shelf's board."""
    return fade(lay(0.32, (0, 1, wood(205, 0.25)), (0.062, 0.3, wood(222, 0.2))), 0.001, 0.08)


def shelves():
    """Several of them moved along at once."""
    return fade(lay(0.6, *[(at, k, wood(f, 0.2)) for at, k, f in [(0, 0.6, 240), (0.07, 0.8, 285), (0.125, 0.5, 215), (0.2, 0.9, 262), (0.29, 0.6, 230)]]), 0.001, 0.1)


def cupboard():
    """The next cupboard rolls up and stops."""
    d = 0.75
    roll = (noise(d, 110, 520, 0.4) + 0.3 * noise(d, 600, 1900)) * (0.65 + 0.35 * np.minimum(grains(d, 70, 0.008), 2)) * curve(d, (0, 0), (0.14, 1), (0.42, 0.8), (0.56, 0), (d, 0))
    return fade(lay(d, (0, 0.3, roll), (0.53, 0.9, wood(150, 0.2))), 0.006, 0.06)


# ---- the coffee table -------------------------------------------------------
def letter_out():
    d = 0.6
    return fade(paper(d, 420, 900, 4600) * curve(d, (0, 0), (0.12, 0.5), (0.3, 1), (0.45, 0.6), (d, 0)), 0.01, 0.1)


def letter_in():
    """In again, 0.6 s, and the flap is folded over it and stroked flat."""
    d = 1.0
    slide = paper(0.56, 380, 700, 3900) * curve(0.56, (0, 0), (0.2, 0.5), (0.48, 1), (0.56, 0))
    crease = paper(0.17, 1300, 1100, 5200) * curve(0.17, (0, 0), (0.02, 1), (0.17, 0))
    return fade(lay(d, (0, 0.55, slide), (0.8, 0.9, crease)), 0.01, 0.05)


def seal():
    """Warm wax gives way under the stamp, which then stands on the table."""
    d = 0.36
    t = secs(d)
    wax = noise(d, 220, 900) * curve(d, (0, 0), (0.02, 1), (0.09, 0.5), (0.16, 0), (d, 0))
    return fade(lay(d, (0, 1, ring(d, [(132, 1, 0.045), (210, 0.5, 0.03), (365, 0.2, 0.014)], 0.003)), (0, 0.18, wax), (0.2, 0.2, blob(300, 520, 0.09))) * np.minimum(1, (d - t) / 0.05), 0.002, 0.05)


def letter_off():
    """It flies away: a flutter that climbs and thins out."""
    d = 0.95
    t = secs(d)
    x = t / d
    flutter = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(11 + 10 * x) / SR)
    y = noise(d, 420, 1700, 0.5) * (1 - x) + noise(d, 1100, 4600, 0.5) * x * 0.7
    return fade(y * flutter * np.sin(np.pi * x**0.75) ** 1.3, 0.02, 0.2)


def kiwi_drop():
    """A round bird, all feathers, on a wooden table."""
    thud = lambda f: ring(0.2, [(f, 1, 0.035), (f * 1.6, 0.4, 0.02)], 0.004)
    return fade(lay(0.42, (0, 1, thud(118)), (0.15, 0.4, thud(134)), (0, 0.12, noise(0.2, 400, 1800) * np.exp(-secs(0.2) / 0.03))), 0.002, 0.08)


def chirp():
    """Two short, breathy whistles."""

    def whistle(d, a, b):
        t = secs(d)
        f = a + (b - a) * (t / d) ** 0.7 + 24 * np.sin(2 * np.pi * 27 * t)
        tone = 2 * np.pi * np.cumsum(f) / SR
        return (np.sin(tone) + 0.12 * np.sin(2 * tone) + 0.1 * noise(d, a, b * 1.5)) * np.sin(np.pi * t / d) ** 0.8

    return fade(lay(0.5, (0.01, 0.8, whistle(0.15, 1150, 1650)), (0.21, 1, whistle(0.24, 1250, 1980))))


def cup_up():
    return fade(lay(0.2, (0, 1, china(1420, 0.2, 0.8))), 0.001, 0.05)


def cup_down():
    """On the wooden table, not on a saucer."""
    return fade(lay(0.3, (0, 0.55, china(980, 0.25)), (0, 0.8, wood(235, 0.2)), (0.055, 0.2, china(1040, 0.2))), 0.001, 0.08)


def cup(y, low, high, q=3.2):
    """What a cup adds: the air in it hums along, higher as it fills up."""
    out = np.zeros(len(y))
    band = lows = 0.0
    f = 2 * np.sin(np.pi * low * (high / low) ** np.linspace(0, 1, len(y)) / SR)
    for i, x in enumerate(y):
        lows += f[i] * band
        band += f[i] * (x - lows - band / q)
        out[i] = band / q
    return out


STREAM = 0.2 # more of it sounds like a flush


def pour(start, d, top, low, high, slow=1.0, echo=0.4, end=0.35):
    """Something poured into a cup: two real recordings, the splashing in the
    cup from `start` seconds on and the steady stream under it, `slow` times as
    slow (and lower), heard from inside the cup. `top` takes the edge off; `low`
    to `high` is how the hum of the cup rises."""
    n = int((d - 0.2) * SR)

    def part(name, start):
        raw = recording(name)[int(start * SR) :]
        y = np.interp(np.arange(n) / slow, np.arange(len(raw)), raw, right=0)
        # without its bursts: loud and quiet moments come closer together
        near = np.sqrt(np.convolve(y**2, np.ones(2205) / 2205, 'same')) + 1e-4
        y = y / near**0.5
        return y / np.sqrt((y**2).mean())

    y = part('pour-into-cup-cc0.mp3', start) + STREAM * part('water-pour-cc0.mp3', 2.7 + start)
    y = sosfilt(butter(2, top, 'lp', fs=SR, output='sos'), y)
    t = secs(n / SR)[:n]
    y *= np.sin(np.pi / 2 * np.clip(t / 0.1, 0, 1)) ** 2 * np.sin(np.pi / 2 * np.clip((n / SR - t) / end, 0, 1)) ** 1.5
    y = np.append(y, np.zeros(int(d * SR) - n))
    hum = cup(y, low, high)
    wet = 0.5 * y + 1.3 * hum
    # the walls: short, soft reflections that die within a tenth of a second
    r = np.random.default_rng(5)
    walls = r.standard_normal(int(0.16 * SR)) * np.exp(-secs(0.16) / 0.035)
    walls = sosfilt(butter(1, [300, 1800], 'bp', fs=SR, output='sos'), walls)
    walls /= np.sqrt((walls**2).sum())
    return fade(wet + echo * np.convolve(wet, walls)[: len(wet)], 0.002, 0.05)


# ---- loudness ---------------------------------------------------------------
def weighted(y):
    """The filter of LUFS, worked out for this sample rate."""

    def shelf(f, q, db):
        a, w = 10 ** (db / 40), 2 * np.pi * f / SR
        s, c, r = np.sin(w) / (2 * q), np.cos(w), 2 * np.sqrt(a) * np.sin(w) / (2 * q)
        b = [a * (a + 1 + (a - 1) * c + r), -2 * a * (a - 1 + (a + 1) * c), a * (a + 1 + (a - 1) * c - r)]
        return b, [a + 1 - (a - 1) * c + r, 2 * (a - 1 - (a + 1) * c), a + 1 - (a - 1) * c - r]

    w = 2 * np.pi * 38.135 / SR
    s, c = np.sin(w) / (2 * 0.5003), np.cos(w)
    b, a = shelf(1681.97, 0.7072, 4)
    return lfilter([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + s, -2 * c, 1 - s], lfilter(b, a, y))


def loudest(y):
    """The loudest tenth of a second, in LUFS."""
    k = int(0.1 * SR)
    power = np.cumsum(np.concatenate([np.zeros(k), weighted(y) ** 2, np.zeros(k)]))
    return -0.691 + 10 * np.log10(np.max(power[k:] - power[:-k]) / k)


# About as loud as the music to the ear (Rain's wish), so 5 to 12 dB below the
# home story's own sounds, which play far less often: the hissing and flowing
# ones lowest, for they fill the whole range of a phone's speaker. The chime is
# as Rain approved it, together with the song it leads into.
SOUNDS = {
    'tap': (tap, -28), 'say': (say, -22.5), 'collect': (collect, -22),
    'all-found': (star_chime, -16.5),
    'enter-home': (enter_home, -24.5), 'enter-room': (enter_room, -26), 'enter-fridge': (enter_fridge, -22),
    'enter-pantry': (enter_pantry, -22), 'enter-coffee': (enter_coffee, -25),
    'book-open': (book_open, -23.5), 'page-turn': (page_turn, -26.5), 'page-riffle': (page_riffle, -28),
    'open-can': (open_can, -26), 'open-bag': (open_bag, -26), 'open-box': (open_box, -26),
    'put-back': (put_back, -21), 'shelves': (shelves, -24), 'cupboard': (cupboard, -24),
    'letter-out': (letter_out, -28), 'letter-in': (letter_in, -25.5), 'seal': (seal, -20.5), 'letter-off': (letter_off, -28.5),
    'kiwi-drop': (kiwi_drop, -21.5), 'chirp': (chirp, -24), 'cup-up': (cup_up, -29), 'cup-down': (cup_down, -24),
    'tea': (lambda: pour(0.4, 1.8, 5000, 620, 1150), -25.5), 'milk': (lambda: pour(1.4, 1.8, 2400, 430, 760, 1.25, 0.3), -27), 'scribble': (lambda: pencil(0.17, 0.95), -35),
}


if __name__ == '__main__':
    if len(sys.argv) > 1:
        kitchen.OUT = Path(sys.argv[1])
    for name, (draw, level) in SOUNDS.items():
        y = draw()
        y = y * 10 ** ((level - loudest(y)) / 20)
        peak = np.max(np.abs(y))
        print(f'{name:13} {len(y) / SR:.2f} s  {level} LUFS  peak {peak:.2f}' + ('  TOO HIGH' if peak > 0.95 else ''))
        kitchen.save(f'page-{name}', y, peak)
    # the home page's last scene; how loud it plays is in kitchen/sound.js
    kitchen.save('tea-pour', pour(0.2, 2.9, 5000, 560, 1200), 0.6)

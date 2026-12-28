"""The Fridge page's three sounds, made from nothing but numbers like the kitchen's.

    python tools/fridge-sounds/make.py [folder]     (needs numpy, scipy and ffmpeg)
writes fridge-lift, fridge-slide (a loop) and fridge-stick to public/sound.
"""
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/kitchen-sounds'))
import make as kitchen  # noqa: E402
from make import SR, fade, grains, noise, secs  # noqa: E402


def ring(d, modes):
    t = secs(d)
    return sum(a * np.sin(2 * np.pi * f * t + f) * np.exp(-t / tau) for f, a, tau in modes)


def at(y, d, start):
    out = np.zeros(len(secs(d)))
    i = int(start * SR)
    out[i:i + len(y)] += y[:len(out) - i]
    return out


def lift():
    """The magnet lets go, and its paper rustles after it."""
    d = 0.24
    t = secs(d)
    snap = ring(0.06, [(1700, 1, .006), (2900, .6, .004), (420, .7, .012)])
    paper = noise(d, 1500, 5200) * np.minimum(grains(d, 420, .0025), 2) * np.exp(-((t - .1) / .055) ** 2)
    return fade(at(snap, d, .004) + .16 * paper, .001, .03)


def slide():
    d = 1.6
    return noise(d, 420, 2300) * (.7 + .3 * np.minimum(grains(d, 260, .004), 2)) + .5 * noise(d, 150, 420)


def stick():
    """A click, a tiny second one, and the hollow door answering."""
    d = 0.42
    click = ring(.09, [(1450, 1, .009), (2650, .55, .006), (4100, .25, .004)])
    door = ring(d, [(116, .75, .075), (187, .5, .06), (268, .32, .045), (415, .2, .03)])
    return fade(at(click, d, .002) + at(.32 * click, d, .041) + door, .001, .08)


if __name__ == '__main__':
    if len(sys.argv) > 1:
        kitchen.OUT = Path(sys.argv[1])
    kitchen.save('fridge-lift', lift(), .55)
    kitchen.save('fridge-slide', slide(), .4, loop=True)
    kitchen.save('fridge-stick', stick(), .7)

"""Takes the highlight off the painted red button, so that it can move by itself.

    python split_button.py ../../public/paint/bigred.webp ../../public/paint/kitchen
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

source, out = sys.argv[1], Path(sys.argv[2])
ball = np.asarray(Image.open(source).convert('RGBA')).astype(float)

# the highlight is the only pale thing in the upper left of the ball
box = np.zeros(ball.shape[:2], bool)
box[60:195, 72:208] = True
pale = Image.fromarray((box & (ball[..., 1] > 92) & (ball[..., 2] > 92)).astype('uint8') * 255)
pale = pale.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3))
shine = np.asarray(pale.filter(ImageFilter.GaussianBlur(0.8))) / 255
cover = np.asarray(pale.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2.5))) / 255

# underneath goes paint from the middle of the ball
red = np.roll(ball, (-62, -100), (0, 1))
plain = ball.copy()
plain[..., :3] = ball[..., :3] * (1 - cover[..., None]) + red[..., :3] * cover[..., None]
only = ball.copy()
only[..., 3] = shine * 255

for name, pixels in (('button', plain), ('button-shine', only)):
    Image.fromarray(pixels.round().astype('uint8')).save(out / f'{name}.webp', quality=88, method=6)

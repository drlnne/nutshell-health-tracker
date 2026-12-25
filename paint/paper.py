"""A small seamless sheet of paper grain for the page itself: warm brown and white specks, almost transparent."""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
N = 360; r = np.random.default_rng(7); f = lambda s: (lambda a: a / a.std())(G(r.standard_normal((N, N)), s, mode='wrap'))
g = f(.62) * .85 + f(1.1) * .35; a = np.clip(np.abs(g) - .2, 0, 1.7) * 7.5; a = np.round(a / 3) * 3          # a few steps of opacity, about 5 % at most
im = np.zeros((N, N, 4), np.uint8); im[..., :3] = np.where(g[..., None] > 0, (120, 62, 58), (255, 250, 244)); im[..., 3] = a; im[a == 0] = 0
Image.fromarray(im).save(os.path.join(os.path.dirname(__file__), '..', 'img', 'paper.webp'), lossless=True, quality=100, method=6)

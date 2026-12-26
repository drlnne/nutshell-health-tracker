"""Paints the home screen icons, sharper than the pictures in the app. Run: python3 pages/icons.py
A phone only notices a new icon when its file name changes, so change NAME here, in manifest.webmanifest and in build.js."""
import os, sys, glob, tempfile
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/../paint'); os.chdir(f'{H}/../paint')
from PIL import Image, ImageDraw
import art
from brush import Sheet
NAME = 'noisette3'; S = 1024
def paint(box, scale, seed, k, f):
    s = Sheet(box, scale, seed); s.k = k; f(s)
    with tempfile.TemporaryDirectory() as d: s.save(f'{d}/x.webp', 95); return Image.open(f'{d}/x.webp').convert('RGBA')
def wall(s, x, y, k):
    """her pink wall with one pair of leaves, uneven and faded, that looks like a heart if you want it to (the owner loves it, and not when it is a neat heart)"""
    P = lambda p: ' '.join(f'{x + a * k:.2f} {y + b * k:.2f}' for a, b in p); leaf = lambda p: 'M' + P(p[:1]) + ''.join('C' + P(p[i:i + 3]) for i in range(1, len(p), 3)) + 'Z'
    s.a[:] = 1; s.wash('M-20-20H120V120H-20Z', '#d98591', k=.8, edge=0, vary=.32, pool=(0, .1))
    s.wash(leaf([(.3, .4), (-1.8, -.8), (-2.9, -4.6), (-2.7, -8.2), (-2.5, -10.8), (-1.6, -12.8), (-.7, -13.2), (.4, -13.4), (1.2, -10.4), (1.6, -7.6), (1.9, -5.2), (1.7, -2), (.3, .4)]), '#c25f74', k=.66, edge=.25)
    s.wash(leaf([(-.4, .4), (.6, -2.4), (2.9, -5.8), (5.3, -7.8), (6.8, -9), (8.2, -9.6), (8.7, -8.9), (9.1, -7.8), (7.1, -4.3), (5, -2.2), (3.2, -.5), (1.2, .9), (-.4, .4)]), '#c25f74', k=.54, edge=.25)
    s.line(f'M{x - 5.6 * k} {y - 1.6 * k}l{1.8 * k} {2 * k}', .7, col='#b04f66', a=.6); s.line(f'M{x} {y + 2.4 * k}q{.4 * k} {1.6 * k} {-.2 * k} {3 * k}', .7, col='#b04f66', a=.45)
HER = paint(art.PET, 4, 'squirrel-awake', .2, lambda s: art.sit(s, 0)); NOSE = 224 / 576 * HER.width, 266 / 544 * HER.height
def icon(size, zoom, nose, leaf, round_=0, tilt=6):
    """zoom = how wide her picture is, compared with the icon; nose and leaf = where they are, in hundredths. She leans towards the leaf heart, and her feet and tail run over the edge: a whole squirrel is too small to see."""
    im = paint((0, 0, 100, 100), 10, 'wall', .11, lambda s: wall(s, *leaf)).resize((S, S), Image.LANCZOS)
    glow = Image.new('RGBA', (S, S), (255, 236, 214, 0)); glow.putalpha(Image.radial_gradient('L').resize((S, S)).point(lambda v: max(0, 170 - v))); im.alpha_composite(glow)
    r = S * zoom / HER.width; q = HER.rotate(tilt, Image.BICUBIC, center=NOSE).resize((int(S * zoom), int(HER.height * r)), Image.LANCZOS)
    her = Image.new('RGBA', (S, S)); her.paste(q, (int(S * nose[0] / 100 - NOSE[0] * r), int(S * nose[1] / 100 - NOSE[1] * r))); im.alpha_composite(her)
    if round_: a = Image.new('L', (S, S), 0); ImageDraw.Draw(a).rounded_rectangle((0, 0, S - 1, S - 1), int(S * round_), fill=255); im.putalpha(a)
    return im.resize((size, size), Image.LANCZOS)
if __name__ == '__main__':
    for f in glob.glob(f'{H}/icons/*.png'): os.remove(f)
    # a phone cuts the edges off the full one (it shows about the middle 87%), so everything sits a little closer together there
    far, near = (1.08, (54.5, 57), (17.5, 40, 1.05)), (1.23, (55.5, 57), (12.5, 38.5, 1.2))
    for name, a in {'192': (192, *near, .22), '512': (512, *near, .22), 'full-512': (512, *far), 'apple': (180, *near)}.items(): icon(*a).save(f'{H}/icons/{NAME}-{name}.png', optimize=True)

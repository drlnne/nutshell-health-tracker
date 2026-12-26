"""Paints the home screen icons, sharper than the pictures in the app. Run: python3 pages/icons.py
A phone only notices a new icon when its file name changes, so change NAME here, in manifest.webmanifest and in build.js."""
import os, sys, glob, tempfile
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{H}/../paint'); os.chdir(f'{H}/../paint')
from PIL import Image, ImageDraw
import art
from brush import Sheet
NAME = 'noisette2'; S = 1024
def paint(box, scale, seed, k, f):
    s = Sheet(box, scale, seed); s.k = k; f(s)
    with tempfile.TemporaryDirectory() as d: s.save(f'{d}/x.webp', 95); return Image.open(f'{d}/x.webp').convert('RGBA')
def wall(s):
    """her pink wall, with one pair of leaves that looks like a heart, between her ears (the owner loves it)"""
    s.a[:] = 1; s.wash('M-20-20H120V120H-20Z', '#d98591', k=.8, edge=0, vary=.32, pool=(0, .1)); x, y = 43.3, 28
    for m in (-1, 1): s.wash(f'M{x} {y}C{x+m*2.6} {y-.9} {x+m*9} {y-5.2} {x+m*7.3} {y-10.8}C{x+m*5.6} {y-14.2} {x+m*.7} {y-11.2} {x} {y-7.3}Z', '#b83f5b', k=1, edge=.45)
    s.line(f'M{x} {y+1}q.6 2-.3 3.500', .8, col='#a5405a', a=.7)
HER = paint(art.PET, 4, 'squirrel-awake', .2, lambda s: art.sit(s, 0)); WALL = paint((0, 0, 100, 100), 10, 'wall', .11, wall).resize((S, S), Image.LANCZOS)
def icon(size, zoom, round_=0):
    """zoom = how wide her picture is, compared with the icon. Her face is in the middle, and her feet and tail may run over the edge: a whole squirrel is too small to see."""
    im = WALL.copy(); glow = Image.new('RGBA', (S, S), (255, 236, 214, 0)); glow.putalpha(Image.radial_gradient('L').resize((S, S)).point(lambda v: max(0, 170 - v))); im.alpha_composite(glow)
    w = int(S * zoom); q = HER.resize((w, HER.height * w // HER.width), Image.LANCZOS); her = Image.new('RGBA', (S, S)); her.paste(q, (int(S * .5 - w * .46), int(S * .5 - q.height * .425))); im.alpha_composite(her)
    if round_: a = Image.new('L', (S, S), 0); ImageDraw.Draw(a).rounded_rectangle((0, 0, S - 1, S - 1), int(S * round_), fill=255); im.putalpha(a)
    return im.resize((size, size), Image.LANCZOS)
if __name__ == '__main__':
    for f in glob.glob(f'{H}/icons/*.png'): os.remove(f)
    # a phone cuts the edges off the full one (it shows about the middle 87%), so she is a little smaller there
    for name, a in {'192': (192, 1.22, .22), '512': (512, 1.22, .22), 'full-512': (512, 1.08), 'apple': (180, 1.22)}.items(): icon(*a).save(f'{H}/icons/{NAME}-{name}.png', optimize=True)

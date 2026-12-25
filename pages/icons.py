"""Makes the home screen icons from the paintings. Run: python3 pages/icons.py"""
import os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); I = lambda n: Image.open(f'{H}/../img/{n}.webp').convert('RGBA')
def icon(size, zoom, round_=0):
    """zoom = how wide Noisette is, compared with the icon"""
    S = 1024; bg = I('bg'); k = bg.height / 940; x, y = 800 + 290, 70                    # a plain piece of the pink wall
    im = bg.crop((int(x * k), int(y * k), int((x + 170) * k), int((y + 170) * k))).resize((S, S), Image.LANCZOS)
    glow = Image.new('RGBA', (S, S), (255, 236, 214, 0)); m = Image.radial_gradient('L').resize((S, S)).point(lambda v: max(0, 150 - v)); glow.putalpha(m); im.alpha_composite(glow)
    q = I('squirrel-awake'); w = int(S * zoom); q = q.resize((w, int(q.height * w / q.width)), Image.LANCZOS)
    im.alpha_composite(q, (int(S * .5 - w * .5), int(S * .5 - q.height * .5)))
    if round_: a = Image.new('L', (S, S), 0); ImageDraw.Draw(a).rounded_rectangle((0, 0, S - 1, S - 1), int(S * round_), fill=255); im.putalpha(a)
    return im.resize((size, size), Image.LANCZOS)
for name, a in {'icon-192': (192, .86, .22), 'icon-512': (512, .86, .22), 'icon-full-512': (512, .7), 'apple-touch-icon': (180, .8)}.items(): icon(*a).save(f'{H}/icons/{name}.png', optimize=True)

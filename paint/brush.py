"""A small watercolour and ink engine. Coordinates are scene units (the burrow is 800 x 440); S pixels per unit."""
import numpy as np, zlib, functools
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, map_coordinates, gaussian_filter1d as G1
from svgelements import Path, Move

PAPER = np.array([1, .975, .94]); INK = '#4a2a2f'
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
E = lambda x, y, a, b=None: f'M{x-a} {y}A{a} {b or a} 0 1 1 {x+a} {y}A{a} {b or a} 0 1 1 {x-a} {y}Z'

def points(d, gap=1.2):
    out = []
    for sub in Path(d).as_subpaths():
        sub = Path(sub); pts = []
        for seg in sub:
            if isinstance(seg, Move) or seg.start is None: continue
            n = max(2, int(seg.length(error=1e-3) / gap)); pts += [(p.x, p.y) for p in (seg.point(t) for t in np.linspace(0, 1, n, endpoint=False))]
        last = [s for s in sub if not isinstance(s, Move)]
        if last: pts.append((last[-1].end.x, last[-1].end.y))
        if len(pts) > 2: out.append(np.array(pts))
    return out

def local(f):
    """Run a brushstroke on the patch of the sheet it touches, not on the whole sheet."""
    @functools.wraps(f)
    def g(self, d, *a, **o):
        if d is None or getattr(self, 'patch', 0): return f(self, d, *a, **o)
        q = np.concatenate(points(d, 4)); pad = 9 + 3.2 * (o.get('soft') or (a[2] if f.__name__ == 'tint' and len(a) > 2 else 3 if f.__name__ == 'tint' else 0))
        x0, y0 = np.maximum(0, ((q.min(0) - [self.x, self.y] - pad) * self.S).astype(int)); x1, y1 = np.minimum([self.W, self.H], ((q.max(0) - [self.x, self.y] + pad) * self.S).astype(int))
        if x1 - x0 < 8 or y1 - y0 < 8: return np.zeros((self.H, self.W), np.float32)
        v = object.__new__(Sheet); cut = (slice(y0, y1), slice(x0, x1)); v.patch = 1; v.k = self.k; v.S, v.r = self.S, self.r; v.x, v.y = self.x + x0 / self.S, self.y + y0 / self.S; v.W, v.H = int(x1 - x0), int(y1 - y0); v.w, v.h = v.W / v.S, v.H / v.S
        v.c, v.a, v.grain, v.gr, v.wx, v.wy = (k[cut] for k in (self.c, self.a, self.grain, self.gr, self.wx, self.wy))
        for k in ('clip', 'm'):
            if o.get(k) is not None: o[k] = o[k][cut]
        m = f(v, d, *a, **o)
        if m is None: return None
        full = np.zeros((self.H, self.W), np.float32); full[cut] = m; return full
    return g

class Sheet:
    k = .2                                                         # how grainy; set lower for backgrounds so they stay behind
    def __init__(self, box, S=2, seed='x'):
        self.x, self.y, self.w, self.h = box; self.S = S; self.W, self.H = int(self.w * S), int(self.h * S)
        self.r = np.random.default_rng(zlib.crc32(seed.encode())); self.c = np.tile(PAPER, (self.H, self.W, 1)).astype(np.float32); self.a = np.zeros((self.H, self.W), np.float32)
        g = self.n(.55) * .6 + self.n(1.3) * .4; self.grain = np.clip(g, -2, 2) * .5
        self.wx, self.wy = self.n(13), self.n(13)
        keep, self.r = self.r, np.random.default_rng(zlib.crc32((seed + 'grain').encode())); self.gr = np.clip(self.n(.5) * .8 + self.n(1) * .6, -1.6, 1.6); self.r = keep
    def stipple(self, m, k=.55):                                    # a soft edge breaks up into specks of pigment, like an old printed picture book
        return np.clip(m + k * self.k / .2 * self.gr * 4 * m * (1 - m), 0, 1)
    def n(self, sig):                                              # smooth noise, about -1..1
        sig *= self.S; k = max(1, int(sig / 3)); q = sig / k; e = int(3 * q) + 4; a = G(self.r.standard_normal((self.H // k + 8 + 2 * e, self.W // k + 8 + 2 * e)), q); a = a[e:-e, e:-e] * (2 * np.pi ** .5 * q / 1.6)
        if k == 1: return a[:self.H, :self.W].astype(np.float32)
        return np.asarray(Image.fromarray(a.astype(np.float32)).resize((self.W, self.H), Image.BICUBIC, box=(2, 2, 2 + self.W / k, 2 + self.H / k)))
    def px(self, p, amp, own=0):                                   # units -> pixels, with a hand's wobble
        q = (p - [self.x, self.y]) * self.S; yx = [np.clip(q[:, 1], 0, self.H - 1), np.clip(q[:, 0], 0, self.W - 1)]
        q = q + amp * self.S * np.stack([map_coordinates(self.wx, yx, order=1), map_coordinates(self.wy, yx, order=1)], 1)
        return q + own * self.S * self.r.standard_normal(2)
    @local
    def mask(self, d, amp=1.3, own=.5, rough=.3):
        im = Image.new('L', (self.W * 2, self.H * 2), 0); dr = ImageDraw.Draw(im)
        for p in points(d): dr.polygon([tuple(v) for v in self.px(p, amp, own) * 2], fill=255)
        m = np.asarray(im.resize((self.W, self.H), Image.BOX), np.float32) / 255
        if rough: m = np.clip((G(m, .7 * self.S) + rough * .35 * self.grain * (G(m, 2 * self.S) < .97) - .5) * 3.2 + .5, 0, 1)
        return m
    @local
    def wash(self, d, col, k=1, edge=.55, vary=.4, pool=(.25, .35), clip=None, m=None, soft=0):
        """Transparent pigment: denser at the rim, uneven inside, settling into the paper."""
        m = self.mask(d) if m is None else m
        if soft: m = self.stipple(G(m, soft * self.S))
        if clip is not None: m = m * clip
        ys, xs = np.nonzero(m > .01)
        if not len(ys): return m
        rim = np.clip((1 - G(m, 1.5 * self.S)) * 2, 0, 1) if not soft else 0
        yy, xx = np.mgrid[0:self.H, 0:self.W]; gx = (xx - xs.min()) / max(1, np.ptp(xs)) - .5; gy = (yy - ys.min()) / max(1, np.ptp(ys)) - .5
        size = np.sqrt(len(ys)) / self.S
        D = .82 + pool[0] * gx + pool[1] * gy + vary * (.7 * self.n(max(3, size * .22)) + .3 * self.n(max(1.5, size * .07))) + .2 * self.grain + edge * rim
        D = np.clip(D * k, .04, 2.6) * m
        self.c *= np.power(np.clip(rgb(col), .03, 1), D[..., None]); return m
    @local
    def base(self, d, m=None):
        m = self.mask(d, own=.2) if m is None else m
        self.c[...] = self.c * (1 - m[..., None]) + PAPER * m[..., None]; self.a[...] = 1 - (1 - self.a) * (1 - m); return m
    def fill(self, d, col, ink=1.7, **o):
        m = self.base(d); self.wash(d, col, **o)
        if ink: self.line(d, ink)
        return m
    @local
    def tint(self, d, col, a=.3, soft=3, clip=None):               # body colour: shadows on the floor, glows, white highlights
        m = G(self.mask(d), soft * self.S) if soft else self.mask(d)
        if soft > 1: m = self.stipple(m, .5)
        m = m * a * (1 + .25 * self.grain)
        if clip is not None: m = m * clip
        m = np.clip(m, 0, 1); A = 1 - (1 - self.a) * (1 - m); t = np.where(A > 0, m / np.maximum(A, 1e-4), 0)[..., None]
        self.c[...] = self.c * (1 - t) + rgb(col) * t; self.a[...] = A
    @local
    def line(self, d, w=1.7, col=INK, a=.92, light=True, lost=.12, amp=1.1):
        """Ink: thicker on the shadow side, pressure that comes and goes, now and then a lost edge."""
        im = Image.new('L', (self.W * 3, self.H * 3), 0); dr = ImageDraw.Draw(im)
        for p in points(d, .55):
            closed = np.hypot(*(p[0] - p[-1])) < 1.5; q = self.px(p, amp, .3) * 3; n = len(q)
            pr = G1(self.r.standard_normal(n + 80), 16)[40:40 + n]; pr = np.clip(pr * 7.5, -2.2, 2.2)
            wd = w * (.78 + .2 * pr)
            if closed and light:
                t = np.gradient(q, axis=0); nr = np.stack([t[:, 1], -t[:, 0]], 1); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-6
                if ((q - q.mean(0)) * nr).sum() < 0: nr = -nr
                wd = wd * (.95 + .4 * (nr @ np.array([.6, .8])))
            if not closed: wd = wd * np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / max(4, n * .22), .25, 1)
            if lost and closed: wd = np.where(pr < -1.9 + lost * 3, wd * .35, wd)
            rad = np.maximum(wd, .28) * self.S * 1.5
            for (x, y), k in zip(q, rad): dr.ellipse((x - k, y - k, x + k, y + k), fill=255)
        m = np.asarray(im.resize((self.W, self.H), Image.BOX), np.float32) / 255 * a * np.clip(.93 + .3 * self.grain, .4, 1)
        A = 1 - (1 - self.a) * (1 - m); t = np.where(A > 0, m / np.maximum(A, 1e-4), 0)[..., None]
        self.c[...] = self.c * (1 - t) + rgb(col) * t; self.a[...] = A
    def lines(self, ds, w=1.3, **o):
        for d in ds: self.line(d, w, **o)
    def save(self, f, q=86):
        L = self.c.mean(2); w = np.clip(5 * L * (1 - L), .1, 1)      # strongest in the mid tones, so eyes stay clear and paper stays clean
        c = np.power(np.clip(self.c, .01, 1), np.clip(1 + self.k * w * self.gr, .45, 1.8)[..., None])      # each speck is a bit more or less of the same pigment, never grey
        im = np.dstack([c, self.a]) if self.a.min() < .99 else c
        Image.fromarray((im * 255).round().astype(np.uint8)).save(f, quality=q, method=6)

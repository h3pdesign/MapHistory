"""Draw the charts of the sea battles without a printed plan: python3 scripts/sea-chart.py <folder with heights>

Writes public/battles/<id>.webp and, where there is a coast, src/battles/<id>-ground.js with the hills of the 3D view.
The folder holds <id>.f32: heights in metres as 32-bit numbers, one per arc second, row by row from the north-west, cut
from Copernicus GLO-30 (https://copernicus-dem-30m.s3.amazonaws.com) for the box `ground`. Needs numpy and Pillow.
One unit of a chart is `metres`; x runs from `west`, y from `north`. Coast and hills are those of today.
"""
import sys
from math import cos, sin, radians
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

CHARTS = {
    'june': dict(metres=6.5, height=780, title=['THE FIRST OF JUNE', '1794'], at=(1035, 684), wind=191,
                 note='Open Atlantic, 47° 48′ N, 18° 30′ W'),
    'sandomingo': dict(metres=12.5, height=720, west=-70.27, north=18.262, ground=(-70.40, 18.08, -69.9, 18.32), title=['SAN DOMINGO', '6 February 1806'],
                       at=(150, 640), rose=(1090, 610), wind=56, names=[(300, 300, 'Punta Catalina'), (690, 215, 'Nizao'), (955, 215, 'Punta Palenque')]),
    'lissa': dict(metres=10, height=720, west=16.10, north=43.125, ground=(16.02, 42.98, 16.32, 43.14), title=['LISSA', '13 March 1811'],
                  at=(150, 70), wind=337, names=[(420, 610, 'Island of Lissa (Vis)'), (862, 655, 'Port St George')]),
}
K, SEA, INK = 3, (226, 226, 211), (62, 56, 46)
FONT = '/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf'
root = Path(__file__).resolve().parent.parent


def sample(field, box, lon, lat):
    """Heights between the arc seconds, 0 outside."""
    w, s, e, n = box
    ny, nx = field.shape
    u, v = (lon - w) * 3600 - .5, (n - lat) * 3600 - .5
    i, j = np.clip(np.floor(u).astype(int), 0, nx - 2), np.clip(np.floor(v).astype(int), 0, ny - 2)
    a, b = np.clip(u - i, 0, 1), np.clip(v - j, 0, 1)
    z = (field[j, i] * (1 - a) + field[j, i + 1] * a) * (1 - b) + (field[j + 1, i] * (1 - a) + field[j + 1, i + 1] * a) * b
    return np.where((u < -1) | (v < -1) | (u > nx) | (v > ny), 0, z)


def blur(a, sigma):
    k = np.exp(-(np.arange(-int(3 * sigma), int(3 * sigma) + 1) / sigma) ** 2 / 2)
    for axis in (0, 1):
        a = np.apply_along_axis(lambda r: np.convolve(np.pad(r, len(k) // 2, 'edge'), k / k.sum(), 'valid'), axis, a)
    return a


def draw(name, c, folder):
    W, H = 1200 * K, c['height'] * K
    rng = np.random.default_rng(7)
    grain = Image.fromarray(rng.integers(0, 255, (H // 24, W // 24), 'u1')).resize((W, H), Image.BICUBIC)
    shade = (np.asarray(grain, 'f4') / 255 - .5) * 7
    paper = np.asarray(SEA, 'f4') + shade[..., None]
    land = None
    if 'west' in c:
        w, s, e, n = c['ground']
        field = np.fromfile(folder / (name + '.f32'), 'f4').reshape(round((n - s) * 3600), round((e - w) * 3600))
        ew, ns = 111320 * cos(radians(c['north'])), 110900
        place = lambda x, y: (c['west'] + x * c['metres'] / ew, c['north'] - y * c['metres'] / ns)
        x, y = np.meshgrid((np.arange(W) + .5) / K, (np.arange(H) + .5) / K)
        z = sample(field, c['ground'], *place(x, y))
        soft = np.asarray(Image.fromarray(np.where(z > .4, 255, 0).astype('u1')).filter(ImageFilter.GaussianBlur(3)), 'f4') / 255
        land = soft > .5
        high = blur(z, 5)
        gy, gx = np.gradient(high, c['metres'] / K)
        light = np.clip(.5 + (gx + gy) * -.9, 0, 1)
        tint = np.asarray((214, 203, 172), 'f4') + (light[..., None] - .5) * 78 + shade[..., None]
        paper = np.where(land[..., None], tint, paper)
        # Water lines along the coast, as on old charts.
        flat = Image.fromarray((land * 255).astype('u1'))
        for step, strength in ((5, .5), (11, .34), (19, .22), (29, .14)):
            wide = np.asarray(flat.filter(ImageFilter.GaussianBlur(step)), 'f4') / 255
            line = np.exp(-((wide - .12) / .035) ** 2) * strength * ~land
            paper += (np.asarray((96, 128, 134), 'f4') - paper) * line[..., None]
        small = flat.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))
        paper = np.where((np.asarray(small) > 90)[..., None], np.asarray(INK, 'f4'), paper)
        # Hills for the 3D view on a grid that goes beyond the chart: one letter a height, finer near the shore.
        nx, ny, x0, y0, x1, y1 = 200, 110, -320, -300, 1520, c['height'] + 260
        gridx, gridy = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
        rough = blur(field, 1.4)
        g = sample(rough, c['ground'], *place(gridx, gridy))
        wet = sample((field > .4).astype('f4'), c['ground'], *place(gridx, gridy)) < .5
        level = np.where(wet, 0, np.clip(np.round(np.sqrt(np.maximum(g, 2) / g.max()) * 60), 2, 60)).astype(int)
        text = ''.join(chr(48 + v) if v < 44 else chr(49 + v) for v in level.ravel())
        (root / f'src/battles/{name}-ground.js').write_text(
            '// Hills beside the battle for src/seaLand.js, made by scripts/sea-chart.py from Copernicus GLO-30.\n'
            f"export default {{nx:{nx},ny:{ny},box:[{x0},{y0},{x1},{y1}],top:{g.max():.0f},data:'{text}'}}\n")
    image = Image.fromarray(np.clip(paper, 0, 255).astype('u1'))
    d = ImageDraw.Draw(image, 'RGBA')
    font = lambda style, size: ImageFont.truetype(FONT % style, round(size * K))
    # A net of lines at the eight winds from the compass rose
    rose = c.get('rose', (1090, 110))
    for k in range(16):
        a = radians(k * 22.5)
        d.line([rose[0] * K, rose[1] * K, (rose[0] + sin(a) * 1700) * K, (rose[1] - cos(a) * 1700) * K], fill=(*INK, 26 if k % 2 == 0 else 13), width=K)
    if land is not None:
        image.paste(Image.fromarray(np.clip(paper, 0, 255).astype('u1')), (0, 0), Image.fromarray((land * 255).astype('u1')))
        d = ImageDraw.Draw(image, 'RGBA')
    for k in range(16):
        a, r = radians(k * 22.5), (44 if k % 4 == 0 else 32 if k % 2 == 0 else 20)
        p = lambda a, r: ((rose[0] + sin(a) * r) * K, (rose[1] - cos(a) * r) * K)
        for side in (-1, 1):
            d.polygon([p(0, 0), p(a + side * radians(11.25), r * .24), p(a, r)], fill=(*INK, 235) if side > 0 else (240, 236, 220, 255), outline=(*INK, 255))
    d.text((rose[0] * K, (rose[1] - 58) * K), 'N', font=font('Bold', 17), fill=INK, anchor='mm')
    # The wind blows along the arrow.
    a = radians(c['wind'] + 180)
    u, v, x, y = sin(a), -cos(a), rose[0] - 108, rose[1]
    d.line([(x - u * 32) * K, (y - v * 32) * K, (x + u * 26) * K, (y + v * 26) * K], fill=(*INK, 255), width=2 * K)
    d.polygon([((x + u * 36) * K, (y + v * 36) * K)] + [((x + u * 20 + s * v * 7) * K, (y + v * 20 - s * u * 7) * K) for s in (-1, 1)], fill=INK)
    d.text((x * K, (y + 52) * K), 'Wind', font=font('Italic', 13), fill=INK, anchor='mm')
    x, y = c['at']
    d.text((x * K, y * K), c['title'][0], font=font('Bold', 21), fill=INK, anchor='mm')
    d.text((x * K, (y + 21) * K), c['title'][1], font=font('Italic', 15), fill=INK, anchor='mm')
    if 'note' in c:
        d.text((x * K, (y + 39) * K), c['note'], font=font('Italic', 11), fill=INK, anchor='mm')
    # One nautical mile in ten cables
    mile, y = 1852 / c['metres'], y + (52 if 'note' in c else 40)
    for k in range(10):
        d.rectangle([(x - mile / 2 + k * mile / 10) * K, y * K, (x - mile / 2 + (k + 1) * mile / 10) * K, (y + 4) * K], fill=INK if k % 2 == 0 else (240, 236, 220), outline=INK)
    d.text((x * K, (y + 13) * K), '1 nautical mile', font=font('Italic', 11), fill=INK, anchor='mm')
    for x, y, text in c.get('names', []):
        d.text((x * K, y * K), text, font=font('Italic', 15), fill=INK, anchor='mm')
    d.rectangle([4 * K, 4 * K, W - 4 * K, H - 4 * K], outline=INK, width=2 * K)
    d.rectangle([9 * K, 9 * K, W - 9 * K, H - 9 * K], outline=INK, width=K)
    image.save(root / f'public/battles/{name}.webp', quality=82, method=6)


for name, chart in CHARTS.items():
    draw(name, chart, Path(sys.argv[1]))

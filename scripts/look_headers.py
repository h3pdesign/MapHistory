"""Header pictures of the special looks, from free scans into public/start/look-*.webp, with a small one for the choice.
python3 scripts/look_headers.py FOLDER; the folder holds the scans of the Library of Congress:
sky.jpg      Planisphere celeste, La Hire and de Fer, 1705, https://www.loc.gov/item/2012590168/ (left hemisphere)
portolan.jpg Portolan chart of the Mediterranean, 16th century, https://www.loc.gov/item/2012586591/ (lower part)
coast.jpg    Chart of the coast of China, 1787, https://www.loc.gov/item/gm71005021/ (first part)
wave.tif     Hokusai, The Great Wave, https://www.loc.gov/item/2008660568/
The amphora is the one of the art gallery. The words of the header end at 40 % of the width and the model begins at 59 %, so the main thing stands between them."""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
Image.MAX_IMAGE_PIXELS = None
W, H, MIDDLE = 2400, 700, 1190
folder, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/start'

def picture(name, ground, im, width, focus, y=.5, fade=350, quality=70):
    """Scales a scan, puts its point `focus` in the middle and lets both sides fade into the ground."""
    page = Image.new('RGB', (W, H), ground)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    top, left = max(0, round((im.height - H) * y)), MIDDLE - round(focus * width)
    im = im.crop((0, top, width, top + H))
    side = Image.new('L', (width, 1))
    end = W - left
    side.putdata([max(0, min(255, round(255 * i / fade), 255 if width >= end else round(255 * (width - i) / 160))) for i in range(width)])
    page.paste(im, (left, 0), side.resize(im.size))
    save(name, page, quality)
def save(name, page, quality):
    page.save(out / f'look-{name}.webp', quality=quality, method=6)
    page.crop((MIDDLE - 560, 0, MIDDLE + 760, H)).resize((400, 212), Image.LANCZOS).save(out / f'look-{name}-s.webp', quality=74, method=6)

sky = ImageOps.invert(ImageOps.autocontrast(Image.open(folder / 'sky.jpg').convert('L'), cutoff=(1, 30)))
picture('eclipse', '#21153f', ImageOps.colorize(sky, '#21153f', '#f3d99b'), 1720, .5, .45, 420, 45)
picture('kyoto', '#251b36', Image.open(folder / 'wave.tif').convert('RGB').crop((330, 330, 8230, 5640)), 1960, .4, .22, 380, 72)
picture('admiralty', '#0c243d', Image.open(folder / 'portolan.jpg').convert('RGB'), 1800, .19)
picture('celadon', '#12322c', Image.open(folder / 'coast.jpg').convert('RGB'), 1900, .3, .9)

vase = Image.open(out.parent / 'art/cut/large/exekias-ajax-and-achilles-at-play.webp').convert('RGBA')
vase = vase.crop(vase.getchannel('A').getbbox())
vase = vase.resize((round(vase.width * 670 / vase.height), 670), Image.LANCZOS)
page = Image.new('RGB', (W, H), '#17100c')
glow = Image.new('L', (W, H))
glow.paste(70, (MIDDLE - 260, 120, MIDDLE + 260, 620))
page.paste('#a4542a', (0, 0), glow.filter(ImageFilter.GaussianBlur(140)))
page.paste(vase, (MIDDLE - vase.width // 2, 15), vase)
save('attic', page, 80)

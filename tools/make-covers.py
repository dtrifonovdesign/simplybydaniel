"""Cover art for the portfolio ring: a logo or the best bit of artwork, instead of a page screenshot.
Writes public/portfolio/<id>/cover.webp (1280x800). The Briks and G&E logos are read from Downloads."""
import os
from PIL import Image, ImageChops, ImageDraw, ImageFont

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = f'{SITE}/public'
DOWN = os.path.expanduser('~/Downloads')
W, H = 1280, 800


def load(path):
    return Image.open(path).convert('RGBA')


def font(name, size):
    return ImageFont.truetype(f'C:/Windows/Fonts/{name}', size)


def save(im, pid):
    os.makedirs(f'{PUB}/portfolio/{pid}', exist_ok=True)
    im.convert('RGB').save(f'{PUB}/portfolio/{pid}/cover.webp', 'WEBP', quality=90, method=6)


def glow(inner, outer):
    """A soft radial background."""
    m = Image.radial_gradient('L').resize((int(W * 1.5), int(H * 1.7)))
    m = m.crop(((m.width - W) // 2, (m.height - H) // 2, (m.width + W) // 2, (m.height + H) // 2))
    return Image.composite(Image.new('RGBA', (W, H), outer), Image.new('RGBA', (W, H), inner), m)


def centre(base, logo, width, dy=0):
    logo = logo.crop(logo.getbbox())
    logo = logo.resize((width, round(logo.height * width / logo.width)), Image.LANCZOS)
    base.alpha_composite(logo, ((W - logo.width) // 2, (H - logo.height) // 2 + dy))
    return base


# Briks: the full lockup on forest green
logo = load(f'{DOWN}/Briks-Logo-Kit/briks-logo-kit/01-transparent/png/briks-full-lockup-on-dark.png')
save(centre(glow('#1B4332', '#0A2019'), logo, 880), 'briks')

# G&E: the cream cover, extended to 16:10 with its plank rows along the bottom
src = load(f'{DOWN}/Logo design assistance/google-cover/GE-Tile-and-Flooring_google-cover_cream.png')
bg = src.getpixel((5, 5))
card = Image.new('RGBA', (W, H), bg)
mark = src.crop((280, 110, 745, 405))
mark = mark.resize((760, round(mark.height * 760 / mark.width)), Image.LANCZOS)
card.alpha_composite(mark, ((W - mark.width) // 2, 116))
planks = src.crop((0, 488, 1024, 576)).resize((W, 110), Image.LANCZOS)
card.alpha_composite(planks, (0, H - 110))
save(card, 'ge-tile')

# Vindra: its three-blade mark and name
S = 4
big = Image.new('RGBA', (W * S, H * S), '#E7E9E5')
d = ImageDraw.Draw(big)
ink = '#15191A'
cx, cy, u = 640 * S, 330 * S, 22 * S  # u = one unit of the 18x18 logo
for dx, dy in ((0, -7.8), (5.4 + 1.4, 3.9), (-5.4 - 1.4, 3.9)):
    end = (cx + dx * u, cy + dy * u)
    d.line([(cx, cy), end], fill=ink, width=int(1.05 * u))
    r = 0.52 * u
    d.ellipse([end[0] - r, end[1] - r, end[0] + r, end[1] + r], fill=ink)
d.ellipse([cx - 1.7 * u, cy - 1.7 * u, cx + 1.7 * u, cy + 1.7 * u], fill=ink)
d.text((cx, 622 * S), 'Vindra', font=font('seguisb.ttf', 128 * S), fill=ink, anchor='mm')
save(big.resize((W, H), Image.LANCZOS), 'vindra')

# Shifting Influence: the map itself, with its title
shot = load(f'{PUB}/portfolio/mena-influence/screenshot.webp')
art = shot.crop((300, 238, 1124, 753)).resize((W, H), Image.LANCZOS)
shade = Image.new('RGBA', (W, H), (8, 12, 16, 0))
sd = ImageDraw.Draw(shade)
for y in range(440, H):
    sd.line([(0, y), (W, y)], fill=(8, 12, 16, min(242, int((y - 440) * 1.0))))
art.alpha_composite(shade)
d = ImageDraw.Draw(art)
d.text((W // 2, 690), 'Shifting Influence', font=font('georgia.ttf', 96), fill='#F4EEE3', anchor='mm')
save(art, 'mena-influence')

# Longshot: the whole title card, padded to 16:10 so nothing is cut off
og = load(f'{PUB}/concepts/longshot/screenshot.webp')
og = og.resize((W, round(og.height * W / og.width)), Image.LANCZOS)
card = Image.new('RGBA', (W, H), og.getpixel((4, 4)))
top = (H - og.height) // 2
fade = Image.new('L', og.size, 255)
fd = ImageDraw.Draw(fade)
for k in range(48):
    a = int(255 * k / 48)
    fd.line([(0, k), (W, k)], fill=a)
    fd.line([(0, og.height - 1 - k), (W, og.height - 1 - k)], fill=a)
card.paste(og, (0, top), fade)
save(card, 'longshot')

# craigslist: the lamp and its story tag
shot = load(f'{PUB}/concepts/craigslist/screenshot.webp')
art = shot.crop((955, 180, 1600, 885))
card = Image.new('RGBA', (W, H), shot.getpixel((900, 300)))
art = art.resize((round(art.width * 760 / art.height), 760), Image.LANCZOS)
card.paste(art, ((W - art.width) // 2, 20))
save(card, 'craigslist')

# Sky: the birds, gathered closer, with the name
shot = load(f'{PUB}/concepts/birds-in-the-sky/screenshot.webp')
shot = shot.resize((1600, 1000), Image.LANCZOS)
column = shot.crop((700, 0, 701, 1000)).convert('RGB')
card = column.resize((W, H)).convert('RGBA')


def bird(box, scale, at):
    patch = shot.crop(box).convert('RGB')
    behind = column.crop((0, box[1], 1, box[3])).resize(patch.size)
    r, g, b = ImageChops.difference(patch, behind).split()
    alpha = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 0 if v < 8 else min(255, (v - 8) * 9))
    patch.putalpha(alpha)
    size = (round(patch.width * scale), round(patch.height * scale))
    card.alpha_composite(patch.resize(size, Image.LANCZOS), at)


bird((1160, 0, 1340, 115), 1.7, (170, 0))
bird((1065, 335, 1240, 510), 2.1, (770, 120))
bird((840, 745, 1190, 1000), 1.35, (420, H - round(255 * 1.35)))
d = ImageDraw.Draw(card)
d.text((110, 400), 'sky', font=font('consolab.ttf', 170), fill='#14233B', anchor='lm')
save(card, 'birds-in-the-sky')

# Coca-Cola: the headline and cans, without the navigation
shot = load(f'{PUB}/concepts/coca-cola/screenshot.webp')
ImageDraw.Draw(shot).rectangle((200, 320, 385, 500), fill=shot.getpixel((395, 505)))  # hide the half-cut blurb
save(shot.crop((230, 185, 1382, 905)).resize((W, H), Image.LANCZOS), 'coca-cola')
# Pasha's Home Watch: the stacked logo on its navy
logo = load(os.path.expanduser('~/.claude/pashas-home-watch/logo-kit/png/pashas-home-watch-stacked-on-dark.png'))
logo = logo.crop(logo.getbbox())
card = Image.new('RGBA', (W, H), '#162A43')
save(centre(card, logo, round(logo.width * 640 / logo.height)), 'pashas-home-watch')
print('covers written')

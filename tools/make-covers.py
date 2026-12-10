"""Cover art for the portfolio ring: a logo or the best bit of artwork, instead of a page screenshot.
Writes public/portfolio/<id>/cover.webp (1280x800). The Briks and G&E logos are read from Downloads."""
import os
from PIL import Image, ImageDraw, ImageFont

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

# Sky: a small flock drawn fresh at full size, in the concept's pixel-square style
import random
S = 3
top, mid, low = (125, 178, 231), (190, 220, 244), (238, 246, 252)
ramp = Image.new('RGB', (1, H))
for y in range(H):
    t = y / (H - 1)
    a, b, k = (top, mid, t / .55) if t < .55 else (mid, low, (t - .55) / .45)
    ramp.putpixel((0, y), tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3)))
card = ramp.resize((W * S, H * S)).convert('RGBA')
layer = Image.new('RGBA', card.size, (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
rng = random.Random(7)  # same flock every run

# A bird facing right, in a 100 x 80 box: (colour, outline), painted in order
BIRD = [
    ('far', [(50, 42), (60, 16), (70, 4), (72, 24), (66, 44)]),                       # far wing
    ('tail', [(30, 48), (2, 40), (10, 50), (0, 62), (32, 56)]),                       # forked tail
    ('back', [(26, 50), (42, 40), (62, 38), (76, 32), (86, 36), (88, 44), (74, 46)]), # back and head
    ('belly', [(26, 52), (50, 46), (82, 44), (70, 58), (52, 64), (36, 60)]),          # breast
    ('wing', [(40, 46), (30, 22), (14, 2), (36, 8), (54, 22), (62, 44), (52, 52)]),   # near wing
    ('tip', [(14, 2), (36, 8), (42, 12), (26, 17)]),
    ('beak', [(87, 38), (99, 42), (87, 45)]),
    ('eye', [(79, 37), (83, 37), (83, 41), (79, 41)]),
]


def inside(x, y, poly):
    hit = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit


def shade(hex_, jitter=10):
    k = rng.randint(-jitter, jitter)
    return tuple(max(0, min(255, int(hex_[i:i + 2], 16) + k)) for i in (1, 3, 5))


def square(x, y, size, colour, alpha=255):
    h = size * S / 2
    d.rounded_rectangle([x * S - h, y * S - h, x * S + h, y * S + h], radius=size * S * .12, fill=colour + (alpha,))


def bird(x, y, width, cell, colours):
    u = width / 100
    cols, rows = int(width / cell) + 1, int(80 * u / cell) + 1
    for r in range(rows):
        for c in range(cols):
            bx, by = (c + .5) * cell / u, (r + .5) * cell / u
            part = None
            for name, poly in BIRD:
                if inside(bx, by, poly):
                    part = name
            if part:
                px, py = x + (c + .5) * cell, y + (r + .5) * cell
                square(px, py, cell * .86, shade(colours[part]))
                # loose squares drifting off behind, fading as they go
                if bx < 46 and rng.random() < .16:
                    far = rng.uniform(1.5, 7)
                    square(px - far * cell, py + rng.uniform(-1, 1.5) * cell, cell * max(.28, .7 - far * .07),
                           shade(colours[part]), int(190 - far * 20))


def plumage(back, wing, belly, accent):
    return {'far': wing, 'tail': back, 'back': back, 'belly': belly, 'wing': wing, 'tip': back,
            'beak': accent, 'eye': '#F4F1EA'}


# the lead bird, then two further off
bird(540, 170, 590, 14, plumage('#16243C', '#2C4468', '#E8662B', '#F2B53C'))
bird(200, 108, 250, 9, plumage('#25272C', '#6B7280', '#E9E6DF', '#E8662B'))
bird(270, 500, 190, 8, plumage('#1B1D22', '#33363D', '#E9B949', '#C93D2B'))
bird(80, 340, 92, 5, plumage('#3F5A78', '#5E7B9B', '#C9D8E8', '#3F5A78'))
card.alpha_composite(layer)
save(card.resize((W, H), Image.LANCZOS), 'birds-in-the-sky')

# Coca-Cola: the headline and cans, without the navigation
shot = load(f'{PUB}/concepts/coca-cola/screenshot.webp')
ImageDraw.Draw(shot).rectangle((200, 320, 385, 500), fill=shot.getpixel((395, 505)))  # hide the half-cut blurb
save(shot.crop((230, 185, 1382, 905)).resize((W, H), Image.LANCZOS), 'coca-cola')
# Pasha's Home Watch: the stacked logo on its navy
logo = load(os.path.expanduser('~/.claude/pashas-home-watch/logo-kit/png/pashas-home-watch-stacked-on-dark.png'))
logo = logo.crop(logo.getbbox())
card = Image.new('RGBA', (W, H), '#162A43')
save(centre(card, logo, round(logo.width * 640 / logo.height)), 'pashas-home-watch')
# Wise Choice: its colour logo on the site's warm cream
import fitz
page = fitz.open(os.path.expanduser('~/Documents/ourwisechoice-site/brand/logo/wise-choice-logo-site.svg'))[0]
pix = page.get_pixmap(matrix=fitz.Matrix(900 / page.rect.width, 900 / page.rect.width), alpha=True)
logo = Image.open(__import__('io').BytesIO(pix.tobytes('png'))).convert('RGBA')
save(centre(Image.new('RGBA', (W, H), '#E9E3D9'), logo, 880), 'wise-choice')
# Home Run Realty: its stacked colour logo on the site's warm white
logo = Image.open(os.path.expanduser('~/Documents/home-run-realty-site/assets/logo/png/home-run-realty-logo-stacked-full-color.png')).convert('RGBA')
save(centre(Image.new('RGBA', (W, H), '#FAF8F3'), logo, round(logo.width * 560 / logo.height)), 'home-run-realty')
print('covers written')

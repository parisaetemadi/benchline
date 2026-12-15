# Makes the site icons from the logo mark (navy square, mint baseline, three white bars):
# - site/src/icons/favicon.ico (16, 32, 48), icon-192.png, icon-512.png, apple-touch-icon.png (180)
# Served via GitHub like og.png (see grow.js); favicon.svg is written by site/src/build.mjs.
# Run: python3 worker/tools/icons.py
import os
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(__file__), '../../site/src/icons')
S = 2048  # draw big, then shrink for smooth edges

def mark(rounded=True):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    u = S / 32  # the SVG mark uses a 32x32 box
    if rounded: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(7 * u), fill='#0b2545')
    else: d.rectangle([0, 0, S, S], fill='#0b2545')
    w = int(2.4 * u)
    def bar(x1, y1, x2, y2, col):
        d.line([(x1 * u, y1 * u), (x2 * u, y2 * u)], fill=col, width=w)
        for x, y in ((x1, y1), (x2, y2)):
            d.ellipse([x * u - w / 2, y * u - w / 2, x * u + w / 2, y * u + w / 2], fill=col)
    bar(8, 22, 24, 22, '#8fe0c9')
    for x, top in ((11, 10), (16, 7), (21, 13)): bar(x, 18, x, top, '#ffffff')
    return img

os.makedirs(OUT, exist_ok=True)
r, sq = mark(True), mark(False)
for name, size, img in (('icon-192.png', 192, r), ('icon-512.png', 512, r), ('apple-touch-icon.png', 180, sq)):
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
r.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
print(sorted(os.listdir(OUT)))

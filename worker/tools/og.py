# Makes the 1200x630 share image (og.png) and writes it into src/og.js.
# Run: python3 workers/benchline/tools/og.py
import base64, io, os
from PIL import Image, ImageDraw, ImageFont
W, H = 1200, 630
img = Image.new('RGB', (W, H), '#06152b')
d = ImageDraw.Draw(img)
for y in range(H):  # deep navy to navy
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(6 + 5 * t), int(21 + 16 * t), int(43 + 26 * t)))
# network dots on the right
import math
pts = [(990 + 175 * math.cos(a) * r, 315 + 175 * math.sin(a) * r) for r in (0.45, 0.8, 1.05) for a in [i * 0.9 + r for i in range(7)]]
for i, p in enumerate(pts):
    for q in pts[i + 1:i + 3]:
        d.line([p, q], fill='#244873', width=2)
for i, (x, y) in enumerate(pts):
    rad = 9 if i % 3 else 13
    d.ellipse([x - rad, y - rad, x + rad, y + rad], fill='#3fd6ad' if i % 4 == 0 else '#8fe0c9' if i % 3 == 0 else '#3b82f6')
d.ellipse([990 - 38, 315 - 38, 990 + 38, 315 + 38], fill='#0e7c66', outline='#8fe0c9', width=4)
# logo mark
d.rounded_rectangle([80, 90, 152, 162], radius=16, fill='#0b2545', outline='#244873', width=2)
d.line([(98, 140), (134, 140)], fill='#8fe0c9', width=6)
for x, top in ((104, 113), (116, 104), (128, 121)):
    d.line([(x, 131), (x, top)], fill='#ffffff', width=6)
serif = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 40)
big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 64)
sans = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 30)
d.text((172, 104), 'Benchline', font=serif, fill='#ffffff')
d.text((80, 230), 'Biotech experts,', font=big, fill='#ffffff')
d.text((80, 310), 'checked and on call', font=big, fill='#8fe0c9')
d.text((80, 420), 'One-hour calls with doctors, scientists', font=sans, fill='#c7d6e8')
d.text((80, 462), 'and former industry staff.', font=sans, fill='#c7d6e8')
d.text((80, 548), 'benchline.ridgeline-labs.workers.dev', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22), fill='#7f95b0')
img = img.quantize(colors=48, method=Image.Quantize.MEDIANCUT)
buf = io.BytesIO(); img.save(buf, 'PNG', optimize=True)
here = os.path.dirname(os.path.abspath(__file__))
img.save('/tmp/og-preview.png')
open(os.path.join(here, '../src/og.js'), 'w').write('// Share image (1200x630 PNG), made by tools/og.py. Do not edit.\nexport const OG_PNG_B64 = ' + repr(base64.b64encode(buf.getvalue()).decode()).replace("'", '"') + ';\n')
print('og.png bytes', len(buf.getvalue()))

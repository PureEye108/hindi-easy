"""Puts many screen pictures on a few large sheets, so they can all be looked at. usage: sheet.py <folder> ..."""
import os, sys
from PIL import Image, ImageDraw
for d in sys.argv[1:]:
    if not os.path.isdir(d): continue
    names = sorted(f for f in os.listdir(d) if f.endswith('.png') and not f.startswith('sheet-'))
    tall = [f for f in names if (lambda s: s[1] > s[0])(Image.open(os.path.join(d, f)).size)]
    for kind, L, cols, rows, w in (('tall', tall, 6, 2, 330), ('wide', [f for f in names if f not in tall], 3, 3, 660)):
        for i in range(0, len(L), cols * rows):
            ims = []
            for f in L[i:i + cols * rows]:
                im = Image.open(os.path.join(d, f)).convert('RGB'); ims.append((f, im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)))
            h = max(im.height for _, im in ims) + 18; n = -(-len(ims) // cols); s = Image.new('RGB', (cols * (w + 6), n * h), 'white'); dr = ImageDraw.Draw(s)
            for k, (f, im) in enumerate(ims): x, y = k % cols * (w + 6), k // cols * h; dr.text((x + 2, y + 3), f[:-4], fill='black'); s.paste(im, (x, y + 16))
            s.save(os.path.join(d, f'sheet-{kind}-{i // (cols * rows) + 1}.jpg'), quality=82)

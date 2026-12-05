"""Vẽ biểu tượng ứng dụng: nền xanh bo góc + chữ 日 trắng (vẽ bằng hình học, không cần font)."""
from PIL import Image, ImageDraw
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'icons')
def draw(size, maskable=False, rounded=True):
    S = size * 4  # vẽ lớn rồi thu nhỏ cho mịn
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bg = (14, 118, 83, 255)
    if rounded and not maskable: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=bg)
    else: d.rectangle([0, 0, S, S], fill=bg)
    # vùng an toàn: maskable cần nội dung trong 80% giữa
    k = 0.62 if maskable else 0.78
    w, h = S * k * 0.62, S * k * 0.86
    x0, y0 = (S - w) / 2, (S - h) / 2; t = S * k * 0.085
    white = (255, 255, 255, 255)
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=t * 0.35, outline=white, width=int(t))
    my = y0 + h / 2 - t / 2
    d.rectangle([x0, my, x0 + w, my + t], fill=white)
    return im.resize((size, size), Image.LANCZOS)
for name, size, m, r in [('icon-192.png', 192, False, True), ('icon-512.png', 512, False, True), ('maskable-512.png', 512, True, False),
                         ('apple-touch-icon.png', 180, False, False), ('favicon-32.png', 32, False, True)]:
    draw(size, m, r).save(os.path.join(OUT, name))
print('ok')

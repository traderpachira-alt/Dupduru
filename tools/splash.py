"""iOS açılış görselleri (apple-touch-startup-image).
index.html'deki #boot ekranıyla aynı düzende çizilir: ikon + boş yükleme çubuğu.
Çalıştır: python3 tools/splash.py  -> icons/splash/*.png ve index.html'deki <!--SPLASH--> bloğu güncellenir."""
import os, re
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'splash')
BG = (0xb9, 0xdc, 0xff)
# (css genişlik, css yükseklik, piksel oranı) dikey
DEVICES = [
    (440, 956, 3), (402, 874, 3), (430, 932, 3), (393, 852, 3), (428, 926, 3), (390, 844, 3),
    (375, 812, 3), (414, 896, 3), (414, 896, 2), (414, 736, 3), (375, 667, 2), (320, 568, 2),
    (1032, 1376, 2), (1024, 1366, 2), (834, 1210, 2), (834, 1194, 2), (820, 1180, 2), (834, 1112, 2),
    (810, 1080, 2), (768, 1024, 2), (744, 1133, 2),
]

icon_src = Image.open(os.path.join(ROOT, 'icons', 'icon-512.png')).convert('RGBA')


def rrect(size, r, fill):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], r, fill=fill[3])
    layer = Image.new('RGBA', size, fill)
    layer.putalpha(m)
    return layer


def draw(w, h, d):
    W, H = w * d, h * d
    vmin = min(w, h) / 100
    im = Image.new('RGBA', (W, H), BG + (255,))
    ic = round(30 * vmin * d)
    gap = 5 * vmin * d
    bar_w = round(min(0.64 * w, 440) * d)
    bar_h = round(max(18, 4.5 * vmin) * d)
    pad = round(max(4, 0.9 * vmin) * d)
    total = ic + gap + bar_h
    top = round((H - total) / 2)
    x = (W - ic) // 2
    sh = round(1.2 * vmin * d)
    im.alpha_composite(rrect((ic, ic), round(ic * .22), (60, 80, 140, 46)), (x, top + sh))
    icon = icon_src.resize((ic, ic), Image.LANCZOS)
    mask = Image.new('L', (ic, ic), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, ic - 1, ic - 1], round(ic * .22), fill=255)
    icon.putalpha(mask)
    im.alpha_composite(icon, (x, top))
    by = round(top + ic + gap)
    bx = (W - bar_w) // 2
    r = bar_h // 2
    im.alpha_composite(rrect((bar_w, bar_h), r, (0xc9, 0xb8, 0xe6, 255)), (bx, by + round(0.8 * vmin * d)))
    im.alpha_composite(rrect((bar_w, bar_h), r, (255, 255, 255, 230)), (bx, by))
    return im.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    links = []
    for w, h, d in DEVICES:
        for orient, (cw, ch) in (('portrait', (w, h)), ('landscape', (h, w))):
            name = f'splash-{cw * d}x{ch * d}.png'
            draw(cw, ch, d).quantize(128, dither=Image.Dither.NONE).save(os.path.join(OUT, name), optimize=True)
            links.append(f'  <link rel="apple-touch-startup-image" href="icons/splash/{name}" media="(device-width: {w}px) and '
                         f'(device-height: {h}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: {orient})">')
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    block = '  <!--SPLASH-->\n' + '\n'.join(links) + '\n  <!--/SPLASH-->'
    s = re.sub(r'  <!--SPLASH-->(.*?<!--/SPLASH-->)?', lambda m: block, s, count=1, flags=re.S)
    open(p, 'w', encoding='utf-8').write(s)
    print(len(links), 'images')


main()

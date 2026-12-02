"""assets/ içindeki PNG'leri oyunda kullanılacak küçük WebP dosyalarına çevirir.

Çıktı img/ klasörüne gider; klasör yapısı aynı kalır, isimler küçük harf ve
boşluk yerine '-' olur (js/assets.js aynı kuralla yol üretir).
Kullanım:  python3 tools/optimize.py
"""
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets')
DST = os.path.join(ROOT, 'img')
SKIP = ('mini game', 'mini_game', 'font')


def slug(rel):
    return rel.lower().replace(' ', '-')[:-4] + '.webp'


def main():
    before = after = count = 0
    for dirpath, _, files in os.walk(SRC):
        if any(s in dirpath.lower() for s in SKIP):
            continue
        for f in files:
            if not f.lower().endswith('.png'):
                continue
            src = os.path.join(dirpath, f)
            rel = os.path.relpath(src, SRC)
            out = os.path.join(DST, slug(rel))
            os.makedirs(os.path.dirname(out), exist_ok=True)
            im = Image.open(src)
            is_bg = 'background' in dirpath.lower() or 'backfround' in dirpath.lower()
            if is_bg:
                im = im.convert('RGB')
                if im.width > 1920:
                    im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
                im.save(out, 'WEBP', quality=72, method=6)
            else:
                im = im.convert('RGBA')
                im.save(out, 'WEBP', quality=85, alpha_quality=90, method=6)
            before += os.path.getsize(src)
            after += os.path.getsize(out)
            count += 1
    print(f'{count} dosya: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB')
    mascots()


# Maskot pozlarını ortak bir tuvale hizala (aksesuarlar her pozda doğru yere otursun).
# Tuval 640x540; ayakların ortası x=320'de, tabanı y=530'da. Oyun ortadaki 360px'lik
# "çekirdek" alanı (x 140..500) yerleşim için kullanır, geniş pozlar dışarı taşabilir.
CANVAS = (640, 540)
FEET_X, FEET_Y = 320, 530


def place_on_canvas(im, scale):
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    x0, y0, x1, y1 = a.getbbox()
    # ayak bölgesi: figürün alt %12'si
    feet = a.crop((0, int(y1 - (y1 - y0) * 0.12), im.width, y1)).getbbox()
    fx = (feet[0] + feet[2]) / 2
    out = Image.new('RGBA', CANVAS, (0, 0, 0, 0))
    out.paste(im, (round(FEET_X - fx), round(FEET_Y - y1)), im)
    return out


def mascots():
    dst = os.path.join(DST, 'mascots')
    os.makedirs(dst, exist_ok=True)
    sets = [
        ('bunny', os.path.join(SRC, 'math-numbers-kit/Mascot/PNG'), 1.0,
         {'idle': 'idle0', 'happy': 'Happy0', 'think': 'Thinking0', 'point': 'Pointing0', 'party': 'Celebrate0', 'count': 'Counting0'}),
        ('cat', os.path.join(SRC, 'alphabet-kit/Cat/PNG'), 1.45,
         {'idle': 'Idle', 'happy': 'Happy', 'think': 'Thinking', 'point': 'Pointing', 'party': 'Celebrate', 'count': 'Jamp', 'sad': 'Sad'}),
    ]
    for kind, folder, scale, poses in sets:
        for pose, name in poses.items():
            im = Image.open(os.path.join(folder, name + '.png')).convert('RGBA')
            place_on_canvas(im, scale).save(os.path.join(dst, f'{kind}-{pose}.webp'), 'WEBP', quality=85, alpha_quality=90, method=6)
    print('maskotlar hizalandı')


if __name__ == '__main__':
    sys.exit(main())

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


if __name__ == '__main__':
    sys.exit(main())

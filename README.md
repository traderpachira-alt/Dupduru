# Dupduru

4-6 yaş çocuklar için tarayıcıda çalışan mini oyunlar. Tablet, telefon ve bilgisayarda kurulum gerekmeden açılır.

## Oyunlar

**Sayılar** (tavşan maskot, Türkçe)
- **Kaç Tane?**: Nesnelere dokunarak sayma, sonra doğru sayıyı seçme. 5 tur, 1'den 10'a kadar giderek zorlaşır. Yanlış cevapta tavşan çocukla birlikte sayar.
- **Hafıza Kartları**: Kartlar önce kısa süre gösterilir, sonra eşleri bulunur. 3 seviye: 6, 8 ve 12 kart.

**İngilizce ABC** (kedi maskot; yönergeler Türkçe, kelimeler İngilizce)
- **Harfler**: Serbest keşif. Harfe dokununca İngilizce okunuşu ve iki örnek kelime söylenir ("bee is for ball"). Her yeni harf bir yıldız kazandırır.
- **Hangisi?**: Gösterilen harfle başlayan resmi bulma. 5 tur.

Yıldızlar ve görülen harfler cihazda saklanır.

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterli. Sesler tarayıcının konuşma motoruyla üretilir. Cihazda Türkçe ve İngilizce ses yüklü olmalı; iOS, Android, Chrome ve Edge'de genelde hazır gelir.

## Klasörler

- `assets/`: Asset paketleri (craftpix, CC0), olduğu gibi.
- `img/`: Oyunun kullandığı küçültülmüş WebP kopyalar. `assets/` değişirse `python3 tools/optimize.py` ile yeniden üretilir.
- `sw.js`: Görselleri telefonda saklar; ikinci açılıştan itibaren oyun anında ve internetsiz açılır.
- `js/assets.js`: Görsel yolları ve kelime listeleri.
- `js/audio.js`: Konuşma ve efekt sesleri.
- `js/main.js`: Ekranlar ve oyunlar.
- `css/style.css`: Görünüm. Düzen ekranın şekline göre kurulur; telefon ve tablette, yatay ve dikeyde ekranı doldurur.

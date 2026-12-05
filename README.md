# Dupduru

4-6 yaş çocuklar için tarayıcıda çalışan mini oyunlar. Tablet, telefon ve bilgisayarda kurulum gerekmeden açılır.

## Oyunlar

Ana ekranın dörtte üçü İngilizce, dörtte biri sayılar.

**İngilizce** (kedi maskot; yönergeler Türkçe, kelimeler İngilizce)
- **Harfler**: Serbest keşif. Harfe dokununca İngilizce okunuşu ve iki örnek kelime söylenir ("bee is for ball"). Her yeni harf bir yıldız kazandırır.
- **Kelimeler**: Paketlerdeki 102 resim 9 türe ayrılmış: hayvanlar, vahşi hayvanlar, meyveler, yiyecekler, oyuncaklar, okul, taşıtlar, doğa, eşyalar. Resme dokununca önce İngilizcesi, sonra Türkçesi söylenir. Bir türün bütün kelimeleri dinlenince 3 yıldız kazanılır.
- **Dinle Bul**: Bir İngilizce kelime söylenir, çocuk doğru resmi seçer. Seçenekler aynı türden gelir; ilk iki turda 3, sonra 4 resim. 5 tur. Yanlışta o resmin adı ve aranan kelime tekrar söylenir.
- **Hangisi?**: Gösterilen harfle başlayan resmi bulma. 5 tur.
- **İlk Harf**: Resim ve ilk harfi eksik kelime gösterilir ("_pple"), çocuk doğru harfi seçer. 5 tur.
- **Hafıza Kartları**: Kartlar önce kısa süre gösterilir, sonra eşleri bulunur. 3 seviye: 6, 8 ve 12 kart. Açılan her kartın İngilizce adı okunur, eşleşince Türkçe ve İngilizce söylenir.

**Sayılar** (tavşan maskot, Türkçe)
- **Kaç Tane?**: Nesnelere dokunarak sayma, sonra doğru sayıyı seçme. 5 tur, 2'den 20'ye kadar giderek zorlaşır. Yanlış cevapta tavşan çocukla birlikte sayar. Sayılmış bir resme tekrar dokununca İngilizce adı söylenir; doğru cevapta İngilizcesi de söylenir ("three monkeys!").
- **Sayılar**: Birlikte çizelim. 1'den 20'ye bir sayı seçilir; tavşan önce sayıyı çizip gösterir, sonra çocuk yeşil noktadan başlayıp parmağıyla üstünden geçer. Çizgiden uzaklaşan parmak ilerlemez, yarım bırakılan çizgi kaldığı yerden devam eder. Biten sayıdan sonra sıradakine geçilir. Her yeni sayı bir yıldız kazandırır.

**Ödüller** (oyunlarda kazanılan yıldızlarla)
- **Sürpriz Kutusu** (5 yıldız): İçinden albüm için yeni bir çıkartma çıkar; aynı çıkartma tekrar gelmez. Adı Türkçe ve İngilizce söylenir; çıkan çıkartmaya dokununca İngilizce adı tekrar okunur.
- **Albüm**: 7 sayfada 102 çıkartma (hayvanlar, meyveler, tatlılar, oyuncaklar, okul, ABC). Bulunmayanlar gölge olarak görünür, dokununca adı söylenir.
- **Dolap**: 6 aksesuar (taç, fiyonk, kalp gözlük, parti şapkası, kasket, mor şapka). Önce bedava denenir, sonra yıldızla alınır. Seçilen aksesuarın İngilizce adı söylenir. Takılan aksesuar bütün oyunlarda maskotun üstünde görünür.
- **Günlük selam**: Her gün ilk açılışta maskot selam verir ve 3 yıldız hediye eder.

Yıldızlar, çıkartmalar, aksesuarlar ve görülen harfler cihazda saklanır.

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterli. Sesler tarayıcının konuşma motoruyla üretilir. Cihazda Türkçe ve İngilizce ses yüklü olmalı; iOS, Android, Chrome ve Edge'de genelde hazır gelir.

## Klasörler

- `assets/`: Asset paketleri (craftpix, CC0), olduğu gibi.
- `img/`: Oyunun kullandığı küçültülmüş WebP kopyalar. `assets/` değişirse `python3 tools/optimize.py` ile yeniden üretilir.
- `sw.js`: Görselleri telefonda saklar; ikinci açılıştan itibaren oyun anında ve internetsiz açılır. İnternet yavaşsa 1,5 saniye sonra telefondaki kopyayı açar.
- `fonts/`: Fredoka yazı tipi (SIL OFL), Google'a bağlanmadan yüklensin diye sitede.
- `icons/splash/`: iPhone/iPad açılış görselleri; ana ekrandan açarken siyah ekran yerine görünür. `python3 tools/splash.py` ile üretilir.
- `js/assets.js`: Görsel yolları ve kelime listeleri.
- `js/audio.js`: Konuşma ve efekt sesleri.
- `js/wardrobe.js`: Maskotlar, aksesuarlar ve her poz için ölçülmüş kafa konumları.
- `img/acc/`: Aksesuar çizimleri (SVG).
- `img/mascots/`: Ortak tuvale hizalanmış maskot pozları (`tools/optimize.py` üretir).
- `js/main.js`: Ekranlar ve oyunlar.
- `css/style.css`: Görünüm. Düzen ekranın şekline göre kurulur; telefon ve tablette, yatay ve dikeyde ekranı doldurur.

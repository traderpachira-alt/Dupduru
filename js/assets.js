// Asset paketlerindeki dosyaların yolları ve isimleri.
// Dosyalar assets/ klasöründe, paketlerden çıktığı haliyle duruyor.
(function () {
  const MATH = 'assets/math-numbers-kit/';
  const ABC = 'assets/alphabet-kit/';
  // Oyun, assets/ içindeki PNG'lerin küçültülmüş WebP kopyalarını (img/) kullanır.
  // Kopyalar tools/optimize.py ile üretilir.
  const url = (p) => 'img/' + p.replace(/^assets\//, '').toLowerCase().replace(/ /g, '-').replace(/\.png$/, '.webp');

  const A = {
    url,
    bg: {
      meadow: url(MATH + 'Background/PNG/Background_2.png'),
      night: url(MATH + 'Background/PNG/Background_1.png'),
      beach: url(MATH + 'Background/PNG/Background_3.png'),
      room: url(MATH + 'Background/PNG/Background_4.png'),
      abcMeadow: url(ABC + 'Backfround/PNG/1_Background.png'),
      abcNight: url(ABC + 'Backfround/PNG/2_Background.png'),
      abcClouds: url(ABC + 'Backfround/PNG/3_Background.png'),
      abcBeach: url(ABC + 'Backfround/PNG/4_Background.png'),
    },
    bunny: (pose) => url(MATH + 'Mascot/PNG/' + pose + '0.png'), // Celebrate, Counting, Happy, Pointing, Thinking, idle
    cat: (pose) => url(ABC + 'Cat/PNG/' + pose + '.png'), // Celebrate, Happy, Idle, Jamp, Pointing, Sad, Thinking
    number: (n) => url(MATH + 'Number/Colored version/PNG/' + n + '0.png'),
    letter: (L) => url(ABC + 'Alphabet/Colored version/PNG/' + L + '0.png'),
    button: (name) => url(ABC + 'UI Elements/Buttons/PNG/' + name + '0.png'), // Back, Home, Next, Play, Replay
    reward: (name) => url(ABC + 'UI Elements/Rewards/PNG/' + name + '0.png'), // Bronze Star, Gold Star, Silver Star, Trophy
    effect: (name) => url(ABC + 'UI Elements/Effects/PNG/' + name + '0.png'), // Confetti, Shine, Sparkles
  };

  // Sayma ve hafıza oyunları için nesneler (Türkçe isimleriyle).
  const cat = (folder, items) =>
    items.map(([file, tr]) => ({ img: url(MATH + 'Objects/' + folder + '/PNG/' + file + '0.png'), tr, en: file === 'rabot' ? 'robot' : file }));

  A.groups = {
    animals: cat('Animals', [
      ['bird', 'kuş'], ['cow', 'inek'], ['duck', 'ördek'], ['fox', 'tilki'], ['monkey', 'maymun'],
      ['pig', 'domuz'], ['rabbit', 'tavşan'], ['sheep', 'koyun'], ['snail', 'salyangoz'], ['turtle', 'kaplumbağa'],
    ]),
    fruits: cat('Fruits', [
      ['banana', 'muz'], ['cherry', 'kiraz'], ['coconut', 'hindistan cevizi'], ['kiwi', 'kivi'], ['lemon', 'limon'],
      ['peach', 'şeftali'], ['pear', 'armut'], ['pineapple', 'ananas'], ['plum', 'erik'], ['strawberry', 'çilek'],
    ]),
    sweets: cat('Sweets', [
      ['cake slice', 'pasta'], ['candy', 'şeker'], ['caramel', 'karamel'], ['chocolate bar', 'çikolata'],
      ['cookie', 'kurabiye'], ['cupcake', 'kek'], ['lollipop', 'lolipop'], ['macaron', 'makaron'],
      ['marshmallow', 'marşmelov'], ['waffle', 'gofret'],
    ]),
    toys: cat('Toys', [
      ['block', 'küp'], ['doll', 'bebek'], ['drum', 'davul'], ['jump rope', 'atlama ipi'], ['puzzle piece', 'yapboz'],
      ['rabot', 'robot'], ['rocking horse', 'sallanan at'], ['rubber duck', 'oyuncak ördek'], ['spinning top', 'topaç'],
      ['toy plane', 'uçak'],
    ]),
    school: cat('School subjects', [
      ['backpack', 'çanta'], ['book', 'kitap'], ['calculator', 'hesap makinesi'], ['crayon', 'pastel boya'],
      ['eraser', 'silgi'], ['glue stick', 'yapıştırıcı'], ['paintbrush', 'fırça'], ['pen', 'kalem'],
      ['ruler', 'cetvel'], ['scissors', 'makas'],
    ]),
  };
  A.allObjects = [].concat(...Object.values(A.groups));
  // İngilizce çoğul: "three cherries", "two sheep"
  A.plural = (w) => {
    if (/(sheep|scissors)$/.test(w)) return w;
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
    if (/(ch|sh|s|x)$/.test(w)) return w + 'es';
    return w + 's';
  };

  // İngilizce alfabe: her harf için paketteki iki resim.
  const ABC_TR = {
    apple: 'elma', ant: 'karınca', ball: 'top', bear: 'ayı', cat: 'kedi', car: 'araba', dog: 'köpek', donut: 'donut',
    egg: 'yumurta', elephant: 'fil', frog: 'kurbağa', flower: 'çiçek', gift: 'hediye', grape: 'üzüm', house: 'ev',
    hat: 'şapka', 'ice cream': 'dondurma', igloo: 'iglo', juice: 'meyve suyu', jelly: 'jöle', kite: 'uçurtma',
    key: 'anahtar', lion: 'aslan', leaf: 'yaprak', moon: 'ay', mango: 'mango', nest: 'kuş yuvası', notebook: 'defter',
    orange: 'portakal', octopus: 'ahtapot', panda: 'panda', pencil: 'kurşun kalem', queen: 'kraliçe', quill: 'tüy kalem',
    rainbow: 'gökkuşağı', rocket: 'roket', sun: 'güneş', star: 'yıldız', tree: 'ağaç', train: 'tren',
    umbrella: 'şemsiye', unicorn: 'tek boynuzlu at', volcano: 'yanardağ', vase: 'vazo', watermelon: 'karpuz',
    whale: 'balina', xylophone: 'ksilofon', 'x-ray': 'röntgen', 'yo-yo': 'yoyo', yacht: 'yat', zebra: 'zebra',
    zipper: 'fermuar',
  };
  const W = (file, word) => ({ img: url(ABC + 'Object/PNG/' + file + '.png'), word: word || file, tr: ABC_TR[word || file] });
  A.abc = {
    A: [W('apple'), W('ant')], B: [W('ball'), W('bear')], C: [W('cat'), W('car')], D: [W('dog'), W('donut')],
    E: [W('egg'), W('elephant')], F: [W('frog'), W('flower')], G: [W('gift'), W('grape')], H: [W('house'), W('hat')],
    I: [W('ice cream'), W('igloo')], J: [W('juice'), W('jelly')], K: [W('kite'), W('key')], L: [W('lion'), W('leaf')],
    M: [W('moon'), W('mango')], N: [W('nest'), W('notebook')], O: [W('orange'), W('octopus')], P: [W('panda'), W('pencil')],
    Q: [W('queen'), W('quill')], R: [W('rainbow'), W('rocket')], S: [W('sun'), W('star')], T: [W('tree'), W('train')],
    U: [W('umbrella'), W('unicorn')], V: [W('volcano'), W('vase')], W: [W('watermelone', 'watermelon'), W('whale')],
    X: [W('xylophone'), W('x-ray', 'x-ray')], Y: [W('yo-yo', 'yo-yo'), W('yacht')], Z: [W('zebra'), W('zipper')],
  };
  A.letters = Object.keys(A.abc);

  // Çıkartma albümü: kategoriler ve çıkartmalar (id = görsel yolu).
  const abcItems = (from, to) => A.letters.slice(from, to).flatMap((L) => A.abc[L])
    .map((o) => ({ id: o.img, img: o.img, tr: o.tr, en: o.word }));
  const grp = (g) => A.groups[g].map((o) => ({ id: o.img, img: o.img, tr: o.tr, en: o.en }));
  A.albums = [
    { id: 'animals', tr: 'Hayvanlar', items: grp('animals') },
    { id: 'fruits', tr: 'Meyveler', items: grp('fruits') },
    { id: 'sweets', tr: 'Tatlılar', items: grp('sweets') },
    { id: 'toys', tr: 'Oyuncaklar', items: grp('toys') },
    { id: 'school', tr: 'Okul', items: grp('school') },
    { id: 'abc1', tr: 'ABC 1', items: abcItems(0, 13) },
    { id: 'abc2', tr: 'ABC 2', items: abcItems(13, 26) },
  ];
  A.allStickers = [].concat(...A.albums.map((a) => a.items));

  // Kelimeler: bütün resimler türlerine göre. Her kelimenin İngilizcesi ve Türkçesi var.
  const byEn = {};
  A.allStickers.forEach((o) => { if (!byEn[o.en]) byEn[o.en] = o; });
  const RENAME = { airplane: 'toy plane' }; // resim oyuncak uçak, kelime "airplane"
  const wcat = (id, tr, en, color, icon, words) => ({
    id, tr, en, color, icon: byEn[icon].img,
    words: words.map((w) => { const o = byEn[RENAME[w] || w]; return { img: o.img, en: w, tr: o.tr }; }),
  });
  A.wordCats = [
    wcat('pets', 'Hayvanlar', 'Animals', '#ffd9a8', 'dog', ['cat', 'dog', 'rabbit', 'bird', 'duck', 'cow', 'pig', 'sheep', 'frog', 'turtle', 'snail', 'ant']),
    wcat('wild', 'Vahşi Hayvanlar', 'Wild animals', '#ffe59a', 'lion', ['lion', 'elephant', 'zebra', 'monkey', 'bear', 'panda', 'fox', 'whale', 'octopus', 'unicorn']),
    wcat('fruits', 'Meyveler', 'Fruits', '#ffc9d6', 'strawberry', ['apple', 'banana', 'orange', 'strawberry', 'cherry', 'grape', 'watermelon', 'pear', 'peach', 'lemon', 'kiwi', 'plum', 'mango', 'pineapple', 'coconut']),
    wcat('food', 'Yiyecekler', 'Food', '#f6d2b8', 'cupcake', ['egg', 'juice', 'ice cream', 'cake slice', 'cupcake', 'cookie', 'donut', 'candy', 'lollipop', 'chocolate bar', 'waffle', 'jelly', 'caramel', 'macaron', 'marshmallow']),
    wcat('toys', 'Oyuncaklar', 'Toys', '#d6c8f5', 'ball', ['ball', 'doll', 'kite', 'drum', 'block', 'robot', 'rubber duck', 'yo-yo', 'xylophone', 'spinning top', 'jump rope', 'puzzle piece', 'rocking horse', 'gift', 'queen']),
    wcat('school', 'Okul', 'School', '#c8e6f7', 'backpack', ['book', 'pen', 'pencil', 'crayon', 'eraser', 'ruler', 'scissors', 'backpack', 'notebook', 'paintbrush', 'glue stick', 'calculator', 'quill']),
    wcat('vehicles', 'Taşıtlar', 'Vehicles', '#bfe8d0', 'car', ['car', 'train', 'airplane', 'rocket', 'yacht']),
    wcat('nature', 'Doğa', 'Nature', '#d4efb5', 'rainbow', ['sun', 'moon', 'star', 'rainbow', 'tree', 'flower', 'leaf', 'nest', 'volcano']),
    wcat('things', 'Eşyalar', 'Things', '#f3d3ec', 'house', ['house', 'igloo', 'key', 'umbrella', 'hat', 'vase', 'zipper', 'x-ray']),
  ];
  A.gift = url(ABC + 'Object/PNG/gift.png');
  A.notebook = url(ABC + 'Object/PNG/notebook.png');

  // Bütün görselleri önceden indirip çöz (oyun sırasında takılma olmasın).
  // onProgress(0..1) ilerlemeyi bildirir; dönen Promise her şey hazır olunca tamamlanır.
  A.keep = [];
  A.preload = function (onProgress) {
    const set = new Set([
      ...Object.values(A.bg),
      ...A.allObjects.map((o) => o.img),
      ...A.letters.map(A.letter),
      ...[].concat(...Object.values(A.abc)).map((o) => o.img),
    ]);
    for (let n = 0; n <= 20; n++) set.add(A.number(n));
    const WR = window.WARDROBE;
    ['bunny', 'cat'].forEach((k) => WR.poses(k).forEach((p) => set.add(WR.poseSrc(k, p))));
    WR.ACCESSORIES.forEach((a) => set.add(a.src));
    ['Back', 'Home', 'Next', 'Play', 'Replay'].forEach((p) => set.add(A.button(p)));
    ['Gold Star', 'Trophy'].forEach((p) => set.add(A.reward(p)));
    ['Shine', 'Sparkles'].forEach((p) => set.add(A.effect(p)));
    const list = [...set];
    let done = 0;
    A.list = list;
    return Promise.all(list.map((src) => new Promise((resolve) => {
      const i = new Image();
      A.keep.push(i); // referansı tut ki tarayıcı çözülmüş görseli atmasın
      const finish = () => { done++; if (onProgress) onProgress(done / list.length); resolve(); };
      i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(finish);
      i.onerror = finish;
      i.src = src;
    })));
  };

  window.ASSETS = A;
})();

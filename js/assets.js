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
    items.map(([file, tr]) => ({ img: url(MATH + 'Objects/' + folder + '/PNG/' + file + '0.png'), tr }));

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

  // İngilizce alfabe: her harf için paketteki iki resim.
  const W = (file, word) => ({ img: url(ABC + 'Object/PNG/' + file + '.png'), word: word || file });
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
    ['Celebrate', 'Counting', 'Happy', 'Pointing', 'Thinking', 'idle'].forEach((p) => set.add(A.bunny(p)));
    ['Celebrate', 'Happy', 'Idle', 'Jamp', 'Pointing', 'Sad', 'Thinking'].forEach((p) => set.add(A.cat(p)));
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

// Dupduru — 4-6 yaş için mini oyunlar.
// Ekranlar: başlangıç, ana menü, "Kaç Tane?", "Hafıza Kartları", "Harfler (ABC)", "Hangisi? (ABC)".
// Düzen ekranı tamamen doldurur; telefon/tablet, yatay/dikey her ekrana uyum sağlar.
(function () {
  const A = window.ASSETS;
  const S = window.AUDIO;
  const WR = window.WARDROBE;

  const $ = (q) => document.querySelector(q);
  const safe = $('#safe');
  const bgImg = $('#bg');
  const screen = $('#screen');
  const overlay = $('#overlay');
  const hud = $('#hud');
  const hudTitle = $('#hud-title');

  // ---------------- Yardımcılar ----------------
  function el(tag, cls, parent, props) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (props) Object.assign(e, props);
    if (parent) parent.appendChild(e);
    return e;
  }
  function img(src, cls, parent) { return el('img', cls, parent, { src, alt: '', draggable: false }); }
  function place(e, x, y, w, h) {
    Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    return e;
  }
  function size(e, w, h) { e.style.width = w + 'px'; e.style.height = (h == null ? w : h) + 'px'; return e; }
  function tap(e, fn) {
    e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); fn(ev); });
  }
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const sample = (arr, n) => shuffle(arr).slice(0, n);

  // Ekran değişince bekleyen zamanlayıcılar iptal edilsin.
  let timers = [];
  function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }

  // Her güncellemede artır; açılış ekranının altında görünür, sw.js'deki CODE_CACHE ile aynı tut.
  const VERSION = 9;

  // ---------------- Ölçü birimi ----------------
  // u: kısa kenar en az 100u, uzun kenar en az 150u olacak şekilde seçilir.
  let U = 8;
  let relayout = null; // aktif ekranın yeniden yerleşim fonksiyonu
  function measure() {
    const cs = getComputedStyle(safe);
    const W = window.innerWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const H = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const port = H > W;
    U = port ? Math.min(W / 100, H / 150) : Math.min(H / 100, W / 150);
    document.documentElement.style.setProperty('--u', U + 'px');
    document.body.classList.toggle('port', port);
    document.body.classList.toggle('land', !port);
  }
  let resizeRaf = 0;
  function onResize() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => { measure(); if (relayout) relayout(); });
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 250));
  measure();

  // n kutuyu (en/boy oranı aspect) W x H alana en büyük boyutta sığdır.
  function fitGrid(n, W, H, aspect, gap) {
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const h = Math.min((H - (rows - 1) * gap) / rows, (W - (cols - 1) * gap) / cols / aspect);
      if (!best || h > best.h + 0.5) best = { cols, rows, h };
    }
    return best;
  }
  // Elemanları kutunun içine ortalanmış ızgara olarak yerleştir.
  function layoutGrid(box, els, aspect, gap, maxH) {
    const W = box.clientWidth, H = box.clientHeight;
    const g = fitGrid(els.length, W, H, aspect, gap);
    const h = Math.max(10, Math.min(g.h, maxH || Infinity));
    const w = h * aspect;
    const totalH = g.rows * h + (g.rows - 1) * gap;
    const y0 = (H - totalH) / 2;
    els.forEach((e, i) => {
      const r = Math.floor(i / g.cols), c = i % g.cols;
      const inRow = Math.min(g.cols, els.length - r * g.cols);
      const x0 = (W - (inRow * w + (inRow - 1) * gap)) / 2;
      place(e, x0 + c * (w + gap), y0 + r * (h + gap), w, h);
    });
    return { w, h };
  }

  // ---------------- Yıldızlar ve üst çubuk ----------------
  const starBox = $('#stars');
  const starText = starBox.querySelector('span');
  starBox.querySelector('img').src = A.reward('Gold Star');
  let stars = parseInt(localStorage.getItem('dupduru.stars') || '0', 10);
  starText.textContent = stars;

  function center(e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }

  function addStar(fromEl) {
    const from = fromEl ? center(fromEl) : { x: innerWidth / 2, y: innerHeight / 2 };
    const to = center(starBox.querySelector('img'));
    const s0 = 12 * U;
    const s = img(A.reward('Gold Star'), 'fx float-star', document.body);
    place(s, from.x - s0 / 2, from.y - s0 / 2, s0, s0);
    requestAnimationFrame(() => requestAnimationFrame(() => place(s, to.x - to.w / 2, to.y - to.w / 2, to.w, to.w)));
    setTimeout(() => {
      s.remove();
      stars++;
      bumpStars();
    }, 850);
  }

  function bumpStars() {
    localStorage.setItem('dupduru.stars', stars);
    starText.textContent = stars;
    starBox.classList.remove('bump'); void starBox.offsetWidth; starBox.classList.add('bump');
  }
  // n yıldızı harca: yıldızlar sayaçtan hedefe uçar. Yetmezse false döner.
  function spendStars(n, toEl) {
    if (stars < n) return false;
    stars -= n;
    bumpStars();
    const from = center(starBox.querySelector('img'));
    const to = toEl ? center(toEl) : { x: innerWidth / 2, y: innerHeight / 2 };
    const s0 = from.w;
    for (let i = 0; i < Math.min(n, 8); i++) {
      setTimeout(() => {
        const s = img(A.reward('Gold Star'), 'fx float-star', document.body);
        place(s, from.x - s0 / 2, from.y - s0 / 2, s0, s0);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          place(s, to.x - s0 / 2, to.y - s0 / 2, s0, s0);
          s.style.opacity = '0';
        }));
        setTimeout(() => s.remove(), 850);
      }, i * 90);
    }
    return true;
  }

  const homeBtn = $('#btn-home');
  const homeIcon = img(A.button('Home'), '', homeBtn);
  let backTo = null; // ev butonu bir üst ekrana dönsün (örn. kelime türünden tür listesine)
  tap(homeBtn, () => { S.sfx.pop(); go(backTo || home); });

  const soundBtn = $('#btn-sound');
  function drawSound() { soundBtn.textContent = S.isMuted() ? '🔇' : '🔊'; }
  drawSound();
  tap(soundBtn, () => { S.setMuted(!S.isMuted()); drawSound(); S.sfx.pop(); });

  const progress = $('#progress');
  function setProgress(total, done) {
    progress.innerHTML = '';
    for (let i = 0; i < total; i++) img(A.reward('Gold Star'), i < done ? 'done' : '', progress);
  }

  // ---------------- Ortak parçalar ----------------
  function go(screenFn, arg) {
    timers.forEach(clearTimeout); timers = [];
    S.stop();
    relayout = null;
    backTo = null;
    screen.innerHTML = '';
    overlay.innerHTML = ''; overlay.classList.remove('active');
    progress.innerHTML = '';
    hudTitle.innerHTML = '';
    hud.classList.toggle('no-home', screenFn === home);
    hud.classList.toggle('hidden', screenFn === start);
    screenFn(arg);
    homeIcon.src = A.button(backTo ? 'Back' : 'Home');
    if (relayout) relayout();
  }

  function background(src) { bgImg.src = src; }
  function setTitle(text) { el('div', 'ribbon', hudTitle, { textContent: text }); }
  function colorTitle(parent) {
    const t = el('div', 'title', parent);
    const colors = ['#ff8fb1', '#ffb547', '#7fd3a0', '#82c4ff', '#b99be2', '#ff8fb1', '#7fd3a0'];
    'Dupduru'.split('').forEach((ch, i) => {
      const s = el('span', '', t, { textContent: ch });
      s.style.color = colors[i];
      s.style.animationDelay = (i * 0.15) + 's';
    });
    return t;
  }

  // kind: 'bunny' | 'cat' — takılı aksesuarıyla birlikte (js/wardrobe.js)
  function mascotImg(kind, parent, cls, pose) {
    const m = WR.create(kind, { cls, pose });
    if (parent) parent.appendChild(m.el);
    return m;
  }

  // Oyun ekranı iskeleti: yan sütunda maskot (ve varsa ses butonu), geri kalanı oyun alanı.
  function gameFrame({ title, bg, kind, onSpeak }) {
    background(bg);
    setTitle(title);
    const g = el('div', 'game', screen);
    if (!kind) { g.classList.add('noside'); return { main: el('div', 'main', g) }; }
    const side = el('div', 'side', g);
    const main = el('div', 'main', g);
    const m = mascotImg(kind, null);
    if (onSpeak) {
      const b = el('button', 'speak-btn', null, { textContent: '🔈' });
      tap(b, onSpeak);
      side.append(b, m.el); // yatayda maskotun üstünde, dikeyde sağında (CSS order)
    } else {
      side.append(m.el);
    }
    return { main, mascot: m };
  }

  function sparkleAt(e) {
    const c = center(e);
    const w = Math.max(c.w * 1.6, 20 * U);
    const s = img(A.effect('Sparkles'), 'fx sparkle-img', document.body);
    place(s, c.x - w / 2, c.y - w * 0.3, w, w * 0.6);
    setTimeout(() => s.remove(), 950);
  }

  function confetti() {
    const colors = ['#ff8fb1', '#ffcf4a', '#7fd3a0', '#82c4ff', '#b99be2', '#ffa86b'];
    for (let i = 0; i < 70; i++) {
      const c = el('div', 'confetti', overlay);
      c.style.left = (Math.random() * 100) + '%';
      c.style.background = pick(colors);
      c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
      c.style.animationDelay = (Math.random() * 0.6) + 's';
    }
  }

  // Tur sonu ekranı
  function showEnd({ title, say, earned, kind, onReplay, onNext }) {
    overlay.classList.add('active');
    S.sfx.win();
    if (say) later(say, 400);
    const wrap = el('div', 'end-wrap', overlay);
    const box = el('div', 'end-box', wrap);
    el('h1', '', box, { textContent: title });
    const prize = el('div', 'prize', box);
    img(A.effect('Shine'), 'shine', prize);
    img(A.reward('Trophy'), 'trophy', prize);
    const e = el('div', 'earned', box);
    el('span', '', e, { textContent: '+' + earned });
    img(A.reward('Gold Star'), '', e);
    mascotImg(kind, box, 'end-mascot', 'party');
    const act = el('div', 'actions', box);
    const mk = (name, fn) => { const b = el('button', '', act); img(A.button(name), '', b); tap(b, () => { S.sfx.pop(); fn(); }); };
    mk('Home', () => go(home));
    mk('Replay', onReplay);
    if (onNext) mk('Next', onNext);
    confetti();
  }

  // ---------------- Başlangıç ----------------
  function start() {
    background(A.bg.meadow);
    const wrap = el('div', 'start', screen);
    mascotImg('bunny', wrap, 'deco l');
    mascotImg('cat', wrap, 'deco r');
    colorTitle(wrap);
    const play = el('button', 'round-btn play', wrap);
    el('div', 'version', wrap, { textContent: 'sürüm ' + VERSION });
    img(A.button('Play'), '', play);
    tap(play, () => {
      S.unlock();
      S.sfx.pop();
      const de = document.documentElement;
      if (matchMedia('(pointer: coarse)').matches && de.requestFullscreen) de.requestFullscreen().catch(() => {});
      go(home);
      S.tr('Merhaba! Hadi oynayalım!');
    });
  }

  // ---------------- Ana menü ----------------
  function home() {
    background(A.bg.meadow);
    colorTitle(hudTitle);
    const wrap = el('div', 'home', screen);
    const zones = el('div', 'zones', wrap);

    function zone(titleText, kind) {
      const z = el('div', 'zone', zones);
      const head = el('div', 'zone-head', z);
      const m = mascotImg(kind, head, 'head', 'happy');
      tap(m.el, () => { m.hop(); S.sfx.pop(); S.tr(pick(FRIEND_LINES)); });
      el('h2', '', head, { textContent: titleText });
      return el('div', 'zone-btns', z);
    }
    function gameBtn(parent, label, drawIcon, target) {
      const b = el('button', 'game-btn', parent);
      const icon = el('div', 'icon', b);
      drawIcon(icon);
      el('div', 'label', b, { innerHTML: label });
      tap(b, () => { S.sfx.pop(); go(target); });
    }

    const wordImg = (w) => A.wordCats.flatMap((c) => c.words).find((x) => x.en === w).img;
    const z2 = zone('İngilizce', 'cat');
    z2.parentNode.classList.add('en');
    gameBtn(z2, 'Harfler', (d) => {
      d.classList.add('three');
      ['A', 'B', 'C'].forEach((L) => img(A.letter(L), '', d));
    }, abcExplore);
    gameBtn(z2, 'Kelimeler', (d) => {
      d.classList.add('three');
      ['strawberry', 'car', 'lion'].forEach((w) => img(wordImg(w), '', d));
    }, words);
    gameBtn(z2, 'Dinle Bul', (d) => {
      el('div', 'emo', d, { textContent: '🔊' });
      img(wordImg('banana'), '', d);
    }, listenGame);
    gameBtn(z2, 'Hangisi?', (d) => {
      img(A.letter('A'), '', d);
      img(A.abc.A[0].img, '', d);
    }, abcQuiz);
    gameBtn(z2, 'İlk Harf', (d) => {
      img(wordImg('kite'), '', d);
      img(A.letter('K'), '', d);
    }, firstLetter);
    gameBtn(z2, 'Hafıza', (d) => {
      const back = el('div', 'mini back', d);
      back.style.transform = 'rotate(-8deg)';
      const front = el('div', 'mini front', d);
      front.style.transform = 'rotate(8deg)';
      img(A.groups.toys[2].img, '', front);
    }, memoryGame);

    const z1 = zone('Sayılar', 'bunny');
    z1.parentNode.classList.add('num');
    gameBtn(z1, 'Kaç Tane?', (d) => {
      img(A.groups.fruits[9].img, '', d);
      img(A.number(3), '', d);
    }, countGame);
    gameBtn(z1, 'Sayılar', (d) => {
      d.classList.add('three');
      [1, 2, 3].forEach((n) => img(A.number(n), '', d));
    }, numbersExplore);

    // Ödüller: sürpriz kutusu, albüm, dolap
    const rw = el('div', 'rewards', wrap);
    const rwBtn = (label, drawIcon, target, badge) => {
      const b = el('button', 'reward-btn', rw);
      const ic = el('div', 'icon', b);
      drawIcon(ic);
      el('div', 'label', b, { textContent: label });
      if (badge) el('div', 'badge', b, { textContent: badge });
      tap(b, () => { S.sfx.pop(); go(target); });
      return b;
    };
    rwBtn('Sürpriz', (d) => img(A.gift, '', d), surprise, stars >= BOX_PRICE ? '!' : '');
    rwBtn('Albüm', (d) => img(A.notebook, '', d), album, ownedStickers().length + '/' + A.allStickers.length);
    rwBtn('Dolap', (d) => img(WR.byId.crown.src, '', d), closet);

    later(dailyGift, 700);
  }

  // ---------------- Kaç Tane? ----------------
  const NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const NUM_TR = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on',
    'on bir', 'on iki', 'on üç', 'on dört', 'on beş', 'on altı', 'on yedi', 'on sekiz', 'on dokuz', 'yirmi'];

  function countGame() {
    const TOTAL = 5;
    const bgs = [A.bg.meadow, A.bg.night, A.bg.beach, A.bg.room, A.bg.meadow];
    const ranges = [[2, 5], [4, 8], [7, 12], [10, 16], [13, 20]];
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);
    const groupNames = Object.keys(A.groups);
    let lastItem = null;

    function playRound() {
      screen.innerHTML = '';
      hudTitle.innerHTML = '';
      let item;
      do { item = pick(A.groups[pick(groupNames)]); } while (item === lastItem);
      lastItem = item;
      const [lo, hi] = ranges[round];
      const n = lo + rand(hi - lo + 1);
      const instr = () => S.tr(`Kaç tane ${item.tr} var?` + (round === 0 ? ' Dokunarak say!' : ''));

      const { main, mascot: bunny } = gameFrame({ title: 'Kaç Tane?', bg: bgs[round], kind: 'bunny', onSpeak: instr });
      const wrap = el('div', 'count-wrap', main);
      const tray = el('div', 'panel dashed tray', wrap);
      const trayIn = el('div', 'tray-in', tray);
      const optsBox = el('div', 'opts', wrap);

      const objs = [];
      let counted = 0;
      let busy = false;
      for (let i = 0; i < n; i++) {
        const o = el('div', 'count-obj', trayIn);
        img(item.img, '', o);
        const badge = el('div', 'badge', o);
        o.style.transform = `rotate(${rand(16) - 8}deg)`;
        objs.push({ el: o, badge, counted: false });
      }

      function countOne(obj) {
        if (obj.counted) return;
        obj.counted = true;
        counted++;
        obj.badge.textContent = counted;
        obj.el.classList.add('counted');
        S.sfx.pop();
        S.tr(NUM_TR[counted]);
        bunny.pose('count');
      }
      objs.forEach((o) => tap(o.el, () => {
        if (busy) return;
        if (o.counted) { o.el.classList.remove('say'); void o.el.offsetWidth; o.el.classList.add('say'); S.en(item.en); }
        else countOne(o);
      }));

      // Yanlış cevaptan sonra tavşan birlikte sayar
      function countTogether() {
        busy = true;
        objs.forEach((o) => { o.counted = false; o.el.classList.remove('counted'); });
        counted = 0;
        bunny.pose('point');
        const gap = objs.length > 10 ? 650 : 850;
        objs.forEach((o, i) => later(() => countOne(o), 700 + i * gap));
        later(() => { busy = false; bunny.pose('idle'); }, 700 + objs.length * gap + 300);
      }

      // Cevap seçenekleri
      const opts = new Set([n]);
      while (opts.size < 3) {
        const d = n + (rand(2) ? 1 : -1) * (1 + rand(2));
        if (d >= 1 && d <= 20) opts.add(d);
      }
      const choices = [...opts].sort((a, b) => a - b);
      let solved = false;
      const cards = choices.map((v) => {
        const c = el('button', 'card', optsBox);
        img(A.number(v), '', c);
        tap(c, () => {
          if (solved || busy || c.classList.contains('wrong')) return;
          if (v === n) {
            solved = true;
            c.classList.add('right');
            S.sfx.good();
            bunny.pose('party'); bunny.hop();
            sparkleAt(c);
            addStar(c);
            earned++;
            S.speak([[`Evet! ${NUM_TR[n]} tane ${item.tr}.`, 'tr-TR'], [`${NUM_EN[n]} ${n === 1 ? item.en : A.plural(item.en)}!`, 'en-US'], ['Aferin!', 'tr-TR']]);
            later(() => {
              round++;
              setProgress(TOTAL, round);
              if (round < TOTAL) { playRound(); relayout(); }
              else showEnd({
                title: 'Harika!', kind: 'bunny', earned,
                say: () => S.tr('Harika! Hepsini doğru saydın!'),
                onReplay: () => go(countGame),
              });
            }, 2600);
          } else {
            c.classList.add('wrong');
            S.sfx.bad();
            bunny.pose('think');
            S.tr('Hmm, hadi birlikte sayalım!');
            later(countTogether, 1500);
          }
        });
        return c;
      });

      relayout = () => {
        const W = main.clientWidth, H = main.clientHeight;
        const gap = 3 * U;
        // Geniş alanda seçenekler sağda sütun, değilse altta satır
        const row = W / H > 1.75;
        wrap.classList.toggle('row', row);
        wrap.classList.toggle('col', !row);
        const s = row ? Math.min(26 * U, (H - 2 * gap) / 3, W * 0.22) : Math.min(24 * U, (W - 2 * gap) / 3.2, H * 0.3);
        cards.forEach((c) => size(c, s * 0.92, s));
        layoutGrid(trayIn, objs.map((o) => o.el), 1, (objs.length > 12 ? 1.8 : 3) * U, 42 * U);
        objs.forEach((o) => { o.badge.style.fontSize = (o.el.clientWidth * 0.26) + 'px'; });
      };
      later(instr, 500);
    }
    playRound();
  }

  // ---------------- Hafıza Kartları ----------------
  const MEM_LEVELS = [3, 4, 6]; // çift sayısı

  function memoryGame(level) {
    level = level || 0;
    const pairs = MEM_LEVELS[level];
    setProgress(MEM_LEVELS.length, level);
    const { main, mascot: bunny } = gameFrame({
      title: 'Hafıza Kartları', bg: level === 1 ? A.bg.abcClouds : A.bg.abcNight, kind: 'cat',
      onSpeak: () => S.tr('Aynı resimleri bul!'),
    });

    const items = sample(A.allObjects, pairs);
    const deck = shuffle([...items, ...items]);
    let open = [];
    let lock = true;
    let matches = 0;

    const cards = deck.map((item) => {
      const c = el('div', 'mem-card open', main);
      const inner = el('div', 'mem-inner', c);
      el('div', 'mem-face mem-back', inner);
      const front = el('div', 'mem-face mem-front', inner);
      img(item.img, '', front);
      const card = { el: c, item, done: false };
      tap(c, () => flip(card));
      return card;
    });
    relayout = () => layoutGrid(main, cards.map((c) => c.el), 0.82, 2.5 * U, 46 * U);

    // Başta kartları kısa bir süre göster
    S.tr('Önce iyi bak! Sonra aynı resimleri bul.');
    bunny.pose('point');
    later(() => {
      cards.forEach((c) => c.el.classList.remove('open'));
      S.sfx.flip();
      bunny.pose('idle');
      lock = false;
    }, 2600 + level * 700);

    function flip(card) {
      if (lock || card.done || open.includes(card)) return;
      card.el.classList.add('open');
      S.sfx.flip();
      S.en(card.item.en);
      open.push(card);
      if (open.length < 2) return;
      lock = true;
      const [a, b] = open;
      later(() => {
        if (a.item === b.item) {
          a.done = b.done = true;
          a.el.classList.add('matched'); b.el.classList.add('matched');
          S.sfx.good();
          S.speak([[a.item.tr + '!', 'tr-TR'], [a.item.en + '!', 'en-US']]);
          sparkleAt(b.el);
          addStar(b.el);
          bunny.pose('happy'); bunny.hop();
          matches++;
          open = [];
          lock = false;
          if (matches === pairs) {
            lock = true;
            later(() => {
              setProgress(MEM_LEVELS.length, level + 1);
              showEnd({
                title: 'Süper!', kind: 'cat', earned: pairs,
                say: () => S.tr('Süper! Hepsini buldun!'),
                onReplay: () => go(memoryGame, level),
                onNext: level < MEM_LEVELS.length - 1 ? () => go(memoryGame, level + 1) : null,
              });
            }, 1000);
          }
        } else {
          bunny.pose('think');
          later(() => {
            a.el.classList.remove('open'); b.el.classList.remove('open');
            S.sfx.flip();
            open = [];
            lock = false;
            bunny.pose('idle');
          }, 700);
        }
      }, 650);
    }
  }

  // ---------------- İngilizce ABC ----------------
  // Harflerin İngilizce okunuşu (konuşma motoru tek harfi bazen yanlış okuyor).
  const LETTER_SAY = {
    A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'ef', G: 'jee', H: 'aitch', I: 'eye', J: 'jay',
    K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'ar', S: 'ess', T: 'tee',
    U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee',
  };
  const wordHTML = (w) => '<b>' + w[0] + '</b>' + w.slice(1);

  function abcExplore() {
    const { main, mascot: cat } = gameFrame({ title: 'ABC', bg: A.bg.abcMeadow, kind: 'cat' });
    const seen = new Set(JSON.parse(localStorage.getItem('dupduru.abcSeen') || '[]'));

    const wrap = el('div', 'abc-wrap', main);
    const detail = el('div', 'panel abc-detail', wrap);
    const bigWrap = el('div', 'abc-big-wrap', detail);
    const prev = el('button', 'round-btn', bigWrap);
    img(A.button('Back'), '', prev);
    const bigBox = el('div', 'abc-big-box', bigWrap);
    const big = img(A.letter('A'), 'abc-big', bigBox);
    const next = el('button', 'round-btn', bigWrap);
    img(A.button('Next'), '', next);
    const row = el('div', 'abc-row', detail);
    const pics = [0, 1].map(() => {
      const p = el('button', 'abc-pic', row);
      const im = img('', '', p);
      const word = el('div', 'word', p);
      return { p, im, word, w: null };
    });
    const tilesBox = el('div', 'abc-tiles', wrap);

    pics.forEach((pc) => tap(pc.p, () => {
      if (!pc.w) return;
      pc.p.classList.remove('pop'); void pc.p.offsetWidth; pc.p.classList.add('pop');
      S.sfx.pop();
      S.en(pc.w.word);
    }));

    let current = null;
    const tiles = {};
    A.letters.forEach((L) => {
      const t = el('button', 'abc-tile', tilesBox);
      img(A.letter(L), '', t);
      if (seen.has(L)) img(A.reward('Gold Star'), 'seen', t);
      tiles[L] = t;
      tap(t, () => select(L));
    });
    relayout = () => layoutGrid(tilesBox, A.letters.map((L) => tiles[L]), 1, 1.6 * U, 22 * U);

    const step = (d) => select(A.letters[(A.letters.indexOf(current) + d + 26) % 26]);
    tap(prev, () => step(-1));
    tap(next, () => step(1));

    function sayLetter(L) {
      const [a, b] = A.abc[L];
      const n = LETTER_SAY[L];
      S.en(`${n}. ${n} is for ${a.word}. ${n} is for ${b.word}.`);
    }
    tap(big, () => sayLetter(current));

    function select(L) {
      if (current) tiles[current].classList.remove('sel');
      current = L;
      tiles[L].classList.add('sel');
      big.src = A.letter(L);
      big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
      A.abc[L].forEach((w, i) => {
        pics[i].w = w;
        pics[i].im.src = w.img;
        pics[i].word.innerHTML = wordHTML(w.word);
      });
      S.sfx.pop();
      cat.pose(pick(['happy', 'point', 'idle']));
      sayLetter(L);
      if (!seen.has(L)) {
        seen.add(L);
        localStorage.setItem('dupduru.abcSeen', JSON.stringify([...seen]));
        img(A.reward('Gold Star'), 'seen', tiles[L]);
        addStar(tiles[L]);
        if (seen.size === 26) later(() => {
          cat.pose('party'); cat.hop();
          confetti();
          S.sfx.win();
          S.en('Wow! You learned all the letters!');
        }, 2500);
      }
    }
    // İlk görülmemiş harften başla (ilk yerleşimden sonra, yıldız doğru yerden uçsun)
    later(() => select(A.letters.find((L) => !seen.has(L)) || 'A'), 50);
  }

  function abcQuiz() {
    const TOTAL = 5;
    const letters = sample(A.letters, TOTAL);
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);

    function playRound() {
      screen.innerHTML = '';
      hudTitle.innerHTML = '';
      const L = letters[round];
      const name = LETTER_SAY[L];
      const instr = () => {
        const parts = [];
        if (round === 0) parts.push(['Hangi resim bu harfle başlıyor?', 'tr-TR']);
        parts.push([`Which one starts with ${name}?`, 'en-US']);
        S.speak(parts);
      };
      const { main, mascot: cat } = gameFrame({
        title: 'Hangisi?', bg: round % 2 ? A.bg.abcClouds : A.bg.abcNight, kind: 'cat', onSpeak: instr,
      });
      const wrap = el('div', 'quiz-wrap', main);
      const letterBox = el('div', 'quiz-letter', wrap);
      const optsBox = el('div', 'quiz-opts', wrap);

      const lc = el('button', 'card abs', letterBox);
      img(A.letter(L), '', lc);
      tap(lc, () => { S.sfx.pop(); S.en(name); });

      const k = round < 2 ? 3 : 4;
      const answer = pick(A.abc[L]);
      const others = sample(A.letters.filter((x) => x !== L), k - 1).map((x) => pick(A.abc[x]));
      const options = shuffle([answer, ...others]);
      let solved = false;

      const cards = options.map((o) => {
        const c = el('button', 'card abs has-word', optsBox);
        img(o.img, '', c);
        el('div', 'word-label', c, { innerHTML: wordHTML(o.word) });
        tap(c, () => {
          if (solved || c.classList.contains('wrong')) return;
          c.classList.add('show-word');
          if (o === answer) {
            solved = true;
            c.classList.add('right');
            S.sfx.good();
            cat.pose('party'); cat.hop();
            sparkleAt(c);
            addStar(c);
            earned++;
            S.en(`Yes! ${o.word}! ${name} is for ${o.word}.`);
            later(() => {
              round++;
              setProgress(TOTAL, round);
              if (round < TOTAL) { playRound(); relayout(); }
              else showEnd({
                title: 'Great job!', kind: 'cat', earned,
                say: () => S.speak([['Great job!', 'en-US'], ['Harika! Hepsini buldun!', 'tr-TR']]),
                onReplay: () => go(abcQuiz),
              });
            }, 3200);
          } else {
            c.classList.add('wrong');
            S.sfx.bad();
            cat.pose('think');
            S.en(`${o.word}. Try again!`);
          }
        });
        return c;
      });

      relayout = () => {
        layoutGrid(letterBox, [lc], 0.85, 0, 60 * U);
        const r = layoutGrid(optsBox, cards, 0.8, 2.5 * U, 46 * U);
        cards.forEach((c) => { c.querySelector('.word-label').style.fontSize = (r.h * 0.11) + 'px'; });
      };
      later(instr, 500);
    }
    playRound();
  }

  // ================= Ödüller =================
  const BOX_PRICE = 5;
  const DAILY_STARS = 3;
  const FRIEND_LINES = [
    'Seninle oynamak çok eğlenceli!',
    'Hadi bir oyun oynayalım!',
    'Yıldız toplayıp sürpriz kutusunu açalım mı?',
    'Bugün çok güzel görünüyorsun!',
    'Sen benim en iyi arkadaşımsın!',
  ];

  // ---- Çıkartmalar ----
  const STK_KEY = 'dupduru.stickers';
  function ownedStickers() { return JSON.parse(localStorage.getItem(STK_KEY) || '[]'); }
  function addSticker(id) {
    const o = ownedStickers();
    if (!o.includes(id)) { o.push(id); localStorage.setItem(STK_KEY, JSON.stringify(o)); }
  }
  const albumOf = (id) => A.albums.find((a) => a.items.some((i) => i.id === id));
  const albumDone = (al, owned) => al.items.every((i) => owned.includes(i.id));

  // ---- Günlük selam ----
  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dailyGift() {
    if (localStorage.getItem('dupduru.lastDay') === today()) return;
    localStorage.setItem('dupduru.lastDay', today());
    const kind = pick(['bunny', 'cat']);
    const accId = WR.equipped(kind);
    overlay.classList.add('active');
    const wrap = el('div', 'end-wrap', overlay);
    const box = el('div', 'end-box daily', wrap);
    el('h1', '', box, { textContent: 'Hoş geldin!' });
    const m = mascotImg(kind, box, 'daily-mascot', 'happy');
    const e = el('div', 'earned', box);
    el('span', '', e, { textContent: '+' + DAILY_STARS });
    const starImg = img(A.reward('Gold Star'), '', e);
    const act = el('div', 'actions', box);
    const ok = el('button', '', act);
    img(A.button('Play'), '', ok);
    later(() => m.hop(), 300);
    const line = accId
      ? `Merhaba! ${WR.byId[accId].tr.toLowerCase()} bana çok yakıştı, değil mi? Bugün sana ${NUM_TR[DAILY_STARS]} yıldız hediye!`
      : `Merhaba! Seni özledim! Bugün sana ${NUM_TR[DAILY_STARS]} yıldız hediye!`;
    later(() => S.tr(line), 300);
    let taken = false;
    tap(ok, () => {
      if (taken) return;
      taken = true;
      S.sfx.good();
      for (let i = 0; i < DAILY_STARS; i++) setTimeout(() => addStar(starImg), i * 200);
      setTimeout(() => { overlay.innerHTML = ''; overlay.classList.remove('active'); }, DAILY_STARS * 200 + 900);
    });
  }

  // ---- Sürpriz kutusu ----
  function surprise() {
    const { main, mascot } = gameFrame({ title: 'Sürpriz Kutusu', bg: A.bg.abcClouds, kind: 'bunny' });
    const wrap = el('div', 'surprise', main);
    const stage = el('div', 'gift-stage', wrap);
    const shine = img(A.effect('Shine'), 'gift-shine', stage);
    const gift = img(A.gift, 'gift', stage);
    gift.style.pointerEvents = 'auto';
    const prize = img('', 'gift-prize', stage);
    prize.style.pointerEvents = 'auto';
    const info = el('div', 'gift-info', wrap);
    const btns = el('div', 'gift-btns', wrap);

    let busy = false;
    function showPrice() {
      info.innerHTML = '';
      const all = A.allStickers.filter((s) => !ownedStickers().includes(s.id));
      if (!all.length) { info.textContent = 'Bütün çıkartmaları buldun!'; return; }
      const price = el('button', 'price-btn', info);
      el('span', '', price, { textContent: BOX_PRICE });
      img(A.reward('Gold Star'), '', price);
      if (stars < BOX_PRICE) price.classList.add('off');
      tap(price, open);
    }
    function open() {
      if (busy) return;
      const left = A.allStickers.filter((s) => !ownedStickers().includes(s.id));
      if (!left.length) { S.tr('Bütün çıkartmaları buldun! Harikasın!'); return; }
      if (stars < BOX_PRICE) {
        gift.classList.remove('nudge'); void gift.offsetWidth; gift.classList.add('nudge');
        mascot.pose('think');
        S.tr(`Kutuyu açmak için ${NUM_TR[BOX_PRICE]} yıldız lazım. Hadi biraz daha oynayıp yıldız toplayalım!`);
        return;
      }
      busy = true;
      btns.innerHTML = '';
      spendStars(BOX_PRICE, gift);
      const st = pick(left);
      const al = albumOf(st.id);
      addSticker(st.id);
      info.innerHTML = '';
      mascot.pose('point');
      S.tr('Bakalım içinden ne çıkacak?');
      later(() => { gift.classList.add('wiggle'); S.sfx.flip(); }, 700);
      later(() => S.sfx.flip(), 1100);
      later(() => S.sfx.flip(), 1500);
      later(() => {
        gift.classList.remove('wiggle');
        gift.classList.add('opened');
        shine.classList.add('on');
        prize.src = st.img;
        prize.classList.add('on');
        S.sfx.win();
        confetti();
        mascot.pose('party'); mascot.hop();
        info.innerHTML = `<div class="prize-name">${st.tr} <span>·</span> <i>${st.en}</i></div>`;
        S.speak([[st.tr + '!', 'tr-TR'], [st.en + '!', 'en-US']]);
        tap(prize, () => { prize.classList.remove('say'); void prize.offsetWidth; prize.classList.add('say'); S.en(st.en); });
        const done = albumDone(al, ownedStickers());
        if (done) later(() => S.tr(`${al.tr} sayfası tamamlandı! Süpersin!`), 2600);
        const again = el('button', 'round-btn', btns);
        img(A.button('Replay'), '', again);
        tap(again, () => { S.sfx.pop(); go(surprise); });
        const toAlbum = el('button', 'album-btn', btns);
        img(A.notebook, '', toAlbum);
        tap(toAlbum, () => { S.sfx.pop(); go(album, { page: A.albums.indexOf(al), fresh: st.id }); });
        busy = false;
      }, 2000);
    }
    tap(gift, open);
    showPrice();
    later(() => {
      if (stars >= BOX_PRICE) S.tr('Sürpriz kutusunu açmak için kutuya dokun!');
      else S.tr(`Kutuyu açmak için ${NUM_TR[BOX_PRICE]} yıldız lazım.`);
    }, 400);
  }

  // ---- Albüm ----
  // ---------------- Dinle Bul ----------------
  // İngilizce kelimeyi duy, doğru resmi bul. Seçenekler aynı türden (ör. hepsi meyve).
  function listenGame() {
    const TOTAL = 5;
    const cats = sample(A.wordCats.filter((c) => c.words.length >= 4), TOTAL);
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);

    function playRound() {
      screen.innerHTML = '';
      hudTitle.innerHTML = '';
      const cat = cats[round];
      const k = round < 2 ? 3 : 4;
      const options = sample(cat.words, k);
      const answer = pick(options);
      const say = () => S.en(answer.en);
      const instr = () => S.speak(round === 0 ? [['Dinle ve doğru resmi bul!', 'tr-TR'], [answer.en, 'en-US']] : [[answer.en, 'en-US']]);
      const { main, mascot: catM } = gameFrame({
        title: 'Dinle Bul', bg: round % 2 ? A.bg.abcClouds : A.bg.abcBeach, kind: 'cat', onSpeak: say,
      });
      const wrap = el('div', 'quiz-wrap', main);
      const leftBox = el('div', 'quiz-letter', wrap);
      const optsBox = el('div', 'quiz-opts', wrap);
      const sp = el('button', 'card abs listen-card', leftBox);
      el('div', 'emo', sp, { textContent: '🔊' });
      tap(sp, () => { sp.classList.remove('say'); void sp.offsetWidth; sp.classList.add('say'); say(); });

      let solved = false;
      const cards = options.map((o) => {
        const c = el('button', 'card abs has-word', optsBox);
        img(o.img, '', c);
        el('div', 'word-label', c, { textContent: o.en });
        tap(c, () => {
          if (solved || c.classList.contains('wrong')) return;
          c.classList.add('show-word');
          if (o === answer) {
            solved = true;
            c.classList.add('right');
            S.sfx.good();
            catM.pose('party'); catM.hop();
            sparkleAt(c);
            addStar(c);
            earned++;
            S.speak([[`Yes! ${o.en}!`, 'en-US'], [o.tr + '.', 'tr-TR']]);
            later(() => {
              round++;
              setProgress(TOTAL, round);
              if (round < TOTAL) { playRound(); relayout(); }
              else showEnd({
                title: 'Great job!', kind: 'cat', earned,
                say: () => S.speak([['Great job!', 'en-US'], ['Harika! Çok iyi dinledin!', 'tr-TR']]),
                onReplay: () => go(listenGame),
              });
            }, 3000);
          } else {
            c.classList.add('wrong');
            S.sfx.bad();
            catM.pose('think');
            S.speak([[o.en + '.', 'en-US'], ['Tekrar dinle:', 'tr-TR'], [answer.en, 'en-US']]);
          }
        });
        return c;
      });
      relayout = () => {
        const r0 = layoutGrid(leftBox, [sp], 0.85, 0, 50 * U);
        sp.firstChild.style.fontSize = (r0.h * 0.42) + 'px';
        const r = layoutGrid(optsBox, cards, 0.8, 2.5 * U, 46 * U);
        cards.forEach((c) => { c.querySelector('.word-label').style.fontSize = (r.h * 0.11) + 'px'; });
      };
      later(instr, 500);
    }
    playRound();
  }

  // ---------------- İlk Harf ----------------
  // Resmin İngilizce adı hangi harfle başlıyor? (Hangisi?'nin tersi)
  function firstLetter() {
    const TOTAL = 5;
    const letters = sample(A.letters, TOTAL);
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);

    function playRound() {
      screen.innerHTML = '';
      hudTitle.innerHTML = '';
      const L = letters[round];
      const word = pick(A.abc[L]);
      const instr = () => S.speak(round === 0
        ? [['Bu kelime hangi harfle başlıyor?', 'tr-TR'], [word.word + '!', 'en-US']]
        : [[word.word + '!', 'en-US']]);
      const { main, mascot: catM } = gameFrame({
        title: 'İlk Harf', bg: round % 2 ? A.bg.abcNight : A.bg.abcMeadow, kind: 'cat', onSpeak: instr,
      });
      const wrap = el('div', 'quiz-wrap', main);
      const picBox = el('div', 'quiz-letter', wrap);
      const optsBox = el('div', 'quiz-opts', wrap);
      const pc = el('button', 'card abs has-word show-word', picBox);
      img(word.img, '', pc);
      const lbl = el('div', 'word-label', pc, { textContent: '_' + word.word.slice(1) });
      tap(pc, () => { S.sfx.pop(); S.en(word.word); });

      const k = round < 2 ? 3 : 4;
      const options = shuffle([L, ...sample(A.letters.filter((x) => x !== L), k - 1)]);
      let solved = false;
      const cards = options.map((x) => {
        const c = el('button', 'card abs', optsBox);
        img(A.letter(x), '', c);
        tap(c, () => {
          if (solved || c.classList.contains('wrong')) return;
          if (x === L) {
            solved = true;
            c.classList.add('right');
            lbl.innerHTML = wordHTML(word.word);
            S.sfx.good();
            catM.pose('party'); catM.hop();
            sparkleAt(c);
            addStar(c);
            earned++;
            S.en(`Yes! ${LETTER_SAY[L]}! ${word.word} starts with ${LETTER_SAY[L]}.`);
            later(() => {
              round++;
              setProgress(TOTAL, round);
              if (round < TOTAL) { playRound(); relayout(); }
              else showEnd({
                title: 'Great job!', kind: 'cat', earned,
                say: () => S.speak([['Great job!', 'en-US'], ['Harika! Hepsini buldun!', 'tr-TR']]),
                onReplay: () => go(firstLetter),
              });
            }, 3400);
          } else {
            c.classList.add('wrong');
            S.sfx.bad();
            catM.pose('think');
            S.en(`${LETTER_SAY[x]}. Try again!`);
          }
        });
        return c;
      });
      relayout = () => {
        const r0 = layoutGrid(picBox, [pc], 0.85, 0, 60 * U);
        lbl.style.fontSize = (r0.h * 0.11) + 'px';
        layoutGrid(optsBox, cards, 0.85, 2.5 * U, 40 * U);
      };
      later(instr, 500);
    }
    playRound();
  }

  // ---------------- Sayılar (1-10) ----------------
  // Sayıya dokun: büyük sayı ve o kadar nesne gelir, tavşan Türkçe sayar.
  // ---------------- Sayılar: birlikte çizelim ----------------
  // Rakam yolları 60x100'lük kutuda. Her rakam bir ya da iki çizgi; çizgi yazılış yönünde.
  const DIGIT_STROKES = (() => {
    const arc = (cx, cy, rx, ry, a0, a1) => {
      const pts = []; const k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 8));
      for (let i = 0; i <= k; i++) { const a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
      return pts;
    };
    const eight = [];
    for (let i = 0; i <= 64; i++) { const t = i / 64 * 2 * Math.PI; eight.push([30 - 24 * Math.sin(2 * t), 50 - 42 * Math.cos(t)]); }
    return {
      0: [arc(30, 50, 24, 42, -90, -450)],
      1: [[[14, 26], [34, 8], [34, 92]]],
      2: [[...arc(30, 30, 22, 22, -170, 35), [8, 92], [54, 92]]],
      3: [[...arc(28, 29, 21, 20, -160, 90), ...arc(28, 71, 23, 21, -90, 160)]],
      4: [[[38, 8], [6, 64], [56, 64]], [[42, 32], [42, 92]]],
      5: [[[50, 8], [14, 8], [12, 44], ...arc(29, 64, 23, 26, -130, 150)]],
      6: [[...arc(50, 70, 40, 60, -95, -180), ...arc(30, 70, 20, 22, 180, -180)]],
      7: [[[8, 8], [54, 8], [22, 92]]],
      8: [eight],
      9: [[...arc(30, 30, 21, 22, -20, -380), [50, 92]]],
    };
  })();
  // Yolu eşit aralıklı noktalara böl (her 2 birimde bir)
  function resample(pts, d) {
    const out = [pts[0]];
    let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      let t = d - carry;
      while (t <= len) { out.push([x0 + (x1 - x0) * t / len, y0 + (y1 - y0) * t / len]); t += d; }
      carry = len - (t - d);
    }
    const last = pts[pts.length - 1], end = out[out.length - 1];
    if (Math.hypot(last[0] - end[0], last[1] - end[1]) > 0.5) out.push(last);
    return out;
  }
  const DRAW_COLORS = ['#ff7aa8', '#5bbf86', '#5aa7f0', '#ffae3d', '#a77fe0'];
  const cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);

  function numbersExplore() {
    const intro = () => S.tr('Bir sayı seç, birlikte çizelim!');
    const { main, mascot: bunny } = gameFrame({ title: 'Sayılar', bg: A.bg.beach, kind: 'bunny', onSpeak: intro });
    const drawn = new Set(JSON.parse(localStorage.getItem('dupduru.numDrawn') || '[]'));
    const wrap = el('div', 'drawx', main);
    const panel = el('div', 'panel drawx-panel', wrap);
    const cv = el('canvas', 'drawx-canvas', panel);
    const ctx = cv.getContext('2d');
    const tilesBox = el('div', 'drawx-tiles', wrap);
    const tiles = [];
    for (let n = 1; n <= 20; n++) {
      const t = el('button', 'num-tile' + (drawn.has(n) ? ' seen' : ''), tilesBox);
      img(A.number(n), '', t);
      tap(t, () => start(n));
      tiles.push(t);
    }

    // Çizim durumu
    let num = 0, strokes = [], color = DRAW_COLORS[0];
    let demo = -1;          // gösterimde kaçıncı noktada (-1: gösterim yok)
    let demoTotal = 0;
    let cur = 0, idx = 0;   // çocuğun sıradaki çizgisi ve o çizgide geldiği nokta
    let done = false, drawing = false;
    let view = { s: 1, x: 0, y: 0, w: 0, h: 0 };
    const W_DIGIT = 60, GAP = 16, STEP = 2;

    function start(n) {
      timers.forEach(clearTimeout); timers = [];
      num = n; done = false; cur = 0; idx = 0; drawing = false;
      color = DRAW_COLORS[(n - 1) % DRAW_COLORS.length];
      tiles.forEach((t, i) => t.classList.toggle('sel', i + 1 === n));
      const digits = String(n).split('');
      strokes = [];
      digits.forEach((d, i) => DIGIT_STROKES[d].forEach((st) =>
        strokes.push(resample(st.map(([x, y]) => [x + i * (W_DIGIT + GAP), y]), STEP))));
      view.w = digits.length * W_DIGIT + (digits.length - 1) * GAP;
      demoTotal = strokes.reduce((a, s) => a + s.length, 0);
      demo = 0;
      fit();
      S.sfx.pop();
      bunny.pose('point');
      S.tr(`${cap(NUM_TR[n])}! Önce ben çizeyim, izle!`);
      const t0 = performance.now() + 900;
      const speed = demoTotal / Math.min(3200, 1200 + demoTotal * 12); // nokta / ms
      const tick = (now) => {
        if (!cv.isConnected || num !== n) return;
        if (now >= t0) demo = Math.min(demoTotal, Math.floor((now - t0) * speed));
        render(now);
        if (demo < demoTotal) requestAnimationFrame(tick);
        else {
          demo = -1;
          bunny.pose('happy');
          S.tr('Şimdi sen çiz! Yeşil noktadan başla.', { queue: true });
          pulse();
        }
      };
      requestAnimationFrame(tick);
    }

    // Sıradaki noktayı yanıp sönen yeşil daire ile göster
    function pulse() {
      const n = num;
      const loop = (now) => {
        if (!cv.isConnected || num !== n || done || demo >= 0) return;
        render(now);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    function fit() {
      const r = panel.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 18; // birim: çizgi kalınlığı ve kenar boşluğu
      const s = Math.min(r.width / (view.w + 2 * pad), r.height / (100 + 2 * pad));
      view.s = s;
      view.x = (r.width - view.w * s) / 2;
      view.y = (r.height - 100 * s) / 2;
      render(performance.now());
    }

    function path(pts, upto) {
      if (upto < 1) return;
      ctx.beginPath();
      ctx.moveTo(view.x + pts[0][0] * view.s, view.y + pts[0][1] * view.s);
      for (let i = 1; i <= upto && i < pts.length; i++) ctx.lineTo(view.x + pts[i][0] * view.s, view.y + pts[i][1] * view.s);
      ctx.stroke();
    }

    function render(now) {
      const r = panel.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      if (!num) return;
      const s = view.s;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // Kılavuz: kalın açık yol ve ortasında kesikli çizgi
      ctx.strokeStyle = '#ece4f7'; ctx.lineWidth = 17 * s;
      strokes.forEach((p) => path(p, p.length - 1));
      ctx.strokeStyle = '#c3b2de'; ctx.lineWidth = 1.6 * s; ctx.setLineDash([3 * s, 4 * s]);
      strokes.forEach((p) => path(p, p.length - 1));
      ctx.setLineDash([]);
      // Tavşanın gösterimi
      if (demo >= 0) {
        let left = demo, pen = null;
        ctx.strokeStyle = '#f9c3d6'; ctx.lineWidth = 12 * s;
        for (const p of strokes) {
          const k = Math.min(p.length - 1, left);
          path(p, k);
          if (left <= p.length - 1) { pen = p[Math.max(0, k)]; break; }
          left -= p.length;
        }
        if (pen) dot(pen, 7 * s, '#ff7aa8', '#fff');
        return;
      }
      // Çocuğun çizdiği kısım
      ctx.strokeStyle = color; ctx.lineWidth = 13 * s;
      strokes.forEach((p, i) => { if (i < cur) path(p, p.length - 1); else if (i === cur) path(p, idx); });
      if (!done && strokes[cur]) {
        const p = strokes[cur];
        if (idx === 0) dot(p[0], (7 + 1.5 * Math.sin(now / 160)) * s, '#4cc06f', '#fff');
        else dot(p[idx], 6 * s, color, '#fff');
      }
    }

    function dot([x, y], rad, fill, ring) {
      ctx.beginPath();
      ctx.arc(view.x + x * view.s, view.y + y * view.s, rad, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
      ctx.lineWidth = rad * 0.35; ctx.strokeStyle = ring; ctx.stroke();
    }

    // Parmak sıradaki noktaların yakınından geçtikçe çizgi ilerler (en fazla 14 nokta ileri atlar)
    function follow(e) {
      if (done || demo >= 0 || !num) return;
      const r = cv.getBoundingClientRect();
      const ux = (e.clientX - r.left - view.x) / view.s, uy = (e.clientY - r.top - view.y) / view.s;
      const p = strokes[cur];
      const R = Math.max(16, 6 * U / view.s); // birim: çizgi kalınlığının yaklaşık iki katı
      let best = -1;
      for (let i = idx; i < Math.min(p.length, idx + 15); i++) {
        if (Math.hypot(p[i][0] - ux, p[i][1] - uy) < R) best = i;
      }
      if (best <= idx && !(idx === 0 && best === 0)) return;
      if (idx === 0 && best === 0) { drawing = true; return; }
      idx = best;
      if (idx >= p.length - 1) {
        cur++; idx = 0;
        S.sfx.pop();
        if (cur >= strokes.length) finish();
      }
      render(performance.now());
    }
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); drawing = true; follow(e); });
    cv.addEventListener('pointermove', (e) => { if (drawing) follow(e); });
    const stop = () => { drawing = false; };
    cv.addEventListener('pointerup', stop);
    cv.addEventListener('pointercancel', stop);

    function finish() {
      done = true;
      render(performance.now());
      const n = num;
      S.sfx.good();
      bunny.pose('party'); bunny.hop();
      sparkleAt(panel);
      S.tr(`Aferin! ${cap(NUM_TR[n])}!`);
      if (!drawn.has(n)) {
        drawn.add(n);
        tiles[n - 1].classList.add('seen');
        localStorage.setItem('dupduru.numDrawn', JSON.stringify([...drawn]));
        addStar(tiles[n - 1]);
        if (drawn.size === 20) later(() => { confetti(); S.sfx.win(); S.tr('Harika! Yirmi sayının hepsini çizdin!', { queue: true }); }, 1200);
      }
      // Sıradaki sayıya geç
      if (n < 20) later(() => { if (num === n && done) { bunny.pose('idle'); start(n + 1); } }, 3200);
    }

    relayout = () => {
      layoutGrid(tilesBox, tiles, 0.9, 1.2 * U, 18 * U);
      fit();
    };
    later(intro, 400);
    // İlk açılışta henüz çizilmemiş ilk sayıdan başla
    const first = [...Array(20)].map((_, i) => i + 1).find((n) => !drawn.has(n)) || 1;
    later(() => start(first), 2200);
  }

  // ---------------- Kelimeler ----------------
  // Türler (meyveler, taşıtlar...) -> o türün resimleri. Resme dokununca İngilizcesi, sonra Türkçesi.
  const heardWords = () => new Set(JSON.parse(localStorage.getItem('dupduru.wordsHeard') || '[]'));
  const doneCats = () => JSON.parse(localStorage.getItem('dupduru.wordsDone') || '[]');
  const WORD_PRIZE = 3;

  function words() {
    const { main } = gameFrame({ title: 'Kelimeler', bg: A.bg.abcMeadow });
    const heard = heardWords();
    const done = doneCats();
    const cards = A.wordCats.map((cat) => {
      const c = el('button', 'wcat', main);
      c.style.background = cat.color;
      img(cat.icon, '', c);
      el('div', 'name', c, { textContent: cat.tr });
      const n = cat.words.filter((w) => heard.has(w.en)).length;
      el('div', 'count', c, { textContent: n + '/' + cat.words.length });
      if (done.includes(cat.id)) img(A.reward('Trophy'), 'done', c);
      tap(c, () => { S.sfx.pop(); go(wordCat, cat); });
      return c;
    });
    relayout = () => {
      const { w, h } = layoutGrid(main, cards, 1.05, 2.5 * U, 40 * U);
      cards.forEach((c) => { c.style.fontSize = (w * 0.12) + 'px'; size(c.firstChild, w * 0.6, h * 0.48); });
    };
    later(() => S.tr('Hangi kelimeleri öğrenmek istersin?'), 400);
  }

  function wordCat(cat) {
    backTo = words;
    const { main, mascot: cat2 } = gameFrame({ title: cat.tr, bg: A.bg.abcMeadow, kind: 'cat',
      onSpeak: () => S.speak([[cat.tr, 'tr-TR'], [cat.en, 'en-US']]) });
    const panel = el('div', 'panel word-panel', main);
    panel.style.background = cat.color;
    const grid = el('div', 'word-grid', panel);
    const heard = heardWords();
    const cards = cat.words.map((w) => {
      const c = el('button', 'word-card' + (heard.has(w.en) ? ' heard' : ''), grid);
      img(w.img, '', c);
      el('div', 'en', c, { textContent: w.en });
      el('div', 'tr', c, { textContent: w.tr });
      tap(c, () => {
        c.classList.remove('say'); void c.offsetWidth; c.classList.add('say');
        S.sfx.pop();
        S.speak([[w.en, 'en-US'], [w.tr, 'tr-TR']]);
        cat2.pose('point'); cat2.hop();
        if (!heard.has(w.en)) {
          heard.add(w.en);
          c.classList.add('heard');
          localStorage.setItem('dupduru.wordsHeard', JSON.stringify([...heard]));
          checkDone();
        }
      });
      return c;
    });
    function checkDone() {
      const done = doneCats();
      if (done.includes(cat.id) || !cat.words.every((w) => heard.has(w.en))) return;
      done.push(cat.id);
      localStorage.setItem('dupduru.wordsDone', JSON.stringify(done));
      later(() => {
        cat2.pose('party'); cat2.hop();
        confetti(); S.sfx.win();
        for (let i = 0; i < WORD_PRIZE; i++) later(() => addStar(cat2.el), i * 250);
        S.speak([[`Harika! ${cat.tr} bölümünü bitirdin!`, 'tr-TR'], ['Great job!', 'en-US']]);
      }, 1800);
    }
    relayout = () => {
      const { w, h } = layoutGrid(grid, cards, 0.86, 1.6 * U, 36 * U);
      cards.forEach((c) => {
        c.style.fontSize = (w * 0.15) + 'px';
        size(c.firstChild, w * 0.8, h * 0.58);
        // Uzun kelimeler kartın dışına taşmasın
        const en = c.querySelector('.en'), tr = c.querySelector('.tr');
        [en, tr].forEach((t) => { t.style.transform = ''; const k = (w * 0.92) / t.scrollWidth; if (k < 1) t.style.transform = `scale(${k})`; });
      });
    };
    later(() => S.speak([[cat.tr + '!', 'tr-TR'], [cat.en + '!', 'en-US'], ['Bir resme dokun, adını söyleyeyim.', 'tr-TR']]), 400);
  }

  function album(opts) {
    opts = opts || {};
    let page = opts.page || 0;
    const { main } = gameFrame({ title: 'Albüm', bg: A.bg.abcMeadow });
    const wrap = el('div', 'album', main);
    const tabs = el('div', 'album-tabs', wrap);
    const book = el('div', 'panel album-page', wrap);
    const grid = el('div', 'album-grid', book);
    let cells = [];

    function drawTabs() {
      tabs.innerHTML = '';
      const owned = ownedStickers();
      A.albums.forEach((al, i) => {
        const t = el('button', 'album-tab' + (i === page ? ' sel' : ''), tabs);
        img(al.items[0].img, '', t);
        const n = al.items.filter((x) => owned.includes(x.id)).length;
        el('div', 'count', t, { textContent: n + '/' + al.items.length });
        if (n === al.items.length) img(A.reward('Trophy'), 'done', t);
        tap(t, () => { if (page !== i) { page = i; S.sfx.flip(); drawTabs(); drawPage(); relayout(); S.tr(al.tr); } });
      });
    }
    function drawPage() {
      grid.innerHTML = '';
      const owned = ownedStickers();
      cells = A.albums[page].items.map((st) => {
        const has = owned.includes(st.id);
        const c = el('button', 'sticker' + (has ? '' : ' locked') + (st.id === opts.fresh ? ' fresh' : ''), grid);
        img(st.img, '', c);
        if (!has) el('div', 'q', c, { textContent: '?' });
        tap(c, () => {
          if (has) {
            c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
            S.sfx.pop();
            S.speak([[st.tr, 'tr-TR'], [st.en, 'en-US']]);
          } else {
            S.tr('Bu çıkartmayı sürpriz kutusundan bulabilirsin!');
          }
        });
        return c;
      });
    }
    relayout = () => {
      layoutGrid(grid, cells, 1, 1.8 * U, 30 * U);
      cells.forEach((c) => { const q = c.querySelector('.q'); if (q) q.style.fontSize = (c.clientWidth * 0.4) + 'px'; });
    };
    drawTabs();
    drawPage();
    const owned = ownedStickers().length;
    later(() => S.tr(owned ? `Albümünde ${owned} çıkartma var!` : 'Albümün boş. Sürpriz kutusunu açınca çıkartmalar burada görünecek!'), 400);
  }

  // ---- Dolap ----
  function closet(opts) {
    opts = opts || {};
    let kind = opts.kind || 'bunny';
    const { main } = gameFrame({ title: 'Dolap', bg: A.bg.room });
    const wrap = el('div', 'closet', main);
    const left = el('div', 'closet-left', wrap);
    const who = el('div', 'closet-who', left);
    const stage = el('div', 'closet-stage', left);
    const buyBox = el('div', 'closet-buy', left);
    const grid = el('div', 'closet-grid', wrap);
    let preview = null;
    let trying = null; // denenen (henüz alınmamış) aksesuar

    ['bunny', 'cat'].forEach((k) => {
      const b = el('button', 'who-btn' + (k === kind ? ' sel' : ''), who);
      mascotImg(k, b, 'head', 'happy');
      tap(b, () => { if (kind !== k) { S.sfx.pop(); go(closet, { kind: k }); } });
    });

    function drawPreview() {
      stage.innerHTML = '';
      preview = mascotImg(kind, stage, 'closet-mascot', 'happy');
      preview.el.style.pointerEvents = 'auto';
      if (trying) preview.setAcc(trying);
      const poses = WR.poses(kind);
      tap(preview.el, () => {
        const next = poses[(poses.indexOf(preview.getPose()) + 1) % poses.length];
        preview.pose(next); preview.hop(); S.sfx.pop();
      });
    }

    const cards = [];
    function drawGrid() {
      grid.innerHTML = '';
      cards.length = 0;
      const eq = WR.equipped(kind);
      [null, ...WR.ACCESSORIES].forEach((a) => {
        const id = a ? a.id : null;
        const c = el('button', 'card abs acc-card', grid);
        if (a) img(a.src, '', c); else el('div', 'none-x', c, { textContent: '✖' });
        const tag = el('div', 'acc-tag', c);
        const owned = !a || WR.owns(id);
        if ((trying || eq) === id) c.classList.add('sel');
        if (owned) {
          if (eq === id) tag.innerHTML = '<span class="on">✔</span>';
        } else {
          tag.innerHTML = `<span>${a.price}</span><img src="${A.reward('Gold Star')}" alt="">`;
          c.classList.add('locked');
        }
        tap(c, () => pickAcc(a));
        cards.push(c);
      });
      relayout && relayout();
    }

    function drawBuy() {
      buyBox.innerHTML = '';
      if (!trying) return;
      const a = WR.byId[trying];
      const b = el('button', 'price-btn', buyBox);
      el('span', '', b, { textContent: a.price });
      img(A.reward('Gold Star'), '', b);
      el('span', 'buy-label', b, { textContent: 'Al' });
      if (stars < a.price) b.classList.add('off');
      tap(b, () => buy(a));
    }

    function pickAcc(a) {
      S.sfx.pop();
      if (!a || WR.owns(a.id)) {
        trying = null;
        WR.equip(kind, a ? a.id : null);
        preview.setAcc(a ? a.id : null);
        preview.pose(a ? 'party' : 'idle'); preview.hop();
        if (a) S.speak([[a.en + '!', 'en-US'], [`${a.tr} çok yakıştı!`, 'tr-TR']]);
      } else {
        trying = a.id;
        preview.setAcc(a.id);
        preview.pose('happy'); preview.hop();
        const enName = [a.en + '!', 'en-US'];
        if (stars >= a.price) S.speak([enName, [`${a.tr}! Almak için yıldız butonuna dokun.`, 'tr-TR']]);
        else S.speak([enName, [`${a.tr} için ${a.price - stars} yıldız daha lazım. Hadi oynayıp yıldız toplayalım!`, 'tr-TR']]);
      }
      drawGrid(); drawBuy();
    }

    function buy(a) {
      if (!spendStars(a.price, preview.el)) {
        preview.pose('think');
        S.tr(`${a.price - stars} yıldız daha lazım. Hadi oynayıp yıldız toplayalım!`);
        return;
      }
      WR.buy(a.id);
      WR.equip(kind, a.id);
      trying = null;
      S.sfx.win();
      confetti();
      preview.setAcc(a.id);
      preview.pose('party'); preview.hop();
      S.tr(`Yaşasın! ${a.tr} artık senin! Bütün oyunlarda takacağım.`);
      drawGrid(); drawBuy();
    }

    relayout = () => layoutGrid(grid, cards, 0.9, 2 * U, 30 * U);
    drawPreview();
    drawGrid();
    later(() => S.tr('Dolaba hoş geldin! Bir aksesuar seç ve dene!'), 400);
  }

  // ---------------- Başlat ----------------
  // Açılış ekranı (index.html'deki #boot): kodlar geldi = %10, kalanı görseller.
  const boot = document.getElementById('boot');
  const bootFill = document.getElementById('boot-fill');
  const setBoot = (f) => { if (bootFill) bootFill.style.width = Math.round(10 + f * 90) + '%'; };
  setBoot(0);
  go(start);
  A.preload(setBoot).then(() => {
    setBoot(1);
    if (boot) { setTimeout(() => boot.classList.add('done'), 250); setTimeout(() => boot.remove(), 800); }
    // İlk açılışta indirilen görselleri de kalıcı önbelleğe koy (sw.js ile aynı isim).
    if (window.caches && location.protocol.startsWith('http')) {
      caches.open('dupduru-img-v1').then((c) => c.addAll(A.list)).catch(() => {});
    }
  });

  // Görselleri ve kodu telefonda sakla: sonraki açılışlar anında ve internetsiz çalışır.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();

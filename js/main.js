// Dupduru — 4-6 yaş için mini oyunlar.
// Ekranlar: başlangıç, ana menü, "Kaç Tane?", "Hafıza Kartları", "Harfler (ABC)", "Hangisi? (ABC)".
(function () {
  const A = window.ASSETS;
  const S = window.AUDIO;

  const $ = (q) => document.querySelector(q);
  const stage = $('#stage');
  const screen = $('#screen');
  const overlay = $('#overlay');
  const hud = $('#hud');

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
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (w != null) e.style.width = w + 'px';
    if (h != null) e.style.height = h + 'px';
    return e;
  }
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

  let scale = 1;
  function fit() {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${scale}) translate(-50%, -50%)`;
  }
  window.addEventListener('resize', fit);
  fit();

  // Bir elemanın sahne içindeki merkezi.
  function centerOf(e) {
    const r = e.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height / 2 - s.top) / scale };
  }

  // ---------------- Yıldızlar ve HUD ----------------
  const starBox = $('#stars');
  const starText = starBox.querySelector('span');
  starBox.querySelector('img').src = A.reward('Gold Star');
  let stars = parseInt(localStorage.getItem('dupduru.stars') || '0', 10);
  starText.textContent = stars;

  function addStar(fromEl) {
    const from = fromEl ? centerOf(fromEl) : { x: 960, y: 540 };
    const to = centerOf(starBox.querySelector('img'));
    const s = img(A.reward('Gold Star'), 'float-star', stage);
    place(s, from.x - 55, from.y - 55);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      place(s, to.x - 42, to.y - 42); s.style.width = '84px';
    }));
    setTimeout(() => {
      s.remove();
      stars++;
      localStorage.setItem('dupduru.stars', stars);
      starText.textContent = stars;
      starBox.classList.remove('bump'); void starBox.offsetWidth; starBox.classList.add('bump');
    }, 850);
  }

  const homeBtn = $('#btn-home');
  img(A.button('Home'), '', homeBtn);
  tap(homeBtn, () => { S.sfx.pop(); go(home); });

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
    screen.innerHTML = '';
    overlay.innerHTML = ''; overlay.classList.remove('active');
    progress.innerHTML = '';
    hud.classList.toggle('home-hidden', screenFn === home || screenFn === start);
    hud.style.display = screenFn === start ? 'none' : '';
    screenFn(arg);
  }

  function background(src) { img(src, 'bg', screen); }
  function ribbon(text) { return el('div', 'ribbon', screen, { textContent: text }); }

  // kind: 'bunny' | 'cat'
  function mascot(kind, x, bottom, h) {
    const poses = kind === 'bunny'
      ? { idle: 'idle', happy: 'Happy', think: 'Thinking', point: 'Pointing', party: 'Celebrate', count: 'Counting' }
      : { idle: 'Idle', happy: 'Happy', think: 'Thinking', point: 'Pointing', party: 'Celebrate', count: 'Jamp', sad: 'Sad' };
    const src = (p) => (kind === 'bunny' ? A.bunny(poses[p]) : A.cat(poses[p]));
    const m = img(src('idle'), 'mascot', screen);
    if (x != null) m.style.left = x + 'px';
    if (bottom != null) m.style.bottom = bottom + 'px';
    if (h != null) m.style.height = h + 'px';
    return {
      el: m,
      pose(p) { m.src = src(p); },
      hop() { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); },
    };
  }

  function speakButton(x, y, fn) {
    const b = place(el('button', 'speak-btn', screen, { textContent: '🔈' }), x, y);
    tap(b, () => { b.classList.remove('pulse'); fn(); });
    return b;
  }

  function sparkleAt(e) {
    const c = centerOf(e);
    const s = img(A.effect('Sparkles'), 'sparkle-img', screen);
    place(s, c.x - 200, c.y - 120, 400);
    setTimeout(() => s.remove(), 950);
  }

  function confetti() {
    const colors = ['#ff8fb1', '#ffcf4a', '#7fd3a0', '#82c4ff', '#b99be2', '#ffa86b'];
    for (let i = 0; i < 70; i++) {
      const c = el('div', 'confetti', overlay);
      c.style.left = rand(1920) + 'px';
      c.style.background = pick(colors);
      c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
      c.style.animationDelay = (Math.random() * 0.6) + 's';
      c.style.transform = `rotate(${rand(360)}deg)`;
    }
  }

  // Tur sonu ekranı
  function showEnd({ title, say, earned, kind, onReplay, onNext }) {
    overlay.classList.add('active');
    S.sfx.win();
    if (say) later(say, 400);
    const wrap = el('div', 'end-wrap', overlay);
    const box = el('div', 'end-box', wrap);
    img(A.effect('Shine'), 'shine', box);
    el('h1', '', box, { textContent: title });
    img(A.reward('Trophy'), 'trophy', box);
    const e = el('div', 'earned', box);
    el('span', '', e, { textContent: '+' + earned });
    img(A.reward('Gold Star'), '', e);
    img(kind === 'bunny' ? A.bunny('Celebrate') : A.cat('Celebrate'), 'end-mascot', box);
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
    const t = el('div', 'start-title', screen);
    const colors = ['#ff8fb1', '#ffb547', '#7fd3a0', '#82c4ff', '#b99be2', '#ff8fb1', '#7fd3a0'];
    'Dupduru'.split('').forEach((ch, i) => {
      const s = el('span', '', t, { textContent: ch });
      s.style.color = colors[i % colors.length];
      s.style.animationDelay = (i * 0.15) + 's';
    });
    mascot('bunny', 180, 40, 480);
    const cat = mascot('cat', null, 40, 480);
    cat.el.style.left = 'auto'; cat.el.style.right = '160px';
    const play = el('button', 'round-btn start-play', screen);
    img(A.button('Play'), '', play);
    tap(play, () => {
      S.unlock();
      S.sfx.pop();
      if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      go(home);
      S.tr('Merhaba! Hadi oynayalım!');
    });
  }

  // ---------------- Ana menü ----------------
  function home() {
    background(A.bg.meadow);
    const t = el('div', 'home-title', screen);
    const colors = ['#ff8fb1', '#ffb547', '#7fd3a0', '#82c4ff', '#b99be2', '#ff8fb1', '#7fd3a0'];
    'Dupduru'.split('').forEach((ch, i) => {
      const s = el('span', '', t, { textContent: ch });
      s.style.color = colors[i];
      s.style.animationDelay = (i * 0.15) + 's';
    });

    function zone(x, titleText) {
      const z = place(el('div', 'zone', screen), x, 230, 860, 620);
      el('h2', '', z, { textContent: titleText });
      return z;
    }
    function gameBtn(z, x, label, say, drawIcon, target) {
      const b = place(el('button', 'game-btn', z), x, 130, 330, 440);
      const icon = el('div', 'icon', b);
      drawIcon(icon);
      el('div', 'label', b, { innerHTML: label });
      tap(b, () => { S.sfx.pop(); go(target); });
    }
    const ic = (parent, src, x, y, h) => { const i = img(src, '', parent); place(i, x, y); i.style.height = h + 'px'; return i; };

    const z1 = zone(70, 'Sayılar');
    gameBtn(z1, 70, 'Kaç Tane?', null, (d) => {
      ic(d, A.groups.fruits[9].img, 20, 20, 110);
      ic(d, A.groups.fruits[9].img, 100, 120, 110);
      ic(d, A.groups.fruits[9].img, 20, 130, 110);
      ic(d, A.number(3), 190, 30, 190);
    }, countGame);
    gameBtn(z1, 460, 'Hafıza<br>Kartları', null, (d) => {
      const back = place(el('div', 'mem-back mem-face', d), 30, 30, 130, 170);
      back.style.position = 'absolute'; back.style.transform = 'rotate(-8deg)';
      const front = place(el('div', 'mem-front mem-face', d), 160, 40, 130, 170);
      front.style.position = 'absolute'; front.style.transform = 'rotate(8deg)';
      img(A.groups.toys[2].img, '', front);
    }, memoryGame);

    const z2 = zone(990, 'İngilizce ABC');
    gameBtn(z2, 70, 'Harfler', null, (d) => {
      ic(d, A.letter('A'), 15, 40, 150);
      ic(d, A.letter('B'), 110, 70, 150);
      ic(d, A.letter('C'), 200, 40, 150);
    }, abcExplore);
    gameBtn(z2, 460, 'Hangisi?', null, (d) => {
      ic(d, A.letter('A'), 30, 30, 170);
      ic(d, A.abc.A[0].img, 160, 70, 160);
    }, abcQuiz);

    const bunny = mascot('bunny', 440, -10, 250);
    const cat = mascot('cat', 1380, -20, 270);
    later(() => { bunny.hop(); }, 600);
    later(() => { cat.hop(); }, 1000);
  }

  // ---------------- Kaç Tane? ----------------
  const NUM_TR = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];

  function countGame() {
    const TOTAL = 5;
    const bgs = [A.bg.meadow, A.bg.night, A.bg.beach, A.bg.room, A.bg.meadow];
    const ranges = [[1, 4], [2, 5], [3, 6], [4, 8], [5, 10]];
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);
    const groupNames = Object.keys(A.groups);
    let lastItem = null;

    function playRound() {
      screen.innerHTML = '';
      background(bgs[round]);
      ribbon('Kaç Tane?');
      const bunny = mascot('bunny', 40, 30, 440);
      const tray = place(el('div', 'panel dashed', screen), 420, 190, 1100, 520);

      let item;
      do { item = pick(A.groups[pick(groupNames)]); } while (item === lastItem);
      lastItem = item;
      const [lo, hi] = ranges[round];
      const n = lo + rand(hi - lo + 1);

      // Nesneleri tepsiye diz
      const size = n > 8 ? 150 : 170;
      const gap = n > 8 ? 40 : 50;
      const rows = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
      const objs = [];
      let counted = 0;
      let busy = false;
      rows.forEach((cnt, r) => {
        const rowW = cnt * size + (cnt - 1) * gap;
        const x0 = 420 + (1100 - rowW) / 2;
        const y = rows.length === 1 ? 190 + (520 - size) / 2 : 190 + 70 + r * (size + 60);
        for (let i = 0; i < cnt; i++) {
          const o = place(el('div', 'count-obj', screen), x0 + i * (size + gap), y, size, size);
          img(item.img, '', o);
          const badge = el('div', 'badge', o);
          o.style.transform = `rotate(${rand(16) - 8}deg)`;
          objs.push({ el: o, badge, counted: false });
        }
      });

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
      objs.forEach((o) => tap(o.el, () => { if (!busy) countOne(o); }));

      // Yanlış cevaptan sonra tavşan birlikte sayar
      function countTogether(done) {
        busy = true;
        objs.forEach((o) => { o.counted = false; o.el.classList.remove('counted'); });
        counted = 0;
        bunny.pose('point');
        objs.forEach((o, i) => later(() => countOne(o), 700 + i * 850));
        later(() => { busy = false; bunny.pose('idle'); done && done(); }, 700 + objs.length * 850 + 300);
      }

      // Cevap seçenekleri
      const opts = new Set([n]);
      while (opts.size < 3) {
        const d = n + (rand(2) ? 1 : -1) * (1 + rand(2));
        if (d >= 1 && d <= 10) opts.add(d);
      }
      const choices = [...opts].sort((a, b) => a - b);
      let solved = false;
      choices.forEach((v, i) => {
        const c = place(el('button', 'card', screen), 570 + i * 280, 770, 220, 240);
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
            S.tr(`Evet! ${NUM_TR[n]} tane ${item.tr}. Aferin!`);
            later(() => {
              round++;
              setProgress(TOTAL, round);
              if (round < TOTAL) playRound();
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
            later(() => countTogether(), 1500);
          }
        });
      });

      const instr = () => S.tr(`Kaç tane ${item.tr} var?` + (round === 0 ? ' Dokunarak say!' : ''));
      speakButton(1600, 400, instr);
      later(instr, 500);
    }
    playRound();
  }

  // ---------------- Hafıza Kartları ----------------
  const MEM_LEVELS = [
    { pairs: 3, cols: 3 },
    { pairs: 4, cols: 4 },
    { pairs: 6, cols: 4 },
  ];

  function memoryGame(level) {
    level = level || 0;
    const L = MEM_LEVELS[level];
    setProgress(MEM_LEVELS.length, level);
    background(level === 1 ? A.bg.room : A.bg.night);
    ribbon('Hafıza Kartları');
    const bunny = mascot('bunny', 40, 30, 420);

    const rows = Math.ceil((L.pairs * 2) / L.cols);
    const areaX = 440, areaY = 200, areaW = 1420, areaH = 840, gap = 34;
    const h = Math.min((areaH - (rows - 1) * gap) / rows, ((areaW - (L.cols - 1) * gap) / L.cols) / 0.82);
    const w = h * 0.82;
    const gridW = L.cols * w + (L.cols - 1) * gap;
    const gridH = rows * h + (rows - 1) * gap;
    const x0 = areaX + (areaW - gridW) / 2;
    const y0 = areaY + (areaH - gridH) / 2;

    const items = sample(A.allObjects, L.pairs);
    const deck = shuffle([...items, ...items]);
    let open = [];
    let lock = true;
    let matches = 0;

    const cards = deck.map((item, i) => {
      const c = place(el('div', 'mem-card open', screen), x0 + (i % L.cols) * (w + gap), y0 + Math.floor(i / L.cols) * (h + gap), w, h);
      const inner = el('div', 'mem-inner', c);
      el('div', 'mem-face mem-back', inner);
      const front = el('div', 'mem-face mem-front', inner);
      img(item.img, '', front);
      const card = { el: c, item, done: false };
      tap(c, () => flip(card));
      return card;
    });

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
      open.push(card);
      if (open.length < 2) return;
      lock = true;
      const [a, b] = open;
      later(() => {
        if (a.item === b.item) {
          a.done = b.done = true;
          a.el.classList.add('matched'); b.el.classList.add('matched');
          S.sfx.good();
          S.tr(a.item.tr);
          sparkleAt(b.el);
          addStar(b.el);
          bunny.pose('happy'); bunny.hop();
          matches++;
          open = [];
          lock = false;
          if (matches === L.pairs) {
            lock = true;
            later(() => {
              setProgress(MEM_LEVELS.length, level + 1);
              showEnd({
                title: 'Süper!', kind: 'bunny', earned: L.pairs,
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
    background(A.bg.abcMeadow);
    ribbon('ABC');
    const cat = mascot('cat', 0, 20, 380);
    const seen = new Set(JSON.parse(localStorage.getItem('dupduru.abcSeen') || '[]'));

    const panel = place(el('div', 'panel', screen), 330, 190, 700, 850);
    const bigBox = place(el('div', '', screen), 330, 215, 700, 360);
    Object.assign(bigBox.style, { position: 'absolute', display: 'flex', justifyContent: 'center', alignItems: 'center' });
    const big = img(A.letter('A'), 'abc-big', bigBox);
    Object.assign(big.style, { position: 'static', height: '330px', pointerEvents: 'auto', cursor: 'pointer' });
    const pics = [0, 1].map((i) => {
      const p = place(el('button', 'abc-pic', screen), 365 + i * 330, 600, 300, 360);
      const im = img('', '', p);
      const word = el('div', 'word', p);
      return { p, im, word, w: null };
    });
    pics.forEach((pc) => tap(pc.p, () => {
      if (!pc.w) return;
      pc.p.classList.remove('pop'); void pc.p.offsetWidth; pc.p.classList.add('pop');
      S.sfx.pop();
      S.en(pc.w.word);
    }));

    let current = null;
    const tiles = {};
    A.letters.forEach((L, i) => {
      const t = place(el('button', 'abc-tile', screen), 1100 + (i % 7) * 112, 220 + Math.floor(i / 7) * 124, 98, 104);
      img(A.letter(L), '', t);
      if (seen.has(L)) img(A.reward('Gold Star'), 'seen', t);
      tiles[L] = t;
      tap(t, () => select(L));
    });

    const prev = place(el('button', 'round-btn', screen), 1260, 790, 160, 160);
    img(A.button('Back'), '', prev);
    const next = place(el('button', 'round-btn', screen), 1560, 790, 160, 160);
    img(A.button('Next'), '', next);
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
    // İlk görülmemiş harften başla
    select(A.letters.find((L) => !seen.has(L)) || 'A');
  }

  function abcQuiz() {
    const TOTAL = 5;
    const letters = sample(A.letters, TOTAL);
    let round = 0;
    let earned = 0;
    setProgress(TOTAL, 0);

    function playRound() {
      screen.innerHTML = '';
      background(round % 2 ? A.bg.abcClouds : A.bg.abcNight);
      ribbon('Hangisi?');
      const cat = mascot('cat', 0, 20, 400);
      const L = letters[round];
      const name = LETTER_SAY[L];

      const lc = place(el('button', 'card', screen), 400, 300, 340, 400);
      img(A.letter(L), '', lc);

      const k = round < 2 ? 3 : 4;
      const answer = pick(A.abc[L]);
      const others = sample(A.letters.filter((x) => x !== L), k - 1).map((x) => pick(A.abc[x]));
      const options = shuffle([answer, ...others]);
      const areaX = 820, areaW = 1060;
      const cw = Math.min(300, (areaW - (k - 1) * 30) / k);
      const chh = cw * 1.25;
      const x0 = areaX + (areaW - (k * cw + (k - 1) * 30)) / 2;
      let solved = false;

      options.forEach((o, i) => {
        const c = place(el('button', 'card has-word', screen), x0 + i * (cw + 30), 500 - chh / 2, cw, chh);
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
              if (round < TOTAL) playRound();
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
      });

      const instr = () => {
        const parts = [];
        if (round === 0) parts.push(['Hangi resim bu harfle başlıyor?', 'tr-TR']);
        parts.push([`Which one starts with ${name}?`, 'en-US']);
        S.speak(parts);
      };
      tap(lc, () => { S.sfx.pop(); S.en(name); });
      speakButton(515, 740, instr);
      later(instr, 500);
    }
    playRound();
  }

  // ---------------- Başlat ----------------
  A.preload();
  go(start);
})();

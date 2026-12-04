// Maskotlar ve aksesuarları.
// Maskot pozları img/mascots/ altında 640x540'lık ortak bir tuvale hizalı (tools/optimize.py).
// Her poz için gözlerin ortası (x, y), başın eğimi (r, derece) ve iki göz arası mesafe (s)
// ölçüldü; aksesuarlar bu noktaya göre, başla birlikte dönerek yerleşir.
(function () {
  const CORE_X = 140, CORE_W = 360, CANVAS_W = 640, CANVAS_H = 540;

  const ANCHORS = {
    bunny: {
      idle: { x: 340, y: 295, r: -5, s: 106 },
      happy: { x: 303, y: 290, r: 5, s: 101 },
      count: { x: 349, y: 297, r: -7, s: 106 },
      think: { x: 285, y: 285, r: 13, s: 95 },
      point: { x: 308, y: 288, r: 14, s: 95 },
      party: { x: 311, y: 275, r: 15, s: 95 },
    },
    cat: {
      idle: { x: 283, y: 220, r: -2, s: 118 },
      happy: { x: 300, y: 237, r: 0, s: 119 },
      count: { x: 369, y: 213, r: 17, s: 120 },
      sad: { x: 337, y: 301, r: -4, s: 121 },
      think: { x: 282, y: 248, r: 11, s: 117 },
      point: { x: 329, y: 224, r: -13, s: 119 },
      party: { x: 305, y: 211, r: -12, s: 120 },
    },
  };

  // Yerleşim: gözlerin ortasından, başın eksenine göre (dx sağa, dy aşağı) ve
  // genişlik (w) — hepsi göz arası mesafe cinsinden. Maskota göre ayrı ayar.
  const ACCESSORIES = [
    { id: 'crown', en: 'crown', tr: 'Taç', price: 10, src: 'img/acc/crown.svg', ratio: 140 / 200,
      bunny: { dx: 0, dy: -1.5, w: 1.15 }, cat: { dx: 0, dy: -1.4, w: 1.15 } },
    { id: 'bow', en: 'bow', tr: 'Fiyonk', price: 10, src: 'img/acc/bow.svg', ratio: 124 / 200,
      bunny: { dx: 0.62, dy: -1.3, w: 0.85 }, cat: { dx: 0.95, dy: -1.25, w: 0.8 } },
    { id: 'glasses', en: 'heart glasses', tr: 'Kalp Gözlük', price: 15, src: 'img/acc/heart-glasses.svg', ratio: 100 / 240,
      bunny: { dx: 0, dy: 0.02, w: 2.0 }, cat: { dx: 0, dy: 0.04, w: 1.95 } },
    { id: 'party', en: 'party hat', tr: 'Parti Şapkası', price: 15, src: 'img/acc/party-hat.svg', ratio: 190 / 140,
      bunny: { dx: 0, dy: -1.72, w: 0.8 }, cat: { dx: 0, dy: -1.5, w: 0.8 } },
    { id: 'cap', en: 'cap', tr: 'Kasket', price: 20, src: 'img/acc/cap.svg', ratio: 150 / 220,
      bunny: { dx: 0, dy: -1.25, w: 2.45 }, cat: { dx: 0, dy: -1.08, w: 2.6 } },
    { id: 'hat', en: 'purple hat', tr: 'Mor Şapka', price: 25, src: 'img/alphabet-kit/object/png/hat.webp', ratio: 512 / 777,
      bunny: { dx: 0, dy: -1.28, w: 2.35 }, cat: { dx: 0, dy: -1.12, w: 2.7 } },
  ];
  const byId = {};
  ACCESSORIES.forEach((a) => { byId[a.id] = a; });

  const poseSrc = (kind, pose) => `img/mascots/${kind}-${pose}.webp`;

  // Aksesuarın çekirdek kutu içindeki yeri (yüzde olarak).
  function accPlacement(kind, pose, accId) {
    const a = byId[accId];
    const an = ANCHORS[kind][pose] || ANCHORS[kind].idle;
    const p = a[kind];
    const rad = an.r * Math.PI / 180;
    const ox = p.dx * an.s, oy = p.dy * an.s;
    const cx = an.x + ox * Math.cos(rad) - oy * Math.sin(rad);
    const cy = an.y + ox * Math.sin(rad) + oy * Math.cos(rad);
    const w = p.w * an.s;
    return {
      left: ((cx - CORE_X) / CORE_W) * 100,
      top: (cy / CANVAS_H) * 100,
      width: (w / CORE_W) * 100,
      rot: an.r,
    };
  }

  // Maskot elemanı: kutu + gövde + (varsa) aksesuar. pose(p) ile poz değişir, aksesuar takip eder.
  function create(kind, opts) {
    opts = opts || {};
    const box = document.createElement('div');
    box.className = 'mascot ' + (opts.cls || '');
    const body = document.createElement('img');
    body.className = 'm-body';
    body.alt = '';
    body.draggable = false;
    box.appendChild(body);
    const acc = document.createElement('img');
    acc.className = 'm-acc';
    acc.alt = '';
    acc.draggable = false;
    box.appendChild(acc);
    let pose = opts.pose || 'idle';
    let accId = opts.acc !== undefined ? opts.acc : (window.WARDROBE.equipped(kind));

    function draw() {
      body.src = poseSrc(kind, pose);
      if (accId && byId[accId]) {
        const pl = accPlacement(kind, pose, accId);
        acc.src = byId[accId].src;
        acc.style.display = '';
        acc.style.left = pl.left + '%';
        acc.style.top = pl.top + '%';
        acc.style.width = pl.width + '%';
        acc.style.transform = `translate(-50%, -50%) rotate(${pl.rot}deg)`;
      } else {
        acc.style.display = 'none';
      }
    }
    draw();
    return {
      el: box,
      kind,
      pose(p) { if (ANCHORS[kind][p]) { pose = p; draw(); } },
      getPose() { return pose; },
      setAcc(id) { accId = id; draw(); },
      hop() { box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop'); },
    };
  }

  // Kayıtlı durum
  const KEY = 'dupduru.wardrobe';
  let state = JSON.parse(localStorage.getItem(KEY) || '{}');
  state.owned = state.owned || [];
  state.equipped = state.equipped || { bunny: null, cat: null };
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));

  window.WARDROBE = {
    ACCESSORIES, ANCHORS, byId, poseSrc, create,
    poses: (kind) => Object.keys(ANCHORS[kind]),
    owns: (id) => state.owned.includes(id),
    buy(id) { if (!state.owned.includes(id)) { state.owned.push(id); save(); } },
    equipped: (kind) => state.equipped[kind],
    equip(kind, id) { state.equipped[kind] = id; save(); },
  };
})();

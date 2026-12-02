// Ses: tarayıcının konuşma motoru (Türkçe yönergeler, İngilizce kelimeler)
// ve WebAudio ile üretilen küçük efekt sesleri. Dışarıdan ses dosyası gerekmez.
(function () {
  const synth = window.speechSynthesis;
  let voices = [];
  let muted = localStorage.getItem('dupduru.muted') === '1';

  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) {
    loadVoices();
    synth.addEventListener && synth.addEventListener('voiceschanged', loadVoices);
  }

  function pickVoice(lang) {
    const base = lang.slice(0, 2);
    const exact = voices.filter((v) => v.lang.replace('_', '-') === lang);
    const loose = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
    const pool = exact.length ? exact : loose;
    // Varsa daha doğal sesleri tercih et.
    return pool.find((v) => /natural|enhanced|premium|google/i.test(v.name)) || pool[0] || null;
  }

  // parts: [[metin, dil], ...]  — sırayla konuşur. Önceki konuşmayı keser.
  function speak(parts, opts) {
    if (!synth || muted) return;
    if (!opts || !opts.queue) synth.cancel();
    parts.forEach(([text, lang]) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = lang.startsWith('en') ? 0.85 : 0.95;
      u.pitch = 1.1;
      synth.speak(u);
    });
  }
  const tr = (text, opts) => speak([[text, 'tr-TR']], opts);
  const en = (text, opts) => speak([[text, 'en-US']], opts);

  // ---- Efekt sesleri ----
  let ctx = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol) {
    const c = ac();
    if (!c || muted) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime + start);
    g.gain.setValueAtTime(0.0001, c.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol || 0.25, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.05);
  }
  const sfx = {
    pop() { tone(660, 0, 0.12, 'sine', 0.3); tone(990, 0.05, 0.1, 'sine', 0.2); },
    flip() { tone(500, 0, 0.08, 'triangle', 0.2); },
    good() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.25)); },
    bad() { tone(300, 0, 0.18, 'sine', 0.25); tone(240, 0.15, 0.25, 'sine', 0.25); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.25)); },
  };

  function setMuted(m) {
    muted = m;
    localStorage.setItem('dupduru.muted', m ? '1' : '0');
    if (m && synth) synth.cancel();
  }

  // iOS/Safari: ses ancak bir dokunuştan sonra açılabiliyor.
  function unlock() { ac(); if (synth && !muted) { const u = new SpeechSynthesisUtterance(''); synth.speak(u); } }

  window.AUDIO = { speak, tr, en, sfx, unlock, isMuted: () => muted, setMuted, stop: () => synth && synth.cancel() };
})();

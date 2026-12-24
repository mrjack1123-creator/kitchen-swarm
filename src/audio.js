// Ses: bütün efektler ve müzik WebAudio ile cihazda üretilir, ses dosyası yoktur.
// iPhone'un sessiz anahtarına uyar (WebAudio varsayılan olarak sessiz moda saygı gösterir).
ISTILA.audio = (() => {
  let ac = null, mG, sG, noise, nextT = 0, beat = 0, boss = false, playing = false, dead = false, probe = 0; const last = {};
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* eski sürümlerde yok */ }
  const vol = () => { if (!ac) return; const a = ISTILA.save.s.ayar; mG.gain.setTargetAtTime((a.muzik / 100) ** 2 * .5, ac.currentTime, .05); sG.gain.setTargetAtTime((a.efekt / 100) ** 2 * .9, ac.currentTime, .02); };
  function build() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); const k = ac.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; k.connect(ac.destination);
    mG = ac.createGain(); sG = ac.createGain(); mG.gain.value = sG.gain.value = 0; mG.connect(k); sG.connect(k); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const n in last) delete last[n]; nextT = 0; vol();
  }
  // Uygulamaya dönünce ya da telefon görüşmesinden sonra ses motoru uyanmayabilir ("interrupted").
  // Saati ilerlemiyorsa ölü sayılır ve bir sonraki dokunuşta baştan kurulur.
  function check() { clearTimeout(probe); if (!ac) return; const c = ac, t = c.currentTime; probe = setTimeout(() => { if (c === ac && !document.hidden) dead = c.state !== 'running' || c.currentTime === t; }, 700); }
  function unlock() { // Tarayıcılar sesi ancak bir dokunuştan sonra açar
    if (document.hidden) return; if (ac && dead) { ac.close().catch(() => {}); ac = null; } dead = false; if (!ac) build(); if (!ac) return;
    if (ac.state !== 'running') ac.resume().catch(() => {}); check();
  }
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(e, unlock, true);
  function tone(f0, f1, d, v, type = 'sine', at = 0, out = sG) { const t = Math.max(ac.currentTime, at || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); }
  function hiss(f0, f1, d, v, q = 1, type = 'bandpass', at = 0, out = sG) { const t = Math.max(ac.currentTime, at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .8); s.stop(t + d + .02); }
  // [en kısa aralık, çalma fonksiyonu]
  const FX = {
    vurus: [.05, () => { hiss(1400 + Math.random() * 500, 500, .06, .13); tone(190, 90, .05, .1, 'triangle'); }],
    olum: [.045, () => { hiss(2600 + Math.random() * 900, 900, .07, .16, 2.5); tone(320 + Math.random() * 90, 80, .08, .11, 'triangle'); }],
    topla: [.04, () => { const n = [659, 784, 880, 988, 1175][Math.floor(Math.random() * 5)]; tone(n, n * 1.02, .09, .055, 'sine'); }],
    altin: [.05, () => { tone(1320, 1320, .08, .09, 'square'); tone(1760, 1760, .18, .08, 'square', ac.currentTime + .06); }],
    sut: [.1, () => [523, 659, 784].forEach((f, i) => tone(f, f, .16, .12, 'sine', ac.currentTime + i * .06))],
    cekim: [.1, () => { tone(200, 1200, .4, .16, 'sawtooth'); hiss(500, 4000, .4, .1); }],
    kutu: [.1, () => [392, 523, 659, 1047].forEach((f, i) => tone(f, f, .22, .14, 'triangle', ac.currentTime + i * .08))],
    seviye: [.2, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .26, .15, 'triangle', ac.currentTime + i * .07))],
    at: [.08, () => hiss(700, 1800, .1, .1, 1.4)], fis: [.1, (a, b) => hiss(5200, 4200, Math.min(3, b || 1), .055, .7, 'highpass')],
    jel: [.1, () => { tone(260, 90, .22, .14); tone(180, 320, .12, .08, 'sine', ac.currentTime + .1); }], kur: [.1, () => { tone(900, 700, .03, .07, 'square'); tone(500, 420, .04, .08, 'square', ac.currentTime + .07); }],
    kapan: [.05, () => { hiss(3400, 700, .09, .32, 1); tone(150, 55, .14, .3, 'triangle'); }], sek: [.06, () => tone(420, 210, .07, .08, 'triangle')], ruzgar: [.2, () => { hiss(300, 1500, .25, .28, .9); hiss(1500, 250, .35, .16, .9, 'bandpass', ac.currentTime + .2); }],
    yara: [.15, () => { tone(260, 110, .16, .22, 'sawtooth'); hiss(900, 300, .1, .16); }], kalkis: [.3, () => { tone(180, 900, .6, .2, 'triangle'); hiss(300, 3000, .6, .12); }],
    elit: [.3, () => { tone(140, 100, .4, .22, 'sawtooth'); }], patron: [.3, () => { for (let i = 0; i < 3; i++) { tone(98, 82, .42, .24, 'sawtooth', ac.currentTime + i * .34); tone(147, 123, .42, .12, 'square', ac.currentTime + i * .34); } }], uyari: [.2, () => { tone(620, 620, .1, .12, 'square'); tone(620, 620, .1, .12, 'square', ac.currentTime + .18); }], hucum: [.2, () => { hiss(200, 1300, .5, .3); tone(90, 60, .5, .25, 'sawtooth'); }], tukur: [.1, () => { tone(500, 160, .2, .14, 'square'); }], cagri: [.2, () => { for (let i = 0; i < 5; i++) hiss(3000 + i * 300, 2500, .04, .12, 4, 'bandpass', ac.currentTime + i * .05); }],
    dalga: [.2, () => { tone(392, 392, .16, .13, 'triangle'); tone(587, 587, .3, .13, 'triangle', ac.currentTime + .13); }],
    zafer: [.5, () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, .34, .17, 'triangle', ac.currentTime + i * .12))], yenilgi: [.5, () => [392, 349, 311, 233].forEach((f, i) => tone(f, f * .98, .42, .17, 'triangle', ac.currentTime + i * .2))],
    tava: [.1, () => { tone(520, 480, .22, .16, 'square'); tone(790, 770, .3, .08, 'triangle'); hiss(500, 1400, .12, .2); }], simsek: [.1, () => { hiss(6000, 900, .14, .2, 1.2); tone(1400, 180, .12, .1, 'sawtooth'); }],
    patla: [.035, () => { tone(700 + Math.random() * 500, 240, .05, .1, 'square'); hiss(3000, 1500, .03, .1); }], tuz: [.1, () => hiss(7000, 5000, .12, .12, .8, 'highpass')], sis: [.2, () => { hiss(4000, 600, 1, .3, .6); tone(140, 50, .4, .24, 'triangle'); }],
    kalkan: [.1, () => { tone(900, 1300, .09, .13, 'square'); hiss(2500, 4000, .06, .1); }], sav: [.1, () => hiss(900, 2600, .12, .14, 1.2)], atis: [.12, () => tone(880, 420, .1, .05, 'square')], donus: [.1, () => tone(300, 1000, .16, .07, 'square')], ag: [.2, () => tone(300, 120, .22, .14, 'triangle')],
    tik: [.03, () => tone(760, 520, .05, .1, 'triangle')], al: [.05, () => { tone(660, 660, .08, .12, 'triangle'); tone(990, 990, .16, .12, 'triangle', ac.currentTime + .07); }]
  };
  function play(n, x) { if (!ac || ac.state !== 'running' || !FX[n] || !ISTILA.save.s.ayar.efekt) return; const t = ac.currentTime; if (t - (last[n] || -9) < FX[n][0]) return; last[n] = t; FX[n][1](t, x); }
  const BUZZ = { yara: 25, seviye: 20, patron: [60, 60, 60], zafer: [30, 40, 80], yenilgi: 120, kapan: 8, al: 10 };
  // iPhone uygulamasında titreşimi yerel katman üretir (ios/); tarayıcıda navigator.vibrate kullanılır
  const app = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.titresim, canBuzz = !!app || (typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches);
  function buzz(n) { if (canBuzz && BUZZ[n] && ISTILA.save.s.ayar.titresim) { if (app) app.postMessage(n === 'yara' || n === 'patron' || n === 'yenilgi' ? 'sert' : 'hafif'); else if (navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(BUZZ[n]); } }

  // Müzik: 16 adımlık dört ölçü, patron gelince davul ve bas sertleşir
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12), BAR = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]], RIFF = [0, -1, 2, -1, 3, -1, 2, 1, -1, 2, -1, 3, 1, -1, 2, -1];
  function music() {
    if (!ac || ac.state !== 'running' || !playing || !ISTILA.save.s.ayar.muzik) { nextT = 0; return; }
    const st = 60 / (boss ? 138 : 112) / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .22) {
      const s = beat % 16, b = BAR[(beat >> 4) % 4], hi = ((beat >> 6) % 2) * 12, t = nextT;
      if (RIFF[s] >= 0) tone(N(b[RIFF[s]] + 12 + hi), N(b[RIFF[s]] + 12 + hi), .16, .055, 'square', t, mG);
      if (s % (boss ? 2 : 4) === 0 || s === 11) tone(N(b[0]), N(b[0]) * .99, .22, boss ? .3 : .24, boss ? 'sawtooth' : 'triangle', t, mG);
      if (s % 8 === 0 || (boss && s % 4 === 0)) tone(120, 45, .13, .42, 'sine', t, mG); if (s % 4 === 2) hiss(8000, 7000, .035, .09, .8, 'highpass', t, mG); if (s % 8 === 4) hiss(1900, 1200, .09, .17, .8, 'bandpass', t, mG);
      nextT += st; beat++;
    }
  }
  return { unlock, play, buzz, canBuzz, vol, music, events(E) { for (let i = 0; i < E.length; i += 5) { play(E[i], E[i + 3]); buzz(E[i]); } }, song(on, b) { playing = on; boss = !!b; }, sleep() { clearTimeout(probe); if (ac && ac.state !== 'closed') ac.suspend().catch(() => {}); }, wake() { if (!ac) return; if (ac.state !== 'running') ac.resume().catch(() => {}); check(); }, state: () => (ac ? ac.state : 'yok') };
})();

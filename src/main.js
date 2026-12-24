// Döngü, girdi ve oyun durumu
{
  const { Run, view, ui, audio, save, data, art } = ISTILA, cv = view.cv, stick = document.getElementById('cubuk'), knob = stick.firstElementChild;
  let mode = 'menu', run = null, scene = null, cur = 0, last = 0, slowT = 0, slowN = 0;
  const keys = new Set(); let touch = null, ix = 0, iy = 0;

  /* ---- Girdi: ekrandaki yön, dünya eksenlerine çevrilir ---- */
  const R = 52;
  function moveStick(x, y) { let dx = x - touch.x, dy = y - touch.y; const l = Math.hypot(dx, dy); if (l > R) { if (save.s.ayar.cubuk === 'serbest') { touch.x += dx / l * (l - R); touch.y += dy / l * (l - R); } dx *= R / l; dy *= R / l; } place(); knob.style.transform = `translate(${dx}px, ${dy}px)`; const m = Math.min(1, l / R), k = m < .14 ? 0 : 1 / R; ix = dx * k; iy = dy * k; }
  const place = () => { stick.style.transform = `translate(${touch ? touch.x : home()[0]}px, ${touch ? touch.y : home()[1]}px)`; };
  const home = () => [save.s.ayar.el === 'sol' ? 86 : cv.clientWidth - 86, cv.clientHeight - 104];
  function rest() { touch = null; ix = iy = 0; knob.style.transform = ''; const fix = save.s.ayar.cubuk === 'sabit'; stick.hidden = !fix; if (fix) place(); }
  cv.addEventListener('pointerdown', (e) => { audio.unlock(); if (mode !== 'oyun' || touch) return; e.preventDefault(); const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (save.s.ayar.cubuk === 'sabit') { const h = home(); if (Math.hypot(x - h[0], y - h[1]) > 95) return; touch = { id: e.pointerId, x: h[0], y: h[1] }; } else touch = { id: e.pointerId, x, y }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yakalanamazsa da çalışır */ } stick.hidden = false; moveStick(x, y); });
  cv.addEventListener('pointermove', (e) => { if (!touch || e.pointerId !== touch.id) return; const r = cv.getBoundingClientRect(); moveStick(e.clientX - r.left, e.clientY - r.top); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, (e) => { if (touch && e.pointerId === touch.id) rest(); });
  addEventListener('keydown', (e) => {
    if (e.target.matches && e.target.matches('input, select') && e.key !== 'Escape') return; audio.unlock();
    if (e.key === 'Escape' || e.code === 'KeyP') { if (ui.asking()) ui.cancel(); else if (ui.back()) return; else if (mode === 'oyun') pause(); else if (mode === 'dur') { ui.closePause(); resume(); } return; }
    if (mode === 'secim' && ['1', '2', '3'].includes(e.key)) return ui.pick(Number(e.key) - 1);
    if (/^(Arrow|Key[WASD])/.test(e.code)) { keys.add(e.code); if (mode === 'oyun') e.preventDefault(); }
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mode === 'oyun') pause(); });
  // Uygulamadan çıkış ve dönüş. Oyun bittiği anda çıkılırsa sonuç hemen yazılır.
  function away() { keys.clear(); if (mode === 'oyun') { if (run.state === 'oyun') pause(); else finish(); } else keep(); audio.sleep(); }
  function comeBack() { last = 0; audio.wake(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) away(); else comeBack(); });
  addEventListener('pagehide', away); addEventListener('pageshow', comeBack); addEventListener('focus', () => { if (!document.hidden) audio.wake(); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  function input() {
    let x = ix, y = iy; if (!touch) { const k = (...c) => (c.some((v) => keys.has(v)) ? 1 : 0); x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); y = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
    const m = Math.hypot(x, y); if (!m) return [0, 0]; const u = x, v = y / art.K, l = Math.hypot(u, v); return [(u + v) * Math.SQRT1_2 * m / l, (v - u) * Math.SQRT1_2 * m / l]; // hız her yönde aynı kalır
  }

  /* ---- Durumlar ---- */
  // Yarım kalan oyun: çıkarken, duraklatınca ve her dalga başında cihaza yazılır
  function keep() { if (run && run.state === 'oyun' && mode !== 'son' && mode !== 'menu') { save.s.devam = run.snap(); save.store(); } }
  function settle() { const d = save.s.devam; if (!d) return; if (d.deneme) { save.s.devam = null; return save.store(); } const c = d.n && Number(d.n.coins), k = d.n && Number(d.n.kills); if (c > 0 && c < 1e6) save.s.altin += Math.floor(c); if (k > 0 && k < 1e6) save.s.toplam.bocek += Math.floor(k); save.s.toplam.oyun++; save.s.devam = null; save.store(); }
  function restore() { let r = null; try { r = Run.from(save.s.devam); } catch (e) { save.s.devam = null; save.store(); return menu(cur); } run = r; cur = r.ch; warm(cur); view.clear(); rest(); stick.hidden = true; keys.clear(); mode = 'dur'; ui.play(); ui.hud(run); ui.pause(run); audio.song(false); }
  function warm(ch) { // bölümde görünebilecek bütün türler; çok görünenler önce
    const T = new Set(); for (const w of data.chapters[ch].dalga) { Object.keys(w.kar).forEach((k) => T.add(k)); if (w.elit) T.add(w.elit); } for (const w of data.chapters[ch].dalga) if (w.patron) { for (const h of data.bugs[w.patron].hamle) if (h[0] === 'cagri') T.add(h[1]); T.add(w.patron); } if (T.has('kurt')) T.add('sinek'); art.warm([...T]);
  }
  function preview(ch) {
    warm(ch); scene = new Run(ch, {}); scene.ev.length = 0; scene.bugs = []; view.clear(); const T = [...new Set(data.chapters[ch].dalga.flatMap((w) => Object.keys(w.kar)))], L = Array.from({ length: 14 }, (_, i) => T[(i * 3 + (i >> 2)) % T.length]);
    L.forEach((t, i) => { const b = scene.spawn(t, 0, 0); b.o = i / L.length * Math.PI * 2; b.q = 2.0 + (i * 7 % 5) * .28; });
  }
  function idle(dt) { const calm = save.s.ayar.sakin; for (const b of scene.bugs) { if (!calm) { b.o += dt * b.sp * .22; b.anim += dt * b.sp * 4; } b.x = Math.cos(b.o) * b.q; b.y = Math.sin(b.o) * b.q; b.a = b.o + Math.PI / 2; } }
  // Kilitli bölümler Alıştırma olarak herkese açıktır: bütün gelişimler tam gelir, altın ve rekor yazılmaz
  const full = () => { const o = {}; for (const id in data.shop) o[id] = data.shop[id].max; return o; };
  function start(ch) { settle(); cur = ch; mode = 'oyun'; const dn = ch > save.s.acik; run = new Run(ch, dn ? full() : save.s.gelisim, dn); warm(ch); view.clear(); rest(); keys.clear(); ui.play(); audio.unlock(); audio.song(true, false); last = 0; }
  function pause() { if (mode !== 'oyun' || run.state !== 'oyun') return; mode = 'dur'; rest(); stick.hidden = true; audio.song(false); keep(); ui.pause(run); }
  function resume() { mode = 'oyun'; last = 0; keys.clear(); rest(); audio.song(true, run.boss); }
  function menu(ch) { mode = 'menu'; run = null; stick.hidden = true; audio.song(true, false); ui.menu(ch); }
  function finish() {
    mode = 'son'; stick.hidden = true; audio.song(false); const win = run.state === 'kazandi', s = save.s; s.devam = null; if (run.deneme) { save.store(); return ui.end(run, 0); } const o = s.rekor[cur] || { dalga: 0, bocek: 0, gecti: false }; let open = 0;
    s.altin += run.coins; s.toplam.oyun++; s.toplam.bocek += run.kills; s.rekor[cur] = { dalga: Math.max(o.dalga, run.wave + 1), bocek: Math.max(o.bocek, run.kills), gecti: o.gecti || win };
    if (win && cur === s.acik && cur < data.chapters.length - 1) open = s.acik = cur + 1; save.store(); ui.end(run, open);
  }
  ui.init({
    start, pause, resume, restore, leave() { keep(); menu(cur); }, menu: () => menu(Math.min(save.s.acik, run && run.deneme ? cur : run && run.state === 'kazandi' ? cur + 1 : cur)), preview, current: () => cur,
    pick(o) { run.take(o); if (run.pend > 0 || run.chest > 0) ui.level(run); else resume(); }, quit() { run.finish(false); finish(); },
    setting(k) { if (k === 'dil' && mode === 'dur') ui.pause(run); if (k === 'kalite') view.reset(); if (k === 'vurgu') art.highlight(save.s.ayar.vurgu); if (k === 'muzik' && mode === 'menu') audio.song(true, false); }, wiped() { view.reset(); art.highlight(false); menu(0); }
  });

  /* ---- Ana döngü ---- */
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) return;
    const gap = save.s.ayar.fps === 30 ? 1000 / 31 : 0; if (last && now - last < gap) return;
    const raw = last ? now - last : 16; last = now; const dt = Math.min(.05, Math.max(0, raw / 1000)), t0 = performance.now(); audio.music();
    if (mode === 'menu') { idle(dt); view.frame(scene, dt, { menu: true }); } else if (run) {
      if (mode === 'oyun') {
        const [x, y] = input(), n = dt > .025 ? 2 : 1; for (let i = 0; i < n && !run.pend && !run.chest; i++) run.step(dt / n, x, y);
        if (!save.s.ogretici && run.time > 1 && (x || y)) { save.s.ogretici = true; save.store(); ui.hint(false); }
        ui.news(run); audio.events(run.ev); audio.song(run.state === 'oyun', run.boss && !run.boss.dead); if (run.ev.includes('dalga') && run.wave) keep(); view.frame(run, dt); run.ev.length = 0; ui.hud(run);
        if (run.state !== 'oyun') { if (run.endT > 1.5) finish(); } else if (run.pend > 0 || run.chest > 0) { mode = 'secim'; rest(); stick.hidden = true; ui.level(run); }
      } else { view.frame(run, mode === 'son' ? dt : 0); run.ev.length = 0; }
    }
    // Otomatik kalite: işlem süresi 12 ms'yi 90 kare boyunca aşarsa çözünürlük düşer
    if (save.s.ayar.kalite === 'oto' && mode === 'oyun') { slowT += performance.now() - t0; if (++slowN >= 90) { if (slowT / slowN > 12) view.lower(); slowT = slowN = 0; } }
  }
  addEventListener('resize', () => { view.resize(); if (mode === 'oyun') rest(); });
  art.highlight(save.s.ayar.vurgu); view.resize(); menu(save.s.acik); requestAnimationFrame(frame);
}

// Menüler, ayarlar ve oyun içi göstergeler
ISTILA.ui = (() => {
  const D = ISTILA.data, A = ISTILA.art, V = ISTILA.save, au = ISTILA.audio, L = ISTILA.lang, T = L.t, $ = (id) => document.getElementById(id), app = $('app');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const img = (id, alt = '') => { const i = el('img'); i.src = A.iconURL(id); i.alt = alt; return i; };
  const sec = (t) => { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }, num = L.num;
  const name = (o) => (o.k === 'w' ? (o.lv === 6 ? D.weapons[o.id].usta : D.weapons[o.id].ad) : (D.passives[o.id] || D.treats[o.id]).ad);
  let on = {}, ch = 0, stack = [], opts = [], hudKey = '', ask = null;

  /* Ekran geçişleri: open üstüne açar, back bir öncekine döner */
  const show = (id) => { $(id).hidden = false; const s = $(id).querySelector('.kaydir'); if (s) s.scrollTop = 0; }, hide = (id) => { $(id).hidden = true; };
  function open(id) { au.play('tik'); if (id === 'gelisim') shop(); stack.push(id); show(id); const f = $(id).querySelector('[data-geri]'); if (f && matchMedia('(hover: hover)').matches) f.focus({ preventScroll: true }); }
  function back() { if (!stack.length) return false; au.play('tik'); hide(stack.pop()); wallet(); return true; }
  function confirm(t, s, yes, fn) { $('oBas').textContent = t; $('oAlt').textContent = s; $('oEvet').textContent = yes; ask = fn; show('onay'); $('oHayir').focus({ preventScroll: true }); }
  $('oEvet').onclick = () => { hide('onay'); const f = ask; ask = null; if (f) f(); }; $('oHayir').onclick = () => { hide('onay'); ask = null; au.play('tik'); };
  app.addEventListener('click', (e) => { const b = e.target.closest('[data-ac],[data-geri]'); if (!b) return; if (b.dataset.ac) open(b.dataset.ac); else back(); });

  /* Ana menü */
  const wallet = () => document.querySelectorAll('[data-altin]').forEach((e) => { e.textContent = num(V.s.altin); });
  function chapter(same) {
    const c = D.chapters[ch], r = V.s.rekor[ch], ok = ch <= V.s.acik; $('bAd').textContent = c.ad; $('bYazi').textContent = ok ? c.yazi : T('denemeYazi');
    $('bRekor').textContent = !ok ? T('kilitYazi', { ad: D.chapters[ch - 1].ad }) : r ? (r.gecti ? T('gecildi', { n: num(r.bocek) }) : T('enIyi', { n: r.dalga })) : T('dalgaSayi', { n: c.dalga.length }); $('bOyna').textContent = T(ok ? 'oyna' : 'deneme'); $('bOyna').classList.toggle('deneme', !ok); $('bSayi').textContent = T('bolumSay', { a: ch + 1, b: D.chapters.length }); [...$('bPip').children].forEach((e, i) => { e.className = i === ch ? 'su' : i <= V.s.acik ? 'ac' : ''; });
    const d = V.s.devam, C = d && D.chapters[d.ch]; $('bSurdur').hidden = !C; $('bOyna').classList.toggle('ana', !C); if (C) { $('bSurdur').firstElementChild.textContent = T('surdur'); $('bSurdur').lastElementChild.textContent = T('surdurNot', { ad: C.ad, n: (d.n ? d.n.wave : 0) + 1 }); }
    $('bGeri').disabled = ch === 0; $('bIleri').disabled = ch === D.chapters.length - 1; if (on.preview && !same) on.preview(ch);
  }
  const step = (d) => { ch = Math.max(0, Math.min(D.chapters.length - 1, ch + d)); au.play('tik'); chapter(); };
  $('bGeri').onclick = () => step(-1); $('bIleri').onclick = () => step(1); $('bOyna').onclick = () => { const go = () => { au.play('al'); on.start(ch); }, d = V.s.devam; if (d) confirm(T('yeniBas'), T('yeniAlt', { n: num((!d.deneme && d.n && d.n.coins) || 0) }), T('yeniEvet'), go); else go(); };
  $('bSurdur').onclick = () => { au.play('al'); on.restore(); }; D.chapters.forEach(() => $('bPip').append(el('i')));
  function menu(go) { if (go != null) ch = go; stack.forEach(hide); stack = []; ['hud', 'secim', 'duraklat', 'son', 'onay'].forEach(hide); show('menu'); wallet(); chapter(); }

  /* Kalıcı gelişim */
  function shop() {
    wallet(); const box = $('dukkan'); box.textContent = '';
    for (const id in D.shop) {
      const s = D.shop[id], lv = V.s.gelisim[id] || 0, full = lv >= s.max, p = D.price(id, lv), row = el('div', 'urun'), mid = el('div'), dots = el('div', 'nokta'), b = el('button', 'btn');
      mid.append(el('b', '', s.ad), el('small', '', s.etki)); for (let i = 0; i < s.max; i++) dots.append(el('i', i < lv ? 'd' : '')); dots.setAttribute('aria-label', T('seviyeOran', { a: lv, b: s.max })); dots.setAttribute('role', 'img'); mid.append(dots);
      if (full) { b.textContent = T('tamam'); b.disabled = true; } else { b.append(img('altin'), document.createTextNode(num(p))); b.setAttribute('aria-label', T('al', { ad: s.ad, n: p })); b.disabled = V.s.altin < p; b.onclick = () => { if (V.s.altin < p) return; V.s.altin -= p; V.s.gelisim[id] = lv + 1; V.store(); au.play('al'); au.buzz('al'); const y = box.scrollTop; shop(); box.scrollTop = y; }; }
      row.append(img(s.simge), mid, b); box.append(row);
    }
  }

  /* Ayarlar */
  const bind = (id, key, type) => { const e = $(id); e.addEventListener(type === 'range' ? 'input' : 'change', () => { V.s.ayar[key] = type === 'check' ? e.checked : type === 'range' || key === 'fps' ? Number(e.value) : e.value; V.store(); au.unlock(); au.vol(); if (type !== 'range') au.play('tik'); if (key === 'efekt') au.play('topla'); if (key === 'dil') texts(); on.setting(key); sync(); }); };
  [['aDil', 'dil'], ['aMuzik', 'muzik', 'range'], ['aEfekt', 'efekt', 'range'], ['aTitresim', 'titresim', 'check'], ['aKalite', 'kalite'], ['aFps', 'fps'], ['aSayilar', 'sayilar', 'check'], ['aCubuk', 'cubuk'], ['aEl', 'el'], ['aSarsinti', 'sarsinti', 'check'], ['aSakin', 'sakin', 'check'], ['aVurgu', 'vurgu', 'check']].forEach((b) => bind(...b));
  function sync() { const a = V.s.ayar; $('aDil').value = a.dil; $('aMuzik').value = a.muzik; $('aEfekt').value = a.efekt; $('aTitresim').checked = a.titresim; $('aKalite').value = a.kalite; $('aFps').value = a.fps; $('aSayilar').checked = a.sayilar; $('aCubuk').value = a.cubuk; $('aEl').value = a.el; $('aEl').disabled = a.cubuk !== 'sabit'; $('aSarsinti').checked = a.sarsinti; $('aSakin').checked = a.sakin; $('aVurgu').checked = a.vurgu; app.classList.toggle('sakin', a.sakin); $('kayitNot').hidden = V.kalici; }
  $('sTitresim').hidden = !au.canBuzz; // iPhone tarayıcısı titreşimi desteklemez; çalışmayan ayar gösterilmez
  $('aSil').onclick = () => confirm(T('silBas'), T('silAlt'), T('silEvet'), () => { V.wipe(); texts(); sync(); au.vol(); on.wiped(); });
  if (D.app.destek) { $('destek').hidden = false; $('destek').href = 'mailto:' + D.app.destek; $('destek').querySelector('span').textContent = D.app.destek; }

  /* Nasıl oynanır */
  // Başlık yazısı da piksel: küçük çizilir, üç renk bandı ve kontur verilir, CSS büyütür
  function logo(text) {
    const c = $('logo'), W = 168, H = 50, t = el('canvas'); t.width = c.width = W; t.height = c.height = H; const g = t.getContext('2d'), f = '"Arial Black","Avenir Next",system-ui,sans-serif'; let n = 44; do { n--; g.font = `900 ${n}px ${f}`; } while (g.measureText(text).width > W - 10); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(text, 3, 42);
    const s = g.getImageData(0, 0, W, H).data, on2 = (x, y) => x >= 0 && y >= 0 && x < W && y < H && s[(x + y * W) * 4 + 3] > 120, q = c.getContext('2d'), dot = (x, y, k) => { q.fillStyle = k; q.fillRect(x, y, 1, 1); }, top = 42 - n * .73;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (on2(x, y)) { const v = (y - top) / (42 - top); dot(x, y, !on2(x, y - 1) ? '#fbf6e6' : v < .36 ? '#fdeb8a' : v < .7 ? '#fbc04e' : '#f58a42'); } else if (on2(x - 1, y) || on2(x + 1, y) || on2(x, y - 1) || on2(x, y + 1)) dot(x, y, '#1a1423'); else if (on2(x, y - 2) || on2(x, y - 3) || on2(x - 1, y - 2)) dot(x, y, '#7a2230'); }
  }
  // Dil değişince bütün sabit metinler ve listeler yeniden yazılır
  function texts() {
    L.use(V.s.ayar.dil); logo(T('isim')); hudKey = ''; for (const k in memo) delete memo[k]; const low = (s) => s.toLocaleLowerCase(V.s.ayar.dil);
    document.querySelectorAll('[data-surum]').forEach((e) => { e.textContent = T('surum', { ad: D.app.ad, v: D.app.surum }); });
    document.querySelectorAll('[data-liste=esler]').forEach((u) => { u.textContent = ''; for (const id in D.weapons) { const w = D.weapons[id], li = el('li'); li.append(img(id), img(w.es), el('span', '', T('usta', { a: w.ad, b: low(D.passives[w.es].ad), c: w.usta }))); u.append(li); } });
    document.querySelectorAll('[data-liste=yerde]').forEach((u) => { u.textContent = ''; for (const [i, k] of [['altin', 'yAltin'], ['sut', 'ySut'], ['miknatis', 'yMiknatis'], ['', 'yKutu']]) { const li = el('li'); if (i) li.append(img(i)); li.append(el('span', '', T(k))); u.append(li); } });
    if (!$('menu').hidden && on.preview) chapter(true);
  }
  document.querySelectorAll('[data-ikon]').forEach((e) => { e.src = A.iconURL(e.dataset.ikon); }); $('hAltin').src = A.iconURL('altin'); $('hOlum').src = A.iconURL('terlik');

  /* Oyun içi göstergeler: yalnızca değişen yazılır */
  const memo = {}, set = (k, v, fn) => { if (memo[k] !== v) { memo[k] = v; fn(v); } };
  function hud(r) {
    const W = r.C.dalga[r.wave]; set('xp', Math.round(r.xp / r.need * 200), (v) => { $('xp').firstElementChild.style.transform = `scaleX(${v / 200})`; }); set('lv', r.lvl, (v) => { $('lvl').textContent = T('seviye', { n: v }); }); set('al', Math.floor(r.coins), (v) => { $('altin').textContent = num(v); }); set('ol', r.kills, (v) => { $('olum').textContent = num(v); });
    set('su', W.son ? T('patron') : sec(r.C.sure - r.waveT), (v) => { $('dSure').textContent = v; }); set('no', T('dalgaNo', { a: r.wave + 1, b: r.C.dalga.length }), (v) => { $('dNo').textContent = v; });
    set('ya', r.pl.hurt > 0 ? 1 : r.pl.hp / r.maxHp < .3 ? .4 : 0, (v) => { $('yara').style.opacity = v; });
    const b = r.boss && !r.boss.dead ? r.boss : null; set('pa', b ? b.T.ad : '', (v) => { $('patron').hidden = !v; $('pAd').textContent = v; }); if (b) set('ph', Math.round(b.hp / b.max * 200), (v) => { $('patron').querySelector('i b').style.transform = `scaleX(${Math.max(0, v) / 200})`; });
    const key = JSON.stringify([r.w, r.p]); if (key !== hudKey) { hudKey = key; const box = $('yuvalar'); box.textContent = ''; const add = (id, lv, w) => { const s = el('span', w && lv === 6 ? 'usta' : ''); s.append(img(id), el('b', '', w && lv === 6 ? '' : lv)); box.append(s); }, W2 = Object.keys(r.w); W2.forEach((k) => add(k, r.w[k], 1)); for (let i = W2.length; i < D.SLOT; i++) box.append(el('span')); Object.keys(r.p).forEach((k) => add(k, r.p[k])); }
  }
  function say(t) { const d = $('duyuru'); d.textContent = t; d.classList.remove('ac'); void d.offsetWidth; d.classList.add('ac'); }
  function news(r) { const E = r.ev; for (let i = 0; i < E.length; i += 5) { if (E[i] === 'dalga') say(T('dalga', { n: r.wave + 1 })); else if (E[i] === 'patron') say(T('geldi', { ad: D.bugs[E[i + 3]].ad })); else if (E[i] === 'elit') say(T('iri')); else if (E[i] === 'kalkis') say(T('ikinciSans')); } }
  function play() { ['menu', 'secim', 'duraklat', 'son'].forEach(hide); stack.forEach(hide); stack = []; show('hud'); $('ipucu').hidden = V.s.ogretici; }

  /* Seviye seçimi */
  function level(r) {
    opts = r.choices(); const box = $('kartlar'), chest = r.chest > 0; box.textContent = ''; $('sBas').textContent = chest ? T('kutu') : r.time < .5 ? D.shop.canta.ad : T('seviye', { n: r.lvl - r.pend + 1 }); $('sAlt').textContent = T('birini');
    opts.forEach((o, i) => {
      const b = el('button', 'kart' + (o.k === 'w' && o.lv === 6 ? ' usta' : '')), t = el('div');
      if (o.k === 'x') { const x = D.treats[o.id]; b.append(img(x.simge)); b.classList.add('anlik'); t.append(el('em', '', T('anlik')), el('b', '', x.ad), el('small', '', x.etki)); } else {
        const w = o.k === 'w' && D.weapons[o.id]; b.append(img(o.id)); t.append(el('em', '', o.lv === 6 ? T('ustaHal') : o.lv === 1 ? T(w ? 'yeniSilah' : 'yeniEsya') : T('seviye', { n: o.lv })), el('b', '', name(o)), el('small', '', w ? (o.lv === 1 ? w.ozet : w.yazi[o.lv - 1]) : D.passives[o.id].etki));
        if (w && o.lv < 6) t.append(el('small', 'es', T('esi', { ad: D.passives[w.es].ad }) + (r.p[w.es] ? T('sende') : ''))); else if (!w) { const m = Object.keys(r.w).find((k) => D.weapons[k].es === o.id && r.w[k] < 6); if (m) t.append(el('small', 'es', T('silahEsi', { ad: D.weapons[m].ad }))); }
      }
      b.append(t); b.onclick = () => pick(i); box.append(b);
    });
    const y = $('bYeniden'); y.hidden = !r.rerolls; y.textContent = T('yeniden', { n: r.rerolls }); y.onclick = () => { if (r.rerolls > 0) { r.rerolls--; r.opts = null; au.play('tik'); level(r); } }; show('secim');
  }
  function pick(i) { if ($('secim').hidden || !opts[i]) return; const o = opts[i]; opts = []; au.play('al'); au.buzz('al'); hide('secim'); on.pick(o); }

  /* Duraklatma ve sonuç */
  function pause(r) { const c = $('canta'); c.textContent = ''; const add = (k, id, lv) => { const d = el('div'); d.append(img(id), el('span', '', name({ k, id, lv })), el('br'), el('span', '', k === 'w' && lv === 6 ? T('ustaKisa') : T('seviye', { n: lv }))); c.append(d); }; for (const k in r.w) add('w', k, r.w[k]); for (const k in r.p) add('p', k, r.p[k]); show('duraklat'); }
  $('bDur').onclick = () => on.pause(); $('bDevam').onclick = () => { au.play('tik'); hide('duraklat'); on.resume(); }; $('bBitir').onclick = () => confirm(T('bitirBas'), T('bitirAlt'), T('bitir'), () => { hide('duraklat'); on.quit(); }); $('bKaydet').onclick = () => { au.play('tik'); hide('duraklat'); on.leave(); }; $('bTekrar').onclick = () => { au.play('al'); on.start(on.current()); }; $('bMenu').onclick = () => { au.play('tik'); on.menu(); };
  function end(r, unlocked) {
    const win = r.state === 'kazandi', s = $('son'); s.dataset.r = r.state; $('eBas').textContent = T(r.state); $('eAlt').textContent = r.deneme ? T('denemeSon') : win ? (unlocked ? T('yeniBolum', { ad: D.chapters[unlocked].ad }) : T('temiz', { ad: r.C.ad })) : T('dayandin', { n: r.wave + 1 });
    const Q = $('eListe'); Q.textContent = ''; for (const [k, v] of [['sure', sec(r.time)], ['bocek', num(r.kills)], ['seviyeKisa', r.lvl], ['toplanan', num(r.coins - r.bonus)], ['odul', num(r.bonus)], ['toplam', num(r.coins)]].slice(0, r.deneme ? 3 : 6)) { const d = el('div'); d.append(el('dt', '', T(k)), el('dd', '', v)); Q.append(d); }
    const H = $('eHasar'); H.textContent = ''; const t = Object.entries(r.dealt).sort((a, b) => b[1] - a[1]), m = t.length ? t[0][1] : 1; for (const [k, v] of t) { const d = el('div'), i = el('i'); i.style.width = Math.max(2, v / m * 100) + '%'; const x = D.weapons[k] || D.treats[k]; d.append(img(x.simge || k, T('hasar', { ad: x.ad })), i, el('b', '', num(v))); H.append(d); } show('son');
  }
  texts(); sync();
  return { init(o) { on = o; }, menu, play, hud, news, level, pick, pause, end, open, back, sync, hint(v) { $('ipucu').hidden = !v; }, asking: () => !$('onay').hidden, cancel() { $('oHayir').click(); }, closePause() { hide('duraklat'); }, busy: () => stack.length > 0 };
})();

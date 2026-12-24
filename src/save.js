// Kayıt: yalnızca bu cihazdaki yerel depolama. Hiçbir yere gönderilmez.
ISTILA.save = (() => {
  const KEY = 'istila.kayit', D = ISTILA.data;
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const defaults = () => ({
    v: 2, devam: null, altin: 0, acik: 0, gelisim: {}, rekor: {}, toplam: { oyun: 0, bocek: 0 }, ogretici: false,
    ayar: { dil: 'en', muzik: 60, efekt: 80, titresim: true, kalite: 'oto', fps: 60, sarsinti: !calm, sayilar: true, sakin: calm, vurgu: false, cubuk: 'serbest', el: 'sol' }
  });
  const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
  // Bozuk ya da eski kayıt oyunu çökertmesin diye her alan denetlenerek okunur.
  function clean(raw) {
    const s = defaults(); if (!raw || typeof raw !== 'object') return s;
    s.altin = int(raw.altin, 0, 1e7); s.acik = int(raw.acik, 0, D.chapters.length - 1); s.ogretici = raw.ogretici === true;
    const g = raw.gelisim || {}, r = raw.rekor || {}, t = raw.toplam || {}, a = raw.ayar || {};
    for (const id in D.shop) s.gelisim[id] = int(g[id], 0, D.shop[id].max);
    D.chapters.forEach((_, i) => { if (r[i] && !(raw.v === 1 && i > 1)) s.rekor[i] = { dalga: int(r[i].dalga, 0, 99), bocek: int(r[i].bocek, 0, 1e6), gecti: r[i].gecti === true }; });
    if (raw.devam && typeof raw.devam === 'object') s.devam = raw.devam; // yarım kalan oyun; açılırken Run.from ayrıca denetler
    s.toplam = { oyun: int(t.oyun, 0, 1e7), bocek: int(t.bocek, 0, 1e9) };
    const pick = (k, list) => { if (list.includes(a[k])) s.ayar[k] = a[k]; };
    for (const k of ['muzik', 'efekt']) if (Number.isFinite(a[k])) s.ayar[k] = int(a[k], 0, 100);
    for (const k of ['titresim', 'sarsinti', 'sayilar', 'sakin', 'vurgu']) pick(k, [true, false]);
    pick('dil', ['en', 'tr']); pick('kalite', ['oto', 'yuksek', 'orta', 'dusuk']); pick('fps', [30, 60]); pick('cubuk', ['serbest', 'sabit']); pick('el', ['sol', 'sag']);
    return s;
  }
  const api = {
    kalici: true, s: defaults(),
    load() { try { api.s = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { api.s = clean(null); } },
    store() { try { localStorage.setItem(KEY, JSON.stringify(api.s)); api.kalici = true; } catch (e) { api.kalici = false; } },
    wipe() { try { localStorage.removeItem(KEY); } catch (e) { api.kalici = false; } api.s = clean(null); }
  };
  api.load();
  return api;
})();

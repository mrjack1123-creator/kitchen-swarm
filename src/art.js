// Piksel sanat: her şekil küçük bir canvas'a çizilir, 34 renklik palete oturtulur ve sprite olarak saklanır.
// İzdüşüm: dünya (x, y, z) -> ekran. K büyüdükçe bakış daha tepeden olur.
ISTILA.art = (() => {
  const PI = Math.PI, PI2 = PI * 2, Q = Math.SQRT1_2, K = .7, Z = .74;
  const px = (x, y) => (x - y) * Q, py = (x, y, z = 0) => (x + y) * Q * K - z * Z;
  const cache = new Map(); let S = 26; // S: bir birimin piksel karşılığı

  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#14100f', t), light = (c, t) => mix(c, '#fff6e2', t);

  const INK = '#1a1423', PAL = ['#1a1423', '#2e2440', '#4a3a5e', '#6d5f7d', '#9a93a6', '#cfcbd1', '#fbf6e6', '#e8d3a2', '#c99f62', '#94663a', '#5e3a26', '#3a2320', '#7a2230', '#b8323a', '#e8553f', '#f58a42', '#fbc04e', '#fdeb8a', '#a5cf5a', '#5a9f4a', '#2f6e4a', '#1f4643', '#2f7f7d', '#5cbcae', '#a6e3cf', '#8ac6ea', '#4a86c8', '#34508f', '#7d4aa6', '#c86ab0', '#f2b0a0', '#d98a6a'].map(hex), TEN = 29; // TEN'den sonrası ten tonları: eşyalarda kullanılmaz
  const seen = new Map(); let tiles = [], vurgu = false;
  function snap(r, g, b, env) { const k = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2 | (env ? 1 << 18 : 0); let v = seen.get(k); if (!v) { let d = 1e9; for (let i = 0; i < (env ? TEN : PAL.length); i++) { const p = PAL[i], e = 2 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 3 * (p[2] - b) ** 2; if (e < d) { d = e; v = p; } } seen.set(k, v); } return v; }
  const LIVE = /^(b|c\d|i|f|sw|x|exp|l(altin|sut|cek|kutu)|kapan|asit)/, ENV = /^(e[^x]|d\d|gider|kilim|kirinti|z(ag|su|delik))/, HALF = /^(golge|jel|gaz|zsu)/;
  function finish(c, key) { // yumuşak kenarları sert piksele, renkleri palete çevirir
    if (/^(yumusak|nokta)/.test(key)) return c; const g = c.getContext('2d'), D = g.getImageData(0, 0, c.width, c.height), p = D.data, env = ENV.test(key), half = HALF.test(key), num = key[0] === 'n', zem = key.startsWith('zemin');
    for (let i = 0; i < p.length; i += 4) {
      const al = p[i + 3]; if (!al) continue; if (num) { p[i + 3] = al > 110 ? 255 : 0; continue; } if (al < 36) { p[i + 3] = 0; continue; }
      let v; if (zem) { let d = 1e9; for (const q of tiles) { const e = (q[0] - p[i]) ** 2 + (q[1] - p[i + 1]) ** 2 + (q[2] - p[i + 2]) ** 2; if (e < d) { d = e; v = q; } } } else v = snap(p[i], p[i + 1], p[i + 2], env);
      p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; p[i + 3] = zem ? 255 : half ? (al > 120 ? 190 : 90) : al < 105 ? 74 : 255;
    }
    g.putImageData(D, 0, 0); if (!LIVE.test(key)) return c;
    const col = vurgu && key[0] === 'b' ? '#fdeb8a' : INK, m = document.createElement('canvas'), o = document.createElement('canvas'); m.width = o.width = c.width; m.height = o.height = c.height; const a = m.getContext('2d'), q = o.getContext('2d'); a.drawImage(c, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = col; a.fillRect(0, 0, c.width, c.height);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.drawImage(m, x, y); q.drawImage(c, 0, 0); return o;
  }

  // Sprite: [x0, y0, x1, y1] birim cinsinden sınırlar; çizim fonksiyonu birim ölçeğinde çalışır.
  function sprite(key, b, draw) {
    let s = cache.get(key); if (s) return s; const pad = /^(zemin|golge|yumusak|n)/.test(key) ? 0 : .06; b = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
    const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil((b[2] - b[0]) * S)); c.height = Math.max(2, Math.ceil((b[3] - b[1]) * S));
    const g = c.getContext('2d', { willReadFrequently: true }); g.scale(S, S); g.translate(-b[0], -b[1]); g.lineCap = g.lineJoin = 'round'; draw(g);
    s = { c: finish(c, key), x: b[0], y: b[1], w: c.width / S, h: c.height / S }; cache.set(key, s); return s;
  }
  const put = (g, s, x, y, k = 1) => g.drawImage(s.c, Math.round((x + s.x * k) * S) / S, Math.round((y + s.y * k) * S) / S, s.w * k, s.h * k);
  const poly = (g, P, fill) => { g.fillStyle = fill; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const ell = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, PI2); g.fill(); };
  const line = (g, P, c, w) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };

  /* ================= Böcekler ================= */
  // p: gövde parçaları [x, y, z, boy, en] yerel eksende (+x ileri), son parça kafa. renk: [gövde, gölge, süs]
  const ALTI = [[.16, .62], [.04, 0], [-.08, -.7]], SEKIZ = [[.18, 1.0], [.1, .35], [.02, -.3], [-.06, -.95]];
  const kirk = Array.from({ length: 7 }, (_, i) => [-.72 + i * .17, 0, .12, .125, .13]);
  const SPEC = {
    karinca: { boy: 1, renk: ['#6d5f7d', '#2e2440', '#cfcbd1'], uz: .34, p: [[-.27, 0, .13, .2, .145], [-.03, 0, .12, .1, .07], [.1, 0, .13, .11, .085], [.27, 0, .13, .12, .11]], anten: .24, dis: 1 },
    kirmizi: { boy: 1.1, renk: ['#e8553f', '#7a2230', '#fbc04e'], uz: .36, p: [[-.27, 0, .14, .2, .15], [-.03, 0, .12, .1, .07], [.1, 0, .13, .12, .09], [.28, 0, .14, .14, .125]], anten: .24, dis: 1.5 },
    termit: { boy: 1, renk: ['#fbf6e6', '#c99f62', '#f58a42'], uz: .27, p: [[-.22, 0, .14, .24, .16], [.03, 0, .12, .1, .1], [.24, 0, .14, .14, .14]], anten: .16, dis: 1.7 },
    gumus: { boy: 1, renk: ['#cfcbd1', '#4a86c8', '#fbf6e6'], uz: .22, p: [[-.34, 0, .06, .1, .06], [-.2, 0, .07, .14, .1], [-.04, 0, .08, .16, .13], [.12, 0, .085, .16, .145], [.27, 0, .08, .11, .11]], anten: .42, kuyruk: true },
    kurt: { boy: 1, renk: ['#fdeb8a', '#c99f62', '#94663a'], uz: 0, ayak: [], p: [[-.4, 0, .1, .11, .1], [-.26, 0, .12, .14, .14], [-.09, 0, .13, .15, .16], [.08, 0, .12, .14, .14], [.23, 0, .12, .11, .11]], anten: 0, sade: true },
    pire: { boy: 1, renk: ['#d98a6a', '#7a2230', '#fdeb8a'], uz: .32, ayak: [[.14, .7], [.02, .1], [-.12, -1.1]], but: true, p: [[-.1, 0, .2, .24, .16], [.16, 0, .17, .12, .11]], anten: .14 },
    sinek: { boy: 1, renk: ['#2f7f7d', '#1f4643', '#a6e3cf'], uz: .25, p: [[-.18, 0, .15, .21, .16], [.06, 0, .17, .14, .14], [.24, 0, .16, .11, .14]], anten: .08, zar: [.3, .13], goz: '#b8323a' },
    sivri: { boy: 1, renk: ['#9a93a6', '#4a3a5e', '#b8323a'], uz: .5, p: [[-.3, 0, .16, .27, .075], [.02, 0, .2, .13, .11], [.18, 0, .18, .085, .08]], anten: .12, zar: [.32, .08], hortum: .3 },
    hamam: { boy: 1.08, renk: ['#c99f62', '#5e3a26', '#fbc04e'], uz: .46, p: [[-.08, 0, .13, .46, .23], [.29, 0, .15, .17, .2], [.45, 0, .11, .09, .1]], anten: .62, kanat: true },
    kokulu: { boy: 1.1, renk: ['#7d4aa6', '#2e2440', '#a5cf5a'], uz: .36, p: [[-.1, 0, .15, .34, .31], [.2, 0, .14, .17, .22], [.36, 0, .12, .1, .1]], anten: .28, kanat: true, benek: true },
    ari: { boy: 1.05, renk: ['#fbc04e', '#3a2320', '#1a1423'], uz: .32, p: [[-.27, 0, .17, .26, .16], [.04, 0, .18, .14, .13], [.22, 0, .16, .1, .12]], anten: .2, zar: [.36, .11], bant: true, igne: true },
    orumcek: { boy: 1.05, renk: ['#4a3a5e', '#1a1423', '#e8553f'], uz: .56, ayak: SEKIZ, p: [[-.24, 0, .2, .28, .26], [.1, 0, .16, .18, .16]], anten: 0, benek: true, cok: true },
    kirkayak: { boy: 1.15, renk: ['#f58a42', '#7a2230', '#fdeb8a'], uz: .24, yari: 1.18, ayak: kirk.map((p) => [p[0], 0]), p: [...kirk, [.5, 0, .14, .14, .14]], anten: .3, sade: true, kivrim: true },
    kabuklu: { boy: 1.16, renk: ['#5a9f4a', '#1f4643', '#fdeb8a'], uz: .34, p: [[-.09, 0, .2, .37, .31], [.27, 0, .17, .16, .24], [.42, 0, .13, .1, .13]], anten: .16, kanat: true, boynuz: true, benek: true },
    kralice: { boy: 3.6, renk: ['#c86ab0', '#7a2230', '#fbc04e'], uz: .36, p: [[-.3, 0, .16, .26, .18], [-.02, 0, .13, .09, .07], [.12, 0, .15, .13, .11], [.31, 0, .15, .13, .12]], anten: .22, dis: 1.6, tac: true },
    anac: { boy: 2.75, renk: ['#94663a', '#3a2320', '#e8d3a2'], uz: .46, p: [[-.08, 0, .14, .46, .26], [.29, 0, .17, .18, .23], [.46, 0, .12, .1, .11]], anten: .55, kanat: true, kese: true },
    sinekkral: { boy: 3, renk: ['#2f6e4a', '#1f4643', '#a5cf5a'], uz: .3, p: [[-.2, 0, .16, .26, .2], [.08, 0, .18, .16, .16], [.29, 0, .17, .13, .16]], anten: .08, zar: [.38, .16], goz: '#e8553f', tac: true },
    devkirk: { boy: 2.7, renk: ['#b8323a', '#3a2320', '#fbc04e'], uz: .26, yari: 1.15, ayak: kirk.map((p) => [p[0], 0]), p: [...kirk, [.5, 0, .15, .16, .16]], anten: .34, dis: 1.8, sade: true, kivrim: true },
    orumana: { boy: 2.9, renk: ['#7a2230', '#2e2440', '#fbc04e'], uz: .56, ayak: SEKIZ, p: [[-.26, 0, .24, .32, .3], [.1, 0, .18, .19, .17]], anten: 0, benek: true, cok: true, dis: 1.4 },
    arikral: { boy: 2.9, renk: ['#f58a42', '#3a2320', '#1a1423'], uz: .32, p: [[-.29, 0, .18, .3, .18], [.04, 0, .19, .15, .14], [.23, 0, .17, .11, .13]], anten: .2, zar: [.4, .13], bant: true, igne: true, tac: true },
    geyik: { boy: 2.85, renk: ['#7d4aa6', '#2e2440', '#f2b0a0'], uz: .38, p: [[-.1, 0, .2, .38, .3], [.25, 0, .18, .16, .26], [.42, 0, .15, .12, .18]], anten: .14, kanat: true, kiskac: true, benek: true }
  };
  const DIRS = 16, FR = 4;

  function drawBug(g, t, a, f) {
    const q = SPEC[t], B = q.boy, ca = Math.cos(a), sa = Math.sin(a), KK = K + .06, big = B > 2, [c0, c1, c2] = q.renk, ph = f / FR * PI2;
    const P = (x, y, z = 0) => { const X = (x * ca - y * sa) * B, Y = (x * sa + y * ca) * B; return [px(X, Y), py(X, Y, z * B)]; };
    const yol = (p, rx, ry, rot = 0) => { g.save(); g.translate(p[0], p[1]); g.scale(1, KK); g.rotate(a + PI / 4 + rot); g.beginPath(); g.ellipse(0, 0, Math.max(.001, rx), Math.max(.001, ry), 0, 0, PI2); g.restore(); };
    const wave = (x) => (q.kivrim ? Math.sin(ph + x * 7) * .05 : 0);
    // Bacaklar: karşılıklı adım
    (q.ayak || ALTI).forEach(([bx, sp], n) => { for (const s of [-1, 1]) { const w = ph + ((n + (s > 0 ? 1 : 0)) % 2) * PI, L = q.uz * .92, up = Math.max(0, Math.sin(w)) * .06, by = wave(bx), ex = bx + Math.sin(sp) * L * (q.but && n === 2 ? .7 : 1) + Math.cos(w) * .08, ey = by + s * (.08 + Math.cos(sp) * L); line(g, [P(bx, by + s * .06, .1), P(bx + (ex - bx) * .5, by + s * (.06 + Math.abs(ey - by) * .5), (q.cok ? .32 : .2) + up + (q.but && n === 2 ? .14 : 0)), P(ex, ey, up)], c1, .05 * B); } });
    const kf = q.cok ? 1.05 : 1.3, hd = q.p[q.p.length - 1], HP = [hd[0] + .03, wave(hd[0]), hd[2] + .03, hd[3] * kf, hd[4] * kf];
    if (q.anten) for (const s of [-1, 1]) { const w = Math.sin(ph + s) * .05; line(g, [P(HP[0] + .04, HP[1] + s * .05, .18), P(HP[0] + q.anten * .5, HP[1] + s * (.13 + w), .27), P(HP[0] + q.anten * .95, HP[1] + s * (.2 + w * 2), .17)], c1, .025 * B); }
    if (q.kuyruk) for (const s of [-1, 0, 1]) line(g, [P(-.4, s * .03, .06), P(-.66 + Math.abs(s) * .08, s * (.17 + Math.sin(ph) * .03), .03)], c1, .025 * B);
    if (q.igne) line(g, [P(-.5, 0, .15), P(-.68, 0, .1)], c1, .06 * B);
    if (q.hortum) line(g, [P(HP[0] + .06, 0, .16), P(HP[0] + q.hortum, 0, .04)], c1, .035 * B);
    if (q.dis) for (const s of [-1, 1]) line(g, [P(HP[0] + HP[3] * .7, HP[1] + s * .08, .11), P(HP[0] + HP[3] + .05 * q.dis, HP[1] + s * .07, .1), P(HP[0] + HP[3] + .07 * q.dis, HP[1] + s * .015, .1)], c1, .035 * B);
    if (q.boynuz) line(g, [P(.5, 0, .2), P(.66, 0, .36)], c2, .07 * B);
    if (q.kiskac) for (const s of [-1, 1]) { const w = Math.sin(ph) * .02; line(g, [P(.48, s * .1, .15), P(.64, s * (.24 + w), .17), P(.8, s * (.2 + w), .17), P(.88, s * (.06 + w), .16)], c2, .075 * B); }
    const parts = q.p.slice(0, -1).map((p) => [p[0], wave(p[0]), p[2], p[3], p[4]]), main = parts.reduce((m, p) => (p[3] > m[3] ? p : m), parts[0]); if (q.kese) parts.unshift([-.54, 0, .12, .14, .13, 1]); parts.push(HP);
    parts.map((p) => [P(p[0], p[1], p[2]), p]).sort((m, n) => m[0][1] - n[0][1]).forEach(([p, r]) => {
      const rx = r[3] * B, ry = r[4] * B; yol(p, rx, ry); g.fillStyle = r[5] ? dark(c2, .3) : c1; g.fill(); g.save(); g.clip(); yol([p[0] - .015 * B, p[1] - ry * .3], rx * .97, ry * .95); g.fillStyle = r[5] ? c2 : c0; g.fill();
      if (r === main && !q.sade) {
        if (q.bant) for (const x of [-.14, .02, .16]) line(g, [-1, -.5, 0, .5, 1].map((v) => P(r[0] + x - Math.abs(v) * .03, v * r[4], r[2] + .06)), c1, .06 * B);
        else if (q.kanat) line(g, [P(r[0] + r[3], 0, r[2] + .05), P(r[0] - r[3], 0, r[2] + .05)], c1, .034 * B);
        else if (!q.benek) for (const x of [-.06, .06]) line(g, [-1, -.5, 0, .5, 1].map((v) => P(r[0] + x - Math.abs(v) * .03, v * r[4], r[2] + .06)), c2, .03 * B);
        if (q.benek) for (const s of [-1, 1]) for (const x of [-.17, .07]) { yol(P(r[0] + x, s * r[4] * .48, r[2] + .08), .06 * B, .05 * B); g.fillStyle = c2; g.fill(); }
      }
      g.globalAlpha = .9; ell(g, p[0] - ry * .35, p[1] - ry * .62, ry * .3, ry * .13, '#ffffff', -.35); g.globalAlpha = 1; g.restore();
      if (r !== HP) return;
      const e = .072 * B * (big ? .8 : 1), dx = px(ca, sa), dy = py(ca, sa); for (const s of [-1, 1]) { const k = P(HP[0] + HP[3] * .3, HP[1] + s * HP[4] * .56, HP[2] + .07); if (q.goz) { ell(g, k[0], k[1], e * 1.35, e * 1.35, q.goz); ell(g, k[0] - e * .3, k[1] - e * .4, e * .45, e * .45, '#ffffff'); } else { ell(g, k[0], k[1], e, e, '#ffffff'); ell(g, k[0] + dx * e * .4, k[1] + dy * e * .4, e * .55, e * .55, INK); } if (q.cok) { const m = P(HP[0] + HP[3] * .75, HP[1] + s * HP[4] * .3, HP[2] + .05); ell(g, m[0], m[1], e * .55, e * .55, c2); } }
    });
    if (q.zar) for (const s of [-1, 1]) { const up = f % 2, k = P(-.12, s * (.2 + up * .05), .32 + up * .1); yol(k, q.zar[0] * B, q.zar[1] * B * (up ? .8 : 1.15), -s * (.5 + up * .35)); g.fillStyle = up ? '#8ac6ea' : '#fbf6e6'; g.fill(); }
    if (q.tac) { const u = .075 * B, k = P(HP[0] - .04, 0, .3); poly(g, [[-1.6, .4], [-1.9, -1.9], [-.8, -.9], [0, -2.4], [.8, -.9], [1.9, -1.9], [1.6, .4]].map(([x, y]) => [k[0] + x * u, k[1] - .02 * B + y * u]), '#fbc04e'); }
  }
  function bug(t, a, anim) {
    const d = ((Math.round(a / PI2 * DIRS) % DIRS) + DIRS) % DIRS, f = Math.floor(anim) & 3, B = SPEC[t].boy, r = (SPEC[t].yari || (B > 2 ? 1.1 : 1.22)) * B;
    return sprite('b' + t + d + '.' + f, [-r, -r * .95, r, r * .8], (g) => drawBug(g, t, d / DIRS * PI2, f));
  }
  // Ön hazırlık: bölümün böcekleri kare aralarında birer ikişer çizilir, oyun ortasında takılma olmaz. Gerekmeyenler bellekten atılır.
  let want = [], queue = [];
  function warm(types) { if (types) { want = types; for (const k of [...cache.keys()]) if (k[0] === 'b' && !want.some((t) => k.startsWith('b' + t))) cache.delete(k); } queue = []; for (let i = want.length - 1; i >= 0; i--) for (let f = 0; f < FR; f++) for (let d = 0; d < DIRS; d++) queue.push(want[i], d, f); for (let w = 0; w < 9; w++) for (let d = 0; d < DIRS; d++) queue.push('', d, w); }
  function tick(ms) { const t0 = performance.now(); while (queue.length && performance.now() - t0 < ms) { const f = queue.pop(), d = queue.pop(); const k = queue.pop(), a = d / DIRS * PI2; if (k) bug(k, a, f); else kid(a, (f - .5) / 8 * PI2, f ? 1 : 0, { t: 1, yara: 0 }); } }
  const shadow = () => sprite('golge', [-1, -.7, 1, .7], (g) => { g.scale(1, .7); const q = g.createRadialGradient(0, 0, .2, 0, 0, 1); q.addColorStop(0, 'rgba(24,16,20,.5)'); q.addColorStop(.6, 'rgba(24,16,20,.3)'); q.addColorStop(1, 'rgba(24,16,20,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); });

  /* ================= Çocuk ================= */
  // Sarı kapüşonlu, sırt çantalı, elinde terlik.
  const W = '#fbc04e', WD = '#f58a42', J = '#34508f', SK = '#f2b0a0', H = '#5e3a26', AY = '#b8323a', CN = '#2f7f7d', CK = '#1f4643', BAS = 1.12;
  function drawKid(g, a, walk, move, o = {}) {
    const sx = Math.cos(a) - Math.sin(a), sy = Math.cos(a) + Math.sin(a), l = Math.hypot(sx, sy) || 1, fx = sx / l, fy = sy / l, side = -fy, sw = Math.sin(walk) * move, bob = Math.abs(Math.cos(walk)) * .045 * move + (move < .1 ? Math.sin((o.t || 0) * 2.4) * .012 : 0);
    const leg = (s) => { const X = s * .11 * side + fx * sw * s * .15, Y = s * .04 * fx + fy * sw * s * .09, up = Math.max(0, Math.cos(walk) * s) * .07 * move; line(g, [[s * .1 * side, -.34 - bob], [X, Y - .07 - up]], s * fx > 0 ? J : dark(J, .22), .17); ell(g, X + fx * .05, Y - .05 - up, .075 + .045 * Math.abs(fx), .075, AY); ell(g, X + fx * .06, Y - .022 - up, .055 + .05 * Math.abs(fx), .03, '#efe8da'); };
    const near = fx > 0 ? 1 : -1; leg(-near); leg(near);
    const by = -.36 - bob, tw = .2 + .05 * Math.abs(fy);
    const pack = () => { rr(g, -fx * .17 - .17 - .03 * Math.abs(fy), by - .37, .34 + .06 * Math.abs(fy), .36, .1, CN); rr(g, -fx * .2 - .12, by - .2, .24, .15, .05, CK); rr(g, -fx * .17 - .2, by - .45, .4, .1, .05, '#a3936b'); };
    const arm = (s) => { const X = s * (tw + .03) * side, sg = -sw * s, hx = X + fx * sg * .15 + s * side * .03, hy = by - .06 + fy * sg * .06; line(g, [[X * .92, by - .3], [hx, hy]], s * fx > 0 ? W : WD, .125); ell(g, hx, hy + .035, .06, .06, SK); if (s > 0) { g.save(); g.translate(hx + fx * .06, hy + .02); g.rotate(-1.2 + sg * .5 + (fx < 0 ? -.7 : 0)); g.scale(.0085, .0085); icons.terlik(g); g.restore(); } };
    if (fy >= -.1) pack();
    const back = fy > 0 ? (fx > 0 ? -1 : 1) : 0; if (back) arm(back); else if (fy <= 0) { arm(1); arm(-1); }
    rr(g, -tw, by - .4, tw * 2, .44, .13, W); g.save(); g.beginPath(); g.rect(-tw, by - .4, tw * 2, .46); g.clip(); ell(g, tw * .95, by - .1, .13, .34, WD); g.restore(); rr(g, -tw + .01, by - .02, tw * 2 - .02, .07, .035, WD);
    if (fy > .25) { rr(g, fx * .07 - .11, by - .15, .22, .11, .04, WD); line(g, [[fx * .1 - .04, by - .36], [fx * .1 - .05, by - .24]], '#efe2c4', .02); line(g, [[fx * .1 + .04, by - .36], [fx * .1 + .05, by - .22]], '#efe2c4', .02); }
    if (fy < -.1) pack(); if (back) arm(-back);
    // Baş
    const hx = fx * .035, hy = by - .62, R = .31, az = Math.atan2(fx, fy); ell(g, hx, by - .37, .19, .09, WD); g.save(); g.translate(hx, by - .36); g.scale(BAS, BAS); g.translate(-hx, .36 - by);
    for (const s of [-1, 1]) { const e = az + s * PI / 2; if (Math.cos(e) > -.45) ell(g, hx + Math.sin(e) * R * .98, hy + .05, .06, .075, dark(SK, .1)); }
    ell(g, hx, hy, R, R * .98, H);
    g.save(); g.beginPath(); g.ellipse(hx, hy, R * .985, R * .965, 0, 0, PI2); g.clip();
    if (fy > -.55) { const k = Math.min(1, (fy + .55) / .7); ell(g, hx + fx * .17, hy + .09 + .03 * fy, .27 * (.45 + .55 * k), .235, SK); ell(g, hx + fx * .17 + .1, hy + .2, .2, .1, dark(SK, .06)); }
    g.restore();
    if (fy > -.5) {
      for (const s of [-1, 1]) { const e = az + s * .47; if (Math.cos(e) < .12) continue; const X = hx + Math.sin(e) * .262, w = .3 + .7 * Math.cos(e), blink = !o.sakin && ((o.t || 0) % 3.4) < .11; ell(g, X, hy + .075, .047 * w, blink ? .01 : .062, '#2a1a14'); if (!blink) ell(g, X - .012, hy + .052, .016, .018, '#fff'); line(g, [[X - .05 * w, hy - .025 + (s * .012)], [X + .045 * w, hy - .03 - (s * .012)]], H, .022); g.globalAlpha = .45; ell(g, hx + Math.sin(az + s * .74) * .26, hy + .16, .045 * w, .028, '#e07a5c'); g.globalAlpha = 1; }
      const m = Math.sin(az) * .27; if (Math.cos(az) > .1) { g.strokeStyle = '#8d4334'; g.lineWidth = .022; g.beginPath(); g.arc(hx + m, hy + .145, .045, .25, PI - .25); g.stroke(); }
      if (Math.cos(az) > -.3) ell(g, hx + Math.sin(az) * .3, hy + .115, .022, .018, dark(SK, .16));
    }
    // Saç ya da tencere kask
    if (o.kask) {
      const c = '#9fb0b6'; g.fillStyle = c; g.beginPath(); g.ellipse(hx, hy - .06, .33, .31, 0, PI, 0); g.closePath(); g.fill(); ell(g, hx, hy - .06, .345, .085, mix(c, '#ffffff', .25)); ell(g, hx, hy - .07, .3, .055, dark(c, .25)); ell(g, hx, hy - .055, .33, .06, c); ell(g, hx - .12, hy - .22, .07, .045, '#eef4f4', -.6); rr(g, hx - fx * .36 - .13, hy - .1, .26, .06, .03, '#473029');
    } else {
      const t = (d, s, r) => ell(g, hx + d, hy + s, r, r * .8, H); if (fy > -.3) { t(fx * .1 - .16, -.15, .14); t(fx * .1 + .02, -.18, .16); t(fx * .1 + .17, -.13, .12); } line(g, [[hx - .02, hy - .28], [hx + .05, hy - .37], [hx + .12, hy - .36]], H, .06); g.globalAlpha = .5; line(g, [[hx - .17, hy - .2], [hx - .06, hy - .255], [hx + .06, hy - .25]], '#7d5233', .035); g.globalAlpha = 1;
    }
    g.restore(); if (o.yara) { g.globalAlpha = .55 * o.yara; g.globalCompositeOperation = 'source-atop'; g.globalCompositeOperation = 'source-over'; ell(g, hx, hy, R, R, '#ff5a3c'); g.globalAlpha = 1; }
  }

  // 16 yön, 8 adım
  function kid(a, walk, move, o) {
    const d = ((Math.round(a / PI2 * 16) % 16) + 16) % 16, w = move > .1 ? 1 + Math.floor(((walk % PI2) + PI2) % PI2 / PI2 * 8) : 0, y = o.yara > .4 ? 1 : 0, blink = !w && (o.t % 3.4) < .11 ? 1 : 0;
    return sprite('c' + d + '.' + w + '.' + (o.kask ? 1 : 0) + y + blink, [-.95, -2.1, .95, .45], (g) => { g.scale(1.12, 1.12); drawKid(g, d / 16 * PI2, w ? (w - .5) / 8 * PI2 : 0, w ? 1 : 0, { t: blink ? .05 : 1, kask: o.kask, yara: y * .8 }); });
  }

  /* ================= Simgeler (yaklaşık ±30 birimlik kare) ================= */
  const icons = {
    terlik(g) { rr(g, -11, -26, 22, 52, 11, '#8e2a22'); rr(g, -11, -28, 22, 51, 11, '#d8503a'); rr(g, -7, -23, 14, 41, 7, '#f0a07f'); g.fillStyle = '#2f6b5c'; g.beginPath(); g.moveTo(-12, -14); g.quadraticCurveTo(0, -25, 12, -14); g.lineTo(12, 1); g.quadraticCurveTo(0, -9, -12, 1); g.closePath(); g.fill(); g.fillStyle = '#5ba08b'; g.beginPath(); g.moveTo(-12, -14); g.quadraticCurveTo(0, -25, 12, -14); g.lineTo(12, -10); g.quadraticCurveTo(0, -21, -12, -10); g.fill(); },
    sprey(g) { rr(g, -11, -12, 22, 40, 5, '#2d7f78'); rr(g, -11, -12, 8, 40, 4, '#4fa9a0'); rr(g, -11, 2, 22, 14, 0, '#f4ead6'); ell(g, 0, 9, 5, 4, '#2b2327'); line(g, [[-7, 14], [7, 4]], '#dc3d1e', 3); rr(g, -8, -18, 16, 8, 3, '#b9c3c4'); rr(g, -5, -27, 11, 11, 3, '#dc3d1e'); for (const [x, y, r] of [[-13, -24, 3], [-20, -27, 4], [-20, -19, 3.4], [-27, -23, 3]]) ell(g, x, y, r, r, '#d6efe6'); },
    sineklik(g) { line(g, [[-20, 26], [3, -3]], '#8a5a30', 5); line(g, [[-20, 26], [3, -3]], '#c48a4c', 2.5); g.save(); g.translate(10, -12); g.rotate(.66); rr(g, -13, -16, 26, 30, 7, '#b5402a'); rr(g, -10, -13, 20, 24, 5, '#e9694b'); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) rr(g, i * 6 - 2, j * 7 - 3.5, 4, 5, 1.5, '#8e2a1b'); g.restore(); },
    jel(g) { ell(g, 0, 15, 27, 11, '#1f7d6b'); ell(g, -1, 13, 25, 9.5, '#45b79b'); ell(g, -9, 11, 7, 2.6, '#b6f0dc'); g.fillStyle = '#45b79b'; g.beginPath(); g.moveTo(3, -27); g.bezierCurveTo(20, -6, 14, 5, 3, 5); g.bezierCurveTo(-9, 5, -13, -6, 3, -27); g.fill(); ell(g, -2, -4, 3, 6, '#c7f5e5', .3); },
    kapan(g) { rr(g, -26, 6, 52, 14, 5, '#7b5330'); rr(g, -26, 3, 52, 12, 5, '#b98148'); for (const s of [-1, 1]) { g.strokeStyle = s < 0 ? '#7f8b91' : '#aab6ba'; g.lineWidth = 5; g.beginPath(); g.arc(0, 6, 21, s < 0 ? PI : PI * 1.5, s < 0 ? PI * 1.5 : PI2); g.stroke(); } for (let i = 0; i < 6; i++) { const a = PI + .3 + i * .5; poly(g, [[Math.cos(a - .12) * 19, 6 + Math.sin(a - .12) * 19], [Math.cos(a) * 11, 6 + Math.sin(a) * 11], [Math.cos(a + .12) * 19, 6 + Math.sin(a + .12) * 19]], '#dfe6e6'); } ell(g, 0, 8, 6, 3.4, '#e8b13f'); },
    limon(g) { ell(g, 0, 2, 25, 19, '#c4961c', -.5); ell(g, -1, 0, 24, 17.5, '#f3cf3f', -.5); ell(g, 21, -13, 5, 4, '#e3b92c', -.5); ell(g, -22, 13, 4, 3.4, '#d9ad25', -.5); ell(g, -8, -7, 9, 4, '#fff1a8', -.6); g.fillStyle = '#4b8a3c'; g.beginPath(); g.moveTo(21, -15); g.quadraticCurveTo(12, -32, -2, -27); g.quadraticCurveTo(6, -15, 21, -15); g.fill(); },
    fan(g) { rr(g, -4, 8, 8, 16, 2, '#7d8b90'); ell(g, 0, 25, 15, 5, '#4a585e'); ell(g, 0, -5, 23, 23, '#33454b'); ell(g, 0, -5, 20, 20, '#cfe1df'); for (let i = 0; i < 4; i++) { g.save(); g.translate(0, -5); g.rotate(i * PI / 2 + .35); g.fillStyle = '#4f9d94'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -11, 17, 0); g.quadraticCurveTo(9, 6, 0, 0); g.fill(); g.restore(); } ell(g, 0, -5, 5, 5, '#e8b13f'); g.strokeStyle = '#33454b'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -5, 13, 0, PI2); g.stroke(); },
    ayakkabi(g) { g.fillStyle = '#c23f2b'; g.beginPath(); g.moveTo(-24, -14); g.lineTo(-7, -17); g.quadraticCurveTo(0, -3, 16, 0); g.quadraticCurveTo(28, 3, 27, 13); g.lineTo(-25, 13); g.closePath(); g.fill(); rr(g, -27, 11, 55, 9, 4.5, '#f4ead6'); for (let i = 0; i < 3; i++) line(g, [[-7 + i * 7, -9 + i * 4], [-1 + i * 7, -15 + i * 5]], '#f4ead6', 3); g.fillStyle = '#8c2a1b'; g.beginPath(); g.moveTo(-24, -14); g.lineTo(-15, -15.5); g.lineTo(-14, 11); g.lineTo(-25, 11); g.fill(); },
    biber(g) { g.fillStyle = '#a82416'; g.beginPath(); g.moveTo(-14, -13); g.bezierCurveTo(-2, -22, 14, -12, 13, 4); g.bezierCurveTo(12, 18, 0, 26, -20, 26); g.bezierCurveTo(-4, 17, -6, 4, -14, -13); g.fill(); g.fillStyle = '#e4482f'; g.beginPath(); g.moveTo(-10, -13); g.bezierCurveTo(0, -18, 9, -10, 9, 2); g.bezierCurveTo(8, 14, 0, 21, -10, 24); g.bezierCurveTo(1, 12, 0, 0, -10, -13); g.fill(); line(g, [[-6, -15], [-9, -23], [-3, -28]], '#3f7a39', 5); ell(g, -6, -14, 10, 5, '#4f9446', -.2); },
    oklava(g) { g.save(); g.rotate(-.75); rr(g, -30, -4, 60, 8, 4, '#9a6535'); rr(g, -19, -8, 38, 17, 6, '#a97440'); rr(g, -19, -9, 38, 14, 6, '#dfae72'); rr(g, -15, -6.500, 30, 3, 1.5, '#f6d9a8'); g.restore(); },
    miknatis(g) { g.lineCap = 'butt'; for (const [r, c] of [[0, '#8e2219'], [-2, '#dc3d1e']]) { g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); g.moveTo(-15, -22 - r); g.lineTo(-15, 2 + r); g.arc(0, 2 + r, 15, PI, 0, true); g.lineTo(15, -22 - r); g.stroke(); } rr(g, -21.5, -25, 13, 11, 1, '#e6ecec'); rr(g, 8.5, -25, 13, 11, 1, '#e6ecec'); g.lineCap = 'round'; },
    saat(g) { ell(g, 0, 4, 20, 23, '#c9b083'); ell(g, -1, 2, 19, 22, '#f6ead0'); ell(g, 0, 11, 19.5, 4, '#dc3d1e'); for (let i = -3; i < 4; i++) line(g, [[i * 5, 11.500 - Math.abs(i) * .4], [i * 5, 15 - Math.abs(i) * .5]], '#fff', 1.6); ell(g, -7, -8, 5, 7, '#fff', .4); poly(g, [[-4, 9], [4, 9], [0, 2]], '#2b2327'); },
    sut(g) { poly(g, [[-14, -10], [14, -10], [14, 26], [-14, 26]], '#f4f1e6'); poly(g, [[6, -10], [14, -10], [14, 26], [6, 26]], '#cfd6d2'); poly(g, [[-14, -10], [-7, -22], [9, -22], [14, -10]], '#3f7fa6'); rr(g, -8, -28, 18, 8, 1.5, '#2d6284'); g.fillStyle = '#3f7fa6'; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(-7, 3, 0, 10); g.quadraticCurveTo(7, 17, 14, 9); g.lineTo(14, 26); g.lineTo(-14, 26); g.fill(); },
    tencere(g) { line(g, [[16, -2], [30, -7]], '#473029', 6); g.fillStyle = '#6d7f86'; g.beginPath(); g.moveTo(-20, -8); g.lineTo(-17, 15); g.quadraticCurveTo(0, 23, 17, 15); g.lineTo(20, -8); g.fill(); g.fillStyle = '#a9bac0'; g.beginPath(); g.moveTo(-20, -8); g.lineTo(-17, 15); g.quadraticCurveTo(-10, 19, -4, 19); g.lineTo(-7, -8); g.fill(); ell(g, 0, -8, 21, 7, '#c9d6d9'); ell(g, 0, -7.500, 17, 4.6, '#4b5b61'); },
    kumbara(g) { for (const x of [-11, 9]) rr(g, x, 12, 7, 12, 2, '#b45c63'); ell(g, 0, 2, 24, 17, '#c96d73'); ell(g, -2, 0, 22, 14.5, '#eb979a'); poly(g, [[-15, -11], [-12, -22], [-4, -13]], '#c96d73'); ell(g, -23, 4, 5, 7, '#d97d82'); ell(g, -14, -2, 2.2, 2.6, '#2b2327'); rr(g, -4, -13, 13, 3, 1.5, '#7c3a40'); ell(g, 3, -21, 6.5, 6.5, '#b98120'); ell(g, 2, -22, 6, 6, '#f2c04c'); },
    zar(g) { g.save(); g.rotate(.22); rr(g, -19, -17, 38, 38, 8, '#b9a888'); rr(g, -19, -20, 38, 37, 8, '#fbf3e0'); for (const [x, y] of [[-9, -10], [9, -10], [0, -1.500], [-9, 7], [9, 7]]) ell(g, x, y, 3.8, 3.8, '#2f6b5c'); g.restore(); },
    kalp(g) { const h = (c, k) => { g.save(); g.scale(k, k); g.fillStyle = c; g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-34, 2, -24, -26, -8, -22); g.bezierCurveTo(-3, -21, 0, -17, 0, -14); g.bezierCurveTo(0, -17, 3, -21, 8, -22); g.bezierCurveTo(24, -26, 34, 2, 0, 24); g.fill(); g.restore(); }; h('#8f1f1a', 1.06); h('#e2452f', .94); ell(g, -10, -11, 5, 3.5, '#ffb7a0', -.6); },
    altin(g) { ell(g, 1, 2, 23, 23, '#a86f17'); ell(g, -1, -1, 22, 22, '#f0bb42'); ell(g, -1, -1, 16.500, 16.500, '#d99a27'); ell(g, -1, -1, 14.500, 14.500, '#f7cf62'); ell(g, -1, 1, 5, 7, '#c4821d'); ell(g, -1, -7, 4, 3.6, '#c4821d'); for (const s of [-1, 1]) line(g, [[-1, 1], [-1 + s * 9, -2]], '#c4821d', 2); for (const s of [-1, 1]) line(g, [[-1, 4], [-1 + s * 8, 8]], '#c4821d', 2); },
    tava(g) { line(g, [[6, 8], [26, 26]], '#5e3a26', 8); line(g, [[6, 8], [25, 25]], '#94663a', 4); ell(g, -6, -5, 23, 20, '#1a1423'); ell(g, -6, -7, 22, 18.5, '#6d5f7d'); ell(g, -6, -6, 17, 14, '#2e2440'); ell(g, -12, -11, 7, 3, '#9a93a6', -.5); },
    raket(g) { line(g, [[4, 6], [22, 26]], '#34508f', 9); line(g, [[4, 6], [21, 25]], '#4a86c8', 4); ell(g, -6, -7, 21, 21, '#fbc04e'); ell(g, -6, -7, 16.500, 16.500, '#2e2440'); for (let i = -1; i < 2; i++) { line(g, [[-6 + i * 8, -21], [-6 + i * 8, 7]], '#cfcbd1', 1.8); line(g, [[-20, -7 + i * 8], [8, -7 + i * 8]], '#cfcbd1', 1.8); } poly(g, [[-3, -22], [-14, -4], [-7, -4], [-11, 10], [3, -9], [-4, -9]], '#fdeb8a'); },
    misir(g) { poly(g, [[-18, -4], [18, -4], [13, 27], [-13, 27]], '#fbf6e6'); for (const x of [-12, 0, 12]) poly(g, [[x - 3.5, -4], [x + 3.5, -4], [x * .75 + 2.5, 27], [x * .75 - 2.5, 27]], '#e8553f'); for (const [x, y, r] of [[-12, -8, 8], [0, -10, 9], [12, -8, 8], [-6, -18, 8], [7, -19, 8]]) { ell(g, x, y, r, r * .9, '#fdeb8a'); ell(g, x - 1, y - 2, r * .7, r * .6, '#fbf6e6'); } },
    tuz(g) { g.save(); g.rotate(.5); rr(g, -12, -8, 24, 34, 5, '#cfcbd1'); rr(g, -12, 4, 24, 22, 5, '#fbf6e6'); rr(g, -9, 8, 5, 14, 2, '#ffffff'); rr(g, -13, -20, 26, 13, 5, '#6d5f7d'); for (const x of [-6, 0, 6]) ell(g, x, -16, 2, 2, '#1a1423'); g.restore(); for (const [x, y] of [[20, -20], [26, -12], [14, -27]]) rr(g, x - 2, y - 2, 4, 4, 0, '#fbf6e6'); },
    supurge(g) { ell(g, 0, 8, 27, 17, '#1a1423'); ell(g, 0, 3, 27, 17, '#9a93a6'); ell(g, 0, 0, 26, 16, '#cfcbd1'); ell(g, 0, 0, 14, 8, '#2e2440'); ell(g, 0, -1, 6, 3.5, '#a5cf5a'); rr(g, -14, 11, 28, 5, 2, '#e8553f'); },
    eldiven(g) { rr(g, -13, 12, 26, 14, 4, '#fbf6e6'); g.fillStyle = '#b8323a'; g.beginPath(); g.moveTo(-13, 14); g.lineTo(-14, -14); g.bezierCurveTo(-14, -30, 12, -30, 12, -14); g.lineTo(12, -6); g.bezierCurveTo(20, -16, 29, -8, 22, 1); g.lineTo(13, 14); g.fill(); g.fillStyle = '#e8553f'; g.beginPath(); g.moveTo(-9, 12); g.lineTo(-10, -13); g.bezierCurveTo(-10, -25, 7, -25, 7, -13); g.lineTo(7, 10); g.fill(); g.fillStyle = '#fbf6e6'; g.beginPath(); g.arc(-4, -8, 4, PI, 0); g.arc(3, -8, 4, PI, 0); g.lineTo(0, 4); g.fill(); },
    pil(g) { rr(g, -7, -28, 14, 7, 2, '#cfcbd1'); rr(g, -14, -22, 28, 48, 4, '#1f4643'); rr(g, -14, -22, 28, 18, 4, '#f58a42'); rr(g, -10, -19, 5, 42, 2, '#5cbcae'); poly(g, [[4, -4], [-6, 11], [0, 11], [-3, 22], [8, 6], [2, 6]], '#fdeb8a'); },
    kurabiye(g) { ell(g, 1, 3, 25, 23, '#94663a'); ell(g, 0, 0, 24, 22, '#c99f62'); ell(g, -7, -9, 10, 6, '#e8d3a2', -.5); for (const [x, y] of [[-11, 3], [2, -12], [8, 4], [-2, 12], [14, -7]]) rr(g, x - 3.5, y - 3, 7, 6, 2, '#5e3a26'); ell(g, 24, -16, 9, 9, 'rgba(0,0,0,0)'); },
    buyutec(g) { line(g, [[6, 8], [23, 25]], '#5e3a26', 10); line(g, [[7, 9], [22, 24]], '#94663a', 5); ell(g, -6, -6, 21, 21, '#fbc04e'); ell(g, -6, -6, 16, 16, '#4a86c8'); ell(g, -7, -7, 14, 14, '#a6e3cf'); ell(g, -12, -13, 6, 3.5, '#ffffff', -.7); },
    onluk(g) { g.strokeStyle = '#34508f'; g.lineWidth = 5; g.beginPath(); g.arc(0, -17, 9, PI, 0); g.stroke(); poly(g, [[-10, -18], [10, -18], [13, -3], [22, 2], [19, 26], [-19, 26], [-22, 2], [-13, -3]], '#4a86c8'); poly(g, [[-7, -14], [7, -14], [10, -2], [17, 4], [15, 22], [-15, 22], [-17, 4], [-10, -2]], '#8ac6ea'); rr(g, -10, 6, 20, 12, 3, '#fbf6e6'); },
    seker(g) { line(g, [[0, 2], [0, 28]], '#fbf6e6', 5); ell(g, 0, -8, 20, 20, '#c86ab0'); g.strokeStyle = '#fbf6e6'; g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .3, r = i * .43; g.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r); } g.stroke(); },
    bomba(g) { rr(g, -13, -10, 26, 36, 4, '#7a2230'); rr(g, -13, -10, 9, 36, 4, '#b8323a'); rr(g, -13, 2, 26, 13, 0, '#fdeb8a'); ell(g, 0, 8, 5, 4, '#1a1423'); line(g, [[-8, 13], [8, 3]], '#e8553f', 3); rr(g, -5, -17, 10, 8, 2, '#cfcbd1'); for (const [x, y, r] of [[0, -23, 6], [-11, -24, 7], [11, -24, 7], [20, -17, 5], [-20, -17, 5]]) ell(g, x, y, r, r, '#a5cf5a'); },
    kalkan(g) { rr(g, -22, -22, 44, 44, 6, '#4a86c8'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { ell(g, -13 + i * 13, -13 + j * 13, 6, 6, '#8ac6ea'); ell(g, -15 + i * 13, -15 + j * 13, 2.4, 2.4, '#ffffff'); } },
    canta(g) { g.strokeStyle = '#5e3a26'; g.lineWidth = 5; g.beginPath(); g.arc(0, -13, 9, PI, 0); g.stroke(); rr(g, -24, -13, 48, 36, 6, '#b8323a'); rr(g, -24, -13, 48, 15, 6, '#e8553f'); rr(g, -24, 1, 48, 4, 0, '#7a2230'); rr(g, -5, -3, 10, 10, 2, '#fbc04e'); },
    can(g) { icons.sut(g); }
  };
  // Arayüz için sabit boyutlu resim
  const urls = {}; function iconURL(id) { if (urls[id]) return urls[id]; const c = document.createElement('canvas'), n = 34, g = c.getContext('2d'); c.width = c.height = n; g.translate(n / 2, n / 2); g.scale(.45, .45); g.lineCap = g.lineJoin = 'round'; icons[id](g); return (urls[id] = finish(c, 'i' + id).toDataURL()); }

  // Yerde yatan sprite (terlik, limon): simge yere yatırılıp döndürülür
  const flat = (id, k, size) => sprite('f' + id + k, [-size, -size, size, size], (g) => { g.scale(1, K + .12); g.rotate(k / 12 * PI2); g.scale(size / 34, size / 34); icons[id](g); });
  const swatter = (k) => sprite('sw' + k, [-1, -.95, 1, .95], (g) => { g.scale(1, K + .1); g.rotate(k / 24 * PI2); g.scale(.024, .024); g.rotate(-.75 - PI / 2 + PI); icons.sineklik(g); });

  const pan = (k) => sprite('xtava' + k, [-1.2, -1.1, 1.2, 1.1], (g) => { g.scale(1, K + .1); g.rotate(k / 24 * PI2 - PI * .25 + PI); g.scale(.034, .034); icons.tava(g); });
  const kernel = () => sprite('xtane', [-.14, -.14, .14, .14], (g) => { ell(g, 0, 0, .1, .11, '#f58a42'); ell(g, -.02, -.03, .06, .06, '#fdeb8a'); });
  const popped = () => sprite('xmisir', [-.32, -.32, .32, .32], (g) => { for (const [x, y, r] of [[-.12, .04, .14], [.12, .05, .14], [0, -.12, .15], [0, .12, .12]]) { ell(g, x, y, r, r, '#fdeb8a'); ell(g, x - .02, y - .03, r * .7, r * .65, '#fbf6e6'); } ell(g, 0, .02, .05, .05, '#f58a42'); });
  const grain = () => sprite('xtuz', [-.08, -.08, .08, .08], (g) => rr(g, -.055, -.055, .11, .11, 0, '#fbf6e6'));
  const robot = (k) => sprite('xrobot' + k, [-.5, -.5, .5, .45], (g) => { const a = k / 16 * PI2, x = px(Math.cos(a), Math.sin(a)), y = py(Math.cos(a), Math.sin(a)); ell(g, 0, .08, .4, .29, '#6d5f7d'); ell(g, 0, -.02, .4, .29, '#cfcbd1'); ell(g, 0, -.03, .22, .15, '#2e2440'); ell(g, 0, -.05, .09, .06, '#a5cf5a'); ell(g, x * .3, y * .3 - .02, .09, .07, '#e8553f'); });
  const web = () => sprite('xag', [-.32, -.32, .32, .32], (g) => { for (let i = 0; i < 4; i++) { const a = i * PI / 4; line(g, [[Math.cos(a) * .26, Math.sin(a) * .26], [-Math.cos(a) * .26, -Math.sin(a) * .26]], '#fbf6e6', .05); } g.strokeStyle = '#cfcbd1'; g.lineWidth = .05; g.beginPath(); g.arc(0, 0, .17, 0, PI2); g.stroke(); });
  const needle = (k) => sprite('xigne' + k, [-.3, -.3, .3, .3], (g) => { const a = k / 16 * PI2, x = Math.cos(a), y = Math.sin(a); line(g, [[-x * .2, -y * .2], [x * .2, y * .2]], '#e8553f', .09); line(g, [[0, 0], [x * .22, y * .22]], '#fdeb8a', .05); });
  const cloud = () => sprite('gaz', [-1.15, -1.15, 1.15, .85], (g) => { g.globalAlpha = .4; for (const [x, y, r] of [[-.5, .05, .5], [.5, .05, .5], [0, .25, .55], [-.2, -.35, .5], [.35, -.35, .42]]) ell(g, x, y * .9, r, r * .8, '#a5cf5a'); g.globalAlpha = .55; for (const [x, y, r] of [[-.3, -.2, .25], [.35, 0, .22], [0, .25, .2]]) ell(g, x, y, r, r * .7, '#fdeb8a'); });

  const loot = {
    exp: (v) => { const n = v < 2 ? 0 : v < 7 ? 1 : 2; return sprite('exp' + n, [-.3, -.3, .3, .3], (g) => { const k = [.6, .8, 1.05][n], c = ['#e9b35c', '#ef8f3b', '#e2553a'][n]; g.scale(k, k); poly(g, [[-.2, .02], [-.08, -.17], [.12, -.18], [.21, .0], [.1, .16], [-.12, .16]], dark(c, .42)); poly(g, [[-.17, -.02], [-.07, -.17], [.1, -.17], [.17, -.02], [.05, .08], [-.1, .08]], c); poly(g, [[-.12, -.04], [-.05, -.14], [.05, -.13], [-.01, -.02]], light(c, .6)); }); },
    altin: () => sprite('laltin', [-.3, -.3, .3, .3], (g) => { g.scale(.0095, .0095); icons.altin(g); }), sut: () => sprite('lsut', [-.4, -.5, .4, .4], (g) => { g.scale(.0135, .0135); icons.sut(g); }), cekim: () => sprite('lcek', [-.4, -.4, .4, .4], (g) => { g.scale(.0125, .0125); icons.miknatis(g); }),
    kutu: () => sprite('lkutu', [-.6, -.7, .6, .5], (g) => { box(g, -.36, -.28, .36, .28, 0, .34, '#c9503a'); box(g, -.4, -.32, .4, .32, .34, .5, '#e8b13f'); const P = (x, y, z) => [px(x, y), py(x, y, z)]; line(g, [P(.38, 0, .05), P(.38, 0, .3)], '#f4ead6', .06); ell(g, ...P(.42, .0, .36), .06, .06, '#fff3cf'); })
  };

  /* ================= Eşyalar ================= */
  const P3 = (x, y, z) => [px(x, y), py(x, y, z)];
  function box(g, x0, y0, x1, y1, z0, z1, c) { // sol alt yüz açık, sağ alt yüz koyu, üst en açık
    poly(g, [P3(x0, y1, z0), P3(x1, y1, z0), P3(x1, y1, z1), P3(x0, y1, z1)], dark(c, .12)); poly(g, [P3(x1, y0, z0), P3(x1, y1, z0), P3(x1, y1, z1), P3(x1, y0, z1)], dark(c, .32)); poly(g, [P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)], light(c, .16));
    line(g, [P3(x0, y1, z1), P3(x1, y1, z1), P3(x1, y0, z1)], light(c, .42), .025);
  }
  const onY = (g, x0, x1, y, z0, z1, c) => poly(g, [P3(x0, y, z0), P3(x1, y, z0), P3(x1, y, z1), P3(x0, y, z1)], c), onX = (g, x, y0, y1, z0, z1, c) => poly(g, [P3(x, y0, z0), P3(x, y1, z0), P3(x, y1, z1), P3(x, y0, z1)], c), onZ = (g, x0, y0, x1, y1, z, c) => poly(g, [P3(x0, y0, z), P3(x1, y0, z), P3(x1, y1, z), P3(x0, y1, z)], c);
  function cyl(g, x, y, r, z0, z1, c, r2 = r) { const a = P3(x, y, z0), b = P3(x, y, z1), q = g.createLinearGradient(a[0] - r, 0, a[0] + r, 0); q.addColorStop(0, dark(c, .06)); q.addColorStop(.3, light(c, .14)); q.addColorStop(1, dark(c, .42)); g.fillStyle = q; g.beginPath(); g.ellipse(a[0], a[1], r, r * K, 0, 0, PI); g.lineTo(b[0] - r2, b[1]); g.ellipse(b[0], b[1], r2, r2 * K, 0, PI, 0, true); g.lineTo(a[0] + r, a[1]); g.fill(); ell(g, b[0], b[1], r2, r2 * K, light(c, .2)); }
  const cast = (g, x0, y0, x1, y1, h) => { const s = h * .55; g.globalAlpha = .24; poly(g, [P3(x0, y1, 0), P3(x0 + s, y1 + s * .35, 0), P3(x1 + s, y1 + s * .35, 0), P3(x1 + s, y0 + s * .35, 0), P3(x1, y0, 0), P3(x1, y1, 0)], '#24161a'); g.globalAlpha = 1; };
  const things = {
    ada(g, w, d, C) {
      const x = w / 2, y = d / 2; cast(g, -x, -y, x, y, 1); box(g, -x + .1, -y + .1, x - .1, y - .1, 0, .12, '#2a2320'); box(g, -x + .05, -y + .05, x - .05, y - .05, .1, .84, C.dolap);
      const n = Math.max(1, Math.round(w / 1.05)), m = Math.max(1, Math.round(d / 1.05)); for (let i = 0; i < n; i++) { const a = -x + .12 + i * (w - .24) / n, b = a + (w - .24) / n - .08; onY(g, a, b, y - .05, .18, .76, C.dolapK); onY(g, a + .05, b - .05, y - .05, .23, .71, dark(C.dolap, .04)); line(g, [P3((a + b) / 2 - .1, y - .04, .64), P3((a + b) / 2 + .1, y - .04, .64)], '#e0ab4c', .045); }
      for (let i = 0; i < m; i++) { const a = -y + .12 + i * (d - .24) / m, b = a + (d - .24) / m - .08; onX(g, x - .05, a, b, .18, .76, dark(C.dolapK, .25)); onX(g, x - .05, a + .05, b - .05, .23, .71, dark(C.dolap, .28)); }
      box(g, -x, -y, x, y, .84, .95, C.tezgah); g.globalAlpha = .35; line(g, [P3(-x * .7, -y * .5, .95), P3(-x * .1, 0, .95), P3(x * .2, y * .7, .95)], '#a99c88', .02); g.globalAlpha = 1;
      const s = w > d ? [[-x * .5, 0], [x * .45, 0]] : [[0, y * .45], [0, -y * .5]]; box(g, s[0][0] - .36, s[0][1] - .26, s[0][0] + .36, s[0][1] + .26, .95, 1.0, '#b67b45'); const t = P3(s[0][0], s[0][1], 1.05); ell(g, t[0] - .1, t[1], .17, .13, '#a5341f'); ell(g, t[0] - .12, t[1] - .03, .15, .11, '#e2583c'); ell(g, t[0] + .16, t[1] + .03, .1, .07, '#f0c9a0'); const o = P3(s[1][0], s[1][1], .97); ell(g, o[0], o[1], .3, .19, '#b8c4c0'); ell(g, o[0], o[1] - .07, .31, .2, '#eef0e6'); ell(g, o[0], o[1] - .06, .25, .15, '#bcc7bd'); for (const [a, b, c] of [[-.1, -.1, '#5d9a45'], [.08, -.13, '#e8b13f'], [.02, -.03, '#74ae55']]) ell(g, o[0] + a, o[1] + b, .11, .09, c);
    },
    masa(g, w, d, C) {
      const x = w / 2, y = d / 2; cast(g, -x, -y, x, y, .85); g.globalAlpha = .3; onZ(g, -x + .1, -y + .1, x - .1, y - .1, 0, '#24161a'); g.globalAlpha = 1; for (const [a, b] of [[-1, 1], [1, -1], [1, 1]]) box(g, a * (x - .2) - .09, b * (y - .2) - .09, a * (x - .2) + .09, b * (y - .2) + .09, 0, .72, '#8a5a34'); box(g, -x, -y, x, y, .7, .84, '#b9804a');
      const c = C.kilim, q = .22; onZ(g, -x + q, -y + q, x - q, y - q, .845, '#f3e8d2'); for (let i = 0; i < 4; i++) { const a = -x + q + (i + .25) * (w - 2 * q) / 4, b = -y + q + (i + .25) * (d - 2 * q) / 4; g.globalAlpha = .55; onZ(g, a, -y + q, a + (w - 2 * q) / 8, y - q, .846, c); onZ(g, -x + q, b, x - q, b + (d - 2 * q) / 8, .846, c); g.globalAlpha = 1; }
      const o = P3(0, 0, .86); ell(g, o[0] + .05, o[1] + .05, .5, .32, 'rgba(40,20,20,.25)'); ell(g, o[0], o[1], .42, .28, '#33747a'); ell(g, o[0], o[1] - .1, .46, .3, '#4f9da0'); ell(g, o[0], o[1] - .09, .38, .24, '#275a60'); for (const [a, b, k] of [[-.17, -.16, '#dd4a31'], [.13, -.2, '#e9b13c'], [.02, -.07, '#7fb04e'], [-.02, -.27, '#e2683a']]) { ell(g, o[0] + a, o[1] + b, .15, .14, dark(k, .25)); ell(g, o[0] + a - .015, o[1] + b - .02, .13, .12, k); ell(g, o[0] + a - .05, o[1] + b - .06, .04, .03, light(k, .6)); }
      const e = P3(x * .5, y * .55, .86); ell(g, e[0], e[1], .2, .13, '#fbf5e6'); ell(g, e[0], e[1], .13, .08, '#dcd4c0');
    },
    tabure(g, w) { const r = w / 2; cast(g, -r * .7, -r * .7, r * .7, r * .7, .5); for (const a of [.6, 2.5, 4.6]) line(g, [P3(Math.cos(a) * r * .9, Math.sin(a) * r * .9, 0), P3(Math.cos(a) * r * .5, Math.sin(a) * r * .5, .5)], '#7a4d2a', .09); cyl(g, 0, 0, r, .48, .6, '#cc8f50'); const o = P3(0, 0, .6); ell(g, o[0], o[1], r * .72, r * .72 * K, '#c9503a'); ell(g, o[0] - .06, o[1] - .04, r * .4, r * .2, '#dd6d55'); },
    sandik(g, w, d) { const x = w / 2, y = d / 2, h = w * .62; cast(g, -x, -y, x, y, h); box(g, -x, -y, x, y, 0, h, '#c08a50'); for (let i = 1; i < 3; i++) { const z = h * i / 3; line(g, [P3(-x, y, z), P3(x, y, z)], '#7d532b', .035); line(g, [P3(x, y, z), P3(x, -y, z)], '#5d3c1e', .035); const q = -y + d * i / 3; line(g, [P3(-x, q, h), P3(x, q, h)], '#9a6b39', .035); } for (const s of [-x + .08, x - .08]) line(g, [P3(s, y, .04), P3(s, y, h - .04)], '#94632f', .11); for (const s of [-y + .08, y - .08]) line(g, [P3(x, s, .04), P3(x, s, h - .04)], '#6b451f', .11); const o = P3(0, y, h * .5); ell(g, o[0], o[1], .16, .15, '#7d532b'); ell(g, o[0], o[1], .11, .1, '#d9a35e'); },
    cuval(g, w) { const r = w * .52; cast(g, -r * .75, -r * .75, r * .75, r * .75, .8); const q = g.createLinearGradient(-r, 0, r, 0); q.addColorStop(0, '#e6d3ac'); q.addColorStop(.5, '#d8c094'); q.addColorStop(1, '#a08558'); g.fillStyle = q; g.beginPath(); g.moveTo(-r * .92, .12); g.bezierCurveTo(-r * 1.25, -.3, -r * .95, -.7, -r * .5, -.82); g.lineTo(r * .5, -.82); g.bezierCurveTo(r * .95, -.7, r * 1.25, -.3, r * .92, .12); g.quadraticCurveTo(0, .52, -r * .92, .12); g.fill(); ell(g, 0, -.84, r * .62, .17, '#f0e1be'); ell(g, 0, -.83, r * .48, .11, '#fffaf0'); ell(g, -.06, -.9, r * .32, .09, '#fff'); line(g, [[-r * .4, -.68], [-r * .5, -.4]], '#b99c6b', .025); line(g, [[r * .35, -.66], [r * .5, -.45]], '#8f7549', .025); rr(g, -.19, -.4, .36, .3, .05, '#c9503a'); line(g, [[-.01, -.17], [-.01, -.33]], '#f7e9c9', .03); for (const s of [-1, 1]) line(g, [[-.01, -.21], [-.01 + s * .07, -.29]], '#f7e9c9', .03); },
    kova(g, w) { const r = w * .42; cast(g, -r * .8, -r * .8, r * .8, r * .8, .9); cyl(g, 0, 0, r * .85, 0, .92, '#8aa0a3', r); cyl(g, 0, 0, r * 1.06, .9, 1.0, '#52686b'); const o = P3(0, 0, 1.03); ell(g, o[0], o[1], r * .7, r * .7 * K, '#6b8386'); rr(g, o[0] - .1, o[1] - .06, .2, .06, .03, '#2c3a3c'); rr(g, -.16, .16, .32, .09, .03, '#2c3a3c'); },
    meyve(g, w, d) { const x = w / 2, y = d / 2, h = .5, q = w / 1.4; cast(g, -x, -y, x, y, h); box(g, -x, -y, x, y, 0, h, '#c99f62'); for (const z of [.17, .34]) { line(g, [P3(-x, y, z), P3(x, y, z)], '#5e3a26', .045); line(g, [P3(x, y, z), P3(x, -y, z)], '#3a2320', .045); } onZ(g, -x + .08, -y + .08, x - .08, y - .08, h + .01, '#5e3a26'); const F = [['#b8323a', '#e8553f'], ['#f58a42', '#fbc04e'], ['#5a9f4a', '#a5cf5a']]; for (let i = 0; i < 9; i++) { const [c, l] = F[(i * 5 + Math.round(w * 10)) % 3], o = P3(-x * .58 + (i % 3) * x * .58, -y * .58 + Math.floor(i / 3) * y * .58, h + .12); ell(g, o[0], o[1], .2 * q, .19 * q, c); ell(g, o[0] - .03, o[1] - .04, .13 * q, .11 * q, l); } },
    bidon(g, w) { const r = w * .42; cast(g, -r * .8, -r * .8, r * .8, r * .8, .9); cyl(g, 0, 0, r, 0, .95, '#4a86c8'); for (const z of [.3, .65]) { const o = P3(0, 0, z); g.strokeStyle = '#34508f'; g.lineWidth = .06; g.beginPath(); g.ellipse(o[0], o[1], r, r * K, 0, 0, PI); g.stroke(); } const o = P3(0, 0, .95); cyl(g, .12, .12, .11, .95, 1.06, '#e8553f'); ell(g, o[0] - .08, o[1] - .05, .12, .06, '#a6e3cf'); },
    kutuk(g, w) { const r = w * .46; cast(g, -r * .8, -r * .8, r * .8, r * .8, .6); cyl(g, 0, 0, r * 1.08, 0, .58, '#5e3a26', r); const o = P3(0, 0, .58); ell(g, o[0], o[1], r * .86, r * .86 * K, '#e8d3a2'); for (const k of [.62, .34]) { g.strokeStyle = '#c99f62'; g.lineWidth = .05; g.beginPath(); g.ellipse(o[0], o[1], r * k, r * k * K, 0, 0, PI2); g.stroke(); } line(g, [[o[0], o[1]], [o[0] + r * .6, o[1] + r * .3]], '#94663a', .05); ell(g, -r * .6, .1, .12, .08, '#5a9f4a'); },
    saksi(g, w) { const r = w * .36; cast(g, -r, -r, r, r, .8); cyl(g, 0, 0, r * .7, 0, .5, '#b85a38', r); const o = P3(0, 0, .5); ell(g, o[0], o[1], r * .8, r * .8 * K, '#46291c'); const L = [[-.42, -.55], [.44, -.5], [-.25, -.85], [.27, -.88], [0, -1.02], [-.5, -.2], [.5, -.16], [.05, -.3]]; L.forEach(([a, b], i) => { const c = i % 2 ? '#4f9446' : '#3b7a3b'; g.fillStyle = c; const X = o[0] + a, Y = o[1] + b; g.beginPath(); g.moveTo(o[0], o[1]); g.quadraticCurveTo(o[0] + a * .2 - b * .22, o[1] + b * .7, X, Y); g.quadraticCurveTo(o[0] + a * .9 + b * .16, o[1] + b * .4, o[0], o[1]); g.fill(); line(g, [[o[0], o[1]], [o[0] + a * .8, o[1] + b * .8]], light(c, .3), .018); }); }
  };
  const thing = (t, w, d, C, ch) => { const m = (w + d) * Q * .5 + .7; return sprite('e' + t + w + '.' + d + '.' + ch, [-m, -m * K - 1.5, m, m * K + .5], (g) => things[t](g, w, d, C)); };

  /* ================= Duvar modülleri: u duvar boyunca, v odaya doğru ================= */
  // Sol duvar x = -15 boyunca, sağ duvar y = -15 boyunca uzanır.
  const MOD = 3, HW = 3.3, DP = .95;
  function wall(g, side, t, C, gece) {
    const m = (u, v) => (side ? [u, v] : [v, u]), P = (u, v, z) => { const [x, y] = m(u, v); return P3(x, y, z); }, F = (u0, u1, v, z0, z1, c) => poly(g, [P(u0, v, z0), P(u1, v, z0), P(u1, v, z1), P(u0, v, z1)], c), sh = side ? 0 : .16, c = (k, t2 = 0) => dark(k, sh + t2), up = (u0, v0, u1, v1, z, k) => poly(g, [P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)], k);
    const ends = (u1, v0, v1, z0, z1, k) => { const e = side ? u1 : u1; poly(g, [P(e, v0, z0), P(e, v1, z0), P(e, v1, z1), P(e, v0, z1)], dark(k, side ? .34 : .06)); };
    F(0, MOD, 0, 0, HW, c(C.duvar)); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) F(i * .5 + .025, i * .5 + .475, .001, 1.0 + j * .36, 1.33 + j * .36, c(light(C.duvar, .5), (i + j) % 2 ? .03 : 0)); F(0, MOD, .02, HW - .1, HW, c(light(C.duvar, .55)));
    const base = (u0, u1, doors) => { F(u0, u1, DP - .06, 0, .12, '#211a18'); F(u0, u1, DP, .12, .9, c(C.dolap, .04)); for (let i = 0; i < doors; i++) { const a = u0 + .06 + i * (u1 - u0 - .06) / doors, b = a + (u1 - u0 - .06) / doors - .06; F(a, b, DP + .001, .17, .84, c(C.dolapK)); F(a + .06, b - .06, DP + .002, .23, .78, c(C.dolap, .02)); line(g, [P(b - .14, DP + .02, .52), P(b - .14, DP + .02, .7)], '#e0ab4c', .05); } ends(u1, 0, DP, 0, .9, C.dolap); };
    const top = (u0, u1) => { up(u0, 0, u1, DP + .06, 1.0, c(light(C.tezgah, .2), -sh)); F(u0, u1, DP + .06, .9, 1.0, c(C.tezgah, .1)); ends(u1, 0, DP + .06, .9, 1.0, C.tezgah); };
    const upper = (u0, u1, n) => { F(u0, u1, .42, 2.0, 2.95, c(C.dolap)); up(u0, 0, u1, .42, 2.95, light(C.dolap, .2)); for (let i = 0; i < n; i++) { const a = u0 + .05 + i * (u1 - u0 - .05) / n, b = a + (u1 - u0 - .05) / n - .05; F(a, b, .421, 2.06, 2.89, c(C.dolapK)); F(a + .06, b - .06, .422, 2.12, 2.83, c(C.dolap, .03)); ell(g, ...P(b - .12, .44, 2.2), .04, .04, '#e0ab4c'); } ends(u1, 0, .42, 2.0, 2.95, C.dolap); };
    if (t === 'buzdolabi') { base(1.62, MOD, 1); top(1.62, MOD); upper(1.7, MOD, 1); const k = gece ? '#b9c6cc' : '#e9ede4'; F(.1, 1.55, 1.05, .08, 2.6, c(k, .04)); up(.1, 0, 1.55, 1.05, 2.6, light(k, .4)); ends(1.55, 0, 1.05, .08, 2.6, k); F(.12, 1.53, 1.052, 1.62, 1.66, c(k, .4)); line(g, [P(.28, 1.09, 1.0), P(.28, 1.09, 1.5)], '#8c989b', .06); line(g, [P(.28, 1.09, 1.8), P(.28, 1.09, 2.2)], '#8c989b', .06); F(.8, 1.15, 1.055, 1.95, 2.25, '#f2c04c'); F(.95, 1.35, 1.056, 1.15, 1.45, '#8fc0b2'); ell(g, ...P(.98, 1.07, 2.28), .035, .035, '#dc3d1e'); } else {
      base(0, MOD, t === 'ocak' ? 0 : 3);
      if (t === 'ocak') { F(.06, .74, DP + .001, .17, .84, c(C.dolapK)); F(.12, .68, DP + .002, .23, .78, c(C.dolap)); F(2.3, 2.94, DP + .001, .17, .84, c(C.dolapK)); F(2.36, 2.88, DP + .002, .23, .78, c(C.dolap)); F(.82, 2.22, DP + .02, .1, .9, c('#3a3f42')); F(.95, 2.08, DP + .022, .2, .62, '#15181a'); F(1.0, 2.03, DP + .023, .25, .57, gece ? '#6b3414' : '#8f4a1d'); line(g, [P(.95, DP + .06, .7), P(2.08, DP + .06, .7)], '#c4cdcf', .05); for (let i = 0; i < 4; i++) ell(g, ...P(1.05 + i * .32, DP + .04, .81), .045, .045, '#dfe5e5'); }
      top(0, MOD);
      if (t === 'ocak') { up(.82, .12, 2.22, DP - .08, 1.005, '#25292b'); for (const [u, v] of [[1.15, .32], [1.88, .32], [1.15, .68], [1.88, .68]]) { const o = P(u, v, 1.01); ell(g, o[0], o[1], .2, .14, '#0f1213'); g.strokeStyle = '#6b7376'; g.lineWidth = .03; g.stroke(); } const o = P(1.88, .32, 1.02); rr(g, o[0] - .26, o[1] - .34, .52, .36, .1, '#c9503a'); ell(g, o[0], o[1] - .34, .27, .15, '#e07a5c'); ell(g, o[0], o[1] - .36, .22, .11, '#e9e2d0'); ell(g, o[0], o[1] - .4, .05, .04, '#473029'); F(.7, 2.3, .5, 2.15, 2.35, c('#aab6b8')); poly(g, [P(.7, .5, 2.35), P(2.3, .5, 2.35), P(1.9, .3, 2.9), P(1.1, .3, 2.9)], c('#8d9a9d')); F(1.1, 1.9, .3, 2.9, HW, c('#a4b1b4')); } else if (t === 'evye') { up(.7, .2, 2.2, DP - .1, 1.005, '#c6d0d1'); up(.78, .26, 2.12, DP - .17, 1.006, '#6f7d80'); up(.88, .36, 2.05, DP - .2, 1.006, '#93a1a3'); const o = P(1.45, .16, 1.0); g.strokeStyle = '#e8eeee'; g.lineWidth = .075; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(o[0], o[1] - .42); const q = P(1.45, .5, 1.0); g.quadraticCurveTo(o[0], o[1] - .62, q[0], q[1] - .42); g.stroke(); win(.45, 2.55); } else if (t === 'pencere') { win(.4, 2.6); pot(.6, .4); pot(2.3, .35); } else { upper(.1, 2.9, 3); jar(.5, .4, '#e9b35c'); jar(.86, .36, '#a5341f'); jar(1.2, .4, '#6f8f47'); const o = P(2.2, .45, 1.0); rr(g, o[0] - .24, o[1] - .36, .48, .38, .08, '#d8503a'); rr(g, o[0] - .16, o[1] - .4, .1, .06, .02, '#2b2327'); rr(g, o[0] + .04, o[1] - .4, .1, .06, .02, '#2b2327'); }
    }
    function win(a, b) { F(a - .1, b + .1, .03, 1.75, 3.05, c('#fbf3e0')); const o = P(a, .04, 2.95), q = P(b, .04, 1.85), s = g.createLinearGradient(0, Math.min(o[1], q[1]), 0, Math.max(o[1], q[1])); if (gece) { s.addColorStop(0, '#16233f'); s.addColorStop(1, '#34507a'); } else { s.addColorStop(0, '#8fd0e6'); s.addColorStop(1, '#fbe9b4'); } F(a, b, .04, 1.85, 2.95, s); if (gece) ell(g, ...P(a + .5, .05, 2.65), .13, .13, '#f6ecc6'); else { g.save(); g.globalAlpha = .8; ell(g, ...P(a + .5, .05, 2.0), .3, .14, '#7db26a'); ell(g, ...P(b - .5, .05, 1.98), .36, .13, '#5f9a57'); g.restore(); } F((a + b) / 2 - .035, (a + b) / 2 + .035, .05, 1.85, 2.95, c('#fbf3e0')); for (const [u0, u1] of [[a - .16, a + .34], [b - .34, b + .16]]) { F(u0, u1, .1, 2.15, 3.1, c(C.kilim)); for (let i = 1; i < 3; i++) line(g, [P(u0 + i * .165, .11, 2.17), P(u0 + i * .165, .11, 3.05)], dark(C.kilim, .3), .025); } line(g, [P(a - .25, .12, 3.1), P(b + .25, .12, 3.1)], '#7a4d2a', .06); }
    function jar(u, v, k) { const o = P(u, v, 1.0); rr(g, o[0] - .13, o[1] - .34, .26, .36, .06, k); rr(g, o[0] - .1, o[1] - .3, .05, .26, .02, light(k, .5)); rr(g, o[0] - .12, o[1] - .4, .24, .08, .03, '#7a4d2a'); }
    function pot(u, v) { const o = P(u, v, 1.0); for (let i = 0; i < 6; i++) ell(g, o[0] + Math.cos(i * 1.1) * .16, o[1] - .36 + Math.sin(i * 1.7) * .1, .1, .08, i % 2 ? '#5d9a45' : '#3f7a39'); rr(g, o[0] - .13, o[1] - .26, .26, .28, .05, '#c96b3f'); }
  }
  const LEFT = ['pencere', 'dolap', 'buzdolabi', 'dolap', 'evye', 'ocak', 'dolap', 'pencere', 'dolap', 'buzdolabi'], RIGHT = ['dolap', 'ocak', 'dolap', 'evye', 'pencere', 'buzdolabi', 'dolap', 'ocak', 'evye', 'dolap'];
  const wallSprite = (side, i, C, ch) => { const t = (side ? RIGHT : LEFT)[i]; return sprite('d' + side + t + ch, side ? [-1.1, -2.6, 2.3, 2.4] : [-2.3, -2.6, 1.1, 2.4], (g) => wall(g, side, t, C, ch === 1)); };

  /* ================= Zemin ================= */
  const TILE = 1.5;
  // desen: dama (iki renk karo), tahta (sepet örgü parke), mozaik (küçük karolar). Tekrar eden dikdörtgen bir parça üretir.
  function floor(C, ch, desen) {
    const n = 3, w = 2 * Q * TILE, h = w * K, key = 'zemin' + ch; if (!cache.has(key)) tiles = [C.a, C.b, C.derz, dark(C.a, .13), light(C.a, .4), dark(C.b, .13), light(C.b, .3), dark(C.derz, .3)].map(hex);
    return sprite(key, [0, 0, w * n, h * n], (g) => {
      let q = 7; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647), T = {}, a = w / 2, b = h / 2, dia = (x, y, m, k) => [[x, y - k], [x + m, y], [x, y + k], [x - m, y]]; g.fillStyle = C.derz; g.fillRect(0, 0, w * n, h * n);
      const one = (x, y, c, k) => {
        const v = T[k] || (T[k] = [r(), r(), r(), r()]), tip = k[0] === 'a';
        if (desen === 'tahta') { const L = [x - a, y], U = [x, y - b], R = [x + a, y], B = [x, y + b], at = (p, s, i) => [p[0] + (s[0] - p[0]) * i, p[1] + (s[1] - p[1]) * i]; for (let i = 0; i < 4; i++) { const s0 = i / 4 + .025, s1 = (i + 1) / 4 - .025, col = (i + Math.floor(v[0] * 4)) % 3 ? c : dark(c, .13), P = tip ? [at(U, R, s0), at(U, R, s1), at(L, B, s1), at(L, B, s0)] : [at(L, U, s0), at(L, U, s1), at(B, R, s1), at(B, R, s0)]; poly(g, P, col); line(g, [at(P[0], P[3], .06), at(P[0], P[3], .94)], light(c, .3), .03); } return; }
        if (desen === 'mozaik') { [[0, -.5], [.5, 0], [0, .5], [-.5, 0]].forEach(([u, t], i) => { const X = x + u * a, Y = y + t * b, col = v[i] > .75 ? dark(c, .13) : v[i] < .12 ? light(c, .4) : c; poly(g, dia(X, Y, a / 2 - .045, b / 2 - .032), dark(c, .13)); poly(g, dia(X, Y - .03, a / 2 - .07, b / 2 - .05), col); }); return; }
        poly(g, dia(x, y, a - .05, b - .035), dark(c, .13)); poly(g, dia(x, y - .04, a - .09, b - .065), c); for (let i = 0; i < 2; i++) { g.fillStyle = light(c, .4); g.fillRect(x - a * .5 + v[i] * a, y - b * .35 + v[i + 2] * b * .6, .08, .04); }
      };
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { one(i * w, j * h, C.a, 'a' + (i % n) + (j % n)); one((i + .5) * w, (j + .5) * h, C.b, 'b' + (i % n) + (j % n)); }
    });
  }
  // Yerdeki işaretler
  const marks = {
    gider: () => drain(),
    delik: () => sprite('zdelik', [-1, -.75, 1, .75], (g) => { g.scale(1, K); const b = (k, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * PI2, r = k * (i % 2 ? .8 : 1.05); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }; b(.85, '#94663a'); b(.72, '#3a2320'); b(.56, '#1a1423'); }),
    ag: () => sprite('zag', [-1.2, -.9, 1.2, .9], (g) => { g.scale(1, K); for (let i = 0; i < 8; i++) { const a = i / 8 * PI2; line(g, [[0, 0], [Math.cos(a) * 1.1, Math.sin(a) * 1.1]], '#cfcbd1', .045); } for (const r of [.35, .65, .95]) { g.strokeStyle = '#cfcbd1'; g.lineWidth = .045; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI2, m = a - PI / 8; if (i) g.quadraticCurveTo(Math.cos(m) * r * .8, Math.sin(m) * r * .8, Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(r, 0); } g.stroke(); } }),
    su: () => sprite('zsu', [-1.2, -.9, 1.2, .9], (g) => { g.scale(1, K); g.globalAlpha = .62; g.fillStyle = '#4a86c8'; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * PI2, r = .9 * (1 + .12 * Math.sin(a * 3) + .07 * Math.sin(a * 5 + 1)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.globalAlpha = .9; ell(g, -.3, -.3, .3, .12, '#a6e3cf', -.4); ell(g, .35, .25, .14, .06, '#a6e3cf', -.4); })
  };
  const drain = () => sprite('gider', [-1, -.8, 1, .8], (g) => { g.scale(1, K); ell(g, 0, 0, .78, .78, '#6e6358'); ell(g, 0, 0, .66, .66, '#17110f'); for (let i = -2; i < 3; i++) { const l = Math.sqrt(.42 - (i * .22) ** 2); line(g, [[i * .22, -l], [i * .22, l]], '#8b949a', .07); } g.strokeStyle = '#aab4b8'; g.lineWidth = .09; g.beginPath(); g.arc(0, 0, .66, 0, PI2); g.stroke(); });
  const rug = (C, ch) => sprite('kilim' + ch, [-2.8, -2, 2.8, 2], (g) => { g.scale(1, K); for (const [r, c] of [[2.7, dark(C.kilim, .3)], [2.62, C.kilim], [2.2, '#f1e3c4'], [2.05, C.kilim], [1.4, light(C.kilim, .22)], [1.3, '#f1e3c4'], [1.12, dark(C.kilim, .1)]]) ell(g, 0, 0, r, r, c); for (let i = 0; i < 16; i++) { const a = i / 16 * PI2; ell(g, Math.cos(a) * 1.72, Math.sin(a) * 1.72, .16, .16, '#e9b75a'); } });
  const crumbs = () => sprite('kirinti', [-1, -1, 1, 1], (g) => { let q = 11; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = r() * .8; ell(g, Math.cos(a) * d, Math.sin(a) * d * K, .02 + r() * .04, .02 + r() * .025, r() < .5 ? '#c99a5a' : '#a87840', a); } });

  /* ================= Efektler ================= */
  const gel = (asit) => sprite('jel' + asit, [-1.1, -.85, 1.1, .85], (g) => { g.scale(1, K); const c = asit ? '#9cc63a' : '#39b295', b = (k, o) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI2, r = k * (1 + .07 * Math.sin(a * 5) + .05 * Math.sin(a * 3 + 1)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fillStyle = o; g.fill(); }; g.globalAlpha = .55; b(.95, dark(c, .45)); g.globalAlpha = .72; b(.89, c); g.globalAlpha = .5; b(.62, light(c, .25)); g.globalAlpha = .85; for (const [x, y, r] of [[-.42, -.36, .13], [.3, .2, .08], [.05, -.52, .06], [-.2, .38, .07]]) ell(g, x, y, r * 1.5, r, '#effff6', -.5); });
  const trap = (open) => sprite('kapan' + open, [-.55, -.6, .55, .45], (g) => { box(g, -.3, -.3, .3, .3, 0, .08, '#b98148'); const o = P3(0, 0, .1); g.lineWidth = .07; if (open) { g.strokeStyle = '#8d999e'; g.beginPath(); g.ellipse(o[0], o[1], .36, .25, 0, 0, PI2); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; line(g, [[o[0] + Math.cos(a) * .36, o[1] + Math.sin(a) * .25], [o[0] + Math.cos(a) * .3, o[1] + Math.sin(a) * .21 - .07]], '#dfe6e6', .035); } ell(g, o[0], o[1], .1, .07, '#e8b13f'); } else { g.strokeStyle = '#c3cdd0'; g.beginPath(); g.ellipse(o[0], o[1], .34, .36, 0, PI, PI2); g.stroke(); g.strokeStyle = '#8d999e'; g.beginPath(); g.ellipse(o[0], o[1] + .03, .34, .3, 0, PI, PI2); g.stroke(); } });
  const soft = (c) => sprite('yumusak' + c, [-.5, -.5, .5, .5], (g) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, .5); q.addColorStop(0, c + 'cc'); q.addColorStop(.5, c + '66'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(-.5, -.5, 1, 1); });
  const dot = (c) => sprite('nokta' + c, [-.6, -.6, .6, .6], (g) => { rr(g, -.5, -.5, 1, 1, 0, c); });
  const acid = () => sprite('asit', [-.3, -.3, .3, .3], (g) => { ell(g, 0, 0, .25, .25, '#5d1d4d'); ell(g, 0, 0, .2, .2, '#c43f8e'); ell(g, -.05, -.06, .09, .08, '#ffc4e4'); });
  const digit = (ch, crit) => sprite('n' + ch + crit, [-.02, -.36, .3, .1], (g) => { const k = crit ? .42 : .33; g.font = `900 ${k * 100}px "Menlo","Consolas",monospace`; g.scale(.01, .01); g.textAlign = 'center'; g.lineWidth = 7; g.lineJoin = 'miter'; g.strokeStyle = INK; g.strokeText(ch, 13, 0); g.fillStyle = crit ? '#fbc04e' : '#fbf6e6'; g.fillText(ch, 13, 0); });

  return {
    K, Z, Q, TILE, MOD, px, py, put, ell, poly, line, dark, light, mix, bug, shadow, kid, iconURL, finish, flat, swatter, pan, kernel, popped, grain, robot, web, needle, cloud, marks, loot, thing, wallSprite, floor, rug, crumbs, gel, trap, soft, dot, acid, digit,
    size(s) { if (Math.abs(s - S) > .5) { S = s; cache.clear(); warm(); } }, highlight(v) { if (v !== vurgu) { vurgu = v; for (const k of [...cache.keys()]) if (k[0] === 'b') cache.delete(k); warm(); } }, warm, tick,
    warm(list) { for (const t of list) for (let d = 0; d < DIRS; d++) for (let f = 0; f < FR; f++) bug(t, d / DIRS * PI2, f); }, count: () => cache.size
  };
})();

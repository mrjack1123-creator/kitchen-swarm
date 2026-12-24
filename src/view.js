// Kamera ve çizim. Oyun mantığını okur, değiştirmez.
ISTILA.view = (() => {
  const A = ISTILA.art, D = ISTILA.data, { px, py, put } = A, PI2 = Math.PI * 2, K = A.K;
  const cv = document.getElementById('sahne'), g = cv.getContext('2d', { alpha: false });
  let W = 1, H = 1, dpr = 1, S = 48, cx = 0, cy = 0, shake = 0, t = 0, step = 0, pat = null, patKey = '', nightC = null, zoom = 1;
  const pops = [], parts = [], nums = [], rings = [], draw = [], pool = [];
  // Bir birimin kaç piksel çizileceği: büyüdükçe ayrıntı artar
  const LEVELS = { yuksek: 32, orta: 26, dusuk: 20 }, AUTO = [26, 22, 18, 16];
  const RENK = { karinca: '#6d5f7d', kirmizi: '#e8553f', termit: '#e8d3a2', gumus: '#cfcbd1', kurt: '#fdeb8a', pire: '#d98a6a', sinek: '#2f7f7d', sivri: '#9a93a6', hamam: '#c99f62', kokulu: '#7d4aa6', ari: '#fbc04e', orumcek: '#6d5f7d', kirkayak: '#f58a42', kabuklu: '#5a9f4a', kralice: '#c86ab0', anac: '#94663a', sinekkral: '#2f6e4a', devkirk: '#b8323a', orumana: '#7a2230', arikral: '#f58a42', geyik: '#7d4aa6' };
  function resize() {
    const r = cv.getBoundingClientRect(), k = ISTILA.save.s.ayar.kalite, px = k === 'oto' ? AUTO[step] : LEVELS[k];
    W = r.width || 1; H = r.height || 1; S = Math.max(W / 9.2, H / 21); dpr = px / S; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    A.size(px); pat = null; nightC = null;
  }
  const quality = () => (ISTILA.save.s.ayar.kalite === 'dusuk' || step > 2 ? .4 : 1);

  function part(o) { if (parts.length < 260 * quality()) parts.push(o); }
  function burst(x, y, z, n, c, sp, size) { n = Math.ceil(n * quality()); for (let i = 0; i < n; i++) { const a = Math.random() * PI2, v = sp * (.4 + Math.random() * .6); part({ x, y, z: z || .15, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 1.5 + Math.random() * 2.5, t: .35 + Math.random() * .3, T: .6, c, s: size * (.6 + Math.random() * .7) }); } }

  // Oyun olaylarını efekte çevirir
  function events(run) {
    const E = run.ev, a = ISTILA.save.s.ayar;
    for (let i = 0; i < E.length; i += 5) {
      const [k, x, y, p, q] = [E[i], E[i + 1], E[i + 2], E[i + 3], E[i + 4]];
      if (k === 'vurus') { if (a.sayilar && nums.length < 46) nums.push({ x: x + (Math.random() - .5) * .4, y, z: .55, t: .6, n: String(Math.round(p)), c: q ? 1 : 0 }); } else if (k === 'olum') { const big = p in RENK && q > .9; burst(x, y, .15, big ? 40 : 6, RENK[p] || '#888', big ? 5 : 2.4, big ? .22 : .1); if (big) { kick(.5); rings.push({ x, y, r: .5, max: 4, t: .5, T: .5, c: '#ffe2a0' }); } } else if (k === 'yara') { kick(.16); burst(x, y, .8, 5, '#ff8a5c', 2.5, .09); } else if (k === 'kapan') { rings.push({ x, y, r: .2, max: p, t: .26, T: .26, c: '#fff0c8' }); burst(x, y, .1, 7, '#dfe6e6', 3, .08); kick(.06); } else if (k === 'ruzgar') burst(x, y, .2, 10, '#e8f6f0', 6, .08); else if (k === 'seviye') { rings.push({ x, y, r: .3, max: 2.6, t: .5, T: .5, c: '#ffd35e' }); burst(x, y, .6, 14, '#ffd35e', 3.4, .1); } else if (k === 'kalkis') { rings.push({ x, y, r: .3, max: 5, t: .7, T: .7, c: '#ff9a7a' }); kick(.5); } else if (k === 'sut') nums.push({ x, y, z: 1.3, t: .9, n: '+' + Math.round(p), c: 1 }); else if (k === 'tukur') rings.push({ x, y, r: .6, max: 2, t: .3, T: .3, c: '#e06ab0' }); else if (k === 'hucum') kick(.2); else if (k === 'patla') { burst(x, y, .3, 5, '#fbf6e6', 2.6, .1); pops.push({ x, y, t: .3 }); } else if (k === 'sis') { rings.push({ x, y, r: .5, max: p, t: .8, T: .8, c: '#a5cf5a' }); kick(.35); } else if (k === 'kalkan') { rings.push({ x, y, r: .4, max: 1.3, t: .3, T: .3, c: '#8ac6ea' }); burst(x, y, .7, 8, '#8ac6ea', 3, .09); } else if (k === 'sav') burst(x, y, .4, 5, '#fbf6e6', 2, .07); else if (k === 'donus') burst(x, y, .3, 8, '#fdeb8a', 2.4, .08); else if (k === 'ag') burst(x, y, .6, 6, '#cfcbd1', 1.6, .08); else if (k === 'sek') burst(x, y, .2, 3, '#fbe58a', 1.8, .06);
    }
  }
  const kick = (v) => { if (ISTILA.save.s.ayar.sarsinti) shake = Math.max(shake, v); };

  function item(k, f, a, b, c) { const o = pool.pop() || {}; o.k = k; o.f = f; o.a = a; o.b = b; o.c = c; draw.push(o); }
  // Eşya önündeki/arkasındaki sıralamayı düzeltir (uzun dikdörtgenlerde merkez yetmez)
  function depth(run, x, y) {
    let k = x + y; for (const b of run.box) { if (x < b.x0 - 1.4 || x > b.x1 + 1.4 || y < b.y0 - 1.4 || y > b.y1 + 1.4) continue; const c = b.x + b.y; if (x >= b.x1 - .05 || y >= b.y1 - .05) { if (k <= c) k = c + .02; } else if (k >= c) k = c - .02; } return k;
  }
  const fThing = (o) => put(g, A.thing(o.a.t, r2(o.a.x1 - o.a.x0), r2(o.a.y1 - o.a.y0), o.b, o.c), px(o.a.x, o.a.y), py(o.a.x, o.a.y)), r2 = (v) => Math.round(v * 100) / 100;
  const high = (b) => (b.T.ucar ? (b.boss ? .9 : .6) + Math.sin(t * 6 + b.ph) * .07 : b.z || 0);
  const fBug = (o) => {
    const b = o.a, s = A.bug(b.t, b.a, b.anim), X = px(b.x, b.y), Y = py(b.x, b.y, high(b)); put(g, s, X, Y, b.s);
    if (b.hit > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, b.hit * 9); put(g, s, X, Y, b.s); put(g, s, X, Y, b.s); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (b.st === 'hazir' && !b.boss) put(g, A.digit('!', 1), X - .14, Y - b.r * 1.5); if (b.elit && b.hp < b.max) bar(X, Y - b.r * 1.7, 1, b.hp / b.max, '#e0ab4c');
  };
  const bar = (x, y, w, v, c) => { g.fillStyle = 'rgba(23,20,20,.75)'; g.fillRect(x - w / 2 - .03, y - .03, w + .06, .15); g.fillStyle = c; g.fillRect(x - w / 2, y, w * Math.max(0, v), .09); };
  const fKid = (o) => {
    const p = o.a, r = o.b, X = px(p.x, p.y), Y = py(p.x, p.y); if (p.inv > .5 && Math.floor(t * 12) % 2) g.globalAlpha = .5;
    put(g, A.kid(p.a, p.walk, r.state === 'oyun' ? p.move : 0, { t, kask: r.p.tencere, yara: Math.max(0, p.hurt) / .3 }), X, Y); g.globalAlpha = 1;
    if (p.yavas > 0) put(g, A.web(), X, Y - .15, 1.7); if (r.rush > 0 && Math.random() < .3) part({ x: p.x, y: p.y, z: .1 + Math.random(), vx: 0, vy: 0, vz: 1.5, t: .4, T: .4, c: '#c86ab0', s: .08 });
    if (r.shield > 0) { g.strokeStyle = '#8ac6ea'; g.lineWidth = .06; g.globalAlpha = .65 + .25 * Math.sin(t * 5); g.beginPath(); g.ellipse(X, Y - .7, .72, 1.05, 0, 0, PI2); g.stroke(); g.globalAlpha = 1; }
  };
  const fSwat = (o) => { const [x, y, a] = o.a; put(g, A.swatter(((Math.round(Math.atan2(py(Math.cos(a), Math.sin(a)) / K, px(Math.cos(a), Math.sin(a))) / PI2 * 24) % 24) + 24) % 24), px(x, y), py(x, y, .35), o.b); };
  const ang = (a, n) => ((Math.round(Math.atan2(py(Math.cos(a), Math.sin(a)) / K, px(Math.cos(a), Math.sin(a))) / PI2 * n) % n) + n) % n;
  const fPan = (o) => { const [x, y, a, r] = o.a; put(g, A.pan(ang(a, 24)), px(x, y), py(x, y, .4), r / 1.9); };
  const fBot = (o) => { const b = o.a; put(g, A.shadow(), px(b.x, b.y), py(b.x, b.y), b.r * .9); put(g, A.robot(((Math.round(b.a / PI2 * 16) % 16) + 16) % 16), px(b.x, b.y), py(b.x, b.y, .06), b.r / .5); };
  const fCorn = (o) => { const c = o.a, k = 1 - c.t / c.T, x = c.sx + (c.x - c.sx) * k, y = c.sy + (c.y - c.sy) * k; put(g, A.kernel(), px(x, y), py(x, y, .5 + Math.sin(k * Math.PI) * 1.2 - k * .4)); };
  const fTrap = (o) => put(g, A.trap(o.a.done ? 0 : 1), px(o.a.x, o.a.y), py(o.a.x, o.a.y));
  const fShot = (o) => { const s = o.a; if (s.k === 'tuz') put(g, A.grain(), px(s.x, s.y), py(s.x, s.y, .45)); else if (s.k === 'limon') { put(g, A.shadow(), px(s.x, s.y), py(s.x, s.y), s.r); put(g, A.flat('limon', Math.floor(s.rot * 1.9) % 12, .42), px(s.x, s.y), py(s.x, s.y, s.r), s.r / .32); } else put(g, A.flat('terlik', Math.floor(s.t * 30) % 12, .42), px(s.x, s.y), py(s.x, s.y, .45), s.r / .26); };

  function ellipse(x, y, r) { g.beginPath(); g.ellipse(px(x, y), py(x, y), r, r * K, 0, 0, PI2); }

  function frame(run, dt, o = {}) {
    t += dt; A.tick(o.menu ? 5 : 2.5); const C = run.C.renk, p = run.pl, q = quality(); events(run);
    const k = o.menu ? 1 : 1 - Math.exp(-9 * dt); const tx = px(p.x, p.y), ty = py(p.x, p.y) - (o.menu ? -.4 : .35); if (Math.hypot(tx - cx, ty - cy) > 12) { cx = tx; cy = ty; } cx += (tx - cx) * k; cy += (ty - cy) * k;
    zoom = o.menu ? 1.5 : 1; const Z = S * zoom; run.hw = W / S / 2 + .3; run.hv = H / S / 2 / K + .3;
    shake = Math.max(0, shake - dt * 1.6); const sx = shake ? (Math.random() - .5) * shake * .5 : 0, sy = shake ? (Math.random() - .5) * shake * .5 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#1a1423'; g.fillRect(0, 0, cv.width, cv.height);
    const M = Z * dpr, ox = Math.round((W / 2) * dpr - (cx + sx) * M), oy = Math.round((H / 2) * dpr - (cy + sy) * M); g.setTransform(M, 0, 0, M, ox, oy);
    const vw = W / Z / 2 + .2, vh = H / Z / 2 + .2, seen = (x, y, m = 1) => { const X = px(x, y) - cx, Y = py(x, y) - cy; return X > -vw - m && X < vw + m && Y > -vh - m && Y < vh + m; };

    // Zemin
    const R = D.ODA, c1 = [px(-R, -R), py(-R, -R)], c2 = [px(R, -R), py(R, -R)], c3 = [px(R, R), py(R, R)], c4 = [px(-R, R), py(-R, R)];
    A.poly(g, [[c4[0], c4[1]], [c3[0], c3[1]], [c2[0], c2[1]], [c2[0], c2[1] + .5], [c3[0], c3[1] + .5], [c4[0], c4[1] + .5]], A.dark(C.derz, .55));
    const f = A.floor(C, run.ch, run.C.desen), key = run.ch + '.' + M; if (!pat || patKey !== key) { pat = g.createPattern(f.c, 'repeat'); patKey = key; pat.setTransform(new DOMMatrix([f.w / f.c.width, 0, 0, f.h / f.c.height, 0, 0])); }
    A.poly(g, [c1, c2, c3, c4], pat);
    put(g, A.rug(C, run.ch), 0, 0); for (const [x, y] of run.C.gider) if (seen(x, y)) { put(g, A.crumbs(), px(x + .9, y + .5), py(x + .9, y + .5)); put(g, A.marks[run.C.iz](), px(x, y), py(x, y)); }
    // Duvarlar (her zaman en arkada)
    for (let i = 0; i < 10; i++) { const u = -R + i * A.MOD; if (seen(-R + 1.5, u + 1.5, 3.4)) put(g, A.wallSprite(0, i, C, run.ch), px(-R, u), py(-R, u)); if (seen(u + 1.5, -R + 1.5, 3.4)) put(g, A.wallSprite(1, i, C, run.ch), px(u, -R), py(u, -R)); }

    // Yerdeki etkiler
    for (const e of run.gels) { const a = Math.min(1, (e.T - e.t) * 5, e.t * 2); g.globalAlpha = a; put(g, A.gel(e.asit ? 1 : 0), px(e.x, e.y), py(e.x, e.y), e.r * (.85 + .15 * a)); } g.globalAlpha = 1;
    for (const b of run.bugs) if (b.boss && b.st === 'hazir') { const L = 6.2, a = b.da, nx = -Math.sin(a) * b.r, ny = Math.cos(a) * b.r, ex = b.x + Math.cos(a) * L, ey = b.y + Math.sin(a) * L; g.globalAlpha = .28 + .16 * Math.sin(t * 22); A.poly(g, [[b.x + nx, b.y + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [b.x - nx, b.y - ny]].map((v) => [px(v[0], v[1]), py(v[0], v[1])]), '#e2371c'); g.globalAlpha = 1; }
    if (run.swing) { const w = run.swing; g.globalAlpha = w.t / w.T * .5; g.fillStyle = '#fbf6e6'; g.beginPath(); if (w.aci < 3) g.moveTo(px(p.x, p.y), py(p.x, p.y)); for (let i = 0; i <= 24; i++) { const a = w.a + (i / 12 - 1) * w.aci, x = p.x + Math.cos(a) * w.r, y = p.y + Math.sin(a) * w.r; g.lineTo(px(x, y), py(x, y)); } g.fill(); g.globalAlpha = 1; }
    if (run.gust) { const e = run.gust, a = 1 - e.r / e.max; for (const [m, w] of [[1, .16], [.82, .1], [.62, .06]]) { ellipse(p.x, p.y, e.r * m); g.globalAlpha = a * m * .8; g.strokeStyle = '#f2fff8'; g.lineWidth = w; g.stroke(); } g.globalAlpha = 1; }
    for (const e of rings) { e.t -= dt; const v = 1 - e.t / e.T; ellipse(e.x, e.y, e.r + (e.max - e.r) * v); g.globalAlpha = Math.max(0, 1 - v) * .85; g.strokeStyle = e.c; g.lineWidth = .1; g.stroke(); } g.globalAlpha = 1; keep(rings);
    for (const e of run.gems) { if (!seen(e.x, e.y)) continue; const s = e.k === 'exp' ? A.loot.exp(e.v) : A.loot[e.k](), z = e.k === 'exp' ? .1 : .22 + Math.sin(t * 3.5 + e.x * 3) * .06, pop = Math.min(1, e.t * 6 + .3); if (e.k !== 'exp') put(g, A.shadow(), px(e.x, e.y), py(e.x, e.y), .32); if (e.k === 'kutu') { g.globalAlpha = .5 + .2 * Math.sin(t * 4); put(g, A.soft('#ffd35e'), px(e.x, e.y), py(e.x, e.y, .3), 2.4); g.globalAlpha = 1; } put(g, s, px(e.x, e.y), py(e.x, e.y, z), pop); }

    // Gölgeler, sonra derinliğe göre sıralı her şey
    const sh = A.shadow(); for (const b of run.bugs) if (seen(b.x, b.y)) put(g, sh, px(b.x, b.y) + b.r * .12, py(b.x, b.y) + b.r * .1, b.r * 1.5); put(g, sh, px(p.x, p.y) + .05, py(p.x, p.y) + .02, .48);
    for (const b of run.box) if (seen(b.x, b.y, 3)) item(b.x + b.y, fThing, b, C, run.ch);
    for (const b of run.bugs) if (seen(b.x, b.y, 1.5)) item(depth(run, b.x, b.y), fBug, b);
    for (const e of run.bots) item(depth(run, e.x, e.y), fBot, e); for (const e of run.corn) item(e.x + e.y + .5, fCorn, e);
    if (run.swing) { const w = run.swing, a = w.a + (1 - 2 * w.t / w.T) * w.aci, r = w.r * .6; item(p.x + p.y + (Math.cos(a) + Math.sin(a)) * r, fPan, [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, a, w.r]); }
    for (const e of run.traps) item(depth(run, e.x, e.y) - .2, fTrap, e);
    for (const s of run.shots) item(depth(run, s.x, s.y), fShot, s);
    if (run.w.sineklik && !o.menu) { const s = D.weapons.sineklik.lv[run.w.sineklik - 1], r = s.rad * run.areaM; for (let i = 0; i < s.n; i++) { const a = run.spin + i / s.n * PI2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; item(x + y, fSwat, [x, y, a], run.areaM); } }
    item(depth(run, p.x, p.y), fKid, p, run); draw.sort((a, b) => a.k - b.k); for (const e of draw) { e.f(e); pool.push(e); } draw.length = 0;

    // Sprey
    if (run.spray && run.state === 'oyun') { const s = run.spray; for (const off of s.cift ? [0, Math.PI] : [0]) for (let i = 0; i < 3 * q; i++) { const a = s.a + off + (Math.random() - .5) * 2 * s.aci, v = s.uz * (1.7 + Math.random() * .7); part({ x: p.x + Math.cos(s.a + off) * .4, y: p.y + Math.sin(s.a + off) * .4, z: .55, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 0, t: .45, T: .45, c: 'sis', s: .5 }); } }
    for (const e of run.gas) { g.globalAlpha = Math.min(1, e.t * 2, (e.T - e.t) * 4 + .2) * (.85 + .15 * Math.sin(t * 6)); put(g, A.cloud(), px(e.x, e.y), py(e.x, e.y, .15), e.r * (.95 + .05 * Math.sin(t * 3))); } g.globalAlpha = 1;
    for (const s of run.spit) { const X = px(s.x, s.y), Y = py(s.x, s.y, .35); if (s.k === 'ag') put(g, A.web(), X, Y); else if (s.k === 'igne') put(g, A.needle(((Math.round(Math.atan2(py(Math.cos(s.a), Math.sin(s.a)), px(Math.cos(s.a), Math.sin(s.a))) / PI2 * 16) % 16) + 16) % 16), X, Y); else put(g, A.acid(), X, Y, 1 + .1 * Math.sin(t * 14)); }
    for (const e of pops) { e.t -= dt; put(g, A.popped(), px(e.x, e.y), py(e.x, e.y, .25 + (.3 - e.t) * 1.6), 1.2); } keep(pops);
    for (const b of run.bolts) { const L = b.pts.map(([x, y], i) => [px(x, y), py(x, y, i ? .3 : .7)]), Z2 = []; L.forEach((q, i) => { if (i) { const o = L[i - 1]; for (const m of [.33, .66]) Z2.push([o[0] + (q[0] - o[0]) * m + (Math.random() - .5) * .35, o[1] + (q[1] - o[1]) * m + (Math.random() - .5) * .35]); } Z2.push(q); }); A.line(g, Z2, '#4a86c8', .17); A.line(g, Z2, '#fbf6e6', .07); }
    for (const e of parts) {
      e.t -= dt; e.x += e.vx * dt; e.y += e.vy * dt; const X = px(e.x, e.y);
      if (e.c === 'sis') { const v = 1 - e.t / e.T; g.globalAlpha = Math.max(0, (1 - v) * .5); put(g, A.soft('#c9f2e2'), X, py(e.x, e.y, e.z), e.s * (.6 + v * 2)); } else { e.vz -= 11 * dt; e.z = Math.max(.02, e.z + e.vz * dt); g.globalAlpha = Math.min(1, e.t * 5); put(g, A.dot(e.c), X, py(e.x, e.y, e.z), e.s); }
    } g.globalAlpha = 1; keep(parts);
    if (!o.menu && run.state === 'oyun') { const X = px(p.x, p.y), Y = py(p.x, p.y) + .2; bar(X, Y, .95, p.hp / run.maxHp, p.hp / run.maxHp < .3 ? '#ff5a3c' : '#6cc26a'); }
    for (const n of nums) { n.t -= dt; n.z += dt * 1.1; g.globalAlpha = Math.min(1, n.t * 4); let X = px(n.x, n.y) - n.n.length * .085; const Y = py(n.x, n.y, n.z); for (const ch of n.n) { put(g, A.digit(ch, n.c), X, Y); X += n.c ? .2 : .16; } } g.globalAlpha = 1; keep(nums);

    // Gece karanlığı ve kenar gölgesi
    g.setTransform(1, 0, 0, 1, 0, 0); if (!nightC || nightC.ch !== run.ch) night(run.C, run.ch); g.imageSmoothingEnabled = true; g.drawImage(nightC.c, 0, 0, cv.width, cv.height);
    if (run.C.gece > .6) { g.setTransform(M, 0, 0, M, ox, oy); g.fillStyle = '#fdeb8a'; for (const b of run.bugs) if (seen(b.x, b.y)) for (const s of [-1, 1]) { const x = b.x + Math.cos(b.a) * b.r - Math.sin(b.a) * b.r * .35 * s, y = b.y + Math.sin(b.a) * b.r + Math.cos(b.a) * b.r * .35 * s, e = b.boss ? .16 : .07; g.fillRect(px(x, y) - e / 2, py(x, y, b.r * .5 + high(b)) - e / 2, e, e); } } // karanlıkta parlayan gözler
  }
  function night(C, ch) { const c = document.createElement('canvas'); c.width = 96; c.height = Math.max(2, Math.round(96 * H / W)); const x = c.getContext('2d'), q = x.createRadialGradient(48, c.height / 2, 14, 48, c.height / 2, Math.hypot(48, c.height / 2)), n = C.gece; q.addColorStop(0, 'rgba(26,20,48,0)'); q.addColorStop(.28, `rgba(26,20,48,${n * .2})`); q.addColorStop(.5, `rgba(24,19,46,${n * .62})`); q.addColorStop(.74, `rgba(22,18,42,${n * .94})`); q.addColorStop(1, `rgba(20,16,38,${Math.min(.95, .36 + n * .68)})`); x.fillStyle = q; x.fillRect(0, 0, 96, c.height); nightC = { c, ch }; }
  function keep(L) { let j = 0; for (let i = 0; i < L.length; i++) if (L[i].t > 0) L[j++] = L[i]; L.length = j; }

  return {
    frame, resize, cv, clear() { pops.length = parts.length = nums.length = rings.length = 0; shake = 0; cx = 1e6; },
    // Otomatik kalite: kare işleme süresi uzunsa çözünürlüğü bir kademe düşürür
    lower() { if (step < 3) { step++; resize(); return true; } return false; }, reset() { step = 0; resize(); }
  };
})();

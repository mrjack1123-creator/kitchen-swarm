// Tek bir oyunun mantığı. Çizim ve sesten habersizdir; olanları `ev` listesine yazar.
ISTILA.Run = (() => {
  const D = ISTILA.data, PI2 = Math.PI * 2, CAP = 280, GEMS = 420;
  const hyp = Math.hypot, rnd = Math.random;
  const angDiff = (a, b) => { let d = (a - b) % PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; return d; };
  const N = 34, head = new Int32Array(N * N), next = new Int32Array(CAP + 40);
  const cell = (v) => Math.max(0, Math.min(N - 1, Math.floor(v + N / 2)));

  const NUM = ['time', 'wave', 'waveT', 'acc', 'grp', 'didE', 'didB', 'lvl', 'xp', 'pend', 'chest', 'coins', 'kills', 'rerolls', 'lives', 'spin', 'shield', 'rush'];

  return class Run {
    constructor(ch, up, deneme) {
      this.deneme = !!deneme; this.ch = ch; this.C = D.chapters[ch]; this.up = up || {};
      this.box = this.C.esya.map(([t, x, y, w, d]) => ({ t, x, y, x0: x - w / 2, x1: x + w / 2, y0: y - d / 2, y1: y + d / 2 }));
      this.time = 0; this.wave = 0; this.waveT = 0; this.acc = 0; this.state = 'oyun'; this.endT = 0;
      this.lvl = 1; this.xp = 0; this.need = D.need(1); this.pend = 0; this.chest = 0;
      this.coins = 0; this.kills = 0; this.boss = null; this.id = 0; this.rerolls = this.up.secim || 0; this.lives = this.up.sans || 0;
      this.w = { terlik: 1 }; this.p = {}; this.cd = {}; this.spin = 0; this.gust = null; this.spray = null; this.swing = null;
      this.bolts = []; this.corn = []; this.gas = []; this.bots = []; this.shield = 0; this.rush = 0; this.opts = null; this.pend = this.up.canta ? 1 : 0;
      this.bugs = []; this.pool = []; this.shots = []; this.gels = []; this.traps = []; this.spit = []; this.gems = [];
      this.ev = []; this.hw = 5.6; this.hv = 13; this.dealt = {};
      this.pl = { x: 0, y: 0, hp: 100, a: Math.PI / 4, walk: 0, move: 0, inv: 0, hurt: 0, yavas: 0 };
      this.calc(); this.pl.hp = this.maxHp; this.emit('dalga', 0, 0, 0);
    }
    emit(t, x, y, a, b) { this.ev.push(t, x, y, a, b); }

    // Eşya ve kalıcı gelişimlerin toplam etkisi
    calc() {
      const p = (k) => this.p[k] || 0, u = (k) => this.up[k] || 0, old = this.maxHp || 0;
      this.dmgM = (1 + .1 * p('biber')) * (1 + .08 * u('guc')); this.cdM = 1 - .07 * p('saat'); this.areaM = 1 + .09 * p('oklava');
      this.speed = 3.2 * (1 + .07 * p('ayakkabi')) * (1 + .03 * u('hiz')); this.maxHp = 100 + 15 * p('sut') + 10 * u('can'); this.regen = .35 * p('sut');
      this.armor = p('tencere') + u('zirh'); this.pick = 1.35 * (1 + .3 * p('miknatis')) * (1 + .1 * u('toplama')); this.coinM = (1 + .08 * u('kazanc')) * this.C.odul;
      this.critC = .08 + .04 * p('buyutec') + .02 * u('kritik'); this.xpM = (1 + .08 * p('kurabiye')) * (1 + .04 * u('ogrenme')); this.durM = 1 + .1 * p('pil') + .06 * u('sure');
      this.itM = 1 + .15 * p('eldiven'); this.bigM = 1 + .08 * p('eldiven'); this.dodge = .05 * p('onluk');
      if (old && this.maxHp > old) this.pl.hp += this.maxHp - old;
    }

    /* ---- Seviye atlama ---- */
    offer() {
      const L = [], wn = Object.keys(this.w).length, pn = Object.keys(this.p).length;
      for (const id in D.weapons) {
        const lv = this.w[id] || 0;
        if (!lv && wn < D.SLOT) L.push({ k: 'w', id, lv: 1, g: wn < 2 ? 1.8 : 1 });
        else if (lv && lv < 5) L.push({ k: 'w', id, lv: lv + 1, g: 1.4 });
        else if (lv === 5 && this.p[D.weapons[id].es]) L.push({ k: 'w', id, lv: 6, g: 4 });
      }
      for (const id in D.passives) {
        const lv = this.p[id] || 0;
        if (!lv && pn < D.SLOT) L.push({ k: 'p', id, lv: 1, g: Object.keys(this.w).some((w) => D.weapons[w].es === id) ? 2 : .6 });
        else if (lv && lv < D.PMAX) L.push({ k: 'p', id, lv: lv + 1, g: 1 });
      }
      const out = [];
      while (out.length < 3 && L.length) {
        let s = 0; for (const o of L) s += o.g;
        let r = rnd() * s, i = 0; while (i < L.length - 1 && (r -= L[i].g) > 0) i++;
        out.push(L.splice(i, 1)[0]);
      }
      // Anlık güçler: arada bir üçüncü kart, yuvalar dolunca da boş kalan kartlar
      const T = ['seker', 'bomba', 'kalkan', 'can', 'altin']; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; }
      if (out.length === 3 && this.lvl > 4 && rnd() < .2) out.pop();
      while (out.length < 3) out.push({ k: 'x', id: T.pop() });
      return out;
    }
    choices() { return this.opts || (this.opts = this.offer()); }
    take(o) {
      this.opts = null;
      if (o.k === 'w') this.w[o.id] = o.lv;
      else if (o.k === 'p') this.p[o.id] = o.lv;
      else if (o.id === 'can') this.pl.hp = Math.min(this.maxHp, this.pl.hp + 40);
      else if (o.id === 'altin') this.coins += Math.round(15 * this.coinM);
      else if (o.id === 'seker') this.rush = 20;
      else if (o.id === 'kalkan') this.shield += 3;
      else { this.emit('sis', this.pl.x, this.pl.y, Math.max(this.hw, this.hv)); const p = this.pl; for (const b of this.bugs) if (!b.dead && hyp(b.x - p.x, b.y - p.y) < Math.max(this.hw, this.hv) + 1) this.hurtBug(b, 55 + this.wave * 14, 'bomba'); }
      this.calc(); if (this.chest > 0) this.chest--; else this.pend--;
    }
    gain(v) { this.xp += v * this.xpM; while (this.xp >= this.need) { this.xp -= this.need; this.lvl++; this.need = D.need(this.lvl); this.pend++; this.emit('seviye', this.pl.x, this.pl.y); } }

    /* ---- Böcek çıkışı ---- */
    edge() { // Ekranın hemen dışında, odanın içinde bir nokta
      const p = this.pl, m = 1.1, q = Math.SQRT1_2, B = D.IC - .6;
      for (let i = 0; i < 14; i++) {
        let u, v;
        if (rnd() < .68) { u = (rnd() < .5 ? -1 : 1) * (this.hw + m); v = (rnd() * 2 - 1) * this.hv * .75; } else { u = (rnd() * 2 - 1) * this.hw; v = (rnd() < .5 ? -1 : 1) * (this.hv + m); }
        const x = p.x + (u + v) * q, y = p.y + (v - u) * q;
        if (Math.abs(x) < B && Math.abs(y) < B && !this.blocked(x, y, .5)) return [x, y];
      }
      // Köşeye sıkışınca: duvar diplerinden, oyuncudan uzakta
      let best = [B, B], bd = -1;
      for (let i = 0; i < 8; i++) { const t = (rnd() * 2 - 1) * B, s = rnd() < .5 ? -B : B, c = rnd() < .5 ? [t, s] : [s, t], d = hyp(c[0] - p.x, c[1] - p.y); if (d > 6 && (bd < 0 || d < bd)) { bd = d; best = c; } }
      return best;
    }
    blocked(x, y, r) { for (const b of this.box) if (x > b.x0 - r && x < b.x1 + r && y > b.y0 - r && y < b.y1 + r) return true; return false; }
    spawn(type, x, y, o = {}) {
      if (this.bugs.length >= CAP + (o.boss ? 20 : 0)) return null;
      const T = D.bugs[type], b = this.pool.pop() || {}, el = !!o.elit, ilk = Math.min(1, this.wave / 5), k = (1 + (this.C.can - 1) * ilk) * (1 + this.wave * this.C.artis) * (o.guc || 1); // bölüm zorluğu ilk dalgalarda yavaşça açılır
      b.t = type; b.T = T; b.x = x; b.y = y; b.elit = el; b.boss = T.patron || null; b.s = el ? 1.65 : 1; b.r = T.r * b.s;
      b.hp = b.max = T.hp * (b.boss ? this.C.can * (o.guc || 1) : k) * (el ? 9 : 1); b.sp = T.sp * (.9 + rnd() * .2) * (el ? .92 : 1); b.dmg = T.dmg * (1 + this.ch * .09 * ilk) * (el ? 1.5 : 1);
      b.a = Math.atan2(this.pl.y - y, this.pl.x - x); b.anim = rnd() * 4; b.hit = 0; b.slow = 0; b.kx = 0; b.ky = 0; b.cd = 0; b.h1 = 0; b.h2 = 0; b.ph = rnd() * 9; b.side = rnd() < .5 ? -1 : 1; b.stuck = 0; b.dead = false; b.id = ++this.id;
      b.st = 'yuru'; b.tm = b.boss ? 2.5 : T.huy === 'donus' ? 11 : .6 + rnd() * 2; b.tm2 = 4; b.da = 0; b.z = 0; b.don = 0;
      this.bugs.push(b); return b;
    }
    spawner(dt) {
      const W = this.C.dalga[this.wave]; let n = 0; for (const b of this.bugs) if (!b.boss) n++;
      this.acc += dt * W.hiz * (1 + this.wave * D.YOGUN) * (n < 8 + this.wave * 4 ? 1.6 : 1);
      if (this.acc < this.grp) return;
      this.acc -= this.grp; let s = 0, t = 'karinca'; for (const k in W.kar) s += W.kar[k];
      let r = rnd() * s; for (const k in W.kar) { r -= W.kar[k]; if (r <= 0) { t = k; break; } }
      const g = Math.max(1, Math.round(this.grp * (D.bugs[t].grup || .55))), [x, y] = this.edge();
      if (g !== this.grp) this.acc += (this.grp - g) * .35;
      for (let i = 0; i < g; i++) { const a = rnd() * PI2, d = Math.sqrt(i) * .42; this.spawn(t, x + Math.cos(a) * d, y + Math.sin(a) * d); }
      this.grp = 3 + Math.floor(rnd() * (4 + this.wave * .5));
    }
    waves(dt) {
      if (!this.grp) this.grp = 4;
      const W = this.C.dalga[this.wave]; this.waveT += dt;
      if (W.elit && !this.didE && this.waveT > 6) { this.didE = true; const [x, y] = this.edge(); this.spawn(W.elit, x, y, { elit: true }); this.emit('elit', x, y); }
      if (W.patron && !this.didB && this.waveT > 3) { this.didB = true; const [x, y] = this.edge(); this.boss = this.spawn(W.patron, x, y, { boss: true, guc: W.guc }); this.emit('patron', x, y, W.patron); }
      if (W.son) { if (this.didB && this.boss && this.boss.dead) this.finish(true); } else if (this.waveT >= this.C.sure) { this.wave++; this.waveT = 0; this.didE = this.didB = false; this.emit('dalga', 0, 0, this.wave); }
      this.spawner(dt);
    }
    finish(win) {
      if (this.state !== 'oyun') return;
      this.state = win ? 'kazandi' : 'kaybetti'; this.endT = 0;
      if (win) { for (const b of this.bugs) if (!b.dead) this.kill(b, true); for (const g of this.gems) if (g.k === 'altin') { this.coins += g.v; g.v = 0; } this.spit.length = this.gas.length = 0; }
      this.bonus = Math.round((this.wave * 9 + (win ? 70 : 0)) * this.coinM); this.coins = Math.round(this.coins) + this.bonus; this.emit(win ? 'zafer' : 'yenilgi', this.pl.x, this.pl.y);
    }

    /* ---- Hasar ---- */
    hurtBug(b, dmg, src, ax = 0, ay = 0) {
      if (b.dead) return;
      const crit = rnd() < this.critC; let d = dmg * this.dmgM * (b.boss || b.elit ? this.bigM : 1) * (crit ? 2 : 1); d = Math.max(1, d - (b.T.zirh || 0));
      const real = Math.min(d, b.hp); this.dealt[src] = (this.dealt[src] || 0) + real;
      b.hp -= d; b.hit = .12; b.kx += ax * b.T.itme * this.itM; b.ky += ay * b.T.itme * this.itM; this.emit('vurus', b.x, b.y, d, crit);
      if (b.hp <= 0) this.kill(b);
    }
    kill(b, quiet) {
      b.dead = true; this.kills++; this.emit('olum', b.x, b.y, b.t, b.r); if (quiet) return;
      if (b.T.huy === 'gaz') this.gas.push({ x: b.x, y: b.y, r: b.elit ? 1.7 : 1.05, t: 3.2, T: 3.2, tick: .5 });
      if (b.boss) { for (let i = 0; i < 12; i++) this.drop('exp', b.x, b.y, b.T.xp / 12, 1.4); for (let i = 0; i < 5; i++) this.drop('altin', b.x, b.y, 5 * this.coinM, 1.5); this.drop('kutu', b.x, b.y, 1, .3); this.drop('sut', b.x, b.y, 35, 1.2); if (this.boss === b && !this.C.dalga[this.wave].son) this.boss = null; } else if (b.elit) { for (let i = 0; i < 4; i++) this.drop('exp', b.x, b.y, b.T.xp * 1.5, .7); this.drop('altin', b.x, b.y, 6 * this.coinM, .7); this.drop('kutu', b.x, b.y, 1, .2); } else {
        this.drop('exp', b.x, b.y, b.T.xp, .1); const r = rnd();
        if (r < .04) this.drop('altin', b.x, b.y, this.coinM, .3); else if (r < .05) this.drop('sut', b.x, b.y, 18, .3); else if (r < .0525) this.drop('cekim', b.x, b.y, 1, .3);
      }
    }
    drop(k, x, y, v, sp) {
      x += (rnd() - .5) * 2 * sp; y += (rnd() - .5) * 2 * sp; const B = D.IC - .3; x = Math.max(-B, Math.min(B, x)); y = Math.max(-B, Math.min(B, y));
      if (this.gems.length >= GEMS && k === 'exp') { const g = this.gems[Math.floor(rnd() * GEMS)]; if (g.k === 'exp') { g.v += v; return; } }
      this.gems.push({ k, x, y, v, t: 0, on: false, sp: 0 });
    }
    hurtPlayer(d) {
      const p = this.pl; if (p.inv > 0 || this.state !== 'oyun') return;
      if (this.shield > 0) { this.shield--; p.inv = .7; this.emit('kalkan', p.x, p.y); return; }
      if (rnd() < this.dodge) { p.inv = .3; this.emit('sav', p.x, p.y); return; }
      d = Math.max(1, d - this.armor); p.hp -= d; p.inv = .28; p.hurt = .3; this.emit('yara', p.x, p.y, d);
      if (p.hp <= 0) {
        if (this.lives > 0) { this.lives--; p.hp = this.maxHp * .5; p.inv = 2.5; for (const b of this.bugs) { const dx = b.x - p.x, dy = b.y - p.y, l = hyp(dx, dy) || 1; if (l < 5) { b.kx += dx / l * 12 * b.T.itme; b.ky += dy / l * 12 * b.T.itme; } } this.emit('kalkis', p.x, p.y); } else { p.hp = 0; this.finish(false); }
      }
    }

    /* ---- Çarpışma ---- */
    solve(o, r) { // Daireyi eşyaların ve duvarların dışına iter; iterse true döner
      let hit = false; const B = D.IC - r;
      for (let again = 0; again < 3; again++) { let moved = false; for (const b of this.box) { // yan yana eşyalar için birkaç tur
        const cx = Math.max(b.x0, Math.min(b.x1, o.x)), cy = Math.max(b.y0, Math.min(b.y1, o.y)); let dx = o.x - cx, dy = o.y - cy; const d2 = dx * dx + dy * dy;
        if (d2 >= r * r - 1e-7) continue; hit = moved = true;
        if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; o.x += dx * k; o.y += dy * k; this.nx = dx / d; this.ny = dy / d; } else { const l = o.x - b.x0, R = b.x1 - o.x, t = o.y - b.y0, f = b.y1 - o.y, m = Math.min(l, R, t, f); this.nx = this.ny = 0; if (m === l) { o.x = b.x0 - r; this.nx = -1; } else if (m === R) { o.x = b.x1 + r; this.nx = 1; } else if (m === t) { o.y = b.y0 - r; this.ny = -1; } else { o.y = b.y1 + r; this.ny = 1; } }
      } if (!moved) break; }
      if (o.x < -B) { o.x = -B; hit = true; this.nx = 1; this.ny = 0; } else if (o.x > B) { o.x = B; hit = true; this.nx = -1; this.ny = 0; }
      if (o.y < -B) { o.y = -B; hit = true; this.nx = 0; this.ny = 1; } else if (o.y > B) { o.y = B; hit = true; this.nx = 0; this.ny = -1; }
      return hit;
    }
    wall(o, r) { const B = D.IC - r; o.x = Math.max(-B, Math.min(B, o.x)); o.y = Math.max(-B, Math.min(B, o.y)); return false; }
    index() { head.fill(-1); const L = this.bugs; for (let i = 0; i < L.length; i++) { const c = cell(L[i].x) + cell(L[i].y) * N; next[i] = head[c]; head[c] = i; } }
    near(x, y, r, fn) {
      const m = r + 1.2, x0 = cell(x - m), x1 = cell(x + m), y0 = cell(y - m), y1 = cell(y + m);
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = head[i + j * N]; k >= 0; k = next[k]) { const b = this.bugs[k]; if (b.dead) continue; const dx = b.x - x, dy = b.y - y, R = r + b.r; if (dx * dx + dy * dy < R * R && fn(b, dx, dy) === false) return; }
    }
    closest(max, skip) { let best = null, bd = max * max; const p = this.pl; for (const b of this.bugs) { if (b.dead || (skip && skip.includes(b))) continue; const d = (b.x - p.x) ** 2 + (b.y - p.y) ** 2; if (d < bd) { bd = d; best = b; } } return best; }

    /* ---- Ana adım. inx, iny: dünya eksenlerinde hareket isteği (uzunluk <= 1) ---- */
    step(dt, inx, iny) {
      if (this.state !== 'oyun') { this.endT += dt; for (const b of this.bugs) b.hit = 0; this.bugs = this.bugs.filter((b) => !b.dead); this.shots.length = this.bolts.length = this.corn.length = 0; this.spray = this.gust = this.swing = null; return; }
      this.time += dt; const p = this.pl, m = hyp(inx, iny);
      p.inv -= dt; p.hurt -= dt; p.yavas -= dt; this.rush = Math.max(0, this.rush - dt); const hz = this.speed * (this.rush > 0 ? 1.25 : 1) * (p.yavas > 0 ? .5 : 1); p.hp = Math.min(this.maxHp, p.hp + this.regen * dt); p.move = m;
      if (m > .05) { p.x += inx * hz * dt; p.y += iny * hz * dt; p.a = Math.atan2(iny, inx); p.walk += dt * m * 11; this.solve(p, .3); }
      this.waves(dt); if (this.state !== 'oyun') return;
      this.index(); this.moveBugs(dt); this.weapons(dt); this.projectiles(dt); this.collect(dt);
      let j = 0; for (let i = 0; i < this.bugs.length; i++) { const b = this.bugs[i]; if (b.dead) { if (this.pool.length < 200 && b !== this.boss) this.pool.push(b); } else this.bugs[j++] = b; } this.bugs.length = j;
    }

    moveBugs(dt) {
      const p = this.pl, L = this.bugs, far = Math.max(12, this.hv * 1.45);
      for (let i = 0; i < L.length; i++) {
        const b = L[i]; if (b.dead) continue;
        let dx = p.x - b.x, dy = p.y - b.y; const d = hyp(dx, dy) || .001; dx /= d; dy /= d;
        b.hit -= dt; b.cd -= dt; b.h1 -= dt; b.h2 -= dt; b.slow -= dt;
        if (b.boss) this.bossAI(b, dt, dx, dy, d);
        else {
          if (d > far && !b.elit) { const [x, y] = this.edge(); b.x = x; b.y = y; continue; } // geride kalan sürü başka yerden gelir
          const h = b.T.huy, slow = b.slow > 0 ? .35 : b.don > 0 ? .55 : 1; b.don -= dt; b.tm -= dt; let sp = b.sp * slow, a = Math.atan2(dy, dx) + Math.sin(this.time * 2.2 + b.ph) * (d > 2 ? .35 : .05), go = true;
          if (h === 'atak') sp *= Math.sin(this.time * 2.6 + b.ph) > .2 ? 1.75 : .5;
          else if (h === 'kivril') a += Math.sin(this.time * 5 + b.ph) * (d > 1.6 ? .75 : .2);
          else if (h === 'zip') { if (b.st === 'zip') { b.z = Math.sin(Math.max(0, b.tm) / .45 * Math.PI) * .9; b.x += Math.cos(b.a) * 7 * slow * dt; b.y += Math.sin(b.a) * 7 * slow * dt; go = false; if (b.tm <= 0) { b.st = 'yuru'; b.z = 0; b.tm = .7 + rnd() * .9; } } else if (b.tm <= 0 && d < 7) { b.st = 'zip'; b.tm = .45; b.a = Math.atan2(dy, dx) + (rnd() - .5) * .5; } } else if (h === 'nisan') {
            if (d < b.T.menzil) { if (b.T.ucar) a += Math.PI / 2 * b.side; else sp *= d < b.T.menzil * .6 ? 1 : .12; }
            if (b.tm <= 0 && d < b.T.menzil + 1.2 && this.spit.length < 70) { b.tm = 2.4 + rnd() * 1.6; const ag = b.T.atis === 'ag'; this.spit.push({ k: b.T.atis, x: b.x, y: b.y, a: Math.atan2(dy, dx), sp: ag ? 3.8 : 4.6, t: 2, dmg: b.dmg * (ag ? .45 : .8) }); this.emit('atis', b.x, b.y); }
          } else if (h === 'dal') {
            if (b.st === 'hazir') { b.a += angDiff(b.da, b.a) * Math.min(1, dt * 14); b.anim += dt * 12; go = false; if (b.tm <= 0) { b.st = 'hucum'; b.tm = .42; b.a = b.da; } } else if (b.st === 'hucum') { b.x += Math.cos(b.a) * 8.5 * slow * dt; b.y += Math.sin(b.a) * 8.5 * slow * dt; b.anim += dt * 14; go = false; if (b.tm <= 0) { b.st = 'yuru'; b.tm = 1.8 + rnd() * 1.6; } } else if (b.tm <= 0 && d < 4.6) { b.st = 'hazir'; b.tm = .5; b.da = Math.atan2(dy, dx); }
          } else if (h === 'donus' && b.tm <= 0) { const k = b.hp / b.max, w = D.bugs.sinek; b.max *= w.hp / b.T.hp; b.hp = b.max * k; b.sp = w.sp; b.dmg *= w.dmg / b.T.dmg; b.t = 'sinek'; b.T = w; b.r = w.r * b.s; this.emit('donus', b.x, b.y); }
          if (go) {
            if (b.stuck > 0) { b.stuck -= dt; a = b.sa; }
            b.a += angDiff(a, b.a) * Math.min(1, dt * 9); const mv = Math.max(.25, Math.cos(angDiff(a, b.a)));
            b.x += Math.cos(b.a) * sp * mv * dt; b.y += Math.sin(b.a) * sp * mv * dt; b.anim += (b.T.ucar ? 3 : sp) * dt * 7;
          }
        }        // Sürü birbirinin üstüne binmesin
        const ci = cell(b.x), cj = cell(b.y); let sx = 0, sy = 0, c = 0;
        for (let v = Math.max(0, cj - 1); v <= Math.min(N - 1, cj + 1) && c < 8; v++) for (let u = Math.max(0, ci - 1); u <= Math.min(N - 1, ci + 1); u++) for (let k = head[u + v * N]; k >= 0; k = next[k]) {
          if (k === i) continue; const o = L[k]; if (o.dead) continue; const ex = b.x - o.x, ey = b.y - o.y, R = (b.r + o.r) * .92, q = ex * ex + ey * ey;
          if (q < R * R && q > 1e-6) { const l = Math.sqrt(q), w = (R - l) / l * (o.r / (o.r + b.r)); sx += ex * w; sy += ey * w; c++; }
        }
        if (!b.boss) { b.x += sx * .7; b.y += sy * .7; }
        b.x += b.kx * dt; b.y += b.ky * dt; const f = Math.exp(-7 * dt); b.kx *= f; b.ky *= f;
        if (b.T.ucar || b.z > 0) this.wall(b, b.r); else if (this.solve(b, b.r) && (!b.boss || b.st === 'yuru') && !(b.stuck > 0) && this.nx * dx + this.ny * dy < -.35) { b.stuck = b.boss ? .6 : .35; b.sa = Math.atan2(this.nx * b.side, -this.ny * b.side); if (rnd() < .08) b.side *= -1; } // eşyanın çevresinden dolaş
        if (d < b.r + .34 && b.cd <= 0) { b.cd = .6; this.hurtPlayer(b.dmg); }
      }
    }
    bossAI(b, dt, dx, dy, d) {
      const go = (sp) => { b.x += Math.cos(b.a) * sp * dt; b.y += Math.sin(b.a) * sp * dt; b.anim += (b.T.ucar ? 5 : sp * 3.2) * dt; }, to = Math.atan2(dy, dx), slow = b.slow > 0 ? .7 : 1, rage = b.hp < b.max * .4 ? 1.35 : 1; b.tm -= dt; b.tm2 -= dt; b.stuck -= dt;
      const spit = (a, sp, k, m) => this.spit.push({ k, x: b.x, y: b.y, a, sp, t: 4.5, dmg: b.dmg * m });
      const act = ([k, x, y]) => { // hamleler data.js'teki tablodan gelir
        if (k === 'halka') { const o = rnd() * PI2, n = x + Math.min(4, this.ch >> 1); for (let i = 0; i < n; i++) spit(o + i / n * PI2, 2.8, 'asit', .55); this.emit('tukur', b.x, b.y); } else if (k === 'ag') { for (let i = 0; i < x; i++) spit(to + (i - (x - 1) / 2) * .3, 4, 'ag', .5); this.emit('tukur', b.x, b.y); } else if (k === 'cagri') { for (let i = 0; i < y; i++) { const a = rnd() * PI2; this.spawn(x, b.x + Math.cos(a) * (b.r + .4), b.y + Math.sin(a) * (b.r + .4)); } this.emit('cagri', b.x, b.y); } else { b.st = 'hazir'; b.tm = .85; b.da = to; b.hz = x; this.emit('uyari', b.x, b.y); }
      };
      if (b.st === 'yuru') {
        b.a += angDiff(b.stuck > 0 ? b.sa : to, b.a) * Math.min(1, dt * (b.stuck > 0 ? 8 : 3)); go(b.sp * slow * rage * (d > 9 ? 1.9 : 1)); const [m1, m2] = b.T.hamle;
        if (b.tm2 <= 0) { b.tm2 = m2[m2.length - 1] / rage; act(m2); }
        if (b.tm <= 0 && d < 9) { b.tm = m1[m1.length - 1] / rage; act(m1); }
      } else if (b.st === 'hazir') { b.a += angDiff(b.da, b.a) * Math.min(1, dt * 12); b.anim += dt * 6; if (b.tm <= 0) { b.st = 'hucum'; b.tm = .75; b.a = b.da; this.emit('hucum', b.x, b.y); } } else { go(b.hz || 8); if (b.tm <= 0) { b.st = 'yuru'; b.tm = b.T.hamle[0][2] / rage; } }
    }
    /* ---- Silahlar ---- */
    weapons(dt) {
      const p = this.pl, cdr = (id, c) => { this.cd[id] = c * this.cdM * (this.rush > 0 ? .65 : 1); }, A = this.areaM;
      for (const id in this.w) {
        const s = D.weapons[id].lv[this.w[id] - 1]; this.cd[id] = (this.cd[id] || 0) - dt; const ready = this.cd[id] <= 0;
        if (id === 'terlik' && ready) {
          const got = []; for (let i = 0; i < s.n; i++) { const b = this.closest(8, got); if (b) got.push(b); }
          if (!got.length) continue; cdr(id, s.cd);
          for (let i = 0; i < s.n; i++) { const b = got[i % got.length], a = Math.atan2(b.y - p.y, b.x - p.x) + (i >= got.length ? (i - got.length + 1) * .22 * (i % 2 ? 1 : -1) : 0); this.shots.push({ k: 'terlik', x: p.x, y: p.y, a, sp: 9.5, t: s.geri ? 1.3 : 1.05, dmg: s.dmg, del: s.del, geri: s.geri, r: .26 * A, hit: [] }); }
          this.emit('at', p.x, p.y);
        } else if (id === 'sprey') {
          if (this.spray) { const S = this.spray; S.t -= dt; S.tick -= dt; const b = this.closest(s.uz * A + 1.5); if (b) S.a += angDiff(Math.atan2(b.y - p.y, b.x - p.x), S.a) * Math.min(1, dt * 5); S.uz = s.uz * A; S.aci = s.aci; S.cift = s.cift; if (S.tick <= 0) { S.tick += .2; this.near(p.x, p.y, S.uz, (e, ex, ey) => { const q = Math.atan2(ey, ex), w = S.aci + Math.min(.6, e.r / (hyp(ex, ey) + .1)); if (Math.abs(angDiff(q, S.a)) < w || (S.cift && Math.abs(angDiff(q, S.a + Math.PI)) < w)) this.hurtBug(e, s.dmg, id); }); } if (S.t <= 0) { this.spray = null; cdr(id, s.cd); } } else if (ready) { const b = this.closest(s.uz * A + .6); if (b) { this.spray = { a: Math.atan2(b.y - p.y, b.x - p.x), t: s.sure * this.durM, tick: 0, uz: s.uz * A, aci: s.aci, cift: s.cift }; this.emit('fis', p.x, p.y, s.sure); } }
        } else if (id === 'sineklik') {
          this.spin += s.hiz * dt; const R = s.rad * A; for (let i = 0; i < s.n; i++) { const a = this.spin + i / s.n * PI2, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R; this.near(x, y, .5 * A, (e) => { if (e.h1 <= 0) { e.h1 = this.w.sineklik === 6 ? .25 : .45; const l = hyp(e.x - p.x, e.y - p.y) || 1; this.hurtBug(e, s.dmg, id, (e.x - p.x) / l * 3, (e.y - p.y) / l * 3); } }); }
        } else if (id === 'jel' && ready) {
          cdr(id, s.cd); for (let i = 0; i < s.n; i++) { const b = this.randomNear(5.5), a = rnd() * PI2, q = b ? .3 : 2; const x = (b ? b.x : p.x) + Math.cos(a) * q, y = (b ? b.y : p.y) + Math.sin(a) * q; this.gels.push({ x, y, r: s.r * A, t: s.sure * this.durM, T: s.sure * this.durM, tick: 0, dmg: s.dmg, asit: this.w.jel === 6, ph: rnd() * 6 }); } this.emit('jel', p.x, p.y);
        } else if (id === 'kapan' && ready) {
          cdr(id, s.cd); for (let i = 0; i < s.n; i++) { const b = this.randomNear(5), a = rnd() * PI2, k = b ? .72 : 0; let x = p.x + (b ? (b.x - p.x) * k : Math.cos(a) * 1.8), y = p.y + (b ? (b.y - p.y) * k : Math.sin(a) * 1.8); this.traps.push({ x, y, r: s.r * A, t: 0, dmg: s.dmg }); } this.emit('kur', p.x, p.y);
        } else if (id === 'limon' && ready) {
          cdr(id, s.cd); const o = rnd() * PI2, b = this.closest(7); for (let i = 0; i < s.n; i++) this.shots.push({ k: 'limon', x: p.x, y: p.y, a: (b ? Math.atan2(b.y - p.y, b.x - p.x) : o) + i / s.n * PI2, sp: s.hiz, t: s.sure * this.durM, dmg: s.dmg, r: .32 * A, rot: 0 }); this.emit('at', p.x, p.y);
        } else if (id === 'fan') {
          if (this.gust) { const g = this.gust, R0 = g.r; g.r += dt * 11; this.near(p.x, p.y, g.r, (e, ex, ey) => { if (e.gid === g.id && e.gb === e.id) return; const l = hyp(ex, ey) || 1; if (l > g.max + e.r) return; e.gid = g.id; e.gb = e.id; this.hurtBug(e, s.dmg, id, ex / l * s.it * 1.6, ey / l * s.it * 1.6); }); for (const q of this.spit) { const l = hyp(q.x - p.x, q.y - p.y); if (l < g.r && l > R0 - .6) q.t = 0; } if (g.r >= g.max) this.gust = null; } else if (ready && this.closest(s.r * A)) { cdr(id, s.cd); this.gust = { id: ++this.id, r: .4, max: s.r * A }; this.emit('ruzgar', p.x, p.y); }
        } else if (id === 'tava' && ready) {
          const b = this.closest(s.r * A + .5); if (!b) continue; cdr(id, s.cd); const R = s.r * A, a = Math.atan2(b.y - p.y, b.x - p.x); this.swing = { a, t: .26, T: .26, r: R, aci: Math.min(Math.PI, s.aci) }; this.emit('tava', p.x, p.y);
          this.near(p.x, p.y, R, (e, x, y) => { const l = hyp(x, y) || 1; if (Math.abs(angDiff(Math.atan2(y, x), a)) < s.aci + e.r / l) this.hurtBug(e, s.dmg, id, x / l * 8, y / l * 8); });
        } else if (id === 'raket' && ready) {
          const used = []; let first = this.closest(5.5); if (!first) continue; cdr(id, s.cd);
          for (let z = 0; z < s.z && first; z++) { const pts = [[p.x, p.y]]; let c = first; for (let i = 0; i < s.n && c; i++) { used.push(c); pts.push([c.x, c.y]); if (s.don) c.don = 1.2; const cx = c.x, cy = c.y; this.hurtBug(c, s.dmg, id); let best = null, bd = 2.8 * 2.8; for (const b of this.bugs) { if (b.dead || used.includes(b)) continue; const q = (b.x - cx) ** 2 + (b.y - cy) ** 2; if (q < bd) { bd = q; best = b; } } c = best; } this.bolts.push({ pts, t: .16 }); first = this.closest(5.5, used); }
          this.emit('simsek', p.x, p.y);
        } else if (id === 'misir' && ready) {
          cdr(id, s.cd); for (let i = 0; i < s.n; i++) { const b = i % 2 ? null : this.randomNear(4.5), a = rnd() * PI2, q = .8 + rnd() * 2.6; this.corn.push({ x: b ? b.x : p.x + Math.cos(a) * q, y: b ? b.y : p.y + Math.sin(a) * q, sx: p.x, sy: p.y, t: .45 + i * .05, T: .45 + i * .05, r: s.r * A, dmg: s.dmg }); } this.emit('at', p.x, p.y);
        } else if (id === 'tuz' && ready) {
          const b = this.closest(4); if (!b) continue; cdr(id, s.cd); const a = Math.atan2(b.y - p.y, b.x - p.x); for (let i = 0; i < s.n; i++) this.shots.push({ k: 'tuz', x: p.x, y: p.y, a: a + (i / (s.n - 1) * 2 - 1) * s.aci, sp: 8 + rnd() * 2, t: .3 * A + rnd() * .1, dmg: s.dmg, r: .2 * A, hit: [] }); this.emit('tuz', p.x, p.y);
        } else if (id === 'supurge') {
          while (this.bots.length < s.n) { const a = rnd() * PI2; this.bots.push({ x: p.x + Math.cos(a), y: p.y + Math.sin(a), a, t: 0, tick: 0, hx: p.x, hy: p.y }); }
          for (const o of this.bots) {
            o.t -= dt; o.tick -= dt; o.r = s.r * A; const far = hyp(o.x - p.x, o.y - p.y); if (o.t <= 0 || far > 6.5) { o.t = .7 + rnd() * .5; const b = far > 6.5 ? null : this.randomNear(4.5); o.hx = b ? b.x : p.x + (rnd() - .5) * 4; o.hy = b ? b.y : p.y + (rnd() - .5) * 4; }
            o.a += angDiff(Math.atan2(o.hy - o.y, o.hx - o.x), o.a) * Math.min(1, dt * 6); o.x += Math.cos(o.a) * s.hiz * dt; o.y += Math.sin(o.a) * s.hiz * dt; if (this.solve(o, .32)) { o.t = Math.min(o.t, .2); o.a += dt * 5; }
            if (o.tick <= 0) { o.tick += .35; this.near(o.x, o.y, o.r, (e, x, y) => { if (e.T.ucar && !e.boss) return; const l = hyp(x, y) || 1; this.hurtBug(e, s.dmg, id, x / l * 1.5, y / l * 1.5); }); }
            for (const g of this.gems) if (!g.on && g.k === 'exp' && (g.x - o.x) ** 2 + (g.y - o.y) ** 2 < .7) g.on = true;
          }
        }
      }
    }
    randomNear(R) { let c = 0, out = null; const p = this.pl; for (const b of this.bugs) if (!b.dead && (b.x - p.x) ** 2 + (b.y - p.y) ** 2 < R * R && rnd() * ++c < 1) out = b; return out; }

    projectiles(dt) {
      const p = this.pl;
      for (const s of this.shots) {
        s.t -= dt;
        if (s.k === 'terlik') {
          if (s.geri && s.t < .65) { if (!s.back) { s.back = true; s.hit.length = 0; } const dx = p.x - s.x, dy = p.y - s.y; s.a = Math.atan2(dy, dx); s.t = Math.max(s.t, .1); if (hyp(dx, dy) < .5) { s.t = 0; continue; } }
          s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt;
          this.near(s.x, s.y, s.r, (b) => { if (s.hit.includes(b.id)) return; s.hit.push(b.id); this.hurtBug(b, s.dmg, 'terlik', Math.cos(s.a) * 3.2, Math.sin(s.a) * 3.2); if (--s.del <= 0) { s.t = 0; return false; } });
          if (!s.geri && this.blocked(s.x, s.y, 0)) s.t = 0;
        } else if (s.k === 'tuz') {
          s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt; this.near(s.x, s.y, s.r, (b) => { if (s.hit.includes(b.id)) return; s.hit.push(b.id); b.don = .8; this.hurtBug(b, s.dmg, 'tuz', Math.cos(s.a) * 1.5, Math.sin(s.a) * 1.5); });
        } else {
          s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt; s.rot += dt * s.sp * 2.4;
          let vx = Math.cos(s.a), vy = Math.sin(s.a), hit = this.solve(s, s.r), nx = this.nx, ny = this.ny;
          if (!hit) { const q = Math.SQRT1_2, u = (s.x - p.x - s.y + p.y) * q, v = (s.x - p.x + s.y - p.y) * q, H = Math.min(this.hv * .8, 9), W = this.hw - .5; if (Math.abs(u) > W) { hit = true; const g = -Math.sign(u); nx = g * q; ny = -g * q; } else if (Math.abs(v) > H) { hit = true; const g = -Math.sign(v); nx = g * q; ny = g * q; } }
          if (hit) { const d = vx * nx + vy * ny; if (d < 0) { vx -= 2 * d * nx; vy -= 2 * d * ny; s.a = Math.atan2(vy, vx); this.emit('sek', s.x, s.y); } }
          this.near(s.x, s.y, s.r, (b) => { if (b.h2 <= 0) { b.h2 = .3; this.hurtBug(b, s.dmg, 'limon', vx * 3, vy * 3); } });
        }
      }
      for (const g of this.gels) { g.t -= dt; g.tick -= dt; const hit = g.tick <= 0; if (hit) g.tick += .4; this.near(g.x, g.y, g.r * .85, (b) => { if (b.T.ucar) return; b.slow = .12; if (hit) this.hurtBug(b, g.dmg, 'jel'); }); }
      for (const t of this.traps) { t.t += dt; if (t.done) continue; if (t.t > .4) { let go = t.t > 6; if (!go) this.near(t.x, t.y, .35, (b) => { if (b.T.ucar) return; go = true; return false; }); if (go) { t.done = true; t.end = t.t + .35; this.emit('kapan', t.x, t.y, t.r); this.near(t.x, t.y, t.r, (b, x, y) => { const l = hyp(x, y) || 1; this.hurtBug(b, t.dmg, 'kapan', x / l * 4, y / l * 4); }); } } }
      if (this.swing && (this.swing.t -= dt) <= 0) this.swing = null; for (const b of this.bolts) b.t -= dt;
      for (const c of this.corn) { c.t -= dt; if (c.t <= 0) { this.emit('patla', c.x, c.y, c.r); this.near(c.x, c.y, c.r, (b, x, y) => { const l = hyp(x, y) || 1; this.hurtBug(b, c.dmg, 'misir', x / l * 3, y / l * 3); }); } }
      for (const g of this.gas) { g.t -= dt; g.tick -= dt; if (g.tick <= 0 && g.t > .3) { g.tick += .5; if (hyp(g.x - p.x, g.y - p.y) < g.r + .1) this.hurtPlayer(3 + this.ch * .5); } }
      for (const s of this.spit) { s.t -= dt; s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt; if (hyp(s.x - p.x, s.y - p.y) < .48) { if (s.k === 'ag' && this.shield < 1 && p.inv <= 0) { p.yavas = 1.5; this.emit('ag', p.x, p.y); } this.hurtPlayer(s.dmg); s.t = 0; } else if (this.blocked(s.x, s.y, 0) || Math.abs(s.x) > D.IC || Math.abs(s.y) > D.IC) s.t = 0; }
      const live = (L, ok) => { let j = 0; for (let i = 0; i < L.length; i++) if (ok(L[i])) L[j++] = L[i]; L.length = j; };
      live(this.shots, (s) => s.t > 0); live(this.gels, (s) => s.t > 0); live(this.spit, (s) => s.t > 0); live(this.traps, (t) => !t.done || t.t < t.end); live(this.bolts, (b) => b.t > 0); live(this.corn, (c) => c.t > 0); live(this.gas, (g) => g.t > 0);
    }
    /* ---- Yarım kalan oyunu saklama ve geri açma ---- */
    snap() {
      const r = (v) => Math.round(v * 100) / 100, o = { ch: this.ch, deneme: this.deneme, up: this.up, w: this.w, p: this.p, dealt: this.dealt, opts: this.opts, n: {} };
      for (const k of NUM) o.n[k] = r(+this[k] || 0); const p = this.pl; o.pl = [r(p.x), r(p.y), r(p.hp), r(p.a)];
      o.bugs = this.bugs.filter((b) => !b.dead).map((b) => [b.t, r(b.x), r(b.y), r(b.hp), r(b.max), r(b.sp), r(b.dmg), b.elit ? 1 : 0, b === this.boss ? 1 : 0]); o.gems = this.gems.map((g) => [g.k, r(g.x), r(g.y), r(g.v)]); return o;
    }
    static from(o) { // Bozuk kayıtta hata fırlatır; çağıran yeni oyuna döner
      const ok = (v, lo = -1e7, hi = 1e7) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw new Error('kayit'); return v; }, own = (T, k) => { if (!Object.prototype.hasOwnProperty.call(T, k)) throw new Error('kayit'); return k; };
      if (!D.chapters[ok(o.ch, 0, 99)]) throw new Error('kayit'); const up = {}; for (const k in D.shop) up[k] = Math.floor(ok(o.up[k] || 0, 0, D.shop[k].max)); const r = new Run(o.ch, up, o.deneme === true); r.ev.length = 0;
      r.w = {}; r.p = {}; for (const k in o.w) r.w[own(D.weapons, k)] = Math.floor(ok(o.w[k], 1, 6)); for (const k in o.p) r.p[own(D.passives, k)] = Math.floor(ok(o.p[k], 1, D.PMAX)); if (Object.keys(r.w).length > D.SLOT || Object.keys(r.p).length > D.SLOT) throw new Error('kayit');
      for (const k of NUM) r[k] = ok(o.n[k], 0); r.didE = !!r.didE; r.didB = !!r.didB; if (r.wave >= r.C.dalga.length) throw new Error('kayit'); for (const k in o.dealt) if (D.weapons[k] || k === 'bomba') r.dealt[k] = ok(o.dealt[k], 0, 1e12);
      r.calc(); r.need = D.need(r.lvl); const L = D.IC; [r.pl.x, r.pl.y] = [ok(o.pl[0], -L, L), ok(o.pl[1], -L, L)]; r.pl.hp = Math.min(r.maxHp, ok(o.pl[2], .01)); r.pl.a = ok(o.pl[3]);
      for (const b of o.bugs.slice(0, CAP + 20)) { const T = D.bugs[own(D.bugs, b[0])], e = r.spawn(b[0], ok(b[1], -L, L), ok(b[2], -L, L), { elit: !!b[7], boss: !!T.patron }); if (!e) continue; e.max = ok(b[4], .01); e.hp = Math.min(e.max, ok(b[3], .01)); e.sp = ok(b[5], 0, 20); e.dmg = ok(b[6], 0, 999); if (b[8]) r.boss = e; }
      for (const g of o.gems.slice(0, GEMS + 80)) { if (!['exp', 'altin', 'sut', 'kutu', 'cekim'].includes(g[0])) throw new Error('kayit'); r.gems.push({ k: g[0], x: ok(g[1], -L, L), y: ok(g[2], -L, L), v: ok(g[3], 0), t: 1, on: false, sp: 0 }); }
      if (r.didB && !r.boss && r.C.dalga[r.wave].son) r.didB = false;
      if (Array.isArray(o.opts) && o.opts.length <= 3 && (r.pend || r.chest)) r.opts = o.opts.map((c) => { const T = { w: D.weapons, p: D.passives, x: D.treats }[c.k]; return { k: c.k, id: own(T, c.id), lv: c.k === 'x' ? undefined : ok(c.lv, 1, 6) }; });
      r.pl.inv = 1.5; return r;
    }
    collect(dt) {
      const p = this.pl; let j = 0;
      for (let i = 0; i < this.gems.length; i++) {
        const g = this.gems[i], dx = p.x - g.x, dy = p.y - g.y, d = hyp(dx, dy); g.t += dt;
        if (!g.on && d < this.pick) g.on = true;
        if (g.on) {
          g.sp = Math.min(14, g.sp + dt * 30); if (d < .4 + g.sp * dt) {
            if (g.k === 'exp') { this.gain(g.v); this.emit('topla', p.x, p.y, g.v); } else if (g.k === 'altin') { this.coins += g.v; this.emit('altin', p.x, p.y); } else if (g.k === 'sut') { p.hp = Math.min(this.maxHp, p.hp + g.v); this.emit('sut', p.x, p.y, g.v); } else if (g.k === 'kutu') { this.chest++; this.emit('kutu', p.x, p.y); } else { for (const q of this.gems) if (q.k === 'exp' || q.k === 'altin') q.on = true; this.emit('cekim', p.x, p.y); }
            continue;
          }
          g.x += dx / d * g.sp * dt; g.y += dy / d * g.sp * dt;
        }
        this.gems[j++] = g;
      }
      this.gems.length = j;
    }
  };
})();

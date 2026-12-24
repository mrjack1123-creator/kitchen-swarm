// Oyunun bütün sayıları burada: böcekler, silahlar, gelişim fiyatları, bölümler.
// Dengeyi değiştirmek için yalnızca bu dosyaya dokunmak yeterli.
ISTILA.data = (() => {
  const app = {
    surum: '1.0.0',
    destek: 'mrjack1123@icloud.com' // Ayarlar'daki destek satırı ve gizlilik metni
  };

  // hp: can, sp: hız (birim/sn), dmg: temas hasarı, xp: kırıntı değeri, r: yarıçap, grup: sürü büyüklüğü çarpanı
  // huy: atak (dur kalk), zip (zıplar), nisan (uzaktan atar), dal (hedefe dalar), kivril (yılankavi), donus (sineğe dönüşür), gaz (ölünce bulut bırakır)
  const bugs = {
    karinca: { hp: 9, sp: 1.75, dmg: 4, xp: 1, r: .24, itme: 1, grup: 1 },
    kirmizi: { hp: 20, sp: 2.0, dmg: 6, xp: 2, r: .27, itme: .9, grup: 1 },
    termit: { hp: 13, sp: 1.55, dmg: 5, xp: 1, r: .25, itme: 1, grup: 1.1 },
    gumus: { hp: 15, sp: 2.35, dmg: 6, xp: 2, r: .26, itme: 1.1, huy: 'atak' },
    kurt: { hp: 26, sp: .85, dmg: 5, xp: 2, r: .27, itme: .8, huy: 'donus' },
    pire: { hp: 14, sp: 1.2, dmg: 7, xp: 2, r: .24, itme: 1.2, huy: 'zip' },
    sinek: { hp: 11, sp: 2.5, dmg: 5, xp: 2, r: .25, itme: 1.3, ucar: true, huy: 'kivril' },
    sivri: { hp: 16, sp: 2.0, dmg: 6, xp: 3, r: .25, itme: 1.2, ucar: true, huy: 'nisan', menzil: 4.2, atis: 'igne', grup: .4 },
    hamam: { hp: 46, sp: 1.6, dmg: 9, xp: 4, r: .38, itme: .6 },
    kokulu: { hp: 42, sp: 1.3, dmg: 7, xp: 4, r: .36, itme: .6, huy: 'gaz', grup: .5 },
    ari: { hp: 34, sp: 2.1, dmg: 11, xp: 4, r: .32, itme: .9, ucar: true, huy: 'dal', grup: .4 },
    orumcek: { hp: 58, sp: 1.5, dmg: 9, xp: 5, r: .4, itme: .6, huy: 'nisan', menzil: 4.4, atis: 'ag', grup: .35 },
    kirkayak: { hp: 72, sp: 2.0, dmg: 10, xp: 5, r: .4, itme: .4, huy: 'kivril', grup: .35 },
    kabuklu: { hp: 120, sp: 1.05, dmg: 13, xp: 8, r: .46, itme: .3, zirh: 2, grup: .35 },
    // Patronlar: hamle1 / hamle2 = halka (her yöne asit), hucum (çizgisel dalış), ag (yelpaze ağ), cagri (yardımcı çağırır)
    kralice: { hp: 1500, sp: 1.15, dmg: 16, xp: 60, r: 1.0, itme: 0, patron: 'kralice', hamle: [['halka', 9, 4.2], ['cagri', 'karinca', 7, 6.5]] },
    anac: { hp: 2400, sp: 1.3, dmg: 20, xp: 90, r: 1.05, itme: 0, patron: 'anac', hamle: [['hucum', 8, 3.8], ['cagri', 'hamam', 3, 7.5]] },
    sinekkral: { hp: 1900, sp: 1.6, dmg: 16, xp: 75, r: 1.0, itme: 0, ucar: true, patron: 'sinekkral', hamle: [['halka', 11, 4], ['cagri', 'kurt', 5, 7]] },
    devkirk: { hp: 2500, sp: 1.7, dmg: 19, xp: 90, r: 1.0, itme: 0, patron: 'devkirk', hamle: [['hucum', 9.5, 2.8], ['cagri', 'pire', 4, 7]] },
    orumana: { hp: 2300, sp: 1.2, dmg: 18, xp: 90, r: 1.05, itme: 0, patron: 'orumana', hamle: [['ag', 5, 3.2], ['cagri', 'orumcek', 2, 8]] },
    arikral: { hp: 2200, sp: 1.8, dmg: 20, xp: 100, r: 1.0, itme: 0, ucar: true, patron: 'arikral', hamle: [['hucum', 10, 2.6], ['cagri', 'ari', 2, 8]] },
    geyik: { hp: 3600, sp: 1.2, dmg: 24, xp: 120, r: 1.1, itme: 0, patron: 'geyik', zirh: 3, hamle: [['hucum', 9, 3], ['halka', 14, 7.5]] }
  };
  // Her silahın 5 seviyesi, bir de eşi olan eşya alınınca açılan usta hali (6. satır) var.
  const weapons = {
    terlik: {
      es: 'ayakkabi',
      lv: [{ dmg: 14, cd: .72, n: 1, del: 1 }, { dmg: 14, cd: .72, n: 2, del: 1 }, { dmg: 16, cd: .7, n: 2, del: 2 }, { dmg: 17, cd: .68, n: 3, del: 2 }, { dmg: 19, cd: .64, n: 3, del: 3 }, { dmg: 24, cd: .6, n: 4, del: 99, geri: true }]
    },
    sprey: {
      es: 'biber',
      lv: [{ dmg: 4, cd: 3.0, sure: 1.4, uz: 2.7, aci: .42 }, { dmg: 5, cd: 2.8, sure: 1.6, uz: 3.0, aci: .45 }, { dmg: 7, cd: 2.6, sure: 1.8, uz: 3.2, aci: .5 }, { dmg: 9, cd: 2.4, sure: 2.0, uz: 3.5, aci: .55 }, { dmg: 11, cd: 2.2, sure: 2.2, uz: 3.8, aci: .6 }, { dmg: 13, cd: .4, sure: 3, uz: 4.1, aci: .62, cift: true }]
    },
    sineklik: {
      es: 'oklava',
      lv: [{ dmg: 11, n: 1, rad: 1.5, hiz: 3.0 }, { dmg: 12, n: 2, rad: 1.55, hiz: 3.0 }, { dmg: 16, n: 2, rad: 1.7, hiz: 3.2 }, { dmg: 19, n: 3, rad: 1.8, hiz: 3.3 }, { dmg: 24, n: 3, rad: 1.95, hiz: 3.5 }, { dmg: 30, n: 5, rad: 2.15, hiz: 4.0 }]
    },
    jel: {
      es: 'miknatis',
      lv: [{ dmg: 3, cd: 4.6, n: 1, r: 1.05, sure: 4 }, { dmg: 4, cd: 4.4, n: 1, r: 1.25, sure: 4.5 }, { dmg: 5, cd: 4.2, n: 2, r: 1.3, sure: 4.5 }, { dmg: 6, cd: 4.0, n: 2, r: 1.45, sure: 5 }, { dmg: 7.5, cd: 3.8, n: 3, r: 1.5, sure: 5 }, { dmg: 12, cd: 3.4, n: 4, r: 1.75, sure: 5.5 }]
    },
    kapan: {
      es: 'saat',
      lv: [{ dmg: 30, cd: 3.6, n: 1, r: 1.05 }, { dmg: 35, cd: 3.4, n: 1, r: 1.25 }, { dmg: 42, cd: 3.2, n: 2, r: 1.3 }, { dmg: 50, cd: 3.0, n: 2, r: 1.45 }, { dmg: 60, cd: 2.8, n: 3, r: 1.5 }, { dmg: 80, cd: 2.2, n: 5, r: 1.75 }]
    },
    limon: {
      es: 'sut',
      lv: [{ dmg: 15, cd: 4.4, n: 1, sure: 3.4, hiz: 5.4 }, { dmg: 18, cd: 4.2, n: 2, sure: 3.4, hiz: 5.6 }, { dmg: 23, cd: 4.0, n: 2, sure: 3.8, hiz: 5.9 }, { dmg: 27, cd: 3.8, n: 3, sure: 4.0, hiz: 6.1 }, { dmg: 34, cd: 3.6, n: 3, sure: 4.4, hiz: 6.4 }, { dmg: 44, cd: 3.0, n: 6, sure: 4.6, hiz: 6.8 }]
    },
    fan: {
      es: 'tencere',
      lv: [{ dmg: 9, cd: 4.2, r: 2.5, it: 5.0 }, { dmg: 13, cd: 4.0, r: 2.8, it: 5.4 }, { dmg: 18, cd: 3.7, r: 3.0, it: 5.8 }, { dmg: 24, cd: 3.4, r: 3.3, it: 6.2 }, { dmg: 32, cd: 3.1, r: 3.6, it: 6.6 }, { dmg: 46, cd: 2.2, r: 4.2, it: 7.4 }]
    },
    tava: {
      es: 'eldiven',
      lv: [{ dmg: 24, cd: 2.4, r: 1.8, aci: 1.0 }, { dmg: 30, cd: 2.3, r: 1.95, aci: 1.1 }, { dmg: 38, cd: 2.1, r: 2.1, aci: 1.25 }, { dmg: 47, cd: 1.9, r: 2.25, aci: 1.4 }, { dmg: 58, cd: 1.7, r: 2.4, aci: 1.6 }, { dmg: 82, cd: 1.3, r: 2.9, aci: 4 }]
    },
    raket: {
      es: 'pil',
      lv: [{ dmg: 15, cd: 2.0, n: 3, z: 1 }, { dmg: 18, cd: 1.9, n: 4, z: 1 }, { dmg: 22, cd: 1.8, n: 5, z: 1 }, { dmg: 27, cd: 1.7, n: 6, z: 1 }, { dmg: 32, cd: 1.6, n: 7, z: 1 }, { dmg: 40, cd: 1.2, n: 8, z: 3, don: true }]
    },
    misir: {
      es: 'kurabiye',
      lv: [{ dmg: 15, cd: 2.6, n: 3, r: .75 }, { dmg: 18, cd: 2.5, n: 4, r: .8 }, { dmg: 21, cd: 2.4, n: 5, r: .85 }, { dmg: 25, cd: 2.2, n: 6, r: .9 }, { dmg: 30, cd: 2.0, n: 8, r: .95 }, { dmg: 38, cd: 1.3, n: 11, r: 1.1 }]
    },
    tuz: {
      es: 'buyutec',
      lv: [{ dmg: 7, cd: 1.6, n: 5, aci: .45 }, { dmg: 8, cd: 1.5, n: 7, aci: .5 }, { dmg: 10, cd: 1.45, n: 8, aci: .55 }, { dmg: 12, cd: 1.35, n: 10, aci: .6 }, { dmg: 14, cd: 1.25, n: 12, aci: .65 }, { dmg: 18, cd: 1.0, n: 24, aci: 3.14 }]
    },
    supurge: {
      es: 'onluk',
      lv: [{ dmg: 12, n: 1, r: .55, hiz: 3.0 }, { dmg: 16, n: 1, r: .6, hiz: 3.3 }, { dmg: 18, n: 2, r: .6, hiz: 3.4 }, { dmg: 24, n: 2, r: .65, hiz: 3.7 }, { dmg: 28, n: 3, r: .7, hiz: 3.9 }, { dmg: 40, n: 4, r: .9, hiz: 4.6 }]
    }
  };

  const passives = {
    ayakkabi: {},
    biber: {},
    oklava: {},
    miknatis: {},
    saat: {},
    sut: {},
    tencere: {},
    eldiven: {},
    pil: {},
    kurabiye: {},
    buyutec: {},
    onluk: {}
  };
  const PMAX = 5, SLOT = 4;
  // Anlık güçler: yuva kaplamaz, seçilince hemen etki eder
  const treats = { can: { simge: 'sut' }, altin: { simge: 'altin' }, seker: { simge: 'seker' }, bomba: { simge: 'bomba' }, kalkan: { simge: 'kalkan' } };

  // Kalıcı gelişim: fiyat = taban * artış^seviye. Altın yalnızca oynayarak kazanılır.
  const shop = {
    guc: { simge: 'biber', max: 10, taban: 40, artis: 1.42 },
    can: { simge: 'sut', max: 10, taban: 30, artis: 1.4 },
    hiz: { simge: 'ayakkabi', max: 5, taban: 45, artis: 1.6 },
    zirh: { simge: 'tencere', max: 4, taban: 120, artis: 1.95 },
    kritik: { simge: 'buyutec', max: 5, taban: 70, artis: 1.6 },
    toplama: { simge: 'miknatis', max: 5, taban: 30, artis: 1.5 },
    ogrenme: { simge: 'kurabiye', max: 5, taban: 60, artis: 1.6 },
    sure: { simge: 'pil', max: 4, taban: 70, artis: 1.65 },
    kazanc: { simge: 'kumbara', max: 6, taban: 60, artis: 1.55 },
    secim: { simge: 'zar', max: 3, taban: 90, artis: 2.0 },
    canta: { simge: 'canta', max: 1, taban: 480, artis: 1 },
    sans: { simge: 'kalp', max: 1, taban: 650, artis: 1 }
  };
  const price = (id, lv) => Math.round(shop[id].taban * Math.pow(shop[id].artis, lv) / 5) * 5;

  // kar: dalgadaki böcek karışımı (ağırlık), hiz: saniyede çıkan böcek, elit: iri böcek, patron: dalga düşmanı, son: bölüm sonu
  // desen: zemin (dama, tahta, mozaik), iz: yerdeki işaret (gider, delik, ag, su), gece: 0 aydınlık, 1 karanlık
  const W = (kar, hiz, o) => Object.assign({ kar, hiz }, o), son = (kar, hiz, patron, guc) => W(kar, hiz, { patron, guc, son: true });
  const chapters = [
    { // 1. Açık Gider
      sure: 28, can: 1, artis: .07, odul: 1, gece: 0, desen: 'dama', iz: 'gider',
      renk: { a: '#e8d3a2', b: '#5cbcae', derz: '#2f7f7d', dolap: '#94663a', dolapK: '#5e3a26', tezgah: '#fbf6e6', duvar: '#c99f62', kilim: '#b8323a' },
      dalga: [
        W({ karinca: 1 }, 1.3), W({ karinca: 1 }, 1.9), W({ karinca: 5, kirmizi: 2 }, 2.1), W({ karinca: 4, kirmizi: 2, gumus: 1 }, 2.4, { elit: 'kirmizi' }),
        W({ karinca: 4, kirmizi: 3, hamam: 1 }, 2.5, { patron: 'kralice', guc: .34 }), W({ karinca: 3, kirmizi: 3, gumus: 2, hamam: 1 }, 2.7), W({ karinca: 3, kirmizi: 4, hamam: 2 }, 2.9, { elit: 'hamam' }),
        W({ kirmizi: 4, gumus: 3, hamam: 2 }, 3.1), W({ karinca: 3, kirmizi: 4, gumus: 2, hamam: 3 }, 3.4, { elit: 'hamam' }), son({ karinca: 4, kirmizi: 3, hamam: 2 }, 2.6, 'anac', 1.3)
      ],
      esya: [['ada', -5.5, -5, 3.4, 1.9], ['masa', 5.2, -3.6, 2.6, 2.6], ['tabure', 3.2, -5.4, .7, .7], ['tabure', 7.2, -1.6, .7, .7], ['sandik', -6.5, 4.6, 1.3, 1.3], ['sandik', -5.1, 5.1, 1.1, 1.1], ['cuval', 5.4, 5.4, 1.1, 1.1], ['cuval', 6.7, 5.0, 1, 1], ['kova', -2.2, 7.6, 1, 1], ['saksi', 9.6, .8, .9, .9], ['ada', .4, -9.4, 3.2, 1.8], ['sandik', 9.8, 9.2, 1.4, 1.4], ['masa', -9.4, 9.6, 2.4, 2.4], ['tabure', -7.4, 10.4, .7, .7], ['kova', 3.2, 10.8, 1, 1], ['saksi', -10.6, -.8, .9, .9]],
      gider: [[1.6, 3.4], [-8.5, 1.2], [8.2, -8]]
    },
    { // 2. Gece Kileri
      sure: 28, can: 1.1, artis: .072, odul: 1.25, gece: .5, desen: 'mozaik', iz: 'delik',
      renk: { a: '#9a93a6', b: '#6d5f7d', derz: '#4a3a5e', dolap: '#5e3a26', dolapK: '#3a2320', tezgah: '#e8d3a2', duvar: '#34508f', kilim: '#f58a42' },
      dalga: [
        W({ karinca: 1 }, 1.4), W({ karinca: 4, kurt: 1 }, 1.7), W({ karinca: 4, kurt: 2, gumus: 1 }, 1.9, { elit: 'gumus' }), W({ karinca: 3, kirmizi: 2, gumus: 3 }, 2.2),
        W({ karinca: 5, kurt: 2, hamam: 1 }, 2.6, { patron: 'anac', guc: .31 }), W({ gumus: 5, kurt: 2 }, 2.7), W({ kirmizi: 4, hamam: 2, gumus: 2 }, 2.8, { elit: 'hamam' }),
        W({ karinca: 4, gumus: 4, kurt: 3 }, 3.1), W({ kirmizi: 4, gumus: 3, hamam: 3 }, 3.2, { elit: 'hamam' }), son({ karinca: 5, kirmizi: 3, gumus: 2 }, 2.8, 'kralice', 2.21)
      ],
      esya: [['sandik', -4.6, -4, 1.5, 1.5], ['sandik', -4.6, -5.6, 1.3, 1.3], ['cuval', -3.1, -5.2, 1.1, 1.1], ['ada', 5.6, -4.6, 1.9, 3.4], ['cuval', 4.8, 4.6, 1.2, 1.2], ['cuval', 6.1, 4.8, 1.1, 1.1], ['cuval', 5.3, 5.9, 1.1, 1.1], ['sandik', -6.2, 5.4, 1.6, 1.6], ['kova', -8.6, -.4, 1, 1], ['masa', .6, 9.4, 2.6, 2.4], ['tabure', 2.8, 9.2, .7, .7], ['sandik', 10, 1, 1.4, 1.4], ['sandik', 10.2, 2.6, 1.2, 1.2], ['ada', -9.6, 9.4, 3.2, 1.8], ['kova', .2, -9.6, 1, 1], ['saksi', 9.4, 9.8, .9, .9]],
      gider: [[-1.8, 3.6], [8.6, -8.4], [-9.2, -8.6]]
    },
    { // 3. Meyve Pazarı
      sure: 28, can: 1.2, artis: .074, odul: 1.5, gece: 0, desen: 'dama', iz: 'su',
      renk: { a: '#fdeb8a', b: '#f58a42', derz: '#94663a', dolap: '#2f6e4a', dolapK: '#1f4643', tezgah: '#fbf6e6', duvar: '#a5cf5a', kilim: '#5a9f4a' },
      dalga: [
        W({ karinca: 3, sinek: 1 }, 1.5), W({ kurt: 2, sinek: 2 }, 1.8), W({ karinca: 4, sinek: 2, kurt: 1 }, 2.1, { elit: 'kurt' }), W({ pire: 2, karinca: 4 }, 2.3),
        W({ sinek: 4, kurt: 3, pire: 1 }, 2.5, { patron: 'kralice', guc: .5 }), W({ kirmizi: 3, pire: 3 }, 2.7), W({ sinek: 5, hamam: 2 }, 2.9, { elit: 'hamam' }),
        W({ pire: 4, kurt: 3, sinek: 2 }, 3.1), W({ kirmizi: 3, sinek: 4, hamam: 2 }, 3.3, { elit: 'pire' }), son({ sinek: 3, kurt: 2, karinca: 3 }, 2.8, 'sinekkral', 1.56)
      ],
      esya: [['meyve', -4.4, -3.4, 1.4, 1.4], ['meyve', -5.9, -3.2, 1.3, 1.3], ['meyve', -4.6, -4.9, 1.3, 1.3], ['masa', 4.6, -5, 2.6, 2.6], ['tabure', 6.6, -4.8, .7, .7], ['ada', 5.8, 4.2, 1.9, 3.2], ['meyve', -3.4, 6.2, 1.5, 1.5], ['cuval', -5, 6.6, 1.1, 1.1], ['saksi', -9.4, .6, .9, .9], ['saksi', -9.6, 1.8, .9, .9], ['meyve', 1.6, 10, 1.5, 1.5], ['meyve', 3.2, 10.2, 1.3, 1.3], ['masa', -9.8, -9.6, 2.4, 2.4], ['ada', 10, -10, 3, 1.8], ['kova', 10.4, .2, 1, 1], ['sandik', -10, 9.8, 1.5, 1.5]],
      gider: [[2.4, 2.8], [-7.6, -7], [8.4, 9]]
    },
    { // 4. Lavabo Altı
      sure: 29, can: 1.32, artis: .076, odul: 1.75, gece: .35, desen: 'mozaik', iz: 'su',
      renk: { a: '#8ac6ea', b: '#5cbcae', derz: '#34508f', dolap: '#4a86c8', dolapK: '#34508f', tezgah: '#cfcbd1', duvar: '#a6e3cf', kilim: '#34508f' },
      dalga: [
        W({ gumus: 1, karinca: 2 }, 1.6), W({ gumus: 3, karinca: 2 }, 1.9), W({ gumus: 3, hamam: 1 }, 2.1, { elit: 'gumus' }), W({ kokulu: 1, karinca: 4 }, 2.3),
        W({ kokulu: 2, gumus: 4 }, 2.5, { patron: 'anac', guc: .43 }), W({ kirkayak: 1, gumus: 3, karinca: 2 }, 2.6), W({ hamam: 3, kokulu: 2 }, 2.7, { elit: 'kokulu' }), W({ kirkayak: 2, kirmizi: 4 }, 2.9),
        W({ gumus: 5, kokulu: 2, hamam: 2 }, 3.1, { elit: 'kirkayak' }), W({ kirkayak: 2, hamam: 3, gumus: 3 }, 3.2), son({ gumus: 4, hamam: 2, kokulu: 1 }, 2.8, 'devkirk', 1.5)
      ],
      esya: [['bidon', -3.8, -4.4, 1.1, 1.1], ['bidon', -5, -4.6, 1.1, 1.1], ['kova', -4.4, -5.9, 1, 1], ['ada', 5.6, -3.2, 1.9, 3.4], ['bidon', 4.4, 5.2, 1.1, 1.1], ['kova', 5.7, 5.5, 1, 1], ['sandik', -6.6, 3.6, 1.5, 1.5], ['bidon', -6.2, 5.2, 1.1, 1.1], ['kova', .2, 8, 1, 1], ['ada', -9.8, -9.8, 3.2, 1.8], ['bidon', 1.6, -9.6, 1.1, 1.1], ['bidon', .2, -9.9, 1.1, 1.1], ['sandik', 10.2, 8.8, 1.5, 1.5], ['kova', 10, -9.6, 1, 1], ['masa', -9, 10, 2.4, 2.4], ['saksi', 10.4, 1.6, .9, .9]],
      gider: [[2.2, 3], [-8, -1.2], [7.4, -9.2]]
    },
    { // 5. Örümcek Köşesi
      sure: 29, can: 1.44, artis: .078, odul: 2, gece: .55, desen: 'tahta', iz: 'ag',
      renk: { a: '#94663a', b: '#5e3a26', derz: '#3a2320', dolap: '#4a3a5e', dolapK: '#2e2440', tezgah: '#c99f62', duvar: '#6d5f7d', kilim: '#7d4aa6' },
      dalga: [
        W({ termit: 1 }, 1.7), W({ termit: 4, sinek: 1 }, 2.0), W({ termit: 3, orumcek: 1 }, 2.2, { elit: 'termit' }), W({ sinek: 4, orumcek: 1 }, 2.3),
        W({ termit: 5, pire: 2, orumcek: 1 }, 2.6, { patron: 'sinekkral', guc: .46 }), W({ orumcek: 2, karinca: 4 }, 2.6), W({ pire: 4, orumcek: 1, termit: 3 }, 2.8, { elit: 'orumcek' }), W({ kirkayak: 2, sinek: 3 }, 2.8),
        W({ orumcek: 2, termit: 5 }, 3.1, { elit: 'orumcek' }), W({ orumcek: 2, pire: 4, kirkayak: 1 }, 3.2), son({ termit: 5, sinek: 3 }, 2.8, 'orumana', 1.76)
      ],
      esya: [['sandik', 4.4, -3.6, 1.5, 1.5], ['sandik', 4.6, -5.2, 1.4, 1.4], ['sandik', 6, -4, 1.2, 1.2], ['kutuk', -4.8, -4.6, 1.3, 1.3], ['kutuk', -6.2, -4.2, 1, 1], ['masa', -5.8, 4.8, 2.6, 2.6], ['cuval', 4.6, 6, 1.2, 1.2], ['sandik', 6.2, 6.2, 1.3, 1.3], ['tabure', -3.6, 6.4, .7, .7], ['ada', 0, -9.8, 3.4, 1.8], ['sandik', -10.2, -.6, 1.6, 1.6], ['sandik', -10, 1.2, 1.3, 1.3], ['kutuk', 10, 1.4, 1.3, 1.3], ['saksi', 9.6, -9.8, .9, .9], ['ada', 1, 10.4, 3.2, 1.8], ['cuval', -10.2, 10.2, 1.2, 1.2]],
      gider: [[2.6, 2.4], [-8.2, -8.4], [9.2, 8.6], [-2.8, -1.8]]
    },
    { // 6. Çürük Tahtalar
      sure: 29, can: 1.42, artis: .08, odul: 2.25, gece: .1, desen: 'tahta', iz: 'delik',
      renk: { a: '#c99f62', b: '#94663a', derz: '#5e3a26', dolap: '#b8323a', dolapK: '#7a2230', tezgah: '#e8d3a2', duvar: '#fbc04e', kilim: '#2f7f7d' },
      dalga: [
        W({ termit: 1 }, 1.6), W({ termit: 5, kirmizi: 2 }, 1.9), W({ termit: 5, hamam: 1 }, 2.1, { elit: 'hamam' }), W({ kirkayak: 2, termit: 4 }, 2.2),
        W({ termit: 6, kabuklu: 1 }, 2.4, { patron: 'devkirk', guc: .46 }), W({ kirmizi: 4, kabuklu: 1, kurt: 2 }, 2.4), W({ termit: 6, kirkayak: 2 }, 2.6, { elit: 'kabuklu' }), W({ kokulu: 3, termit: 4 }, 2.6),
        W({ kabuklu: 2, kirmizi: 5 }, 2.8, { elit: 'kirkayak' }), W({ termit: 6, kirkayak: 2, kabuklu: 1 }, 2.9), son({ termit: 6, hamam: 2 }, 2.6, 'geyik', 1.23)
      ],
      esya: [['kutuk', 3.8, -4.4, 1.4, 1.4], ['kutuk', 5.4, -4.2, 1.2, 1.2], ['kutuk', 4.6, -5.8, 1.2, 1.2], ['ada', -5.6, -4.4, 3.2, 1.9], ['kutuk', -4.4, 5.2, 1.4, 1.4], ['sandik', -6, 5.4, 1.4, 1.4], ['masa', 5.8, 5.2, 2.6, 2.4], ['tabure', 3.8, 5.6, .7, .7], ['kutuk', -10.4, .4, 1.4, 1.4], ['sandik', .8, 9.8, 1.6, 1.6], ['kutuk', 2.4, 10, 1.1, 1.1], ['kova', 10.2, -1, 1, 1], ['ada', 9.8, -10, 3, 1.8], ['masa', -9.8, -9.8, 2.4, 2.4], ['kutuk', -9.8, 9.6, 1.5, 1.5], ['saksi', 10.4, 10, .9, .9]],
      gider: [[-2, 2.8], [1, -7.4], [8.6, 1.6], [-7.8, 8]]
    },
    { // 7. Yaz Penceresi
      sure: 30, can: 1.56, artis: .08, odul: 2.5, gece: 0, desen: 'dama', iz: 'su',
      renk: { a: '#fbf6e6', b: '#8ac6ea', derz: '#4a86c8', dolap: '#fbc04e', dolapK: '#f58a42', tezgah: '#fbf6e6', duvar: '#a6e3cf', kilim: '#c86ab0' },
      dalga: [
        W({ sinek: 1 }, 1.6), W({ sinek: 4, karinca: 3 }, 1.9), W({ sivri: 1, sinek: 4 }, 2, { elit: 'sinek' }), W({ pire: 3, sivri: 1 }, 2.2),
        W({ sinek: 5, sivri: 2 }, 2.4, { patron: 'sinekkral', guc: .62 }), W({ ari: 1, sinek: 4 }, 2.4), W({ ari: 1, pire: 3, sivri: 1 }, 2.6, { elit: 'ari' }), W({ kokulu: 2, sinek: 5 }, 2.8),
        W({ ari: 2, sivri: 2, karinca: 5 }, 2.9, { elit: 'ari' }), W({ ari: 2, sinek: 4, pire: 3 }, 3), son({ sinek: 5, sivri: 1 }, 2.7, 'arikral', 1.69)
      ],
      esya: [['saksi', 3.6, -3.8, .9, .9], ['saksi', 4.7, -4, .9, .9], ['saksi', 4, -4.9, .9, .9], ['masa', -5, -4.8, 2.6, 2.6], ['tabure', -3, -5.4, .7, .7], ['tabure', -6.8, -3, .7, .7], ['ada', 5.6, 4.8, 3.4, 1.9], ['saksi', -4.6, 4.6, .9, .9], ['meyve', -5.9, 5.2, 1.4, 1.4], ['saksi', 0, 8.6, .9, .9], ['saksi', 1.1, 8.8, .9, .9], ['ada', -10.2, .8, 1.8, 3.2], ['meyve', 10, -.6, 1.5, 1.5], ['kova', 1.2, -9.8, 1, 1], ['masa', 9.8, -10, 2.4, 2.4], ['saksi', -10, 10, .9, .9], ['sandik', 10.2, 10, 1.4, 1.4]],
      gider: [[2.2, 2.6], [-8.4, -8.6], [7.6, 8.8]]
    },
    { // 8. Elektrik Kesintisi
      sure: 30, can: 1.8, artis: .082, odul: 2.75, gece: .9, desen: 'dama', iz: 'gider',
      renk: { a: '#6d5f7d', b: '#4a3a5e', derz: '#2e2440', dolap: '#34508f', dolapK: '#2e2440', tezgah: '#9a93a6', duvar: '#4a3a5e', kilim: '#fbc04e' },
      dalga: [
        W({ gumus: 2, karinca: 3 }, 1.9), W({ pire: 3, gumus: 3 }, 2.2), W({ orumcek: 1, gumus: 4 }, 2.4, { elit: 'gumus' }), W({ sivri: 2, pire: 4 }, 2.5),
        W({ gumus: 5, hamam: 2 }, 2.8, { patron: 'orumana', guc: .5 }), W({ kirkayak: 2, sivri: 1, karinca: 4 }, 2.8), W({ orumcek: 2, pire: 4 }, 2.9, { elit: 'orumcek' }), W({ hamam: 4, sivri: 2 }, 3.0),
        W({ kirkayak: 2, gumus: 5, orumcek: 1 }, 3.2, { elit: 'kirkayak' }), W({ pire: 5, hamam: 3, sivri: 2 }, 3.4), W({ orumcek: 2, kirkayak: 2, gumus: 4 }, 3.4, { elit: 'orumcek' }), son({ hamam: 3, gumus: 4 }, 2.9, 'anac', 2.86)
      ],
      esya: [['ada', 0, -5.4, 3.6, 1.8], ['sandik', 5.2, -2.6, 1.5, 1.5], ['bidon', 5.4, -4.2, 1.1, 1.1], ['ada', -5.8, 1.6, 1.8, 3.4], ['kova', -5.6, -2.6, 1, 1], ['masa', 4.6, 5.4, 2.6, 2.6], ['tabure', 6.6, 5.2, .7, .7], ['tabure', 4.4, 7.4, .7, .7], ['cuval', -4.2, 6.4, 1.2, 1.2], ['sandik', -10.2, -9.6, 1.6, 1.6], ['bidon', -10, -7.8, 1.1, 1.1], ['ada', 10.2, 1.4, 1.8, 3.2], ['saksi', 9.8, -9.8, .9, .9], ['masa', -9.6, 10, 2.4, 2.4], ['sandik', 1, 10.4, 1.4, 1.4], ['kutuk', 10, 9.8, 1.2, 1.2]],
      gider: [[2.2, 2.2], [-8.8, -4.4], [7.8, -7.6]]
    },
    { // 9. Yuva
      sure: 30, can: 1.9, artis: .084, odul: 3, gece: .4, desen: 'mozaik', iz: 'delik',
      renk: { a: '#d98a6a', b: '#94663a', derz: '#5e3a26', dolap: '#7a2230', dolapK: '#3a2320', tezgah: '#c99f62', duvar: '#5e3a26', kilim: '#fbc04e' },
      dalga: [
        W({ karinca: 1 }, 2.3), W({ karinca: 5, termit: 3 }, 2.6), W({ kirmizi: 4, karinca: 3 }, 2.7, { elit: 'kirmizi' }), W({ termit: 5, kabuklu: 1 }, 2.9),
        W({ karinca: 6, kirmizi: 3 }, 3.2, { patron: 'kralice', guc: 1.12 }), W({ kirmizi: 5, kokulu: 2 }, 3.1), W({ termit: 6, kirkayak: 2 }, 3.3, { elit: 'kabuklu' }), W({ karinca: 5, ari: 2, kirmizi: 3 }, 3.4),
        W({ kabuklu: 3, termit: 6 }, 3.5, { elit: 'kabuklu' }), W({ kirmizi: 6, orumcek: 1, kokulu: 2 }, 3.6), W({ karinca: 6, kirmizi: 5, kabuklu: 2 }, 3.8, { elit: 'kirkayak' }), son({ karinca: 6, kirmizi: 4 }, 3.4, 'kralice', 5.2)
      ],
      esya: [['kutuk', -4, -4, 1.4, 1.4], ['cuval', -5.4, -3.6, 1.2, 1.2], ['cuval', -4.6, -5.4, 1.1, 1.1], ['kutuk', 4.4, -4.2, 1.4, 1.4], ['sandik', 5.9, -4, 1.3, 1.3], ['ada', 5.8, 4.4, 1.9, 3.2], ['cuval', -4.4, 5, 1.2, 1.2], ['cuval', -5.7, 5.2, 1.1, 1.1], ['cuval', -5, 6.3, 1.1, 1.1], ['kutuk', .4, 8.6, 1.3, 1.3], ['masa', .2, -10, 2.6, 2.4], ['kutuk', -10.2, .6, 1.4, 1.4], ['sandik', 10.4, .2, 1.5, 1.5], ['sandik', 10.2, -9.8, 1.5, 1.5], ['meyve', -9.8, 9.8, 1.5, 1.5], ['ada', -9.8, -10, 3, 1.8], ['kutuk', 10, 10, 1.4, 1.4]],
      gider: [[-2, 2.4], [2.4, -2.2], [8, 7.8], [-8.2, 3.4], [7.8, -7]]
    },
    { // 10. Büyük İstila
      sure: 30, can: 2, artis: .085, odul: 3.4, gece: .18, desen: 'dama', iz: 'gider',
      renk: { a: '#f2b0a0', b: '#b8323a', derz: '#7a2230', dolap: '#2e2440', dolapK: '#1a1423', tezgah: '#fbf6e6', duvar: '#d98a6a', kilim: '#34508f' },
      dalga: [
        W({ karinca: 4, sinek: 1 }, 1.9), W({ kirmizi: 3, termit: 3 }, 2.2), W({ gumus: 3, pire: 3 }, 2.4, { elit: 'kirmizi' }), W({ sivri: 1, hamam: 2, karinca: 4 }, 2.6),
        W({ termit: 5, kokulu: 2 }, 2.8, { patron: 'orumana', guc: .62 }), W({ orumcek: 1, sinek: 4, kirmizi: 3 }, 2.9), W({ ari: 2, pire: 4 }, 3.0, { elit: 'ari' }), W({ kirkayak: 2, gumus: 5, kurt: 2 }, 3.3),
        W({ hamam: 4, kabuklu: 2, sivri: 1 }, 3.4, { patron: 'arikral', guc: .68 }), W({ termit: 6, orumcek: 2 }, 3.6, { elit: 'kabuklu' }), W({ kokulu: 3, ari: 2, kirmizi: 5 }, 3.7),
        W({ kirkayak: 3, hamam: 4, pire: 3 }, 3.8, { elit: 'kirkayak' }), W({ kabuklu: 3, ari: 2, orumcek: 2, termit: 5 }, 4.0, { elit: 'kabuklu' }), son({ karinca: 4, kirmizi: 4, hamam: 2 }, 3.4, 'geyik', 1.95)
      ],
      esya: [['masa', -5.2, -4.8, 2.6, 2.6], ['tabure', -3.2, -6, .7, .7], ['tabure', -7.2, -3.2, .7, .7], ['ada', 5.4, 4.8, 3.2, 1.9], ['kova', 5.8, -4.4, 1, 1], ['cuval', 7, -5, 1.1, 1.1], ['sandik', -5.8, 5.4, 1.4, 1.4], ['sandik', -7.3, 5.2, 1.2, 1.2], ['saksi', .4, 8.2, .9, .9], ['ada', -10, .6, 1.8, 3], ['masa', 10, -.8, 2.4, 2.4], ['meyve', .6, -9.8, 1.5, 1.5], ['cuval', 2.1, -9.6, 1.1, 1.1], ['sandik', 10, 10, 1.4, 1.4], ['bidon', -9.8, 10, 1.2, 1.2]],
      gider: [[1.8, -3.4], [-9, -9], [8.8, 7.8]]
    }
  ];
  const YOGUN = .24; // her dalgada sürü bu oranda kalabalıklaşır
  // Bir sonraki seviye için gereken kırıntı
  const need = (L) => Math.round(4 + L * 4 + L * L * .6);
  return { app, bugs, weapons, passives, treats, PMAX, SLOT, shop, price, chapters, need, YOGUN, ODA: 15, IC: 13.9 };
})();

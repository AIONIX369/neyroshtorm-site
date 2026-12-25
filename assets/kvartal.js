/* Нейрошторм: «Квартал» - живая сцена сайта (концепция выбрана 24.12.2026). Без библиотек, canvas 2D.
   kvartal(canvas, {tema, kadr(w,h) -> [масштаб, x, y], vid(x,y,w,h) -> где видны прохожие, doma, lyudi}) -> {sost({...})}
   Состояние вашего дома, всё от 0 до 1: r рост, v цвет, t имя на стене, z знак на крыше, k вращение знака, u узор, n носители, g подписи,
   s щиты у соседей, p маршрут, l гости. Имя и цвет общие для всех сцен страницы: KV.imya(), KV.cvet(). */
(function () {
  'use strict';
  const TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, SH = 235, BL = 176, KX = .866, KY = .5;
  const CVETA = [
    { n: 'Лиловый', c: ['#8470FF', '#5B3DF5', '#472BD3'], t: '#F4F2FA', a: '#D7FF5A', b: '#0C0A12' },
    { n: 'Зелёный', c: ['#2FA57D', '#147D5A', '#0E6145'], t: '#F4F2FA', a: '#FFB3C4', b: '#0C0A12' },
    { n: 'Коралловый', c: ['#FF9478', '#F56E4E', '#D45336'], t: '#1B0A06', a: '#FFE39A', b: '#1B0A06' },
    { n: 'Синий', c: ['#4C9BFF', '#1F74E8', '#175BBA'], t: '#FFFFFF', a: '#FFD23F', b: '#0C0A12' },
    { n: 'Жёлтый', c: ['#FFE584', '#FFD03B', '#E3B11A'], t: '#0C0A12', a: '#5B3DF5', b: '#F4F2FA' }];
  const TEMY = {
    noch: { fon: '#5B3DF5', lot: '#6549F7', raz: '#8371FF', dom: ['#8470FF', '#472BD3', '#3A21B4'], kr: '#5B3DF5', okL: '#5C40E8', okR: '#4C31CC', svet: '#BDB2FF', v0: ['#E2DBFF', '#B5A7F6', '#9787EA'], pod: '#DDD6FF', der: ['#9F90FF', '#7C68FF'], put: '#D7FF5A', lyudi: ['#F4F2FA', '#0C0A12', '#F3A6D8', '#F4F2FA'], gosti: ['#D7FF5A', '#F4F2FA'], mash: [['#F4F2FA', '#C9C4D6', '#A99BFF'], ['#2A2438', '#17141F', '#0C0A12']] },
    den: { fon: '#E0DBEA', lot: '#EFEDF5', raz: '#C9C4D6', dom: ['#FFFFFF', '#DAD5E6', '#C3BCD5'], kr: '#C3BCD5', okL: '#C6BFD8', okR: '#ADA5C4', svet: '#FFFFFF', v0: ['#A7A0B7', '#8C8798', '#756F84'], pod: '#4A4459', der: ['#D3CBE8', '#BDB3D8'], put: '#5B3DF5', lyudi: ['#0C0A12', '#8C8798', '#0C0A12', '#F3A6D8'], gosti: ['#5B3DF5', '#0C0A12'], mash: [['#4A4459', '#2A2438', '#17141F'], ['#C9C4D6', '#A7A0B7', '#8C8798']] },
    temno: { fon: '#050407', lot: '#121019', raz: '#2E293C', dom: ['#3A3548', '#26222F', '#1B1824'], kr: '#1B1824', okL: '#35304A', okR: '#2A263A', svet: '#A99BFF', v0: ['#8C8798', '#6B6577', '#575163'], pod: '#9A95A8', der: ['#3B3452', '#2C2740'], put: '#D7FF5A', lyudi: ['#F4F2FA', '#8C8798', '#F3A6D8', '#C9C4D6'], gosti: ['#D7FF5A', '#F4F2FA'], mash: [['#F4F2FA', '#C9C4D6', '#A7A0B7'], ['#6B6577', '#4A4459', '#35304A']] } };
  const kesh = {}, rgb = s => kesh[s] || (kesh[s] = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.slice(4, -1).split(',').map(Number));
  const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const A = rgb(a), B = rgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join() + ')'; };
  let zer = 7; const sl = () => (zer = zer * 16807 % 2147483647) / 2147483647;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), plavno = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const DOMA = [
    { i: 0, j: 0, vy: 1 },
    { i: 1, j: 1, n: 'Аптека', z: 'krest', p: 'рядом с вами', h: 176, szh: .34 },
    { i: 0, j: 1, n: 'Шиномонтаж', z: 'shina', p: 'слева от вас', h: 40 },
    { i: 1, j: 0, n: 'Кофейня', z: 'chashka', p: 'справа от вас', h: 44, pr: 1 },
    { i: 2, j: 1, n: 'Цветы', z: 'cvetok', p: 'через дорогу от вас', h: 62 },
    { i: -1, j: 0, b: [[0, 0, 176, 176, 104], [20, 20, 60, 60, 30, 104]], shit: 0 },
    { i: 0, j: -1, b: [[0, 0, 176, 84, 150], [0, 84, 84, 92, 96]] },
    { i: -1, j: -1, b: [[0, 0, 176, 176, 78], [96, 14, 64, 64, 40, 78]] },
    { i: 1, j: -1, b: [[0, 0, 176, 176, 112], [16, 16, 52, 72, 26, 112]], shit: Math.PI },
    { i: 2, j: 0, park: 2 }, { i: 2, j: -1, b: [[0, 0, 176, 176, 140]] }, { i: 3, j: 0, b: [[0, 0, 176, 176, 96]] }, { i: 3, j: -1, b: [[0, 0, 176, 90, 170], [0, 90, 176, 86, 90]] }, { i: 3, j: 1, b: [[0, 0, 176, 176, 120]] }, { i: 4, j: 0, b: [[0, 0, 176, 176, 150]] }, { i: 4, j: 1, b: [[0, 0, 176, 176, 90]] }, { i: 4, j: -1, b: [[0, 0, 176, 176, 120]] },
    { i: 1, j: 2, b: [[0, 0, 176, 176, 54]], shit: -Math.PI / 2 }, { i: 2, j: 2, park: 2 }, { i: 3, j: 2, b: [[0, 0, 176, 176, 70]] }, { i: 4, j: 2, b: [[0, 0, 176, 176, 110]] },
    { i: 0, j: 2, park: 1 }, { i: 2, j: 3, b: [[0, 0, 176, 176, 40]] }, { i: 3, j: 3, b: [[0, 0, 176, 176, 60]] }, { i: 1, j: 3, park: 1 }, { i: 4, j: 3, b: [[0, 0, 176, 176, 50]] }, { i: 5, j: 1, b: [[0, 0, 176, 176, 80]] }, { i: 5, j: 2, b: [[0, 0, 176, 176, 80]] }, { i: 5, j: 0, b: [[0, 0, 176, 176, 120]] }, { i: -1, j: 1, park: 1 }];

  /* Имя и цвет: одни на всю страницу */
  const sceny = [], KV = window.KV = {
    im: '', cv: 0, CVETA,
    imya(v) { if (v === undefined) return KV.im; KV.im = v; KV.obnov(); },
    cvet(n) { if (n === undefined) return KV.cv; KV.cv = n; KV.obnov(); },
    obnov() { sceny.forEach(f => f()); document.dispatchEvent(new Event('kv')); },
    /* масштаб города на телефоне: по ширине, но не больше, чем помещается по высоте сцены */
    mt: (w, h, max = 1.5, vys = 370) => Math.min(max, w / 375, h / vys),
    /* Шаги сцены: яркий тот, чей верх последним прошёл линию чтения. Считаем по положению, поэтому возврат на полшага ничего не путает. f(шаг, номер) */
    shagi(sh, f) {
      let tek = null; const tel = innerWidth < 760;
      const vybor = () => { const l = innerHeight * (tel ? .67 : .53); let q = null; for (const a of sh) if (a.getBoundingClientRect().top <= l) q = a; if (!q || q === tek) return; tek = q; sh.forEach(a => a.classList.toggle('t', a === q)); f(q, sh.indexOf(q)); };
      const io = new IntersectionObserver(vybor, { rootMargin: tel ? '-66% 0px -32% 0px' : '-52% 0px -46% 0px' }); sh.forEach(a => io.observe(a));
    }
  };

  window.kvartal = function (cv, o) {
    const c = cv.getContext('2d'), T = TEMY[o.tema], zem = document.createElement('canvas'), zc = zem.getContext('2d');
    let W = 0, H = 0, D = 1, m = 1, OX = 0, OY = 0, na = 0, pre = 0, t = 0, rost = TIHO ? 9 : 0, mx = -1e4, my = -1e4, ugol = 0;
    const s = { r: 0, v: 0, t: 0, z: 0, k: 0, u: 0, n: 0, g: 0, s: 0, p: 0, l: 0 }, ts = { ...s };
    let P = { ...CVETA[KV.cv] }, P0 = P, P1 = P, pk = 1;
    const pr = (x, y, z = 0) => [OX + (x - y) * KX * m, OY + (x + y - BL) * KY * m - z * m];
    const poly = (k, a, f) => { k.beginPath(); a.forEach((q, i) => i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1])); k.closePath(); if (f) { k.fillStyle = f; k.fill(); } };
    const doma = (o.doma || DOMA).map(b => ({ ...b, x: b.i * SH, y: b.j * SH, k: b.i + b.j, l: 0, zad: .11 * Math.hypot(b.i, b.j),
      b: b.park ? [] : b.b || [[0, 0, 176, 176, b.h || 44]], der: [], cv: T.dom.map(q => mix(q, T.dom[1], b.n ? 0 : ((b.i * 5 + b.j * 3 + 40) % 4) * .09)) }));
    zer = 11;
    doma.forEach(b => { if (b.park) for (let n = 0; n < (b.park > 1 ? 7 : 13); n++) b.der.push([14 + sl() * 150, 14 + sl() * 150, 9 + sl() * 7, sl() < .5 ? 0 : 1]); else if (!b.n && !b.vy) for (let n = 0; n < 4; n++) if (sl() < .62) b.der.push([24 + n * 42, 187, 8 + sl() * 3, n % 2]); b.der.sort((p, q) => p[0] + p[1] - q[0] - q[1]); });
    const V = doma.find(b => b.vy);
    const lyudi = [...Array(o.lyudi === undefined ? 42 : o.lyudi)].map(() => ({ os: sl() < .5 ? 'x' : 'y', li: Math.floor(sl() * 5) - 1.6 | 0, sm: sl() < .5 ? 6 : 54, q: -500 + sl() * 1700, v: (sl() < .5 ? -1 : 1) * (13 + sl() * 12), f: sl() * 9, c: T.lyudi[sl() * 4 | 0] }));
    const mash = (o.lyudi === 0 ? [] : [['x', 1, 700, -66, 0], ['y', 1, 100, 58, 0], ['x', -1, -300, 56, 1], ['y', 2, 300, -60, 0]]).map(a => ({ os: a[0], li: a[1], q: a[2], v: a[3], c: T.mash[a[4]] }));
    const PUTI = [[[-290, 205], [44, 205], [44, 178]], [[205, -520], [205, 44], [178, 44]], [[205, 620], [205, 205], [44, 205], [44, 178]]];
    const dl = PUTI.map(p => p.slice(1).reduce((a, q, i) => a + Math.abs(q[0] - p[i][0]) + Math.abs(q[1] - p[i][1]), 0));
    const naputi = (p, d) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], e = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= e) return [a[0] + (b[0] - a[0]) * d / e, a[1] + (b[1] - a[1]) * d / e]; d -= e; } return p[p.length - 1]; };
    const gosti = [...Array(o.gosti || 0)].map((_, n) => ({ p: n % 3, d: sl(), v: 24 + sl() * 10, s: (sl() - .5) * 16, f: sl() * 9, c: T.gosti[n % 3 ? 0 : 1] }));
    const kl = v => { const i = Math.floor(v / SH); return v - i * SH < BL + 2 ? i : i + .5; };

    function razm() {
      const r = cv.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2);
      cv.width = zem.width = Math.round(W * D); cv.height = zem.height = Math.round(H * D); [m, OX, OY] = o.kadr(W, H);
      zc.setTransform(D, 0, 0, D, 0, 0);
      if (o.prozr) zc.clearRect(0, 0, W, H); else {
        zc.fillStyle = T.fon; zc.fillRect(0, 0, W, H);
        for (let i = -8; i < 10; i++) for (let j = -8; j < 10; j++) {
          const x = i * SH, y = j * SH; poly(zc, [pr(x - 11, y - 11), pr(x + BL + 11, y - 11), pr(x + BL + 11, y + BL + 11), pr(x - 11, y + BL + 11)], T.lot);
          for (let n = 0; n < 5; n++) { poly(zc, [pr(x + n * 44 - 4, y + 204), pr(x + n * 44 + 16, y + 204), pr(x + n * 44 + 16, y + 207), pr(x + n * 44 - 4, y + 207)], T.raz); poly(zc, [pr(x + 204, y + n * 44 - 4), pr(x + 207, y + n * 44 - 4), pr(x + 207, y + n * 44 + 16), pr(x + 204, y + n * 44 + 16)], T.raz); }
        }
      }
      if (!na) ris();
    }
    const naL = (x, y, z) => { const q = pr(x, y, z); c.transform(KX * m, KY * m, 0, m, q[0], q[1]); }, naR = (x, y, z) => { const q = pr(x, y, z); c.transform(KX * m, -KY * m, 0, m, q[0], q[1]); };
    function korob(x, y, w, d, z, h, f) {
      const a = z + h; poly(c, [pr(x, y + d, a), pr(x + w, y + d, a), pr(x + w, y + d, z), pr(x, y + d, z)], f[1]); poly(c, [pr(x + w, y + d, a), pr(x + w, y, a), pr(x + w, y, z), pr(x + w, y + d, z)], f[2]); poly(c, [pr(x, y, a), pr(x + w, y, a), pr(x + w, y + d, a), pr(x, y + d, a)], f[0]);
      if (f[3]) poly(c, [pr(x + 7, y + 7, a), pr(x + w - 7, y + 7, a), pr(x + w - 7, y + d - 7, a), pr(x + 7, y + d - 7, a)], f[3]);
    }
    function okna(x, y, w, d, z, h, sver, fl, fr, sid, uz) {
      const st = 22, et = 26;
      for (const g of [0, 1]) {
        const L = g ? d : w, n = Math.floor((L - 18) / st), ot = (L - n * st) / 2, sv = [], uu = []; c.beginPath();
        for (let e = 0; z + 16 + e * et + 15 < z + h - sver; e++) for (let i = 0; i < n; i++) {
          const a = ot + i * st + 4, b = a + 13, q = z + 16 + e * et, r = q + 14, Q = g ? [pr(x + w, y + d - a, r), pr(x + w, y + d - b, r), pr(x + w, y + d - b, q), pr(x + w, y + d - a, q)] : [pr(x + a, y + d, r), pr(x + b, y + d, r), pr(x + b, y + d, q), pr(x + a, y + d, q)];
          if (uz > .01 && (i + e) % 2 === 0) uu.push(g ? [Q[0], Q[1], Q[2]] : [Q[1], Q[2], Q[3]]);
          if (!uz && (i * 7 + e * 13 + sid * 5 + g * 3) % 11 === 0) { sv.push(Q); continue; }
          c.moveTo(...Q[0]); c.lineTo(...Q[1]); c.lineTo(...Q[2]); c.lineTo(...Q[3]); c.closePath();
        }
        c.fillStyle = g ? fr : fl; c.fill(); sv.forEach(Q => poly(c, Q, T.svet));
        if (uu.length) { c.globalAlpha = uz; uu.forEach(Q => poly(c, Q, P.a)); c.globalAlpha = 1; }
      }
    }
    function znak(v, x, y, z, f) {
      c.save(); naL(x, y, z); c.fillStyle = f; c.strokeStyle = f; c.fillRect(10, -8, 4, 9); c.fillRect(42, -8, 4, 9); c.translate(28, -34);
      if (v === 'krest') { c.fillRect(-9, -27, 18, 54); c.fillRect(-27, -9, 54, 18); }
      if (v === 'shina') { c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); }
      if (v === 'chashka') { c.beginPath(); c.moveTo(-23, -16); c.lineTo(15, -16); c.lineTo(9, 24); c.lineTo(-17, 24); c.fill(); c.lineWidth = 6; c.beginPath(); c.arc(16, -2, 9, -1.6, 1.7); c.stroke(); }
      if (v === 'cvetok') { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.sin(i * 1.257) * 14, -Math.cos(i * 1.257) * 14, 11, 0, 7); c.fill(); } c.fillStyle = T.fon; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); }
      c.restore();
    }
    function derevo(x, y, r, q, z) { const va = vid(x, y); if (va < .01) return; c.globalAlpha = va; const k = Math.min(1, z), a = pr(x, y, 0), b = pr(x, y, (9 + r) * k); c.strokeStyle = T.dom[2]; c.lineWidth = 2.4 * m; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.fillStyle = T.der[q]; c.beginPath(); c.arc(b[0], b[1], r * m * k, 0, 7); c.fill(); c.globalAlpha = 1; }
    const vid = (x, y) => { const q = pr(x, y); return o.vid ? lim(o.vid(q[0], q[1], W, H), 0, 1) : 1; };
    function chel(x, y, f, col, al = 1, golova) { al *= vid(x, y); if (al <= .01) return; const k = Math.sin(f) * 1.1, a = pr(x, y, 2.5 + Math.abs(k)), b = pr(x, y, 9 + Math.abs(k)), g = pr(x, y, 16.5 + Math.abs(k)); c.globalAlpha = al; c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = 6.4 * m; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); if (golova) c.fillStyle = golova; c.beginPath(); c.arc(g[0], g[1], 3.3 * m, 0, 7); c.fill(); c.globalAlpha = 1; c.lineCap = 'butt'; }
    const strok = () => { const a = KV.im.trim(), w = a.split(/\s+/); if (!a) return ['ВЫ']; if (w.length < 2) return [a]; let b = 1e9, r = [a]; for (let i = 1; i < w.length; i++) { const x = w.slice(0, i).join(' '), y = w.slice(i).join(' '), d = Math.max(x.length, y.length); if (d < b) { b = d; r = [x, y]; } } return r; };
    const bukva = () => (KV.im.match(/[\p{L}\p{N}?]/u) || ['В'])[0].toUpperCase();
    /* длинное имя на бирке - в две строки */
    const imyaB = (dl = 18) => { const a = KV.im.trim(); return a.length > dl ? strok().join('\n') : a; };
    function nadp(st, sh, max) { c.font = '600 100px Onest,Arial'; const g = Math.max(...st.map(q => c.measureText(q).width)); return Math.min(max / (st.length > 1 ? 1.7 : 1), sh / g * 100); }
    /* щит на крыше соседа */
    function shit(b, h) {
      const sh0 = Math.max(s.s, s.n); if (sh0 < .01) return; const e1 = pr(b.x + 13, b.y + BL - 14, h), e2 = pr(b.x + 163, b.y + BL - 14, h); if (e1[0] < LE + 4 || e2[0] > PR - 4 || e2[1] > H - NI) return;
      const st = KV.im.trim() ? strok() : ['Вы тут'], k = 1 - Math.pow(1 - sh0, 3), z = h + 12 - 70 * (1 - k), sh = 150, vs = 66; c.save(); c.globalAlpha = Math.min(1, sh0 * 1.6); naL(b.x + 13, b.y + BL - 14, z);
      c.fillStyle = P.c[2]; c.fillRect(18, -2, 5, 14); c.fillRect(sh - 23, -2, 5, 14); c.fillStyle = P.c[1]; c.fillRect(0, -vs, sh, vs);
      const f = nadp(st, sh - 52, 30); c.font = `600 ${f}px Onest,Arial`; c.fillStyle = P.t; c.textBaseline = 'middle'; st.forEach((q, i) => c.fillText(q, 10, -vs / 2 + (i - (st.length - 1) / 2) * f * 1.02 + f * .04));
      c.fillStyle = P.a; c.beginPath(); c.translate(sh - 20, -vs / 2); c.rotate(b.shit); c.moveTo(12, 0); c.lineTo(-4, -13); c.lineTo(-4, -5); c.lineTo(-12, -5); c.lineTo(-12, 5); c.lineTo(-4, 5); c.lineTo(-4, 13); c.closePath(); c.fill(); c.restore();
    }
    function birka(x, y, tx, f, tf, al, sterz = 0) { if (al <= .01) return; const r = lim(18 * Math.sqrt(m / .85), 13, 20), st = tx.split('\n'), ms = r * 1.16; c.globalAlpha = Math.min(1, al); c.font = `600 ${r}px Onest,Arial`; const w = Math.max(...st.map(q => c.measureText(q).width)) + r * 1.3, h = r * 1.85 + ms * (st.length - 1); x = lim(x - w / 2, Math.max(8, LE + 6), Math.min(W - 2, PR) - w - 6); c.fillStyle = f; c.fillRect(x, y - h - sterz, w, h); if (sterz) { const xx = x + w / 2; c.beginPath(); c.moveTo(xx - 8, y - sterz - .5); c.lineTo(xx + 8, y - sterz - .5); c.lineTo(xx, y - sterz + 11); c.fill(); } c.fillStyle = tf; c.textBaseline = 'middle'; st.forEach((q, i) => c.fillText(q, x + r * .65, y - sterz - h / 2 + 1 + (i - (st.length - 1) / 2) * ms)); c.globalAlpha = 1; }
    /* знак: кубик с первой буквой, может поворачиваться вокруг оси */
    function kub(x, y, z, a, u, cvt, bk) {
      const R = a / Math.SQRT2, g = [0, 1, 2, 3].map(i => [x + Math.cos(u + Math.PI / 4 + i * Math.PI / 2) * R, y + Math.sin(u + Math.PI / 4 + i * Math.PI / 2) * R]);
      [0, 1, 2, 3].map(i => { const p = g[i], q = g[(i + 1) % 4], nx = (p[0] + q[0]) / 2 - x, ny = (p[1] + q[1]) / 2 - y; return { p, q, v: nx + ny, sv: (nx - ny) / a }; }).filter(f => f.v > .5).sort((A, B) => A.v - B.v).forEach(f => {
        const A = pr(f.q[0], f.q[1], z + a), B = pr(f.p[0], f.p[1], z + a), C = pr(f.p[0], f.p[1], z), E = pr(f.q[0], f.q[1], z);
        poly(c, [A, B, C, E], mix(cvt, '#0C0A12', .06 + .2 * lim(f.sv + .5, 0, 1)));
        c.save(); c.transform((B[0] - A[0]) / 100, (B[1] - A[1]) / 100, (E[0] - A[0]) / 100, (E[1] - A[1]) / 100, A[0], A[1]); c.font = '600 84px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = bk; c.fillText(bukva(), 50, 55); c.restore();
      });
      poly(c, g.map(p => pr(p[0], p[1], z + a)), mix(cvt, '#FFFFFF', .28));
    }
    /* Рисунок страницы: KV.dop = {zem(q), dom(q), verh(q)}. zem - на земле до домов, dom - сразу после вашего дома, verh - поверх всего.
       Свои состояния задаются в data-sost и data-shag любым именем, кроме занятых, и приходят в q.s уже сглаженными */
    const API = { c, s, T, pr, poly, korob, naL, naR, chel, birka, imyaB, nadp, strok, bukva, kub, mix, lim, plavno, SH, BL, get P() { return P; }, get t() { return t; }, get m() { return m; }, get W() { return W; }, get H() { return H; }, get rost() { return rost; }, get vh() { return V.vh || 44; } };
    const dop = f => { const d = KV.dop && KV.dop[f]; if (d) { c.save(); d(API); c.restore(); } };
    /* Вывеска соседа видна только целиком: чем ближе край сцены, тем прозрачнее. Края: o.niz() снизу, o.lev() слева, o.prav() справа, если там что-то лежит поверх */
    let NI = 0, LE = 0, PR = 0;
    const celo = (b, h) => { const f = nadp([b.n], 150, 30); c.font = `600 ${f}px Onest,Arial`; const w = c.measureText(b.n).width, q = b.pr ? pr(b.x + BL, b.y + BL - 13, h - 36) : pr(b.x + 13, b.y + BL, h - (b.h < 50 ? 34 : 40)), n = q[1] + ((b.pr ? 0 : w * KY) + 8 + f * .24) * m; return lim(Math.min(q[0] - LE, PR - q[0] - w * KX * m, H - NI - n) / 7, 0, 1); };
    const vyros = b => { const q = lim((rost - b.zad) / .75, 0, 1); return 1 - Math.pow(1 - q, 4); };

    function dom(b) {
      const g = vyros(b); if (b.park) { b.der.forEach(d => derevo(b.x + d[0], b.y + d[1], d[2], d[3], g)); return; }
      if (g <= .004) return; const f = b.vy ? T.v0.map((q, i) => mix(q, P.c[i], s.v)) : b.cv, kr = mix(f[0], b.vy ? f[1] : T.kr, .2); let vh = 0;
      b.b.forEach((q, n) => {
        let h = q[4]; if (b.vy) h = 44 + 256 * s.r; if (b.szh) h *= 1 - b.szh * lim(s.r * 1.2, 0, 1); const z = (q[5] || 0) * g + (q[5] ? b.l : 0); h = h * g + (q[5] ? 0 : b.l);
        korob(b.x + q[0], b.y + q[1], q[2], q[3], z, h, [f[0], f[1], f[2], kr]); vh = Math.max(vh, z + h);
        if (!q[5]) okna(b.x + q[0], b.y + q[1], q[2], q[3], z, h, b.vy ? 8 + 100 * s.t : b.n ? 52 : 8, b.vy ? mix(f[1], '#FFFFFF', .17) : T.okL, b.vy ? mix(f[2], '#FFFFFF', .13) : T.okR, b.i * 3 + b.j * 5 + n + 9, b.vy ? s.u : 0);
      });
      if (b.vy) {
        const ko = mix(f[2], P.a, s.v), ps = [ko, ko, mix(ko, '#0C0A12', .28)];
        for (const [e, w] of [[0, 28], [1, 28]]) { const Q = e ? [pr(BL, w + 32, 32), pr(BL, w, 32), pr(BL, w, 0), pr(BL, w + 32, 0)] : [pr(w, BL, 32), pr(w + 32, BL, 32), pr(w + 32, BL, 0), pr(w, BL, 0)]; c.globalAlpha = Math.min(1, s.r * 3); poly(c, Q, '#0C0A12'); c.globalAlpha = 1; }
        if (s.v > .02) { korob(22, BL, 44, 14, 34, 5, ps); korob(BL, 22, 14, 44, 34, 5, ps); }
        if (s.t > .02 && s.r > .2) { const st = strok(), z = vh - 14, q = nadp(st, BL - 28, 84), l = q * 1.02; c.globalAlpha = lim(s.t * 1.4 - .3, 0, 1); c.fillStyle = mix('#F4F2FA', P.t, s.v); c.textBaseline = 'top'; for (const p of [0, 1]) { c.save(); p ? naR(BL, BL - 14, z) : naL(14, BL, z); c.font = `600 ${q}px Onest,Arial`; st.forEach((w, i) => c.fillText(w, 0, i * l + 2)); c.restore(); } c.globalAlpha = 1; }
        if (s.z > .02) { const a = 66 * (1 - Math.pow(1 - s.z, 3)); kub(88, 88, vh + 5 + Math.abs(Math.sin(ugol * 2)) * 14, a, ugol, mix('#F4F2FA', P.a, s.v), mix('#0C0A12', P.b, s.v)); vh += a + 14; }
      }
      if (b.n && g > .6) { const ap = b.z === 'krest'; c.save(); c.globalAlpha = (g - .6) / .4 * celo(b, vh - b.l); if (b.pr) naR(b.x + BL, b.y + BL - 13, vh - 36); else naL(b.x + 13, b.y + BL, vh - (b.h < 50 ? 34 : 40)); c.font = `600 ${nadp([b.n], 150, 30)}px Onest,Arial`; c.textBaseline = 'alphabetic'; c.fillStyle = T.pod; c.fillText(b.n, 0, 8); c.restore(); c.globalAlpha = (g - .6) / .4 * (ap ? 1 : Math.max(0, 1 - s.p * 1.8)); znak(b.z, b.x + (b.pr ? 100 : 12), b.y + BL - 22, vh, T.pod); c.globalAlpha = 1; }
      if (b.shit !== undefined) shit(b, b.b[0][4] * g + b.l); b.vh = vh; if (b.vy) dop('dom'); b.der.forEach(d => derevo(b.x + d[0], b.y + d[1], d[2], d[3], g));
    }

    function ris() {
      NI = o.niz ? o.niz() : 0; LE = o.lev ? o.lev() : 0; PR = o.prav ? o.prav() : W; c.setTransform(1, 0, 0, 1, 0, 0); if (o.prozr) c.clearRect(0, 0, cv.width, cv.height); c.drawImage(zem, 0, 0); c.setTransform(D, 0, 0, D, 0, 0);
      if (s.p > .01) PUTI.forEach(p => { const L = p.map(q => pr(q[0], q[1])); let dd = 0; for (let n = 1; n < L.length; n++) dd += Math.hypot(L[n][0] - L[n - 1][0], L[n][1] - L[n - 1][1]); c.strokeStyle = T.put; c.lineWidth = 7 * m; c.setLineDash([dd * s.p, dd * 2]); c.beginPath(); L.forEach((q, n) => n ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); c.setLineDash([]); });
      dop('zem'); const A = doma.map(b => [b.k, () => dom(b)]);
      if (rost > .7) {
        const al = Math.min(1, (rost - .7) * 2);
        lyudi.forEach(l => { const a = l.li * SH + 176 + l.sm, x = l.os === 'x' ? l.q : a, y = l.os === 'x' ? a : l.q; A.push([kl(x) + kl(y) + .01, () => chel(x, y, l.f + t * 7, l.c, al)]); });
        mash.forEach(l => { const a = l.li * SH + 199 + (l.v > 0 ? -7 : 7), x = l.os === 'x' ? l.q : a, y = l.os === 'x' ? a : l.q; A.push([kl(x) + kl(y), () => { const va = al * vid(x, y); if (va < .01) return; c.globalAlpha = va; if (l.os === 'x') { korob(x, y, 26, 12, 2, 8, l.c); korob(x + 5, y + 1, 14, 10, 10, 6, l.c); } else { korob(x, y, 12, 26, 2, 8, l.c); korob(x + 1, y + 5, 10, 14, 10, 6, l.c); } c.globalAlpha = 1; }]); });
        if (s.l > .01) gosti.forEach(q => { const d = q.d * dl[q.p], [x, y] = naputi(PUTI[q.p], d), os = dl[q.p] - d; A.push([kl(x + q.s * .4) + kl(y + q.s * .4) + .02, () => chel(x + (os > 30 ? q.s : 0), y + (os > 30 ? q.s * .5 : 0), q.f + t * 8, q.c, Math.min(1, os / 14) * s.l * al)]); });
      }
      if (s.n > .01) { /* носители: фургон у входа и сотрудники в форме */
        const vx = -78 - 190 * Math.pow(1 - s.n, 2), ps = [mix(P.c[0], '#FFFFFF', .12), P.c[1], P.c[2]], an = Math.min(1, s.n * 2);
        A.push([-.01, () => { c.globalAlpha = an; korob(vx, 192, 62, 24, 3, 26, ps); korob(vx + 62, 193, 16, 22, 3, 17, [P.a, P.a, mix(P.a, '#0C0A12', .25)]); c.save(); naL(vx + 6, 216, 25); c.font = '600 21px Onest,Arial'; c.textBaseline = 'top'; c.fillStyle = P.a; c.fillText(bukva(), 0, 1); c.restore(); c.globalAlpha = 1; }]);
        [[6, 190], [-6, 204], [-96, 206], [196, -52]].forEach((q, i) => A.push([i === 3 ? 0 : -.005, () => chel(q[0], q[1], i, i % 2 ? P.a : P.c[1], an, '#F4F2FA')]));
      }
      A.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      const vys = V.vh || 44, bF = o.tema === 'temno' ? '#F4F2FA' : '#0C0A12', bT = o.tema === 'temno' ? '#0C0A12' : '#F4F2FA';
      doma.forEach(b => { if (b.p && b.vh && s.p > .5) { const q = pr(b.x + BL / 2 + (b.pr ? 0 : 20), b.y + BL / 2, b.vh); const bx = q[0] - (b.p === 'рядом с вами' ? -14 * m : 20 * m); c.font = `600 ${lim(18 * Math.sqrt(m / .85), 13, 20)}px Onest,Arial`; const pol = c.measureText(b.p).width / 2 + 10; if (q[0] > 0 && q[0] < W && (!LE || bx - pol > LE) && (PR === W || bx + pol < PR) && q[1] > 40 && q[1] < H - Math.max(22, NI ? NI + 18 : 0)) birka(bx, q[1] + (m < .46 ? 3 : 14) + (b.p === 'рядом с вами' && W > 600 && W < 1101 ? 20 : 0), b.p, bF, bT, (s.p - .55) * 2.4 * Math.min(1, rost)); } });
      if (s.g > .01) { /* подписи к частям стиля */
        const st = 44 + 256 * s.r, al = lim(s.g * 1.6 - .6, 0, 1), R = lim(18 * Math.sqrt(m / .85), 13, 20);
        const vyn = (cel, dx, dy, tx) => { const q = pr(...cel), x = q[0] + dx * m, y = q[1] + dy * m; c.globalAlpha = al; c.strokeStyle = c.fillStyle = bF; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(q[0], q[1], 4.5, 0, 7); c.fill(); birka(x, y + R * .92, tx, bF, bT, al); };
        vyn([121, 88, st + 42], 96, -34, 'знак'); vyn([22, BL, st - 40], -92, -120, 'шрифт'); vyn([BL, 14, st - 60], 104, -40, 'цвет'); vyn([BL, 30, st * .4], 112, 18, 'приём'); vyn([-50, 216, 14], -112, -4, 'носители');
      }
      if (rost > .8 && !o.bezbirki) { const q = pr(BL / 2, BL / 2, vys), im = KV.im.trim(); birka(q[0], q[1] + 4, 'вы где-то тут', '#D7FF5A', '#050407', (1 - s.r * 2.5) * Math.min(1, (rost - .8) * 3), 9); if (im || o.birka) birka(q[0], q[1] - (s.z > .5 ? 26 * m : 4), imyaB() || o.birka, '#D7FF5A', '#050407', s.r * 5 - 1.7, 9); }
      dop('verh');
    }

    function shag(dt) {
      t += dt; rost += dt * .95; const k = 1 - Math.exp(-3.4 * dt); let ed = s;
      for (const n in ts) { if (s[n] === undefined) s[n] = 0; s[n] += (ts[n] - s[n]) * k; if (Math.abs(ts[n] - s[n]) < .0015) s[n] = ts[n]; }
      if (pk < 1) { pk = Math.min(1, pk + dt * 2.2); smes(); }
      /* знак вращается по четверти оборота, между поворотами пауза */
      if (ts.k || ugol % (Math.PI / 2) > .001) { const f = (t % 1.5) / 1.5, q = Math.floor(ugol / (Math.PI / 2) + 1e-6); if (kv0 === null) kv0 = { t, q }; const e = (t - kv0.t) / 1.1; ugol = (kv0.q + plavno(Math.min(1, e))) * Math.PI / 2; if (e > 1.35) kv0 = ts.k ? { t, q: kv0.q + 1 } : null; if (!ts.k && e >= 1) { ugol = (kv0 ? kv0.q + 1 : 0) * Math.PI / 2; kv0 = null; } if (kv0 === null) ugol = 0; }
      doma.forEach(b => { const q = pr(b.x + 88, b.y + 88, b.vh || 0), d = Math.hypot(q[0] - mx, q[1] - my), e = b.park ? 0 : 20 * Math.exp(-d * d / (2 * Math.pow(120 * m, 2))); b.l += (e - b.l) * (1 - Math.exp(-7 * dt)); });
      lyudi.forEach(l => { l.q += l.v * dt; if (l.q > 1250) l.q = -560; if (l.q < -560) l.q = 1250; }); mash.forEach(l => { l.q += l.v * dt * 1.6; if (l.q > 1350) l.q = -650; if (l.q < -650) l.q = 1350; }); gosti.forEach(q => { q.d += q.v * dt / dl[q.p] * 1.5; if (q.d >= 1) q.d = 0; });
    }
    let kv0 = null;
    const smes = () => { P = { c: P0.c.map((q, i) => mix(q, P1.c[i], pk)), t: mix(P0.t, P1.t, pk), a: mix(P0.a, P1.a, pk), b: mix(P0.b, P1.b, pk) }; };
    function kadr(n) { if (!na) return; const dt = Math.min(.05, (n - pre) / 1000 || 0); pre = n; shag(dt); ris(); requestAnimationFrame(kadr); }
    const pusk = () => { if (TIHO) { ris(); return; } if (!na) { na = 1; pre = performance.now(); requestAnimationFrame(kadr); } };
    sceny.push(() => { const n = CVETA[KV.cv]; if (n !== P1.isx) { P0 = P; P1 = { ...n, isx: n }; pk = TIHO ? 1 : 0; smes(); } if (!na) ris(); });
    new ResizeObserver(razm).observe(cv); document.fonts.ready.then(() => ris());
    new IntersectionObserver(e => e[0].isIntersecting ? pusk() : (na = 0), { threshold: .02 }).observe(cv);
    if (matchMedia('(hover:hover)').matches && !o.bezruk) { const p = o.pole || cv; p.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }); p.addEventListener('pointerleave', () => { mx = my = -1e4; }); }
    return { sost(a, srazu) { Object.assign(ts, a); if (TIHO || srazu) { Object.assign(s, ts); if (srazu) rost = 9; ris(); } }, ris, DOMA };
  };
  window.kvartal.DOMA = DOMA;

  /* Общее для страниц: поля названия и цвета, ставни, название в готовом сообщении */
  const vse = (q, r) => [...(r || document).querySelectorAll(q)];
  vse('[data-kv-cvet]').forEach(p => { CVETA.forEach((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', q.c[1]); b.style.setProperty('--a', q.a); b.setAttribute('aria-label', q.n); b.setAttribute('aria-pressed', i === KV.cv); b.onclick = () => KV.cvet(i); p.append(b); }); });
  /* Название едет за человеком по страницам, пока открыта вкладка, и никуда не отправляется. Кнопка «Назад» возвращает его и в поле, и в сообщение */
  const pamyat = v => { try { if (v === undefined) return sessionStorage.getItem('kv-imya') || ''; v ? sessionStorage.setItem('kv-imya', v) : sessionStorage.removeItem('kv-imya'); } catch (e) { } return ''; };
  const polyaImya = vse('[data-kv-imya]');
  polyaImya.forEach(n => n.addEventListener('input', () => { pamyat(n.value.trim()); KV.imya(n.value); }));
  KV.im = pamyat().slice(0, 50); if (KV.im) { polyaImya.forEach(n => { n.value = KV.im; }); setTimeout(KV.obnov, 0); }
  addEventListener('pageshow', () => { const n = polyaImya.find(e => e.value.trim()); if (n && n.value !== KV.im) KV.imya(n.value); });
  /* Вписанное человеком попадает в готовое сообщение только в момент нажатия и сразу убирается: в коде страницы, а значит и в Вебвизоре, его нет.
     Страница добавляет своё так: KV.pismo.push((адрес, ссылка) => новый адрес). KV.vpishi ставит слово после «Поле: », если там пусто */
  KV.pismo = [];
  KV.vpishi = (h, pole, slovo) => { const k = encodeURIComponent(pole + ': '), i = h.indexOf(k), j = i + k.length; return slovo && i >= 0 && (j === h.length || /^(%0A|&)/i.test(h.slice(j))) ? h.slice(0, j) + encodeURIComponent(slovo) + h.slice(j) : h; };
  const pismo = e => {
    const a = e.target.closest && e.target.closest('a[data-tg], a[href^="mailto:"]'); if (!a) return; const h = a.getAttribute('href'); if (!/text=|body=/.test(h)) return;
    const im = KV.im.trim(); let n = h; for (const p of ['Компания', 'Компания и город', 'Название']) { const x = KV.vpishi(n, p, im); if (x !== n) { n = x; break; } }
    if (im) n = n.replace(/subject=[^&]*/, t => t + encodeURIComponent(': ' + im));   /* тема письма: «Проверка: Ромашка» */
    KV.pismo.forEach(f => { n = f(n, a); }); if (n !== h) { a.setAttribute('href', n); setTimeout(() => a.setAttribute('href', h), 0); }
  };
  document.addEventListener('click', pismo, true); document.addEventListener('auxclick', pismo, true);
  document.addEventListener('kv', () => {
    vse('[data-kv-imya]').forEach(n => { if (n.value !== KV.im) n.value = KV.im; });
    vse('[data-kv-cvet]').forEach(p => vse('button', p).forEach((b, i) => b.setAttribute('aria-pressed', i === KV.cv)));
  });
  const st = new IntersectionObserver(e => e.forEach(q => { if (q.isIntersecting) { q.target.classList.add('ot'); st.unobserve(q.target); } }), { threshold: .25 });
  vse('.stavni').forEach(e => st.observe(e));
})();

/* ---------- Сцены страницы собираются из разметки ----------
   <canvas data-kv="geroy" data-sost='{"r":1}'>  первый экран: город справа, на телефоне отдельным блоком
   <canvas data-kv="shagi"> и рядом [data-shag='{"r":.5}']  дом меняется по мере чтения */
(function () {
  'use strict';
  const mob = () => innerWidth < 760, TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('kv-js');
  /* data-kadr="масштаб x y" и data-kadr-m - свой кадр страницы: масштаб к обычному, x и y долями ширины и высоты */
  const svoy = (e, w, h, o) => { const a = ((mob() ? e.dataset.kadrM : e.dataset.kadr) || '').split(' ').map(Number); return a.length > 2 ? [o[0] * a[0], w * a[1], h * a[2]] : o; };
  /* полоса цен лежит поверх низа города */
  const polosa = KV.polosa = cv => { const p = cv.parentNode.querySelector(':scope > .kg-c'); return (p ? Math.max(0, cv.getBoundingClientRect().bottom - p.getBoundingClientRect().top) : 0) + 4; };
  const g = document.querySelector('canvas[data-kv="geroy"]');
  if (g) {
    const k = kvartal(g, { tema: g.dataset.tema || 'noch', birka: 'это вы', pole: g.parentNode, lyudi: mob() ? 26 : 42,
      niz: () => mob() ? 0 : polosa(g), vid: (x, y, w) => mob() ? 1 : (x - w * .5) / 90,
      gosti: +g.dataset.gosti || 0,
      kadr: (w, h) => svoy(g, w, h, mob() ? [.5 * Math.min(1.5, w / 375), w * .5, h * .74] : [.9 * Math.min(w / 1440, h / 740), w * (w > 1600 ? .735 : .715), h * .62]) });
    const s = JSON.parse(g.dataset.sost);
    if (TIHO) k.sost(s, 1); else setTimeout(() => k.sost(s), 1100);
  }
  const c = document.querySelector('canvas[data-kv="shagi"]');
  if (c) {
    const k = kvartal(c, { tema: c.dataset.tema || 'den', birka: 'это вы', pole: c.closest('section'), lyudi: mob() ? 20 : 36,
      niz: () => mob() ? 10 : 0, vid: (x, y, w) => mob() ? 1 : (x - w * .46) / 90,
      gosti: +c.dataset.gosti || 0,
      kadr: (w, h) => svoy(c, w, h, mob() ? [.46 * KV.mt(w, h, 1.4), w * .5, h * .72] : [.92 * Math.min(w / 1440, h / 780), w * .7, h * .6]) });
    const sh = [...c.closest('section').querySelectorAll('[data-shag]')];
    KV.shagi(sh, a => k.sost(JSON.parse(a.dataset.shag)));
  }
  /* Призыв внизу: тот же квартал с названием и цветом, которые выбрал посетитель */
  const v = document.querySelector('.prizyv .p-verh');
  if (v) {
    const p = document.createElement('canvas'); p.setAttribute('aria-hidden', 'true'); v.prepend(p);
    kvartal(p, { tema: 'noch', birka: 'это вы', pole: v, lyudi: mob() ? 14 : 30, gosti: 14, vid: (x, y, w) => mob() ? 1 : (x - w * .56) / 90,
      kadr: (w, h) => mob() ? [.43 * Math.min(1.5, w / 375), w * .5, h * .7] : [.74 * Math.min(w / 1440, 1.3), w * .76, h * .66] }).sost({ r: .9, v: 1, t: 1, z: 1, s: 1, p: 1, l: 1 });
  }
})();

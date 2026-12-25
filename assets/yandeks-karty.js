/* Только /uslugi/yandeks-karty/: карта первого экрана, метка и карточка в шагах, чек-лист. Без скрипта всё видно и читается */
(function () {
  'use strict';
  const d = document, w = window, TIHO = w.matchMedia('(prefers-reduced-motion: reduce)').matches, KV = w.KV;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 4);
  const mob = () => innerWidth < 760;
  const mix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); k = lim(k, 0, 1); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

  /* Метка: одна форма в городе, на карте и в карточках. x, y - остриё, r - радиус головы */
  const METKA = new Path2D('M0 0C-4-12-26-21-26-40a26 26 0 0 1 52 0C26-21 4-12 0 0Z');
  function metka(c, x, y, r, f, kontur) { c.save(); c.translate(x, y); c.scale(r / 26, r / 26); if (kontur) { c.strokeStyle = kontur; c.lineWidth = 6; c.stroke(METKA); } c.fillStyle = f; c.fill(METKA); c.restore(); }
  const bukva = () => (KV.im.trim().replace(/^["«'\s]+/, '')[0] || 'В').toUpperCase();
  const strok = () => { const a = KV.im.trim(), s = a.split(/\s+/); if (!a) return ['ВЫ']; if (s.length < 2) return [a]; let b = 1e9, r = [a]; for (let i = 1; i < s.length; i++) { const x = s.slice(0, i).join(' '), y = s.slice(i).join(' '), m = Math.max(x.length, y.length); if (m < b) { b = m; r = [x, y]; } } return r; };

  /* Название и цвет посетителя - во всех карточках */
  function kartochki() {
    const q = KV.CVETA[KV.cv], s = d.documentElement.style; s.setProperty('--dc', q.c[1]); s.setProperty('--dt', q.t); s.setProperty('--da', q.a); s.setProperty('--db', q.b);
    d.querySelectorAll('.kart [data-im]').forEach(e => { e.textContent = KV.im.trim() || 'Ваша компания'; }); podgon();
  }
  /* Кегль названия - по самому длинному слову: слово стоит в карточке целиком */
  const lin = d.createElement('canvas').getContext('2d');
  function podgon() {
    d.querySelectorAll('.kart [data-im]').forEach(e => {
      const p = e.parentNode, s = getComputedStyle(p), k = parseFloat(s.fontSize), mesto = p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); lin.font = `600 ${k}px Onest,Arial`;
      const g = Math.max(...e.textContent.split(/\s+/).map(x => lin.measureText(x).width - x.length * k * .035)); e.style.fontSize = mesto > 0 && g > mesto ? Math.max(9, k * mesto / g * .99) + 'px' : '';
    });
  }
  d.addEventListener('kv', kartochki); kartochki(); d.fonts.ready.then(podgon); w.addEventListener('resize', podgon);

  /* ---------- Первый экран: карта. Сначала план сверху с одинаковыми точками, потом камера наклоняется и видно дом, дверь и дорогу к ней ---------- */
  const box = d.querySelector('[data-karta]');
  if (box) {
    const cv = box.querySelector('canvas'), kart = box.querySelector('.kart'), c = cv.getContext('2d'), SH = 235, BL = 176, pole = box.closest('section');
    const C = { fon: '#E0DBEA', lot: '#EFEDF5', raz: '#C9C4D6', voda: '#C9BFFB', park: '#DED5F4', der: ['#C9BCEB', '#B9ABE2'], v: ['#FFFFFF', '#DAD5E6', '#C3BCD5'], ok: '#C6BFD8', okR: '#ADA5C4', sv: ['#A7A0B7', '#8C8798', '#756F84'], tx: '#4A4459', pin: '#6B6577', lyudi: ['#0C0A12', '#8C8798', '#0C0A12', '#D980B8'] };
    let zer = 5; const sl = () => (zer = zer * 16807 % 2147483647) / 2147483647;
    /* Дома: соседи с названиями, остальные по сетке. Ряд j = -2 занимает река, через неё идут мосты */
    const IM = { '0,1': ['Шиномонтаж', 'shina', 26], '1,1': ['Аптека', 'krest', 58], '1,0': ['Кофейня', 'chashka', 34], '1,-1': ['Цветы', 'cvetok', 44] }, PARK = ['-1,1', '2,0', '2,3', '0,-3', '-2,2'], doma = [];
    for (let i = -4; i < 6; i++) for (let j = -5; j < 5; j++) {
      const k = i + ',' + j, n = IM[k], a = sl(), h = 26 + a * 62; if (j === -2) continue;
      const b = { i, j, x: i * SH, y: j * SH, n: n && n[0], z: n && n[1], vy: !i && !j, park: PARK.includes(k), der: [] };
      if (b.park) for (let q = 0; q < 12; q++) b.der.push([16 + sl() * 146, 16 + sl() * 146, 9 + sl() * 8, sl() < .5 ? 0 : 1]);
      else b.b = b.vy ? [[0, 0, 176, 176, 104]] : n ? [[0, 0, 176, 176, n[2]]] : a < .33 ? [[0, 0, 176, 84, h + 20], [0, 84, 84, 92, h]] : a < .6 ? [[0, 0, 176, 176, h], [20, 20, 60, 60, 16, h]] : [[0, 0, 176, 176, h]];
      b.der.sort((p, q) => p[1] - q[1]); doma.push(b);
    }
    const lyudi = [...Array(mob() ? 22 : 38)].map(() => ({ os: sl() < .5, li: Math.floor(sl() * 6) - 3, sm: sl() < .5 ? 8 : 52, q: -900 + sl() * 2100, v: (sl() < .5 ? -1 : 1) * (12 + sl() * 11), f: sl() * 9, c: C.lyudi[sl() * 4 | 0] }));
    const mash = [[0, 0, 500, -52], [1, 0, 300, 46], [0, -1, 100, 50], [1, 1, -300, -48], [0, 1, 900, -44]].map(a => ({ os: !a[0], li: a[1], q: a[2], v: a[3], c: a[1] ? ['#4A4459', '#2A2438', '#17141F'] : ['#C9C4D6', '#A7A0B7', '#8C8798'] }));
    const PUT = [[660, 441], [205, 441], [205, 205], [140, 205], [140, 180]], DLP = PUT.slice(1).reduce((a, q, i) => a + Math.abs(q[0] - PUT[i][0]) + Math.abs(q[1] - PUT[i][1]), 0);
    const naputi = s => { for (let i = 1; i < PUT.length; i++) { const a = PUT[i - 1], b = PUT[i], e = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (s <= e) return [a[0] + (b[0] - a[0]) * s / e, a[1] + (b[1] - a[1]) * s / e]; s -= e; } return PUT[PUT.length - 1]; };
    const gosti = [0, .17, .36, .52, .71, .88].map((q, i) => ({ d: q, v: 26 + i % 3 * 4, f: i }));

    let W = 0, H = 0, D = 1, m = 1, ox = 0, oy = 0, co = 1, si = 0, sp = 1, cp = 0, T = TIHO ? 99 : 0, t = 0, na = 0, pre = 0, mx = 0, my = 0, ux = 0, uy = 0, kx = 0, ky = 0, niz = 0, lev = 0, pc = KV.cv, ps = KV.CVETA[KV.cv], pk = 1, pp = ps;
    const pr = (x, y, z = 0) => [ox + ((x - 88) * co - (y - 88) * si) * m, oy + (((x - 88) * si + (y - 88) * co) * sp - z * cp) * m];
    const put = (a) => { c.moveTo(...pr(a[0], a[1], a[2])); for (let i = 3; i < a.length; i += 3) c.lineTo(...pr(a[i], a[i + 1], a[i + 2])); c.closePath(); };
    const poly = (a, f) => { c.beginPath(); put(a); c.fillStyle = f; c.fill(); };
    const pram = (x, y, a, b, z = 0) => put([x, y, z, x + a, y, z, x + a, y + b, z, x, y + b, z]);
    const vid = X => mob() ? 1 : lim((X - W * .5) / 90, 0, 1);
    function korob(x, y, a, b, z, h, f) { poly([x, y + b, z, x + a, y + b, z, x + a, y + b, z + h, x, y + b, z + h], f[1]); poly([x + a, y, z, x + a, y + b, z, x + a, y + b, z + h, x + a, y, z + h], f[2]); poly([x, y, z + h, x + a, y, z + h, x + a, y + b, z + h, x, y + b, z + h], f[0]); }
    function okna(x, y, a, b, h, f, fr) {
      const n = Math.floor((a - 14) / 22), k = Math.floor((b - 14) / 22), e = Math.floor((h - 8) / 24); if (e < 1 || cp < .08) return;
      c.beginPath(); for (let r = 0; r < e; r++) for (let i = 0; i < n; i++) { const X = x + (a - n * 22) / 2 + i * 22 + 4, z = h - 22 - r * 24; put([X, y + b, z, X + 13, y + b, z, X + 13, y + b, z + 14, X, y + b, z + 14]); } c.fillStyle = f; c.fill();
      c.beginPath(); for (let r = 0; r < e; r++) for (let i = 0; i < k; i++) { const Y = y + (b - k * 22) / 2 + i * 22 + 4, z = h - 22 - r * 24; put([x + a, Y, z, x + a, Y + 13, z, x + a, Y + 13, z + 14, x + a, Y, z + 14]); } c.fillStyle = fr; c.fill();
    }
    /* Надписи лежат на земле и на крышах: ось текста вдоль улицы x или вдоль y */
    function plosko(x, y, z, vdolY, fn) { const q = pr(x, y, z); c.save(); vdolY ? c.transform(si * m, -co * sp * m, co * m, si * sp * m, q[0], q[1]) : c.transform(co * m, si * sp * m, -si * m, co * sp * m, q[0], q[1]); fn(); c.restore(); }
    function chel(x, y, f, col, al, k = 1) { const q = pr(x, y); al *= vid(q[0]); if (al < .02) return; const s = m * k, hh = 13 * (.45 + .55 * cp) * s, b = Math.abs(Math.sin(f)) * 1.2 * s; c.globalAlpha = al; c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = 6.6 * s; c.beginPath(); c.moveTo(q[0], q[1] - 3 * s - b); c.lineTo(q[0], q[1] - 3 * s - hh * .5 - b); c.stroke(); c.beginPath(); c.arc(q[0], q[1] - hh - 6.5 * s - b, 3.5 * s, 0, 7); c.fill(); c.globalAlpha = 1; c.lineCap = 'butt'; }
    function glif(v, x, y, r) { c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = c.strokeStyle = '#FFF';
      if (v === 'krest') { c.fillRect(-.16, -.5, .32, 1); c.fillRect(-.5, -.16, 1, .32); }
      if (v === 'shina') { c.lineWidth = .24; c.beginPath(); c.arc(0, 0, .38, 0, 7); c.stroke(); }
      if (v === 'chashka') { c.beginPath(); c.moveTo(-.44, -.38); c.lineTo(.28, -.38); c.lineTo(.18, .46); c.lineTo(-.34, .46); c.fill(); c.lineWidth = .13; c.beginPath(); c.arc(.32, -.06, .18, -1.6, 1.7); c.stroke(); }
      if (v === 'cvetok') { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.sin(i * 1.257) * .3, -Math.cos(i * 1.257) * .3, .23, 0, 7); c.fill(); } c.fillStyle = C.pin; c.beginPath(); c.arc(0, 0, .17, 0, 7); c.fill(); }
      c.restore(); }
    const vse = () => { const f = (a, b, e = io3) => e(lim((T - a) / (b - a), 0, 1)); return { nak: f(.5, 2.3), cv: f(2, 2.6), pin: f(2.2, 2.75, out), kart: T > 2.6, put: f(2.7, 4.6), g: f(4.2, 5) }; };

    function razm() {
      const r = cv.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      const k = kart.getBoundingClientRect(); kx = k.left - r.left; ky = k.top - r.top + Math.min(k.height * .3, 90);
      niz = mob() ? 0 : pole.querySelector('.kg-c').offsetHeight; lev = mob() ? 0 : pole.querySelector('.kg-p').getBoundingClientRect().right - r.left + 8; if (!na) ris();
    }
    /* отрезок целиком в сцене: не под карточкой, не под полосой цен и не у края */
    const tselo = (a, b) => { const x = Math.min(a[0], b[0]) - 12, X = Math.max(a[0], b[0]) + 12, y = Math.min(a[1], b[1]) - 8, Y = Math.max(a[1], b[1]) + 8; return x > 0 && X < W && y > 0 && Y < H - niz && !(X > kart.offsetLeft && x < kart.offsetLeft + kart.offsetWidth && Y > kart.offsetTop && y < kart.offsetTop + kart.offsetHeight); };
    function ris() {
      const e = vse(), M = mob(), n = e.nak, th = (24 * n + ux * 5) * Math.PI / 180, ph = (90 - 40 * n - uy * 4) * Math.PI / 180;
      co = Math.cos(th); si = Math.sin(th); sp = Math.sin(ph); cp = Math.cos(ph); m = (M ? .56 * Math.min(1.6, W / 375) : 1.12 * Math.min(W / 1440, H / 740)) * (.8 + .2 * n); ox = W * (M ? .3 : W > 1600 ? .628 : .64); oy = H * (M ? .52 : .47);
      if (pk < 1) pp = { c: pp.c.map((q, i) => mix(q, ps.c[i], pk)), t: ps.t, a: mix(pp.a, ps.a, pk), b: ps.b };
      const P = pk < 1 ? pp : ps;
      c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = C.fon; c.fillRect(0, 0, W, H);
      /* земля: река, кварталы, разметка, парки, улицы */
      c.beginPath(); for (let i = -7; i < 9; i++) pram(i * SH - 11, -2 * SH - 40, 198, BL + 80); c.fillStyle = C.voda; c.fill();
      c.beginPath(); for (let i = -7; i < 9; i++) for (let j = -7; j < 8; j++) if (j !== -2) pram(i * SH - 11, j * SH - 11, 198, 198); c.fillStyle = C.lot; c.fill();
      c.beginPath(); doma.forEach(b => b.park && pram(b.x - 11, b.y - 11, 198, 198)); c.fillStyle = C.park; c.fill();
      c.beginPath(); for (let i = -7; i < 9; i++) for (let j = -7; j < 8; j++) for (let q = 0; q < 5; q++) { pram(i * SH + q * 44 - 4, j * SH + 204, 20, 3); pram(i * SH + 204, j * SH + q * 44 - 4, 3, 20); } c.fillStyle = C.raz; c.fill();
      c.fillStyle = C.tx; c.textBaseline = 'middle'; c.font = '500 21px Onest,Arial';
      /* названия улиц: поперечные при наклоне уходят за дома, поэтому гаснут, продольные пишем, только если они целиком на виду */
      const ul = (x, y, s, v) => { const q = pr(x, y), a = vid(q[0] - 60) * (v ? +(n < .5 || tselo(q, pr(x, y - c.measureText(s).width - 12))) : 1 - n); if (a > .02) { c.globalAlpha = a * .8; plosko(x, y, 0, v, () => { const g = c.measureText(s).width; c.fillStyle = C.fon; c.fillRect(-10, -14, g + 20, 28); c.fillStyle = C.tx; c.fillText(s, 0, 1); }); c.globalAlpha = 1; } };
      ul(262, 206, 'Садовая улица'); ul(206, -60, 'Новый переулок', 1); ul(262, 441, 'Рыночная улица'); ul(441, 160, 'Мостовая', 1); ul(28, -29, 'Набережная');
      /* маршрут */
      if (e.put > .01) { let s = e.put * DLP; c.beginPath(); c.moveTo(...pr(...PUT[0])); for (let i = 1; i < PUT.length && s > 0; i++) { const a = PUT[i - 1], b = PUT[i], g = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), k = Math.min(1, s / g); c.lineTo(...pr(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)); s -= g; } c.lineJoin = 'round'; c.strokeStyle = P.c[1]; c.lineWidth = 9 * m; c.stroke(); }
      /* дома, люди, машины: от дальних к ближним */
      const A = [], kl = v => { const i = Math.floor(v / SH); return v - i * SH < BL + 2 ? i : i + .5; }, gl = (x, y) => kl(x) * si + kl(y) * co;
      doma.forEach(b => {
        const q = pr(b.x + 88, b.y + 88); if (!M && !b.vy && q[0] < W * .56) return; if (q[0] < -200 || q[0] > W + 220 || q[1] < -260 || q[1] > H + 260) return;
        A.push([b.i * si + b.j * co, () => {
          if (b.park) { b.der.forEach(z => { const p = pr(b.x + z[0], b.y + z[1], (6 + z[2]) * n); c.fillStyle = C.der[z[3]]; c.beginPath(); c.arc(p[0], p[1], z[2] * m, 0, 7); c.fill(); }); return; }
          const f = b.vy ? C.sv.map((z, i) => mix(z, P.c[i], e.cv)) : C.v;
          b.b.forEach(z => { const h = z[4] * n + .01, a = (z[5] || 0) * n; korob(b.x + z[0], b.y + z[1], z[2], z[3], a, h, f); c.beginPath(); pram(b.x + z[0] + 7, b.y + z[1] + 7, z[2] - 14, z[3] - 14, a + h); c.fillStyle = mix(f[0], f[1], b.vy ? .3 : .16); c.fill(); if (!z[5]) okna(b.x + z[0], b.y + z[1], z[2], z[3], h, b.vy ? mix(f[1], '#FFFFFF', .2) : C.ok, b.vy ? mix(f[2], '#FFFFFF', .16) : C.okR); });
          if (b.vy) { const h = 104 * n; poly([121, 176, 0, 159, 176, 0, 159, 176, 40 * n, 121, 176, 40 * n], '#0C0A12'); if (n > .3) korob(113, 176, 54, 15, 40 * n, 5, [mix(f[0], P.a, e.cv), mix(f[1], P.a, e.cv), mix(f[2], mix(P.a, '#0C0A12', .3), e.cv)]);
            if (e.cv > .02) plosko(16, 88, h, 0, () => { const st = strok(); c.font = '600 100px Onest,Arial'; const g = Math.max(...st.map(z => c.measureText(z).width)), s = Math.min(st.length > 1 ? 60 : 96, 144 / g * 100); c.font = `600 ${s}px Onest,Arial`; c.fillStyle = P.t; c.globalAlpha = e.cv; c.textBaseline = 'middle'; st.forEach((z, i) => c.fillText(z, 0, (i - (st.length - 1) / 2) * s * 1.04 + s * .04)); }); }
        }]);
      });
      const al = lim((T - 1.6) * 1.2, 0, 1);
      if (al > 0) {
        lyudi.forEach(l => { const a = l.li * SH + 176 + l.sm, x = l.os ? l.q : a, y = l.os ? a : l.q; A.push([gl(x, y) + .01, () => chel(x, y, l.f + t * 6, l.c, al)]); });
        mash.forEach(l => { const a = l.li * SH + 199 + (l.v > 0 ? -8 : 7), x = l.os ? l.q : a, y = l.os ? a : l.q; A.push([gl(x, y), () => { c.globalAlpha = al * vid(pr(x, y)[0]); if (c.globalAlpha > .02) { korob(x, y, l.os ? 28 : 13, l.os ? 13 : 28, 2, 8, l.c); l.os ? korob(x + 6, y + 1, 15, 11, 10, 6, l.c) : korob(x + 1, y + 6, 11, 15, 10, 6, l.c); } c.globalAlpha = 1; }]); });
        if (e.g > .01) gosti.forEach(g => { const s = g.d * DLP, z = naputi(s); A.push([gl(z[0], z[1]) + .02, () => chel(z[0], z[1], g.f + t * 7, '#0C0A12', e.g * Math.min(1, (DLP - s) / 16), 1.2)]); });
      }
      A.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      /* точки соседей и ваша. До наклона камеры все одинаковые */
      const r0 = M ? 9 : 15 * Math.min(1.3, m / 1.1), kf = M ? 12 : lim(17 * m / 1.1, 14, 22);
      doma.forEach(b => { if (!b.n) return; const q = pr(b.x + 88, b.y + 88, b.b[0][4] * n); if (!M && (q[0] < W * .55 || (q[0] > kx - 64 && q[1] - r0 * 3 < ky + kart.offsetHeight)) || (M && q[0] > kx - 14 && q[1] < ky + kart.offsetHeight)) return; c.font = `500 ${kf}px Onest,Arial`; const g2 = c.measureText(b.n).width / 2; if (q[0] - g2 < lev || q[0] + g2 > W - 4 || q[1] + kf * 1.5 > H - niz) return;   /* слово не помещается целиком - точку не ставим */
        metka(c, q[0], q[1], r0, C.pin); glif(b.z, q[0], q[1] - r0 * 40 / 26, r0 * .95); c.font = `500 ${kf}px Onest,Arial`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = C.tx; c.fillText(b.n, q[0], q[1] + kf * .9); c.textAlign = 'left'; });
      const a0 = pr(88, 88, 104 * n), a1 = pr(76, 206), px = a0[0] + (a1[0] - a0[0]) * e.pin, py = a0[1] + (a1[1] - a0[1]) * e.pin - Math.sin(Math.PI * e.pin) * 60 * m, R = r0 + ((M ? 17 : 30 * Math.min(1.3, m / 1.1)) - r0) * e.pin;
      if (e.kart) { const k = lim((T - 2.6) / .4, 0, 1), y0 = py - R * 40 / 26; c.strokeStyle = '#0C0A12'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + R, y0); const niK = kart.offsetTop + kart.offsetHeight, nize = y0 > niK - 16, X = px + R + (kart.offsetLeft + (nize ? 14 : 2) - px - R) * (nize ? Math.min(1, k * 1.5) : k); c.lineTo(X, y0); if (nize && k > .66) c.lineTo(X, y0 + (niK - 2 - y0) * (k * 3 - 2)); c.stroke(); }   /* метка ниже карточки - линия идёт углом, название на крыше не пересекает */
      metka(c, px, py, R, mix(C.pin, P.c[1], e.cv), e.cv > .5 ? '#FFFFFF' : 0); if (e.cv > .1) { c.globalAlpha = e.cv; c.font = `600 ${R * 1.2}px Onest,Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.t; c.fillText(bukva(), px, py - R * 40 / 26 + R * .06); c.textAlign = 'left'; c.globalAlpha = 1; }
      kart.classList.toggle('vidna', e.kart);
    }
    function kadr(z) { if (!na) return; const dt = Math.min(.05, (z - pre) / 1000 || 0), k = 1 - Math.exp(-4 * dt); pre = z; t += dt; T += dt; ux += (mx - ux) * k; uy += (my - uy) * k; if (pk < 1) pk = Math.min(1, pk + dt * 2.4);
      lyudi.forEach(l => { l.q += l.v * dt; if (l.q > 1300) l.q = -900; if (l.q < -900) l.q = 1300; }); mash.forEach(l => { l.q += l.v * dt * 1.5; if (l.q > 1500) l.q = -950; if (l.q < -950) l.q = 1500; }); gosti.forEach(g => { g.d += g.v * dt / DLP * 1.6; if (g.d >= 1) g.d = 0; });
      ris(); requestAnimationFrame(kadr); }
    d.addEventListener('kv', () => { if (KV.cv !== pc) { pc = KV.cv; pp = ps; ps = KV.CVETA[pc]; pk = TIHO ? 1 : 0; } if (!na) ris(); });
    new ResizeObserver(razm).observe(cv); d.fonts.ready.then(() => { razm(); });
    new IntersectionObserver(z => { if (z[0].isIntersecting && !TIHO) { if (!na) { na = 1; pre = performance.now(); requestAnimationFrame(kadr); } } else na = 0; }, { threshold: .02 }).observe(cv);
    if (w.matchMedia('(hover:hover)').matches && !TIHO) { pole.addEventListener('pointermove', z => { const r = pole.getBoundingClientRect(); mx = (z.clientX - r.left) / r.width * 2 - 1; my = (z.clientY - r.top) / r.height * 2 - 1; }); pole.addEventListener('pointerleave', () => { mx = my = 0; }); }
  }

  /* ---------- Шаги: метка переезжает с соседнего дома к вашей двери, карточка заполняется ---------- */
  const ks = d.querySelector('.ks .kart');
  if (ks) {
    const chasti = [...d.querySelectorAll('.ks [data-ch]')], cvs = d.querySelector('[data-shagi-k]'), sek = cvs.closest('section'), k2 = d.querySelector('.kart2'); let kx = 0, ky = 0, kw = 0;
    const razm = () => {
      ks.style.fontSize = ''; podgon();   /* на низком телефоне карточка целиком в сцене: если не помещается по высоте, мельче вся */
      if (mob()) { const est = cvs.clientHeight - ks.offsetTop - 9, nado = ks.offsetHeight; if (est > 0 && nado > est) { ks.style.fontSize = Math.max(10.5, parseFloat(getComputedStyle(ks).fontSize) * est / nado) + 'px'; podgon(); } }
      k2.style.fontSize = ks.style.fontSize; const a = ks.getBoundingClientRect(), b = cvs.getBoundingClientRect(); kx = a.left - b.left; ky = a.top - b.top; kw = a.width; k2.style.height = a.height + 'px'; };
    /* Кадр считаем от карточки: дом, метка соседа и дверь стоят слева от неё на любой ширине. 203.5 и 152 - от угла дома до метки и до левого края */
    const kadr = (W, H) => {
      razm(); const M = mob(), R = z => lim(30 * z, 15, 44), zaz = M ? 5 : 12; let z = M ? .47 * KV.mt(W, H, 1.4) : .874 * Math.min(W / 1440, H / 780);
      if (M) z = Math.min(z, (kx - zaz - 19) / 355.5); else if (W < 1000) z *= .9; return [z, Math.min(W * (M ? .235 : .622), kx - zaz - R(z) - 203.5 * z), H * (M ? .66 : .6)];
    };
    const doma = mob() || innerWidth >= 1000 ? undefined : w.kvartal.DOMA.filter(b => b.i >= b.j);   /* на планшете слева от дома стоит текст, соседей там нет */
    const sc = w.kvartal(cvs, { tema: 'noch', doma, bezbirki: 1, pole: sek, lyudi: mob() ? 20 : 36, gosti: 12, niz: () => mob() ? 10 : 0, prav: () => kx || 1e4, vid: (x, y, W) => mob() ? 1 : (x - W * .46) / 90, kadr });
    KV.shagi([...sek.querySelectorAll('[data-shag]')], a => sc.sost(JSON.parse(a.dataset.shag)));
    d.fonts.ready.then(razm); d.addEventListener('kv', razm);
    /* метка: 0 - на крыше кофейни, 1 - у вашей двери */
    const PUTI = [[[-140, 205], [44, 205], [44, 178]], [[205, -520], [205, 44], [178, 44]], [[205, 620], [205, 205], [44, 205], [44, 178]]];
    KV.dop = { zem(q) {   /* маршруты к обоим входам */
      const k = q.s.mr || 0, c = q.c; if (k < .01) return; c.strokeStyle = q.T.put; c.lineWidth = 7 * q.m;
      PUTI.forEach(p => { const L = p.map(z => q.pr(z[0], z[1])); let g = 0; for (let i = 1; i < L.length; i++) g += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); c.setLineDash([g * k, g * 2]); c.beginPath(); L.forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); c.stroke(); }); c.setLineDash([]);
    }, verh(q) {
      const s = q.s; if (s.mt === undefined) return; if (!kw) razm();
      /* бирку рисуем сами: она не заходит под карточку, длинное название встаёт в две строки */
      if (q.rost > .8) { const z = q.pr(88, 88, q.vh), r = lim(18 * Math.sqrt(q.m / .85), 13, 20), bir = (t, y, al) => { q.c.font = `600 ${r}px Onest,Arial`; const g = Math.max(...t.split('\n').map(i => q.c.measureText(i).width)) + r * 1.3; if (g < kx - 14) q.birka(Math.min(z[0], kx - 6 - g / 2), y, t, '#D7FF5A', '#050407', al, 9); };
        bir('вы где-то тут', z[1] + 4, (1 - s.r * 2.5) * Math.min(1, (q.rost - .8) * 3)); bir(q.imyaB(mob() ? 12 : 18) || 'это вы', z[1] - 4, s.r * 5 - 1.7); }
      const c = q.c, k = lim(s.mt, 0, 1), a = q.pr(323, 88, 48), b = q.pr(206, 44, 0), e = io3(k), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 70 * q.m, r = lim(30 * q.m, 15, 44), P = q.P, yy = y - r * 40 / 26;
      c.strokeStyle = '#0C0A12'; c.lineWidth = 2; const ps = kx > x, X = ps ? kx : kx + kw; c.beginPath(); c.moveTo(x + (ps ? r : -r), yy); c.lineTo(X, lim(yy, ky + 40, ky + ks.offsetHeight - 24)); c.stroke();
      metka(c, x, y, r, mix('#4A4459', P.c[1][0] === '#' ? P.c[1] : '#5B3DF5', k), '#FFFFFF');
      c.font = `600 ${r * 1.2}px Onest,Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k > .5 ? P.t : '#FFFFFF'; c.fillText(k > .5 ? q.bukva() : '?', x, yy + r * .06);
      chasti.forEach(z => z.classList.toggle('da', (s[z.dataset.ch] || 0) > .5));
    } };
    KV.obnov();
  }

  /* ---------- Чек-лист: «да», «нет», счёт, свет в окнах и названия пунктов в сообщении ---------- */
  const ch = d.querySelector('[data-chek]');
  if (ch) {
    const li = [...ch.querySelectorAll('.chek-sp > li')], kl = ch.querySelectorAll('.chek-kl i');
    const n = ch.querySelector('[data-n]'), t = ch.querySelector('[data-t]'), a = ch.querySelector('[data-spisok]');
    const osn = a.href, baza = osn.split('?')[0], tekst = decodeURIComponent(osn.split('?text=')[1] || ''), otv = [];
    const imya = x => { const s = x.querySelector('b').textContent; return s[0].toLowerCase() + s.slice(1); };
    const schet = () => {
      const V = li.length, net = [], pusto = []; li.forEach((x, i) => { if (otv[i] === 'net') net.push(imya(x)); else if (!otv[i]) pusto.push(imya(x)); kl[i].className = otv[i] || ''; });
      const ost = pusto.length, otm = V - ost, k = net.length;
      if (!otm) { n.textContent = V; t.textContent = 'пунктов в списке'; a.href = osn; return; }
      /* крупно: сколько отмечено, а когда список пройден - сколько исправить */
      n.textContent = ost || !k ? otm : k;
      t.textContent = ost ? 'из\u00a0' + V + ' отмечено, исправить:\u00a0' + k : k ? 'из\u00a0' + V + ' надо исправить' : 'из\u00a0' + V + ' в\u00a0порядке';
      a.href = baza + '?text=' + encodeURIComponent(tekst.replace(/\s+$/, '') + '\n' + (ost ? 'Отметили ' + otm + ' из ' + V + '. ' : 'Прошли список из ' + V + ' пунктов. ')
        + (k ? 'Исправить: ' + net.join(', ') + '.' : ost ? 'Отмеченное в порядке.' : 'Всё в порядке.') + (ost ? ' Не отмечено: ' + (ost > 5 ? ost : pusto.join(', ')) + '.' : ''));
    };
    li.forEach((x, i) => {
      const g = d.createElement('div'); g.className = 'dn'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', x.querySelector('b').textContent + ': в порядке?');
      [['da', 'Да'], ['net', 'Нет']].forEach(z => {
        const b = d.createElement('button'); b.type = 'button'; b.className = z[0]; b.textContent = z[1]; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => { otv[i] = otv[i] === z[0] ? '' : z[0]; [...g.children].forEach(y => y.setAttribute('aria-pressed', String(y.className === otv[i]))); schet(); });
        g.appendChild(b);
      });
      x.appendChild(g);
    });
  }

  /* Ссылка на ведение раскрывает ответ */
  function otkr() { const e = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } }
  w.addEventListener('hashchange', otkr); otkr();
})();

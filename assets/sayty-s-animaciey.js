/* Живой дом: этажи поворачиваются, выезжают, крыша раскрывается, прохожие останавливаются. Свои сцены на движке kvartal.js.
   Нижний этаж рисует движок (r = 0, высота 44), остальное - здесь, через KV.dop. Состояния, всё от 0 до 1:
   zh представление первого экрана, e этажи врозь с подписями, pl комнаты без крыши, cv материалы и повороты, pc заявки летят между домами */
(function () {
  'use strict';
  if (!window.kvartal || !window.KV) return;
  const TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, NO = '#0C0A12', BE = '#F4F2FA', PI2 = Math.PI / 2, A = 176, mob = () => innerWidth < 760;
  const ETAZHI = [48, 48, 48, 74], IMENA = ['склад', 'мастерская', 'офис', 'вывеска'], pam = new Map();
  const TOLPA = [[96, 190], [70, 212], [44, 192], [20, 214], [-4, 196], [-28, 212], [58, 226], [-52, 200], [190, 92], [212, 66], [192, 40], [214, 16], [196, -8], [212, -34], [226, 52], [200, -58]];
  const DUGI = [[88, 330, 40], [330, 88, 44], [323, 330, 90], [-140, 88, 134], [88, -140, 150]];
  let hod = 0;   /* сколько прочитано в шаге «комнаты»: прохожий идёт за прокруткой */

  /* повёрнутая вокруг оси коробка: видимые грани, потом крышка. gran(c, номер) рисует в координатах грани 0..a, 0..h */
  function prizma(q, x, y, a, u, z, h, gran) {
    const { c, pr, poly, mix, lim, P } = q, R = a / Math.SQRT2, g = [0, 1, 2, 3].map(i => [x + Math.cos(u + Math.PI / 4 + i * PI2) * R, y + Math.sin(u + Math.PI / 4 + i * PI2) * R]);
    [0, 1, 2, 3].map(i => { const p = g[i], k = g[(i + 1) % 4], nx = (p[0] + k[0]) / 2 - x, ny = (p[1] + k[1]) / 2 - y; return { p, k, v: nx + ny, s: (nx - ny) / a }; }).filter(f => f.v > .5).sort((a, b) => a.v - b.v).forEach(f => {
      const a1 = pr(f.k[0], f.k[1], z + h), b1 = pr(f.p[0], f.p[1], z + h), c1 = pr(f.p[0], f.p[1], z), d1 = pr(f.k[0], f.k[1], z), cv = mix(P.c[1], P.c[2], lim(f.s + .5, 0, 1));
      poly(c, [a1, b1, c1, d1], cv); c.save(); c.transform((b1[0] - a1[0]) / a, (b1[1] - a1[1]) / a, (d1[0] - a1[0]) / h, (d1[1] - a1[1]) / h, a1[0], a1[1]); gran(c, cv); c.restore();
    });
    poly(c, g.map(p => pr(p[0], p[1], z + h)), P.c[0]);
  }

  KV.dop = {
    dom(q) {
      const { c, s, pr, poly, korob, mix, lim, plavno, P, T } = q; if (s.zh === undefined) return;
      let M = pam.get(c.canvas); if (!M) pam.set(c.canvas, M = { n: 0, t0: -9, r: [0, 0, 0, 0], ruka: 0, t: 0, tishe: -9 });
      const t = q.t, dt = Math.min(.05, t - M.t); M.t = t; const vh = q.vh, vyh = k => 1 - Math.pow(1 - lim(k, 0, 1), 3);
      /* двери нижнего этажа */
      if (q.rost > .8) [[pr(28, A, 26), pr(60, A, 26), pr(60, A, 0), pr(28, A, 0)], [pr(A, 60, 26), pr(A, 28, 26), pr(A, 28, 0), pr(A, 60, 0)]].forEach(Q => poly(c, Q, NO));

      /* ---- этаж с комнатами поднимается над домом и увеличивается, по нему идёт человек ---- */
      if (s.pl > .02) {
        const kp = plavno(lim(s.pl, 0, 1)), S = 1 + (mob() ? .58 : .72) * kp, Z = vh - 28 + 104 * kp, X = v => 88 + (v - 88) * S, pp = (x, y, z) => pr(X(x), X(y), Z + z * S), ko = (x, y, w, d, z, h, f) => korob(X(x), X(y), w * S, d * S, Z + z * S, h * S, f), h = 28;
        c.globalAlpha = lim(s.pl * 2.4 - .3, 0, 1); ko(0, 0, A, A, -3, h + 3, [mix(P.c[0], '#FFFFFF', .2), P.c[1], P.c[2]]);
        c.save(); poly(c, [pp(8, 8, h), pp(168, 8, h), pp(168, 168, h), pp(8, 168, h)]); c.clip();
        const st = [mix(P.c[0], '#FFFFFF', .5), mix(P.c[0], '#FFFFFF', .28), mix(P.c[0], '#FFFFFF', .12)], be = [BE, '#DAD5E6', '#C3BCD5'], ro = ['#FBD3EC', '#F3A6D8', '#D98ABD'], ak = [mix(P.a, '#FFFFFF', .3), P.a, mix(P.a, NO, .2)], te = ['#4A4459', '#2A2438', '#17141F'];
        poly(c, [pp(8, 8, 0), pp(168, 8, 0), pp(168, 168, 0), pp(8, 168, 0)], BE); poly(c, [pp(8, 8, h), pp(8, 168, h), pp(8, 168, 0), pp(8, 8, 0)], st[2]); poly(c, [pp(8, 8, h), pp(168, 8, h), pp(168, 8, 0), pp(8, 8, 0)], st[1]);
        const PUT = [[44, 152], [44, 110], [87, 104], [87, 66], [50, 66], [87, 66], [87, 104], [100, 104], [100, 150]], n = Math.min(PUT.length - 1.001, hod * (PUT.length - 1)), i = Math.floor(n), f = n - i, a = PUT[i], b = PUT[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d, al = c.globalAlpha;
        c.globalAlpha = al * .6; poly(c, [pp(x, y, 0), pp(x + dx * 46 - dy * 24, y + dy * 46 + dx * 24, 0), pp(x + dx * 46 + dy * 24, y + dy * 46 - dx * 24, 0)], P.a); c.globalAlpha = al;
        c.strokeStyle = P.c[1]; c.lineWidth = 3.4 * q.m; c.setLineDash([8 * q.m, 6 * q.m]); c.beginPath(); PUT.slice(0, i + 1).concat([[x, y]]).forEach((p, j) => { const o = pp(p[0], p[1], 0); j ? c.lineTo(...o) : c.moveTo(...o); }); c.stroke(); c.setLineDash([]);
        [[12, 14, 7, 52, 16, st], [19, 14, 13, 52, 8, ro], [40, 24, 18, 22, 7, be], [78, 8, 4, 40, 20, st], [104, 12, 50, 40, 9, be], [104, 12, 10, 40, 15, ro], [140, 14, 14, 36, 11, ro], [8, 82, 62, 4, 20, st], [106, 82, 62, 4, 20, st], [122, 112, 28, 26, 10, te], [110, 118, 8, 14, 6, ak], [154, 118, 8, 14, 6, ak], [10, 96, 12, 44, 14, ak]].map(k => [k[0] + k[2] / 2 + k[1] + k[3] / 2, () => ko(k[0], k[1], k[2], k[3], 0, k[4], k[5])])
          .concat([[x + y, () => { const p0 = pp(x, y, 3), p1 = pp(x, y, 10), p2 = pp(x, y, 18), r = S * q.m; c.strokeStyle = c.fillStyle = NO; c.lineCap = 'round'; c.lineWidth = 6.4 * r; c.beginPath(); c.moveTo(...p0); c.lineTo(...p1); c.stroke(); c.beginPath(); c.arc(p2[0], p2[1], 3.4 * r, 0, 7); c.fill(); c.lineCap = 'butt'; }]]).sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
        c.restore(); c.globalAlpha = 1;
      }

      /* ---- представление: поворот, ящики, крыша ---- */
      const kt = t % 11, pr1 = TIHO ? 1 : plavno(lim((kt - 4.4) / 1.3, 0, 1)) - plavno(lim((kt - 9) / 1.3, 0, 1)), zh = s.zh, kry = zh * pr1, yash = zh * (TIHO ? 1 : plavno(lim((kt - 4) / 1.2, 0, 1)) - plavno(lim((kt - 9.4) / 1.2, 0, 1)));
      const idet = (zh > .5 && kt > 1.2 && kt < 1.5 && t - M.tishe > 7) || (s.cv > .5 && t - M.t0 > 2.7);
      if (!TIHO && idet && t - M.t0 > 2.5) { M.n++; M.t0 = t; }
      const ug = i => { const k = plavno(lim((t - M.t0 - i * .17) / 1.35, 0, 1)); M.r[i] += (M.ruka - M.r[i]) * (1 - Math.exp(-dt * (9 - i * 1.7))); return (k - 1) * PI2 + M.r[i] + (TIHO ? s.cv * i * .2 : 0); };

      if (s.pl < .98) {
        c.globalAlpha = lim(1 - s.pl * 1.5, 0, 1); let z = vh;
        ETAZHI.forEach((hh, i) => {
          const k = TIHO ? 1 : 1 - Math.pow(1 - lim((q.rost - .55 - i * .2) / .7, 0, 1), 4), h = hh * k; if (h < 2) return;
          const u = ug(i), zz = z + s.e * 26 * (i + 1) + s.pl * 200, dx = i === 2 ? yash * 38 : 0, dy = i === 1 ? yash * 38 : 0, tip = (i + M.n) % 3; z += h;
          if (s.e > .02) poly(c, [pr(6, 6, zz - s.e * 26), pr(170, 6, zz - s.e * 26), pr(170, 170, zz - s.e * 26), pr(6, 170, zz - s.e * 26)], mix(P.c[2], NO, .3 * s.e));
          prizma(q, 88 + dx, 88 + dy, A, u, zz, h, (c, cv) => {
            c.scale(1, k); const al = c.globalAlpha;
            if (i === 3) { c.fillStyle = P.a; c.fillRect(0, 0, A, hh); const st = q.strok(), r = q.nadp(st, A - 24, 62); c.font = `600 ${r}px Onest,Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.b; st.forEach((w, j) => c.fillText(w, A / 2, hh / 2 + (j - (st.length - 1) / 2) * r + r * .05)); c.textAlign = 'left'; return; }
            /* окна: по ним бежит волна света */
            c.globalAlpha = al * (1 - s.cv); for (let j = 0; j < 6; j++) { const v = TIHO ? (j + i * 2) % 4 === 0 : Math.sin(t * 1.5 - j * .75 - i * 1.4) > .72; c.fillStyle = v ? P.a : mix(cv, '#FFFFFF', .17); c.fillRect(13 + j * 26, 12, 20, hh - 22); }
            if (s.cv > .01) { c.globalAlpha = al * s.cv; c.fillStyle = [mix(cv, '#FFFFFF', .3), P.a, '#F3A6D8'][tip];
              if (tip === 0) for (let j = 0; j < 15; j++) c.fillRect(4 + j * 11.6, 0, 5.4, hh);
              if (tip === 1) for (let j = 0; j < 11; j++) for (let e = 0; e < 3; e++) if ((j + e) % 2) c.fillRect(j * 16, e * 16, 16, 16);
              if (tip === 2) { c.beginPath(); c.rect(0, 0, A, hh); c.clip(); for (let j = -3; j < 9; j++) { c.beginPath(); c.moveTo(j * 24, hh); c.lineTo(j * 24 + hh, 0); c.lineTo(j * 24 + hh + 11, 0); c.lineTo(j * 24 + 11, hh); c.fill(); } } }
            c.globalAlpha = al;
          });
        });
        /* крыша: четыре лепестка, из-под них поднимается знак */
        const zk = z + s.e * 26 * 5 + s.pl * 200, u = ug(3) * 0, N1 = 12, N2 = 164, ot = kry * 2.15, L = 76;
        if (s.e > .02) korob(0, 0, A, A, zk, 7, [mix(P.c[0], '#FFFFFF', .2), P.c[1], P.c[2]]);
        if (kry > .01 && q.rost > 1.5) {
          const v1 = pr(N1, N1, z), v2 = pr(N2, N1, z), v3 = pr(N2, N2, z), v4 = pr(N1, N2, z), g = 70; poly(c, [v1, v2, v3, v4], mix(P.c[2], NO, .55));
          c.save(); poly(c, [v1, v2, v3, v4]); c.clip(); poly(c, [v1, v4, pr(N1, N2, z - g), pr(N1, N1, z - g)], mix(P.c[2], NO, .25)); poly(c, [v1, v2, pr(N2, N1, z - g), pr(N1, N1, z - g)], mix(P.c[2], NO, .4)); c.restore();
          const cs = Math.cos(ot), sn = Math.sin(ot), lep = (p1, p2, ox, oy, zad) => poly(c, [pr(...p1, z), pr(...p2, z), pr((p1[0] + p2[0]) / 2 + ox * L * cs, (p1[1] + p2[1]) / 2 + oy * L * cs, z + L * sn)], zad ? (ot < 1 ? P.c[0] : mix(P.a, NO, ox ? 0 : .14)) : mix(P.c[0], '#FFFFFF', ox ? .12 : .3));
          lep([N1, N1], [N1, N2], 1, 0, 1); lep([N1, N1], [N2, N1], 0, 1, 1);
          c.save(); poly(c, [v4, v3, v2, [v2[0], v2[1] - 900], [v4[0], v4[1] - 900]]); c.clip(); q.kub(88, 88, z - 74 + 98 * kry, 72, (TIHO ? .5 : t * .9), P.a, P.b); c.restore();
          lep([N2, N1], [N2, N2], -1, 0, 0); lep([N1, N2], [N2, N2], 0, -1, 0);
        }
        c.globalAlpha = 1; M.z = z;
        if (s.e > .5) M.pod = ETAZHI.reduce((a, h, i) => { const n = a.length ? a[a.length - 1][2] : vh; a.push([IMENA[i], n + h / 2 + s.e * 26 * (i + 1), n + h]); return a; }, []).concat([['крыша', z + s.e * 26 * 5 + 4]]);
      }

      /* ---- прохожие остановились и смотрят ---- */
      if (zh > .02) TOLPA.slice(0, mob() ? 11 : 16).forEach((p, i) => {
        const k = TIHO ? 1 : lim((q.rost - 1.7 - i * .16) / 2.6, 0, 1), e = 1 - Math.pow(1 - k, 2), sl = p[1] > 180, x = sl ? p[0] - (1 - e) * 190 : p[0], y = sl ? p[1] : p[1] - (1 - e) * 190; if (k <= 0) return;
        q.chel(x, y, k < 1 ? i + t * 7 : 0, T.lyudi[i % 4], Math.min(1, k * 5) * zh);
        if (k === 1 && kry > .6 && i % 3 === 0) { const o = pr(x, y, 24); c.globalAlpha = Math.sin(t * 2.2 + i * 2) > .93 ? 1 : .0; c.fillStyle = '#FFFFFF'; c.fillRect(o[0] - 4 * q.m, o[1] - 3 * q.m, 8 * q.m, 6 * q.m); c.globalAlpha = 1; }
      });
    },

    verh(q) {
      const { c, s, pr, poly, birka, lim, P, T } = q; if (s.zh === undefined) return; const M = pam.get(c.canvas); if (!M || !M.z) return;
      /* подпись у каждого слоя */
      if (s.e > .55 && M.pod) { const al = lim(s.e * 3 - 2, 0, 1), r = lim(18 * Math.sqrt(q.m / .85), 13, 20); M.pod.forEach(p => {   /* подпись стоит справа от дома и названия не закрывает */
        const a = pr(A, 14, p[1]), x = pr(A, 0, p[1])[0] + (mob() ? 12 : 64); c.font = `600 ${r}px Onest,Arial`; const w = c.measureText(p[0]).width + r * 1.3; c.globalAlpha = al; c.strokeStyle = c.fillStyle = BE; c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(x, a[1]); c.stroke(); c.beginPath(); c.arc(a[0], a[1], 4, 0, 7); c.fill(); birka(x + w / 2, a[1] + r * .92, p[0], BE, NO, al); }); }
      /* заявки летят по дугам между крышами */
      if (s.pc > .02) DUGI.forEach((d, i) => {
        const dug = k => pr(d[0] + (88 - d[0]) * k, d[1] + (88 - d[1]) * k, d[2] + (M.z - d[2]) * k + 150 * 4 * k * (1 - k)), n = 26, k1 = lim(s.pc * 1.6 - i * .1, 0, 1);
        c.strokeStyle = T.put; c.lineWidth = 3 * q.m; c.beginPath(); for (let j = 0; j <= n * k1; j++) { const o = dug(j / n); j ? c.lineTo(...o) : c.moveTo(...o); } c.stroke();
        for (let j = 0; j < 2; j++) { const k = ((TIHO ? .3 : t0(q) * .32) + i * .23 + j * .5) % 1; if (k > k1) continue; const o = dug(k), r = 8 * q.m; c.globalAlpha = Math.min(1, k * 8, (1 - k) * 8);
          poly(c, [[o[0], o[1] - r], [o[0] + r * .87, o[1] - r / 2], [o[0], o[1]], [o[0] - r * .87, o[1] - r / 2]], '#FFFFFF'); poly(c, [[o[0] - r * .87, o[1] - r / 2], [o[0], o[1]], [o[0], o[1] + r], [o[0] - r * .87, o[1] + r / 2]], '#F3A6D8'); poly(c, [[o[0] + r * .87, o[1] - r / 2], [o[0], o[1]], [o[0], o[1] + r], [o[0] + r * .87, o[1] + r / 2]], '#D98ABD'); c.globalAlpha = 1; }
      });
    }
  };
  const t0 = q => q.t;

  const doma = kvartal.DOMA.map(b => b.z === 'krest' ? Object.assign({}, b, { h: 88, szh: 0 }) : b);
  /* первый экран */
  const g = document.querySelector('canvas[data-zhivoy="geroy"]');
  if (g) {
    const sek = g.parentNode, k = kvartal(g, { tema: 'noch', doma, bezbirki: 1, pole: sek, lyudi: mob() ? 20 : 36, niz: () => mob() ? 0 : KV.polosa(g), vid: (x, y, w) => mob() ? 1 : (x - w * .52) / 90,
      kadr: (w, h) => mob() ? [.8 * Math.min(1.5, w / 375), w * .5, h * .8] : [1.34 * Math.min(w / 1440, h / 836), w * .775, h * .71] });
    k.sost({ v: 1, zh: 1, e: 0, pl: 0, cv: 0, pc: 0 }, TIHO);
    if (!TIHO) {   /* дом можно повернуть рукой: этажи догоняют друг друга */
      let nach = null; const mem = () => pam.get(g);
      g.addEventListener('pointerdown', e => { const M = mem(); if (!M) return; nach = { x: e.clientX, r: M.ruka }; g.setPointerCapture(e.pointerId); g.classList.add('tyanut'); });
      g.addEventListener('pointermove', e => { const M = mem(); if (nach && M) { M.ruka = nach.r - (e.clientX - nach.x) * .011; M.tishe = M.t; } });
      const kon = () => { const M = mem(); if (nach && M) M.ruka = Math.round(M.ruka / PI2) * PI2; nach = null; g.classList.remove('tyanut'); };
      g.addEventListener('pointerup', kon); g.addEventListener('pointercancel', kon);
    }
  }
  /* шаги: что показывает сцена */
  const cv = document.querySelector('canvas[data-zhivoy="shagi"]');
  if (cv) {
    const sek = cv.closest('section'), k = kvartal(cv, { tema: 'temno', doma, bezbirki: 1, pole: sek, lyudi: mob() ? 16 : 30, niz: () => 0, vid: (x, y, w) => mob() ? 1 : (x - w * .48) / 90,
      kadr: (w, h) => mob() ? [.59 * KV.mt(w, h, 1.4), w * .43, h * .815] : [1.16 * Math.min(w / 1440, h / 836), w * .7, h * .73] });
    const sh = [...sek.querySelectorAll('[data-shag]')], komn = sek.querySelector('[data-komnaty]');
    k.sost(Object.assign({ v: 1, zh: 0 }, JSON.parse(sh[0].dataset.shag)), TIHO);
    KV.shagi(sh, q => k.sost(JSON.parse(q.dataset.shag)));
    const pro = () => { const r = komn.getBoundingClientRect(), y = innerHeight * (mob() ? .67 : .53); hod = Math.max(0, Math.min(1, (y - r.top) / r.height)); if (TIHO) { hod = .8; } };
    if (komn) { addEventListener('scroll', pro, { passive: true }); pro(); }
  }
})();

/* Прогулка по квартире: прокрутка листает кадры концепта «Пространство».
   Кадры грузятся, только когда экран близко: сначала каждый восьмой, потом остальные. За экраном ничего не рисуем.
   Без скрипта, при отключённом движении и в режиме экономии трафика стоит первый кадр. */
(function () {
  'use strict';
  var s = document.querySelector('.progulka');
  if (!s || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var c = s.querySelector('canvas'), x = c.getContext('2d'), okno = s.querySelector('.pg-okno');
  var N = 110, SHAG = matchMedia('(max-width: 760px)').matches ? 3 : 2, n = Math.floor((N - 1) / SHAG) + 1;
  var k = new Array(n), W = 0, H = 0, HK = 0, tek = 0, bylo = -1, vidno = false, idet = false, nachato = false;
  /* комнаты по кадрам записи: гостиная, кухня с 36-го, спальня с 83-го */
  var KUH = 36, SPA = 83, kom = s.querySelectorAll('.pg-k li'), tk = 0;
  s.classList.add('zhivaya');

  function razmer() {
    var d = Math.min(devicePixelRatio || 1, 2); W = okno.clientWidth; H = okno.clientHeight;
    HK = W < H ? H - s.querySelector('.pg-tx').offsetHeight + 2 : H;   /* на телефоне кадр целиком над подписью, кровать и диван видны */
    c.width = Math.round(W * d); c.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); bylo = -1; pusk();
  }
  function kadr(i) {   /* нужного кадра ещё нет - берём ближайший готовый */
    for (var j = 0; j < n; j++) { if (k[i - j]) return i - j; if (k[i + j]) return i + j; }
    return -1;
  }
  function f() {
    var r = s.getBoundingClientRect(), p = Math.max(0, Math.min(1, -(r.top - 64) / (r.height - H)));
    var cel = p * (n - 1); tek += (cel - tek) * .16; if (Math.abs(cel - tek) < .02) tek = cel;
    var i = kadr(Math.round(tek));
    if (i >= 0 && i !== bylo) {
      var im = k[i], m = Math.max(W / im.width, HK / im.height), w = im.width * m, h = im.height * m;
      var nom = i * SHAG, sp = Math.max(0, Math.min(1, (nom - SPA + 2) / 4));
      var fx = W < H ? .5 + .25 * sp : .5;   /* на узком экране в спальне кадр сдвинут вправо, к кровати */
      var t = nom < KUH ? 0 : nom < SPA ? 1 : 2;
      if (t !== tk && kom[t]) { kom[tk].className = ''; kom[t].className = 'tut'; tk = t; }
      x.drawImage(im, (W - w) * fx, (HK - h) / 2, w, h); bylo = i;
    }
    if (vidno && tek !== cel) requestAnimationFrame(f); else idet = false;
  }
  function pusk() { if (vidno && !idet) { idet = true; requestAnimationFrame(f); } }
  function gruzim() {
    if (nachato) return; nachato = true;
    var q = [], i; for (i = 0; i < n; i += 8) q.push(i); for (i = 0; i < n; i++) if (i % 8) q.push(i);
    function sled() {
      if (!q.length) return; var i = q.shift(), im = new Image();
      im.onload = function () { k[i] = im; if (Math.abs(i - tek) < 9) { bylo = -1; pusk(); } sled(); }; im.onerror = sled;
      im.src = '/keysy/prostranstvo-koncept/koncept/f/' + ('00' + i * SHAG).slice(-3) + '.webp';
    }
    for (i = 0; i < 4; i++) sled();
  }
  new IntersectionObserver(function (e) { if (e[0].isIntersecting) gruzim(); }, { rootMargin: '60% 0px' }).observe(s);
  new IntersectionObserver(function (e) { vidno = e[0].isIntersecting; pusk(); }).observe(s);
  addEventListener('scroll', pusk, { passive: true });
  addEventListener('resize', razmer); razmer();
})();

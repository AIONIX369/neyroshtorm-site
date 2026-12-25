/* Страница /uslugi/sayty/: фасад дома собирается как страница сайта. Рисует поверх вашего дома через KV.dop (kvartal.js).
   Слева страница на компьютере, справа та же страница на телефоне. Свои состояния, всё от 0 до 1:
   f план на стене, vs вывеска, vi витрина, ce ценники, dv дверь и кнопка, sp окно справочной, nt ночной свет на тротуаре, pt пути посетителей */
(function () {
  'use strict';
  if (!window.KV) return;
  const NIZ = 274, TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, NO = '#0C0A12', BE = '#F4F2FA';
  const PUTI = [['из поиска', [[-290, 205], [44, 205], [44, 178]], [-74, 205]], ['с Карт', [[205, -520], [205, 205], [44, 205], [44, 178]], [205, -62]]];
  /* части страницы: слева и справа одни и те же, у телефона узкие. [от левого края стены, от верха, ширина, высота] */
  const MESTA = [
    { bar: [0, 0, 176, 15], vs: [8, 23, 160, 56], vi: [8, 88, 112, 90], sp: [128, 88, 40, 90], dv: [22, 196, 42, 78], kn: [74, 198, 92, 32] },
    { bar: [48, 40, 84, 11], vs: [52, 55, 76, 32], vi: [52, 92, 76, 60], sp: [52, 197, 76, 26], kn: [52, 163, 76, 26] }];

  KV.dop = {
    zem(q) {
      const { c, s, pr, poly, T } = q;
      if (s.nt > .01) {   /* свет из витрины и двери лежит на тротуаре */
        c.globalAlpha = s.nt * .34;
        poly(c, [pr(10, 177), pr(120, 177), pr(150, 232), pr(-8, 232)], q.P.c[0]); poly(c, [pr(177, 124), pr(177, 48), pr(232, 34), pr(232, 142)], q.P.c[0]);
        c.globalAlpha = s.nt * .5; poly(c, [pr(24, 177), pr(62, 177), pr(74, 214), pr(16, 214)], BE); c.globalAlpha = 1;
      }
      if (s.pt > .01) {
        c.strokeStyle = T.put; c.lineWidth = 7 * q.m; c.lineJoin = 'round';
        /* улица из поиска начинается правее колонки с текстом */
        const nach = innerWidth < 760 ? -1e4 : 205 + (q.W * .46 - pr(0, 0)[0]) / (.866 * q.m);
        PUTI.forEach(p => { const L = p[1].map((a, i) => i || a[0] > 0 ? pr(a[0], a[1]) : pr(Math.max(a[0], nach), a[1])); let d = 0; for (let i = 1; i < L.length; i++) d += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); c.setLineDash([d * s.pt, d * 2]); c.beginPath(); L.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.stroke(); });
        c.setLineDash([]);
      }
    },

    dom(q) {
      const { c, s, pr, poly, korob, naL, naR, mix, lim, P } = q; if (!(s.f > .01)) return;
      const H = q.vh, K = H / NIZ, f = s.f, cvet = i => mix('#8C8798', P.c[i], s.v);
      const pl = k => 1 - Math.pow(1 - lim(k, 0, 1), 3);
      /* блок на стене p (0 левая, 1 правая): u от левого края, v от верха, w, h, d - насколько выступает */
      const stena = (p, u, v, d) => p ? naR(176 + d, 176 - u, H - v * K) : naL(u, 176 + d, H - v * K);
      const blok = (p, a, d, cv) => { const z = H - (a[1] + a[3]) * K, t = [mix(cv, '#FFFFFF', .3), p ? mix(cv, NO, .3) : cv, p ? mix(cv, NO, .12) : mix(cv, NO, .34)]; p ? korob(176, 176 - a[0] - a[2], d, a[2], z, a[3] * K, t) : korob(a[0], 176, a[2], d, z, a[3] * K, t); };
      const na = (p, a, d, r) => { c.save(); stena(p, a[0], a[1], d); c.scale(1, K); r(a[2], a[3]); c.restore(); };
      const pole = (p, a, d, cv) => na(p, a, d, (w, h) => { c.fillStyle = cv; c.fillRect(0, 0, w, h); });
      const tekst = (t, x, y, r, cv, al) => { c.font = `600 ${r}px Onest,Arial`; c.textBaseline = 'middle'; c.textAlign = al || 'left'; c.fillStyle = cv; c.fillText(t, x, y); c.textAlign = 'left'; };

      /* стена страницы и телефон: появляются вместе с планом */
      c.globalAlpha = pl(f * 1.3);
      pole(0, [0, 0, 176, NIZ], 0, cvet(1));
      const te = [44, 30, 92, 218]; blok(1, te, 7 * pl(f), NO); pole(1, [48, 40, 84, 194], 7 * pl(f), mix(cvet(2), '#FFFFFF', .08));
      [0, 1].forEach(p => { const a = MESTA[p].bar, d = p ? 7 * pl(f) : 0; na(p, a, d, (w, h) => {   /* строка браузера */
        c.fillStyle = mix(cvet(2), NO, .3); c.fillRect(0, 0, w, h); c.fillStyle = BE; const k = h * .3; for (let i = 0; i < 3; i++) c.fillRect(h * .5 + i * k * 1.9, h * .35, k, k); c.globalAlpha *= .9; c.fillRect(h * 2.7, h * .27, w - h * 3.3, h * .46); }); });
      /* план: пустые места под будущие части */
      const plan = (p, n, k) => { if (k > .97) return; const a = MESTA[p][n]; if (!a) return; c.globalAlpha = pl(f * 1.6 - .6) * (1 - pl(k * 2)); na(p, a, p ? 7 : 0, (w, h) => { c.strokeStyle = BE; c.lineWidth = 1.6; c.setLineDash([6, 4]); c.strokeRect(1, 1, w - 2, h - 2); c.setLineDash([]); c.globalAlpha *= .14; c.fillStyle = BE; c.fillRect(1, 1, w - 2, h - 2); }); };
      [0, 1].forEach(p => { plan(p, 'vs', s.vs || 0); plan(p, 'vi', s.vi || 0); plan(p, 'dv', s.dv || 0); plan(p, 'kn', s.dv || 0); plan(p, 'sp', s.sp || 0); });
      c.globalAlpha = 1;
      /* часть выдвигается из стены и опускается на своё место */
      const chast = (k, r) => { k = pl(k || 0); if (k < .01) return; c.globalAlpha = Math.min(1, k * 1.5); r(k, (1 - k) * -26); c.globalAlpha = 1; };
      const sm = (a, y) => [a[0], a[1] + y, a[2], a[3]];

      /* дверь: створка открыта наружу, внутри светло */
      chast(s.dv, (k) => {
        const a = MESTA[0].dv, z = 78 * K, ug = 1.28 * k, L = a[0]; pole(0, a, .4, BE);
        na(0, a, .4, (w, h) => { c.fillStyle = '#F3A6D8'; c.fillRect(0, h - 18, w, 18); c.fillStyle = mix(P.c[1], '#FFFFFF', .55); c.fillRect(9, 16, w - 18, 26); });
        poly(c, [pr(L, 176, z), pr(L + 38 * Math.cos(ug), 176 + 38 * Math.sin(ug), z), pr(L + 38 * Math.cos(ug), 176 + 38 * Math.sin(ug), 0), pr(L, 176, 0)], mix(P.c[2], NO, .35));
      });

      /* витрина: свет, полка и три вещи */
      [0, 1].forEach(p => chast(s.vi, (k, y) => { const a = sm(MESTA[p].vi, 0), d = (p ? 7 : 0) + 5 * k; blok(p, a, d, mix(P.c[2], NO, .35)); na(p, a, d, (w, h) => {
        const e = p ? .66 : 1; c.fillStyle = BE; c.fillRect(4, 4, w - 8, h - 8); c.beginPath(); c.rect(4, 4, w - 8, h - 8); c.clip();
        const po = p ? h - 14 : h - 30; c.fillStyle = '#C9C4D6'; c.fillRect(4, po, w - 8, p ? 10 : 4);
        const v = [[.2, () => { c.fillStyle = P.c[1]; c.fillRect(-8, -30, 16, 30); c.fillRect(-4, -42, 8, 14); }], [.5, () => { c.fillStyle = '#F3A6D8'; c.fillRect(-15, -26, 30, 26); c.fillStyle = NO; c.fillRect(-3, -26, 6, 26); }], [.8, () => { c.fillStyle = NO; c.fillRect(-2, -26, 4, 26); c.fillRect(-9, -3, 18, 3); c.beginPath(); c.moveTo(-14, -24); c.lineTo(-8, -44); c.lineTo(8, -44); c.lineTo(14, -24); c.fillStyle = P.c[0]; c.fill(); }]];
        v.forEach((q, i) => { const kk = pl(k * 1.9 - .3 * i - .3); c.save(); c.translate(w * q[0], po + y * .6 * (1 - kk)); c.scale(e, e); c.globalAlpha = kk; q[1](); c.restore(); });
        /* ценники висят на полке под вещами */
        const ce = pl(s.ce || 0); if (ce > .01) (p ? [.5] : [.2, .5, .8]).forEach((x, i) => { const kk = pl((s.ce || 0) * 1.6 - i * .28), W = 27, HH = p ? 13 : 19; if (kk < .01) return; c.globalAlpha = Math.min(1, kk * 1.4); const xx = w * x - W / 2, yy = (p ? po - 2 : po + 5) - (1 - kk) * 16; c.fillStyle = P.a; c.fillRect(xx, yy, W, HH); tekst('₽', xx + W / 2, yy + HH / 2 + .6, p ? 12 : 16, P.b, 'center'); });
      }); }));

      /* справочная: в окне человек, над ним знак вопроса */
      [0, 1].forEach(p => chast(s.sp, (k, y) => { const a = MESTA[p].sp, d = (p ? 7 : 0) + 7 * k; blok(p, a, d, BE); na(p, a, d, (w, h) => {
        if (p) { c.fillStyle = P.c[1]; c.fillRect(0, 0, h, h); tekst('?', h / 2, h / 2 + 1, 20, P.t, 'center'); c.fillStyle = '#A7A0B7'; c.fillRect(h + 6, 7, w - h - 14, 4); c.fillRect(h + 6, 15, w - h - 26, 4); return; }
        c.fillStyle = P.c[2]; c.fillRect(0, 0, w, 36); tekst('?', w / 2, 19, 32, P.t, 'center'); c.fillStyle = NO; c.beginPath(); c.arc(w / 2, 58, 7.5, 0, 7); c.fill(); c.fillRect(w / 2 - 12, 68, 24, 14); c.fillStyle = P.c[2]; c.fillRect(0, h - 9, w, 9); }); }));

      /* вывеска с названием */
      [0, 1].forEach(p => chast(s.vs, (k, y) => { const a = sm(MESTA[p].vs, y), d = (p ? 7 : 0) + 11 * k; blok(p, a, d, P.a); na(p, a, d, (w, h) => { const st = q.strok(), r = q.nadp(st, w - (p ? 12 : 22), h * (st.length > 1 ? .78 : .8)); st.forEach((t, i) => tekst(t, w / 2, h / 2 + (i - (st.length - 1) / 2) * r + r * .05, r, P.b, 'center')); }); }));

      /* кнопка: раз в три секунды её нажимают */
      [0, 1].forEach(p => chast(s.dv, (k) => { const a = MESTA[p].kn, ph = (q.t + p * 1.5) % 3, na1 = TIHO ? 0 : Math.max(0, 1 - Math.abs(ph - .28) / .22), d = (p ? 7 : 0) + 8 * k * (1 - .75 * na1); blok(p, a, d, P.a); na(p, a, d, (w, h) => tekst('Записаться', w / 2, h / 2 + 1, p ? 12.5 : 15.5, P.b, 'center')); }));
      if (s.dv > .5) { c.globalAlpha = lim(s.dv * 2 - 1, 0, 1) * .8; na(0, [74, 242, 76, 5], .3, w => { c.fillStyle = BE; c.fillRect(0, 0, w, 4); c.fillRect(0, 10, w * .62, 4); }); c.globalAlpha = 1; }
    },

    verh(q) {
      const { s, pr, birka } = q; if (!(s.pt > .5)) return; const al = (s.pt - .55) * 2.4;
      PUTI.forEach(p => { const a = pr(p[2][0], p[2][1]); if (a[1] < q.H - 6) birka(a[0], a[1] - 4, p[0], NO, BE, al, 8); });
    }
  };
})();

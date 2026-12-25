/* Страница 404: дорога привела на пустой участок. Дома вокруг - разделы сайта, по ним можно нажать */
(() => {
  'use strict';
  const cv = document.getElementById('pusto'), mob = () => innerWidth < 760, TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAZDELY = { '0,1': ['Работы', '/keysy/', 48], '1,0': ['Цены', '/ceny/', 52], '1,1': ['Услуги', '/uslugi/', 50], '2,1': ['Контакты', '/kontakty/', 62] };
  const doma = kvartal.DOMA.map(d => {
    const r = RAZDELY[d.i + ',' + d.j]; if (d.vy) return { ...d, b: [] };
    if (!r) return { ...d, shit: undefined };
    return { i: d.i, j: d.j, n: r[0], h: r[2], pr: d.pr, href: r[1] };
  });
  const NIZ = () => document.querySelector('.kuda').offsetHeight;
  const F = '#5B3DF5', N = '#0C0A12', B = '#F4F2FA'; let Q;
  const liniya = (q, a, cvet, w) => { q.c.strokeStyle = cvet; q.c.lineWidth = w * q.m; q.c.beginPath(); a.forEach((p, i) => { const e = q.pr(...p); i ? q.c.lineTo(...e) : q.c.moveTo(...e); }); q.c.stroke(); };
  const kust = (q, x, y, r) => { const e = q.pr(x, y, r * .8); q.c.fillStyle = q.T.der[1]; q.c.beginPath(); q.c.arc(e[0], e[1], r * q.m, 0, 7); q.c.fill(); };
  KV.dop = {
    zem(q) {
      if (q.c.canvas !== cv) return; Q = q;   /* земля участка и пунктир: дом тут только намечен */
      q.poly(q.c, [q.pr(0, 0), q.pr(176, 0), q.pr(176, 176), q.pr(0, 176)], '#D3CBE4');
      q.c.setLineDash([9 * q.m, 7 * q.m]); liniya(q, [[26, 26], [150, 26], [150, 150], [26, 150], [26, 26]], '#8C8798', 2.4); q.c.setLineDash([]);
    },
    dom(q) {
      if (q.c.canvas !== cv) return; const c = q.c, U = [[4, 4], [88, 4], [172, 4], [172, 88], [172, 172], [88, 172], [4, 172], [4, 88]], kol = i => q.korob(U[i][0] - 2.5, U[i][1] - 2.5, 5, 5, 0, 30, ['#4A4459', '#2A2438', N]);
      const lenta = a => liniya(q, a.map(i => [...U[i % 8], 22]), F, 3.4);
      lenta([6, 7, 0, 1, 2]); [0, 1, 7, 2].forEach(kol);
      kust(q, 34, 42, 11); kust(q, 146, 34, 8);
      /* щит */
      for (const x of [34, 134]) q.korob(x, 86, 7, 7, 0, 62, ['#4A4459', '#2A2438', N]);
      q.korob(2, 84, 172, 9, 50, 104, ['#8470FF', F, '#472BD3']);
      c.save(); q.naL(2, 93, 154); c.fillStyle = B; c.textBaseline = 'alphabetic'; c.font = '600 78px Onest,Arial'; c.fillText('404', 11, 66); c.font = '600 19.5px Onest,Arial'; c.fillText('здесь пусто', 14, 91); c.restore();
      kust(q, 30, 140, 9); kust(q, 142, 128, 12); lenta([2, 3, 4, 5, 6]); [3, 6, 5, 4].forEach(kol);
    },
    verh(q) {
      if (q.c.canvas !== cv || q.rost < .8) return; const a = Math.min(1, (q.rost - .8) * 3), e = q.pr(44, 192, 26);
      q.chel(44, 192, 0, N, a); q.birka(e[0], e[1], 'вы здесь', '#D7FF5A', '#050407', a, 9);
    }
  };
  kvartal(cv, { tema: 'den', doma, bezbirki: 1, pole: cv.parentNode, lyudi: mob() ? 22 : 38, vid: (x, y, w) => mob() ? 1 : (x - w * .5) / 90,
    niz: () => mob() ? 0 : NIZ() + 4,
    /* все четыре вывески помещаются: на телефоне по ширине, на компьютере над чёрной полосой ссылок */
    kadr: (w, h) => mob() ? [.5 * Math.min(1.5, w / 375), w * .5, h * .41] : [Math.min(1.02 * w / 1440, (h * .63 - NIZ() - 12) / 427), w * (w > 1600 ? .745 : w < 1100 ? .76 : .73), h * .37] }).sost({ p: 1 }, TIHO);

  /* нажатие по дому раздела */
  const vnutri = (a, x, y) => { let r = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if (a[i][1] > y !== a[j][1] > y && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) r = !r; return r; };
  const dom = e => {
    if (!Q) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return doma.filter(d => d.href).sort((a, b) => b.i + b.j - a.i - a.j).find(d => { const X = d.i * Q.SH, Y = d.j * Q.SH, L = Q.BL, p = Q.pr; return vnutri([p(X, Y + L), p(X + L, Y + L), p(X + L, Y), p(X + L, Y, d.h), p(X, Y, d.h), p(X, Y + L, d.h)], x, y); });
  };
  cv.addEventListener('pointermove', e => { cv.style.cursor = dom(e) ? 'pointer' : ''; });
  cv.addEventListener('click', e => { const d = dom(e); if (d) location.href = d.href; });
})();

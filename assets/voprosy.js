/* /voprosy/: справочное окно в доме студии. Люди подходят с вопросом и уходят с листом ответа */
(function () {
  'use strict';
  const cv = document.getElementById('dom-vopr'); if (!cv || !window.kvartal) return;
  const mob = () => innerWidth < 760;
  const B = '#F4F2FA', N = '#0C0A12', T = 3.6, LYUDI = [B, N, '#F3A6D8', B, '#D7FF5A', N, B];
  /* Это дом студии, поэтому имя подставляем только на время рисования этой сцены: в поле, в сообщение и в нижний квартал оно не попадает */
  let imya = '';
  KV.dop = { zem(q) { if (q.s.okno) { imya = KV.im; KV.im = 'Нейрошторм'; } }, verh(q) { if (q.s.okno) KV.im = imya; }, dom(q) {
    if (!q.s.okno) return; const { c, P, t } = q, m = q.m, a = q.s.okno, H0 = 44 + 256 * q.s.r;
    /* знак вопроса на крыше: поворот на четверть и пауза. Букву кубик берёт из названия через match, поэтому на миг подставляем «?» */
    const im = KV.im; KV.im = { match: () => ['?'] }; q.kub(88, 88, H0 + 5, 72 * a, (Math.floor(t / 3) + q.plavno(Math.min(1, t % 3 / 1.1))) * Math.PI / 2, P.a, N); KV.im = im;
    /* окно с вывеской и прилавком */
    c.save(); q.naL(70, 176, 122); c.fillStyle = P.c[1]; c.fillRect(-6, -8, 112, 130); c.fillStyle = N; c.fillRect(0, 0, 100, 25); c.fillStyle = B; c.font = '600 19px Onest,Arial'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('Вопросы', 50, 13.5);
    c.fillStyle = B; c.fillRect(0, 27, 100, 53 * a); c.beginPath(); c.rect(0, 27, 100, 53 * a); c.clip(); c.fillStyle = '#C9C4D6'; c.fillRect(8, 33, 22, 30); c.fillRect(74, 33, 18, 30); c.fillStyle = P.c[2]; c.fillRect(33, 64, 36, 20); c.fillStyle = N; c.beginPath(); c.arc(51, 53, 9.5, 0, 7); c.fill(); c.restore();
    q.korob(70, 176, 104, 13, 36, 6, ['#3A3548', N, '#050407']);
    /* очередь: первый получает ответ и уходит, остальные делают шаг вперёд */
    const n = Math.floor(t / T), f = t % T / T, sh = q.plavno(q.lim((f - .62) / .3, 0, 1)), cvet = i => LYUDI[((i % 7) + 7) % 7];
    const r = (x, y, i, al, idet, list) => {
      q.chel(x, y, idet ? t * 8 + i : i, cvet(i), al); if (al < .02) return; c.globalAlpha = al;
      if (list) { const p = q.pr(x + 6, y + 3, 17); c.fillStyle = B; c.fillRect(p[0], p[1], 9 * m, 12 * m); c.fillStyle = '#5B3DF5'; for (let k = 0; k < 3; k++) c.fillRect(p[0] + 1.8 * m, p[1] + (2.4 + k * 3) * m, (k > 1 ? 3 : 5.4) * m, 1.3 * m); }
      else { const p = q.pr(x, y, 24); c.fillStyle = B; c.font = '600 ' + 15 * m + 'px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('?', p[0], p[1]); c.textAlign = 'left'; } c.globalAlpha = 1;
    };
    const ush = (i, s) => { if (s <= 0) return; const d = s * 40; r(118 + Math.min(d, 87), 204 - Math.max(0, d - 87), i, a * q.lim((170 - d) / 40, 0, 1), 1, 1); };
    ush(n - 1, (f + 1 - .5) * T); for (let i = 5; i >= 1; i--) r(118 - 27 * (i - sh), 204, n + i, a * (i === 5 ? sh : 1), sh > 0 && sh < 1, 0);
    if (f < .5) r(118, 204, n, a, 0, f > .36); else ush(n, (f - .5) * T);
  } };
  const D = [{ i: 0, j: 0, vy: 1 }, { i: 1, j: 0, n: 'Кофейня', z: 'chashka', h: 44, pr: 1 }, { i: 0, j: -1, b: [[0, 0, 176, 84, 150], [0, 84, 84, 92, 96]] }, { i: -1, j: -1, b: [[0, 0, 176, 176, 78], [96, 14, 64, 64, 40, 78]] }, { i: 1, j: -1, b: [[0, 0, 176, 176, 112], [16, 16, 52, 72, 26, 112]] }, { i: 2, j: 0, park: 2 }, { i: 2, j: -1, b: [[0, 0, 176, 176, 140]] }, { i: 1, j: 1, park: 1 }, { i: 2, j: 1, b: [[0, 0, 176, 176, 62]] }, { i: 3, j: 0, b: [[0, 0, 176, 176, 96]] }];
  kvartal(cv, { tema: 'noch', doma: D, bezbirki: true, pole: cv.parentNode, lyudi: mob() ? 10 : 22, niz: () => mob() ? 0 : KV.polosa(cv), vid: (x, y, w) => mob() ? 1 : (x - w * .53) / 90,
    kadr: (w, h) => mob() ? [.78 * Math.min(1.5, w / 375), w * .52, h * .68] : [1.42 * Math.min(w / 1440, h / 740, 1.4), w * .745, h * .56] }).sost({ r: .52, v: 1, t: 1, okno: 1 }, matchMedia('(prefers-reduced-motion: reduce)').matches);
})();

/* /kontakty/: дом студии. В часы связи день и свет в окнах, в остальное время ночь. Тему ставит короткий скрипт в разметке, до первой отрисовки */
(function () {
  'use strict';
  const cv = document.getElementById('dom-svyaz'); if (!cv || !window.kvartal) return;
  const sek = cv.parentNode, den = sek.classList.contains('den'), mob = () => innerWidth < 760, st = (sek.querySelector('[data-status]') || {}).textContent || '';
  let imya = '';   /* это дом студии: её имя стоит только на время рисования, в сообщение клиента оно не попадает */
  const kogda = /ответим (.+)$/.exec(st), podpis = den ? 'Мы на связи' : 'Ответим ' + (kogda ? kogda[1] : 'в рабочий день');

  const B = '#F4F2FA', N = '#0C0A12', TU = '#C9C4D6', V = '#5B3DF5';
  const Z1 = new Path2D('M0,56 V40 A40,40 0 0 1 40,0 H120 V56 H84.576 C70.081,50.201 63.066,39.378 60,20 C56.934,39.378 49.919,50.201 35.424,56 Z'), Z2 = new Path2D('M120,64 V80 A40,40 0 0 1 80,120 H0 V64 H35.424 C49.919,69.799 56.934,80.622 60,100 C63.066,80.622 70.081,69.799 84.576,64 Z');
  const krivaya = (a, k, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * k[0] + t * t * b[0], u * u * a[1] + 2 * u * t * k[1] + t * t * b[1]]; };
  /* бумажный самолётик и след за ним */
  function samolet(q, a, k, b, t, f) {
    const { c } = q, r = Math.min(1.5, Math.max(.8, q.m * 1.25)), p = krivaya(a, k, b, t), z = krivaya(a, k, b, Math.min(1, t + .02)), y = krivaya(a, k, b, Math.max(0, t - .02)), u = Math.atan2(z[1] - y[1], z[0] - y[0]), al = q.lim(t * 8, 0, 1) * q.lim((1 - t) * 12, 0, 1);
    c.fillStyle = f[0]; for (let i = 1; i < 8; i++) { const s = krivaya(a, k, b, Math.max(0, t - i * .035)); c.globalAlpha = al * (1 - i / 8) * (t > i * .035 ? 1 : 0); c.fillRect(s[0] - 2 * r, s[1] - 2 * r, 4 * r, 4 * r); }
    c.globalAlpha = al; c.save(); c.translate(p[0], p[1]); c.rotate(u); c.scale(r, r); q.poly(c, [[24, 0], [-18, -15], [-9, 0]], f[0]); q.poly(c, [[24, 0], [-18, 15], [-9, 0]], f[1]); q.poly(c, [[-9, 0], [-16, 5], [-13, -4]], f[2]); c.restore(); c.globalAlpha = 1;
  }
  KV.dop = {
    zem(q) { if (q.s.svet !== undefined) { imya = KV.im; KV.im = 'Нейрошторм'; } if (q.s.svet > .02) { q.c.globalAlpha = q.s.svet; q.poly(q.c, [q.pr(28, 176), q.pr(60, 176), q.pr(76, 226), q.pr(28, 226)], '#FFFFFF'); q.c.globalAlpha = 1; } },
    dom(q) {
      const { c, s, t } = q, H0 = 44 + 256 * s.r, sv = s.svet || 0, a = s.znak || 0;
      if (sv > .01) {   /* в окнах горит свет, у некоторых окон кто-то стоит */
        const v = H0 - 8 - 100 * s.t; for (const g of [0, 1]) for (let e = 0; 16 + e * 26 + 15 < v; e++) for (let i = 0; i < 7; i++) {
          const n = (i * 7 + e * 5 + g * 3) % 9, x = 15 + i * 22, z = 16 + e * 26; if (n === 4 || (e === 0 && x < 60 && x > 14)) continue;
          const w = (k, y) => g ? q.pr(176, 176 - k, y) : q.pr(k, 176, y); c.globalAlpha = q.lim(sv * 3 - n * .22, 0, 1); q.poly(c, [w(x, z + 14), w(x + 13, z + 14), w(x + 13, z), w(x, z)], B);
          if (n === 2 || n === 7) { const k = 4 + 2.5 * Math.sin(t * .6 + i + e); q.poly(c, [w(x + k, z + 7), w(x + k + 5, z + 7), w(x + k + 5, z), w(x + k, z)], q.P.c[2]); q.poly(c, [w(x + k + 1, z + 11), w(x + k + 4, z + 11), w(x + k + 4, z + 8), w(x + k + 1, z + 8)], q.P.c[2]); }
        }
        c.globalAlpha = sv; q.poly(c, [q.pr(30, 176, 30), q.pr(58, 176, 30), q.pr(58, 176, 0), q.pr(30, 176, 0)], '#FFFFFF'); c.globalAlpha = 1;
      }
      if (!den) { const v = H0 - 8 - 100 * s.t, k = [q.mix(q.P.c[1], N, .5), q.mix(q.P.c[2], N, .5)]; for (const g of [0, 1]) for (let e = 0; 16 + e * 26 + 15 < v; e++) for (let i = 0; i < 7; i++) { const x = 15 + i * 22, z = 16 + e * 26, w = (j, y) => g ? q.pr(176, 176 - j, y) : q.pr(j, 176, y); if (e || x > 60 || x < 16) q.poly(c, [w(x, z + 14), w(x + 13, z + 14), w(x + 13, z), w(x, z)], k[g]); } }   /* ночью окна тёмные */
      if (a > .02) {   /* знак студии на крыше */
        const w = 74, x = 88 - w / 2, h = w * a, k = w * .72 / 120, f = den ? [N, '#4A4459', N, '#17141F'] : [V, '#FFFFFF', B, TU]; q.korob(x, x, w, w, H0 + 5, h, [f[1], f[2], f[3]]);
        for (const g of [0, 1]) { c.save(); g ? q.naR(x + w, x + w, H0 + 5 + h) : q.naL(x, x + w, H0 + 5 + h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.translate(w * .14, w * .14); c.scale(k, k); c.fillStyle = den ? B : V; c.fill(Z1); c.fill(Z2); c.restore(); }
      }
      if (!den && a > .5) { const n = Math.min(5, 1 + Math.floor((t + 2) / 6)); for (let i = 0; i < n; i++) { const x = -54 + i % 2 * 4, y = 186 + i % 3 * 2, z = i * 5 + 4; q.korob(x, y, 36, 24, z - 4, 4, [B, TU, '#8C8798']); const A = q.pr(x, y, z), M = q.pr(x + 18, y + 15, z), C = q.pr(x + 36, y, z); c.strokeStyle = V; c.lineWidth = 1.6 * q.m; c.beginPath(); c.moveTo(...A); c.lineTo(...M); c.lineTo(...C); c.stroke(); } }   /* письма ждут утра у дома */
    },
    verh(q) {
      if (q.s.svet !== undefined) KV.im = imya;
      const { t, W, H } = q; if ((q.s.znak || 0) < .5) return; const tel = W < 760, H0 = 44 + 256 * q.s.r, p = q.pr(88, 88, H0 + 90);
      q.birka(p[0], p[1] - 14, podpis, den ? N : B, den ? B : N, (q.s.znak - .5) * 2, 9);
      const a = tel ? [W * -.05, H * .5] : [W * .47, H * .1], k = tel ? [W * .16, H * .05] : [W * .56, H * .5], okno = q.pr(81, 176, 101), c1 = den ? [N, '#4A4459', '#8C8798'] : [B, TU, '#8C8798'];
      if (den) { const f = t % 7.4; if (f < 2.6) samolet(q, a, k, okno, q.plavno(f / 2.6 || .45), c1); else if (f > 4 && f < 6.6) samolet(q, okno, tel ? [W * .1, H * .2] : [W * .5, H * .7], tel ? [-W * .06, H * .3] : [W * .49, H * .55], q.plavno((f - 4) / 2.6), [V, '#8470FF', '#472BD3']); }
      else { const f = t % 6; if (f < 4) samolet(q, a, k, q.pr(-36, 198, 26), q.plavno(f / 4 || .45), c1); }
    }
  };
  kvartal(cv, { tema: den ? 'den' : 'temno', bezbirki: true, pole: sek, lyudi: den ? (mob() ? 26 : 42) : 7, niz: () => mob() ? 0 : KV.polosa(cv), vid: (x, y, w) => mob() ? 1 : (x - w * .52) / 90,
    kadr: (w, h) => mob() ? [.52 * Math.min(1.5, w / 375), w * .5, h * .74] : [1.02 * Math.min(w / 1440, h / 740, 1.45), w * .735, h * .62] })
    .sost({ r: .74, v: den ? 1 : .55, t: 1, znak: 1, svet: den ? 1 : 0 }, matchMedia('(prefers-reduced-motion: reduce)').matches);
})();

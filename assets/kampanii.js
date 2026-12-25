/* /uslugi/reklamnye-kampanii/: одна мысль («Вам сюда» и стрелка) расходится по кварталу.
   Свои состояния сцены: e - два эскиза на крыше, rech - прохожие повторяют фразу, st - большая стрелка над домом, vyb - выбранный эскиз,
   ost - остановка с плакатом, tel - телефон прохожего, pam - подписи памятки. Щиты соседей (s) рисует kvartal.js */
(function () {
  'use strict';
  var KV = window.KV; if (!KV) return;
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches, BUM = '#F4F2FA', NOCH = '#0C0A12';

  /* Стрелка вниз на плоскости, центр x,y, размер a, поворот u */
  function strelka(c, x, y, a, cv, u) {
    c.save(); c.translate(x, y); c.rotate(u || 0); c.fillStyle = cv; c.beginPath();
    [[-.17, -.5], [.17, -.5], [.17, -.05], [.46, -.05], [0, .5], [-.46, -.05], [-.17, -.05]].forEach(function (p, i) { i ? c.lineTo(p[0] * a, p[1] * a) : c.moveTo(p[0] * a, p[1] * a); });
    c.closePath(); c.fill(); c.restore();
  }
  /* Макет w на h в текущих координатах: название, стрелка, фраза */
  function maket(q, w, h, u) {
    var c = q.c, P = q.P, a = Math.min(w, h), st = KV.imya().trim() ? q.strok() : ['Вы'];
    c.fillStyle = P.c[1]; c.fillRect(0, 0, w, h); c.fillStyle = P.t; c.textBaseline = 'top';
    var f = q.nadp(st, w * (h > w * 1.15 ? .84 : .5), a * .2); c.font = '600 ' + f + 'px Onest,Arial'; st.forEach(function (s, i) { c.fillText(s, w * .08, a * .08 + i * f); });
    c.font = '600 ' + a * .25 + 'px Onest,Arial'; c.textBaseline = 'alphabetic'; c.fillText('Вам', w * .08, h - a * .33); c.fillText('сюда', w * .08, h - a * .1);
    if (h > w * 1.15) strelka(c, w * .5, h * .42, a * .52, P.a, u); else strelka(c, w * .77, h * .4, a * .44, P.a, u);
  }
  /* Объёмная стрелка: остриё в точке x,y,z, k - размер */
  function obyom(q, x, y, z, k, al) {
    var c = q.c, d = 34 * k, L = [[0, 0], [62 * k, 54 * k], [24 * k, 54 * k], [24 * k, 124 * k], [-24 * k, 124 * k], [-24 * k, 54 * k], [-62 * k, 54 * k]], A = q.P.a;
    function t(p, yy) { return q.pr(x + p[0], yy, z + p[1]); }
    c.globalAlpha = al;
    L.forEach(function (p, i) {
      var b = L[(i + 1) % L.length], nx = b[1] - p[1], nz = p[0] - b[0]; if (nx + nz <= .01) return;
      q.poly(c, [t(p, y + d / 2), t(b, y + d / 2), t(b, y - d / 2), t(p, y - d / 2)], q.mix(A, nz > nx ? '#FFFFFF' : NOCH, nz > nx ? .35 : .3));
    });
    q.poly(c, L.map(function (p) { return t(p, y + d / 2); }), A); c.globalAlpha = 1;
  }
  /* Листы с эскизами над домом: k - появление, v - выбран первый: он встаёт посередине, и на нём появляется фраза */
  function eskizy(q, k, v) {
    var c = q.c, m = q.m, w = Math.max(104, 168 * m), h = w * .74, g = 12, p = q.pr(88, 88, q.vh), y = p[1] - h - 62 - 14 * (1 - k) - (String(q.imyaB() || '').indexOf('\n') > 0 ? 22 : 0), e = q.plavno(v);
    [0, 1].forEach(function (n) {
      var al = q.lim(k * 2 - n * .6, 0, 1) * (n ? 1 - q.lim(v * 2.5, 0, 1) : 1); if (al < .01) return;
      var x = n ? p[0] + g / 2 : p[0] - w - g / 2 + (w / 2 + g / 2) * e;
      c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(w / 168, w / 168);
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 168, 124); c.strokeStyle = c.fillStyle = NOCH; c.lineWidth = 3; c.lineJoin = 'round';
      c.strokeRect(1.5, 1.5, 165, 121); c.font = '600 19px Onest,Arial'; c.textBaseline = 'top'; c.fillText(n ? 'Идея 2' : 'Идея 1', 12, 12);
      c.setLineDash([8, 5]);
      if (n) [38, 23, 8].forEach(function (r) { c.beginPath(); c.arc(112, 74, r, 0, 7); c.stroke(); });
      else { c.beginPath(); [[-14, -40], [14, -40], [14, -3], [38, -3], [0, 40], [-38, -3], [-14, -3]].forEach(function (a, i) { i ? c.lineTo(118 + a[0], 70 + a[1]) : c.moveTo(118 + a[0], 70 + a[1]); }); c.closePath(); c.stroke();
        c.setLineDash([]); c.globalAlpha = al * v; c.font = '600 28px Onest,Arial'; c.fillText('Вам', 12, 58); c.fillText('сюда', 12, 84); }
      c.restore();
    });
  }
  /* Остановка у соседа слева: плакат в рост, прохожие идут мимо */
  function ostanovka(q, k) {
    var c = q.c, al = Math.min(1, k * 1.5), p = 1 - Math.pow(1 - k, 3), h = 92 * p, m = q.T.mash[0], x = -168; c.globalAlpha = al;
    q.korob(x, 178, 5, 14, 0, h, m); q.korob(x + 5, 179, 66, 4, 6 * p, h - 6 * p, [m[0], q.mix(q.T.dom[1], BUM, .16), m[2]]);
    c.save(); q.naL(x + 9, 184, h - 3); maket(q, 58, 82 * p, -Math.PI / 2); c.restore(); c.globalAlpha = al;
    q.korob(x + 71, 178, 5, 14, 0, h, m); q.korob(x - 4, 174, 86, 22, h, 5, m); c.globalAlpha = 1;
  }
  /* Прохожие, которые повторяют фразу: где стоят и что говорят */
  var LYUDI = [[-30, 218, 'Вам сюда'], [232, -70, 'Вам сюда'], [-190, 214, 'Вам сюда']];
  KV.dop = {
    dom: function (q) {
      var s = q.s, v = q.vh, al;
      if (s.ost > .01) ostanovka(q, s.ost);
      if (s.st > .01) { al = q.lim(s.st * 2, 0, 1); obyom(q, 88, 88, v + 74 / Math.max(.4, q.m) + 90 * Math.pow(1 - s.st, 2) + (tiho ? 0 : Math.sin(q.t * 1.7) * 7), 1.16, al); }
    },
    verh: function (q) {
      var s = q.s, c = q.c, uz = q.W < 700, pl = q.W < 1100, geroy = s.l > .01, sv = q.T.dom[0] === '#FFFFFF', F = sv ? NOCH : BUM, FT = sv ? BUM : NOCH, R = q.lim(18 * Math.sqrt(q.m / .85), 13, 20);
      if (s.e > .01) eskizy(q, s.e, s.vyb || 0);
      if (s.rech > .01) LYUDI.forEach(function (l, i) {
        if (geroy && i !== 1) return;
        if (geroy) l = pl ? [248, 104] : [250, -20];   /* реплика ниже названия и щита, на телефоне и планшете ещё ниже */
        else if (pl) { if (!i) return; if (i === 1) l = [250, -90, l[2]]; }   /* в шаге на телефоне и планшете говорят двое, по бокам от названия */
        var a = q.lim(s.rech * 3 - i * .7, 0, 1), p = q.pr(l[0], l[1], 24); if (a < .01) return;
        q.chel(l[0], l[1], 0, F, a); q.birka(p[0], p[1], geroy ? 'Это там, где стрелка' : l[2], F, FT, a, 9);
      });
      if (s.tel > .01) {
        var uzk = q.W < 1100, sh = q.pr(-222, 162, 190), k = q.lim(118 * q.m, 62, 176); if (uzk) k = Math.min(k, (sh[1] - 18) / 1.86);   /* телефон целиком над щитом, на низком экране он меньше */
        var h = k * 1.86, al = q.lim(s.tel * 1.6 - .3, 0, 1), p = q.pr(-70, 214, 14), x = uzk ? Math.max(8, sh[0] - 20) : Math.max(q.W * .455, q.pr(13, 411)[0] - k - 14), y = uzk ? Math.max(8, sh[1] - h - 12) : Math.min(p[1] + 34 * q.m, q.H - h - 14), r = k * .055, w = k - r * 2;
        if (!uzk) { q.chel(-70, 214, 0, F, al); c.strokeStyle = F; c.lineWidth = 2; c.globalAlpha = al; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x + k * .8, y); c.stroke(); }
        c.globalAlpha = al;
        c.fillStyle = NOCH; c.fillRect(x, y, k, h); c.fillStyle = BUM; c.fillRect(x + r, y + r, w, h - r * 2);
        c.fillStyle = '#C9C4D6'; c.fillRect(x + r * 2, y + r * 2.2, w * .56, k * .05); c.fillRect(x + r * 2, y + r * 3.9, w * .8, k * .05);
        c.save(); c.translate(x + r, y + r * 6); maket(q, w, w * 1.06, 0); c.restore(); c.globalAlpha = al;
        c.fillStyle = '#C9C4D6'; var y2 = y + r * 6 + w * 1.06 + r * 1.3; c.fillRect(x + r * 2, y2, w * .8, k * .05); c.fillRect(x + r * 2, y2 + r * 1.7, w * .46, k * .05);
        c.globalAlpha = 1;
      }
      if (s.pam > .01) {
        var a2 = q.lim(s.pam * 1.6 - .6, 0, 1), v = q.vh;
        [[[132, 106, v + 98 + 74 / Math.max(.4, q.m)], uz ? [250, -84] : [112, -30], 'стрелка одна и та же'], [[330, -73, 190], pl ? [-20, -190] : [-20, -46], 'название рядом с ней'], [[-172, 184, 34], pl ? [40, 96] : [-86, 14], 'размер любой']].forEach(function (f, i) {
          if (uz && i === 1) return;
          var a = q.pr(f[0][0], f[0][1], f[0][2]), X = a[0] + f[1][0] * q.m, Y = a[1] + f[1][1] * q.m;
          if (!i) { c.font = '600 ' + R + 'px Onest,Arial'; X = Math.min(q.W, a[0] + 66 * q.m + c.measureText(f[2]).width / 2 + R * .65); }   /* подпись справа от стрелки, саму стрелку не закрывает */
          c.globalAlpha = a2; c.strokeStyle = c.fillStyle = NOCH; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(X, Y); c.stroke(); c.fillRect(a[0] - 4, a[1] - 4, 8, 8);
          q.birka(X, Y + R * .92, f[2], NOCH, BUM, a2, 0);
        });
      }
    }
  };

  /* Макеты в тексте страницы: название и цвета посетителя */
  var im = document.querySelectorAll('[data-mk-imya]'), k = document.documentElement;
  function makety() {
    var n = KV.imya().trim() || 'Вы', P = KV.CVETA[KV.cvet()];
    [].forEach.call(im, function (e) { e.textContent = n; });
    k.style.setProperty('--mk', n.length > 9 ? Math.max(.55, 9 / n.length + .14).toFixed(2) : 1);
    k.style.setProperty('--m1', P.c[1]); k.style.setProperty('--m2', P.c[2]); k.style.setProperty('--mt', P.t); k.style.setProperty('--ma', P.a);
  }
  document.addEventListener('kv', makety); makety();
  if (tiho) KV.obnov();
})();

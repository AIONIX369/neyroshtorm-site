/* /uslugi/: карта квартала с четырьмя подписями и свет в окнах на последнем шаге.
   Свои состояния: karta - подписи и дорога первого экрана, svet - доля освещённых окон вашего дома */
(function () {
  'use strict';
  var KV = window.KV; if (!KV) return;
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* легенда под картой: наведённая задача остаётся на карте одна */
  var tut = -1, sila = [1, 1, 1, 1], put = 1, pt = null;
  [].forEach.call(document.querySelectorAll('.us-leg > div'), function (e, i) {
    function da() { if (tut === i) return; tut = i; if (i === 2 && !tiho) put = 0; if (tiho) KV.obnov(); }
    function net() { tut = -1; if (tiho) KV.obnov(); }
    if (matchMedia('(hover: hover)').matches) { e.addEventListener('pointerenter', da); e.addEventListener('pointerleave', net); }
    e.addEventListener('focusin', da); e.addEventListener('focusout', net);
  });
  var DOROGA = [[[-290, 205], [44, 205], [44, 178]], [[205, -520], [205, 44], [178, 44]]];

  KV.dop = {
    zem: function (q) {
      var k = q.s.karta || 0; if (k < .01) return;
      var dt = pt === null ? 0 : Math.min(.05, Math.max(0, q.t - pt)); pt = q.t;
      put = tiho ? 1 : Math.min(1, put + dt * .9);
      for (var i = 0; i < 4; i++) { var c0 = tut < 0 || tut === i ? 1 : 0; sila[i] = tiho ? c0 : sila[i] + (c0 - sila[i]) * (1 - Math.exp(-9 * dt)); }
      var c = q.c; c.strokeStyle = q.T.put; c.lineWidth = 8 * q.m; c.globalAlpha = .25 + .75 * sila[2];
      DOROGA.forEach(function (p) {
        var L = p.map(function (a) { return q.pr(a[0], a[1]); }), d = 0;
        for (var n = 1; n < L.length; n++) d += Math.hypot(L[n][0] - L[n - 1][0], L[n][1] - L[n - 1][1]);
        c.setLineDash([d * q.plavno(put) * Math.min(1, k * 1.05), d * 2]); c.beginPath();
        L.forEach(function (a, n) { n ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]); }); c.stroke();
      });
      c.setLineDash([]);
      var a = q.pr(-290, 205), r = 9 * q.m; c.globalAlpha *= Math.min(1, k * 2); c.fillStyle = q.T.put; c.fillRect(a[0] - r, a[1] - r, r * 2, r * 2);
    },
    dom: function (q) {
      var s = q.s.svet || 0; if (s < .01) return;
      var h = q.vh, verx = 8 + 100 * q.s.t, z, i, g; if (q.s.z > .02) h -= 66 * (1 - Math.pow(1 - q.s.z, 3)) + 14;
      for (g = 0; g < 2; g++) for (z = 16; z + 15 < h - verx; z += 26) for (i = 0; i < 7; i++) {
        var por = ((i * 37 + z * 11 + g * 53) % 29) / 29, a = q.lim((s - por * .82) * 7, 0, 1); if (a < .02) continue;
        var x = 15 + i * 22, c = q.c; c.globalAlpha = a;
        q.poly(c, g ? [q.pr(176, 176 - x, z + 14), q.pr(176, 163 - x, z + 14), q.pr(176, 163 - x, z), q.pr(176, 176 - x, z)]
                    : [q.pr(x, 176, z + 14), q.pr(x + 13, 176, z + 14), q.pr(x + 13, 176, z), q.pr(x, 176, z)], g ? '#E4DEFF' : '#F4F2FA');
      }
      q.c.globalAlpha = 1;
    },
    verh: function (q) {
      var k = q.lim((q.s.karta || 0) * 2 - 1, 0, 1); if (k < .01) return;
      var c = q.c, uz = q.W < 700;
      /* куда указывает подпись и куда она отнесена, в единицах сцены */
      [['Запомнят', [121, 55, q.vh - 12], uz ? [140, -20] : [96, -22]],
       ['Заметят', [-222, 162, 150], uz ? [-6, -58] : [-34, -70]],
       ['Найдут', [205, -40, 0], uz ? [84, 62] : [92, 70]],
       ['Придут', [-120, 205, 4], uz ? [-20, 78] : q.W < 1101 ? [-56, 48] : [-104, 40]]].forEach(function (f, i) {
        var a = q.pr(f[1][0], f[1][1], f[1][2]), x = a[0] + f[2][0] * q.m, y = a[1] + f[2][1] * q.m, R = q.lim(18 * Math.sqrt(q.m / .85), 13, 20), on = tut === i;
        c.globalAlpha = k * sila[i]; c.strokeStyle = c.fillStyle = on ? '#5B3DF5' : '#0C0A12'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(x, y); c.stroke();
        c.fillRect(a[0] - 4, a[1] - 4, 8, 8);
        q.birka(x, y + R * .92, f[0], on ? '#5B3DF5' : '#0C0A12', '#F4F2FA', k * sila[i], 0);
      });
    }
  };
  if (tiho) KV.obnov();
})();

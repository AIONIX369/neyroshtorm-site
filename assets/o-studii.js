/* /o-studii/: первый экран - наш дом с краном, который ставит знак на дом клиента; дальше тот же дом изнутри, этаж за этажом.
   Город рисует kvartal.js */
(function () {
  'use strict';
  if (!window.kvartal) return;
  var KV = window.KV, TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, B = 176, S = 235;
  var a1 = document.getElementById('dom-kv'), a2 = document.getElementById('vnutri-kv');
  var mob = function () { return innerWidth < 760; }, lim = function (v) { return Math.max(0, Math.min(1, v)); }, pl = function (t) { t = lim(t); return 1 - Math.pow(1 - t, 3); }, sg = function (t) { t = lim(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var BLOK = ['M0,56 V40 A40,40 0 0 1 40,0 H120 V56 H84.576 C70.081,50.201 63.066,39.378 60,20 C56.934,39.378 49.919,50.201 35.424,56 Z', 'M120,64 V80 A40,40 0 0 1 80,120 H0 V64 H35.424 C49.919,69.799 56.934,80.622 60,100 C63.066,80.622 70.081,69.799 84.576,64 Z'].map(function (d) { return new Path2D(d); });
  var znak = function (c, x, y, a, f) { c.save(); c.translate(x, y); c.scale(a / 120, a / 120); c.fillStyle = f; BLOK.forEach(function (b) { c.fill(b); }); c.restore(); };
  var slovo = function (c, s, x, y, k, f) { c.font = '600 ' + k + 'px Onest,Arial'; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); };
  /* рисовать на стене: st 0 - смотрит влево, 1 - вправо; начало в левом верхнем углу */
  var naStene = function (q, st, x, y, z, fn) { var c = q.c; c.save(); q[st ? 'naR' : 'naL'](x, y, z); fn(c); c.restore(); };
  var LIL = ['#8470FF', '#5B3DF5', '#472BD3', '#7560FF'], NOCH = ['#2A2438', '#17141F', '#0C0A12'];

  /* ---------- Дом студии и кран ---------- */
  var F = [[-2, -3, 120], [-1, -3, 90], [-2, -2, 70], [-1, -2, 130], [0, -3, 150], [1, -3, 110], [-2, -1, 96], [-1, -1, 84], [0, -2, 96], [1, -2, 60], [2, -3, 120], [2, -2, 90]].map(function (a) { return { x: a[0] * S, y: a[1] * S, h: a[2], z: a[0] * 3 + a[1] * 5 + 40, d: .1 * Math.hypot(a[0], a[1]) }; });
  function fon(q) {
    F.forEach(function (b) {
      var g = pl((q.rost - b.d) / .75), h = b.h * g; if (g < .01) return; q.korob(b.x, b.y, B, B, 0, h, [q.T.dom[0], q.T.dom[1], q.T.dom[2], q.T.kr]);
      [0, 1].forEach(function (st) { naStene(q, st, st ? b.x + B : b.x, b.y + B, h, function (c) { c.fillStyle = st ? q.T.okR : q.T.okL; for (var e = 0; 12 + e * 26 + 14 < h; e++) for (var n = 0; n < 7; n++) c.fillRect(13 + n * 22, 10 + e * 26, 13, 14); }); });
    });
  }
  function studiya(q) {
    var g = pl((q.rost - .5) / .9), h = 232 * g; if (g < .01) return; q.korob(0, -S, B, B, 0, h, LIL);
    [0, 1].forEach(function (st) { naStene(q, st, st ? B : 0, -S + B, h, function (c) {
      c.beginPath(); c.rect(0, 0, B, h); c.clip(); znak(c, 14, 16, 62, '#fff'); slovo(c, 'Нейрошторм', 13, 112, 25.5, '#fff');
      for (var e = 0; e < 3; e++) for (var n = 0; n < 5; n++) { c.fillStyle = (n * 3 + e * 5 + st) % 4 ? '#E2DBFF' : '#8371FF'; c.fillRect(14 + n * 31, 128 + e * 27, 23, 17); }
      c.fillStyle = '#0C0A12'; c.fillRect(66, 206, 44, 40);
    }); });
  }
  function kran(q) {
    var c = q.c, m = q.m, g = pl((q.rost - 1.1) / .8); if (g < .01) return; var r = 232, v = r + 96 * g, X = 84, Y = -S + 84;
    q.korob(X, Y, 9, 9, r, 96 * g + 30 * g, NOCH);
    if (g < .97) return; var e1 = sg((q.rost - 1.7) / 1), e2 = sg((q.rost - 2.4) / 1.1), ty = Y + 40 + (88 - Y - 40) * e1, zk = 236 + (q.vh + 3 - 236) * e2;
    /* груз и канат */
    var A = q.pr(88, ty, v), C = q.pr(88, ty, zk + 60); c.strokeStyle = '#0C0A12'; c.lineWidth = Math.max(1.4, 2.4 * m); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(C[0], C[1]); c.stroke();
    q.kub(88, ty, zk, 58, 0, q.P.a, q.P.b);
    /* стрела: противовес сзади, растяжки сверху */
    q.korob(X - 9, Y - 66, 27, 24, v - 16, 22, LIL); q.korob(X, Y - 66, 9, 330, v, 7, NOCH); q.korob(X - 5, Y - 3, 19, 17, v - 18, 18, ['#F4F2FA', '#E2DBFF', '#C9C4D6']);
    var T = q.pr(X + 4, Y + 4, v + 34); c.lineWidth = Math.max(1, 1.8 * m); [[Y - 56], [Y + 130], [Y + 250]].forEach(function (y) { var Z = q.pr(X + 4, y[0], v + 7); c.beginPath(); c.moveTo(T[0], T[1]); c.lineTo(Z[0], Z[1]); c.stroke(); });
    var K = q.pr(88, ty, v); c.fillStyle = '#0C0A12'; c.fillRect(K[0] - 6 * m, K[1] - 1, 12 * m, 6 * m);
  }

  /* ---------- Дом изнутри ---------- */
  var ZAK = 38, OTK = 80, eta = [0, 0, 0, 0, 0, 0], akt = -1, pred = 0;
  var chel = function (q, x, y, z, f, g) { var c = q.c, m = q.m, a = q.pr(x, y, z + 4), b = q.pr(x, y, z + 20), h = q.pr(x, y, z + 32); c.strokeStyle = f; c.lineCap = 'round'; c.lineWidth = 11 * m; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.lineCap = 'butt'; c.fillStyle = g; c.beginPath(); c.arc(h[0], h[1], 6 * m, 0, 7); c.fill(); };
  var strochki = function (c, x, y, n, w, sh, f) { c.fillStyle = f; for (var i = 0; i < n; i++) c.fillRect(x, y + i * sh, w * (i % 3 === 2 ? .62 : 1), 3); };
  var vitr = function (c, w, h, f, f2) { c.fillStyle = f; c.fillRect(0, 0, w, h); c.fillStyle = '#17141F'; c.fillRect(5, 26, w - 10, h - 32); c.fillStyle = f2; c.fillRect(10, 34, w - 32, 5); c.fillRect(10, 43, w - 38, 5); c.fillRect(10, 58, 14, 6); c.fillStyle = '#F4F2FA'; c.fillRect(5, 9, w * .56, 8); };
  var cennik = function (c, x, y, w, h, f, tf) { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x + w / 2, y); c.lineTo(x + w, y + 12); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = '#17141F'; c.beginPath(); c.arc(x + w / 2, y + 11, 3, 0, 7); c.fill(); c.textAlign = 'center'; slovo(c, '₽', x + w / 2, y + h - 9, Math.min(h * .62, w * .9), tf); c.textAlign = 'left'; };
  /* что стоит на этаже, снизу вверх: документы, цены, образец проверки, замер, работы, стиль */
  var KOMN = [
    function (q, z) {
      naStene(q, 0, 8, 150, z + 82, function (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 58, 78); c.fillStyle = '#17141F'; c.fillRect(8, 9, 34, 6); strochki(c, 8, 23, 5, 42, 7, '#A7A0B7'); c.strokeStyle = '#5B3DF5'; c.lineWidth = 3; c.beginPath(); c.arc(40, 63, 9, 0, 7); c.stroke(); });
      chel(q, 130, 82, z, '#0C0A12', '#F3C8B0');   /* правее угла, иначе голову закрывают верхние этажи */
      q.korob(98, 98, 62, 40, z, 28, ['#F4F2FA', '#8470FF', '#5B3DF5']); q.poly(q.c, [q.pr(112, 106, z + 28), q.pr(140, 106, z + 28), q.pr(140, 128, z + 28), q.pr(112, 128, z + 28)], '#C9C4D6'); q.poly(q.c, [q.pr(115, 109, z + 28), q.pr(137, 109, z + 28), q.pr(137, 113, z + 28), q.pr(115, 113, z + 28)], '#17141F');
      chel(q, 156, 158, z, '#F56E4E', '#F3C8B0');
    },
    function (q, z) {
      naStene(q, 0, 6, 152, z + 90, function (c) { c.fillStyle = '#17141F'; c.fillRect(0, 0, 146, 4); cennik(c, 4, 4, 34, 46, '#fff', '#5B3DF5'); cennik(c, 46, 4, 40, 60, '#F3A6D8', '#17141F'); cennik(c, 94, 4, 48, 78, '#5B3DF5', '#fff'); });
      naStene(q, 1, 152, 128, z + 84, function (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 100, 74); for (var i = 0; i < 4; i++) { c.fillStyle = '#A7A0B7'; c.fillRect(9, 12 + i * 15, 38 + (i % 2) * 10, 4); c.fillStyle = '#17141F'; c.fillRect(70 - (i % 2) * 6, 11 + i * 15, 21 + (i % 2) * 6, 6); } });
    },
    function (q, z) {
      naStene(q, 0, 10, 150, z + 88, function (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 74, 84); c.fillStyle = '#17141F'; c.fillRect(9, 9, 44, 8); strochki(c, 9, 25, 3, 54, 7, '#A7A0B7'); c.fillStyle = '#5B3DF5'; c.fillRect(9, 50, 26, 25); c.fillStyle = '#F3A6D8'; c.fillRect(39, 50, 26, 25);
        c.strokeStyle = '#0C0A12'; c.lineWidth = 5; c.beginPath(); c.arc(66, 38, 21, 0, 7); c.stroke(); c.beginPath(); c.moveTo(81, 53); c.lineTo(98, 70); c.stroke(); });
      chel(q, 118, 152, z, '#5B3DF5', '#F3C8B0'); q.korob(120, 60, 34, 50, z, 26, ['#F4F2FA', '#8470FF', '#5B3DF5']);
    },
    function (q, z) {
      q.korob(12, 122, 36, 34, z, 5.3, ['#fff', '#8470FF', '#5B3DF5']); q.korob(64, 122, 36, 34, z, 15.8, ['#fff', '#8470FF', '#5B3DF5']); q.korob(118, 122, 36, 34, z, 88, ['#A99BFF', '#5B3DF5', '#472BD3']);
      [[16, 5.3, '18'], [66, 15.8, '54']].forEach(function (a) { naStene(q, 0, a[0], 139, z + a[1] + 30, function (c) { slovo(c, a[2], 0, 24, 27, '#17141F'); }); });
      naStene(q, 0, 118, 156, z + 84, function (c) { slovo(c, '301', 2, 22, 21, '#fff'); });
    },
    function (q, z) {
      naStene(q, 0, 4, 152, z + 86, function (c) { vitr(c, 66, 82, '#FF5A70', '#FF8A98'); c.translate(72, 0); vitr(c, 66, 82, '#FF8A4C', '#FFD76A'); });
      naStene(q, 1, 152, 146, z + 86, function (c) { vitr(c, 62, 82, '#D8D2C6', '#E9DFC9'); c.translate(68, 0); vitr(c, 62, 82, '#0E4636', '#FF8FA0'); });
    },
    function (q, z) {
      naStene(q, 0, 8, 152, z + 90, function (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 104, 86); znak(c, 21, 12, 62, '#5B3DF5'); });
      q.korob(126, 16, 26, 26, z, 74, ['#F7C4E4', '#F3A6D8', '#D98BBE']); q.korob(126, 52, 26, 26, z, 54, NOCH); q.korob(126, 88, 26, 26, z, 34, LIL); chel(q, 140, 146, z, '#0C0A12', '#F3C8B0');
    }];
  function vnutri(q) {
    var c = q.c, dt = Math.min(.05, Math.max(0, q.t - pred)), g = pl(q.rost / .9), z = 0; pred = q.t;
    for (var f = 0; f < 6; f++) {
      eta[f] += ((f === akt ? 1 : 0) - eta[f]) * (TIHO ? 1 : 1 - Math.exp(-4.6 * dt)); if (eta[f] < .002) eta[f] = 0; var e = eta[f], h = (ZAK + OTK * e) * g;
      if (e < .01) {
        q.korob(0, 0, B, B, z, h, LIL); [0, 1].forEach(function (st) { naStene(q, st, st ? B : 0, B, z + h, function (c) { for (var n = 0; n < 6; n++) { c.fillStyle = (n * 5 + f * 7 + st * 2) % 9 < 2 ? '#E2DBFF' : st ? '#6A4FF0' : '#7B63FF'; c.fillRect(13 + n * 27, 11, 17, 17); } c.fillStyle = st ? '#3A21B4' : '#4C31CC'; c.fillRect(0, h - 3, B, 3); }); });
      } else {
        q.poly(c, [q.pr(0, 0, z), q.pr(B, 0, z), q.pr(B, B, z), q.pr(0, B, z)], '#EDE9F8'); q.poly(c, [q.pr(0, 0, z + h), q.pr(0, B, z + h), q.pr(0, B, z), q.pr(0, 0, z)], '#C9BEFF'); q.poly(c, [q.pr(0, 0, z + h), q.pr(B, 0, z + h), q.pr(B, 0, z), q.pr(0, 0, z)], '#B0A2FF');
        c.save(); c.globalAlpha = lim((e - .25) / .4); KOMN[f](q, z); c.restore(); c.globalAlpha = 1;
        /* передняя стена уходит вверх, как ставни */
        var w = 6 + (h - 6) * Math.pow(1 - e, 2); [0, 1].forEach(function (st) { naStene(q, st, st ? B : 0, B, z + h, function (c) { c.fillStyle = st ? '#472BD3' : '#5B3DF5'; c.fillRect(0, 0, B, w); }); });
        if (f === 5) q.poly(c, [q.pr(0, 0, z + h), q.pr(B, 0, z + h), q.pr(B, B, z + h), q.pr(0, B, z + h)], LIL[0]);
      }
      z += h;
    }
    /* вывеска на крыше */
    naStene(q, 0, 4, 168, z + 40 * g, function (c) { c.fillStyle = '#A99BFF'; for (var n = 0; n < 5; n++) c.fillRect(12 + n * 36, 24, 3, 16); znak(c, 0, 0, 25, '#fff'); slovo(c, 'Нейрошторм', 31, 21, 25, '#fff'); });
  }

  KV.dop = {
    zem: function (q) { if (q.c.canvas === a1) { fon(q); studiya(q); } },
    dom: function (q) { if (q.c.canvas === a2) vnutri(q); },
    verh: function (q) { if (q.c.canvas === a1) kran(q); }
  };
  var P = function (i, j, n) { return { i: i, j: j, park: n }; }, O = function (i, j, h) { return { i: i, j: j, b: [[0, 0, B, B, h]] }; }, L = function (i, j, n, z, h, p) { return { i: i, j: j, n: n, z: z, h: h, pr: p }; };
  if (a1) {
    var K = [1, 0, 0], cv = KV.cv; KV.cv = 2;   /* дом клиента другого цвета, чем наш */
    var k1 = window.kvartal(a1, { tema: 'den', bezbirki: 1, lyudi: mob() ? 26 : 46, pole: a1.parentNode, niz: function () { return mob() ? 0 : KV.polosa(a1); },
      vid: function (X, Y, W) { if (!mob() && X < W * .5) return 0; var a = (X - K[1]) / (.866 * K[0]), b = (Y - K[2]) / (.5 * K[0]) + B, y = (b - a) / 2; return y < -4 ? 0 : mob() ? 1 : (X - W * .5) / 90; },
      doma: [P(1, -1, 2), O(-1, 0, 62), P(-1, 1, 1), O(2, -1, 50), { i: 0, j: 0, vy: 1 }, L(1, 0, 'Кофейня', 'chashka', 44, 1), L(0, 1, 'Шиномонтаж', 'shina', 40), P(1, 1, 2), P(2, 0, 2), L(2, 1, 'Цветы', 'cvetok', 46), P(0, 2, 1), O(1, 2, 44), P(2, 2, 2), O(3, 0, 70), O(3, -1, 96), O(3, 1, 60), O(4, 0, 90), O(4, 1, 80), O(3, 2, 60), P(1, 3, 1)],
      kadr: function (w, h) { return (K = mob() ? [.47 * Math.min(1.5, w / 375), w * .42, h * .74] : [.86 * Math.min(w / 1440, h / 740), w * (w > 1600 ? .715 : .7), h * .66]); } });
    KV.cv = cv; k1.sost({ r: .1 }, TIHO); if (TIHO) k1.sost({ r: .34, v: 1, t: 1 }, 1); else setTimeout(function () { k1.sost({ r: .34, v: 1, t: 1 }); }, 3500);
  }
  if (a2) {
    var k2 = window.kvartal(a2, { tema: 'temno', bezbirki: 1, lyudi: mob() ? 16 : 34, pole: a2.closest('section'), vid: function (X, Y, W) { return mob() ? 1 : (X - W * .47) / 90; },
      doma: [O(-2, -1, 90), O(-1, -2, 120), O(-1, -1, 70), O(0, -2, 80), O(1, -2, 120), O(-1, 0, 56), O(0, -1, 84), O(2, -2, 90), O(1, -1, 50), P(-1, 1, 1), O(2, -1, 70), O(3, -1, 100), { i: 0, j: 0, vy: 1 }, P(1, 0, 2), P(0, 1, 1), P(1, 1, 2), O(2, 0, 44), O(3, 0, 70), P(0, 2, 2), P(2, 1, 1), P(1, 2, 1), O(3, 1, 50)],
      kadr: function (w, h) { return mob() ? [.66 * Math.min(w / 375, h / 370), w * .5, h * .84] : [1.29 * Math.min(w / 1150, h / 800), w * .73, h * .735]; } });
    k2.sost({ r: 0 }, TIHO);
    var sh = [].slice.call(a2.closest('section').querySelectorAll('[data-etazh]'));
    KV.shagi(sh, function (a) { akt = +a.dataset.etazh; if (TIHO) k2.ris(); });
  }
})();

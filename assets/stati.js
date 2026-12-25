/* /stati/: киоск. На стенах дома висит столько газет, сколько статей в списке ниже; газета под курсором показывает заголовок, нажатие открывает статью.
   Город рисует kvartal.js */
(function () {
  'use strict';
  var cv = document.getElementById('kiosk-kv'); if (!cv || !window.kvartal) return;
  var TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, B = 176, H = 160, K = [1, 0, 0], nav = -1, pred = 0;
  var mob = function () { return innerWidth < 760; }, lim = function (v) { return Math.max(0, Math.min(1, v)); }, pl = function (t) { t = lim(t); return 1 - Math.pow(1 - t, 3); };
  var S = [].slice.call(document.querySelectorAll('.vse-st .stati a')).map(function (a) { return { u: a.href, z: a.querySelector('b').textContent.trim(), l: 0 }; });
  var NA = Math.ceil(S.length / 2), RYAD = Math.ceil(NA / 2), SH = Math.min(37, 164 / RYAD - 4), VS = SH * 1.28, SHAG = 164 / RYAD;   /* газет на стене, в ряду, ширина, высота, шаг */
  var mesto = function (n) { var i = n % NA; return [n < NA ? 0 : 1, 8 + (i % RYAD) * SHAG + (SHAG - 2 - SH) / 2, 50 + Math.floor(i / RYAD) * (VS + 6)]; };
  var CV = ['#5B3DF5', '#F3A6D8', '#17141F', '#A99BFF', '#FF8A4C', '#0E4636'];

  function gazeta(c, n, x, y, l) {
    var w = SH, h = VS, i = n % 4; y -= l * 5; c.fillStyle = l > .5 ? '#fff' : '#F4F2FA'; c.fillRect(x, y, w, h);
    c.fillStyle = '#17141F'; c.fillRect(x + 3, y + 3, w - 6, 5); c.fillStyle = '#A7A0B7'; c.fillRect(x + 3, y + 10, w - 6, .9);
    var kr = CV[(n * 5 + 2) % 6], y1 = y + 13, hh = h - 16; c.fillStyle = kr;
    if (i === 0) c.fillRect(x + 3, y1, w - 6, hh * .5); else if (i === 1) c.fillRect(x + w / 2 + 1, y1, w / 2 - 4, hh * .62); else if (i === 2) c.fillRect(x + 3, y1 + hh * .45, w - 6, hh * .55); else c.fillRect(x + 3, y1, w / 2 - 4, hh);
    c.fillStyle = '#6B6577'; for (var q = 0; q < 6; q++) { var yy = y1 + 1 + q * hh / 6, a = x + 3, b = w - 6; if (i === 0 && q < 3 || i === 2 && q > 2) continue; if (i === 1 && q < 4) b = w / 2 - 4; if (i === 3) { a = x + w / 2 + 1; b = w / 2 - 4; } c.fillRect(a, yy + 1, b * (q % 3 === 2 ? .7 : 1), 1.6); }
  }
  function stena(q, st, z, fn) { var c = q.c; c.save(); q[st ? 'naR' : 'naL'](st ? B : 0, B, z); fn(c); c.restore(); }
  window.KV.dop = {
    dom: function (q) {
      if (q.c.canvas !== cv) return; var dt = Math.min(.05, Math.max(0, q.t - pred)), g = pl((q.rost - .1) / .8), h = H * g; pred = q.t; if (g < .01) return;
      q.korob(0, 0, B, B, 0, h, ['#2A2438', '#17141F', '#0C0A12', '#211D2C']);
      [0, 1].forEach(function (st) { stena(q, st, h, function (c) { c.beginPath(); c.rect(0, -8, B, h + 8); c.clip(); c.fillStyle = st ? '#211D2C' : '#2A2438'; for (var r = 0; r < 2; r++) c.fillRect(4, 50 + r * (VS + 6) + VS, 168, 3);
        S.forEach(function (s, n) { var m = mesto(n); if (m[0] !== st) return; s.l += ((n === nav ? 1 : 0) - s.l) * (TIHO ? 1 : 1 - Math.exp(-10 * dt) || 0); var p = pl((q.rost - 1.1 - (n % NA) * .11) / .5); if (p < .01) return; c.globalAlpha = p; gazeta(c, n, m[1], m[2] - 14 * (1 - p), s.l); c.globalAlpha = 1; }); }); });
      /* маркиза в полоску с двух сторон */
      var e = pl((q.rost - .7) / .7), V = 30 * e, zv = h + 2, zn = zv - 26 * e, n, a, b; if (e > .01) for (n = 0; n < 10; n++) { a = -6 + n * 18.8; b = a + 18.8; q.poly(q.c, [q.pr(a, B, zv), q.pr(b, B, zv), q.pr(b, B + V, zn), q.pr(a, B + V, zn)], n % 2 ? '#F4F2FA' : '#F3A6D8'); }
      if (e > .01) for (n = 0; n < 10; n++) { a = -6 + n * 18.8; b = a + 18.8; q.poly(q.c, [q.pr(B, a, zv), q.pr(B, b, zv), q.pr(B + V, b, zn), q.pr(B + V, a, zn)], n % 2 ? '#C9C4D6' : '#D98BBE'); }
      if (e > .01) q.poly(q.c, [q.pr(B, B, zv), q.pr(B, B + V, zn), q.pr(B + V, B + V, zn), q.pr(B + V, B, zn)], '#F3A6D8');
      q.korob(-6, -6, B + 12, B + 12, h, 8, ['#8470FF', '#F4F2FA', '#C9C4D6', '#7560FF']);
      /* вывеска на крыше */
      q.c.globalAlpha = lim((q.rost - .9) * 2); [0, 1].forEach(function (st) { stena(q, st, h + 8 + 50, function (c) { c.font = '600 57px Onest,Arial'; c.textBaseline = 'alphabetic'; c.fillStyle = st ? '#E2DBFF' : '#fff'; if (!st) { c.fillRect(14, 40, 4, 12); c.fillRect(150, 40, 4, 12); c.fillText('Статьи', -2, 44); } }); }); q.c.globalAlpha = 1;
    },
    verh: function (q) {
      if (q.c.canvas !== cv || nav < 0) return; var s = S[nav], m = mesto(nav), z = H - m[2] + 6, u = m[1] + SH / 2, p = m[0] ? q.pr(B, B - u, z) : q.pr(u, B, z);
      q.birka(p[0], p[1] - 4, s.z, '#0C0A12', '#F4F2FA', s.l * 1.5 - .3, 9);
    }
  };
  var D = window.kvartal.DOMA.map(function (b) { if (b.n === 'Аптека') return { i: 1, j: 1, park: 2 }; var a = {}; for (var k in b) if (k !== 'p' && k !== 'szh' && k !== 'shit') a[k] = b[k]; return a; });
  var k = window.kvartal(cv, { tema: 'noch', bezbirki: 1, lyudi: mob() ? 26 : 44, gosti: 16, pole: cv.parentNode, doma: D, vid: function (x, y, w) { return mob() ? 1 : (x - w * .5) / 90; },
    kadr: function (w, h) { return (K = mob() ? [.66 * Math.min(1.5, w / 375), w * .5, h * .72] : [1.2 * Math.min(w / 1440, h / 740), w * (w > 1600 ? .74 : .725), h * .665]); } });
  k.sost({ r: 0, l: 1 }, TIHO);
  function gde(e) {
    var r = cv.getBoundingClientRect(), a = (e.clientX - r.left - K[1]) / (.866 * K[0]), Y = e.clientY - r.top, st = a > 0 ? 1 : 0, u = st ? a : a + B, v = H - ((B - (st ? u : B - u)) * .5 * K[0] + K[2] - Y) / K[0];
    for (var n = 0; n < S.length; n++) { var m = mesto(n); if (m[0] === st && u > m[1] - 1 && u < m[1] + SH + 1 && v > m[2] - 2 && v < m[2] + VS + 2) return n; } return -1;
  }
  var kg = cv.parentNode;
  kg.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var n = e.target.closest('a') ? -1 : gde(e); if (n === nav) return; nav = n; kg.style.cursor = n < 0 ? '' : 'pointer'; if (TIHO) k.ris(); });
  kg.addEventListener('pointerleave', function () { nav = -1; if (TIHO) k.ris(); });
  kg.addEventListener('click', function (e) { if (e.target.closest('a')) return; var n = gde(e); if (n >= 0) location.href = S[n].u; });
})();

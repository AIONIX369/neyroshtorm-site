/* /keysy/: квартал работ на первом экране и записи в витринах.
   Город рисует kvartal.js, здесь только пять домов-работ. Наведение на вывеску под сценой поднимает дом, нажатие на дом ведёт к работе. */
(function () {
  'use strict';
  var TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, B = 176, S = 235;
  var cv = document.getElementById('raboty-kv'), lim = function (v) { return Math.max(0, Math.min(1, v)); }, pl = function (t) { t = lim(t); return 1 - Math.pow(1 - t, 3); };

  if (cv && window.kvartal) {
    var mob = function () { return innerWidth < 760; }, K = [1, 0, 0];
    var BLOK = ['M0,56 V40 A40,40 0 0 1 40,0 H120 V56 H84.576 C70.081,50.201 63.066,39.378 60,20 C56.934,39.378 49.919,50.201 35.424,56 Z', 'M120,64 V80 A40,40 0 0 1 80,120 H0 V64 H35.424 C49.919,69.799 56.934,80.622 60,100 C63.066,80.622 70.081,69.799 84.576,64 Z'].map(function (d) { return new Path2D(d); });
    var ZUB = new Path2D('M0,32C0,10 13,0 29,0C39,0 42,7 50,7C58,7 61,0 71,0C87,0 100,10 100,32V100H69V71A19,19 0 0 0 31,71V100H0Z');
    var arka = function (c, x, y, w, h) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.fill(); };
    var tx = function (c, s, x, y, k, f) { c.font = '600 ' + k + 'px Onest,Arial'; c.textBaseline = 'alphabetic'; c.fillStyle = f; c.fillText(s, x, y); };
    /* ставни на витрине: k - насколько подняты */
    var zh = function (c, x, y, w, h, k) { var q = h * (1 - k); if (q < .5) return; c.fillStyle = '#2E293C'; c.fillRect(x, y, w, q); c.fillStyle = '#17141F'; for (var i = q - 3; i > 0; i -= 7) c.fillRect(x, y + i, w, 1.8); };

    /* Дома-работы. fas рисует стену в её плоскости: x слева направо, y сверху вниз, st 0 - левая стена, 1 - правая */
    var D = [
      { id: 'neyroshtorm', i: -1, j: -1, h: 226, cv: ['#8470FF', '#5B3DF5', '#472BD3', '#7560FF'], p: 'бренд студии', fas: function (c, st, h, o) {
        c.fillStyle = '#fff'; c.save(); c.translate(38, 16); c.scale(.84, .84); BLOK.forEach(function (b) { c.fill(b); }); c.restore();
        if (st) tx(c, 'Нейрошторм', 11, 150, 25, '#fff');   /* слева имя закрыл бы сосед */
        c.fillStyle = '#0C0A12'; c.fillRect(12, h - 48, 152, 42); c.fillStyle = '#BDB2FF'; for (var n = 0; n < 4; n++) c.fillRect(20 + n * 36, h - 40, 28, 28); c.fillStyle = '#5B3DF5'; for (n = 0; n < 4; n++) { c.save(); c.translate(25 + n * 36, h - 35); c.scale(.15, .15); BLOK.forEach(function (b) { c.fill(b); }); c.restore(); } zh(c, 12, h - 48, 152, 42, o); } },
      { id: 'stroyradar', i: -1, j: 0, h: 158, cv: ['#3D74C6', '#1D4F97', '#163F7C', '#2B60AE'], p: 'наш проект', fas: function (c, st, h, o, t) {
        c.strokeStyle = 'rgba(190,214,250,.2)'; c.lineWidth = .8; c.beginPath(); for (var a = 11; a < B; a += 11) { c.moveTo(a, 0); c.lineTo(a, h); } for (a = 11; a < h; a += 11) { c.moveTo(0, a); c.lineTo(B, a); } c.stroke();
        var gor = Math.floor(t / 1.7) % 5; c.lineWidth = 1.6; c.strokeStyle = '#BCD4F7';
        for (var e = 0; e < 2; e++) for (var n = 0; n < 6; n++) { var y = 11 + e * 24, x = 14 + n * 26, id = (n * 5 + e * 7 + st * 3) % 15; if (id === gor * 3 || id === 4) { c.fillStyle = id === 4 ? '#FFD76A' : '#FF8A4C'; c.fillRect(x, y, 17, 16); } c.strokeRect(x, y, 17, 16); }
        c.fillStyle = '#FF8A4C'; c.fillRect(0, h - 100, B, 38); tx(c, 'СтройРадар', 11, h - 73, 26, '#0E2A5C');
        c.fillStyle = '#0E2A5C'; c.fillRect(12, h - 54, 152, 48); c.fillStyle = '#F4F2FA'; c.fillRect(22, h - 46, 78, 9); c.fillRect(22, h - 32, 56, 6); c.fillStyle = '#FF8A4C'; c.fillRect(22, h - 20, 34, 9); c.strokeRect(120, h - 47, 30, 36); c.fillStyle = '#FFD76A'; c.fillRect(125, h - 41, 20, 7); c.fillRect(125, h - 30, 20, 7); zh(c, 12, h - 54, 152, 48, o); } },
      { id: 'prostranstvo', i: 0, j: -1, h: 112, cv: ['#F1ECE2', '#D8D2C6', '#BBB4A6', '#E4DED2'], p: 'концепт', fas: function (c, st, h, o) {
        tx(c, 'Пространство', 10, 30, 22.6, '#23211D');
        c.fillStyle = '#4E4940'; c.fillRect(8, 42, 160, h - 42); c.fillStyle = '#E9DFC9'; c.fillRect(12, 46, 74, h - 50); c.fillRect(90, 46, 74, h - 50);
        c.fillStyle = '#8D8574'; c.fillRect(22, h - 26, 106, 16); c.fillRect(22, h - 38, 34, 14); c.fillRect(60, h - 38, 34, 14); c.fillStyle = '#4E4940'; c.fillRect(86, 46, 4, h - 50); c.lineWidth = 2; c.strokeStyle = '#23211D'; c.beginPath(); c.moveTo(152, h - 8); c.lineTo(152, h - 44); c.arc(134, h - 44, 18, 0, -2.6, true); c.stroke(); zh(c, 8, 42, 160, h - 42, o); } },
      { id: 'obraz', i: 0, j: 1, h: 122, cv: ['#FF8A98', '#FF5A70', '#D8405A', '#FF7284'], p: 'сайт клиента', fas: function (c, st, h, o) {
        tx(c, 'Образ', 12, 42, 46, '#1B0A12');
        c.fillStyle = '#2B1320'; c.fillRect(10, 56, 156, h - 60); c.fillStyle = '#F6E9DD';
        /* пальто на вешалке */ c.beginPath(); c.moveTo(38, 68); c.lineTo(54, 68); c.lineTo(66, 78); c.lineTo(62, 100); c.lineTo(58, 98); c.lineTo(60, 114); c.lineTo(32, 114); c.lineTo(34, 98); c.lineTo(30, 100); c.lineTo(26, 78); c.closePath(); c.fill(); c.fillStyle = '#2B1320'; c.beginPath(); c.moveTo(42, 68); c.lineTo(50, 68); c.lineTo(46, 88); c.closePath(); c.fill();
        /* сумка */ c.fillStyle = '#FF8A98'; c.fillRect(94, 88, 28, 20); c.lineWidth = 2.4; c.strokeStyle = '#FF8A98'; c.beginPath(); c.arc(108, 88, 9, Math.PI, 0); c.stroke();
        /* ботинок */ c.fillStyle = '#F6E9DD'; c.beginPath(); c.moveTo(134, 90); c.lineTo(142, 90); c.lineTo(144, 99); c.lineTo(156, 103); c.lineTo(156, 109); c.lineTo(134, 109); c.closePath(); c.fill();
        /* рамка поиска */ c.strokeStyle = '#FF5A70'; c.beginPath(); [[20, 62, 1, 1], [72, 62, -1, 1], [20, 117, 1, -1], [72, 117, -1, -1]].forEach(function (q) { c.moveTo(q[0] + 9 * q[2], q[1]); c.lineTo(q[0], q[1]); c.lineTo(q[0], q[1] + 9 * q[3]); }); c.stroke(); zh(c, 10, 56, 156, h - 60, o); } },
      { id: 'korennoy', i: 1, j: 0, h: 122, cv: ['#1C6B53', '#0E4636', '#0A3227', '#155743'], p: 'учебный пример', fas: function (c, st, h, o) {
        tx(c, 'Коренной', 13, 32, 31, '#fff');
        c.save(); c.translate(56, h - 70); c.scale(.64, .7); c.fillStyle = '#fff'; c.fill(ZUB); c.restore(); c.fillStyle = '#FF8FA0'; [12, 34, 126, 148].forEach(function (x) { arka(c, x, h - 60, 17, 48); }); c.fillStyle = '#0A3227'; arka(c, 77, h - 32, 22, 32); zh(c, 10, h - 72, 156, 72, o); } }];
    var DM = [];
    D.forEach(function (b, n) { b.x = b.i * S; b.y = b.j * S; b.l = 0; b.n = n; DM[b.id] = b; });
    /* тёмные дома позади: рисуем сами, чтобы работы стояли перед ними */
    var F = [[-2, -3, 150], [-3, -2, 120], [-1, -3, 96], [-2, -2, 128], [-2, -1, 104], [-1, -2, 150], [0, -3, 130], [0, -2, 92], [1, -3, 120], [1, -2, 140], [2, -3, 150], [2, -2, 110]].map(function (a) { return { x: a[0] * S, y: a[1] * S, h: a[2], z: a[0] * 3 + a[1] * 5 + 40, d: .1 * Math.hypot(a[0], a[1]) }; });
    var nav = -1, cel = 0, pred = 0, kn = 0;

    function stena(q, b, h, fn) { var c = q.c; c.save(); q.naL(b.x, b.y + B, h); fn(c, 0); c.restore(); c.save(); q.naR(b.x + B, b.y + B, h); fn(c, 1); c.restore(); }
    function rabota(q, b) {
      var g = pl((q.rost - .35 - b.n * .16) / .8); if (g < .01) return; var h = b.h * g + b.l * 16, o = pl((q.rost - 1.7 - b.n * .22) / 1.1);
      q.korob(b.x, b.y, B, B, 0, h, b.cv); stena(q, b, h, function (c, st) { c.beginPath(); c.rect(0, 0, B, h); c.clip(); b.fas(c, st, h, o, TIHO ? 0 : q.t); });
    }
    window.KV.dop = {
      zem: function (q) {
        if (q.c.canvas !== cv) return; var dt = Math.min(.05, Math.max(0, q.t - pred)); pred = q.t;
        D.forEach(function (b) { b.l += ((b.n === nav ? 1 : 0) - b.l) * (TIHO ? 1 : 1 - Math.exp(-9 * dt)); });
        F.forEach(function (b) {
          var g = pl((q.rost - b.d) / .75), h = b.h * g; if (g < .01) return; q.korob(b.x, b.y, B, B, 0, h, [q.T.dom[0], q.T.dom[1], q.T.dom[2], q.T.kr]);
          stena(q, b, h, function (c, st) { c.fillStyle = st ? q.T.okR : q.T.okL; for (var e = 0; 12 + e * 26 + 14 < h; e++) for (var n = 0; n < 7; n++) { var s = (n * 7 + e * 13 + b.z * 5 + st * 3) % 13 === 0; if (s) c.fillStyle = q.T.svet; c.fillRect(13 + n * 22, 10 + e * 26, 13, 14); if (s) c.fillStyle = st ? q.T.okR : q.T.okL; } });
        });
        [0, 1, 2].forEach(function (n) { rabota(q, D[n]); });
      },
      dom: function (q) { if (q.c.canvas === cv) { rabota(q, D[3]); rabota(q, D[4]); } },
      verh: function (q) {
        if (q.c.canvas !== cv) return; var a = q.pr(88, 88, q.vh);
        q.birka(a[0], a[1] + 4, 'здесь будете вы', '#D7FF5A', '#050407', (q.rost - 2.4) * 2, 9);
        D.forEach(function (b) { var p = q.pr(b.x + 88, b.y + 88, b.h + 16 * b.l); q.birka(p[0], p[1] + 12, b.p, '#F4F2FA', '#0C0A12', b.l * 1.6 - .5, 9); });
      }
    };
    /* прохожих за домами не видно */
    var vid = function (X, Y, W) {
      if (!mob() && X < W * .5) return 0; var a = (X - K[1]) / (.866 * K[0]), b = (Y - K[2]) / (.5 * K[0]) + B, x = (a + b) / 2, y = (b - a) / 2;
      for (var n = 0; n < D.length; n++) { var d = D[n], u = Math.abs(a - d.x + d.y); if (x < d.x + B && y < d.y + B && u < B + 6 && b > d.x + d.y + u - 2 * d.h - 40) return 0; }
      return mob() ? 1 : (X - W * .5) / 90;
    };
    var P = function (i, j, n) { return { i: i, j: j, park: n }; }, O = function (i, j, h) { return { i: i, j: j, b: [[0, 0, B, B, h]] }; };
    var kg = cv.parentNode, k = window.kvartal(cv, { tema: 'temno', bezbirki: 1, lyudi: mob() ? 30 : 60, pole: cv.parentNode, vid: vid,
      doma: [P(1, -1, 2), P(-1, 1, 1), { i: 0, j: 0, vy: 1 }, P(1, 1, 2), P(2, 0, 1), P(0, 2, 2), O(2, -1, 60), O(3, -1, 96), O(3, 0, 44), O(2, 1, 40), O(3, 1, 60), O(1, 2, 34), O(2, 2, 44), P(3, 2, 1), O(4, 0, 90), O(4, 1, 70), O(4, -1, 120), P(2, 3, 1), P(-1, 2, 2)],
      kadr: function (w, h) {
        if (mob()) return (K = [.51 * Math.min(1.5, w / 375), w * .5, h * .725]);
        /* квартал помещается между шапкой и рядом вывесок: 664 - его высота при масштабе .88, крыша на 549 выше центра, низ на 206 ниже */
        var v = h - kg.querySelector('.kg-r').offsetHeight, m = .88 * Math.min(w / 1440, (v - 36) / 664);
        return (K = [m, w * (w > 1600 ? .735 : .715), Math.min(h * .635, v - 206 * m - 16)]); } });
    k.sost({ r: .06 }, TIHO);
    /* «Обсудить проект»: серый дом посреди квартала вырастает */
    var zv = document.querySelector('.kg .kn'); if (zv) ['pointerenter', 'focus', 'pointerleave', 'blur'].forEach(function (s, n) { zv.addEventListener(s, function () { k.sost({ r: n < 2 ? .42 : .06, t: n < 2 ? 1 : 0 }); }); });
    var stavit = function (n) { if (n === nav) return; nav = n; if (TIHO) { k.ris(); k.ris(); } };
    var gde = function (e) { var r = cv.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; for (var n = D.length - 1; n >= 0; n--) { var d = D[n], u = Math.abs((X - K[1]) / (.866 * K[0]) - d.x + d.y), s = (Y - K[2]) / (.5 * K[0]) + B - d.x - d.y; if (u < B && s < 2 * B - u && s > u - 2 * d.h) return n; } return -1; };
    var sp = [].slice.call(document.querySelectorAll('.kg-r a'));
    kg.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var n = e.target.closest('a, button, .kg-r') ? -2 : gde(e); if (n === -2) return; kg.style.cursor = n < 0 ? '' : 'pointer'; stavit(n); });
    kg.addEventListener('pointerleave', function () { stavit(-1); });
    kg.addEventListener('click', function (e) { if (e.target.closest('a, button')) return; var n = gde(e); if (n >= 0) { var c = document.getElementById(D[n].id); if (c) { c.scrollIntoView(); history.replaceState(null, '', '#' + D[n].id); } } });
    sp.forEach(function (a) { var d = DM[a.hash.slice(1)]; if (!d) return; ['pointerenter', 'focus'].forEach(function (s) { a.addEventListener(s, function () { stavit(d.n); }); }); ['pointerleave', 'blur'].forEach(function (s) { a.addEventListener(s, function () { stavit(-1); }); }); });
  }

  /* Записи: ставни поднялись - запись идёт один раз. При отключённой анимации стоит заставка и обычные кнопки плеера */
  [].slice.call(document.querySelectorAll('.okv > video')).forEach(function (v) {
    if (TIHO || !window.IntersectionObserver) { v.controls = true; return; }
    var b = v.closest('figure').querySelector('[data-povtor]');
    function pusk() { v.currentTime = 0; var p = v.play(); if (p) p.catch(function () { v.controls = true; }); }
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); setTimeout(pusk, 700); } }, { threshold: .6 });
    io.observe(v); v.addEventListener('ended', function () { if (b) b.hidden = false; }); if (b) b.addEventListener('click', pusk);
  });

  /* Прохожие на тротуаре */
  [].slice.call(document.querySelectorAll('.trot')).forEach(function (t, r) {
    var c = ['#F4F2FA', '#A99BFF', '#F3A6D8', '#C9C4D6', '#6E55FF', '#F4F2FA', '#8C8798'], n = innerWidth < 760 ? 4 : 7;
    for (var i = 0; i < n; i++) { var s = document.createElement('i'), v = 46 + (i * 17 + r * 11) % 31; s.style.cssText = '--c:' + c[(i + r * 3) % 7] + ';--x:' + ((i * 61 + r * 23 + 9) % 97) + ';animation-duration:' + v + 's;animation-delay:-' + (v * ((i * 61 + r * 23 + 9) % 97) / 100).toFixed(1) + 's' + ((i + r) % 3 ? '' : ';animation-direction:reverse'); t.appendChild(s); }
  });
})();

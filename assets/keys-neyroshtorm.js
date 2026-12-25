/* Страница /keysy/neyroshtorm/: чертёж знака по шагам и подсветка секунд у анимации */
(function () {
  'use strict';
  var TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = function () { return innerWidth < 760; };
  var STAR = 'M60,20 C64,45.28 74.72,56 100,60 C74.72,64 64,74.72 60,100 C56,74.72 45.28,64 20,60 C45.28,56 56,45.28 60,20 Z';
  var n = function (v) { return +v.toFixed(2); };

  /* s: u улица, r углы, d размеры улицы, R размер угла, z звезда лежит, k клетка кончика, x камера у кончика, b боковые кончики и узлы, v вырез, q верхний дом лиловый, o поворот */
  function chertezh(s) {
    var U = 4 * s.u, r = 40 * s.r, w = 1 - .7 * s.x, vb = [-30 + 63 * s.x - 16 * s.b, -22 + 14 * s.x - 8 * s.b, 180 * w + 32 * s.b, 166 * w + 16 * s.b], k = w, t = '', al = function (a) { return ' opacity="' + n(Math.max(0, Math.min(1, a))) + '"'; };
    var tx = function (x, y, b, a, f) { return '<text x="' + x + '" y="' + y + '" font-size="' + n(7.4 * k) + '" text-anchor="' + (a || 'middle') + '" fill="' + (f || '#0C0A12') + '">' + b + '</text>'; };
    var gr = ''; for (var i = 0; i <= 15; i++) gr += 'M' + i * 8 + ',0V120M0,' + i * 8 + 'H120';
    t += '<g transform="rotate(' + n(180 * s.o) + ' 60 60)"><path d="M0,' + n(60 - U) + ' V' + n(r) + ' A' + n(r) + ',' + n(r) + ' 0 0 1 ' + n(r) + ',0 H120 V' + n(60 - U) + ' Z" fill="' + (s.q > .5 ? '#5B3DF5' : '#0C0A12') + '"/><path d="M120,' + n(60 + U) + ' V' + n(120 - r) + ' A' + n(r) + ',' + n(r) + ' 0 0 1 ' + n(120 - r) + ',120 H0 V' + n(60 + U) + ' Z" fill="#0C0A12"/>';
    var KL = [[56, 16], [56, 96], [16, 56], [96, 56]], sk = s.k > .01;
    if (sk) KL.forEach(function (c, i) { t += '<rect x="' + c[0] + '" y="' + c[1] + '" width="8" height="8" fill="#6E55FF" stroke="#6E55FF" stroke-width="' + n(1.2 * k) + '"' + al(i > 1 ? s.b : s.k) + '/>'; });
    if (s.z > .01) t += '<path d="' + STAR + '" fill="' + (s.v > .5 ? '#E6E2EE' : '#D7FF5A') + '" transform="translate(60 60) scale(' + n(s.v > 0 && s.v < 1 ? .55 + .45 * Math.abs(2 * s.v - 1) : s.z) + ') translate(-60 -60)"/>';
    t += '</g><path d="' + gr + '" fill="none" stroke="#8C8798" stroke-opacity=".5" stroke-width="' + n(.3 * k) + '"/>';
    if (s.d > .01) t += '<g' + al(s.d) + '><path d="M-6,0V56M-6,64V120M-9,0h6M-9,56h6M-9,64h6M-9,120h6M0,-6H120M0,-9v6M120,-9v6" stroke="#0C0A12" stroke-width=".7" fill="none"/>' + tx(-11, 30.5, '7', 'end') + tx(-11, 62.6, '1', 'end') + tx(-11, 94.5, '7', 'end') + tx(60, -10, '15 клеток') + '</g>';
    if (s.R > .01) t += '<g' + al(s.R) + ' fill="none" stroke="#5B3DF5"><circle cx="40" cy="40" r="40" stroke-dasharray="2.4 2" stroke-width=".8"/><circle cx="80" cy="80" r="40" stroke-dasharray="2.4 2" stroke-width=".8"/><path d="M40,40 L11.7,11.7M80,80 L108.3,108.3" stroke="#D7FF5A" stroke-width="1"/><g stroke="none"><circle cx="40" cy="40" r="1.8" fill="#D7FF5A"/><circle cx="80" cy="80" r="1.8" fill="#D7FF5A"/>' + tx(43, 38, 'радиус 5', 'start', '#F4F2FA') + tx(77, 87.5, 'радиус 5', 'end', '#F4F2FA') + '</g></g>';
    if (sk) KL.forEach(function (c, i) { t += '<circle cx="' + (c[0] + 4) + '" cy="' + (c[1] + 4) + '" r="' + n(1.9 * k) + '" fill="#fff"' + al(i > 1 ? s.b : s.k) + '/>'; });
    if (s.x > .01) t += '<g' + al(s.x * 1.6 - .6) + ' fill="none" stroke-width=".35"><path d="M56,-1.6H64M60,-1.6V-3" stroke="none"/><path d="M68,0V20M66.800,0h2.400M66.800,20h2.400M60,20H68" stroke="#F4F2FA"/><path d="M56,27H64M56,25.800v2.400M60,25.800v2.400M64,25.800v2.400" stroke="#F4F2FA"/><g stroke="none" style="font-weight:500">' + '<text x="70.500" y="9.600" font-size="3" fill="#F4F2FA">2,5 клетки</text><text x="70.500" y="13.400" font-size="3" fill="#F4F2FA">до края</text><text x="54.800" y="28" font-size="3" fill="#F4F2FA" text-anchor="end">½</text><text x="65.200" y="28" font-size="3" fill="#F4F2FA">½</text></g></g>';
    if (s.b > .01) t += '<g' + al(s.b) + ' fill="none"><rect x="48" y="48" width="24" height="24" stroke="#6E55FF" stroke-width="1"/>' + [[48, 48], [72, 48], [48, 72], [72, 72]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#6E55FF"/>'; }).join('') + '<path d="M100,60 H127M20,60 H-7" stroke="#6E55FF" stroke-width=".8"/></g><g' + al(s.b * 8 - 7) + '>' + tx(129, 58, 'кончик', 'start') + tx(129, 66.5, 'на улице', 'start') + tx(-9, 62.5, 'и здесь', 'end') + '</g>';   /* слова проявляются, когда чертёж уже отъехал и они помещаются целиком */
    return { vb: vb.map(n).join(' '), t: t };
  }
  window.CHERT = chertezh;

  var c = document.querySelector('[data-chert]');
  if (c) {
    var s = { u: 0, r: 0, d: 0, R: 0, z: 0, k: 0, x: 0, b: 0, v: 0, q: 0, o: 0 }, ot = {}, cel = {}, t0 = 0, id = 0, D = 1050;
    var sh = [].slice.call(c.closest('section').querySelectorAll('[data-sh]')), pl = function (q) { return q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };
    var ris = function () { var q = chertezh(s); c.setAttribute('viewBox', q.vb); c.innerHTML = q.t; };
    var kadr = function (now) { var q = Math.min(1, (now - t0) / D), e = pl(q); for (var i in s) s[i] = ot[i] + (cel[i] - ot[i]) * e; ris(); id = q < 1 ? requestAnimationFrame(kadr) : 0; };
    var k = function (a) { for (var i in s) { ot[i] = s[i]; cel[i] = a[i] || 0; } if (TIHO) { for (i in s) s[i] = cel[i]; ris(); return; } t0 = performance.now(); if (!id) id = requestAnimationFrame(kadr); };
    window.KV.shagi(sh, function (a) { k(JSON.parse(a.dataset.sh)); }); ris();
  }

  /* Секунды анимации: строка таблицы и кадр подсвечиваются, пока идёт ролик */
  var cv = document.querySelector('canvas[data-zk="scena"]');
  if (cv && !TIHO) {
    var st = [].slice.call(document.querySelectorAll('#dvizhenie [data-t]')), kn = document.querySelector('#dvizhenie .zanovo');
    cv.onkadr = function (t) { var i = -1; st.forEach(function (e, j) { if (t >= +e.dataset.t) i = j; }); st.forEach(function (e, j) { e.classList.toggle('tut', j === i && t < 4); }); };
    /* сцена ушла за край - сначала едем к ней, потом пускаем ролик */
    var pokaz = function () { var r = cv.getBoundingClientRect(), v = document.querySelector('.shapka').offsetHeight, ok = r.top >= v - 1 && r.bottom <= innerHeight + 1, y = r.top + scrollY - v - Math.max(0, (innerHeight - v - r.height) / 2), z = 0; if (ok || Math.abs(y - scrollY) < 2) { cv.zanovo(); return; } var go = function () { clearTimeout(z); removeEventListener('scrollend', go); cv.zanovo(); }; z = setTimeout(go, 1200); addEventListener('scrollend', go); scrollTo({ top: y, behavior: 'smooth' }); };
    if (kn) { kn.hidden = false; kn.addEventListener('click', pokaz); }
  }
})();

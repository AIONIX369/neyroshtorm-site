/* Знак «Нейрошторма» как квартал: два дома, улица и звезда на перекрёстке. Камера поднимается, и сверху виден знак.
   Без библиотек, canvas 2D. <canvas data-zk="geroy|scena|malyy">. ZK.kadr(t, o) отдаёт список фигур - из него же собраны неподвижные кадры. */
(function (w) {
  'use strict';
  var TOP = 'M0,56 V40 A40,40 0 0 1 40,0 H120 V56 H84.576 C70.081,50.201 63.066,39.378 60,20 C56.934,39.378 49.919,50.201 35.424,56 Z';
  var H1 = 50, H2 = 61, KON = 3.3, ISO = Math.SQRT1_2 / Math.sqrt(.75);   /* высота домов и звезды, время конца, синус наклона 0,577 -> как в «Квартале» 0,5 к 0,866 */
  function bez(a, b, c, d) { return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var l = 0, r = 1, t = x; for (var i = 0; i < 22; i++) { var q = 1 - t, X = 3 * q * q * t * a + 3 * q * t * t * c + t * t * t; if (X < x) l = t; else r = t; t = (l + r) / 2; } var u = 1 - t; return 3 * u * u * t * b + 3 * u * t * t * d + t * t * t; }; }
  var VYH = bez(.05, .7, .1, 1), KAM = bez(.55, 0, .1, 1), PL = bez(.4, 0, .2, 1);
  var mez = function (t, a, b, e) { return e((t - a) / (b - a)); };
  var rgb = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.slice(i, i + 2), 16); }); };
  var mix = function (a, b, k) { if (k <= 0) return a; if (k >= 1) return b; var A = rgb(a), B = rgb(b); return '#' + A.map(function (v, i) { return ('0' + Math.round(v + (B[i] - v) * k).toString(16)).slice(-2); }).join(''); };

  /* Контуры в точках: дуги и кривые режем на отрезки, начало в центре знака */
  function kub(p, a, b, c, n) { var o = [], z = p[p.length - 1]; for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * z[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0], u * u * u * z[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1]]); } return p.concat(o); }
  var top = [[0, 56], [0, 40]]; for (var i = 1; i <= 14; i++) { var u = Math.PI + i / 14 * Math.PI / 2; top.push([40 + 40 * Math.cos(u), 40 + 40 * Math.sin(u)]); }
  top.push([120, 0], [120, 56], [84.576, 56]); top = kub(top, [70.081, 50.201], [63.066, 39.378], [60, 20], 12); top = kub(top, [56.934, 39.378], [49.919, 50.201], [35.424, 56], 12);
  var c0 = function (a) { return a.map(function (p) { return [p[0] - 60, p[1] - 60]; }); }, ob = function (a) { return a.map(function (p) { return [-p[0], -p[1]]; }); };
  var A = c0(top), B = ob(A), Z = [[60, 20]];
  Z = kub(Z, [64, 45.28], [74.72, 56], [100, 60], 14); Z = kub(Z, [74.72, 64], [64, 74.72], [60, 100], 14); Z = kub(Z, [56, 74.72], [45.28, 64], [20, 60], 14); Z = kub(Z, [45.28, 56], [56, 45.28], [60, 20], 14); Z.pop(); Z = c0(Z);

  /* Соседи: участок 120, улица 26. Впереди низкие, чтобы не закрывать знак */
  var SH = 146, SOS = [], VYS = [52, 34, 70, 26, 44, 88, 30, 60, 40, 76, 22, 48];
  for (var gi = -5; gi <= 5; gi++) for (var gj = -5; gj <= 5; gj++) { if (!gi && !gj) continue; var n = (gi * 7 + gj * 5 + 60) % 12, per = gi + gj; SOS.push({ i: gi, j: gj, h: per > 0 ? 10 + VYS[n] * .22 : per === 0 ? 18 + VYS[n] * .5 : 26 + VYS[n], d: Math.hypot(gi, gj), ch: n % 3 }); }
  SOS.sort(function (a, b) { return a.i + a.j - b.i - b.j; });
  var CV = { fon: '#5B3DF5', lot: '#6549F7', kr: '#7C68FF', l: '#472BD3', p: '#3A21B4', ok: '#5C40E8', ok2: '#4C31CC', bel: '#FFFFFF', bl: '#D3CBFA', bp: '#A496F2', bo: '#8673EA', may: '#D7FF5A', ml: '#B7DE3C', mp: '#94B826' };

  function kadr(t, o) {
    o = o || {}; var C = o.cv ? Object.assign({}, CV, o.cv) : CV, S = [], km = mez(t, 1.6, 2.75, KAM);
    var ya = (1 - km) * Math.PI / 4, sp = ISO + (1 - ISO) * km, cp = Math.sqrt(Math.max(0, 1 - sp * sp)), M = 1.2247 + ((o.krupno || 1.34) - 1.2247) * km, cy = Math.cos(ya), sy = Math.sin(ya), dy = (1 - km) * 26;
    var pr = function (x, y, z) { var X = x * cy - y * sy, Y = x * sy + y * cy; return [X * M, Y * sp * M - (z || 0) * cp * M + dy]; };
    var fig = function (p, f, a) { S.push({ p: p, f: f, a: a === undefined ? 1 : a }); };
    /* призма: стены, повёрнутые к камере, от дальних к ближним, потом крыша */
    function prizma(K, z0, z1, cr, cl, cp2, okn) {
      if (z1 - z0 < .05 && z1 < .05) return; var st = [];
      if (cp > .01) for (var i = 0; i < K.length; i++) { var a = K[i], b = K[(i + 1) % K.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey), nx = ey / L, ny = -ex / L; if (L < .01) continue; if (nx * sy + ny * cy > .001) st.push({ a: a, b: b, L: L, nx: nx, ny: ny, g: (a[0] + b[0]) * sy + (a[1] + b[1]) * cy }); }
      st.sort(function (q, r) { return q.g - r.g; });
      st.forEach(function (q) {
        var kf = Math.max(0, Math.min(1, (q.nx - q.ny + 1) / 2)), f = mix(cl, cp2, kf);
        fig([pr(q.a[0], q.a[1], z1), pr(q.b[0], q.b[1], z1), pr(q.b[0], q.b[1], z0), pr(q.a[0], q.a[1], z0)], f);
        if (okn && q.L > 20) { var n = Math.floor((q.L - 6) / 14), ot = (q.L - n * 14) / 2, ux = (q.b[0] - q.a[0]) / q.L, uy = (q.b[1] - q.a[1]) / q.L, fo = mix(f, okn, .55); for (var e = 0; 9 + e * 15 + 9 < z1 - 3; e++) for (var j = 0; j < n; j++) { var s0 = ot + j * 14 + 3, s1 = s0 + 8, zz = 9 + e * 15; fig([[s0, zz + 9], [s1, zz + 9], [s1, zz], [s0, zz]].map(function (v) { return pr(q.a[0] + ux * v[0], q.a[1] + uy * v[0], v[1]); }), fo); } }
      });
      fig(K.map(function (p) { return pr(p[0], p[1], z1); }), cr);
    }
    var kv = function (x, y, a, b) { return [[x, y], [x + a, y], [x + a, y + b], [x, y + b]]; };
    /* земля и участки */
    if (km < 1 && !o.bezgoroda) SOS.concat([{ i: 0, j: 0 }]).forEach(function (q) { fig(kv(q.i * SH - 66, q.j * SH - 66, 132, 132).map(function (p) { return pr(p[0], p[1]); }), mix(C.lot, C.fon, km * 1.15)); });
    var doma = function (per) { if (o.bezgoroda) return; SOS.forEach(function (q) { if ((q.i + q.j > 0) !== per || (o.bez && o.bez(q.i, q.j))) return; if (o.vid) { var ce = pr(q.i * SH, q.j * SH), ra = 104 * M; if (ce[0] + ra < o.vid[0] || ce[0] - ra > o.vid[2] || ce[1] + ra < o.vid[1] || ce[1] - ra - q.h * M > o.vid[3]) return; } var g = mez(t, .08 * q.d, .08 * q.d + .75, VYH) * (1 - mez(t, 1.55, 2.35, PL)), h = q.h * g; if (h < .3) return; var x = q.i * SH - 60, y = q.j * SH - 60; prizma(kv(x, y, q.ch === 1 ? 72 : 120, 120), 0, h, mix(C.kr, C.fon, km * 1.1), mix(C.l, C.fon, km * 1.1), mix(C.p, C.fon, km * 1.1), C.ok); if (q.ch === 1) prizma(kv(x + 72, y, 48, 120), 0, h * .55, mix(C.kr, C.fon, km * 1.1), mix(C.l, C.fon, km * 1.1), mix(C.p, C.fon, km * 1.1)); }); };
    doma(false);
    /* два дома знака и звезда. Нижняя часть звезды спрятана между домами, рисуем то, что выше крыш */
    var ha = H1 * mez(t, .3, 1.05, VYH), hb = H1 * mez(t, .46, 1.21, VYH), svet = mez(t, 1.05, 1.6, VYH), gas = mez(t, 2.72, 3.1, KAM);
    if (ha > .05) prizma(A, 0, ha, C.bel, C.bl, C.bp, C.bo);
    if (hb > .05) prizma(B, 0, hb, C.bel, C.bl, C.bp, C.bo);
    if (svet > 0 && gas < 1) prizma(gas > 0 ? Z.map(function (p) { return [p[0] * (1 - gas), p[1] * (1 - gas)]; }) : Z, H1 - .1, H1 + (H2 - H1) * svet * (1 - mez(t, 2.05, 2.7, PL)), C.may, C.ml, C.mp);
    if (km < .6) doma(true);
    return { f: S, m: M, km: km };
  }
  var ZK = w.ZK = { kadr: kadr, konec: KON, cv: CV, svg: function (t, o) { return kadr(t, o).f.map(function (q) { return '<path d="M' + q.p.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L') + 'Z" fill="' + q.f + '"/>'; }).join(''); } };
  if (typeof document === 'undefined') return;

  var tiho = matchMedia('(prefers-reduced-motion: reduce)');
  function scena(cv) {
    var c = cv.getContext('2d'), vid = cv.dataset.zk, imya = vid === 'scena', W, H, D, t = 0, cel = KON + (imya ? .7 : 0), id = 0, pre = 0, vk = false, bylo = false, konec = cel;
    var op = { krupno: vid === 'malyy' ? 1.5 : 1.34, cv: cv.dataset.fon ? { fon: cv.dataset.fon } : null };
    function razm() { var r = cv.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(w.devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D); ris(); }
    function ris() {
      if (!W) return; var im = imya ? mez(t, 2.6, 3.35, KAM) : 0;
      op.tekst = vid === 'geroy' && W > 760; op.bez = op.tekst ? function (i, j) { return i < j; } : null; /* масштаб: знак занимает долю короткой стороны, в конце сцены встаёт в пару с названием */
      var ob = op.tekst ? Math.min(H / 330, W / 446) : Math.min(W, H) / (vid === 'malyy' ? 215 : 300), X = W * (+cv.dataset.x || .5), Y = H * (+cv.dataset.y || .5); if (W < 760) { X = W / 2; Y = H / 2; }
      op.vid = [-X / ob, -Y / ob, (W - X) / ob, (H - Y) / ob]; var q = kadr(t, op), lok = Math.min(W * .78 / 639, H * .3 / 120), M = ob + (lok / q.m - ob) * im;
      if (imya) X = X + (W / 2 - lok * 639 / 2 + lok * 60 - X) * im;
      c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = op.cv ? op.cv.fon : CV.fon; c.fillRect(0, 0, W, H); c.setTransform(D * M, 0, 0, D * M, D * X, D * Y);
      q.f.forEach(function (s) { c.beginPath(); s.p.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = s.f; c.fill(); if (q.km < .98) { c.strokeStyle = s.f; c.lineWidth = .35 / M; c.stroke(); } });
      if (im > 0) { /* название целыми буквами, одна за другой. Начинаем с 3,12 с: к этому времени знак уже отошёл влево и не касается первой буквы */
        c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.font = '600 100px Onest,Arial'; var N = 'Нейрошторм', kg = lok * 479 / c.measureText(N).width * 100, x0 = W / 2 - lok * 639 / 2 + lok * 160; c.font = '600 ' + kg + 'px Onest,Arial';
        for (var i = 0; i < N.length; i++) { var k = mez(t, 3.12 + i * .04, 3.62 + i * .04, VYH); if (k <= 0) continue; c.globalAlpha = Math.min(1, k * 1.6); c.fillText(N[i], x0 + c.measureText(N.slice(0, i + 1)).width - c.measureText(N[i]).width - (1 - k) * 14 * lok, Y + kg * .355); } c.globalAlpha = 1;
      }
      if (cv.onkadr) cv.onkadr(t);
    }
    function shag(n) { id = 0; if (!vk) return; var dt = Math.min(.05, (n - pre) / 1000 || 0); pre = n; if (t < cel) t = Math.min(cel, t + dt); else if (t > cel) t = Math.max(cel, t - dt * 1.7); ris(); if (t !== cel) id = requestAnimationFrame(shag); }
    function pusk() { if (!id && vk) { pre = performance.now(); id = requestAnimationFrame(shag); } }
    if (tiho.matches) { t = konec; new ResizeObserver(razm).observe(cv); document.fonts.ready.then(ris); return; }
    new ResizeObserver(razm).observe(cv); document.fonts.ready.then(ris);
    new IntersectionObserver(function (e) { vk = e[e.length - 1].isIntersecting; if (vk) pusk(); }, { threshold: vid === 'geroy' ? .05 : .35 }).observe(cv);
    /* навели - знак снова становится кварталом, увели - возвращается. На телефоне по нажатию */
    var gor = function (v) { if (t < 2.75 && !bylo) return; bylo = true; cel = v ? 1.6 : konec; pusk(); };
    if (matchMedia('(hover:hover)').matches) { cv.addEventListener('pointerenter', function () { gor(true); }); cv.addEventListener('pointerleave', function () { gor(false); }); }
    else cv.addEventListener('click', function () { gor(cel === konec); });
    cv.zanovo = function () { bylo = true; cel = konec; t = 0; pusk(); };
  }
  [].forEach.call(document.querySelectorAll('canvas[data-zk]'), scena);
})(typeof window !== 'undefined' ? window : globalThis);

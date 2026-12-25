/* Только /uslugi/geo-prodvizhenie/: сцена «откуда берётся ответ», окна замера и пять вопросов с вашими словами. Введённое никуда не отправляется, пока человек сам не нажмёт кнопку */
(function () {
  'use strict';
  var d = document, w = window;
  var g = d.querySelector('.grafik');
  if (g && w.IntersectionObserver && !w.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    g.classList.add('zhdet');
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { g.classList.remove('zhdet'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(g.querySelector('.gr-2'));
  }

  /* ---------- Сцена. Прохожий спрашивает, нейросеть собирает ответ из домов-источников.
     Состояния от 0 до 1: vo вопросы, ot окно ответа, im в ответе ваше имя, ist вывески источников, lin линии от них, svo линия от вашего дома, kart ваше имя на чужих вывесках, put дорога к двери */
  if (w.KV) (function () {
    const tiho = w.matchMedia('(prefers-reduced-motion: reduce)').matches, ROZ = '#F3A6D8', NOCH = '#0C0A12', BEL = '#F4F2FA';
    const IST = [{ n: 1, t: 'Карты', x: -226, y: 162, z: 104, c: [-147, 88] }, { n: 3, t: 'Справочник', x: -4, y: -155, z: 150, c: [88, -147] }, { n: 4, t: 'Статья', x: 246, y: -73, z: 112, c: [323, -147] }];
    const VOPR = [['Кого посоветуешь?', -100, 190], ['Сколько стоит?', 330, -45], ['Что делать?', 190, 540]];
    /* дорога прохожего к двери. На планшете и телефоне он стоит ниже, чтобы вопрос не закрывал дом */
    const dor = q => shir(q) && q.W < 1100 ? [[28, 226], [44, 226], [44, 178]] : shir(q) ? [[-100, 190], [44, 190], [44, 178]] : [[-45, 292], [-45, 190], [44, 190], [44, 178]];
    const shir = q => q.W >= 620, kegl = q => q.lim(18 * Math.sqrt(q.m / .85), 13, 20), pl = v => 1 - Math.pow(1 - v, 3), geroy = q => q.c.canvas.dataset.kv === 'geroy';
    /* на первом экране всё появляется по очереди, на шагах хватает сглаживания движка */
    const och = (q, v, s, dl) => geroy(q) ? (v || 0) * q.lim((q.rost - s) / dl, 0, 1) : v || 0;
    const nazv = () => w.KV.im.trim() || 'ВЫ';
    /* бирка вашего дома: слова, ширина и высота. Длинное имя стоит в две строки */
    const birD = q => { const r = kegl(q), tx = q.imyaB() || 'это вы', L = tx.split('\n'); q.c.font = `600 ${r}px Onest,Arial`; return { tx, w: Math.max(...L.map(a => q.c.measureText(a).width)) + r * 1.3, h: r * 1.85 + r * 1.16 * (L.length - 1) }; };

    /* дома приподнимаются под курсором, вывеска едет вместе с крышей */
    let mx = -1e4, my = -1e4; d.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const pod = new WeakMap();
    function podyom(q) {
      let k = pod.get(q.c.canvas); if (!k) pod.set(q.c.canvas, k = { l: [0, 0, 0], t: q.t }); const dt = Math.min(.05, q.t - k.t); k.t = q.t;
      const r = q.c.canvas.getBoundingClientRect(); IST.forEach((b, i) => { const p = q.pr(b.c[0], b.c[1], b.z), s = Math.hypot(p[0] - mx + r.left, p[1] - my + r.top), e = 20 * Math.exp(-s * s / (2 * Math.pow(120 * q.m, 2))); k.l[i] += (e - k.l[i]) * (1 - Math.exp(-7 * dt)); }); return k.l;
    }

    /* вывеска источника на крыше, под ней доска с вашим именем, когда карточку заполнили. Без ris только считает верх, откуда идёт линия */
    function vyveska(q, b, al, ka, ld, niz, ris) {
      const c = q.c, k = Math.max(1, (q.W < 360 ? 11 : 13) / (22 * q.m)), h = 40 * k, h2 = 32 * k * pl(ka); c.font = `600 ${22 * k}px Onest,Arial`; const sh = c.measureText(b.t).width + h + 22 * k; let x = b.x, z = b.z + ld + 9 - 60 * (1 - pl(al));
      /* длинное название на бирке вашего дома: «Справочник» отходит вправо, а если края не хватает, поднимается */
      if (b.n === 3 && q.s.r > .4 && w.KV.im.trim()) { const u = .866 * q.m, B = birD(q), T = q.pr(88, 88, q.vh), pk = T[0] + B.w / 2 + 8, L = q.pr(x, b.y, z), nado = pk - L[0]; if (nado > 0) { const d1 = Math.min(nado, Math.max(0, q.W - 10 - L[0] - sh * u)); x += d1 / u; const ost = nado - d1; if (ost > 1) z += Math.max(0, L[1] + d1 / u * .5 * q.m + ost * .58 - (T[1] - B.h - 16)) / q.m; z = Math.max(b.z + ld, Math.min(z, z + (q.pr(x, b.y, z + h2 + h)[1] - niz) / q.m)); } }
      if (!ris) return q.pr(x + sh * (b.n === 4 ? .8 : .5), b.y, z + h2 + h);
      c.save(); c.globalAlpha = Math.min(1, al * 1.8); q.naL(x, b.y, z); c.fillStyle = '#6B6577'; c.fillRect(16, -2, 5, 12); c.fillRect(sh - 21, -2, 5, 12);
      if (h2 > 1) { c.fillStyle = q.P.c[1]; c.fillRect(0, -h2, sh, h2); c.save(); c.beginPath(); c.rect(0, -h2, sh, h2); c.clip(); c.fillStyle = q.P.t; c.textBaseline = 'middle'; const t = nazv(); c.font = `600 ${20 * k}px Onest,Arial`; const g = c.measureText(t).width, f = Math.min(1, (sh - 20 * k) / g); c.font = `600 ${20 * k * f}px Onest,Arial`; c.fillText(t, 10 * k, -h2 / 2 + 1); c.restore(); }
      c.fillStyle = BEL; c.fillRect(0, -h2 - h, sh, h); c.fillStyle = q.T.raz; c.fillRect(0, -h2 - h, h, h); c.textBaseline = 'middle'; c.fillStyle = BEL; c.textAlign = 'center'; c.font = `600 ${22 * k}px Onest,Arial`; c.fillText(b.n, h / 2, -h2 - h / 2 + 1.5); c.textAlign = 'left'; c.fillStyle = NOCH; c.fillText(b.t, h + 11 * k, -h2 - h / 2 + 1.5); c.restore(); c.globalAlpha = 1;
    }

    function liniya(q, X, Y0, Y1, v, col, nom, fon, tx) {
      if (v < .01) return; const c = q.c, r = kegl(q), a = r * 1.3, y = Y0 + (Y1 - Y0) * pl(v); c.strokeStyle = col; c.lineWidth = Math.max(2, 3.4 * q.m); c.beginPath(); c.moveTo(X, Y0); c.lineTo(X, y); c.stroke(); Y1 -= a / 2;
      if (v > .97) { c.fillStyle = BEL; const sh = 46 * q.m + 14, n = 7 * q.m + 1.5; for (let e = ((q.t * 34) % sh); e < Y0 - Y1; e += sh) c.fillRect(X - n / 2, Y0 - e - n / 2, n, n); }
      const k = q.lim((v - .8) * 5, 0, 1); if (k > 0) { c.globalAlpha = k; c.fillStyle = fon; c.fillRect(X - a / 2, Y1 - a / 2, a, a); c.fillStyle = tx; c.font = `600 ${r * .8}px Onest,Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nom, X, Y1 + 1); c.textAlign = 'left'; c.globalAlpha = 1; }
    }

    function okno(q, x0, x1, y0, h, al, im) {
      if (al < .01) return; const c = q.c, r = kegl(q), pa = r * 1.1, yb = y0 + h * .42, hb = r * 2, sh = x1 - x0 - pa * 2; c.globalAlpha = Math.min(1, al * 1.4); y0 -= 24 * (1 - pl(al)); c.fillStyle = BEL; c.fillRect(x0, y0, x1 - x0, h);
      c.textBaseline = 'middle'; c.fillStyle = '#5F5A6E'; c.font = `500 ${Math.max(12, r * .82)}px Onest,Arial`; c.fillText('Ответ нейросети', x0 + pa, y0 + h * .25);
      const t = im > .5 ? nazv() : 'вас не назвали'; let f = r * (im > .5 ? 1.4 : 1.15); c.font = `600 ${f}px Onest,Arial`; let g = c.measureText(t).width; const mx = g > sh * .8 ? .94 : .56; if (g > sh * mx) { f *= sh * mx / g; g = sh * mx; c.font = `600 ${f}px Onest,Arial`; }
      const wi = Math.min(sh, Math.max(g + r * 1.1, sh * .36)), os = Math.max(0, sh - wi - r), b1 = os * .55, b2 = os * .45; c.fillStyle = '#C9C4D6'; c.fillRect(x0 + pa, yb + hb * .22, b1, hb * .56); c.fillStyle = '#D8D3E2'; c.fillRect(x0 + pa + b1 + r * .5, yb + hb * .22, b2, hb * .56);
      const X = x0 + pa + sh - wi; c.fillStyle = im > .5 ? q.P.c[1] : ROZ; c.fillRect(X, yb, wi, hb); c.fillStyle = im > .5 ? q.P.t : NOCH; c.fillText(t, X + (wi - g) / 2, yb + hb / 2 + 1); c.globalAlpha = 1;
    }

    function chel(q, x, y, f, al) { const c = q.c, m = q.m, [X, Y] = q.pr(x, y, 0), k = Math.abs(Math.sin(f)) * 1.1; c.globalAlpha = al; c.strokeStyle = ROZ; c.lineWidth = 2.4 * m; c.beginPath(); c.ellipse(X, Y, 15 * m, 8.7 * m, 0, 0, 7); c.stroke(); c.lineCap = 'round'; c.lineWidth = 7.6 * m; c.beginPath(); c.moveTo(X, Y - (3 + k) * m); c.lineTo(X, Y - (11 + k) * m); c.stroke(); c.fillStyle = BEL; c.beginPath(); c.arc(X, Y - (19.5 + k) * m, 4.1 * m, 0, 7); c.fill(); c.lineCap = 'butt'; c.globalAlpha = 1; }
    const dl = L => L.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - L[i][0], p[1] - L[i][1]), 0);
    const doroga = (L, k) => { let s = k * dl(L); for (let i = 1; i < L.length; i++) { const e = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s <= e) return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * s / e, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * s / e]; s -= e; } return L[L.length - 1]; };

    w.KV.dop = {
      zem(q) {
        const v = och(q, q.s.put, 4.3, 1); if (v < .01) return; const c = q.c, L = dor(q).map(p => q.pr(p[0], p[1])), vs = dl(L);
        c.strokeStyle = q.T.put; c.lineWidth = 8 * q.m; c.lineJoin = 'miter'; c.setLineDash([vs * v, vs * 2]); c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]);
      },
      verh(q) {
        const s = q.s; if (!(s.vo > .004 || s.ot > .004 || s.ist > .004)) return; const g = geroy(q), r = kegl(q), sm = shir(q), c = q.c, ld = podyom(q);
        const ist = och(q, s.ist, 1.9, .9), kart = och(q, s.kart, 2.4, .8), ot = och(q, s.ot, 1.7, .7), lin = och(q, s.lin, 2.7, 1), svo = och(q, s.svo, 3, 1), im = och(q, s.im, 3.9, .3), vo = och(q, s.vo, 1.1, .5);
        /* окно ответа держится над источниками, поэтому линии прямые */
        const h = r * (sm ? 4.5 : 4.3), y0 = Math.max(sm ? 14 : 8, q.pr(-4, -155, 231)[1] - h - 110 * q.m - 2 * r), viv = (b, i, ris) => vyveska(q, b, q.lim(ist * 1.6 - i * .3, 0, 1), kart, ld[i], y0 + h + r * 2.2, ris), P = ist > .01 ? IST.map((b, i) => viv(b, i)) : null, X = q.pr(88, 88, q.vh), pr0 = q.pr(-147, 88)[0], pr1 = q.pr(323, -110)[0];
        const x0 = Math.max(sm ? q.W * .515 : 8, pr0 - 70 * q.m), x1 = Math.min(q.W - (sm ? 40 : 8), pr1 + 60 * q.m), y1 = y0 + h;
        okno(q, x0, x1, y0, h, ot, im);
        if (P) { const e = P[1][0] - P[2][0] + r * 2.6; if (e > 0) { P[1][0] -= e; P[1][1] -= e * .577; } }   /* между линиями 3 и 4 всегда просвет, верх вывески идёт под уклоном */
        if (P && lin > .01) P.forEach((p, i) => liniya(q, q.lim(p[0], x0 + r, x1 - r), p[1] - 2, y1 + r * 1.3, q.lim(lin * 1.4 - i * .2, 0, 1), '#A99BFF', IST[i].n, NOCH, BEL));
        if (P) IST.forEach((b, i) => viv(b, i, 1));   /* вывески поверх линий: слово остаётся целым */
        const B = birD(q); if (P && q.s.r > .34) q.birka(X[0], X[1] - 4, B.tx, '#D7FF5A', '#050407', q.s.r * 5 - 1.7, 9);   /* и имя вашего дома линия не перечёркивает */
        if (svo > .01) { const Y = X[1] - B.h - 13, yb = (Y + y1 + r * 1.3) / 2 + r * .9; liniya(q, X[0], Y, y1 + r * 1.3, svo, '#A99BFF', 2, q.P.c[1], q.P.t); if (Y - y1 - r * 1.3 > r * 2.2) q.birka(X[0], yb, 'ваш сайт', BEL, NOCH, svo); }
        if (vo > .01) VOPR.forEach((b, i) => {
          if (i && g || i === 2 && !sm) return; let x = b[1], y = b[2], f = i * 2, al = vo, go = 0; if (!i) [x, y] = dor(q)[0]; else if (i === 2 && q.W < 1100) [x, y] = [205, 590];   /* на планшете ниже вывески «Шиномонтаж» */
          if (g && !tiho && s.put > .5) { const u = q.rost < 6 ? 0 : (q.rost - 6) % 9; if (u > 1 && u < 5) { go = 1; const k = (u - 1) / 4; [x, y] = doroga(dor(q), k); f = q.t * 8; al *= Math.min(1, (1 - k) * 12); } else if (u >= 5) al *= q.lim((u - 5.6) * 2, 0, 1); }
          if (al < .01) return; chel(q, x, y, f, Math.min(1, al)); if (!go) { const p = q.pr(x, y, 0); c.font = `600 ${r}px Onest,Arial`; q.birka(Math.max(p[0], (sm ? q.W * (q.W < 1100 ? .515 : .47) : 8) + (c.measureText(b[0]).width + r * 1.3) / 2), p[1] - 30 * q.m, b[0], ROZ, NOCH, al, 9); }
        });
      }
    };
    w.KV.obnov();
  })();

  var b = d.querySelector('[data-voprosy]'); if (!b) return;
  var polya = [].slice.call(b.querySelectorAll('[data-p]')), slova = [].slice.call(b.querySelectorAll('[data-s]')), v = [].slice.call(b.querySelectorAll('[data-v]'));
  var kn = d.querySelector('[data-prislat]'), baza = kn && kn.href.split('?')[0], z = {}, svoy = '';
  slova.forEach(function (s) { s.pusto = s.textContent; });
  b.querySelector('.polya').hidden = false; b.querySelector('.polya-p').hidden = false;
  function imya(t) { return /[«"]/.test(t) ? t : '«' + t + '»'; }
  function obnov() {
    polya.forEach(function (p) { z[p.getAttribute('data-p')] = p.value.trim().replace(/\s+/g, ' '); });
    slova.forEach(function (s) {
      var k = s.getAttribute('data-s'), t = z[k];
      if (t && (k === 'kompaniya' || k === 'sosed')) t = imya(t);
      if (t && k === 'problema') t = t[0].toUpperCase() + t.slice(1).replace(/[.,!?]+$/, '');
      s.textContent = t || s.pusto; s.className = t ? 'est' : '';
    });
    v.forEach(function (s) { s.textContent = z.gorod ? 'в городе' : 'в'; });
    svoy = Object.keys(z).some(function (k) { return z[k]; }) && baza + '?text=' + encodeURIComponent('Здравствуйте! Проверьте, пожалуйста, что нейросети говорят о нашей компании.\nНазвание: ' + z.kompaniya + '\nГород: ' + z.gorod + '\nГлавная услуга: ' + z.usluga + '\nСайт или карточка: ');
  }
  /* Свои слова уходят в сообщение только в момент нажатия (kvartal.js, KV.pismo) */
  if (w.KV && KV.pismo) KV.pismo.push(function (h, a) { return a === kn && svoy ? svoy : KV.vpishi(h, 'Название', z.kompaniya); });
  polya.forEach(function (p) { p.addEventListener('input', obnov); });
  d.addEventListener('kv', obnov);   /* название с первого экрана приходит и сюда */

  if (navigator.clipboard) [].forEach.call(b.querySelectorAll('.pyat > li'), function (li) {
    var k = d.createElement('button'); k.type = 'button'; k.textContent = 'Скопировать';
    k.addEventListener('click', function () {
      navigator.clipboard.writeText(li.querySelector('p').textContent.replace(/\u00a0/g, ' ')).then(function () { k.textContent = 'Скопировано'; setTimeout(function () { k.textContent = 'Скопировать'; }, 1600); }, function () {});
    });
    li.appendChild(k);
  });
})();

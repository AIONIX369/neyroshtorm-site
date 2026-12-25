/* Страница /proverka/: осмотр дома. Подходим к вашему дому и вешаем бирки там, где он теряет людей.
   Свои состояния: os первый экран (бирки по одной), b1-b5 бирки шагов, o1-o5 что происходит на шаге, ls лист с ответом.
   Перед домом свободное место, поэтому сцену собираем сами через kvartal(), а не через data-kv. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  if (!window.kvartal) return;
  const TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = () => innerWidth < 760;
  const N = '#0C0A12', B = '#F4F2FA', R = '#F3A6D8', FI = '#5B3DF5';
  const li = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), eo = t => 1 - Math.pow(1 - t, 4), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const dal = [{ i: 0, j: -1, b: [[0, 0, 176, 84, 150], [0, 84, 84, 92, 96]] }, { i: -1, j: -1, b: [[0, 0, 176, 176, 104], [96, 14, 64, 64, 40, 104]] }, { i: 1, j: -1, n: 'Кофейня', z: 'chashka', h: 70, pr: 1 }, { i: 2, j: -1, b: [[0, 0, 176, 176, 130]] }, { i: 3, j: -1, b: [[0, 0, 176, 90, 170], [0, 90, 176, 86, 90]] }, { i: 2, j: 0, park: 2 }, { i: 3, j: 0, b: [[0, 0, 176, 176, 96]] },
    { i: 1, j: 1, n: 'Цветы', z: 'cvetok', h: 40 }, { i: 2, j: 1, b: [[0, 0, 176, 176, 62]] }, { i: 3, j: 1, b: [[0, 0, 176, 176, 110]] }, { i: 1, j: 2, b: [[0, 0, 176, 176, 34]] }, { i: 2, j: 2, park: 2 }, { i: 3, j: 2, b: [[0, 0, 176, 176, 60]] }, { i: 0, j: -2, b: [[0, 0, 176, 176, 150]] }, { i: 1, j: -2, b: [[0, 0, 176, 176, 190]] }];
  const GER = [{ i: 0, j: 0, vy: 1 }, ...dal], SHA = [{ i: 0, j: 0, vy: 1 }, { i: -1, j: 0, n: 'Соседи', z: '', h: 100 }, ...dal];
  const mnog = (c, a, f) => { c.fillStyle = f; c.beginPath(); a.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
  const lin = (c, a, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); a.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };

  /* Бирка: отверстие, шнурок, скошенный край. Стоит лицом к читателю, слова целые */
  function bir(q, a, dx, dy, tx, k, al = 1) {
    if (k < .01) return; const c = q.c, e = eo(k), r = q.lim(18 * Math.sqrt(q.m / .85), 14, 21), h = r * 2, u = r * .95; c.save(); c.globalAlpha = Math.min(1, k * 3) * al; c.font = `600 ${r}px Onest,Arial`;
    const w = c.measureText(tx).width + r * 2.1, L = dx < 0; let x = a[0] + dx * e, y = a[1] + dy * e; x = L ? Math.max(w + 6, x) : Math.min(q.W - w - 6, x); y = q.lim(y, h / 2 + 6, q.H - h / 2 - 6); const s = L ? -1 : 1;
    const f = N; lin(c, [a, [x, y]], 2, f); c.fillStyle = f; c.beginPath(); c.arc(a[0], a[1], 4.5, 0, 7); c.fill();
    mnog(c, [[x - s * u * .75, y], [x + s * u * .25, y - h / 2], [x + s * w, y - h / 2], [x + s * w, y + h / 2], [x + s * u * .25, y + h / 2]], R); c.fillStyle = N; c.beginPath(); c.arc(x, y, r * .2, 0, 7); c.fill();
    c.textBaseline = 'middle'; c.fillText(tx, L ? x - w + r * .65 : x + r * .85, y + 1); c.restore();
  }
  /* Наш человек: может стоять на высоте z, в руке лист */
  function chelovek(q, x, y, z, f, list) {
    const c = q.c, m = q.m, a = q.pr(x, y, z + 3), b = q.pr(x, y, z + 10), g = q.pr(x, y, z + 18); c.strokeStyle = c.fillStyle = f; c.lineCap = 'round'; c.lineWidth = 7 * m; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.lineCap = 'butt'; c.beginPath(); c.arc(g[0], g[1], 3.7 * m, 0, 7); c.fill();
    if (list) { c.fillStyle = '#FFFFFF'; c.fillRect(b[0] + 2.4 * m, b[1] - 3.5 * m, 7.5 * m, 10 * m); c.fillStyle = f; [0, 1, 2].forEach(i => c.fillRect(b[0] + 3.8 * m, b[1] + (-1.4 + i * 2.6) * m, 4.6 * m, 1.1 * m)); }
  }
  function lestnica(q, x, z, k) { const c = q.c, m = q.m, n = 9, p = (d, t) => q.pr(x + d, 218 - 38 * t, z * t); c.globalAlpha = k; for (let i = 1; i < n; i++) lin(c, [p(0, i / n), p(20, i / n)], 2.6 * m, N); lin(c, [p(0, 0), p(0, 1)], 3.4 * m, N); lin(c, [p(20, 0), p(20, 1)], 3.4 * m, N); c.globalAlpha = 1; }
  /* Лупа над дверью: внутри та же дверь крупнее */
  function lupa(q, k) {
    const c = q.c, m = q.m, r = 34 * m * eo(k), o = q.pr(176, 44, 20); if (r < 2) return; const e = [o[0] + r * .72, o[1] + r * .72], h = q.pr(236, 74, 14);
    lin(c, [e, h], 7 * m, N); c.save(); c.beginPath(); c.arc(o[0], o[1], r, 0, 7); c.fillStyle = q.mix(q.T.v0[2], '#FFFFFF', .28); c.fill(); c.clip(); c.transform(.866 * m, -.5 * m, 0, m, o[0], o[1]); c.fillStyle = N; c.fillRect(-19, -24, 38, 70); zapret(c, -26, -4, 52, 1.25); c.restore();
    c.strokeStyle = N; c.lineWidth = 5 * m; c.beginPath(); c.arc(o[0], o[1], r, 0, 7); c.stroke();
  }
  const zapret = (c, x, y, w, k) => { c.fillStyle = B; c.fillRect(x, y - 3 * k, w, 6.4 * k); c.fillRect(x, y + 11 * k, w, 6.4 * k); };

  /* на малых вывесках и щите от длинного названия остаётся первое слово, на стене оно полное */
  const korotko = q => { const a = KV.im.trim(), s = a.split(/\s+/), w = s.length > 1 && /^(ооо|оао|зао|пао|ао|ип)$/i.test(s[0]) ? s[1] : s[0]; const ch = w.replace(/^[«"„]+|[»"“.,;:]+$/g, '') || w; return a.length > 14 ? [ch.length > 11 ? ch.slice(0, 5).replace(/[аеёиоуыэюяйьъ]+$/i, '') + '.' : ch] : q.strok(); };
  /* 1. Вывеска, сайт и соцсети спорят друг с другом: три разных вида одного названия */
  function raznoboy(q, k) {
    const c = q.c, st = korotko(q), v = q.vh - 98, h = 34 * eo(k); c.globalAlpha = Math.min(1, k * 2);
    const tab = (g, x, w, fon, tf, f, t) => { c.save(); g ? q.naR(178, 176 - x, v) : q.naL(x, 178, v); c.fillStyle = fon; c.fillRect(0, 0, w, h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); let r = t.length > 1 ? 15 : 24; c.font = f.replace('#', r); const e = Math.max(...t.map(a => c.measureText(a).width)); if (e > w - 12) r *= (w - 12) / e; c.font = f.replace('#', r); c.fillStyle = tf; c.textAlign = 'center'; c.textBaseline = 'middle'; t.forEach((a, i) => c.fillText(a, w / 2, 18 + (i - (t.length - 1) / 2) * r * 1.05)); c.textAlign = 'left'; c.restore(); };
    tab(0, 8, 76, R, '#7A1040', 'italic 700 #px Georgia,serif', st); tab(0, 92, 76, '#FFD03B', N, '700 #px Courier New,monospace', st.map(a => a.toUpperCase())); tab(1, 60, 92, '#147D5A', '#FFFFFF', '400 #px Arial,sans-serif', st.map(a => a.toLowerCase())); c.globalAlpha = 1;
  }
  /* 2. Три щита в ряд, ваш посередине такой же, как соседние. Люди проходят мимо */
  function shchity(q, k) {
    const c = q.c, h = 46, w = 66; c.globalAlpha = Math.min(1, k * 2); [0, 1, 2].forEach(i => { const x = (mob() ? 4 : -34) + i * 76, z = (h + 16) * eo(li(k, i * .1, .7 + i * .1)); c.save(); q.naL(x, mob() ? 250 : 322, z); c.fillStyle = q.T.dom[2]; c.fillRect(8, h - 1, 4, 17); c.fillRect(w - 12, h - 1, 4, 17); c.fillStyle = i === 1 ? '#E2DBFF' : '#D5CCFA'; c.fillRect(0, 0, w, h); c.fillStyle = '#4C31CC'; const t = i === 1 ? korotko(q).join(' ') : ['Акция', '', 'Скидки'][i]; let r = 15; c.font = `600 ${r}px Onest,Arial`; r = Math.min(r, r * (w - 10) / c.measureText(t).width); c.font = `600 ${r}px Onest,Arial`; c.textBaseline = 'middle'; c.fillText(t, 5, 12); c.fillStyle = '#9787EA'; c.fillRect(5, 21, 20, 20); c.fillStyle = '#B5A7F6'; [22, 29, 36].forEach((y, n) => c.fillRect(30, y, 30 - n * 6, 3.4)); c.restore(); });
    for (let i = 0; i < 7; i++) { const f = ((TIHO ? 0 : q.t) * .045 + i * .1429) % 1; q.chel(-150 + f * 420, (mob() ? 292 : 348) + i % 3 * 12, q.t * 7 + i, [B, N, R][i % 3], k * Math.min(1, f * 8, (1 - f) * 8)); } c.globalAlpha = 1;
  }
  /* 3. Маршрут идёт мимо вашей двери к соседям */
  const PUT = [[206, 640], [206, 206], [-144, 206], [-144, 178]], DL = [434, 350, 28];
  const napl = d => { for (let i = 0; i < 3; i++) { if (d <= DL[i]) { const k = d / DL[i]; return [PUT[i][0] + (PUT[i + 1][0] - PUT[i][0]) * k, PUT[i][1] + (PUT[i + 1][1] - PUT[i][1]) * k]; } d -= DL[i]; } return PUT[3]; };
  function marshrut(q, k) { const c = q.c, L = PUT.map(a => q.pr(a[0], a[1])), dd = L.slice(1).reduce((s, a, i) => s + Math.hypot(a[0] - L[i][0], a[1] - L[i][1]), 0); c.setLineDash([dd * k, dd * 2]); lin(c, L, 8 * q.m, q.T.put); c.setLineDash([]); }
  function mimo(q, k) { for (let i = 0; i < 12; i++) { const d = ((TIHO ? 0 : q.t) * 34 + i * 67.7) % 812, a = napl(d); q.chel(a[0] + (i % 3 - 1) * 5, a[1] + (i % 2) * 7, q.t * 8 + i, i % 3 ? B : N, k * Math.min(1, (812 - d) / 16, d / 60)); } }
  /* 4. Монеты выкатываются из двери и уходят в люк */
  function lyuk(q, k) { const p = q.pr, a = 24 * eo(k); q.poly(q.c, [p(206 - a, 136 - a), p(206 + a, 136 - a), p(206 + a, 136 + a), p(206 - a, 136 + a)], q.T.raz); q.poly(q.c, [p(206 - a * .8, 136 - a * .8), p(206 + a * .8, 136 - a * .8), p(206 + a * .8, 136 + a * .8), p(206 - a * .8, 136 + a * .8)], N); }
  function monety(q, k) {
    const c = q.c, m = q.m; for (let i = 0; i < 7; i++) { const f = ((TIHO ? .3 : q.t * .16) + i / 7) % 1, a = f < .24 ? [180 + 26 * f / .24, 44] : [206, 44 + 92 * li(f, .24, .9)], v = li(f, .9, 1), o = q.pr(a[0], a[1], 3 - v * 14), r = 11 * m * (1 - v * .55); c.globalAlpha = k * Math.min(1, f * 14) * (1 - v);
      c.fillStyle = '#C67BAC'; c.beginPath(); c.ellipse(o[0], o[1] + 3 * m, r, r * .58, 0, 0, 7); c.fill(); c.fillStyle = R; c.beginPath(); c.ellipse(o[0], o[1], r, r * .58, 0, 0, 7); c.fill(); c.save(); c.translate(o[0], o[1]); c.scale(1, .6); c.font = `600 ${r * 1.3}px Onest,Arial`; c.fillStyle = N; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₽', 0, 1); c.restore(); } c.globalAlpha = 1;
  }
  /* 5. До двери доходят, внутрь не попадают */
  function dver(q, k) {
    const c = q.c; c.save(); q.naR(177, 65, 32); c.globalAlpha = Math.min(1, k * 2); zapret(c, 0, 8, 42 * eo(k), 1); c.restore();
    for (let i = 0; i < 6; i++) { const f = ((TIHO ? .12 : q.t * .11) + i / 6) % 1, d = f < .42 ? 1 - io(f / .42) : f < .55 ? 0 : io((f - .55) / .45), u = f < .55 ? 0 : 1; q.chel(194 + d * 120, 36 + (i % 3) * 9 + d * (u ? 70 : -20), d > .001 && d < .999 ? q.t * 8 + i : 0, [B, N, R][i % 3], k * Math.min(1, (1 - d) * 5 + .02)); }
  }
  /* Лист с ответом */
  function list(q, k) {
    const c = q.c, M = mob(), w = M ? Math.min(210, q.W * .56) : Math.min(q.W * .235, 400), h = w * 1.2, e = eo(k), g = q.pr(40, 206), x = M ? q.W - w - 14 : q.W * .72 - w * .1, y = (q.H - h) / 2 - (M ? 0 : 30) + (1 - e) * 60, u = w / 100; if (k < .01) return;
    c.save(); c.globalAlpha = Math.min(1, k * 2.4); c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(u, u); c.textBaseline = 'middle';
    c.fillStyle = N; c.font = '600 9.4px Onest,Arial'; c.fillText('Видимость', 8, 14); c.fillStyle = '#C9C4D6'; c.fillRect(8, 23, 46, 2.6);
    c.fillStyle = FI; c.fillRect(0, 33, 100, 31); c.fillStyle = '#FFFFFF'; c.font = '600 14px Onest,Arial'; c.fillText('1', 8, 49.5); c.font = '600 7.4px Onest,Arial'; c.fillText('Исправить первым', 22, 44.5); c.fillStyle = '#BDB2FF'; c.fillRect(22, 52, 58, 2.6);
    [2, 3].forEach((n, i) => { const v = 72 + i * 23; c.fillStyle = N; c.font = '600 14px Onest,Arial'; c.fillText(String(n), 8, v + 7.5); c.fillStyle = '#A7A0B7'; c.fillRect(22, v + 1, 62, 2.6); c.fillStyle = '#DAD5E6'; c.fillRect(22, v + 8, 44, 2.6); c.fillRect(8, v + 18, 84, .7); }); c.restore();
      }

  window.KV.dop = {
    zem(q) { const s = q.s; if (s.o3 > .01) marshrut(q, s.o3); if (s.o4 > .01) lyuk(q, s.o4); },
    dom(q) {
      const s = q.s; if (s.o1 > .01) raznoboy(q, s.o1);
      if (s.os > .01) { if (!q.t0 && s.os > .02) q.t0 = q.t || .001; const t = TIHO ? 99 : q.t - q.t0; q.ch = t; const V = 70; lestnica(q, 76, V, Math.min(1, t * 2)); const z = io(li(t, .3, 1.9)) * .72; chelovek(q, 86, 219 - 38 * z, V * z, FI); chelovek(q, 20 + 0 * t, 222, 0, FI, 1); const d = 1 - io(li(t, 2.6, 4)); chelovek(q, 236, 76 + 130 * d, 0, FI); }
      if (s.o5 > .01) dver(q, s.o5); if (s.o4 > .01) monety(q, s.o4); if (s.o3 > .01) { q.c.globalAlpha = Math.min(1, s.o3 * 2); q.poly(q.c, [[-160, 32], [-128, 32], [-128, 0], [-160, 0]].map(a => q.pr(a[0], 176, a[1])), N); q.c.globalAlpha = 1; mimo(q, s.o3); }
      const b2 = mob() ? Math.min(s.b2 || 0, s.o2 || 0) : s.b2; if (b2 > .01) shchity(q, b2);
      if (s.o0 > .01) { const d = 1 - s.o0; q.c.globalAlpha = Math.min(1, s.o0 * 2); chelovek(q, 40 - d * 90, 236, 0, N, 1); chelovek(q, 66 - d * 90, 246, 0, N); q.c.globalAlpha = 1; }
    },
    verh(q) {
      const s = q.s, p = q.pr, M = q.W < 1100; if (s.os === undefined && s.b1 === undefined) return; const v = q.vh;
      if (s.os > .01) {
        const t = q.ch || 0; lupa(q, li(t, 3.8, 4.6));
        /* на планшете бирка висит на левой стене: у крыши она легла бы на заголовок */
        if (M) { mob() ? bir(q, p(4, 176, v), -4, -44, 'не узнать', li(t, 1.9, 2.5)) : bir(q, p(6, 176, 70), -26, 2, 'не узнать', li(t, 1.9, 2.5)); bir(q, p(110, 20, v), 14, -34, 'не заметить', li(t, 2.7, 3.3)); bir(q, p(110, 206), -14, 46, 'не найти', li(t, 3.3, 3.9)); bir(q, p(190, 60), 6, 74, 'не войти', li(t, 4.5, 5.1)); }
        else { bir(q, p(6, 176, 70), -40, 24, 'не узнать', li(t, 1.9, 2.5)); bir(q, p(100, 20, v), 34, -52, 'не заметить', li(t, 2.7, 3.3)); bir(q, p(110, 206), -40, 62, 'не найти', li(t, 3.3, 3.9)); bir(q, p(176, 24, 44), 62, -54, 'не войти', li(t, 4.5, 5.1)); }
      }
      if (s.b1 === undefined) return;
      /* на узком экране видна одна бирка, та, о которой читают: пять рядом закрыли бы дом */
      const u = n => M ? Math.min(s['b' + n], s['o' + n]) * (1 - (s.ls || 0)) : s['b' + n];
      bir(q, p(6, 176, v - 10), M ? 0 : -44, M ? -44 : -62, 'не узнать', u(1)); bir(q, mob() ? p(106, 268, 4) : p(76, 322, 4), mob() ? -12 : M ? 12 : 30, M ? 40 : 62, 'не заметить', u(2)); bir(q, p(150, 206), M ? 14 : 26, M ? 40 : 58, 'не найти', u(3)); bir(q, p(214, 144), mob() ? -16 : M ? 16 : 60, M ? 40 : 66, 'деньги мимо', u(4)); M ? bir(q, p(190, 44), mob() ? -10 : 10, 60, 'не войти', u(5)) : bir(q, p(176, 24, 44), 62, -44, 'не войти', u(5));
      if (s.ls > .01) list(q, s.ls);
    }
  };

  function scena(cv, doma, tema, gm, x, niz) {
    return window.kvartal(cv, { tema, bezbirki: 1, doma, lyudi: mob() ? 14 : 30, pole: cv.closest('section'), vid: (a, b, w) => mob() ? 1 : (a - w * (gm ? .5 : .46)) / 90,
      kadr: (w, h) => mob() ? (gm ? [Math.min(w / 430, h / 440), w * .5, h * .62] : [Math.min(w / 520, h / 440), w * .7, h * .56]) : [Math.min(w / 1440, (h - niz) / 700) * (gm ? 1.42 : 1.2), w * (w > 1600 ? .735 : x), (h - niz) * (gm ? .64 : .56)] });
  }
  /* Запрос, вписанный на странице продвижения, доезжает до сообщения в момент нажатия */
  KV.pismo.push(h => { let z = ''; try { z = sessionStorage.getItem('kv-zapros') || ''; } catch (e) { } return ['Услуга, по которой нас должны находить', 'Два-три запроса, по которым нас должны находить'].reduce((a, p) => KV.vpishi(a, p, z), h); });
  const g = document.querySelector('[data-osmotr="geroy"]'), sh = document.querySelector('[data-osmotr="shagi"]');
  if (g) { const k = scena(g, GER, 'den', 1, .735, 150), s = JSON.parse(g.dataset.sost); k.sost({ r: s.r, t: s.t }); if (TIHO) k.sost(s, 1); else setTimeout(() => k.sost(s), 900); }
  if (sh) {
    const k = scena(sh, SHA, 'noch', 0, .74, 0), a = [...sh.closest('section').querySelectorAll('[data-shag]')];
    KV.shagi(a, q => k.sost(JSON.parse(q.dataset.shag)));
  }
});

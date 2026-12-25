/* Только /uslugi/prodvizhenie-sayta/: дороги от запроса к дому, указатели на перекрёстках и окна «60 запросов».
   Состояния сцены (data-sost, data-shag), от 0 до 1: zap запросы у начала дорог, uk указатели, dor длина дорог, por дорога доведена до двери,
   lyu люди идут по дорогам, zay заявки у двери, met метка карты, vop ответ нейросети, uk4 четвёртая страница и её дорога */
(function () {
  'use strict';
  const d = document, tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Окна загораются, когда дом входит в экран */
  const e = d.querySelector('[data-polosa]');
  if (e && !tiho) {
    e.classList.add('zhdet');
    const io = new IntersectionObserver(q => { if (q[0].isIntersecting) { e.classList.remove('zhdet'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(e.querySelector('.p60-r'));
  }

  if (!window.KV) return;
  const pole = d.querySelector('[data-zapros]'), PRIMER = ['ремонт обуви рядом', 'замена молнии', 'ремонт сумок', 'пошив ремня'], STR = ['Ремонт обуви', 'Замена молнии', 'Ремонт сумок', 'Пошив ремня'], SVOI = ['', 'вторая услуга', 'третья услуга', 'ещё услуга'];
  const vpis = () => pole ? pole.value.trim().replace(/\s+/g, ' ') : '';
  const zapros = i => vpis() ? (i ? SVOI[i] : vpis()) : PRIMER[i];
  const stranica = i => { const v = vpis(); if (!v) return STR[i]; const t = i ? SVOI[i] : v; return t[0].toUpperCase() + t.slice(1); };

  /* Свой запрос уходит и в готовое сообщение, в момент нажатия */
  KV.pismo.push(h => KV.vpishi(h, 'Главные услуги', vpis()));
  if (pole) {
    /* запрос, как и название, помнит вкладка браузера: он нужен в сообщении на странице проверки */
    const pamyat = v => { try { if (v === undefined) return sessionStorage.getItem('kv-zapros') || ''; v ? sessionStorage.setItem('kv-zapros', v) : sessionStorage.removeItem('kv-zapros'); } catch (e) { } return ''; };
    if (!pole.value) pole.value = pamyat().slice(0, 30);
    pole.addEventListener('input', () => { pamyat(vpis()); KV.obnov(); });
    pole.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pole.blur(); } });   /* клавиатура уходит, виден указатель */
  }
  /* На планшете квартал сдвинут вправо: иначе строка поиска закрывает первый указатель */
  const pervyy = d.querySelector('canvas[data-kv="geroy"]'), sdvig = () => { if (innerWidth >= 760 && innerWidth <= 1100) pervyy.dataset.kadr = '1 .75 .62'; else delete pervyy.dataset.kadr; };
  if (pervyy) { sdvig(); addEventListener('resize', sdvig); }

  /* Дороги в координатах квартала. Ваш дом стоит от 0 до 176, улицы вокруг него шириной 59. На телефоне первая дорога идёт слева, вторая спереди */
  const DOR = [[[-45, 428], [-45, 190], [44, 190], [44, 178]], [[-272, 190], [-45, 190], [44, 190], [44, 178]], [[820, -45], [190, -45], [190, 44], [178, 44]], [[820, 190], [425, 190], [425, -45], [190, -45], [190, 44], [178, 44]]];
  /* указатель: x, y, стена, куда смотрит стрелка, высота, столб у острия */
  const UK = [[-45, 412, 'R', 1, 84, 0], [-96, 190, 'L', 1, 108, 1], [330, -45, 'L', -1, 88, 0], [425, 22, 'R', 1, 114, 1]];
  const dlina = L => L.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - L[i][0], q[1] - L[i][1]), 0);
  const tochka = (L, s) => { for (let i = 1; i < L.length; i++) { const e = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s <= e) { const k = s / (e || 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k]; } s -= e; } return L[L.length - 1]; };
  const shir = q => q.W >= 620;

  /* Первая дорога главного экрана начинается у строки поиска: её место на холсте узнаём из разметки */
  function otStroki(q) {
    const m = q.m, o = q.pr(0, 0), a = pole.getBoundingClientRect(), b = q.c.canvas.getBoundingClientRect();
    if (shir(q)) {
      const X0 = a.right - b.left, Y0 = a.top + a.height / 2 - b.top, y = (Y0 - o[1]) / (.5 * m) + 45, X = o[0] + (-45 - y) * .866 * m, hv = DOR[0].slice(1).map(p => q.pr(p[0], p[1]));
      return y > 200 ? (X >= X0 ? [[X0 - 4, Y0], [X, Y0], ...hv] : [[Math.max(X, X0 - 40), Y0], ...hv]) : hv;
    }
    const X = 30, x = (X - o[0]) / (.866 * m) + 190, Y = o[1] + (x + 190) * .5 * m;
    return [[X, -4], [X, Y], q.pr(44, 190), q.pr(44, 178)];
  }
  const kesh = new WeakMap();
  function marshruty(q) {
    const cv = q.c.canvas, k = kesh.get(cv), n = q.W + 'x' + q.H; if (!tiho && k && k.n === n && k.t > q.t - .5) return k.L;
    const g = cv.dataset.kv === 'geroy', L = DOR.map((p, i) => g && !i && pole ? otStroki(q) : p.map(r => q.pr(r[0], r[1])));
    if (g && !shir(q)) L[1] = DOR[0].map(r => q.pr(r[0], r[1]));
    kesh.set(cv, { n, t: q.t, L }); return L;
  }
  /* на телефоне указатели прижаты к краям холста: слово видно целиком, дом открыт. k увеличивает доску, когда квартал мелкий */
  const mas = q => Math.max(1, 13.4 / (22 * q.m)), doska = (q, tx, k) => {
    /* длинный запрос встаёт в две строки, очень длинный - мельче: до дома доска не достаёт */
    const c = q.c, max = shir(q) ? 212 : (q.pr(0, 176)[0] - 12) / (.866 * q.m) - 22 * k, sl = tx.split(' '), g = (L, f) => { c.font = `600 ${f}px Onest,Arial`; return Math.max(...L.map(a => c.measureText(a).width)); };
    let L = [tx], f = 22 * k, w = g(L, f) + 26 * k; if (w > max && sl.length > 1) { let b = 1e9; for (let i = 1; i < sl.length; i++) { const P = [sl.slice(0, i).join(' '), sl.slice(i).join(' ')], e = g(P, f); if (e < b) { b = e; L = P; } } w = b + 26 * k; }
    if (w > max) { f *= (max - 26 * k) / (w - 26 * k); w = max; } return { L, f, w, h: L.length > 1 ? 58 * k : 40 * k };
  };
  function ukaz(q, i) {
    if (shir(q)) return i === 3 ? [425, 22, 'R', 1, 114 / mas(q), 1] : UK[i]; const g = q.c.canvas.dataset.kv === 'geroy', k = mas(q), w = doska(q, stranica(i), k).w, o = q.pr(0, 0)[0], X = v => (v - o) / (.866 * q.m);
    const lv = (v, z) => [v ? X(8) + 190 + w : -45, v ? 190 : -45 - X(8) - 14 * k, v ? 'L' : 'R', 1, z, v];
    const pr3 = X(q.W - 8) - 45 - 14 * k;
    /* четвёртый указатель ставим ближе к дому, если иначе он закроет третий: 337 и 221 - из формул проекции, 14 - просвет */
    if (i === 3) { const n3 = (pr3 - 221) / 2 - 112 * k + doska(q, stranica(2), k).h; return [425, 425 - Math.min(X(q.W - 22), 337 - 92 * k - n3 + X(q.W - 8) / 2 - 14), 'R', 1, 80, 1]; }
    return i === 0 ? lv(g ? 1 : 0, g ? 128 : 70) : i === 1 ? lv(g ? 0 : 1, g ? 70 : 128) : [pr3, -45, 'L', -1, 112, 0];
  }

  /* Появление по очереди: на главном экране считаем от начала показа, на шагах хватает сглаживания движка */
  const och = (q, v, s, dl) => q.c.canvas.dataset.kv === 'geroy' ? v * q.lim((q.rost - s) / dl, 0, 1) : v;
  const dorogi = q => [och(q, q.s.dor || 0, 2.1, 1.5), och(q, q.s.dor || 0, 3.3, 1.2), och(q, q.s.dor || 0, 3.9, 1.2), q.s.uk4 || 0];
  const stoyat = q => [och(q, q.s.uk || 0, 2.5, .7), och(q, q.s.uk || 0, 3.6, .7), och(q, q.s.uk || 0, 4.2, .7), q.s.uk4 || 0];
  const pl = v => 1 - Math.pow(1 - v, 3);
  const cveta = q => q.T.fon === '#E0DBEA' ? { pl: q.P.c[1], tx: q.P.t, st: '#0C0A12', put: q.T.put } : { pl: '#F4F2FA', tx: '#0C0A12', st: '#0C0A12', put: q.T.put };

  function put(q, L, k, por, col) {
    if (k < .005) return; const c = q.c, dl = dlina(L), do_ = dl - 104 * q.m, kon = do_ * pl(k) + (dl - do_) * por; c.lineWidth = 9 * q.m; c.strokeStyle = col; c.lineJoin = 'miter'; c.beginPath();
    L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    /* пока на сайте нет порядка, дорога прерывистая и до двери не доходит */
    if (por > .98) { c.setLineDash([kon, dl * 2]); c.stroke(); } else { const sh = 20 * q.m, zz = 14 * q.m * (1 - por), D = []; let s = 0; while (s < kon) { const e = Math.min(sh, kon - s); D.push(e, zz); s += sh + zz; } D.push(0, dl * 2); c.setLineDash(D); c.stroke(); }
    c.setLineDash([]);
  }

  function shest(q, u, tx, al) {
    if (al < .01) return; const c = q.c, C = cveta(q), k = mas(q), v = pl(al), [x, y, st, nap, vz, ostr] = u, z = vz * k * v, { L, f, w, h } = doska(q, tx, k);
    const a = q.pr(x, y, 0), b = q.pr(x, y, z + 7 * k); c.globalAlpha = Math.min(1, al * 2); c.strokeStyle = C.st; c.lineWidth = 6 * k * q.m; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    c.save(); st === 'R' ? q.naR(x, y, z) : q.naL(x, y, z); const s = 18 * k, n = 14 * k; if (ostr) c.translate(-w + 6 * k, 0);
    c.fillStyle = C.pl; c.beginPath(); if (nap > 0) { c.moveTo(-n, 0); c.lineTo(w, 0); c.lineTo(w + s, h / 2); c.lineTo(w, h); c.lineTo(-n, h); } else { c.moveTo(n, 0); c.lineTo(-w, 0); c.lineTo(-w - s, h / 2); c.lineTo(-w, h); c.lineTo(n, h); } c.closePath(); c.fill();
    c.fillStyle = C.tx; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `600 ${f}px Onest,Arial`; L.forEach((a, i) => c.fillText(a, nap > 0 ? 8 * k : -w + 8 * k, h / 2 + 1.5 * k + (i - (L.length - 1) / 2) * f * 1.06)); c.restore(); c.globalAlpha = 1;
  }

  const kegl = q => q.lim(18 * Math.sqrt(q.m / .85), 13, 20);
  /* запрос: белая строка с лупой */
  const shirS = (q, tx) => { const r = kegl(q); q.c.font = `500 ${r}px Onest,Arial`; return q.c.measureText(tx).width + r * 3; };
  function stroka(q, X, Y, tx, al) {
    if (al < .01) return; const c = q.c, r = kegl(q), h = r * 2, w = shirS(q, tx); c.globalAlpha = Math.min(1, al); X = q.lim(X - w / 2, shir(q) ? q.W * .43 : 8, q.W - w - 8); Y -= h + 12 * pl(al);
    c.fillStyle = '#F4F2FA'; c.fillRect(X, Y, w, h); c.strokeStyle = '#0C0A12'; c.lineWidth = 2; c.strokeRect(X, Y, w, h); c.fillStyle = '#0C0A12'; c.textBaseline = 'middle'; c.fillText(tx, X + r * .7, Y + h / 2 + 1);
    const lx = X + w - r * 1.2, ly = Y + h / 2 - r * .12, lr = r * .36; c.lineWidth = r * .15; c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.moveTo(lx + lr * .7, ly + lr * .7); c.lineTo(lx + lr * 1.7, ly + lr * 1.7); c.stroke(); c.globalAlpha = 1;
  }

  /* люди идут по дорогам к двери. Кто дошёл, превращается в заявку */
  function lyudi(q, M, D) {
    const n = shir(q) ? 4 : 3, al0 = och(q, q.s.lyu || 0, 4.6, 1); if (al0 < .01) return; let zv = 0;
    M.forEach((L, i) => {
      if (i === 3 && (q.s.uk4 || 0) < .9) return; if (D[i] < .97) return; const dl = dlina(L), vr = dl / (34 * q.m);
      for (let j = 0; j < n; j++) { const f = ((q.t / vr + j / n + i * .13) % 1 + 1) % 1, s = f * dl, p = tochka(L, s), al = al0 * Math.min(1, s / (30 * q.m), (dl - s) / (12 * q.m)); if (p[0] < 0 || p[0] > q.W) continue; chel(q, p[0], p[1], q.t * 7 + j * 2, al); if (dl - s < 40 * q.m) zv = Math.max(zv, 1 - (dl - s) / (40 * q.m)); }
    });
    return zv;
  }
  function chel(q, X, Y, f, al) { const c = q.c, m = q.m, k = Math.abs(Math.sin(f)) * 1.1; c.globalAlpha = Math.max(0, al); c.strokeStyle = c.fillStyle = q.T.lyudi[0]; c.lineCap = 'round'; c.lineWidth = 7 * m; c.beginPath(); c.moveTo(X, Y - (3 + k) * m); c.lineTo(X, Y - (10.5 + k) * m); c.stroke(); c.fillStyle = q.T.lyudi[2]; c.beginPath(); c.arc(X, Y - (18.5 + k) * m, 3.8 * m, 0, 7); c.fill(); c.lineCap = 'butt'; c.globalAlpha = 1; }

  function metka(q, al) {
    if (al < .01) return; const c = q.c, m = q.m, v = pl(al), a = shir(q) ? q.pr(10, 218, 0) : q.pr(208, 8, 0), R = 34 * m, y = a[1] - 86 * m * v; c.globalAlpha = Math.min(1, al * 2); c.fillStyle = q.P.a; c.beginPath(); c.arc(a[0], y, R, Math.PI * .86, Math.PI * 2.14); c.lineTo(a[0], a[1]); c.closePath(); c.fill(); c.fillStyle = '#0C0A12'; c.beginPath(); c.arc(a[0], y, R * .38, 0, 7); c.fill(); c.globalAlpha = 1;
  }

  KV.dop = {
    zem(q) {
      if (!(q.s.dor > .004 || q.s.uk4 > .004)) return; const M = marshruty(q), D = dorogi(q), C = cveta(q), g = q.c.canvas.dataset.kv === 'geroy', por = g ? 0 : q.s.por || 0;
      M.forEach((L, i) => put(q, L, D[i], g ? q.lim((D[i] - .9) * 10, 0, 1) : i === 3 ? 1 : por, C.put));
    },
    verh(q) {
      const s = q.s; if (!(s.zap > .004 || s.uk > .004 || s.dor > .004)) return; const M = marshruty(q), D = dorogi(q), S = stoyat(q), T = cveta(q);
      const zv = lyudi(q, M, D) || 0;
      if (s.zay > .01) { /* над дверями, ближе к углу дома: ни указатели, ни имя не закрыты */ const r = kegl(q); q.c.font = `600 ${r}px Onest,Arial`; const dx = Math.max(76 * q.m, (q.c.measureText('заявка').width + r * 1.3) / 2 + 3), p = q.pr(176, 176, 0), y = p[1] - (92 + 16 * zv) * q.m; [-dx, dx].forEach(x => q.birka(p[0] + x, y, 'заявка', T.pl, T.tx, s.zay * (tiho ? 1 : zv * 2))); }
      for (const i of [2, 1, 0]) shest(q, ukaz(q, i), stranica(i), S[i]);
      if (s.uk4 > .004) shest(q, ukaz(q, 3), stranica(3), S[3]);
      /* длинный запрос и третья строка не помещаются рядом: третья встаёт выше */
      const vyshe = s.zap > .004 && !shir(q) && shirS(q, zapros(0)) + shirS(q, zapros(2)) + 24 > q.W ? kegl(q) * 2 + 5 : 0;
      if (s.zap > .004) [1, 2, 0].forEach(i => { const u = ukaz(q, i), p = q.pr(u[0], u[1], 0); q.c.strokeStyle = q.c.fillStyle = '#0C0A12'; q.c.globalAlpha = Math.min(1, s.zap); q.c.beginPath(); q.c.arc(p[0], p[1], 5, 0, 7); q.c.fill(); q.c.globalAlpha = 1; stroka(q, p[0] - (i !== 1 ? 0 : shir(q) ? q.W < 1100 ? 10 : 0 : 44), p[1] - (!shir(q) && i === 1 ? 56 : i === 2 ? vyshe : shir(q) ? 0 : 12), zapros(i), s.zap); });
      metka(q, s.met || 0);
      if (s.vop > .01) { /* вопрос стоит ниже вывесок и значков соседей */ const p = shir(q) ? q.pr(205, 545, 0) : q.pr(160, 440, 0); p[1] = Math.min(p[1], q.H - 5); chel(q, p[0], p[1], 0, s.vop); q.birka(p[0], p[1] - (shir(q) ? 34 : 21) * q.m, 'Кого посоветуешь?', '#F3A6D8', '#0C0A12', s.vop, 9); }
    }
  };

  /* Подсказка в строке печатается один раз, пока человек не начал писать сам */
  if (pole && !tiho) { const t = PRIMER[0]; let i = 0; pole.placeholder = ''; const sh = () => { pole.placeholder = t.slice(0, ++i); if (i < t.length) setTimeout(sh, 62); }; setTimeout(sh, 500); }
  KV.obnov();
})();

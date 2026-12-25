/* Только /uslugi/yandex-direkt/: площадь перед вашим домом и люди с запросами, расчёт допустимой цены заявки. Без скрипта всё видно и читается */
(function () {
  'use strict';
  const d = document, w = window, KV = w.KV, TIHO = w.matchMedia('(prefers-reduced-motion: reduce)').matches, mob = () => innerWidth < 760;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), BL = 176;

  /* ---------- Город: перед вашим домом площадь, поэтому людей видно целиком ---------- */
  const k1 = (i, j, ...h) => ({ i, j, b: h.length > 1 ? [[0, 0, 176, 84, h[0]], [0, 84, 84, 92, h[1]]] : [[0, 0, 176, 176, h[0]]] });
  /* слева на компьютере стоит текст, поэтому дома начинаются от вашего ряда */
  const DOMA = [{ i: 0, j: 0, vy: 1 }, { i: -1, j: 0, n: 'Шиномонтаж', z: 'shina', h: 44 }, { i: 0, j: -1, n: 'Кофейня', z: 'chashka', h: 44, pr: 1 }, { i: 2, j: -1, park: 2 }, { i: -1, j: 2, park: 2 }, { i: -1, j: 1, park: 1 }, { i: 1, j: -1, park: 1 },
    { i: -1, j: -1, b: [[0, 0, 176, 176, 104], [20, 20, 60, 60, 30, 104]] }, k1(-2, -1, 84), k1(-2, -2, 130), k1(-1, -2, 120, 80), k1(0, -2, 96), k1(1, -2, 120), k1(2, -2, 96), k1(3, -2, 140), k1(3, -1, 70), k1(4, -1, 110), k1(-2, 0, 90), k1(-2, 1, 70), k1(3, 0, 60), k1(3, 1, 84), k1(3, 2, 50), k1(4, 0, 120), k1(4, 1, 90), k1(4, 2, 70), { i: 3, j: 3, park: 1 }, { i: 1, j: 3, park: 1 }, k1(2, 3, 44), k1(0, 3, 40), k1(-1, 3, 60), k1(-2, 2, 60), k1(4, 3, 60)].filter(b => mob() || b.i - b.j > -2);

  /* Что у вас ищут: запрос посетителя и те же слова с хвостами, с которыми его вводят */
  let zapros = 'ремонт обуви';
  const pole = d.querySelector('[data-zapros]');
  if (pole && KV.pismo) KV.pismo.push(h => ['Услуга, которую рекламируем', 'Услуга', 'Запросы'].reduce((x, p) => KV.vpishi(x, p, pole.value.trim()), h));   /* услуга уходит в готовое сообщение при нажатии */
  /* услугу, как и название, помнит вкладка браузера: она нужна в сообщении на странице проверки */
  const vkladka = v => { try { if (v === undefined) return sessionStorage.getItem('kv-zapros') || ''; v ? sessionStorage.setItem('kv-zapros', v) : sessionStorage.removeItem('kv-zapros'); } catch (e) { } return ''; };
  if (pole) { if (!pole.value) pole.value = vkladka().slice(0, pole.maxLength > 0 ? pole.maxLength : 30); zapros = pole.value.trim().toLowerCase() || zapros; pole.addEventListener('input', () => { vkladka(pole.value.trim()); zapros = pole.value.trim().toLowerCase() || 'ремонт обуви'; KV.obnov(); }); }

  /* Люди с запросами: put до точки решения, k - к двери, m - мимо. gr - группа запросов, lish - лишний запрос, nov - новая группа */
  const L = [182, 44], D = [44, 182];
  const LYUDI = [
    { x: ' рядом', gr: 1, put: [[340, 600], [250, 420]], k: [[70, 300], [44, 206], D], m: [[120, 430], [-120, 440]], f: .72, v: 27 },
    { x: ' цена', gr: 2, put: [[580, 190], [430, 160]], k: [[300, 50], L], m: [[330, -60], [330, -420]], f: .45, v: 25 },
    { x: '', gr: 2, put: [[540, 540], [390, 380]], k: [[235, 150], [206, 44], L], m: [[250, 480], [60, 640]], f: .66, v: 29 },
    { x: ' сегодня', gr: 2, komp: 1, put: [[640, 400], [470, 300]], k: [[290, 100], [206, 44], L], m: [[470, 20], [440, -300]], f: .75, v: 28 },
    { x: ' отзывы', gr: 2, nov: 1, put: [[600, 60], [470, 60]], k: [[300, 44], L], m: [[430, -80], [420, -400]], f: .4, v: 26 },
    { x: ' недорого', gr: 1, nov: 1, put: [[430, 640], [330, 500]], k: [[110, 260], [44, 206], D], m: [[-80, 470], [-300, 440]], f: .7, v: 26 },
    { x: ' курсы', lish: 1, gr: 1, put: [[-60, 330], [90, 330]], k: [[60, 240], D], m: [[260, 360], [600, 420]], f: .74, v: 24 },
    { t: 'погода завтра', chuzh: 1, put: [[600, 270], [430, 270]], m: [[80, 300], [-330, 300]], f: .3, v: 26 },
    { t: 'рецепт пирога', chuzh: 1, komp: 1, put: [[430, 650], [400, 470]], m: [[396, -40], [360, -420]], f: .72, v: 23 },
    { put: [[120, 640], [130, 420]], m: [[300, 250], [640, 210]], f: .3, v: 28, c: 1 }, { put: [[640, 400], [480, 380]], m: [[200, 390], [-200, 420]], f: .45, v: 25, c: 2 }, { put: [[-200, 240], [-60, 240]], m: [[130, 250], [420, 480]], f: .8, v: 30, c: 0 }, { put: [[520, 20], [420, 60]], m: [[260, 300], [150, 620]], f: .7, v: 27, c: 3 }];
  if (innerWidth < 1100) for (let i = LYUDI.length; i--;) if (LYUDI[i].komp) LYUDI.splice(i, 1);   /* на телефоне подписей меньше, чтобы дом было видно */
  const dlina = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  LYUDI.forEach(l => { const e = l.put[l.put.length - 1]; l.d0 = dlina(l.put); l.pm = [e, ...l.m]; l.dm = dlina(l.pm); if (l.k) { l.pk = [e, ...l.k]; l.dk = dlina(l.pk); } });
  const na = (p, s) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], e = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= e || i === p.length - 1) { const k = Math.min(1, s / e); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, i]; } s -= e; } };

  const pamyat = new WeakMap();
  function nabor(q) { let n = pamyat.get(q); if (!n) { n = { t: q.t, l: LYUDI.map(l => ({ l, s: l.f * (TIHO && mob() && l.k ? .72 : 1) * (l.k && !TIHO ? l.d0 : l.d0 + (l.dk || l.dm)), idet: null, r: 0, st: 0, y: 1 })) }; pamyat.set(q, n); } return n; }
  /* идёт ли к вам: реклама включена, запрос ваш, не лишний и группа не выключена */
  const nash = (l, s) => l.k && (!l.lish || (s.min || 0) < .5) && (l.gr !== 1 || (s.gr || 0) < .5) && (!l.nov || (s.nov || 0) > .5);
  const viden = (q, X) => mob() ? 1 : lim((X - q.W * .5) / 90, 0, 1);

  function shag(q) {
    const n = nabor(q), s = q.s, dt = Math.min(.06, Math.max(0, q.t - n.t)); n.t = q.t;
    n.l.forEach(a => {
      const l = a.l, rek = (s.rek || 0) > .5 && nash(l, s); a.s += l.v * dt * 1.25;
      if (TIHO) a.idet = rek; else if (a.s < l.d0) a.idet = null; else if (a.idet === null) a.idet = rek;
      const p = a.idet ? l.pk : l.pm, dd = a.idet ? l.dk : l.dm; if (a.s >= l.d0 + dd) { a.s = 0; a.idet = null; a.r = 0; }
      const o = a.s - l.d0, z = o < 0 ? na(l.put, a.s) : na(p, o); a.x = z[0]; a.yy = z[1]; a.n = z[2]; a.p = p; a.o = o;
      a.al = Math.min(1, a.s / 26, (l.d0 + dd - a.s) / (a.idet ? 14 : 40)) * (l.nov ? (s.nov || 0) : 1); if (l.nov && (s.nov || 0) < .02) a.al = 0;
      const c = a.idet || (rek && o > -46 && a.idet !== false) ? 1 : 0; a.r = TIHO ? c : a.r + (c - a.r) * (1 - Math.exp(-7 * dt));
    });
    return n;
  }
  function chel(q, x, y, f, col, al, k) { const c = q.c, m = q.m * k, a = q.pr(x, y, 0), X = a[0], b = Math.abs(Math.sin(f)) * 1.3 * m; al *= viden(q, X); if (al < .02) return; c.globalAlpha = al; c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = 6.4 * m; c.beginPath(); c.moveTo(X, a[1] - 3 * m - b); c.lineTo(X, a[1] - 9.5 * m - b); c.stroke(); c.beginPath(); c.arc(X, a[1] - 17 * m - b, 3.6 * m, 0, 7); c.fill(); c.globalAlpha = 1; c.lineCap = 'butt'; }

  /* табло со сводкой: начало в левом нижнем углу, кегль 21. Квадрат цены стоит после слова, ширина - по самой длинной строке */
  const tabloW = c => { c.font = '600 21px Onest,Arial'; return 12 + c.measureText('Цена заявки').width + 12 + 16 + 14; };
  function tablo(c, P, W) {
    const H = 104; c.fillStyle = P.c[2]; c.fillRect(22, -2, 7, 30); c.fillRect(W - 29, -2, 7, 30); c.fillStyle = '#0C0A12'; c.fillRect(0, -H, W, H); c.textBaseline = 'middle'; c.font = '600 21px Onest,Arial';
    [['Расход', 65], ['Заявки', 39], ['Цена заявки', 0]].forEach((z, i) => { const y = -H + 21 + i * 31; c.fillStyle = i > 1 ? P.a : '#F4F2FA'; c.fillText(z[0], 12, y); c.fillStyle = i > 1 ? P.a : '#A99BFF'; if (z[1]) c.fillRect(98, y - 6, z[1], 11); else c.fillRect(W - 30, y - 6, 16, 11); });
  }

  KV.dop = {
    zem(q) {
      const s = q.s; if (s.zap === undefined) return; const c = q.c, n = shag(q), T = q.T;
      /* площадь одним листом, дорожки к двум дверям */
      q.poly(c, [q.pr(-11, 187), q.pr(187, 187), q.pr(187, -11), q.pr(422, -11), q.pr(422, 422), q.pr(-11, 422)], T.lot);
      q.poly(c, [q.pr(22, 187), q.pr(66, 187), q.pr(66, 422), q.pr(22, 422)], T.fon); q.poly(c, [q.pr(187, 22), q.pr(187, 66), q.pr(422, 66), q.pr(422, 22)], T.fon);
      n.l.forEach(a => { if (!a.idet || a.r < .05 || a.al < .05) return; const P = [q.pr(a.x, a.yy), ...a.p.slice(a.n).map(z => q.pr(z[0], z[1]))], X = P[0][0]; c.globalAlpha = a.r * a.al * viden(q, X); c.strokeStyle = T.put; c.lineWidth = 5 * q.m; c.setLineDash([11 * q.m, 9 * q.m]); c.lineDashOffset = TIHO ? 0 : -q.t * 16 * q.m; c.beginPath(); P.forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
    },
    dom(q) {
      const s = q.s; if (s.zap === undefined) return; const n = nabor(q), al0 = lim((q.rost - .7) * 2, 0, 1), tm = q.T.fon === '#050407';
      /* табло со сводкой на крыше. На телефоне стоит лицом к вам, иначе строки мельче 9 px */
      const sv = s.sv || 0; if (sv > .01) { const c = q.c, k = 1 - Math.pow(1 - sv, 3), W = tabloW(c); c.save(); c.globalAlpha = Math.min(1, sv * 1.6); if (mob()) { const z = q.pr(88, 88, q.vh), e = 13 / 21; c.translate(z[0] - W * e / 2, z[1] - 26 * e + 36 * (1 - k)); c.scale(e, e); } else q.naL(88 - W / 2, 26, q.vh + 28 - 60 * (1 - k)); tablo(c, q.P, W); c.restore(); }
      [...n.l].sort((a, b) => a.x + a.yy - b.x - b.yy).forEach(a => { const l = a.l, ok = (s.zap || 0) > .5 && nash(l, s), z = l.k || l.chuzh; chel(q, a.x, a.yy, a.s * .24, ok ? (a.r > .5 ? q.T.put : tm ? '#F4F2FA' : '#0C0A12') : l.c === 0 ? '#F3A6D8' : tm ? (z ? '#8C8798' : '#6B6577') : (z ? '#8C8798' : '#A7A0B7'), a.al * al0, ok ? 1.5 : 1.25); });
    },
    verh(q) {
      const s = q.s, zap = s.zap || 0; if (s.zap === undefined) return; const c = q.c, n = nabor(q), tm = q.T.fon === '#050407', al0 = lim((q.rost - .7) * 2, 0, 1), im = KV.im.trim() || 'Ваше объявление', P = q.P, r = mob() ? 12.5 : q.W < 1100 ? 13.5 : lim(16.5 * Math.sqrt(q.m), 14, 23), rects = [];
      /* в шагах бирку рисуем сами: когда на крыше сводка, бирка уходит, иначе она закрывает «Цена заявки» */
      if (s.sv !== undefined && q.rost > .8) { const z = q.pr(88, 88, q.vh), g = 1 - lim(s.sv * 3, 0, 1); q.birka(z[0], z[1] + 4, 'вы где-то тут', '#D7FF5A', '#050407', (1 - s.r * 2.5) * Math.min(1, (q.rost - .8) * 3) * g, 9); q.birka(z[0], z[1] - 4, q.imyaB() || 'это вы', '#D7FF5A', '#050407', (s.r * 5 - 1.7) * g, 9); }
      const levo = mob() ? 6 : q.W * (q.W < 1100 ? .53 : .47); c.textBaseline = 'middle';
      /* четырнадцатый день: две группы запросов, флажки стоят у дорожек к двум дверям */
      const fl = s.fl || 0, verhnie = []; if (fl > .02) { const f = (x, y, t, b, tc) => { const z = q.pr(x, y, 0); c.font = `600 ${r * 1.12}px Onest,Arial`; const g = c.measureText(t).width + r * 1.6, h = r * 2.2, X = lim(z[0] - g / 2, levo, q.W - g - 6), Y = z[1] - 34 * q.m - h; rects.push([X, Y, g, h]); c.globalAlpha = fl; c.fillStyle = b; c.fillRect(z[0] - 1.5, z[1] - 34 * q.m, 3, 34 * q.m); c.globalAlpha = 1;
        verhnie.push(() => { c.globalAlpha = fl; c.font = `600 ${r * 1.12}px Onest,Arial`; c.fillStyle = b; c.fillRect(X, Y, g, h); c.fillStyle = tc; c.fillText(t, X + r * .8, Y + h / 2 + 1); c.globalAlpha = 1; }); };
        f(44, 300, 'дорого: выключаем', '#4A4459', '#F4F2FA'); f(300, 44, 'в допустимой цене', '#5B3DF5', '#FFFFFF'); }
      /* слова на стенах всегда открыты: ваше название и вывески соседей. Подпись, которой не хватило места рядом, гаснет */
      const stena = [], slovo = (g, hh, A) => { for (let i = 0; i < 6; i++) { const t = [g * i / 6, g * (i + 1) / 6].map(x => [q.pr(...A(x, 0)), q.pr(...A(x, hh))]), y0 = Math.min(t[0][0][1], t[1][0][1]), y1 = Math.max(t[0][1][1], t[1][1][1]); stena.push([t[0][0][0], y0, t[1][0][0] - t[0][0][0], y1 - y0]); } };
      if (s.t > .02 && s.r > .2) { const st = q.strok(), f = q.nadp(st, q.BL - 28, 84), Z = q.vh - 14; c.font = `600 ${f}px Onest,Arial`; const g = Math.max(...st.map(i => c.measureText(i).width)), hh = st.length * f * 1.02; slovo(g, hh, (x, y) => [14 + x, q.BL, Z - y]); slovo(g, hh, (x, y) => [q.BL, q.BL - 14 - x, Z - y]); }
      slovo(150, 32, (x, y) => [13 - q.SH + x, q.BL, 34 - y]); slovo(128, 32, (x, y) => [q.BL, q.BL - q.SH - 13 - x, 34 - y]);
      if ((s.sv || 0) > .2) { const W = tabloW(c); if (mob()) { const z = q.pr(88, 88, q.vh), e = 13 / 21; stena.push([z[0] - W * e / 2, z[1] - 130 * e, W * e, 130 * e]); } else slovo(W, 104, (x, y) => [88 - W / 2 + x, 26, q.vh + 132 - y]); }
      const naStene = (x, y, g, h) => stena.some(z => x < z[0] + z[2] + 4 && x + g + 4 > z[0] && y < z[1] + z[3] + 4 && y + h + 4 > z[1]);
      /* подпись над человеком: строка поиска, под ней ваше объявление */
      const spis = n.l.filter(a => (a.l.k || a.l.chuzh) && a.al > .01).map(a => { const z = q.pr(a.x, a.yy, 0); return { a, X: z[0], Y: z[1] - 26 * q.m * 1.25 }; }).sort((a, b) => b.Y - a.Y);
      const ris = []; spis.forEach(e => {
        const a = e.a, l = a.l, ok = nash(l, s), tx = l.t || zapros + l.x; c.font = `600 ${r}px Onest,Arial`;
        const g = r * 1.75, w1 = c.measureText(tx).width + r * 2.4, w2 = a.r > .02 ? c.measureText(im).width + r * 1.2 : 0, W1 = Math.max(w1, w2 * a.r), h = g + g * a.r, x = lim(e.X - W1 / 2, levo, q.W - W1 - 6);
        let st = 10, ok2 = 0; while (!ok2 && st < 150) { ok2 = 1; const y = e.Y - st - h; if (naStene(x, y, W1, h)) { ok2 = 0; break; } for (const z of rects) if (x < z[0] + z[2] + 5 && x + W1 + 5 > z[0] && y < z[1] + z[3] + 5 && y + h + 5 > z[1]) { st = e.Y - h - z[1] + h + 6; ok2 = 0; break; } }
        const tesno = !ok2 || (mob() && st > (ok ? 105 : 48)); a.vid = TIHO || a.vid === undefined ? +!tesno : a.vid + (!tesno - a.vid) * .1;
        if (!tesno) { a.st = TIHO || !a.st ? st : a.st + (st - a.st) * .12; rects.push([x, e.Y - st - h, W1, h]); }
        const y = e.Y - (a.st || 10) - h, al = a.al * zap * al0 * a.vid * viden(q, e.X); if (al < .02 || naStene(x, y, W1, h)) return;
        c.globalAlpha = al; c.fillStyle = c.strokeStyle = ok ? (a.r > .5 ? q.T.put : '#F4F2FA') : tm ? '#2E293C' : '#C9C4D6'; if (ok && !tm && a.r <= .5) c.fillStyle = c.strokeStyle = '#0C0A12';
        c.fillRect(e.X - 1, y + h, 2, Math.max(0, a.st - 2)); c.globalAlpha = 1;
        ris.push(() => { c.globalAlpha = al; c.font = `600 ${r}px Onest,Arial`; c.fillStyle = ok ? (tm ? '#F4F2FA' : '#0C0A12') : tm ? '#2E293C' : '#C9C4D6'; c.fillRect(x, y, W1, g); const tc = ok ? (tm ? '#0C0A12' : '#F4F2FA') : tm ? '#A7A0B7' : '#4A4459'; c.fillStyle = c.strokeStyle = tc;
        c.lineWidth = Math.max(1.6, r * .12); c.beginPath(); c.arc(x + r * .95, y + g / 2 - r * .08, r * .32, 0, 7); c.moveTo(x + r * 1.19, y + g / 2 + r * .16); c.lineTo(x + r * 1.42, y + g / 2 + r * .39); c.stroke(); c.fillText(tx, x + r * 1.8, y + g / 2 + 1);
        if (a.r > .02) { c.save(); c.beginPath(); c.rect(x, y + g, W1, g * a.r); c.clip(); c.fillStyle = P.c[1]; c.fillRect(x, y + g, W1, g); c.globalAlpha = al * lim(a.r * 2 - 1, 0, 1); c.fillStyle = P.t; c.fillText(im, x + r * .6, y + g * 1.5 + 1); c.restore(); }
        c.globalAlpha = 1; });
      }); ris.forEach(f => f()); verhnie.forEach(f => f());   /* сначала все ножки, потом таблички: ножка не пересекает слова */
    }
  };

  /* ---------- Две сцены: первый экран и шаги ---------- */
  const g = d.querySelector('[data-ploshchad]');
  if (g) {
    const k = w.kvartal(g, { tema: 'temno', birka: 'это вы', doma: DOMA, pole: g.closest('section'), lyudi: 0, vid: (x, y, W) => mob() ? 1 : (x - W * .5) / 90,
      kadr: (W, H) => mob() ? [.56 * Math.min(1.5, W / 375), W * .5, H * .45] : W < 1100 ? [.74, W * .77, H * .56] : [1.1 * Math.min(W / 1440, H / 740), W * (W > 1600 ? .74 : .735), H * .47] });
    const s = JSON.parse(g.dataset.sost); if (TIHO) k.sost(s, 1); else { k.sost({ zap: 0 }); setTimeout(() => k.sost(s), 900); }
  }
  const sc = d.querySelector('[data-shagi-d]');
  if (sc) {
    const sek = sc.closest('section'), k = w.kvartal(sc, { tema: 'den', bezbirki: 1, doma: DOMA, pole: sek, lyudi: 0, vid: (x, y, W) => mob() ? 1 : (x - W * .46) / 90,
      kadr: (W, H) => mob() ? [.5 * KV.mt(W, H, 1.4), W * .5, Math.max(H * .53, 92 * KV.mt(W, H, 1.4) + 90)] : W < 1100 ? [.74, W * .76, H * .52] : [1.02 * Math.min(W / 1440, H / 780), W * .72, H * .52] });
    const sh = [...sek.querySelectorAll('[data-shag]')];
    KV.shagi(sh, q => k.sost(JSON.parse(q.dataset.shag)));
  }
  KV.obnov();

  /* ---------- Расчёт допустимой цены заявки. Без скрипта виден готовый пример с теми же числами ---------- */
  const b = d.querySelector('[data-raschet]'); if (!b) return;
  const CHEK = [1000, 2000, 3000, 5000, 7000, 10000, 15000, 20000, 30000, 50000, 70000, 100000, 150000, 200000, 300000, 500000], VEDENIE = 20000;
  const q = s => b.querySelector(s), rub = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽', r = {};
  const pokaz = (k, t) => { q('[data-o="' + k + '"]').textContent = t; const e = r[k]; e.setAttribute('aria-valuetext', t); e.style.setProperty('--x', (e.value - e.min) / (e.max - e.min) * 100 + '%'); };
  function schet() {
    const c = CHEK[+r.chek.value], m = +r.marzha.value, x = +r.dolya.value, z = +r.zayavok.value, cena = c * m / 100 / x, rab = VEDENIE / z, ost = cena - rab;
    pokaz('chek', rub(c)); pokaz('marzha', m + '\u00a0%'); pokaz('dolya', x === 1 ? 'каждый' : 'каждый ' + x + '-й'); pokaz('zayavok', String(z));
    q('[data-sum]').textContent = rub(cena); q('[data-sum]').classList.toggle('dl', cena >= 99999.5);
    q('[data-form]').textContent = rub(c).replace('\u00a0₽', '') + ' × ' + String(m / 100).replace('.', ',') + (x > 1 ? ' : ' + x : '') + ' = ' + rub(cena);
    q('[data-rab]').textContent = rub(rab); q('[data-ost]').textContent = ost > 0 ? rub(ost) : 'ничего'; q('[data-net]').hidden = ost > 0;
  }
  ['chek', 'marzha', 'dolya', 'zayavok'].forEach(k => { r[k] = q('[data-r="' + k + '"]'); r[k].addEventListener('input', schet); });
  schet();
})();

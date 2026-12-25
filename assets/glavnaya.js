/* Главная «Квартал»: сценарий принятого макета ../site-varianty-2026-12-23/kvartal/skript.js на общем движке kvartal.js */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = () => innerWidth < 760;
  const shapka = () => $('.shapka').offsetHeight, PLAVNO = TIHO ? 'instant' : 'smooth';

  /* ---------- Цвета макета ----------
     Дом в лиловом городе белый, щиты у соседей чёрные. Движок красит и стены, и щиты одной палитрой q.P, поэтому подменяем её
     на каждом кадре своей: c[0] спрашивают только стены, до них и после них палитру читают щиты. */
  const LILOVYY = { c: KV.CVETA[0].c, t: '#F4F2FA' }, BELYY = { c: ['#FFFFFF', '#EFEDF5', '#C9C4D6'], t: '#5B3DF5', okna: ['#CFC9DE', '#AAA3BD'], krysha: '#E8E4FE' },
    SHCHIT = { c: '#0C0A12', t: '#F4F2FA' }, palitry = new Map();
  function palitra(cv, dom, akcent) {
    const p = { dom, steny: false, c: [], t: () => p.steny ? dom.t : SHCHIT.t }; palitry.set(cv, p);
    [0, 1, 2].forEach(i => Object.defineProperty(p.c, i, { enumerable: true, get() { if (!i) p.steny = true; return p.steny ? dom.c[i] : SHCHIT.c; } }));
    /* пока ориентир - аптека, её имя и крест выделены: крест движок рисует сразу после имени, четырьмя прямоугольниками */
    if (!akcent) return;
    const k = cv.getContext('2d'), tekst = k.fillText, pryam = k.fillRect; let krest = 0, cvet;
    k.fillText = function (s, ...a) { if (s === 'Аптека' && k.fillStyle === p.pod) { cvet = k.fillStyle = p.mix(akcent, p.pod, p.r); krest = 4; } tekst.call(k, s, ...a); };
    k.fillRect = function (...a) { if (krest) { krest--; k.fillStyle = cvet; } pryam.apply(k, a); };
  }
  KV.dop = {
    zem(q) {
      const p = palitry.get(q.c.canvas); if (!p) return; p.r = q.s.r; p.mix = q.mix; p.pod = q.T.pod.toLowerCase(); p.steny = false;
      if (q.P.c !== p.c) { q.P.c = p.c; Object.defineProperty(q.P, 't', { get: p.t, configurable: true }); }
    },
    dom(q) {
      const p = palitry.get(q.c.canvas); if (!p) return; p.steny = false; if (!p.dom.okna || q.s.v < .02) return;
      /* на белых стенах окна движка не видны: те же окна серым и крыша с полем, как в макете */
      const { c, s, BL, pr } = q, kub = s.z > .02, vh = q.vh - (kub ? 80 - 66 * Math.pow(1 - s.z, 3) : 0); c.globalAlpha = s.v;
      if (!kub) q.poly(c, [pr(7, 7, vh), pr(BL - 7, 7, vh), pr(BL - 7, BL - 7, vh), pr(7, BL - 7, vh)], p.dom.krysha);
      for (const g of [0, 1]) {
        c.save(); g ? q.naR(BL, BL, 0) : q.naL(0, BL, 0); c.fillStyle = p.dom.okna[g]; c.beginPath();
        for (let e = 0; 31 + e * 26 < vh - 8 - 100 * s.t; e++) for (let i = 0; i < 7; i++) {
          const x = 15 + i * 22, dver = !e && (g ? x > 97 && x < 156 : x < 68), svet = (i * 7 + e * 13 + 45 + g * 3) % 11 === 0;
          if (!dver && !svet) c.rect(x, -30 - e * 26, 13, 14);
        }
        c.fill(); c.restore();
      }
      c.globalAlpha = 1;
    }
  };

  /* что появилось у вашего дома на каждом шаге */
  const SHAGI = [{ r: 0, v: 0, t: 0, s: 0, p: 0, l: 0 }, { r: .5, v: 1, t: 1, s: 0, p: 0, l: 0 }, { r: .62, v: 1, t: 1, s: 1, p: 0, l: 0 }, { r: .8, v: 1, t: 1, s: 1, p: 1, l: 0 }, { r: 1, v: 1, t: 1, s: 1, p: 1, l: 1 }];

  /* ---------- 1. Первый экран ---------- */
  palitra($('#kv1'), BELYY, '#D7FF5A');
  const pole = $('#f1 input'), pod = $('#m1'); let podNiz = 0;
  const K1 = kvartal($('#kv1'), { tema: 'noch', birka: 'это вы', gosti: 34, niz: () => mob() ? 10 : 0, pole: $('#nachalo'),
    vid: (x, y, w) => mob() ? (y - podNiz) / 40 : (x - w * .47) / 90,
    kadr: (w, h) => {
      if (!mob()) return [.86 * Math.min(w / 1440, h / 740), w * .7, h * .49];
      /* на телефоне город стоит под формой: выросший дом и его бирка не доходят до подсказки */
      const m = .48 * Math.min(1.25, w / 375); podNiz = pod.offsetTop + pod.offsetHeight; return [m, w * .5, Math.max(h * .76, podNiz + 62 + 256 * m)];
    } });
  const TX = [$('#h1').innerHTML, $('#p1').innerHTML, 'Стать ориентиром'],
    TX1 = ['Теперь аптеку <br>находят <br><i>рядом с&nbsp;вами</i>', 'Имя, реклама и&nbsp;карточка на&nbsp;Картах сделали вас ориентиром. Теперь дорогу к&nbsp;соседям объясняют по&nbsp;вам.', 'Вернуть как было'];
  let gde = 0, izPolya = false;
  /* Enter в поле браузер тоже превращает в нажатие кнопки, но без щелчка мыши и с фокусом в поле */
  $('#k1').onclick = e => { izPolya = !e.detail && document.activeElement === pole; };
  $('#f1').onsubmit = e => {
    e.preventDefault(); const enter = izPolya; izPolya = false;
    if (!enter || matchMedia('(hover: none)').matches) pole.blur();   /* убрать клавиатуру телефона, с кнопки фокус не снимаем */
    if (gde && enter) return;   /* название на доме уже поменялось само, назад возвращает только кнопка */
    gde = gde ? 0 : 1; K1.sost(gde && mob() ? { ...SHAGI[4], r: .8 } : SHAGI[gde ? 4 : 0]);
    [$('#h1').innerHTML, $('#p1').innerHTML, $('#k1').textContent] = gde ? TX1 : TX;
    $('#nachalo').classList.toggle('da', !!gde); pod.querySelector('span').hidden = !!gde; pod.querySelector('a').hidden = !gde;
    if (mob() && $('#h1').getBoundingClientRect().top < shapka()) scrollTo({ top: 0, behavior: PLAVNO });   /* новый заголовок виден целиком */
  };

  /* ---------- 2. Три секунды ---------- */
  (() => {
    const m = $('#ulica'), U = $('#ulica .ul'), H = $('#h3z'), P = $('#p3'), K = $('#k3'), C = $('#c3'), T0 = [H.textContent, P.innerHTML]; let s = 0, T = [], av = 0;
    const uhod = () => { clearTimeout(av); K.classList.remove('zhdu'); };
    /* Блок встаёт под шапку, а если он выше экрана - улица к нижнему краю. f - когда страница остановилась */
    function podvesti(f) {
      const r = m.getBoundingClientRect(), d = r.height <= innerHeight - shapka() + 1 ? r.top - shapka() : r.bottom - innerHeight; if (Math.abs(d) < 4) return f();
      scrollBy({ top: d, behavior: PLAVNO }); const t0 = performance.now(); let y = scrollY, tp = t0;
      const zhdat = () => { const t = performance.now(); if (scrollY !== y) { y = scrollY; tp = t; } t - tp > 140 || t - t0 > 1800 ? f() : requestAnimationFrame(zhdat); }; requestAnimationFrame(zhdat);
    }
    function ulica(n, ruk) {
      uhod(); s = n; T.forEach(clearTimeout); T = []; const bylo = U.getBoundingClientRect().top; m.dataset.s = n; m.classList.toggle('ot', n === 3); K.setAttribute('aria-disabled', n === 1);
      if (n === 0) { [H.textContent, P.innerHTML] = T0; K.textContent = 'Открыть улицу'; C.textContent = '3'; }
      if (n === 1) {
        H.textContent = 'Смотрите'; P.textContent = 'Шесть вывесок. Какая останется в памяти?'; C.textContent = '3';
        scrollBy({ top: U.getBoundingClientRect().top - bylo, behavior: 'instant' });   /* текст стал короче, а улица осталась на месте */
        const start = () => { m.classList.add('ot'); [2, 1].forEach((v, i) => T.push(setTimeout(() => C.textContent = v, (i + 1) * 1000))); T.push(setTimeout(() => ulica(2), 3000)); };
        ruk ? podvesti(start) : start();
      }
      if (n === 2) { H.textContent = 'Назовите хотя бы одну'; P.textContent = 'Вспомнили? Откройте улицу и проверьте себя.'; K.textContent = 'Проверить себя'; C.textContent = '0'; }
      if (n === 3) { H.textContent = 'Наверное, это был «Каблук»'; P.innerHTML = 'У&nbsp;него своё имя, свой цвет и&nbsp;вход, который хочется показать другим. На&nbsp;остальных пяти написано, чем там занимаются, и&nbsp;вспомнить их&nbsp;трудно. Вашу вывеску, объявление и&nbsp;карточку на&nbsp;Картах тоже видят на&nbsp;ходу.'; K.textContent = 'Ещё раз'; C.textContent = '1'; }
    }
    K.onclick = () => { if (s !== 1) ulica((s + 1) % 4, 1); };
    /* не нажали кнопку: улица открывается сама через 8 секунд. На телефоне ждём, пока витрины видны целиком */
    const tel = mob(), dolya = tel ? .95 : .7, zhdu = () => { if (s || TIHO) return; uhod(); K.classList.add('zhdu'); av = setTimeout(() => ulica(1), 8000); };
    new IntersectionObserver(e => e[0].intersectionRatio >= dolya - .01 ? zhdu() : uhod(), { threshold: dolya, rootMargin: tel ? `-${shapka()}px 0px 0px` : '0px' }).observe(tel ? U : m);
  })();

  /* ---------- 3. Услуги: квартал меняется по мере чтения ---------- */
  palitra($('#kv2'), LILOVYY, '#5B3DF5');
  const K2 = kvartal($('#kv2'), { tema: 'den', birka: 'это вы', gosti: 34, niz: () => mob() ? 14 : 0, pole: $('#uslugi'), lyudi: mob() ? 26 : 42,
    vid: (x, y, w) => mob() ? 1 : (x - w * .47) / 90,
    kadr: (w, h) => mob() ? [.47 * KV.mt(w, h, 1.25, 338), w * .5, h * .63] : [.84 * Math.min(w / 1440, h / 740), w * .7, h * .5] });
  const st = [...document.querySelectorAll('.g3 .ks-s > *')];
  KV.shagi(st, (a, i) => K2.sost(SHAGI[i]));

  /* внизу тот же белый дом, что на первом экране */
  const niz = $('.prizyv .p-verh > canvas'); if (niz) palitra(niz, BELYY);

  /* ---------- 4. Проверка: город и сайт встают в готовое сообщение, название туда ставит kvartal.js.
     Кнопка формы и Enter нажимают ту же ссылку Telegram, что стоит в общем призыве ---------- */
  $('#f5').onsubmit = e => { e.preventDefault(); $('.prizyv .knopki [data-tg]').click(); };
  const polya = [...document.querySelectorAll('.g5 [data-stroka]')];
  KV.pismo.push((h, a) => { if (a.closest('.prizyv')) polya.forEach(n => { h = KV.vpishi(h, n.dataset.stroka, n.value.trim()); }); return h; });
})();

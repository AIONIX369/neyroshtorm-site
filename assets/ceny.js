/* /ceny/: выбор услуг. Дом в квартале показывает, что покупается, внизу складывается сумма «от».
   Цены стоят в разметке (value), здесь только сложение и рисунок. Без скрипта - обычный прайс. */
(function () {
  'use strict';
  const f = document.getElementById('vybor'), cv = document.getElementById('dom-cen'); if (!f || !cv || !window.kvartal) return;
  const mob = () => innerWidth < 760, pol = [...f.querySelectorAll('input[data-k]')], po = {}; pol.forEach(i => { po[i.dataset.k] = i; });
  const rub = n => (n ? 'от ' : '') + String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';
  const itog = document.querySelector('.itog'), raz = itog.querySelector('[data-raz]'), mes = itog.querySelector('[data-mes]');

  /* Что во что уже входит: вместе такие строки не складываем */
  const VHODIT = { logo: [['stil', 'уже входит'], ['brend', 'уже входит']], stil: [['brend', 'уже входит']], karty: [['vid', 'уже входит']], vedK: [['sopr', 'уже входит']] };
  const VMESTO = { logo: ['stil', 'brend'], stil: ['logo', 'brend'], brend: ['logo', 'stil'], karty: ['vid'], vid: ['karty'], sopr: ['vedK'], vedK: ['sopr'], sayt: ['prem'], ekran: ['prem'], prem: ['sayt', 'ekran'] };

  /* Имя должно быть видно при любом наборе. Оно на стене - ярлык нужен, только пока нет ни метки, ни дирижабля; ничего не выбрано - ярлык рисуем сами */
  const est = q => po[q].checked, naStene = () => est('logo') || est('stil') || est('brend'), karta = () => est('karty') || est('vid') || est('vedK') || est('sopr'), pusto = () => !pol.some(i => i.checked);
  const o = { tema: 'temno', birka: 'это вы', pole: cv.parentNode, lyudi: mob() ? 24 : 40, gosti: 15, get bezbirki() { return naStene() ? karta() || est('konc') : pusto() && !!KV.im.trim(); },
    niz: () => mob() ? 0 : cv.getBoundingClientRect().bottom - itog.getBoundingClientRect().top + 4,   /* полоса суммы прилипает к низу экрана и может лежать выше края сцены */
    lev: () => mob() ? 0 : f.offsetLeft + f.offsetWidth, vid: (x, y, w) => mob() ? 1 : (x - w * .52) / 90,
    kadr: (w, h) => mob() ? [.41 * Math.min(1.5, w / 375) * Math.min(1.15, h / 290), w * .5, h * .8] : [.88 * Math.min(w / 1440, h / 740, 1.5), w * (w > 1600 ? .745 : .735), h * .61] };
  const k = kvartal(cv, o);

  function sostoyanie() {
    const e = q => est(q) ? 1 : 0, ekr = e('sayt') || e('prem') || e('rolik') || e('fig'), im = e('logo') || e('stil') || e('brend'), st = e('stil') || e('brend');
    return { r: pusto() ? 0 : ekr ? .92 : e('brend') ? .88 : e('stil') ? .74 : .56, v: st, t: im, z: im, u: st, furg: st, flagi: e('brend'),
      s: e('kreat') || e('konc'), dirizh: e('konc'), p: e('vid'), metka: karta() ? 1 : 0, nad: karta() && !im ? 1 : 0, otzyv: e('vedK') || e('sopr'), svet: e('sopr'), l: e('dir') || e('vedD'), strel: e('dir') || e('vedD'), potok: e('vedD'),
      sayt: e('sayt'), zhiv: e('ekran'), prem: e('prem'), rolik: e('rolik'), tel: e('vert'), fig: e('fig') };
  }
  let tronuto = false;
  function schitat() {
    let a = 0, b = 0; pol.forEach(i => { if (i.checked) i.dataset.mes === undefined ? a += +i.value : b += +i.value; });
    raz.textContent = rub(a); mes.textContent = rub(b);
    pol.forEach(i => { const v = (VHODIT[i.dataset.k] || []).find(q => po[q[0]].checked), l = i.parentNode, c = l.querySelector('b'); if (!c.dataset.c) c.dataset.c = c.textContent; l.classList.toggle('vkl', !!v); c.textContent = v ? v[1] : c.dataset.c; });
    k.sost(sostoyanie()); if (tronuto) KV.obnov();
  }
  f.addEventListener('change', e => {
    const i = e.target; if (!i.dataset || !i.dataset.k) return; const q = i.dataset.k; tronuto = true;
    if (i.checked) { (VMESTO[q] || []).forEach(x => { po[x].checked = false; }); if (q === 'ekran') po.sayt.checked = true; }   /* живой экран - надбавка к сайту */
    if (q === 'sayt' && !i.checked) po.ekran.checked = false;
    schitat();
  });
  f.addEventListener('submit', e => e.preventDefault());
  /* «Показать на доме» в трёх примерах */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-nabor]'); if (!a) return; const n = a.dataset.nabor.split(' '); tronuto = true; pol.forEach(i => { i.checked = n.includes(i.dataset.k); }); schitat();
    /* дом стоит рядом с формой: показываем его с крышей, от верха страницы. На телефоне ссылка ведёт к форме, дом прилипает над ней */
    if (!mob()) { e.preventDefault(); scrollTo({ top: 0 }); pol.find(i => i.checked).focus({ preventScroll: true }); } });
  /* Нажал «Узнать точную цену» - значит, согласен с набором, даже если это пример при открытии */
  itog.querySelector('.kn').addEventListener('click', () => { tronuto = true; });
  /* сумма ушла с экрана - полоса cookie опускается вниз */
  new IntersectionObserver(z => document.body.classList.toggle('itog-net', !z[z.length - 1].isIntersecting)).observe(itog);
  /* Выбранное попадает в готовое сообщение: «Что нужно: ...» */
  KV.pismo.push((h, a) => tronuto && a.closest('#zayavka') ? KV.vpishi(h, 'Что нужно', pol.filter(i => i.checked).map(i => i.dataset.n).join(', ')) : h);

  /* ---------- Рисунок ---------- */
  const B = '#F4F2FA', N = '#0C0A12', TU = '#C9C4D6', L2 = '#A99BFF', RO = '#F3A6D8', PUTI = [[[-290, 205], [44, 205], [44, 180]], [[205, -520], [205, 44], [180, 44]], [[205, 620], [205, 205], [44, 205], [44, 180]]];
  const DL = PUTI.map(p => p.slice(1).reduce((a, q, i) => a + Math.abs(q[0] - p[i][0]) + Math.abs(q[1] - p[i][1]), 0));
  const tochka = (p, d) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], e = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= e) return [a[0] + (b[0] - a[0]) * d / e, a[1] + (b[1] - a[1]) * d / e, Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])]; d -= e; } return [...p[p.length - 1], 0, 0]; };
  const vyh = v => 1 - Math.pow(1 - v, 3);
  const pr4 = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  /* кубик в плоскости экрана: вращение вокруг оси */
  function kub2(c, x, y, r, u, f) {
    const g = [0, 1, 2, 3].map(i => [x + Math.cos(u + i * Math.PI / 2) * r, y + Math.sin(u + i * Math.PI / 2) * r * .42]), v = r * 1.15;
    const p = (a, q) => { c.fillStyle = q; c.beginPath(); a.forEach((z, i) => i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1])); c.fill(); };
    [0, 1, 2, 3].map(i => [g[i], g[(i + 1) % 4]]).filter(q => q[0][1] + q[1][1] > 2 * y + .01).forEach(q => p([[q[0][0], q[0][1] - v / 2], [q[1][0], q[1][1] - v / 2], [q[1][0], q[1][1] + v / 2], [q[0][0], q[0][1] + v / 2]], q[0][0] + q[1][0] < 2 * x ? f[1] : f[2]));
    p(g.map(q => [q[0], q[1] - v / 2]), f[0]);
  }
  const okno = (c, w, h, a) => { c.beginPath(); c.rect(0, 0, w, h * vyh(a)); c.clip(); };

  KV.dop = {
    /* стрелки на дороге и постоянный поток: Директ */
    zem(q) {
      const { c, s } = q, a = s.strel || 0, m = q.m;
      if (a > .01) { c.fillStyle = B; PUTI.forEach((p, n) => { for (let d = (q.t * 34 + n * 21) % 62; d < DL[n] - 12; d += 62) { const [x, y, i, j] = tochka(p, d), pt = [[13, 0], [-5, -9], [0, 0], [-5, 9]].map(z => q.pr(x + i * z[0] - j * z[1], y + j * z[0] + i * z[1])); c.globalAlpha = a * Math.min(1, d / 40, (DL[n] - d) / 40) * (o.vid ? q.lim(o.vid(pt[0][0], 0, q.W), 0, 1) : 1); q.poly(c, pt, s.p > .5 ? N : B); } }); c.globalAlpha = 1; }
      if ((s.potok || 0) > .01) for (let i = 0; i < 27; i++) { const n = i % 3, d = (i * 97 + q.t * (32 + i % 5 * 4)) % DL[n], [x, y] = tochka(PUTI[n], d), z = (i * 53 % 17) - 8, os = DL[n] - d; q.chel(x + (os > 30 ? z : 0), y + (os > 30 ? z * .6 : 0), i + q.t * 8, i % 2 ? RO : B, s.potok * Math.min(1, os / 14)); }
      c.lineWidth = m;
    },
    dom(q) {
      const { c, s, P } = q, H0 = 44 + 256 * s.r, A = v => s[v] || 0;
      /* сопровождение: каждую секунду загорается ещё одно окно */
      if (A('svet') > .01) {
        const v = H0 - 8 - 100 * s.t, sp = []; for (const g of [0, 1]) for (let e = 0; 16 + e * 26 + 15 < v; e++) for (let i = 0; i < 7; i++) sp.push([g, 15 + i * 22, 16 + e * 26]);
        const n = Math.min(sp.length, 6 + Math.floor(q.t * 1.6 % (sp.length + 14))); c.globalAlpha = A('svet');
        for (let i = 0; i < n; i++) { const [g, a, z] = sp[i * 11 % sp.length], w = (x, y) => g ? q.pr(176, 176 - x, y) : q.pr(x, 176, y); q.poly(c, [w(a, z + 14), w(a + 13, z + 14), w(a + 13, z), w(a, z)], B); } c.globalAlpha = 1;
      }
      /* ролик: экран на левой стене */
      if (A('rolik') > .01) {
        c.save(); q.naL(14, 176, 172); okno(c, 148, 108, A('rolik')); pr4(c, 0, 0, 148, 108, N); const t = q.t / 7 % 1, w = 140; c.save(); c.beginPath(); c.rect(4, 4, w, 90); c.clip(); pr4(c, 4, 4, w, 90, P.c[0]);
        pr4(c, 4 - 60 * t, 46, 260, 60, P.c[2]); for (let i = 0; i < 6; i++) pr4(c, 8 + i * 42 - 60 * t, 30 + i * 17 % 26, 24, 70, i % 2 ? P.a : B); c.restore();
        c.fillStyle = N; c.fillRect(56, 30, 40, 40); c.fillStyle = B; c.beginPath(); c.moveTo(68, 38); c.lineTo(88, 50); c.lineTo(68, 62); c.fill(); pr4(c, 6, 98, 136, 4, '#4A4459'); pr4(c, 6, 98, 136 * t, 4, RO); c.restore();
      }
      /* сайт: страница на правой стене. Живой экран - в ней сцена, премиум - вся стена одной сценой */
      const cu = [q.mix(P.a, '#FFFFFF', .4), P.a, q.mix(P.a, N, .22)];
      if (A('sayt') > .01) {
        c.save(); q.naR(176, 162, 172); okno(c, 148, 108, A('sayt')); pr4(c, 0, 0, 148, 108, B); pr4(c, 0, 0, 148, 11, TU); [5, 13, 21].forEach(x => pr4(c, x, 3.5, 4, 4, N));
        const z = A('zhiv'); pr4(c, 0, 11, 148, 58, q.mix(P.c[0], N, z * .88)); pr4(c, 10, 24, 58, 8, B); pr4(c, 10, 36, 42, 8, B); pr4(c, 10, 52, 30, 10, P.a);
        if (z > .02) { c.globalAlpha = z; kub2(c, 108, 40, 24 * vyh(z), q.t * .9, cu); c.globalAlpha = 1; } else pr4(c, 84, 20, 52, 40, P.c[2]);
        for (let i = 0; i < 3; i++) { pr4(c, 10 + i * 45, 77, 38, 16, TU); pr4(c, 10 + i * 45, 97, 26, 4, '#8C8798'); } c.restore();
      }
      if (A('prem') > .01) {
        const h = Math.max(60, H0 - 108 - 46); c.save(); q.naR(176, 176, H0 - 108); okno(c, 176, h, A('prem')); pr4(c, 0, 0, 176, h, N);
        for (let i = 0; i < 9; i++) { const u = q.t * .35 + i * .7; pr4(c, 96 + Math.cos(u) * 72 - 3, h * .46 + Math.sin(u) * 26 - 3, 6, 6, i % 3 ? L2 : RO); }
        kub2(c, 96, h * .5, 36, q.t * .7, cu); pr4(c, 10, h - 24, 62, 6, B); pr4(c, 10, h - 14, 40, 6, B); c.restore();
      }
      /* носители фирменного стиля: фургон и сотрудники */
      if (A('furg') > .01) {
        const a = A('furg'), x = -128 - 170 * Math.pow(1 - a, 2), ps = [q.mix(P.c[0], '#FFFFFF', .12), P.c[1], P.c[2]]; c.globalAlpha = Math.min(1, a * 2); q.korob(x, 192, 62, 24, 3, 26, ps); q.korob(x + 62, 193, 16, 22, 3, 17, [P.a, P.a, q.mix(P.a, N, .25)]); c.save(); q.naL(x + 6, 216, 25); c.font = '600 21px Onest,Arial'; c.textBaseline = 'top'; c.fillStyle = P.a; c.fillText(q.bukva(), 0, 1); c.restore(); c.globalAlpha = 1;
        [[66, 194], [82, 200], [-146, 206]].forEach((z, i) => q.chel(z[0], z[1], i, i % 2 ? P.a : P.c[1], a, B));
      }
      /* вертикальный ролик: телефон у стены */
      if (A('tel') > .01) { const h = 76 * vyh(A('tel')); q.korob(-42, 184, 40, 7, 0, h, [TU, N, '#2E293C']); c.save(); q.naL(-42, 191, h); c.beginPath(); c.rect(0, 0, 40, h); c.clip(); pr4(c, 3, 4, 34, 66, P.c[0]); pr4(c, 3, 70 - q.t * 22 % 90, 34, 20, RO); c.fillStyle = B; c.beginPath(); c.moveTo(13, 28); c.lineTo(29, 37); c.lineTo(13, 46); c.fill(); c.restore(); }
      /* 3D: шар и конус на крыше */
      if (A('fig') > .01) { const a = vyh(A('fig')), sh = q.pr(36, 140, H0 + 19 * a), R = 19 * q.m * a; c.fillStyle = RO; c.beginPath(); c.arc(sh[0], sh[1], R, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#C67BAD'; c.beginPath(); c.arc(sh[0] - R * .35, sh[1] - R * .35, R * 1.12, 0, 7, true); c.rect(sh[0] + R * 2, sh[1] - R * 2, -R * 4, R * 4); c.fill('evenodd'); c.restore();
        const b = q.pr(142, 36, H0), t = q.pr(142, 36, H0 + 50 * a), w = 21 * q.m * a; c.fillStyle = B; c.beginPath(); c.ellipse(b[0], b[1], w, w * .5, 0, 0, 7); c.fill(); q.poly(c, [[b[0] - w, b[1]], t, [b[0] + w, b[1]]], B); q.poly(c, [[b[0] + w * .15, b[1] + w * .5], t, [b[0] + w, b[1]]], TU); }
      /* брендинг: флаги по углам крыши */
      if (A('flagi') > .01) [[8, 168], [168, 168], [168, 8]].forEach(([x, y], i) => { const h = 58 * vyh(A('flagi')), a = q.pr(x, y, H0), b = q.pr(x, y, H0 + h), v = j => Math.sin(q.t * 3 + i + j) * 2.2 * q.m, e = 34 * q.m, d = 20 * q.m; c.strokeStyle = B; c.lineWidth = 2.6 * q.m; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); q.poly(c, [b, [b[0] + e / 2, b[1] + v(1)], [b[0] + e, b[1] + v(2)], [b[0] + e, b[1] + d + v(2)], [b[0] + e / 2, b[1] + d + v(1)], [b[0], b[1] + d]], i === 1 ? P.a : P.c[0]); });
    },
    verh(q) {
      const { c, s, P } = q, m = q.m, A = v => s[v] || 0; if (s.metka === undefined) return;
      if (pusto() && KV.im.trim()) { const p = q.pr(88, 88, q.vh); q.birka(p[0], p[1] + 4, q.imyaB(), '#D7FF5A', '#050407', (q.rost - .8) * 3, 9); }
      /* Карты: метка над домом, ответы на отзывы рядом. Есть ярлык с именем - метка стоит на нём */
      if (A('metka') > .01) {
        const a = vyh(A('metka')), p = q.pr(88, 88, q.vh + 6 + (1 - a) * 70 + Math.sin(q.t * 2) * 2), z = q.lim(18 * Math.sqrt(m / .85), 13, 20); p[1] -= A('nad') * (z * (q.imyaB().includes('\n') ? 3.01 : 1.85) + 12); const R = 25 * m, y = p[1] - R * 1.75; c.globalAlpha = Math.min(1, A('metka') * 2); c.beginPath(); c.arc(p[0], y, R, Math.PI * .84, Math.PI * .16); c.lineTo(p[0], p[1]); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7 * m; c.strokeStyle = '#050407'; c.stroke(); c.fillStyle = '#D7FF5A'; c.fill(); c.fillStyle = '#050407'; c.beginPath(); c.arc(p[0], y, R * .4, 0, 7); c.fill();
        if (A('otzyv') > .01) { const w = 86 * m * vyh(A('otzyv')), x = p[0] + R + 12 * m, h = 46 * m; c.globalAlpha = A('otzyv'); pr4(c, x, y - h / 2, w, h, B); q.poly(c, [[x + 1, y - 7 * m], [x - 9 * m, y], [x + 1, y + 7 * m]], B); c.save(); c.beginPath(); c.rect(x, y - h / 2, w, h); c.clip(); const n = q.t * .5 % 4 + 1; [58, 66, 40].forEach((g, i) => pr4(c, x + 10 * m, y - h / 2 + (9 + i * 11) * m, g * m * q.lim(n - i, 0, 1), 5 * m, i ? '#8C8798' : '#5B3DF5')); c.restore(); }
        c.globalAlpha = 1;
      }
      /* концепция: дирижабль с вашим названием */
      if (A('dirizh') > .01) {
        const a = vyh(A('dirizh')), g = Math.min(m * 1.12, 1.4), tel = q.W < 760, x = q.W * (tel ? .77 : .875) + (1 - a) * 420 + Math.sin(q.t * .3) * 14 * g, y = (tel ? 40 : q.H * .13) + Math.sin(q.t * .7) * 4 * g; c.save(); c.translate(x, y); c.scale(g, g);
        q.poly(c, [[74, -8], [112, -34], [112, 34], [74, 8]], P.c[2]); pr4(c, -22, 34, 44, 14, P.a); c.fillStyle = P.c[1]; c.beginPath(); c.ellipse(0, 0, 100, 38, 0, 0, 7); c.fill(); c.save(); c.clip(); pr4(c, -110, 16, 220, 40, P.c[2]); pr4(c, -110, -50, 220, 28, P.c[0]); c.restore();
        const st = q.strok(), z = q.nadp(st, 138, 32); c.font = '600 ' + z + 'px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.t; st.forEach((w, i) => c.fillText(w, -4, (i - (st.length - 1) / 2) * z + 1)); c.restore();
      }
    }
  };
  schitat();
})();

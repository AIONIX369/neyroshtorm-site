/* Монтажный стол: три куска подряд на одном экране, под ними лента и бегунок.
   На телефоне каждый пример играет сам, один раз, когда входит в экран. При отключённой анимации скрипт ничего не трогает: стоят заставки с обычными кнопками видео. */
(function () {
  'use strict';
  var m = document.querySelector('[data-mont]');
  if (!m || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var R = [].map.call(m.children, function (li) { return { li: li, d: +li.getAttribute('data-d'), v: li.querySelector('video'), l: li.querySelector('.mo-l'), t: 0 }; });
  R.forEach(function (r) { r.v.controls = false; r.v.removeAttribute('controls'); });
  var shir = matchMedia('(min-width: 881px)');

  /* --- Телефон: каждый пример сам по себе --- */
  function odin(r) { r.v.currentTime = 0; var p = r.v.play(); if (p) p.catch(function () { r.v.controls = true; }); }
  var iom = new IntersectionObserver(function (es) {
    if (shir.matches) return;
    es.forEach(function (e) { R.forEach(function (r) { if (r.li.querySelector('.mo-sc') !== e.target) return; if (e.isIntersecting) odin(r); else if (r.v) r.v.pause(); }); });
  }, { threshold: .7 });
  R.forEach(function (r) { var sc = r.li.querySelector('.mo-sc'); iom.observe(sc); sc.addEventListener('click', function () { if (!shir.matches) odin(r); }); });

  /* --- Компьютер: монтажный стол --- */
  var vsego = R.reduce(function (a, r) { r.ot = a; return a + r.d; }, 0);
  var pult = document.createElement('li'); pult.className = 'mo-pult';
  pult.innerHTML = '<button type="button">Пауза</button><input type="range" min="0" max="' + vsego.toFixed(2) + '" step="0.02" value="0" aria-label="Перемотка примеров"><i></i>';
  m.appendChild(pult);
  var kn = pult.children[0], inp = pult.children[1], beg = pult.children[2], tek = -1, T = 0, igr = false, vid = false, pol = false, ruka = false;
  m.classList.add('zhiv');
  function nomer(t) { for (var i = R.length - 1; i > 0; i--) if (t >= R[i].ot - .001) return i; return 0; }
  function vybor(i) {
    if (i === tek) return; if (tek >= 0 && R[tek].v) R[tek].v.pause();
    tek = i; R.forEach(function (r, j) { r.li.classList.toggle('tut', j === i); });
  }
  function begunok() {
    var r = R[tek], b = r.l.getBoundingClientRect(), o = pult.getBoundingClientRect(), q = Math.min(1, (T - r.ot) / r.d);
    beg.style.transform = 'translateX(' + (b.left - o.left + b.width * q).toFixed(1) + 'px)'; beg.classList.toggle('sprava', T > vsego * .9);
    beg.setAttribute('data-t', (T - r.ot).toFixed(1).replace('.', ',') + ' с'); inp.value = T; inp.setAttribute('aria-valuetext', r.li.querySelector('h3').textContent + ', ' + (T - r.ot).toFixed(1).replace('.', ',') + ' секунды');
  }
  function pokaz(t, tyan) {      /* поставить всё на секунду t */
    T = Math.max(0, Math.min(vsego, t)); vybor(nomer(T)); var r = R[tek], x = T - r.ot;
    if (tyan) { if (r.v.readyState < 1) r.v.load(); r.v.currentTime = Math.min(x, r.d - .02); }
    begunok();
  }
  function hod() {
    if (!igr) return;
    var r = R[tek], t;
    if (r.v.paused && !r.v.ended && r.v.readyState > 1) { var p = r.v.play(); if (p) p.catch(function () {}); }
    t = r.v.ended ? r.ot + r.d + .001 : r.ot + Math.min(r.v.currentTime, r.d);
    if (t >= vsego) { pokaz(vsego); igr = false; pol = true; kn.textContent = 'Ещё раз'; return; }
    var i = nomer(t);
    if (i !== tek) { pokaz(R[i].ot, true); R[i].v.play().catch(function () {}); } else { T = t; begunok(); }
    requestAnimationFrame(hod);
  }
  function igray() { if (igr) return; if (T >= vsego - .01) pokaz(0, true); pol = false; igr = true; kn.textContent = 'Пауза'; if (R[tek].v) { var p = R[tek].v.play(); if (p) p.catch(function () {}); } requestAnimationFrame(hod); }
  function stoy(t) { igr = false; if (R[tek].v) R[tek].v.pause(); kn.textContent = t || 'Смотреть'; }
  kn.addEventListener('click', function () { if (igr) { ruka = true; stoy(); } else { ruka = false; igray(); } });
  inp.addEventListener('input', function () { ruka = true; if (igr) stoy(); kn.textContent = 'Смотреть'; pokaz(+inp.value, true); });
  pokaz(0);
  new IntersectionObserver(function (es) {
    vid = es[0].isIntersecting; if (!shir.matches) return;
    if (vid) { R.forEach(function (r) { if (r.v && r.v.preload !== 'auto') { r.v.preload = 'auto'; r.v.load(); } }); if (!ruka && !pol) igray(); } else if (igr) stoy();
  }, { threshold: .6 }).observe(R[0].li.querySelector('.mo-sc'));
  addEventListener('resize', function () { if (shir.matches) begunok(); });
  shir.addEventListener('change', function () { if (igr) stoy(); if (shir.matches) pokaz(T); });
})();

/* ---------- Сцена страницы: экран на углу вашего дома ----------
   Свои состояния: ek экран на стене, rk рекламный ролик, ob ролик-объяснение, zr зрители на площади, tl телефоны, pb прибор на крыше.
   Соседей спереди нет: перед домом площадь, поэтому сцену собираем сами через kvartal(), а не через data-kv. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  if (!window.kvartal) return;
  const TIHO = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = () => innerWidth < 760;
  const N = '#0C0A12', B = '#F4F2FA', TU = '#C9C4D6', R = '#F3A6D8';
  const li = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), eo = t => 1 - Math.pow(1 - t, 4), ei = t => t * t * t, io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const L = 173, U = L * 2, V = 126, Z = 44;                          /* стена, лента экрана целиком, её высота и низ */
  const DOMA = [{ i: 0, j: 0, vy: 1 },
    { i: 1, j: -1, n: 'Кофейня', z: 'chashka', h: 74, pr: 1 }, { i: 0, j: -1, b: [[0, 0, 176, 84, 150], [0, 84, 84, 92, 96]] }, { i: -1, j: -1, b: [[0, 0, 176, 176, 118], [96, 14, 64, 64, 40, 118]] },
    { i: 2, j: -1, b: [[0, 0, 176, 176, 120]] }, { i: 3, j: -1, b: [[0, 0, 176, 90, 150], [0, 90, 176, 86, 90]] }, { i: 2, j: 0, park: 2 }, { i: 3, j: 0, b: [[0, 0, 176, 176, 96]] }, { i: 3, j: 1, b: [[0, 0, 176, 176, 70]] }, { i: 1, j: -2, b: [[0, 0, 176, 176, 160]] }, { i: 2, j: -2, b: [[0, 0, 176, 176, 190]] }, { i: 3, j: -2, b: [[0, 0, 176, 176, 150]] }, { i: 0, j: -2, b: [[0, 0, 176, 176, 170]] }];
  const pryam = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const mnog = (c, a, f) => { c.fillStyle = f; c.beginPath(); a.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
  const krug = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const figura = (c, x, y, f) => { c.strokeStyle = f; c.lineCap = 'round'; c.lineWidth = 17; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x, y - 33); c.stroke(); krug(c, x, y - 53, 9.5, f); };
  const korobka = (c, x, y, w, h, f, l) => { pryam(c, x - w / 2, y - h, w, h, f); pryam(c, x - w * .1, y - h, w * .2, h, l); };

  /* Название или слово целиком на одной стене экрана */
  function slovo(q, st, x, w, max, k, f) {
    const c = q.c, r = q.nadp(st, w, max); c.font = `600 ${r}px Onest,Arial`; c.fillStyle = f; c.textBaseline = 'middle'; c.save(); c.beginPath(); c.rect(x - 6, 0, w + 24, V); c.clip();
    st.forEach((a, i) => c.fillText(a, x, V / 2 + (i - (st.length - 1) / 2) * r * 1.02 + r * .05 + V * (1 - eo(li(k, i * .12, .8 + i * .12))))); c.restore();
  }
  function furgon(q, x, y) {
    const c = q.c, P = q.P;
    mnog(c, [[x, y - 66], [x + 86, y - 66], [x + 86, y - 8], [x, y - 8]], P.c[1]); mnog(c, [[x + 88, y - 50], [x + 106, y - 50], [x + 118, y - 30], [x + 118, y - 8], [x + 88, y - 8]], P.c[2]); mnog(c, [[x + 94, y - 45], [x + 103, y - 45], [x + 112, y - 30], [x + 94, y - 30]], B);
    pryam(c, x + 24, y - 56, 34, 34, P.a); c.font = '600 29px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.b; c.fillText(q.bukva(), x + 41, y - 38); c.textAlign = 'left';
    [22, 98].forEach(d => { krug(c, x + d, y - 8, 10, N); krug(c, x + d, y - 8, 4, TU); });
  }
  /* Ролик-объяснение, 10 секунд: человек с горой коробок, приезжает фургон, название */
  function zadacha(q, t) {
    const c = q.c, G = 106; pryam(c, 0, 0, U, V, TU); [[8, 40, 38], [52, 26, 56], [200, 34, 48], [240, 52, 30], [300, 38, 62]].forEach(a => pryam(c, a[0], G - a[2], a[1], a[2], '#B9B2CA')); pryam(c, 0, G, U, V - G, '#A7A0B7');
    const x = 20 + 72 * io(li(t, 0, 2.5)), ka = 1 - li(t, 2.3, 3), fx = 178 + 200 * Math.pow(1 - li(t, 2.6, 3.8), 3) + 260 * ei(li(t, 5.2, 6.4));
    figura(c, x, G + Math.abs(Math.sin(t * 7)) * -2 * ka, N);
    for (let i = 0; i < 4; i++) { const k = io(li(t, 3.8 + (3 - i) * .24, 4.4 + (3 - i) * .24)); if (k >= 1) continue; const sx = x + 27 + Math.sin(t * 2.6 + i * .5) * i * 2.2 * ka, sy = G - 20 - i * 19; korobka(c, sx + (fx + 22 - sx) * k, sy + (G - 24 - sy) * k - Math.sin(k * Math.PI) * 26, 28, 18, i % 2 ? B : R, i % 2 ? R : B); }
    furgon(q, fx, G); return fx;
  }
  function obyasnenie(q, t) {
    const c = q.c, P = q.P; if (t < 6.4) { const fx = zadacha(q, t), k = io(li(t, 5.35, 6.2)); if (k > 0) pryam(c, 180 * (1 - k), 0, (k < 1 ? fx + 4 : U + 1) - 180 * (1 - k), V, P.c[1]); if (k > 0 && k < 1) furgon(q, fx, 106); }
    if (t >= 6.2) {
      pryam(c, 0, 0, U, V, P.c[1]); slovo(q, q.strok(), 14, L - 28, 54, t - 6.2, P.t);
      const k = eo(li(t, 6.4, 7.3)); c.save(); c.translate(L * 1.5, V / 2); c.rotate((k - 1) * Math.PI / 2); c.scale(k, k); pryam(c, -40, -40, 80, 80, P.a); c.fillStyle = P.b; c.font = '600 66px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.bukva(), 0, 4); c.textAlign = 'left'; c.restore();
      if (t > 9.4) { c.save(); c.beginPath(); c.rect(0, 0, U * io(li(t, 9.4, 10)), V); c.clip(); zadacha(q, 0); c.restore(); }
    }
  }
  /* Рекламный ролик, 6,4 секунды: одно предложение и одно действие */
  function reklama(q, t) {
    const c = q.c, P = q.P, k = io(li(t, 2.9, 3.4)) * (1 - io(li(t, 6, 6.4)));
    pryam(c, 0, 0, U, V, R); c.save(); c.translate(L / 2, 66); c.fillStyle = q.mix(R, '#FFFFFF', .45); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * .16; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 330, Math.sin(a) * 330); c.lineTo(Math.cos(a + .26) * 330, Math.sin(a + .26) * 330); c.fill(); }
    const m = .4 + .6 * eo(li(t, 0, .8)), o = io(li(t, .9, 1.6)); c.scale(m, m); pryam(c, -17, -6 - 34 * o, 34, 34, P.c[1]); c.fillStyle = P.t; c.font = '600 28px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.bukva(), 0, 12 - 34 * o); c.textAlign = 'left'; pryam(c, -40, -4, 80, 50, N); pryam(c, -6, -4, 12, 50, B); c.save(); c.translate(-44, -4); c.rotate(-1.9 * o); pryam(c, 0, -12, 88, 12, N); c.restore(); c.restore();
    [0, 1, 2].forEach(i => korobka(c, L + 34 + i * 52, 112 + 130 * (1 - eo(li(t, 1 + i * .14, 1.8 + i * .14))) * -1, 40, 34 + (i % 2) * 16, i % 2 ? P.c[1] : N, i % 2 ? P.a : B));
    if (k > 0) { c.save(); c.beginPath(); c.rect(0, 0, U, V * k); c.clip(); pryam(c, 0, 0, U, V, P.c[1]); slovo(q, ['Заходите'], 14, L - 28, 54, t - 3, P.t);
      const y = TIHO ? 0 : ((t * 1.1) % 1) * 126; [-126, 0, 126].forEach(d => { const a = L * 1.5, g = 20 + d + y; mnog(c, [[a - 13, g], [a + 13, g], [a + 13, g + 40], [a + 38, g + 40], [a, g + 82], [a - 38, g + 40], [a - 13, g + 40]], P.a); }); c.restore(); }
  }
  function tablica(q) { const c = q.c, P = q.P, a = [B, P.a, R, P.c[0], P.c[1], '#5C5769', '#2E293C', N]; a.concat(a).forEach((f, i) => pryam(c, i * U / 16, 0, U / 16 + 1, V, f)); pryam(c, 0, V - 26, U, 26, '#17141F'); }

  /* Что сейчас на экране и какого цвета от него свет на площади */
  function kino(q) {
    const s = q.s, v = (s.ob || 0) > .5 ? 'ob' : (s.rk || 0) > .5 ? 'rk' : q.kin && (s.tl || 0) + (s.pb || 0) > .01 ? q.kin : 'tb'; if (q.kin !== v) { q.kin = v; q.kt = q.t; }
    const D = v === 'ob' ? 10 : 6.4, t = TIHO ? (v === 'ob' ? 8.4 : 5) : (q.t - q.kt) % D, P = q.P;
    return { v, t, D, svet: v === 'tb' ? '#8C8798' : v === 'rk' ? q.mix(R, P.c[0], io(li(t, 2.9, 3.4)) * (1 - io(li(t, 6, 6.4)))) : q.mix(TU, P.c[0], io(li(t, 5.3, 6.3)) * (1 - io(li(t, 9.4, 10)))) };
  }
  function lenta(q, k) { k.v === 'ob' ? obyasnenie(q, k.t) : k.v === 'rk' ? reklama(q, k.t) : tablica(q); if (k.v !== 'tb') { pryam(q.c, 0, V - 5, U, 5, 'rgba(5,4,7,.45)'); pryam(q.c, 0, V - 5, U * k.t / k.D, 5, '#FFFFFF'); } }

  /* Зрители: подходят, стоят у экрана, уходят, на их место приходят другие */
  const ZR = [[22, 214], [52, 236], [84, 210], [112, 244], [140, 216], [70, 268], [18, 262], [150, 262], [226, 262], [214, 206], [226, 178], [206, 140], [240, 128], [212, 98], [262, 92], [226, 62], [252, 40], [208, 24], [284, 66], [112, 290], [290, 118], [72, 296]].map((a, i) => ({ x: a[0], y: a[1], f: i * 2.399 % 6, z: i * .618 % 1, c: [B, R, '#8C8798', B, N, TU][i % 6] })).sort((a, b) => a.x + a.y - b.x - b.y);
  function zriteli(q) {
    const s = q.s, c = q.c, k = s.zr || 0; if (k < .01) return; const T = 26, tl = s.tl || 0;
    ZR.forEach((z, i) => {
      const f = TIHO ? .5 : (q.t / T + z.z) % 1, pr = f < .13 ? 1 - eo(f / .13) : 0, uh = f > .88 ? ei((f - .88) / .12) : 0, d = Math.max(pr, 1 - k) * 150 + uh * 170, bok = z.x < z.y;
      const x = z.x - (bok ? (uh ? 1 : 1) * d : 0), y = z.y - (bok ? 0 : d), id = pr > .02 || uh > 0;
      q.chel(x, y, id ? q.t * 7 + z.f : 0, z.c, Math.min(1, k * 1.5) * (1 - Math.max(pr, uh) * .9));
      if (tl > .02 && !id) { const g = q.pr(x, y, 15), m = q.m; c.globalAlpha = tl; pryam(c, g[0] + 3.4 * m, g[1] - 4 * m, 5 * m, 8.6 * m, (i + Math.floor(q.t * 1.3 + z.z * 7)) % 3 ? '#FFFFFF' : R); c.globalAlpha = 1; }
    });
  }

  /* Вертикальный ролик в телефоне: 90 на 160 */
  function klip(q, n, t) {
    const c = q.c, P = q.P;
    if (n === 0) { pryam(c, 0, 0, 90, 160, P.c[1]); c.strokeStyle = B; c.lineCap = 'butt'; c.lineWidth = 58; c.beginPath(); c.moveTo(42, 172); c.lineTo(42, 104); c.stroke(); krug(c, 42, 66 + Math.sin(t * 3) * 1.4, 22, B); pryam(c, 34, 74 + Math.sin(t * 3) * 1.4, 16, 2 + Math.abs(Math.sin(t * 9)) * 5, N);
      const w = [[44, 26], [30, 40], [52, 18]][Math.floor(t * .9) % 3], k = eo(li(t * .9 % 1, 0, .3)); pryam(c, 8, 112, (w[0] + w[1] + 6) * k, 26, N); c.fillStyle = '#fff'; c.fillRect(13, 121, w[0] * k, 8); c.fillStyle = P.a; c.fillRect(13 + w[0] + 5, 121, Math.max(0, w[1] - 10) * k, 8); }
    if (n === 1) { const k = io(li(t % 4, .4, 1.3)) * (1 - io(li(t % 4, 3.3, 3.9))); pryam(c, 0, 0, 90, 160, B); c.save(); c.translate(45, 92); c.rotate(Math.sin(t * .8) * .05); pryam(c, -15, -14 - 44 * k, 30, 30, P.c[1]); c.fillStyle = P.t; c.font = '600 25px Onest,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.bukva(), 0, 2 - 44 * k); c.textAlign = 'left'; pryam(c, -30, -8, 60, 46, N); pryam(c, -5, -8, 10, 46, B); c.save(); c.translate(-33, -8); c.rotate(-1.9 * k); pryam(c, 0, -10, 66, 10, N); c.restore(); c.restore(); }
    if (n === 2) { const k = .5 + .42 * Math.sin(t * 1.1); const d = (f, o, r) => { pryam(c, 0, 0, 90, 160, f); pryam(c, 16, 52, 58, 78, o); for (let i = 0; i < 9; i++) pryam(c, 23 + i % 3 * 17, 60 + Math.floor(i / 3) * 18, 10, 11, r); pryam(c, 38, 112, 14, 18, N); }; d('#8C8798', '#5C5769', '#8C8798'); c.save(); c.beginPath(); c.rect(0, 0, 90 * k, 160); c.clip(); d(R, P.c[1], P.a); c.restore(); pryam(c, 90 * k - 1.5, 0, 3, 160, '#FFFFFF'); }
    pryam(c, 79, 84, 6, 6, '#FFFFFF'); krug(c, 82, 101, 3.4, '#FFFFFF'); mnog(c, [[79, 111], [86, 115], [79, 119]], '#FFFFFF');
    pryam(c, 0, 156, 90, 4, 'rgba(5,4,7,.4)'); pryam(c, 0, 156, 90 * (t % 5 / 5), 4, '#FFFFFF');
  }
  function telefony(q, k) {
    const c = q.c, m = q.m, h = (mob() ? 128 : 112) * m, w = h * .5625, n = N;
    [[72, 296], [226, 262], [284, 66]].forEach((a, i) => {
      const e = eo(li(k, .1 + i * .16, .6 + i * .16)); if (e < .02) return; const g = q.pr(a[0], a[1], 24), r = 3.4 * m, H = q.H, x = q.lim(g[0] - w / 2, r + 4, q.W - w - r - 4), y = Math.min(g[1] - 9 * m, H - 14) - h;
      c.save(); c.globalAlpha = Math.min(1, e * 2); c.translate(g[0], g[1]); c.scale(e, e); c.translate(-g[0], -g[1]);
      c.fillStyle = n; c.fillRect(x - r, y - r, w + 2 * r, h + 2 * r); c.beginPath(); c.moveTo(g[0] - 6 * m, y + h + r - .5); c.lineTo(g[0] + 6 * m, y + h + r - .5); c.lineTo(g[0], y + h + r + 7 * m); c.fill(); c.strokeStyle = '#6B6577'; c.lineWidth = 1.5; c.strokeRect(x - r, y - r, w + 2 * r, h + 2 * r);
      c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(w / 90, h / 160); klip(q, i, (TIHO ? 2 : q.t) + i * 1.7); c.restore();
    });
  }

  /* Прибор на крыше: поворачивается и раскрывается по слоям, как в 3D-иллюстрации */
  function prizma(q, z, h, rad, u, f) {
    const c = q.c, n = rad.length, p = rad.map((r, i) => [88 + Math.cos(u + i * 2 * Math.PI / n) * r, 88 + Math.sin(u + i * 2 * Math.PI / n) * r]);
    p.map((a, i) => { const b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return { a, b, nx: dy / d, ny: -dx / d, g: a[0] + a[1] + b[0] + b[1] }; }).filter(e => e.nx + e.ny > .001).sort((a, b) => a.g - b.g)
      .forEach(e => { const F = q.mix(f, N, .08 + .34 * q.lim((e.nx - e.ny) / 2 + .5, 0, 1)), Q = [q.pr(e.a[0], e.a[1], z + h), q.pr(e.b[0], e.b[1], z + h), q.pr(e.b[0], e.b[1], z), q.pr(e.a[0], e.a[1], z)]; q.poly(c, Q, F); c.strokeStyle = F; c.lineWidth = .8; c.stroke(); });
    q.poly(c, p.map(a => q.pr(a[0], a[1], z + h)), q.mix(f, '#FFFFFF', .25));
  }
  const kr = (n, r) => Array(n).fill(r), zub = [...Array(48)].map((_, i) => i % 4 < 2 ? 50 : 40);
  function pribor(q, k) {
    const P = q.P, T = 8, f = TIHO ? .5 : (q.t % T) / T, o = io(li(f, .1, .32)) * (1 - io(li(f, .76, .95))), u = q.t * .45 + .5, e = eo(k); let z = q.vh + 2; q.c.globalAlpha = Math.min(1, k * 3);
    [[9, kr(4, 78), '#5C5769', u], [18, kr(28, 44), P.c[0], u], [9, zub, P.a, -u], [22, kr(24, 27), B, u], [7, kr(28, 38), R, u], [12, kr(4, 20), P.c[1], -u]].forEach(a => { prizma(q, z, a[0] * e, a[1].map(r => r * e), a[3], a[2]); z += (a[0] + 14 * o) * e; }); q.c.globalAlpha = 1;
  }

  window.KV.dop = {
    zem(q) {
      const s = q.s, e = s.ek || 0; if (e < .02) return; const k = kino(q), p = q.pr, d = 118 * e;
      q.poly(q.c, [p(4, 187), p(4 - d * .5, 187 + d), p(187 + d, 187 + d), p(187 + d, 4 - d * .5), p(187, 4), p(187, 187)], q.mix(q.T.lot, k.svet, .34 * e));
    },
    dom(q) {
      const s = q.s, e = s.ek || 0, c = q.c, p = q.pr;
      if (e > .02) {
        const zt = Z + V + 4, zb = zt - (V + 8) * eo(e), k = kino(q);
        q.poly(c, [p(5, 176, zt), p(5, 181, zt), p(181, 181, zt), p(181, 5, zt), p(176, 5, zt), p(176, 176, zt)], '#6B6577'); q.poly(c, [p(5, 181, zt), p(181, 181, zt), p(181, 181, zb), p(5, 181, zb)], N); q.poly(c, [p(181, 181, zt), p(181, 5, zt), p(181, 5, zb), p(181, 181, zb)], N);
        for (const g of [0, 1]) { c.save(); g ? q.naR(181, 181, zt - 4) : q.naL(8, 181, zt - 4); c.beginPath(); c.rect(0, 0, L + (g ? 0 : .4), Math.max(0, zt - zb - 8)); c.clip(); if (g) c.translate(-L, 0); lenta(q, k); c.restore(); }
      }
      if (s.ek !== undefined && (s.pb || 0) < .3 && q.vh > 90) q.poly(c, [p(126, 50, q.vh), p(41, 73, q.vh), p(103, 135, q.vh)], q.mix(q.mix(q.T.v0[0], q.P.c[0], s.v), '#FFFFFF', .3));   /* знак «смотреть» на крыше */
      if ((s.pb || 0) > .02) pribor(q, s.pb);
      zriteli(q);
    },
    verh(q) {
      const s = q.s; if (s.ek === undefined) return; if ((s.tl || 0) > .02) telefony(q, s.tl);
      if (q.rost > .8) { const g = q.pr(12, 12, q.vh); q.birka(g[0], g[1] + 2, window.KV.imya().trim() || 'это вы', '#D7FF5A', '#050407', (1 - (s.pb || 0) * 2) * Math.min(1, (q.rost - .8) * 3), 9); }
    }
  };

  function scena(cv, sost, x, niz) {
    return window.kvartal(cv, { tema: 'temno', bezbirki: 1, doma: DOMA, lyudi: mob() ? 12 : 22, gosti: +cv.dataset.gosti || 0, pole: cv.closest('section'), vid: (a, b, w) => mob() ? 1 : (a - w * .5) / 90,
      kadr: (w, h) => { if (mob()) { const m = Math.min(w / 340, (h - 34) / 384); return [m, w * .5, 34 + 266 * m]; } const m = Math.min(w * 1.76 / 1440, (h - niz) / 420); return [m, w * (w > 1600 ? .735 : x), 48 + 268 * m]; } });
  }
  const g = document.querySelector('[data-ekran="geroy"]'), sh = document.querySelector('[data-ekran="shagi"]');
  if (g) { const k = scena(g, 0, .716, 122), s = JSON.parse(g.dataset.sost); k.sost({ r: .52 }); if (TIHO) k.sost(s, 1); else setTimeout(() => k.sost(s), 700); }
  if (sh) {
    const k = scena(sh, 0, .715, 70), a = [...sh.closest('section').querySelectorAll('[data-shag]')];
    KV.shagi(a, q => k.sost(JSON.parse(q.dataset.shag)));
  }
});

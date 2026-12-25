/* Нейрошторм: меню, статус связи и анимация знака. Разрез и сдвиг слов убраны 24.12.2026 */
(function () {
  'use strict';
  var d = document, w = window, tiho = w.matchMedia('(prefers-reduced-motion: reduce)');
  function vse(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function span(cls, t) {
    var s = d.createElement('span'); s.className = cls;
    if (cls === 'n') { s.setAttribute('data-t', t); s.setAttribute('aria-hidden', 'true'); }
    return s;
  }

  /* --- Меню --- */
  var b = d.querySelector('.burger'), m = d.getElementById('menyu');
  if (b && m) {
    var menyu = function (o) { m.hidden = !o; b.setAttribute('aria-expanded', o); b.textContent = o ? 'Закрыть' : 'Меню'; d.documentElement.style.overflow = o ? 'hidden' : '';
      vse('main, footer, .prizyv').forEach(function (e) { e.inert = o; }); };   /* под открытым меню Tab не ходит */
    b.addEventListener('click', function () { menyu(m.hidden); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) menyu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { menyu(false); b.focus(); } });
    w.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) menyu(false); });
  }

  /* --- Когда ответим: московское время, будни, праздники из статьи 112 ТК --- */
  (function () {
    var el = vse('[data-status]');
    var P = { '1-1': 1, '1-2': 1, '1-3': 1, '1-4': 1, '1-5': 1, '1-6': 1, '1-7': 1, '1-8': 1, '2-23': 1, '3-8': 1, '5-1': 1, '5-9': 1, '6-12': 1, '11-4': 1 };
    /* переносы: на 2026 год постановление № 1466, на 2027-й № 1187 от 17.09.2026, и понедельники после праздников, выпавших на выходные. Раз в год дописать */
    var PER = { '2026-12-31': 1, '2027-2-22': 1, '2027-5-3': 1, '2027-5-10': 1, '2027-6-14': 1, '2027-11-5': 1, '2027-12-31': 1 };
    var D = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
    var M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var t = new Date(Date.now() + 3 * 36e5);   /* дальше читаем как UTC */
    function rab(x) { var n = x.getUTCDay(), k = (x.getUTCMonth() + 1) + '-' + x.getUTCDate(); return n > 0 && n < 6 && !P[k] && !PER[x.getUTCFullYear() + '-' + k]; }
    /* следующий рабочий день словами */
    function sled() {
      var x = new Date(+t), i = 0;
      do { x = new Date(+x + 864e5); i++; } while (!rab(x));
      return i === 1 ? 'завтра' : i < 7 ? D[x.getUTCDay()] : x.getUTCDate() + ' ' + M[x.getUTCMonth()];
    }
    var min = t.getUTCHours() * 60 + t.getUTCMinutes(), s;
    if (rab(t) && min < 21 * 60) s = min >= 9 * 60 ? 'Сейчас можно позвонить' : 'Напишите сейчас - ответим сегодня до 21:00';
    else {
      s = 'Напишите сейчас - ответим ' + sled();
    }
    w.SVYAZ = { t: t, min: min, rab: rab(t), sled: sled() };   /* этим же пользуются «Контакты» */
    el.forEach(function (e) { e.textContent = s; });
  })();

  /* --- Подробности раздела на телефоне: section[data-svern="надпись на кнопке"], прячем [data-tel].
     Ссылка на сам раздел или внутрь спрятанного раскрывает его, и повторное нажатие тоже. То же с вопросом в details --- */
  (function () {
    var rz = [];
    vse('[data-svern]').forEach(function (s) {
      var ch = vse('[data-tel]', s); if (!ch.length) return;
      var k = d.createElement('button'), t = s.getAttribute('data-svern');
      k.type = 'button'; k.className = 'kn svern-kn';
      function sost(o) { s.classList.toggle('svern', !o); k.setAttribute('aria-expanded', o); k.textContent = o ? 'Свернуть' : t; }
      k.addEventListener('click', function () { sost(s.classList.contains('svern')); });
      ch[0].parentNode.insertBefore(k, ch[0]); sost(false); rz.push({ s: s, sost: sost });
    });
    function raskryt(h) {
      var e = h.length > 1 && d.getElementById(h.slice(1)), da = false;
      if (e) rz.forEach(function (r) { if (r.s.classList.contains('svern') && (r.s === e || (r.s.contains(e) && e.closest('[data-tel]')))) { r.sost(true); da = true; } });
      if (e && e.tagName === 'DETAILS' && !e.open) da = e.open = true;
      return da ? e : null;
    }
    d.addEventListener('click', function (ev) { var a = ev.target.closest('a[href*="#"]'); if (a && a.pathname === location.pathname) raskryt(a.hash); });
    w.addEventListener('hashchange', function () { var e = raskryt(location.hash); if (e) e.scrollIntoView(); });
    var e0 = raskryt(location.hash); if (e0) e0.scrollIntoView({ behavior: 'instant' });
  })();

  /* --- Сравнение двух картинок --- */
  vse('.sravn > input').forEach(function (i) {
    var f = function () { i.parentNode.style.setProperty('--x', i.value + '%'); };
    i.addEventListener('input', f); f();
  });
})();

/* Мелочи страниц «Проверка», «Вопросы», «Контакты»: копирование, раскрытие вопроса по якорю, время ответа. Без скрипта всё читается. */
(function () {
  'use strict';
  var d = document, w = window;

  /* Скопировать адрес или заготовку сообщения */
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kop]'); if (!b) return;
    var t = b.getAttribute('data-kop').replace(/\\n/g, '\n'), bylo = b.textContent;
    function gotovo(ok) { b.textContent = ok ? 'Скопировано' : t; if (ok) setTimeout(function () { b.textContent = bylo; }, 2000); }
    function zapas() {
      var x = d.createElement('textarea'); x.value = t; x.setAttribute('readonly', ''); x.style.cssText = 'position:fixed;top:0;opacity:0';
      d.body.appendChild(x); x.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (err) {} x.remove(); gotovo(ok);
    }
    if (w.navigator.clipboard && w.isSecureContext) w.navigator.clipboard.writeText(t).then(function () { gotovo(true); }, zapas); else zapas();
  });

  /* Ссылка на вопрос сразу открывает ответ */
  function otkryt() {
    var e = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (e && e.tagName === 'DETAILS' && !e.open) { e.open = true; e.scrollIntoView(); }
  }
  w.addEventListener('hashchange', otkryt); otkryt();

  /* Сутки на странице контактов: где мы сейчас по московскому времени */
  var S = w.SVYAZ; if (!S) return;   /* время, праздники и следующий рабочий день считает prorez.js */
  var t = S.t, min = S.min, zvonok = S.rab && min >= 540 && min < 1260;
  var s = d.querySelector('.sutki');
  if (s) {
    s.style.setProperty('--sh', (min / 14.4).toFixed(2)); s.classList.add('idet');
    if (min > 1140) s.classList.add('pozdno');
    s.querySelector('.s-chas').textContent = 'Сейчас ' + t.getUTCHours() + ':' + ('0' + t.getUTCMinutes()).slice(-2);
    /* Написали после 21:00: завтра может быть выходной или праздник */
    if (S.rab && S.sled !== 'завтра') { var z = s.querySelector('.zav > span'); z.textContent = S.sled; z.setAttribute('data-k', S.sled.replace('понедельник', 'пн')); }
    if (!S.rab) { s.classList.add('vyhodnoy'); s.querySelector('.s-chas').textContent = 'Сегодня выходной, ответим ' + S.sled; }
  }
  /* В часы звонков первым стоит телефон, в остальное время - Telegram */
  var k = d.querySelector('[data-poryadok]');
  if (k && zvonok) {
    var tel = k.querySelector('[href^="tel:"]'), tg = k.querySelector('[data-tg]');
    k.insertBefore(tel, k.firstChild); tel.classList.remove('vtor'); tg.classList.add('vtor');
  }
})();

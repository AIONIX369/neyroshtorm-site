/* Записи экрана на страницах сайтов. Без скрипта у видео обычные кнопки браузера.
   [data-sam] - проигрывается один раз, когда целиком вошла в экран. Остальные - по нажатию. За экраном - пауза. */
(function () {
  'use strict';
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.zapis video').forEach(function (v) {
    var f = v.closest('.zapis'), b = document.createElement('button');
    v.controls = false; b.type = 'button'; b.className = 'z-kn'; b.textContent = 'Смотреть запись';
    v.insertAdjacentElement('afterend', b);
    function pusk() { var p = v.play(); if (p) p.catch(function () {}); }
    b.addEventListener('click', function () { if (v.paused) { if (v.ended) v.currentTime = 0; pusk(); } else v.pause(); });
    v.addEventListener('play', function () { b.textContent = 'Остановить'; });
    v.addEventListener('pause', function () { b.textContent = v.ended ? 'Ещё раз' : 'Дальше'; });
    v.addEventListener('ended', function () { b.textContent = 'Ещё раз'; });
    if (!window.IntersectionObserver) return;
    var byl = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { if (!v.paused) v.pause(); return; }
        if (e.intersectionRatio > .85 && !byl && !tiho && f.hasAttribute('data-sam')) { byl = true; pusk(); }
      });
    }, { threshold: [0, .9] }).observe(v);
  });
})();

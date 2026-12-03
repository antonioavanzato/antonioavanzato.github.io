/* «Приложения»: фильтр по типу и листание экранов в карточках */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(document.querySelectorAll('.ap-card'));

  /* листание экранов: точки + автопрокрутка, пока карточка видна */
  var T = 4500;
  cards.forEach(function (card) {
    var shots = card.querySelectorAll('.ap-shot'), dots = card.querySelectorAll('.ap-dot');
    if (shots.length < 2) return;
    var cur = 0, timer = null, visible = false, touched = false;
    card.style.setProperty('--ap-t', T + 'ms');
    function show(i) {
      cur = (i + shots.length) % shots.length;
      for (var k = 0; k < shots.length; k++) {
        var on = k === cur;
        shots[k].classList.toggle('is-on', on);
        if (on) shots[k].removeAttribute('aria-hidden'); else shots[k].setAttribute('aria-hidden', 'true');
        dots[k].classList.toggle('is-on', on);
        dots[k].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    function stop() { clearTimeout(timer); timer = null; card.classList.remove('is-auto'); }
    function run() {
      stop();
      if (reduce || touched || !visible || card.classList.contains('is-hidden')) return;
      card.classList.remove('is-auto'); void card.offsetWidth; card.classList.add('is-auto');
      timer = setTimeout(function () { show(cur + 1); run(); }, T);
    }
    card._apRun = run;
    [].forEach.call(dots, function (d, i) {
      d.addEventListener('click', function () { touched = true; stop(); show(i); });
    });
    /* свайп по экрану на телефоне */
    var x0 = null, frame = card.querySelector('.ap-frame');
    frame.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    frame.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { touched = true; stop(); show(cur + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting; visible ? run() : stop();
      }, { threshold: 0.45 }).observe(card);
    }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : run(); });
  });

  function flip() { var n = 0; cards.forEach(function (c) { if (!c.classList.contains('is-hidden')) { c.classList.toggle('is-flip', n % 2 === 1); n++; } }); }
  flip();

  /* фильтр */
  var chips = [].slice.call(document.querySelectorAll('.ap-chip'));
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-f');
      chips.forEach(function (o) { var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      cards.forEach(function (card) {
        var hide = f !== 'all' && card.getAttribute('data-type') !== f;
        card.classList.toggle('is-hidden', hide);
        card.classList.remove('is-show');
        if (!hide) { card.classList.add('is-in'); if (!reduce) { void card.offsetWidth; card.classList.add('is-show'); } }
        if (card._apRun) card._apRun();
      });
      flip();
    });
  });
})();

/* блоки 01 и 03: заголовок и карточки проявляются одной волной, как только блок вошёл в экран,
   а не по одному, когда каждая высокая карточка дойдёт до своей точки (на телефоне это выглядело рвано) */
(function () {
  if (!('IntersectionObserver' in window)) return;
  [].forEach.call(document.querySelectorAll('.ap-kinds, .ap-price'), function (sec) {
    var els = [].slice.call(sec.querySelectorAll('[data-hz]'));
    els.forEach(function (el, i) { el.style.setProperty('--d', i); });
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      requestAnimationFrame(function () { els.forEach(function (el) { el.classList.add('is-in'); }); });
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(sec.querySelector('.hz-label') || sec);
  });
})();

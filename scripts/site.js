/* ============================================================
   AVANZATO — shared behaviour (Editorial build)
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- запрет зума на мобильных ---------- */
  // Safari на iOS игнорирует user-scalable=no в meta viewport, поэтому гасим
  // жесты масштабирования вручную: пинч и двойной тап.
  (function () {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
      // и на window, и на document: Safari доставляет жест по-разному
      // в зависимости от того, на каком элементе он начался
      window.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
      document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
      document.documentElement.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
    });
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
    // двойной тап: гасим только повторное касание в ту же точку —
    // быстрые тапы по разным кнопкам продолжают работать
    var lastTime = 0, lastX = 0, lastY = 0;
    document.addEventListener('touchend', function (e) {
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var now = Date.now();
      if (now - lastTime <= 350 && Math.abs(t.clientX - lastX) < 30 && Math.abs(t.clientY - lastY) < 30) {
        e.preventDefault();
      }
      lastTime = now; lastX = t.clientX; lastY = t.clientY;
    }, { passive: false });
    document.addEventListener('touchmove', function (e) {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  })();

  /* ---------- chrome ---------- */
  // Ссылка «к содержимому»: не видна, пока на неё не встанут табом,
  // и идёт первой в DOM. Меню сайта строит scripts/champagne.js.
  (function () {
    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#main';
    skip.textContent = 'Перейти к содержимому';
    document.body.insertBefore(skip, document.body.firstChild);
  })();
  var ambientEl = document.querySelector('.ambient');

  function onScrollProgress() {
    var h = document.documentElement;
    // мягкий параллакс фона: золотистые пятна смещаются медленнее скролла → ощущение глубины
    if (ambientEl && !reduceMotion) {
      ambientEl.style.transform = 'translate3d(0,' + (h.scrollTop * 0.08).toFixed(1) + 'px,0)';
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollProgress(); ticking = false; });
  }

  /* ---------- reveal ---------- */

  function setupReveal() {
    var els = [].slice.call(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in');  io.unobserve(en.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var firstScreen = [];
    els.forEach(function (e) {
      // контент первого экрана проявляем сразу, не дожидаясь IntersectionObserver,
      // чтобы заголовки не «зависали» невидимыми; остальное — по скроллу
      if (e.getBoundingClientRect().top < vh * 0.9) { firstScreen.push(e); }
      else { io.observe(e); }
    });
    if (firstScreen.length) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { firstScreen.forEach(function (e) { e.classList.add('in'); }); });
      });
    }
  }

  /* ---------- word-by-word reveal ---------- */
  function wrapWords(root) {
    var idx = { n: 0 };
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var parts = ch.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (p === '') return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.textContent = p;
            inner.style.transitionDelay = (idx.n * 0.045).toFixed(3) + 's';
            idx.n++; w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') {
          walk(ch);
        }
      });
    })(root);
  }
  function setupWordReveal() {
    var els = [].slice.call(document.querySelectorAll('[data-anim="words"]'));
    if (!els.length) return;
    els.forEach(function (el) { if (!el._wr) { el._wr = true; wrapWords(el); } el.classList.add('words-ready'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    els.forEach(function (e) { io.observe(e); });
  }

    /* ---------- page transition ---------- */
  function setupPageTransition() {
    if (reduceMotion) return;
    // браузер умеет нативные переходы между страницами (@view-transition в CSS) —
    // JS-шторка не нужна, иначе получится двойная анимация
    if (window.PageRevealEvent) return;
    var curtain = document.createElement('div');
    curtain.className = 'page-curtain';
    document.body.appendChild(curtain);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      var href = a.getAttribute('href'); if (!href) return;
      if (a.target === '_blank') return;
      if (href.charAt(0) === '#') return;
      if (/^(https?:|mailto:|tel:)/i.test(href)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      try { sessionStorage.setItem('nav-veil', '1'); } catch (err) {}
      curtain.classList.add('show');
      setTimeout(function () { window.location.href = href; }, 470);
    });
  }

  /* ---------- counters ---------- */
  function setupCounters() {
    var els = [].slice.call(document.querySelectorAll('[data-count]'));
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = parseFloat(el.getAttribute('data-count')), dur = 1400, start = null;
        var prefix = el.getAttribute('data-prefix') || '', suffix = el.getAttribute('data-suffix') || '';
        function step(ts) {
          if (!start) start = ts;
          var t = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + Math.round(to * e).toLocaleString('ru-RU') + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- accordion ---------- */
  function setupAccordion() {
    document.querySelectorAll('[data-acc]').forEach(function (item) {
      var btn = item.querySelector('.acc-q'), panel = item.querySelector('.acc-a');
      if (!btn || !panel) return;
      btn.addEventListener('click', function () {
        var open = !item.classList.contains('open');
        document.querySelectorAll('[data-acc].open').forEach(function (o) {
          if (o !== item) { o.classList.remove('open'); o.querySelector('.acc-q').setAttribute('aria-expanded', 'false');  }
        });
        item.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }

  /* ---------- magnetic buttons ---------- */
  function setupMagnetic() {
    if (reduceMotion) return;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('.btn').forEach(function (btn) {
      var strength = 16;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var mx = e.clientX - r.left - r.width / 2;
        var my = e.clientY - r.top - r.height / 2;
        btn.style.transition = 'transform .1s linear';
        btn.style.transform = 'translate(' + (mx / r.width * strength).toFixed(1) + 'px,' + (my / r.height * strength).toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
        btn.style.transform = '';
      });
    });
  }

  /* ---------- init ---------- */
  function setYear() {
    var y = String(new Date().getFullYear());
    document.querySelectorAll('.js-year').forEach(function (el) { el.textContent = y; });
  }

  function init() {
    // встречная шторка (класс ставится инлайн-скриптом в <head>):
    // ждём первую отрисовку и мягко её растворяем
    if (document.documentElement.classList.contains('arriving')) {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        document.documentElement.classList.add('arrived');
        setTimeout(function () {
          document.documentElement.classList.remove('arriving', 'arrived');
        }, 600);
      }); });
    }
    setYear();
    setupReveal(); setupWordReveal(); setupCounters(); setupAccordion();
    setupMagnetic(); setupPageTransition();
    onScrollProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

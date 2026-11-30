/* Тема «шампань» для всего сайта: меню на матовом стекле (вставляется на каждой
   странице), сцена первого экрана главной, появление блоков, слова-«огоньки».
   Без библиотек. Подключается на всех страницах. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- сцена: --p от 0 до 1 на первых 100vh ---------- */
  var hx = document.querySelector('.hx');
  if (hx) {
    var desk = window.matchMedia('(min-width: 1024px)');
    var ticking = false, visible = true;
    var update = function () {
      ticking = false;
      if (!desk.matches || reduce) { hx.style.setProperty('--p', '0'); hx.classList.remove('is-works'); return; }
      var r = hx.getBoundingClientRect();
      var range = hx.offsetHeight - window.innerHeight;
      var p = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
      hx.style.setProperty('--p', p.toFixed(4));
      hx.classList.toggle('is-works', p > 0.55);
    };
    var onScroll = function () {
      if (!visible || ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) onScroll(); }).observe(hx);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (desk.addEventListener) desk.addEventListener('change', onScroll);
    update();
  }

  /* ---------- меню: одна разметка на все страницы ---------- */
  var page = document.body.getAttribute('data-page') || '';
  var isHome = page === 'home';
  if (!document.querySelector('.hx-menu-btn')) {
    var items = [
      ['portfolio.html', 'Работы', 'portfolio'],
      ['pricing.html', 'Цены', 'pricing'],
      [isHome ? '#process' : 'index.html#process', 'Процесс', ''],
      ['contacts.html', 'Контакты', 'contacts']
    ];
    if (!isHome) items.unshift(['index.html', 'Главная', 'home']);
    var lis = items.map(function (it, i) {
      var cur = it[2] && it[2] === page ? ' aria-current="page"' : '';
      return '<li style="--i:' + i + '"><a href="' + it[0] + '"' + cur + '><em>0' + (i + 1) + '</em>' + it[1] + '</a></li>';
    }).join('');
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<button type="button" class="hx-menu-btn" aria-expanded="false" aria-controls="hx-nav" aria-label="Открыть меню"><span class="hx-menu-label">Меню</span><span class="hx-burger" aria-hidden="true"><i></i><i></i></span></button>' +
      '<div class="hx-veil" aria-hidden="true"></div>' +
      '<nav class="hx-nav" id="hx-nav" aria-label="Меню сайта" aria-hidden="true">' +
        '<p class="hx-nav-label">Навигация</p><ul>' + lis + '</ul>' +
        '<div class="hx-nav-foot"><a href="https://t.me/avanzato" target="_blank" rel="noopener">Telegram ↗</a><a href="https://avanzato.ru" target="_blank" rel="noopener">Фотопортфолио ↗</a></div>' +
      '</nav>';
    // сразу после ссылки «Перейти к содержимому», чтобы порядок табуляции совпадал с экраном
    var skip = document.querySelector('.skip-link');
    var ref = skip ? skip.nextSibling : document.body.firstChild;
    while (wrap.firstChild) document.body.insertBefore(wrap.firstChild, ref);
  }

  /* ---------- меню ---------- */
  var btn = document.querySelector('.hx-menu-btn');
  var nav = document.getElementById('hx-nav');
  var veil = document.querySelector('.hx-veil');
  if (!btn || !nav) return;
  var label = btn.querySelector('.hx-menu-label');
  var main = document.getElementById('main');

  function focusables() {
    return [].slice.call(nav.querySelectorAll('a[href], button:not([disabled])'));
  }
  function setOpen(open) {
    document.body.classList.toggle('hx-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (label) label.textContent = open ? 'Закрыть' : 'Меню';
    nav.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (main) { if (open) main.setAttribute('inert', ''); else main.removeAttribute('inert'); }
    if (open) {
      var f = focusables()[0];
      if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, reduce ? 0 : 350);
    } else if (nav.contains(document.activeElement)) {
      btn.focus();
    }
  }
  btn.addEventListener('click', function () { setOpen(!document.body.classList.contains('hx-open')); });
  if (veil) veil.addEventListener('click', function () { setOpen(false); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('hx-open')) return;
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key !== 'Tab') return;
    // фокус-ловушка: панель + кнопка закрытия
    var list = focusables().concat(btn);
    var i = list.indexOf(document.activeElement);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
    else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
  });
})();

/* ---------- блоки ниже первого экрана: появление, слова, линия процесса ---------- */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = [].slice.call(document.querySelectorAll('[data-hz]'));
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // разбиваем заголовки на слова, сохраняя <em>; текст остаётся в DOM для SEO
  var heads = [].slice.call(document.querySelectorAll('[data-words]'));
  heads.forEach(function (h) {
    [].slice.call(h.childNodes).forEach(function wrap(node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        [].slice.call(node.childNodes).forEach(wrap);
      }
    });
  });
  if (reduce) return;

  var rail = document.querySelector('.hz-rail');
  var steps = document.querySelector('.hz-steps');
  var reel = document.querySelector('.hz-reel');
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    heads.forEach(function (h) {
      var r = h.getBoundingClientRect();
      // слова загораются, пока заголовок проходит от 85% до 35% высоты экрана
      var t = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5)));
      var ws = h.querySelectorAll('.w'), n = Math.round(t * ws.length);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
    });
    if (rail && steps) {
      var sr = steps.getBoundingClientRect();
      var sp = Math.min(1, Math.max(0, (vh * .6 - sr.top) / sr.height));
      rail.style.setProperty('--sp', sp.toFixed(3));
    }
    if (reel) {
      var rr = reel.getBoundingClientRect();
      var rp = Math.min(1, Math.max(0, (vh - rr.top) / (vh + rr.height)));
      reel.style.setProperty('--rp', rp.toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
})();

/* ---------- финал: медленный наезд на кадр ---------- */
(function () {
  'use strict';
  var fin = document.querySelector('.hz-final');
  if (!fin || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var t = false;
  function f() {
    t = false;
    var r = fin.getBoundingClientRect(), vh = window.innerHeight;
    fin.style.setProperty('--fp', Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(f); } }, { passive: true });
  f();
})();

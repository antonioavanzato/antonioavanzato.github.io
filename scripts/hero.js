/* Первый экран главной: прогресс скролла для сцены и меню на матовом стекле.
   Без библиотек. Подключается только на index.html. */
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

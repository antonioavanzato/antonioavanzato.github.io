/* AVANZATO — кейсы: «Маршрут проекта» из заголовков глав, «Шаг N из M»,
   полоса прогресса и сетка для нескольких кадров подряд. Тексты не меняются. */
(function () {
  'use strict';
  var blocks = [].slice.call(document.querySelectorAll('.case-block'));
  if (!blocks.length) return;
  var total = blocks.length, pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* шаги и якоря */
  var items = blocks.map(function (b, i) {
    var h = b.querySelector('h2');
    if (!b.id) b.id = 'step-' + (i + 1);
    if (h) h.setAttribute('data-step', 'Шаг ' + pad(i + 1) + ' из ' + pad(total));
    return { id: b.id, title: h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Шаг ' + (i + 1) };
  });

  /* маршрут проекта после шапки */
  var hero = document.querySelector('.case-hero .wrap');
  if (hero) {
    var nav = document.createElement('nav');
    nav.className = 'case-route reveal in'; nav.setAttribute('aria-label', 'Маршрут проекта');
    var html = '<div class="case-route-h"><b>Маршрут проекта</b><span>' + total + ' шагов от задачи до результата</span></div><ol>';
    items.forEach(function (it, i) {
      html += '<li><a href="#' + it.id + '"><i>' + pad(i + 1) + '</i><span></span></a></li>';
    });
    nav.innerHTML = html + '</ol>';
    [].forEach.call(nav.querySelectorAll('a span'), function (s, i) { s.textContent = items[i].title.replace(/\s*—.*$/, ''); });
    hero.appendChild(nav);
    nav.style.gridColumn = '1 / -1';
  }

  /* несколько кадров подряд — в сетку */
  var shots = [].slice.call(document.querySelectorAll('section .case-shot'));
  var runs = [], cur = [];
  shots.forEach(function (f) {
    if (cur.length && cur[cur.length - 1].nextElementSibling === f) cur.push(f);
    else { if (cur.length > 1) runs.push(cur); cur = [f]; }
  });
  if (cur.length > 1) runs.push(cur);
  runs.forEach(function (run) {
    var g = document.createElement('div'); g.className = 'case-shots' + (run.length % 2 ? ' odd' : '');
    run[0].parentNode.insertBefore(g, run[0]);
    run.forEach(function (f) { g.appendChild(f); });
  });

  /* прогресс и подсветка текущего шага */
  var bar = document.createElement('div'); bar.className = 'case-prog'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i>'; document.body.appendChild(bar);
  var fill = bar.firstChild, links = nav ? [].slice.call(nav.querySelectorAll('a')) : [];
  var raf = null;
  function update() {
    raf = null;
    var first = blocks[0].getBoundingClientRect().top + scrollY - innerHeight * .5;
    var last = blocks[total - 1].getBoundingClientRect().bottom + scrollY - innerHeight * .5;
    var p = Math.max(0, Math.min(1, (scrollY - first) / Math.max(1, last - first)));
    fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var active = -1;
    blocks.forEach(function (b, i) { if (b.getBoundingClientRect().top < innerHeight * .5) active = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i <= active); });
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update); update();
})();

/* Психология чтения кейса: результат показываем сразу под заголовком
   (клиент знает, ради чего читать), а призыв — на пике, сразу после цифр. */
(function () {
  'use strict';
  var res = document.querySelector('.case-results');
  if (!res) return;
  var block = res.closest('.case-block');
  if (block && !block.id) block.id = 'result';
  var target = block ? block.id : '';

  /* 1. «Результат» под вводным абзацем */
  var lede = document.querySelector('.case-hero .case-lede');
  var items = [].slice.call(res.querySelectorAll('.case-result')).slice(0, 3);
  if (lede && items.length) {
    var t = document.createElement('div');
    t.className = 'case-teaser';
    var html = '<span class="case-teaser-h">Результат</span><ul>';
    items.forEach(function () { html += '<li><a href="#' + target + '"><b></b><span></span></a></li>'; });
    t.innerHTML = html + '</ul>';
    var lis = t.querySelectorAll('li');
    items.forEach(function (it, i) {
      var b = it.querySelector('b'), sp = it.querySelector('span');
      lis[i].querySelector('b').textContent = b ? b.textContent.trim() : '';
      lis[i].querySelector('span').textContent = sp ? sp.textContent.replace(/\s+/g, ' ').trim() : '';
    });
    lede.parentNode.insertBefore(t, lede.nextSibling);
  }

  /* 2. призыв сразу после результата (после ссылки на живой сайт, если она есть) */
  var anchor = (block && block.querySelector('.case-live')) || res;
  var cta = document.createElement('aside');
  cta.className = 'case-mid';
  cta.setAttribute('aria-label', 'Обсудить похожий проект');
  cta.innerHTML =
    '<div class="case-mid-t"><p class="case-mid-h">Хотите такой же результат?</p>' +
    '<p class="case-mid-p">Расскажите о задаче — предложу структуру, сроки и цену за пару сообщений.</p></div>' +
    '<div class="case-mid-a"><a class="hx-btn" href="contacts.html"><span>Обсудить проект</span><span class="hx-arr">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</span></a><a class="hx-ghost" href="pricing.html"><i aria-hidden="true"></i>Прайс</a></div>';
  anchor.parentNode.insertBefore(cta, anchor.nextSibling);
})();

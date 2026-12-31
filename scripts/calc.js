/* Калькулятор на странице цен и первая фраза для Telegram и почты на странице контактов.
   Цены живут только здесь. Заявка — готовый текст в чате или письме: сайт ничего не отправляет и не хранит. */
(function () {
  var FORMATS = {
    landing: { name: 'Лендинг', price: 65000 },
    multi: { name: 'Многостраничный сайт', price: 95000 }
  };
  var LEADS = {
    tg: { name: 'Форма + Telegram', price: 15000 },
    crm: { name: 'Система заявок с админкой', price: 35000 }
  };
  var TGAPP = {
    lite: { name: 'Telegram-приложение: визитка', price: 55000 },
    pro: { name: 'Telegram-приложение с каталогом', price: 120000 }
  };
  var EDU = { name: 'Платформа для обучения', price: 180000 };
  var PHOTO_PRICE = 1000, PHOTO_MAX = 200;

  function money(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₽'; }
  function total(s) {
    if (!FORMATS[s.pkg]) return 0;
    return FORMATS[s.pkg].price + (LEADS[s.leads] ? LEADS[s.leads].price : 0) + (TGAPP[s.tg] ? TGAPP[s.tg].price : 0) + (s.edu ? EDU.price : 0) + s.photos * PHOTO_PRICE;
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function tgLink(text) { return 'https://t.me/avanzato?text=' + encodeURIComponent(text); }
  function mailLink(text) { return 'mailto:antonioavanzato@gmail.com?subject=' + encodeURIComponent('Заявка на сайт') + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n')); }
  function order(s) {
    var l = ['Здравствуйте, Антон! Хочу обсудить сайт.', '', 'Собрано в калькуляторе:', '— ' + FORMATS[s.pkg].name + ': от ' + money(FORMATS[s.pkg].price)];
    if (s.leads) l.push('— ' + LEADS[s.leads].name + ': +' + money(LEADS[s.leads].price));
    if (s.tg) l.push('— ' + TGAPP[s.tg].name + ': +' + money(TGAPP[s.tg].price));
    if (s.edu) l.push('— ' + EDU.name + ': +' + money(EDU.price));
    if (s.photos) l.push('— Ретушь, ' + s.photos + ' фото: +' + money(s.photos * PHOTO_PRICE));
    l.push('Итого: от ' + money(total(s)));
    return l.join('\n').replace(/\u00a0/g, ' ');
  }

  function initCalculator(root) {
    var photos = 0;
    var count = root.querySelector('.pc-count'), lines = root.querySelector('.pc-lines');
    var sum = root.querySelector('.pc-total b'), go = root.querySelector('.pc-go'), mail = root.querySelector('.pc-mail');
    var reset = root.querySelector('.pc-reset');
    var minus = root.querySelector('[data-step="-1"]'), plus = root.querySelector('[data-step="1"]');

    function picked(name) { return root.querySelector('input[name="' + name + '"]:checked').value; }
    function line(name, price) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = name; b.textContent = price;
      li.appendChild(a); li.appendChild(b); lines.appendChild(li);
    }
    function render() {
      var s = { pkg: picked('pkg'), leads: picked('leads'), tg: picked('tg'), edu: picked('edu') === '1', photos: photos };
      lines.textContent = '';
      line(FORMATS[s.pkg].name, 'от\u00a0' + money(FORMATS[s.pkg].price));
      if (s.leads) line(LEADS[s.leads].name, '+' + money(LEADS[s.leads].price));
      if (s.tg) line(TGAPP[s.tg].name, '+' + money(TGAPP[s.tg].price));
      if (s.edu) line(EDU.name, '+' + money(EDU.price));
      if (s.photos) line('Ретушь, ' + s.photos + ' фото', '+' + money(s.photos * PHOTO_PRICE));
      sum.textContent = 'от\u00a0' + money(total(s));
      count.textContent = photos;
      minus.disabled = photos <= 0;
      plus.disabled = photos >= PHOTO_MAX;
      reset.hidden = photos === 0;
      var text = order(s);
      go.setAttribute('href', tgLink(text));
      if (mail) mail.setAttribute('href', mailLink(text));
    }
    root.addEventListener('change', render);
    reset.addEventListener('click', function () { photos = 0; render(); plus.focus(); });
    [minus, plus].forEach(function (b) {
      b.addEventListener('click', function () {
        photos = Math.min(PHOTO_MAX, Math.max(0, photos + Number(b.getAttribute('data-step'))));
        render();
      });
    });
    render();
  }

  // ссылки вида contacts.html?pkg=… с других страниц: в чате и письме сразу стоит тема
  function initContacts(tg, mail) {
    var p = new URLSearchParams(location.search), pkg = p.get('pkg') || '';
    var topic = { landing: 'лендинг', multi: 'многостраничный сайт', 'leads-form': 'форму заявок с уведомлениями в Telegram', 'leads-crm': 'систему заявок с админкой' };
    if (!has(topic, pkg)) return;
    var text = 'Здравствуйте, Антон! Хочу обсудить ' + topic[pkg] + '.';
    tg.setAttribute('href', tgLink(text));
    if (mail) mail.setAttribute('href', mailLink(text));
  }

  function start() {
    var root = document.getElementById('pc-calc');
    if (root) initCalculator(root);
    var tg = document.getElementById('ctTg');
    if (tg) initContacts(tg, document.getElementById('ctMail'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

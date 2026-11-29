/* Вилла Венеция: WhatsApp, форма, cookie + Яндекс.Метрика только после согласия */
(function () {
  var V = window.VV || {};
  var KEY = 'vv_consent';
  var ymReady = false;

  function choice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function goal(name) { if (ymReady && window.ym) window.ym(+V.metrika, 'reachGoal', name); }

  /* --- Метрика: грузится только после «Принять» --- */
  function startMetrika() {
    if (ymReady || !V.metrika) return;
    (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(+V.metrika, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
    ymReady = true;
    watchBlocks();
  }

  /* --- Время на блоках: сколько секунд каждый блок был на экране --- */
  function watchBlocks() {
    if (!('IntersectionObserver' in window)) return;
    var blocks = document.querySelectorAll('main > section, .vv-tile, .vv-review');
    var total = {}, since = {};
    function name(el, i) {
      var h = el.querySelector('h1,h2,h3,summary,p');
      return (i + 1) + '. ' + (h ? h.textContent.trim().slice(0, 40) : el.className.split(' ')[0]);
    }
    var names = [];
    blocks.forEach(function (el, i) { names[i] = name(el, i); el.dataset.vvBlock = i; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var i = en.target.dataset.vvBlock;
        if (en.isIntersecting) since[i] = Date.now();
        else if (since[i]) { total[i] = (total[i] || 0) + (Date.now() - since[i]); since[i] = 0; }
      });
    }, { threshold: 0.5 });
    blocks.forEach(function (el) { io.observe(el); });
    var sent = false;
    function flush() {
      if (sent) return;
      var now = Date.now(), out = {};
      Object.keys(since).forEach(function (i) { if (since[i]) { total[i] = (total[i] || 0) + (now - since[i]); since[i] = now; } });
      Object.keys(total).forEach(function (i) { var s = Math.round(total[i] / 1000); if (s > 0) out[names[i]] = s; });
      if (Object.keys(out).length) { var p = {}; p[location.pathname] = out; window.ym(+V.metrika, 'params', { 'время на блоках, сек': p }); sent = true; }
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }

  /* --- cookie-баннер --- */
  var box = document.getElementById('vv-cookie');
  var c = choice();
  if (c === 'accepted') startMetrika();
  else if (!c && box) box.hidden = false;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vv-cookie]');
    if (b) { setChoice(b.getAttribute('data-vv-cookie')); if (box) box.hidden = true; if (b.getAttribute('data-vv-cookie') === 'accepted') startMetrika(); return; }
    var r = e.target.closest('[data-vv-cookie-reset]');
    if (r) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} if (box) box.hidden = false; }
  });

  /* --- Пометка «с сайта» во всех ссылках на WhatsApp --- */
  function tag() { return '— ' + (V.source || 'с сайта') + (V.page ? ', страница «' + V.page + '»' : ''); }
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
    var m = a.href.match(/[?&]text=([^&]*)/);
    if (!m) a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent('Здравствуйте!\n\n' + tag());
    else if (decodeURIComponent(m[1]).indexOf(tag()) === -1) a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(decodeURIComponent(m[1]) + '\n\n' + tag());
    a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (a.href.indexOf('https://wa.me/') === 0) goal('wa_click');
    else if (a.href.indexOf('tel:') === 0) goal('tel_click');
  });

  /* --- Форма «Соберите свой праздник» --- */
  document.querySelectorAll('[data-vv-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = f.elements.gosti.value.trim(), d = f.elements.data.value;
      if (!g || !d) { (g ? f.elements.data : f.elements.gosti).focus(); return; }
      var dd = d.split('-').reverse().join('.');
      var msg = 'Здравствуйте! Хочу собрать праздник на Вилле Венеция.\n' +
        'Повод: ' + f.elements.povod.value + '\n' +
        'Гостей: ' + g + '\n' +
        'Дата: ' + dd + '\n\n' + tag();
      goal('form_send');
      var url = 'https://wa.me/' + (V.phone || '79646032023') + '?text=' + encodeURIComponent(msg);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* --- Первый экран: видео день → ночь, последний кадр остаётся --- */
  document.querySelectorAll('.vv-hero').forEach(function (h) {
    var v = h.querySelector('.vv-hero-video');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vv-daynight';
    b.textContent = 'День / Ночь';
    b.setAttribute('aria-label', 'Переключить день и ночь');
    h.appendChild(b);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showNight() {
      h.classList.add('is-night');
      h.classList.remove('is-day');
      if (v) { try { v.pause(); } catch (e) {} }
    }
    function showDayStill() {
      h.classList.remove('is-night');
      h.classList.add('is-day');
      if (v) { try { v.pause(); v.currentTime = 0; } catch (e) {} }
    }
    function playFromStart() {
      h.classList.remove('is-night');
      h.classList.remove('is-day');
      if (!v) return;
      try { v.currentTime = 0; } catch (e) {}
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () { showDayStill(); });
    }
    function jumpToEnd() {
      if (v && isFinite(v.duration) && v.duration > 0) {
        try { v.currentTime = Math.max(0, v.duration - 0.04); } catch (e) {}
        try { v.pause(); } catch (e) {}
      }
      showNight();
    }

    if (reduce) {
      showNight();
      if (v) {
        v.removeAttribute('autoplay');
        try { v.pause(); } catch (e) {}
      }
    } else if (v) {
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute('muted', '');
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.addEventListener('ended', function () { jumpToEnd(); });
      var playPromise = v.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () { /* остаётся дневной постер */ });
    }

    b.addEventListener('click', function () {
      h.classList.add('is-manual');
      var atNight = h.classList.contains('is-night') || (v && !v.paused && false) || (v && v.ended);
      if (v && isFinite(v.duration) && v.duration > 0 && v.currentTime >= v.duration - 0.15) atNight = true;
      if (atNight || (reduce && !h.classList.contains('is-day') && h.classList.contains('is-night'))) {
        if (reduce) showDayStill();
        else playFromStart();
      } else {
        jumpToEnd();
      }
    });
  });
})();

/* Меню (статическая версия дизайна Manus) */
(function () {
  var nav = document.querySelector('.main-nav'), t = document.querySelector('.mobile-toggle');
  if (t && nav) t.addEventListener('click', function () { var o = nav.classList.toggle('is-open'); t.setAttribute('aria-expanded', o); t.setAttribute('aria-label', o ? 'Закрыть меню' : 'Открыть меню'); });
  document.querySelectorAll('.nav-sub-toggle').forEach(function (b) { b.addEventListener('click', function () { var g = b.parentNode; var o = g.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); }); });
  document.querySelectorAll('.nav-more-button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var g = b.parentNode; var o = g.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav-more')) document.querySelectorAll('.nav-more.is-open').forEach(function (g) { if (window.innerWidth > 720) { g.classList.remove('is-open'); } }); });
  /* Плитки лендинга: одно окно */
  var dlg = document.querySelector('.vv-window');
  if (dlg) {
    var body = dlg.querySelector('.vv-window-body'), items = document.querySelectorAll('[data-vv-tile-content]'), cur = 0;
    function show(i) { cur = (i + items.length) % items.length; body.innerHTML = items[cur].innerHTML; body.scrollTop = 0; }
    document.querySelectorAll('[data-vv-tile]').forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-vv-tile')); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }); });
    dlg.querySelector('.vv-window-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('[data-vv-prev]').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('[data-vv-next]').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
  document.querySelectorAll('.vv-review-more').forEach(function (b) { b.addEventListener('click', function () { var r = b.parentNode; var o = r.classList.toggle('is-open'); b.textContent = o ? 'Свернуть' : 'Читать полностью'; }); });
})();

/* Карта 2ГИС: сначала плавное увеличение, затем маршрут от текущего места */
(function () {
  var lb = document.getElementById('vv-map-lb');
  if (!lb) return;
  var im = lb.querySelector('img');
  var closeBtn = lb.querySelector('.vv-map-lb-close');
  var goTimer = 0;
  function closeLb() {
    lb.hidden = true;
    lb.classList.remove('is-zoom');
    document.documentElement.style.overflow = '';
    if (goTimer) { clearTimeout(goTimer); goTimer = 0; }
  }
  function openGis(url) {
    var w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
  }
  document.querySelectorAll('[data-vv-map-zoom]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var url = a.getAttribute('href');
      var src = a.querySelector('img');
      im.src = src ? (src.currentSrc || src.src) : '';
      lb.hidden = false;
      lb.classList.remove('is-zoom');
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add('is-zoom'); }); });
      goTimer = setTimeout(function () { openGis(url); }, 800);
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
})();

/* Подвал: волна подсветки только когда он в кадре */
(function () {
  var foot = document.querySelector('.site-footer');
  if (!foot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) { foot.classList.add('is-inview'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { foot.classList.toggle('is-inview', en.isIntersecting); });
  }, { threshold: 0.18 });
  io.observe(foot);
})();

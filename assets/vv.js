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
    /* metrikaMode: 'consent' (сейчас) — полный счётчик после «Принять»; 'basic' — базовый счётчик без Вебвизора и карты кликов сразу (только после решения юриста) */
    var full = V.metrikaMode !== 'basic' || choice() === 'accepted';
    window.ym(+V.metrika, 'init', { clickmap: full, trackLinks: true, accurateTrackBounce: true, webvisor: full });
    ymReady = true;
    /* цели «дошёл до Цен / Контактов» */
    if (/\/ceny\/$/.test(location.pathname)) goal('ceny_view');
    if (/\/kontakty\/$/.test(location.pathname)) goal('kontakty_view');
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
  if (c === 'accepted' || (V.metrikaMode === 'basic' && c !== 'declined')) startMetrika();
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

  /* --- Первый экран: по умолчанию солнечный день; один очень плавный уход в вечер и возврат --- */
  document.querySelectorAll('.vv-hero').forEach(function (h) {
    var v = h.querySelector('.vv-hero-video');
    var variant = (document.documentElement.dataset.hero || 'c').toLowerCase();
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var started = false;
    var endFade = false;
    var fadeMs = 3800;
    var dayHoldMs = 5000;
    var eveningHoldMs = 4500;
    var targetClip = 11;

    function prep() {
      if (!v) return;
      v.removeAttribute('autoplay');
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      try { v.pause(); v.currentTime = 0; } catch (e) {}
    }
    function showDay() {
      h.classList.remove('is-night', 'is-playing');
      if (v) { try { v.pause(); } catch (e) {} }
    }
    function holdEvening() {
      h.classList.add('is-night');
      h.classList.remove('is-playing');
    }

    prep();
    showDay();
    if (variant === 'e' || variant === 'f' || reduce || !v) return;
    requestAnimationFrame(function () { h.classList.add('is-ready'); });

    function startClip() {
      if (started) return;
      started = true;
      var dur = (v.duration && isFinite(v.duration) && v.duration > 0) ? v.duration : 5.166667;
      v.playbackRate = Math.max(0.43, Math.min(0.52, dur / targetClip));
      try { v.currentTime = 0; } catch (e) {}
      v.muted = true;
      h.classList.remove('is-night');
      h.classList.add('is-playing');
      var p = v.play();
      if (p && p.catch) p.catch(function () { showDay(); });
    }
    function armEndFade() {
      if (endFade) return;
      endFade = true;
      holdEvening();
      setTimeout(showDay, eveningHoldMs + fadeMs);
    }
    function maybeEndFade() {
      if (endFade || !v.duration || !isFinite(v.duration)) return;
      var left = (v.duration - v.currentTime) / (v.playbackRate || 1);
      if (left <= fadeMs / 1000 + 0.05) armEndFade();
    }

    v.addEventListener('timeupdate', maybeEndFade);
    v.addEventListener('ended', armEndFade);

    setTimeout(function () {
      if (v.readyState >= 2) startClip();
      else {
        var onReady = function () { startClip(); };
        v.addEventListener('canplay', onReady, { once: true });
        try { v.preload = 'auto'; } catch (e) {}
      }
    }, dayHoldMs);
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

/* Проявление блоков при прокрутке */
(function () {
  var nodes = document.querySelectorAll('[data-vv-reveal]');
  if (!nodes.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    nodes.forEach(function (el) { el.classList.add('is-revealed'); });
    return;
  }
  document.documentElement.classList.add('vv-reveal-armed');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var delay = 0;
      var parent = en.target.parentElement;
      if (parent) {
        var sibs = parent.querySelectorAll(':scope > [data-vv-reveal]');
        var idx = Array.prototype.indexOf.call(sibs, en.target);
        if (idx > 0) delay = Math.min(idx, 6) * 80;
      }
      if (delay) setTimeout(function () { en.target.classList.add('is-revealed'); }, delay);
      else en.target.classList.add('is-revealed');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  nodes.forEach(function (el) { io.observe(el); });
})();

/* Живые цифры: 17, 40, 20, 80, 500, 6 — только то, что помечено data-vv-count */
(function () {
  var nums = document.querySelectorAll('[data-vv-count]');
  if (!nums.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  function run(el) {
    var to = parseFloat(el.getAttribute('data-vv-count'));
    if (!isFinite(to)) return;
    var finalText = el.textContent.trim();
    var t0 = performance.now();
    var dur = 1200;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(to * eased));
      if (k < 1) window.requestAnimationFrame(tick);
      else el.textContent = finalText;
    })(t0);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      run(en.target);
    });
  }, { threshold: 0.45 });
  nums.forEach(function (n) { io.observe(n); });
})();

/* «Люди говорят»: мягкая смена цитат */
(function () {
  var root = document.querySelector('.vv-people-quotes');
  if (!root) return;
  var items = root.querySelectorAll('.vv-quote');
  if (items.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  var timer = 0;
  function next() {
    items[i].classList.remove('is-on');
    i = (i + 1) % items.length;
    items[i].classList.add('is-on');
  }
  function start() {
    if (timer) return;
    timer = setInterval(next, 7000);
  }
  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = 0;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
  start();
})();

/* Flip-book banquet menu on /kuhnya/: auto-turn, swipe/click, optional dish photo popups, optional ?cook=1 */
(function () {
  var root = document.querySelector('[data-vv-menubook]');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = root.querySelector('.vv-menubook-stage');
  var pages = Array.prototype.slice.call(root.querySelectorAll('.vv-menubook-page'));
  var dotsWrap = root.querySelector('.vv-menubook-dots');
  var prevBtn = root.querySelector('.vv-menubook-prev');
  var nextBtn = root.querySelector('.vv-menubook-next');
  var wrap = root.closest('.vv-menubook-wrap') || root;
  if (!pages.length) return;
  var i = Math.max(0, pages.findIndex(function (p) { return p.classList.contains('is-on'); }));
  var timer = null;
  var pop = null;
  var mobile = function () { return window.matchMedia('(max-width:800px)').matches; };

  pages.forEach(function (p, n) {
    if (!dotsWrap) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Страница ' + (n + 1));
    b.addEventListener('click', function () { go(n, true); });
    dotsWrap.appendChild(b);
  });

  function syncDots() {
    if (!dotsWrap) return;
    Array.prototype.forEach.call(dotsWrap.children, function (b, n) {
      b.classList.toggle('is-on', n === i);
    });
    if (prevBtn) prevBtn.disabled = i === 0;
    if (nextBtn) nextBtn.disabled = i === pages.length - 1;
  }

  function go(n, user) {
    n = Math.max(0, Math.min(pages.length - 1, n));
    if (n === i && pages[i].classList.contains('is-on')) { syncDots(); return; }
    hidePop();
    var prev = i;
    i = n;
    pages.forEach(function (p, k) {
      p.classList.toggle('is-exit', k === prev && prev !== i && !reduce && !mobile());
      p.classList.toggle('is-on', k === i);
      p.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    if (mobile()) {
      var on = pages[i];
      try { on.scrollIntoView({ inline: 'start', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) {}
    }
    syncDots();
    if (user) restart();
  }

  function next() { go(i + 1 >= pages.length ? 0 : i + 1, false); }
  function restart() {
    if (timer) clearInterval(timer);
    timer = null;
    if (reduce) return;
    timer = setInterval(next, 7000);
  }

  root.querySelectorAll('.vv-menubook-list').forEach(function (list) {
    list.addEventListener('scroll', function () { restart(); }, { passive: true });
    list.addEventListener('wheel', function (e) { e.stopPropagation(); restart(); }, { passive: true });
  });
  if (prevBtn) prevBtn.addEventListener('click', function () { go(i - 1, true); });
  if (nextBtn) nextBtn.addEventListener('click', function () { go(i + 1, true); });

  stage.addEventListener('click', function (e) {
    if (e.target.closest('.vv-menubook-dish[data-has-photo], .vv-dish-pop, button')) return;
    if (mobile()) return;
    var r = stage.getBoundingClientRect();
    if (e.clientX < r.left + r.width / 2) go(i - 1, true);
    else go(i + 1, true);
  });

  /* swipe */
  var sx = 0, sy = 0, t0 = 0;
  stage.addEventListener('pointerdown', function (e) {
    sx = e.clientX; sy = e.clientY; t0 = Date.now();
  });
  stage.addEventListener('pointerup', function (e) {
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (Date.now() - t0 > 800) return;
    if (dx < 0) go(i + 1, true);
    else go(i - 1, true);
  });

  if (mobile() && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio > 0.6) {
          var n = pages.indexOf(en.target);
          if (n >= 0 && n !== i) { i = n; syncDots(); }
        }
      });
    }, { root: stage, threshold: 0.6 });
    pages.forEach(function (p) { io.observe(p); });
  }

  /* Optional photo popup — only if a dish has a real photo in data-photo */
  function hidePop() {
    if (pop) { pop.classList.remove('is-on'); }
  }
  function showPop(page, anchor) {
    var src = page.getAttribute('data-photo') || '';
    var alt = page.getAttribute('data-photo-alt') || '';
    if (!src) return;
    if (!pop) {
      pop = document.createElement('div');
      pop.className = 'vv-dish-pop';
      pop.innerHTML = '<img alt=""><span></span>';
      wrap.appendChild(pop);
    }
    pop.querySelector('img').src = src;
    pop.querySelector('img').alt = alt;
    pop.querySelector('span').textContent = (page.querySelector('.vv-menubook-dish') || {}).textContent || '';
    var ar = anchor.getBoundingClientRect();
    var wr = wrap.getBoundingClientRect();
    var left = ar.right - wr.left + 12;
    if (left + 240 > wr.width) left = ar.left - wr.left - 252;
    if (left < 0) left = 8;
    var top = ar.top - wr.top - 10;
    if (top < 0) top = 0;
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    requestAnimationFrame(function () { pop.classList.add('is-on'); });
  }
  function bindPhoto(el, page) {
    var src = el.getAttribute('data-photo') || '';
    if (!src) return;
    el.setAttribute('data-has-photo', '');
    if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
    el.addEventListener('mouseenter', function () { if (!mobile()) showPop(el, el); });
    el.addEventListener('mouseleave', hidePop);
    el.addEventListener('focus', function () { showPop(el, el); });
    el.addEventListener('blur', hidePop);
    el.addEventListener('click', function (e) {
      if (!mobile()) return;
      e.stopPropagation();
      if (pop && pop.classList.contains('is-on')) hidePop();
      else showPop(el, el);
    });
  }
  pages.forEach(function (p) {
    if (p.getAttribute('data-kind') === 'dish' && p.getAttribute('data-photo')) {
      var title = p.querySelector('.vv-menubook-dish') || p;
      bindPhoto(p, p);
      if (title !== p) bindPhoto(title, p);
    }
    p.querySelectorAll('.vv-menubook-item[data-photo]').forEach(function (item) { bindPhoto(item, p); });
  });
  document.addEventListener('click', function (e) {
    if (pop && !e.target.closest('.vv-menubook-dish, .vv-dish-pop')) hidePop();
  });

  /* Merge photos from data/menu.json if later filled (preview-safe) */
  var src = root.getAttribute('data-menu-src');
  if (src) {
    fetch(src, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data || !data.pages) return;
      data.pages.forEach(function (pg, n) {
        if (!pages[n] || pages[n].getAttribute('data-kind') !== 'dish') return;
        if (!pg.photo) return;
        var path = src.replace(/[^/]+$/, '') + '../assets/img/' + pg.photo;
        /* data/menu.json → ../assets/img/ from /data/ or from page-relative data-menu-src */
        path = root.getAttribute('data-menu-src').replace(/data\/menu\.json$/, 'assets/img/' + pg.photo);
        pages[n].setAttribute('data-photo', path);
        pages[n].setAttribute('data-photo-alt', pg.photo_alt || '');
        var title = pages[n].querySelector('.vv-menubook-dish');
        if (title && !title.hasAttribute('data-has-photo')) {
          title.setAttribute('data-has-photo', '');
        }
      });
    }).catch(function () {});
  }

  /* Optional cartoon cook: ?cook=1 */
  var cook = wrap.querySelector('.vv-cook');
  var wantCook = /(?:\?|&)cook=1(?:&|$)/.test(location.search);
  if (cook && wantCook && !reduce) {
    cook.hidden = false;
    /* Start on the cover; cook «opens» the menu mid-run */
    go(0, true);
    if (timer) { clearInterval(timer); timer = null; }
    requestAnimationFrame(function () { cook.classList.add('is-run'); });
    setTimeout(function () { go(1, true); }, 1600);
    cook.addEventListener('animationend', function () {
      cook.hidden = true;
      cook.classList.remove('is-run');
      restart();
    });
  } else {
    if (cook) cook.hidden = true;
    syncDots();
    restart();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && timer) { clearInterval(timer); timer = null; }
    else if (!document.hidden && !reduce) restart();
  });
})();

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-ln-row]').forEach(function (row) {
    var vp = row.querySelector('.ln-viewport');
    var track = row.querySelector('.ln-track');
    if (!vp || !track) return;
    var cards = Array.prototype.slice.call(track.querySelectorAll('.ln-card'));
    var prev = row.querySelector('.ln-prev');
    var next = row.querySelector('.ln-next');
    var bar = row.querySelector('.ln-progress > span');
    var dotsWrap = row.querySelector('.ln-dots');

    if (dotsWrap) {
      cards.forEach(function (card, n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Карточка ' + (n + 1) + ' из ' + cards.length);
        b.addEventListener('click', function () {
          card.scrollIntoView({ inline: 'start', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
        });
        dotsWrap.appendChild(b);
      });
    }

    function step() {
      var c = cards[0];
      if (!c) return 0;
      var gap = parseFloat(getComputedStyle(track).gap) || 14;
      return c.getBoundingClientRect().width + gap;
    }
    function maxScroll() {
      return Math.max(0, vp.scrollWidth - vp.clientWidth);
    }
    function update() {
      var max = maxScroll();
      var x = vp.scrollLeft;
      if (bar) bar.style.width = (max <= 0 ? 100 : Math.min(100, (x / max) * 100)) + '%';
      if (prev) prev.disabled = x <= 2;
      if (next) next.disabled = x >= max - 2;
      if (dotsWrap) {
        var best = 0, bestDist = Infinity;
        var left = vp.scrollLeft;
        cards.forEach(function (card, n) {
          var d = Math.abs(card.offsetLeft - track.offsetLeft - left);
          if (d < bestDist) { bestDist = d; best = n; }
        });
        Array.prototype.forEach.call(dotsWrap.children, function (b, n) {
          b.classList.toggle('is-on', n === best);
        });
      }
    }
    function go(dir) {
      vp.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    vp.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();

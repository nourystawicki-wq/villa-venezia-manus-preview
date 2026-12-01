(function () {
  var root = document.querySelector('[data-gh]');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = root.querySelector('.gh-track');
  var slides = Array.prototype.slice.call(root.querySelectorAll('.gh-slide'));
  var dotsWrap = root.querySelector('.gh-dots');
  var prev = root.querySelector('[data-gh-prev]');
  var next = root.querySelector('[data-gh-next]');
  var hint = root.querySelector('[data-gh-hint]');
  var progress = root.querySelector('.gh-progress');
  var n = slides.length;
  var i = 0;
  var locked = false;

  slides.forEach(function (s, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', s.getAttribute('data-title') || ('Слайд ' + (k + 1)));
    b.addEventListener('click', function () { go(k); });
    dotsWrap.appendChild(b);
  });

  function go(k) {
    k = Math.max(0, Math.min(n - 1, k));
    i = k;
    track.style.transform = 'translate3d(' + (-i * 100) + '%,0,0)';
    slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
    Array.prototype.forEach.call(dotsWrap.children, function (b, j) { b.classList.toggle('is-on', j === i); });
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === n - 1;
    if (progress) progress.style.width = ((i + 1) / n * 100) + '%';
    if (hint) {
      if (i >= n - 1) hint.hidden = true;
      else {
        hint.hidden = false;
        var label = slides[i + 1].getAttribute('data-title') || 'Дальше';
        hint.innerHTML = label + ' <span aria-hidden="true">→</span>';
      }
    }
    var url = slides[i].id ? '#' + slides[i].id : '';
    if (url && history.replaceState) history.replaceState(null, '', url);
  }

  function armLock() {
    if (reduce) return;
    locked = true;
    setTimeout(function () { locked = false; }, 700);
  }

  if (prev) prev.addEventListener('click', function () { go(i - 1); });
  if (next) next.addEventListener('click', function () { go(i + 1); });
  if (hint) hint.addEventListener('click', function () { go(i + 1); });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1); }
  });

  var wheelAcc = 0, wheelT = 0;
  root.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) < 2 && Math.abs(e.deltaY) < 2) return;
    e.preventDefault();
    if (locked) return;
    var now = Date.now();
    if (now - wheelT > 400) wheelAcc = 0;
    wheelT = now;
    wheelAcc += e.deltaX !== 0 && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(wheelAcc) < 60) return;
    var dir = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    armLock();
    go(i + dir);
  }, { passive: false });

  var sx = 0, sy = 0;
  root.addEventListener('touchstart', function (e) {
    if (!e.changedTouches[0]) return;
    sx = e.changedTouches[0].clientX;
    sy = e.changedTouches[0].clientY;
  }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (!e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? i + 1 : i - 1);
  }, { passive: true });

  var start = 0;
  if (location.hash) {
    var el = document.getElementById(location.hash.slice(1));
    if (el) start = Math.max(0, slides.indexOf(el));
  }
  go(start);
})();

/* Smooth scroll, menu, film reel and its scroll "window", statement, drifting photos, sideways projects,
   format rows with a following photo, gallery, request form. */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rtl = document.documentElement.dir === 'rtl';
  var small = matchMedia('(max-width: 700px)').matches;
  var wide = matchMedia('(min-width: 1001px)');
  var morph = matchMedia('(min-width: 901px)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var play = function (v) { var p = v.play(); if (p) p.catch(function () {}); };

  /* buttery wheel scrolling on desktops */
  var lenis = null;
  if (window.Lenis && fine && !calm) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
  }
  function goTo(y) { if (lenis) lenis.scrollTo(y); else window.scrollTo(0, y); }

  /* header and menu */
  var hdr = $('.hdr'), menu = $('.menu'), sheet = $('.sheet');
  function setMenu(open) {
    hdr.classList.toggle('open', open); sheet.classList.toggle('open', open); menu.setAttribute('aria-expanded', open);
    document.body.classList.toggle('lock', open); if (lenis) lenis[open ? 'stop' : 'start']();
  }
  menu.addEventListener('click', function () { setMenu(!sheet.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) setMenu(false); });
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var el = $(a.getAttribute('href'));
      if (sheet.classList.contains('open')) setMenu(false);
      if (!el || !lenis) return;
      e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
      lenis.scrollTo(el.id === 'top' ? 0 : el);
    });
  });

  /* film reel */
  function load(v) { if (!v.getAttribute('src')) v.src = small && v.dataset.small ? v.dataset.small : v.dataset.src; }
  var hero = $('.hero'), films = $$('.reel video'), tabs = $$('.tabs button'), tabBox = $('.tabs'), after = $('.after');
  var cur = 0, heroSeen = true, clock = 0, last = null;
  function show(i) {
    var prev = films[cur];
    cur = (i + films.length) % films.length; clock = 0;
    var v = films[cur];
    if (!calm) { load(v); try { v.currentTime = 0; } catch (e) {} if (heroSeen) play(v); load(films[(cur + 1) % films.length]); }
    films.forEach(function (f, k) { f.classList.toggle('on', k === cur); });
    tabs.forEach(function (t, k) { t.classList.toggle('on', k === cur); t.setAttribute('aria-pressed', k === cur); t.lastElementChild.style.width = '0'; });
    if (prev !== v) setTimeout(function () { if (prev !== films[cur]) prev.pause(); }, 1500);
  }
  tabs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
  show(0);
  if (!calm && tabs.length > 1) requestAnimationFrame(function tick(now) {
    if (last !== null && heroSeen && !document.hidden) clock += Math.min(now - last, 100) / 1000;
    last = now;
    var span = films[cur].duration || 6;
    tabs[cur].lastElementChild.style.width = clamp(clock / span) * 100 + '%';
    if (clock >= span) show(cur + 1);
    requestAnimationFrame(tick);
  });

  /* everything tied to the scroll position */
  var words = $$('.statement span'), figs = $$('.trio img');
  var pin = $('.pin'), track = $('.track'), rail = $('.rail i'), slides = $$('.slide'), travel = 0;
  function measure() {
    if (!wide.matches) { pin.style.removeProperty('--pin'); track.style.transform = ''; travel = 0; slides.forEach(function (s) { s.style.removeProperty('--x'); }); return; }
    travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    pin.style.setProperty('--pin', (travel + window.innerHeight) + 'px');
  }
  function onScroll() {
    var h = window.innerHeight, y = window.scrollY;
    var p = morph.matches && !calm ? clamp(y / (hero.offsetHeight - h || 1)) : 0;
    hero.style.setProperty('--p', p.toFixed(4));
    if (tabBox) tabBox.classList.toggle('gone', p > 0.34); after.classList.toggle('live', p > 0.75);
    $('.title').style.visibility = p > 0.5 ? 'hidden' : '';
    hdr.classList.toggle('solid', y > hero.offsetHeight - 100);
    if (words.length) {
      var r = words[0].parentNode.getBoundingClientRect();
      var done = clamp((h * 0.88 - r.top) / (r.height + h * 0.28));
      words.forEach(function (w, k) { w.classList.toggle('lit', k < done * words.length); });
    }
    if (!calm) figs.forEach(function (img) {
      var b = img.parentNode.getBoundingClientRect();
      img.style.setProperty('--y', clamp((h - b.top) / (h + b.height)).toFixed(4));
    });
    if (travel) {
      var q = clamp(-pin.getBoundingClientRect().top / travel);
      track.style.transform = 'translate3d(' + ((rtl ? 1 : -1) * q * travel) + 'px,0,0)';
      rail.style.transform = 'scaleX(' + q + ')';
      var vw = document.documentElement.clientWidth;
      if (!calm) slides.forEach(function (s) {
        var b = s.getBoundingClientRect();
        s.style.setProperty('--x', Math.max(-1, Math.min(1, (b.left + b.width / 2 - vw / 2) / vw)).toFixed(4));
      });
    }
  }
  /* keyboard users: bring a focused project into view */
  $$('.shot').forEach(function (b) {
    b.addEventListener('focus', function () {
      if (!travel || !b.matches(':focus-visible')) return;
      $('.sticky').scrollLeft = 0;
      var s = b.parentNode, vw = document.documentElement.clientWidth;
      var off = s.getBoundingClientRect().left - track.getBoundingClientRect().left;
      if (rtl) off = track.getBoundingClientRect().right - s.getBoundingClientRect().right;
      goTo(pin.getBoundingClientRect().top + window.scrollY + Math.min(travel, Math.max(0, off - (vw - s.offsetWidth) / 2)));
    });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', function () { measure(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(function () { measure(); onScroll(); });
  measure(); onScroll();

  /* formats */
  var rows = $$('.acc li'), peek = $('.peek'), shots = $$('.peek img'), mx = 0, my = 0, px = 0, py = 0, following = false;
  rows.forEach(function (li, k) {
    var b = $('button', li);
    b.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      rows.forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
      peek.classList.remove('on');
      setTimeout(function () { measure(); }, 700);
    });
    b.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || li.classList.contains('open') || calm) return;
      shots.forEach(function (s, i) { s.classList.toggle('on', i === k); });
      mx = e.clientX; my = e.clientY; px = mx; py = my; peek.classList.add('on');
      if (!following) { following = true; requestAnimationFrame(follow); }
    });
    b.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
    b.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; });
  });
  function follow() {
    px += (mx - px) * 0.12; py += (my - py) * 0.12;
    peek.style.transform = 'translate3d(' + (px + (rtl ? -340 : 50)) + 'px,' + (py - 190) + 'px,0)';
    if (peek.classList.contains('on')) requestAnimationFrame(follow); else following = false;
  }

  /* things that start when they come into view */
  var film = $('.contact video');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      heroSeen = e[0].isIntersecting;
      if (calm) return;
      if (heroSeen) play(films[cur]); else films[cur].pause();
    }).observe(hero);
    new IntersectionObserver(function (e) {
      if (calm) return;
      if (e[0].isIntersecting) { load(film); play(film); } else film.pause();
    }, { rootMargin: '200px' }).observe(film);
    var once = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); once.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.reveal, .pillars li').forEach(function (el) { once.observe(el); });
  } else $$('.reveal, .pillars li').forEach(function (el) { el.classList.add('in'); });

  /* gallery */
  var dlg = $('dialog.gal'), data = JSON.parse($('#galleries').textContent);
  var img = $('.stagebox img', dlg), title = $('h3', dlg), count = $('.count', dlg), thumbs = $('.thumbs', dlg), set = null, n = 0;
  function view(i) {
    var len = set.photos.length; n = (i + len) % len;
    img.style.opacity = 0;
    var want = n, next = new Image();
    next.onload = function () { if (want !== n) return; img.src = next.src; img.style.opacity = 1; };
    next.src = set.photos[n];
    img.alt = set.title + ', ' + (n + 1) + ' / ' + len;
    count.textContent = (n + 1) + ' / ' + len;
    $$('button', thumbs).forEach(function (b, k) {
      b.setAttribute('aria-current', k === n);
      if (k === n) thumbs.scrollLeft += b.getBoundingClientRect().left - thumbs.getBoundingClientRect().left - thumbs.clientWidth / 2 + 44;
    });
  }
  $$('[data-gallery]').forEach(function (b) {
    b.addEventListener('click', function () {
      set = data[b.getAttribute('data-gallery')]; title.textContent = set.title; thumbs.textContent = '';
      set.photos.forEach(function (src, k) {
        var t = document.createElement('button'), i = new Image();
        t.type = 'button'; t.setAttribute('aria-label', (k + 1) + ' / ' + set.photos.length);
        i.src = src.replace('.webp', '-s.webp'); i.alt = ''; i.loading = 'lazy'; t.appendChild(i);
        t.addEventListener('click', function () { view(k); }); thumbs.appendChild(t);
      });
      img.removeAttribute('src'); dlg.showModal(); document.body.classList.add('lock'); if (lenis) lenis.stop(); view(0);
    });
  });
  thumbs.setAttribute('data-lenis-prevent', '');
  $('.close', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', function () { document.body.classList.remove('lock'); if (lenis) lenis.start(); });
  $('.prev', dlg).addEventListener('click', function () { view(n - 1); });
  $('.next', dlg).addEventListener('click', function () { view(n + 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') view(n + (rtl ? -1 : 1));
    if (e.key === 'ArrowLeft') view(n + (rtl ? 1 : -1));
  });
  var x0 = null, box = $('.stagebox', dlg);
  box.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  box.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) < 40) return;
    var d = dx < 0 ? 1 : -1;
    view(n + (rtl ? -d : d));
  });

  /* request form: opens Telegram / WhatsApp / e-mail with the filled message */
  var form = $('#request');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var lines = [form.dataset.title];
    $$('label', form).forEach(function (l) {
      var f = $('input,select,textarea', l), v = f && f.value.trim();
      if (v) lines.push(l.firstChild.textContent.trim() + ': ' + v);
    });
    var via = (e.submitter && e.submitter.value) || 'tg', text = encodeURIComponent(lines.join('\n'));
    if (via === 'mail') { location.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(form.dataset.title) + '&body=' + text; return; }
    window.open(via === 'wa' ? 'https://wa.me/' + form.dataset.wa + '?text=' + text : 'https://t.me/' + form.dataset.tg + '?text=' + text, '_blank', 'noopener');
  });
})();

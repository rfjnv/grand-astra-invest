/* Menu, process picture that follows the stage, and the request form (opens Telegram / WhatsApp / e-mail). */
(function () {
  var hdr = document.querySelector('.hdr'), menu = document.querySelector('.menu');
  function setMenu(open) { hdr.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); }
  menu.addEventListener('click', function () { setMenu(!hdr.classList.contains('open')); });
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var stages = [].slice.call(document.querySelectorAll('.stage')), pics = document.querySelectorAll('.view img');
  if (stages.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = stages.indexOf(e.target);
        stages.forEach(function (s, k) { s.classList.toggle('on', k === i); });
        pics.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    stages.forEach(function (s) { io.observe(s); });
  }

  var form = document.getElementById('request');
  if (!form) return;
  function message() {
    var lines = [form.dataset.title];
    form.querySelectorAll('label').forEach(function (l) {
      var f = l.querySelector('input,select,textarea'), v = f && f.value.trim();
      if (v) lines.push(l.firstChild.textContent.trim() + ': ' + v);
    });
    return lines.join('\n');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var via = (e.submitter && e.submitter.value) || 'tg', text = encodeURIComponent(message()), url;
    if (via === 'wa') url = 'https://wa.me/' + form.dataset.wa + '?text=' + text;
    else if (via === 'mail') url = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(form.dataset.title) + '&body=' + text;
    else url = 'https://t.me/' + form.dataset.tg + '?text=' + text;
    if (via === 'mail') location.href = url; else window.open(url, '_blank', 'noopener');
  });
})();

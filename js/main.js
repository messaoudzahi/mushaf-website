(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---- language ----
  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  nodes.forEach(function (n) { n._ar = n.textContent; }); // Arabic default lives in the HTML
  var dict = window.I18N || {};
  var titles = window.I18N_TITLES || {};

  function setLang(lang) {
    if (lang !== 'ar' && !dict[lang]) lang = 'ar';
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(function (n) {
      var t = lang === 'ar' ? n._ar : dict[lang][n.getAttribute('data-i18n')];
      if (t != null) n.textContent = t;
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    if (titles[lang]) document.title = titles[lang];
    var brand = lang === 'ar' ? 'المصحف الشريف' : 'Al-Mushaf Ash-Sharif';
    var bl = document.querySelector('.brand'); if (bl) bl.setAttribute('aria-label', brand);
    store.set('lang', lang);
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });
  var saved = store.get('lang');
  var nav = (navigator.language || 'ar').slice(0, 2);
  setLang(saved || (dict[nav] ? nav : 'ar'));

  // ---- theme ----
  var saveTheme = store.get('theme');
  if (saveTheme) root.setAttribute('data-theme', saveTheme);
  document.getElementById('theme').addEventListener('click', function () {
    var cur = root.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store.set('theme', next);
  });

  // ---- download link ----
  var url = (window.MUSHAF_SITE && window.MUSHAF_SITE.downloadUrl) || '';
  var soon = document.getElementById('download-soon');
  document.querySelectorAll('[data-download]').forEach(function (a) {
    if (url) { a.href = url; a.setAttribute('download', ''); }
    else if (a.id === 'download-btn') { a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href'); }
  });
  if (soon) soon.hidden = !!url;

  // ---- misc ----
  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('in'); });
})();

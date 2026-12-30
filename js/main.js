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
    var ui = (window.I18N_UI || {})[lang] || {};
    var tb = document.getElementById('theme'), mb = document.getElementById('menu');
    if (tb && ui.theme) { tb.setAttribute('aria-label', ui.theme); tb.title = ui.theme; }
    if (mb && ui.menu) { mb.setAttribute('aria-label', ui.menu); mb.title = ui.menu; }
    store.set('lang', lang);
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });
  var saved = store.get('lang');
    setLang(saved || 'ar');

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
  // Without a public APK link the Android buttons are hidden (the web reader stays the main action).
  var url = (window.MUSHAF_SITE && window.MUSHAF_SITE.downloadUrl) || '';
  var soon = document.getElementById('download-soon');
  document.querySelectorAll('[data-download]').forEach(function (a) {
    if (url) { a.href = url; a.setAttribute('download', ''); }
    else if (a.hasAttribute('data-optional')) a.hidden = true;
  });
  if (soon) soon.hidden = !!url;

  // ---- Linux / Windows download links (hidden when no link is set) ----
  var linuxUrl = (window.MUSHAF_SITE && window.MUSHAF_SITE.linuxUrl) || '';
  document.querySelectorAll('[data-download-linux]').forEach(function (a) {
    if (linuxUrl) { a.href = linuxUrl; a.setAttribute('download', ''); }
    else if (a.hasAttribute('data-optional')) a.hidden = true;
  });
  var windowsUrl = (window.MUSHAF_SITE && window.MUSHAF_SITE.windowsUrl) || '';
  document.querySelectorAll('[data-download-windows]').forEach(function (a) {
    if (windowsUrl) { a.href = windowsUrl; a.setAttribute('download', ''); }
    else if (a.hasAttribute('data-optional')) a.hidden = true;
  });

  // ---- beta testing links ----
  // The beta section and the Android entries (which link to it) appear only when both the Google Group join
  // URL and the Play opt-in URL are set. Done before the OS recommendation so the Android button is visible
  // by the time we decide what to promote.
  var groupUrl = (window.MUSHAF_SITE && window.MUSHAF_SITE.testGroupUrl) || '';
  var optInUrl = (window.MUSHAF_SITE && window.MUSHAF_SITE.testOptInUrl) || '';
  var betaJoin = document.getElementById('beta-join');
  var betaOpen = document.getElementById('beta-open');
  if (groupUrl && optInUrl && betaJoin && betaOpen) {
    betaJoin.href = groupUrl;
    betaOpen.href = optInUrl;
    document.querySelectorAll('[data-beta]').forEach(function (el) { el.hidden = false; });
  }

  // ---- recommend the build matching the visitor's OS ----
  // Mark the download for the detected platform (Android / Windows / Linux), reveal its "recommended"
  // badge and lift it just below the web-reader button. macOS, iOS and anything unknown have no native
  // build, so nothing is promoted and the web reader stays the main action.
  var ua = (navigator.userAgent || '') + ' ' + (navigator.platform || '');
  var osSelector = /android/i.test(ua) ? '[data-android]'
    : /windows|win32|win64|wow64/i.test(ua) ? '[data-download-windows]'
    : /linux|x11/i.test(ua) ? '[data-download-linux]'
    : '';
  var tile = osSelector && document.querySelector('.os-row ' + osSelector);
  if (tile) tile.classList.add('recommended');
  var pick = osSelector && document.querySelector('.get-in ' + osSelector);
  if (pick && !pick.hidden) {
    pick.classList.add('recommended');
    pick.classList.remove('ghost');
    var badge = pick.querySelector('.rec-badge');
    if (badge) badge.hidden = false;
    var web = document.getElementById('web-btn');
    if (web && web.parentNode === pick.parentNode) web.insertAdjacentElement('afterend', pick);
  }

  // ---- contact form ----
  var formId = (window.MUSHAF_SITE && window.MUSHAF_SITE.contactFormId) || '';
  var form = document.getElementById('contact-form');
  if (formId && form) {
    document.querySelectorAll('[data-contact]').forEach(function (el) { el.hidden = false; });
    form.action = 'https://formspree.io/f/' + encodeURIComponent(formId);
    var toastTimer;
    // sent in place; without JavaScript support for fetch the form posts normally
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      var button = form.querySelector('button');
      clearTimeout(toastTimer);
      var show = function (which) {
        form.querySelectorAll('[data-status]').forEach(function (p) { p.hidden = p.getAttribute('data-status') !== which; });
      };
      button.disabled = true;
      show('');
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          show('ok');
          toastTimer = setTimeout(function () { show(''); }, 6000);
        })
        .catch(function () { show('error'); })
        .then(function () { button.disabled = false; });
    });
  }

  // ---- mobile menu ----
  var menu = document.getElementById('menu'), links = document.getElementById('links');
  if (menu && links) {
    var setMenu = function (open) { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
    menu.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
    links.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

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

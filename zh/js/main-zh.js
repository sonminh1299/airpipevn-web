/* AIRpipe Công Nghiệp: script chung
   Đo lường: Google Analytics 4, chỉ chạy trên tên miền chính. Mở trang có ?noibo=1 một lần để máy đó không bị tính (?noibo=0 để tính lại). */
(function () {
  'use strict';
  var GA_ID = 'G-KN8C7FY01P';
  var LIVE_HOST = /(^|\.)airpipecongnghiep\.com$/;
  var MAX_UPLOAD = 10 * 1024 * 1024;     // FormSubmit: tối đa 10 MB tổng tệp đính kèm

  /* ---------- Google Analytics 4 ---------- */
  var OWN = false;
  try {
    var nb = new URLSearchParams(location.search).get('noibo');
    if (nb === '1') localStorage.setItem('ap_noibo', '1'); else if (nb === '0') localStorage.removeItem('ap_noibo');
    OWN = localStorage.getItem('ap_noibo') === '1';
  } catch (e) {}
  if (!LIVE_HOST.test(location.hostname) || OWN) GA_ID = '';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (GA_ID) {
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var loadGa = function () {
      var s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
    };
    if (document.readyState === 'complete') loadGa(); else window.addEventListener('load', loadGa);
  }
  function track(name, params) { if (GA_ID) { try { gtag('event', name, params || {}); } catch (e) {} } }
  window.apTrack = track;
  /* khách gửi biểu mẫu thành công: chỉ tính khi FormSubmit đã nhận và trả về trang cảm ơn */
  try {
    if (/\/thanks\.html$/.test(location.pathname) && sessionStorage.getItem('ap_gui')) {
      track('generate_lead', { form_name: sessionStorage.getItem('ap_gui') }); sessionStorage.removeItem('ap_gui');
    }
  } catch (e) {}

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) track('click_call', { page_path: location.pathname });
    else if (href.indexOf('zalo.me') > -1) track('click_zalo', { page_path: location.pathname });
    else if (href.indexOf('mailto:') === 0) track('click_email', { page_path: location.pathname });
  });

  /* ---------- menu chính ---------- */
  var menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
      menuBtn.querySelector('span').textContent = o ? '关闭' : '菜单';
    });
  }
  var dds = document.querySelectorAll('.dd');
  dds.forEach(function (dd) {
    var b = dd.querySelector('button');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var o = !dd.classList.contains('open');
      dds.forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (o) { dd.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.dd')) dds.forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') dds.forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
  });

  /* ---------- bộ lọc dự án ---------- */
  var filters = document.querySelector('.filters');
  if (filters) {
    var cards = document.querySelectorAll('.project[data-sys]');
    var count = document.querySelector('.filter-count');
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var f = b.getAttribute('data-f'), n = 0;
      filters.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      cards.forEach(function (c) {
        var show = f === 'all' || c.getAttribute('data-sys').split(' ').indexOf(f) > -1;
        c.hidden = !show; if (show) n++;
      });
      if (count) count.textContent = n + ' 个项目';
      var empty = document.querySelector('.filter-empty');
      if (empty) empty.hidden = n > 0;
    });
  }

  /* ---------- hồ sơ năng lực: chỉ hiện nút tải khi file có thật ---------- */
  var dl = document.querySelector('.dlbox[data-file]');
  if (dl && window.fetch && location.protocol.indexOf('http') === 0) {
    fetch(dl.getAttribute('data-file'), { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      if (r.ok) { dl.querySelectorAll('.when-ready').forEach(function (x) { if (x.dataset.href) x.href = x.dataset.href; x.hidden = false; }); dl.querySelectorAll('.when-missing').forEach(function (x) { x.hidden = true; }); }
    }).catch(function () {});
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ảnh chạy trang chủ ---------- */
  var slider = document.querySelector('.slider');
  if (slider) {
    var slides = slider.querySelectorAll('.slide'), sdots = slider.querySelectorAll('.dots button'), cur = 0, timer = null;
    var go = function (i) {
      slides[cur].classList.remove('is-active'); slides[cur].setAttribute('aria-hidden', 'true'); sdots[cur].removeAttribute('aria-current');
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add('is-active'); slides[cur].removeAttribute('aria-hidden'); sdots[cur].setAttribute('aria-current', 'true');
    };
    var play = function () { if (!reduceMotion && !timer) timer = setInterval(function () { go(cur + 1); }, 5500); };
    var stop = function () { clearInterval(timer); timer = null; };
    sdots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); stop(); play(); }); });
    slider.addEventListener('mouseenter', stop); slider.addEventListener('mouseleave', play);
    slider.addEventListener('focusin', stop); slider.addEventListener('focusout', play);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); stop(); play(); }
      x0 = null;
    });
    play();
  }

  /* ---------- số liệu chạy từ 0 ---------- */
  var counts = document.querySelectorAll('.count[data-to]');
  if (counts.length && !reduceMotion && 'IntersectionObserver' in window && window.requestAnimationFrame) {
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    counts.forEach(function (el) {
      el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px';
      el.textContent = '0' + (el.getAttribute('data-suffix') || '');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, to = +el.getAttribute('data-to'), suf = el.getAttribute('data-suffix') || '', t0 = null, D = 1800;
        var step = function (t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / D);
          el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counts.forEach(function (el) { io.observe(el); });
  }

  /* ---------- form yêu cầu báo giá ---------- */
  var form = document.querySelector('form.boq');
  if (!form) return;
  var live = LIVE_HOST.test(location.hostname);
  var alertBox = document.querySelector('.form-alert');

  function showAlert(type, html) {
    alertBox.className = 'form-alert show ' + type;
    alertBox.innerHTML = html;
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function checkField(el) {
    var box = el.closest('.f'); if (!box) return true;
    var ok = true;
    if (box.hasAttribute('data-group-required')) {
      ok = Array.prototype.some.call(box.querySelectorAll('input[type=checkbox]'), function (c) { return c.checked; });
    } else if (el.required) { ok = el.value.trim() !== ''; }
    if (ok && el.type === 'tel' && el.value.trim()) ok = /^[0-9 +.\-()]{9,15}$/.test(el.value.trim());
    if (ok && el.type === 'email' && el.value.trim()) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
    if (ok && el.type === 'file' && el.files) {
      var total = 0; Array.prototype.forEach.call(el.files, function (f) { total += f.size; });
      ok = total <= MAX_UPLOAD;
    }
    box.classList.toggle('invalid', !ok);
    return ok;
  }
  form.addEventListener('submit', function (e) {
    var bad = [];
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'hidden' || el.name === '_honey') return;
      if (!checkField(el)) {
        var lab = el.closest('.f').querySelector('label, .lab');
        var t = lab ? lab.textContent.replace('*', '').trim() : el.name;
        if (bad.indexOf(t) < 0) bad.push(t);
      }
    });
    if (bad.length) {
      e.preventDefault();
      showAlert('error', '<b>询价尚未提交。</b>请检查：' + bad.join('、') + '。');
      var first = form.querySelector('.invalid input, .invalid select, .invalid textarea');
      if (first) setTimeout(function () { first.focus(); }, 400);
      return;
    }
    if (live) {
      try { sessionStorage.setItem('ap_gui', 'boq'); } catch (err) {}
      track('form_gui', { page_path: location.pathname });
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = '正在提交…';
      return; // gửi thật tới FormSubmit; trang cam-on.html chỉ hiện sau khi FormSubmit nhận dữ liệu
    }
    // Bản xem trước (không phải tên miền chính): không gửi, không báo thành công giả
    e.preventDefault();
    var lines = ['项目询价'], data = {};
    new FormData(form).forEach(function (v, k) {
      if (k.charAt(0) === '_' || (typeof File !== 'undefined' && v instanceof File)) return;
      v = String(v).trim(); if (!v) return;
      (data[k] = data[k] || []).push(v);
    });
    Object.keys(data).forEach(function (k) { lines.push(k + ': ' + data[k].join(', ')); });
    var txt = lines.join('\n');
    var esc = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    showAlert('info', '<b>这是预览版本，询价未发送。</b>表单仅在 airpipecongnghiep.com 上正式提交。可复制以下内容通过邮件发送。<pre>' + esc + '</pre><button type="button" class="btn btn-ghost btn-sm copy">复制内容</button>');
    var c = alertBox.querySelector('.copy');
    c.addEventListener('click', function () {
      try { navigator.clipboard.writeText(txt).then(function () { c.textContent = '已复制'; }, function () { c.textContent = '请选中内容后复制'; }); }
      catch (err) { c.textContent = '请选中内容后复制'; }
    });
  });
  form.addEventListener('input', function (e) { if (e.target.closest('.invalid')) checkField(e.target); });
  form.addEventListener('change', function (e) { if (e.target.closest('.f')) checkField(e.target); });
})();

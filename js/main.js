/* AIRpipe Công Nghiệp: script chung
   Đo lường: Google Analytics 4, chỉ chạy trên tên miền chính. Mở trang có ?noibo=1 một lần để máy đó không bị tính (?noibo=0 để tính lại). */
(function () {
  'use strict';
  var GA_ID = 'G-TJLH9FB6W5';
  var LIVE_HOST = /(^|\.)airpipevn\.com$/;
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
    if (/\/cam-on\.html$/.test(location.pathname) && sessionStorage.getItem('ap_gui')) {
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
      menuBtn.querySelector('span').textContent = o ? 'Đóng' : 'Menu';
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
      if (count) count.textContent = n + ' dự án';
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

  /* ---------- trang chủ: ảnh tràn màn hình ---------- */
  var h3 = document.querySelector('.hero3');
  if (h3) {
    var hs = h3.querySelectorAll('.h3-slide'), hd = h3.querySelectorAll('.h3-dots button'), hc = 0, ht = null;
    var nameEl = h3.querySelector('.h3-name'), noteEl = h3.querySelector('.h3-note'), dotEl = h3.querySelector('.h3-dot'), moreEl = h3.querySelector('.h3-more');
    var hgo = function (i) {
      hs[hc].classList.remove('is-active'); hs[hc].setAttribute('aria-hidden', 'true'); hd[hc].removeAttribute('aria-current');
      hc = (i + hs.length) % hs.length;
      var s = hs[hc];
      s.classList.add('is-active'); s.removeAttribute('aria-hidden'); hd[hc].setAttribute('aria-current', 'true');
      var lz = s.querySelector('img[loading=lazy]'); if (lz) lz.loading = 'eager';
      var nx = hs[(hc + 1) % hs.length].querySelector('img[loading=lazy]'); if (nx) nx.loading = 'eager';
      if (nameEl) { nameEl.textContent = s.dataset.name; nameEl.href = s.dataset.href; }
      if (noteEl) noteEl.textContent = s.dataset.note;
      if (dotEl) dotEl.className = 'h3-dot ' + (s.dataset.kind || '');
      if (moreEl) moreEl.href = s.dataset.href;
    };
    var hplay = function () { if (!reduceMotion && !ht) ht = setInterval(function () { hgo(hc + 1); }, 6000); };
    var hstop = function () { clearInterval(ht); ht = null; };
    var hstep = function (d) { hgo(hc + d); hstop(); hplay(); };
    hd.forEach(function (d, i) { d.addEventListener('click', function () { hgo(i); hstop(); hplay(); }); });
    var pv = h3.querySelector('.h3-arrow.prev'), nv = h3.querySelector('.h3-arrow.next');
    if (pv) pv.addEventListener('click', function () { hstep(-1); });
    if (nv) nv.addEventListener('click', function () { hstep(1); });
    h3.addEventListener('mouseenter', hstop); h3.addEventListener('mouseleave', hplay);
    h3.addEventListener('focusin', hstop); h3.addEventListener('focusout', hplay);
    document.addEventListener('visibilitychange', function () { if (document.hidden) hstop(); else hplay(); });
    var hx = null;
    h3.addEventListener('touchstart', function (e) { hx = e.touches[0].clientX; }, { passive: true });
    h3.addEventListener('touchend', function (e) {
      if (hx === null) return; var dx = e.changedTouches[0].clientX - hx;
      if (Math.abs(dx) > 40) hstep(dx < 0 ? 1 : -1); hx = null;
    });
    h3.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') hstep(-1); else if (e.key === 'ArrowRight') hstep(1); });
    hplay();
  }

  /* ---------- ảnh công trình dạng chương (phỏng theo taste-skill photo-chapters, MIT) ---------- */
  document.querySelectorAll('[data-moment="photo-chapters"]').forEach(function (root) {
    var box = root.querySelector('.mo-ph'), list = root.querySelector('.mo-ph__list');
    var chs = [].slice.call(root.querySelectorAll('.mo-ph__ch'));
    var pics = chs.map(function (c) { return c.querySelector('.mo-ph__pic'); });
    if (!box || !list || chs.length < 2 || pics.some(function (p) { return !p; })) return;
    var n = chs.length, zoom = 1.06, clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    chs.forEach(function (c) {
      var w = document.createElement('div'); w.className = 'mo-ph__words';
      [].slice.call(c.children).filter(function (el) { return !el.classList.contains('mo-ph__pic'); }).forEach(function (el) { w.appendChild(el); });
      c.appendChild(w);
    });
    var homes = pics.map(function (p) { return p.parentElement; }), listParent = list.parentElement;
    var stage = document.createElement('div'); stage.className = 'mo-ph__stage';
    var panel = document.createElement('div'); panel.className = 'mo-ph__panel';
    var count = document.createElement('p'); count.className = 'mo-ph__count'; count.setAttribute('aria-hidden', 'true'); panel.appendChild(count);
    var dots = document.createElement('div'); dots.className = 'mo-ph__dots'; dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) dots.appendChild(document.createElement('i'));
    var live = false, on = -1, raf = 0, pad = function (v) { return (v < 10 ? '0' : '') + v; };
    var show = function (k) {
      if (k === on) return; on = k;
      chs.forEach(function (c, i) { c.classList.toggle('is-on', i === k); });
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === k); });
      count.textContent = pad(k + 1) + ' / ' + pad(n);
    };
    var draw = function () {
      raf = 0; if (!live) return;
      var r = root.getBoundingClientRect(), span = r.height - innerHeight;
      var p = span > 0 ? clamp(-r.top / span) : 0, seg = 1 / n, k = 0;
      pics.forEach(function (pic, i) {
        var u = i === 0 ? 1 : clamp((p - (i - 0.25) * seg) / (0.45 * seg)), e = easeOut(u);
        pic.style.setProperty('--mo-c', ((1 - e) * 100).toFixed(2) + '%');
        pic.style.setProperty('--mo-z', (zoom - (zoom - 1) * e).toFixed(4));
        if (u >= 0.5) k = i;
      });
      show(k);
    };
    var onScroll = function () { if (!raf) raf = requestAnimationFrame(draw); };
    var fits = function () { return !reduceMotion && innerHeight >= 600 && innerWidth >= 900; };
    var hdr = document.querySelector('header.site');
    var go = function () {
      if (live) return; live = true;
      if (hdr) root.style.setProperty('--navh', hdr.offsetHeight + 'px');
      pics.forEach(function (p) { p.querySelectorAll('img[loading=lazy]').forEach(function (im) { im.loading = 'eager'; }); stage.appendChild(p); });
      panel.appendChild(list); stage.appendChild(panel); stage.appendChild(dots); box.appendChild(stage);
      root.classList.add('is-live'); draw();
      addEventListener('scroll', onScroll, { passive: true });
    };
    var rest = function () {
      if (!live) return; live = false;
      removeEventListener('scroll', onScroll);
      root.classList.remove('is-live');
      listParent.appendChild(list);
      pics.forEach(function (p, i) { homes[i].insertBefore(p, homes[i].firstChild); p.style.removeProperty('--mo-c'); p.style.removeProperty('--mo-z'); });
      chs.forEach(function (c) { c.classList.remove('is-on'); });
      stage.remove(); on = -1;
    };
    var sync = function () { if (fits()) go(); else rest(); };
    sync();
    var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { sync(); if (live) draw(); }, 120); });
  });


  /* thêm lớp .in khi mục vào màn hình: bản đồ dự án, hình động công nghệ nối */
  (function () {
    var els = document.querySelectorAll('.projmap, .tech');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { [].forEach.call(els, function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target.classList.contains('tech')) e.target.classList.toggle('in', e.isIntersecting);
        else if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    [].forEach.call(els, function (e) { io.observe(e); });
  })();

  /* quy trình: đường ống tô dần theo thanh cuộn */
  [].forEach.call(document.querySelectorAll('.process[data-pipe]'), function (ol) {
    var lis = ol.querySelectorAll('li'), raf = 0;
    var upd = function () {
      raf = 0; var r = ol.getBoundingClientRect(), vh = innerHeight;
      var p = (vh * 0.75 - r.top) / (r.height + vh * 0.25); p = p < 0 ? 0 : p > 1 ? 1 : p;
      if (reduceMotion) p = 1;
      ol.style.setProperty('--p', p.toFixed(3));
      [].forEach.call(lis, function (li, i) { li.classList.toggle('on', p >= i / (lis.length - 1) - 0.02); });
    };
    upd(); addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd);
  });

  /* bao-gia.html#boc-tach (cũ: ?yc=boc-tach): điền sẵn yêu cầu bóc tách bản vẽ kỹ thuật */
  (function () {
    var f = document.querySelector('form.boq');
    if (!f || (location.hash !== '#boc-tach' && new URLSearchParams(location.search).get('yc') !== 'boc-tach')) return;
    var ta = f.querySelector('#noi_dung'), sub = f.querySelector('input[name="_subject"]');
    if (ta && !ta.value) ta.value = 'Yêu cầu bóc tách bản vẽ kỹ thuật (P&ID hoặc CAD mặt bằng hệ thống). ';
    if (sub) sub.value = 'Yêu cầu bóc tách bản vẽ kỹ thuật từ airpipevn.com';
    var h = document.querySelector('.phero h1'); if (h) h.textContent = 'Yêu cầu bóc tách bản vẽ kỹ thuật';
  })();
  /* ---------- bản đồ dự án: chú thích khi rê chuột hoặc chạm ---------- */
  var pm = document.querySelector('.pm-map');
  if (pm) {
    var tip = pm.querySelector('.vm-tip'), cur = null;
    var showTip = function (g) {
      if (cur) cur.classList.remove('on'); cur = g; g.classList.add('on');
      var c = g.querySelector('circle').getBoundingClientRect(), b = pm.getBoundingClientRect();
      tip.textContent = g.getAttribute('data-tip');
      tip.style.left = (c.left + c.width / 2 - b.left) + 'px'; tip.style.top = (c.top - b.top) + 'px';
      tip.classList.add('show');
    };
    var hideTip = function () { if (cur) cur.classList.remove('on'); cur = null; tip.classList.remove('show'); };
    pm.querySelectorAll('.vm-dot, .vm-kho').forEach(function (g) {
      g.addEventListener('mouseenter', function () { showTip(g); });
      g.addEventListener('focus', function () { showTip(g); });
      g.addEventListener('click', function () { showTip(g); });
      g.addEventListener('mouseleave', hideTip); g.addEventListener('blur', hideTip);
    });
  }

  /* ---------- thước chọn cỡ ống ---------- */
  document.querySelectorAll('.sizeruler').forEach(function (sr) {
    var out = sr.querySelector('.sr-out');
    sr.querySelectorAll('.sr-b').forEach(function (b) {
      b.addEventListener('click', function () {
        sr.querySelectorAll('.sr-b').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var set = function (k, v) { var el = out.querySelector('[data-k=' + k + ']'); if (el) el.textContent = v; };
        set('dn', b.dataset.dn); set('od', b.dataset.od + ' mm'); set('id', b.dataset.id + ' mm'); set('p', b.dataset.p); set('j', b.dataset.j);
      });
    });
  });

  /* ---------- thanh liên hệ dính trên trang sản phẩm ---------- */
  var sb = document.querySelector('.stickybar'), hero = document.querySelector('.phero');
  if (sb && hero && 'IntersectionObserver' in window) {
    var sbLink = sb.querySelector('a');
    var sbHdr = document.querySelector('header.site');
    var sbTop = function () { sb.style.top = (sbHdr ? sbHdr.offsetHeight : 0) + 'px'; };
    sbTop(); addEventListener('resize', sbTop);
    new IntersectionObserver(function (es) {
      var past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      sb.classList.toggle('show', past); sb.setAttribute('aria-hidden', past ? 'false' : 'true');
      if (sbLink) sbLink.tabIndex = past ? 0 : -1;
    }).observe(hero);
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
        var el = en.target, to = +el.getAttribute('data-to'), suf = el.getAttribute('data-suffix') || '', t0 = null, D = +(el.getAttribute('data-dur') || 800), slow = D > 2000;
        var step = function (t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / D);
          el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, slow ? 2 : 3)))) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counts.forEach(function (el) { io.observe(el); });
  }

  /* ---------- nguồn truy cập (UTM, gclid) ghi vào form để biết đơn đến từ quảng cáo nào ---------- */
  var SRC_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid'];
  var src = {};
  try { src = JSON.parse(sessionStorage.getItem('ap_src') || '{}') || {}; } catch (e) { src = {}; }
  try {
    var qs = new URLSearchParams(location.search), got = false;
    SRC_KEYS.forEach(function (k) { var v = qs.get(k); if (v) { src[k] = v.slice(0, 120); got = true; } });
    if (got) sessionStorage.setItem('ap_src', JSON.stringify(src));
  } catch (e) {}
  document.querySelectorAll('form.boq').forEach(function (f) {
    var t = f.querySelector('input[name=trang]'); if (t) t.value = location.pathname;
    SRC_KEYS.forEach(function (k) { var el = f.querySelector('input[name=' + k + ']'); if (el && src[k]) el.value = src[k]; });
  });

  /* ---------- nút sao chép chỉ dẫn kỹ thuật ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('data-copy')); if (!el) return;
      var label = b.textContent, txt = el.textContent;
      var done = function (ok) { b.textContent = ok ? 'Đã sao chép' : 'Bôi đen để sao chép'; setTimeout(function () { b.textContent = label; }, 2500); };
      track('copy_spec', { spec_id: b.getAttribute('data-copy') });
      try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); }
      catch (e) {
        try { var r = document.createRange(); r.selectNodeContents(el); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); done(document.execCommand('copy')); }
        catch (e2) { done(false); }
      }
    });
  });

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
      showAlert('error', '<b>Chưa gửi được yêu cầu.</b> Vui lòng kiểm tra: ' + bad.join(', ') + '.');
      var first = form.querySelector('.invalid input, .invalid select, .invalid textarea');
      if (first) setTimeout(function () { first.focus(); }, 400);
      return;
    }
    if (live) {
      try { sessionStorage.setItem('ap_gui', form.getAttribute('data-form') || 'boq'); } catch (err) {}
      track('form_gui', { page_path: location.pathname });
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Đang gửi...';
      return; // gửi thật tới FormSubmit; trang cam-on.html chỉ hiện sau khi FormSubmit nhận dữ liệu
    }
    // Bản xem trước (không phải tên miền chính): không gửi, không báo thành công giả
    e.preventDefault();
    var lines = ['YÊU CẦU BÁO GIÁ DỰ ÁN'], data = {};
    new FormData(form).forEach(function (v, k) {
      if (k.charAt(0) === '_' || (typeof File !== 'undefined' && v instanceof File)) return;
      v = String(v).trim(); if (!v) return;
      (data[k] = data[k] || []).push(v);
    });
    Object.keys(data).forEach(function (k) { lines.push(k + ': ' + data[k].join(', ')); });
    var txt = lines.join('\n');
    var esc = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    showAlert('info', '<b>Đây là bản xem trước, yêu cầu chưa được gửi.</b> Biểu mẫu chỉ gửi thật khi chạy trên airpipevn.com. Bạn có thể sao chép nội dung dưới đây và gửi qua Zalo.<pre>' + esc + '</pre><button type="button" class="btn btn-ghost btn-sm copy">Sao chép nội dung</button>');
    var c = alertBox.querySelector('.copy');
    c.addEventListener('click', function () {
      try { navigator.clipboard.writeText(txt).then(function () { c.textContent = 'Đã sao chép'; }, function () { c.textContent = 'Bôi đen nội dung để sao chép'; }); }
      catch (err) { c.textContent = 'Bôi đen nội dung để sao chép'; }
    });
  });
  form.addEventListener('input', function (e) { if (e.target.closest('.invalid')) checkField(e.target); });
  form.addEventListener('change', function (e) { if (e.target.closest('.f')) checkField(e.target); });
})();

(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.yt[data-id]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-id') + '?autoplay=1&rel=0';
    f.title = a.getAttribute('aria-label') || 'Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    var w = document.createElement('div');
    w.className = 'yt';
    w.appendChild(f);
    a.replaceWith(w);
  });
})();

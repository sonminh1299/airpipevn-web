/* AIRpipe: giao dien nang cap 23/12/2026, dung chung ban Viet va ban Trung.
   Phong to anh: PhotoSwipe 5.4.4 (MIT, github.com/dimsemenov/PhotoSwipe), chi tai khi bam vao anh. */
(function () {
  'use strict';
  var D = document, W = window, zh = D.documentElement.lang.indexOf('zh') === 0;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var calm = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = W.matchMedia && matchMedia('(max-width: 620px)');
  var T = zh ? {
    ph: '搜索产品、文章、资料', close: '关闭', hint: '常用入口', none: '没有找到相关内容。可换一个词，或直接发送询价。', res: '条结果', zoom: '放大图片：', more: '显示全部', hub: 'knowledge.html', docs: 'downloads.html',
    quick: [['aluminum-pipe.html', '铝合金压缩空气管道', 'DN20–DN200'], ['aluminum-air-pipe-sizing.html', '管径速查表', '按流量和管长'], ['downloads.html', '资料下载', '目录与证书'], ['projects.html', '项目案例', ''], ['quote.html', '询价', '发送图纸或 BOQ']],
    n: function (n) { return n + ' 篇文章'; }, no: '没有匹配的文章'
  } : {
    ph: 'Tìm sản phẩm, bài viết, tài liệu', close: 'Đóng', hint: 'Hay được xem', none: 'Không thấy nội dung phù hợp. Thử từ khác hoặc gửi câu hỏi ở trang báo giá.', res: 'kết quả', zoom: 'Phóng to ảnh: ', more: 'Xem đủ', hub: 'kien-thuc.html', docs: 'tai-lieu.html',
    quick: [['ong-nhom-khi-nen.html', 'Ống nhôm khí nén', 'DN20–DN200, thông số và thử nghiệm'], ['ong-nhom-khi-nen.html#tinh-co-ong', 'Tính cỡ ống khí nén', 'Theo lưu lượng hoặc kW và chiều dài'], ['kien-thuc-gia-ong-nhom-khi-nen.html', 'Giá phụ thuộc vào gì', ''], ['tai-lieu.html', 'Catalogue và chứng nhận', 'Tải PDF'], ['bao-gia.html', 'Yêu cầu báo giá', 'Gửi bản vẽ hoặc BOQ']],
    n: function (n) { return n + ' bài'; }, no: 'Không có bài khớp'
  };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var plain = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); };

  var ev = function (n, p) { if (W.apTrack) W.apTrack(n, p); };
  /* tu ngan ("gia", "van") phai khop nguyen tu, khong dinh "giai", "vang" */
  var has = function (t, k) { return zh || k.length > 3 || /\d/.test(k) ? t.indexOf(k) > -1 : new RegExp('(^|[^a-z0-9])' + k.replace(/[^a-z0-9]/g, '') + '(?![a-z0-9])').test(t); };

  /* ---------- tai truoc trang khi re chuot: bam la mo ngay ---------- */
  if (W.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var sr = D.createElement('script'); sr.type = 'speculationrules';
    sr.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/tai-lieu/*' } }, { not: { selector_matches: '[download],[target=_blank]' } }] }, eagerness: 'moderate' }] });
    D.head.appendChild(sr);
  }

  /* ---------- muc luc ngang ---------- */
  var sn = $('.secnav');
  if (sn && 'IntersectionObserver' in W) {
    var box = $('.sn-in', sn), links = $$('a', box), map = {}, vis = {};
    links.forEach(function (a) { var s = D.getElementById(a.hash.slice(1)); if (s) map[s.id] = a; });
    var pick = function () {
      var on = null, line = innerHeight * 0.32;
      $$('main > section').forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line && map[s.id]) on = s.id; });
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (on) { var a = map[on]; a.setAttribute('aria-current', 'true'); box.scrollTo({ left: a.offsetLeft - box.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }
    };
    var io = new IntersectionObserver(function () { pick(); }, { rootMargin: '-32% 0px -67% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(D.getElementById(id)); });
  }

  /* ---------- nha may mau ---------- */
  var nm = $('.nhamay');
  if (nm) {
    var svg = $('.nm-svg', nm), stage = $('.nm-stage', nm), all = $('.nm-all', nm), V = JSON.parse(nm.getAttribute('data-view'));
    var FULL = [-100, 90, 1300, 510], cur = FULL.slice(), raf = 0, still = calm;
    var fit = function (v) {      // khung nhin om tron vung can xem, giu dung ti le khung hinh
      var r = stage.getBoundingClientRect(), k = r.height / r.width, w = v[2], h = v[3];
      if (h / w < k) h = w * k; else w = h / k;
      var x = v[0] + v[2] / 2 - w / 2, y = v[1] + v[3] / 2 - h / 2;
      return [x, Math.min(y, 606 - h), w, h];
    };
    var fullFit = function () { return fit(FULL); };
    var set = function (v) { cur = v; svg.setAttribute('viewBox', v.map(function (n) { return n.toFixed(1); }).join(' ')); };
    var go = function (to) {
      cancelAnimationFrame(raf);
      if (still) return set(to);
      var a = cur, t0 = null;
      var step = function (t) {
        if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / 620), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        set(a.map(function (n, i) { return n + (to[i] - n) * e; })); if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    var view = null;
    var target = function () { return view === null ? fullFit() : fit(V[view]); };
    var mark = function (n) {
      $$('.mk', nm).forEach(function (m) { m.classList.toggle('on', m.getAttribute('data-spot') === String(n)); });
      $$('.nm-sp button', nm).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-spot') === String(n)); });
    };
    var sys = function (k, zoom) {
      nm.setAttribute('data-on', k);
      $$('.nm-tabs button', nm).forEach(function (b) {
        var y = b.getAttribute('data-sys') === k; b.setAttribute('aria-selected', y ? 'true' : 'false'); b.tabIndex = y ? 0 : -1;
        if (y && zoom !== null) { var tb = b.parentNode; tb.scrollTo({ left: b.offsetLeft - tb.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); }
      });
      $$('.nm-pan', nm).forEach(function (p) { p.classList.toggle('on', p.id === 'nm-p-' + k); });
      mark(0); view = zoom ? k : null; all.hidden = !zoom; if (zoom !== null) go(target());
    };
    var spot = function (n) {
      var m = $('.mk[data-spot="' + n + '"]', nm), k = ['air', 'fire', 'water', 'ssair'].filter(function (c) { return m.classList.contains(c); })[0];
      if (nm.getAttribute('data-on') !== k) sys(k, null);
      mark(n); view = String(n); all.hidden = false; go(target());
    };
    nm.addEventListener('click', function (e) {
      var s = e.target.closest('[data-spot]'); if (s) { ev('xem_so_do', { muc: 'diem ' + s.getAttribute('data-spot') }); return spot(s.getAttribute('data-spot')); }
      var b = e.target.closest('.nm-tabs button, .nm-svg .sys'); if (b) { ev('xem_so_do', { muc: b.getAttribute('data-sys') }); return sys(b.getAttribute('data-sys'), phone && phone.matches); }
      if (e.target.closest('.nm-all')) { view = null; mark(0); all.hidden = true; go(target()); }
    });
    $('.nm-tabs', nm).addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var bs = $$('.nm-tabs button', nm), i = bs.indexOf(D.activeElement), n = bs[(i + d + bs.length) % bs.length]; n.focus(); sys(n.getAttribute('data-sys'), phone && phone.matches);
    });
    if (phone && phone.matches) { view = 'air'; all.hidden = false; }
    set(target());
    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { set(target()); }, 120); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { nm.classList.toggle('run', es[0].isIntersecting); }, { threshold: .15 }).observe(stage);
    /* chuyen dong nang cao: chi trang tieng Viet, chi tai khi sap cuon toi */
    nm.api = { sys: function (k) { sys(k, phone && phone.matches); }, spot: spot, home: function () { view = phone && phone.matches ? nm.getAttribute('data-on') : null; mark(0); all.hidden = view === null; go(target()); } };
    var here = (D.currentScript && D.currentScript.src || '').replace(/ui\.js.*$/, ''), save = navigator.connection && navigator.connection.saveData;
    if (!zh && 'IntersectionObserver' in W && W.MutationObserver) {
      var load = function () {
        still = false;
        var css = D.createElement('link'); css.rel = 'stylesheet'; css.href = here.replace(/js\/$/, 'css/') + 'nha-may.css?v=20261228b';
        var js = function (u, f) { var s = D.createElement('script'); s.src = here + u; s.onload = f; D.head.appendChild(s); };
        css.onload = function () { js('gsap.min.js?v=3151', function () { js('nha-may.js?v=20261228b'); }); };
        D.head.appendChild(css);
      }, want = false; try { want = localStorage.getItem('nm_chay') === '1'; } catch (e) {}
      if ((calm || save) && !want) {   /* may tat hieu ung hoac tiet kiem du lieu: dung yen, nguoi xem tu bam moi chay */
        var on = D.createElement('button'); on.type = 'button'; on.className = 'nm-on'; on.textContent = 'Cho nhà máy chạy';
        on.addEventListener('click', function () { on.remove(); try { localStorage.setItem('nm_chay', '1'); } catch (e) {} ev('xem_so_do', { muc: 'bat chuyen dong' }); load(); });
        stage.appendChild(on);
      } else {
        var pre = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { pre.disconnect(); load(); } }, { rootMargin: '500px 0px' }); pre.observe(stage);
      }
    }
  }

  /* ---------- goi y nhanh co ong theo kW ---------- */
  var qs = $('.qs');
  if (qs) qs.addEventListener('click', function (e) {
    var b = e.target.closest('.qs-k button'); if (!b) return;
    ev('chon_co_ong', { kw: b.textContent.trim() });
    $$('.qs-k button', qs).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var f = function (k, v) { $('[data-k=' + k + ']', qs).textContent = v; }, num = function (v) { return parseFloat(v.replace(',', '.')); };
    f('dn', 'DN' + b.dataset.dn); f('id', b.dataset.id); f('id2', b.dataset.id + ' mm'); f('q', b.dataset.q);
    var o = $('.qo', qs), i = $('.qi', qs), ro = num(b.dataset.od), ri = num(b.dataset.id);
    o.setAttribute('r', ro); i.setAttribute('r', ri); o.style.r = ro + 'px'; i.style.r = ri + 'px';
  });

  /* ---------- loc bai trong trang kien thuc ---------- */
  var hq = $('#hub-q');
  if (hq) {
    var cards = $$('.hub-group .card, .kn .app').map(function (c) { return { el: c, t: plain(c.textContent) }; }), out = $('.hubs-n');
    var filt = function () {
      var w = plain(hq.value).trim().split(/\s+/).filter(Boolean), n = 0;
      var run = function (f) { n = 0; cards.forEach(function (c) { var ok = w.every(function (x) { return f(c.t, x); }); c.el.hidden = !ok; if (ok) n++; }); };
      run(has); if (!n) run(function (t, x) { return t.indexOf(x) > -1; });
      $$('.hub-group').forEach(function (g) { g.hidden = !$('.card:not([hidden])', g); });
      out.textContent = w.length ? (n ? T.n(n) : T.no) : '';
    };
    hq.addEventListener('input', filt); if (hq.value) filt();
  }

  /* ---------- tim trong web ---------- */
  var sb = $('.sbtn'), dlg = null, idx = null;
  var build = function () {
    var seen = {}, list = [], add = function (u, t, d, im, w) { t = (t || '').trim(); if (!u || !t || seen[u]) return; seen[u] = 1; list.push({ u: u, t: t, d: (d || '').trim(), im: im, p: plain(t), q: plain(d || ''), w: w || 0 }); };
    $$('nav.main .dd-menu a').forEach(function (a) { var s = $('span', a), im = $('img', a), t = [].filter.call(a.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join(''); add(a.getAttribute('href'), t, s && s.textContent, im && im.getAttribute('src'), 3); });
    T.quick.forEach(function (q) { add(q[0], q[1], q[2], null, 2); });
    $$('nav.main > a').forEach(function (a) { add(a.getAttribute('href'), a.textContent, '', null, 1); });
    var get = function (u) { return fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) { return new DOMParser().parseFromString(h, 'text/html'); }).catch(function () { return null; }); };
    return Promise.all([get(T.hub), get(T.docs)]).then(function (r) {
      if (r[0]) $$('.hub-group .card, .kn .app', r[0]).forEach(function (c) { var a = $('a[href]', c), h = $('h3', c), p = $('p', c), im = $('img', c); if (a && h) add(a.getAttribute('href'), h.textContent, p && p.textContent, im && im.getAttribute('src'), 1); });
      if (r[1]) $$('a[href$=".pdf"]', r[1]).forEach(function (a) { var b = a.closest('.doc, .card, tr, li'), h = b && ($('h3, b, td', b)); if (h) add(a.getAttribute('href'), h.nodeName === 'TD' && h.firstChild ? h.firstChild.textContent : h.textContent, 'PDF', null, 0); });
      return list;
    });
  };
  var render = function (q) {
    var o = $('.sd-out', dlg), w = plain(q).trim().split(/\s+/).filter(Boolean);
    var row = function (x) { return '<a href="' + esc(x.u) + '"' + (x.im ? '' : ' class="noi"') + '>' + (x.im ? '<img src="' + esc(x.im) + '" width="72" height="48" alt="">' : '') + '<span><b>' + esc(x.t) + '</b>' + (x.d ? '<span>' + esc(x.d) + '</span>' : '') + '</span></a>'; };
    if (!w.length) { o.innerHTML = '<p>' + T.hint + '</p>' + T.quick.map(function (k) { return row({ u: k[0], t: k[1], d: k[2] }); }).join(''); return; }
    if (!idx) return;
    var raw = String(q).toLowerCase().trim().split(/\s+/).filter(Boolean);
    var find = function (f) {
      return idx.map(function (x) {
        var s = 0, hit = 0; w.forEach(function (k, i) { if (f(x.p, k)) { s += 10; hit++; if (raw[i] && (' ' + x.t.toLowerCase() + ' ').indexOf(raw[i]) > -1) s += 4; } else if (f(x.q, k)) { s += 3; hit++; } });
        return { x: x, s: s ? s + x.w + (hit === w.length ? 100 : 0) : 0 };
      }).filter(function (a) { return a.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    };
    var r = find(has); if (!r.length) r = find(function (t, k) { return t.indexOf(k) > -1; });
    var full = r.filter(function (a) { return a.s >= 100; }), top = (full.length >= 4 ? full : r).slice(0, 10).map(function (a) { return a.x; });
    if (/(dn|phi|od) ?\d|\d ?(kw|hp|mm|bar)|^\d+$/.test(plain(q))) T.quick.slice(0, 2).reverse().forEach(function (k) { top = top.filter(function (x) { return x.u !== k[0]; }); top.unshift({ u: k[0], t: k[1], d: k[2] }); });
    o.innerHTML = top.length ? top.map(row).join('') : '<p>' + T.none + '</p>' + T.quick.map(function (k) { return row({ u: k[0], t: k[1], d: k[2] }); }).join('');
  };
  var openS = function () {
    if (!dlg) {
      dlg = D.createElement('dialog'); dlg.className = 'sd'; dlg.setAttribute('aria-label', T.ph);
      dlg.innerHTML = '<div class="sd-in"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input type="search" placeholder="' + T.ph + '" aria-label="' + T.ph + '" autocomplete="off" enterkeyhint="search"><button type="button">' + T.close + '</button></div><div class="sd-out"></div>';
      D.body.appendChild(dlg);
      var inp = $('input', dlg);
      inp.addEventListener('input', function () { render(inp.value); });
      $('button', dlg).addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { var a = e.target.closest('.sd-out a'); if (a) ev('tim_trong_web', { chon: a.getAttribute('href') }); if (e.target === dlg || a) dlg.close(); });
      dlg.addEventListener('keydown', function (e) {
        var a = $$('.sd-out a', dlg), i = a.indexOf(D.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); dlg.close(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); if (a[i + 1]) a[i + 1].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? a[i - 1] : inp).focus(); }
        else if (e.key === 'Enter' && D.activeElement === inp && a[0]) { e.preventDefault(); a[0].click(); }
      });
      build().then(function (l) { idx = l; render(inp.value); });
      render('');
    }
    dlg.showModal(); $('input', dlg).select();
  };
  if (sb && W.HTMLDialogElement) {
    sb.addEventListener('click', openS);
    D.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((D.activeElement || {}).tagName || '')) { e.preventDefault(); openS(); } });
  } else if (sb) sb.hidden = true;

  /* ---------- bam anh de phong to ---------- */
  var base = (D.currentScript && D.currentScript.src || '').replace(/ui\.js.*$/, '');
  var good = function (im) { return !im.closest('a, button, .hero3, .slider, .ct, .rel, .nhamay, .ind, .certwall, .doc-cover, .wxqr, .cta-band, header, footer, .realwork.is-live') && (+im.getAttribute('width') || im.naturalWidth) >= 440; };
  var ims = $$('main img').filter(good);
  ims.forEach(function (im) { im.classList.add('zo'); im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', T.zoom + im.alt); });
  var big = function (im) {
    var s = im.getAttribute('srcset'), u = im.currentSrc || im.src, w = 0;
    if (s) s.split(',').forEach(function (p) { p = p.trim().split(/\s+/); var n = parseInt(p[1], 10) || 0; if (n > w) { w = n; u = p[0]; } });
    var aw = im.naturalWidth || +im.getAttribute('width'), ah = im.naturalHeight || +im.getAttribute('height'); w = w || aw;
    return { src: u, w: w, h: Math.round(w * ah / aw), msrc: im.currentSrc || im.src, element: im, alt: im.alt };
  };
  var zoom = function (im) {
    var scope = im.closest('.gallery, .gal, .projects, .tech, article, .article') || im.closest('section') || D.body;
    var set = ims.filter(function (x) { return scope.contains(x) && !x.closest('[hidden]'); });
    if (!$('#pswp-css')) { var l = D.createElement('link'); l.id = 'pswp-css'; l.rel = 'stylesheet'; l.href = base.replace(/js\/$/, 'css/') + 'photoswipe.css'; D.head.appendChild(l); }
    import(base + 'photoswipe.esm.min.js').then(function (m) {
      var p = new m.default({ dataSource: set.map(big), index: Math.max(0, set.indexOf(im)), bgOpacity: .94, showHideAnimationType: calm ? 'none' : 'zoom', wheelToZoom: true, closeTitle: T.close, zoomTitle: zh ? '缩放' : 'Phóng to', arrowPrevTitle: zh ? '上一张' : 'Ảnh trước', arrowNextTitle: zh ? '下一张' : 'Ảnh sau' });
      p.on('uiRegister', function () {
        p.ui.registerElement({ name: 'cap', className: 'pswp__cap', appendTo: 'root', onInit: function (el) { p.on('change', function () { var i = set[p.currIndex], f = i && i.closest('figure'), c = f && $('figcaption', f); el.textContent = (c ? c.textContent : i.alt) || ''; }); } });
      });
      p.init();
    });
  };
  D.addEventListener('click', function (e) { var im = e.target.closest && e.target.closest('img.zo'); if (im && good(im)) zoom(im); });
  D.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('zo')) { e.preventDefault(); zoom(e.target); } });

  /* ---------- dien thoai: rut gon bang chung nhan dai ---------- */
  $$('.certs tbody').forEach(function (tb) {
    var n = tb.rows.length; if (n < 7) return;
    tb.classList.add('clamp-rows');
    var b = D.createElement('button'); b.type = 'button'; b.className = 'more-btn'; b.textContent = T.more + ' ' + n + (zh ? ' 项' : ' tiêu chuẩn');
    b.addEventListener('click', function () { tb.classList.remove('clamp-rows'); b.remove(); });
    tb.parentNode.parentNode.insertBefore(b, tb.parentNode.nextSibling);
  });
})();

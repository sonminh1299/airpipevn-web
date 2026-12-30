/* So do nha may song dong. Chuyen dong: GSAP 3.15.1 (github.com/greensock/GSAP), tai cham.
   Moi he ong co mot chuyen rieng, chi he dang chon moi chay:
   air   khi di hai phia quanh mach vong, tay robot xep hop, xi lanh dong dau, may CNC chay
   fire  co lua thi dau phun gan nhat mo, nuoc chi chay khi do
   water nuoc cap bon, len chiller; ssair khi qua loc tinh roi toi may chiet */
(function () {
  'use strict';
  var nm = document.querySelector('.nhamay'), g = window.gsap;
  if (!nm || !g || !nm.api || nm.classList.contains('live')) return;
  var svg = nm.querySelector('.nm-svg'), stage = nm.querySelector('.nm-stage'), NS = 'http://www.w3.org/2000/svg';
  var $ = function (s, r) { return (r || svg).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || svg).querySelectorAll(s)); };
  var el = function (t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  var eqs = $('.eqs'), S = {}, small = innerWidth < 700;
  ['air', 'fire', 'water', 'ssair'].forEach(function (k) { S[k] = $('.sys.' + k); });
  var arm0 = $('.arm'), coil = $('.coil');
  if (!eqs || !arm0 || !coil || !S.air || !S.fire || !S.water || !S.ssair) return;
  var seen = nm.classList.contains('run') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var COL = { air: '#2f8be6', fire: '#e2392f', water: '#b4c2d0', ssair: '#b4c2d0' };

  /* ---- ong: mach vong tach hai nua de khi di hai phia ---- */
  var ring = 'M297 276H786V340H297', two = 'M297 276H786V308M297 340H786V308';
  $$('path', S.air).forEach(function (p) { if (p.getAttribute('d') === ring) p.setAttribute('d', two); });
  Object.keys(S).forEach(function (k) {
    var hit = $('.hit', S[k]), first = S[k].firstChild;
    $$('.p', S[k]).forEach(function (p) {
      var d = p.getAttribute('d'), w = +p.getAttribute('stroke-width');
      S[k].insertBefore(el('path', { 'class': 'gw', d: d, stroke: COL[k], 'stroke-width': w * 2.7 }), first);
      S[k].insertBefore(el('path', { 'class': 'gh', d: d, stroke: COL[k], 'stroke-width': w }), first);
    });
    var flow = k === 'fire' ? [['M-16 556H12', 9], ['M44 540H72V222H610', 10], ['M610 222V240', 5]] : $$('.p', S[k]).map(function (p) { return [p.getAttribute('d'), +p.getAttribute('stroke-width')]; });
    var before = $('.k,.kr,.ks,.vlv,.flt,.hose', S[k]) || hit;
    flow.forEach(function (f) { ['f1', 'f2'].forEach(function (c) { S[k].insertBefore(el('path', { 'class': c, d: f[0], 'stroke-width': Math.max(1.8, f[1] * (c === 'f1' ? .5 : .34)) }), before.parentNode === S[k] ? before : hit); }); });
  });

  /* lap ong dan tu nguon ra xa, khop noi bat vao sau */
  var START = { air: [0, .22, .4, .62, .95, 1.08, 1.28, 1.3], fire: null, water: [0, .55, .45, .35, .4], ssair: [0] };
  var drawing = {};
  var draw = function (k, slow) {
    if (drawing[k]) drawing[k].progress(1).kill();
    var ps = $$('.p', S[k]), hs = $$('.hl2', S[k]), ks = $$('.k,.kr,.ks,.vlv,.flt,.hose,.hs,.spk', S[k]), tl = g.timeline({ defaults: { ease: 'power2.inOut' } }), u = slow ? 1.5 : .8;
    ps.forEach(function (p, i) {
      var bb = p.getBBox(), len = p.getAttribute('d') === two ? 522 : p.getTotalLength() + 1, at;
      if (START[k]) at = START[k][i] || 0; else at = i === 0 ? 0 : i === 1 ? .15 : .35 + bb.x / 1140 * .95;
      var du = Math.max(.22, Math.min(1.1, len / 900));
      [p, hs[i]].forEach(function (x) { if (!x) return; tl.fromTo(x, { strokeDasharray: len + ' ' + (len + 4), strokeDashoffset: len }, { strokeDashoffset: 0, duration: du * u, clearProps: 'strokeDasharray,strokeDashoffset' }, at * u); });
    });
    ks.forEach(function (c) {
      var bb = c.getBBox(), at = k === 'air' ? (bb.y > 380 ? (bb.x < 250 ? .2 : bb.x < 330 ? .55 : 1.35) : .75 + (bb.x - 297) / 490 * .55) : k === 'fire' ? .4 + Math.max(0, bb.x) / 1140 * .95 : .35 + (k === 'water' ? (1140 - bb.x) / 280 * .35 : (bb.x - 800) / 290 * .4);
      tl.fromTo(c, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .32, ease: 'back.out(2.2)', clearProps: 'transform' }, Math.max(0, at) * u);
    });
    S[k].classList.remove('go');
    tl.call(function () { if (k !== 'fire') S[k].classList.add('go'); }, null, tl.duration() * .8);
    return (drawing[k] = tl);
  };

  /* ---- thiet bi ---- */
  var T = {};
  /* may nen: quat; binh chua: kim dong ho */
  var fan = el('g', {}, eqs); el('circle', { 'class': 'fr', cx: 165, cy: 523, r: 11.5 }, fan);
  var bl = el('g', {}, fan); for (var i = 0; i < 4; i++) el('path', { 'class': 'fan', d: 'M165 523Q160 515 165 513.5Q171 514 165 523Z', transform: 'rotate(' + i * 90 + ' 165 523)' }, bl);
  var nd = $('[d="M239 498L244 492"]');

  /* tay robot hai khuc, tinh khop bang dong hoc nguoc */
  var jts = $$('.jt', eqs), old = [arm0, jts[0], jts[1], $('[d^="M456 508"]'), coil].concat($$('rect.eq2', eqs).filter(function (r) { return +r.getAttribute('y') === 526; }));
  old.forEach(function (o) { if (o) o.style.display = 'none'; });
  var fl = el('g', {}, eqs);
  el('path', { 'class': 'eq', d: 'M338 572H372V580H338Z' }, fl);
  el('path', { 'class': 'belt', d: 'M454 550.5H611' }, fl);
  var belt = fl.lastChild, box = [0, 1, 2].map(function () {
    var b = el('g', {}, fl); el('rect', { 'class': 'bx', x: -12, y: -20, width: 24, height: 20, rx: 2 }, b); el('path', { 'class': 'bt', d: 'M-12 -13H12M0 -20V-13' }, b);
    el('rect', { 'class': 'ok', x: -4, y: -10, width: 8, height: 6, rx: 1 }, b); return b;
  });
  var l1 = el('path', { 'class': 'lk1' }, fl), l2 = el('path', { 'class': 'lk2' }, fl), j0 = el('circle', { 'class': 'jt', cx: 406, cy: 558, r: 9 }, fl), j1 = el('circle', { 'class': 'jt', r: 7 }, fl), j2 = el('circle', { 'class': 'jt', r: 5 }, fl), fg = el('path', { 'class': 'fg' }, fl);
  /* canh tay xoay quanh de nhu robot that: r = tam voi, c = cos goc xoay (-1 trai, 1 phai) */
  var R = { r: 52, c: -1, y: 528, o: 1 }, wx = 354;
  var pose = function () {
    var sx = 406, sy = 558, L = 60, dy = R.y - sy, d = Math.min(118, Math.sqrt(R.r * R.r + dy * dy)), h = Math.sqrt(Math.max(0, L * L - d * d / 4));
    var ex = sx + (R.r / 2 + dy / d * h) * R.c, ey = sy + dy / 2 - R.r / d * h; wx = sx + R.r * R.c;
    l1.setAttribute('d', 'M' + sx + ' ' + sy + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1)); l2.setAttribute('d', 'M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + wx.toFixed(1) + ' ' + R.y.toFixed(1));
    j1.setAttribute('cx', ex); j1.setAttribute('cy', ey); j2.setAttribute('cx', wx); j2.setAttribute('cy', R.y);
    var w = 12.5 + R.o * 4; fg.setAttribute('d', 'M' + (wx - w) + ' ' + (R.y + 15) + 'V' + (R.y + 6) + 'H' + (wx + w) + 'V' + (R.y + 15));
  };
  pose();
  /* xi lanh khi dong dau hop */
  var press = el('g', {}, S.air); S.air.insertBefore(press, $('.hit', S.air));
  var rod = el('g', {}, press); el('rect', { 'class': 'rod', x: 538, y: 496, width: 4, height: 20 }, rod); el('rect', { 'class': 'rod', x: 533, y: 514, width: 14, height: 4, rx: 1 }, rod);
  el('rect', { 'class': 'cyl', x: 533, y: 488, width: 14, height: 18, rx: 2 }, press);
  var pf = [[532, 497, -10, -3], [532, 501, -10, 3], [548, 497, 10, -3], [548, 501, 10, 3]].map(function (a) { return [el('path', { 'class': 'pf', d: 'M' + a[0] + ' ' + a[1] + 'l' + a[2] * .6 + ' ' + a[3] * .6 }, press), a]; });
  /* may CNC */
  var cnc = el('g', {}, eqs); el('rect', { 'class': 'wk', x: 684, y: 538, width: 38, height: 8, rx: 1 }, cnc);
  var tool = el('g', {}, cnc); el('path', { 'class': 'dk', d: 'M-6 508H6V522H-6Z' }, tool); el('path', { 'class': 'wk', d: 'M-2 522H2V533L0 537L-2 533Z' }, tool);
  var sp = [0, 1, 2, 3, 4].map(function (n) { return el('path', { 'class': 'sp', d: 'M0 536l' + (4 + n) * (n % 2 ? -1 : 1) + ' ' + (-3 - n) }, tool); });

  (function () {
    var B = 4.8, tl = g.timeline({ repeat: -1, paused: true, onUpdate: function () { pose(); var t = this.time(); g.set(box[0], { x: t < .78 ? 354 : t < 2.3 ? wx : 474 }); } }), a = box[0], b = box[1], c = box[2], OK = function (x) { return x.lastChild; };
    g.set(a, { x: 354, y: 572 }); g.set(b, { x: 474, y: 548 }); g.set(c, { x: 540, y: 548 }); g.set([OK(a), OK(b)], { opacity: 0 }); g.set(tool, { x: 690 });
    var A = 'sine.inOut';
    /* gap hop tu ke, dat len bang tai */
    tl.to(R, { y: 542, duration: .45, ease: A }, .1).to(R, { o: 0, duration: .18 }, .55)
      .to(R, { y: 508, duration: .4, ease: A }, .78).to(a, { y: 538, duration: .4, ease: A }, .78)
      .to(R, { c: 1, r: 68, duration: 1.05, ease: A }, 1.05)
      .to(R, { y: 494, duration: .5, ease: 'sine.out' }, 1.1).to(a, { y: 524, duration: .5, ease: 'sine.out' }, 1.1)
      .to(R, { y: 518, duration: .5, ease: 'sine.in' }, 1.75).to(a, { y: 548, duration: .5, ease: 'sine.in' }, 1.75)
      .to(R, { o: 1, duration: .18 }, 2.3)
      .to(R, { y: 496, duration: .45, ease: A }, 2.5).to(R, { c: -1, r: 52, duration: 1.1, ease: A }, 2.75).to(R, { y: 528, duration: .7, ease: A }, 3.5);
    /* bang tai nhich mot nac: truoc khi hop moi dat xuong */
    tl.to(b, { x: 540, duration: 1.1, ease: 'power1.inOut' }, 0).to(c, { x: 598, duration: 1.1, ease: 'power1.inOut' }, 0).to(belt, { strokeDashoffset: -60, duration: 1.1, ease: 'power1.inOut' }, 0)
      .to(c, { opacity: 0, x: 606, duration: .4 }, 1.15);
    /* xi lanh dap, xa khi */
    [1.6].forEach(function (t) {
      tl.to(rod, { y: 10, duration: .14, ease: 'power3.in' }, t).call(function () {}, null, t + .14).to(b, { scaleY: .94, transformOrigin: '50% 100%', duration: .06, yoyo: true, repeat: 1 }, t + .14).set(OK(b), { opacity: 1 }, t + .15).to(rod, { y: 0, duration: .4, ease: 'power2.out' }, t + .32);
      pf.forEach(function (p) { tl.fromTo(p[0], { opacity: 0, x: 0, y: 0 }, { opacity: .95, duration: .08 }, t + .3).to(p[0], { x: p[1][2], y: p[1][3], opacity: 0, duration: .45, ease: 'power2.out' }, t + .38); });
    });
    /* hop moi len ke; cuoi vong ba hop doi vai nen lap lai khong giat */
    tl.set(c, { x: 354, y: 572, scale: .6, transformOrigin: '50% 100%' }, 2.6).set(OK(c), { opacity: 0 }, 2.6).to(c, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(1.6)' }, 2.7);
    tl.set({}, {}, B - .3);
    /* quay vong vai hop: xoay tham chieu bang cach dat lai vi tri dau */
    tl.eventCallback('onRepeat', null);
    T.air = [tl,
      g.timeline({ repeat: -1, paused: true }).to(tool, { x: 716, duration: 1.5, ease: 'none' }).to(tool, { y: -7, duration: .2 }).to(tool, { x: 690, duration: .5, ease: 'power2.inOut' }).to(tool, { y: 0, duration: .2 }),
      g.timeline({ paused: true, repeat: -1 }).to(sp, { keyframes: [{ opacity: 1, duration: .07 }, { opacity: 0, duration: .11 }], stagger: { each: .06 } }),
      g.to(bl, { rotation: 360, svgOrigin: '165 523', duration: .9, ease: 'none', repeat: -1, paused: true }),
      g.timeline({ repeat: -1, paused: true }).to(nd, { rotation: 32, svgOrigin: '239 498', duration: 1.3, ease: 'sine.inOut' }).to(nd, { rotation: 18, svgOrigin: '239 498', duration: .8, ease: 'sine.inOut' }).to(nd, { rotation: 0, svgOrigin: '239 498', duration: 1.6, ease: 'sine.inOut' }),
      g.to($$('.led'), { opacity: .35, duration: .7, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .35, paused: true })];
  })();

  /* ---- chay thu PCCC ---- */
  (function () {
    var f = el('g', {}, eqs), fo = el('path', { 'class': 'fo', d: 'M632 580C616 580 613 566 620 556C622 562 625 562 626 558C626 548 632 545 633 536C641 544 640 550 643 556C645 553 645 551 645 549C652 560 650 580 632 580Z' }, f), fi = el('path', { 'class': 'fi', d: 'M632 580C624 580 623 571 627 566C628 569 630 568 631 562C637 567 641 572 639 576C638 579 635 580 632 580Z' }, f);
    var sm = [0, 1, 2, 3].map(function (n) { return el('circle', { 'class': 'sm', cx: 626 + n * 4, cy: 548, r: 5 + n }, eqs); });
    var al = el('circle', { 'class': 'al', cx: 610, cy: 244, r: 9 }, S.fire), n = small ? 22 : 44, dr = [];
    for (var i = 0; i < n; i++) { var a = (i * 37 % n) / (n - 1) * 2 - 1, x = 610 + a * 58; dr.push([el('path', { 'class': 'dr', d: 'M0 0l' + (a * 3).toFixed(1) + ' 9' }, S.fire), x]); }
    var pump = el('g', {}, eqs); for (i = 0; i < 3; i++) el('path', { 'class': 'fan', d: 'M24 548Q19 540 24 537.5Q30 539 24 548Z', transform: 'rotate(' + i * 120 + ' 24 548)' }, pump);
    var drops = g.timeline({ repeat: -1, paused: true });
    dr.forEach(function (d, k) { drops.fromTo(d[0], { x: 610, y: 250, opacity: 0 }, { keyframes: { x: [610, 610 + (d[1] - 610) * .6, 610 + (d[1] - 610) * .9, d[1]], y: [250, 300, 410, 572], opacity: [.95, .95, .8, .25], easeEach: 'none' }, duration: .95, ease: 'power1.in', repeat: -1 }, k / n * .95); });
    var flick = g.timeline({ repeat: -1, paused: true }).to(fo, { scaleY: 1.12, scaleX: .94, transformOrigin: '50% 100%', duration: .16, ease: 'sine.inOut' }).to(fo, { scaleY: .94, scaleX: 1.05, duration: .19, ease: 'sine.inOut' }).to(fi, { scaleY: 1.18, transformOrigin: '50% 100%', duration: .14 }, 0).to(fi, { scaleY: .9, duration: .2 }, .15).to(fo, { scaleY: 1, scaleX: 1, duration: .13 });
    var spin = g.to(pump, { rotation: 360, svgOrigin: '24 548', duration: .7, ease: 'none', repeat: -1, paused: true });
    var layer = el('g', {}, S.fire); dr.forEach(function (d) { layer.appendChild(d[0]); }); S.fire.insertBefore(layer, S.fire.firstChild);
    g.set(layer, { opacity: 0 }); g.set(f, { scale: 0, svgOrigin: '632 580' });
    var tl = g.timeline({ repeat: -1, paused: true });
    tl.set(f, { scale: 0, svgOrigin: '632 580' }, 0).to(f, { scale: 1.25, svgOrigin: '632 580', duration: 1.6, ease: 'power2.out' }, .2)
      .to(al, { opacity: 1, duration: .15 }, 1.5).fromTo(al, { scale: .6, transformOrigin: '50% 50%' }, { scale: 1.9, duration: .55, repeat: 1, ease: 'power2.out' }, 1.5).to(al, { opacity: 0, duration: .2 }, 2.4)
      .call(function () { S.fire.classList.add('go'); }, null, 2.1).to(layer, { opacity: 1, duration: .25 }, 2.3)
      .to(f, { scale: .75, svgOrigin: '632 580', duration: 1.2, ease: 'sine.inOut' }, 2.9).to(f, { scale: 0, svgOrigin: '632 580', duration: 1.3, ease: 'power1.in' }, 4.1);
    sm.forEach(function (s, k) { tl.fromTo(s, { opacity: 0, y: 0, scale: .6, transformOrigin: '50% 50%' }, { opacity: .32, y: -20, scale: 1, duration: .5 }, 3.4 + k * .35).to(s, { opacity: 0, y: -74, scale: 2.1, duration: 1.4, ease: 'sine.out' }, 3.9 + k * .35); });
    tl.to(layer, { opacity: 0, duration: .5 }, 6.6).call(function () { S.fire.classList.remove('go'); }, null, 6.9).set({}, {}, 8.4);
    T.fire = [tl, drops, flick, spin];
  })();

  /* ---- nuoc sach va chiller ---- */
  (function () {
    var fans = [985, 1036, 1087].map(function (x) { return el('ellipse', { cx: x, cy: 136, rx: 17, ry: 1.7, 'class': 'fan' }, eqs); });
    var lv = [889, 963].map(function (x, n) {
      el('rect', { 'class': 'gl', x: x - 6, y: 456, width: 12, height: 58, rx: 6 }, eqs); var id = 'nmc' + n, cp = el('clipPath', { id: id }, svg); el('rect', { x: x - 4.6, y: 457.4, width: 9.2, height: 55.2, rx: 4.6 }, cp);
      var w = el('g', { 'clip-path': 'url(#' + id + ')' }, eqs); return el('path', { 'class': 'lv', d: 'M' + (x - 34) + ' 458q4 -2.6 8 0t8 0t8 0t8 0t8 0t8 0t8 0V560H' + (x - 34) + 'Z' }, w);
    });
    g.set(lv, { y: 34 });
    T.water = [g.to(fans, { attr: { rx: 2 }, duration: .13, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .04, paused: true }),
      g.to(lv, { x: 16, duration: 1.1, ease: 'none', repeat: -1, paused: true }),
      g.timeline({ repeat: -1, paused: true }).to(lv[0], { y: 6, duration: 5, ease: 'sine.inOut' }, 0).to(lv[1], { y: 12, duration: 5, ease: 'sine.inOut' }, .8).to(lv[0], { y: 34, duration: 4, ease: 'sine.inOut' }, 6).to(lv[1], { y: 34, duration: 4, ease: 'sine.inOut' }, 6.6)];
  })();

  /* ---- khi nen sach cho may chiet ---- */
  (function () {
    $$('.btl').forEach(function (b) { b.style.display = 'none'; });
    var oz = $('[d^="M1064 496"]'); if (oz) oz.style.display = 'none';
    var cp = el('clipPath', { id: 'nmb' }, svg); el('rect', { x: 1021, y: 490, width: 124, height: 64 }, cp);
    var out = el('g', { 'clip-path': 'url(#nmb)' }, eqs), line = el('g', {}, out), lev = [], cap = [];
    var shape = 'M0 552V532Q0 526 3 524V518H7V524Q10 526 10 532V552Z';
    for (var i = -3; i < 6; i++) {
      var x = 1025 + i * 20, id = 'nmv' + (i + 3), c = el('clipPath', { id: id }, svg); el('path', { d: shape, transform: 'translate(' + x + ' 0)' }, c);
      var w = el('g', { 'clip-path': 'url(#' + id + ')' }, line), r = el('rect', { 'class': 'bl', x: x, y: 528, width: 10, height: 25 }, w); g.set(r, { y: i === 5 ? 0 : 26 });
      el('path', { 'class': 'bo', d: shape, transform: 'translate(' + x + ' 0)' }, line); var k = el('rect', { 'class': 'cp', x: x + 2, y: 515, width: 6, height: 4, rx: 1 }, line); g.set(k, { opacity: i === 5 ? 1 : 0 });
      if (i > 1 && i < 5) { lev.push(r); cap.push(k); }
    }
    var nz = el('path', { 'class': 'ln2', d: 'M1070 497V505M1090 497V505M1110 497V505' }, eqs);
    var tl = g.timeline({ repeat: -1, paused: true });
    tl.to(nz, { y: 11, duration: .3, ease: 'power2.inOut' }, .1).to(lev, { y: 0, duration: 1.5, ease: 'none', stagger: .07 }, .4).to(nz, { y: 0, duration: .3, ease: 'power2.inOut' }, 2.1).to(cap, { opacity: 1, duration: .12, stagger: .08 }, 2.4)
      .to(line, { x: 60, duration: .95, ease: 'power2.inOut' }, 2.75).set({}, {}, 3.85);
    var du = [0, 1, 2, 3].map(function (n) { return el('circle', { 'class': 'du', cx: 802, cy: 390 + (n % 3) * 1.8, r: 1.5 }, S.ssair); }), dt = g.timeline({ repeat: -1, paused: true });
    du.forEach(function (d, n) { S.ssair.insertBefore(d, $('.flt', S.ssair)); g.set(d, { opacity: 0 }); dt.fromTo(d, { x: 0, opacity: 1 }, { x: 36, duration: .8, ease: 'none' }, n * .3).set(d, { opacity: 0 }, n * .3 + .8); });
    T.ssair = [tl, dt];
  })();

  /* ---- dieu khien ---- */
  nm.classList.add('live');
  var cap = document.createElement('p'); cap.className = 'nm-cap'; stage.appendChild(cap);
  var bar = document.createElement('div'); bar.className = 'nm-bar';
  var PL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>', PA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg>', ST = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3z"/></svg>';
  bar.innerHTML = '<button type="button" class="tr" aria-label="Đi một vòng nhà máy">' + PL + '<span>Đi một vòng nhà máy</span></button><button type="button" class="ps" aria-label="Tạm dừng chuyển động">' + PA + '</button>';
  stage.appendChild(bar); var tr = bar.firstChild, ps = bar.lastChild, ln = document.createElement('div'); ln.className = 'nm-tour'; stage.appendChild(ln);
  var CAP = { air: 'Khí đi hai phía quanh mạch vòng, tới từng máy', fire: 'Có cháy, đầu phun gần nhất tự mở', water: 'Nước cấp cho bồn và chiller trên mái', ssair: 'Khí qua lọc tinh rồi mới tới máy chiết' };
  var hold = false, tour = null, cur = null, inn = false;
  var last = ''; var say = function (t, h) { if (last === (h || '') + t) return; last = (h || '') + t; g.killTweensOf(cap); g.to(cap, { opacity: 0, duration: .14, onComplete: function () { nm.classList.toggle('tour', !!tour); cap.textContent = t; if (h) { var x = document.createElement('b'); x.textContent = h; cap.insertBefore(x, cap.firstChild); } g.to(cap, { opacity: 1, duration: .25 }); } }); };
  var sync = function () {
    var on = nm.getAttribute('data-on'), run = nm.classList.contains('run') && !hold && !document.hidden;
    if (on !== cur) { if (T[cur]) { T[cur][0].pause(0); } if (cur === 'fire') S.fire.classList.remove('go'); if (cur !== null || inn) draw(on); cur = on; if (!tour) say(CAP[on]); }
    Object.keys(T).forEach(function (k) { T[k].forEach(function (t) { t.paused(!(run && k === on)); }); });
    if (tour) tour.paused(!run);
    if (drawing[on]) drawing[on].paused(!run && drawing[on].progress() < 1 && inn);
  };
  var intro = function () { if (inn) return; inn = true; draw('air', true); };
  cur = nm.getAttribute('data-on'); say(CAP[cur]);
  if (seen) { inn = true; ['air', 'water', 'ssair'].forEach(function (k) { S[k].classList.add('go'); }); }
  else { ['water', 'ssair'].forEach(function (k) { S[k].classList.add('go'); }); draw('air', true).pause(0); }
  new MutationObserver(function () { if (nm.classList.contains('run')) intro(); sync(); }).observe(nm, { attributes: true, attributeFilter: ['data-on', 'class'] });
  document.addEventListener('visibilitychange', sync);

  ps.addEventListener('click', function () { hold = !hold; nm.classList.toggle('hold', hold); ps.innerHTML = hold ? PL : PA; ps.setAttribute('aria-label', hold ? 'Chạy tiếp chuyển động' : 'Tạm dừng chuyển động'); if (hold) stop(); sync(); });
  var stop = function (home) {
    if (!tour) return; tour.kill(); tour = null; nm.classList.remove('tour'); g.set(ln, { scaleX: 0 }); tr.innerHTML = PL + '<span>Đi một vòng nhà máy</span>'; tr.setAttribute('aria-label', 'Đi một vòng nhà máy'); if (home) nm.api.home(); say(CAP[nm.getAttribute('data-on')]);
  };
  var go = function () {
    nm.classList.add('tour');
    var n = 8, d = 4.2; tour = g.timeline({ onComplete: function () { stop(true); nm.api.sys('air'); } });
    tr.innerHTML = ST + '<span>Dừng</span>'; tr.setAttribute('aria-label', 'Dừng đi một vòng');
    for (var i = 1; i <= n; i++) (function (k) { tour.call(function () { nm.api.spot(k); var b = nm.querySelector('.nm-sp [data-spot="' + k + '"] span'); if (b) { var h = b.querySelector('b').textContent; say(b.textContent.slice(h.length), h); } }, null, (k - 1) * d + .01); })(i);
    tour.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: n * d, ease: 'none' }, 0);
  };
  tr.addEventListener('click', function () {
    if (tour) return stop(true); if (hold) ps.click();
    if (window.gtag) window.gtag('event', 'xem_so_do', { muc: 'di mot vong' });
    go();
  });
  /* tu di mot vong 1 lan khi khach dang xem so do, khong can bam; khach cham vao thi nhuong khach.
     May tat hieu ung chuyen canh: nha may van chay, chi khong tu lia khung hinh */
  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var wait = 0, done = false, off = function () { done = true; clearTimeout(wait); eye.disconnect(); };
    var eye = new IntersectionObserver(function (es) {
      clearTimeout(wait); if (done || !es[es.length - 1].isIntersecting) return;
      wait = setTimeout(function () { if (done || document.hidden) return; off(); if (!tour && !hold) go(); }, 5000);
    }, { threshold: .55 });
    eye.observe(stage); nm.addEventListener('pointerdown', off, true); nm.addEventListener('keydown', off, true);
  }
  nm.addEventListener('click', function (e) { if (tour && !e.target.closest('.nm-bar')) stop(); }, true);
  if (nm.classList.contains('run')) intro();
  sync();
})();

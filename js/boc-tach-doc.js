/* Đọc bản vẽ DXF và PDF thành một dạng chung:
   { lop:[{ten, mau, seg:[x1,y1,x2,y2,...], tat}], chu:[{x,y,s,rot,cao,lop}], khoi:[{ten,lop,x,y}], tile (m trên một đơn vị vẽ), bao, ghiChu }
   Trục y hướng lên. Tệp chỉ được đọc trong trình duyệt, không gửi đi đâu. */
const ACI = { 1: '#e53935', 2: '#c9a400', 3: '#2e9e3f', 4: '#009fb0', 5: '#2f5fe0', 6: '#c02bbf', 7: '#3a4653', 8: '#8a94a0', 9: '#aab3bd' };
export const mauACI = n => { n = Math.abs(n | 0); if (ACI[n]) return ACI[n]; if (n >= 250 || n < 1) return '#6b7682'; const s = [100, 60, 80, 45, 60, 40, 45, 30, 30, 20][n % 10]; return `hsl(${(Math.floor(n / 10) - 1) * 15},${s}%,40%)`; };
const DON_VI = { 1: 0.0254, 2: 0.3048, 4: 0.001, 5: 0.01, 6: 1, 14: 0.1 };

export function giaiMaDXF(buf) {
  const u = new Uint8Array(buf), dau = new TextDecoder('latin1').decode(u.subarray(0, 60000));
  if (dau.startsWith('AutoCAD Binary DXF')) throw new Error('Tệp là DXF nhị phân. Lưu lại dạng "AutoCAD DXF (ASCII)".');
  if (/^AC10\d\d/.test(dau)) throw new Error('Tệp là DWG. Mở bằng AutoCAD, GstarCAD hoặc ZWCAD rồi Save As sang DXF.');
  const ver = (dau.match(/\$ACADVER\s+1\s+(AC\d+)/) || [])[1] || 'AC1009', cp = (dau.match(/\$DWGCODEPAGE\s+3\s+(\S+)/) || [])[1] || '';
  let bang = 'utf-8'; if (ver < 'AC1021') { const m = cp.match(/(\d{3,4})$/); bang = m && +m[1] >= 1250 && +m[1] <= 1258 ? 'windows-' + m[1] : 'windows-1252'; }
  return new TextDecoder(bang).decode(u);
}
function* cap(s) { // từng cặp mã nhóm, giá trị
  let i = 0; const n = s.length;
  const dong = () => { let j = s.indexOf('\n', i); if (j < 0) j = n; const r = s.slice(i, s.charCodeAt(j - 1) === 13 ? j - 1 : j); i = j + 1; return r; };
  while (i < n) { const c = dong(); if (i > n) return; yield [parseInt(c, 10), dong()]; }
}
export function sachChu(s) {
  return s.replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/%%c/gi, 'Ø').replace(/%%d/gi, '°').replace(/%%p/gi, '±').replace(/%%[uo]/gi, '')
    .replace(/\\P/g, ' ').replace(/\\S([^;^/#]*)[\^/#]([^;]*);/g, ' $1/$2 ').replace(/\\[ACFHQTWacfhqtwp][^;\\]*;/g, '').replace(/\\~/g, ' ').replace(/\\[LlOoKk]/g, '').replace(/(^|[^\\])[{}]/g, '$1').replace(/[{}]/g, '').normalize('NFC').trim();
}
/* cung nhỏ (bo góc) đổi thành góc vuông tại giao hai tiếp tuyến để nhận ra co; ký hiệu nhảy ống thành dây cung */
function cungThanhDoan(a, b, quet) { // quet: góc quét có dấu, rad
  const q = Math.abs(quet), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  if (q < 1.8) { const h = Math.tan(q / 2) / 2 * Math.sign(quet); return [a, [mx + dy * h, my - dx * h], b]; }
  if (Math.abs(q - Math.PI) < 0.35) return [a, b];
  const n = Math.ceil(q / 0.26), R = Math.hypot(dx, dy) / 2 / Math.sin(q / 2), k = R * Math.cos(q / 2) / (Math.hypot(dx, dy) || 1) * Math.sign(quet), cx = mx - dy * k, cy = my + dx * k, t = Math.atan2(a[1] - cy, a[0] - cx), r = [];
  for (let i = 0; i <= n; i++) r.push([cx + Math.abs(R) * Math.cos(t + quet * i / n), cy + Math.abs(R) * Math.sin(t + quet * i / n)]); return r;
}

export function docDXF(s) {
  const lopTT = new Map(), khoiTT = new Map(), brTen = new Map(), brGoc = new Map(), header = {}, ents = [];
  let sec = '', bang = '', o = null, khoi = null, bien = '', poly = null;
  const f = (g, c, d = 0) => { for (const [k, v] of g) if (k === c) return parseFloat(v); return d; }, t = (g, c, d = '') => { for (const [k, v] of g) if (k === c) return v; return d; };
  const dong = () => {
    if (!o) return; const { l, g } = o; o = null;
    if (sec === 'TABLES') {
      if (l === 'LAYER') { const co = f(g, 62, 7); lopTT.set(t(g, 2), { mau: Math.abs(co), tat: co < 0 || (f(g, 70) & 1) === 1 }); }
      else if (l === 'BLOCK_RECORD') { const h = t(g, 5); brTen.set(h, t(g, 2)); const i = g.findIndex(x => x[0] === 1001 && x[1] === 'AcDbBlockRepBTag'); if (i >= 0) { const r = g.slice(i).find(x => x[0] === 1005); if (r) brGoc.set(t(g, 2), r[1]); } }
      return;
    }
    if (l === 'BLOCK') { khoi = { ten: t(g, 2), x: f(g, 10), y: f(g, 20), ents: [] }; khoiTT.set(khoi.ten, khoi); return; }
    if (l === 'ENDBLK') { khoi = null; return; }
    if (sec !== 'ENTITIES' && !(sec === 'BLOCKS' && khoi)) return;
    if (f(g, 67) === 1 || f(g, 60) === 1) { if (l === 'POLYLINE') poly = { bo: true, v: [] }; return; }
    const them = e => (khoi ? khoi.ents : ents).push(e), goc = { la: t(g, 8, '0'), co: f(g, 62, 256), lat: f(g, 230, 1) < 0 };
    if (l === 'LINE') them({ ...goc, l: 'D', lat: false, p: [[f(g, 10), f(g, 20)], [f(g, 11), f(g, 21)]] });
    else if (l === 'LWPOLYLINE') { const v = []; for (const [c, x] of g) { if (c === 10) v.push([parseFloat(x), 0, 0]); else if (c === 20 && v.length) v[v.length - 1][1] = parseFloat(x); else if (c === 42 && v.length) v[v.length - 1][2] = parseFloat(x); } them({ ...goc, l: 'P', kin: (f(g, 70) & 1) === 1, v }); }
    else if (l === 'POLYLINE') { const k = f(g, 70); poly = { ...goc, l: 'P', kin: (k & 1) === 1, v: [], bo: (k & 80) > 0, lat: goc.lat && !(k & 8) }; }
    else if (l === 'VERTEX') { if (poly && !(f(g, 70) & 16)) poly.v.push([f(g, 10), f(g, 20), f(g, 42)]); }
    else if (l === 'SEQEND') { if (poly && !poly.bo) them(poly); poly = null; }
    else if (l === 'ARC') { const x = f(g, 10), y = f(g, 20), r = f(g, 40), a = f(g, 50) * Math.PI / 180; let b = f(g, 51) * Math.PI / 180; while (b <= a) b += 2 * Math.PI; them({ ...goc, l: 'P', v: [[x + r * Math.cos(a), y + r * Math.sin(a), Math.tan((b - a) / 4)], [x + r * Math.cos(b), y + r * Math.sin(b), 0]] }); }
    else if (l === 'CIRCLE') { const x = f(g, 10), y = f(g, 20), r = f(g, 40); them({ ...goc, l: 'T', p: Array.from({ length: 17 }, (_, i) => [x + r * Math.cos(i * Math.PI / 8), y + r * Math.sin(i * Math.PI / 8)]) }); }
    else if (l === 'SPLINE') { const p = [], c = g.some(x => x[0] === 11) ? 11 : 10; for (const [k, x] of g) { if (k === c) p.push([parseFloat(x), 0]); else if (k === c + 10 && p.length) p[p.length - 1][1] = parseFloat(x); } them({ ...goc, l: 'D', lat: false, p }); }
    else if (l === 'TEXT' || l === 'ATTRIB') { const s = sachChu(t(g, 1)); if (s && !(l === 'ATTRIB' && f(g, 70) & 1)) { const h = f(g, 40, 1), hz = f(g, 72), ve = f(g, l === 'TEXT' ? 73 : 74), can = (hz || ve) && hz !== 3 && hz !== 5 && g.some(x => x[0] === 11), w = s.length * h * 0.62 * f(g, 41, 1); them({ ...goc, l: 'C', s, h, x: f(g, can ? 11 : 10), y: f(g, can ? 21 : 20), r: f(g, 50) * Math.PI / 180, dx: hz === 1 || hz === 4 ? 0 : hz === 2 ? -w / 2 : w / 2, dy: ve === 3 ? -h / 2 : ve === 2 || hz === 4 ? 0 : h / 2 }); } }
    else if (l === 'MTEXT') { const s = sachChu(g.filter(x => x[0] === 3).map(x => x[1]).join('') + t(g, 1)); if (s) { const h = f(g, 40, 1), at = f(g, 71, 1), w = Math.min(s.length * h * 0.62, f(g, 41) || 1e99), c = (at - 1) % 3, d = Math.floor((at - 1) / 3), r = g.some(x => x[0] === 11) ? Math.atan2(f(g, 21), f(g, 11)) : f(g, 50) * Math.PI / 180; them({ ...goc, l: 'C', lat: false, s, h, x: f(g, 10), y: f(g, 20), r, dx: [w / 2, 0, -w / 2][c], dy: [-h / 2, 0, h / 2][d] }); } }
    else if (l === 'MULTILEADER' || l === 'MLEADER') { const s = sachChu(t(g, 304)); if (s) them({ ...goc, l: 'C', lat: false, s, h: f(g, 41, 1), x: f(g, 12), y: f(g, 22), r: 0, dx: 0, dy: 0 }); }
    else if (l === 'INSERT') them({ ...goc, l: 'I', ten: t(g, 2), x: f(g, 10), y: f(g, 20), sx: f(g, 41, 1), sy: f(g, 42, 1), r: f(g, 50) * Math.PI / 180, nc: f(g, 70, 1) || 1, nr: f(g, 71, 1) || 1, dc: f(g, 44), dr: f(g, 45) });
  };
  for (const [c, v] of cap(s)) {
    if (c === 0) {
      dong(); const l = v.trim();
      if (l === 'SECTION') { sec = '?'; continue; } if (l === 'ENDSEC') { sec = ''; continue; }
      if (l !== 'TABLE' && l !== 'ENDTAB') o = { l, g: [] };
    } else if (sec === '?' && c === 2) { sec = v.trim(); o = null; }
    else if (sec === 'HEADER') { if (c === 9) bien = v.trim(); else if (header[bien] === undefined) header[bien] = v.trim(); }
    else if (o) o.g.push([c, c === 1 || c === 3 || c === 304 ? v : v.trim()]);
  }
  dong();
  if (!ents.length) throw new Error('Không thấy đối tượng nào trong Model Space của tệp DXF.');

  const lop = new Map(), chu = [], dsKhoi = [], ghiChu = []; let soSeg = 0, quaLon = false;
  const L = (la, co) => { const rieng = co !== 256 && co !== 0, k = rieng ? `${la} · màu ${co}` : la; let x = lop.get(k); if (!x) { const i = lopTT.get(la) || { mau: 7 }; lop.set(k, x = { ten: k, mau: mauACI(rieng ? co : i.mau), seg: [], tat: !!i.tat }); } return x; };
  const tenGoc = n => brGoc.has(n) ? brTen.get(brGoc.get(n)) || n : n;
  const ve = (ds, M, chaLa, chaCo, sau) => {
    const T = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
    for (const e of ds) {
      const la = e.la === '0' && chaLa ? chaLa : e.la, co = e.co === 0 && chaCo != null ? chaCo : e.co, k = e.lat ? -1 : 1; // OCS lật trục x
      const them = p => { const s = L(la, co).seg; for (let i = 1; i < p.length; i++) { const a = T(p[i - 1][0] * k, p[i - 1][1]), b = T(p[i][0] * k, p[i][1]); if (a[0] !== b[0] || a[1] !== b[1]) { s.push(a[0], a[1], b[0], b[1]); soSeg++; } } };
      if (soSeg > 3e6) { quaLon = true; return; }
      if (e.l === 'D' || e.l === 'T') them(e.p);
      else if (e.l === 'P') { const v = e.kin ? [...e.v, e.v[0]] : e.v; for (let i = 1; i < v.length; i++) them(v[i - 1][2] ? cungThanhDoan(v[i - 1], v[i], 4 * Math.atan(v[i - 1][2])) : [v[i - 1], v[i]]); }
      else if (e.l === 'C') { const c = Math.cos(e.r), s = Math.sin(e.r), p = T((e.x + e.dx * c - e.dy * s) * k, e.y + e.dx * s + e.dy * c), g = T((e.x + c) * k, e.y + s), g0 = T(e.x * k, e.y); L(la, co); chu.push({ x: p[0], y: p[1], s: e.s, rot: Math.atan2(g[1] - g0[1], g[0] - g0[0]), cao: e.h * Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), lop: la }); }
      else if (e.l === 'I') {
        const b = khoiTT.get(e.ten); if (!b || sau > 10) continue; const c = Math.cos(e.r), s = Math.sin(e.r), ten = tenGoc(e.ten);
        for (let i = 0; i < e.nr; i++) for (let j = 0; j < e.nc; j++) {
          const ox = e.x + j * e.dc * c - i * e.dr * s, oy = e.y + j * e.dc * s + i * e.dr * c, A = [e.sx * c, e.sx * s, -e.sy * s, e.sy * c], tx = ox - A[0] * b.x - A[2] * b.y, ty = oy - A[1] * b.x - A[3] * b.y;
          const B = [A[0] * k, A[1], A[2] * k, A[3], tx * k, ty], N = [M[0] * B[0] + M[2] * B[1], M[1] * B[0] + M[3] * B[1], M[0] * B[2] + M[2] * B[3], M[1] * B[2] + M[3] * B[3], ...T(B[4], B[5])];
          if (!/^\*/.test(ten)) { const p = T(ox * k, oy); dsKhoi.push({ ten, lop: la, x: p[0], y: p[1] }); }
          ve(b.ents, N, la, co === 256 ? (lopTT.get(la) || { mau: 7 }).mau : co, sau + 1);
        }
      }
    }
  };
  ve(ents, [1, 0, 0, 1, 0, 0], null, null, 0);
  if (quaLon) ghiChu.push('Bản vẽ quá lớn, chỉ đọc 3 triệu nét đầu. Nên xóa bớt lớp kiến trúc rồi lưu lại.');
  const kq = chuanHoa([...lop.values()].filter(l => l.seg.length), chu, dsKhoi, ghiChu), u = +header.$INSUNITS || 0, rong = Math.max(kq.bao[2] - kq.bao[0], kq.bao[3] - kq.bao[1]);
  kq.tile = DON_VI[u] || (rong > 2000 ? 0.001 : 1);
  if (u === 1 && rong * 0.0254 > 800) { kq.tile = 0.001; ghiChu.push('Tệp ghi đơn vị inch nhưng kích thước hợp với mm, đang lấy mm.'); }
  else if (!DON_VI[u]) ghiChu.push(`Tệp không ghi đơn vị, đang đoán là ${kq.tile === 1 ? 'mét' : 'mm'}.`);
  return kq;
}
/* dời gốc tọa độ về gần 0 để vẽ không bị rung nét, tính khung bao bỏ điểm lạc */
function chuanHoa(lop, chu, khoi, ghiChu) {
  const xs = [], ys = []; let tong = 0; lop.forEach(l => { tong += l.seg.length / 4; }); const b = Math.max(1, Math.floor(tong / 20000)); let i = 0;
  lop.forEach(l => { if (l.tat) return; for (let j = 0; j < l.seg.length; j += 4) if (i++ % b === 0) { xs.push(l.seg[j], l.seg[j + 2]); ys.push(l.seg[j + 1], l.seg[j + 3]); } });
  xs.sort((p, q) => p - q); ys.sort((p, q) => p - q); const bo = xs.length > 400 ? 0.002 : 0, lay = (a, t) => a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * t)))] || 0;
  const x0 = lay(xs, bo), y0 = lay(ys, bo), gx = Math.abs(x0) > 1e5 ? Math.floor(x0) : 0, gy = Math.abs(y0) > 1e5 ? Math.floor(y0) : 0;
  if (gx || gy) { lop.forEach(l => { for (let j = 0; j < l.seg.length; j += 2) { l.seg[j] -= gx; l.seg[j + 1] -= gy; } }); [...chu, ...khoi].forEach(p => { p.x -= gx; p.y -= gy; }); }
  return { lop, chu, khoi, ghiChu, goc: [gx, gy], bao: [x0 - gx, y0 - gy, lay(xs, 1 - bo) - gx, lay(ys, 1 - bo) - gy] };
}

/* PDF véc-tơ: mỗi cặp màu, độ dày nét coi như một lớp. Đơn vị là điểm giấy (1/72 inch). */
export async function docTrangPDF(pdfjs, trang) {
  const O = pdfjs.OPS, vp = trang.getViewport({ scale: 1 }), op = await trang.getOperatorList(), lop = new Map(), ghiChu = [];
  const nhan = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  let tt = { m: [vp.transform[0], -vp.transform[1], vp.transform[2], -vp.transform[3], vp.transform[4], vp.height - vp.transform[5]], mau: '#000000', w: 1 }, duong = [], so = 0; const ngan = [];
  const net = () => {
    if (!duong.length) return; const w = Math.max(0, tt.w * Math.sqrt(Math.abs(tt.m[0] * tt.m[3] - tt.m[1] * tt.m[2]))), ten = `Nét ${tt.mau} dày ${(w * 0.352778).toFixed(2)} mm`; let l = lop.get(ten); if (!l) lop.set(ten, l = { ten, mau: tt.mau, seg: [], tat: false });
    for (const p of duong) for (let i = 1; i < p.length; i++) if (p[i][0] !== p[i - 1][0] || p[i][1] !== p[i - 1][1]) { l.seg.push(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); so++; }
  };
  const hex = a => typeof a[0] === 'string' ? a[0] : '#' + [a[0], a[1], a[2]].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  for (let i = 0; i < op.fnArray.length; i++) {
    const f = op.fnArray[i], a = op.argsArray[i];
    if (f === O.save) ngan.push({ ...tt }); else if (f === O.restore) tt = ngan.pop() || tt;
    else if (f === O.transform) tt = { ...tt, m: nhan(tt.m, a) };
    else if (f === O.paintFormXObjectBegin) { ngan.push({ ...tt }); if (a[0]) tt = { ...tt, m: nhan(tt.m, a[0]) }; } else if (f === O.paintFormXObjectEnd) tt = ngan.pop() || tt;
    else if (f === O.setLineWidth) tt = { ...tt, w: a[0] }; else if (f === O.setGState) { for (const [k, v] of a[0]) if (k === 'LW') tt = { ...tt, w: v }; }
    else if (f === O.setStrokeRGBColor) tt = { ...tt, mau: hex(a) };
    else if (f === O.constructPath) {
      let k = 0, c = null; const d = a[1], P = (x, y) => [tt.m[0] * x + tt.m[2] * y + tt.m[4], tt.m[1] * x + tt.m[3] * y + tt.m[5]];
      for (const o of a[0]) {
        if (o === O.moveTo) { c = [P(d[k++], d[k++])]; duong.push(c); } else if (o === O.lineTo) { const p = P(d[k++], d[k++]); if (c) c.push(p); }
        else if (o === O.rectangle) { const x = d[k++], y = d[k++], w = d[k++], h = d[k++]; duong.push([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h), P(x, y)]); }
        else if (o === O.closePath) { if (c && c.length > 1) c.push(c[0]); }
        else if (o === O.curveTo || o === O.curveTo2 || o === O.curveTo3) { const n = o === O.curveTo ? 3 : 2, q = []; for (let j = 0; j < n; j++) q.push(P(d[k++], d[k++])); if (!c) continue; const p0 = c[c.length - 1], p3 = q[n - 1], p1 = o === O.curveTo2 ? p0 : q[0], p2 = o === O.curveTo3 ? p3 : q[n - 2];
          const g = goc2(p0, p1, p2, p3); if (g) c.push(g, p3); else for (let j = 1; j <= 6; j++) { const t = j / 6, u = 1 - t; c.push([0, 1].map(z => u * u * u * p0[z] + 3 * u * u * t * p1[z] + 3 * u * t * t * p2[z] + t * t * t * p3[z])); } }
      }
    } else if (f === O.stroke || f === O.closeStroke || f === O.fillStroke || f === O.eoFillStroke || f === O.closeFillStroke || f === O.closeEOFillStroke) { if (f === O.closeStroke || f === O.closeFillStroke || f === O.closeEOFillStroke) duong.forEach(p => p.length > 2 && p.push(p[0])); net(); duong = []; }
    else if (f === O.endPath || f === O.fill || f === O.eoFill) duong = [];
    if (so > 2e6) { ghiChu.push('Trang quá nhiều nét, chỉ đọc 2 triệu nét đầu.'); break; }
  }
  const chu = (await trang.getTextContent()).items.filter(x => x.str && x.str.trim()).map(x => {
    const m = nhan([vp.transform[0], -vp.transform[1], vp.transform[2], -vp.transform[3], vp.transform[4], vp.height - vp.transform[5]], x.transform), l = Math.hypot(m[0], m[1]) || 1, h = Math.hypot(m[2], m[3]), u = [m[0] / l, m[1] / l], v = [m[2] / (h || 1), m[3] / (h || 1)];
    return { x: m[4] + u[0] * x.width / 2 + v[0] * h * 0.35, y: m[5] + u[1] * x.width / 2 + v[1] * h * 0.35, s: x.str.trim(), rot: Math.atan2(u[1], u[0]), cao: h, lop: '' };
  });
  const kq = { lop: [...lop.values()], chu, khoi: [], ghiChu, goc: [0, 0], bao: [0, 0, vp.width, vp.height], tile: 0, giay: true };
  if (so < 20) ghiChu.push('Trang này gần như không có nét véc-tơ (có thể là ảnh quét). Vẽ tuyến ống bằng tay trên nền.');
  const m = chu.map(c => c.s).join(' ').match(/(?:TỶ LỆ|TỈ LỆ|TL|SCALE)?\s*:?\s*\b1\s*[:/]\s*(50|75|100|125|150|200|250|300|400|500|1000)\b/i); if (m) kq.tyLeGoiY = +m[1];
  return kq;
}
function goc2(a, b, c, d) { // cung Bezier của một góc bo 90° hoặc nhỏ hơn -> đỉnh góc
  const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - d[0], c[1] - d[1]], D = u[0] * v[1] - u[1] * v[0]; if (Math.abs(D) < 1e-9 * (Math.hypot(...u) * Math.hypot(...v) || 1)) return null;
  const t = ((d[0] - a[0]) * v[1] - (d[1] - a[1]) * v[0]) / D, s = ((d[0] - a[0]) * u[1] - (d[1] - a[1]) * u[0]) / D;
  return t > 1 && s > 1 && t < 4 && s < 4 && (u[0] * v[0] + u[1] * v[1]) <= 0.2 * Math.hypot(...u) * Math.hypot(...v) ? [a[0] + t * u[0], a[1] + t * u[1]] : null;
}
/* Đoạn từ các lớp đã chọn, đổi sang mét */
export function layDoan(nen, tenLop, tile, coLop = {}) {
  const r = []; nen.lop.forEach(l => { if (tenLop.includes(l.ten)) for (let i = 0; i < l.seg.length; i += 4) r.push({ a: [l.seg[i] * tile, l.seg[i + 1] * tile], b: [l.seg[i + 2] * tile, l.seg[i + 3] * tile], dn: coLop[l.ten] || null, z: 0 }); }); return r;
}

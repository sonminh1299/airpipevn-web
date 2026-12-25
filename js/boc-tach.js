/* Giao diện công cụ bóc tách đường ống (cong-cu-boc-tach.html). Phần tính: boc-tach-loi.js; đọc bản vẽ: boc-tach-doc.js */
import { HE, NHOM } from './boc-tach-du-lieu.js?v=1';
import { CAI_DAT, tinhDuAn, docCo, coTheoHe, noiKheHo, tachTuyen, ganCo, lanCo, chieu, soVN } from './boc-tach-loi.js?v=1';
import { giaiMaDXF, docDXF, docTrangPDF, layDoan } from './boc-tach-doc.js?v=1';
import { tinhSutAp, soSanh, SUT_AP } from './boc-tach-sut-ap.js?v=1';
import { taoExcel } from './boc-tach-excel.js?v=1';

const $ = s => document.querySelector(s), app = $('#bt'), cv = $('#bt-ve'), ctx = cv.getContext('2d'), KHO = 'ap_boctach';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const so = (v, d = 0) => { const n = parseFloat(String(v).trim().replace(',', '.')); return Number.isFinite(n) ? n : d; };
const MAU = { 15: '#8d6e63', 20: '#7a5cc7', 25: '#1a8f4c', 32: '#6b8e00', 40: '#d07a00', 50: '#1f6fd6', 63: '#c2185b', 65: '#c2185b', 80: '#00838f', 100: '#d12a22', 125: '#5d4037', 150: '#4527a0', 200: '#00695c', 250: '#37474f' };
const mau = dn => dn ? MAU[dn] || '#444' : '#ff00c8';
const DAU = { 'ren-ngoai': 'Đầu ren ngoài', 'ren-trong': 'Đầu ren trong', 'gia-tuong-1': 'Đầu lấy khí gắn tường, 1 cửa', 'gia-tuong-2': 'Đầu lấy khí gắn tường, 2 cửa', 'dau-phun': 'Đầu phun', bich: 'Mặt bích', bit: 'Nút bịt', 'noi-tiep': 'Nối tiếp (không tính phụ kiện)' };
const dauTheoHe = () => Object.entries(DAU).filter(([k]) => da.he === 'nhom' ? k !== 'dau-phun' : !/^gia-tuong/.test(k));
const REN = ['', '1/2', '3/4', '1', '1 1/4', '1 1/2', '2', '2 1/2', '3'];

/* ---------- trạng thái ---------- */
const moi = () => ({ ban: 1, ten: '', he: 'nhom', caiDat: {}, thuCong: [], trang: [] });
let da = moi(), ht = null, nen = new Map(), chon = new Set(), kq = tinhDuAn(da), lui = [], toi = [], tab = 1, congCu = 'chon', dangVe = null, go = '', sang = new Set(), diDong = null, xem = { k: 1, x: 0, y: 0 }, chuot = null, demId = 1, dongKhoa = '', banCu = null, sutCu = null;
const macDinh = { dn: 50, z: 0, nhanh: { dn: 25, cao: 3, van: true, dau: 'ren-trong', ren: '' }, van: 'chan', cuoi: 'bich' };
const tr = () => da.trang.find(t => t.id === ht), nn = () => nen.get(ht), idMoi = () => 'i' + Date.now().toString(36) + (demId++).toString(36);
const sutAp = () => { if (sutCu?.kq !== kq) sutCu = { kq, r: da.he === 'nhom' ? tinhSutAp(kq.mang, da.caiDat.sutAp) : [] }; return sutCu.r; }, soBan = () => banCu && soSanh(banCu.kq, kq);
const luuTam = () => { try { localStorage.setItem(KHO, JSON.stringify(da)); } catch (e) { bao('Dự án quá lớn để tự lưu trong trình duyệt. Hãy bấm "Lưu dự án".', 1); } };
function doi(f, ghi = true) { if (ghi) { lui.push(JSON.stringify(da)); if (lui.length > 30) lui.shift(); toi = []; } f(); capNhat(); }
function hoan(a, b) { if (!a.length) return; b.push(JSON.stringify(da)); da = JSON.parse(a.pop()); if (!tr()) ht = da.trang[0]?.id || null; chon.clear(); capNhat(); }
let hen = 0;
function capNhat() {
  clearTimeout(hen); const n = da.trang.reduce((s, t) => s + t.tuyen.length, 0);
  const lam = () => { const t = tr(); kq = tinhDuAn(da); luuTam(); hienPanel(); ve(); if (t && t.tuyen.length) app.classList.add('co-ong'); };
  if (n > 3000) { hienPanel(); ve(); hen = setTimeout(lam, 250); } else lam();
}
let henBao = 0; function bao(s, loi) { const b = $('#bt-bao'); b.textContent = s; b.className = 'show' + (loi ? ' loi' : ''); clearTimeout(henBao); henBao = setTimeout(() => { b.className = ''; }, loi ? 9000 : 5000); }

/* ---------- thư viện: nạp khi cần. Tệp .mjs nạp qua blob để không phụ thuộc kiểu MIME của hosting ---------- */
const tv = {};
const napTep = async t => { const r = await fetch(new URL('./' + t, import.meta.url)); if (!r.ok) throw new Error('Không tải được thư viện ' + t); return URL.createObjectURL(new Blob([await r.blob()], { type: 'text/javascript' })); };
const pdfLib = () => tv.pdf ||= (async () => { const [a, b] = await Promise.all([napTep('boc-tach-pdf.min.mjs'), napTep('boc-tach-pdf-worker.min.mjs')]); const p = await import(a); p.GlobalWorkerOptions.workerSrc = b; return p; })().catch(e => { tv.pdf = null; throw e; });
const excelLib = () => tv.xl ||= napTep('boc-tach-exceljs.min.mjs').then(u => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(window.ExcelJS); s.onerror = ko; document.head.appendChild(s); })).catch(e => { tv.xl = null; throw e; });

/* ---------- mở tệp ---------- */
async function moTep(files) {
  for (const f of files) {
    const duoi = f.name.split('.').pop().toLowerCase(); bao(`Đang đọc ${f.name}…`); app.classList.add('ban'); await new Promise(r => setTimeout(r, 30));
    try {
      if (duoi === 'json') { const d = JSON.parse(await f.text()); if (!d || !HE[d.he] || !Array.isArray(d.trang)) throw new Error('Tệp JSON này không phải dự án bóc tách.'); bao('Đã mở dự án.'); napDuAn(d); }
      else if (duoi === 'dxf' || duoi === 'dwg') { const n = docDXF(giaiMaDXF(await f.arrayBuffer())); themTrang(f.name, f.name.replace(/\.\w+$/, ''), n); }
      else if (duoi === 'pdf') await moPDF(f);
      else if (/^(png|jpe?g|webp)$/.test(duoi)) { const b = await createImageBitmap(f); themTrang(f.name, f.name.replace(/\.\w+$/, ''), { lop: [], chu: [], khoi: [], ghiChu: ['Ảnh không có tỷ lệ. Dùng công cụ Đặt tỷ lệ, bấm hai điểm đã biết khoảng cách.'], goc: [0, 0], bao: [0, 0, b.width, b.height], tile: 0, hinh: b }); }
      else throw new Error('Chưa hỗ trợ loại tệp này. Dùng DXF, PDF, PNG, JPG.');
    } catch (e) { console.error(e); bao(`${f.name}: ${e.message}`, 1); }
    app.classList.remove('ban');
  }
}
async function moPDF(f) {
  const p = await pdfLib(), d = await p.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; let ds = [1];
  if (d.numPages > 1) { const s = prompt(`${f.name} có ${d.numPages} trang. Nhập các trang cần bóc tách, ví dụ 1,3-5:`, d.numPages <= 5 ? '1-' + d.numPages : '1'); if (s === null) { d.destroy(); return; } ds = [...new Set(s.split(/[,;\s]+/).flatMap(x => { const [a, b] = x.split('-').map(Number); return a > 0 ? Array.from({ length: Math.min(d.numPages, b || a) - a + 1 }, (_, i) => a + i) : []; }))].filter(x => x <= d.numPages); if (!ds.length) { d.destroy(); throw new Error('Không có trang nào hợp lệ trong số vừa nhập.'); } }
  let dau = null; for (const i of ds) {
    const g = await d.getPage(i), n = await docTrangPDF(p, g), vp = g.getViewport({ scale: 1 }), s = Math.min(4, 4200 / Math.max(vp.width, vp.height)), c = document.createElement('canvas'), v = g.getViewport({ scale: s }); c.width = v.width; c.height = v.height;
    await g.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; n.hinh = c; if (n.tyLeGoiY) { n.tile = n.tyLeGoiY * 0.0254 / 72; n.ghiChu.push(`Thấy chữ 1:${n.tyLeGoiY} trên trang nên tạm dùng tỷ lệ này. Đo thử một kích thước đã biết để chắc chắn.`); }
    themTrang(`${f.name}#${i}`, f.name.replace(/\.\w+$/, '') + (d.numPages > 1 ? ` tr.${i}` : ''), n); dau ||= ht;
  }
  if (dau !== ht) { ht = dau; vuaKhung(); hienPanel(); ve(); }
  d.destroy();
}
function themTrang(nguon, ten, n) {
  n.lop.forEach(l => { l.dai = 0; for (let i = 0; i < l.seg.length; i += 4) l.dai += Math.hypot(l.seg[i] - l.seg[i + 2], l.seg[i + 1] - l.seg[i + 3]); l.dn = docCo(l.ten); l.hien = !l.tat; l.chon = false; }); n.lop.sort((a, b) => b.dai - a.dai);
  const cu = da.trang.find(t => t.nguon === nguon && !nen.has(t.id));
  if (cu) { nen.set(cu.id, n); ht = cu.id; bao(`Đã nối lại bản vẽ nền ${ten}.`); }
  else { const id = 'T' + (Math.max(0, ...da.trang.map(t => +t.id.slice(1) || 0)) + 1); nen.set(id, n); ht = id; doi(() => da.trang.push({ id, ten, nguon, tile: n.tile, giay: !!n.giay, goc: n.goc, bao: n.bao, soTang: 1, tuyen: [], diem: [] })); bao([`Đã mở ${ten}.`, ...n.ghiChu].join(' ')); }
  chon.clear(); tab = 1; vuaKhung(); hienPanel(); ve();
}
function napDuAn(d) { lui = []; toi = []; nen.clear(); da = { ...moi(), ...d }; ht = da.trang[0]?.id || null; chon.clear(); capNhat(); vuaKhung(); ve(); const c = da.trang.filter(t => t.nguon).map(t => t.nguon.replace(/#\d+$/, '')); if (c.length) bao(`Đã mở dự án. Để hiện bản vẽ nền, mở lại tệp: ${[...new Set(c)].join(', ')}.`); }
function trangTrang() { ht = 'T' + (Math.max(0, ...da.trang.map(t => +t.id.slice(1) || 0)) + 1); const id = ht; doi(() => da.trang.push({ id, ten: 'Trang vẽ ' + id.slice(1), nguon: '', tile: 1, goc: [0, 0], bao: [0, 0, 60, 40], soTang: 1, tuyen: [], diem: [] })); chonCongCu('ong'); vuaKhung(); ve(); }
function viDu() {
  const d = moi(), diem = []; for (let i = 0; i < 12; i++) diem.push({ id: idMoi(), loai: 'nhanh', x: 5 + (i % 6) * 10, y: i < 6 ? 0 : 30, dn: 25, cao: 3.8, van: true, dau: 'ren-trong', ren: '1', q: 400 });
  diem.push({ id: idMoi(), loai: 'nguon', x: 63, y: 9 }, { id: idMoi(), loai: 'cuoi', x: 63, y: 9, dau: 'ren-ngoai', ren: '2' }, { id: idMoi(), loai: 'van', x: 62, y: 12 }, { id: idMoi(), loai: 'van', x: 28, y: 0 }, { id: idMoi(), loai: 'van', x: 28, y: 30 });
  d.ten = 'Ví dụ: xưởng 60 × 30 m, mạch vòng DN50'; d.trang.push({ id: 'T1', ten: 'Mặt bằng xưởng', nguon: '', tile: 1, goc: [0, 0], bao: [-3, -4, 68, 34], soTang: 1, diem, tuyen: [{ id: idMoi(), dn: 50, z: 5, pts: [[0, 0], [60, 0], [60, 30], [0, 30], [0, 0]] }, { id: idMoi(), dn: 50, z: 5, pts: [[60, 12], [63, 12], [63, 9]] }] });
  if (da.trang.length && !confirm('Mở ví dụ sẽ thay dự án đang làm. Tiếp tục?')) return; napDuAn(d); tab = 4; hienPanel(); vuaKhung(); ve();
}

/* ---------- vẽ ---------- */
const S = (x, y) => [(x - xem.x) * xem.k, cv.clientHeight - (y - xem.y) * xem.k], W = (px, py) => [px / xem.k + xem.x, (cv.clientHeight - py) / xem.k + xem.y];
function vuaKhung(b) { const t = tr(); if (!t) return; if (!b) { b = [...t.bao]; if (!nn()) t.tuyen.forEach(x => x.pts.forEach(p => { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); })); } const w = b[2] - b[0] || 1, h = b[3] - b[1] || 1, k = Math.min(cv.clientWidth / w, cv.clientHeight / h) * 0.92; xem = { k, x: b[0] - (cv.clientWidth / k - w) / 2, y: b[1] - (cv.clientHeight / k - h) / 2 }; nenCu = null; }
let nenAnh = document.createElement('canvas'), nenCu = null, henNen = 0, khungHinh = 0;
function veNen() {
  const n = nn(), dpr = devicePixelRatio || 1; nenAnh.width = cv.width; nenAnh.height = cv.height; const c = nenAnh.getContext('2d'); nenCu = { ...xem, ht }; if (!n) return;
  const [ox, oy] = S(0, 0); c.setTransform(dpr * xem.k, 0, 0, -dpr * xem.k, ox * dpr, oy * dpr);
  if (n.hinh) { c.save(); c.scale(1, -1); c.globalAlpha = 0.55; c.drawImage(n.hinh, 0, -n.bao[3], n.bao[2], n.bao[3]); c.restore(); }
  for (const l of n.lop) { if (!l.hien || (n.hinh && !l.chon)) continue; l.duong ||= (() => { const p = new Path2D(); for (let i = 0; i < l.seg.length; i += 4) { p.moveTo(l.seg[i], l.seg[i + 1]); p.lineTo(l.seg[i + 2], l.seg[i + 3]); } return p; })(); c.globalAlpha = l.chon ? 0.95 : 0.4; c.strokeStyle = l.mau; c.lineWidth = (l.chon ? 2 : 0.8) / xem.k; c.stroke(l.duong); }
  if (!n.hinh) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 0.7; c.fillStyle = '#3e4f63'; for (const t of n.chu) { const h = t.cao * xem.k; if (h < 5) continue; const [x, y] = S(t.x, t.y); if (x < -200 || y < -200 || x > cv.clientWidth + 200 || y > cv.clientHeight + 200) continue; c.save(); c.translate(x, y); c.rotate(-t.rot); c.font = `${h * 1.2}px Inter,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.s, 0, 0); c.restore(); } }
}
function ve() { if (!khungHinh) khungHinh = requestAnimationFrame(veThat); }
function veThat() {
  khungHinh = 0; const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); nenCu = null; }
  if (!nenCu || nenCu.ht !== ht) veNen(); else if (nenCu.k !== xem.k || nenCu.x !== xem.x || nenCu.y !== xem.y) { clearTimeout(henNen); henNen = setTimeout(() => { veNen(); ve(); }, 90); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = xem.k / nenCu.k; ctx.setTransform(s, 0, 0, s, (nenCu.x - xem.x) * xem.k * dpr, (h - (nenCu.y - xem.y) * xem.k - h * s) * dpr); ctx.drawImage(nenAnh, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t = tr(); if (!t) return; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const duong = p => { ctx.beginPath(); p.forEach((q, i) => { const [x, y] = S(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
  for (const x of t.tuyen) { const dn = coTheoHe(da.he, x.dn), r = dn ? 2 + Math.min(4, dn / 50) : 3; if (chon.has(x.id)) { duong(x.pts); ctx.strokeStyle = 'rgba(255,193,7,.75)'; ctx.lineWidth = r + 7; ctx.stroke(); } duong(x.pts); ctx.strokeStyle = mau(dn); ctx.lineWidth = r; ctx.setLineDash(dn ? [] : [6, 5]); ctx.stroke(); ctx.setLineDash([]); }
  if (sang.size) kq.doan.forEach(d => { if (d.trang === ht && sang.has(d.id)) { duong(d.pts); ctx.strokeStyle = 'rgba(19,166,160,.45)'; ctx.lineWidth = 13; ctx.stroke(); if (d.pts.every(p => p[0] === d.pts[0][0] && p[1] === d.pts[0][1])) vong(d.pts[0], 11, 'rgba(19,166,160,.45)', 1); } });
  if (t.tuyen.length < 1500 || xem.k * (t.tile ? 1 / t.tile : 1) > 8) for (const x of t.tuyen) for (let i = 1; i < x.pts.length; i++) { // ghi cỡ dọc ống
    const a = S(...x.pts[i - 1]), b = S(...x.pts[i]), l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l < 90) continue; let g = Math.atan2(b[1] - a[1], b[0] - a[0]); if (g > 1.6 || g < -1.55) g += Math.PI; ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(g); ctx.font = '600 11px Inter,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; const dn = coTheoHe(da.he, x.dn), c = (dn ? 'DN' + dn : 'chưa có cỡ') + (t.tile ? `  ${soVN(Math.hypot(x.pts[i][0] - x.pts[i - 1][0], x.pts[i][1] - x.pts[i - 1][1]) * t.tile)} m` : ''); ctx.strokeText(c, 0, -7); ctx.fillStyle = mau(dn); ctx.fillText(c, 0, -7); ctx.restore(); }
  for (const n of kq.nut) { if (n.trang !== ht) continue; vong([n.x, n.y], sang.has(n.id) ? 10 : 3.5, sang.has(n.id) ? 'rgba(19,166,160,.75)' : '#142438', sang.has(n.id)); }
  for (const d of t.diem) { const [x, y] = S(d.x, d.y), c = chon.has(d.id) ? '#ffb300' : '#142438'; ctx.fillStyle = '#fff'; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); if (d.loai === 'van') { ctx.moveTo(x - 8, y - 5); ctx.lineTo(x + 8, y + 5); ctx.lineTo(x + 8, y - 5); ctx.lineTo(x - 8, y + 5); ctx.closePath(); } else if (d.loai === 'cuoi') ctx.rect(x - 5, y - 5, 10, 10); else if (d.loai === 'nguon') { ctx.moveTo(x, y - 13); ctx.lineTo(x + 12, y + 8); ctx.lineTo(x - 12, y + 8); ctx.closePath(); ctx.fillStyle = '#13a6a0'; } else ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); ctx.stroke(); if (d.loai === 'nhanh') { ctx.fillStyle = mau(coTheoHe(da.he, d.dn)); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); } }
  if (tab === 4) kq.canhBao.forEach(c => { if (c.trang !== ht || c.x == null || c.muc === 'tin') return; const [x, y] = S(c.x, c.y); ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x - 7, y - 7); ctx.lineTo(x + 7, y - 7); ctx.closePath(); ctx.fillStyle = c.muc === 'loi' ? '#d12a22' : '#f2a100'; ctx.fill(); });
  if (chon.size === 1 && congCu === 'chon') { const x = t.tuyen.find(x => chon.has(x.id)); if (x) x.pts.forEach(p => { const [a, b] = S(...p); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#142438'; ctx.lineWidth = 1.5; ctx.fillRect(a - 4, b - 4, 8, 8); ctx.strokeRect(a - 4, b - 4, 8, 8); }); }
  if (diDong?.kieu === 'khung') { const a = diDong.a, b = diDong.b; ctx.fillStyle = 'rgba(31,111,214,.12)'; ctx.strokeStyle = '#1f6fd6'; ctx.lineWidth = 1; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  if (dangVe && chuot) { const p = [...dangVe.pts, chuot.b.p]; duong(p); ctx.strokeStyle = congCu === 'ong' ? mau(macDinh.dn) : '#d07a00'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]); }
  if (chuot && congCu !== 'chon') { const [x, y] = S(...chuot.b.p); if (chuot.b.kieu) { ctx.strokeStyle = '#13a6a0'; ctx.lineWidth = 2; ctx.strokeRect(x - 6, y - 6, 12, 12); } else { ctx.strokeStyle = '#142438'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke(); } }
  function vong(p, r, c, day) { const [x, y] = S(...p); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (day) { ctx.fillStyle = c; ctx.fill(); } else { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke(); } }
}

/* ---------- bắt điểm ---------- */
function luoiNen(n) { // chỉ mục nét nền để bắt điểm, dựng khi cần
  if (n.luoi) return n.luoi; const o = Math.max(n.bao[2] - n.bao[0], n.bao[3] - n.bao[1]) / 300 || 1, m = new Map();
  n.lop.forEach(l => { for (let i = 0; i < l.seg.length; i += 4) { const x1 = l.seg[i], y1 = l.seg[i + 1], x2 = l.seg[i + 2], y2 = l.seg[i + 3], k = Math.min(2000, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / o * 2) || 1); let cu = ''; for (let j = 0; j <= k; j++) { const c = Math.floor((x1 + (x2 - x1) * j / k) / o) + ',' + Math.floor((y1 + (y2 - y1) * j / k) / o); if (c !== cu) { const a = m.get(c); a ? a.push([l, i]) : m.set(c, [[l, i]]); cu = c; } } } });
  return n.luoi = { o, m };
}
function bat(px, py, tuDo) {
  const p = W(px, py), t = tr(), r = 11 / xem.k; let b = null; const thu = (q, d, kieu, them) => { if (d <= r && (!b || d < b.d)) b = { p: q, d, kieu, ...them }; };
  if (!t) return { p }; if (tuDo) return { p };
  t.tuyen.forEach(x => x.pts.forEach(q => thu([...q], Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.7, 'dau'))); if (dangVe) dangVe.pts.forEach(q => thu([...q], Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.7, 'dau'));
  if (!b) t.tuyen.forEach(x => { for (let i = 1; i < x.pts.length; i++) { const c = chieu(p, x.pts[i - 1], x.pts[i]); thu(c.q, c.d, 'ong', { tuyen: x, i }); } });
  const n = nn(); if (!b && n && congCu !== 'cat') { const L = luoiNen(n), a = Math.floor(p[0] / L.o), c = Math.floor(p[1] / L.o); let than = null, dem = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [l, s] of L.m.get((a + i) + ',' + (c + j)) || []) { if (!l.hien || dem++ > 4000) continue; const g = l.seg, u = [g[s], g[s + 1]], v = [g[s + 2], g[s + 3]]; thu(u, Math.hypot(u[0] - p[0], u[1] - p[1]) * 0.8, 'nen'); thu(v, Math.hypot(v[0] - p[0], v[1] - p[1]) * 0.8, 'nen'); const h = chieu(p, u, v); if (h.d < r * 0.6 && (!than || h.d < than.d)) than = { p: h.q, d: h.d, kieu: 'nen' }; } b ||= than; }
  const c = dangVe?.pts[dangVe.pts.length - 1]; if (c && congCu === 'ong') { const q = b ? b.p : p, dx = q[0] - c[0], dy = q[1] - c[1], g = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI) % 90; if (!b || b.kieu === 'nen') { if (chuot?.shift || g < 4 || g > 86) return { p: Math.abs(dx) > Math.abs(dy) ? [q[0], c[1]] : [c[0], q[1]], kieu: b?.kieu }; } }
  return b || { p };
}
const timTai = (px, py) => { const t = tr(), p = W(px, py), r = 9 / xem.k; if (!t) return null; const d = t.diem.filter(d => Math.hypot(d.x - p[0], d.y - p[1]) < r).pop(); if (d) return d; let b = null; t.tuyen.forEach(x => { for (let i = 1; i < x.pts.length; i++) { const c = chieu(p, x.pts[i - 1], x.pts[i]); if (c.d < r && (!b || c.d < b.d)) b = { d: c.d, x }; } }); return b?.x || null; };

/* ---------- chuột, bàn phím ---------- */
const toaDo = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, ngon = new Map(); let chum = null;
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); const p = toaDo(e); ngon.set(e.pointerId, p); if (ngon.size === 2) { const [a, b] = [...ngon.values()]; chum = { l: Math.hypot(a[0] - b[0], a[1] - b[1]) }; diDong = null; return; }
  if (e.button === 1 || e.button === 2 || phimCach) { diDong = { kieu: 'keo', p, x: xem.x, y: xem.y, phai: e.button === 2 }; return; }
  if (e.button !== 0 || !tr()) return;
  if (congCu === 'chon') {
    const t = tr(), x1 = chon.size === 1 && t.tuyen.find(x => chon.has(x.id)); if (x1) { const i = x1.pts.findIndex(q => { const s = S(...q); return Math.hypot(s[0] - p[0], s[1] - p[1]) < 8; }); if (i >= 0) { diDong = { kieu: 'dinh', x: x1, i, cu: JSON.stringify(da) }; return; } }
    const x = timTai(...p); if (x) { if (e.shiftKey) chon.has(x.id) ? chon.delete(x.id) : chon.add(x.id); else chon = new Set([x.id]); if (tab !== 3) tab = 3; hienPanel(); ve(); return; }
    diDong = e.pointerType === 'touch' ? { kieu: 'keo', p, x: xem.x, y: xem.y } : { kieu: 'khung', a: p, b: p, them: e.shiftKey }; if (!e.shiftKey && chon.size) { chon.clear(); hienPanel(); } ve(); return;
  }
  diDong = { kieu: 'bam', p, x: xem.x, y: xem.y };
});
cv.addEventListener('pointermove', e => {
  const p = toaDo(e); if (ngon.has(e.pointerId)) ngon.set(e.pointerId, p);
  if (chum && ngon.size === 2) { const [a, b] = [...ngon.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); phong(l / chum.l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); chum.l = l; return; }
  chuot = { p, shift: e.shiftKey, b: bat(...p, e.ctrlKey || e.metaKey) };
  if (diDong?.kieu === 'keo' || (diDong?.kieu === 'bam' && e.pointerType === 'touch' && Math.hypot(p[0] - diDong.p[0], p[1] - diDong.p[1]) > 8)) { diDong.keo = true; xem.x = diDong.x - (p[0] - diDong.p[0]) / xem.k; xem.y = diDong.y + (p[1] - diDong.p[1]) / xem.k; }
  else if (diDong?.kieu === 'khung') diDong.b = p;
  else if (diDong?.kieu === 'dinh') { const cu = diDong.x.pts[diDong.i]; diDong.x.pts[diDong.i] = [NaN, NaN]; const b = bat(...p, e.ctrlKey); diDong.x.pts[diDong.i] = b.p.some(Number.isNaN) ? cu : b.p; diDong.keo = true; }
  trangThai(); ve();
});
const tha = e => {
  ngon.delete(e.pointerId); if (chum) { if (!ngon.size) chum = null; diDong = null; return; } const d = diDong, p = toaDo(e); diDong = null; if (!d) return;
  if (d.kieu === 'keo' && d.phai && Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 4) xong();
  else if (d.kieu === 'dinh' && d.keo) { lui.push(d.cu); toi = []; capNhat(); }
  else if (d.kieu === 'khung') { const [x0, x1] = [d.a[0], p[0]].sort((a, b) => a - b), [y0, y1] = [d.a[1], p[1]].sort((a, b) => a - b), trong = q => { const s = S(...q); return s[0] >= x0 && s[0] <= x1 && s[1] >= y0 && s[1] <= y1; }; if (x1 - x0 > 4 || y1 - y0 > 4) { const t = tr(); t.tuyen.forEach(x => { if (x.pts.every(trong)) chon.add(x.id); }); t.diem.forEach(x => { if (trong([x.x, x.y])) chon.add(x.id); }); if (chon.size) tab = 3; hienPanel(); } }
  else if (d.kieu === 'bam' && !d.keo) bam(chuot?.b || bat(...p));
  ve();
};
cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', e => { ngon.delete(e.pointerId); chum = diDong = null; }); cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('pointerleave', () => { if (!diDong) { chuot = null; ve(); } });
cv.addEventListener('wheel', e => { e.preventDefault(); const p = toaDo(e); phong(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), ...p); }, { passive: false }); cv.addEventListener('dblclick', () => { if (dangVe) xong(); });
function phong(f, px, py) { const a = W(px, py); xem.k *= f; xem.x = a[0] - px / xem.k; xem.y = a[1] - (cv.clientHeight - py) / xem.k; ve(); }
function bam(b) {
  const t = tr(), p = b.p;
  if (congCu === 'ong') { if (!dangVe) dangVe = { pts: [p] }; else { const c = dangVe.pts[dangVe.pts.length - 1]; if (Math.hypot(c[0] - p[0], c[1] - p[1]) > 2 / xem.k) dangVe.pts.push(p); } go = ''; }
  else if (['nhanh', 'van', 'cuoi', 'nguon'].includes(congCu)) { if (b.kieu !== 'ong' && b.kieu !== 'dau') return bao('Bấm đúng lên ống đã vẽ. Phóng to nếu khó bấm.', 1); const g = { id: idMoi(), loai: congCu, x: p[0], y: p[1], ...(congCu === 'nhanh' ? macDinh.nhanh : congCu === 'van' ? { kieu: macDinh.van } : congCu === 'nguon' ? {} : { dau: macDinh.cuoi }) }; doi(() => t.diem.push(g)); }
  else if (congCu === 'cat') { if (b.kieu !== 'ong') return bao('Bấm lên thân ống cần tách để đổi cỡ một phần.', 1); const x = b.tuyen; doi(() => { const i = t.tuyen.indexOf(x); t.tuyen.splice(i, 1, { ...x, id: idMoi(), pts: [...x.pts.slice(0, b.i), p] }, { ...x, id: idMoi(), pts: [p, ...x.pts.slice(b.i)] }); }); bao('Đã tách ống. Chọn phần cần đổi cỡ rồi gán cỡ mới.'); }
  else if (congCu === 'do' || congCu === 'tile') {
    if (!dangVe) dangVe = { pts: [p] }; else { const a = dangVe.pts[0], l = Math.hypot(p[0] - a[0], p[1] - a[1]); dangVe = null; if (!(l > 0)) return;
      if (congCu === 'do') bao(t.tile ? `Khoảng cách: ${soVN(l * t.tile, 3)} m` : 'Trang này chưa có tỷ lệ.', !t.tile);
      else { const s = prompt('Khoảng cách thật giữa hai điểm vừa bấm (mét):', t.tile ? soVN(l * t.tile, 3) : ''); const m = s && so(s); if (m > 0) { doi(() => { t.tile = m / l; }); bao(`Đã đặt tỷ lệ. Khung bản vẽ rộng ${soVN((t.bao[2] - t.bao[0]) * t.tile)} m.`); chonCongCu('chon'); } } }
  }
  trangThai(); ve();
}
function xong() { if (congCu === 'ong' && dangVe && dangVe.pts.length > 1) { const p = dangVe.pts; dangVe = null; doi(() => tr().tuyen.push({ id: idMoi(), dn: macDinh.dn, z: macDinh.z, pts: p })); } dangVe = null; go = ''; trangThai(); ve(); }
let phimCach = false;
addEventListener('keydown', e => {
  if (e.target.matches('input,select,textarea') || $('dialog[open]')) return; const k = e.key.toLowerCase(), ct = e.ctrlKey || e.metaKey; const trong = app.contains(document.activeElement) || document.activeElement === document.body; if (!trong || !tr()) return;
  if (ct && k === 'z') { e.preventDefault(); e.shiftKey ? hoan(toi, lui) : hoan(lui, toi); return; } if (ct && k === 'y') { e.preventDefault(); hoan(toi, lui); return; } if (ct || e.altKey) return;
  if (k === ' ' && document.activeElement === cv) { phimCach = true; e.preventDefault(); return; }
  if (congCu === 'ong' && dangVe && /^[\d.,]$/.test(k)) { go += k.replace(',', '.'); trangThai(); return; } if (go && k === 'backspace') { go = go.slice(0, -1); trangThai(); e.preventDefault(); return; }
  if (k === 'enter' && dangVe) { e.preventDefault(); if (go && chuot && tr().tile) { const c = dangVe.pts[dangVe.pts.length - 1], q = chuot.b.p, l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, m = so(go) / tr().tile; if (m > 0) dangVe.pts.push([c[0] + (q[0] - c[0]) / l * m, c[1] + (q[1] - c[1]) / l * m]); go = ''; trangThai(); ve(); } else xong(); return; }
  if (k === 'escape') { if (dangVe) { dangVe = null; go = ''; } else if (congCu !== 'chon') chonCongCu('chon'); else { chon.clear(); sang.clear(); hienPanel(); } trangThai(); ve(); return; }
  if (k === 'delete' || k === 'backspace') { if (chon.size) { e.preventDefault(); xoaChon(); } return; }
  const c = { v: 'chon', p: 'ong', n: 'nhanh', b: 'van', e: 'cuoi', k: 'nguon', c: 'cat', m: 'do' }[k]; if (c === 'nguon' && da.he !== 'nhom') return; if (c) chonCongCu(c); else if (k === 'f') { vuaKhung(); ve(); }
});
addEventListener('keyup', e => { if (e.key === ' ') phimCach = false; });
function xoaChon() { doi(() => { const t = tr(); t.tuyen = t.tuyen.filter(x => !chon.has(x.id)); t.diem = t.diem.filter(x => !chon.has(x.id)); chon.clear(); }); }
function chonCongCu(c) { congCu = c; dangVe = null; go = ''; app.dataset.cc = c; document.querySelectorAll('[data-cc]').forEach(b => b !== app && b.setAttribute('aria-pressed', b.dataset.cc === c)); if (['ong', 'nhanh', 'van', 'cuoi', 'nguon', 'cat'].includes(c)) { tab = 3; chon.clear(); } hienPanel(); trangThai(); ve(); }
const HD = { chon: 'Bấm để chọn, giữ Shift để chọn thêm, kéo khung để chọn nhiều. Lăn chuột để phóng, giữ chuột phải để di chuyển.', ong: 'Bấm từng điểm của tuyến. Gõ số mét rồi Enter để đi đúng chiều dài. Bấm đúp hoặc Enter để kết thúc.', nhanh: 'Bấm lên ống tại chỗ có nhánh đứng hoặc điểm lấy ra.', van: 'Bấm lên ống tại vị trí van.', cuoi: 'Bấm lên đầu ống để chọn kiểu kết thúc.', nguon: 'Bấm lên ống tại chỗ nối với máy nén, bình chứa.', cat: 'Bấm lên thân ống để tách làm hai.', do: 'Bấm hai điểm để đo.', tile: 'Bấm hai điểm đã biết khoảng cách thật.' };
function trangThai() { const t = tr(); let s = HD[congCu]; if (dangVe && chuot && t) { const c = dangVe.pts[dangVe.pts.length - 1], q = chuot.b.p, l = Math.hypot(q[0] - c[0], q[1] - c[1]); s = (t.tile ? `${soVN(l * t.tile, 3)} m` : `${soVN(l)} đơn vị vẽ`) + (go ? `. Đang gõ: ${go} m, Enter để đặt` : '. ' + s); } else if (congCu === 'chon' && chuot && t) { const p = W(...chuot.p), r = 9 / xem.k, n = kq.nut.find(n => n.trang === ht && Math.hypot(n.x - p[0], n.y - p[1]) < r); if (n) s = 'Nút: ' + n.mon.map(m => `${m.ten} ${m.co}`).join(' + '); } $('#bt-tt').textContent = t ? s : 'Mở bản vẽ hoặc tạo trang trắng để bắt đầu.'; }

/* ---------- nhận ống từ lớp bản vẽ ---------- */
const lay = id => document.getElementById(id);
function nhanOng() {
  const t = tr(), n = nn(), ds = n.lop.filter(l => l.chon); if (!ds.length) return bao('Chọn ít nhất một lớp chứa ống.', 1); if (!t.tile) return bao('Đặt tỷ lệ cho trang này trước.', 1);
  const khe = so(lay('n-khe').value, 0.5), xa = so(lay('n-xa').value, 0.6), z = so(lay('n-z').value), coLop = Object.fromEntries(ds.map(l => [l.ten, l.dn])), doan = layDoan(n, ds.map(l => l.ten), t.tile, coLop); if (doan.length > 60000) return bao(`Lớp đã chọn có ${soVN(doan.length)} nét, quá nhiều cho một mạng ống. Chọn đúng lớp ống hoặc tách bản vẽ.`, 1);
  app.classList.add('ban'); setTimeout(() => {
    try {
      const r = noiKheHo(doan, khe, 0.02), g = tachTuyen(r.segs, CAI_DAT), nhanChu = ganCo(g.tuyen, n.chu.map(c => ({ ...c, x: c.x * t.tile, y: c.y * t.tile })), xa, da.he), suy = lanCo(g.tuyen, 0.02), doi2 = netDoi(g.tuyen), thieu = g.tuyen.filter(x => !x.dn).length;
      doi(() => { if (lay('n-thay').checked) t.tuyen = t.tuyen.filter(x => !x.tu); g.tuyen.forEach(x => t.tuyen.push({ id: idMoi(), dn: x.dn, z, tu: 1, pts: x.pts.map(p => [p[0] / t.tile, p[1] / t.tile]) })); chon.clear(); if (thieu) t.tuyen.forEach(x => { if (!x.dn) chon.add(x.id); }); tab = 3; });
      baoNhan(`Đã nhận ${g.tuyen.length} tuyến, dài ${soVN(g.tuyen.reduce((s, x) => s + x.L, 0))} m. Nối ${r.soNoi} khe hở, đọc cỡ từ ${nhanChu.dung} chữ, suy ra cỡ cho ${suy} tuyến.` + (thieu ? ` Còn ${thieu} tuyến chưa có cỡ (đang được chọn, nét hồng đứt): gán cỡ ở bảng bên trái.` : '') + (nhanChu.mauThuan ? ` ${nhanChu.mauThuan} tuyến có nhiều chữ ghi cỡ khác nhau, kiểm tra lại.` : '') + (doi2 > 0.4 ? ' CHÚ Ý: phần lớn nét chạy song song sát nhau. Có thể ống vẽ bằng nét đôi và khối lượng đang bị gấp đôi. Hãy chọn lớp tim ống hoặc vẽ lại tuyến bằng tay.' : ''), doi2 > 0.4);
    } catch (e) { console.error(e); bao('Không nhận được ống: ' + e.message, 1); } app.classList.remove('ban');
  }, 30);
}
let loiNhan = ''; function baoNhan(s, loi) { loiNhan = `<p class="bt-nhac${loi ? ' loi' : ''}">${esc(s)}</p>`; bao('Đã nhận ống từ bản vẽ.'); hienPanel(); }
function netDoi(ds) { // tỷ lệ chiều dài có một nét song song cách 15–350 mm
  const s = ds.flatMap(t => t.pts.slice(1).map((p, i) => ({ a: t.pts[i], b: p, L: Math.hypot(p[0] - t.pts[i][0], p[1] - t.pts[i][1]) }))).filter(x => x.L > 0.5).slice(0, 1500); let doi = 0, tong = 0;
  for (const x of s) { tong += x.L; const m = [(x.a[0] + x.b[0]) / 2, (x.a[1] + x.b[1]) / 2], h = [(x.b[0] - x.a[0]) / x.L, (x.b[1] - x.a[1]) / x.L]; if (s.some(y => { if (y === x) return false; const c = chieu(m, y.a, y.b); return c.d > 0.015 && c.d < 0.35 && c.t > 0 && c.t < 1 && Math.abs(h[0] * (y.b[0] - y.a[0]) + h[1] * (y.b[1] - y.a[1])) / y.L > 0.995; })) doi += x.L; } return tong ? doi / tong : 0;
}
function themKhoi() {
  const t = tr(), n = nn(), ten = lay('k-ten').value, loai = lay('k-loai').value; if (!t.tuyen.length) return bao('Nhận hoặc vẽ ống trước, rồi mới thêm điểm từ ký hiệu.', 1); if (!t.tile) return bao('Đặt tỷ lệ trước.', 1);
  const xa = so(lay('k-xa').value, 0.5), ds = n.khoi.filter(k => k.ten === ten), dat = []; let lac = 0, trung = 0;
  for (const k of ds) { let b = null; t.tuyen.forEach(x => { for (let i = 1; i < x.pts.length; i++) { const c = chieu([k.x, k.y], x.pts[i - 1], x.pts[i]); if (!b || c.d < b.d) b = c; } }); if (!b || b.d * t.tile > xa) { lac++; continue; } if ([...t.diem, ...dat].some(d => d.loai === loai && Math.hypot(d.x - b.q[0], d.y - b.q[1]) * t.tile < 0.03)) { trung++; continue; } dat.push({ id: idMoi(), loai, x: b.q[0], y: b.q[1], ...(loai === 'nhanh' ? macDinh.nhanh : { kieu: macDinh.van }) }); }
  if (dat.length) doi(() => t.diem.push(...dat)); bao(`Đã thêm ${dat.length}/${ds.length} điểm.` + (lac ? ` ${lac} ký hiệu cách ống hơn ${soVN(xa)} m nên bỏ qua.` : '') + (trung ? ` ${trung} vị trí đã có điểm.` : ''), lac > 0);
}

/* ---------- bảng điều khiển ---------- */
const chonDN = (v, id, them = '') => `<select id="${id}" ${them}><option value="">Chưa có cỡ</option>${HE[da.he].dn.map(d => `<option value="${d}" ${coTheoHe(da.he, v) === d ? 'selected' : ''}>DN${d}</option>`).join('')}</select>`;
const chonTu = (ds, v, id) => `<select id="${id}">${ds.map(([k, s]) => `<option value="${esc(k)}" ${k === (v ?? '') ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>`;
const o = (nhan, trong, goi = '') => `<label class="bt-o"><span>${nhan}</span>${trong}${goi ? `<small>${goi}</small>` : ''}</label>`, so1 = (id, v, goi = '') => `<input id="${id}" inputmode="decimal" value="${esc(soSua(v))}" placeholder="${goi}">`, soSua = v => v == null || v === '' ? '' : String(v).replace('.', ',');
const oNhanh = (g, p) => `<div class="bt-luoi">${o('Cỡ nhánh', chonDN(g.dn, p + 'dn'))}${o('Chiều cao đứng (m)', so1(p + 'cao', g.cao), 'Dương: đi xuống. Âm: đi lên. 0: lấy ra ngay trên ống')}${o('Đầu cuối', chonTu(dauTheoHe(), g.dau, p + 'dau'))}${o('Ren', chonTu(REN.map(r => [r, r ? r + '"' : 'Tự chọn']), g.ren, p + 'ren'))}${da.he === 'nhom' ? o('Lưu lượng khí (lít/phút)', so1(p + 'q', g.q || ''), 'Để trống nếu không cần tính sụt áp') : ''}</div><label class="bt-tick"><input type="checkbox" id="${p}van" ${g.van ? 'checked' : ''}> Có van trên nhánh</label>`;
const docNhanh = p => ({ dn: +lay(p + 'dn').value || null, cao: so(lay(p + 'cao').value), dau: lay(p + 'dau').value, ren: lay(p + 'ren').value, van: lay(p + 'van').checked, ...(lay(p + 'q') ? { q: Math.max(0, so(lay(p + 'q').value)) } : {}) });

function hienPanel() {
  const t = tr(); app.dataset.tab = tab; document.querySelectorAll('[data-tab]').forEach(b => b !== app && b.setAttribute('aria-selected', +b.dataset.tab === tab));
  const e = kq.tong.loi; lay('bt-dem').textContent = e ? e : ''; lay('bt-dem').hidden = !e; lay('bt-ten').value !== da.ten && (lay('bt-ten').value = da.ten); lay('bt-he').value = da.he; document.querySelector('[data-cc=nguon]').hidden = da.he !== 'nhom';
  lay('bt-trang').innerHTML = da.trang.map(x => `<button type="button" data-trang="${x.id}" aria-pressed="${x.id === ht}">${esc(x.ten)}${x.soTang > 1 ? ` ×${x.soTang}` : ''}</button>`).join(''); app.classList.toggle('trong', !t); lay('bt-lui').disabled = !lui.length; lay('bt-toi').disabled = !toi.length;
  const P = lay('bt-panel'), cuon = P.scrollTop, foc = document.activeElement?.id; trangThai(); P.innerHTML = [0, p1, p2, p3, p4][tab](t); P.scrollTop = cuon; if (foc && P.contains(lay(foc))) lay(foc).focus({ preventScroll: true });
}
function p1(t) {
  if (!t) return `<h2>Bắt đầu</h2><p>Mở mặt bằng hoặc sơ đồ tuyến ống. Tệp được đọc ngay trong trình duyệt, không tải lên máy chủ.</p><p class="bt-nut"><button type="button" class="chinh" data-lam="mo">Mở bản vẽ</button><button type="button" data-lam="trang">Trang trắng</button><button type="button" data-lam="vidu">Xem ví dụ</button></p>
  <dl class="bt-dl"><dt>DXF</dt><dd>Tốt nhất. Đọc được lớp, chữ ghi cỡ và ký hiệu. Với DWG, mở bằng phần mềm CAD rồi Save As sang DXF.</dd><dt>PDF xuất từ CAD</dt><dd>Đọc được nét và chữ, tách lớp theo màu và độ dày nét.</dd><dt>Ảnh, PDF quét</dt><dd>Dùng làm nền để vẽ tuyến bằng tay.</dd></dl>`;
  const n = nn(), r = (t.bao[2] - t.bao[0]) * t.tile, c = (t.bao[3] - t.bao[1]) * t.tile, giay = t.giay ? Math.round(t.tile * 72 / 0.0254 * 100) / 100 : 0, dv = [[0.001, 'mm'], [0.01, 'cm'], [1, 'm'], [0.0254, 'inch']].find(x => Math.abs(x[0] - t.tile) < 1e-9);
  return `<h2>Trang bản vẽ</h2>${o('Tên trang (ghi vào cột Vị trí)', `<input id="t-ten" value="${esc(t.ten)}">`)}${o('Số tầng hoặc khu giống hệt trang này', so1('t-tang', t.soTang), 'Khối lượng của trang được nhân với số này')}
  <h3>Tỷ lệ</h3>${t.giay ? o('Tỷ lệ in của bản vẽ, 1 :', so1('t-tyle', giay || ''), 'Chỉ đúng khi PDF giữ nguyên khổ giấy gốc') : t.nguon && !n?.hinh ? o('Đơn vị của bản vẽ', chonTu([['', 'Theo số đo'], ['0.001', 'mm'], ['0.01', 'cm'], ['1', 'm'], ['0.0254', 'inch']], dv ? String(dv[0]) : '', 't-dv')) : ''}
  <p class="bt-nhac${t.tile ? '' : ' loi'}">${t.tile ? `Khung bản vẽ đang là <b>${soVN(r)} × ${soVN(c)} m</b>. Nếu số này vô lý thì tỷ lệ sai.` : 'Trang này chưa có tỷ lệ nên chưa tính được khối lượng.'}</p>
  <p class="bt-nut"><button type="button" data-cc2="tile">Đặt tỷ lệ bằng hai điểm</button><button type="button" data-cc2="do">Đo thử</button></p>${n || !t.nguon ? '' : `<p class="bt-nhac">Bản vẽ nền chưa được nạp. Mở lại tệp <b>${esc(t.nguon.replace(/#\d+$/, ''))}</b> để hiện nền.</p>`}${n?.ghiChu.length ? `<ul class="bt-ds">${n.ghiChu.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  <p class="bt-nut"><button type="button" data-lam="mo">Thêm bản vẽ</button><button type="button" data-lam="trang">Thêm trang trắng</button><button type="button" class="xoa" data-lam="xoatrang">Xóa trang này</button></p>`;
}
function p2(t) {
  const n = nn(); if (!t) return p1(t); if (!n || !n.lop.length) return `<h2>Nhận ống tự động</h2><p>Trang này không có nét véc-tơ để nhận. Vẽ tuyến ống bằng tay ở bước 3.</p><p class="bt-nut"><button type="button" class="chinh" data-cc2="ong">Vẽ ống</button></p>`;
  const kh = new Map(); n.khoi.forEach(k => kh.set(k.ten, (kh.get(k.ten) || 0) + 1)); const g = macDinh.nhanh;
  return `<h2>Chọn lớp chứa ống</h2><p>Đánh dấu lớp ống. Nếu cả lớp chỉ có một cỡ thì chọn cỡ luôn, còn lại công cụ đọc chữ DN, Ø, D, inch nằm cạnh ống.</p><input id="n-tim" type="search" placeholder="Tìm lớp" aria-label="Tìm lớp" value="${esc(n.tim || '')}">
  <ul class="bt-lop">${n.lop.map((l, i) => `<li ${n.tim && !l.ten.toLowerCase().includes(n.tim.toLowerCase()) ? 'hidden' : ''}><label><input type="checkbox" data-lop="${i}" ${l.chon ? 'checked' : ''}><i style="background:${l.mau}"></i><span>${esc(l.ten)}<small>${t.tile ? soVN(l.dai * t.tile, 1) + ' m' : ''}${l.tat ? ', lớp đang tắt' : ''}</small></span></label>${chonDN(l.dn, 'l' + i, `data-lopdn="${i}" aria-label="Cỡ ống của lớp"`).replace('Chưa có cỡ', 'Theo chữ')}<button type="button" data-mat="${i}" aria-pressed="${l.hien}" aria-label="Hiện hoặc ẩn lớp">${l.hien ? 'Hiện' : 'Ẩn'}</button></li>`).join('')}</ul>
  <div class="bt-luoi">${o('Nối khe hở tới (m)', so1('n-khe', n.khe ?? 0.5), 'Khe do ký hiệu van, nét đứt')}${o('Chữ cách ống tối đa (m)', so1('n-xa', n.xa ?? 0.8))}${o('Cao độ tuyến (m)', so1('n-z', macDinh.z))}</div><label class="bt-tick"><input type="checkbox" id="n-thay" checked> Thay kết quả nhận lần trước</label><p class="bt-nut"><button type="button" class="chinh" data-lam="nhan">Nhận ống</button></p>
  ${kh.size ? `<h2>Thêm điểm từ ký hiệu CAD</h2><p>Mỗi ký hiệu (block) trùng tên thành một nhánh đứng hoặc một van.</p>${o('Ký hiệu', chonTu([...kh].sort((a, b) => b[1] - a[1]).map(([k, s]) => [k, `${k} (${s})`]), n.kTen, 'k-ten'))}<div class="bt-luoi">${o('Là', chonTu([['nhanh', 'Nhánh đứng, điểm lấy ra'], ['van', 'Van']], n.kLoai || 'nhanh', 'k-loai'))}${o('Cách ống tối đa (m)', so1('k-xa', n.kXa ?? 0.5))}</div>${(n.kLoai || 'nhanh') === 'nhanh' ? oNhanh(g, 'g-') : ''}<p class="bt-nut"><button type="button" class="chinh" data-lam="khoi">Thêm điểm</button></p>` : ''}`;
}
function p3(t) {
  if (!t) return p1(t); const T = t.tuyen.filter(x => chon.has(x.id)), D = t.diem.filter(x => chon.has(x.id)), thieu = t.tuyen.filter(x => !x.dn).length; let s = loiNhan;
  if (congCu === 'ong') s += `<h2>Vẽ ống</h2><div class="bt-luoi">${o('Cỡ ống', chonDN(macDinh.dn, 'm-dn'))}${o('Cao độ (m)', so1('m-z', macDinh.z), 'Hai tuyến khác cao độ gặp nhau: tự thêm ống đứng')}</div>`;
  else if (congCu === 'nhanh') s += `<h2>Nhánh đứng, điểm lấy ra</h2>${oNhanh(macDinh.nhanh, 'g-')}`;
  else if (congCu === 'van') s += `<h2>Van trên tuyến</h2>${o('Loại van', chonTu([['chan', 'Van chặn'], ['mot-chieu', 'Van một chiều']], macDinh.van, 'm-van'))}`;
  else if (congCu === 'cuoi') s += `<h2>Kiểu đầu ống</h2>${o('Đầu ống kết thúc bằng', chonTu(dauTheoHe(), macDinh.cuoi, 'm-cuoi'), 'Không chọn thì tính nút bịt')}`;
  else if (congCu === 'nguon') s += `<h2>Nguồn khí</h2><p>Bấm lên ống tại chỗ máy nén, bình chứa cấp khí vào mạng. Có thể đặt nhiều nguồn. Nguồn dùng để tính sụt áp ở bước 4. Nếu đặt ở đầu ống còn hở, đầu đó tính mặt bích hoặc ren thay cho nút bịt.</p>`;
  else if (T.length || D.length) {
    s += `<h2>Đang chọn ${[T.length && T.length + ' tuyến', D.length && D.length + ' điểm'].filter(Boolean).join(', ')}</h2>`;
    if (T.length) { const dn = new Set(T.map(x => x.dn)), z = new Set(T.map(x => x.z || 0)); s += `<p>Dài ${t.tile ? soVN(T.reduce((a, x) => a + x.pts.slice(1).reduce((b, p, i) => b + Math.hypot(p[0] - x.pts[i][0], p[1] - x.pts[i][1]), 0), 0) * t.tile) + ' m' : 'chưa rõ, trang chưa có tỷ lệ'}</p><div class="bt-luoi">${o('Cỡ ống', dn.size > 1 ? chonDN(null, 's-dn').replace('Chưa có cỡ', 'Nhiều cỡ') : chonDN([...dn][0], 's-dn'))}${o('Cao độ (m)', so1('s-z', z.size > 1 ? '' : [...z][0], 'Nhiều cao độ'))}</div>`; }
    const N = D.filter(d => d.loai === 'nhanh'); if (N.length) s += `<h3>Nhánh đứng</h3>${oNhanh(N[0], 'd-')}<p class="bt-nut"><button type="button" class="chinh" data-lam="ganNhanh">Áp dụng cho ${N.length} nhánh</button></p>`;
    if (D.length === 1 && D[0].loai === 'cuoi') s += o('Đầu ống kết thúc bằng', chonTu(dauTheoHe(), D[0].dau, 'd-cuoi')); if (D.length === 1 && D[0].loai === 'van') s += o('Loại van', chonTu([['chan', 'Van chặn'], ['mot-chieu', 'Van một chiều']], D[0].kieu || 'chan', 'd-vankieu'));
    s += `<p class="bt-nut"><button type="button" class="xoa" data-lam="xoa">Xóa phần đang chọn</button>${T.length === 1 ? '<button type="button" data-lam="cungco">Chọn mọi tuyến cùng cỡ</button>' : ''}</p>`;
  } else s += `<h2>Vẽ và chỉnh</h2><p>Chọn một công cụ trên thanh phía trên bản vẽ, hoặc bấm vào ống để sửa.</p><dl class="bt-dl"><dt>Vẽ ống (P)</dt><dd>Vẽ theo tim ống, tự bắt vào nét nền và ống đã có.</dd><dt>Nhánh đứng (N)</dt><dd>Đoạn thả xuống máy, đầu phun, điểm lấy khí.</dd><dt>Van (B), Đầu ống (E)</dt><dd>Van chặn, van một chiều; mặt bích hoặc ren ở đầu tuyến.</dd><dt>Tách ống (C)</dt><dd>Chia một tuyến để đổi cỡ một phần. Công cụ tự tính côn thu.</dd></dl>`;
  if (thieu) s += `<p class="bt-nhac loi">${thieu} tuyến chưa có cỡ, chưa được tính. <button type="button" data-lam="chonthieu">Chọn các tuyến này</button></p>`; return s;
}
function p4() {
  const c = { ...CAI_DAT, ...da.caiDat }, H = HE[da.he], ten = Object.fromEntries(da.trang.map(t => [t.id, t.ten])), M = { loi: 'Lỗi', xem: 'Xem lại', tin: 'Ghi nhận' }; if (!kq.boq.length && !kq.canhBao.length) return '<h2>Khối lượng</h2><p>Chưa có ống nào. Nhận ống từ bản vẽ hoặc vẽ tay trước.</p>'; let nhom = '';
  const cb = [...kq.canhBao].map((x, i) => ({ ...x, i })).sort((a, b) => 'loi xem tin'.indexOf(a.muc) - 'loi xem tin'.indexOf(b.muc));
  return `<div class="bt-tong"><div><b>${soVN(kq.tong.met, 1)} m</b>ống theo tim</div><div><b>${soVN(kq.tong.cay, 0)}</b>cây ống</div><div><b>${soVN(kq.tong.phuKien, 0)}</b>phụ kiện, khớp, van</div><div class="${kq.tong.loi ? 'loi' : ''}"><b>${kq.tong.loi}</b>lỗi, ${kq.tong.xem} điểm xem lại</div></div>
  <p class="bt-nut"><button type="button" class="chinh" data-lam="excel">Xuất Excel</button><a href="bao-gia.html#boc-tach">Gửi BOQ xin báo giá</a></p>
  ${cb.length ? `<details class="bt-cb" ${kq.tong.loi ? 'open' : ''}><summary>Cần kiểm tra (${cb.length})</summary><ul>${cb.slice(0, 200).map(x => `<li class="${x.muc}"><b>${M[x.muc]}</b> ${esc(x.chu)}${x.x != null ? ` <button type="button" data-toi="${x.i}">${da.trang.length > 1 ? esc(ten[x.trang]) + ': ' : ''}Đến chỗ này</button>` : ''}</li>`).join('')}${cb.length > 200 ? `<li>Còn ${cb.length - 200} mục, xem trong Excel.</li>` : ''}</ul></details>` : ''}
  <p class="bt-mo">Bấm vào một dòng để xem vị trí trên bản vẽ.</p><div class="bt-bang"><table><thead><tr><th>Mô tả</th><th>Cỡ</th><th>Mã hàng</th><th>ĐVT</th><th class="so">Bản vẽ</th><th class="so">Đặt hàng</th></tr></thead><tbody>${kq.boq.map((d, i) => { const h = d.nhom !== nhom ? `<tr class="nhom"><th colspan="6">${nhom = d.nhom}</th></tr>` : ''; return h + `<tr data-dong="${i}" tabindex="0" class="${d.khoa === dongKhoa ? 'on' : ''}"><td>${esc(d.ten)}${d.ghiChu ? `<small>${esc(d.ghiChu)}</small>` : ''}</td><td>${esc(d.co)}</td><td>${esc(d.ma)}</td><td>${esc(d.dvt)}</td><td class="so">${soVN(d.kl)}</td><td class="so"><b>${soVN(d.dat)}</b></td></tr>`; }).join('')}</tbody></table></div>
  <details><summary>Sơ đồ cắt ống</summary>${Object.keys(kq.cat).map(Number).sort((a, b) => b - a).map(dn => { const x = kq.cat[dn]; return `<h4>DN${dn}: ${x.tong} cây (${x.nguyen} nguyên, ${x.cay.length} cắt lẻ)</h4><ol class="bt-cat">${x.cay.slice(0, 60).map(y => `<li><span>${y.ds.map(z => `<i style="flex:${z.L}">${soVN(z.L)}</i>`).join('')}${y.con > 0.01 ? `<i class="du" style="flex:${y.con}">${y.con > 0.6 ? 'dư ' + soVN(y.con) : ''}</i>` : ''}</span></li>`).join('')}</ol>${x.cay.length > 60 ? `<p class="bt-mo">Còn ${x.cay.length - 60} cây, xem trong Excel.</p>` : ''}`; }).join('')}</details>
  ${da.he === 'nhom' ? pSut() : ''}${pSo()}
  <details ${p4.mo ? 'open' : ''} id="bt-quytac"><summary>Quy tắc tính</summary><div class="bt-luoi">${o('Chiều dài cây (m)', so1('c-cay', c.cay || H.cay))}${o('Dự phòng ống (%)', so1('c-duPhongOng', c.duPhongOng))}${o('Dự phòng phụ kiện (%)', so1('c-duPhongPhuKien', c.duPhongPhuKien))}${da.he === 'nhom' && c.truPhuKien ? o('Mất mỗi nhát cắt (mm)', so1('c-machCat', c.machCat * 1000)) : ''}${o('Điểm cách ống tối đa (m)', so1('c-batDiem', c.batDiem))}${o('Sai số nối đầu ống (mm)', so1('c-saiSo', c.saiSo * 1000))}${da.he !== 'inox' ? o('Nhánh nhỏ hơn ống chính', chonTu(da.he === 'nhom' ? [['noi-nhanh', 'Nối nhanh lấy khí'], ['te', 'Tê giảm']] : [['te', 'Tê giảm'], ['khoi-thuy', 'Khởi thủy']], nhanhNho(), 'c-nhanhNho')) : ''}${da.he === 'nhom' ? o('Màu ống', chonTu([['xanh', 'Xanh dương'], ['xam', 'Xám']], c.mau, 'c-mau')) : ''}</div>
  <label class="bt-tick"><input type="checkbox" id="c-giaoCatLaNoi" ${c.giaoCatLaNoi ? 'checked' : ''}> Hai ống cắt chéo giữa thân là có nối nhau</label>${da.he === 'nhom' ? `<label class="bt-tick"><input type="checkbox" id="c-truPhuKien" ${c.truPhuKien ? 'checked' : ''}> Trừ phần phụ kiện chiếm chỗ khi tính số cây (theo kích thước catalogue)</label>` : ''}</details>
  <details><summary>Vật tư nhập tay (${da.thuCong.length})</summary><ul class="bt-ds">${da.thuCong.map((x, i) => `<li>${esc(x.ten)} ${esc(x.co)}: ${soVN(+x.sl)} ${esc(x.dvt)} <button type="button" data-xoatay="${i}">Xóa</button></li>`).join('')}</ul><div class="bt-luoi">${o('Tên vật tư', '<input id="x-ten">')}${o('Cỡ', '<input id="x-co">')}${o('Số lượng', so1('x-sl', ''))}${o('Đơn vị', '<input id="x-dvt" value="cái">')}</div><p class="bt-nut"><button type="button" data-lam="themtay">Thêm</button></p></details>`;
}
function pSut() {
  const c = { ...SUT_AP, ...da.caiDat.sutAp }, r = sutAp(), T = Object.fromEntries(da.trang.map(t => [t.id, t.ten])), xem1 = (m, x) => ` <button type="button" data-trangtoi="${m.trang}" data-x="${x.x}" data-y="${x.y}">Xem chỗ này</button>`;
  const than = r.map(m => { const vuot = !m.duAp || m.sut > c.choPhep, nhanhTe = m.theoCo.filter(t => t.tocMax > c.tocDo);
    return `${da.trang.length > 1 ? `<h4>${esc(T[m.trang])}</h4>` : ''}${m.xa ? `<p class="bt-nhac${vuot ? ' loi' : ''}">${m.duAp ? `Mất áp tới điểm xa nhất: <b>${soVN(m.sut, 3)} bar</b>${vuot ? `, vượt mức ${soVN(c.choPhep, 2)} bar` : `, trong mức ${soVN(c.choPhep, 2)} bar`}. Áp còn lại ${soVN(m.xa.p)} bar.` : '<b>Không đủ áp:</b> ống quá nhỏ so với lưu lượng này.'}${xem1(m, m.xa)}</p>` : '<p class="bt-nhac loi">Chưa có điểm nào ghi lưu lượng.</p>'}
    ${m.thieuQ ? `<p class="bt-nhac loi">${m.thieuQ} điểm lấy ra chưa có lưu lượng, đang tính bằng 0.</p>` : ''}${m.roi ? `<p class="bt-nhac loi">${m.roi} điểm dùng không nối với nguồn khí, chưa được tính.</p>` : ''}
    <div class="bt-bang"><table><thead><tr><th>Cỡ</th><th class="so">Dài (m)</th><th class="so">Tốc độ lớn nhất (m/s)</th><th class="so">Mất áp trên đường tới điểm xa nhất (bar)</th></tr></thead><tbody>${m.theoCo.map(t => `<tr><td>DN${t.dn}</td><td class="so">${soVN(t.dai, 1)}</td><td class="so">${soVN(t.tocMax, 1)}${t.tocMax > c.tocDo ? xem1(m, t) : ''}</td><td class="so">${soVN(t.sut, 3)}</td></tr>`).join('')}</tbody></table></div>
    ${nhanhTe.length ? `<p>Tốc độ vượt ${soVN(c.tocDo)} m/s ở ${nhanhTe.map(t => 'DN' + t.dn).join(', ')}.</p>` : ''}${m.thu.length ? `<p>Thử tăng một cỡ: ${m.thu.map(t => `DN${t.tu} lên DN${t.len} ${t.duAp ? `còn ${soVN(t.sut, 3)} bar` : 'vẫn không đủ áp'}`).join('; ')}.</p>` : ''}<p class="bt-mo">${m.soDiem} điểm dùng, tổng ${soVN(m.tongQ, 0)} lít/phút sau hệ số đồng thời. Thể tích trong ống ${soVN(m.theTich, 0)} lít.${m.giaDinh ? ' Đường kính trong DN125 đang lấy ước chừng vì chưa có số liệu.' : ''}</p>`; }).join('');
  return `<details id="bt-sutap" ${p4.sut ? 'open' : ''}><summary>Sụt áp khí nén${r.length === 1 && r[0].xa ? `: ${r[0].duAp ? soVN(r[0].sut, 3) + ' bar' : 'không đủ áp'}` : ''}</summary>${r.length ? '' : '<p>Đặt nguồn khí (phím K) lên ống tại chỗ máy nén và ghi lưu lượng cho các điểm lấy ra. Mỗi trang là một mạng riêng.</p><p class="bt-nut"><button type="button" data-cc2="nguon">Đặt nguồn khí</button></p>'}
  <div class="bt-luoi">${o('Áp tại nguồn (bar)', so1('a-ap', c.ap))}${o('Hệ số đồng thời (%)', so1('a-dongThoi', c.dongThoi))}${o('Lưu lượng cho điểm chưa ghi (lít/phút)', so1('a-qChung', c.qChung))}${o('Sụt áp cho phép (bar)', so1('a-choPhep', c.choPhep))}</div>${than}<p class="bt-mo">Lưu lượng là khí tự do. Đã cộng chiều dài tương đương của co, tê, van theo giá trị thông dụng. Chưa tính lọc, máy sấy, khớp nối nhanh ở máy, ống mềm: các phần này thường mất áp nhiều nhất. Dùng để kiểm tra sơ bộ.</p></details>`;
}
function pSo() {
  const r = soBan(), dau = x => (x > 0 ? '+' : '') + soVN(x);
  return `<details id="bt-sosanh" ${p4.so ? 'open' : ''}><summary>So với bản trước${r ? `: ${r.khac.length} dòng thay đổi` : ''}</summary><p>Khi chủ đầu tư đổi bản vẽ: mở tệp dự án đã lưu của bản cũ để xem vật tư tăng, giảm.</p><p class="bt-nut"><button type="button" data-lam="moCu">Chọn dự án bản cũ</button>${r ? '<button type="button" data-lam="boCu">Bỏ so sánh</button>' : ''}</p>${r ? `<p>Đang so với <b>${esc(banCu.ten)}</b>. ${r.giong} dòng giữ nguyên.${banCu.kq.tong.loi ? ` Bản cũ còn ${banCu.kq.tong.loi} lỗi nên khối lượng cũ có thể thiếu.` : ''}</p>${r.khac.length ? `<div class="bt-bang"><table><thead><tr><th>Mô tả</th><th>Cỡ</th><th class="so">Cũ</th><th class="so">Mới</th><th class="so">Chênh</th></tr></thead><tbody>${r.khac.map(d => `<tr><td>${esc(d.ten)}${d.met ? `<small>Tim tuyến ${dau(d.met)} m</small>` : ''}</td><td>${esc(d.co)}</td><td class="so">${soVN(d.cu)}</td><td class="so">${soVN(d.moi)}</td><td class="so"><b>${dau(d.chenh)}</b> ${esc(d.dvt)}</td></tr>`).join('')}</tbody></table></div>` : ''}` : ''}</details>`;
}
async function moBanCu(f) { try { const d = JSON.parse(await f.text()); if (!d || !HE[d.he] || !Array.isArray(d.trang)) throw new Error('Đây không phải tệp dự án bóc tách.'); if (d.he !== da.he) throw new Error(`Bản cũ là hệ "${HE[d.he].ten}", khác hệ đang làm nên không so được.`); banCu = { ten: f.name, kq: tinhDuAn({ ...moi(), ...d }) }; p4.so = true; tab = 4; hienPanel(); } catch (e) { bao(`${f.name}: ${e instanceof SyntaxError ? 'Tệp không đọc được.' : e.message}`, 1); } }
const nhanhNho = () => { const v = da.caiDat.nhanhNho; return da.he === 'nhom' ? (v === 'te' ? 'te' : 'noi-nhanh') : (v === 'khoi-thuy' ? v : 'te'); };

/* ---------- sự kiện bảng ---------- */
const LAM = {
  mo: () => lay('bt-tep').click(), trang: trangTrang, vidu: viDu, nhan: nhanOng, khoi: () => { macDinhTu('g-'); themKhoi(); }, xoa: xoaChon,
  xoatrang() { if (confirm(`Xóa trang "${tr().ten}" cùng các tuyến đã vẽ?`)) { const id = ht; ht = da.trang.find(t => t.id !== id)?.id || null; chon.clear(); doi(() => { da.trang = da.trang.filter(t => t.id !== id); }); vuaKhung(); ve(); } },
  ganNhanh() { const v = docNhanh('d-'); doi(() => tr().diem.forEach(d => { if (chon.has(d.id) && d.loai === 'nhanh') Object.assign(d, v); })); bao('Đã áp dụng.'); },
  cungco() { const t = tr(), x = t.tuyen.find(x => chon.has(x.id)); t.tuyen.forEach(y => { if (y.dn === x.dn) chon.add(y.id); }); hienPanel(); ve(); }, chonthieu() { congCu !== 'chon' && chonCongCu('chon'); chon = new Set(tr().tuyen.filter(x => !x.dn).map(x => x.id)); hienPanel(); ve(); },
  moCu: () => lay('bt-tep-cu').click(), boCu() { banCu = null; hienPanel(); },
  themtay() { const ten = lay('x-ten').value.trim(), sl = so(lay('x-sl').value); if (!ten || !(sl > 0)) return bao('Nhập tên vật tư và số lượng.', 1); const v = { ten, co: lay('x-co').value.trim(), sl, dvt: lay('x-dvt').value.trim() || 'cái' }; doi(() => da.thuCong.push(v)); },
  async excel() { if (!kq.boq.length) return bao('Chưa có khối lượng để xuất.', 1); clearTimeout(hen); kq = tinhDuAn(da); bao('Đang tạo tệp Excel…'); try { const b = await taoExcel(await excelLib(), da, kq, new Date(), { sut: sutAp(), so: soBan(), tenCu: banCu?.ten }).xlsx.writeBuffer(); taiVe(new Blob([b], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'xlsx'); window.apTrack?.('boc_tach_excel', { he: da.he }); bao(kq.tong.loi ? `Đã xuất, nhưng còn ${kq.tong.loi} lỗi nên khối lượng chưa đủ.` : 'Đã xuất Excel.', kq.tong.loi); } catch (e) { console.error(e); bao('Không tạo được Excel: ' + (e.message || 'lỗi tải thư viện'), 1); } },
  luu() { taiVe(new Blob([JSON.stringify(da)], { type: 'application/json' }), 'json'); }, lui: () => hoan(lui, toi), toi: () => hoan(toi, lui), khung: () => { vuaKhung(); ve(); }, to() { document.fullscreenElement ? document.exitFullscreen() : app.requestFullscreen?.(); },
  moi() { if (!da.trang.length || confirm('Bỏ dự án đang làm để bắt đầu dự án mới? Hãy lưu dự án trước nếu còn cần.')) { nen.clear(); lui = []; toi = []; banCu = null; da = moi(); ht = null; tab = 1; chon.clear(); sang.clear(); loiNhan = ''; app.classList.remove('co-ong'); chonCongCu('chon'); capNhat(); } }
};
function taiVe(b, duoi) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `boc-tach-${(da.ten || 'duong-ong').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 50)}.${duoi}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const macDinhTu = p => { if (lay(p + 'dn')) macDinh.nhanh = docNhanh(p); };
app.addEventListener('click', e => {
  const b = e.target.closest('button,tr[data-dong]'); if (!b) return; const d = b.dataset;
  if (d.lam) LAM[d.lam](); else if (d.cc) chonCongCu(d.cc); else if (d.cc2) chonCongCu(d.cc2); else if (d.tab) { tab = +d.tab; if (tab !== 4) { sang.clear(); dongKhoa = ''; } if (tab !== 3 && !['do', 'tile', 'chon'].includes(congCu)) { const s = tab; chonCongCu('chon'); tab = s; } hienPanel(); lay('bt-panel').scrollTop = 0; ve(); }
  else if (d.trangtoi) { const t = da.trang.find(t => t.id === d.trangtoi), r = 6 / (t.tile || 1); ht = t.id; vuaKhung([d.x - r, d.y - r, +d.x + r, +d.y + r]); hienPanel(); ve(); }
  else if (d.trang) { ht = d.trang; chon.clear(); dangVe = null; vuaKhung(); hienPanel(); ve(); } else if (d.mat) { const l = nn().lop[d.mat]; l.hien = !l.hien; nenCu = null; hienPanel(); ve(); } else if (d.xoatay) doi(() => da.thuCong.splice(+d.xoatay, 1));
  else if (d.toi) { const c = kq.canhBao[d.toi], t = da.trang.find(t => t.id === c.trang), r = 4 / (t.tile || 1); ht = c.trang; vuaKhung([c.x - r, c.y - r, c.x + r, c.y + r]); hienPanel(); ve(); } else if (d.dong) chonDong(+d.dong);
});
function chonDong(i) { const d = kq.boq[i]; if (dongKhoa === d.khoa) { dongKhoa = ''; sang.clear(); } else { dongKhoa = d.khoa; sang = new Set(d.nguon); const o1 = d.nguon.length && ![...kq.nut, ...kq.doan].some(x => x.trang === ht && sang.has(x.id)); if (o1) { ht = [...kq.nut, ...kq.doan].find(x => sang.has(x.id)).trang; vuaKhung(); } } hienPanel(); ve(); }
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.dong) chonDong(+e.target.dataset.dong); });
app.addEventListener('toggle', e => { const k = { 'bt-quytac': 'mo', 'bt-sutap': 'sut', 'bt-sosanh': 'so' }[e.target.id]; if (k) p4[k] = e.target.open; }, true);
app.addEventListener('change', e => {
  const x = e.target, v = x.value, id = x.id, t = tr();
  if (id === 'bt-tep-cu') { if (x.files[0]) moBanCu(x.files[0]); x.value = ''; } else if (id.startsWith('a-')) { const k = id.slice(2); doi(() => { const c = da.caiDat.sutAp ||= {}; c[k] = k === 'ap' ? Math.max(0.1, so(v, SUT_AP.ap)) : k === 'dongThoi' ? Math.min(100, Math.max(1, so(v, 100))) : k === 'choPhep' ? Math.max(0.001, so(v, SUT_AP.choPhep)) : Math.max(0, so(v)); }); }
  else if (id === 'bt-tep') { moTep([...x.files]); x.value = ''; } else if (id === 'bt-ten') doi(() => { da.ten = v.trim(); }); else if (id === 'bt-he') doi(() => { da.he = v; banCu = null; if (congCu === 'nguon') chonCongCu('chon'); delete da.caiDat.cay; delete da.caiDat.nhanhNho; });
  else if (x.dataset.lop) { const l = nn().lop[x.dataset.lop]; l.chon = x.checked; if (l.chon) l.hien = true; nenCu = null; hienPanel(); ve(); } else if (x.dataset.lopdn) nn().lop[x.dataset.lopdn].dn = +v || null;
  else if (id === 't-ten') doi(() => { t.ten = v.trim() || t.ten; }); else if (id === 't-tang') doi(() => { t.soTang = Math.max(1, Math.round(so(v, 1))); }); else if (id === 't-tyle') doi(() => { t.tile = Math.max(0, so(v)) * 0.0254 / 72; }); else if (id === 't-dv') { if (v) doi(() => { t.tile = +v; }); }
  else if (id === 'n-khe') nn().khe = so(v, 0.5); else if (id === 'n-xa') nn().xa = so(v, 0.8); else if (id === 'n-z' || id === 'm-z') macDinh.z = so(v); else if (id === 'k-ten') nn().kTen = v; else if (id === 'k-xa') nn().kXa = so(v, 0.5); else if (id === 'k-loai') { macDinhTu('g-'); nn().kLoai = v; hienPanel(); } else if (id.startsWith('g-')) macDinhTu('g-');
  else if (id === 'm-dn') macDinh.dn = +v || null; else if (id === 'm-van') macDinh.van = v; else if (id === 'm-cuoi') macDinh.cuoi = v;
  else if (id === 's-dn') { loiNhan = ''; doi(() => t.tuyen.forEach(y => { if (chon.has(y.id)) y.dn = +v || null; })); } else if (id === 's-z') { if (v.trim()) doi(() => t.tuyen.forEach(y => { if (chon.has(y.id)) y.z = so(v); })); } else if (id === 'd-cuoi') doi(() => { t.diem.find(y => chon.has(y.id)).dau = v; }); else if (id === 'd-vankieu') doi(() => { t.diem.find(y => chon.has(y.id)).kieu = v; });
  else if (id.startsWith('c-')) { const k = id.slice(2); doi(() => { const c = da.caiDat; if (x.type === 'checkbox') c[k] = x.checked; else if (k === 'nhanhNho' || k === 'mau') c[k] = v; else if (k === 'machCat') c[k] = Math.max(0, so(v, 3)) / 1000; else if (k === 'saiSo') c[k] = Math.min(500, Math.max(1, so(v, 20))) / 1000; else if (k === 'cay') { const n = so(v); if (n >= 1) c.cay = n; else delete c.cay; } else c[k] = Math.max(0, so(v)); }); }
});
app.addEventListener('input', e => { if (e.target.id === 'n-tim') { nn().tim = e.target.value; const q = nn().tim.toLowerCase(); app.querySelectorAll('.bt-lop li').forEach((li, i) => { li.hidden = q && !nn().lop[i].ten.toLowerCase().includes(q); }); } });
['dragover', 'drop'].forEach(k => app.addEventListener(k, e => { e.preventDefault(); if (k === 'drop' && e.dataTransfer.files.length) moTep([...e.dataTransfer.files]); }));
let rongCu = 0, caoCu = 0; new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (rongCu > 0 && caoCu > 0 && w > 0 && h > 0) { const x = xem.x + rongCu / xem.k / 2, y = xem.y + caoCu / xem.k / 2; xem.k *= Math.min(w / rongCu, h / caoCu); xem.x = x - w / xem.k / 2; xem.y = y - h / xem.k / 2; } rongCu = w; caoCu = h; nenCu = null; ve(); }).observe(cv);
lay('bt-he').innerHTML = Object.entries(HE).map(([k, h]) => `<option value="${k}">${h.ten}</option>`).join('');

/* khôi phục lần làm trước */
try { const s = localStorage.getItem(KHO), d = s && JSON.parse(s); if (d && HE[d.he] && d.trang?.length) napDuAn(d); } catch (e) { console.error(e); }
chonCongCu('chon'); vuaKhung(); ve(); app.classList.add('san-sang');

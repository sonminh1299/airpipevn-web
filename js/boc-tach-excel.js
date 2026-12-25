/* Xuất BOQ ra Excel bằng ExcelJS. Các cột khối lượng đặt hàng, thành tiền dùng công thức để sửa được. */
import { HE, NHOM } from './boc-tach-du-lieu.js?v=1';
import { CAI_DAT, soVN } from './boc-tach-loi.js?v=1';
const NEN = 'FF142438', XAM = 'FFE9EEF3', VIEN = { style: 'thin', color: { argb: 'FFCFD8E2' } };
const VIT = { top: VIEN, left: VIEN, bottom: VIEN, right: VIEN };

export function taoExcel(ExcelJS, da, kq, ngay = new Date(), { sut = [], so = null, tenCu = '' } = {}) {
  const wb = new ExcelJS.Workbook(), H = HE[da.he], cd = { ...CAI_DAT, ...da.caiDat }, tenTr = Object.fromEntries(da.trang.map(t => [t.id, t.ten]));
  wb.creator = 'Công cụ bóc tách đường ống airpipevn.com'; wb.created = ngay; wb.calcProperties.fullCalcOnLoad = true;
  const tr = (ten, cot, tieuDe) => {
    const ws = wb.addWorksheet(ten, { pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    cot.forEach((c, i) => { ws.getColumn(i + 1).width = c[1]; if (c[2]) ws.getColumn(i + 1).numFmt = c[2]; });
    tieuDe.forEach((t, i) => { const r = ws.addRow([t]); r.getCell(1).font = { bold: i === 0, size: i === 0 ? 15 : 10.5, color: { argb: i === 0 ? NEN : 'FF3E4F63' } }; r.getCell(1).numFmt = '@'; });
    const h = ws.addRow(cot.map(c => c[0])); h.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NEN } }; c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; c.border = VIT; c.numFmt = '@'; }); h.height = 32;
    ws.views = [{ state: 'frozen', ySplit: h.number }]; ws.pageSetup.printTitlesRow = `${h.number}:${h.number}`; return ws;
  };
  const dong = (ws, a) => { const r = ws.addRow(a); for (let i = 1; i <= a.length; i++) { const c = r.getCell(i); c.border = VIT; c.alignment = { vertical: 'top', wrapText: true }; } return r; };
  const canhBaoLoi = kq.canhBao.filter(c => c.muc === 'loi').length, dau = [`Dự án: ${da.ten || '(chưa đặt tên)'}`, `Hệ ống: ${H.ten}. Ngày lập: ${ngay.toLocaleDateString('vi-VN')}`, canhBaoLoi ? `CÒN ${canhBaoLoi} LỖI CHƯA XỬ LÝ, khối lượng chưa đủ. Xem trang "Cần kiểm tra".` : 'Khối lượng tính từ bản vẽ đã nạp. Người bóc tách cần xem trang "Cần kiểm tra" trước khi dùng.'];

  const n1 = '#,##0', n2 = '#,##0.00';
  let ws = tr('BOQ', [['STT', 6], ['Mã hàng', 15], ['Mô tả', 40], ['Cỡ', 17], ['ĐVT', 7], ['Khối lượng theo bản vẽ', 13, n1], ['Dự phòng (%)', 10, '0.##'], ['Khối lượng đặt hàng', 13, n1], ['Đơn giá (VNĐ)', 14, n1], ['Thành tiền (VNĐ)', 16, n1], ['Vị trí', 34], ['Ghi chú', 48], ['Định mức giờ công / ĐVT (tự điền)', 14, n2], ['Tổng giờ công', 12, '#,##0.0']], ['BẢNG KHỐI LƯỢNG VẬT TƯ ĐƯỜNG ỐNG', ...dau]);
  let nhom = '', stt = 0, r0 = 0, rc = 0;
  for (const d of kq.boq) {
    if (d.nhom !== nhom) { nhom = d.nhom; const r = dong(ws, [nhom, ...Array(13).fill('')]); ws.mergeCells(r.number, 1, r.number, 14); r.getCell(1).font = { bold: true, color: { argb: NEN } }; r.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: XAM } }; }
    const n = ws.rowCount + 1, vt = Object.entries(d.viTri).map(([k, v]) => `${tenTr[k] || k}: ${soVN(v)}${d.viTriDon ? ' ' + d.viTriDon : ''}`).join('; ');
    const r = dong(ws, [++stt, d.ma, d.ten, d.co, d.dvt, d.kl, d.pt, d.nhom === 'Nhập tay' ? d.kl : { formula: `ROUNDUP(ROUND(F${n}*(1+G${n}/100),6),0)`, result: d.dat }, null, { formula: `H${n}*I${n}`, result: 0 }, vt, d.ghiChu, null, { formula: `F${n}*M${n}`, result: 0 }]);
    r.getCell(2).numFmt = '@'; if (d.nhom === 'Nhập tay') r.getCell(6).numFmt = r.getCell(8).numFmt = '#,##0.##'; r.getCell(13).fill = r.getCell(9).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF8E1' } }; r0 ||= n; rc = n;
  }
  if (rc) { const r = dong(ws, ['', '', 'Tổng cộng (chưa VAT)', '', '', null, null, null, null, { formula: `SUM(J${r0}:J${rc})`, result: 0 }, '', '', null, { formula: `SUM(N${r0}:N${rc})`, result: 0 }]); r.font = { bold: true }; }

  if (so) {
    ws = tr('So bản trước', [['Nhóm', 14], ['Mã hàng', 15], ['Mô tả', 40], ['Cỡ', 17], ['ĐVT', 7], ['Bản trước', 11, '#,##0.##'], ['Bản này', 11, '#,##0.##'], ['Tăng, giảm', 11, '+#,##0.##;-#,##0.##;0'], ['Chênh tim tuyến (m)', 13, '+#,##0.00;-#,##0.00;0']], ['VẬT TƯ TĂNG, GIẢM SO VỚI BẢN TRƯỚC', `Bản trước: ${tenCu}. ${so.giong} dòng giữ nguyên không liệt kê. Số lượng đã gồm dự phòng.`]);
    so.khac.forEach(d => { const n = ws.rowCount + 1, r = dong(ws, [d.nhom, d.ma, d.ten, d.co, d.dvt, d.cu, d.moi, { formula: `G${n}-F${n}`, result: d.chenh }, d.met]); r.getCell(2).numFmt = '@'; });
  }

  ws = tr('Đoạn ống', [['Mã đoạn', 12], ['Bản vẽ', 26], ['Cỡ', 9], ['Phương', 10], ['Cao độ (m)', 10, n2], ['Dài theo tim (m)', 12, '#,##0.000'], ['Dài cắt, trừ phụ kiện (m)', 14, '#,##0.000'], ['Số mảnh ống', 9, n1], ['Khớp nối thẳng', 10, n1], ['Kẹp, giá đỡ', 9, n1], ['Số lần lặp', 9, n1], ['Tổng dài (m)', 12, '#,##0.000']], ['DIỄN GIẢI TỪNG ĐOẠN ỐNG', 'Mỗi đoạn là phần ống liền giữa hai phụ kiện cắt ống. Nối nhanh lấy khí và khởi thủy không cắt ống chính.' + (da.he === 'nhom' ? '' : ' Chưa có số liệu kích thước phụ kiện của hệ này nên cột dài cắt bằng dài theo tim.')]);
  const a0 = ws.rowCount + 1; kq.doan.forEach(d => { const n = ws.rowCount + 1; dong(ws, [d.id, tenTr[d.trang], 'DN' + d.dn, d.dung ? 'Đứng' : 'Ngang', d.z, d.L, d.Lcat, d.soManh, d.khopThang, d.treo, d.nhan, { formula: `F${n}*K${n}`, result: d.L * d.nhan }]); });
  if (kq.doan.length) { const a1 = ws.rowCount; ws.autoFilter = { from: { row: a0 - 1, column: 1 }, to: { row: a1, column: 12 } }; dong(ws, ['', 'Tổng', '', '', null, null, null, null, null, null, null, { formula: `SUBTOTAL(9,L${a0}:L${a1})`, result: kq.tong.met }]).font = { bold: true }; }

  ws = tr('Phụ kiện từng nút', [['Mã nút', 12], ['Bản vẽ', 26], ['X (đơn vị bản vẽ)', 14, '#,##0.0'], ['Y (đơn vị bản vẽ)', 14, '#,##0.0'], ['Cao độ (m)', 10, n2], ['Mã hàng', 15], ['Phụ kiện', 40], ['Cỡ', 18], ['Khớp rời kèm theo nút', 24], ['Số lần lặp', 9, n1]], ['PHỤ KIỆN TẠI TỪNG NÚT', 'Tọa độ là tọa độ gốc của bản vẽ, dùng để tìm lại vị trí khi đối chiếu.']);
  const a2 = ws.rowCount; const goc = Object.fromEntries(da.trang.map(t => [t.id, t.goc || [0, 0]]));
  kq.nut.forEach(x => x.mon.forEach((m, i) => { const r = dong(ws, [x.id, tenTr[x.trang], x.x + goc[x.trang][0], x.y + goc[x.trang][1], x.z, m.ma, m.ten, m.co, i ? '' : Object.entries(x.khop).filter(e => e[1] > 0).map(e => `${e[1]} × DN${e[0]}`).join(', '), x.nhan]); r.getCell(6).numFmt = '@'; }));
  if (ws.rowCount > a2) ws.autoFilter = { from: { row: a2, column: 1 }, to: { row: ws.rowCount, column: 10 } };

  ws = tr('Cắt ống', [['Cỡ', 9], ['Cây số', 9], ['Các đoạn cắt từ cây này (m)', 60], ['Còn dư (m)', 12, '#,##0.000'], ['Dùng cho đoạn', 50]], ['SƠ ĐỒ CẮT ỐNG', `Cây dài ${soVN(cd.cay || H.cay)} m. ${da.he === 'nhom' && cd.truPhuKien ? `Chiều dài đã trừ phụ kiện, mỗi nhát cắt mất ${soVN(cd.machCat * 1000)} mm` : 'Chiều dài theo tim tuyến, chưa trừ phần phụ kiện chiếm chỗ'}. Kiểm tra thực tế trước khi cắt.`]);
  for (const dn of Object.keys(kq.cat).map(Number).sort((a, b) => b - a)) { const c = kq.cat[dn]; const r = dong(ws, ['DN' + dn, c.tong, `${c.tong} cây = ${c.nguyen} cây nguyên + ${c.cay.length} cây để cắt lẻ. Tim tuyến ${soVN(c.met)} m, phần chênh ${soVN(c.haoHut)} m`, null, '']); r.eachCell(x => { x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: XAM } }; }); r.font = { bold: true }; c.cay.forEach((y, i) => dong(ws, ['DN' + dn, i + 1, y.ds.map(z => soVN(z.L, 3)).join(' + '), y.con, y.ds.map(z => z.id).join(', ')])); }

  if (sut.length) {
    ws = tr('Sụt áp', [['Bản vẽ', 26], ['X (đơn vị bản vẽ)', 14, '#,##0.0'], ['Y (đơn vị bản vẽ)', 14, '#,##0.0'], ['Lưu lượng tính (lít/phút)', 14, n1], ['Áp còn lại (bar)', 11, n2], ['Mất áp từ nguồn (bar)', 12, '0.000']], ['KIỂM TRA SƠ BỘ SỤT ÁP TẠI ĐIỂM DÙNG', 'Δp = 450 × Q^1,85 × L / (d^5 × p). Q: l/s khí tự do, d: mm, p: bar tuyệt đối, L gồm chiều dài tương đương của co, tê, van.', 'Chưa tính lọc, máy sấy, khớp nối nhanh ở máy, ống mềm.' + (sut.some(m => m.giaDinh) ? ' Đường kính trong DN125 lấy ước chừng.' : '')]);
    sut.forEach(m => m.diem.forEach(d => { const g = goc[m.trang]; dong(ws, [tenTr[m.trang], d.x + g[0], d.y + g[1], d.q, d.p == null ? 'không nối nguồn' : d.p <= -1 ? 'không đủ áp' : d.p, d.sut == null || d.p <= -1 ? null : d.sut]); }));
  }

  ws = tr('Cần kiểm tra', [['Mức', 14], ['Nội dung', 90], ['Bản vẽ', 26], ['X (đơn vị bản vẽ)', 14, '#,##0.0'], ['Y (đơn vị bản vẽ)', 14, '#,##0.0']], ['ĐIỂM CẦN KIỂM TRA', 'Lỗi: phần chưa được tính. Xem lại: đã tính nhưng dựa trên giả định.']);
  const M = { loi: 'Lỗi', xem: 'Xem lại', tin: 'Ghi nhận' }; [...kq.canhBao].sort((a, b) => 'loi xem tin'.indexOf(a.muc) - 'loi xem tin'.indexOf(b.muc)).forEach(c => { const r = dong(ws, [M[c.muc], c.chu, tenTr[c.trang] || '', c.x == null ? null : c.x + goc[c.trang][0], c.y == null ? null : c.y + goc[c.trang][1]]); if (c.muc === 'loi') r.getCell(1).font = { bold: true, color: { argb: 'FFD12A22' } }; });

  ws = tr('Căn cứ tính', [['Quy tắc', 34], ['Giá trị áp dụng', 100]], ['CĂN CỨ VÀ QUY TẮC TÍNH', '']);
  const nh = da.he === 'nhom', treo = H.treo.map(t => `DN${t.tu}–DN${t.den}: ${soVN(t.v)} m`).join('; ');
  [['Chiều dài cây ống', `${soVN(cd.cay || H.cay)} m`], ['Đo chiều dài', 'Theo tim tuyến trên bản vẽ cộng các đoạn đứng'], ['Khớp nối thẳng', 'Mỗi đoạn liền: số mảnh ống trừ 1'],
    ['Khớp rời cho phụ kiện', nh ? 'Từ DN63: co 2, tê 3, côn 2, nút bịt 1, van bướm 2. Hai phụ kiện gắn sát nhau dùng chung một khớp. DN20–DN50 đã kèm khớp' : 'Từ DN125 nối rãnh: mỗi đầu phụ kiện một khớp. Hai phụ kiện gắn sát nhau dùng chung một khớp'],
    ['Nhánh nhỏ hơn ống chính', nh ? (cd.nhanhNho === 'noi-nhanh' ? 'Nối nhanh lấy khí nếu catalogue có cặp cỡ, còn lại tê giảm' : 'Tê giảm') : (cd.nhanhNho === 'khoi-thuy' ? 'Khởi thủy nếu hướng dẫn thi công cho phép cặp cỡ, còn lại tê giảm' : 'Tê giảm')],
    ['Khoảng cách treo đỡ', treo + (nh ? '. Mỗi đoạn: chiều dài chia khoảng cách, làm tròn lên, cộng 1' : '. Chiều dài chia khoảng cách, làm tròn lên; thêm 1 tại mỗi van')], ['Sai số bắt điểm', `${soVN(cd.saiSo * 1000)} mm`], ['Hai ống cắt chéo giữa thân', cd.giaoCatLaNoi ? 'Coi là nối nhau' : 'Coi là đi chéo, không nối'],
    ['Mã hàng, kích thước', nh ? 'Catalogue ống hợp kim nhôm AIRpipe 2026 (tiếng Trung). Cỡ in 148 ghi là DN150' : 'Tài liệu ống này không có mã từng phụ kiện, tra mã khi báo giá'], ['Tỷ lệ từng bản vẽ', da.trang.map(t => `${t.ten}: 1 đơn vị vẽ = ${t.tile ? soVN(t.tile, 6) + ' m' : 'chưa đặt'}${t.soTang > 1 ? `, nhân ${t.soTang} lần` : ''}`).join('; ')], ['Tệp nguồn', da.trang.map(t => t.nguon).filter(Boolean).join('; ')]].forEach(a => dong(ws, a));
  return wb;
}

// Đọc bản vẽ mẫu (tạo bằng ezdxf và reportlab, xem tao-mau.py) rồi bóc tách, so với khối lượng tính tay.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { giaiMaDXF, docDXF, sachChu, layDoan, docTrangPDF } from '../../js/boc-tach-doc.js?v=1';
import { tinhDuAn, noiKheHo, tachTuyen, ganCo, lanCo, CAI_DAT } from '../../js/boc-tach-loi.js?v=1';
const mau = t => new URL('./mau/' + t, import.meta.url), T = (a, b, e = 0.002) => assert.ok(Math.abs(a - b) < e, `${a} khác ${b}`);

export function nhan(nen, lop, tile, xa = 0.9) {
  const r = noiKheHo(layDoan(nen, lop, tile), 0.6, 0.02), { tuyen } = tachTuyen(r.segs, CAI_DAT);
  ganCo(tuyen, nen.chu.map(c => ({ ...c, x: c.x * tile, y: c.y * tile })), xa, 'nhom'); lanCo(tuyen, 0.02);
  return tuyen.map((t, i) => ({ id: 't' + i, dn: t.dn, z: 0, pts: t.pts.map(p => [p[0] / tile, p[1] / tile]) }));
}
const kl = (kq, ten, co) => kq.boq.filter(d => d.ten.startsWith(ten) && (!co || d.co === co)).reduce((s, d) => s + d.kl, 0);
function kiemTra(kq, e = 0.002) { // tính tay: vòng 2×(58+28)=172; tuyến giữa 58; nhánh 5,5+6=11,5
  assert.deepEqual(kq.canhBao.filter(c => c.muc === 'loi'), []);
  T(kq.cat[50].met, 172, e); T(kq.cat[40].met, 58, e); T(kq.cat[25].met, 11.5, e);
  assert.equal(kl(kq, 'Co 90°', 'DN50'), 4); assert.equal(kl(kq, 'Tê giảm', 'DN50×DN40'), 2); assert.equal(kl(kq, 'Nối nhanh lấy khí', 'DN50×DN25'), 1); assert.equal(kl(kq, 'Co 90°', 'DN25'), 1); assert.equal(kl(kq, 'Nút bịt', 'DN25'), 1);
}
for (const ten of ['khi-nen-2018.dxf', 'khi-nen-2000-vn2000.dxf']) test('DXF ' + ten, () => {
  const nen = docDXF(giaiMaDXF(fs.readFileSync(mau(ten)))); assert.equal(nen.tile, 0.001); assert.ok(Math.abs(nen.bao[0]) < 1e5);
  assert.ok(nen.lop.find(l => l.ten === 'TAT').tat); assert.ok(nen.chu.some(c => c.s === 'Tổng số nhánh: 12'), 'tiếng Việt');
  const goc = nen.bao, x = nen.khoi.filter(k => k.ten === 'DIEM KHI').map(k => [Math.round(k.x - goc[0]), Math.round(k.y - goc[1])].join()).sort();
  assert.deepEqual(x, ['5000,1000', '15000,1000', '25000,1000', '40000,1000', '45000,1000', '50000,29000', '45000,29000', '20000,29000', '10000,29000', '13000,29000'].sort());
  const tuyen = nhan(nen, ['M-KHI NEN-CHINH', 'M-KHI NEN-NHANH'], nen.tile); kiemTra(tinhDuAn({ he: 'nhom', trang: [{ id: 'A', tile: nen.tile, tuyen, diem: [] }] }));
  // thêm 10 điểm lấy khí từ block: mỗi điểm một nhánh đứng 3,8 m
  const diem = nen.khoi.filter(k => k.ten === 'DIEM KHI').map(k => ({ loai: 'nhanh', x: k.x, y: k.y, dn: 25, cao: 3.8, van: true, dau: 'ren-trong', ren: '1' }));
  const kq = tinhDuAn({ he: 'nhom', trang: [{ id: 'A', tile: nen.tile, tuyen, diem }] }); assert.equal(kl(kq, 'Nối nhanh lấy khí', 'DN50×DN25'), 11); T(kq.cat[25].met, 11.5 + 38); assert.equal(kl(kq, 'Van bi', 'DN25'), 10);
});
let pdfjs = null; try { pdfjs = await import(new URL('../../js/boc-tach-pdf.min.mjs', import.meta.url)); pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../js/boc-tach-pdf-worker.min.mjs', import.meta.url).href; } catch (e) { console.error(e.message); }
for (const ten of ['khi-nen-A3-1-200.pdf', 'khi-nen-xoay90.pdf']) test('PDF ' + ten, async () => {
  assert.ok(pdfjs, 'chưa có thư viện pdf.js'); const d = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(mau(ten))), verbosity: 0 }).promise, nen = await docTrangPDF(pdfjs, await d.getPage(1)), tile = 200 * 0.0254 / 72;
  const lop = nen.lop.filter(l => l.mau !== '#808080').map(l => l.ten); assert.equal(nen.lop.length, 3); kiemTra(tinhDuAn({ he: 'nhom', trang: [{ id: 'A', tile, tuyen: nhan(nen, lop, tile), diem: [] }] }), 0.005 /* tệp PDF chỉ ghi tỷ lệ tới 6 số lẻ */); await d.destroy();
});
test('mã định dạng MTEXT', () => { assert.equal(sachChu('{\\fArial|b0|i0;\\C1;DN50}\\PCao \\U+0111\\U+1ED9'), 'DN50 Cao độ'); assert.equal(sachChu('%%c60\\H0.7x;\\S1/2;'), 'Ø60 1/2'); });
test('DWG và tệp hỏng báo lỗi rõ', () => { const b = s => new TextEncoder().encode(s).buffer; assert.throws(() => giaiMaDXF(b('AC1032\0\0')), /DWG/); assert.throws(() => docDXF('0\nSECTION\n2\nENTITIES\n0\nENDSEC\n0\nEOF\n'), /Không thấy/); });

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { tinhDuAn } from '../../js/boc-tach-loi.js?v=1';
import { taoExcel } from '../../js/boc-tach-excel.js?v=1';
test('tệp Excel đủ trang, công thức khớp kết quả tính', async () => {
  const m = { exports: {} }; vm.runInThisContext('(function(module,exports){' + fs.readFileSync(new URL('../../js/boc-tach-exceljs.min.mjs', import.meta.url), 'utf8') + '\n})')(m, m.exports);
  const da = { ten: 'Xưởng A', he: 'nhom', caiDat: { duPhongPhuKien: 5, duPhongOng: 3 }, thuCong: [{ ten: 'Ống mềm', sl: 2.5, dvt: 'm' }], trang: [{ id: 'A', ten: 'Tầng 1', nguon: 'a.dxf', tile: 1, soTang: 2, diem: [{ loai: 'nhanh', x: 20, y: 0, dn: 25, cao: 3.8, van: true, dau: 'ren-trong' }], tuyen: [{ id: 't1', dn: 100, z: 0, pts: [[0, 0], [60, 0], [60, 30]] }, { id: 't2', dn: 63, z: 0, pts: [[30, 0], [30, 9]] }] }] };
  const kq = tinhDuAn(da), wb = taoExcel(m.exports, da, kq, new Date(2026, 11, 25)); assert.deepEqual(wb.worksheets.map(w => w.name), ['BOQ', 'Đoạn ống', 'Phụ kiện từng nút', 'Cắt ống', 'Cần kiểm tra', 'Căn cứ tính']);
  let n = 0; wb.getWorksheet('BOQ').eachRow(r => { const h = r.getCell(8).value; if (h && h.formula) { n++; assert.equal(h.result, Math.ceil(+(r.getCell(6).value * (1 + r.getCell(7).value / 100)).toFixed(6))); } }); assert.ok(n > 10);
  const b = Buffer.from(await wb.xlsx.writeBuffer()); assert.ok(b.length > 8000); if (process.env.LUU_EXCEL) fs.writeFileSync(process.env.LUU_EXCEL, b);
});

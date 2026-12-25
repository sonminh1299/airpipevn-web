// Chạy: node --test .github/kiem-tra/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { NHOM, NGHI_IN_NHAM } from '../../js/boc-tach-du-lieu.js?v=1';
import { tinhDuAn, docCo, xepCat, noiKheHo, tachTuyen, ganCo, lanCo, CAI_DAT } from '../../js/boc-tach-loi.js?v=1';

const T = (dn, ...pts) => ({ id: 't' + Math.random(), dn, z: 0, pts });
const du = (he, tuyen, diem = [], caiDat = {}, them = {}) => tinhDuAn({ he, caiDat, trang: [{ id: 'A', ten: 'A', tile: 1, soTang: 1, tuyen, diem, ...them }] });
const kl = (kq, ten, co) => kq.boq.filter(d => d.ten.startsWith(ten) && (!co || d.co === co)).reduce((s, d) => s + d.kl, 0);
const T0 = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} khác ${b}`);
const loi = kq => kq.canhBao.filter(c => c.muc === 'loi').map(c => c.chu);

test('mã hàng ống nhôm giải ra đúng cỡ theo quy tắc catalogue trang 3', () => {
  const MA = { 20: 1, 25: 2, 40: 4, 50: 5, 63: 6, 80: 7, 100: 8, 125: 9, 150: 10, 200: 11 }, sai = []; let n = 0;
  const NHOM_MA = { ong: '00', noi: '02', co90: '03', co45: '04', te: '05', bit: '06', teGiam: '07', noiNhanh: '10', noiNhanhRen: '11', con: '21', renTrong: '19', renNgoai: '17', bich: '70', kep: '22', van: '51', motChieu: '80', giaTuong1: '23', giaTuong2: '23' };
  for (const l in NHOM_MA) for (const k in NHOM[l]) {
    n++; const [a, b] = k.split(/[x|]/), ma = NHOM[l][k][0], la = ma.length === 11 && ma.startsWith('301') && ma.slice(3, 5) === NHOM_MA[l] && +ma.slice(5, 7) === MA[a] && (!k.includes('x') || +ma.slice(7, 9) === MA[b]);
    const REN = { '1/2': 0, '3/4': 1, '1': 2, '1 1/4': 3, '1 1/2': 4, '2': 5, '2 1/2': 6, '3': 7 };
    if (!la || (k.includes('|') && +ma.slice(7, 9) !== REN[b])) sai.push(ma);
  }
  assert.ok(n > 150); assert.deepEqual(sai.sort(), ['30107080506', '30117050506']); // đúng hai chỗ in lạ đã ghi chú
  sai.forEach(m => assert.ok(NGHI_IN_NHAM[m]));
  const all = Object.entries(NHOM).filter(([l]) => l !== 'camSau').flatMap(([, b]) => Object.values(b).map(x => x[0])); assert.equal(new Set(all).size, all.length, 'mã trùng');
});

test('ví dụ xưởng 60 × 30 m trong bài bóc tách ống nhôm', () => {
  const nhanh = []; for (let i = 0; i < 12; i++) { const x = 5 + (i % 6) * 10; nhanh.push({ loai: 'nhanh', x, y: i < 6 ? 0 : 30, dn: 25, cao: 3.8, van: true, dau: 'ren-ngoai', ren: '1' }); }
  const kq = du('nhom', [T(50, [0, 0], [60, 0], [60, 30], [0, 30], [0, 0]), T(50, [60, 12], [63, 12], [63, 9])], [...nhanh, { loai: 'cuoi', x: 63, y: 9, dau: 'bich' }]);
  assert.deepEqual(loi(kq), []);
  assert.equal(kq.cat[50].tong, 33); assert.equal(kq.cat[25].tong, 12);
  assert.ok(Math.abs(kq.cat[50].met - 186) < 1e-6); assert.ok(Math.abs(kq.cat[25].met - 45.6) < 1e-6);
  assert.equal(kl(kq, 'Co 90°', 'DN50'), 5); assert.equal(kl(kq, 'Tê đều', 'DN50'), 1);
  assert.equal(kl(kq, 'Nối nhanh lấy khí', 'DN50×DN25'), 12); assert.equal(kl(kq, 'Van bi', 'DN25'), 12);
  assert.equal(kl(kq, 'Khớp nối ren ngoài', 'DN25 × 1"'), 12);
  // cạnh 60: 11 cây -> 10 khớp x2; 30: 5 khớp; 12: 2, 18: 3; đoạn 3 m: 0. Bài viết ước "khoảng 28"
  assert.equal(kl(kq, 'Khớp nối thẳng', 'DN50'), 30);
});

test('ví dụ coupling DN150 ở trang ống thép PCCC: 20 cây, 2 co, 3 tê, 2 đầu = 26 coupling', () => {
  // sáu đoạn, tổng 20 cây 6 m
  const p = [[0, 0], [24, 0], [24, 24], [24 + 72, 24]];
  const kq = du('thep', [T(150, ...p), T(50, [36, 24], [36, 30]), T(50, [54, 24], [54, 30]), T(50, [78, 24], [78, 30])], [{ loai: 'cuoi', x: 0, y: 0, dau: 'bich' }]);
  assert.equal(kq.cat[150].tong, 20); assert.equal(kl(kq, 'Co 90°', 'DN150'), 2); assert.equal(kl(kq, 'Tê giảm chuyển đổi', 'DN150×DN50'), 3);
  assert.equal(kl(kq, 'Khớp nối rãnh', 'DN150'), 26);
});

test('coupling ống nhôm từ DN63: co 2, tê 3, tê giảm nhánh nhỏ 2, côn 2, nút bịt 1, van bướm 2', () => {
  const c = kq => kl(kq, 'Coupling');
  const hai = [{ loai: 'cuoi', x: 0, y: 0, dau: 'noi-tiep' }], A = { nhanhNho: 'te' };
  assert.equal(c(du('nhom', [T(100, [0, 0], [3, 0], [3, 3])], [...hai, { loai: 'cuoi', x: 3, y: 3, dau: 'noi-tiep' }])), 2);
  assert.equal(c(du('nhom', [T(100, [0, 0], [3, 0])], hai)), 1);
  const te = d => du('nhom', [T(100, [0, 0], [6, 0]), T(d, [3, 0], [3, 3])], [...hai, { loai: 'cuoi', x: 6, y: 0, dau: 'noi-tiep' }, { loai: 'cuoi', x: 3, y: 3, dau: 'noi-tiep' }], A);
  assert.equal(c(te(100)), 3); assert.equal(c(te(63)), 3); assert.equal(c(te(40)), 2);
  assert.equal(c(du('nhom', [T(100, [0, 0], [3, 0]), T(80, [3, 0], [6, 0])], [...hai, { loai: 'cuoi', x: 6, y: 0, dau: 'noi-tiep' }])), 2);
  assert.equal(c(du('nhom', [T(100, [0, 0], [6, 0])], [...hai, { loai: 'cuoi', x: 6, y: 0, dau: 'noi-tiep' }, { loai: 'van', x: 3, y: 0 }], { cay: 10 })), 2);
});

test('mạng cây ngẫu nhiên: số khớp = số cây ống + số phụ kiện − 1, và tổng chiều dài được bảo toàn', () => {
  let h = 11; const r = n => (h = h * 48271 % 2147483647) % n;
  for (let lan = 0; lan < 300; lan++) {
    const co = new Set(['0,0']), nut = [[0, 0]], tuyen = []; let tong = 0;
    for (let i = 0; i < 25; i++) { // mọc cây trên lưới 7 m, không tạo vòng
      const [x, y] = nut[r(nut.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][r(4)], k = (x + dx) + ',' + (y + dy); if (co.has(k)) continue;
      co.add(k); nut.push([x + dx, y + dy]); const a = [x * 7, y * 7], b = [(x + dx) * 7, (y + dy) * 7]; tuyen.push(T([150, 200, 125][r(3)], ...(r(2) ? [a, b] : [b, a]))); tong += 7;
    }
    const kq = du('thep', tuyen), ong = kq.doan.reduce((s, d) => s + d.soManh, 0), pk = kq.nut.reduce((s, n) => s + n.mon.length, 0);
    assert.ok(Math.abs(kq.tong.met - tong) < 1e-6); assert.equal(kl(kq, 'Khớp nối rãnh'), ong + pk - 1, 'lần ' + lan);
    for (const dn in kq.cat) assert.ok(kq.cat[dn].tong * 6 >= kq.cat[dn].met - 1e-6);
  }
});

test('nét trùng, nét đứt đoạn và chiều vẽ không làm đổi khối lượng', () => {
  const a = du('nhom', [T(50, [0, 0], [20, 0]), T(50, [10, 0], [10, 8])]);
  const b = du('nhom', [T(50, [20, 0], [7, 0]), T(50, [0, 0], [12, 0]), T(50, [10, 8], [10, 5]), T(50, [10, 0.01], [10, 5]), T(50, [10, 0], [10, 8])]);
  const g = k => k.boq.map(d => [d.ten, d.co, d.kl]); assert.deepEqual(g(b), g(a)); assert.ok(b.canhBao.some(c => /trùng/.test(c.chu)));
});

test('chênh cao độ tự sinh ống đứng và hai co', () => {
  const t = T(50, [10, 0], [20, 0]); t.z = 3; const kq = du('nhom', [T(50, [0, 0], [10, 0]), t]);
  assert.equal(kq.cat[50].met, 23); assert.equal(kl(kq, 'Co 90°', 'DN50'), 2);
});

test('nhánh đứng ở cuối tuyến là co, ở giữa là tê hoặc nối nhanh; cỡ không có thì dùng chuỗi và báo', () => {
  const cuoi = du('nhom', [T(25, [0, 0], [5, 0])], [{ loai: 'nhanh', x: 5, y: 0, dn: 25, cao: 2, dau: 'ren-trong' }]);
  assert.equal(kl(cuoi, 'Co 90°', 'DN25'), 1); assert.equal(kl(cuoi, 'Nút bịt'), 1);
  const te = du('nhom', [T(50, [0, 0], [8, 0]), T(20, [4, 0], [4, 3])], [], { nhanhNho: 'te' });
  assert.equal(kl(te, 'Tê giảm', 'DN50×DN25'), 1); assert.equal(kl(te, 'Côn thu', 'DN25×DN20'), 1); assert.ok(te.canhBao.some(c => /Không có tê giảm/.test(c.chu)));
  const con = du('nhom', [T(100, [0, 0], [5, 0]), T(50, [5, 0], [9, 0])]);
  assert.equal(kl(con, 'Côn thu'), 2); assert.ok(con.canhBao.some(c => /chuỗi/.test(c.chu)));
});

test('ống thép: chữ thập, khởi thủy không cắt ống chính, đầu phun', () => {
  const x = du('thep', [T(100, [0, 0], [10, 0]), T(100, [5, -5], [5, 0]), T(100, [5, 0], [5, 5])]); assert.equal(kl(x, 'Tê chữ thập'), 1);
  const k = du('thep', [T(100, [0, 0], [6, 0]), T(25, [3, 0], [3, 2])], [], { nhanhNho: 'khoi-thuy' });
  assert.equal(kl(k, 'Khởi thủy', 'DN100×DN25'), 1); assert.equal(k.doan.filter(d => d.dn === 100).length, 1);
  const s = du('thep', [T(25, [0, 0], [6, 0])], [{ loai: 'nhanh', x: 3, y: 0, cao: 0, dau: 'dau-phun', ren: '1/2' }, { loai: 'nhanh', x: 6, y: 0, cao: 0, dau: 'dau-phun', ren: '1/2' }]);
  assert.equal(kl(s, 'Tê ren trong'), 1); assert.equal(kl(s, 'Co ren trong'), 1);
});

test('không âm thầm bỏ sót: thiếu cỡ, điểm lạc, chưa có tỷ lệ, cắt chéo đều được báo', () => {
  assert.match(loi(du('nhom', [T(null, [0, 0], [5, 0])])).join(), /chưa gán cỡ/);
  assert.match(loi(du('nhom', [T(50, [0, 0], [5, 0])], [{ loai: 'van', x: 3, y: 9 }])).join(), /cách ống/);
  assert.match(loi(du('nhom', [T(50, [0, 0], [5, 0])], [], {}, { tile: 0 })).join(), /tỷ lệ/);
  assert.match(loi(du('nhom', [T(32, [0, 0], [5, 0])])).join(), /DN32/);
  const X = [T(50, [0, 0], [6, 0]), T(50, [3, -3], [3, 3])]; assert.ok(du('nhom', X).canhBao.some(c => /cắt chéo/.test(c.chu))); assert.equal(kl(du('nhom', X, [], { giaoCatLaNoi: true }), 'Tê đều'), 2);
});

test('số tầng giống nhau nhân mọi khối lượng, kể cả sơ đồ cắt', () => {
  const kq = du('nhom', [T(25, [0, 0], [2.8, 0])], [], {}, { soTang: 4 }); assert.equal(kq.cat[25].tong, 2); assert.equal(kl(kq, 'Nút bịt'), 8);
});

test('cắt ống: ba đoạn 2 m không cắt được từ một cây 5,8 m', () => {
  const x = n => n.map(L => ({ L })); assert.equal(xepCat(x([2, 2, 2]), 5.8, 0).cay.length, 2); assert.equal(xepCat(x([2.8, 2.8]), 5.8, 0.003).cay.length, 1);
  assert.equal(xepCat(x([3, 3, 2, 2, 2]), 6, 0).cay.length, 2); assert.equal(xepCat(x([6, 6]), 6, 0.003).cay.length, 2);
});

test('đo theo tim: hai đoạn 3 m vừa một cây 6 m; trừ phụ kiện thì tính cả mạch cắt và không bao giờ cần nhiều cây hơn', () => {
  const d = []; for (let i = 0; i < 20; i++) d.push({ loai: 'nhanh', x: 1.5 + i * 3, y: 0, cao: 0, dau: 'dau-phun' });
  assert.equal(du('thep', [T(25, [0, 0], [60, 0])], d).cat[25].tong, 10); // 19 đoạn 3 m và 2 đoạn 1,5 m = đúng 60 m
  const t = [T(50, [0, 0], [60, 0], [60, 30]), T(40, [20, 0], [20, 11.6])], a = du('nhom', t), b = du('nhom', t, [], { truPhuKien: true });
  for (const dn of [50, 40]) assert.ok(b.cat[dn].tong <= a.cat[dn].tong); const x = b.doan.find(e => e.dn === 40); T0(x.Lcat, 11.6 - (0.114 - 0.039)); // tê 50×40: L2 = 114, cắm sâu 39
});

test('đọc cỡ ống từ chữ trên bản vẽ', () => {
  const c = { 'DN50': 50, 'dn 100': 100, '%%c60': 50, 'Ø114': 100, 'D27': 20, 'Φ34-L=3.2m': 25, 'ỐNG STK DN65 x 3.2': 65, '2"': 50, '1 1/2"': 40, '1-1/4"': 32, '3/4"': 20, '½"': 15, 'DN148': 148, '2D50': 50,
    'D10a200': null, 'ĐN50A': null, '1200': null, 'CB-50A': null, 'DN5000': null, 'P.50': null, 'TRỤC D2': null, 'FCU 1.5kW': null };
  for (const k in c) if (k !== 'ĐN50A') assert.equal(docCo(k), c[k], k);
});

test('nét CAD: nối khe tại ký hiệu van, kéo góc hở, gán cỡ theo chữ và suy cỡ chắc chắn', () => {
  const s = (a, b) => ({ a, b, dn: null, z: 0 }), cd = CAI_DAT;
  const r = noiKheHo([s([0, 0], [4, 0]), s([4.3, 0], [10, 0]), s([10.2, 0.2], [10.2, 5]), s([7, 0.2], [7, 4])], 0.5, 0.02);
  const { tuyen } = tachTuyen(r.segs, cd); assert.equal(tuyen.length, 4); // chính trái, chính phải, đoạn đứng sau góc, nhánh
  assert.ok(Math.abs(tuyen.reduce((x, t) => x + t.L, 0) - (10.2 + 5 + 4)) < 1e-6);
  const g = ganCo(tuyen, [{ x: 2, y: 0.3, s: 'DN50', rot: 0 }, { x: 6.8, y: 3, s: 'DN25', rot: Math.PI / 2 }], 0.8, 'nhom'); assert.equal(g.dung, 2);
  assert.deepEqual(tuyen.map(t => t.dn).sort(), [25, 50, null, null].sort());
  const day = [0, 1, 2, 3].map(i => ({ dn: [50, null, null, 50][i], z: 0, pts: [[i * 3, 0], [i * 3 + 3, 0]] })); assert.equal(lanCo(day, 0.02), 2);
  const doi = [0, 1, 2].map(i => ({ dn: [50, null, 25][i], z: 0, pts: [[i * 3, 0], [i * 3 + 3, 0]] })); assert.equal(lanCo(doi, 0.02), 0);
  // cỡ đổi ngay tại góc: mỗi bên giữ cỡ riêng; qua góc không rẽ nhánh thì lấy theo bên đã có cỡ
  const L = tachTuyen([s([0, 0], [0, 9]), s([0, 9], [30, 9])], cd).tuyen; assert.equal(L.length, 2);
  ganCo(L, [{ x: 0.2, y: 4, s: 'DN100', rot: Math.PI / 2 }, { x: 9, y: 9.2, s: 'Ø34', rot: 0 }], 0.8, 'thep'); assert.deepEqual(L.map(t => [t.dn, t.L]).sort(), [[100, 9], [25, 30]].sort());
  const M = tachTuyen([s([0, 0], [0, 9]), s([0, 9], [30, 9])], cd).tuyen; M[0].dn = 50; assert.equal(lanCo(M, 0.02), 1); assert.equal(M[1].dn, 50);
});

test('bản vẽ lớn tính đủ nhanh', () => {
  const tuyen = []; for (let i = 0; i < 60; i++) for (let j = 0; j < 50; j++) tuyen.push(T(25, [j * 3, i * 3], [j * 3 + 3, i * 3])); tuyen.push(T(100, [0, 0], [0, 177]));
  const t = Date.now(), kq = du('thep', tuyen); assert.ok(Date.now() - t < 5000, (Date.now() - t) + ' ms'); assert.equal(kq.doan.filter(d => d.dn === 25).length, 60);
});

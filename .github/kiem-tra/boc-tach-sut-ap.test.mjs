import test from 'node:test';
import assert from 'node:assert/strict';
import { TRONG } from '../../js/boc-tach-du-lieu.js?v=1';
import { tinhDuAn } from '../../js/boc-tach-loi.js?v=1';
import { giaiMang, tinhSutAp, soSanh } from '../../js/boc-tach-sut-ap.js?v=1';
const T = (dn, ...pts) => ({ id: 't' + Math.random(), dn, z: 0, pts }), du = (tuyen, diem = []) => tinhDuAn({ he: 'nhom', caiDat: {}, trang: [{ id: 'A', ten: 'A', tile: 1, soTang: 1, tuyen, diem }] });
const gan = (a, b, s = 1e-6) => assert.ok(Math.abs(a - b) <= s * Math.max(1, Math.abs(b)), `${a} khác ${b}`);
const ra = (x, y, q) => ({ loai: 'nhanh', x, y, dn: 25, cao: 0, dau: 'ren-trong', q }), N = (x, y) => ({ loai: 'nguon', x, y });

test('công thức: ví dụ đã công bố 20 l/s, ống 32 mm, 100 m, 8 bar tuyệt đối mất khoảng 0,043 bar', () => {
  const g = giaiMang(2, [{ u: 0, v: 1, k: 900 * 100 / 32 ** 5 }], new Set([0]), [0, 20], 64); gan(8 - Math.sqrt(g.pi[1]), 0.0429, 2e-3); gan(g.Q[0], 20);
});
test('một ống thẳng: khớp tính tay, có cộng nguồn và điểm dùng đúng chỗ', () => {
  const r = tinhSutAp(du([T(40, [0, 0], [100, 0])], [N(0, 0), ra(100, 0, 1200)]).mang, { ap: 7 })[0], p0 = 8.013;
  gan(r.sut, p0 - Math.sqrt(p0 * p0 - 900 * 20 ** 1.85 * 100 / TRONG[40] ** 5)); assert.equal(r.xa.x, 100); gan(r.tongQ, 1200); gan(r.theoCo[0].tocMax, 0.02 * 1.013 / 8.013 / (Math.PI / 4 * 0.0365 ** 2), 1e-3);
});
test('mạch vòng đối xứng chia đôi lưu lượng, ít sụt áp hơn tuyến cụt', () => {
  const vong = [T(50, [0, 0], [60, 0], [60, 30], [0, 30], [0, 0])], cut = [T(50, [0, 0], [60, 0], [60, 30])], d = [N(0, 0), ra(60, 30, 3000)];
  const v = tinhSutAp(du(vong, d).mang)[0], c = tinhSutAp(du(cut, d).mang)[0]; assert.ok(v.sut < c.sut / 3 && v.sut > c.sut / 4.5, `${v.sut} ${c.sut}`);
  gan(v.theoCo[0].tocMax * 2, c.theoCo[0].tocMax, 0.02);
});
test('mạng ngẫu nhiên nhiều vòng: cân bằng tại nút và đúng công thức trên từng ống', () => {
  let h = 5; const r = () => (h = h * 16807 % 2147483647) / 2147483647;
  for (let l = 0; l < 60; l++) {
    const n = 3 + Math.floor(r() * 60), E = []; for (let i = 1; i < n; i++) E.push({ u: i, v: Math.floor(r() * i), k: 10 ** (-6 + 4 * r()) }); for (let i = 0; i < n * r(); i++) { const u = Math.floor(r() * n), v = Math.floor(r() * n); if (u !== v) E.push({ u, v, k: 10 ** (-6 + 4 * r()) }); }
    const s = new Set([0]); if (r() < 0.3) s.add(n - 1); const dem = Array.from({ length: n }, (_, i) => s.has(i) || r() < 0.4 ? 0 : r() * 5), g = giaiMang(n, E, s, dem, 64), tong = dem.reduce((a, b) => a + b, 0) || 1, du = dem.map(q => -q);
    E.forEach((e, i) => { du[e.u] -= g.Q[i]; du[e.v] += g.Q[i]; const dp = g.pi[e.u] - g.pi[e.v], q = g.Q[i]; assert.ok(Math.abs(dp - e.k * Math.sign(q) * Math.abs(q) ** 1.85) < 1e-6 * tong, `lần ${l} ống ${i}: ${dp}`); });
    du.forEach((x, i) => { if (!s.has(i)) assert.ok(Math.abs(x) < 1e-6 * tong, `lần ${l} nút ${i} lệch ${x}`); });
  }
});
test('điểm không nối nguồn và điểm chưa có lưu lượng được báo, không tính im lặng', () => {
  const r = tinhSutAp(du([T(50, [0, 0], [30, 0]), T(50, [0, 20], [30, 20])], [N(0, 0), ra(30, 0, 0), ra(30, 20, 500)]).mang)[0]; assert.equal(r.roi, 1); assert.equal(r.thieuQ, 1);
  assert.deepEqual(tinhSutAp(du([T(50, [0, 0], [30, 0])], [ra(30, 0, 500)]).mang), []);
});
test('quá tải thì báo không đủ áp, và gợi ý tăng cỡ làm giảm sụt áp', () => {
  const m = du([T(20, [0, 0], [500, 0])], [N(0, 0), ra(500, 0, 5000)]).mang, r = tinhSutAp(m)[0]; assert.equal(r.duAp, false);
  const r2 = tinhSutAp(du([T(40, [0, 0], [200, 0])], [N(0, 0), ra(200, 0, 2500)]).mang)[0]; assert.ok(r2.sut > 0.1 && r2.thu[0].len === 50 && r2.thu[0].sut < r2.sut);
});
test('đặt nguồn khí giữa thân ống không làm đổi khối lượng', () => { const t = [T(63, [0, 0], [60, 0], [60, 30], [0, 30], [0, 0])]; assert.deepEqual(soSanh(du(t), du(t, [N(20, 0)])).khac, []); });
test('so sánh hai bản: dòng tăng, giảm, thêm mới, bỏ hẳn', () => {
  const a = du([T(50, [0, 0], [58, 0])]), b = du([T(50, [0, 0], [58, 0], [58, 11.6]), T(25, [0, 5], [11.6, 5])]), r = soSanh(a, b), tim = (t, c) => r.khac.find(d => d.ten.startsWith(t) && d.co === c);
  const o = tim('Ống', 'DN50'); assert.equal(o.cu, 10); assert.equal(o.moi, 12); gan(o.met, 11.6); assert.equal(tim('Co 90°', 'DN50').chenh, 1); assert.equal(tim('Ống', 'DN25').cu, 0); assert.equal(soSanh(b, a).khac.find(d => d.ten.startsWith('Co')).moi, 0); assert.equal(soSanh(b, b).khac.length, 0);
});

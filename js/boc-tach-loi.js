/* Phần tính của công cụ bóc tách đường ống: không dùng giao diện, chạy được trong trình duyệt và Node.
   Các bước: nét vẽ -> mạng nút và cạnh (3 chiều) -> phụ kiện từng nút -> đoạn thẳng, khớp nối, cắt ống -> BOQ.
   Quy tắc đếm: kien-thuc-boc-tach-ong-nhom-khi-nen.html và kien-thuc-boc-tach-khoi-luong-ong-pccc.html */
import { NHOM, HE, tra, TUONG_DUONG, KHOI_THUY, CUM_THEP, NGHI_IN_NHAM, OD_SANG_DN, INCH_SANG_DN } from './boc-tach-du-lieu.js?v=1';

export const CAI_DAT = {
  saiSo: 0.02,          // m: hai đầu ống cách nhau trong mức này coi là một điểm
  batDiem: 0.5,         // m: điểm dùng, van cách ống trong mức này thì gắn vào ống
  gocThang: 8,          // độ: lệch ít hơn coi là đi thẳng
  giaoCatLaNoi: false,  // hai ống cắt chéo giữa thân có nối nhau không
  nhanhNho: 'noi-nhanh', // ống nhôm: 'noi-nhanh' | 'te'; ống thép: 'khoi-thuy' | 'te'
  truPhuKien: false,    // tính số cây theo chiều dài đã trừ phụ kiện (chỉ ống nhôm có số liệu)
  machCat: 0.003,       // m mất đi mỗi lần cắt. Chỉ tính khi truPhuKien; đo theo tim thì phần phụ kiện chiếm chỗ đã bù
  duPhongOng: 0, duPhongPhuKien: 0, // %
  cay: null,            // m, để trống = theo hệ ống
  mau: 'xanh'
};
const DO = 180 / Math.PI, EPS = 1e-6;
const tron = (x, n = 3) => Math.round((x + Number.EPSILON) * 10 ** n) / 10 ** n;
export const soVN = (x, n = 2) => tron(x, n).toLocaleString('vi-VN', { maximumFractionDigits: n });

/* ---------- đọc cỡ ống từ chữ ---------- */
export function docCo(chu) {
  if (!chu) return null;
  const s = String(chu).replace(/%%c/gi, 'Ø').replace(/[”″“]|''/g, '"').replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4');
  let m = s.match(/(?:^|[^A-Za-z])DN\s*[-.:=]?\s*(\d{2,3})(?![\d.,]\d|\d)/i);
  if (m) return hopLe(+m[1]);
  m = s.match(/(?:^|[^A-Za-zÀ-ỹ])(?:D|Ø|Φ|φ|ø|⌀|phi)\s*[-.:=]?\s*(\d{2,3})(?![\d.,]\d|\d)/i);
  if (m) return hopLe(+m[1]) || OD_SANG_DN[+m[1]] || null;
  m = s.match(/(?:^|[^\d/.,])(\d{1,2}(?:\s*[- ]\s*[13]\/[24])?|[13]\/[24])\s*(?:"|inch\b)/i);
  if (m) return INCH_SANG_DN[m[1].replace(/\s*[- ]\s*(?=[13]\/)/, ' ').trim()] || null;
  return null;
}
const DN_CHUAN = new Set([15, 20, 25, 32, 40, 50, 63, 65, 80, 100, 125, 148, 150, 200, 250, 300]);
const hopLe = n => DN_CHUAN.has(n) ? n : null;
export function coTheoHe(he, dn) {
  const H = HE[he]; if (dn == null) return null;
  return H.dn.includes(dn) ? dn : (H.doiTen[dn] || dn);
}

/* ---------- lưới tra nhanh ---------- */
class Luoi {
  constructor(o) { this.o = o; this.m = new Map(); }
  k(i, j) { return i * 73856093 ^ j * 19349663; }
  them(x, y, v) { const k = this.k(Math.floor(x / this.o), Math.floor(y / this.o)); const a = this.m.get(k); if (a) a.push(v); else this.m.set(k, [v]); }
  quanh(x, y, r, f) {
    const o = this.o, i0 = Math.floor((x - r) / o), i1 = Math.floor((x + r) / o), j0 = Math.floor((y - r) / o), j1 = Math.floor((y + r) / o);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = this.m.get(this.k(i, j)); if (a) for (const v of a) f(v); }
  }
  themDoan(a, b, v) { for (const [x, y] of diDoc(a, b, this.o / 2)) this.them(x, y, v); }
}
function* diDoc(a, b, buoc) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / buoc));
  for (let i = 0; i <= n; i++) yield [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
}
export function chieu(p, a, b) { // hình chiếu của p lên đoạn ab
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  const q = [a[0] + t * dx, a[1] + t * dy];
  return { q, t, d: Math.hypot(p[0] - q[0], p[1] - q[1]) };
}
function giao(a, b, c, d) { // giao điểm hai đường thẳng, tham số t trên ab, u trên cd
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], D = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(D) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / D, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / D;
  return { t, u, q: [a[0] + t * r[0], a[1] + t * r[1]] };
}
const goc = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + (u[2] || 0) * (v[2] || 0)))) * DO;

/* ---------- dựng mạng từ các đoạn {a,b,dn,z,r} (đơn vị m) ----------
   diem: [{q,seg}] các điểm chèn thêm trên ống. Trả về cụm điểm, cạnh, và các cảnh báo hình học. */
export function dungMang(doanVao, cd, diem = []) {
  const tol = cd.saiSo, segs = doanVao.filter(s => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > tol);
  const o = Math.max(0.5, tol * 2), luoiD = new Luoi(o), cum = [];
  const layCum = p => { // gom điểm về cụm gần nhất trong sai số
    let best = -1, bd = tol;
    luoiD.quanh(p[0], p[1], tol, i => { const d = Math.hypot(cum[i].x - p[0], cum[i].y - p[1]); if (d <= bd) { bd = d; best = i; } });
    if (best < 0) { best = cum.length; cum.push({ x: p[0], y: p[1] }); luoiD.them(p[0], p[1], best); }
    return best;
  };
  segs.forEach(s => { s.ca = layCum(s.a); s.cb = layCum(s.b); });
  const cumDiem = diem.map(d => layCum(d.q));
  // cắt chéo giữa thân ống
  const luoiS = new Luoi(Math.max(1, o)), xet = new Set(), giaoCat = [];
  segs.forEach((s, i) => luoiS.themDoan(s.a, s.b, i));
  segs.forEach((s, i) => {
    const gan = new Set(); for (const [x, y] of diDoc(s.a, s.b, luoiS.o / 2)) luoiS.quanh(x, y, 1e-9, j => { if (j > i) gan.add(j); });
    for (const j of gan) {
      const t = segs[j], k = i + '_' + j; if (xet.has(k)) continue; xet.add(k);
      if (Math.abs((s.z || 0) - (t.z || 0)) > 0.01) continue;
      const g = giao(s.a, s.b, t.a, t.b); if (!g) continue;
      const ls = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), lt = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]);
      if (g.t * ls > tol && (1 - g.t) * ls > tol && g.u * lt > tol && (1 - g.u) * lt > tol) giaoCat.push(g.q);
    }
  });
  if (cd.giaoCatLaNoi) giaoCat.forEach(layCum);
  // tách đoạn tại mọi cụm nằm trên thân, gộp nét trùng
  const canh = [], khoa = new Map(); let trung = 0; const khacCo = [];
  for (const s of segs) {
    const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), tren = new Map([[s.ca, 0], [s.cb, 1]]);
    for (const [x, y] of diDoc(s.a, s.b, o / 2)) luoiD.quanh(x, y, o / 2 + tol, i => {
      if (tren.has(i)) return; const h = chieu([cum[i].x, cum[i].y], s.a, s.b);
      if (h.d <= tol && h.t * L > tol && (1 - h.t) * L > tol) tren.set(i, h.t);
    });
    const ds = [...tren].sort((p, q) => p[1] - q[1]);
    for (let i = 1; i < ds.length; i++) {
      const u = ds[i - 1][0], v = ds[i][0]; if (u === v) continue;
      const z = tron(s.z || 0, 3), k = Math.min(u, v) + '|' + Math.max(u, v) + '|' + z;
      const dai = Math.hypot(cum[u].x - cum[v].x, cum[u].y - cum[v].y), cu = khoa.get(k);
      if (cu) {
        trung += dai;
        if (cu.dn !== s.dn) { if (cu.dn && s.dn) khacCo.push([(cum[u].x + cum[v].x) / 2, (cum[u].y + cum[v].y) / 2, cu.dn, s.dn]); if ((s.dn || 0) > (cu.dn || 0)) cu.dn = s.dn; }
        continue;
      }
      const e = { u, v, z, dn: s.dn, L: dai, r: s.r }; khoa.set(k, e); canh.push(e);
    }
  }
  return { cum, canh, cumDiem, trung, khacCo, giaoCat };
}

/* ---------- từ nét CAD: nối khe hở, tách tại nút, gán cỡ theo chữ ---------- */
export function noiKheHo(segs, khe, tol) {
  if (!(khe > 0)) return { segs, soNoi: 0 };
  const o = Math.max(1, khe), lp = new Luoi(o), ls = new Luoi(o), dau = [];
  segs.forEach((s, i) => { ls.themDoan(s.a, s.b, i); [[s.a, s.b], [s.b, s.a]].forEach(([p, q]) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; dau.push({ p, h: [(p[0] - q[0]) / l, (p[1] - q[1]) / l], i }); }); });
  dau.forEach((d, i) => lp.them(d.p[0], d.p[1], i));
  dau.forEach((d, i) => { // đầu tự do: không chạm ống khác
    d.ho = true; ls.quanh(d.p[0], d.p[1], tol, j => { if (j !== d.i && chieu(d.p, segs[j].a, segs[j].b).d <= tol) d.ho = false; });
  });
  const them = []; const noi = (a, b, s) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9) them.push({ ...s, a, b }); };
  dau.forEach((d, i) => { // 1: hai đầu đối diện thẳng hàng
    if (!d.ho) return; let best = null;
    lp.quanh(d.p[0], d.p[1], khe, j => {
      const e = dau[j]; if (j === i || !e.ho || e.i === d.i) return;
      const v = [e.p[0] - d.p[0], e.p[1] - d.p[1]], l = Math.hypot(v[0], v[1]); if (l > khe || l < 1e-9) return;
      const w = [v[0] / l, v[1] / l]; if (goc(d.h, w) > 12 || goc(e.h, [-w[0], -w[1]]) > 12) return;
      if (!best || l < best.l) best = { l, j };
    });
    if (best) { const e = dau[best.j]; d.ho = e.ho = false; noi(d.p, e.p, segs[d.i]); }
  });
  dau.forEach((d, i) => { // 2: kéo dài tới góc (co) hoặc tới thân ống khác (tê)
    if (!d.ho) return; const xa = [d.p[0] + d.h[0] * khe, d.p[1] + d.h[1] * khe]; let best = null;
    lp.quanh(d.p[0], d.p[1], khe * 1.5, j => {
      const e = dau[j]; if (j === i || !e.ho || e.i === d.i) return;
      const g = giao(d.p, xa, e.p, [e.p[0] + e.h[0] * khe, e.p[1] + e.h[1] * khe]);
      if (g && g.t >= -EPS && g.t <= 1 && g.u >= -EPS && g.u <= 1 && (!best || g.t + g.u < best.k)) best = { k: g.t + g.u, j, q: g.q };
    });
    if (best) { const e = dau[best.j]; d.ho = e.ho = false; noi(d.p, best.q, segs[d.i]); noi(e.p, best.q, segs[e.i]); return; }
    ls.quanh(d.p[0], d.p[1], khe, j => {
      if (j === d.i) return; const g = giao(d.p, xa, segs[j].a, segs[j].b);
      if (g && g.t > 0 && g.t <= 1 && g.u >= 0 && g.u <= 1 && (!best || g.t < best.k)) best = { k: g.t, q: g.q };
    });
    if (best) { d.ho = false; noi(d.p, best.q, segs[d.i]); }
  });
  return { segs: segs.concat(them), soNoi: them.length };
}
/* Gộp thành các tuyến thẳng giữa hai nút. Tách cả ở góc co, vì cỡ ống có thể đổi ngay tại góc */
export function tachTuyen(segs, cd) {
  const m = dungMang(segs, cd), ke = m.cum.map(() => []);
  m.canh.forEach((e, i) => { ke[e.u].push(i); ke[e.v].push(i); });
  const xong = new Set(), ra = [];
  const di = (i, n) => { // đi từ nút n qua cạnh i tới nút rẽ
    const pts = [[m.cum[n].x, m.cum[n].y]], e0 = m.canh[i]; let c = i, L = 0;
    for (;;) {
      xong.add(c); const e = m.canh[c]; n = e.u === n ? e.v : e.u; L += e.L; pts.push([m.cum[n].x, m.cum[n].y]);
      const k = ke[n]; if (k.length !== 2) break;
      const t = k[0] === c ? k[1] : k[0]; if (xong.has(t) || m.canh[t].dn !== e.dn || m.canh[t].z !== e.z) break;
      const q = pts[pts.length - 2], y = m.canh[t].u === n ? m.canh[t].v : m.canh[t].u, h1 = [m.cum[n].x - q[0], m.cum[n].y - q[1]], h2 = [m.cum[y].x - m.cum[n].x, m.cum[y].y - m.cum[n].y], l1 = Math.hypot(...h1), l2 = Math.hypot(...h2);
      if (goc([h1[0] / l1, h1[1] / l1], [h2[0] / l2, h2[1] / l2]) > cd.gocThang) break; c = t;
    }
    ra.push({ dn: e0.dn, z: e0.z, pts: rutGon(pts), L });
  };
  m.cum.forEach((_, n) => { if (ke[n].length !== 2) ke[n].forEach(i => { if (!xong.has(i)) di(i, n); }); });
  m.canh.forEach((e, i) => { if (!xong.has(i)) di(i, e.u); });
  return { tuyen: ra, trung: m.trung, giaoCat: m.giaoCat };
}
function rutGon(p) { // bỏ điểm giữa nằm thẳng hàng
  const r = [p[0]]; for (let i = 1; i < p.length - 1; i++) if (chieu(p[i], r[r.length - 1], p[i + 1]).d > 1e-4) r.push(p[i]); r.push(p[p.length - 1]); return r;
}
/* chu: [{x,y,s,rot(rad),h}] tâm chữ, đơn vị m. Chữ gán cho tuyến gần nhất, ưu tiên tuyến song song với chữ */
export function ganCo(tuyen, chu, xaNhat, he) {
  const nhan = tuyen.map(() => []); let dung = 0;
  for (const c of chu) {
    const dn = coTheoHe(he, docCo(c.s)); if (!dn) continue;
    let best = null, h = [Math.cos(c.rot || 0), Math.sin(c.rot || 0)];
    tuyen.forEach((t, i) => {
      for (let k = 1; k < t.pts.length; k++) {
        const a = t.pts[k - 1], b = t.pts[k], g = chieu([c.x, c.y], a, b); if (g.d > xaNhat) continue;
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cos = Math.abs((b[0] - a[0]) * h[0] + (b[1] - a[1]) * h[1]) / l;
        const diem = g.d + (cos > 0.94 ? 0 : xaNhat * 0.5); if (!best || diem < best.diem) best = { diem, i };
      }
    });
    if (best) { nhan[best.i].push([best.diem, dn]); dung++; }
  }
  let mauThuan = 0;
  tuyen.forEach((t, i) => { const n = nhan[i].sort((a, b) => a[0] - b[0]); if (!n.length) return; if (new Set(n.map(x => x[1])).size > 1) { mauThuan++; t.nghi = true; } t.dn = n[0][1]; t.goc = 'chu'; });
  return { dung, mauThuan };
}
/* Chỉ suy ra cỡ khi chắc chắn: tuyến nằm giữa hai tuyến cùng cỡ (đi thẳng qua tê, hoặc qua co),
   hoặc nối với một tuyến đã có cỡ qua co mà không có nhánh rẽ nào ở giữa */
export function lanCo(tuyen, tol) {
  const l = new Luoi(1), dau = []; let so = 0;
  tuyen.forEach((t, i) => [[0, 1], [t.pts.length - 1, t.pts.length - 2]].forEach(([k, m]) => { const p = t.pts[k], q = t.pts[m], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; l.them(p[0], p[1], dau.length); dau.push({ i, p, h: [(q[0] - p[0]) / L, (q[1] - p[1]) / L] }); }));
  const ke = dau.map((d, k) => { // đầu ống đi tiếp từ đầu này, kin = nút không rẽ nhánh
    const o = []; l.quanh(d.p[0], d.p[1], tol, j => { if (j !== k && Math.hypot(dau[j].p[0] - d.p[0], dau[j].p[1] - d.p[1]) <= tol) o.push(j); });
    if (o.length === 1) return { j: o[0], kin: true }; const j = o.find(j => goc(dau[j].h, [-d.h[0], -d.h[1]]) < 8); return j == null ? null : { j, kin: false };
  });
  const tim = k => { const qua = new Set([k >> 1]); let kin = true; for (;;) { const n = ke[k]; if (!n) return null; kin = kin && n.kin; const i = n.j >> 1; if (tuyen[i].dn) return { dn: tuyen[i].dn, kin }; if (qua.has(i)) return null; qua.add(i); k = n.j ^ 1; } };
  const them = []; tuyen.forEach((t, i) => { if (t.dn) return; const a = tim(2 * i), b = tim(2 * i + 1); if (a && b ? a.dn === b.dn : (a || b)?.kin) them.push([t, (a || b).dn]); });
  them.forEach(([t, dn]) => { t.dn = dn; t.goc = 'suy'; so++; });
  return so;
}

/* ---------- phụ kiện ---------- */
const maNhom = (loai, k) => { const x = NHOM[loai][k]; return x ? x[0] : ''; };
function duongCon(D, d) { // chuỗi côn thu ngắn nhất có trong catalogue ống nhôm
  const q = [[D]], xem = new Set([D]);
  while (q.length) { const p = q.shift(), c = p[p.length - 1]; if (c === d) return p; for (const k in NHOM.con) { const [a, b] = k.split('x').map(Number); if (a === c && b >= d && !xem.has(b)) { xem.add(b); q.push([...p, b]); } } }
  return null;
}
/* Mỗi món: {loai, nhom, ten, co, ma, dau:[cỡ từng đầu nối]} */
function taoPhuKien(he, cd, bao) {
  const H = HE[he], nh = he === 'nhom', th = H.coupling, B = 'Phụ kiện';
  const mon = (loai, ten, co, ma, dau, them = {}) => ({ loai, nhom: B, ten, co, ma: ma || '', dau, dvt: 'cái', ...them });
  const D2 = (a, b) => `DN${a}×DN${b}`;
  const kieu = dn => nh ? '' : dn >= th ? ' rãnh' : ' ép';
  const f = {
    co(dn, g) { return mon('co' + g, `Co ${String(g).replace('.', ',')}°${kieu(dn)}`, 'DN' + dn, nh ? maNhom('co' + g, dn) : '', [dn, dn]); },
    con(D, d) {
      if (D === d) return [];
      if (nh) { const p = duongCon(D, d); if (!p) { bao('loi', `Catalogue không có côn thu ${D2(D, d)}`); return [mon('con', 'Côn thu (không có trong catalogue)', D2(D, d), '', [D, d])]; }
        if (p.length > 2) bao('xem', `Không có côn thu ${D2(D, d)}, tính bằng chuỗi ${p.map(x => 'DN' + x).join(' → ')}`);
        return p.slice(1).map((x, i) => mon('con', 'Côn thu', D2(p[i], x), maNhom('con', p[i] + 'x' + x), [p[i], x])); }
      if (D >= th && d < th) { if (he === 'thep' && D > 150) bao('xem', `Côn chuyển đổi rãnh sang ép ${D2(D, d)}: rãnh dương chỉ có DN125–DN150, rãnh âm đến DN250. Chọn đúng loại rãnh`); return [mon('con', 'Côn thu chuyển đổi rãnh – ép', D2(D, d), '', [D, d])]; }
      return [mon('con', 'Côn thu' + kieu(D), D2(D, d), '', [D, d])];
    },
    te(D, b) { // trả [tê, ...côn nối tiếp phía nhánh]
      if (D === b) return [mon('te', 'Tê đều' + kieu(D), 'DN' + D, nh ? maNhom('te', D) : '', [D, D, D])];
      if (nh) {
        if (NHOM.teGiam[D + 'x' + b]) return [mon('teGiam', 'Tê giảm', D2(D, b), maNhom('teGiam', D + 'x' + b), [D, D, b])];
        const co = H.dn.filter(x => x > b && x < D && NHOM.teGiam[D + 'x' + x])[0];
        bao('xem', `Không có tê giảm ${D2(D, b)}, tính ${co ? 'tê giảm ' + D2(D, co) : 'tê đều DN' + D} kèm côn thu`);
        return [...(co ? f.te(D, co) : f.te(D, D)), ...f.con(co || D, b)];
      }
      if (D >= th && b < th) return [mon('teGiam', 'Tê giảm chuyển đổi rãnh – ép', D2(D, b), '', [D, D, b])];
      return [mon('teGiam', 'Tê giảm' + kieu(D), D2(D, b), '', [D, D, b])];
    },
    thap(D) { return mon('thap', 'Tê chữ thập bằng' + kieu(D), 'DN' + D, '', [D, D, D, D]); },
    trich(D, b) { // lấy nhánh trên thân ống, không cắt ống chính
      if (nh) return cd.nhanhNho === 'noi-nhanh' && NHOM.noiNhanh[D + 'x' + b] ? mon('noiNhanh', 'Nối nhanh lấy khí ra nhánh', D2(D, b), maNhom('noiNhanh', D + 'x' + b), []) : null;
      const k = he === 'thep' && cd.nhanhNho === 'khoi-thuy' && KHOI_THUY[b];
      return k && D >= k[1] && D <= k[2] ? mon('khoiThuy', 'Khởi thủy', D2(D, b), '', [], { ghiChu: `Lỗ khoét ${k[0]} mm` }) : null;
    },
    van(dn, motChieu) {
      if (motChieu) { if (nh && !NHOM.motChieu[dn]) bao('xem', `Catalogue không có van một chiều DN${dn}, chọn van ren kèm đầu chuyển`); return mon('motChieu', 'Van một chiều', 'DN' + dn, nh ? maNhom('motChieu', dn) : '', [dn, dn], { nhom: 'Van' }); }
      return nh ? mon('van', dn >= 63 ? 'Van bướm thân gang' : 'Van bi nối nhanh', 'DN' + dn, maNhom('van', dn), [dn, dn], { nhom: 'Van' })
        : mon('van', 'Van chặn (kiểu van theo thiết kế)', 'DN' + dn, '', [dn, dn], { nhom: 'Van' });
    },
    dau(kieuDau, dn, ren) { // phụ kiện ở đầu ống
      if (kieuDau === 'noi-tiep') return null;
      if (kieuDau === 'bit') return mon('bit', 'Nút bịt' + kieu(dn), 'DN' + dn, nh ? maNhom('bit', dn) : '', [dn]);
      const bich = () => { if (nh ? dn < 63 : dn < 32) return null; return mon('bich', nh ? 'Mặt bích (kèm bu lông, gioăng)' : 'Mặt bích' + kieu(dn), 'DN' + dn, nh ? maNhom('bich', dn) : '', [dn]); };
      if (kieuDau === 'bich') return bich() || f.dau('ren-ngoai', dn, ren);
      if (nh) {
        if (/^gia-tuong/.test(kieuDau)) { const t = kieuDau === 'gia-tuong-2' ? 'giaTuong2' : 'giaTuong1'; if (NHOM[t][dn]) return mon(t, `Đầu lấy khí gắn tường ${t === 'giaTuong2' ? 'hai' : 'một'} cửa 1/2"`, 'DN' + dn, maNhom(t, dn), [dn]); bao('xem', `Đầu lấy khí gắn tường chỉ có DN20, DN25; chỗ DN${dn} tính đầu ren trong`); kieuDau = 'ren-trong'; }
        const t = kieuDau === 'ren-ngoai' ? 'renNgoai' : 'renTrong', co = Object.keys(NHOM[t]).filter(k => +k.split('|')[0] === dn).map(k => k.split('|')[1]);
        if (!co.length) { bao('xem', `Không có đầu ren DN${dn}, tính mặt bích`); return bich(); }
        let r = ren; if (!co.includes(r)) { r = co[co.length - 1]; if (ren) bao('xem', `Đầu ren DN${dn} không có ren ${ren}", lấy ren ${r}"`); }
        return mon(t, `Khớp nối ${kieuDau === 'ren-ngoai' ? 'ren ngoài' : 'ren trong'}`, `DN${dn} × ${r}"`, maNhom(t, dn + '|' + r), [dn]);
      }
      const ngoai = kieuDau === 'ren-ngoai', max = ngoai ? 100 : 80;
      if (dn > max) { bao('xem', `Đầu nối ren không có DN${dn}, tính mặt bích`); return bich(); }
      return mon(ngoai ? 'renNgoai' : 'renTrong', `Đầu nối ${ngoai ? 'ren ngoài' : 'ren trong'}${kieuDau === 'dau-phun' ? ' cho đầu phun' : ''}`, 'DN' + dn + (ren ? ` × ${ren}"` : ''), '', [dn]);
    },
    ren(D, ren, dauPhun) { // đầu ra ren ngay trên thân ống; cat = có cắt ống
      if (nh) { const r = ['1/2', '3/4'].includes(ren) && NHOM.noiNhanhRen[D + '|' + ren] ? ren : '1/2'; if (!NHOM.noiNhanhRen[D + '|' + r]) { bao('loi', `Không có nối nhanh ren trong cho ống DN${D}`); return null; } if (ren && r !== ren) bao('xem', `Nối nhanh ren trong DN${D} không có ren ${ren}", lấy ren ${r}"`); return { cat: false, m: mon('noiNhanhRen', 'Nối nhanh ren trong', `DN${D} × ${r}"`, maNhom('noiNhanhRen', D + '|' + r), []) }; }
      if (D > 50) bao('xem', `Tê ren trong chỉ có DN15–DN50; chỗ ống DN${D} cần chọn lại phụ kiện`);
      return { cat: true, m: mon('teRen', 'Tê ren trong' + (dauPhun ? ' cho đầu phun' : ''), `DN${D} × ${ren || '1/2'}"`, '', [D, D]) };
    }
  };
  return f;
}
/* Chiều dài phụ kiện chiếm trên ống, tính từ tâm nút tới đầu ống (m). Chỉ ống nhôm có số liệu */
function chiemCho(he, m, dn, nhanh) {
  if (he !== 'nhom' || !m) return 0; const S = NHOM.camSau[dn] || 0; let v = 0;
  if (m.loai === 'co90' || m.loai === 'co45' || m.loai === 'te') v = (NHOM[m.loai][dn] || [0, 0])[1] - S;
  else if (m.loai === 'teGiam') { const t = NHOM.teGiam[m.dau[0] + 'x' + m.dau[2]]; v = t ? t[nhanh ? 2 : 1] - S : 0; }
  else if (m.loai === 'noiNhanh') v = nhanh ? (NHOM.ong[+m.co.match(/\d+/)[0]] || [0, 0, 0])[2] / 2 : 0;
  else if (m.loai === 'con') { const t = NHOM.con[m.dau[0] + 'x' + m.dau[1]]; v = t ? (t[1] - (NHOM.camSau[m.dau[0]] || 0) - (NHOM.camSau[m.dau[1]] || 0)) / 2 : 0; }
  else if (m.loai === 'van') v = NHOM.van[dn] ? NHOM.van[dn][1] / 2 - S : 0;
  else if (m.loai === 'renTrong' || m.loai === 'renNgoai') { const t = NHOM[m.loai][dn + '|' + (m.co.split('× ')[1] || '').replace('"', '')]; v = t ? t[1] - S : 0; }
  else if (m.loai === 'bich') v = NHOM.bich[dn] ? NHOM.bich[dn][1] : 0;
  return Math.max(0, v) / 1000;
}

/* ---------- tính một trang bản vẽ ---------- */
export function tinhTrang(trang, he, cdVao) {
  const cd = { ...CAI_DAT, ...cdVao }, H = HE[he], k = trang.tile, canhBao = [], doan = [], nut = [];
  const bao = (muc, chu, p) => canhBao.push({ muc, chu, trang: trang.id, ...(p ? { x: p[0] / k, y: p[1] / k } : {}) });
  const kq = { doan, nut, canhBao, dinhNghia: { trung: 0 } };
  if (!(k > 0)) { if (trang.tuyen.length) bao('loi', 'Chưa đặt tỷ lệ bản vẽ, trang này chưa được tính'); return kq; }
  const segs = []; let thieuCo = 0, daiThieu = 0; const saiCo = new Set();
  trang.tuyen.forEach(t => {
    const dn = coTheoHe(he, t.dn);
    for (let i = 1; i < t.pts.length; i++) {
      const s = { a: [t.pts[i - 1][0] * k, t.pts[i - 1][1] * k], b: [t.pts[i][0] * k, t.pts[i][1] * k], dn, z: t.z || 0, r: t.id };
      if (!dn) { thieuCo++; daiThieu += Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]); }
      else if (!H.dn.includes(dn)) saiCo.add(dn);
      segs.push(s);
    }
  });
  if (thieuCo) bao('loi', `${thieuCo} đoạn (${soVN(daiThieu)} m) chưa gán cỡ ống, chưa được tính vào khối lượng`);
  saiCo.forEach(d => bao('loi', `Hệ ${H.ten} không có cỡ DN${d}, cần chọn cỡ khác`));
  const co = segs.filter(s => s.dn), diem = [];
  // gắn điểm dùng, van, kiểu đầu ống vào ống gần nhất
  for (const d of trang.diem || []) {
    const p = [d.x * k, d.y * k]; let best = null;
    for (const s of co) { const c = chieu(p, s.a, s.b); if (!best || c.d < best.d - 1e-9) best = { ...c, s }; }
    if (!best || best.d > cd.batDiem) { bao('loi', `Một ${d.loai === 'van' ? 'van' : d.loai === 'cuoi' ? 'kiểu đầu ống' : d.loai === 'nguon' ? 'nguồn khí' : 'điểm lấy ra'} nằm cách ống ${best ? soVN(best.d) + ' m' : 'quá xa'}, chưa được tính`, p); continue; }
    let q = best.q; for (const e of [best.s.a, best.s.b]) if (Math.hypot(q[0] - e[0], q[1] - e[1]) <= Math.max(cd.saiSo, d.loai === 'cuoi' || d.loai === 'nguon' ? cd.batDiem : 0.05)) q = e;
    diem.push({ d, q, z: tron(best.s.z || 0) });
  }
  const m = dungMang(co, cd, diem), key = (c, z) => c + '|' + z, N = new Map();
  const layNut = (c, z) => { const K = key(c, z); let n = N.get(K); if (!n) N.set(K, n = { id: N.size, c, x: m.cum[c].x, y: m.cum[c].y, z, ke: [], diem: [] }); return n; };
  const E = m.canh.map(e => ({ n: [layNut(e.u, e.z), layNut(e.v, e.z)], dn: e.dn, L: e.L, h: [(m.cum[e.v].x - m.cum[e.u].x) / e.L, (m.cum[e.v].y - m.cum[e.u].y) / e.L, 0] }));
  // chênh cao độ tại cùng vị trí: thêm ống đứng
  const theoCum = new Map(); for (const n of N.values()) { const a = theoCum.get(n.c); if (a) a.push(n); else theoCum.set(n.c, [n]); }
  const lon = n => Math.max(...E.filter(e => e.n.includes(n) && !e.dung).map(e => e.dn)); let soDung = 0, daiDung = 0;
  for (const a of theoCum.values()) if (a.length > 1) {
    a.sort((p, q) => q.z - p.z);
    const co2 = a.map(lon); // cỡ lớn nhất ở mỗi cao độ, tính trước khi thêm ống đứng
    for (let i = 1; i < a.length; i++) { const L = a[i - 1].z - a[i].z; E.push({ n: [a[i - 1], a[i]], dn: Math.min(co2[i - 1], co2[i]), L, h: [0, 0, -1], dung: true }); soDung++; daiDung += L; }
  }
  if (soDung) bao('tin', `Tự thêm ${soDung} đoạn ống đứng (${soVN(daiDung)} m) tại chỗ hai tuyến khác cao độ gặp nhau`);
  // nhánh đứng, van, kiểu đầu ống
  diem.forEach((g, i) => {
    const c = m.cumDiem[i], n = N.get(key(c, g.z)) || [...N.values()].find(x => x.c === c); if (!n) { bao('loi', 'Một điểm không gắn được vào ống', g.q); return; }
    const d = g.d;
    if (d.loai === 'nhanh' && +d.cao) {
      const dn = coTheoHe(he, d.dn); if (!H.dn.includes(dn)) { bao('loi', `Nhánh đứng DN${d.dn} không có trong hệ ống, chưa được tính`, g.q); return; }
      const len = d.cao < 0, moi = { id: N.size, c: -1, x: n.x, y: n.y, z: n.z - d.cao, ke: [], diem: [d] }; N.set('d' + i, moi);
      E.push({ n: [n, moi], dn, L: Math.abs(d.cao), h: [0, 0, len ? 1 : -1], dung: true });
    } else n.diem.push(d);
  });
  E.forEach((e, i) => { e.i = i; e.n[0].ke.push({ e, h: e.h }); e.n[1].ke.push({ e, h: e.h.map(x => -x) }); });
  // hình học đáng ngờ
  kq.dinhNghia.trung = m.trung;
  if (m.trung > 0.05) bao('tin', `Đã bỏ ${soVN(m.trung)} m nét vẽ trùng nhau`);
  m.khacCo.slice(0, 20).forEach(x => bao('xem', `Hai nét trùng nhau ghi khác cỡ (DN${x[2]} và DN${x[3]}), lấy cỡ lớn`, x));
  if (!cd.giaoCatLaNoi) m.giaoCat.slice(0, 200).forEach(q => bao('xem', 'Hai ống cắt chéo, đang tính là không nối nhau', q));
  const nuts = [...N.values()], cha = nuts.map((_, i) => i), goc0 = i => { while (cha[i] !== i) i = cha[i] = cha[cha[i]]; return i; };
  nuts.forEach((n, i) => { n.id = i; }); E.forEach(e => { cha[goc0(e.n[0].id)] = goc0(e.n[1].id); });
  const cumMang = new Map(); E.forEach(e => { const g = goc0(e.n[0].id); const c = cumMang.get(g) || { L: 0, p: [e.n[0].x, e.n[0].y] }; c.L += e.L; cumMang.set(g, c); });
  if (cumMang.size > 1) { const s = [...cumMang.values()].sort((a, b) => b.L - a.L); bao('xem', `Mạng ống có ${s.length} cụm rời nhau. Nếu là một hệ thì còn chỗ hở chưa nối`); s.slice(1, 30).forEach(c => bao('xem', `Cụm rời dài ${soVN(c.L)} m`, c.p)); }
  nuts.forEach(n => { // đầu hở nằm sát ống khác
    if (n.ke.length !== 1 || n.c < 0 || n.diem.length) return;
    for (const s of co) { if (Math.abs((s.z || 0) - n.z) > 0.01) continue; const d = chieu([n.x, n.y], s.a, s.b).d; if (d > cd.saiSo && d < 0.3 && !(n.ke[0].e.L < 0.31 && d < n.ke[0].e.L + 1e-6)) { bao('xem', `Đầu ống hở chỉ cách ống khác ${soVN(d * 1000, 0)} mm, có thể thiếu nét nối`, [n.x, n.y]); break; } }
  });

  /* phụ kiện từng nút */
  nuts.forEach(n => {
    const P = [n.x, n.y], pk = taoPhuKien(he, cd, (a, b) => bao(a, b, P)), mon = [], chiem = new Map(), ke = n.ke;
    const chiemThem = (e, v) => chiem.set(e, (chiem.get(e) || 0) + v); let khopBot = [];
    const noiLien = dn => khopBot.push(dn); // hai phụ kiện gắn sát nhau dùng chung một khớp
    const van = n.diem.filter(d => d.loai === 'van' || (d.van && +d.cao)), ra = n.diem.filter(d => d.loai === 'nhanh' && !+d.cao), cuoi = n.diem.find(d => d.loai === 'cuoi') || (ke.length === 1 && n.diem.some(d => d.loai === 'nguon') ? { dau: 'bich' } : null);
    const themLd = (e, x) => { e.ld = (e.ld || 0) + x; }, ldVan = (v, dn) => v.kieu === 'mot-chieu' ? TUONG_DUONG.motChieu : dn >= 63 ? TUONG_DUONG.vanBuom : TUONG_DUONG.vanBi; // cho phần sụt áp
    let lien = null; // hai cạnh đi thẳng liền ống qua nút
    if (ke.length === 1) {
      const e = ke[0].e, dn = e.dn; let sau = [];
      const nhanh = n.c < 0 ? n.diem[0] : null;
      van.forEach(v => { sau.push(pk.van(dn, v.kieu === 'mot-chieu')); themLd(e, ldVan(v, dn)); });
      let cuoiKieu = nhanh ? nhanh.dau || 'ren-ngoai' : ra.length ? ra[0].dau || 'ren-trong' : cuoi ? cuoi.dau : 'bit', ren = (nhanh || ra[0] || cuoi || {}).ren;
      if (!nhanh && !ra.length && !cuoi) bao('xem', `Đầu ống DN${dn} để hở, đang tính nút bịt`, P);
      if (!nhanh && ra.length && ra[0].dau === 'dau-phun' && he !== 'nhom' && dn <= 50) sau.push({ ...pk.dau('ren-trong', dn, ren || '1/2'), loai: 'coRen', ten: 'Co ren trong 90° cho đầu phun' });
      else { const c = pk.dau(cuoiKieu, dn, ren); if (c) sau.push(c); }
      if (ra.length > 1) bao('xem', `${ra.length} điểm lấy ra cùng nằm ở một đầu ống, chỉ tính một`, P);
      sau.forEach((x, i) => { mon.push(x); if (i) noiLien(dn); }); if (sau[0]) chiemThem(e, chiemCho(he, sau[0], dn) + (sau[0].loai === 'van' ? chiemCho(he, sau[0], dn) : 0));
    } else {
      let cap = null; for (let i = 0; i < ke.length; i++) for (let j = i + 1; j < ke.length; j++) { const lech = 180 - goc(ke[i].h, ke[j].h), diem = lech - 0.01 * Math.min(ke[i].e.dn, ke[j].e.dn); if (!cap || diem < cap.diem) cap = { diem, lech, i, j }; }
      const u = ke[cap.i], v = ke[cap.j], D = Math.max(u.e.dn, v.e.dn), M = Math.max(...ke.map(x => x.e.dn)), re = ke.filter((_, i) => i !== cap.i && i !== cap.j);
      if (re.length) { re.forEach(b => themLd(b.e, TUONG_DUONG.teRe)); [u.e, v.e].forEach(e => themLd(e, TUONG_DUONG.teThang / 2)); } else if (cap.lech > cd.gocThang) [u.e, v.e].forEach(e => themLd(e, TUONG_DUONG.co90 / 2 * cap.lech / 90));
      van.forEach(x => [u.e, v.e].forEach(e => themLd(e, ldVan(x, e.dn) / 2)));
      let cat = u.e.dn !== v.e.dn, trucCo = false, soTe = 0;
      if (ke.length === 2) {
        if (cap.lech > cd.gocThang) {
          const bang = he !== 'nhom' && D >= H.coupling ? [11.25, 22.5, 45, 90] : [45, 90], g = bang.reduce((a, b) => Math.abs(b - cap.lech) < Math.abs(a - cap.lech) ? b : a);
          if (Math.abs(g - cap.lech) > 7.5) bao('xem', `Góc đổi hướng ${soVN(cap.lech, 0)}° không đúng co tiêu chuẩn, tạm tính một co ${String(g).replace('.', ',')}°`, P);
          const c = pk.co(D, g); mon.push(c); cat = trucCo = true; [u.e, v.e].forEach(e => chiemThem(e, e.dn === D ? chiemCho(he, c, D) : chiemCho(he, c, D)));
        }
      } else {
        if (cap.lech > 20) bao('xem', 'Nút rẽ nhánh không có hai ống thẳng hàng, kiểm tra lại phụ kiện', P);
        if (M > D) bao('xem', `Nhánh DN${M} lớn hơn ống đi thẳng DN${D}, tính tê theo DN${M} kèm côn thu`, P);
        if (ke.length > 4) bao('xem', `Nút có ${ke.length} ống gặp nhau, kiểm tra lại`, P);
        const thap = ke.length === 4 && he !== 'nhom' && ke.every(x => x.e.dn === D) && 180 - goc(re[0].h, re[1].h) < 20;
        if (thap) { mon.push(pk.thap(D)); cat = trucCo = true; }
        else re.forEach(b => {
          const gn = Math.min(goc(b.h, u.h), goc(b.h, v.h)); if (Math.abs(gn - 90) > 20 && cap.lech <= 20) bao('xem', `Nhánh rẽ xiên ${soVN(gn, 0)}°, đang tính tê 90°. Có thể cần tê 45°`, P);
          const bdn = b.e.dn, t = M === D ? pk.trich(D, bdn) : null;
          if (t) { mon.push(t); chiemThem(b.e, chiemCho(he, t, bdn, true)); return; }
          const x = pk.te(M, bdn); if (soTe++) noiLien(M); x.forEach((y, i) => { mon.push(y); if (i) noiLien(i === 1 ? y.dau[0] : x[i - 1].dau[1]); }); cat = trucCo = true;
          [u.e, v.e].forEach(e => chiemThem(e, chiemCho(he, x[0], M))); chiemThem(b.e, x.length > 1 ? chiemCho(he, x[x.length - 1], bdn) : chiemCho(he, x[0], bdn, true));
        });
      }
      van.forEach((x, i) => { const y = pk.van(M, x.kieu === 'mot-chieu'); mon.push(y); if (mon.length > 1 && (trucCo || i)) noiLien(M); [u.e, v.e].forEach(e => chiemThem(e, chiemCho(he, y, M))); trucCo = true; if (ke.length > 2 || cap.lech > cd.gocThang) bao('xem', 'Van đặt đúng chỗ rẽ hoặc đổi hướng, nên dời van sang thân ống', P); });
      if (van.length) cat = true;
      ra.forEach(x => { const r = pk.ren(M, x.ren, x.dau === 'dau-phun'); if (r) { mon.push(r.m); if (r.cat) { if (trucCo) noiLien(M); cat = trucCo = true; } } });
      if (cuoi) bao('xem', 'Kiểu đầu ống đặt ở giữa tuyến nên bỏ qua', P);
      [u.e, v.e].forEach(e => { // thu về cỡ ống từng phía
        if (e.dn === M) return; cat = true; const c = pk.con(M, e.dn), kia = e === u.e ? v.e : u.e;
        c.forEach((y, i) => { mon.push(y); if (i) noiLien(c[i - 1].dau[1]); else if (trucCo) noiLien(M); });
        chiemThem(e, chiemCho(he, c[c.length - 1], e.dn)); if (!trucCo && c.length) chiemThem(kia, chiemCho(he, c[0], M));
      });
      if (!cat) lien = [u.e, v.e];
    }
    n.lien = lien; n.chiem = chiem;
    const khop = {}; mon.forEach(x => x.dau.forEach(dn => { if (dn >= H.coupling) khop[dn] = (khop[dn] || 0) + 1; })); khopBot.forEach(dn => { if (dn >= H.coupling) khop[dn]--; });
    n.mon = mon; n.khop = khop;
    if (mon.length) nut.push({ id: trang.id + ':' + n.id, trang: trang.id, x: n.x / k, y: n.y / k, z: tron(n.z), mon, khop });
  });

  if (he === 'nhom') kq.mang = { trang: trang.id, nut: nuts.map(n => ({ x: n.x / k, y: n.y / k, nguon: n.diem.some(d => d.loai === 'nguon'), q: n.diem.filter(d => d.loai === 'nhanh').map(d => d.q > 0 ? +d.q : null) })), canh: E.filter(e => HE.nhom.dn.includes(e.dn)).map(e => ({ u: e.n[0].id, v: e.n[1].id, dn: e.dn, L: e.L, ld: e.ld || 0 })) };

  /* đoạn ống giữa hai chỗ cắt */
  const cay = cd.cay || H.cay, xong = new Set();
  const doc = (e0, n0) => { // đi hết đoạn liền ống từ nút n0
    const ds = []; let e = e0, n = n0; for (;;) { xong.add(e.i); ds.push([e, n]); n = e.n[0] === n ? e.n[1] : e.n[0]; if (!n.lien || !n.lien.includes(e)) break; const t = n.lien[0] === e ? n.lien[1] : n.lien[0]; if (xong.has(t.i)) break; e = t; } return { ds, cuoi: n };
  };
  const them = (e, n) => {
    const { ds, cuoi } = doc(e, n), eC = ds[ds.length - 1][0], L = ds.reduce((s, x) => s + x[0].L, 0), dn = e.dn;
    const Lc = Math.max(0, L - (n.chiem.get(e) || 0) - (cuoi.chiem.get(eC) || 0)), Lt = cd.truPhuKien ? Lc : L, so = Math.max(1, Math.ceil(Lt / cay - EPS)), s = tra(H.treo, dn);
    const nho = tra(H.toiThieu, dn), caHai = n.mon.length && cuoi.mon.length;
    if (nho && caHai && Lc < nho) bao('xem', `Hai phụ kiện DN${dn} cách nhau ${soVN(Lc * 1000, 0)} mm, dưới mức tối thiểu ${soVN(nho * 1000, 0)} mm`, [n.x, n.y]);
    doan.push({ id: trang.id + '-' + (doan.length + 1), trang: trang.id, dn, L: tron(L, 4), Lcat: tron(Lc, 4), Ltinh: tron(Lt, 4), dung: !!e.dung, z: tron(n.z), soManh: so, khopThang: so - 1, le: tron(Lt - (so - 1) * cay, 4),
      treo: L < 0.5 ? 1 : Math.ceil(L / s - EPS) + (he === 'nhom' ? 1 : 0), pts: [...ds.map(x => [x[1].x / k, x[1].y / k]), [cuoi.x / k, cuoi.y / k]], tu: n.id, den: cuoi.id });
  };
  nuts.forEach(n => { if (!n.lien) n.ke.forEach(x => { if (!xong.has(x.e.i)) them(x.e, n); }); else n.ke.forEach(x => { if (!n.lien.includes(x.e) && !xong.has(x.e.i)) them(x.e, n); }); });
  E.forEach(e => { if (!xong.has(e.i)) them(e, e.n[0]); });
  return kq;
}

/* ---------- sơ đồ cắt: xếp các đoạn lẻ vào cây ống ---------- */
export function xepCat(doanLe, cay, mach) {
  const it = doanLe.filter(x => x.L > EPS).sort((a, b) => b.L - a.L); if (!it.length) return { cay: [], canDuoi: 0 };
  const xep = ds => { const th = []; for (const x of ds) { let b = null; for (const t of th) { const can = x.L + mach; if (t.con >= x.L - EPS && (!b || t.con < b.con)) b = t; } if (!b) th.push(b = { con: cay, ds: [] }); b.ds.push(x); b.con = Math.max(0, b.con - x.L - mach); } return th; };
  let tot = xep(it); const duoi = Math.ceil(it.reduce((s, x) => s + x.L, 0) / cay - EPS);
  let hat = 7; const nn = () => (hat = hat * 16807 % 2147483647) / 2147483647, lan = Math.min(400, Math.floor(4e5 / (it.length * tot.length)));
  for (let i = 0; i < lan && tot.length > duoi; i++) { const d = it.map(x => [x.L * (0.75 + 0.5 * nn()), x]).sort((a, b) => b[0] - a[0]).map(x => x[1]), t = xep(d); if (t.length < tot.length) tot = t; }
  return { cay: tot, canDuoi: duoi };
}

/* ---------- cộng cả dự án thành BOQ ---------- */
export function tinhDuAn(da) {
  const he = da.he, H = HE[he], cd = { ...CAI_DAT, ...da.caiDat, ...(he === 'nhom' ? {} : { truPhuKien: false }) }, cay = cd.cay || H.cay, kq = { doan: [], nut: [], canhBao: [], boq: [], cat: {}, tong: {}, mang: [] };
  const dong = new Map();
  const cong = (nhom, ten, co, ma, dvt, sl, nguon, them = {}) => { if (!sl) return; const k = [nhom, ten, co, ma].join('|'); let d = dong.get(k); if (!d) dong.set(k, d = { khoa: k, nhom, ten, co, ma, dvt, kl: 0, viTri: {}, nguon: [], ghiChu: '', ...them }); d.kl += sl; if (nguon) { d.viTri[nguon.trang] = (d.viTri[nguon.trang] || 0) + sl; d.nguon.push(nguon.id); } return d; };
  const le = {}, nguyen = {}, met = {};
  for (const tr of da.trang) {
    const t = tinhTrang(tr, he, cd), n = Math.max(1, Math.round(tr.soTang || 1));
    if (t.mang) kq.mang.push(t.mang); kq.canhBao.push(...t.canhBao); t.doan.forEach(d => { d.nhan = n; kq.doan.push(d); }); t.nut.forEach(x => { x.nhan = n; kq.nut.push(x); });
    for (const d of t.doan) {
      const m = met[d.dn] ||= { m: 0, ngang: 0, dung: 0, viTri: {}, nguon: [] }; m.m += d.L * n; m[d.dung ? 'dung' : 'ngang'] += d.L * n; m.viTri[tr.id] = (m.viTri[tr.id] || 0) + d.L * n; m.nguon.push(d.id);
      nguyen[d.dn] = (nguyen[d.dn] || 0) + (d.soManh - 1) * n; for (let i = 0; i < n; i++) (le[d.dn] ||= []).push({ L: d.le, id: d.id });
      if (d.khopThang) cong(d.dn >= H.coupling ? 'Khớp nối' : 'Phụ kiện', H.tenNoi(d.dn), 'DN' + d.dn, he === 'nhom' ? maNhom('noi', d.dn) : '', 'cái', d.khopThang * n, d);
      cong('Treo đỡ', he === 'nhom' ? (d.dn >= 125 ? 'Kẹp ống thép' : 'Kẹp ống nhựa') : 'Giá đỡ, cùm treo', 'DN' + d.dn, he === 'nhom' ? maNhom('kep', d.dn) : '', he === 'nhom' ? 'cái' : 'bộ', d.treo * n, d, { ghiChu: `${he === 'nhom' ? 'Khoảng cách tối đa' : 'Tính theo khoảng cách'} ${soVN(tra(H.treo, d.dn))} m` + (he === 'thep' && CUM_THEP[d.dn] ? `; dùng ${CUM_THEP[d.dn]}` : '') });
    }
    for (const x of t.nut) {
      x.mon.forEach(m => cong(m.nhom, m.ten, m.co, m.ma, m.dvt, n, x, { ghiChu: m.ghiChu || '' }));
      for (const dn in x.khop) if (x.khop[dn] > 0) cong('Khớp nối', H.tenNoi(+dn), 'DN' + dn, he === 'nhom' ? maNhom('noi', dn) : '', 'cái', x.khop[dn] * n, x);
      if (he !== 'nhom') x.mon.filter(m => m.nhom === 'Van').forEach(m => cong('Treo đỡ', 'Giá đỡ, cùm treo', 'DN' + m.dau[0], '', 'bộ', n, x));
    }
  }
  const dns = Object.keys(met).map(Number).sort((a, b) => b - a), coOngLon = dns.some(d => d >= 63), coOngNho = dns.some(d => d <= 50);
  for (const dn of dns) {
    const c = kq.cat[dn] = xepCat(le[dn], cay, cd.truPhuKien ? cd.machCat : 0); c.nguyen = nguyen[dn] || 0; c.tong = c.nguyen + c.cay.length; c.met = met[dn].m; c.haoHut = c.tong * cay - c.met; c.dai = cay;
    const o = he === 'nhom' ? NHOM.ong[dn] : null, mau = cd.mau === 'xam' ? 1 : 0;
    const d = cong('Ống', he === 'nhom' ? `Ống hợp kim nhôm ${mau ? 'xám' : 'xanh dương'}, cây ${soVN(cay)} m` : `${he === 'thep' ? 'Ống thép mạ kẽm AIRpipe' : 'Ống inox AQUApipe'}, cây ${soVN(cay)} m`, 'DN' + dn, o ? o[mau] : '', 'cây', c.tong);
    d.met = met[dn].m; d.viTri = met[dn].viTri; d.viTriDon = 'm'; d.nguon = met[dn].nguon; d.ghiChu = `Tim tuyến ${soVN(d.met)} m (ngang ${soVN(met[dn].ngang)}, đứng ${soVN(met[dn].dung)})`;
    if (dn === 125 && he === 'nhom') d.ghiChu += '; hỏi hàng trước khi chốt';
  }
  if (he === 'nhom' && dns.length) {
    if (coOngNho) cong('Dụng cụ', 'Dao cắt ống nhôm', 'DN20–DN63', '30135000202', 'cái', 1), cong('Dụng cụ', 'Dụng cụ vát mép', 'DN20–DN50', '30135000301', 'cái', 1);
    if (coOngLon) cong('Dụng cụ', 'Máy cắt ống điện', 'DN63–DN200', '30135000101', 'cái', 1), cong('Dụng cụ', 'Máy dập vấu thủy lực, đủ bộ khuôn', 'DN63–DN200', '12044000409', 'bộ', 1);
    if (kq.nut.some(x => x.mon.some(m => /^noiNhanh/.test(m.loai)))) cong('Dụng cụ', 'Mũi khoan và đế giữ cho nối nhanh lấy khí', 'theo cỡ nhánh', '', 'bộ', 1);
  } else if (dns.length) {
    if (dns.some(d => d <= 50)) cong('Dụng cụ', 'Dụng cụ bấm ép', 'DN15–DN50', '', 'bộ', 1);
    if (dns.some(d => d >= 65 && d <= 100)) cong('Dụng cụ', 'Dụng cụ bấm ép', 'DN65–DN100', '', 'bộ', 1);
    if (dns.some(d => d >= 125)) cong('Dụng cụ', 'Máy tạo rãnh', 'DN125–DN250', '', 'bộ', 1);
  }
  (da.thuCong || []).forEach(x => { if (x.ten && +x.sl > 0) cong('Nhập tay', x.ten, x.co || '', x.ma || '', x.dvt || 'cái', +x.sl); });
  const TT = ['Ống', 'Khớp nối', 'Phụ kiện', 'Van', 'Treo đỡ', 'Dụng cụ', 'Nhập tay'], so = s => { const m = String(s).match(/\d+/g); return m ? +m[0] * 1000 + (+m[1] || 0) : 0; };
  kq.boq = [...dong.values()].sort((a, b) => TT.indexOf(a.nhom) - TT.indexOf(b.nhom) || a.ten.localeCompare(b.ten, 'vi') || so(b.co) - so(a.co));
  kq.boq.forEach(d => { // dự phòng
    const p = d.nhom === 'Ống' ? +cd.duPhongOng || 0 : ['Dụng cụ', 'Nhập tay'].includes(d.nhom) ? 0 : +cd.duPhongPhuKien || 0;
    d.pt = p; d.dat = d.nhom === 'Nhập tay' ? d.kl : Math.ceil(d.kl * (1 + p / 100) - EPS); d.nguon = [...new Set(d.nguon)];
    if (NGHI_IN_NHAM[d.ma]) { d.ghiChu = [d.ghiChu, NGHI_IN_NHAM[d.ma]].filter(Boolean).join('; '); kq.canhBao.push({ muc: 'xem', chu: `Mã ${d.ma}: ${NGHI_IN_NHAM[d.ma]}` }); }
    if (he === 'nhom' && !d.ma && !['Nhập tay', 'Dụng cụ'].includes(d.nhom)) d.ghiChu = [d.ghiChu, 'Không có mã trong catalogue'].filter(Boolean).join('; ');
  });
  if (dns.length && he !== 'nhom' && !cd.cay) kq.canhBao.push({ muc: 'xem', chu: `Đang giả định cây ống dài ${soVN(H.cay)} m. Kiểm tra với hàng thực giao rồi sửa ở phần Quy tắc tính` });
  if (dns.length && he === 'inox') kq.canhBao.push({ muc: 'xem', chu: 'Khoảng cách treo ống inox đang lấy tạm theo ống thép, vì chưa có số liệu riêng' });
  kq.tong = { met: dns.reduce((s, d) => s + met[d].m, 0), cay: dns.reduce((s, d) => s + kq.cat[d].tong, 0), phuKien: kq.boq.filter(d => ['Khớp nối', 'Phụ kiện', 'Van'].includes(d.nhom)).reduce((s, d) => s + d.kl, 0), loi: kq.canhBao.filter(c => c.muc === 'loi').length, xem: kq.canhBao.filter(c => c.muc === 'xem').length };
  return kq;
}

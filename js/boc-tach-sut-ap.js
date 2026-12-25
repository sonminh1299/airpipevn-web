/* Sụt áp trên mạng ống khí nén đã bóc tách (chỉ ống nhôm), và so sánh khối lượng hai lần phát hành bản vẽ.
   Công thức: Δp = 450 × Q^1,85 × L / (d^5 × p). Q: l/s khí tự do; L: m, gồm chiều dài tương đương của phụ kiện;
   d: đường kính trong, mm; p: bar tuyệt đối. Đây là công thức chọn ống của Atlas Copco. Viết dưới dạng p1² − p2² = 900·Q^1,85·L/d^5
   để đúng cả khi áp giảm dần dọc tuyến. Mạch vòng giải bằng phép lặp Newton trên toàn mạng. */
import { TRONG } from './boc-tach-du-lieu.js?v=1';
const MU = 1.85, KQ = 1.013, EPS = 1e-12;

/* N nút, canh [{u,v,k}], nguon: Set nút giữ áp, dem: lượng lấy ra tại nút (l/s), pi0 = p² tại nguồn.
   Trả {pi, Q} với Q dương là chảy từ u sang v; pi = null ở nút không nối với nguồn */
export function giaiMang(N, canh, nguon, dem, pi0) {
  const ke = Array.from({ length: N }, () => []); canh.forEach((e, i) => { ke[e.u].push(i); ke[e.v].push(i); });
  const kia = (i, n) => canh[i].u === n ? canh[i].v : canh[i].u, Q = new Float64Array(canh.length), pi = new Array(N).fill(null);
  const thu = [], thay = new Uint8Array(N); nguon.forEach(s => { thay[s] = 1; thu.push(s); });
  for (let i = 0; i < thu.length; i++) for (const c of ke[thu[i]]) { const m = kia(c, thu[i]); if (!thay[m]) { thay[m] = 1; thu.push(m); } }
  // nhánh cụt: lưu lượng biết ngay, bỏ dần từ ngọn vào
  const d = Float64Array.from(dem), bac = ke.map(k => k.length), bo = new Uint8Array(canh.length), roi = [], ngon = thu.filter(n => bac[n] === 1 && !nguon.has(n));
  while (ngon.length) { const n = ngon.pop(), c = ke[n].find(i => !bo[i]); if (c == null) continue; const m = kia(c, n); bo[c] = 1; roi.push([n, m, c]); Q[c] = canh[c].u === m ? d[n] : -d[n]; d[m] += d[n]; bac[n]--; if (--bac[m] === 1 && !nguon.has(m)) ngon.push(m); }
  // phần mạch vòng
  const daRoi = new Set(roi.map(r => r[0])), an = thu.filter(n => !nguon.has(n) && !daRoi.has(n)), vt = new Map(an.map((n, i) => [n, i])), lo = canh.map((_, i) => i).filter(i => !bo[i] && thay[canh[i].u] && canh[i].u !== canh[i].v);
  nguon.forEach(s => { pi[s] = 0; }); // tính theo chênh so với nguồn cho đỡ sai số làm tròn
  if (an.length) {
    const tong = Math.max(1e-6, thu.reduce((s, n) => s + (nguon.has(n) ? 0 : dem[n]), 0)), dau = new Int32Array(an.length).map((_, i) => i);
    lo.forEach(i => { Q[i] = tong / 2; const a = vt.get(canh[i].u), b = vt.get(canh[i].v); if (a != null && b != null) { const x = Math.max(a, b), y = Math.min(a, b); if (y < dau[x]) dau[x] = y; } });
    let H = new Float64Array(an.length);
    for (let lan = 0, doi = 1; lan < 200 && doi > 1e-9; lan++) {
      const A = an.map((_, i) => new Float64Array(i - dau[i] + 1)), r = Float64Array.from(an, n => -d[n]);
      for (const i of lo) {
        const e = canh[i], q = Math.max(Math.abs(Q[i]), tong * 1e-7), g = 1 / (MU * e.k * q ** (MU - 1)), t = Q[i] * (1 - 1 / MU), a = vt.get(e.u), b = vt.get(e.v); // Q mới = t + g(Hu − Hv)
        if (a != null) { A[a][a - dau[a]] += g; r[a] -= t; } if (b != null) { A[b][b - dau[b]] += g; r[b] += t; }
        if (a != null && b != null) { const x = Math.max(a, b), y = Math.min(a, b); A[x][y - dau[x]] -= g; }
      }
      for (let i = 0; i < an.length; i++) { // phân tích Cholesky theo đường bao
        for (let j = dau[i]; j <= i; j++) { let s = A[i][j - dau[i]]; for (let k = Math.max(dau[i], dau[j]); k < j; k++) s -= A[i][k - dau[i]] * A[j][k - dau[j]]; A[i][j - dau[i]] = i === j ? Math.sqrt(Math.max(s, EPS * EPS)) : s / A[j][j - dau[j]]; }
        let s = r[i]; for (let k = dau[i]; k < i; k++) s -= A[i][k - dau[i]] * r[k]; r[i] = s / A[i][i - dau[i]];
      }
      for (let i = an.length - 1; i >= 0; i--) { r[i] /= A[i][i - dau[i]]; for (let k = dau[i]; k < i; k++) r[k] -= A[i][k - dau[i]] * r[i]; }
      H = r; doi = 0;
      for (const i of lo) { const e = canh[i], q = Math.max(Math.abs(Q[i]), tong * 1e-7), g = 1 / (MU * e.k * q ** (MU - 1)), hu = vt.has(e.u) ? H[vt.get(e.u)] : 0, hv = vt.has(e.v) ? H[vt.get(e.v)] : 0, m = Q[i] * (1 - 1 / MU) + g * (hu - hv); doi = Math.max(doi, Math.abs(m - Q[i]) / tong); Q[i] = m; }
    }
    an.forEach((n, i) => { pi[n] = H[i]; });
  }
  roi.reverse().forEach(([n, m, c]) => { const q = canh[c].u === m ? Q[c] : -Q[c]; pi[n] = pi[m] - canh[c].k * Math.sign(q) * Math.abs(q) ** MU; });
  return { pi: pi.map(x => x == null ? null : x + pi0), Q };
}

export const SUT_AP = { ap: 7, dongThoi: 100, qChung: 0, choPhep: 0.1, tocDo: 9 };
/* mang: [{trang, nut:[{x,y,nguon,q:[l/phút]}], canh:[{u,v,dn,L,ld}]}] do tinhDuAn tạo. Mỗi trang là một mạng riêng */
export function tinhSutAp(mang, caiDat = {}) {
  const c = { ...SUT_AP, ...caiDat }, p0 = c.ap + KQ, ra = [];
  for (const m of mang) {
    const nguon = new Set(m.nut.map((n, i) => n.nguon ? i : -1).filter(i => i >= 0)); if (!nguon.size || !m.canh.length) continue;
    const q1 = m.nut.map(n => n.q.reduce((s, q) => s + (q == null ? +c.qChung || 0 : q), 0)), dem = q1.map(q => q / 60 * c.dongThoi / 100), len = Object.keys(TRONG).map(Number).sort((a, b) => a - b);
    const chay = dnCua => {
      const E = m.canh.map(e => { const d = TRONG[dnCua(e.dn)]; return { u: e.u, v: e.v, k: 900 * Math.max(1e-4, e.L + e.ld * d / 1000) / d ** 5 }; }), g = giaiMang(m.nut.length, E, nguon, dem, p0 * p0);
      g.p = g.pi.map(x => x == null ? null : x > 1 ? Math.sqrt(x) : 0); // dưới 1 bar tuyệt đối: không đủ áp
      g.xa = -1; dem.forEach((q, i) => { if (q > 0 && g.p[i] != null && (g.xa < 0 || g.p[i] < g.p[g.xa])) g.xa = i; }); g.sut = g.xa < 0 ? 0 : p0 - g.p[g.xa]; g.duAp = g.xa < 0 || g.p[g.xa] > 0; return g;
    };
    const g = chay(x => x), toc = m.canh.map((e, i) => { const p = Math.max(1, g.p[e.u] ?? p0); return Math.abs(g.Q[i]) / 1000 * KQ / p / (Math.PI / 4 * (TRONG[e.dn] / 1000) ** 2); });
    const theoCo = {}; m.canh.forEach((e, i) => { const t = theoCo[e.dn] ||= { dn: e.dn, tocMax: 0, sut: 0, dai: 0 }; t.dai += e.L; if (toc[i] > t.tocMax) { t.tocMax = toc[i]; t.tai = i; } });
    const di = []; if (g.xa >= 0 && g.duAp) for (let n = g.xa, qua = new Set(); !nguon.has(n) && !qua.has(n);) { // lần ngược về nguồn theo chiều dòng khí
      qua.add(n); let c1 = -1; m.canh.forEach((e, i) => { const vao = e.v === n ? g.Q[i] : e.u === n ? -g.Q[i] : 0; if (vao > EPS && (c1 < 0 || vao > Math.abs(g.Q[c1]))) c1 = i; }); if (c1 < 0) break;
      const e = m.canh[c1], t = e.u === n ? e.v : e.u; theoCo[e.dn].sut += g.p[t] - g.p[n]; di.push(c1); n = t;
    }
    const thu = !g.duAp || g.sut > c.choPhep ? Object.values(theoCo).filter(t => t.sut > 0 || !g.duAp).map(t => { const l = len.find(x => x > t.dn); if (!l) return null; const h = chay(x => x === t.dn ? l : x); return { tu: t.dn, len: l, sut: h.sut, duAp: h.duAp }; }).filter(Boolean).sort((a, b) => a.sut - b.sut) : [];
    ra.push({ trang: m.trang, sut: g.sut, duAp: g.duAp, xa: g.xa < 0 ? null : { x: m.nut[g.xa].x, y: m.nut[g.xa].y, p: g.p[g.xa] - KQ }, tongQ: dem.reduce((s, q, i) => s + (g.p[i] == null ? 0 : q * 60), 0), soDiem: q1.filter((q, i) => q > 0).length,
      thieuQ: m.nut.reduce((s, n) => s + n.q.filter(q => !(q ?? +c.qChung)).length, 0), roi: dem.filter((q, i) => q > 0 && g.p[i] == null).length, theoCo: Object.values(theoCo).sort((a, b) => b.dn - a.dn).map(t => ({ ...t, x: (m.nut[m.canh[t.tai ?? 0].u].x + m.nut[m.canh[t.tai ?? 0].v].x) / 2, y: (m.nut[m.canh[t.tai ?? 0].u].y + m.nut[m.canh[t.tai ?? 0].v].y) / 2 })),
      diem: m.nut.map((n, i) => ({ x: n.x, y: n.y, q: dem[i] * 60, p: g.p[i] == null ? null : g.p[i] - KQ, sut: g.p[i] == null ? null : p0 - g.p[i] })).filter(d => d.q > 0).sort((a, b) => (b.sut ?? 1e9) - (a.sut ?? 1e9)), thu,
      theTich: m.canh.reduce((s, e) => s + Math.PI / 4 * (TRONG[e.dn] / 1000) ** 2 * e.L * 1000, 0), giaDinh: m.canh.some(e => e.dn === 125) });
  }
  return ra;
}

/* So sánh BOQ hai bản. Trả các dòng có khác, và số dòng giữ nguyên */
export function soSanh(cu, moi) {
  const A = new Map(cu.boq.map(d => [d.khoa, d])), B = new Map(moi.boq.map(d => [d.khoa, d])), khac = []; let giong = 0;
  for (const k of new Set([...B.keys(), ...A.keys()])) { const a = A.get(k), b = B.get(k), d = b || a, x = a?.dat || 0, y = b?.dat || 0, met = d.met != null ? (b?.met || 0) - (a?.met || 0) : null; if (Math.abs(x - y) < 1e-9 && Math.abs(met || 0) < 0.005) { giong++; continue; } khac.push({ khoa: k, nhom: d.nhom, ten: d.ten, co: d.co, ma: d.ma, dvt: d.dvt, cu: x, moi: y, chenh: y - x, met }); }
  const TT = ['Ống', 'Khớp nối', 'Phụ kiện', 'Van', 'Treo đỡ', 'Dụng cụ', 'Nhập tay']; khac.sort((a, b) => TT.indexOf(a.nhom) - TT.indexOf(b.nhom));
  return { khac, giong };
}

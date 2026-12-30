// I-KHOE: AI nhận xét hôm nay. Mọi con số do app tính ngay trên máy; AI chỉ viết lời.
// Chống bịa số: AI không được viết chữ số, chỉ được chèn mã như {{hn_diem}}, app thay mã bằng số thật. Câu nào có số tự viết hoặc mã lạ thì bị loại.
import * as SC from './score.js';
import * as RP from './rpe.js';
export const SRC = [
  ['WHO, hướng dẫn vận động 2020', 'https://www.ncbi.nlm.nih.gov/books/NBK566048/'],
  ['CDC Hoa Kỳ, mức vận động cho người lớn', 'https://www.cdc.gov/physical-activity-basics/guidelines/'],
  ['ACSM Hoa Kỳ, tập kháng lực 2026', 'https://acsm.org/resistance-training-guidelines-update/'],
  ['AASM và SRS Hoa Kỳ, giờ ngủ người lớn', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/'], ...RP.SRC];
export const DAYS = { walk: ['Đi bộ', 1, 0], run: ['Chạy bộ', 2, 0], cardio: ['Cardio', 2, 0], gym: ['Gym', 1, 1], push: ['Chống đẩy', 1, 1], pull: ['Hít xà', 1, 1], home: ['Tập tại nhà', 1, 1], stretch: ['Giãn cơ', 0, 0], breath: ['Thở', 0, 0], rest: ['Nghỉ', 0, 0] }; // tên, hệ số phút quy đổi, có phải tập sức mạnh
const nf = (v, d = 1) => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
const hm = m => { m = Math.round(m); const a = Math.floor(m / 60), b = m % 60; return a ? `${a} giờ${b ? ` ${b} phút` : ''}` : `${b} phút`; };
const NAME = { pushup: 'chống đẩy', squat: 'squat', situp: 'gập bụng', pullup: 'hít xà', hang: 'treo xà', gym: 'gym', run: 'chạy bộ', home: 'tập tại nhà', walk: 'đi bộ', stretch: 'giãn cơ', cardio: 'cardio', breath: 'thở', med: 'thiền' };
const dd = t => new Date(t).toLocaleDateString('vi-VN');

/** Giọng mặc định, người dùng sửa được trong Cài đặt. */
export const style = ({ age, sex }) => age < 18
  ? 'Nói giọng miền Bắc, xưng "tớ", gọi người tập là "cậu". Vui, thân như bạn học, trêu nhẹ, không chê ngoại hình hay cân nặng.'
  : `Nói giọng miền Bắc, xưng "tôi", gọi người tập là "${sex === 'Nữ' ? 'bà' : 'ông'}" như bạn thân lâu năm. Hài hước, gần gũi, trêu nhẹ chuyện lười hay chuyện hăng quá, rồi góp ý thật lòng. Dùng từ miền Bắc như "nhé", "đấy", "thế", "nào".`;

/** Tính toàn bộ số liệu. c: { D, items, prof, weight, streak, pr: [[tên, kg, rep]], food: {kcal,p}|null, health, last } → { f: {mã: [nghĩa, cụm chữ thay vào]}, miss: [...], w: {...} } */
export function facts(c, now = Date.now()) {
  const { items, prof, D } = c, kid = prof.age < 18, f = {}, miss = [], at = SC.at, put = (k, m, v) => { f[k] = [m, v]; };
  const today = items.filter(i => i.t >= at(now) && i.t < at(now, 1)), s = SC.score(items, now, prof.age || 30), W = n => SC.sum(items, at(now, n - 6), at(now, n + 1));
  const strD = n => Array.from({ length: 7 }, (_, k) => SC.sum(items, at(now, n - k), at(now, n - k + 1)).strong).filter(Boolean).length;
  put('hn_diem', 'điểm vận động hôm nay, app chấm', `${nf(s.total)} trên 10 điểm`);
  if (today.length) { put('hn_buoi', 'số buổi đã ghi hôm nay', `${today.length} buổi`); if (s.day.min) put('hn_phut', `phút vận động quy đổi hôm nay${s.day.est ? ' (có phần ước lượng)' : ''}`, `${nf(s.day.min, 0)} phút quy đổi`); }
  else miss.push('hôm nay chưa ghi buổi nào');
  let load = 0, un = 0;
  const loadOf = i => { const r = i.x.rpe, m = SC.rate(i).min; return r && m ? r * m : 0; };
  today.slice(0, 8).forEach((i, n) => {
    const x = i.x, nm = NAME[i.ty] || 'việc khác', m = SC.rate(i), r = RP.of(i), k = 'b' + (n + 1); if (i.ty === 'other') return;
    const v = i.k === 'runs' ? `${nf(x.km, 2)} km${x.sec ? ` trong ${hm(x.sec / 60)}` : ''}` : i.k === 'sessions' ? (x.type === 'hang' ? `${nf(x.secs, 0)} giây` : `${x.reps} rep`) : i.k === 'gym' && x.ex?.length ? `${x.ex.reduce((a, e) => a + e.sets.filter(t => t.d).length, 0)} set${x.dur ? ` trong ${hm(x.dur / 60)}` : ''}` : m.min >= 1 ? hm(m.min) : 'dưới 1 phút';
    put(k, `buổi ${nm} hôm nay`, `${nm} ${v}`);
    if (i.k === 'sessions' && x.bad) put(k + '_loi', `rep lỗi kỹ thuật của buổi ${nm}`, `${x.bad} rep lỗi`);
    if (r) put(k + '_rpe', x.rpe ? `RPE cả buổi ${nm} (thang Foster: 3 vừa, 5 nặng, 7 rất nặng, 10 tối đa)` : 'RPE trung bình các set gym đã chấm (10 là hết sức, 8 là còn thêm được 2 rep)', x.rpe ? `RPE ${nf(r)}` : `RPE trung bình mỗi set ${nf(r)}`);
  });
  for (const i of today) { const l = loadOf(i); load += l; if (!RP.of(i) && SC.rate(i).f) un++; }
  if (load) put('hn_tai', 'tải tập hôm nay = RPE nhân số phút, chỉ tính buổi có chấm RPE cả buổi', `${nf(load, 0)} đơn vị tải`);
  if (un) miss.push('có buổi hôm nay chưa chấm RPE');

  const a = W(0), b = W(-7), ds = strD(0), act = n => new Set(items.filter(i => SC.rate(i).f && i.t >= at(now, n - 6) && i.t < at(now, n + 1)).map(i => at(i.t))).size;
  put('t7_ben', '7 ngày qua: sức bền (đi bộ, chạy, cardio), phút quy đổi mức vừa', `${nf(a.aer, 0)} phút sức bền`);
  put('t7_manh', '7 ngày qua: số ngày tập sức mạnh', `${ds} ngày tập sức mạnh`); put('t7_ngay', '7 ngày qua: số ngày có vận động', `${act(0)} ngày có vận động`);
  if (b.n) { put('tt_ben', '7 ngày liền trước đó: sức bền', `${nf(b.aer, 0)} phút sức bền`); put('tt_ngay', '7 ngày liền trước đó: số ngày có vận động', `${act(-7)} ngày có vận động`); }
  if (b.min && a.min) { const p = Math.round((a.min - b.min) / b.min * 100); put('doi_tuan', 'tổng phút vận động 7 ngày qua so với 7 ngày trước đó', p ? `${p > 0 ? 'tăng' : 'giảm'} ${Math.abs(p)}%` : 'giữ nguyên'); }
  const rp = items.filter(i => i.t >= at(now, -6) && i.t < at(now, 1)).map(i => i.x.rpe).filter(Boolean); if (rp.length) put('t7_rpe', `RPE cả buổi trung bình 7 ngày, tính trên ${rp.length} buổi có chấm`, `RPE trung bình ${nf(rp.reduce((x, y) => x + y, 0) / rp.length)}`);
  const first = items.filter(i => SC.rate(i).f).reduce((m, i) => Math.min(m, i.t), Infinity), mv = items.filter(i => SC.rate(i).f);
  if (mv.length) {
    put('tat_ca', 'tổng số buổi vận động đã ghi từ trước tới nay', `${mv.length} buổi`); put('tu_ngay', 'ngày của buổi vận động đầu tiên trong sổ', dd(first));
    const wk = Math.min(4, Math.floor((at(now, 1) - at(first)) / 6048e5)); if (wk >= 2) put('tb_ben', `trung bình ${wk} tuần gần nhất: sức bền mỗi tuần`, `${nf(SC.sum(items, at(now, 1 - wk * 7), at(now, 1)).aer / wk, 0)} phút sức bền mỗi tuần`);
    for (const ty of ['gym', 'run', 'pushup', 'pullup', 'walk', 'home', 'cardio']) { const L = items.filter(i => i.ty === ty); if (!L.length) continue; const n = Math.round((at(now) - at(Math.max(...L.map(i => i.t)))) / 864e5); if (n > 0) put('nghi_' + ty, `số ngày kể từ buổi ${NAME[ty]} gần nhất`, `${n} ngày`); }
    if (c.streak > 1) put('chuoi', 'chuỗi ngày liên tục có vận động', `${c.streak} ngày liên tục`);
  } else miss.push('chưa có buổi vận động nào trong sổ');
  c.pr.slice(0, 3).forEach(([n, w, r], i) => put('pr' + (i + 1), `kỷ lục gym bài ${n}`, `${nf(w)} kg × ${r}`));
  if (c.weight) put('can', 'cân nặng ghi gần nhất', `${nf(c.weight)} kg`);
  if (c.food) { put('hn_kcal', 'calo đã ghi hôm nay (có thể chưa đủ bữa)', `${nf(c.food.kcal, 0)} kcal`); put('hn_dam', 'đạm đã ghi hôm nay (có thể chưa đủ bữa)', `${nf(c.food.p, 0)} g đạm`); } else miss.push('hôm nay chưa ghi ăn uống');
  const h = c.health;
  if (h) {
    if (h.steps) put('buoc', 'bước chân hôm nay từ đồng hồ', `${nf(h.steps, 0)} bước`); else miss.push('chưa có bước chân hôm nay');
    if (h.sleep) put('ngu', 'giấc ngủ đêm qua từ đồng hồ', `ngủ ${hm(h.sleep)}`); else miss.push('chưa có giấc ngủ đêm qua');
    if (h.sleep7) put('ngu7', `giấc ngủ trung bình, tính trên ${h.sleepN} đêm có số liệu trong 7 đêm`, `${hm(h.sleep7)} mỗi đêm`);
    if (h.rest) put('tim_nghi', 'nhịp tim lúc nghỉ hôm nay', `${h.rest} nhịp mỗi phút`);
    if (h.hrMin && h.hrMax) put('tim', 'nhịp tim thấp nhất và cao nhất hôm nay', `${h.hrMin} tới ${h.hrMax} nhịp mỗi phút`); else miss.push('chưa có nhịp tim hôm nay');
  }
  if (c.last) put('hen', 'việc lịch trước đề nghị cho hôm nay', c.last.text), put('hen_kq', 'kết quả so với việc đó, theo sổ tập', c.last.ok ? 'đã làm' : 'chưa thấy ghi');
  if (kid) { put('m_ngay', 'mốc WHO và Hoa Kỳ cho tuổi 5 đến 17', 'trung bình 60 phút vận động vừa tới mạnh mỗi ngày'); put('m_manh', 'mốc WHO và Hoa Kỳ cho tuổi 5 đến 17', 'ít nhất 3 ngày mỗi tuần có bài khoẻ cơ và xương'); }
  else {
    put('m_ben', 'mốc WHO và Hoa Kỳ cho người lớn', 'ít nhất 150 phút sức bền mức vừa mỗi tuần'); put('m_manh', 'mốc WHO và Hoa Kỳ cho người lớn', 'ít nhất 2 ngày tập sức mạnh mỗi tuần');
    put('m_acsm', 'ACSM 2026, tập sức mạnh', '2 tới 3 set mỗi bài'); put('m_ngu', 'khuyến nghị giờ ngủ cho người lớn 18 đến 60 tuổi, AASM và SRS', 'từ 7 giờ ngủ mỗi đêm');
  }
  const gym = D.gym.length > 0;
  return { f, miss, w: { kid, aer: a.aer, str: ds, day: s.day.min, heavy: today.some(i => (RP.of(i) || 0) >= (i.x.rpe ? 7 : 8.5)), strong: s.day.strong, gym, runner: D.runs.length > 0, low: a.aer < 75 } };
}
const line = p => { let m = 0, s = 0; for (const x of p) { const d = DAYS[x.a]; m += (d[2] ? 0 : d[1]) * x.m; s += d[2]; } return { aer: m, str: s }; };
export const planSum = line;
/** Lịch 7 ngày app tự xếp: dùng khi không có AI hoặc lịch AI không hợp lệ. Tập nặng xong thì hôm sau nhẹ. */
export function basePlan({ kid, gym, runner, low, strong }) {
  const S = { a: gym && !kid ? 'gym' : 'home', m: gym && !kid ? 60 : kid ? 30 : 20, r: low ? 4 : 5 }, w = m => ({ a: 'walk', m, r: 3 }), z = { a: 'stretch', m: 10, r: 2 };
  if (kid) return [w(60), { ...S, m: 60 }, w(60), { ...S, m: 60 }, w(60), { ...S, m: 60 }, w(60)];
  const c = runner && !low ? { a: 'run', m: 25, r: 5 } : w(low ? 25 : 35), p = [S, w(low ? 20 : 30), c, S, z, c, w(low ? 30 : 40)];
  return strong ? [...p.slice(1), p[0]] : p;
}
/** Lịch của AI chỉ được nhận khi đủ 7 ngày, bài có trong app, thời lượng hợp lý và không xếp hai ngày rất nặng liền nhau. */
export function goodPlan(p, w) {
  if (!Array.isArray(p) || p.length !== 7) return null;
  const o = p.map(x => ({ a: String(x?.bai || ''), m: Math.round(+x?.phut), r: Math.round(+x?.rpe) })), max = w.kid ? 60 : 90;
  for (const x of o) { if (!DAYS[x.a]) return null; if (x.a === 'rest') { x.m = 0; x.r = 0; } else if (!(x.m >= 5 && x.m <= max && x.r >= 1 && x.r <= 8)) return null; }
  if (w.heavy && o[0].r >= 7) return null;
  return o.some((x, i) => i && x.r >= 7 && o[i - 1].r >= 7) || (w.kid && o.some(x => x.a === 'gym')) ? null : o;
}

/* ---------- Kiểm tra câu chữ của AI ---------- */
const W1 = 'hai|ba|bốn|năm|sáu|bảy|bẩy|tám|chín|mười|chục|trăm|nghìn|ngàn|rưỡi|mươi|mốt|lăm|tư', U = 'ngày|hôm|buổi|phút|giờ|tiếng|giây|tuần|tháng|năm|đêm|km|cây|ki|rep|lần|hiệp|set|kg|ký|cân|bước|điểm|nhịp|bài|gam|calo|kcal|đơn vị|phần trăm|cái';
const WORDNUM = new RegExp(`(?:^|[^\\p{L}])(?:(?:${W1})(?:\\s+(?:${W1}))*\\s+(?:${U})|gấp\\s+(?:đôi|${W1})|(?:một\\s+)?nửa|phần\\s+trăm)(?=[^\\p{L}]|$)`, 'iu');
/** Trả { ok, text }: text là câu đã thay mã bằng số thật; ok = false khi câu có số tự viết hoặc mã lạ. */
export function fill(t, f) {
  t = String(t || '').replace(/[*#_`]+(?![a-z0-9_]*\}\})/gi, m => /_/.test(m) ? m : '').trim(); const bare = t.replace(/\{\{\s*[a-z0-9_]+\s*\}\}/gi, ' ø ');
  let ok = !!t && !/[\p{N}%{}]/u.test(bare) && !WORDNUM.test(bare);
  const text = t.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, k) => { const x = f[k.toLowerCase()]; if (!x) { ok = false; return ''; } return x[1]; });
  return { ok, text: text.replace(/\s+/g, ' ').replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()).slice(0, 500) };
}
const list = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x.trim()).slice(0, 4);
export function parse(raw, F) {
  let j; try { j = JSON.parse(raw.replace(/^```(?:json)?|```$/g, '').trim()); } catch { return { nx: [], lk: [], bad: ['Trả lời không phải JSON hợp lệ'], plan: null }; }
  const bad = [], go = v => list(v).map(t => { const r = fill(t, F.f); if (!r.ok) bad.push(t.slice(0, 200)); return r.ok ? r.text : ''; }).filter(Boolean);
  return { nx: go(j?.nhan_xet), lk: go(j?.loi_khuyen), bad, plan: goodPlan(j?.lich, F.w) };
}
export function prompt(F, { prof, tone, mem, past }, retry) {
  const kid = prof.age < 18;
  return `Bạn là bạn tập kiêm huấn luyện viên của người dùng app I-KHOE. Viết tiếng Việt.

GIỌNG VĂN (người dùng dặn, chỉ ảnh hưởng cách nói, trọng tâm và độ dài, không được làm trái QUY TẮC):
${tone}

QUY TẮC BẮT BUỘC:
1. Không bịa. Chỉ nói về những gì có trong SỐ LIỆU. Mục nào nằm trong THIẾU thì nói là chưa có số liệu hoặc bỏ qua, không đoán.
2. TUYỆT ĐỐI không tự viết con số nào, cả chữ số lẫn số viết bằng chữ (như "ba ngày", "hai buổi", "một nửa"). Muốn nêu số thì chèn mã trong ngoặc nhọn kép, ví dụ {{hn_diem}}. App sẽ thay mã bằng đúng cụm chữ ở cột "thay_bang", nên đừng viết lại đơn vị sau mã. Chỉ dùng mã có trong SỐ LIỆU.
3. Không đổi điểm, không chẩn đoán bệnh. Lời khuyên bám mốc WHO, CDC và ACSM có trong SỐ LIỆU; tăng dần từng ít một; tập nặng thì hôm sau nhẹ. Có đau hoặc bất thường thì khuyên nghỉ và đi khám.
4. NHỚ là điều người dùng tự ghi: tôn trọng khi xếp lịch.${kid ? '\n5. Người này dưới 18 tuổi: ưu tiên vui và an toàn, không nói về cân nặng, calo hay ăn kiêng.' : ''}

TRẢ VỀ đúng một JSON: {"nhan_xet":[2 đến 3 câu về hôm nay và xu hướng],"loi_khuyen":[2 câu về hướng tập tiếp theo],"lich":[đúng 7 phần tử, từ ngày mai, mỗi phần tử {"bai":mã bài,"phut":số,"rpe":số}]}
Riêng "lich" thì phut và rpe là số. Mã bài: ${Object.entries(DAYS).filter(([k]) => !(kid && k === 'gym')).map(([k, v]) => `${k} (${v[0]})`).join(', ')}. phut từ 5 đến ${kid ? 60 : 90}, rpe từ 1 đến 8 theo thang Foster (3 vừa, 5 nặng, 7 rất nặng); bai là rest thì phut và rpe bằng 0. Không xếp hai ngày rpe từ 7 trở lên liền nhau.

SỐ LIỆU: ${JSON.stringify(Object.fromEntries(Object.entries(F.f).filter(([k]) => !(kid && ['can', 'hn_kcal', 'hn_dam'].includes(k))).map(([k, [m, v]]) => [k, { nghia: m, thay_bang: v }])))}
THIẾU: ${JSON.stringify(F.miss)}
NGƯỜI TẬP: ${JSON.stringify({ tuoi: prof.age, gioi_tinh: prof.sex })}
NHỚ: ${JSON.stringify(mem)}
NHẬN XÉT CÁC NGÀY TRƯỚC (để không lặp lại, số trong đó đã cũ, không nhắc lại): ${JSON.stringify(past)}${retry?.length ? `\n\nLần trước các câu sau bị loại vì tự viết số hoặc dùng mã lạ. Viết lại toàn bộ, đúng quy tắc 2: ${JSON.stringify(retry)}` : ''}`;
}

/** c: { D(), N, h, dkey, save, render, tab(), toast, ico, go, items(), streak(), gemini, consent, info(): {weight,pr,food}, amountToday(a), sheet } */
export function create(c) {
  let on = false, err = '';
  const S = () => { const D = c.D(); return D.coach && D.coach.log ? D.coach : (D.coach = { mem: [], log: {}, prompt: '', health: true, ...D.coach }); };
  const prof = () => c.D().settings.profile, tone = () => S().prompt.trim() || style(prof());
  const key = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return c.dkey(d); }, today = () => key(0);
  function build() {
    const D = c.D(), s = S(), k = today(), W = D.watch, i = c.info(); let health = null, last = null;
    if (s.health && W?.on) { const z = Array.from({ length: 7 }, (_, n) => W.days[key(-n)]?.sleep).filter(Boolean); health = { ...W.days[k], sleep7: z.length ? z.reduce((a, b) => a + b, 0) / z.length : 0, sleepN: z.length }; }
    const pk = Object.keys(s.log).filter(d => d < k).sort().pop(), P = pk && s.log[pk].plan?.find(x => x.d === k); if (P && P.a !== 'rest') last = { text: `${DAYS[P.a][0].toLowerCase()} ${P.m} phút`, ok: c.didToday(P.a) };
    return facts({ D, items: c.items(), prof: prof(), streak: c.streak(), health, last, ...i });
  }
  const sig = F => JSON.stringify([F.f, F.miss]);
  async function scan() {
    if (on) return;
    c.consent(async () => {
      if (on) return; on = true; err = ''; const D = c.D(), s = S(), k = today(), F = build(); c.render();
      try {
        const ask = { prof: prof(), tone: tone().slice(0, 1500), mem: s.mem.map(m => m.x).slice(0, 30), past: Object.keys(s.log).filter(d => d < k).sort().slice(-5).map(d => ({ ngay: d, loi: [...s.log[d].nx, ...s.log[d].lk].join(' ').replace(/\p{N}+(?:[.,]\p{N}+)*/gu, '…') })) };
        const call = async r => parse(await c.gemini(prompt(F, ask, r), { json: true, max: 4000 }), F);
        let r = await call(); if (r.bad.length || !r.nx.length) { const r2 = await call(r.bad); if (r2.nx.length + r2.lk.length >= r.nx.length + r.lk.length) r = { ...r2, plan: r2.plan || r.plan }; }
        if (!r.nx.length) throw new Error('AI viết sai quy tắc số liệu nên app không hiển thị. Hãy thử lại.');
        s.log[k] = { t: Date.now(), nx: r.nx, lk: r.lk, ai: !!r.plan, plan: (r.plan || basePlan(F.w)).map((x, i) => ({ d: key(i + 1), ...x })), s: sig(F) };
        Object.keys(s.log).sort().slice(0, -60).forEach(d => delete s.log[d]); if (D === c.D()) c.save();
      } catch (e) { err = e.message; }
      on = false; if (c.D() && c.tab() === 'nx') c.render();
    });
  }
  const wd = d => { const x = new Date(d + 'T12:00'); return `${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const bar = (n, v, t, u) => `<div class="sp"><div class="top"><b>${n}</b><b>${nf(v, 0)}/${t} ${u}</b></div><div class="bar"><i style="width:${Math.min(100, v / t * 100)}%"></i></div></div>`;
  function planHTML(p, ai) {
    const q = line(p), kid = prof().age < 18;
    return `<h2>7 ngày tới</h2><div class="plan">${p.map(x => `<div><b>${wd(x.d)}</b><span>${DAYS[x.a][0]}</span><em>${x.m ? `${x.m} phút, RPE ${x.r}` : ''}</em></div>`).join('')}</div><p class="mut sm">${ai ? 'AI gợi ý' : 'App tự xếp'}. Cả lịch có ${nf(q.aer, 0)} phút sức bền quy đổi và ${q.str} ngày sức mạnh${kid ? '' : ', so với mốc 150 phút và 2 ngày mỗi tuần'}. Bạn đổi ngày hay giảm bớt đều được.</p>`;
  }
  function view() {
    const s = S(), F = build(), L = s.log[today()], old = L && L.s !== sig(F), key1 = !!c.D().settings.gemKey, P = L?.plan || basePlan(F.w).map((x, i) => ({ d: key(i + 1), ...x })), ago = Object.keys(s.log).filter(d => d < today()).sort().reverse().slice(0, 7);
    const say = L => L.nx.map(t => `<p>${c.h(t)}</p>`).join('');
    return `${L ? `<section class="tip g say">${say(L)}</section>${L.lk.length ? `<h2>Nên tập tiếp thế nào</h2><section class="tip say" style="margin-top:0">${L.lk.map(t => `<p>${c.h(t)}</p>`).join('')}</section>` : ''}` : `<section class="tip g"><p>AI đọc buổi tập hôm nay cùng toàn bộ lịch sử của bạn, rồi nhận xét và gợi ý hướng tập tiếp. Mọi con số do app tính, AI không được tự viết số.</p></section>`}
${old ? '<p class="mut sm">Bạn đã có số liệu mới sau lần quét này.</p>' : ''}${err ? `<p class="note" role="alert">Chưa nhận xét được: ${c.h(err)}</p>` : ''}
${L && !old && !err ? '' : `<button class="btn pri wide" id="nxGo" style="margin-top:14px" ${on ? 'disabled' : ''}>${on ? 'AI đang đọc…' : L ? 'Quét lại hôm nay' : 'Quét hôm nay'}</button>`}${key1 ? '' : '<p class="mut sm">Cần khoá Gemini miễn phí trong Cài đặt. Số liệu và lịch bên dưới vẫn dùng được khi chưa có khoá.</p>'}
${planHTML(P, L?.ai)}
<h2>Tuần này so với mốc</h2>${F.w.kid ? bar('Vận động hôm nay', F.w.day, 60, 'phút') + bar('Sức mạnh, 7 ngày', F.w.str, 3, 'ngày') : bar('Sức bền, 7 ngày', F.w.aer, 150, 'phút') + bar('Sức mạnh, 7 ngày', F.w.str, 2, 'ngày')}
<details class="how2"><summary>Số liệu app đã tính</summary><table>${Object.entries(F.f).filter(([k]) => !k.startsWith('m_')).map(([, [m, v]]) => `<tr><td class="mut">${c.h(m[0].toUpperCase() + m.slice(1))}</td><td><b>${c.h(v)}</b></td></tr>`).join('')}</table>${F.miss.length ? `<p class="mut sm" style="margin-top:10px">Còn thiếu: ${c.h(F.miss.join('; '))}.</p>` : ''}</details>
<details class="how2"><summary>AI được dặn những gì</summary><p>AI chỉ được chèn mã, app thay mã bằng số thật. Câu nào có số tự viết hoặc mã lạ thì app bắt AI viết lại, vẫn sai thì bỏ câu đó. Cách này chặn được số bịa; phần lời khuyên vẫn là ý của AI, không thay cho bác sĩ hay huấn luyện viên.</p><p>Tải tập bằng RPE nhân số phút, theo cách của Foster, chỉ tính buổi có chấm RPE cả buổi. Gym chấm theo từng set nên chỉ hiện RPE trung bình, không tính tải.</p></details>
${ago.length ? `<details class="how2"><summary>Nhận xét các ngày trước</summary>${ago.map(d => `<div class="sp say"><b>${wd(d)}</b>${say(s.log[d])}</div>`).join('')}</details>` : ''}
<button class="btn soft wide" data-go="nho" style="margin-top:12px">Bộ nhớ và lời dặn AI</button>
<div class="src">Nguồn: ${SRC.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(', ')}</div>`;
  }
  function memView() {
    const s = S(), n = Object.keys(s.log).length;
    return `<h2 style="margin-top:4px">Lời dặn riêng cho AI</h2><p class="mut sm">Prompt (câu lệnh) của bạn: đổi giọng nói, cách xưng hô, mục tiêu, độ dài. Điểm số và quy tắc không bịa số vẫn giữ nguyên.</p><textarea id="nhP" rows="6" maxlength="1500" aria-label="Lời dặn riêng cho AI">${c.h(tone())}</textarea><div class="grid" style="margin-top:10px"><button class="btn soft" id="nhD">Về mặc định</button><button class="btn pri" id="nhS">Lưu lời dặn</button></div>
<h2>Điều AI cần nhớ</h2><p class="mut sm">Ví dụ: đau gối trái, chỉ tập được buổi tối, muốn hít xà được nhiều hơn. AI đọc phần này mỗi lần quét.</p>${s.mem.map((m, i) => `<div class="mem"><p>${c.h(m.x)}</p><button class="ib del" data-md="${i}" aria-label="Xoá">✕</button></div>`).join('')}<form id="nhF" class="row" style="margin-top:10px"><input id="nhX" class="grow" maxlength="200" placeholder="Thêm một điều" aria-label="Điều AI cần nhớ"><button class="btn pri">Thêm</button></form>
<h2>Nhận xét đã lưu</h2><p class="mut">${n ? `AI nhớ ${n} ngày nhận xét, tối đa 60 ngày, để không lặp lại và để so việc đã khuyên với việc bạn đã tập.` : 'Chưa có nhận xét nào.'}</p>${n ? '<button class="btn danger wide" id="nhC">Xoá các nhận xét đã lưu</button>' : ''}
<h2>Số liệu gửi cho AI</h2><label class="sw"><input type="checkbox" id="nhH" ${s.health ? 'checked' : ''}>Bước chân, nhịp tim và giấc ngủ</label><p class="mut sm">Luôn gửi khi bạn bấm quét: tuổi, giới tính, buổi tập, RPE, điểm, cân nặng, kỷ lục, calo đã ghi và phần AI cần nhớ. Không gửi tên, ảnh, vị trí, Ghi chú. Google có thể dùng nội dung gửi qua gói miễn phí để cải thiện sản phẩm và có thể có người đọc.</p><div class="src">Nguồn: <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Điều khoản Gemini API</a></div>`;
  }
  function bind(t) {
    const q = s => document.querySelector(s), go = (s, f) => { const e = q(s); if (e) e.onclick = f; }, s = S();
    if (t === 'nx') return go('#nxGo', scan);
    go('#nhS', () => { const v = q('#nhP').value.trim(); s.prompt = v === style(prof()) ? '' : v; c.save(); c.toast('Đã lưu lời dặn'); c.render(); }); go('#nhD', () => { s.prompt = ''; c.save(); c.toast('Đã về mặc định'); c.render(); });
    q('#nhF').onsubmit = e => { e.preventDefault(); const x = q('#nhX').value.trim(); if (!x) return; s.mem.push({ x, t: Date.now() }); c.save(); c.render(); };
    document.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { s.mem.splice(+b.dataset.md, 1); c.save(); c.render(); });
    go('#nhC', () => { if (!confirm('Xoá các nhận xét AI đã lưu?')) return; s.log = {}; c.save(); c.render(); }); q('#nhH').onchange = e => { s.health = e.target.checked; c.save(); };
  }
  const card = () => { const L = S().log[today()]; return `<button class="lk" data-go="nx"><div class="ic tb">${c.art}</div><div><b>AI nhận xét</b><small class="cl">${L ? c.h(L.nx[0]) : 'Quét hôm nay, gợi ý 7 ngày tới'}</small></div><span class="go">${c.ico('back')}</span></button>`; };
  return { view, memView, bind, card };
}

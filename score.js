// I-KHOE: chấm điểm vận động trong ngày, thang 10. Tính trên máy, không cần mạng; AI chỉ viết lời nhận xét, không đổi điểm.
// Mốc lấy từ WHO 2020 và Physical Activity Guidelines for Americans (Bộ Y tế Hoa Kỳ, bản 2); cường độ theo 2024 Adult Compendium.
// Các nguồn này đặt mốc chủ yếu theo TUẦN và không có thang điểm ngày. Cách chia 6 + 2 + 2 điểm là của app.
export const SRC = [
  ['WHO, hướng dẫn vận động 2020', 'https://www.ncbi.nlm.nih.gov/books/NBK566048/'],
  ['CDC Hoa Kỳ, mức vận động theo tuổi', 'https://www.cdc.gov/physical-activity-basics/guidelines/'],
  ['2024 Adult Compendium, bảng MET', 'https://pacompendium.com/adult-compendium/']];
const STR = ['pushup', 'pullup', 'squat', 'situp', 'hang'];
const REP_SEC = 3;      // buổi tự điền chỉ có số rep: ước lượng 3 giây mỗi rep
const RUN_KMH = 8;      // buổi chạy tự điền không có thời gian: ước lượng 8 km/giờ
const CAP = 180;        // một buổi tính tối đa 3 giờ, phòng khi quên bấm kết thúc
const half = v => Math.round(v * 2) / 2, clamp = v => Math.max(0, Math.min(1, v));

/** Một mục lịch sử → { min, f, aer, str, reps, est }. f: 0 nhẹ (dưới 3 MET), 1 vừa (3 đến dưới 6), 2 mạnh (từ 6). */
export function rate(i) {
  const x = i.x, dur = Math.min(CAP, (x.dur || 0) / 60), o = { min: dur, f: 0, aer: false, str: false, reps: 0, est: false };
  if (i.k === 'runs') {
    const km = +x.km || 0; o.aer = true; o.est = !x.sec; o.min = Math.min(CAP, x.sec ? x.sec / 60 : km / RUN_KMH * 60);
    const v = o.min ? km / (o.min / 60) : 0; o.f = v >= 6.4 ? 2 : v >= 4.2 ? 1 : 0; // 6,4 km/giờ: 6,5 MET; 4,2 km/giờ: 3,3 MET
  } else if (i.k === 'gym') { // 3,5 MET. Buổi cũ không có thời gian: 3 phút mỗi set
    o.f = 1; o.str = true; if (!o.min) { o.est = true; o.min = Math.min(CAP, (x.ex || []).reduce((s, e) => s + (e.sets || []).filter(t => t.d).length, 0) * 3); }
  } else if (i.k === 'home') { o.f = 1; o.str = true; } // 3,8 MET
  else if (i.k === 'sessions' && STR.includes(x.type)) { // 3,8 MET
    const need = x.type === 'hang' ? (x.secs || 0) / 60 : (x.reps || 0) * REP_SEC / 60;
    o.f = 1; o.str = true; o.reps = x.reps || 0; if (!dur) { o.est = x.type !== 'hang'; o.min = need; }
  } else if (i.k === 'acts') {
    if (x.a === 'walk') { o.f = 1; o.aer = true; }          // 3,5 MET
    else if (x.a === 'cardio') { o.f = 2; o.aer = true; }   // nhảy dây 8,3 MET, đạp xe tại chỗ 6,8 MET
    else if (x.a === 'other') o.min = 0;                    // việc tự đặt: không biết cường độ
  }
  return o;
}

export const at = (t, n = 0) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
export function sum(items, a, b) {
  const s = { min: 0, aer: 0, vig: 0, str: 0, reps: 0, light: 0, est: false, n: 0 };
  for (const i of items) {
    if (i.t < a || i.t >= b) continue; const r = rate(i); s.n++;
    if (!r.f) { s.light += r.min; continue; }
    s.min += r.min * r.f; s.est = s.est || r.est; if (r.aer) { s.aer += r.min * r.f; if (r.f === 2) s.vig += r.min; }
    if (r.str) { s.str += r.min; s.reps += r.reps; }
  }
  s.strong = s.str >= 5 || s.reps >= 20; // đủ để tính là một ngày tập sức mạnh (quy ước của app)
  return s;
}
export const levelOf = p => p >= 9 ? 'Rất tốt' : p >= 7 ? 'Tốt' : p >= 5 ? 'Khá' : p >= 3 ? 'Cần thêm' : 'Ít vận động';

/** items: danh sách của histItems (buổi tại nhà đã gộp rep). t: một thời điểm bất kỳ trong ngày cần chấm. */
export function score(items, t, age) {
  const kid = age < 18, day = sum(items, at(t), at(t, 1)), W = Array.from({ length: 7 }, (_, k) => sum(items, at(t, k - 6), at(t, k - 5)));
  const T = kid ? { day: 60, str: 3 } : { day: 150 / 7, aer: 150, str: 2 };
  const aer = W.reduce((s, x) => s + x.aer, 0), vigD = W.filter(x => x.vig >= 5).length, strD = W.filter(x => x.strong).length;
  const parts = [
    { k: 'day', n: 'Vận động trong ngày', max: 6, p: half(6 * clamp(day.min / T.day)), v: day.min, t: T.day, u: 'phút quy đổi' },
    kid ? { k: 'aer', n: 'Sức bền mạnh, 7 ngày', max: 2, p: half(2 * clamp(vigD / 3)), v: vigD, t: 3, u: 'ngày' }
      : { k: 'aer', n: 'Sức bền, 7 ngày', max: 2, p: half(2 * clamp(aer / T.aer)), v: aer, t: T.aer, u: 'phút quy đổi' },
    { k: 'str', n: 'Sức mạnh, 7 ngày', max: 2, p: half(2 * clamp(strD / T.str)), v: strD, t: T.str, u: 'ngày' }];
  const total = parts.reduce((s, x) => s + x.p, 0);
  const rest = !day.min && parts[1].p >= 2 && parts[2].p >= 2;
  return { total, level: rest ? 'Ngày nghỉ' : day.min ? levelOf(total) : 'Chưa vận động', parts, day, kid, note: note(day, parts, kid, at(t) === at(Date.now())) };
}
// Một câu nhận xét có sẵn trên máy: nói việc đáng làm nhất tiếp theo
function note(day, [d, a, s], kid, now) {
  const left = Math.ceil(d.t - d.v - 1e-9), wk = a.p >= a.max && s.p >= s.max;
  if (!day.min && !now && !wk) return 'Ngày này chưa ghi vận động nào đủ mạnh để tính điểm.';
  if (!day.min) return wk ? 'Ngày nghỉ hợp lý: 7 ngày qua đã đủ cả sức bền lẫn sức mạnh.' : `Chưa có vận động đủ mạnh để tính điểm. Đi bộ nhanh ${kid ? 20 : 10} phút là một khởi đầu tốt.`;
  if (!now) return left > 0 ? `Có ${Math.round(d.v)} phút quy đổi, thiếu ${left} phút so với mốc trong ngày.` : `Đủ mốc trong ngày với ${Math.round(d.v)} phút quy đổi.`;
  if (left > 0) return `Đã có ${Math.round(d.v)} phút quy đổi. Thêm khoảng ${left} phút đi bộ nhanh là đủ mốc hôm nay.`;
  if (s.p < s.max) return `Đủ mốc hôm nay. Tuần này còn thiếu ${s.t - s.v} ngày tập sức mạnh.`;
  if (a.p < a.max) return kid ? `Đủ mốc hôm nay. Tuần này nên thêm ${a.t - a.v} ngày chạy hoặc nhảy dây.` : `Đủ mốc hôm nay. Tuần này nên thêm ${Math.ceil(a.t - a.v)} phút đi bộ nhanh, hoặc nửa số đó nếu chạy.`;
  return 'Đủ cả ba mốc: vận động trong ngày, sức bền và sức mạnh.';
}
/** Dấu vết số liệu của ngày, để biết lời nhận xét AI đã cũ hay chưa. */
export const sig = r => [r.total, r.day.n, Math.round(r.day.min), ...r.parts.map(p => Math.round(p.v))].join('|');
/** Lời nhắc gửi cho AI: chỉ số liệu tóm tắt, không tên, không ảnh, không vị trí, không tên việc tự đặt. */
export function prompt(r, acts, { age, sex }, today) {
  return `Bạn là huấn luyện viên vận động, nói tiếng Việt thân thiện. Điểm vận động của một ngày đã được tính sẵn theo mốc của WHO và Physical Activity Guidelines for Americans; KHÔNG chấm lại, KHÔNG đổi điểm, KHÔNG bịa số liệu. KHÔNG viết con số nào, cả chữ số lẫn số viết bằng chữ; app đã hiện số bên cạnh.
Viết đúng 2 câu ngắn, tối đa 45 từ, không chào, không gạch đầu dòng: câu 1 nhận xét điều làm tốt hoặc còn thiếu, câu 2 gợi ý một việc cụ thể cho ${today ? 'phần còn lại của hôm nay hoặc ngày mai' : 'ngày kế tiếp'}. Không chẩn đoán bệnh. Nếu hôm đó đã tập nặng thì ưu tiên nghỉ và vận động nhẹ.${r.kid ? ' Người này dưới 18 tuổi: ưu tiên vui, an toàn, không nói về cân nặng hay ăn kiêng.' : ''}
Dữ liệu: ${JSON.stringify({ tuoi: age, gioi_tinh: sex, diem: r.total, thang: 10, muc: r.level, thanh_phan: r.parts.map(p => ({ ten: p.n, diem: p.p, toi_da: p.max, dat: Math.round(p.v), moc: Math.round(p.t), don_vi: p.u })), bai_trong_ngay: acts, phut_nhe_khong_tinh: Math.round(r.day.light) })}`;
}

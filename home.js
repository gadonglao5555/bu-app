// I-KHOE — Tập tại nhà: thư viện bài không dụng cụ, thử thách 30 ngày tự tăng độ khó, bài nhanh có hẹn giờ.
// Phần này chỉ có dữ liệu và tính toán (không đụng giao diện), để app.js dựng màn hình.

// ---------- Thư viện bài tại nhà ----------
// k: 'rep' (đếm lần) hoặc 'time' (giây). easy/hard: bài dễ hơn/khó hơn.
// rps: giây ước tính cho 1 rep (để tính thời lượng buổi).
export const HX = {
  jjack: { n: 'Bật nhảy dang tay chân', en: 'Jumping Jacks', m: 'Toàn thân, tim mạch', k: 'time',
    how: ['Đứng thẳng, hai tay xuôi.', 'Bật nhảy dang hai chân rộng hơn vai, đồng thời vung hai tay lên cao.', 'Bật về tư thế đầu. Tiếp đất bằng mũi chân, gối hơi chùng.'],
    easy: 'stepjack' },
  stepjack: { n: 'Bước dang tay chân (không bật)', en: 'Step Jacks', m: 'Toàn thân, tim mạch nhẹ', k: 'time',
    how: ['Bước một chân sang ngang, đồng thời đưa hai tay lên cao.', 'Thu về rồi đổi bên. Không nhảy nên nhẹ cho gối.'],
    hard: 'jjack' },
  wallsit: { n: 'Ngồi dựa tường', en: 'Wall Sit', m: 'Đùi trước, mông', k: 'time',
    how: ['Lưng áp sát tường, hạ người tới khi đùi song song sàn.', 'Gối thẳng trên cổ chân, không vượt mũi chân.', 'Giữ nguyên, thở đều.'] },
  pushup: { n: 'Chống đẩy', en: 'Push-up', m: 'Ngực, tay sau, vai trước', k: 'rep', rps: 2.5,
    how: ['Hai tay rộng hơn vai một chút, người thẳng từ đầu tới gót.', 'Siết bụng và mông, hạ ngực gần sàn, khuỷu tay chếch khoảng 45° so với thân.', 'Đẩy lên tới khi tay duỗi thẳng. Không võng lưng, không chổng mông.'],
    easy: 'kneepush', hard: 'pushrot' },
  kneepush: { n: 'Chống đẩy gối', en: 'Knee Push-up', m: 'Ngực, tay sau', k: 'rep', rps: 2.3,
    how: ['Quỳ gối, hai tay chống rộng hơn vai.', 'Người thẳng từ đầu tới gối, siết bụng.', 'Hạ ngực gần sàn rồi đẩy lên.'],
    easy: 'inclinepush', hard: 'pushup' },
  inclinepush: { n: 'Chống đẩy tay lên ghế', en: 'Incline Push-up', m: 'Ngực, tay sau', k: 'rep', rps: 2.2,
    how: ['Chống hai tay lên mép ghế chắc chắn (hoặc bàn, bậc cầu thang).', 'Người thẳng, hạ ngực về mép ghế rồi đẩy lên.', 'Ghế càng thấp càng khó.'],
    hard: 'kneepush' },
  pushrot: { n: 'Chống đẩy xoay người', en: 'Push-up with Rotation', m: 'Ngực, vai, core chéo', k: 'rep', rps: 3.5,
    how: ['Chống đẩy một lần.', 'Lên tới đỉnh thì xoay người sang một bên, giơ một tay thẳng lên trần.', 'Về lại rồi chống đẩy tiếp, đổi bên.'],
    easy: 'pushup' },
  crunch: { n: 'Gập bụng ngắn', en: 'Crunch', m: 'Bụng', k: 'rep', rps: 2,
    how: ['Nằm ngửa, co gối, bàn chân đặt trên sàn.', 'Siết bụng, nâng vai và lưng trên khỏi sàn (không kéo cổ).', 'Hạ chậm xuống.'],
    hard: 'situp' },
  situp: { n: 'Gập bụng', en: 'Sit-up', m: 'Bụng, gập hông', k: 'rep', rps: 2.6,
    how: ['Nằm ngửa, co gối, móc chân dưới gầm giường nếu cần.', 'Cuộn người ngồi dậy, ngực hướng về gối.', 'Hạ lưng xuống chậm từng đốt.'],
    easy: 'crunch' },
  stepup: { n: 'Bước lên ghế', en: 'Step-up', m: 'Đùi trước, mông', k: 'time',
    how: ['Đứng trước ghế chắc chắn (không có bánh xe).', 'Đặt cả bàn chân lên ghế, đạp gót để đứng hẳn lên.', 'Bước xuống, đổi chân luân phiên.'] },
  bwsquat: { n: 'Squat', en: 'Bodyweight Squat', m: 'Đùi, mông', k: 'rep', rps: 2.2,
    how: ['Hai chân rộng bằng vai, mũi chân hơi mở.', 'Đẩy hông ra sau và hạ xuống như ngồi ghế, gối hướng theo mũi chân.', 'Hạ tới khi đùi song song sàn (hoặc thấp nhất bạn giữ được lưng thẳng) rồi đứng lên.'],
    easy: 'chairsquat', hard: 'jumpsquat' },
  chairsquat: { n: 'Squat ngồi chạm ghế', en: 'Box Squat', m: 'Đùi, mông', k: 'rep', rps: 2.6,
    how: ['Đứng trước ghế, hai chân rộng bằng vai.', 'Hạ hông ra sau tới khi mông chạm nhẹ ghế (không ngồi hẳn).', 'Đứng lên, đẩy qua gót chân.'],
    hard: 'bwsquat' },
  jumpsquat: { n: 'Squat bật nhảy', en: 'Jump Squat', m: 'Đùi, mông, sức bật', k: 'rep', rps: 2.4,
    how: ['Squat xuống như bình thường.', 'Bật mạnh lên khỏi sàn, vung tay.', 'Tiếp đất nhẹ bằng mũi chân rồi chùng gối ngay.'],
    easy: 'bwsquat' },
  chairdip: { n: 'Nhún tay sau trên ghế', en: 'Chair Dip', m: 'Tay sau, vai trước', k: 'rep', rps: 2.4,
    how: ['Ngồi mép ghế chắc chắn, hai tay chống mép ghế sát hông, trượt mông ra trước.', 'Gập khuỷu hạ người xuống tới khi tay trên gần song song sàn.', 'Duỗi tay đẩy lên. Gập gối để dễ hơn, duỗi chân để khó hơn.'] },
  plank: { n: 'Plank', en: 'Forearm Plank', m: 'Core, vai', k: 'time',
    how: ['Chống hai cẳng tay, khuỷu dưới vai.', 'Người thẳng từ đầu tới gót, siết bụng và mông.', 'Không võng lưng, không chổng mông. Thở đều.'],
    easy: 'kneeplank' },
  kneeplank: { n: 'Plank gối', en: 'Knee Plank', m: 'Core', k: 'time',
    how: ['Như plank nhưng tì gối xuống sàn.', 'Người thẳng từ đầu tới gối.'],
    hard: 'plank' },
  highknee: { n: 'Chạy nâng cao đùi tại chỗ', en: 'High Knees', m: 'Tim mạch, gập hông', k: 'time',
    how: ['Chạy tại chỗ, nâng gối lên ngang hông.', 'Đánh tay theo nhịp, tiếp đất bằng mũi chân.', 'Muốn nhẹ hơn thì đi nâng gối thay vì chạy.'] },
  lunge: { n: 'Bước chùng chân', en: 'Lunge', m: 'Đùi, mông', k: 'time',
    how: ['Bước một chân lên trước, hạ người tới khi hai gối vuông góc.', 'Gối sau gần chạm sàn, thân thẳng.', 'Đạp chân trước về tư thế đứng, đổi chân.'] },
  sideplank: { n: 'Plank nghiêng', en: 'Side Plank', m: 'Core bên, mông nhỡ', k: 'time', side: 1,
    how: ['Nằm nghiêng, chống cẳng tay dưới vai.', 'Nâng hông lên để người thẳng một đường.', 'Giữ, rồi đổi bên. Dễ hơn: tì gối dưới.'] },
  bridge: { n: 'Nâng hông', en: 'Glute Bridge', m: 'Mông, đùi sau', k: 'rep', rps: 2.4,
    how: ['Nằm ngửa, co gối, bàn chân rộng bằng hông.', 'Đạp gót, siết mông nâng hông lên tới khi vai – hông – gối thẳng.', 'Giữ 1 giây rồi hạ chậm.'] },
  mountain: { n: 'Leo núi', en: 'Mountain Climber', m: 'Core, tim mạch', k: 'time',
    how: ['Tư thế chống đẩy, tay dưới vai.', 'Kéo gối về phía ngực, luân phiên hai chân thật nhanh.', 'Giữ hông thấp, lưng phẳng.'] },
  legraise: { n: 'Nằm nâng chân', en: 'Lying Leg Raise', m: 'Bụng dưới', k: 'rep', rps: 2.8,
    how: ['Nằm ngửa, hai tay xuôi theo thân, lưng dưới ép sàn.', 'Giữ chân gần thẳng, nâng lên tới khi vuông góc với sàn.', 'Hạ chậm, không để lưng dưới cong lên.'],
    easy: 'crunch' },
  superman: { n: 'Siêu nhân', en: 'Superman', m: 'Lưng dưới, mông', k: 'rep', rps: 2.6,
    how: ['Nằm sấp, hai tay duỗi thẳng về trước.', 'Cùng lúc nâng tay, ngực và chân khỏi sàn.', 'Giữ 2 giây rồi hạ xuống. Nhìn xuống sàn để cổ thẳng.'] },
  birddog: { n: 'Duỗi tay chân chéo', en: 'Bird Dog', m: 'Core, lưng', k: 'time',
    how: ['Quỳ bốn điểm, tay dưới vai, gối dưới hông.', 'Duỗi một tay ra trước và chân đối diện ra sau, lưng phẳng.', 'Giữ 2 giây, thu về, đổi bên.'] },
  calfraise: { n: 'Nhón gót', en: 'Calf Raise', m: 'Bắp chân', k: 'rep', rps: 1.6,
    how: ['Đứng thẳng, có thể vịn tường.', 'Nhón cao lên mũi chân, giữ 1 giây.', 'Hạ gót chậm xuống sàn.'] },
  childpose: { n: 'Tư thế em bé (giãn lưng)', en: "Child's Pose", m: 'Lưng, hông, vai', k: 'time',
    how: ['Quỳ, ngồi lên gót chân.', 'Gập người về trước, hai tay duỗi trên sàn, trán chạm sàn.', 'Thở sâu, thả lỏng lưng.'] },
  hamstretch: { n: 'Ngồi gập người giãn đùi sau', en: 'Seated Hamstring Stretch', m: 'Đùi sau, lưng dưới', k: 'time',
    how: ['Ngồi duỗi thẳng hai chân.', 'Gập người từ hông, với tay về mũi chân, lưng thẳng.', 'Dừng ở mức căng nhẹ, không nhún.'] },
  quadstretch: { n: 'Đứng giãn đùi trước', en: 'Standing Quad Stretch', m: 'Đùi trước, gập hông', k: 'time', side: 1,
    how: ['Đứng vịn tường, co một chân ra sau, tay cầm cổ chân.', 'Kéo gót về phía mông, hai gối sát nhau, siết mông.', 'Giữ rồi đổi chân.'] },
};
export const hxName = id => HX[id] ? `${HX[id].n} (${HX[id].en})` : id;

// ---------- Bài nhanh (một buổi, hẹn giờ) ----------
export const SRC = {
  hict: ['Klika & Jordan 2013 — Tập vòng tròn cường độ cao bằng trọng lượng cơ thể (ACSM’s Health & Fitness Journal 17(3):8–13)', 'https://doi.org/10.1249/FIT.0b013e31828cb1e8'],
  acsm: ['ACSM 2009 — Mô hình tiến bộ trong tập kháng lực', 'https://pubmed.ncbi.nlm.nih.gov/19204579/'],
  who: ['WHO 2020 — Hướng dẫn vận động thể lực', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],
};
export const QUICK = [
  { id: 'q7', n: 'Toàn thân 7 phút', d: '12 bài × 30 giây, nghỉ 10 giây. Mức cao: lặp 2–3 vòng.', work: 30, rest: 10, src: ['hict'],
    ex: ['jjack', 'wallsit', 'pushup', 'crunch', 'stepup', 'bwsquat', 'chairdip', 'plank', 'highknee', 'lunge', 'pushrot', 'sideplank'],
    note: 'Theo bài 7 phút của Klika & Jordan (2013). Bài gốc cường độ cao: người mới, người có bệnh tim mạch, huyết áp hoặc đau khớp nên tập nhẹ hơn (dùng bài dễ) hoặc hỏi bác sĩ.' },
  { id: 'qcore', n: 'Bụng 8 phút', d: '8 bài × 40 giây, nghỉ 20 giây.', work: 40, rest: 20, src: ['acsm'],
    ex: ['crunch', 'plank', 'legraise', 'birddog', 'sideplank', 'mountain', 'superman', 'kneeplank'] },
  { id: 'qleg', n: 'Chân – mông 9 phút', d: '9 bài × 40 giây, nghỉ 20 giây.', work: 40, rest: 20, src: ['acsm'],
    ex: ['jjack', 'bwsquat', 'lunge', 'bridge', 'wallsit', 'calfraise', 'stepup', 'chairsquat', 'bridge'] },
  { id: 'qup', n: 'Thân trên 8 phút', d: '8 bài × 40 giây, nghỉ 20 giây. Có dùng ghế.', work: 40, rest: 20, src: ['acsm'],
    ex: ['jjack', 'inclinepush', 'chairdip', 'kneepush', 'superman', 'plank', 'pushup', 'childpose'] },
  { id: 'qstretch', n: 'Giãn cơ 5 phút', d: 'Sau buổi tập hoặc trước khi ngủ. 45 giây mỗi tư thế.', work: 45, rest: 5, src: ['who'],
    ex: ['childpose', 'hamstretch', 'quadstretch', 'quadstretch', 'birddog', 'childpose'] },
];

// ---------- Thử thách 30 ngày ----------
// Ngày 1, 11, 21, 30: kiểm tra (làm tối đa). Ngày chia hết cho 4: nghỉ. Còn lại: tập, khối lượng tăng dần trong mỗi 10 ngày.
// Sau mỗi buổi người tập chấm Dễ / Vừa / Khó → hệ số adj tự chỉnh ±7% (nguyên tắc tăng tiến của ACSM 2009).
export const CHAL = {
  push: { n: 'Chống đẩy 30 ngày', ic: '💪', d: 'Từ số rep hiện có, tăng dần tới khi làm được nhiều gấp rưỡi đến gấp đôi. Mỗi buổi 7–12 phút.', ex: 'pushup', rest: 60, src: ['acsm', 'who'] },
  squat: { n: 'Squat 30 ngày', ic: '🦵', d: 'Đùi và mông khoẻ hơn, đứng lên ngồi xuống nhẹ nhàng. Mỗi buổi 7–12 phút.', ex: 'bwsquat', rest: 45, src: ['acsm', 'who'] },
  core: { n: 'Bụng 30 ngày', ic: '🔥', d: 'Gập bụng + plank + nâng chân. Thời gian plank tăng dần. Mỗi buổi 8–12 phút.', ex: 'crunch', rest: 30, src: ['acsm'] },
  full: { n: 'Toàn thân 30 ngày (người mới)', ic: '⭐', d: 'Vòng tròn 6 bài, thời gian tập tăng dần mỗi tuần. Mỗi buổi 10–14 phút.', rest: 20, src: ['hict', 'acsm', 'who'] },
};
export const dayKind = d => (d === 1 || d === 11 || d === 21 || d === 30) ? 'test' : d % 4 === 0 ? 'rest' : 'train';
const trainIdx = d => { let j = 0; for (let x = d - 1; x >= 1 && dayKind(x) !== 'test'; x--) if (dayKind(x) === 'train') j++; return j; };
const R = Math.round, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WARM = { push: [['jjack', 30], ['inclinepush', 30, 't']], squat: [['jjack', 30], ['calfraise', 30, 't']], core: [['jjack', 30], ['birddog', 30]], full: [['jjack', 30], ['highknee', 20]] };
const COOL = { push: [['childpose', 40]], squat: [['quadstretch', 30], ['hamstretch', 40]], core: [['childpose', 40]], full: [['hamstretch', 30], ['childpose', 30]] };
const FULL_A = ['bwsquat', 'kneepush', 'bridge', 'plank', 'mountain', 'superman'], FULL_B = ['lunge', 'inclinepush', 'crunch', 'sideplank', 'highknee', 'birddog'];
const vary = (id, adj) => adj < 0.9 ? (HX[id].easy || id) : adj > 1.18 ? (HX[id].hard || id) : id;

// st = { id, var, M, T, adj } — M: số rep tối đa ở lần kiểm tra gần nhất, T: giây plank tối đa (thử thách bụng)
export function chalDay(st, d) {
  const C = CHAL[st.id], kind = st.id === 'full' && dayKind(d) === 'test' ? 'train' : dayKind(d), steps = [], adj = st.adj || 1;
  const exMain = st.var || C.ex;
  const W = (WARM[st.id] || []).map(([ex, s, t]) => ({ ex, secs: s, tag: 'Khởi động' }));
  const Co = (COOL[st.id] || []).map(([ex, s]) => ({ ex, secs: s, tag: 'Giãn cơ' }));
  if (kind === 'rest') return { kind, d, steps: [], est: 0, sum: 'Nghỉ hồi phục. Đi bộ nhẹ 15–20 phút hoặc giãn cơ 5 phút nếu muốn.' };
  const push = (s, r) => { steps.push(s); if (r) steps.push({ rest: r }); };
  W.forEach(s => push(s, 10));
  let sum = '';
  if (kind === 'test') {
    if (st.id === 'core') { push({ ex: 'crunch', test: 'M', tag: 'Kiểm tra' }, 60); push({ ex: 'plank', test: 'T', tag: 'Kiểm tra' }, 0); sum = 'Kiểm tra: gập bụng tối đa, rồi plank lâu nhất có thể.'; }
    else { push({ ex: exMain, test: 'M', tag: 'Kiểm tra' }, 0); sum = `Kiểm tra: ${HX[exMain].n.toLowerCase()} nhiều nhất có thể trong 1 lần, đúng kỹ thuật.`; }
  } else if (st.id === 'full') {
    const wk = Math.min(3, Math.floor((d - 1) / 7)), work = clamp(R([25, 30, 35, 40][wk] * adj / 5) * 5, 20, 50), rest = Math.max(15, 60 - work);
    const list = (trainIdx(d) % 2 ? FULL_B : FULL_A).map(id => vary(id, adj));
    for (let r = 1; r <= 2; r++) list.forEach((ex, i) => push({ ex, secs: work, tag: `Vòng ${r}/2` }, i === list.length - 1 && r === 2 ? 0 : (i === list.length - 1 ? 60 : rest)));
    sum = `2 vòng × 6 bài, mỗi bài ${work} giây, nghỉ ${rest} giây.`;
  } else {
    const j = trainIdx(d), m = (1 + 0.05 * j) * adj;
    if (st.id === 'core') {
      const M = Math.max(5, st.M || 10), T = Math.max(15, st.T || 30);
      const cr = Math.max(4, R(M * 0.6 * m)), pl = clamp(R(T * 0.6 * m / 5) * 5, 10, 240), lr = Math.max(4, R(M * 0.35 * m));
      for (let s = 1; s <= 3; s++) { push({ ex: 'crunch', reps: cr, set: s, of: 3 }, C.rest); push({ ex: s === 3 ? 'sideplank' : 'plank', secs: pl, set: s, of: 3 }, C.rest); }
      push({ ex: 'legraise', reps: lr, set: 1, of: 2 }, C.rest); push({ ex: 'legraise', reps: lr, set: 2, of: 2 }, 0);
      sum = `Gập bụng 3×${cr}, plank 3×${pl} giây, nâng chân 2×${lr}.`;
    } else {
      const M = Math.max(2, st.M || 5), rr = [0.5, 0.6, 0.5, 0.5], last = Math.max(2, R(M * 0.55 * m));
      const reps = rr.map(r => Math.max(1, R(M * r * m)));
      reps.forEach((x, i) => push({ ex: exMain, reps: x, set: i + 1, of: 5 }, C.rest));
      push({ ex: exMain, reps: last, max: true, set: 5, of: 5 }, 0);
      sum = `5 set ${HX[exMain].n.toLowerCase()}: ${reps.join(' · ')} · ${last}+ (set cuối cố làm thêm).`;
    }
  }
  steps.push({ rest: 15 }); Co.forEach((s, i) => push(s, i === Co.length - 1 ? 0 : 5));
  return { kind, d, steps, est: estimate(steps), sum };
}
export function quickPlan(q, rounds = 1, adj = 1) {
  const steps = [];
  for (let r = 1; r <= rounds; r++) q.ex.forEach((id, i) => {
    const ex = vary(id, adj); steps.push({ ex, secs: q.work, tag: rounds > 1 ? `Vòng ${r}/${rounds}` : '' });
    if (!(r === rounds && i === q.ex.length - 1)) steps.push({ rest: i === q.ex.length - 1 ? 60 : q.rest });
  });
  return { kind: 'quick', steps, est: estimate(steps), sum: q.d };
}
export function estimate(steps) { return steps.reduce((a, s) => a + (s.rest || s.secs || (s.reps ? s.reps * (HX[s.ex].rps || 2.5) + 5 : s.test ? 60 : 0)), 0); }

// Kết quả kiểm tra → cập nhật mức nền và biến thể (chống đẩy gối ↔ chống đẩy thường)
export function applyTest(st, M, T) {
  const o = { ...st, adj: 1 };
  if (M != null) o.M = M; if (T != null) o.T = T;
  let note = '';
  if (st.id === 'push') {
    const cur = st.var || 'pushup';
    if (cur === 'pushup' && M < 3) { o.var = 'kneepush'; o.M = M < 1 ? 8 : Math.max(5, M * 4); note = 'Chuyển sang chống đẩy gối cho đợt này. Lần kiểm tra sau thử lại chống đẩy thường.'; }
    else if (cur === 'kneepush' && M >= 20) { o.var = 'pushup'; o.M = Math.max(3, R(M * 0.3)); note = 'Giỏi! Đợt tới chuyển lên chống đẩy thường.'; }
  }
  if (st.id === 'squat' && (st.var || 'bwsquat') === 'bwsquat' && M >= 60) { o.var = 'jumpsquat'; o.M = Math.max(8, R(M * 0.3)); note = 'Rất khoẻ! Đợt tới chuyển sang squat bật nhảy.'; }
  return { st: o, note };
}
export const RATE = { easy: ['Dễ', 1.07], ok: ['Vừa', 1], hard: ['Khó', 0.93] };
export const rateAdj = (adj, r) => clamp((adj || 1) * (RATE[r] ? RATE[r][1] : 1), 0.7, 1.45);

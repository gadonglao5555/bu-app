// SKHOE — Tập tại nhà: thư viện bài không dụng cụ, hình động người que (tự vẽ), thử thách 30 ngày tự tăng độ khó, bài nhanh có hẹn giờ.
// Phần này chỉ có dữ liệu và tính toán (không đụng giao diện), để app.js dựng màn hình.

// ---------- Hình người que ----------
// Mỗi tư thế là các góc tuyệt đối (độ; 0 = sang phải, 90 = xuống dưới, -90 = lên trên):
// t: hông → cổ, a1/a2: cánh tay trên/cẳng tay, l1/l2: đùi/cẳng chân; b-hậu tố là tay/chân phía xa (vẽ nhạt).
// p: vị trí hông [x, y]; nếu không có fix thì tự hạ cho điểm thấp nhất chạm sàn. toe: góc bàn chân (null = không vẽ).
const L = { t: 28, hd: 9, a1: 14, a2: 13, l1: 17, l2: 17, toe: 5 };
const FLOOR = 86;
const P = (deg, len) => [Math.cos(deg * Math.PI / 180) * len, Math.sin(deg * Math.PI / 180) * len];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export function joints(o) {
  const pp = o.p || [60, 52];
  const Pp = [pp[0], pp[1]], N = add(Pp, P(o.t, L.t)), H = add(N, P(o.ht ?? o.t, L.hd));
  const E = add(N, P(o.a1, L.a1)), W = add(E, P(o.a2, L.a2));
  const E2 = add(N, P(o.a1b ?? o.a1, L.a1)), W2 = add(E2, P(o.a2b ?? o.a2, L.a2));
  const K = add(Pp, P(o.l1, L.l1)), F = add(K, P(o.l2, L.l2));
  const K2 = add(Pp, P(o.l1b ?? o.l1, L.l1)), F2 = add(K2, P(o.l2b ?? o.l2, L.l2));
  const toe = o.toe === null ? null : (o.toe ?? 0);
  const T = toe === null ? null : add(F, P(toe, L.toe)), T2 = toe === null ? null : add(F2, P(o.toeb ?? toe, L.toe));
  const J = { H, N, E, W, E2, W2, P: Pp, K, F, K2, F2, T, T2 };
  if (!o.fix) { // hạ xuống sàn
    const ys = [N, E, W, E2, W2, Pp, K, F, K2, F2, T, T2].filter(Boolean).map(v => v[1]);
    const dy = FLOOR - 2.5 - Math.max(...ys);
    for (const k in J) if (J[k]) J[k] = [J[k][0], J[k][1] + dy];
  }
  if (J.H[1] > FLOOR - 6) J.H = [J.H[0], FLOOR - 6];
  return J;
}
const lerp = (a, b, k) => a + (b - a) * k;
// Nội suy góc (đi đường ngắn nhất)
const lerpA = (a, b, k) => { let d = ((b - a + 540) % 360) - 180; return a + d * k; };
export function mix(A, B, k) {
  const o = { ...A };
  for (const key of ['t', 'ht', 'a1', 'a2', 'a1b', 'a2b', 'l1', 'l2', 'l1b', 'l2b', 'toe', 'toeb']) {
    const a = A[key] ?? (key.endsWith('b') ? A[key.slice(0, -1)] : key === 'ht' ? A.t : undefined), b = B[key] ?? (key.endsWith('b') ? B[key.slice(0, -1)] : key === 'ht' ? B.t : undefined);
    if (a == null || b == null) continue; o[key] = lerpA(a, b, k);
  }
  if (A.toe === null) o.toe = null;
  o.p = [lerp(A.p[0], B.p[0], k), lerp(A.p[1], B.p[1], k)]; o.fix = A.fix;
  return o;
}
const ln = (a, b, c, w) => a && b ? `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` : '';
export function figureSVG(J, props = []) {
  const far = 'var(--mut)', ink = 'var(--ink)', acc = 'var(--red)';
  const pr = props.map(p => p.k === 'wall' ? `<rect x="${p.x}" y="8" width="5" height="${FLOOR - 8}" fill="var(--line)"/>`
    : p.k === 'box' ? `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${FLOOR - p.y}" rx="2" fill="var(--line)"/>` : '').join('');
  return `${pr}<line x1="4" y1="${FLOOR}" x2="116" y2="${FLOOR}" stroke="var(--line)" stroke-width="2"/>`
    + ln(J.N, J.E2, far, 4.5) + ln(J.E2, J.W2, far, 4.5) + ln(J.P, J.K2, far, 5) + ln(J.K2, J.F2, far, 5) + ln(J.F2, J.T2, far, 4)
    + ln(J.P, J.N, ink, 6.5) + ln(J.P, J.K, ink, 5.5) + ln(J.K, J.F, ink, 5.5) + ln(J.F, J.T, ink, 4.5)
    + ln(J.N, J.E, acc, 5) + ln(J.E, J.W, acc, 5)
    + `<circle cx="${J.H[0].toFixed(1)}" cy="${J.H[1].toFixed(1)}" r="6" fill="${ink}"/>`;
}

// ---------- Thư viện bài tại nhà ----------
// k: 'rep' (đếm lần) hoặc 'time' (giây). sec: thời gian 1 nhịp hình động. easy/hard: bài dễ hơn/khó hơn.
// rps: giây ước tính cho 1 rep (để tính thời lượng buổi).
const STAND = { t: -90, a1: 90, a2: 90, l1: 90, l2: 90 };
export const HX = {
  jjack: { n: 'Bật nhảy dang tay chân', en: 'Jumping Jacks', m: 'Toàn thân, tim mạch', k: 'time', sec: 1,
    how: ['Đứng thẳng, hai tay xuôi.', 'Bật nhảy dang hai chân rộng hơn vai, đồng thời vung hai tay lên cao.', 'Bật về tư thế đầu. Tiếp đất bằng mũi chân, gối hơi chùng.'],
    easy: 'stepjack', A: { p: [60, 52], t: -90, a1: 100, a2: 100, a1b: 80, a2b: 80, l1: 95, l2: 95, l1b: 85, l2b: 85, toe: null }, B: { p: [60, 52], t: -90, a1: -130, a2: -120, a1b: -50, a2b: -60, l1: 112, l2: 112, l1b: 68, l2b: 68, toe: null } },
  stepjack: { n: 'Bước dang tay chân (không bật)', en: 'Step Jacks', m: 'Toàn thân, tim mạch nhẹ', k: 'time', sec: 1.4,
    how: ['Bước một chân sang ngang, đồng thời đưa hai tay lên cao.', 'Thu về rồi đổi bên. Không nhảy nên nhẹ cho gối.'],
    hard: 'jjack', A: { p: [60, 52], t: -90, a1: 100, a2: 100, a1b: 80, a2b: 80, l1: 95, l2: 95, l1b: 85, l2b: 85, toe: null }, B: { p: [60, 52], t: -90, a1: -130, a2: -120, a1b: -50, a2b: -60, l1: 95, l2: 95, l1b: 62, l2b: 62, toe: null } },
  wallsit: { n: 'Ngồi dựa tường', en: 'Wall Sit', m: 'Đùi trước, mông', k: 'time', sec: 3,
    how: ['Lưng áp sát tường, hạ người tới khi đùi song song sàn.', 'Gối thẳng trên cổ chân, không vượt mũi chân.', 'Giữ nguyên, thở đều.'],
    props: [{ k: 'wall', x: 33 }], A: { p: [42, 70], fix: 1, t: -90, a1: 62, a2: 18, l1: 0, l2: 90 }, B: { p: [42, 70], fix: 1, t: -91, a1: 60, a2: 16, l1: 0, l2: 90 } },
  pushup: { n: 'Chống đẩy', en: 'Push-up', m: 'Ngực, tay sau, vai trước', k: 'rep', sec: 2, rps: 2.5,
    how: ['Hai tay rộng hơn vai một chút, người thẳng từ đầu tới gót.', 'Siết bụng và mông, hạ ngực gần sàn, khuỷu tay chếch khoảng 45° so với thân.', 'Đẩy lên tới khi tay duỗi thẳng. Không võng lưng, không chổng mông.'],
    easy: 'kneepush', hard: 'pushrot', A: { p: [52, 0], t: -25, a1: 100, a2: 100, l1: 155, l2: 155, toe: 90 }, B: { p: [50, 0], t: -8, a1: 200, a2: 75, l1: 172, l2: 172, toe: 90 } },
  kneepush: { n: 'Chống đẩy gối', en: 'Knee Push-up', m: 'Ngực, tay sau', k: 'rep', sec: 2, rps: 2.3,
    how: ['Quỳ gối, hai tay chống rộng hơn vai.', 'Người thẳng từ đầu tới gối, siết bụng.', 'Hạ ngực gần sàn rồi đẩy lên.'],
    easy: 'inclinepush', hard: 'pushup', A: { p: [56, 0], t: -32, a1: 100, a2: 100, l1: 140, l2: 180, toe: 180 }, B: { p: [54, 0], t: -12, a1: 200, a2: 75, l1: 162, l2: 180, toe: 180 } },
  inclinepush: { n: 'Chống đẩy tay lên ghế', en: 'Incline Push-up', m: 'Ngực, tay sau', k: 'rep', sec: 2, rps: 2.2,
    how: ['Chống hai tay lên mép ghế chắc chắn (hoặc bàn, bậc cầu thang).', 'Người thẳng, hạ ngực về mép ghế rồi đẩy lên.', 'Ghế càng thấp càng khó.'],
    hard: 'kneepush', props: [{ k: 'box', x: 72, y: 66, w: 26 }], A: { p: [52, 58], fix: 1, t: -42, a1: 97, a2: 97, l1: 138, l2: 138, toe: 90 }, B: { p: [50, 62], fix: 1, t: -26, a1: 205, a2: 78, l1: 150, l2: 150, toe: 90 } },
  pushrot: { n: 'Chống đẩy xoay người', en: 'Push-up with Rotation', m: 'Ngực, vai, core chéo', k: 'rep', sec: 2.4, rps: 3.5,
    how: ['Chống đẩy một lần.', 'Lên tới đỉnh thì xoay người sang một bên, giơ một tay thẳng lên trần.', 'Về lại rồi chống đẩy tiếp, đổi bên.'],
    easy: 'pushup', A: { p: [50, 0], t: -8, a1: 200, a2: 75, l1: 172, l2: 172, toe: 90 }, B: { p: [52, 0], t: -25, a1: 100, a2: 100, a1b: -95, a2b: -95, l1: 155, l2: 155, toe: 90 } },
  crunch: { n: 'Gập bụng ngắn', en: 'Crunch', m: 'Bụng', k: 'rep', sec: 1.8, rps: 2,
    how: ['Nằm ngửa, co gối, bàn chân đặt trên sàn.', 'Siết bụng, nâng vai và lưng trên khỏi sàn (không kéo cổ).', 'Hạ chậm xuống.'],
    hard: 'situp', A: { p: [66, 0], t: 180, a1: 5, a2: 5, l1: -50, l2: 50 }, B: { p: [66, 0], t: -152, ht: -150, a1: -12, a2: -12, l1: -50, l2: 50 } },
  situp: { n: 'Gập bụng', en: 'Sit-up', m: 'Bụng, gập hông', k: 'rep', sec: 2.4, rps: 2.6,
    how: ['Nằm ngửa, co gối, móc chân dưới gầm giường nếu cần.', 'Cuộn người ngồi dậy, ngực hướng về gối.', 'Hạ lưng xuống chậm từng đốt.'],
    easy: 'crunch', A: { p: [64, 0], t: 180, a1: -10, a2: -10, l1: -50, l2: 50 }, B: { p: [64, 0], t: -112, a1: -20, a2: -5, l1: -50, l2: 50 } },
  stepup: { n: 'Bước lên ghế', en: 'Step-up', m: 'Đùi trước, mông', k: 'time', sec: 2.2,
    how: ['Đứng trước ghế chắc chắn (không có bánh xe).', 'Đặt cả bàn chân lên ghế, đạp gót để đứng hẳn lên.', 'Bước xuống, đổi chân luân phiên.'],
    props: [{ k: 'box', x: 58, y: 73, w: 28 }], A: { p: [52, 52], fix: 1, t: -86, a1: 75, a2: 75, a1b: 105, a2b: 100, l1: 15, l2: 95, l1b: 95, l2b: 90 }, B: { p: [66, 39], fix: 1, t: -86, a1: 105, a2: 100, a1b: 75, a2b: 75, l1: 90, l2: 90, l1b: 110, l2b: 100 } },
  bwsquat: { n: 'Squat', en: 'Bodyweight Squat', m: 'Đùi, mông', k: 'rep', sec: 2.2, rps: 2.2,
    how: ['Hai chân rộng bằng vai, mũi chân hơi mở.', 'Đẩy hông ra sau và hạ xuống như ngồi ghế, gối hướng theo mũi chân.', 'Hạ tới khi đùi song song sàn (hoặc thấp nhất bạn giữ được lưng thẳng) rồi đứng lên.'],
    easy: 'chairsquat', hard: 'jumpsquat', A: { p: [58, 0], ...STAND, t: -88, a1: 80, a2: 80 }, B: { p: [47, 0], t: -52, a1: -8, a2: -8, l1: 5, l2: 110 } },
  chairsquat: { n: 'Squat ngồi chạm ghế', en: 'Box Squat', m: 'Đùi, mông', k: 'rep', sec: 2.6, rps: 2.6,
    how: ['Đứng trước ghế, hai chân rộng bằng vai.', 'Hạ hông ra sau tới khi mông chạm nhẹ ghế (không ngồi hẳn).', 'Đứng lên, đẩy qua gót chân.'],
    hard: 'bwsquat', props: [{ k: 'box', x: 22, y: 62, w: 24 }], A: { p: [50, 0], ...STAND, t: -88, a1: 80, a2: 80 }, B: { p: [40, 0], t: -58, a1: -5, a2: -5, l1: 10, l2: 105 } },
  jumpsquat: { n: 'Squat bật nhảy', en: 'Jump Squat', m: 'Đùi, mông, sức bật', k: 'rep', sec: 1.6, rps: 2.4,
    how: ['Squat xuống như bình thường.', 'Bật mạnh lên khỏi sàn, vung tay.', 'Tiếp đất nhẹ bằng mũi chân rồi chùng gối ngay.'],
    easy: 'bwsquat', A: { p: [47, 0], t: -52, a1: 20, a2: 20, l1: 5, l2: 110 }, B: { p: [58, 44], fix: 1, t: -90, a1: -110, a2: -100, l1: 88, l2: 92, toe: 50 } },
  chairdip: { n: 'Nhún tay sau trên ghế', en: 'Chair Dip', m: 'Tay sau, vai trước', k: 'rep', sec: 2.2, rps: 2.4,
    how: ['Ngồi mép ghế chắc chắn, hai tay chống mép ghế sát hông, trượt mông ra trước.', 'Gập khuỷu hạ người xuống tới khi tay trên gần song song sàn.', 'Duỗi tay đẩy lên. Gập gối để dễ hơn, duỗi chân để khó hơn.'],
    props: [{ k: 'box', x: 26, y: 66, w: 24 }], A: { p: [52.8, 67], fix: 1, t: -95, a1: 95, a2: 95, l1: 10, l2: 80 }, B: { p: [52.4, 77], fix: 1, t: -95, a1: 145, a2: 43, l1: -25, l2: 74 } },
  plank: { n: 'Plank', en: 'Forearm Plank', m: 'Core, vai', k: 'time', sec: 3,
    how: ['Chống hai cẳng tay, khuỷu dưới vai.', 'Người thẳng từ đầu tới gót, siết bụng và mông.', 'Không võng lưng, không chổng mông. Thở đều.'],
    easy: 'kneeplank', A: { p: [52, 0], t: -12, a1: 95, a2: 0, l1: 168, l2: 168, toe: 90 }, B: { p: [52, 0], t: -13, a1: 95, a2: 0, l1: 167, l2: 167, toe: 90 } },
  kneeplank: { n: 'Plank gối', en: 'Knee Plank', m: 'Core', k: 'time', sec: 3,
    how: ['Như plank nhưng tì gối xuống sàn.', 'Người thẳng từ đầu tới gối.'],
    hard: 'plank', A: { p: [56, 0], t: -16, a1: 95, a2: 0, l1: 158, l2: 180, toe: 180 }, B: { p: [56, 0], t: -17, a1: 95, a2: 0, l1: 157, l2: 180, toe: 180 } },
  highknee: { n: 'Chạy nâng cao đùi tại chỗ', en: 'High Knees', m: 'Tim mạch, gập hông', k: 'time', sec: 0.8,
    how: ['Chạy tại chỗ, nâng gối lên ngang hông.', 'Đánh tay theo nhịp, tiếp đất bằng mũi chân.', 'Muốn nhẹ hơn thì đi nâng gối thay vì chạy.'],
    A: { p: [60, 0], t: -88, a1: 60, a2: -40, a1b: 120, a2b: 95, l1: -5, l2: 90, l1b: 90, l2b: 92 }, B: { p: [60, 0], t: -88, a1: 120, a2: 95, a1b: 60, a2b: -40, l1: 90, l2: 92, l1b: -5, l2b: 90 } },
  lunge: { n: 'Bước chùng chân', en: 'Lunge', m: 'Đùi, mông', k: 'time', sec: 2.4,
    how: ['Bước một chân lên trước, hạ người tới khi hai gối vuông góc.', 'Gối sau gần chạm sàn, thân thẳng.', 'Đạp chân trước về tư thế đứng, đổi chân.'],
    A: { p: [58, 0], ...STAND, l1: 86, l1b: 94 }, B: { p: [54, 0], t: -90, a1: 90, a2: 90, l1: 0, l2: 90, l1b: 115, l2b: 170, toeb: 90 } },
  sideplank: { n: 'Plank nghiêng', en: 'Side Plank', m: 'Core bên, mông nhỡ', k: 'time', sec: 3, side: 1,
    how: ['Nằm nghiêng, chống cẳng tay dưới vai.', 'Nâng hông lên để người thẳng một đường.', 'Giữ, rồi đổi bên. Dễ hơn: tì gối dưới.'],
    A: { p: [52, 0], t: -22, a1: 95, a2: 0, a1b: -90, a2b: -90, l1: 158, l2: 158, toe: null }, B: { p: [52, 0], t: -26, a1: 95, a2: 0, a1b: -90, a2b: -90, l1: 154, l2: 154, toe: null } },
  bridge: { n: 'Nâng hông', en: 'Glute Bridge', m: 'Mông, đùi sau', k: 'rep', sec: 2.4, rps: 2.4,
    how: ['Nằm ngửa, co gối, bàn chân rộng bằng hông.', 'Đạp gót, siết mông nâng hông lên tới khi vai – hông – gối thẳng.', 'Giữ 1 giây rồi hạ chậm.'],
    A: { p: [64, 0], t: 180, a1: 0, a2: 0, l1: -50, l2: 50 }, B: { p: [64, 0], t: 160, ht: 175, a1: 5, a2: 0, l1: -20, l2: 85 } },
  mountain: { n: 'Leo núi', en: 'Mountain Climber', m: 'Core, tim mạch', k: 'time', sec: 0.9,
    how: ['Tư thế chống đẩy, tay dưới vai.', 'Kéo gối về phía ngực, luân phiên hai chân thật nhanh.', 'Giữ hông thấp, lưng phẳng.'],
    A: { p: [52, 0], t: -25, a1: 100, a2: 100, l1: 60, l2: 165, l1b: 155, l2b: 155, toe: 90 }, B: { p: [52, 0], t: -25, a1: 100, a2: 100, l1: 155, l2: 155, l1b: 60, l2b: 165, toe: 90 } },
  legraise: { n: 'Nằm nâng chân', en: 'Lying Leg Raise', m: 'Bụng dưới', k: 'rep', sec: 2.6, rps: 2.8,
    how: ['Nằm ngửa, hai tay xuôi theo thân, lưng dưới ép sàn.', 'Giữ chân gần thẳng, nâng lên tới khi vuông góc với sàn.', 'Hạ chậm, không để lưng dưới cong lên.'],
    easy: 'crunch', A: { p: [58, 0], t: 180, a1: 0, a2: 0, l1: 0, l2: 0, toe: -80 }, B: { p: [58, 0], t: 180, a1: 0, a2: 0, l1: -80, l2: -82, toe: 0 } },
  superman: { n: 'Siêu nhân', en: 'Superman', m: 'Lưng dưới, mông', k: 'rep', sec: 2.4, rps: 2.6,
    how: ['Nằm sấp, hai tay duỗi thẳng về trước.', 'Cùng lúc nâng tay, ngực và chân khỏi sàn.', 'Giữ 2 giây rồi hạ xuống. Nhìn xuống sàn để cổ thẳng.'],
    A: { p: [50, 0], t: 0, a1: 0, a2: 0, l1: 180, l2: 180, toe: 90 }, B: { p: [50, 0], t: -12, a1: -15, a2: -15, l1: 190, l2: 192, toe: 100 } },
  birddog: { n: 'Duỗi tay chân chéo', en: 'Bird Dog', m: 'Core, lưng', k: 'time', sec: 2.6,
    how: ['Quỳ bốn điểm, tay dưới vai, gối dưới hông.', 'Duỗi một tay ra trước và chân đối diện ra sau, lưng phẳng.', 'Giữ 2 giây, thu về, đổi bên.'],
    A: { p: [44, 0], t: 0, a1: 90, a2: 90, l1: 90, l2: 180, toe: 180 }, B: { p: [44, 0], t: 0, a1: 90, a2: 90, a1b: -5, a2b: -5, l1: 90, l2: 180, l1b: 180, l2b: 180, toe: 180, toeb: 90 } },
  calfraise: { n: 'Nhón gót', en: 'Calf Raise', m: 'Bắp chân', k: 'rep', sec: 1.6, rps: 1.6,
    how: ['Đứng thẳng, có thể vịn tường.', 'Nhón cao lên mũi chân, giữ 1 giây.', 'Hạ gót chậm xuống sàn.'],
    A: { p: [60, 0], ...STAND, toe: 0 }, B: { p: [60, 0], ...STAND, toe: 55 } },
  childpose: { n: 'Tư thế em bé (giãn lưng)', en: "Child's Pose", m: 'Lưng, hông, vai', k: 'time', sec: 4,
    how: ['Quỳ, ngồi lên gót chân.', 'Gập người về trước, hai tay duỗi trên sàn, trán chạm sàn.', 'Thở sâu, thả lỏng lưng.'],
    A: { p: [40, 0], t: 8, a1: 4, a2: 4, l1: 20, l2: 180, toe: 180 }, B: { p: [40, 0], t: 10, a1: 3, a2: 3, l1: 20, l2: 180, toe: 180 } },
  hamstretch: { n: 'Ngồi gập người giãn đùi sau', en: 'Seated Hamstring Stretch', m: 'Đùi sau, lưng dưới', k: 'time', sec: 4,
    how: ['Ngồi duỗi thẳng hai chân.', 'Gập người từ hông, với tay về mũi chân, lưng thẳng.', 'Dừng ở mức căng nhẹ, không nhún.'],
    A: { p: [36, 0], t: -62, a1: 20, a2: 15, l1: 0, l2: 0, toe: -80 }, B: { p: [36, 0], t: -34, a1: 10, a2: 8, l1: 0, l2: 0, toe: -80 } },
  quadstretch: { n: 'Đứng giãn đùi trước', en: 'Standing Quad Stretch', m: 'Đùi trước, gập hông', k: 'time', sec: 4, side: 1,
    how: ['Đứng vịn tường, co một chân ra sau, tay cầm cổ chân.', 'Kéo gót về phía mông, hai gối sát nhau, siết mông.', 'Giữ rồi đổi chân.'],
    A: { p: [60, 0], t: -90, a1: 20, a2: 20, a1b: 115, a2b: 70, l1: 90, l2: 90, l1b: 95, l2b: -85 }, B: { p: [60, 0], t: -90, a1: 18, a2: 18, a1b: 117, a2b: 72, l1: 90, l2: 90, l1b: 98, l2b: -88 } },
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

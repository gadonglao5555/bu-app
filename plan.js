// I-KHOE — tính năng lượng, dinh dưỡng theo mục tiêu và bảng thực phẩm. Chỉ dành cho người lớn (≥18 tuổi).
// Không thay lời khuyên của bác sĩ hay chuyên gia dinh dưỡng.

export const SRC = {
  mifflin: ['Mifflin và cs. 1990 — Phương trình năng lượng nghỉ (Am J Clin Nutr)', 'https://pubmed.ncbi.nlm.nih.gov/2305711/'],
  iraki: ['Iraki và cs. 2019 — Dinh dưỡng giai đoạn tăng cơ (Sports)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710/'],
  morton: ['Morton và cs. 2018 — Protein và tăng cơ, meta-analysis (BJSM)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/'],
  helms: ['Helms và cs. 2014 — Dinh dưỡng khi giảm mỡ giữ cơ (JISSN)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492/'],
  navy: ['Công thức ước tính % mỡ của Hải quân Mỹ (Hodgdon & Beckett 1984)', 'https://med.libretexts.org/Courses/Irvine_Valley_College/Physiology_Labs_at_Home/03:_Anthropometrics/3.02:_Part_B-_Circumference_Measures/3.2.04:_Part_B4-_The_U.S._Navy_body_fat_estimation_formula'],
  usda: ['USDA FoodData Central — thành phần thực phẩm', 'https://fdc.nal.usda.gov/'],
  longchau: ['Nhà thuốc Long Châu — Bảng calo các món ăn chế biến sẵn (chỉ có calo)', 'https://nhathuoclongchau.com.vn/bai-viet/bang-calo-thuc-pham-thong-dung-cho-nguoi-giam-can.html'],
};

export const ACT = [[1.2, 'Ít vận động'], [1.375, 'Nhẹ (1–3 buổi/tuần)'], [1.55, 'Vừa (3–5 buổi/tuần)'], [1.725, 'Nhiều (6–7 buổi/tuần)']];
export const GOALS = { gain: 'Tăng cân, tăng cơ', cut: 'Giảm mỡ', keep: 'Giữ cân, khoẻ mạnh' };

// Năng lượng nghỉ (BMR) theo Mifflin–St Jeor
export const bmr = ({ sex, weight, height, age }) => 10 * weight + 6.25 * height - 5 * age + (sex === 'Nữ' ? -161 : 5);

// % mỡ theo công thức Hải quân Mỹ (đo bằng cm, đổi sang inch)
export function navyBF({ sex, height, waist, neck, hip }) {
  const i = x => x / 2.54; if (!height || !waist || !neck) return null;
  const v = sex === 'Nữ'
    ? (hip ? 163.205 * Math.log10(i(waist) + i(hip) - i(neck)) - 97.684 * Math.log10(i(height)) - 78.387 : null)
    : 86.010 * Math.log10(i(waist) - i(neck)) - 70.041 * Math.log10(i(height)) + 36.76;
  return v == null || !isFinite(v) ? null : Math.max(3, Math.min(60, v));
}

// Kế hoạch dinh dưỡng theo mục tiêu
export function nutrition(p, g) {
  if (!p.weight || !p.height || !p.age) return null;
  const B = bmr(p), tdee = B * (g.act || 1.375), w = p.weight;
  const out = { bmr: B, tdee, notes: [] };
  if (p.age < 18) { out.teen = true; return out; }
  if (g.type === 'gain') {
    out.kcal = tdee * 1.10;                // dư 10% (khoảng 10–20%, Iraki 2019)
    out.rate = [0.0025 * w, 0.005 * w];    // 0,25–0,5% cân nặng/tuần
    out.protein = 1.8 * w;                 // 1,6–2,2 g/kg (Morton 2018; Iraki 2019)
    out.fat = 0.8 * w;                     // 0,5–1,5 g/kg
    out.notes.push('Nếu 2 tuần liền cân không tăng: thêm khoảng 150 kcal/ngày. Tăng nhanh hơn 0,5%/tuần thường là tích mỡ nhiều hơn cơ.');
  } else if (g.type === 'cut') {
    const bf = g.bf || 0.2, lbm = w * (1 - bf);
    const perWeek = 0.007 * w;             // giữ trong 0,5–1%/tuần (Helms 2014)
    out.kcal = Math.max(tdee - perWeek * 7700 / 7, tdee * 0.75, B * 1.05);
    out.rate = [-0.005 * w, -0.01 * w];
    out.protein = Math.min(2.7 * lbm, 2.4 * w); // 2,3–3,1 g/kg khối nạc (Helms 2014)
    out.fat = Math.max(0.2 * out.kcal / 9, 0.6 * w); // ≥ 15–30% năng lượng
    out.notes.push('Giữ tập tạ nặng để giữ cơ. Ngủ đủ 7–9 giờ. Nếu mệt kéo dài hoặc sức mạnh tụt nhiều: giảm thâm hụt.');
  } else {
    out.kcal = tdee; out.protein = 1.4 * w; out.fat = 0.9 * w; out.rate = [0, 0];
  }
  out.carb = Math.max(0, (out.kcal - out.protein * 4 - out.fat * 9) / 4);
  if (g.type === 'gain' && out.carb < 3 * w) out.notes.push('Tinh bột dưới 3 g/kg: nên tăng cơm, khoai, yến mạch để đủ năng lượng tập.');
  // ước tính thời gian tới mục tiêu
  if (g.target && g.type !== 'keep') {
    let tw = g.target;
    if (g.type === 'cut' && g.targetBF) { const lbm = w * (1 - (g.bf || 0.2)); tw = lbm / (1 - g.targetBF); out.targetW = tw; }
    const diff = tw - w, mid = (out.rate[0] + out.rate[1]) / 2;
    if (mid && Math.sign(diff) === Math.sign(mid)) out.weeks = Math.ceil(diff / mid);
  } else if (g.type === 'cut' && g.targetBF) {
    const lbm = w * (1 - (g.bf || 0.2)); out.targetW = lbm / (1 - g.targetBF);
    const mid = (out.rate[0] + out.rate[1]) / 2; if (out.targetW < w) out.weeks = Math.ceil((out.targetW - w) / mid);
  }
  return out;
}

// Bảng thực phẩm thường gặp: [tên, khẩu phần, kcal, protein g, tinh bột g, chất béo g]
// Giá trị gần đúng theo USDA FoodData Central cho món tương đương; món nhà nấu có thể chênh 10–30%.
export const FOODS = [
  ['Cơm trắng', '1 chén (150 g)', 195, 4, 43, 0.4],
  ['Bún tươi', '100 g', 108, 1.8, 24, 0.2],
  ['Bánh mì', '1 ổ nhỏ (80 g)', 219, 9, 42, 2.4],
  ['Yến mạch', '40 g khô', 156, 6.8, 26.5, 2.8],
  ['Khoai lang luộc', '150 g', 114, 2, 27, 0.2],
  ['Chuối', '1 quả vừa (118 g)', 105, 1.3, 27, 0.4],
  ['Trứng gà', '1 quả (50 g)', 72, 6.3, 0.4, 4.8],
  ['Ức gà chín', '100 g', 165, 31, 0, 3.6],
  ['Thịt heo thăn chín', '100 g', 143, 26, 0, 3.5],
  ['Thịt bò xay nạc 90% chín', '100 g', 217, 26, 0, 11.8],
  ['Cá rô phi chín', '100 g', 128, 26, 0, 2.7],
  ['Cá hồi chín', '100 g', 206, 22, 0, 12],
  ['Tôm chín', '100 g', 99, 24, 0.2, 0.3],
  ['Đậu phụ', '100 g', 76, 8.1, 1.9, 4.8],
  ['Sữa tươi không đường', '1 hộp 180 ml', 110, 5.8, 8.6, 5.9],
  ['Sữa chua không đường', '1 hộp 100 g', 61, 3.5, 4.7, 3.3],
  ['Đậu phộng', '30 g', 170, 7.7, 4.8, 14.8],
  ['Rau xanh luộc', '1 đĩa 150 g', 35, 4.5, 5.6, 0.4],
  ['Dầu ăn', '1 muỗng canh (14 g)', 124, 0, 0, 14],
  ['Whey protein', '1 muỗng (xem nhãn)', 120, 24, 3, 1.5],
];

// Món Việt chế biến sẵn: [tên, khẩu phần, kcal, null, null, null] — nguồn chỉ có calo (SRC.longchau, cùng số liệu với Pharmacity),
// nên đạm/tinh bột/chất béo để trống; người dùng bấm AI để ước tính nếu cần. Không tự bịa số.
export const DISHES = [
  ['Phở', '1 tô', 450, null, null, null],
  ['Bún bò Huế', '1 tô', 482, null, null, null],
  ['Bún riêu', '1 tô', 490, null, null, null],
  ['Bún mắm', '1 tô', 480, null, null, null],
  ['Hủ tiếu mì', '1 tô', 410, null, null, null],
  ['Hủ tiếu xào', '1 tô', 646, null, null, null],
  ['Cháo lòng', '1 tô', 412, null, null, null],
  ['Cơm tấm bì chả', '1 phần', 600, null, null, null],
  ['Cơm thịt kho tàu', '1 phần', 650, null, null, null],
  ['Cơm sườn nướng', '1 phần', 411, null, null, null],
  ['Bánh mì chả lụa', '1 ổ', 400, null, null, null],
  ['Bánh bao', '1 cái', 328, null, null, null],
  ['Gà rán', '100 g', 221, null, null, null],
];

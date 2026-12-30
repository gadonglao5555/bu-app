// I-KHOE: RPE (rating of perceived exertion), mức gắng sức tự cảm nhận, thang 1 đến 10.
// Từng set gym: số rep còn làm thêm được (Zourdos và cộng sự, 2016). Cả buổi: thang CR10 bản sửa của Foster (2001).
export const SRC = [
  ['Zourdos và cộng sự, 2016 (RPE từng set)', 'https://openrepository.aut.ac.nz/items/efef3b25-6701-4fb5-bb82-55fcd2a26027/full'],
  ['Haddad và cộng sự, 2017 (RPE cả buổi, thang Foster)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5673663/']];
export const SES = { 1: 'Cực nhẹ', 2: 'Nhẹ', 3: 'Vừa', 4: 'Hơi nặng', 5: 'Nặng', 6: 'Nặng tới rất nặng', 7: 'Rất nặng', 8: 'Rất nặng', 9: 'Gần tối đa', 10: 'Tối đa' };
export const SET = { 1: 'Gần như không tốn sức', 2: 'Gần như không tốn sức', 3: 'Nhẹ', 4: 'Nhẹ', 5: 'Còn làm thêm được 4 đến 6 rep', 6: 'Còn làm thêm được 4 đến 6 rep', 7: 'Còn làm thêm được 3 rep', 8: 'Còn làm thêm được 2 rep', 9: 'Còn làm thêm được 1 rep', 10: 'Không làm thêm được rep nào' };
/** Hàng nút 1 đến 10. cur: mức đang chọn. */
export const pad = (at, cur) => `<div class="rpe" role="group" aria-label="RPE từ 1 đến 10">${Array.from({ length: 10 }, (_, i) => `<button type="button" ${at}="${i + 1}" aria-pressed="${cur === i + 1}">${i + 1}</button>`).join('')}</div>`;
/** Mức gắng sức của một mục lịch sử. Gym chấm từng set thì lấy trung bình các set đã chấm. Không chấm thì trả null, không đoán. */
export function of(i) {
  const x = i.x; if (x.rpe > 0) return x.rpe; if (i.k !== 'gym') return null;
  const v = (x.ex || []).flatMap(e => (e.sets || []).filter(s => s.d && s.rpe > 0).map(s => s.rpe));
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null;
}
/** Bảng hỏi sau buổi tập. done(mức) chỉ gọi khi có chọn; đóng lại là bỏ qua. */
export function ask(title, cur, done) {
  const d = document.createElement('div'); d.className = 'dlg ik';
  d.innerHTML = `<div class="in" role="dialog" aria-modal="true" aria-label="Chấm RPE"><h2>${title}</h2><p class="mut">Cả buổi vừa rồi nặng cỡ nào? Chạm một số, 1 là cực nhẹ, 10 là hết sức.</p>${pad('data-rp', cur)}<p class="rpt" id="rpT" aria-live="polite">${cur ? SES[cur] : 'Nhẹ là 2, vừa là 3, nặng là 5, rất nặng là 7'}</p><button class="btn pri wide" id="rpOk" ${cur ? '' : 'disabled'}>Lưu RPE</button><button class="btn wide" id="rpX" style="margin-top:10px">Bỏ qua</button></div>`;
  document.body.append(d); let v = cur || 0; const q = s => d.querySelector(s);
  d.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { v = +b.dataset.rp; d.querySelectorAll('[data-rp]').forEach(x => x.setAttribute('aria-pressed', x === b)); q('#rpT').textContent = SES[v]; q('#rpOk').disabled = false; });
  q('#rpOk').onclick = () => { d.remove(); done(v); }; q('#rpX').onclick = () => d.remove(); d.onclick = e => { if (e.target === d) d.remove(); };
}

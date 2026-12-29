// I-KHOE: số liệu đồng hồ (bước chân, giấc ngủ, nhịp tim…) đọc từ Health Connect, kho dữ liệu sức khoẻ chung của Android.
// Chỉ đọc khi app đang mở, chỉ cho hồ sơ đã bấm Kết nối (điện thoại nhiều người dùng thì số liệu không lẫn sang người khác). Không gửi cho AI.
const KEEP = 400;
const nf = (v, d = 0) => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
export const hm = m => { m = Math.round(m || 0); const a = Math.floor(m / 60), b = m % 60; return a ? `${a} giờ${b ? ` ${b} phút` : ''}` : `${b} phút`; };
const hs = m => hm(m).replace(/(giờ \d+) phút/, '$1'); // gọn cho ô số: 7 giờ 12
const clean = v => { const o = {}; for (const [k, x] of Object.entries(v)) if (typeof x === 'number' && x > 0) o[k] = k === 'km' ? Math.round(x * 100) / 100 : k === 'spo2' ? Math.round(x * 10) / 10 : Math.round(x); return o; };

/** Trộn kết quả đọc được vào sổ: ngày nằm trong khoảng vừa đọc thì thay bằng số mới, ngày cũ hơn giữ nguyên. Trả true nếu có gì đổi. */
export function mergeDays(W, r) {
  const old = JSON.stringify(W.days), days = {};
  for (const [k, v] of Object.entries(W.days)) if (k < r.from) days[k] = v;
  for (const [k, v] of Object.entries(r.days || {})) { const o = clean(v); if (Object.keys(o).length) days[k] = o; }
  // Đọc hụt (kho trống, mất quyền một loại) thì không xoá số liệu đã có
  for (const [k, v] of Object.entries(W.days)) if (k >= r.from) days[k] = { ...v, ...days[k] };
  W.days = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a < b ? -1 : 1).slice(-KEEP));
  if (r.sources?.length) W.src = r.sources;
  return JSON.stringify(W.days) !== old;
}

/** c: { D(), N, h, dkey, save, render, tab(), toast, ico(k) } */
export function create(c) {
  let st = null, busy = false, err = '';
  const W = () => { const D = c.D(); return D.watch && D.watch.days ? D.watch : (D.watch = { on: false, days: {}, src: [], at: 0 }); };
  const today = () => c.dkey(Date.now()), day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const has = () => Object.keys(W().days).length > 0;

  async function read(n) {
    const D = c.D(), w = W(), r = await c.N.healthRead({ days: n }); if (D !== c.D()) return false; // đã đổi người dùng giữa chừng
    const ch = mergeDays(w, r); w.at = Date.now(); c.save(); return ch;
  }
  async function state() { st = await c.N.healthState(); return st; }
  /** Gọi khi mở app hoặc quay lại app: đọc lại 7 ngày gần nhất. */
  async function sync() {
    if (!c.N || !c.D() || busy || !W().on) return; busy = true; let ch = false;
    try { await state(); if (st.status === 'ok' && st.granted.length) ch = await read(has() ? 7 : 30); err = ''; } catch (e) { err = e.message || 'Chưa đọc được'; }
    busy = false; if (c.D() && (c.tab() === 'dh' || ch && c.tab() === 'hom')) c.render();
  }
  async function connect() {
    if (busy) return; busy = true; err = '';
    try {
      await state();
      if (st.status === 'ok' && !st.granted.length) st = await c.N.healthAsk();
      if (st.status === 'ok' && st.granted.length) { W().on = true; await read(30); }
      else if (st.status === 'ok') err = 'Chưa được cho phép đọc loại nào. Nếu hộp xin quyền không hiện ra, bấm "Mở Health Connect", vào phần quyền của ứng dụng, chọn I-KHOE rồi bật các mục.';
    } catch (e) { err = e.message || 'Chưa kết nối được'; }
    busy = false; if (c.D() && c.tab() === 'dh') c.render();
  }
  const open = what => c.N.healthOpen({ what }).catch(e => c.toast(e.message));

  const cell = (n, v, u) => `<div class="kt"><span class="k">${n}</span><b>${v}</b><span class="t">${u}</span></div>`;
  function tiles(x) {
    const z = [];
    if (x.steps) z.push(cell('Bước chân', nf(x.steps), x.km ? `${nf(x.km, 1)} km` : 'bước'));
    if (x.sleep) z.push(cell('Giấc ngủ', hs(x.sleep), x.bed && x.wake ? `${hh(x.bed)} tới ${hh(x.wake)}` : 'thức dậy hôm nay'));
    if (x.hr) z.push(cell('Nhịp tim', nf(x.hr), x.hrMin && x.hrMax ? `thấp ${x.hrMin}, cao ${x.hrMax}` : 'nhịp mỗi phút'));
    if (x.rest) z.push(cell('Nhịp tim lúc nghỉ', nf(x.rest), 'nhịp mỗi phút'));
    if (x.spo2) z.push(cell('Oxy trong máu', nf(x.spo2) + '%', 'SpO2, trung bình'));
    if (x.kcal) z.push(cell('Calo vận động', nf(x.kcal), 'kcal'));
    return z.length ? `<div class="ktiles">${z.join('')}</div>` : '';
  }
  const hh = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  function bars(k, lab, val) {
    const w = W(), L = Array.from({ length: 7 }, (_, i) => { const d = day(6 - i); return [d, w.days[c.dkey(d)]?.[k] || 0]; }), mx = Math.max(...L.map(x => x[1])); if (!mx) return '';
    return `<h2>${lab}</h2><div class="wk wk2" role="img" aria-label="${lab}: ${L.map(([d, v]) => `${d.toLocaleDateString('vi-VN', { weekday: 'long' })} ${v ? val(v) : 'chưa có'}`).join(', ')}">${L.map(([d, v], i) => `<div><em>${v ? k === 'steps' ? v >= 1e3 ? nf(v / 1e3, 1) + 'k' : v : nf(v / 60, 1) : '–'}</em><span class="col"><i style="height:${v / mx * 100}%"></i></span><small>${i === 6 ? 'Nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()]}</small></div>`).join('')}</div>`;
  }
  const HUA = `<ol class="how"><li><p>Mở Huawei Health, chờ đồng hồ đồng bộ xong.</p></li><li><p>Vào <b>Tôi</b>, <b>Quản lý quyền riêng tư</b>, <b>Chia sẻ dữ liệu và uỷ quyền</b>.</p></li><li><p>Chọn <b>Health Connect</b> và bật các mục muốn chia sẻ.</p></li><li><p>Quay lại đây, bấm <b>Đọc lại</b>.</p></li></ol>
<p class="mut sm">Tên mục trên máy bạn có thể hơi khác. Không thấy Health Connect trong đó thì hãy cập nhật Huawei Health rồi xem lại.</p>`;
  const SRC = '<div class="src">Nguồn: <a href="https://developer.android.com/health-and-fitness/health-connect/availability" target="_blank" rel="noopener noreferrer">Android, Health Connect</a></div>';
  function view() {
    if (!c.N) return '<p class="mut">Phần này chỉ chạy trong app Android, bản web không đọc được Health Connect.</p>';
    if (!st) { state().catch(() => { st = { status: 'none', granted: [] }; }).then(() => { if (c.D() && c.tab() === 'dh') c.render(); }); return '<p class="mut">Đang xem Health Connect…</p>'; }
    const w = W(), e = err ? `<p class="note" role="alert" style="margin-top:12px">${c.h(err)}</p>` : '', dis = busy ? 'disabled' : '';
    if (st.status === 'none') return '<p class="mut">Máy này không dùng được Health Connect. Cần Android 9 trở lên và có Google Play.</p>';
    if (st.status === 'install') return `<section class="tip g"><p>Đồng hồ đưa số liệu vào Health Connect, I-KHOE đọc từ đó. Health Connect là app miễn phí của Google, máy này chưa có hoặc cần cập nhật.</p></section><button class="btn pri wide" id="dhStore" style="margin-top:14px">Cài Health Connect</button><button class="btn soft wide" id="dhTry" style="margin-top:10px">Tôi đã cài xong</button>${e}${SRC}`;
    if (!w.on || !st.granted.length) return `<section class="tip g"><p>I-KHOE sẽ đọc bước chân, giấc ngủ, nhịp tim, oxy trong máu và calo vận động. Chỉ đọc, không sửa. Số liệu nằm trên máy này, không gửi cho AI.</p></section><button class="btn pri wide" id="dhGo" style="margin-top:14px" ${dis}>Kết nối</button>${e}${err ? '<button class="btn soft wide" id="dhMan" style="margin-top:10px">Mở Health Connect</button>' : ''}<p class="mut sm">Số liệu sẽ vào hồ sơ đang mở. Người khác dùng chung máy không thấy trong hồ sơ của họ.</p>${SRC}`;
    const x = w.days[today()] || {}, T = tiles(x), n = st.granted.length;
    return `${T || `<section class="tip"><p>${has() ? 'Hôm nay chưa có số liệu mới.' : 'Đã nối với Health Connect, nhưng trong đó chưa có số liệu nào.'}</p></section>`}
<button class="btn ${T ? 'soft' : 'pri'} wide" id="dhGo" style="margin-top:14px" ${dis}>${busy ? 'Đang đọc…' : 'Đọc lại'}</button>${e}
<p class="mut sm">${w.at ? `Đọc lần cuối ${hh(w.at)} ngày ${new Date(w.at).toLocaleDateString('vi-VN')}. ` : ''}${w.src.length ? `Nguồn: ${w.src.map(c.h).join(', ')}.` : ''}</p>
${bars('steps', 'Bước chân 7 ngày', v => nf(v) + ' bước')}${bars('sleep', 'Giờ ngủ 7 ngày', hm)}
${x.deep || x.rem || x.light ? `<h2>Giấc ngủ đêm qua</h2><div class="ktiles">${cell('Ngủ sâu', hs(x.deep), 'deep sleep')}${cell('Ngủ REM', hs(x.rem), 'giấc ngủ hay mơ')}${cell('Ngủ nông', hs(x.light), 'light sleep')}</div>` : ''}
<h2>Cho Huawei Health gửi số liệu</h2>${HUA}${st.huawei ? '<button class="btn soft wide" id="dhHua" style="margin-top:10px">Mở Huawei Health</button>' : '<p class="note">Máy này chưa thấy app Huawei Health. Đồng hồ cần ghép với chính điện thoại này.</p>'}
<h2>Quyền</h2><p class="mut">${n < 7 ? `Đang được đọc ${n} trên 7 loại số liệu.` : 'Đang được đọc đủ 7 loại số liệu.'}</p>${n < 7 ? '<button class="btn soft wide" id="dhAsk" style="margin-top:10px">Cho phép thêm</button>' : ''}<button class="btn soft wide" id="dhMan" style="margin-top:10px">Mở Health Connect</button><button class="btn danger wide" id="dhOff" style="margin-top:10px">Ngắt kết nối</button>
<p class="mut sm">Bước chân từ đồng hồ chưa cộng vào Điểm vận động, để không tính trùng với buổi đi bộ và chạy bạn đã ghi. Số đo của đồng hồ chỉ để theo dõi, không thay cho khám bệnh.</p>${SRC}`;
  }
  /** Thẻ gọn ở màn Hôm nay và Chỉ số cơ thể. */
  function card() {
    if (!c.N) return ''; const w = W(), x = w.days[today()] || {}, L = [x.steps && `${nf(x.steps)} bước`, x.sleep && `ngủ ${hm(x.sleep)}`, x.hr && `tim ${nf(x.hr)} nhịp/phút`].filter(Boolean);
    const t = L.join(', ');
    return `<button class="lk" data-go="dh"><div class="ic td">${c.art}</div><div><b>Đồng hồ</b><small>${!w.on ? 'Lấy bước chân, giấc ngủ, nhịp tim' : t ? t[0].toUpperCase() + t.slice(1) : 'Hôm nay chưa có số liệu'}</small></div><span class="go">${c.ico('back')}</span></button>`;
  }
  function bind() {
    const on = (s, f) => { const e = document.querySelector(s); if (e) e.onclick = f; };
    on('#dhGo', () => { connect(); const b = document.querySelector('#dhGo'); if (b) { b.disabled = true; b.textContent = 'Đang đọc…'; } });
    on('#dhStore', () => open('store')); on('#dhTry', () => { st = null; err = ''; c.render(); }); on('#dhMan', () => open('manage')); on('#dhHua', () => open('huawei'));
    on('#dhAsk', async () => { try { st = await c.N.healthAsk(); } catch (e) { err = e.message; } connect(); });
    on('#dhOff', () => { if (!confirm('Ngắt kết nối và xoá số liệu đồng hồ đã lưu trong hồ sơ này? Số liệu trong Huawei Health và Health Connect vẫn còn.')) return; c.D().watch = { on: false, days: {}, src: [], at: 0 }; c.save(); c.toast('Đã ngắt kết nối'); c.render(); });
  }
  return { view, card, bind, sync, connect, refresh: () => { st = null; err = ''; } };
}

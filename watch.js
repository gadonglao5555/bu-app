// I-KHOE: số liệu đồng hồ (bước chân, giấc ngủ, nhịp tim…) đọc từ Health Connect, kho dữ liệu sức khoẻ chung của Android.
// Chỉ đọc khi app đang mở, chỉ cho hồ sơ đã bấm Kết nối (điện thoại nhiều người dùng thì số liệu không lẫn sang người khác). Chỉ gửi tóm tắt cho AI khi người dùng bấm quét (coach.js).
const KEEP = 400;
const nf = (v, d = 0) => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
export const hm = m => { m = Math.round(m || 0); const a = Math.floor(m / 60), b = m % 60; return a ? `${a} giờ${b ? ` ${b} phút` : ''}` : `${b} phút`; };
const hs = m => hm(m).replace(/giờ (\d+) phút/, (_, b) => 'giờ ' + b.padStart(2, '0')); // gọn cho ô số: 7 giờ 02
const clean = v => { const o = {}; for (const [k, x] of Object.entries(v)) if (typeof x === 'number' && x > 0) o[k] = k === 'km' ? Math.round(x * 100) / 100 : k === 'spo2' ? Math.round(x * 10) / 10 : Math.round(x); return o; };

// Tên bài tập theo loại của Health Connect; loại lạ thì dùng tên đồng hồ đặt, không có thì gọi chung
const EX = { running: 'Chạy bộ', running_treadmill: 'Chạy máy', walking: 'Đi bộ', hiking: 'Leo núi', biking: 'Đạp xe', biking_stationary: 'Đạp xe tại chỗ', swimming_pool: 'Bơi trong bể', swimming_open_water: 'Bơi ngoài trời', strength_training: 'Tập sức mạnh', weightlifting: 'Tập tạ', yoga: 'Yoga', pilates: 'Pilates', elliptical: 'Máy đi bộ trên không', rowing_machine: 'Máy chèo', rowing: 'Chèo thuyền', high_intensity_interval_training: 'HIIT (cường độ cao ngắt quãng)', badminton: 'Cầu lông', table_tennis: 'Bóng bàn', tennis: 'Quần vợt', soccer: 'Bóng đá', basketball: 'Bóng rổ', volleyball: 'Bóng chuyền', dancing: 'Nhảy', jump_rope: 'Nhảy dây', stair_climbing: 'Leo cầu thang', stair_climbing_machine: 'Máy leo cầu thang', calisthenics: 'Thể dục tay không', stretching: 'Giãn cơ', guided_breathing: 'Thở', martial_arts: 'Võ thuật', boxing: 'Đấm bốc' };
const exName = x => EX[x.ty] || x.n || 'Bài tập';
function mergeEx(W, r) {
  if (!r.ex?.length) return; const from = new Date(r.from + 'T00:00').getTime();
  const now = r.ex.filter(x => x.t && x.sec > 0).map(x => ({ id: x.id, t: x.t, ty: String(x.type || ''), n: String(x.title || '').slice(0, 60), ...clean({ sec: x.sec, km: x.km, kcal: x.kcal, hr: x.hr, hrMin: x.hrMin, hrMax: x.hrMax }) }));
  W.ex = [...(W.ex || []).filter(x => x.t < from), ...now].sort((a, b) => a.t - b.t).slice(-1000);
}

/** Trộn kết quả đọc được vào sổ: ngày nằm trong khoảng vừa đọc thì thay bằng số mới, ngày cũ hơn giữ nguyên. Trả true nếu có gì đổi. */
export function mergeDays(W, r) {
  const old = JSON.stringify([W.days, W.ex]), days = {}; mergeEx(W, r);
  for (const [k, v] of Object.entries(W.days)) if (k < r.from) days[k] = v;
  for (const [k, v] of Object.entries(r.days || {})) { const o = clean(v); if (Object.keys(o).length) days[k] = o; }
  // Đọc hụt (kho trống, mất quyền một loại) thì không xoá số liệu đã có
  for (const [k, v] of Object.entries(W.days)) if (k >= r.from) days[k] = { ...v, ...days[k] };
  W.days = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a < b ? -1 : 1).slice(-KEEP));
  if (r.sources?.length) W.src = r.sources;
  return JSON.stringify([W.days, W.ex]) !== old;
}

/** c: { D(), N, h, dkey, save, render, tab(), toast, ico(k) } */
export function create(c) {
  let st = null, busy = false, err = '', span = 7, pick = 0; // pick: số ngày trước đang xem, 0 là hôm nay
  const W = () => { const D = c.D(); return D.watch && D.watch.days ? D.watch : (D.watch = { on: false, days: {}, ex: [], src: [], at: 0 }); };
  const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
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
    if (x.hrMin && x.hrMax) z.push(cell('Nhịp tim', `${x.hrMin}–${x.hrMax}`, `thấp nhất và cao nhất${x.hr ? `, trung bình ${x.hr}` : ''}`));
    else if (x.hr) z.push(cell('Nhịp tim', nf(x.hr), 'nhịp mỗi phút'));
    if (x.rest) z.push(cell('Nhịp tim lúc nghỉ', nf(x.rest), 'nhịp mỗi phút'));
    if (x.spo2) z.push(cell('Oxy trong máu', nf(x.spo2) + '%', 'SpO2, trung bình'));
    if (x.kcal) z.push(cell('Calo vận động', nf(x.kcal), 'kcal'));
    return z.length ? `<div class="ktiles">${z.join('')}</div>` : '';
  }
  const hh = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const list = () => Array.from({ length: span }, (_, i) => { const n = span - 1 - i, d = day(n); return { n, d, x: W().days[c.dkey(d)] || {} }; });
  const wd = (d, n) => !n ? 'Nay' : span === 7 ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] : n % 7 === 0 ? `${d.getDate()}/${d.getMonth() + 1}` : '';
  const full = d => d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });
  /** Cột cho mỗi ngày, bấm vào để xem ngày đó. lo: giá trị đáy cột (nhịp tim thấp nhất), không có thì cột tính từ 0. */
  function bars(title, hi, lo, short, long) {
    const L = list().map(o => ({ ...o, h: hi(o.x) || 0, l: lo ? lo(o.x) || 0 : 0 })), Y = L.filter(o => o.h); if (!Y.length) return '';
    const top = Math.max(...Y.map(o => o.h)), bot = lo ? Math.min(...Y.map(o => o.l)) - 5 : 0, pc = v => (v - bot) / (top - bot || 1) * 100;
    const avg = lo ? `Thấp nhất ${Math.min(...Y.map(o => o.l))}, cao nhất ${top} nhịp mỗi phút` : `Trung bình ${long({ x: 0, h: Y.reduce((s, o) => s + o.h, 0) / Y.length })} mỗi ngày, tính trên ${Y.length} ngày có số liệu`;
    return `<h2>${title}</h2><p class="mut sm" style="margin:0">${avg}</p><div class="wk ${span > 7 ? 'mo' : ''}" role="group" aria-label="${title}, ${span} ngày">${L.map(o => `<button data-dd="${o.n}" aria-pressed="${o.n === pick}" aria-label="${full(o.d)}: ${o.h ? long(o) : 'chưa có'}">${span === 7 ? `<em>${o.h ? short(o) : '–'}</em>` : ''}<span class="col">${o.h ? `<i style="height:${Math.max(4, pc(o.h) - (lo ? pc(o.l) : 0))}%;bottom:${lo ? pc(o.l) : 0}%"></i>` : ''}</span><small>${wd(o.d, o.n)}</small></button>`).join('')}</div>`;
  }
  const charts = () => bars('Bước chân', x => x.steps, 0, o => o.h >= 1e3 ? nf(o.h / 1e3, 1) + 'k' : nf(o.h), o => nf(o.h) + ' bước')
    + bars('Nhịp tim thấp nhất và cao nhất', x => x.hrMin && x.hrMax, x => x.hrMin, o => `${o.h}<br>${o.l}`, o => `${o.l} tới ${o.h} nhịp mỗi phút`)
    + bars('Giờ ngủ', x => x.sleep, 0, o => nf(o.h / 60, 1), o => hm(o.h));
  function workouts() {
    const t0 = day(span - 1).setHours(0, 0, 0, 0), L = (W().ex || []).filter(x => x.t >= t0).reverse();
    return `<h2>Bài tập từ đồng hồ</h2>${L.length ? L.slice(0, 40).map(x => `<div class="lk"><div class="ic tc">${c.art}</div><div><b>${c.h(exName(x))}</b><small>${full(new Date(x.t))}, ${hh(x.t)}. ${[x.sec < 60 ? `${x.sec} giây` : hm(x.sec / 60), x.km && `${nf(x.km, 2)} km`, x.hrMin && x.hrMax && `tim ${x.hrMin}–${x.hrMax}`, x.kcal && `${nf(x.kcal)} kcal`].filter(Boolean).join(', ')}</small></div></div>`).join('') : `<p class="mut">Chưa có bài tập nào trong ${span} ngày qua.</p>`}`;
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
    if (!w.on || !st.granted.length) return `<section class="tip g"><p>I-KHOE sẽ đọc bước chân, giấc ngủ, nhịp tim, oxy trong máu, calo và các bài tập đã ghi trên đồng hồ. Chỉ đọc, không sửa. Số liệu nằm trên máy này; chỉ khi bạn bấm AI nhận xét thì bản tóm tắt mới được gửi, và tắt được trong Bộ nhớ AI.</p></section><button class="btn pri wide" id="dhGo" style="margin-top:14px" ${dis}>Kết nối</button>${e}${err ? '<button class="btn soft wide" id="dhMan" style="margin-top:10px">Mở Health Connect</button>' : ''}<p class="mut sm">Số liệu sẽ vào hồ sơ đang mở. Người khác dùng chung máy không thấy trong hồ sơ của họ.</p>${SRC}`;
    const x = w.days[c.dkey(day(pick))] || {}, T = tiles(x), n = st.granted.length, any = has() || w.ex?.length;
    return `${any ? `<h2 style="margin-top:4px">${pick ? full(day(pick)) : 'Hôm nay'}</h2>` : ''}${T || `<section class="tip"><p>${any ? pick ? 'Ngày này không có số liệu.' : 'Hôm nay chưa có số liệu mới.' : 'Đã nối với Health Connect, nhưng trong đó chưa có số liệu nào. Làm theo các bước dưới đây.'}</p></section>`}
${x.deep || x.rem || x.light ? `<p class="mut">Ngủ sâu (deep) ${hm(x.deep)}, ngủ mơ (REM) ${hm(x.rem)}, ngủ nông (light) ${hm(x.light)}.</p>` : ''}
<button class="btn ${any ? 'soft' : 'pri'} wide" id="dhGo" style="margin-top:14px" ${dis}>${busy ? 'Đang đọc…' : 'Đọc lại'}</button>${e}
<p class="mut sm">${w.at ? `Đọc lần cuối ${hh(w.at)} ngày ${new Date(w.at).toLocaleDateString('vi-VN')}. ` : ''}${w.src.length ? `Nguồn: ${w.src.map(c.h).join(', ')}.` : ''}</p>
${any ? `<div class="chips" style="margin-top:14px">${[7, 30].map(v => `<button class="chip" data-sp="${v}" aria-pressed="${span === v}">${v} ngày</button>`).join('')}</div>${charts()}${workouts()}` : ''}
<h2>Cho Huawei Health gửi số liệu</h2>${HUA}${st.huawei ? '<button class="btn soft wide" id="dhHua" style="margin-top:10px">Mở Huawei Health</button>' : '<p class="note">Máy này chưa thấy app Huawei Health. Đồng hồ cần ghép với chính điện thoại này.</p>'}
<h2>Quyền</h2><p class="mut">${n < 8 ? `Đang được đọc ${n} trên 8 loại số liệu.` : 'Đang được đọc đủ 8 loại số liệu.'}</p>${n < 8 ? '<button class="btn soft wide" id="dhAsk" style="margin-top:10px">Cho phép thêm</button>' : ''}<button class="btn soft wide" id="dhMan" style="margin-top:10px">Mở Health Connect</button><button class="btn danger wide" id="dhOff" style="margin-top:10px">Ngắt kết nối</button>
<p class="mut sm">Bước chân và bài tập từ đồng hồ chưa cộng vào Điểm vận động, để không tính trùng với buổi đi bộ và chạy bạn đã ghi. Số đo của đồng hồ chỉ để theo dõi, không thay cho khám bệnh.</p>${SRC}`;
  }
  /** Thẻ gọn ở màn Hôm nay và Chỉ số cơ thể. */
  function card() {
    if (!c.N) return ''; const w = W(), x = w.days[c.dkey(Date.now())] || {}, L = [x.steps && `${nf(x.steps)} bước`, x.sleep && `ngủ ${hm(x.sleep)}`, x.hrMin && x.hrMax && `tim ${x.hrMin}–${x.hrMax}`].filter(Boolean);
    const t = L.join(', ');
    return `<button class="lk" data-go="dh"><div class="ic td">${c.art}</div><div><b>Kho sức khoẻ</b><small>${!w.on ? 'Lấy số liệu từ đồng hồ' : t ? t[0].toUpperCase() + t.slice(1) : 'Hôm nay chưa có số liệu'}</small></div><span class="go">${c.ico('back')}</span></button>`;
  }
  function bind() {
    const on = (s, f) => { const e = document.querySelector(s); if (e) e.onclick = f; };
    on('#dhGo', () => { connect(); const b = document.querySelector('#dhGo'); if (b) { b.disabled = true; b.textContent = 'Đang đọc…'; } });
    document.querySelectorAll('[data-dd]').forEach(b => b.onclick = () => { pick = +b.dataset.dd; c.render(); scrollTo(0, 0); });
    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { span = +b.dataset.sp; if (pick >= span) pick = 0; const y = scrollY; c.render(); scrollTo(0, y); });
    on('#dhStore', () => open('store')); on('#dhTry', () => { st = null; err = ''; c.render(); }); on('#dhMan', () => open('manage')); on('#dhHua', () => open('huawei'));
    on('#dhAsk', async () => { try { st = await c.N.healthAsk(); } catch (e) { err = e.message; } connect(); });
    on('#dhOff', () => { if (!confirm('Ngắt kết nối và xoá số liệu đồng hồ đã lưu trong hồ sơ này? Số liệu trong Huawei Health và Health Connect vẫn còn.')) return; c.D().watch = { on: false, days: {}, ex: [], src: [], at: 0 }; c.save(); c.toast('Đã ngắt kết nối'); c.render(); });
  }
  return { view, card, bind, sync, connect, refresh: () => { st = null; err = ''; } };
}

import * as V from './store.js';
import { EX, exName, PROGRAMS, NOTES40 } from './data.js';
import * as P from './pose.js';
import { N, isNative } from './native.js';
const { loadPose, makeCounter, detect, draw, EXERCISES } = P;
{
const $ = s => document.querySelector(s);
const app = $('#app');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const dkey = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtT = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDur = s => { s = Math.round(s); const hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (hh ? hh + ':' + pad(m) : m) + ':' + pad(x); };
const num = (v, d = 0) => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
const ICON = {
  sum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
  gym: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8"/></svg>',
  run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="14" cy="4" r="2"/><path d="M6 21l3-6 3 2 1 5M9 15l2-6 4 3 3 1M11 9L7 10l-2 3"/></svg>',
  body: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 9a4 4 0 0 1 8 0M12 9l2-2"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
};
const inFrame = (() => { try { return window.top !== window.self; } catch { return true; } })();

// ---------- Trạng thái ----------
const DEF = () => ({ v: 1, settings: { voice: true, delegate: 'CPU', diag: true, rest: 120, autoLock: 3, countShallow: false, profile: { age: 40, weight: 70, height: 170, sex: 'Nam' } },
  goals: { reps: 100, gymWeek: 3, kmWeek: 15, weight: 68, remind: '18:30' },
  sessions: [], gym: [], runs: [], body: [], pr: {}, prog: { id: 'ss', day: 0, tm: { squat: 80, bench: 60, dead: 100, ohp: 40 }, week: 1 }, cur: null });
let D = null, tab = 'sum', sub = { sum: 'day', sumM: 'reps', gym: 'log' }, saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => V.save(D), 300); };
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); };

// ---------- Giọng nói & âm báo ----------
function say(text) {
  if (!D?.settings.voice) return;
  if (N) { N.speak({ text, rate: 1.05 }).catch(() => {}); return; }
  if (!('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; u.rate = 1.05;
    const vi = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('vi')); if (vi) u.voice = vi; speechSynthesis.speak(u); } catch {}
}
let actx = null;
function beep(f = 880, ms = 180) { try { actx = actx || new AudioContext(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.3, actx.currentTime); o.start(); o.stop(actx.currentTime + ms / 1000); } catch {} }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

// ---------- Khoá ứng dụng ----------
async function lockScreen() {
  const setup = !(await V.isSetup());
  const bio = !setup && await V.bioEnrolled() && await V.bioAvailable();
  app.innerHTML = `<div class="lock"><div class="box">
    <div class="logo">B<b>ự</b></div>
    <p class="mut">${setup ? 'Tạo mã PIN 6 số để mã hoá dữ liệu trên máy này.' : 'Nhập mã PIN để mở khoá.'}</p>
    <form id="pf"><input id="pin" class="pin" type="password" inputmode="numeric" autocomplete="${setup ? 'new-password' : 'current-password'}" maxlength="12" minlength="6" pattern="[0-9]{6,12}" required aria-label="Mã PIN" placeholder="••••••">
    ${setup ? '<input id="pin2" class="pin" type="password" inputmode="numeric" maxlength="12" minlength="6" pattern="[0-9]{6,12}" required aria-label="Nhập lại mã PIN" placeholder="nhập lại" style="margin-top:10px">' : ''}
    <button class="btn pri wide" style="margin-top:12px">${setup ? 'Tạo và mở' : 'Mở khoá'}</button></form>
    ${bio ? '<button id="bio" class="btn wide" style="margin-top:10px">Mở bằng vân tay / khuôn mặt</button>' : ''}
    <p id="pe" class="sm" style="color:var(--red);min-height:22px"></p>
    <p class="sm mut">${setup ? 'Không ai (kể cả nhà phát triển) khôi phục được PIN. Hãy tạo tệp sao lưu trong Cài đặt.' : ''}</p>
    ${!(await V.persistent()) ? '<p class="note">Trình duyệt này không cho lưu lâu dài: dữ liệu sẽ mất khi đóng trang. Hãy mở bản cài đặt riêng (xem Cài đặt → Giới thiệu).</p>' : ''}
  </div></div>`;
  $('#pin').focus();
  $('#pf').onsubmit = async e => {
    e.preventDefault(); const p = $('#pin').value, pe = $('#pe'); pe.textContent = 'Đang xử lý…';
    try {
      if (setup) { if (p !== $('#pin2').value) { pe.textContent = 'Hai mã PIN không khớp'; return; } await V.setup(p); D = DEF(); await V.save(D); }
      else { if (!(await V.unlockPin(p))) { pe.textContent = 'Sai mã PIN'; $('#pin').value = ''; return; } D = { ...DEF(), ...(await V.load() || {}) }; }
      start();
    } catch (err) { pe.textContent = err.message; }
  };
  if (bio) $('#bio').onclick = async () => { try { if (await V.bioUnlock()) { D = { ...DEF(), ...(await V.load() || {}) }; start(); } } catch (e) { $('#pe').textContent = 'Không xác thực được: ' + e.message; } };
}
let hidT = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hidT = Date.now();
  else if (D && hidT && Date.now() - hidT > (D.settings.autoLock || 3) * 60000 && !cam.on && !run.on) { V.save(D).then(() => { V.lock(); D = null; lockScreen(); }); }
});

// ---------- Khung ----------
function start() { tab = location.hash.slice(1) || 'sum'; if (!['sum', 'ai', 'gym', 'run', 'body', 'set'].includes(tab)) tab = 'sum'; render(); remindLoop(); }
function shell(inner) {
  const T = [['sum', 'Tổng kết'], ['ai', 'Đếm AI'], ['gym', 'Gym'], ['run', 'Chạy bộ'], ['body', 'Cơ thể']];
  return `<header class="top"><div class="logo">B<b>ự</b></div><div class="sp"></div>
   <button class="ib" data-go="set" aria-label="Cài đặt">${ICON.gear}</button><button class="ib" id="lockNow" aria-label="Khoá ngay">${ICON.lock}</button></header>
   <main id="main">${inner}</main>
   <nav class="tabs">${T.map(([k, n]) => `<button data-go="${k}" ${tab === k ? 'aria-current="page"' : ''}>${ICON[k]}<span>${n}</span></button>`).join('')}</nav>
   <div id="restBox"></div>`;
}
function render() {
  if (!D) return lockScreen();
  if (tab !== 'ai') stopCam();
  const V2 = { sum: vSum, ai: vAI, gym: vGym, run: vRun, body: vBody, set: vSet }[tab];
  app.innerHTML = shell(V2());
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { tab = b.dataset.go; history.replaceState(null, '', '#' + tab); render(); window.scrollTo(0, 0); });
  $('#lockNow').onclick = async () => { await V.save(D); stopCam(); V.lock(); D = null; lockScreen(); };
  ({ sum: bSum, ai: bAI, gym: bGym, run: bRun, body: bBody, set: bSet })[tab]?.();
  restUI();
}
window.addEventListener('hashchange', () => { if (!D) return; const t = location.hash.slice(1); if (t && t !== tab && ['sum', 'ai', 'gym', 'run', 'body', 'set'].includes(t)) { tab = t; render(); } });
const bindChips = (sel, fn) => app.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b.dataset.v));

// ---------- Tổng kết ----------
const startOf = (t, p) => { const d = new Date(t); d.setHours(0, 0, 0, 0);
  if (p === 'week') { const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); }
  if (p === 'month') d.setDate(1);
  if (p === 'quarter') { d.setDate(1); d.setMonth(Math.floor(d.getMonth() / 3) * 3); }
  if (p === 'year') { d.setMonth(0, 1); }
  return d; };
const stepBack = (d, p, n) => { const x = new Date(d);
  if (p === 'day') x.setDate(x.getDate() - n); if (p === 'week') x.setDate(x.getDate() - 7 * n);
  if (p === 'month') x.setMonth(x.getMonth() - n); if (p === 'quarter') x.setMonth(x.getMonth() - 3 * n); if (p === 'year') x.setFullYear(x.getFullYear() - n); return x; };
const PER = { day: ['Ngày', 14], week: ['Tuần', 12], month: ['Tháng', 12], quarter: ['Quý', 8], year: ['Năm', 5] };
const MET = {
  reps: ['Rep đếm bằng AI', 'rep', () => D.sessions.filter(s => s.type !== 'hang').map(s => [s.t, s.reps])],
  vol: ['Khối lượng gym', 'kg', () => D.gym.map(g => [g.t, g.ex.reduce((a, e) => a + e.sets.filter(s => s.d).reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0)])],
  km: ['Quãng đường chạy', 'km', () => D.runs.map(r => [r.t, r.km])],
  hang: ['Thời gian treo xà', 'giây', () => D.sessions.filter(s => s.type === 'hang').map(s => [s.t, s.secs])],
  min: ['Phút vận động', 'phút', () => [...D.runs.map(r => [r.t, r.sec / 60]), ...D.gym.map(g => [g.t, (g.dur || 0) / 60]), ...D.sessions.map(s => [s.t, (s.dur || 0) / 60])]],
};
const lab = (d, p) => p === 'day' ? `${d.getDate()}` : p === 'week' ? `${d.getDate()}/${d.getMonth() + 1}` : p === 'month' ? `T${d.getMonth() + 1}` : p === 'quarter' ? `Q${Math.floor(d.getMonth() / 3) + 1}/${String(d.getFullYear()).slice(2)}` : String(d.getFullYear());
function series(p, m) {
  const n = PER[p][1], cur = startOf(Date.now(), p), keys = [];
  for (let i = n - 1; i >= 0; i--) keys.push(stepBack(cur, p, i));
  const vals = keys.map(() => 0), pts = MET[m][2]();
  for (const [t, v] of pts) { const s = startOf(t, p).getTime(); const i = keys.findIndex(k => k.getTime() === s); if (i >= 0) vals[i] += +v || 0; }
  return keys.map((k, i) => ({ k, l: lab(k, p), v: vals[i] }));
}
function barsHTML(data, unit) {
  const mx = Math.max(1, ...data.map(d => d.v)), dec = unit === 'km' ? 1 : 0;
  return `<div class="bars" role="img" aria-label="Biểu đồ cột">${data.map((d, i) => { const hh = Math.round(d.v / mx * 100);
    return `<div class="bar ${i === data.length - 1 ? 'cur' : ''}" style="--h:${hh}%" title="${h(d.l)}: ${num(d.v, dec)} ${unit}"><i style="height:${hh}%"></i>${d.v && (data.length <= 8 || i === data.length - 1 || d.v === mx) ? `<span>${num(d.v, dec)}</span>` : ''}</div>`; }).join('')}</div>
   <div class="blab">${data.map((d, i) => `<span>${data.length > 8 && i % 2 && i !== data.length - 1 ? '' : h(d.l)}</span>`).join('')}</div>`;
}
function todayReps() { const k = dkey(Date.now()); return D.sessions.filter(s => dkey(s.t) === k && s.type !== 'hang').reduce((a, s) => a + s.reps, 0); }
function streak() { const days = new Set([...D.sessions, ...D.gym, ...D.runs].map(x => dkey(x.t))); let n = 0, d = new Date(); if (!days.has(dkey(d))) d.setDate(d.getDate() - 1); while (days.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function weekCount(arr, f = () => 1) { const s = startOf(Date.now(), 'week').getTime(); return arr.filter(x => x.t >= s).reduce((a, x) => a + f(x), 0); }
function vSum() {
  const p = sub.sum, m = sub.sumM, data = series(p, m), [mn, unit] = MET[m], tot = data.reduce((a, d) => a + d.v, 0);
  const tr = todayReps(), g = D.goals, gw = weekCount(D.gym), kw = weekCount(D.runs, r => r.km);
  const prev = data.length > 1 ? data[data.length - 2].v : 0, curv = data[data.length - 1].v;
  const ch = prev ? Math.round((curv - prev) / prev * 100) : null;
  return `<h1>${p === 'day' ? 'Hôm nay' : PER[p][0] + ' này'}: ${num(curv, unit === 'km' ? 1 : 0)} ${unit} ${h(mn.toLowerCase())}</h1>
  <p class="mut">${ch == null ? 'Chưa có kỳ trước để so sánh.' : (ch >= 0 ? `Tăng ${ch}%` : `Giảm ${-ch}%`) + ` so với ${PER[p][0].toLowerCase()} trước.`} Tổng ${PER[p][1]} ${PER[p][0].toLowerCase()} gần nhất: ${num(tot, unit === 'km' ? 1 : 0)} ${unit}.</p>
  <div class="chips" role="group" aria-label="Kỳ">${Object.entries(PER).map(([k, [n]]) => `<button class="chip" data-v="${k}" aria-pressed="${k === p}">${n}</button>`).join('')}</div>
  <div class="card">${barsHTML(data, unit)}</div>
  <div class="chips" role="group" aria-label="Chỉ số" id="metc">${Object.entries(MET).map(([k, [n]]) => `<button class="chip" data-v="${k}" aria-pressed="${k === m}">${n}</button>`).join('')}</div>
  <h2>Mục tiêu</h2>
  <div class="grid2">
   <div class="card stat"><span class="k">Rep hôm nay</span><span class="v">${tr}/${g.reps}</span><div class="meter"><i style="width:${Math.min(100, tr / g.reps * 100)}%"></i></div></div>
   <div class="card stat"><span class="k">Buổi gym tuần này</span><span class="v">${gw}/${g.gymWeek}</span><div class="meter"><i style="width:${Math.min(100, gw / g.gymWeek * 100)}%"></i></div></div>
   <div class="card stat"><span class="k">Km tuần này</span><span class="v">${num(kw, 1)}/${g.kmWeek}</span><div class="meter"><i style="width:${Math.min(100, kw / g.kmWeek * 100)}%"></i></div></div>
   <div class="card stat"><span class="k">Chuỗi ngày tập</span><span class="v">${streak()} ngày</span><span class="k">Kỷ lục gym: ${Object.keys(D.pr).length} bài</span></div>
  </div>
  <h2>Gần đây</h2><div class="card list">${recent()}</div>`;
}
function recent() {
  const it = [...D.sessions.map(s => [s.t, `${EXERCISES[s.type].n}: ${s.type === 'hang' ? fmtDur(s.secs) : s.reps + ' rep'}${s.score != null && s.type !== 'hang' ? ` · điểm ${s.score}` : ''}`]),
    ...D.gym.map(g => [g.t, `Gym: ${g.name} · ${g.ex.length} bài`]), ...D.runs.map(r => [r.t, `Chạy ${num(r.km, 2)} km · ${fmtDur(r.sec)}${r.src === 'huawei' ? ' · đồng hồ Huawei' : ''}`])].sort((a, b) => b[0] - a[0]).slice(0, 8);
  return it.length ? it.map(([t, s]) => `<div class="it"><div class="grow">${h(s)}</div><span class="sm mut">${h(fmtT(t))}</span></div>`).join('') : '<p class="mut">Chưa có buổi tập nào. Bắt đầu ở tab Đếm AI, Gym hoặc Chạy bộ.</p>';
}
function bSum() { bindChips('.chips:not(#metc) .chip', v => { sub.sum = v; render(); }); bindChips('#metc .chip', v => { sub.sumM = v; render(); }); }

// ---------- Đếm AI ----------
const cam = { on: false, mode: 'dist', type: 'pushup', counter: null, stream: null, raf: 0, t0: 0, src: 'cam', lastSay: 0 };
function vAI() {
  const e = EXERCISES[cam.type];
  const simple = cam.type === 'pushup' && cam.mode !== 'ai';
  const modes = cam.type === 'pushup' ? `<div class="chips" id="modc" role="group" aria-label="Cách đếm" style="margin-top:8px">${[['dist', 'Khoảng cách (mặc định)'], ['touch', 'Chạm cằm vào màn hình'], ['ai', 'AI phân tích kỹ thuật']].map(([k, n]) => `<button class="chip" data-v="${k}" aria-pressed="${k === cam.mode}">${n}</button>`).join('')}</div>` : '';
  if (simple) return `<h1>Đếm chống đẩy</h1>${exChips()}${modes}${vSimple()}${aiHistory()}`;
  return `<h1>${cam.type === 'pushup' ? 'Chống đẩy — AI phân tích kỹ thuật' : 'Đếm rep bằng AI'}</h1>
  ${exChips()}${modes}  <div class="stage" id="stage"><video id="vid" playsinline muted></video><canvas id="cv"></canvas>
   <div class="hud"><div class="t"><span id="hs">Điểm —</span><span id="hb"></span></div><div class="n" id="hn">0</div><div class="m" id="hm"></div><div class="sm" id="hd" style="padding:0 12px 8px;opacity:.85;text-align:center"></div></div>
   <div class="ph" id="ph"><div><p style="font-weight:600;color:#fff">${h(e.n)}</p><p class="sm">${h(e.tip)}</p></div></div></div>
  <div class="row"><button class="btn pri grow" id="go">Bắt đầu bằng camera trước</button><button class="btn" id="stop" disabled>Dừng và lưu</button></div>
  <label class="btn wide" style="display:grid;place-items:center;margin-top:8px">Phân tích video đã quay<input type="file" id="vf" accept="video/*" hidden></label>
  <p class="sm mut" id="st">Hình ảnh được xử lý ngay trên điện thoại, không gửi đi và không lưu lại.</p>
  ${inFrame ? '<p class="note">Khi mở trong khung xem trước của Claude, trình duyệt chặn camera, GPS và vân tay. Dùng nút "Phân tích video đã quay", hoặc mở bản cài đặt riêng để dùng camera trực tiếp.</p>' : ''}
  <h2>Cách chấm điểm</h2>
  <div class="card sm"><p>Mỗi rep bắt đầu 100 điểm. Rep <b>chưa đủ sâu</b> không được tính (khuỷu tay phải gập ≤ 95° với chống đẩy, gối ≤ 100° với squat). Trừ điểm: <b>võng lưng</b> −25, mông quá cao −15, quá nhanh −10, gối chụm vào (knee valgus) −20, đổ người quá nhiều −15, đu người lấy đà (kipping) −15.</p>
  <p class="mut">Góc khớp được tính trên toạ độ 3D (world landmarks) của mô hình MediaPipe Pose Landmarker, nên đặt máy chéo 30–45° cho kết quả ổn định hơn nhìn thẳng.</p></div>
  ${aiHistory()}`;
}
function exChips() { return `<div class="chips" id="exc" role="group" aria-label="Bài tập">${Object.entries(EXERCISES).map(([k, x]) => `<button class="chip" data-v="${k}" aria-pressed="${k === cam.type}">${h(x.n)}</button>`).join('')}</div>`; }
function aiHistory() { return `<h2>Lịch sử</h2><div class="card list">${D.sessions.slice(-10).reverse().map(s => `<div class="it"><div class="grow"><b>${h(EXERCISES[s.type].n)}</b><br><span class="sm mut">${s.type === 'hang' ? 'Treo ' + fmtDur(s.secs) : `${s.reps} rep${s.bad ? ' · ' + s.bad + ' rep lỗi' : ''}${s.score != null ? ' · điểm ' + s.score : ''}${s.src === 'dist' ? ' · đếm khoảng cách' : s.src === 'touch' ? ' · chạm màn hình' : ''}`}${Object.entries(s.faults || {}).map(([k, v]) => ` · ${h(k)} ×${v}`).join('')}</span></div><span class="sm mut">${h(fmtT(s.t))}</span></div>`).join('') || '<p class="mut">Chưa có.</p>'}</div>`; }
function vSimple() {
  const dist = cam.mode === 'dist';
  return `<div class="card sm" style="margin-top:10px"><b>Cách đặt máy:</b> ${dist ? 'đặt điện thoại <b>nằm ngửa dưới sàn, ngay dưới mặt/ngực</b>, màn hình và camera trước hướng lên người bạn. Khi bạn hạ người xuống, người che dần camera, máy đo độ tối để biết khoảng cách và tự đếm. ' + (isNative ? 'Trong app, máy dùng <b>cảm biến tiệm cận</b> thật (cạnh loa thoại, mép trên): hạ ngực xuống sát máy là tính. ' : '') + 'Cần phòng đủ sáng; không cần AI, không lưu hình.' : 'đặt điện thoại nằm ngửa dưới sàn, ngay dưới cằm. Mỗi lần hạ người, chạm nhẹ <b>cằm hoặc mũi</b> vào màn hình là được tính 1 rep — chắc chắn đủ sâu.'}</div>
  <div class="stage" id="stage" style="aspect-ratio:auto;height:52vh;background:var(--ink)"><video id="vid" playsinline muted style="display:none"></video>
   <div class="hud" style="grid-template-rows:auto 1fr auto"><div class="t"><span id="hs">${dist ? 'Khoảng cách' : 'Chạm để đếm'}</span><span id="hb"></span></div><div class="n" id="hn">0</div>
   <div style="padding:0 16px 16px">${dist ? '<div class="meter" style="height:16px;background:#fff3"><i id="hmeter" style="width:0%;background:#fff"></i></div>' : ''}<div class="m" id="hm" style="padding:8px 0 0"></div></div></div>
   <button id="tz" aria-label="Chạm để đếm" style="position:absolute;inset:0;opacity:0;${dist ? 'display:none' : ''}"></button></div>
  <div class="row"><button class="btn pri grow" id="go">Bắt đầu</button><button class="btn" id="stop" disabled>Dừng và lưu</button></div>
  <p class="sm mut" id="st">${dist ? 'Lần hạ người đầu tiên dùng để tự hiệu chỉnh. Hạ thấp tới khi ngực gần sàn thì mới được tính.' : 'Màn hình sẽ luôn sáng trong khi tập.'}</p>
  ${isNative ? '<p class="note">Bản app dùng cảm biến tiệm cận (proximity sensor). Nếu máy không có cảm biến, app tự chuyển sang đo độ che sáng bằng camera trước.</p>' : '<p class="note">Cảm biến tiệm cận thật (proximity sensor) của điện thoại không đọc được từ trình duyệt Chrome; hãy cài bản app Android (APK) để dùng. Bản web dùng camera trước để đo độ che sáng thay thế.</p>'}`;
}
let wl = null;
async function wake(on) { if (N) { N.keepAwake({ on: !!on }).catch(() => {}); return; } try { if (on && 'wakeLock' in navigator) wl = await navigator.wakeLock.request('screen'); else if (!on && wl) { await wl.release(); wl = null; } } catch {} }
function simpleCounter() { const S = { reps: 0, msg: '' }; return { state: S, result: () => ({ type: 'pushup', reps: S.reps, bad: 0, secs: 0, score: null, faults: {} }) }; }
function simpleRep() { const S = cam.counter.state; S.reps++; const n = $('#hn'); if (n) { n.textContent = S.reps; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); } beep(990, 90); buzz(40); say(String(S.reps)); }
async function startSimple() {
  cam.counter = simpleCounter(); cam.t0 = Date.now(); cam.src = cam.mode; $('#go').disabled = true; $('#stop').disabled = false; wake(true);
  if (cam.mode === 'touch') { cam.on = true; let last = 0; $('#tz').onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (t - last < 450) return; last = t; simpleRep(); }; $('#hm').textContent = 'Chạm cằm vào màn hình mỗi lần xuống'; say('Bắt đầu'); return; }
  if (N && cam.mode === 'dist' && await startProximity()) return;
  if (!navigator.mediaDevices?.getUserMedia) return toast('Trình duyệt không hỗ trợ camera');
  try { cam.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 160 }, height: { ideal: 120 }, frameRate: { ideal: 30 } }, audio: false }); }
  catch (e) { $('#st').textContent = 'Không mở được camera (' + e.name + ').' + (inFrame ? ' Khung xem trước chặn camera, hãy dùng chế độ Chạm cằm.' : ' Hãy cho phép quyền camera.'); $('#go').disabled = false; return; }
  const v = $('#vid'); v.srcObject = cam.stream; await v.play();
  // thử tắt tự động phơi sáng để độ tối phản ánh đúng khoảng cách (nếu máy cho phép)
  try { const tr = cam.stream.getVideoTracks()[0], c = tr.getCapabilities ? tr.getCapabilities() : {}; if (c.exposureMode && c.exposureMode.includes('manual')) await tr.applyConstraints({ advanced: [{ exposureMode: 'manual' }] }); } catch {}
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const cx = cv.getContext('2d', { willReadFrequently: true });
  const st = { ema: null, hi: null, lo: null, down: false, last: 0, t0: Date.now() };
  cam.on = true; say('Bắt đầu'); $('#hm').textContent = 'Vào tư thế chống đẩy, tay thẳng';
  const loop = () => {
    if (!cam.on) return;
    if (v.readyState >= 2) {
      cx.drawImage(v, 0, 0, 32, 24); const px = cx.getImageData(0, 0, 32, 24).data; let L = 0;
      for (let i = 0; i < px.length; i += 4) L += px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114; L /= 768;
      st.ema = st.ema == null ? L : st.ema * .6 + L * .4; const x = st.ema;
      if (st.hi == null) { st.hi = x; st.lo = x; }
      st.hi = Math.max(x, st.hi - .03); st.lo = Math.min(x, st.lo + .03);
      const range = st.hi - st.lo, now = Date.now(), m = $('#hm'), bar = $('#hmeter');
      const near = range > 1 ? 1 - (x - st.lo) / range : 0; if (bar) bar.style.width = Math.round(near * 100) + '%';
      if (range < 20) { if (m && now - st.t0 > 4000) m.textContent = 'Chưa thấy thay đổi: kiểm tra máy nằm dưới mặt, phòng đủ sáng'; }
      else if (!st.down && x < st.lo + range * .3) { st.down = true; if (m) m.textContent = 'Lên!'; }
      else if (st.down && x > st.lo + range * .7) { st.down = false; if (now - st.last > 450) { st.last = now; simpleRep(); } if (m) m.textContent = 'Xuống'; }
      const hs = $('#hs'); if (hs && D.settings.diag !== false) hs.textContent = `Độ sáng ${Math.round(x)} · biên ${Math.round(range)}`;
    }
    cam.raf = requestAnimationFrame(loop);
  };
  loop();
}
// Đếm bằng cảm biến tiệm cận thật (chỉ trong APK). Máy nằm ngửa dưới ngực; cảm biến nằm cạnh loa thoại ở mép trên.
// Ngực xuống gần (thường dưới ~5 cm, tuỳ máy) = "gần"; đẩy lên = "xa" → tính 1 rep.
async function startProximity() {
  let info; try { info = await N.startProximity(); } catch { return false; }
  if (!info || !info.available) { toast('Máy không có cảm biến tiệm cận, dùng camera thay thế'); return false; }
  const st = { near: false, last: 0, nearAt: 0 }; cam.on = true; say('Bắt đầu');
  const m = $('#hm'), bar = $('#hmeter'), hs = $('#hs');
  if (m) m.textContent = 'Vào tư thế chống đẩy, mép trên điện thoại ở dưới ngực';
  if (hs) hs.textContent = 'Cảm biến tiệm cận' + (D.settings.diag !== false ? ` · ${info.name || ''} · tối đa ${info.max} cm` : '');
  const sub = document.getElementById('st'); if (sub) sub.textContent = 'Hạ ngực xuống sát máy (khoảng 5 cm) rồi đẩy lên là được 1 rep. Không dùng camera.';
  cam.prox = await N.addListener('proximity', e => {
    if (!cam.on) return; const now = Date.now();
    const bar2 = $('#hmeter'); if (bar2) bar2.style.width = e.near ? '100%' : '0%';
    const mm = $('#hm');
    if (e.near && !st.near) { st.near = true; st.nearAt = now; if (mm) mm.textContent = 'Lên!'; }
    else if (!e.near && st.near) { st.near = false; if (now - st.last > 450 && now - st.nearAt > 120) { st.last = now; simpleRep(); } if (mm) mm.textContent = 'Xuống'; }
    if (D.settings.diag !== false) { const h2 = $('#hs'); if (h2) h2.textContent = `Tiệm cận ${e.distance} / ${e.max} cm`; }
  });
  if (bar) bar.style.width = '0%';
  return true;
}
function bAI() {
  bindChips('#exc .chip', v => { if (cam.on) return toast('Dừng bài hiện tại trước'); cam.type = v; render(); });
  bindChips('#modc .chip', v => { if (cam.on) return toast('Dừng bài hiện tại trước'); cam.mode = v; render(); });
  if (cam.type === 'pushup' && cam.mode !== 'ai') { $('#go').onclick = () => startSimple(); $('#stop').onclick = () => finishCam(true); return; }
  $('#go').onclick = () => startCam();
  $('#stop').onclick = () => finishCam(true);
  $('#vf').onchange = e => { const f = e.target.files[0]; if (f) startVideo(f); };
}
async function prep() {
  $('#go').disabled = true; $('#st').textContent = 'Đang nạp…';
  try { await loadPose(s => { const el = $('#st'); if (el) el.textContent = s; }, D.settings.delegate || 'CPU'); return true; }
  catch (e) { $('#st').textContent = 'Không nạp được bộ nhận diện: ' + e.message; $('#go').disabled = false; return false; }
}
async function startCam() {
  if (!navigator.mediaDevices?.getUserMedia) return toast('Trình duyệt không hỗ trợ camera');
  if (!(await prep())) return;
  try { cam.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false }); }
  catch (e) { $('#st').textContent = 'Không mở được camera (' + e.name + '). ' + (inFrame ? 'Khung xem trước chặn camera.' : 'Hãy cho phép quyền camera.'); $('#go').disabled = false; return; }
  const v = $('#vid'); v.srcObject = cam.stream; v.classList.add('mir'); $('#cv').classList.add('mir'); await v.play();
  cam.src = 'cam'; wake(true); begin(v);
}
async function startVideo(file) {
  if (cam.on) return; if (!(await prep())) return;
  const v = $('#vid'); v.srcObject = null; v.src = URL.createObjectURL(file); v.classList.remove('mir'); $('#cv').classList.remove('mir');
  v.onended = () => finishCam(true); await v.play().catch(() => {}); cam.src = 'video'; begin(v);
}
function begin(v) {
  cam.on = true; cam.fps = 0; cam.fr = 0; cam.fpsT = 0; cam.counter = makeCounter(cam.type); cam.t0 = Date.now(); cam.lastTs = -1; $('#ph').style.display = 'none';
  $('#stop').disabled = false; $('#st').textContent = cam.src === 'cam' ? 'Đang đếm. Vào tư thế bắt đầu.' : 'Đang phân tích video…';
  say('Bắt đầu'); const cv = $('#cv'), ctx = cv.getContext('2d');
  const loop = () => {
    if (!cam.on) return;
    if (v.readyState >= 2) {
      if (cv.width !== v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; }
      let ts = cam.src === 'cam' ? performance.now() : v.currentTime * 1000; if (ts <= cam.lastTs) ts = cam.lastTs + 1; cam.lastTs = ts;
      let r = null; try { r = detect(v, ts); } catch {}
      draw(ctx, r?.lm, cv.width, cv.height, false, '#e8361e');
      const ev = r ? cam.counter.step(r.lm, r.w, cam.src === 'cam' ? Date.now() : ts) : null;
      cam.fr = (cam.fr || 0) + 1; const nowp = performance.now(); if (!cam.fpsT) cam.fpsT = nowp; if (nowp - cam.fpsT > 1000) { cam.fps = Math.round(cam.fr * 1000 / (nowp - cam.fpsT)); cam.fr = 0; cam.fpsT = nowp; }
      hud(ev);
    }
    cam.raf = requestAnimationFrame(loop);
  };
  loop();
}
function hud(ev) {
  const S = cam.counter.state, n = $('#hn'), m = $('#hm'); if (!n) return;
  if (cam.type === 'hang') { const s = Math.floor(S.hangMs / 1000); n.textContent = fmtDur(s); if (s && s % 10 === 0 && s !== cam.lastSay) { cam.lastSay = s; say(s + ' giây'); } }
  else n.textContent = S.reps;
  if (ev && 'rep' in ev) {
    n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
    if (ev.rep) { beep(990, 90); say(ev.msgs.length ? `${ev.n}. ${ev.msgs[0]}` : String(ev.n)); }
    else { beep(300, 220); buzz(120); say(ev.msgs[0] || 'Không tính'); }
    const sc = S.scores.length ? Math.round(S.scores.reduce((a, b) => a + b, 0) / S.scores.length) : 0;
    $('#hs').textContent = 'Điểm ' + sc; $('#hb').textContent = S.bad ? `Lỗi: ${S.bad}` : '';
  }
  const hd = $('#hd'); if (hd) hd.textContent = D.settings.diag !== false ? `${cam.fps || 0} hình/giây · ${P.delegateUsed} · rõ ${Math.round(P.lastConf * 100)}%${S.dbg ? ' · ' + S.dbg : ''}` : '';
  m.textContent = S.msg || ''; m.className = 'm' + (S.msg && S.msg !== 'Tốt' && S.msg !== 'Đang treo' ? ' bad' : '');
}
function stopCam() { if (cam.prox) { cam.prox.remove().catch(() => {}); cam.prox = null; N.stopProximity().catch(() => {}); } if (cam.on) wake(false); cam.on = false; cancelAnimationFrame(cam.raf); if (cam.stream) { cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; } }
function finishCam(keep) {
  if (!cam.on) return; stopCam(); const v = $('#vid'); if (v) { v.pause(); if (v.src && v.src.startsWith('blob:')) URL.revokeObjectURL(v.src); }
  const r = cam.counter.result();
  if (keep && (r.reps || r.bad || r.secs)) { D.sessions.push({ id: uid(), t: Date.now(), dur: Math.round((Date.now() - cam.t0) / 1000), src: cam.src, ...r }); save();
    say(cam.type === 'hang' ? `Xong. Treo ${r.secs} giây` : `Xong. ${r.reps} rep` + (r.score != null ? `. Điểm ${r.score}` : '')); toast('Đã lưu'); }
  render();
}

// ---------- Gym ----------
function lastSet(ex) { for (let i = D.gym.length - 1; i >= 0; i--) { const e = D.gym[i].ex.find(x => x.id === ex); if (e) { const s = e.sets.filter(s => s.d).pop(); if (s) return s; } } return null; }
const r25 = x => Math.round(x / 2.5) * 2.5;
const W531 = { 1: [[.65, 5], [.75, 5], [.85, '5+']], 2: [[.7, 3], [.8, 3], [.9, '3+']], 3: [[.75, 5], [.85, 3], [.95, '1+']], 4: [[.4, 5], [.5, 5], [.6, 5]] };
function buildDay(p, di) {
  const day = p.days[di];
  return day.ex.map(([id, sets, reps, note]) => {
    const last = lastSet(id);
    if (p.tm && reps === '5/3/1') { const tm = D.prog.tm[id] || 40; return { id, note: `Tuần ${D.prog.week} · TM ${tm} kg`, sets: W531[D.prog.week].map(([pc, r]) => ({ w: r25(tm * pc), r: parseInt(r), tgt: r, d: false })) }; }
    if (p.tm && /BBB/.test(note || '')) { const tm = D.prog.tm[id] || 40; return { id, note, sets: Array.from({ length: sets }, () => ({ w: r25(tm * .5), r: 10, tgt: 10, d: false })) }; }
    return { id, note: note || '', sets: Array.from({ length: sets }, () => ({ w: last?.w || '', r: parseInt(reps) || '', tgt: reps, d: false })) };
  });
}
function vGym() {
  const S = sub.gym;
  const tabs = `<div class="chips" role="group" aria-label="Mục gym">${[['log', 'Buổi tập'], ['prog', 'Giáo án'], ['lib', 'Thư viện'], ['pr', 'Kỷ lục']].map(([k, n]) => `<button class="chip" data-v="${k}" aria-pressed="${k === S}">${n}</button>`).join('')}</div>`;
  if (S === 'prog') return `<h1>Giáo án</h1>${tabs}${vProg()}`;
  if (S === 'lib') return `<h1>Thư viện bài tập</h1>${tabs}<input id="q" type="search" placeholder="Tìm: squat, ngực, xô…" aria-label="Tìm bài tập" style="margin:10px 0"><div class="card list" id="libl">${libList('')}</div>`;
  if (S === 'pr') { const rows = Object.entries(D.pr).sort((a, b) => b[1].e - a[1].e);
    return `<h1>Kỷ lục cá nhân (PR)</h1>${tabs}<p class="mut sm">1RM ước tính theo công thức Epley: tạ × (1 + rep/30).</p><div class="card scroll"><table><thead><tr><th>Bài</th><th class="n">Tạ × rep</th><th class="n">1RM ước tính</th></tr></thead><tbody>${rows.map(([id, r]) => `<tr><td>${h(exName(id))}<br><span class="sm mut">${h(fmtT(r.t))}</span></td><td class="n">${num(r.w, 1)} × ${r.r}</td><td class="n"><b>${num(r.e, 1)} kg</b></td></tr>`).join('') || '<tr><td colspan="3" class="mut">Chưa có kỷ lục. Hoàn thành một set để ghi.</td></tr>'}</tbody></table></div>`; }
  const c = D.cur;
  if (!c) { const p = PROGRAMS.find(x => x.id === D.prog.id), di = D.prog.day % p.days.length;
    return `<h1>Hôm nay: ${h(p.days[di].n)}</h1>${tabs}<p class="mut">Giáo án đang theo: <b>${h(p.name)}</b> · ${h(p.freq)}</p>
    <button class="btn pri wide" id="startDay" style="margin:10px 0">Bắt đầu buổi ${h(p.days[di].n)}</button><button class="btn wide" id="startEmpty">Buổi tự do</button>
    <h2>Các buổi gần đây</h2><div class="card list">${D.gym.slice(-8).reverse().map(g => `<div class="it"><div class="grow"><b>${h(g.name)}</b><br><span class="sm mut">${g.ex.map(e => h(exName(e.id).split(' (')[0])).join(', ')}</span></div><span class="sm mut">${h(fmtT(g.t))}</span></div>`).join('') || '<p class="mut">Chưa có.</p>'}</div>`; }
  return `<h1>${h(c.name)}</h1>${tabs}<p class="mut sm">Bắt đầu lúc ${h(fmtT(c.t))}. Tích ✓ mỗi set để bật hẹn giờ nghỉ ${D.settings.rest} giây.</p>
   ${c.ex.map((e, ei) => `<div class="card"><div class="row"><h3 class="grow">${h(exName(e.id))}</h3><button class="ib" data-delex="${ei}" aria-label="Xoá bài">✕</button></div>${e.note ? `<span class="tag">${h(e.note)}</span>` : ''}
     <div class="set i"><span>#</span><span>kg</span><span>rep</span><span>✓</span></div>
     ${e.sets.map((s, si) => `<div class="set ${s.d ? 'done' : ''}"><span class="i">${si + 1}</span><input inputmode="decimal" data-w="${ei}.${si}" value="${h(s.w)}" aria-label="kg"><input inputmode="numeric" data-r="${ei}.${si}" value="${h(s.r)}" placeholder="${h(s.tgt || '')}" aria-label="rep"><input type="checkbox" data-d="${ei}.${si}" ${s.d ? 'checked' : ''} aria-label="Xong set"></div>`).join('')}
     <button class="btn" data-addset="${ei}">+ Set</button></div>`).join('')}
   <div class="row"><select id="addEx" class="grow" aria-label="Thêm bài"><option value="">+ Thêm bài từ thư viện</option>${EX.map(e => `<option value="${e[0]}">${h(e[1])} (${h(e[2])})</option>`).join('')}</select></div>
   <div class="row" style="margin-top:12px"><button class="btn pri grow" id="finish">Kết thúc buổi</button><button class="btn" id="cancel">Huỷ</button></div>`;
}
function libList(q) { q = q.toLowerCase(); return EX.filter(e => e.join(' ').toLowerCase().includes(q)).map(e => `<div class="it"><div class="grow"><b>${h(e[1])}</b> <span class="mut">(${h(e[2])})</span><br><span class="sm mut">${h(e[3])} · ${h(e[4])}</span></div>${D.cur ? `<button class="btn" data-libadd="${e[0]}">Thêm</button>` : ''}</div>`).join('') || '<p class="mut">Không tìm thấy.</p>'; }
function vProg() {
  const cats = ['Powerlifting', 'Thể hình', 'Sức khoẻ'];
  return `<div class="card"><h3>Gợi ý cho bạn (nam 40 tuổi, 70 kg)</h3><ul class="sm">${NOTES40.map(n => `<li>${h(n)}</li>`).join('')}</ul></div>
   ${cats.map(c => `<h2>${c}</h2>${PROGRAMS.filter(p => p.cat === c).map(p => `<details class="card" ${p.id === D.prog.id ? 'open' : ''}><summary>${h(p.name)} ${p.id === D.prog.id ? '<span class="tag r">Đang theo</span>' : ''}</summary>
     <p class="sm mut">${h(p.by)} · ${h(p.freq)}</p><p class="sm">${h(p.prog)}</p>
     ${p.days.map(d => `<p class="sm"><b>${h(d.n)}:</b> ${d.ex.map(([id, s, r, n]) => `${h(exName(id))} ${s}×${h(r)}${n ? ` <span class="mut">(${h(n)})</span>` : ''}`).join('; ') || 'Chạy bộ hoặc đi bộ nhanh 30–45 phút ở mức vừa.'}</p>`).join('')}
     ${p.tm ? `<div class="grid2">${['squat', 'bench', 'dead', 'ohp'].map(k => `<label class="f">TM ${h(exName(k).split(' (')[0])} (kg)<input inputmode="decimal" data-tm="${k}" value="${D.prog.tm[k]}"></label>`).join('')}<label class="f">Tuần trong chu kỳ<select id="w531">${[1, 2, 3, 4].map(w => `<option ${w === D.prog.week ? 'selected' : ''}>${w}</option>`).join('')}</select></label></div>` : ''}
     <p class="sm">Nguồn: ${p.src.map(([t, u]) => `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(t)}</a>`).join(' · ')}</p>
     <button class="btn ${p.id === D.prog.id ? '' : 'pri'}" data-pick="${p.id}">${p.id === D.prog.id ? 'Đang theo giáo án này' : 'Theo giáo án này'}</button></details>`).join('')}`).join('')}`;
}
function updatePR(id, w, r) { w = +w; r = +r; if (!w || !r) return false; const e = w * (1 + r / 30); const o = D.pr[id]; if (!o || e > o.e + 0.01) { D.pr[id] = { w, r, e, t: Date.now() }; return true; } return false; }
function bGym() {
  bindChips('.chips .chip', v => { sub.gym = v; render(); });
  const q = $('#q'); if (q) q.oninput = () => { $('#libl').innerHTML = libList(q.value); bindLib(); };
  const bindLib = () => app.querySelectorAll('[data-libadd]').forEach(b => b.onclick = () => { D.cur.ex.push({ id: b.dataset.libadd, note: '', sets: [{ w: lastSet(b.dataset.libadd)?.w || '', r: '', d: false }] }); save(); toast('Đã thêm vào buổi tập'); });
  bindLib();
  app.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { if (D.prog.id !== b.dataset.pick) { D.prog.id = b.dataset.pick; D.prog.day = 0; save(); } render(); });
  app.querySelectorAll('[data-tm]').forEach(i => i.onchange = () => { D.prog.tm[i.dataset.tm] = +i.value.replace(',', '.') || 0; save(); });
  const w = $('#w531'); if (w) w.onchange = () => { D.prog.week = +w.value; save(); };
  const sd = $('#startDay'); if (sd) sd.onclick = () => { const p = PROGRAMS.find(x => x.id === D.prog.id), di = D.prog.day % p.days.length; D.cur = { name: `${p.name} — ${p.days[di].n}`, prog: p.id, day: di, t: Date.now(), ex: buildDay(p, di) }; save(); render(); };
  const se = $('#startEmpty'); if (se) se.onclick = () => { D.cur = { name: 'Buổi tự do', t: Date.now(), ex: [] }; save(); render(); };
  const at = (s) => s.split('.').map(Number);
  app.querySelectorAll('[data-w]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.w); D.cur.ex[a].sets[b].w = i.value.replace(',', '.'); save(); });
  app.querySelectorAll('[data-r]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.r); D.cur.ex[a].sets[b].r = i.value; save(); });
  app.querySelectorAll('[data-d]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.d), s = D.cur.ex[a].sets[b]; s.d = i.checked; i.closest('.set').classList.toggle('done', i.checked);
    if (i.checked) { s.at = Date.now(); if (updatePR(D.cur.ex[a].id, s.w, s.r)) { toast('Kỷ lục mới! ' + exName(D.cur.ex[a].id)); say('Kỷ lục mới'); } startRest(D.settings.rest); } save(); });
  app.querySelectorAll('[data-addset]').forEach(b => b.onclick = () => { const e = D.cur.ex[+b.dataset.addset], l = e.sets[e.sets.length - 1] || {}; e.sets.push({ w: l.w || '', r: l.r || '', tgt: l.tgt, d: false }); save(); render(); });
  app.querySelectorAll('[data-delex]').forEach(b => b.onclick = () => { D.cur.ex.splice(+b.dataset.delex, 1); save(); render(); });
  const ae = $('#addEx'); if (ae) ae.onchange = () => { if (!ae.value) return; D.cur.ex.push({ id: ae.value, note: '', sets: [{ w: lastSet(ae.value)?.w || '', r: '', d: false }] }); save(); render(); };
  const fi = $('#finish'); if (fi) fi.onclick = () => { const c = D.cur; c.dur = Math.round((Date.now() - c.t) / 1000); c.ex = c.ex.filter(e => e.sets.some(s => s.d)); if (c.ex.length) { D.gym.push(c); if (c.prog) D.prog.day++; toast('Đã lưu buổi tập'); } D.cur = null; rest.end = 0; save(); render(); };
  const ca = $('#cancel'); if (ca) ca.onclick = () => confirmDlg('Huỷ buổi tập này? Các set chưa lưu sẽ mất.', () => { D.cur = null; rest.end = 0; save(); render(); });
}

// Hẹn giờ nghỉ — dùng đồng hồ của điện thoại (Date.now), vẫn đúng khi màn hình tắt rồi mở lại
const rest = { end: 0, t: 0, warned: false };
function startRest(sec) { rest.end = Date.now() + sec * 1000; rest.warned = false; restUI(); }
function restUI() {
  clearInterval(rest.t); const box = $('#restBox'); if (!box) return;
  document.body.classList.toggle('resting', !!rest.end);
  if (!rest.end) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="rest" role="timer"><span class="grow">Nghỉ giữa set</span><span class="v" id="rv"></span><button data-r="-15">−15s</button><button data-r="15">+15s</button><button data-r="x">Bỏ</button></div>`;
  const tick = () => { const left = Math.ceil((rest.end - Date.now()) / 1000);
    if (left <= 0) { rest.end = 0; restUI(); beep(880, 300); setTimeout(() => beep(1175, 300), 350); buzz([200, 100, 200]); say('Hết giờ nghỉ. Vào set tiếp theo'); return; }
    if (left === 10 && !rest.warned) { rest.warned = true; beep(660, 120); }
    const v = $('#rv'); if (v) v.textContent = fmtDur(left); };
  box.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.r === 'x') { rest.end = 0; restUI(); } else { rest.end += +b.dataset.r * 1000; tick(); } });
  tick(); rest.t = setInterval(tick, 500);
}

// ---------- Chạy bộ ----------
const run = { on: false, paused: false, pts: [], dist: 0, t0: 0, acc: 0, last: 0, watch: null, tick: 0, lastKm: 0 };
const hav = (a, b) => { const R = 6371e3, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const runSec = () => run.acc + (run.on && !run.paused ? (Date.now() - run.last) / 1000 : 0);
const pace = (sec, km) => km > 0.01 ? fmtDur(sec / km) + '/km' : '—';
function vRun() {
  const s = runSec(), km = run.dist / 1000;
  return `<h1>Chạy bộ</h1>
  <div class="card"><div class="grid2"><div class="stat"><span class="k">Quãng đường</span><span class="v" id="rk">${num(km, 2)} km</span></div><div class="stat"><span class="k">Thời gian</span><span class="v" id="rt">${fmtDur(s)}</span></div>
   <div class="stat"><span class="k">Tốc độ trung bình (pace)</span><span class="v" id="rp">${pace(s, km)}</span></div><div class="stat"><span class="k">Tín hiệu GPS</span><span class="v" id="ra" style="font-size:22px">${run.accM ? '±' + Math.round(run.accM) + ' m' : '—'}</span></div></div>
   <div class="row" style="margin-top:12px">${!run.on ? '<button class="btn pri grow" id="rgo">Bắt đầu chạy (GPS)</button>' : `<button class="btn grow" id="rpause">${run.paused ? 'Tiếp tục' : 'Tạm dừng'}</button><button class="btn pri grow" id="rstop">Kết thúc và lưu</button>`}</div>
   <p class="sm mut" id="rmsg">Giữ màn hình mở khi chạy: bản web không ghi GPS được khi tắt màn hình. Mỗi km sẽ đọc to tốc độ nếu bật giọng nói.</p></div>
  <h2>Thêm từ đồng hồ Huawei</h2>
  <div class="card"><p class="sm">Bản thử chưa kết nối trực tiếp được đồng hồ Huawei (cần ứng dụng gốc dùng Huawei Health Kit). Hiện có hai cách: nhập tay chỉ số trên đồng hồ, hoặc nhập tệp GPX/TCX nếu bạn xuất được buổi chạy ra tệp.</p>
   <form id="rman" class="grid2"><label class="f">Ngày giờ<input type="datetime-local" id="mt" required></label><label class="f">Quãng đường (km)<input id="mk" inputmode="decimal" required></label>
   <label class="f">Thời gian (phút)<input id="mm" inputmode="decimal" required></label><label class="f">Nhịp tim TB (bpm)<input id="mh" inputmode="numeric"></label>
   <label class="f">Calo (kcal)<input id="mc" inputmode="numeric"></label><label class="f">Nguồn<select id="ms"><option value="huawei">Đồng hồ Huawei</option><option value="manual">Nhập tay khác</option></select></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu buổi chạy</button></form>
   <label class="btn wide" style="display:grid;place-items:center;margin-top:8px">Nhập tệp GPX / TCX<input type="file" id="rf" accept=".gpx,.tcx,application/gpx+xml,application/xml,text/xml" hidden></label></div>
  <h2>Lịch sử</h2><div class="card list">${D.runs.slice(-12).reverse().map(r => `<div class="it"><div class="grow"><b>${num(r.km, 2)} km</b> · ${fmtDur(r.sec)} · ${pace(r.sec, r.km)}<br><span class="sm mut">${r.src === 'huawei' ? 'Đồng hồ Huawei' : r.src === 'gps' ? 'GPS điện thoại' : r.src === 'file' ? 'Tệp ' + h(r.fmt || '') : 'Nhập tay'}${r.hr ? ' · ' + r.hr + ' bpm' : ''}${r.kcal ? ' · ' + r.kcal + ' kcal' : ''}</span></div><span class="sm mut">${h(fmtT(r.t))}</span></div>`).join('') || '<p class="mut">Chưa có.</p>'}</div>`;
}
function bRun() {
  const mt = $('#mt'); const d = new Date(); mt.value = `${dkey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('#rman').onsubmit = e => { e.preventDefault(); const km = +$('#mk').value.replace(',', '.'), mn = +$('#mm').value.replace(',', '.'); if (!(km > 0 && mn > 0)) return toast('Nhập quãng đường và thời gian');
    D.runs.push({ id: uid(), t: new Date($('#mt').value).getTime() || Date.now(), km, sec: mn * 60, hr: +$('#mh').value || null, kcal: +$('#mc').value || null, src: $('#ms').value }); save(); toast('Đã lưu'); render(); };
  $('#rf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const r = parseTrack(await f.text()); D.runs.push({ id: uid(), ...r }); save(); toast(`Đã nhập ${num(r.km, 2)} km`); render(); } catch (err) { toast('Không đọc được tệp: ' + err.message); } };
  const go = $('#rgo'); if (go) go.onclick = startRun;
  const pz = $('#rpause'); if (pz) pz.onclick = () => { if (run.paused) { run.paused = false; run.last = Date.now(); } else { run.acc = runSec(); run.paused = true; } render(); };
  const st = $('#rstop'); if (st) st.onclick = stopRun;
  clearInterval(run.tick); if (run.on) run.tick = setInterval(runHud, 1000);
}
function startRun() {
  if (!navigator.geolocation) return toast('Không có GPS');
  Object.assign(run, { on: true, paused: false, pts: [], dist: 0, acc: 0, last: Date.now(), t0: Date.now(), lastKm: 0, accM: 0 });
  run.watch = navigator.geolocation.watchPosition(p => {
    run.accM = p.coords.accuracy; if (run.paused || p.coords.accuracy > 30) return; // bỏ điểm sai số lớn
    const pt = [p.coords.latitude, p.coords.longitude, p.timestamp], prev = run.pts[run.pts.length - 1];
    if (prev) { const dd = hav(prev, pt), dt = (pt[2] - prev[2]) / 1000; if (dd < 2 || (dt > 0 && dd / dt > 12)) return; run.dist += dd; }
    run.pts.push(pt);
    const k = Math.floor(run.dist / 1000); if (k > run.lastKm) { run.lastKm = k; const s = runSec(); say(`${k} ki lô mét. Tốc độ ${Math.floor(s / k / 60)} phút ${Math.round(s / k % 60)} giây mỗi ki lô mét`); }
  }, err => { const m = $('#rmsg'); if (m) m.textContent = 'Lỗi GPS: ' + err.message + (inFrame ? ' (khung xem trước chặn vị trí)' : ''); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  say('Bắt đầu chạy'); wake(true); render();
}
function runHud() { const s = runSec(), km = run.dist / 1000; const a = $('#rk'); if (!a) return; a.textContent = num(km, 2) + ' km'; $('#rt').textContent = fmtDur(s); $('#rp').textContent = pace(s, km); $('#ra').textContent = run.accM ? '±' + Math.round(run.accM) + ' m' : '—'; }
function stopRun() {
  const s = runSec(); wake(false); navigator.geolocation.clearWatch(run.watch); clearInterval(run.tick); run.on = false;
  if (run.dist > 50) { D.runs.push({ id: uid(), t: run.t0, km: run.dist / 1000, sec: s, src: 'gps' }); save(); say(`Xong. ${num(run.dist / 1000, 2)} ki lô mét`); toast('Đã lưu buổi chạy'); } else toast('Quãng đường quá ngắn, không lưu');
  run.dist = 0; run.acc = 0; render();
}
function parseTrack(txt) {
  const x = new DOMParser().parseFromString(txt, 'application/xml'); if (x.querySelector('parsererror')) throw new Error('XML lỗi');
  const isT = !!x.querySelector('TrainingCenterDatabase'), pts = [], hrs = [];
  if (isT) x.querySelectorAll('Trackpoint').forEach(tp => { const la = tp.querySelector('LatitudeDegrees'), lo = tp.querySelector('LongitudeDegrees'), t = tp.querySelector('Time'), hr = tp.querySelector('HeartRateBpm Value'); if (hr) hrs.push(+hr.textContent); if (t) pts.push([la ? +la.textContent : null, lo ? +lo.textContent : null, Date.parse(t.textContent)]); });
  else x.querySelectorAll('trkpt').forEach(tp => { const t = tp.querySelector('time'); const hr = [...tp.getElementsByTagName('*')].find(e => /(^|:)hr$/.test(e.tagName)); if (hr) hrs.push(+hr.textContent); pts.push([+tp.getAttribute('lat'), +tp.getAttribute('lon'), t ? Date.parse(t.textContent) : NaN]); });
  if (pts.length < 2) throw new Error('Không có điểm GPS');
  let dist = 0; for (let i = 1; i < pts.length; i++) if (pts[i][0] != null && pts[i - 1][0] != null) dist += hav(pts[i - 1], pts[i]);
  if (isT) { const ds = [...x.querySelectorAll('Lap > DistanceMeters')].reduce((a, e) => a + +e.textContent, 0); if (ds > 0) dist = ds; }
  const ts = pts.map(p => p[2]).filter(Number.isFinite); if (ts.length < 2) throw new Error('Thiếu thời gian');
  return { t: ts[0], km: dist / 1000, sec: (ts[ts.length - 1] - ts[0]) / 1000, hr: hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null, src: 'file', fmt: isT ? 'TCX' : 'GPX' };
}

// ---------- Cơ thể & mục tiêu ----------
function vBody() {
  const pr = D.settings.profile, last = D.body[D.body.length - 1], w = last?.w || pr.weight, hm = pr.height / 100, bmi = w / (hm * hm);
  const cls = bmi < 18.5 ? 'Thiếu cân' : bmi < 23 ? 'Bình thường' : bmi < 25 ? 'Thừa cân' : 'Béo phì';
  const pts = D.body.slice(-30);
  return `<h1>Cân nặng ${num(w, 1)} kg · BMI ${num(bmi, 1)}</h1>
  <p class="mut">${cls} theo ngưỡng BMI cho người châu Á của WHO (thừa cân từ 23). Mục tiêu: ${num(D.goals.weight, 1)} kg${last ? ` · còn ${num(Math.abs(w - D.goals.weight), 1)} kg` : ''}.</p>
  <div class="card">${pts.length > 1 ? lineSVG(pts) : '<p class="mut">Ghi ít nhất 2 lần để thấy đường xu hướng.</p>'}</div>
  <form id="bf" class="card grid2"><label class="f">Cân nặng (kg)<input id="bw" inputmode="decimal" required value="${h(last?.w || '')}"></label><label class="f">Mỡ cơ thể (%)<input id="bp" inputmode="decimal" value="${h(last?.f || '')}"></label>
   <label class="f">Vòng eo (cm)<input id="be" inputmode="decimal" value="${h(last?.waist || '')}"></label><label class="f">Cơ (kg)<input id="bm" inputmode="decimal" value="${h(last?.m || '')}"></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu chỉ số hôm nay</button></form>
  <h2>Mục tiêu và nhắc nhở</h2>
  <form id="gf" class="card grid2"><label class="f">Rep mỗi ngày<input id="g1" inputmode="numeric" value="${D.goals.reps}"></label><label class="f">Buổi gym mỗi tuần<input id="g2" inputmode="numeric" value="${D.goals.gymWeek}"></label>
   <label class="f">Km mỗi tuần<input id="g3" inputmode="decimal" value="${D.goals.kmWeek}"></label><label class="f">Cân nặng mục tiêu (kg)<input id="g4" inputmode="decimal" value="${D.goals.weight}"></label>
   <label class="f">Giờ nhắc hằng ngày<input id="g5" type="time" value="${h(D.goals.remind)}"></label><label class="f">Chiều cao (cm)<input id="g6" inputmode="numeric" value="${pr.height}"></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu mục tiêu</button></form>
  <p class="note">Nhắc nhở hiện chỉ báo khi ứng dụng đang mở (hoặc chạy nền ở bản cài đặt). Bản app gốc sẽ dùng thông báo hệ thống đúng giờ.</p>
  <h2>Lịch sử</h2><div class="card scroll"><table><thead><tr><th>Ngày</th><th class="n">kg</th><th class="n">Mỡ %</th><th class="n">Eo</th></tr></thead><tbody>${D.body.slice(-12).reverse().map(b => `<tr><td>${h(new Date(b.t).toLocaleDateString('vi-VN'))}</td><td class="n">${num(b.w, 1)}</td><td class="n">${b.f ? num(b.f, 1) : '—'}</td><td class="n">${b.waist ? num(b.waist) : '—'}</td></tr>`).join('') || '<tr><td colspan="4" class="mut">Chưa có.</td></tr>'}</tbody></table></div>`;
}
function lineSVG(pts) {
  const W = 340, H = 150, ws = pts.map(p => p.w), mn = Math.min(...ws, D.goals.weight) - 1, mx = Math.max(...ws, D.goals.weight) + 1;
  const X = i => 10 + i / (pts.length - 1) * (W - 20), Y = v => 10 + (mx - v) / (mx - mn) * (H - 30);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Biểu đồ cân nặng"><line x1="10" x2="${W - 10}" y1="${Y(D.goals.weight)}" y2="${Y(D.goals.weight)}" stroke="var(--ok)" stroke-dasharray="5 5"/><text x="${W - 12}" y="${Y(D.goals.weight) - 5}" text-anchor="end" font-size="11" fill="var(--ok)">mục tiêu</text>
   <polyline fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" points="${pts.map((p, i) => X(i) + ',' + Y(p.w)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.w)}" r="3.5" fill="var(--ink)"/>`).join('')}
   <text x="10" y="${H - 4}" font-size="11" fill="currentColor" opacity=".6">${h(new Date(pts[0].t).toLocaleDateString('vi-VN'))}</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${h(new Date(pts[pts.length - 1].t).toLocaleDateString('vi-VN'))}</text></svg>`;
}
function bBody() {
  const n = id => +($(id).value || '').replace(',', '.') || null;
  $('#bf').onsubmit = e => { e.preventDefault(); const w = n('#bw'); if (!w) return; const k = dkey(Date.now()); D.body = D.body.filter(b => dkey(b.t) !== k); D.body.push({ t: Date.now(), w, f: n('#bp'), waist: n('#be'), m: n('#bm') }); D.settings.profile.weight = w; save(); toast('Đã lưu'); render(); };
  $('#gf').onsubmit = e => { e.preventDefault(); D.goals = { reps: n('#g1') || 100, gymWeek: n('#g2') || 3, kmWeek: n('#g3') || 10, weight: n('#g4') || 68, remind: $('#g5').value || '18:30' }; D.settings.profile.height = n('#g6') || 170;
    if ('Notification' in window && Notification.permission === 'default' && !inFrame) Notification.requestPermission().catch(() => {}); save(); toast('Đã lưu mục tiêu'); render(); };
}
let remT = 0;
function remindLoop() { clearInterval(remT); remT = setInterval(() => { if (!D) return; const d = new Date(), [hh, mm] = (D.goals.remind || '').split(':').map(Number); const k = dkey(d);
  if (d.getHours() === hh && d.getMinutes() === mm && D.lastRemind !== k) { D.lastRemind = k; save(); const left = D.goals.reps - todayReps();
    const msg = left > 0 ? `Hôm nay còn ${left} rep để đạt mục tiêu.` : 'Bạn đã đạt mục tiêu rep hôm nay!'; toast('Nhắc tập: ' + msg); say('Nhắc tập. ' + msg);
    if (N) { N.notify({ title: 'Bự — nhắc tập', body: msg }).catch(() => {}); return; }
    try { if (Notification.permission === 'granted') new Notification('Bự — nhắc tập', { body: msg, icon: 'icon-192.png' }); } catch {} } }, 20000); }

// ---------- Cài đặt ----------
async function vSetAsync() {
  const ba = await V.bioAvailable(), be = await V.bioEnrolled(); const el = $('#bioBox'); if (!el) return;
  el.innerHTML = !ba ? `<p class="sm mut">Máy hoặc trình duyệt này ${isNative ? 'chưa có vân tay đủ mạnh (Class 3). Hãy thêm vân tay trong Cài đặt Android → Sinh trắc học và bảo mật.' : 'chưa cho dùng vân tay/khuôn mặt cho web' + (inFrame ? ' (khung xem trước chặn)' : '') + '.'} PIN vẫn bảo vệ dữ liệu.</p>`
    : be ? '<p class="sm">Đã bật mở khoá bằng sinh trắc học.</p><button class="btn" id="bioOff">Tắt vân tay / khuôn mặt</button>' : '<button class="btn pri" id="bioOn">Bật mở khoá bằng vân tay / khuôn mặt</button>';
  if (ba && !be && V.bioNeedsPin()) $('#bioOn').insertAdjacentHTML('beforebegin', '<label class="f">Nhập PIN để bật vân tay<input id="bpin" type="password" inputmode="numeric" autocomplete="current-password"></label>');
  const on = $('#bioOn'); if (on) on.onclick = async () => { try { const bp = $('#bpin'); await V.bioEnroll(bp ? bp.value : undefined); if (bp) bp.value = ''; toast('Đã bật'); vSetAsync(); } catch (e) { toast('Không bật được: ' + e.message); } };
  const off = $('#bioOff'); if (off) off.onclick = async () => { await V.bioRemove(); toast('Đã tắt'); vSetAsync(); };
}
function vSet() {
  const s = D.settings;
  return `<h1>Cài đặt</h1>
  <div class="card"><h3>Giọng nói</h3><div class="row"><label class="row grow" for="sv"><input type="checkbox" id="sv" ${s.voice ? 'checked' : ''}> Đọc to số rep, lỗi tư thế, hết giờ nghỉ</label><button class="btn" id="tv">Nghe thử</button></div>
   <p class="sm mut">Dùng giọng tiếng Việt của máy (Cài đặt Android → Quản lý chung → Chuyển văn bản thành giọng nói → cài gói tiếng Việt nếu chưa có).</p></div>
  <div class="card grid2"><label class="f">Nghỉ giữa set mặc định (giây)<input id="sr" inputmode="numeric" value="${s.rest}"></label><label class="f">Tự khoá sau khi rời app (phút)<input id="sl" inputmode="numeric" value="${s.autoLock}"></label>
   <label class="f">Bộ xử lý AI<select id="sdl"><option value="CPU" ${s.delegate !== 'GPU' ? 'selected' : ''}>CPU (ổn định, khuyên dùng Note 9)</option><option value="GPU" ${s.delegate === 'GPU' ? 'selected' : ''}>GPU (nhanh hơn, có thể sai)</option></select></label><label class="f">Thông tin chẩn đoán<select id="sdg"><option value="1" ${s.diag !== false ? 'selected' : ''}>Hiện</option><option value="0" ${s.diag === false ? 'selected' : ''}>Ẩn</option></select></label>
   <label class="f">Tuổi<input id="sa" inputmode="numeric" value="${s.profile.age}"></label><label class="f">Giới tính<select id="sx"><option ${s.profile.sex === 'Nam' ? 'selected' : ''}>Nam</option><option ${s.profile.sex === 'Nữ' ? 'selected' : ''}>Nữ</option></select></label></div>
  <h2>Bảo mật</h2>
  <div class="card"><div id="bioBox"><p class="sm mut">Đang kiểm tra…</p></div>
   <p class="sm mut">${isNative ? 'Vân tay chỉ được kiểm tra bởi chip bảo mật của điện thoại (BiometricPrompt + Android Keystore). Nhận diện khuôn mặt/mống mắt của Note 9 không đủ an toàn để mở khoá mã hoá nên chỉ dùng vân tay.' : 'Vân tay/khuôn mặt chỉ được kiểm tra bởi chip bảo mật của điện thoại (chuẩn WebAuthn).'} Ứng dụng không bao giờ nhận, lưu hay gửi dữ liệu sinh trắc học; chúng không nằm trong tệp sao lưu.</p>
   <form id="cp" class="grid2" style="margin-top:10px"><label class="f">PIN cũ<input id="p0" type="password" inputmode="numeric" autocomplete="current-password" required></label><label class="f">PIN mới (6–12 số)<input id="p1" type="password" inputmode="numeric" pattern="[0-9]{6,12}" autocomplete="new-password" required></label><button class="btn" style="grid-column:1/-1">Đổi PIN</button></form></div>
  <h2>Sao lưu và chuyển sang máy mới</h2>
  <div class="card"><p class="sm">Tạo tệp sao lưu được mã hoá AES-256-GCM bằng mật khẩu riêng (tối thiểu 10 ký tự). Cất tệp ở nơi bạn chọn (Google Drive, máy tính…). Trên máy mới: cài Bự, tạo PIN, rồi nhập tệp và mật khẩu. Không ai đọc được tệp nếu không có mật khẩu.</p>
   <form id="ex" class="row"><input id="xp" type="password" minlength="10" required placeholder="Mật khẩu sao lưu" aria-label="Mật khẩu sao lưu" class="grow" autocomplete="new-password"><button class="btn pri">Tạo tệp</button></form>
   <div id="exOut"></div>
   <form id="im" class="grid2" style="margin-top:12px"><label class="f">Tệp sao lưu<input type="file" id="if" accept=".json,.bu,application/json"></label><label class="f">hoặc dán nội dung<textarea id="it" rows="2"></textarea></label><label class="f">Mật khẩu<input id="ip" type="password" required></label><button class="btn">Khôi phục</button></form></div>
  <h2>Quyền riêng tư</h2>
  <div class="card sm"><ul><li>Toàn bộ dữ liệu nằm trên điện thoại, mã hoá AES-256-GCM; khoá sinh từ PIN qua PBKDF2-SHA256 600.000 vòng.</li><li>Không có máy chủ, không tài khoản, không quảng cáo, không theo dõi. Ảnh camera chỉ xử lý trong bộ nhớ, không ghi lại.</li><li>Nhập sai PIN 5 lần sẽ bị khoá tạm, thời gian tăng dần.</li></ul>
   <button class="btn" id="wipe" style="color:var(--red)">Xoá toàn bộ dữ liệu trên máy</button></div>
  <h2>Giới thiệu bản thử</h2>
  <div class="card sm"><p>Bự — bản thử (prototype) dạng web, tối ưu Galaxy Note 9 + Chrome. Nhận diện tư thế: <a href="https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js" target="_blank" rel="noopener noreferrer">MediaPipe Pose Landmarker</a> (Google), chạy trên máy.</p>
   <p>Đồng hồ Huawei: kết nối trực tiếp cần ứng dụng gốc dùng <a href="https://developer.huawei.com/consumer/en/hms/huaweihealth/" target="_blank" rel="noopener noreferrer">Huawei Health Kit</a>, sẽ làm ở bản app.</p>
   <p class="mut">${inFrame ? 'Bạn đang xem trong khung xem trước: camera, GPS, vân tay và lưu lâu dài có thể bị chặn.' : 'Bạn đang chạy bản độc lập.'}</p></div>`;
}
function bSet() {
  vSetAsync(); const s = D.settings;
  $('#sv').onchange = e => { s.voice = e.target.checked; save(); };
  $('#tv').onclick = () => { const o = s.voice; s.voice = true; say('Một. Hai. Ba. Chưa đủ sâu'); s.voice = o; };
  $('#sr').onchange = e => { s.rest = Math.max(10, +e.target.value || 120); save(); };
  $('#sl').onchange = e => { s.autoLock = Math.max(1, +e.target.value || 3); save(); };
  $('#sdl').onchange = e => { s.delegate = e.target.value; P.resetPose(); save(); toast('Đã đổi bộ xử lý AI'); };
  $('#sdg').onchange = e => { s.diag = e.target.value === '1'; save(); };
  $('#sa').onchange = e => { s.profile.age = +e.target.value || 40; save(); };
  $('#sx').onchange = e => { s.profile.sex = e.target.value; save(); };
  $('#cp').onsubmit = async e => { e.preventDefault(); try { await V.changePin($('#p0').value, $('#p1').value); toast('Đã đổi PIN'); e.target.reset(); } catch { toast('PIN cũ không đúng'); } };
  $('#ex').onsubmit = async e => { e.preventDefault(); const txt = await V.exportBackup(D, $('#xp').value); $('#xp').value = '';
    const name = `bu-saoluu-${dkey(Date.now())}.json`; let dl = false;
    let where = ''; if (N) { try { where = (await N.saveFile({ name, text: txt })).path; dl = true; } catch (e) { toast(e.message); } }
    else try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); dl = !inFrame; } catch {}
    $('#exOut').innerHTML = `<p class="sm">${dl ? 'Đã lưu tệp ' + h(where || name) + '. ' : ''}Bạn cũng có thể sao chép nội dung đã mã hoá:</p><div class="row"><button class="btn" id="cpy">Sao chép</button><span class="sm mut">${num(txt.length / 1024, 1)} KB</span></div>`;
    $('#cpy').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Đã sao chép'), () => toast('Không sao chép được')); };
  $('#im').onsubmit = async e => { e.preventDefault(); try { const f = $('#if').files[0]; const txt = f ? await f.text() : $('#it').value.trim(); const obj = await V.importBackup(txt, $('#ip').value);
      confirmDlg(`Khôi phục sẽ thay dữ liệu hiện tại bằng bản sao lưu (${obj.sessions?.length || 0} buổi AI, ${obj.gym?.length || 0} buổi gym, ${obj.runs?.length || 0} buổi chạy). Tiếp tục?`, () => { D = { ...DEF(), ...obj }; save(); toast('Đã khôi phục'); render(); }); }
    catch { toast('Sai mật khẩu hoặc tệp hỏng'); } };
  $('#wipe').onclick = () => confirmDlg('Xoá vĩnh viễn toàn bộ dữ liệu và mã PIN trên máy này? Không thể hoàn tác.', async () => { await V.wipe(); D = null; lockScreen(); });
}
function confirmDlg(msg, ok) {
  const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = `<div class="in" role="dialog" aria-modal="true"><p>${h(msg)}</p><div class="row" style="margin-top:12px"><button class="btn grow" data-x>Thôi</button><button class="btn pri grow" data-ok>Đồng ý</button></div></div>`;
  document.body.append(d); d.querySelector('[data-x]').onclick = () => d.remove(); d.querySelector('[data-ok]').onclick = () => { d.remove(); ok(); }; d.onclick = e => { if (e.target === d) d.remove(); };
}

// ---------- Khởi động ----------
if (!isNative && 'serviceWorker' in navigator && !inFrame && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if ('speechSynthesis' in window) speechSynthesis.getVoices();
lockScreen().catch(e => { app.innerHTML = `<p style="padding:20px">Không khởi động được: ${h(e.message)}</p>`; });
}

import * as V from './store.js';
import { EX, exName, PROGRAMS, NOTES40 } from './data.js';
import * as P from './pose.js';
import { N, isNative, LN, ready } from './native.js';
import * as PL from './plan.js';
import * as HM from './home.js';
import * as VC from './voice.js';
import * as F from './face.js';
import * as IKH from './ikhoe.js';
import * as RP from './rpe.js';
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
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>',
  bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
};
const inFrame = (() => { try { return window.top !== window.self; } catch { return true; } })();

// ---------- Trạng thái ----------
const DEF = () => ({ v: 2, trash: [], settings: { voice: true, sayRep: true, saySec: true, voiceVol: 1, voiceRate: 1.05, voicePitch: 1, voiceName: '', voiceFrom: '', voiceGap: 'tts', myCheer: [], dialect: 'bac', delegate: 'CPU', perf: 'auto', diag: true, rest: 120, countShallow: false, remind: { mode: 'smart', streak: true, skipRest: true },
    sens: 3, aiSens: 3, distSrc: 'auto', distV: 2, gemKey: '', gemModel: '', profile: { age: 40, weight: 70, height: 170, sex: 'Nam' } },
  goals: { reps: 100, gymWeek: 3, kmWeek: 15, weight: 68, remind: '18:30' },
  goal: { type: 'gain', act: 1.375, target: 0, targetBF: 0, waist: 0, neck: 0, hip: 0 }, food: [], ai: {}, home: { ch: null, log: [], qadj: 1 }, foodAI: [], meals: [], notes: [],
  sessions: [], gym: [], runs: [], acts: [], body: [], pr: {}, prog: { id: 'ss', day: 0, tm: { squat: 80, bench: 60, dead: 100, ohp: 40 }, week: 1 }, cur: null });
const merge = d => { const b = DEF(); d = d || {}; if (d.settings && d.settings.distV !== 2) { d.settings.distSrc = 'auto'; d.settings.distV = 2; } // 2026-12-27: mặc định mới là đo khoảng cách khuôn mặt
  return { ...b, ...d, settings: { ...b.settings, ...(d.settings || {}), profile: { ...b.settings.profile, ...((d.settings || {}).profile || {}) }, remind: { ...b.settings.remind, ...((d.settings || {}).remind || {}) } }, home: { ...b.home, ...(d.home || {}) },
  goals: { ...b.goals, ...(d.goals || {}) }, goal: { ...b.goal, ...(d.goal || {}) }, prog: { ...b.prog, ...(d.prog || {}) } }; };
let D = null, PID = null, tab = 'nha', sub = { sum: 'day', sumM: 'reps', gym: 'log', home: 'main', food: 'food' }, saveT = 0;
const save = () => { clearTimeout(saveT); const id = PID, d = D; saveT = setTimeout(() => V.saveProfile(id, d), 300); };
const saveNow = () => { clearTimeout(saveT); return V.saveProfile(PID, D); };
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); };

// ---------- Giọng nói & âm báo ----------
// Có giọng thật thì ghép các đoạn người dùng tự thu; câu chưa thu đủ thì giọng máy đọc thay hoặc bỏ qua (tuỳ cài đặt).
const realVoice = () => !!D?.settings.voiceFrom && VC.bankOwner() === D.settings.voiceFrom;
let ttsUsed = false;
function say(text, queue) {
  if (!D?.settings.voice || !text) return; const s = D.settings;
  if (realVoice()) {
    const p = VC.planSpeech(text, VC.has);
    if (p.full || s.voiceGap === 'skip') { if (!p.clips.length) return; if (ttsUsed && !queue) ttsStop(); VC.play(p.clips, s.voiceVol, queue); return; }
    const wait = queue ? VC.remaining() : 0; if (!queue) VC.stop();
    if (wait) { setTimeout(() => tts(text, true), wait * 1000); return; }
  }
  tts(text, queue);
}
function ttsStop() { ttsUsed = false; if (N) N.speak({ text: '', queue: false }).catch(() => {}); else try { speechSynthesis.cancel(); } catch {} }
function tts(text, queue) {
  const s = D?.settings; if (!s) return; ttsUsed = true;
  if (N) { N.speak({ text, rate: s.voiceRate, pitch: s.voicePitch, volume: s.voiceVol, voice: s.voiceName, queue: !!queue }).catch(() => {}); return; }
  if (!('speechSynthesis' in window)) return;
  try { if (!queue) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; u.rate = s.voiceRate; u.pitch = s.voicePitch; u.volume = s.voiceVol;
    const vs = speechSynthesis.getVoices(), vi = vs.find(v => v.name === s.voiceName) || vs.find(v => v.lang && v.lang.toLowerCase().startsWith('vi')); if (vi) u.voice = vi; speechSynthesis.speak(u); } catch {}
}
// Câu cổ vũ theo vùng miền (chỉ đổi câu chữ; chất giọng phụ thuộc giọng đọc cài trên máy)
const CHEER = {
  bac: { start: ['Bắt đầu nào!', 'Chiến thôi!'], mid: ['Cố lên nào!', 'Chuẩn không cần chỉnh!', 'Khoẻ thế!', 'Tốt lắm, giữ nhịp nhé!', 'Đỉnh của chóp!'], end: ['Xong rồi, giỏi lắm!', 'Hôm nay tập thế là ngon đấy!'] },
  nam: { start: ['Bắt đầu nha!', 'Quẩy lên nào!'], mid: ['Ngon lành cành đào!', 'Quá dữ luôn!', 'Mệt hông? Ráng chút xíu nữa nha!', 'Đẹp trai cỡ này ai chịu nổi!', 'Chắc cú luôn!'], end: ['Xong rồi nè, xịn dữ!', 'Hết sảy! Nghỉ uống miếng nước nha!'] },
  tay: { start: ['Rồi, mần thôi bà con ơi!', 'Bắt đầu nghen!'], mid: ['Trời đất ơi, mạnh dữ thần ôn!', 'Ráng lên nghen, xíu nữa ăn cá lóc nướng trui!', 'Hết sẩy con bà bảy!', 'Khoẻ như trâu cày ruộng luôn!', 'Mần thêm cái nữa đi, đừng có làm biếng nghen!'], end: ['Xong rồi! Giỏi quá trời quá đất!', 'Nghỉ chút đi, đi uống ly nước dừa cho mát!'] },
};
const pick = a => a[Math.floor(Math.random() * a.length)];
// Câu có sẵn + câu người dùng tự thêm. Đang dùng giọng thật thì chỉ chọn câu đã thu, để không lẫn giọng máy vào giữa.
const cheerPool = k => [...(CHEER[D?.settings.dialect] || CHEER.bac)[k], ...(D?.settings.myCheer || []).filter(x => x.k === k).map(x => x.t)];
const cheer = k => { let a = cheerPool(k); if (realVoice()) a = a.filter(t => VC.matchPhrase(t, VC.has)); return a.length ? pick(a) : ''; };
// Tắt riêng được phần đọc số rep và phần đọc số giây; câu cổ vũ, lỗi tư thế và tiếng bíp vẫn giữ.
const repOn = () => D?.settings.sayRep !== false, secOn = () => D?.settings.saySec !== false;
const repSay = n => [repOn() ? String(n) : '', n % 5 === 0 ? cheer('mid') : ''].filter(Boolean).join('. ');
const amount = s => s.reps ? (repOn() ? `, ${s.reps} lần` : '') : s.secs && secOn() ? `, ${s.secs} giây` : '';
const voiceChips = (only = '') => `<div class="chips" role="group" aria-label="Giọng đọc khi tập" style="margin:8px 0">${[['sayRep', 'số rep', repOn()], ['saySec', 'số giây', secOn()]].filter(x => !only || x[0] === only).map(([k, n, on]) => `<button class="chip" data-say="${k}" aria-pressed="${on}">${sayLbl(n, on)}</button>`).join('')}</div>`;
const sayLbl = (n, on) => `${on ? '🔊' : '🔇'} Đọc ${n}: ${on ? 'bật' : 'tắt'}`;
function bindVoiceChips() { // không vẽ lại màn hình để bấm được cả khi đang đếm
  app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { const k = b.dataset.say, on = D.settings[k] = D.settings[k] === false; save();
    b.setAttribute('aria-pressed', on); b.textContent = sayLbl(k === 'sayRep' ? 'số rep' : 'số giây', on); if (!on) { VC.stop(); ttsStop(); } });
}
let actx = null;
function beep(f = 880, ms = 180) { try { actx = actx || new AudioContext(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.3, actx.currentTime); o.start(); o.stop(actx.currentTime + ms / 1000); } catch {} }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

// ---------- Hồ sơ người tập (không PIN, mở là dùng) ----------
const COLORS = ['#12704a', '#c4476a', '#2f5fd0', '#a3489c', '#c77d00', '#4a5560'];
async function lockScreen() {
  if (await V.hasLegacy()) return legacyScreen();
  const ix = await V.getIndex();
  if (ix.last && ix.profiles.some(p => p.id === ix.last)) return openProfile(ix.last);
  if (ix.profiles.length) return pickProfile();
  return newProfile();
}
async function openProfile(id) {
  if (D && PID) await saveNow();
  stopCam(); const ix = await V.getIndex(); ix.last = id; await V.setIndex(ix);
  PID = id; D = merge(await V.loadProfile(id)); start();
}
function boxScreen(inner) { app.innerHTML = `<div class="lock"><div class="box"><div class="logo">I-KHOE</div>${inner}</div></div>`; }
async function pickProfile() {
  const ix = await V.getIndex();
  boxScreen(`<p class="mut">Ai đang tập?</p><div class="list">${ix.profiles.map(p => `<button class="btn wide" style="margin-top:8px;justify-content:flex-start;gap:10px" data-pid="${p.id}"><span class="av" style="background:${h(p.color)}">${h((p.name || '?')[0].toUpperCase())}</span>${h(p.name)}${p.id === PID ? ' <span class="tag">đang dùng</span>' : ''}</button>`).join('')}</div>
    <button class="btn pri wide" id="pnew" style="margin-top:14px">+ Thêm người tập</button>${D ? '<button class="btn wide" id="pback" style="margin-top:8px">Quay lại</button>' : ''}`);
  app.querySelectorAll('[data-pid]').forEach(b => b.onclick = () => openProfile(b.dataset.pid));
  $('#pnew').onclick = () => newProfile(); const bk = $('#pback'); if (bk) bk.onclick = () => render();
}
async function newProfile(seed) {
  const ix = await V.getIndex();
  boxScreen(`<p class="mut">${ix.profiles.length ? 'Thêm người tập mới. Mỗi người có dữ liệu riêng.' : 'Chào bạn! Tạo hồ sơ để bắt đầu.'}</p>
    <form id="npf" class="grid2" style="text-align:left"><label class="f" style="grid-column:1/-1">Tên<input id="nn" required maxlength="30" autocomplete="off"></label>
    <label class="f">Giới tính<select id="nx"><option>Nam</option><option>Nữ</option></select></label><label class="f">Tuổi<input id="na" inputmode="numeric" required></label>
    <label class="f">Chiều cao (cm)<input id="nh" inputmode="numeric"></label><label class="f">Cân nặng (kg)<input id="nw" inputmode="decimal"></label>
    <button class="btn pri" style="grid-column:1/-1">Bắt đầu</button></form>${ix.profiles.length ? '<button class="btn wide" id="pback" style="margin-top:8px">Quay lại</button>' : ''}
    <p class="sm mut" style="margin-top:10px">Không cần mật khẩu. Dữ liệu chỉ nằm trên máy này, được mã hoá bằng khoá của máy.</p>`);
  const bk = $('#pback'); if (bk) bk.onclick = () => D ? render() : pickProfile();
  $('#npf').onsubmit = async e => { e.preventDefault(); const nv = q => +String($(q).value).replace(',', '.') || 0;
    const id = uid(), name = $('#nn').value.trim() || 'Người tập', d = merge(seed);
    d.settings.profile = { ...d.settings.profile, sex: $('#nx').value, age: nv('#na') || 30, height: nv('#nh') || d.settings.profile.height, weight: nv('#nw') || d.settings.profile.weight };
    if (d.settings.profile.age < 18) { d.prog.id = 'shoulder'; d.goal.type = 'keep'; }
    await V.saveProfile(id, d); const ix2 = await V.getIndex(); ix2.profiles.push({ id, name, color: COLORS[ix2.profiles.length % COLORS.length] }); await V.setIndex(ix2);
    await openProfile(id); };
}
async function legacyScreen() {
  boxScreen(`<p>Bản mới không còn dùng mã PIN. Nhập PIN cũ <b>một lần</b> để chuyển dữ liệu cũ sang hồ sơ mới.</p>
    <form id="lf"><input id="pin" class="pin" type="password" inputmode="numeric" required aria-label="Mã PIN cũ" placeholder="PIN cũ"><button class="btn pri wide" style="margin-top:12px">Chuyển dữ liệu</button></form>
    <p id="pe" class="sm" style="color:var(--dan);min-height:22px"></p><button class="btn wide" id="ldrop">Bỏ dữ liệu cũ, bắt đầu mới</button>`);
  $('#lf').onsubmit = async e => { e.preventDefault(); $('#pe').textContent = 'Đang xử lý…';
    try { const old = await V.openLegacy($('#pin').value); const id = uid();
      await V.saveProfile(id, merge(old)); const ix = await V.getIndex(); ix.profiles.push({ id, name: 'Tôi', color: COLORS[0] }); await V.setIndex(ix);
      await V.dropLegacy(); toast('Đã chuyển dữ liệu. Đổi tên hồ sơ trong Cài đặt.'); await openProfile(id); }
    catch { $('#pe').textContent = 'Sai mã PIN'; } };
  $('#ldrop').onclick = () => confirmDlg('Xoá dữ liệu bản cũ trên máy này? Không thể hoàn tác.', async () => { await V.dropLegacy(); lockScreen(); });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) rvStop(); if (document.hidden && D && PID) saveNow(); if (document.hidden && !cam.on) { P.resetPose(); F.resetFace(); } }); // trả lại bộ nhớ của mô hình AI khi app chạy nền

// ---------- Khung ----------
let PNAME = '', PCOL = COLORS[0];
// Mỗi màn một địa chỉ (#tên). nv là chồng màn đã mở: mở màn đã có trong chồng thì lùi về đúng chỗ đó,
// nên nút Quay lại của máy và nút trên góc trái luôn cho cùng kết quả.
const TABS = ['sum', 'lich', 'bin', 'home', 'ai', 'gym', 'run', 'body', 'food', 'note', 'set'];
const TITLES = { sum: 'Thống kê', set: 'Cài đặt' };
const isTab = t => TABS.includes(t) || K.has(t);
let nv = ['nha'];
function go(t, quiet) {
  if (t.startsWith('g-')) { t = K.route(t); if (!t) return; }
  if (!isTab(t)) t = 'nha';
  if (t !== tab) {
    leave(t); const i = nv.lastIndexOf(t); tab = t;
    if (i >= 0) { const n = i - nv.length + 1; nv.length = i + 1; if (n) { history.go(n); if (quiet) return; } }
    else { nv.push(t); history.pushState({ i: nv.length - 1 }, '', '#' + t); }
  }
  if (!quiet) { render(); window.scrollTo(0, 0); }
}
function goBack() {
  if (tab === 'set' && rv.open) { rvClose(); return render(); }
  if (tab === 'home' && sub.home === 'lib') { sub.home = 'main'; return render(); }
  if (tab === 'note' && noteEd) { noteEd = null; return render(); }
  if (nv.length > 1) history.back(); else go('nha');
}
// Nút Back của Android (MainActivity.java gọi): trả về 'x' nghĩa là đang ở màn chính, cất app xuống nền
window.ikBack = () => {
  const d = [...document.querySelectorAll('.dlg')].pop(); if (d) { d.remove(); return ''; }
  if (!D || tab === 'nha') return 'x';
  goBack(); return '';
};
// Dọn việc đang chạy của màn cũ trước khi sang màn t
function leave(t) {
  document.querySelectorAll('.dlg').forEach(d => d.remove());
  if (t !== 'ai') stopCam();
  if (t !== 'set' && rv.open) rvClose();
  if (t !== 'home' && hp.on) stopPlayer();
  if (t !== 'note') noteEd = null;
  if (t !== 'lich') hist.sel = null;
  K.stop();
}
const K = IKH.create({ D: () => D, pid: () => PID, tab: () => tab, h, uid, dkey, save, toast, go, render: () => render(), app, items: () => histItems(), histList: (a, b) => histList(a, b), streak: () => streak(), chal: () => chalRow(), get N() { return N; }, wake: on => wake(on), gemini: (p, o) => gemini(p, o), consent: f => withAIConsent(f),
  info: () => { const f = foodDay(), b = D.body.filter(x => x.w).sort((x, y) => x.t - y.t).pop(); return { weight: b ? +b.w : 0, food: f.length ? sumFood(f) : null, pr: Object.entries(D.pr).sort((x, y) => y[1].t - x[1].t).map(([k, v]) => [exName(k).split(' (')[0], v.w, v.r]) }; },
  count: type => { if (cam.on) return; cam.type = type; if (type === 'pushup' && cam.mode === 'ai') cam.mode = 'dist'; go('ai'); } });
async function start() {
  const ix = await V.getIndex(), me = ix.profiles.find(p => p.id === PID) || {}; PNAME = me.name || ''; PCOL = me.color || COLORS[0];
  const t = location.hash.slice(1); nv = ['nha']; tab = 'nha'; history.replaceState({ i: 0 }, '', '#nha');
  if (t !== 'nha' && isTab(t) && !/^[gp]-/.test(t)) go(t, true);
  render(); remindLoop(); initNotify(); devInfo(); useVoice(); K.motOpen(); K.sync(); K.watchSync();
}
function shell(inner) {
  let title = TITLES[tab] || '', sub2 = '', right = '';
  if (K.has(tab)) [title, sub2, right] = K.head(tab);
  else inner = inner.replace(/^\s*<h1[^>]*>([\s\S]*?)<\/h1>/, (_, t) => { title = t; return ''; });
  const top = tab === 'nha' ? `<div class="grow"><div class="logo">I-KHOE</div><p class="sm mut">${K.hello()}${PNAME ? ', ' + h(PNAME) : ''}<br>${K.date()}</p></div>
   <button class="ib" id="pfBtn" aria-label="Đổi người tập"><span class="av" style="background:${h(PCOL)}">${h((PNAME || '?')[0].toUpperCase())}</span></button><button class="ib" data-go="set" aria-label="Cài đặt">${K.ico('gear')}</button>`
    : `<button class="ib" id="bk" aria-label="Quay lại">${K.ico('back')}</button><div class="grow"><h1>${title}</h1>${sub2 ? `<p class="sm mut">${sub2}</p>` : ''}</div>${right}`;
  return `<header class="top">${top}</header><main id="main">${inner}</main><div id="restBox"></div>`;
}
function render() {
  if (!D) return lockScreen();
  hist.open = tab === 'lich' || tab === 'bin'; hist.bin = tab === 'bin'; K.stop();
  const V2 = { sum: vSum, lich: vHist, bin: vBin, home: vHome, ai: vAI, gym: vGym, run: vRun, body: vBody, food: vFoodTab, note: vNote, set: vSet }[tab] || (() => K.view(tab));
  app.innerHTML = shell(V2());
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const bk = $('#bk'); if (bk) bk.onclick = goBack;
  const pf = $('#pfBtn'); if (pf) pf.onclick = async () => { await saveNow(); pickProfile(); };
  if (K.has(tab)) { K.bind(tab); bindHist(); bToday(); }
  else ({ sum: bSum, lich: bindHist, bin: bindHist, home: bHome, ai: bAI, gym: bGym, run: bRun, body: bBody, food: bFoodTab, note: bNote, set: bSet })[tab]?.();
  restUI();
}
window.addEventListener('popstate', e => {
  if (!D) return; let i = e.state?.i; const t = location.hash.slice(1);
  if (i == null || nv[i] !== t) { if (!isTab(t)) return; if (i == null) i = nv.length; nv = [...nv.slice(0, i), t]; }
  nv.length = i + 1; if (t === tab) return; leave(t); tab = t; render(); window.scrollTo(0, 0);
});
document.addEventListener('visibilitychange', () => { if (D) K.motVisible(!document.hidden); if (!document.hidden && D) { if (K.newDay()) render(); K.sync(); K.watchSync(); } });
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
  reps: ['Số rep', 'rep', () => D.sessions.filter(s => s.type !== 'hang').map(s => [s.t, s.reps])],
  vol: ['Khối lượng gym', 'kg', () => D.gym.map(g => [g.t, g.ex.reduce((a, e) => a + e.sets.filter(s => s.d).reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0)])],
  km: ['Quãng đường chạy', 'km', () => D.runs.map(r => [r.t, r.km])],
  hang: ['Thời gian treo xà', 'giây', () => D.sessions.filter(s => s.type === 'hang').map(s => [s.t, s.secs])],
  min: ['Phút vận động', 'phút', () => [...D.runs.map(r => [r.t, r.sec / 60]), ...D.gym.map(g => [g.t, (g.dur || 0) / 60]), ...D.sessions.map(s => [s.t, (s.dur || 0) / 60]), ...D.home.log.map(x => [x.t, (x.dur || 0) / 60]), ...D.acts.filter(IKH.isMove).map(x => [x.t, (x.dur || 0) / 60])]],
  calm: ['Phút thở và thiền', 'phút', () => D.acts.filter(x => x.a === 'breath' || x.a === 'med').map(x => [x.t, (x.dur || 0) / 60])],
};
// Mọi buổi vận động (không tính thở, thiền): dùng cho chuỗi ngày và nhắc tập
const moves = () => [...D.sessions, ...D.gym, ...D.runs, ...D.home.log, ...D.acts.filter(IKH.isMove)];
const lab = (d, p) => p === 'day' ? `${d.getDate()}` : p === 'week' ? `${d.getDate()}/${d.getMonth() + 1}` : p === 'month' ? `T${d.getMonth() + 1}` : p === 'quarter' ? `Q${Math.floor(d.getMonth() / 3) + 1}/${String(d.getFullYear()).slice(2)}` : String(d.getFullYear());
function series(p, m) {
  const n = PER[p][1], cur = startOf(Date.now(), p), keys = [];
  for (let i = n - 1; i >= 0; i--) keys.push(stepBack(cur, p, i));
  const vals = keys.map(() => 0), pts = MET[m][2]();
  for (const [t, v] of pts) { const s = startOf(t, p).getTime(); const i = keys.findIndex(k => k.getTime() === s); if (i >= 0) vals[i] += +v || 0; }
  return keys.map((k, i) => ({ k, l: lab(k, p), v: vals[i] }));
}
function barsHTML(data, unit, cur = data.length - 1) { // cur = cột tô đỏ (kỳ hiện tại), -1 = không có
  const mx = Math.max(1, ...data.map(d => d.v)), dec = unit === 'km' ? 1 : 0;
  return `<div class="bars" role="img" aria-label="Biểu đồ cột">${data.map((d, i) => { const hh = Math.round(d.v / mx * 100);
    return `<div class="bar ${i === cur ? 'cur' : ''}" style="--h:${hh}%" title="${h(d.l)}: ${num(d.v, dec)} ${unit}"><i style="height:${hh}%"></i>${d.v && (data.length <= 8 || i === cur || d.v === mx) ? `<span>${num(d.v, dec)}</span>` : ''}</div>`; }).join('')}</div>
   <div class="blab">${data.map((d, i) => `<span>${data.length > 8 && i % 2 && i !== data.length - 1 ? '' : h(d.l)}</span>`).join('')}</div>`;
}
function todayReps() { const k = dkey(Date.now()); return D.sessions.filter(s => dkey(s.t) === k && s.type !== 'hang').reduce((a, s) => a + s.reps, 0); }
function streak() { const days = new Set(moves().map(x => dkey(x.t))); let n = 0, d = new Date(); if (!days.has(dkey(d))) d.setDate(d.getDate() - 1); while (days.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function weekCount(arr, f = () => 1) { const s = startOf(Date.now(), 'week').getTime(); return arr.filter(x => x.t >= s).reduce((a, x) => a + f(x), 0); }
function vSum() { return todayCard() + summaryCard() + vSum0(); }
function vSum0() {
  const p = sub.sum, m = sub.sumM, data = series(p, m), [mn, unit] = MET[m], tot = data.reduce((a, d) => a + d.v, 0);
  const tr = todayReps(), g = D.goals, gw = weekCount(D.gym), kw = weekCount(D.runs, r => r.km);
  const prev = data.length > 1 ? data[data.length - 2].v : 0, curv = data[data.length - 1].v;
  const ch = prev ? Math.round((curv - prev) / prev * 100) : null;
  return `<h2>📊 Biểu đồ: ${h(mn)}</h2><p><b>${p === 'day' ? 'Hôm nay' : PER[p][0] + ' này'}: ${num(curv, unit === 'km' ? 1 : 0)} ${h(unit)}</b></p>
  <p class="mut">${ch == null ? 'Chưa có kỳ trước để so sánh.' : (ch >= 0 ? `Tăng ${ch}%` : `Giảm ${-ch}%`) + ` so với ${PER[p][0].toLowerCase()} trước.`} Tổng ${PER[p][1]} ${PER[p][0].toLowerCase()} gần nhất: ${num(tot, unit === 'km' ? 1 : 0)} ${unit}.</p>
  <div class="chips" role="group" aria-label="Kỳ">${Object.entries(PER).map(([k, [n]]) => `<button class="chip" data-v="${k}" aria-pressed="${k === p}">${n}</button>`).join('')}</div>
  <div class="card">${barsHTML(data, unit)}</div>
  <div class="chips" role="group" aria-label="Chỉ số" id="metc">${Object.entries(MET).map(([k, [n]]) => `<button class="chip" data-v="${k}" aria-pressed="${k === m}">${n}</button>`).join('')}</div>
  <h2>Gần đây</h2><div class="hl-list">${recent()}</div><button class="btn wide" data-hist="sum" style="margin-top:8px">📅 Tổng kết tuần, tháng, quý, năm</button><button class="btn wide" data-hist="all" style="margin-top:8px">Xem tất cả và xoá lịch sử</button>${binBtn()}`;
}
function recent() { return histList(histItems().slice(0, 8)) || '<p class="mut">Chưa có buổi tập nào. Bắt đầu ở ô Vận động.</p>'; }
function bSum() { bindHist(); bToday(); bindChips('.chips:not(#metc) .chip', v => { sub.sum = v; render(); }); bindChips('#metc .chip', v => { sub.sumM = v; render(); }); }

// ---------- Tổng hợp hằng ngày (chạy trên máy) và Phân tích sâu (Gemini, tuỳ chọn) ----------
const dayAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
const inRange = (arr, a, b) => arr.filter(x => x.t >= a && x.t < b);
const repsIn = (a, b) => inRange(D.sessions, a, b).filter(s => s.type !== 'hang').reduce((x, s) => x + s.reps, 0);
function insights() {
  const add = (c, t) => out.push([c, t]);
  const out = [], g = D.goals, tr = todayReps(), now = Date.now();
  if (g.reps) add('tap', tr >= g.reps ? `Đã đạt mục tiêu ${g.reps} rep hôm nay (${tr} rep). Tuyệt!` : `Hôm nay ${tr}/${g.reps} rep${tr ? `, còn ${g.reps - tr} rep nữa` : ''}.`);
  const a = repsIn(dayAgo(6), now + 1), b = repsIn(dayAgo(13), dayAgo(6));
  if (a || b) add('tap', b ? `7 ngày qua: ${a} rep, ${a >= b ? 'tăng' : 'giảm'} ${Math.abs(Math.round((a - b) / b * 100))}% so với 7 ngày trước.` : `7 ngày qua: ${a} rep.`);
  const gw = weekCount(D.gym), dow = (new Date().getDay() + 6) % 7, left = 6 - dow;
  if (g.gymWeek) add('tap', gw >= g.gymWeek ? `Tuần này đã đủ ${gw}/${g.gymWeek} buổi gym.` : `Tuần này ${gw}/${g.gymWeek} buổi gym, còn ${left + 1} ngày${g.gymWeek - gw > left + 1 ? ' — khó kịp, đừng dồn buổi nặng liên tiếp' : ''}.`);
  const lastG = D.gym.slice(-1)[0]; if (lastG) { const d = Math.floor((now - lastG.t) / 864e5); if (d >= 4) add('tap', `Đã ${d} ngày chưa tập gym. Buổi tới nên giảm tạ khoảng 10% để vào lại nhịp.`); else if (d === 0) add('tap', 'Hôm nay đã tập gym: nhớ ăn đủ đạm và ngủ 7–9 giờ để cơ hồi phục.'); }
  const r = planNow(), f = sumFood(foodDay());
  if (r && !r.teen && f.kcal) add('an', `Ăn uống hôm nay: ${num(f.kcal)}/${num(r.kcal)} kcal, ${num(f.p)}/${num(r.protein)} g đạm${f.p < r.protein * 0.8 ? ' — còn thiếu đạm' : ''}.`);
  else if (r && !r.teen && D.goal.type !== 'keep') add('an', 'Chưa ghi ăn uống hôm nay. Ghi lại ở ô Dinh dưỡng để biết đã đủ calo và đạm chưa.');
  const ws = D.body.filter(x => x.w && x.t >= dayAgo(28)).sort((x, y) => x.t - y.t);
  if (ws.length >= 3) { const wk = (ws[ws.length - 1].w - ws[0].w) / Math.max(1, (ws[ws.length - 1].t - ws[0].t) / 6048e5);
    let note = ''; if (r && !r.teen && r.rate[0]) { const lo = Math.min(...r.rate), hi = Math.max(...r.rate); note = wk < lo ? (D.goal.type === 'gain' ? ' — chậm hơn mục tiêu, thêm khoảng 150 kcal/ngày' : ' — giảm nhanh hơn khuyến nghị, nên ăn thêm một chút') : wk > hi ? (D.goal.type === 'gain' ? ' — nhanh hơn mục tiêu, bớt khoảng 150 kcal/ngày để hạn chế tích mỡ' : ' — chậm hơn mục tiêu, kiểm tra lại lượng ăn') : ' — đúng tốc độ mục tiêu'; }
    add('co', `Cân nặng 4 tuần gần đây: ${wk >= 0 ? '+' : ''}${num(wk, 2)} kg/tuần${note}.`); }
  if (g.kmWeek) { const kw = weekCount(D.runs, x => x.km); if (kw) add('tap', `Chạy bộ tuần này: ${num(kw, 1)}/${g.kmWeek} km.`); }
  const fl = {}; inRange(D.sessions, dayAgo(6), now + 1).forEach(s => Object.entries(s.faults || {}).forEach(([k, v]) => fl[k] = (fl[k] || 0) + v));
  const top = Object.entries(fl).sort((x, y) => y[1] - x[1])[0];
  if (top) add('luu', `Lỗi tư thế hay gặp nhất tuần này: "${top[0]}" (${top[1]} lần). ${top[0] === 'Võng lưng' ? 'Siết bụng và mông, giữ người thẳng như tấm ván.' : top[0] === 'Chưa đủ sâu' ? 'Hạ chậm hơn, ngực gần sàn rồi mới đẩy lên.' : 'Tập chậm lại, ưu tiên kỹ thuật.'}`);
  const prs = Object.entries(D.pr).filter(([, v]) => v.t >= dayAgo(6)); if (prs.length) add('luu', `Kỷ lục mới tuần này: ${prs.map(([id]) => exName(id).split(' (')[0]).join(', ')}.`);
  const sk = streak(); if (sk >= 2) add('tap', `Chuỗi ${sk} ngày liên tục có vận động.`);
  personal(add);
  return out;
}
// Gọi Gemini bằng khoá API của người dùng.
// Nhanh: việc nhỏ (tính calo) dùng Flash-Lite + suy nghĩ "minimal"; phân tích dùng Flash + suy nghĩ "low" (mặc định Flash suy nghĩ medium/high nên chậm).
// o.json: đòi JSON · o.fast: dùng Flash-Lite · o.onText: nhận chữ dần (stream) · o.max: số token tối đa · có hạn chờ.
const thinkCfg = (m, fast) => { const v = +((m.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  if (v >= 3) return { thinkingLevel: fast && /lite/.test(m) ? 'minimal' : 'low' };
  if (v >= 2.5) return /pro/.test(m) ? { thinkingBudget: 128 } : { thinkingBudget: 0 };
  return null; };
async function ensureModels() { const s = D.settings; if (!s.gemModel || s.gemLite === undefined) { const r = await geminiModels(s.gemKey); s.gemModel = r.main; s.gemLite = r.lite || ''; save(); } }
async function gemini(prompt, o = {}) {
  if (typeof o === 'boolean') o = { json: o };
  const s = D.settings; if (!s.gemKey) throw new Error('Chưa có khoá API Gemini (Cài đặt)');
  await ensureModels();
  const pickM = () => (o.fast && s.gemLite) || s.gemModel;
  const call = async (m, think) => { const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), o.fast ? 25000 : 60000);
    const tc = think ? thinkCfg(m, o.fast) : null, stream = !!o.onText;
    try { return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:${stream ? 'streamGenerateContent?alt=sse' : 'generateContent'}`, { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.gemKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.5, maxOutputTokens: o.max || 1200, ...(o.json ? { responseMimeType: 'application/json' } : {}), ...(tc ? { thinkingConfig: tc } : {}) } }) }); }
    catch (e) { throw new Error(e.name === 'AbortError' ? 'AI trả lời quá lâu, mạng chậm hoặc máy chủ bận. Thử lại sau.' : 'Không có mạng'); }
    finally { clearTimeout(tm); } };
  let m = pickM(), res = await call(m, true);
  if (res.status === 404) { const r = await geminiModels(s.gemKey); s.gemModel = r.main; s.gemLite = r.lite || ''; save(); m = pickM(); res = await call(m, true); }
  if (res.status === 400) res = await call(m, false); // mô hình không nhận cấu hình suy nghĩ → gọi lại không kèm
  if (res.status === 429) throw new Error('Đã hết lượt miễn phí trong phút/ngày này, thử lại sau');
  if (!res.ok) throw new Error('Lỗi ' + res.status);
  const partsText = j => (j.candidates?.[0]?.content?.parts || []).filter(x => !x.thought).map(x => x.text || '').join('');
  let text = '';
  if (o.onText && res.body) { const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (line.startsWith('data:')) { try { text += partsText(JSON.parse(line.slice(5))); o.onText(text); } catch {} } } } }
  else text = partsText(await res.json());
  text = text.trim(); if (!text) throw new Error('Không có nội dung trả về');
  return text;
}
// Hỏi đồng ý một lần trước khi gửi dữ liệu tóm tắt tới Gemini
function withAIConsent(fn) {
  if (!D.settings.gemKey) { go('set'); toast('Thêm khoá API Gemini trong Cài đặt trước'); return; }
  if (D.ai?.ok2) return fn();
  confirmDlg('Gửi số liệu tóm tắt tới Google Gemini để phân tích? Gồm tuổi, giới tính, cân nặng, buổi tập, RPE, ăn uống, và nếu đã nối đồng hồ thì có bước chân, nhịp tim, giấc ngủ (tắt được trong Bộ nhớ AI). Không gửi tên, ảnh, vị trí hay Ghi chú. Ở gói miễn phí, Google có thể dùng nội dung này để cải thiện sản phẩm và có thể có người đọc.', () => { D.ai = { ...(D.ai || {}), ok: true, ok2: true }; save(); fn(); });
}
const mdLite = t => h(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>').replace(/^\s*[\*\-]\s+/gm, '• ');
// Ô chỉ số: tên, giá trị, mục tiêu, đơn vị → thanh % và trạng thái màu
function kpiTile(k, v, t, u, d = 0, over) {
  const pc = t ? v / t * 100 : 0, st = !t ? '' : pc >= 90 && pc <= 110 ? 'ok' : pc > 110 ? (over ? 'bad' : 'ok') : pc >= 60 ? 'mid' : 'low';
  return `<div class="kt ${st}"><span class="k">${k}</span><b>${num(v, d)}</b><span class="t">${t ? `/ ${num(t, d)} ${u} · ${Math.round(pc)}%` : u}</span>${t ? `<div class="meter"><i style="width:${Math.min(100, pc)}%"></i></div>` : ''}</div>`;
}
function summaryCard() {
  const ins = insights(), g = D.goals, r = planNow(), tgt = r && !r.teen ? r : null, f = sumFood(foodDay());
  const tiles = kpiTile('Rep hôm nay', todayReps(), g.reps, 'rep') + kpiTile('Gym tuần này', weekCount(D.gym), g.gymWeek, 'buổi')
    + kpiTile('Chạy tuần này', weekCount(D.runs, x => x.km), g.kmWeek, 'km', 1) + kpiTile('Calo hôm nay', f.kcal, tgt?.kcal, 'kcal', 0, true)
    + kpiTile('Đạm hôm nay', f.p, tgt?.protein, 'g');
  const SEC = [['tap', '🏋️ Tập luyện'], ['an', '🍚 Dinh dưỡng'], ['co', '⚖️ Cơ thể'], ['luu', '⚠️ Lưu ý']];
  const secs = SEC.map(([c, n]) => { const xs = ins.filter(x => x[0] === c); return xs.length ? `<div class="sec"><h4>${n}</h4><ul>${xs.map(x => `<li>${h(x[1])}</li>`).join('')}</ul></div>` : ''; }).join('');
  return `<h2>Tổng kết</h2>
   <div class="ktiles">${tiles}</div>
   <div class="card">${secs || '<p class="mut">Chưa có dữ liệu. Bắt đầu một buổi tập nhé!</p>'}
   <button class="btn ai wide" data-go="nx" style="margin-top:8px">AI nhận xét và gợi ý 7 ngày</button></div>`;
}

// ---------- Cấu hình máy và chế độ nhẹ ----------
let DEV = null; // thông tin máy do phần gốc Android trả về
const devInfo = async () => { if (!DEV && N) { try { DEV = await N.info(); } catch {} } return DEV; };
// Thời gian AI xử lý 1 hình (ms), đo trên chính máy này; không nằm trong hồ sơ nên không theo tệp sao lưu sang máy khác.
const AIMS = 'skhoe-ai-ms';
const aiMs = () => { try { return +localStorage.getItem(AIMS) || 0; } catch { return 0; } };
const setAiMs = v => { try { localStorage.setItem(AIMS, String(Math.round(v))); } catch {} };
const A73 = /CPH2095|CPH2099|CPH2161/i; // OPPO A73 bản 4G (Snapdragon 662) và 5G (Dimensity 720)
const lightMode = () => { const m = D?.settings.perf || 'auto'; return m === 'light' || (m === 'auto' && (aiMs() ? aiMs() > 45 : A73.test(DEV?.model || ''))); };

// ---------- Đếm AI ----------
const cam = { on: false, mode: 'dist', type: 'pushup', counter: null, stream: null, raf: 0, t0: 0, src: 'cam', lastSay: 0, tok: 0 };
function vAI() {
  const e = EXERCISES[cam.type];
  const simple = cam.type === 'pushup' && cam.mode !== 'ai';
  const modes = cam.type === 'pushup' ? `<div class="chips" id="modc" role="group" aria-label="Cách đếm" style="margin-top:8px">${[['dist', 'Khoảng cách tới mặt'], ['touch', 'Chạm cằm vào màn hình'], ['ai', 'AI chấm kỹ thuật']].map(([k, n]) => `<button class="chip" data-v="${k}" aria-pressed="${k === cam.mode}">${n}</button>`).join('')}</div>` : '';
  if (simple) return `<h1>Đếm chống đẩy</h1>${exChips()}${modes}${vSimple()}${aiHistory()}`;
  return `<h1>${cam.type === 'pushup' ? 'Chống đẩy — AI phân tích kỹ thuật' : 'Đếm rep bằng AI'}</h1>
  ${exChips()}${modes}<div class="stage" id="stage"><video poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" id="vid" playsinline muted></video><canvas id="cv"></canvas>
   <div class="hud"><div class="t"><span id="hs"></span><span id="hb"></span></div><div class="n" id="hn"></div><div class="m" id="hm"></div><div class="sm" id="hd" style="padding:0 12px 8px;opacity:.85;text-align:center"></div></div>
   <div class="ph" id="ph"><div><p style="font-weight:600;color:#fff">${h(e.n)}</p><p class="sm">${h(e.tip)}</p></div></div></div>
  <div class="row"><button class="btn pri grow" id="go">Bắt đầu bằng camera trước</button><button class="btn" id="stop" disabled>Dừng và lưu</button></div>${voiceChips(cam.type === 'hang' ? 'saySec' : 'sayRep')}
  <label class="btn wide" style="display:grid;place-items:center;margin-top:8px">Phân tích video đã quay<input type="file" id="vf" accept="video/*" hidden></label>
  <p class="sm mut" id="st">Hình ảnh được xử lý ngay trên điện thoại, không gửi đi và không lưu lại.</p>
  ${inFrame ? '<p class="note">Khi mở trong khung xem trước của Claude, trình duyệt chặn camera, GPS và vân tay. Dùng nút "Phân tích video đã quay", hoặc mở bản cài đặt riêng để dùng camera trực tiếp.</p>' : ''}
  <h2>Cách chấm điểm</h2>
  <div class="card sm"><p>Mỗi rep bắt đầu 100 điểm. Rep <b>chưa đủ sâu</b> không được tính (khuỷu tay phải gập ≤ 95° với chống đẩy, cằm qua xà với hít xà). Trừ điểm: <b>võng lưng</b> −25, mông quá cao −15, quá nhanh −10, đu người lấy đà (kipping) −15.</p>
  <p class="mut">Góc khớp được tính trên toạ độ 3D (world landmarks) của mô hình MediaPipe Pose Landmarker, nên đặt máy chéo 30–45° cho kết quả ổn định hơn nhìn thẳng.</p></div>
  ${aiHistory()}`;
}
function exChips() { return `<div class="chips" id="exc" role="group" aria-label="Bài tập">${Object.entries(EXERCISES).filter(([, x]) => !x.old).map(([k, x]) => `<button class="chip" data-v="${k}" aria-pressed="${k === cam.type}">${h(x.n)}</button>`).join('')}</div>`; }
function aiHistory() { return `<h2>Lịch sử</h2><p class="sm mut">Mỗi loại bài một màu nền. 🏆 = lần tốt nhất từ trước tới nay của bài đó (nhiều rep nhất, hoặc treo lâu nhất).</p>${histBlock(histItems(['sessions']).slice(0, 10), 'all')}`; }
// Lần tốt nhất của mỗi bài đếm rep: giá trị = set tốt nhất (buổi tại nhà) hoặc số rep cả lượt; treo xà = số giây. Hoà thì giữ lần đạt đầu tiên.
const sessVal = s => s.type === 'hang' ? (s.secs || 0) : (s.best || s.reps || 0);
function bestSessIds() { const o = {}, v = {}; D.sessions.forEach(s => { if (s.src === 'hand') return; const x = sessVal(s); if (x > 0 && x > (v[s.type] || 0)) { v[s.type] = x; o[s.type] = s.id; } }); return o; }
// Gym: set tốt nhất = 1RM ước tính cao nhất (Epley); bài không tạ thì nhiều rep nhất
const setScore = st => { const w = +st.w || 0, r = +st.r || 0; return !r ? 0 : w ? w * (1 + r / 30) : r / 1000; };
const setTxt = st => (+st.w ? `${num(st.w, 1)} kg × ${st.r}` : `${st.r} rep`);
function bestSetOf(e) { let b = null; e.sets.filter(st => st.d).forEach(st => { if (setScore(st) > (b ? setScore(b) : 0)) b = st; }); return b; }
function gymBestAll(exclude) { const o = {}; D.gym.forEach(g => { if (g === exclude) return; g.ex.forEach(e => { const b = bestSetOf(e); if (b && setScore(b) > (o[e.id]?.sc || 0)) o[e.id] = { sc: setScore(b), st: b, t: g.t }; }); }); return o; }
const distSrc = () => { const s = D.settings.distSrc; return s === 'cam' || (N && (s === 'light' || s === 'prox')) ? s : 'face'; };
function vSimple() {
  const dist = cam.mode === 'dist', src = distSrc(), face = dist && src === 'face';
  const how = !dist ? 'đặt điện thoại nằm ngửa dưới sàn, ngay dưới cằm. Mỗi lần hạ người, chạm nhẹ <b>cằm hoặc mũi</b> vào màn hình là được tính 1 rep, chắc chắn đủ sâu.'
    : face ? 'đặt điện thoại dưới sàn, <b>trước mặt</b>, màn hình hướng về mặt: nằm ngửa ngay dưới mặt, hoặc dựng nghiêng cách tay chống khoảng 20–40 cm. Khi tay duỗi thẳng, camera trước phải <b>thấy cả khuôn mặt</b>. Giữ yên khoảng 1 giây cho tới khi có tiếng báo rồi mới tập: <b>mặt đi xuống, dừng, đi lên = 1 rep</b>.'
    : 'đặt điện thoại <b>nằm ngửa dưới sàn, ngay dưới mặt</b>, màn hình hướng lên, <b>mép trên</b> (loa thoại, camera, cảm biến) quay về phía ngực. Khi hạ người, đầu và ngực che máy, máy đo độ tối hoặc độ gần để đếm. Cần phòng có đèn.';
  return `<div class="card sm" style="margin-top:10px"><b>Cách đặt máy:</b> ${how}</div>
  <div class="stage" id="stage" style="aspect-ratio:auto;height:52vh;background:#0c0d0d"><video poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" id="vid" class="mir" playsinline muted style="object-fit:cover;opacity:${face ? '.55' : '0'}"></video>
   <div class="hud" style="grid-template-rows:auto 1fr auto"><div class="t"><span id="hs">${face ? 'Khoảng cách tới mặt' : dist ? 'Khoảng cách' : 'Chạm để đếm'}</span><span id="hb"></span></div><div class="n" id="hn">0</div>
   <div style="padding:0 16px 16px">${dist ? '<canvas id="spark" style="position:static;width:100%;height:60px;display:block;margin-bottom:6px" aria-hidden="true"></canvas><div class="meter" style="height:16px;background:#fff3"><i id="hmeter" style="width:0%;background:#fff"></i></div>' : ''}<div class="m" id="hm" style="padding:8px 0 0"></div></div></div>
   <button id="tz" aria-label="Chạm để đếm" style="position:absolute;inset:0;opacity:0;${dist ? 'display:none' : ''}"></button></div>
  <div class="row"><button class="btn pri grow" id="go">Bắt đầu</button><button class="btn" id="stop" disabled>Dừng và lưu</button></div>${voiceChips('sayRep')}
  <p class="sm mut" id="st">${face ? 'Hình chỉ được xử lý trong máy để đo khuôn mặt to hay nhỏ, không lưu, không gửi đi.' : 'Màn hình sẽ luôn sáng trong khi tập.'}</p>
  ${face ? '<p class="note">Đếm thiếu: vào Cài đặt tăng Độ nhạy lên 4–5. Đếm thừa: giảm xuống. Phòng tối quá thì camera không thấy mặt, hãy bật đèn.</p>' : ''}`;
}
let wl = null;
async function wake(on) { if (N) { N.keepAwake({ on: !!on }).catch(() => {}); return; } try { if (on && 'wakeLock' in navigator) wl = await navigator.wakeLock.request('screen'); else if (!on && wl) { await wl.release(); wl = null; } } catch {} }
function simpleCounter() { const S = { reps: 0, msg: '' }; return { state: S, result: () => ({ type: 'pushup', reps: S.reps, bad: 0, secs: 0, score: null, faults: {} }) }; }
function simpleRep() { const S = cam.counter.state; S.reps++; const n = $('#hn'); if (n) { n.textContent = S.reps; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); } beep(990, 90); buzz(40); say(repSay(S.reps)); }
async function startSimple() {
  const tok = cam.tok; $('#stage').scrollIntoView({ block: 'start' }); cam.counter = simpleCounter(); cam.t0 = Date.now(); cam.src = cam.mode; $('#go').disabled = true; wake(true);
  if (cam.mode === 'touch') { cam.on = true; $('#stop').disabled = false; let last = 0; $('#tz').onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (t - last < 450) return; last = t; simpleRep(); }; $('#hm').textContent = 'Chạm cằm vào màn hình mỗi lần xuống'; say(cheer('start')); return; }
  const src = distSrc();
  if (src === 'face') { if (await startFace(tok)) return; }
  else if (src === 'prox' && await startProximity()) { $('#stop').disabled = false; return; }
  else if (src === 'light' && await startLight()) { $('#stop').disabled = false; return; }
  if (tok === cam.tok) return startDistCam();
}
// Mở camera trước. Máy nào từ chối kích thước yêu cầu thì thử lại với yêu cầu đơn giản hơn.
async function openCam(w, h2, fps) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Trình duyệt không hỗ trợ camera');
  let err; for (const video of [{ facingMode: 'user', width: { ideal: w }, height: { ideal: h2 }, frameRate: { ideal: fps, max: 30 } }, { facingMode: 'user' }, true]) {
    try { return await navigator.mediaDevices.getUserMedia({ video, audio: false }); } catch (e) { err = e; if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') break; } }
  throw err;
}
const camErr = e => e.name === 'NotAllowedError' ? (inFrame ? 'Khung xem trước chặn camera.' : 'App chưa được phép dùng camera. Mở cài đặt của điện thoại, vào mục quyền của I-KHOE và cho phép Máy ảnh.') : e.name === 'NotReadableError' ? 'Camera đang bị ứng dụng khác dùng. Đóng ứng dụng đó rồi thử lại.' : `Không mở được camera (${e.name}: ${e.message}).`;
function camFail(e) { const st = $('#st'), go = $('#go'), sp = $('#stop'); if (st) st.textContent = camErr(e); toast('Không mở được camera'); if (go) go.disabled = false; if (sp) sp.disabled = true; wake(false); }
// Đo khoảng cách bằng khuôn mặt. Trả về false nếu máy không chạy được bộ nhận diện (khi đó dùng cách đo độ che sáng).
async function startFace(tok) {
  const v = $('#vid'), m = $('#hm'), stt = $('#st'); m.textContent = 'Đang mở camera…'; let stream;
  try { stream = await openCam(320, 240, 30); } catch (e) { if (tok === cam.tok) { m.textContent = ''; camFail(e); } return true; }
  const dead = () => { if (tok === cam.tok) return false; stream.getTracks().forEach(t => t.stop()); return true; }; // người dùng đã rời màn hình trong lúc chờ
  if (dead()) return true;
  cam.stream = stream; v.srcObject = stream; P.resetPose();
  try { await v.play(); m.textContent = 'Đang nạp bộ nhận diện khuôn mặt…'; await F.loadFace(); }
  catch (e) { if (dead()) return true; stream.getTracks().forEach(t => t.stop()); cam.stream = null; m.textContent = ''; v.style.opacity = 0; toast('Không nạp được bộ nhận diện khuôn mặt, chuyển sang đo độ che sáng'); console.warn(e); return false; }
  if (dead()) return true;
  const fc = F.faceCounter(D.settings.sens), cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const cx = cv.getContext('2d', { willReadFrequently: true });
  cam.on = true; cam.t0 = Date.now(); $('#stop').disabled = false; m.textContent = 'Vào tư thế, tay duỗi thẳng, nhìn vào máy';
  stream.getVideoTracks()[0].onended = () => { if (cam.on) m.textContent = 'Camera bị ngắt. Bấm Dừng và lưu rồi bắt đầu lại'; };
  let vt = -1, lastTs = 0, next = 0, bad = 0, noFace = Date.now(), told = false, started = false, drawT = 0, fr = 0, fpsT = 0, fps = 0;
  const loop = () => {
    if (!cam.on) return; cam.raf = requestAnimationFrame(loop);
    const t0 = performance.now(); if (v.readyState < 2 || !v.videoWidth || v.currentTime === vt || t0 < next) return; vt = v.currentTime;
    cx.drawImage(v, 0, 0, 32, 24); const px = cx.getImageData(0, 0, 32, 24).data; let lum = 0; for (let i = 0; i < px.length; i += 4) lum += px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114; lum /= 768;
    const now = Date.now(), lostLong = now - fc.S.seen > 2500; let f = null; lastTs = Math.max(lastTs + 1, t0);
    try { f = F.detectFace(v, lastTs, fc.S.phase === 'wait' || lostLong); bad = 0; } catch (e) { if (++bad === 15) { cam.on = false; cancelAnimationFrame(cam.raf); stream.getTracks().forEach(t => t.stop()); cam.stream = null; F.resetFace(); v.style.opacity = 0; toast('Bộ nhận diện khuôn mặt bị lỗi, chuyển sang đo độ che sáng'); startDistCam(); } return; }
    next = t0 + Math.max(28, (performance.now() - t0) * 1.25); // chừa thời gian cho giao diện trên máy yếu
    const r = fc.push(f?.size, lum, now); if (f) noFace = now;
    fr++; if (!fpsT) fpsT = t0; if (t0 - fpsT > 1000) { fps = Math.round(fr * 1000 / (t0 - fpsT)); fr = 0; fpsT = t0; }
    if (r.ready) { beep(1320, 160); if (!started) { started = true; say(cheer('start')); } m.textContent = 'Sẵn sàng. Hạ người xuống'; }
    if (r.down) m.textContent = 'Lên!'; if (r.rep) { simpleRep(); m.textContent = 'Xuống'; }
    if (r.phase === 'wait') { m.textContent = f ? 'Thấy mặt rồi, giữ yên 1 giây…' : now - noFace > 3000 ? 'Chưa thấy mặt: chỉnh máy để camera trước nhìn thẳng vào mặt, bật thêm đèn' : 'Đang tìm khuôn mặt…';
      if (!told && now - noFace > 8000) { told = true; say('Chưa thấy mặt'); } } else told = false;
    const bar = $('#hmeter'); if (bar) bar.style.width = Math.round(r.near * 100) + '%';
    if (t0 - drawT > 66) { drawT = t0; const hs = $('#hs'), hb = $('#hb'); if (hs) hs.textContent = f ? `Mặt cách máy khoảng ${F.estCm(f.size)} cm` : r.phase === 'down' ? 'Mặt sát máy' : 'Chưa thấy mặt';
      if (hb) hb.textContent = D.settings.diag !== false ? `${fps} hình/giây` : ''; drawSpark(fc.S); }
  };
  if (stt) stt.textContent = 'Đang đếm. Tập xong bấm Dừng và lưu.'; loop(); return true;
}
async function startDistCam() {
  const tok = cam.tok; let stream; try { stream = await openCam(160, 120, 30); } catch (e) { if (tok === cam.tok) camFail(e); return; }
  if (tok !== cam.tok) return stream.getTracks().forEach(t => t.stop());
  cam.stream = stream; const v = $('#vid'); v.srcObject = stream; await v.play(); if (tok !== cam.tok) return; $('#stop').disabled = false;
  // thử khoá phơi sáng để độ tối phản ánh đúng khoảng cách (nếu máy cho phép)
  try { const tr = cam.stream.getVideoTracks()[0], c = tr.getCapabilities ? tr.getCapabilities() : {}; if (c.exposureMode && c.exposureMode.includes('manual')) await tr.applyConstraints({ advanced: [{ exposureMode: 'manual' }] }); } catch {}
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const cx = cv.getContext('2d', { willReadFrequently: true });
  const dc = dipCounter('cam'); cam.on = true; say(cheer('start')); $('#hm').textContent = 'Vào tư thế chống đẩy, tay thẳng';
  let vt = -1;
  const loop = () => {
    if (!cam.on) return;
    if (v.readyState >= 2 && v.currentTime !== vt) { vt = v.currentTime; // chỉ tính khi camera có hình mới
      cx.drawImage(v, 0, 0, 32, 24); const px = cx.getImageData(0, 0, 32, 24).data; let L = 0;
      for (let i = 0; i < px.length; i += 4) L += px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114;
      dipUI(dc, dc.push(L / 768, Date.now()), 'Độ sáng camera');
    }
    cam.raf = requestAnimationFrame(loop);
  };
  loop();
}
// Bộ đếm "lõm tín hiệu": khi người hạ xuống, máy bị che → tín hiệu (độ sáng camera hoặc lux) giảm; lên lại → tăng = 1 rep.
// Ngưỡng tự hiệu chỉnh theo biên độ thấy được (cao nhất/thấp nhất gần đây), chỉnh được bằng "Độ nhạy" 1–5.
function dipCounter(kind) {
  const k = Math.min(5, Math.max(1, D.settings.sens || 3)) - 1;
  const downF = [0.22, 0.3, 0.38, 0.46, 0.54][k], upF = Math.min(0.85, downF + [0.38, 0.32, 0.27, 0.22, 0.18][k]);
  const minR = kind === 'light' ? [0.3, 0.22, 0.15, 0.1, 0.06][k] : [24, 16, 10, 6, 4][k];
  const tau = kind === 'light' ? 90 : 55; // mili giây
  const st = { ema: null, hi: null, lo: null, down: false, last: 0, t0: Date.now(), lt: 0, hist: [], downF, upF, minR };
  return { st, push(raw, now) {
    const dt = st.lt ? Math.min(500, now - st.lt) : 0; st.lt = now;
    // làm mượt theo thời gian (không theo số mẫu) để cảm biến gửi thưa hay dày đều đếm như nhau
    const a = 1 - Math.exp(-dt / tau), x = st.ema = st.ema == null ? raw : st.ema + (raw - st.ema) * a;
    if (st.hi == null) { st.hi = x; st.lo = x; }
    const r0 = st.hi - st.lo, dec = Math.max(r0, minR) * 0.04 * dt / 1000; // biên thu hẹp chậm ~4%/giây để theo kịp ánh sáng phòng thay đổi
    st.hi = Math.max(x, st.hi - dec); st.lo = Math.min(x, st.lo + dec);
    const range = st.hi - st.lo, ok = range >= minR, near = range > 0 ? 1 - (x - st.lo) / range : 0; let rep = false;
    if (ok && !st.down && x < st.lo + range * downF) st.down = true;
    else if (ok && st.down && x > st.lo + range * upF) { st.down = false; if (now - st.last > 400) { st.last = now; rep = true; } }
    st.hist.push(near); if (st.hist.length > 150) st.hist.shift();
    return { x, rep, near, range, ok };
  } };
}
function dipUI(dc, r, label) {
  const st = dc.st, m = $('#hm'), bar = $('#hmeter'), now = Date.now();
  if (r.rep) { simpleRep(); if (m) m.textContent = 'Xuống'; } else if (st.down && m) m.textContent = 'Lên!';
  if (bar) bar.style.width = Math.round(r.near * 100) + '%';
  if (!r.ok && m && now - st.t0 > 4000) m.textContent = 'Chưa thấy thay đổi rõ: thử hạ người thấp hơn, đặt máy sát dưới mặt hơn, hoặc tăng Độ nhạy';
  if (now - (st.drawT || 0) > 66) { st.drawT = now; const hs = $('#hs'); if (hs && D.settings.diag !== false) hs.textContent = `${label} ${num(r.x, label.includes('lux') ? 2 : 0)} · biên ${num(r.range, label.includes('lux') ? 2 : 0)}${r.ok ? '' : ' (chưa đủ)'}`; drawSpark(st); }
}
function drawSpark(st) {
  const c = $('#spark'); if (!c) return; const W = c.width = c.clientWidth * 2, H = c.height = 120, g = c.getContext('2d'); g.clearRect(0, 0, W, H);
  const y = v => H - 6 - v * (H - 12);
  g.strokeStyle = '#ffffff55'; g.lineWidth = 2; g.setLineDash([8, 6]);
  if (st.downF) for (const f of [1 - st.downF, 1 - st.upF]) { g.beginPath(); g.moveTo(0, y(f)); g.lineTo(W, y(f)); g.stroke(); }
  g.setLineDash([]); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath();
  st.hist.forEach((v, i) => { const X = i / 149 * W; i ? g.lineTo(X, y(v)) : g.moveTo(X, y(v)); }); g.stroke();
}
// Cảm biến ánh sáng (chỉ trong APK): nằm cạnh loa thoại, đo liên tục nên nhạy hơn cảm biến tiệm cận khi máy đặt trước mặt.
async function startLight() {
  let info; try { info = await N.startLight(); } catch { return false; }
  if (!info || !info.available) { toast('Máy không có cảm biến ánh sáng, dùng camera thay thế'); return false; }
  const dc = dipCounter('light'); cam.on = true; cam.light = true; say(cheer('start'));
  const m = $('#hm'); if (m) m.textContent = 'Vào tư thế chống đẩy. Mép trên điện thoại (chỗ loa thoại) hướng về phía mặt/ngực';
  const sub = $('#st'); if (sub) sub.textContent = 'Đang đo ánh sáng: người che máy càng nhiều thì vạch càng cao. Cần phòng có đèn, không để đèn chiếu thẳng từ phía sau lưng.';
  let got = 0; const my = cam.counter;
  cam.prox = await N.addListener('light', e => { if (!cam.on) return; got++; dipUI(dc, dc.push(Math.log10(1 + Math.max(0, e.lux)), Date.now()), 'Ánh sáng (log lux)'); });
  // Cảm biến chỉ gửi số khi ánh sáng đổi. 6 giây không có số nào → coi như không dùng được, chuyển sang camera trước.
  setTimeout(async () => { if (got || !cam.on || cam.counter !== my) return; stopCam(); wake(true); cam.t0 = Date.now(); toast('Cảm biến ánh sáng không phản hồi, chuyển sang camera trước'); await startDistCam(); }, 6000);
  return true;
}
// Đếm bằng cảm biến tiệm cận thật (chỉ trong APK). Máy nằm ngửa dưới ngực; cảm biến nằm cạnh loa thoại ở mép trên.
// Ngực xuống gần (thường dưới ~5 cm, tuỳ máy) = "gần"; đẩy lên = "xa" → tính 1 rep.
async function startProximity() {
  let info; try { info = await N.startProximity(); } catch { return false; }
  if (!info || !info.available) { toast('Máy không có cảm biến tiệm cận, dùng camera thay thế'); return false; }
  const st = { near: false, last: 0, nearAt: 0 }; cam.on = true; say(cheer('start'));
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
  bindHist(); bindVoiceChips();
  if (cam.type === 'pushup' && cam.mode === 'dist' && distSrc() === 'face' && !cam.on) setTimeout(() => { if (tab === 'ai' && !cam.on) F.loadFace().catch(() => {}); }, 400); // nạp sẵn để bấm Bắt đầu là chạy ngay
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
  catch (e) { const st = $('#st'), go = $('#go'); if (st) st.textContent = 'Không nạp được bộ nhận diện: ' + e.message; if (go) go.disabled = false; return false; }
}
async function startCam() {
  const tok = cam.tok; $('#stage').scrollIntoView({ block: 'start' }); F.resetFace(); await devInfo(); if (!(await prep()) || tok !== cam.tok) return; const lite = lightMode(); let stream;
  try { stream = await openCam(lite ? 480 : 640, lite ? 360 : 480, lite ? 24 : 30); } catch (e) { if (tok === cam.tok) camFail(e); return; }
  if (tok !== cam.tok) return stream.getTracks().forEach(t => t.stop());
  cam.stream = stream; const v = $('#vid'); v.srcObject = stream; v.classList.add('mir'); $('#cv').classList.add('mir'); await v.play(); if (tok !== cam.tok) return;
  cam.src = 'cam'; wake(true); begin(v);
}
async function startVideo(file) {
  if (cam.on) return; if (!(await prep())) return;
  const v = $('#vid'); v.srcObject = null; v.src = URL.createObjectURL(file); v.classList.remove('mir'); $('#cv').classList.remove('mir');
  v.onended = () => finishCam(true); await v.play().catch(() => {}); cam.src = 'video'; begin(v);
}
function begin(v) {
  cam.on = true; cam.fps = 0; cam.fr = 0; cam.fpsT = 0; cam.counter = makeCounter(cam.type, D.settings.aiSens, D.settings.countShallow); cam.t0 = Date.now(); cam.lastTs = -1; $('#ph').style.display = 'none';
  $('#stop').disabled = false; $('#st').textContent = cam.src === 'cam' ? 'Đang đếm. Vào tư thế bắt đầu.' : 'Đang phân tích video…';
  say(cheer('start')); const cv = $('#cv'), ctx = cv.getContext('2d');
  // Chỉ xử lý khi camera có hình mới, và chừa ~20% thời gian cho giao diện để nút bấm, giọng đọc không bị khựng trên máy yếu.
  const minGap = lightMode() ? 60 : 33; let vt = -1, next = 0, sum = 0, cnt = 0, fail = 0;
  const loop = () => {
    if (!cam.on) return;
    cam.raf = requestAnimationFrame(loop);
    const t0 = performance.now(); if (v.readyState < 2 || v.currentTime === vt || t0 < next) return;
    vt = v.currentTime;
    if (cv.width !== v.videoWidth || cv.height !== v.videoHeight) { cv.width = v.videoWidth; cv.height = v.videoHeight; }
    let ts = cam.src === 'cam' ? t0 : v.currentTime * 1000; if (ts <= cam.lastTs) ts = cam.lastTs + 1; cam.lastTs = ts;
    let r = null; try { r = detect(v, ts); fail = 0; } catch (e) { if (++fail === 10) { finishCam(true); const st = $('#st'); if (st) st.textContent = 'Bộ nhận diện bị lỗi trên máy này: ' + e.message + '. Hãy chụp màn hình dòng này gửi lại.'; return; } }
    const ms = performance.now() - t0; next = t0 + Math.max(minGap - 4, ms * 1.25);
    // bỏ 5 hình đầu (máy còn khởi động), rồi nhớ tốc độ trung bình của máy để lần sau tự chọn chế độ
    if (r && ++cnt > 5) { sum += ms; if (cnt % 30 === 0) setAiMs(sum / (cnt - 5)); }
    draw(ctx, r?.lm, cv.width, cv.height, false, '#e8361e');
    const ev = r || cam.type === 'hang' ? cam.counter.step(r?.lm, r?.w, cam.src === 'cam' ? Date.now() : ts) : null;
    cam.fr++; if (!cam.fpsT) cam.fpsT = t0; if (t0 - cam.fpsT > 1000) { cam.fps = Math.round(cam.fr * 1000 / (t0 - cam.fpsT)); cam.fr = 0; cam.fpsT = t0; }
    if (!r && cam.type !== 'hang') cam.counter.state.msg = 'Chưa thấy người — chỉnh lại vị trí điện thoại';
    hud(ev);
  };
  loop();
}
function hud(ev) {
  const S = cam.counter.state, n = $('#hn'), m = $('#hm'); if (!n) return;
  if (cam.type === 'hang') { const s = Math.floor(S.hangMs / 1000); n.textContent = fmtDur(s); if (s && s % 10 === 0 && s !== cam.lastSay) { cam.lastSay = s; if (secOn()) say(s + ' giây'); } }
  else n.textContent = S.reps;
  if (ev && 'rep' in ev) {
    n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
    if (ev.rep) { beep(990, 90); say(ev.msgs.length ? `${repOn() ? ev.n + '. ' : ''}${ev.msgs[0]}` : repSay(ev.n)); }
    else { beep(300, 220); buzz(120); say(ev.msgs[0] || 'Không tính'); }
    const sc = S.scores.length ? Math.round(S.scores.reduce((a, b) => a + b, 0) / S.scores.length) : 0;
    $('#hs').textContent = 'Điểm ' + sc; $('#hb').textContent = S.bad ? `Lỗi: ${S.bad}` : '';
  }
  const hd = $('#hd'); if (hd) hd.textContent = D.settings.diag !== false ? `${cam.fps || 0} hình/giây · ${P.delegateUsed} · rõ ${Math.round(P.lastConf * 100)}%${S.dbg ? ' · ' + S.dbg : ''}` : '';
  m.textContent = S.msg || ''; m.className = 'm' + (S.msg && S.msg !== 'Tốt' && S.msg !== 'Đang treo' && !S.msg.startsWith('Sẵn sàng') ? ' bad' : '');
}
function stopCam() { cam.tok++; if (cam.prox) { cam.prox.remove().catch(() => {}); cam.prox = null; N.stopProximity().catch(() => {}); N.stopLight().catch(() => {}); cam.light = false; } if (cam.on) wake(false); cam.on = false; cancelAnimationFrame(cam.raf); if (cam.stream) { cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; } }
function finishCam(keep) {
  if (!cam.on) return; stopCam(); const v = $('#vid'); if (v) { v.pause(); if (v.src && v.src.startsWith('blob:')) URL.revokeObjectURL(v.src); }
  const r = cam.counter.result();
  if (keep && (r.reps || r.bad || r.secs)) { D.sessions.push({ id: uid(), t: Date.now(), dur: Math.round((Date.now() - cam.t0) / 1000), src: cam.src, ...r }); save();
    say((cam.type === 'hang' ? 'Xong' + (secOn() ? `. Treo ${r.secs} giây` : '') : 'Xong' + (repOn() ? `. ${r.reps} rep` + (r.score != null ? `. Điểm ${r.score}` : '') : '')) + '. ' + cheer('end')); toast('Đã lưu'); }
  render();
}

// ---------- Lịch sử: màu theo loại bài, xem tất cả, xoá và hoàn tác ----------
const HT = { pushup: ['Chống đẩy', '#12704a'], squat: ['Squat', '#2f6fed'], situp: ['Gập bụng', '#e0a100'], pullup: ['Hít xà', '#1f9d57'], hang: ['Treo xà', '#12a5b8'], gym: ['Gym', '#7c4dff'], run: ['Chạy bộ', '#e0408a'], home: ['Tại nhà', '#94683a'], walk: ['Đi bộ', '#5f9e2f'], stretch: ['Giãn cơ', '#d08a5a'], cardio: ['Cardio', '#d6455f'], breath: ['Thở', '#f08aa0'], med: ['Thiền', '#a3489c'], other: ['Việc khác', '#7d8590'] };
// Trong buổi gym: mỗi bài một màu theo nhóm cơ chính (từ đầu tiên của cột nhóm cơ trong thư viện)
const MG = [[/^(Chân|Đùi|Mông|Bắp chân|Cổ chân|Cơ gan bàn chân|Vòm)/i, 'Chân, mông', '#2f6fed'], [/^Ngực/i, 'Ngực', '#d6455f'], [/^(Lưng|Xô)/i, 'Lưng, xô', '#1f9d57'], [/^(Vai|Cầu vai|Chóp xoay|Cơ quanh bả vai|Cơ răng)/i, 'Vai', '#e0a100'], [/^(Tay|Cẳng tay)/i, 'Tay', '#e0408a'], [/^(Bụng|Core|Lườn)/i, 'Bụng, core', '#12a5b8'], [/./, 'Khác', '#7d8590']];
const mgOf = id => { const m = EX.find(x => x[0] === id)?.[3] || '-'; return MG.find(g => g[0].test(m)); };
function mgLegend() { const s = new Set(D.gym.slice(-8).flatMap(g => g.ex.map(e => mgOf(e.id)))); return s.size ? `<div class="leg">${MG.filter(g => s.has(g)).map(g => `<span><i class="dot" style="--c:${g[2]}"></i>${g[1]}</span>`).join('')}</div>` : ''; }
const hist = { open: false, bin: false, view: 'log', f: '', sel: null, n: 40, p: 'week', off: 0, by: 'min', ty: '' };
const hKey = x => x.id || 't' + x.t;
const SRC = { sessions: () => D.sessions, gym: () => D.gym, runs: () => D.runs, home: () => D.home.log, acts: () => D.acts };
// Buổi tại nhà tự ghi thêm rep vào phần đếm; tìm buổi gốc của dòng đó (bản cũ chưa có hid thì so thời điểm lưu)
const parentHome = s => s.src !== 'home' ? null : D.home.log.find(x => s.hid ? x.id === s.hid : Math.abs(x.t - s.t) < 1500) || null;
function histItems(kinds = Object.keys(SRC)) {
  const all = kinds.length > 1;
  return kinds.flatMap(k => SRC[k]().filter(x => !(all && k === 'sessions' && parentHome(x))).map(x => ({ k, x, t: x.t, key: k + ':' + hKey(x), ty: k === 'sessions' ? x.type : k === 'runs' ? 'run' : k === 'acts' ? x.a : k }))).sort((a, b) => b.t - a.t);
}
function histBody() {
  const B = bestSessIds(), A = gymBestAll(), HB = {}; D.home.log.forEach(x => x.items.forEach(r => { const v = itVal(r); if (v > (HB[r.ex]?.v || 0)) HB[r.ex] = { v, r }; }));
  return { sessions(s) { const top = B[s.type] === s.id;
      return [top, `<b>${h(EXERCISES[s.type].n)}</b>${top ? ' <span class="tag r">🏆 Tốt nhất</span>' : ''}<br><span class="sm">${s.type === 'hang' ? `Treo <b class="hl">${fmtDur(s.secs)}</b>` : `<b class="hl">${s.reps} rep</b>${s.src === 'home' && s.best ? ` · set tốt nhất <b class="hl">${s.best} rep</b>` : ''}${s.bad ? ' · ' + s.bad + ' rep lỗi' : ''}${s.score != null ? ' · điểm ' + s.score : ''}${s.src === 'dist' ? ' · đếm khoảng cách' : s.src === 'touch' ? ' · chạm màn hình' : s.src === 'home' ? ' · tập tại nhà' : ''}`}${s.src === 'hand' ? ' · tự điền' : ''}${Object.entries(s.faults || {}).map(([k, v]) => ` · ${h(k)} ×${v}`).join('')}</span>`]; },
    gym(g) { let any = false; const li = g.ex.map(e => { const b = bestSetOf(e), top = b && A[e.id]?.st === b, m = mgOf(e.id); any = any || top;
        return `<li style="--c:${m[2]}">${h(exName(e.id).split(' (')[0])}: ${b ? `<b class="hl">${h(setTxt(b))}</b>${top ? ' <span class="tag r">🏆 Kỷ lục</span>' : ''}` : '<span class="mut">chưa xong set</span>'}</li>`; }).join('');
      return [any, `<b>${h(g.name)}</b><ul class="sm">${li}</ul>`]; },
    acts(x) { return [false, `<b>${h(x.n)}</b>${x.a === 'other' ? ` · <b class="hl">${num(x.v, 1)} ${h(x.u)}</b>` : ` · <b class="hl">${x.dur < 60 ? x.dur + ' giây' : num(x.dur / 60, 1) + ' phút'}</b>`}${x.note ? `<br><span class="sm">${h(x.note)}</span>` : ''}`]; },
    runs(r) { return [false, `<b>${num(r.km, 2)} km</b>${r.sec ? ` · ${fmtDur(r.sec)} · ${pace(r.sec, r.km)}` : ''}<br><span class="sm">${r.src === 'huawei' ? 'Đồng hồ Huawei' : r.src === 'gps' ? 'GPS điện thoại' : r.src === 'file' ? 'Tệp ' + h(r.fmt || '') : 'Nhập tay'}${r.hr ? ' · ' + r.hr + ' bpm' : ''}${r.kcal ? ' · ' + r.kcal + ' kcal' : ''}</span>`]; },
    home(x) { const bx = {}; let any = false; x.items.forEach(r => { if (itVal(r) > itVal(bx[r.ex] || {})) bx[r.ex] = r; });
      const li = Object.entries(bx).filter(([id]) => HM.HX[id]).map(([id, r]) => { const top = HB[id]?.r === r; any = any || top; return `<li>${h(HM.HX[id].n)}: <b class="hl">${r.reps ? r.reps + ' rep' : fmtDur(r.secs)}</b>${top ? ' <span class="tag r">🏆 Kỷ lục</span>' : ''}</li>`; }).join('');
      return [any, `<b>${h(x.name)}</b> <span class="sm">· ${fmtDur(x.dur)}${x.rate ? ' · ' + HM.RATE[x.rate][0] : ''}</span>${li ? `<ul class="sm">${li}</ul>` : ''}`]; } };
}
// Vạch ngăn giữa các ngày: thứ, ngày/tháng/năm và tổng của ngày đó
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const dmy = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const hhmm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const itMin = i => (i.k === 'runs' ? i.x.sec : i.x.dur || 0) / 60;
const minTxt = m => m > 0 && m < 1 ? 'dưới 1 phút' : `${num(m)} phút`;
function dayHead(t, its) {
  const k = dkey(t), y = new Date(); y.setDate(y.getDate() - 1);
  const near = k === dkey(Date.now()) ? 'Hôm nay' : k === dkey(y) ? 'Hôm qua' : '', m = its ? its.reduce((a, i) => a + itMin(i), 0) : 0;
  return `<h3 class="dayh"><span>${near ? `<span class="tag r">${near}</span>` : ''}${WD[new Date(t).getDay()]}, ${dmy(t)}</span>${its ? `<span class="sm mut">${its.length} lần${m ? ' · ' + minTxt(m) : ''}</span>` : ''}</h3>`;
}
// all = danh sách đầy đủ (chưa cắt bớt) để cộng tổng từng ngày; không có thì vạch ngăn chỉ ghi ngày
const RPT = ['run', 'cardio', 'walk']; // các môn chấm RPE cả buổi, chạm vào nhãn để chấm hoặc sửa
function rpeTag(i, sel) { const v = RP.of(i); return !sel && RPT.includes(i.ty) ? `<button class="rt" data-rk="${h(i.key)}">${v ? 'RPE ' + num(v, 1) : 'Chấm RPE'}</button>` : v ? `<span class="rt">RPE ${num(v, 1)}</span>` : ''; }
function histList(items, all) {
  const B = histBody(), sel = hist.open ? hist.sel : null, G = {}; let day = '';
  (all || []).forEach(i => (G[dkey(i.t)] = G[dkey(i.t)] || []).push(i));
  return items.map(i => { const k = dkey(i.t), head = k !== day ? dayHead(i.t, G[k]) : ''; day = k; return head + row(i); }).join('');
  function row(i) { const [top, body] = B[i.k](i.x), [n, c] = HT[i.ty];
    return `<div class="hr ${top ? 'best' : ''}" style="--c:${c}">${sel ? `<input type="checkbox" data-hsel="${h(i.key)}" ${sel.has(i.key) ? 'checked' : ''} aria-label="Chọn">` : ''}<div class="grow">${i.k === 'gym' || i.k === 'home' || i.k === 'runs' ? `<span class="sm" style="font-weight:700">${n} · </span>` : ''}${body}<div class="sm mut">Lúc ${hhmm(i.t)}${rpeTag(i, sel)}</div></div>${sel ? '' : `<button class="ib del" data-hdel="${h(i.key)}" aria-label="Xoá mục này">${ICON.bin}</button>`}</div>`; }
}
const histBlock = (items, f) => items.length ? `<div class="hl-list">${histList(items)}</div><button class="btn wide" data-hist="${f}" style="margin-top:8px">Xem tất cả và xoá lịch sử</button>` : '<div class="card"><p class="mut">Chưa có.</p></div>';
const histShown = () => histItems().filter(i => !hist.f || i.ty === hist.f);
const histTabs = () => `<div class="seg two" role="group" aria-label="Cách xem lịch sử" style="margin:10px 0"><button data-hv="log" aria-pressed="${hist.view === 'log'}">Theo ngày</button><button data-hv="sum" aria-pressed="${hist.view === 'sum'}">Tổng kết</button></div>`;
// ---------- Tổng kết lịch sử theo tuần / tháng / quý / năm, so giữa các bộ môn ----------
const PSUM = { week: 'tuần', month: 'tháng', quarter: 'quý', year: 'năm' };
const cap = t => t[0].toUpperCase() + t.slice(1);
function perName(a, p) {
  const e = stepBack(a, p, -1); e.setDate(e.getDate() - 1); const rng = `${dmy(a)} – ${dmy(e)}`, y = a.getFullYear();
  return p === 'week' ? ['Tuần ' + rng.replace('/' + y + ' –', e.getFullYear() === y ? ' –' : '/' + y + ' –'), ''] : p === 'month' ? [`Tháng ${a.getMonth() + 1}/${y}`, rng] : p === 'quarter' ? [`Quý ${Math.floor(a.getMonth() / 3) + 1}/${y}`, rng] : [`Năm ${y}`, rng];
}
// Các cột bên trong một kỳ: tuần → 7 ngày, tháng → các tuần (cắt theo tháng), quý/năm → các tháng
function perCols(a, b, p) {
  const out = []; let d = new Date(a);
  while (d < b) {
    const s = new Date(d); let l;
    if (p === 'week') { d = stepBack(d, 'day', -1); l = s.getDay() ? 'T' + (s.getDay() + 1) : 'CN'; }
    else if (p === 'month') { d = stepBack(startOf(d, 'week'), 'week', -1); if (d > b) d = new Date(b); const e = stepBack(d, 'day', 1); l = s.getDate() === e.getDate() ? `${s.getDate()}` : `${s.getDate()}–${e.getDate()}`; }
    else { d = stepBack(d, 'month', -1); l = 'T' + (s.getMonth() + 1); }
    out.push({ a: +s, b: +d, l });
  }
  return out;
}
// Số liệu từng bộ môn trong [a, b). Buổi tại nhà đếm 1 lần ở "Tại nhà"; số rep của nó cộng thêm vào bài tương ứng.
function sportStats(a, b) {
  const O = {}, get = ty => O[ty] = O[ty] || { n: 0, min: 0, main: 0, best: 0, homeReps: 0, sets: 0, sec: 0 };
  for (const i of histItems()) { if (i.t < a || i.t >= b) continue; const o = get(i.ty), x = i.x; o.n++; o.min += itMin(i);
    if (i.k === 'runs') { o.main += +x.km || 0; o.sec += +x.sec || 0; o.best = Math.max(o.best, +x.km || 0); }
    if (i.k === 'gym') x.ex.forEach(e => e.sets.filter(s => s.d).forEach(s => { o.sets++; o.main += (+s.w || 0) * (+s.r || 0); }));
    if (i.k === 'home' || i.k === 'acts') o.main += (x.dur || 0) / 60; }
  for (const s of D.sessions) { if (s.t < a || s.t >= b) continue; const o = get(s.type), v = s.type === 'hang' ? s.secs || 0 : s.reps || 0;
    o.main += v; if (s.src !== 'hand') o.best = Math.max(o.best, sessVal(s)); if (parentHome(s)) o.homeReps += v; }
  return O;
}
const CALMTY = ['home', 'walk', 'stretch', 'cardio', 'breath', 'med'];
const mainTxt = (ty, o) => ty === 'gym' ? (o.main ? `${num(o.main)} kg` : `${o.sets} set`) : ty === 'run' ? `${num(o.main, 1)} km` : ty === 'hang' ? fmtDur(o.main) : ty === 'other' ? `${o.n} lần` : CALMTY.includes(ty) ? minTxt(o.main) : `${num(o.main)} rep`;
function sportNote(ty, o) {
  const a = []; if (o.n) a.push(`${o.n} lần`);
  if (ty === 'gym' && o.main) a.push(`${o.sets} set`);
  if (ty === 'run' && o.main) a.push(`trung bình ${pace(o.sec, o.main)}`, `xa nhất ${num(o.best, 1)} km`);
  if (ty === 'hang' && o.best) a.push(`lâu nhất ${fmtDur(o.best)}`);
  if (EXERCISES[ty] && ty !== 'hang' && o.best) a.push(`nhiều nhất ${o.best} rep`);
  if (o.homeReps) a.push(`gồm ${num(o.homeReps)} rep tập tại nhà`);
  return a.join(' · ');
}
function vHistSum() {
  const p = hist.p, pn = PSUM[p], a = stepBack(startOf(Date.now(), p), p, hist.off), b = stepBack(a, p, -1), pa = stepBack(a, p, 1);
  const all = histItems(), its = all.filter(i => i.t >= a && i.t < b), prev = all.filter(i => i.t >= pa && i.t < a), S = sportStats(a, b), Q = sportStats(pa, a);
  const older = all.some(i => i.t < a), [name, rng] = perName(a, p), byMin = hist.by === 'min';
  const tys = Object.keys(HT).filter(k => S[k] || Q[k]); if (hist.ty && !S[hist.ty]?.n) hist.ty = '';
  const val = k => S[k] ? (byMin ? S[k].min : S[k].n) : 0, vt = v => byMin ? minTxt(v) : `${num(v)} lần`;
  const act = tys.filter(k => S[k]?.n).sort((x, y) => val(y) - val(x)), mx = Math.max(1e-9, ...act.map(val)), sum = act.reduce((x, k) => x + val(k), 0);
  const days = x => new Set(x.map(i => dkey(i.t))).size, mins = x => x.reduce((c, i) => c + itMin(i), 0);
  const tile = (k, v, w) => `<div class="kt"><span class="k">${k}</span><b>${v}</b><span class="t">${cap(pn)} trước: ${w}</span></div>`;
  const cols = perCols(a, b, p), f = its.filter(i => !hist.ty || i.ty === hist.ty), now = Date.now();
  const data = cols.map(c => ({ l: c.l, v: f.filter(i => i.t >= c.a && i.t < c.b).reduce((x, i) => x + (byMin ? itMin(i) : 1), 0) }));
  return `<h1>Lịch sử tập</h1>${histTabs()}
   <div class="seg four" role="group" aria-label="Kỳ tổng kết">${Object.entries(PSUM).map(([k, n]) => `<button data-hp="${k}" aria-pressed="${k === p}">${cap(n)}</button>`).join('')}</div>
   <div class="pnav"><button class="ib" id="hprev" aria-label="${cap(pn)} trước" ${older ? '' : 'disabled'}>‹</button><div aria-live="polite">${hist.off ? '' : `<span class="tag r">${cap(pn)} này</span><br>`}<b>${name}</b>${rng ? `<br><span class="sm mut">${rng}</span>` : ''}</div><button class="ib" id="hnext" aria-label="${cap(pn)} sau" ${hist.off ? '' : 'disabled'}>›</button></div>
   ${its.length || prev.length ? `<div class="ktiles three">${tile('Ngày tập', days(its), days(prev))}${tile('Số lần', its.length, prev.length)}${tile('Phút', num(mins(its)), num(mins(prev)))}</div>` : ''}
   ${act.length ? `<h2>So giữa các bộ môn</h2>
   <div class="chips" id="hby" role="group" aria-label="So theo"><button class="chip" data-v="min" aria-pressed="${byMin}">Theo số phút</button><button class="chip" data-v="n" aria-pressed="${!byMin}">Theo số lần</button></div>
   <div class="card cmp">${act.map(k => `<div style="--c:${HT[k][1]}"><div class="l"><b>${HT[k][0]}</b><span>${vt(val(k))}${sum ? ` · ${Math.round(val(k) / sum * 100)}%` : ''}</span></div><div class="tr"><i style="width:${val(k) / mx * 100}%"></i></div></div>`).join('')}</div>
   <h2>${{ week: 'Từng ngày', month: 'Từng tuần' }[p] || 'Từng tháng'} trong ${pn}</h2>
   <div class="chips" id="hty" role="group" aria-label="Bộ môn trên biểu đồ"><button class="chip" data-v="" aria-pressed="${!hist.ty}">Tất cả</button>${act.map(k => `<button class="chip" data-v="${k}" aria-pressed="${hist.ty === k}"><i class="dot" style="--c:${HT[k][1]}"></i>${HT[k][0]}</button>`).join('')}</div>
   <div class="card"><p class="sm mut" style="margin:0">${byMin ? 'Số phút' : 'Số lần'} · ${hist.ty ? HT[hist.ty][0] : 'tất cả bộ môn'}</p>${barsHTML(data, byMin ? 'phút' : 'lần', cols.findIndex(c => now >= c.a && now < c.b))}</div>` : `<div class="card"><p class="mut">Không có buổi tập nào trong ${pn} này.</p></div>`}
   ${tys.length ? `<h2>Chi tiết từng bộ môn</h2><div class="hl-list">${tys.map(k => { const o = S[k], q = Q[k], nt = o && sportNote(k, o);
     return `<div class="hr" style="--c:${HT[k][1]}"><div class="grow"><div class="spl"><b>${HT[k][0]}</b><b class="hl">${o ? mainTxt(k, o) : 'Chưa tập'}</b></div>${nt ? `<div class="sm">${nt}</div>` : ''}<div class="sm mut">${cap(pn)} trước: ${q ? mainTxt(k, q) : 'không tập'}</div></div></div>`; }).join('')}</div>` : ''}`;
}
function vHist() {
  if (hist.view === 'sum') return vHistSum();
  const all = histItems(), cnt = {}; all.forEach(i => cnt[i.ty] = (cnt[i.ty] || 0) + 1); if (hist.f && !cnt[hist.f]) hist.f = '';
  const its = histShown(), S = hist.sel;
  return `<h1>Lịch sử tập</h1>${histTabs()}${binBtn()}
   <div class="chips" id="hf" role="group" aria-label="Lọc theo loại bài" style="margin:10px 0"><button class="chip" data-v="" aria-pressed="${!hist.f}">Tất cả ${all.length}</button>${Object.entries(HT).filter(([k]) => cnt[k]).map(([k, [n, c]]) => `<button class="chip" data-v="${k}" aria-pressed="${hist.f === k}"><i class="dot" style="--c:${c}"></i>${n} ${cnt[k]}</button>`).join('')}</div>
   ${its.length ? `<div class="row" style="margin-bottom:10px">${S ? '<button class="btn grow" id="hall">Chọn hết</button><button class="btn grow" id="hcancel">Thôi</button>' : '<button class="btn grow" id="hpick">Chọn nhiều mục để xoá</button>'}</div>` : ''}
   <div class="hl-list">${histList(its.slice(0, hist.n), its) || '<p class="mut">Chưa có buổi tập nào.</p>'}</div>
   ${its.length > hist.n ? `<button class="btn wide" id="hmore" style="margin-top:8px">Xem thêm (${its.length - hist.n})</button>` : ''}
   ${S ? `<div class="selbar"><button class="btn pri wide" id="hdels" ${S.size ? '' : 'disabled'}>Xoá ${S.size} mục đã chọn</button></div>` : ''}`;
}
function bindHist() {
  app.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => { const i = histItems().find(x => x.key === b.dataset.rk); if (i) RP.ask('Chấm RPE', i.x.rpe, v => { i.x.rpe = v; save(); const y = scrollY; render(); window.scrollTo(0, y); }); });
  app.querySelectorAll('[data-bin]').forEach(b => b.onclick = () => { if (cam.on) return toast('Bấm Dừng và lưu trước đã'); hist.sel = null; hist.n = 40; go('bin'); });
  if (tab === 'bin') return bBin();
  app.querySelectorAll('[data-hist]').forEach(b => b.onclick = () => { if (cam.on) return toast('Bấm Dừng và lưu trước đã'); hist.view = b.dataset.hist === 'sum' ? 'sum' : 'log'; hist.off = 0; hist.f = ['all', 'sum'].includes(b.dataset.hist) ? '' : b.dataset.hist; hist.sel = null; hist.n = 40; go('lich'); });
  app.querySelectorAll('[data-hdel]').forEach(b => b.onclick = () => { if (cam.on) return toast('Bấm Dừng và lưu trước đã'); delHist([b.dataset.hdel]); });
  if (tab !== 'lich') return;
  const on = (q, f) => { const e = $(q); if (e) e.onclick = f; };
  app.querySelectorAll('[data-hv]').forEach(b => b.onclick = () => { hist.view = b.dataset.hv; hist.sel = null; render(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-hp]').forEach(b => b.onclick = () => { hist.p = b.dataset.hp; hist.off = 0; render(); });
  on('#hprev', () => { hist.off++; render(); }); on('#hnext', () => { hist.off--; render(); });
  bindChips('#hby .chip', v => { hist.by = v; render(); }); bindChips('#hty .chip', v => { hist.ty = v; render(); });
  bindChips('#hf .chip', v => { hist.f = v; if (hist.sel) hist.sel = new Set(); hist.n = 40; render(); });
  on('#hpick', () => { hist.sel = new Set(); render(); }); on('#hcancel', () => { hist.sel = null; render(); });
  on('#hall', () => { hist.sel = new Set(histShown().map(i => i.key)); render(); }); on('#hmore', () => { hist.n += 40; render(); });
  app.querySelectorAll('[data-hsel]').forEach(c => c.onchange = () => { c.checked ? hist.sel.add(c.dataset.hsel) : hist.sel.delete(c.dataset.hsel); const d = $('#hdels'); d.disabled = !hist.sel.size; d.textContent = `Xoá ${hist.sel.size} mục đã chọn`; });
  on('#hdels', () => delHist([...hist.sel]));
}
// Tính lại kỷ lục tạ của các bài trong những buổi gym vừa xoá, chỉ khi kỷ lục đang ghi nằm ở chính các buổi đó
function rebuildPR(gone) {
  for (const id of new Set(gone.flatMap(g => g.ex.map(e => e.id)))) { const p = D.pr[id]; if (!p) continue;
    if (!gone.some(g => g.ex.some(e => e.id === id && e.sets.some(s => s.d && +s.w === p.w && +s.r === p.r)))) continue;
    delete D.pr[id];
    for (const g of [...D.gym, ...(D.cur ? [D.cur] : [])]) for (const e of g.ex) if (e.id === id) for (const s of e.sets) if (s.d && updatePR(id, s.w, s.r)) D.pr[id].t = s.at || g.t; }
}
function delHist(keys) {
  const K = new Set(keys), rm = { sessions: new Set(), gym: new Set(), runs: new Set(), home: new Set(), acts: new Set() };
  histItems(['sessions']).filter(i => K.has(i.key)).forEach(i => { const p = parentHome(i.x); p ? rm.home.add(p) : rm.sessions.add(i.x); });
  const viaHome = rm.home.size;
  for (const k of ['gym', 'runs', 'home', 'acts']) SRC[k]().forEach(x => { if (K.has(k + ':' + hKey(x))) rm[k].add(x); });
  D.sessions.forEach(s => { const p = parentHome(s); if (p && rm.home.has(p)) rm.sessions.add(s); }); // rep của buổi tại nhà đi cùng buổi đó
  const n = keys.length; if (!n) return;
  const go = () => {
    const kids = [...rm.sessions].filter(s => { const p = parentHome(s); return p && rm.home.has(p); }), ids = [];
    const bin = (k, x, extra) => { const e = { id: uid(), dt: Date.now(), k, x, ...extra }; D.trash.push(e); ids.push(e.id); };
    rm.home.forEach(x => bin('home', x, { kids: kids.filter(s => parentHome(s) === x) }));
    rm.sessions.forEach(x => { if (!kids.includes(x)) bin('sessions', x); }); rm.gym.forEach(x => bin('gym', x)); rm.runs.forEach(x => bin('runs', x)); rm.acts.forEach(x => bin('acts', x));
    D.sessions = D.sessions.filter(x => !rm.sessions.has(x)); D.gym = D.gym.filter(x => !rm.gym.has(x)); D.runs = D.runs.filter(x => !rm.runs.has(x)); D.home.log = D.home.log.filter(x => !rm.home.has(x)); D.acts = D.acts.filter(x => !rm.acts.has(x));
    rebuildPR([...rm.gym]); hist.sel = null; save(); render();
    undoToast(`Đã xoá ${n} mục`, () => restoreTrash(ids));
  };
  if (n > 1) confirmDlg(`Xoá ${n} mục đã chọn? Biểu đồ, chuỗi ngày và kỷ lục sẽ tính lại. Có thể khôi phục trong mục Lịch sử đã xoá.`, go);
  else if (viaHome) confirmDlg('Dòng này thuộc một buổi tập tại nhà. Xoá cả buổi đó?', go);
  else go();
}
// ---------- Lịch sử đã xoá: giữ lại tới khi người dùng xoá hẳn, khôi phục được từng mục ----------
const TSRC = { sessions: [() => D.sessions, a => D.sessions = a], gym: [() => D.gym, a => D.gym = a], runs: [() => D.runs, a => D.runs = a], home: [() => D.home.log, a => D.home.log = a], body: [() => D.body, a => D.body = a], acts: [() => D.acts, a => D.acts = a] };
function restoreTrash(ids) {
  const back = (k, xs) => { const [get, set] = TSRC[k], cur = get(), same = x => cur.some(y => x.id ? y.id === x.id : y.t === x.t); set([...cur, ...xs.filter(x => !same(x))].sort((a, b) => a.t - b.t)); };
  const es = D.trash.filter(e => ids.includes(e.id));
  for (const e of es) { back(e.k, [e.x]); if (e.kids?.length) back('sessions', e.kids);
    if (e.k === 'gym') for (const g of e.x.ex) for (const s of g.sets) if (s.d && updatePR(g.id, s.w, s.r)) D.pr[g.id].t = s.at || e.x.t; }
  D.trash = D.trash.filter(e => !ids.includes(e.id)); return es.length;
}
const binBtn = () => `<button class="btn wide" data-bin style="margin-top:8px">🗑 Lịch sử đã xoá (${D.trash.length})</button>`;
function vBin() {
  const B = histBody(), es = [...D.trash].sort((a, b) => b.dt - a.dt);
  return `<h1>Lịch sử đã xoá</h1>
   <p class="sm mut">Mục đã xoá không tính vào biểu đồ và kỷ lục, và được giữ ở đây tới khi bạn xoá hẳn. Bấm Khôi phục để đưa về đúng ngày cũ.</p>
   ${es.length ? `<div class="row" style="margin-bottom:10px"><button class="btn pri grow" id="tAll">Khôi phục tất cả</button><button class="btn danger grow" id="tWipe">Xoá hẳn tất cả</button></div>` : ''}
   <div class="hl-list">${es.slice(0, hist.n).map(e => { const ty = e.k === 'sessions' ? e.x.type : e.k === 'runs' ? 'run' : e.k === 'acts' ? e.x.a : e.k, [n, c] = HT[ty] || ['Cân nặng', '#7d8590'];
     const body = e.k === 'body' ? `<b>${num(e.x.w, 1)} kg</b>` : B[e.k](e.x)[1];
     return `<div class="hr" style="--c:${c}"><div class="grow">${e.k === 'sessions' || e.k === 'acts' ? '' : `<span class="sm" style="font-weight:700">${n} · </span>`}${body}<div class="sm mut">Tập lúc ${h(fmtT(e.x.t))}<br>Xoá lúc ${h(fmtT(e.dt))}</div>
      <div class="row" style="margin-top:8px"><button class="btn grow" data-tback="${h(e.id)}">↩ Khôi phục</button><button class="ib del" data-tdel="${h(e.id)}" aria-label="Xoá hẳn mục này">${ICON.bin}</button></div></div></div>`.replace('Tập lúc', e.k === 'body' ? 'Ghi lúc' : 'Tập lúc'); }).join('') || '<div class="card"><p class="mut">Chưa có mục nào bị xoá.</p></div>'}</div>
   ${es.length > hist.n ? `<button class="btn wide" id="hmore" style="margin-top:8px">Xem thêm (${es.length - hist.n})</button>` : ''}`;
}
function bBin() {
  const on = (q, f) => { const e = $(q); if (e) e.onclick = f; }, back = ids => { const n = restoreTrash(ids); save(); toast(`Đã khôi phục ${n} mục`); render(); };
  on('#hmore', () => { hist.n += 40; render(); });
  on('#tAll', () => back(D.trash.map(e => e.id)));
  on('#tWipe', () => confirmDlg(`Xoá hẳn ${D.trash.length} mục? Không thể khôi phục nữa.`, () => { D.trash = []; save(); render(); }));
  app.querySelectorAll('[data-tback]').forEach(b => b.onclick = () => back([b.dataset.tback]));
  app.querySelectorAll('[data-tdel]').forEach(b => b.onclick = () => confirmDlg('Xoá hẳn mục này? Không thể khôi phục nữa.', () => { D.trash = D.trash.filter(e => e.id !== b.dataset.tdel); save(); render(); }));
}
function undoToast(msg, undo) {
  document.querySelectorAll('.toast.undo').forEach(x => x.remove()); const pid = PID, t = document.createElement('div'); t.className = 'toast undo'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${h(msg)}</span><button>Hoàn tác</button>`; document.body.append(t); const tm = setTimeout(() => t.remove(), 8000);
  t.querySelector('button').onclick = () => { clearTimeout(tm); t.remove(); if (PID !== pid || !D) return; undo(); save(); if (!cam.on) render(); };
}

// ---------- Mục tiêu và ăn uống ----------
const curWeight = () => { const b = D.body.filter(x => x.w).sort((a, b) => a.t - b.t).pop(); return b ? +b.w : +D.settings.profile.weight; };
const curBF = () => { const b = D.body.filter(x => x.f).sort((a, b) => a.t - b.t).pop(); const g = D.goal, p = D.settings.profile;
  const nv = PL.navyBF({ sex: p.sex, height: p.height, waist: g.waist, neck: g.neck, hip: g.hip }); return b ? +b.f / 100 : nv != null ? nv / 100 : 0; };
function planNow() { const p = { ...D.settings.profile, weight: curWeight() }; const bf = curBF(); return PL.nutrition(p, { ...D.goal, bf: bf || 0.2, targetBF: D.goal.targetBF ? D.goal.targetBF / 100 : 0 }); }
const srcLinks = keys => keys.map(k => PL.SRC[k]).map(([t, u]) => `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(t)}</a>`).join(' · ');
function vGoal() {
  const g = D.goal, p = D.settings.profile, w = curWeight(), bf = curBF(), r = planNow();
  const nv = PL.navyBF({ sex: p.sex, height: p.height, waist: g.waist, neck: g.neck, hip: g.hip });
  const rec = p.age < 18 ? 'shoulder' : g.type === 'keep' ? 'health' : 'dup3', rp = PROGRAMS.find(x => x.id === rec);
  return `<div class="card grid2"><label class="f">Mục tiêu<select id="gt">${Object.entries(PL.GOALS).map(([k, n]) => `<option value="${k}" ${g.type === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="f">Mức vận động<select id="ga">${PL.ACT.map(([v, n]) => `<option value="${v}" ${+g.act === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="f">Cân nặng hiện tại (kg)<input id="gw" inputmode="decimal" value="${num(w, 1)}"></label>
    ${g.type === 'cut' ? `<label class="f">% mỡ mục tiêu<input id="gtbf" inputmode="decimal" value="${g.targetBF || ''}" placeholder="vd. 15"></label>` : `<label class="f">Cân nặng mục tiêu (kg)<input id="gtw" inputmode="decimal" value="${g.target || ''}" placeholder="vd. 75"></label>`}
    <details style="grid-column:1/-1"><summary class="sm">Ước tính % mỡ bằng thước dây${bf ? ` (hiện ${num(bf * 100, 1)}%)` : ''}</summary><div class="grid2" style="margin-top:6px">
     <label class="f">Vòng eo ngang rốn (cm)<input id="gwa" inputmode="decimal" value="${g.waist || ''}"></label><label class="f">Vòng cổ (cm)<input id="gne" inputmode="decimal" value="${g.neck || ''}"></label>
     ${p.sex === 'Nữ' ? `<label class="f">Vòng hông (cm)<input id="ghi" inputmode="decimal" value="${g.hip || ''}"></label>` : ''}<p class="sm mut" style="grid-column:1/-1">${nv != null ? `Công thức Hải quân Mỹ: khoảng <b>${num(nv, 1)}%</b> mỡ (sai số vài %). ` : ''}Chiều cao lấy từ Cài đặt (${p.height} cm). Nguồn: ${srcLinks(['navy'])}</p></div></details></div>
   ${!r ? '<p class="note">Nhập tuổi, chiều cao, cân nặng trong Cài đặt để tính.</p>' : r.teen ? `<div class="card"><h3>Người tập dưới 18 tuổi</h3><p class="sm">Cơ thể đang lớn nên app <b>không</b> tính thâm hụt hay dư calo. Ăn đủ bữa, đủ đạm (thịt, cá, trứng, sữa, đậu), rau quả; hỏi bác sĩ hoặc chuyên gia dinh dưỡng nếu muốn tăng/giảm cân. WHO khuyên trẻ 5–17 tuổi vận động trung bình đến mạnh trung bình 60 phút/ngày, có bài tăng sức mạnh cơ và xương 3 ngày/tuần.</p><p class="sm"><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/" target="_blank" rel="noopener noreferrer">WHO 2020 — Hướng dẫn vận động</a></p></div>`
   : `<div class="card"><h3>Mỗi ngày nên ăn</h3><div class="kpis"><div><b>${num(r.kcal)}</b><span>kcal</span></div><div><b>${num(r.protein)} g</b><span>đạm (protein)</span></div><div><b>${num(r.carb)} g</b><span>tinh bột (carb)</span></div><div><b>${num(r.fat)} g</b><span>chất béo</span></div></div>
     <p class="sm mut">Năng lượng nghỉ (BMR) ${num(r.bmr)} kcal · Tiêu hao cả ngày (TDEE) ${num(r.tdee)} kcal.${r.rate[0] ? ` Tốc độ nên: ${r.rate[0] > 0 ? '+' : ''}${num(r.rate[0], 2)} đến ${r.rate[1] > 0 ? '+' : ''}${num(r.rate[1], 2)} kg/tuần.` : ''}${r.targetW ? ` Cân nặng ứng với % mỡ mục tiêu: khoảng ${num(r.targetW, 1)} kg.` : ''}${r.weeks ? ` Ước tính cần khoảng <b>${r.weeks} tuần</b>.` : ''}</p>
     <ul class="sm">${r.notes.map(n => `<li>${h(n)}</li>`).join('')}<li>Chia đạm 3–5 bữa, mỗi bữa khoảng ${num(0.4 * w)}–${num(0.55 * w)} g; có 1 bữa đạm trong 1–2 giờ quanh buổi tập.</li><li>Cân vào buổi sáng, sau khi đi vệ sinh; xem xu hướng trung bình tuần thay vì từng ngày.</li></ul>
     <p class="sm">Nguồn: ${srcLinks(['mifflin', g.type === 'cut' ? 'helms' : 'iraki', 'morton'])}</p><button class="btn" data-sub="food">Mở sổ ăn uống</button></div>`}
   <div class="card"><h3>Giáo án phù hợp</h3><p class="sm"><b>${h(rp.name)}</b> · ${h(rp.freq)}</p>${g.type === 'cut' && p.age >= 18 ? '<p class="sm">Giảm mỡ: giữ nguyên giáo án tạ để giữ cơ, thêm 2–3 lần đi bộ nhanh/chạy nhẹ 30 phút mỗi tuần.</p>' : ''}
    <button class="btn ${D.prog.id === rec ? '' : 'pri'}" data-pick="${rec}">${D.prog.id === rec ? 'Đang theo giáo án này' : 'Theo giáo án này'}</button> <button class="btn" data-sub="prog">Xem chi tiết lộ trình</button></div>`;
}
const foodDay = (k = dkey(Date.now())) => D.food.filter(f => f.d === k);
const sumFood = arr => arr.reduce((a, f) => ({ kcal: a.kcal + f.kcal * f.q, p: a.p + f.p * f.q, c: a.c + (f.c || 0) * f.q, f: a.f + (f.f || 0) * f.q }), { kcal: 0, p: 0, c: 0, f: 0 });
const MEALS = [['sang', 'Bữa sáng'], ['trua', 'Bữa trưa'], ['toi', 'Bữa tối'], ['phu', 'Bữa phụ']];
const mealNow = () => { const x = new Date().getHours(); return x < 10 ? 'sang' : x < 14 ? 'trua' : x >= 17 && x < 21 ? 'toi' : 'phu'; };
const fdSel = () => sub.fd || dkey(Date.now());
const fdShift = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dkey(d); };
const fdLabel = k => k === dkey(Date.now()) ? 'Hôm nay' : k === fdShift(dkey(Date.now()), -1) ? 'Hôm qua' : new Date(k + 'T12:00:00').toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
const fdTime = k => k === dkey(Date.now()) ? Date.now() : new Date(k + 'T12:00:00').getTime();
// ---------- Thêm món: tìm trong danh sách hoặc tự gõ, AI tính calo ----------
const unacc = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
let fmeal = null;
const mealSeg = () => `<div class="seg" role="group" aria-label="Bữa">${MEALS.map(([m, n]) => `<button type="button" data-meal="${m}" aria-pressed="${m === (fmeal || mealNow())}">${n.replace('Bữa ', '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>`;
async function aiCalc(name, serving) {
  const prompt = `Bạn là chuyên gia dinh dưỡng Việt Nam. Ước tính năng lượng và đa lượng cho món: "${name}", khẩu phần: "${serving || 'một suất thông thường ở Việt Nam'}".
Dựa trên Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng Quốc gia) hoặc USDA FoodData Central, cách nấu phổ biến ở Việt Nam. Nếu khẩu phần mơ hồ, giả định suất thông dụng và nói rõ giả định.
Trả về DUY NHẤT JSON: {"kcal":số,"dam":số gam,"tinh_bot":số gam,"beo":số gam,"khau_phan":"khẩu phần đã giả định, ngắn","ghi_chu":"1 câu tiếng Việt: giả định chính và mức sai số"}`;
  const ck = unacc(name + '|' + (serving || '')); D.calCache = D.calCache || {}; if (D.calCache[ck]) return D.calCache[ck];
  const raw = await gemini(prompt, { json: true, fast: true, max: 300 }), j = JSON.parse(raw.replace(/^```(json)?|```$/g, ''));
  const n = v => Math.max(0, Math.round((+v || 0) * 10) / 10);
  if (!(+j.kcal > 0)) throw new Error('AI không ước tính được món này');
  const r = { kcal: Math.round(+j.kcal), p: n(j.dam), c: n(j.tinh_bot), f: n(j.beo), sv: String(j.khau_phan || '').slice(0, 60), note: String(j.ghi_chu || '').slice(0, 200) };
  const keys = Object.keys(D.calCache); if (keys.length > 300) delete D.calCache[keys[0]]; D.calCache[ck] = r; return r;
}
// ---------- Nhập thực đơn: 1 ô, mỗi dòng "tên món + lượng", AI tính cả thực đơn ----------
let menuTxt = '', menuRes = null;
const menuLines = t => String(t || '').split(/[\n,;]+/).map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 25);
const splitLine = l => { const m = l.match(/^(.*?[^\d\s.,])\s+(\d.*)$/); return m ? { ten: m[1].trim(), luong: m[2].trim() } : { ten: l, luong: '' }; };
function addCardHTML() {
  const recent = [...new Map(D.food.slice(-60).reverse().map(f => [f.n, f])).values()].slice(0, 6);
  const R = menuRes, tot = R ? sumFood(R.items.map(x => ({ kcal: x.kcal, p: x.p, c: x.c, f: x.f, q: 1 }))) : null;
  return `<div class="card" id="addCard"><h3 style="font-size:19px">Nhập thực đơn</h3>
   <p class="f sm" style="margin:6px 0;font-weight:700">Bữa</p>${mealSeg()}
   <textarea id="mTxt" rows="5" style="margin-top:10px" aria-label="Thực đơn, mỗi dòng một món" placeholder="cơm 2 bát&#10;thịt lợn 100g&#10;rau muống xào 1 đĩa&#10;nước 500ml">${h(menuTxt)}</textarea>
   <div class="hint"><b>Cách ghi:</b> mỗi dòng một món, <b>tên món</b> rồi <b>lượng</b>, cách nhau bằng dấu cách.<br>
    • Cơm, bún, phở, cháo: theo <b>bát / tô</b> — <i>cơm 2 bát</i>, <i>phở 1 tô</i><br>• Nước, sữa, bia: theo <b>ml / lít</b> — <i>nước 500ml</i>, <i>sữa 1 lít</i><br>
    • Thịt, cá, tôm: theo <b>gam</b> — <i>thịt lợn 100g</i>, <i>cá 150g</i><br>• Trứng, bánh, quả: theo <b>quả / cái</b> — <i>trứng 2 quả</i>, <i>chuối 1 quả</i></div>
   ${recent.length ? `<div class="chips" style="margin-top:8px" aria-label="Món hay ăn">${recent.map((f, i) => `<button type="button" class="chip" data-mre="${i}">+ ${h(f.n.replace(/\s*\((.*)\)$/, ' $1'))}</button>`).join('')}</div>` : ''}
   <button type="button" class="btn ai big" id="mGo" style="margin-top:10px">✨ Tính thực đơn bằng AI</button><p class="sm mut" id="mMsg"></p>
   ${R ? `<div class="sel"><h3>Thực đơn tổng (${R.items.length} món)</h3><div class="scroll"><table><thead><tr><th>Món</th><th class="n">kcal</th><th class="n">Đạm</th><th class="n">T.bột</th><th class="n">Béo</th><th></th></tr></thead><tbody>
     ${R.items.map((x, i) => `<tr><td><b>${h(x.ten)}</b><br><span class="sm mut">${h(x.luong)}</span></td><td class="n">${num(x.kcal)}</td><td class="n">${num(x.p, 1)}</td><td class="n">${num(x.c)}</td><td class="n">${num(x.f)}</td><td><button type="button" class="ib" data-mrm="${i}" aria-label="Bỏ món" style="width:40px;height:40px">✕</button></td></tr>`).join('')}
     <tr class="tot"><td><b>Tổng</b></td><td class="n"><b>${num(tot.kcal)}</b></td><td class="n"><b>${num(tot.p, 1)}</b></td><td class="n"><b>${num(tot.c)}</b></td><td class="n"><b>${num(tot.f)}</b></td><td></td></tr></tbody></table></div>
     <p class="sm mut">Đơn vị: kcal và gam. Số do AI ước tính, sai số khoảng 10–30%.</p>${R.note ? `<p class="sm"><b>AI nhận xét:</b> ${h(R.note)}</p>` : ''}
     <button type="button" class="btn pri big" id="mSave">Lưu vào sổ — ${h((MEALS.find(m => m[0] === (fmeal || mealNow())) || [])[1] || '')}</button></div>` : ''}</div>`;
}
async function aiMenu(lines) {
  D.calCache = D.calCache || {}; const key = l => 'm|' + unacc(l);
  const need = lines.filter(l => !D.calCache[key(l)]);
  if (need.length) {
    const prompt = `Bạn là chuyên gia dinh dưỡng Việt Nam. Ước tính năng lượng và đa lượng cho từng dòng thực đơn dưới đây (tên món + lượng; "bát" = bát cơm Việt ~150 g cơm chín nếu là cơm; món Việt nấu kiểu gia đình). Dựa trên Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng) hoặc USDA. Giữ ĐÚNG thứ tự và số dòng.
Trả về DUY NHẤT JSON: {"mon":[{"ten":"tên món chuẩn, viết hoa chữ đầu","luong":"lượng đã hiểu, ví dụ 2 bát (300 g)","kcal":số,"dam":g,"tinh_bot":g,"beo":g}]}
Các dòng:\n${need.map((l, i) => `${i + 1}. ${l}`).join('\n')}`;
    const raw = await gemini(prompt, { json: true, fast: true, max: 200 + need.length * 90 }); const j = JSON.parse(raw.replace(/^```(json)?|```$/g, ''));
    const arr = Array.isArray(j) ? j : j.mon; if (!Array.isArray(arr) || !arr.length) throw new Error('AI trả về không đúng dạng, thử lại');
    const n = v => Math.max(0, Math.round((+v || 0) * 10) / 10);
    need.forEach((l, i) => { const x = arr[i]; if (x && +x.kcal >= 0) D.calCache[key(l)] = { ten: String(x.ten || splitLine(l).ten).slice(0, 80), luong: String(x.luong || splitLine(l).luong).slice(0, 60), kcal: Math.round(+x.kcal || 0), p: n(x.dam), c: n(x.tinh_bot), f: n(x.beo) }; });
  }
  return lines.map(l => D.calCache[key(l)] || { ...splitLine(l), kcal: 0, p: 0, c: 0, f: 0, miss: 1 });
}
async function aiMenuNote(items) {
  try { const r = planNow(), tgt = r && !r.teen ? { kcal: Math.round(r.kcal), dam: Math.round(r.protein) } : null, t = sumFood(items.map(x => ({ ...x, q: 1 })));
    return (await gemini(`Chuyên gia dinh dưỡng, tiếng Việt, đúng 1–2 câu ngắn, không chào: nhận xét bữa ${((MEALS.find(m => m[0] === (fmeal || mealNow())) || [])[1] || '').toLowerCase()} gồm ${items.map(x => x.ten + ' ' + x.luong).join(', ')} (tổng ${Math.round(t.kcal)} kcal, ${Math.round(t.p)} g đạm). ${tgt ? `Cả ngày nên ~${tgt.kcal} kcal, ${tgt.dam} g đạm; mục tiêu: ${PL.GOALS[D.goal.type]}.` : ''}${D.settings.profile.age < 18 ? ' Người dưới 18 tuổi: không khuyên ăn kiêng.' : ''}`, { fast: true, max: 160 })).slice(0, 400); }
  catch { return ''; }
}
function bindAdd(K, addEntry) {
  const box = $('#addCard'); if (!box) return;
  const redraw = () => { menuTxt = $('#mTxt')?.value ?? menuTxt; box.outerHTML = addCardHTML(); bindAdd(K, addEntry); };
  const ta = $('#mTxt'); ta.oninput = () => { menuTxt = ta.value; };
  const msg = t => { const m = $('#mMsg'); if (m) m.textContent = t; };
  box.querySelectorAll('[data-meal]').forEach(b => b.onclick = () => { fmeal = b.dataset.meal; redraw(); });
  const recent = [...new Map(D.food.slice(-60).reverse().map(f => [f.n, f])).values()].slice(0, 6);
  box.querySelectorAll('[data-mre]').forEach(b => b.onclick = () => { const f = recent[+b.dataset.mre]; menuTxt = (ta.value.trim() ? ta.value.trim() + '\n' : '') + f.n.replace(/\s*\((.*)\)$/, ' $1'); ta.value = menuTxt; ta.focus(); });
  box.querySelectorAll('[data-mrm]').forEach(b => b.onclick = () => { menuRes.items.splice(+b.dataset.mrm, 1); if (!menuRes.items.length) menuRes = null; redraw(); });
  const go = $('#mGo'); go.onclick = () => { const lines = menuLines(ta.value); if (!lines.length) { msg('Gõ ít nhất một món, ví dụ: cơm 2 bát'); ta.focus(); return; }
    withAIConsent(async () => { go.disabled = true; go.textContent = '⏳ Đang tính…'; msg('');
      try { const items = await aiMenu(lines); menuRes = { items, note: '' }; save(); redraw();
        const miss = items.filter(x => x.miss).length; if (miss) $('#mMsg').textContent = `${miss} món AI chưa tính được, bấm tính lại.`;
        $('#addCard .sel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const note = await aiMenuNote(items); if (note && menuRes) { menuRes.note = note; redraw(); } }
      catch (e) { go.disabled = false; go.textContent = '✨ Thử tính lại'; msg('Không tính được: ' + e.message); } }); };
  const sv = $('#mSave'); if (sv) sv.onclick = () => { const m = fmeal || mealNow(), xs = menuRes.items.filter(x => !x.miss);
    xs.forEach(x => addEntry({ n: x.luong ? `${x.ten} (${x.luong})` : x.ten, kcal: x.kcal, p: x.p, c: x.c, f: x.f, ai: 1 }, 1, m, true));
    menuRes = null; menuTxt = ''; save(); render(); toast(`Đã lưu ${xs.length} món`); };
}
function vFood() {
  const K = fdSel(), today = K === dkey(Date.now()), r = planNow(), items = foodDay(K), t = sumFood(items), tgt = r && !r.teen ? r : null;
  const bar = (n, v, m, u) => `<div class="sm">${n}: <b>${num(v)}</b>${m ? ` / ${num(m)}` : ''} ${u}</div>${m ? `<div class="meter"><i style="width:${Math.min(100, Math.round(v / m * 100))}%"></i></div>` : ''}`;
  const days7 = [...Array(7)].map((_, i) => sumFood(foodDay(fdShift(K, -i)))).filter(x => x.kcal);
  const avg = days7.length ? sumFood(days7.map(x => ({ kcal: x.kcal / days7.length, p: x.p / days7.length, c: x.c / days7.length, f: x.f / days7.length, q: 1 }))) : null;
  const recent = [...new Map(D.food.slice(-40).reverse().map(f => [f.n, f])).values()].slice(0, 6);
  const hist = [...Array(14)].map((_, i) => fdShift(dkey(Date.now()), -i)).map(k => ({ k, n: foodDay(k).length, ...sumFood(foodDay(k)) })).filter(x => x.n);
  const ais = (D.foodAI || []).filter(a => a.d === K).slice(-3).reverse();
  return `<div class="row" style="margin:6px 0"><button class="btn" data-fdn="-1" aria-label="Ngày trước">‹</button><b class="grow" style="text-align:center">${h(fdLabel(K))} · ${h(new Date(K + 'T12:00:00').toLocaleDateString('vi-VN'))}</b><button class="btn" data-fdn="1" aria-label="Ngày sau" ${today ? 'disabled' : ''}>›</button></div>
   ${today ? '' : '<button class="btn wide" data-fdn="0">Về hôm nay</button>'}
   ${addCardHTML()}
   <h2>Tổng ${h(fdLabel(K).toLowerCase())}</h2>
   <div class="ktiles">${kpiTile('Năng lượng', t.kcal, tgt?.kcal, 'kcal', 0, true)}${kpiTile('Đạm', t.p, tgt?.protein, 'g')}${kpiTile('Tinh bột', t.c, tgt?.carb, 'g', 0, true)}${kpiTile('Chất béo', t.f, tgt?.fat, 'g', 0, true)}</div>
   ${items.length ? `<div class="card scroll"><table><thead><tr><th>Bữa</th><th class="n">kcal</th><th class="n">Đạm</th><th class="n">T.bột</th><th class="n">Béo</th></tr></thead><tbody>${MEALS.map(([m, mn]) => { const st = sumFood(items.filter(f => (f.m || 'phu') === m)); return st.kcal ? `<tr><td>${mn.replace('Bữa ', '').replace(/^./, c => c.toUpperCase())}</td><td class="n">${num(st.kcal)}</td><td class="n">${num(st.p)}</td><td class="n">${num(st.c)}</td><td class="n">${num(st.f)}</td></tr>` : ''; }).join('')}<tr class="tot"><td><b>Cả ngày</b></td><td class="n"><b>${num(t.kcal)}</b></td><td class="n"><b>${num(t.p)}</b></td><td class="n"><b>${num(t.c)}</b></td><td class="n"><b>${num(t.f)}</b></td></tr></tbody></table>
    <p class="sm mut">Đơn vị: kcal và gam.${tgt ? (t.p < tgt.protein * 0.8 ? ` Còn thiếu ~${num(tgt.protein - t.p)} g đạm (≈ ${num((tgt.protein - t.p) / 31 * 100)} g ức gà).` : ' Đạm đã đủ.') : ' Đặt mục tiêu ở mục "Mục tiêu" để so sánh.'}${avg ? ` TB ${days7.length} ngày: ${num(avg.kcal)} kcal, ${num(avg.p)} g đạm.` : ''}</p></div>` : ''}
   <h2>Khẩu phần ${h(fdLabel(K).toLowerCase())}</h2><div class="card list">${items.length ? MEALS.map(([m, mn]) => { const xs = items.filter(f => (f.m || 'phu') === m); if (!xs.length) return ''; const st = sumFood(xs);
      return `<div class="sm mut" style="padding-top:8px"><b>${mn}</b> · ${num(st.kcal)} kcal · ${num(st.p)} g đạm</div>` + xs.map(f => `<div class="it"><div class="grow"><b>${h(f.n)}</b> ×${num(f.q, 1)}<br><span class="sm mut">${num(f.kcal * f.q)} kcal · ${f.p == null ? '? g đạm' : num(f.p * f.q, 1) + ' g đạm'}${f.ai ? ' · có số AI' : ''}</span></div><button class="ib" style="color:var(--dan)" data-fdel="${h(f.id)}" aria-label="Xoá">✕</button></div>`).join(''); }).join('') : '<p class="mut">Chưa ghi món nào.</p>'}</div>
   ${items.some(f => f.p == null) ? `<button class="btn ai wide" id="fMiss">✨ AI ước tính đạm cho ${items.filter(f => f.p == null).length} món chưa có số</button><p class="sm mut" id="fMissMsg"></p>` : ''}
   <div class="card"><h3>Thực đơn mẫu đã lưu</h3><p class="sm mut">Lưu khẩu phần của một ngày thành mẫu, hôm sau bấm một lần là ghi lại cả ngày.</p>
    ${(D.meals || []).map((m, i) => `<div class="row" style="margin:6px 0"><span class="grow sm"><b>${h(m.n)}</b> · ${m.items.length} món · ${num(sumFood(m.items).kcal)} kcal</span><button class="btn" data-mapply="${i}">Ghi vào ngày này</button><button class="ib" data-mdel="${i}" aria-label="Xoá mẫu">✕</button></div>`).join('') || '<p class="sm mut">Chưa có mẫu nào.</p>'}
    ${items.length ? `<form id="msave" class="row" style="margin-top:8px"><input id="mname" class="grow" placeholder="Tên mẫu, ví dụ: Ngày tập" aria-label="Tên thực đơn mẫu" required><button class="btn">Lưu ngày này làm mẫu</button></form>` : ''}</div>
   <div class="card"><h3>AI dinh dưỡng (Gemini)</h3><p class="sm mut">Dùng khoá API Gemini của bạn. Chỉ gửi món ăn, số liệu calo/đạm, tuổi, giới tính, cân nặng và mục tiêu; không gửi tên hay ảnh.</p>
    <div class="row"><button class="btn pri grow" id="faiA">Phân tích khẩu phần</button><button class="btn grow" id="faiS">Đề xuất thực đơn</button></div>
    <div id="faiOut" style="margin-top:8px">${ais.map(aiFoodHTML).join('')}</div></div>
   ${hist.length ? `<h2>Lịch sử 14 ngày</h2><div class="card scroll"><table><thead><tr><th>Ngày</th><th class="n">Món</th><th class="n">kcal</th><th class="n">Đạm</th></tr></thead><tbody>${hist.map(x => `<tr data-fdk="${x.k}" style="cursor:pointer"><td>${h(fdLabel(x.k))}</td><td class="n">${x.n}</td><td class="n">${num(x.kcal)}</td><td class="n">${num(x.p)} g</td></tr>`).join('')}</tbody></table></div>` : ''}`;
}
function aiFoodHTML(a) {
  const i = (D.foodAI || []).indexOf(a);
  const items = (a.items || []).map((f, j) => `<div class="it"><div class="grow"><b>${h(f.ten)}</b> <span class="sm mut">${h(f.khau_phan || '')}</span><br><span class="sm mut">${h((MEALS.find(m => m[0] === f.bua) || [, 'Bữa phụ'])[1])} · ${num(f.kcal)} kcal · ${num(f.dam, 1)} g đạm</span></div><button class="btn" data-faiadd="${i}.${j}">+ Ghi</button></div>`).join('');
  return `<div class="card" style="margin:8px 0"><p class="sm mut">${a.kind === 'sug' ? 'Đề xuất thực đơn' : 'Phân tích khẩu phần'} · ${h(fmtT(a.t))}${a.model ? ' · ' + h(a.model) : ''}</p><div class="sm ai-out">${mdLite(a.text || '')}</div>
   ${items ? `<div class="list">${items}</div><button class="btn wide" data-faiall="${i}">Ghi tất cả món đề xuất vào sổ</button>` : ''}</div>`;
}
function foodAIData(K) {
  const p = D.settings.profile, r = planNow(), items = foodDay(K);
  const days = [...Array(7)].map((_, i) => fdShift(K, -i)).map(k => ({ ngay: k, ...Object.fromEntries(Object.entries(sumFood(foodDay(k))).map(([a, b]) => [a, Math.round(b)])) })).filter(x => x.kcal);
  return { tuoi: p.age, gioi_tinh: p.sex, chieu_cao_cm: p.height, can_nang_kg: curWeight(), muc_tieu: PL.GOALS[D.goal.type],
    khuyen_nghi_ngay: r && !r.teen ? { kcal: Math.round(r.kcal), dam_g: Math.round(r.protein), tinh_bot_g: Math.round(r.carb), beo_g: Math.round(r.fat) } : null,
    ngay: K, la_hom_nay: K === dkey(Date.now()), gio_hien_tai: new Date().getHours(),
    tap_luyen_ngay_nay: { buoi_gym: inRange(D.gym, fdTime(K) - 432e5, fdTime(K) + 432e5).length, rep: D.sessions.filter(s => dkey(s.t) === K && s.type !== 'hang').reduce((x, s) => x + s.reps, 0), km_chay: D.runs.filter(x => dkey(x.t) === K).reduce((a, x) => a + x.km, 0) },
    mon_da_an: items.map(f => ({ mon: f.n, bua: (MEALS.find(m => m[0] === (f.m || 'phu')) || [])[1], so_khau_phan: f.q, kcal: Math.round(f.kcal * f.q), dam: +(f.p * f.q).toFixed(1), tinh_bot: +((f.c || 0) * f.q).toFixed(1), beo: +((f.f || 0) * f.q).toFixed(1) })),
    tong_7_ngay: days };
}
async function foodAI(kind) {
  const K = fdSel(), out = $('#faiOut'), teen = D.settings.profile.age < 18;
  out.insertAdjacentHTML('afterbegin', `<p class="sm mut" id="faiWait">⏳ AI đang ${kind === 'sug' ? 'lên thực đơn… (thường 5–15 giây)' : 'phân tích… chữ sẽ hiện dần'}</p>`);
  const safe = `Không chẩn đoán bệnh; nếu có bệnh lý (tiểu đường, gout, thận…) khuyên hỏi bác sĩ.${teen ? ' Người dùng dưới 18 tuổi: KHÔNG khuyên ăn kiêng, nhịn ăn hay thâm hụt calo; ưu tiên ăn đủ, đa dạng, có người lớn hỗ trợ.' : ''}`;
  const data = JSON.stringify(foodAIData(K));
  const prompt = kind === 'ana'
    ? `Bạn là chuyên gia dinh dưỡng thể thao, nói tiếng Việt thân thiện, ngắn gọn. Phân tích khẩu phần ăn của ngày ${K} (JSON bên dưới) so với khuyến nghị và mục tiêu. Hãy: 1) Đánh giá tổng calo, đạm, tinh bột, chất béo (con số và % so với khuyến nghị). 2) Chia bữa và thời điểm ăn quanh buổi tập. 3) Chất lượng: rau, chất xơ, đồ chiên, đường, muối nếu nhận ra từ tên món. 4) Xu hướng 7 ngày. 5) 3 việc cụ thể nên đổi, dùng món Việt dễ mua. ${safe} Nếu thiếu dữ liệu thì nói rõ. Gạch đầu dòng, tối đa 220 từ.\nDữ liệu: ${data}`
    : `Bạn là chuyên gia dinh dưỡng thể thao người Việt. Dựa vào JSON bên dưới, đề xuất thực đơn món Việt dễ nấu, dễ mua ${'${phan}'} để tổng ngày gần khuyến nghị calo và đạm (nếu có khuyến nghị). ${safe}
Trả về DUY NHẤT JSON dạng {"loi_khuyen":"2–4 câu tiếng Việt giải thích","mon":[{"ten":"tên món","khau_phan":"lượng cụ thể, ví dụ 1 chén 150 g","bua":"sang|trua|toi|phu","kcal":0,"dam":0,"tinh_bot":0,"beo":0}]}. Số liệu dinh dưỡng ước tính theo bảng thành phần thực phẩm chuẩn (USDA hoặc Viện Dinh dưỡng Việt Nam), 3–8 món.\nDữ liệu: ${data}`.replace('${phan}', K === dkey(Date.now()) && foodDay(K).length ? 'cho các bữa còn lại trong ngày (dựa vào giờ hiện tại và món đã ăn)' : 'cho cả ngày');
  try {
    const w0 = $('#faiWait'); const raw = await gemini(prompt, kind === 'sug' ? { json: true, max: 1000 } : { onText: t => { if (w0) { w0.style.whiteSpace = 'pre-wrap'; w0.innerHTML = mdLite(t); } } }); let rec = { id: uid(), t: Date.now(), d: K, kind, model: D.settings.gemModel };
    if (kind === 'sug') { try { const j = JSON.parse(raw.replace(/^```(json)?|```$/g, '')); rec.text = String(j.loi_khuyen || '');
        rec.items = (Array.isArray(j.mon) ? j.mon : []).slice(0, 10).map(m => ({ ten: String(m.ten || '').slice(0, 80), khau_phan: String(m.khau_phan || '').slice(0, 60), bua: MEALS.some(x => x[0] === m.bua) ? m.bua : 'phu', kcal: +m.kcal || 0, dam: +m.dam || 0, tinh_bot: +m.tinh_bot || 0, beo: +m.beo || 0 })).filter(m => m.ten); }
      catch { rec.text = raw; } }
    else rec.text = raw;
    D.foodAI = [...(D.foodAI || []), rec].slice(-40); save(); render();
  } catch (e) { const w = $('#faiWait'); if (w) { w.style.color = 'var(--red)'; w.textContent = 'Không hỏi được AI: ' + e.message; } }
}
function bFood() {
  const nv = id => { const e = $(id); return e ? +String(e.value).replace(',', '.') || 0 : null; };
  const K = fdSel();
  app.querySelectorAll('[data-fdn]').forEach(b => b.onclick = () => { const n = +b.dataset.fdn; sub.fd = n ? fdShift(K, n) : dkey(Date.now()); if (sub.fd > dkey(Date.now())) sub.fd = dkey(Date.now()); render(); });
  app.querySelectorAll('[data-fdk]').forEach(b => b.onclick = () => { sub.fd = b.dataset.fdk; render(); window.scrollTo(0, 0); });
  const add = (o, q, m, quiet) => { D.food.push({ id: uid(), d: K, t: fdTime(K), q, m: m || mealNow(), ...o }); if (!quiet) { save(); render(); toast('Đã thêm'); } };
  bindAdd(K, add);
  const fm = $('#fMiss'); if (fm) fm.onclick = () => withAIConsent(async () => { const xs = foodDay(K).filter(f => f.p == null); fm.disabled = true; fm.textContent = 'Đang tính…';
    try { const rs = await Promise.all(xs.map(f => aiCalc(f.n, ''))); xs.forEach((f, i) => Object.assign(f, { p: rs[i].p, c: rs[i].c, f: rs[i].f, ai: 1 })); save(); render(); toast('Đã ước tính xong'); }
    catch (e) { save(); fm.disabled = false; fm.textContent = '✨ Thử lại'; $('#fMissMsg').textContent = 'Không tính được: ' + e.message; } });
  app.querySelectorAll('[data-fdel]').forEach(b => b.onclick = () => { D.food = D.food.filter(f => f.id !== b.dataset.fdel); save(); render(); });
  const ms = $('#msave'); if (ms) ms.onsubmit = e => { e.preventDefault(); D.meals = [...(D.meals || []), { n: $('#mname').value.trim().slice(0, 40), items: foodDay(K).map(({ n, kcal, p, c, f, q, m }) => ({ n, kcal, p, c, f, q, m })) }]; save(); render(); toast('Đã lưu thực đơn mẫu'); };
  app.querySelectorAll('[data-mapply]').forEach(b => b.onclick = () => { const m = D.meals[+b.dataset.mapply]; m.items.forEach(x => add({ n: x.n, kcal: x.kcal, p: x.p, c: x.c, f: x.f }, x.q, x.m, true)); save(); render(); toast(`Đã ghi ${m.items.length} món`); });
  app.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => confirmDlg('Xoá thực đơn mẫu này?', () => { D.meals.splice(+b.dataset.mdel, 1); save(); render(); }));
  const aiItem = f => [{ n: f.ten + (f.khau_phan ? ' (' + f.khau_phan + ')' : ''), kcal: f.kcal, p: f.dam, c: f.tinh_bot, f: f.beo, ai: 1 }, 1, f.bua];
  app.querySelectorAll('[data-faiadd]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.faiadd.split('.').map(Number); add(...aiItem(D.foodAI[i].items[j])); });
  app.querySelectorAll('[data-faiall]').forEach(b => b.onclick = () => { const a = D.foodAI[+b.dataset.faiall]; a.items.forEach(f => add(...aiItem(f), true)); save(); render(); toast(`Đã ghi ${a.items.length} món`); });
  const A = $('#faiA'); if (A) A.onclick = () => { if (!foodDay(K).length) return toast('Ngày này chưa ghi món nào để phân tích'); withAIConsent(() => foodAI('ana')); };
  const S2 = $('#faiS'); if (S2) S2.onclick = () => withAIConsent(() => foodAI('sug'));
}
function bGoalFood() {
  app.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const v = b.dataset.sub; if (v === 'food' || v === 'goal') { sub.food = v; render(); } else { sub.gym = v; go('gym'); } });
  const g = D.goal, nv = id => { const e = $(id); return e ? +String(e.value).replace(',', '.') || 0 : null; };
  const on = (id, f) => { const e = $(id); if (e) e.onchange = () => { f(); save(); render(); }; };
  on('#gt', () => { g.type = $('#gt').value; }); on('#ga', () => { g.act = +$('#ga').value; });
  on('#gw', () => { const w = nv('#gw'); if (w) { const k = dkey(Date.now()), o = D.body.find(b => dkey(b.t) === k); if (o) o.w = w; else D.body.push({ t: Date.now(), w }); D.settings.profile.weight = w; } });
  on('#gtw', () => { g.target = nv('#gtw'); }); on('#gtbf', () => { g.targetBF = nv('#gtbf'); });
  on('#gwa', () => { g.waist = nv('#gwa'); }); on('#gne', () => { g.neck = nv('#gne'); }); on('#ghi', () => { g.hip = nv('#ghi'); });
  bFood();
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
const vFoodTab = () => `<h1>Dinh dưỡng</h1><div class="chips" id="fdc" role="group" aria-label="Mục dinh dưỡng">${[['food', 'Sổ ăn'], ['goal', 'Mục tiêu và khẩu phần']].map(([k, n]) => `<button class="chip" data-v="${k}" aria-pressed="${k === sub.food}">${n}</button>`).join('')}</div>${sub.food === 'goal' ? vGoal() : vFood()}`;
function bFoodTab() { bindChips('#fdc .chip', v => { sub.food = v; render(); }); bindPick(); bGoalFood(); }
const bindPick = () => app.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { if (D.prog.id !== b.dataset.pick) { D.prog.id = b.dataset.pick; D.prog.day = 0; D.prog.start = Date.now(); save(); toast('Đã chọn giáo án'); } render(); });
function vGym() {
  const S = sub.gym;
  const tabs = `<div class="chips" role="group" aria-label="Mục gym">${[['log', 'Buổi tập'], ['prog', 'Giáo án'], ['lib', 'Thư viện'], ['pr', 'Kỷ lục']].map(([k, n]) => `<button class="chip" data-v="${k}" aria-pressed="${k === S}">${n}</button>`).join('')}</div>`;
  if (S === 'prog') return `<h1>Giáo án</h1>${tabs}${vProg()}`;
  if (S === 'lib') return `<h1>Thư viện bài tập</h1>${tabs}<input id="q" type="search" placeholder="Tìm: squat, ngực, xô…" aria-label="Tìm bài tập" style="margin:10px 0"><div class="card list" id="libl">${libList('')}</div>`;
  if (S === 'pr') { const rows = Object.entries(D.pr).sort((a, b) => b[1].e - a[1].e);
    return `<h1>Kỷ lục cá nhân (PR)</h1>${tabs}<p class="mut sm">1RM ước tính theo công thức Epley: tạ × (1 + rep/30).</p><div class="card scroll"><table><thead><tr><th>Bài</th><th class="n">Tạ × rep</th><th class="n">1RM ước tính</th></tr></thead><tbody>${rows.map(([id, r]) => `<tr><td>${h(exName(id))}<br><span class="sm mut">${h(fmtT(r.t))}</span></td><td class="n">${num(r.w, 1)} × ${r.r}</td><td class="n"><b>${num(r.e, 1)} kg</b></td></tr>`).join('') || '<tr><td colspan="3" class="mut">Chưa có kỷ lục. Hoàn thành một set để ghi.</td></tr>'}</tbody></table></div>`; }
  const c = D.cur;
  if (!c) { const p = PROGRAMS.find(x => x.id === D.prog.id), di = D.prog.day % p.days.length;
    const ph = phaseNow(p);
    return `<h1>Hôm nay: ${h(p.days[di].n)}</h1>${tabs}<p class="mut">Giáo án đang theo: <b>${h(p.name)}</b> · ${h(p.freq)}</p>${ph ? `<div class="card sm"><b>Tuần ${ph.w}/12 — giai đoạn ${h(ph.n)}:</b> ${h(ph.d)}</div>` : ''}
    <button class="btn pri wide" id="startDay" style="margin:10px 0">Bắt đầu buổi ${h(p.days[di].n)}</button><button class="btn wide" id="startEmpty">Buổi tự do</button>
    <h2>Các buổi gần đây</h2><p class="sm mut">Mỗi bài hiện set tốt nhất của buổi đó (1RM ước tính cao nhất), tô màu theo nhóm cơ. 🏆 = set kỷ lục từ trước tới nay.</p>${mgLegend()}${histBlock(histItems(['gym']).slice(0, 8), 'gym')}`; }
  return `<h1>${h(c.name)}</h1>${tabs}<p class="mut sm">Bắt đầu lúc ${h(fmtT(c.t))}. Tích ✓ mỗi set để bật hẹn giờ nghỉ ${D.settings.rest} giây.</p>
   ${(() => { const A = gymBestAll(c); return c.ex.map((e, ei) => { const pb = A[e.id], cb = bestSetOf(e), newPR = cb && (!pb || setScore(cb) > pb.sc); return `<div class="card"><div class="row"><h3 class="grow">${h(exName(e.id))}</h3><button class="ib" data-delex="${ei}" aria-label="Xoá bài">✕</button></div>${e.note ? `<span class="tag">${h(e.note)}</span>` : ''}<p class="sm" style="margin:4px 0">${pb ? `Tốt nhất trước đây: <b class="hl">${h(setTxt(pb.st))}</b>` : '<span class="mut">Chưa có set nào trước đây.</span>'}${cb ? ` · Hôm nay: <b class="hl">${h(setTxt(cb))}</b>${newPR && pb ? ' <span class="tag r">🏆 Kỷ lục mới</span>' : ''}` : ''}</p>
     <div class="set i"><span>#</span><span>kg</span><span>rep</span><span>RPE</span><span>✓</span></div>
     ${e.sets.map((s, si) => `<div class="set ${s.d ? 'done' : ''} ${s === cb ? 'top' : ''}"><span class="i">${si + 1}</span><input inputmode="decimal" data-w="${ei}.${si}" value="${h(s.w)}" aria-label="kg"><input inputmode="numeric" data-r="${ei}.${si}" value="${h(s.r)}" placeholder="${h(s.tgt || '')}" aria-label="rep"><button type="button" class="rb" data-rs="${ei}.${si}" ${s.d ? '' : 'disabled'} aria-label="RPE set ${si + 1}${s.rpe ? ': ' + s.rpe : ''}">${s.rpe || '–'}</button><input type="checkbox" data-d="${ei}.${si}" ${s.d ? 'checked' : ''} aria-label="Xong set"></div>`).join('')}
     <button class="btn" data-addset="${ei}">+ Set</button></div>`; }).join(''); })()}
   <div class="row"><select id="addEx" class="grow" aria-label="Thêm bài"><option value="">+ Thêm bài từ thư viện</option>${EX.map(e => `<option value="${e[0]}">${h(e[1])} (${h(e[2])})</option>`).join('')}</select></div>
   <div class="row" style="margin-top:12px"><button class="btn pri grow" id="finish">Kết thúc buổi</button><button class="btn" id="cancel">Huỷ</button></div>`;
}
function libList(q) { q = q.toLowerCase(); return EX.filter(e => e.join(' ').toLowerCase().includes(q)).map(e => `<div class="it"><div class="grow"><b>${h(e[1])}</b> <span class="mut">(${h(e[2])})</span><br><span class="sm mut">${h(e[3])} · ${h(e[4])}</span></div>${D.cur ? `<button class="btn" data-libadd="${e[0]}">Thêm</button>` : ''}</div>`).join('') || '<p class="mut">Không tìm thấy.</p>'; }
function phaseNow(p) { if (!p.phases) return null; const w = Math.floor((Date.now() - (D.prog.start || Date.now())) / 6048e5) % 12 + 1; const f = p.phases.find(x => w >= x[0] && w <= x[1]); return f ? { w, n: f[2], d: f[3] } : null; }
function vProg() {
  const cats = ['Theo mục tiêu', 'Tại nhà', 'Powerlifting', 'Thể hình', 'Sức khoẻ'], pf = D.settings.profile;
  return `${pf.age >= 30 && pf.sex === 'Nam' ? `<div class="card"><h3>Gợi ý cho bạn (nam ${pf.age} tuổi)</h3><ul class="sm">${NOTES40.map(n => `<li>${h(n)}</li>`).join('')}</ul></div>` : ''}
   ${cats.map(c => `<h2>${c}</h2>${PROGRAMS.filter(p => p.cat === c).map(p => `<details class="card" ${p.id === D.prog.id ? 'open' : ''}><summary>${h(p.name)} ${p.id === D.prog.id ? '<span class="tag r">Đang theo</span>' : ''}</summary>
     <p class="sm mut">${h(p.by)} · ${h(p.freq)}</p><p class="sm">${h(p.prog)}</p>
     ${p.warn ? `<p class="note">${h(p.warn)}</p>` : ''}${p.gear ? `<p class="sm"><b>Dụng cụ:</b> ${h(p.gear)}</p>` : ''}
     ${p.phases ? `<div class="scroll"><table><thead><tr><th>Tuần</th><th>Giai đoạn</th><th>Cách tập</th></tr></thead><tbody>${p.phases.map(([a, b, n, d]) => `<tr><td>${a === b ? a : a + '–' + b}</td><td>${h(n)}</td><td class="sm">${h(d)}</td></tr>`).join('')}</tbody></table></div>` : ''}
     ${p.days.map(d => `<p class="sm"><b>${h(d.n)}:</b> ${d.ex.map(([id, s, r, n]) => `${h(exName(id))} ${s}×${h(r)}${n ? ` <span class="mut">(${h(n)})</span>` : ''}`).join('; ') || 'Chạy bộ hoặc đi bộ nhanh 30–45 phút ở mức vừa.'}</p>`).join('')}
     ${p.tm ? `<div class="grid2">${['squat', 'bench', 'dead', 'ohp'].map(k => `<label class="f">TM ${h(exName(k).split(' (')[0])} (kg)<input inputmode="decimal" data-tm="${k}" value="${D.prog.tm[k]}"></label>`).join('')}<label class="f">Tuần trong chu kỳ<select id="w531">${[1, 2, 3, 4].map(w => `<option ${w === D.prog.week ? 'selected' : ''}>${w}</option>`).join('')}</select></label></div>` : ''}
     <p class="sm">Nguồn: ${p.src.map(([t, u]) => `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(t)}</a>`).join(' · ')}</p>
     <button class="btn ${p.id === D.prog.id ? '' : 'pri'}" data-pick="${p.id}">${p.id === D.prog.id ? 'Đang theo giáo án này' : 'Theo giáo án này'}</button></details>`).join('')}`).join('')}`;
}
function updatePR(id, w, r) { w = +w; r = +r; if (!w || !r) return false; const e = w * (1 + r / 30); const o = D.pr[id]; if (!o || e > o.e + 0.01) { D.pr[id] = { w, r, e, t: Date.now() }; return true; } return false; }
// Chấm RPE ngay dưới set vừa xong: chạm một số là xong, không chấm cũng được
const closeRpe = () => app.querySelectorAll('.rpx').forEach(e => e.remove());
function openRpe(row, s) {
  const was = row.nextElementSibling?.classList.contains('rpx'), btn = row.querySelector('.rb'); closeRpe(); btn.disabled = false; if (was) return;
  const d = document.createElement('div'); d.className = 'rpx'; d.innerHTML = `<p>Set này nặng cỡ nào? <span class="mut">${s.rpe ? RP.SET[s.rpe] : '8 là còn làm thêm được 2 rep, 10 là hết sức'}</span></p>${RP.pad('data-rp', s.rpe)}`; row.after(d);
  d.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { s.rpe = +b.dataset.rp; btn.textContent = s.rpe; btn.setAttribute('aria-label', 'RPE: ' + s.rpe); save(); closeRpe(); toast(`RPE ${s.rpe}: ${RP.SET[s.rpe].toLowerCase()}`); });
}
function bGym() {
  bindHist();
  bindChips('.chips .chip', v => { sub.gym = v; render(); });
  const q = $('#q'); if (q) q.oninput = () => { $('#libl').innerHTML = libList(q.value); bindLib(); };
  const bindLib = () => app.querySelectorAll('[data-libadd]').forEach(b => b.onclick = () => { D.cur.ex.push({ id: b.dataset.libadd, note: '', sets: [{ w: lastSet(b.dataset.libadd)?.w || '', r: '', d: false }] }); save(); toast('Đã thêm vào buổi tập'); });
  bindLib();
  bindPick();
  app.querySelectorAll('[data-tm]').forEach(i => i.onchange = () => { D.prog.tm[i.dataset.tm] = +i.value.replace(',', '.') || 0; save(); });
  const w = $('#w531'); if (w) w.onchange = () => { D.prog.week = +w.value; save(); };
  const sd = $('#startDay'); if (sd) sd.onclick = () => { const p = PROGRAMS.find(x => x.id === D.prog.id), di = D.prog.day % p.days.length; D.cur = { name: `${p.name} — ${p.days[di].n}`, prog: p.id, day: di, t: Date.now(), ex: buildDay(p, di) }; save(); render(); };
  const se = $('#startEmpty'); if (se) se.onclick = () => { D.cur = { name: 'Buổi tự do', t: Date.now(), ex: [] }; save(); render(); };
  const at = (s) => s.split('.').map(Number);
  app.querySelectorAll('[data-w]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.w); D.cur.ex[a].sets[b].w = i.value.replace(',', '.'); save(); });
  app.querySelectorAll('[data-r]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.r); D.cur.ex[a].sets[b].r = i.value; save(); });
  app.querySelectorAll('[data-d]').forEach(i => i.onchange = () => { const [a, b] = at(i.dataset.d), s = D.cur.ex[a].sets[b]; s.d = i.checked; i.closest('.set').classList.toggle('done', i.checked);
    if (i.checked) { s.at = Date.now(); if (updatePR(D.cur.ex[a].id, s.w, s.r)) { toast('Kỷ lục mới! ' + exName(D.cur.ex[a].id)); say('Kỷ lục mới'); } startRest(D.settings.rest); openRpe(i.closest('.set'), s); } else { delete s.rpe; closeRpe(); const b = i.closest('.set').querySelector('.rb'); b.textContent = '–'; b.disabled = true; } save(); });
  app.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => { const [x, y] = at(b.dataset.rs); openRpe(b.closest('.set'), D.cur.ex[x].sets[y]); });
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
  box.innerHTML = `<div class="rest" role="timer"><span class="grow">Nghỉ</span><span class="v" id="rv"></span><button data-r="-15">−15s</button><button data-r="15">+15s</button><button data-r="x">Bỏ</button></div>`;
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
  <div class="card"><p class="sm">Bước chân, giấc ngủ và nhịp tim cả ngày được đọc tự động ở mục Kho sức khoẻ (trong Hôm nay). Buổi chạy đồng hồ đã ghi cũng nằm ở đó. Muốn tính vào thống kê chạy bộ thì nhập tay chỉ số trên đồng hồ, hoặc nhập tệp GPX/TCX nếu bạn xuất được buổi chạy ra tệp.</p>
   <form id="rman" class="grid2"><label class="f">Ngày giờ<input type="datetime-local" id="mt" required></label><label class="f">Quãng đường (km)<input id="mk" inputmode="decimal" required></label>
   <label class="f">Thời gian (phút)<input id="mm" inputmode="decimal" required></label><label class="f">Nhịp tim TB (bpm)<input id="mh" inputmode="numeric"></label>
   <label class="f">Calo (kcal)<input id="mc" inputmode="numeric"></label><label class="f">Nguồn<select id="ms"><option value="huawei">Đồng hồ Huawei</option><option value="manual">Nhập tay khác</option></select></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu buổi chạy</button></form>
   <label class="btn wide" style="display:grid;place-items:center;margin-top:8px">Nhập tệp GPX / TCX<input type="file" id="rf" accept=".gpx,.tcx,application/gpx+xml,application/xml,text/xml" hidden></label></div>
  <h2>Lịch sử</h2>${histBlock(histItems(['runs']).slice(0, 12), 'run')}`;
}
// Hỏi RPE cả buổi sau khi lưu buổi chạy
const askRpe = (x, t) => RP.ask(t, x.rpe, v => { x.rpe = v; save(); render(); });
function bRun() {
  bindHist();
  const mt = $('#mt'); const d = new Date(); mt.value = `${dkey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $('#rman').onsubmit = e => { e.preventDefault(); const km = +$('#mk').value.replace(',', '.'), mn = +$('#mm').value.replace(',', '.'); if (!(km > 0 && mn > 0)) return toast('Nhập quãng đường và thời gian');
    const x = { id: uid(), t: new Date($('#mt').value).getTime() || Date.now(), km, sec: mn * 60, hr: +$('#mh').value || null, kcal: +$('#mc').value || null, src: $('#ms').value }; D.runs.push(x); save(); toast('Đã lưu'); render(); askRpe(x, 'Buổi chạy đã lưu'); };
  $('#rf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const r = parseTrack(await f.text()); const x = { id: uid(), ...r }; D.runs.push(x); save(); toast(`Đã nhập ${num(r.km, 2)} km`); render(); askRpe(x, 'Buổi chạy đã nhập'); } catch (err) { toast('Không đọc được tệp: ' + err.message); } };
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
  let x = null; if (run.dist > 50) { x = { id: uid(), t: run.t0, km: run.dist / 1000, sec: s, src: 'gps' }; D.runs.push(x); save(); say(`Xong. ${num(run.dist / 1000, 2)} ki lô mét`); toast('Đã lưu buổi chạy'); } else toast('Quãng đường quá ngắn, không lưu');
  run.dist = 0; run.acc = 0; render(); if (x) askRpe(x, 'Buổi chạy đã lưu');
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
  return `<h1>Chỉ số cơ thể</h1><h2>Cân nặng ${num(w, 1)} kg, BMI ${num(bmi, 1)}</h2>
  <p class="mut">${cls} theo ngưỡng BMI cho người châu Á của WHO (thừa cân từ 23). Mục tiêu: ${num(D.goals.weight, 1)} kg${last ? ` · còn ${num(Math.abs(w - D.goals.weight), 1)} kg` : ''}.</p>
  <div class="ik">${K.watchCard()}</div>
  <div class="card">${pts.length > 1 ? lineSVG(pts) : '<p class="mut">Ghi ít nhất 2 lần để thấy đường xu hướng.</p>'}</div>
  <form id="bf" class="card grid2"><label class="f">Cân nặng (kg)<input id="bw" inputmode="decimal" required value="${h(last?.w || '')}"></label><label class="f">Mỡ cơ thể (%)<input id="bp" inputmode="decimal" value="${h(last?.f || '')}"></label>
   <label class="f">Vòng eo (cm)<input id="be" inputmode="decimal" value="${h(last?.waist || '')}"></label><label class="f">Cơ (kg)<input id="bm" inputmode="decimal" value="${h(last?.m || '')}"></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu chỉ số hôm nay</button></form>
  <h2>Mục tiêu và nhắc nhở</h2>
  <form id="gf" class="card grid2"><label class="f">Rep mỗi ngày<input id="g1" inputmode="numeric" value="${D.goals.reps}"></label><label class="f">Buổi gym mỗi tuần<input id="g2" inputmode="numeric" value="${D.goals.gymWeek}"></label>
   <label class="f">Km mỗi tuần<input id="g3" inputmode="decimal" value="${D.goals.kmWeek}"></label><label class="f">Cân nặng mục tiêu (kg)<input id="g4" inputmode="decimal" value="${D.goals.weight}"></label>
   <label class="f">Chiều cao (cm)<input id="g6" inputmode="numeric" value="${pr.height}"></label>
   <button class="btn pri" style="grid-column:1/-1">Lưu mục tiêu</button></form>
  <p class="sm mut">Giờ nhắc tập: vào <a href="#set">Cài đặt → Nhắc nhở</a>.</p>
  <h2>Lịch sử</h2><div class="card scroll"><table><thead><tr><th>Ngày</th><th class="n">kg</th><th class="n">Mỡ %</th><th class="n">Eo</th><th></th></tr></thead><tbody>${D.body.slice(-12).reverse().map(b => `<tr><td>${h(new Date(b.t).toLocaleDateString('vi-VN'))}</td><td class="n">${num(b.w, 1)}</td><td class="n">${b.f ? num(b.f, 1) : '—'}</td><td class="n">${b.waist ? num(b.waist) : '—'}</td><td class="n"><button class="ib del" data-bdel="${b.t}" aria-label="Xoá lần cân này">${ICON.bin}</button></td></tr>`).join('') || '<tr><td colspan="5" class="mut">Chưa có.</td></tr>'}</tbody></table></div>${D.trash.some(e => e.k === 'body') ? binBtn() : ''}`;
}
function lineSVG(pts) {
  const W = 340, H = 150, ws = pts.map(p => p.w), mn = Math.min(...ws, D.goals.weight) - 1, mx = Math.max(...ws, D.goals.weight) + 1;
  const X = i => 10 + i / (pts.length - 1) * (W - 20), Y = v => 10 + (mx - v) / (mx - mn) * (H - 30);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Biểu đồ cân nặng"><line x1="10" x2="${W - 10}" y1="${Y(D.goals.weight)}" y2="${Y(D.goals.weight)}" stroke="var(--ok)" stroke-dasharray="5 5"/><text x="${W - 12}" y="${Y(D.goals.weight) - 5}" text-anchor="end" font-size="11" fill="var(--ok)">mục tiêu</text>
   <polyline fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" points="${pts.map((p, i) => X(i) + ',' + Y(p.w)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.w)}" r="3.5" fill="var(--ink)"/>`).join('')}
   <text x="10" y="${H - 4}" font-size="11" fill="currentColor" opacity=".6">${h(new Date(pts[0].t).toLocaleDateString('vi-VN'))}</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${h(new Date(pts[pts.length - 1].t).toLocaleDateString('vi-VN'))}</text></svg>`;
}
function bBody() {
  app.querySelectorAll('[data-bdel]').forEach(b => b.onclick = () => { const x = D.body.find(y => String(y.t) === b.dataset.bdel); if (!x) return;
    const e = { id: uid(), dt: Date.now(), k: 'body', x }; D.body = D.body.filter(y => y !== x); D.trash.push(e); save(); render(); undoToast('Đã xoá lần cân này', () => restoreTrash([e.id])); });
  bindHist();
  const n = id => +($(id).value || '').replace(',', '.') || null;
  $('#bf').onsubmit = e => { e.preventDefault(); const w = n('#bw'); if (!w) return; const k = dkey(Date.now()); D.body = D.body.filter(b => dkey(b.t) !== k); D.body.push({ t: Date.now(), w, f: n('#bp'), waist: n('#be'), m: n('#bm') }); D.settings.profile.weight = w; save(); toast('Đã lưu'); render(); };
  $('#gf').onsubmit = e => { e.preventDefault(); D.goals = { reps: n('#g1') || 100, gymWeek: n('#g2') || 3, kmWeek: n('#g3') || 10, weight: n('#g4') || 68, remind: D.goals.remind || '18:30' }; D.settings.profile.height = n('#g6') || 170;
    if ('Notification' in window && Notification.permission === 'default' && !inFrame) Notification.requestPermission().catch(() => {}); save(); toast('Đã lưu mục tiêu'); render(); };
}
// (nhắc nhở: xem mục 'Nhắc nhở thông minh' bên dưới)

// ---------- Ghi chú ----------
const NTAGS = ['Tập luyện', 'Ăn uống', 'Sức khoẻ', 'Cảm nhận', 'Khác'];
let noteEd = null, noteQ = '', noteTag = '';
function vNote() {
  const ns = (D.notes || []).filter(n => (!noteTag || n.tag === noteTag) && (!noteQ || (n.title + ' ' + n.text).toLowerCase().includes(noteQ.toLowerCase())))
    .sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.u - a.u);
  const e = noteEd === 'new' ? { title: '', text: '', tag: noteTag || 'Tập luyện' } : (D.notes || []).find(n => n.id === noteEd);
  const form = e ? `<form id="noteForm" class="card"><label class="f">Tiêu đề<input id="noteTitle" value="${h(e.title)}" maxlength="120" placeholder="Ví dụ: Cảm giác vai sau buổi đẩy ngực"></label>
    <label class="f" style="margin-top:8px">Nội dung<textarea id="noteText" rows="7" maxlength="20000" placeholder="Ghi lại cảm nhận, đau mỏi, món ăn, ý tưởng giáo án…">${h(e.text)}</textarea></label>
    <label class="f" style="margin-top:8px">Nhóm<select id="noteGrp">${NTAGS.map(t => `<option ${t === e.tag ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <div class="row" style="margin-top:10px"><button class="btn pri grow">Lưu ghi chú</button><button class="btn" type="button" id="noteCancel">Huỷ</button>${e.id ? '<button class="btn" type="button" id="noteDel" style="color:var(--dan)">Xoá</button>' : ''}</div></form>` : '';
  return `<h1>Ghi chú</h1>${form || '<button class="btn pri wide" id="noteNew" style="margin:6px 0">+ Ghi chú mới</button>'}
   <input id="noteQ" type="search" placeholder="Tìm trong ghi chú" aria-label="Tìm ghi chú" value="${h(noteQ)}" style="margin:8px 0">
   <div class="chips" role="group" aria-label="Lọc theo nhóm">${['', ...NTAGS].map(t => `<button class="chip" data-nt="${h(t)}" aria-pressed="${t === noteTag}">${t || 'Tất cả'}</button>`).join('')}</div>
   <div class="card list">${ns.map(n => `<div class="it"><div class="grow" data-ne="${h(n.id)}" style="cursor:pointer"><b>${n.pin ? '📌 ' : ''}${h(n.title || n.text.split('\n')[0].slice(0, 60) || '(không tiêu đề)')}</b><br><span class="sm mut">${h(n.tag)} · ${h(fmtT(n.u))}</span>${n.text ? `<div class="sm" style="white-space:pre-wrap;max-height:4.5em;overflow:hidden">${h(n.text.slice(0, 300))}</div>` : ''}</div><button class="ib" data-np="${h(n.id)}" aria-label="${n.pin ? 'Bỏ ghim' : 'Ghim'}">${n.pin ? '★' : '☆'}</button></div>`).join('') || '<p class="mut">Chưa có ghi chú.</p>'}</div>
   <p class="note">Ghi chú lưu mã hoá trên máy theo từng hồ sơ, đi kèm tệp sao lưu. Không gửi lên AI.</p>`;
}
function bNote() {
  const nn = $('#noteNew'); if (nn) nn.onclick = () => { noteEd = 'new'; render(); setTimeout(() => $('#noteTitle')?.focus(), 50); };
  const nq = $('#noteQ'); if (nq) nq.oninput = () => { noteQ = nq.value; const pos = nq.selectionStart; render(); const q2 = $('#noteQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch {} };
  app.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { noteTag = b.dataset.nt; render(); });
  app.querySelectorAll('[data-ne]').forEach(b => b.onclick = () => { noteEd = b.dataset.ne; render(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-np]').forEach(b => b.onclick = () => { const n = D.notes.find(x => x.id === b.dataset.np); if (n) { n.pin = !n.pin; save(); render(); } });
  const nf = $('#noteForm'); if (!nf) return;
  nf.onsubmit = ev => { ev.preventDefault(); const title = $('#noteTitle').value.trim(), text = $('#noteText').value, tag = $('#noteGrp').value;
    if (!title && !text.trim()) return toast('Ghi chú đang trống');
    if (noteEd === 'new') D.notes = [...(D.notes || []), { id: uid(), t: Date.now(), u: Date.now(), title, text, tag, pin: false }];
    else { const n = D.notes.find(x => x.id === noteEd); if (n) Object.assign(n, { title, text, tag, u: Date.now() }); }
    noteEd = null; save(); toast('Đã lưu ghi chú'); render(); };
  $('#noteCancel').onclick = () => { noteEd = null; render(); };
  const nd = $('#noteDel'); if (nd) nd.onclick = () => confirmDlg('Xoá ghi chú này? Không thể hoàn tác.', () => { D.notes = D.notes.filter(x => x.id !== noteEd); noteEd = null; save(); render(); });
}

// ---------- Tập tại nhà ----------
const today = () => dkey(Date.now());
const mins = s => Math.max(1, Math.round(s / 60));
// Thử thách: mỗi ngày lịch chỉ hoàn thành 1 ngày của thử thách (kể cả ngày nghỉ) để cơ có thời gian hồi phục.
function chNow() {
  const ch = D.home.ch; if (!ch) return null;
  if (ch.day <= 30 && ch.last !== today() && HM.dayKind(ch.day) === 'rest') { ch.hist.push({ d: ch.day, k: 'rest', t: Date.now() }); ch.last = today(); ch.day++; save(); }
  const doneToday = ch.last === today(), fin = ch.day > 30;
  const lastH = ch.hist[ch.hist.length - 1];
  return { ch, C: HM.CHAL[ch.id], fin, doneToday, restToday: doneToday && lastH?.k === 'rest', plan: fin ? null : HM.chalDay(ch, ch.day) };
}
function startChal(id) {
  const C = HM.CHAL[id];
  D.home.ch = { id, var: C.ex || null, M: null, T: null, adj: 1, day: 1, start: Date.now(), last: '', hist: [], rates: [] };
  save(); toast(`Đã bắt đầu: ${C.n}. Ngày 1 là ngày kiểm tra.`); render();
}
const stepLine = s => s.rest ? '' : `${HM.HX[s.ex].n}${s.reps ? ` ${s.reps}${s.max ? '+' : ''}` : s.secs ? ` ${s.secs}s` : s.test ? ' (tối đa)' : ''}`;
function testHist(ch) { const t = ch.hist.filter(x => x.k === 'test'); return t.length ? t.map(x => (x.M != null ? x.M : '') + (x.T != null ? ` / ${x.T}s` : '')).join(' → ') : ''; }
function chalCard(c) {
  const { ch, C, fin, doneToday, restToday, plan } = c, pc = Math.min(100, (ch.day - 1) / 30 * 100);
  const th = testHist(ch);
  let body;
  if (fin) body = `<p><b>🎉 Hoàn thành 30 ngày!</b> Kết quả kiểm tra: ${h(th || '—')}.</p><button class="btn pri wide" data-chal="${ch.id}">Làm lại từ mức mới</button>`;
  else if (doneToday) { const nx = HM.chalDay(ch, ch.day); body = `<p>${restToday ? '😴 Hôm nay là ngày nghỉ hồi phục. Đi bộ nhẹ hoặc giãn cơ nếu muốn.' : `✓ Hôm nay đã xong ngày ${ch.day - 1}.`}</p><p class="sm mut">Ngày mai: ngày ${ch.day} — ${h(nx.kind === 'rest' ? 'nghỉ' : nx.sum)}</p>`; }
  else body = `<p><b>Ngày ${ch.day}/30 · ${plan.kind === 'test' ? 'Kiểm tra' : 'Tập'}</b> · khoảng ${mins(plan.est)} phút</p><p class="sm">${h(plan.sum)}</p>
    <p class="sm mut">${plan.steps.filter(s => !s.rest).map(stepLine).map(h).join(' → ')}</p>
    <button class="btn pri big" id="chGo">▶ Bắt đầu ngày ${ch.day}</button>`;
  return `<div class="card"><div class="row"><h3 class="grow">${C.ic} ${h(C.n)}</h3><span class="tag">${Math.round((ch.adj || 1) * 100)}% độ khó</span></div>
   <div class="meter"><i style="width:${pc}%"></i></div><p class="sm mut">Đã qua ${ch.day - 1}/30 ngày${th ? ` · kiểm tra: ${h(th)}${ch.id === 'core' ? '' : ' rep'}` : ''}${ch.var && ch.var !== C.ex ? ` · đang tập ${h(HM.HX[ch.var].n.toLowerCase())}` : ''}</p>${body}
   ${fin ? '' : `<div class="row" style="margin-top:8px"><button class="btn grow" data-adj="0.9">Dễ hơn</button><button class="btn grow" data-adj="1.1">Khó hơn</button><button class="btn danger" id="chQuit">Bỏ</button></div>`}</div>`;
}
function vHome() {
  if (hp.on) return vPlayer();
  if (sub.home === 'lib') return `<h1>Thư viện động tác tại nhà</h1><button class="btn" data-hsub="main">← Quay lại</button>
    <p class="sm mut">Tất cả không cần dụng cụ (một số bài dùng ghế hoặc tường). Bấm "Xem" để đọc cách làm từng bước.</p>
    <div class="card list">${Object.entries(HM.HX).map(([id, x]) => `<div class="it"><div class="grow"><b>${h(x.n)}</b> <span class="mut sm">(${h(x.en)})</span><br><span class="sm mut">${h(x.m)} · ${x.k === 'rep' ? 'đếm rep' : 'tính giờ'}</span></div><button class="btn" data-hx="${id}">Xem</button></div>`).join('')}</div>`;
  const c = chNow();
  return `<h1>Tập tại nhà</h1><p class="mut">Không cần dụng cụ, mỗi buổi 7–15 phút, có hẹn giờ và giọng đọc.</p>
   ${c ? chalCard(c) : `<h2>Chọn thử thách 30 ngày</h2><div class="grid2">${Object.entries(HM.CHAL).map(([id, C]) => `<div class="card" style="margin:0;display:grid;gap:6px"><h3>${C.ic} ${h(C.n)}</h3><p class="sm mut">${h(C.d)}</p><button class="btn pri" data-chal="${id}">Bắt đầu</button></div>`).join('')}</div>
     <p class="sm mut">Ngày 1, 11, 21, 30 kiểm tra sức mình; cứ 4 ngày nghỉ 1. Sau mỗi buổi bạn chấm Dễ / Vừa / Khó, I-KHOE tự chỉnh độ khó buổi sau.</p>`}
   <h2>Bài nhanh</h2>
   ${HM.QUICK.map(q => { const pl = HM.quickPlan(q, 1, D.home.qadj); return `<div class="card"><div class="row"><div class="grow"><h3>${h(q.n)}</h3><p class="sm mut">${h(q.d)} Khoảng ${mins(pl.est)} phút/vòng.</p></div></div>
     <p class="sm mut">${q.ex.map(id => h(HM.HX[id].n)).join(' · ')}</p>${q.note ? `<p class="note">${h(q.note)}</p>` : ''}
     <div class="row"><select data-qr="${q.id}" aria-label="Số vòng" style="width:auto;flex:none">${[1, 2, 3].map(r => `<option value="${r}">${r} vòng</option>`).join('')}</select><button class="btn pri grow" data-quick="${q.id}">▶ Bắt đầu</button></div></div>`; }).join('')}
   <button class="btn wide" data-hsub="lib">📖 Thư viện động tác (${Object.keys(HM.HX).length} bài)</button>
   <h2>Buổi gần đây</h2><p class="sm mut">Mỗi bài hiện set tốt nhất trong buổi (nhiều rep nhất hoặc giữ lâu nhất). 🏆 = kỷ lục từ trước tới nay của bài đó.</p>${histBlock(histItems(['home']).slice(0, 8), 'home')}
   <p class="sm mut">Nguồn: ${Object.values(HM.SRC).map(([t, u]) => `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(t)}</a>`).join(' · ')}. Lộ trình 30 ngày do I-KHOE thiết kế theo nguyên tắc tăng tiến của ACSM, không phải giáo án của một ứng dụng khác.</p>`;
}
const itVal = r => r.reps || r.secs || 0;
function hxDialog(id) {
  const x = HM.HX[id], d = document.createElement('div'); d.className = 'dlg';
  d.innerHTML = `<div class="in" role="dialog" aria-modal="true" aria-label="${h(x.n)}"><h2 style="margin-top:0">${h(x.n)} <span class="mut sm">(${h(x.en)})</span></h2>
   <p class="sm mut">${h(x.m)}</p><ol class="sm">${x.how.map(t => `<li>${h(t)}</li>`).join('')}</ol>
   ${x.easy ? `<p class="sm">Dễ hơn: <b>${h(HM.HX[x.easy].n)}</b></p>` : ''}${x.hard ? `<p class="sm">Khó hơn: <b>${h(HM.HX[x.hard].n)}</b></p>` : ''}
   <button class="btn wide" data-x>Đóng</button></div>`;
  document.body.append(d); d.querySelector('[data-x]').onclick = () => d.remove(); d.onclick = e => { if (e.target === d) d.remove(); };
}
function bHome() {
  if (hp.on) return bPlayer();
  bindHist();
  app.querySelectorAll('[data-hsub]').forEach(b => b.onclick = () => { sub.home = b.dataset.hsub; render(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-hx]').forEach(b => b.onclick = () => hxDialog(b.dataset.hx));
  app.querySelectorAll('[data-chal]').forEach(b => b.onclick = () => { const id = b.dataset.chal; if (D.home.ch && D.home.ch.day <= 30) return; if (D.home.ch) { const old = D.home.ch; startChal(id); if (old.M) { D.home.ch.var = old.var; } return; } startChal(id); });
  const go = $('#chGo'); if (go) go.onclick = () => { const c = chNow(); startPlayer(c.plan, { kind: 'chal', ref: c.ch.id, d: c.ch.day, name: `${c.C.n} · ngày ${c.ch.day}` }); };
  app.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => { const ch = D.home.ch; ch.adj = Math.max(0.7, Math.min(1.45, (ch.adj || 1) * +b.dataset.adj)); save(); toast(`Độ khó: ${Math.round(ch.adj * 100)}%`); render(); });
  const q = $('#chQuit'); if (q) q.onclick = () => confirmDlg('Bỏ thử thách đang tập? Lịch sử buổi tập vẫn được giữ.', () => { D.home.ch = null; save(); scheduleReminders(); render(); });
  app.querySelectorAll('[data-quick]').forEach(b => b.onclick = () => { const qq = HM.QUICK.find(x => x.id === b.dataset.quick), r = +($(`[data-qr="${qq.id}"]`)?.value || 1);
    startPlayer(HM.quickPlan(qq, r, D.home.qadj), { kind: 'quick', ref: qq.id, name: qq.n + (r > 1 ? ` × ${r} vòng` : '') }); });
}

// ---------- Trình tập có hẹn giờ ----------
// Dùng đồng hồ của máy (Date.now) nên vẫn đúng khi màn hình tắt rồi mở lại.
const hp = { on: false, steps: [], i: 0, end: 0, left: 0, paused: false, res: [], test: {}, t0: 0, meta: null, tick: 0, said: {}, val: 0, sw: 0, done: false };
function startPlayer(plan, meta) {
  if (!plan || !plan.steps.length) return;
  Object.assign(hp, { on: true, steps: [{ ready: 5 }, ...plan.steps], i: 0, res: [], test: {}, t0: Date.now(), meta, paused: false, done: false });
  wake(true); enterStep(); render(); window.scrollTo(0, 0);
}
function stopPlayer() { clearInterval(hp.tick); hp.on = false; wake(false); }
const curStep = () => hp.steps[hp.i];
const stepSecs = s => s.ready || s.rest || s.secs || 0;
const nextWork = (from = hp.i + 1) => hp.steps.slice(from).find(s => s.ex);
function enterStep() {
  const s = curStep(); hp.said = {}; hp.paused = false;
  const sec = stepSecs(s); hp.end = sec ? Date.now() + sec * 1000 : 0; hp.left = sec * 1000;
  hp.val = s.reps || (s.test === 'M' ? (D.home.ch?.M || (s.ex === 'pushup' ? 10 : 20)) : 0); hp.sw = 0; hp.swOn = false;
  const nx = nextWork(hp.i);
  if (s.ready) say(`Chuẩn bị. ${cheer('start')} Bài đầu tiên: ${HM.HX[nx.ex].n}.`);
  else if (s.rest) { const n2 = nextWork(); say(`Nghỉ${secOn() ? ` ${s.rest} giây` : ''}.${n2 ? ' Tiếp theo: ' + HM.HX[n2.ex].n + amount(n2) : ''}`); beep(660, 120); }
  else if (s.test) say(s.test === 'T' ? `Kiểm tra: ${HM.HX[s.ex].n} lâu nhất có thể. Bấm bắt đầu khi vào tư thế.` : `Kiểm tra: ${HM.HX[s.ex].n} nhiều nhất có thể, đúng kỹ thuật. Xong thì nhập số lần.`);
  else { say(`${HM.HX[s.ex].n}${amount(s)}. Bắt đầu!`); beep(990, 150); buzz(60); }
  clearInterval(hp.tick); hp.tick = setInterval(playerTick, 200);
}
function playerTick() {
  if (!hp.on || hp.done) return; const s = curStep();
  if (s.test === 'T' && hp.swOn) { const e = $('#ppT'); if (e) e.textContent = fmtDur((Date.now() - hp.sw) / 1000); return; }
  if (!hp.end || hp.paused) return;
  const left = Math.max(0, hp.end - Date.now()), sec = Math.ceil(left / 1000), tot = stepSecs(s);
  const e = $('#ppT'); if (e) e.textContent = fmtDur(sec); const m = $('#ppM'); if (m) m.style.width = (100 - left / (tot * 1000) * 100) + '%';
  if (s.secs && !hp.said.half && tot >= 20 && left <= tot * 500) { hp.said.half = 1; say(s.ex && HM.HX[s.ex].side ? 'Đổi bên.' : cheer('mid'), true); }
  if (sec <= 3 && sec >= 1 && !hp.said['c' + sec]) { hp.said['c' + sec] = 1; beep(sec === 1 ? 1200 : 880, 120); if (sec === 3 && tot >= 10 && secOn()) say('3, 2, 1', true); }
  if (left <= 0) { if (s.secs) hp.res.push({ ex: s.ex, secs: s.secs }); advance(); }
}
function advance(n = 1) {
  hp.i += n;
  if (hp.i < 0) hp.i = 0;
  if (hp.i >= hp.steps.length) return finishPlayer();
  enterStep(); render();
}
function finishPlayer() {
  clearInterval(hp.tick); hp.done = true; hp.dur = Math.round((Date.now() - hp.t0) / 1000);
  say(`Xong buổi tập. ${cheer('end')}`); beep(1320, 300); buzz([80, 60, 80]); render();
}
function vPlayer() {
  const s = curStep(), m = hp.meta, total = hp.steps.filter(x => x.ex).length, idx = hp.steps.slice(0, hp.i + 1).filter(x => x.ex).length;
  if (hp.done) { const reps = hp.res.filter(r => r.reps).reduce((a, r) => a + r.reps, 0), secs = hp.res.filter(r => r.secs).reduce((a, r) => a + r.secs, 0);
    return `<h1>🎉 Xong!</h1><p class="mut">${h(m.name)}</p><div class="ktiles">${kpiTile('Thời gian', hp.dur / 60, 0, 'phút', 1)}${kpiTile('Số bài', hp.res.length, 0, 'lượt')}${kpiTile('Tổng rep', reps, 0, 'rep')}${kpiTile('Giữ / vận động', secs, 0, 'giây')}</div>
     ${hp.test.M != null || hp.test.T != null ? `<div class="card"><b>Kết quả kiểm tra:</b> ${hp.test.M != null ? hp.test.M + ' rep' : ''}${hp.test.T != null ? ` · plank ${fmtDur(hp.test.T)}` : ''}</div>` : ''}
     <h2>Buổi này thế nào?</h2><p class="sm mut">I-KHOE dựa vào đây để chỉnh buổi sau: Dễ → tăng khoảng 7%, Khó → giảm khoảng 7%.</p>
     <div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(HM.RATE).map(([k, [n]]) => `<button class="btn ${k === 'ok' ? 'pri' : ''}" data-rate="${k}">${n}</button>`).join('')}</div>
     <button class="btn wide danger" id="ppDiscard" style="margin-top:10px">Không lưu buổi này</button>`; }
  const x = s.ex ? HM.HX[s.ex] : null, nx = nextWork(), showEx = x || (nx && HM.HX[nx.ex]);
  const timed = !!stepSecs(s);
  let center;
  if (s.ready) center = `<p class="pp-k">Chuẩn bị</p><div class="pp-n" id="ppT">${fmtDur(s.ready)}</div>`;
  else if (s.rest) center = `<p class="pp-k">Nghỉ</p><div class="pp-n" id="ppT">${fmtDur(s.rest)}</div>`;
  else if (s.test === 'T') center = `<p class="pp-k">Kiểm tra: giữ lâu nhất có thể</p><div class="pp-n" id="ppT">${fmtDur(hp.swOn ? (Date.now() - hp.sw) / 1000 : 0)}</div><button class="btn ${hp.swOn ? 'dark' : 'pri'} big" id="ppSw">${hp.swOn ? '■ Dừng và ghi' : '▶ Bắt đầu tính giờ'}</button>`;
  else if (s.secs) center = `<div class="pp-n" id="ppT">${fmtDur(s.secs)}</div>`;
  else center = `<p class="pp-k">${s.test ? 'Làm nhiều nhất có thể, rồi nhập số lần' : s.max ? `Tối thiểu ${s.reps} lần, cố thêm nếu còn sức` : 'Số lần'}</p>
    <div class="step" style="max-width:300px;margin:0 auto"><button id="ppMinus" aria-label="Bớt">−</button><input id="ppVal" inputmode="numeric" value="${hp.val}" aria-label="Số lần đã làm"><button id="ppPlus" aria-label="Thêm">+</button></div>
    <button class="btn pri big" id="ppDone" style="margin-top:10px">✓ Xong${s.test ? ' và ghi kết quả' : ''}</button>`;
  return `<div class="row"><span class="sm mut grow">${h(m.name)} · bài ${Math.max(1, idx)}/${total}</span><button class="btn" id="ppExit">✕ Thoát</button></div>
   <div class="meter"><i style="width:${hp.i / hp.steps.length * 100}%"></i></div>
   <div class="card pp">${s.tag ? `<span class="tag">${h(s.tag)}</span>` : ''}${s.set ? `<span class="tag r">Set ${s.set}/${s.of}</span>` : ''}
    <h2 style="margin:6px 0">${s.rest || s.ready ? 'Tiếp theo: ' : ''}${showEx ? h(showEx.n) : ''} <span class="mut sm">${showEx ? '(' + h(showEx.en) + ')' : ''}</span></h2>
    ${(s.rest || s.ready) && nx ? `<p class="sm mut" style="text-align:center">${h(stepLine(nx))}</p>` : ''}
    ${center}
    ${timed ? `<div class="meter"><i id="ppM" style="width:0%"></i></div>` : ''}
    ${showEx ? `<details class="sm"><summary>Cách làm</summary><ol>${showEx.how.map(t => `<li>${h(t)}</li>`).join('')}</ol></details>` : ''}</div>
   <div class="row">${hp.i > 1 ? '<button class="btn grow" id="ppPrev">⏮ Lùi</button>' : ''}${timed ? `<button class="btn grow" id="ppPause">${hp.paused ? '▶ Tiếp' : '⏸ Dừng'}</button>` : ''}${s.rest ? '<button class="btn grow" id="ppMore">+20 giây</button>' : ''}<button class="btn grow" id="ppNext">Bỏ qua ⏭</button></div>${voiceChips()}`;
}
function bPlayer() {
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  if (hp.done) {
    app.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => saveHome(b.dataset.rate));
    on('#ppDiscard', () => confirmDlg('Bỏ buổi này, không lưu?', () => { stopPlayer(); render(); }));
    return;
  }
  const s = curStep(); bindVoiceChips();
  on('#ppExit', () => confirmDlg('Thoát buổi tập? Phần đã làm sẽ không được lưu.', () => { stopPlayer(); render(); }));
  on('#ppNext', () => { if (s.secs && hp.end) hp.res.push({ ex: s.ex, secs: Math.round(s.secs - Math.max(0, hp.end - Date.now()) / 1000) }); advance(1); });
  on('#ppPrev', () => { let j = hp.i - 1; while (j > 0 && !hp.steps[j].ex) j--; advance(j - hp.i); });
  on('#ppMore', () => { hp.end += 20000; playerTick(); });
  on('#ppPause', () => { if (hp.paused) { hp.end = Date.now() + hp.left; hp.paused = false; } else { hp.left = Math.max(0, hp.end - Date.now()); hp.paused = true; } render(); });
  const val = $('#ppVal'); const setV = v => { hp.val = Math.max(0, Math.min(999, v)); if (val) val.value = hp.val; };
  on('#ppMinus', () => setV(hp.val - 1)); on('#ppPlus', () => setV(hp.val + 1)); if (val) val.oninput = () => { hp.val = +val.value || 0; };
  on('#ppDone', () => { const v = +hp.val || 0; if (s.test === 'M') hp.test.M = v; if (v) hp.res.push({ ex: s.ex, reps: v }); say(v ? `${repOn() ? v + ' lần. ' : ''}${cheer('mid')}` : '', false); advance(1); });
  on('#ppSw', () => { if (!hp.swOn) { hp.sw = Date.now(); hp.swOn = true; say('Bắt đầu!'); beep(990, 150); render(); }
    else { const t = Math.round((Date.now() - hp.sw) / 1000); hp.swOn = false; hp.test.T = t; hp.res.push({ ex: s.ex, secs: t }); say(`${secOn() ? t + ' giây. ' : ''}${cheer('mid')}`); advance(1); } });
}
const REPMAP = { pushup: 'pushup', bwsquat: 'squat', situp: 'situp' };
function saveHome(rate) {
  const m = hp.meta, before = bests();
  const rec = { id: uid(), t: Date.now(), kind: m.kind, ref: m.ref, day: m.d || null, name: m.name, dur: hp.dur, items: hp.res, rate };
  D.home.log.push(rec);
  const agg = {}; hp.res.forEach(r => { const k = REPMAP[r.ex]; if (k && r.reps) { agg[k] = agg[k] || { reps: 0, best: 0 }; agg[k].reps += r.reps; agg[k].best = Math.max(agg[k].best, r.reps); } });
  Object.entries(agg).forEach(([type, a]) => D.sessions.push({ id: uid(), t: Date.now(), dur: 0, src: 'home', hid: rec.id, type, reps: a.reps, best: a.best, bad: 0, secs: 0, score: null, faults: {} }));
  let note = '';
  if (m.kind === 'chal' && D.home.ch && D.home.ch.day === m.d) {
    const ch = D.home.ch, isTest = HM.dayKind(m.d) === 'test' && ch.id !== 'full';
    if (isTest && (hp.test.M != null || hp.test.T != null)) { const r = HM.applyTest(ch, hp.test.M, hp.test.T); Object.assign(ch, r.st); note = r.note; ch.hist.push({ d: m.d, k: 'test', M: hp.test.M ?? null, T: hp.test.T ?? null, t: Date.now() }); }
    else { ch.adj = HM.rateAdj(ch.adj, rate); ch.hist.push({ d: m.d, k: 'train', rate, t: Date.now() }); }
    ch.rates = [...(ch.rates || []), rate].slice(-10); ch.last = today(); ch.day++;
  } else if (m.kind === 'quick') D.home.qadj = HM.rateAdj(D.home.qadj, rate);
  const after = bests(), news = Object.keys(after).filter(k => after[k].v > (before[k]?.v || 0) && after[k].v > 0);
  stopPlayer(); save(); scheduleReminders();
  if (news.length) { const t = news.map(k => `${after[k].n} ${after[k].txt}`).join(', '); toast('🏆 Kỷ lục mới: ' + t); say('Kỷ lục mới! ' + t + '. ' + cheer('mid')); }
  else toast(note || 'Đã lưu buổi tập');
  if (note && news.length) setTimeout(() => toast(note), 2800);
  render();
}

// ---------- Kỷ lục cá nhân (PR) ----------
function bests() {
  const o = {}, put = (k, n, v, txt) => { if (v > (o[k]?.v || 0)) o[k] = { n, v, txt }; };
  D.sessions.forEach(s => { if (s.src === 'hand') return; const v = s.best || s.reps; if (s.type === 'pushup') put('push', 'Chống đẩy 1 lần', v, v + ' rep'); if (s.type === 'squat') put('squat', 'Squat 1 lần', v, v + ' rep'); if (s.type === 'situp') put('sit', 'Gập bụng 1 lần', v, v + ' rep'); if (s.type === 'pullup') put('pull', 'Hít xà 1 lần', s.reps, s.reps + ' rep'); if (s.type === 'hang') put('hang', 'Treo xà', s.secs, fmtDur(s.secs)); });
  D.home.log.forEach(x => x.items.forEach(r => { if (r.ex === 'plank' && r.secs) put('plank', 'Plank', r.secs, fmtDur(r.secs)); if (r.ex === 'kneepush' && r.reps) put('kpush', 'Chống đẩy gối', r.reps, r.reps + ' rep'); if (r.ex === 'crunch' && r.reps) put('crunch', 'Gập bụng ngắn', r.reps, r.reps + ' rep'); }));
  const g = Object.entries(D.pr).sort((a, b) => b[1].e - a[1].e)[0]; if (g) o.gym = { n: exName(g[0]).split(' (')[0], v: g[1].e, txt: `1RM ~${num(g[1].e, 0)} kg` };
  return o;
}

// ---------- Màn hình "Hôm nay": tập gì, chuỗi ngày, kỷ lục ----------
function trainedToday() { const k = today(); return moves().some(x => dkey(x.t) === k); }
// Thử thách 30 ngày đang theo mà hôm nay chưa tập: hiện ngay ở màn Hôm nay
function chalRow() {
  const c = chNow(); if (!c || c.fin || c.doneToday) return '';
  return `<section class="tip g"><p><b>${h(c.C.n)}, ngày ${c.ch.day}/30</b><br>${h(c.plan.sum)} Khoảng ${mins(c.plan.est)} phút.</p><button class="btn pri wide" id="tdGo" style="margin-top:12px">Bắt đầu ngày ${c.ch.day}</button></section>`;
}
function todayCard() {
  const c = chNow(), g = D.goals, rows = [], sk = streak(), tt = trainedToday();
  if (c && !c.fin) rows.push(c.doneToday ? `<div class="trow"><span class="ti">${c.C.ic}</span><div class="grow"><b>${h(c.C.n)}</b><br><span class="sm mut">${c.restToday ? 'Hôm nay nghỉ hồi phục.' : `Đã xong ngày ${c.ch.day - 1}/30 hôm nay. ✓`}</span></div></div>`
    : `<div class="trow"><span class="ti">${c.C.ic}</span><div class="grow"><b>${h(c.C.n)} · ngày ${c.ch.day}/30</b><br><span class="sm mut">${h(c.plan.sum)} Khoảng ${mins(c.plan.est)} phút.</span></div></div><button class="btn pri big" id="tdGo">▶ Bắt đầu ngày ${c.ch.day}</button>`);
  else rows.push(`<div class="trow"><span class="ti">🏠</span><div class="grow"><b>${c?.fin ? 'Đã xong thử thách 30 ngày!' : 'Chưa có thử thách 30 ngày'}</b><br><span class="sm mut">Chọn một thử thách ở mục Tại nhà, hoặc tập nhanh 7 phút ngay.</span></div></div><div class="row"><button class="btn pri grow" id="td7">▶ Toàn thân 7 phút</button><button class="btn grow" data-go="home">Chọn thử thách</button></div>`);
  const p = PROGRAMS.find(x => x.id === D.prog.id), gw = weekCount(D.gym), gymToday = D.gym.some(x => dkey(x.t) === today());
  if (p && g.gymWeek && !gymToday && gw < g.gymWeek) { const lastG = D.gym.slice(-1)[0], ago = lastG ? Math.floor((Date.now() - lastG.t) / 864e5) : 9;
    rows.push(`<div class="trow"><span class="ti">🏋️</span><div class="grow"><b>Gym: ${h(p.days[D.prog.day % p.days.length].n)}</b><br><span class="sm mut">Tuần này ${gw}/${g.gymWeek} buổi${ago === 0 ? '' : ago === 1 ? ' · hôm qua đã tập, nên nghỉ nếu còn mỏi' : ''}.</span></div><button class="btn" data-go="gym">Mở</button></div>`); }
  const kw = weekCount(D.runs, x => x.km); if (g.kmWeek && kw < g.kmWeek) rows.push(`<div class="trow"><span class="ti">🏃</span><div class="grow"><b>Chạy bộ</b><br><span class="sm mut">Còn ${num(g.kmWeek - kw, 1)} km để đạt ${g.kmWeek} km tuần này.</span></div><button class="btn" data-go="run">Mở</button></div>`);
  const b = bests(), prs = ['push', 'kpush', 'squat', 'plank', 'pull', 'hang', 'gym'].filter(k => b[k]).slice(0, 4);
  return `<div class="ktiles"><div class="kt ${sk ? 'ok' : 'low'}"><span class="k">Chuỗi ngày tập</span><b>🔥 ${sk}</b><span class="t">${tt ? 'hôm nay đã tập ✓' : sk ? 'tập hôm nay để giữ chuỗi' : 'bắt đầu chuỗi mới hôm nay'}</span></div>
    <div class="kt ${tt ? 'ok' : 'mid'}"><span class="k">Rep hôm nay</span><b>${todayReps()}</b><span class="t">/ ${g.reps} rep</span></div></div>
   <div class="card"><h3>Hôm nay tập gì</h3>${rows.join('')}</div>
   ${prs.length ? `<div class="card"><h3>🏆 Kỷ lục của bạn</h3><div class="chips">${prs.map(k => `<span class="tag" style="font-size:14px;padding:6px 10px">${h(b[k].n)}: <b>${h(b[k].txt)}</b></span>`).join('')}</div></div>` : ''}`;
}
function bToday() {
  const g = $('#tdGo'); if (g) g.onclick = () => { const c = chNow(); go('home', true); startPlayer(c.plan, { kind: 'chal', ref: c.ch.id, d: c.ch.day, name: `${c.C.n} · ngày ${c.ch.day}` }); };
  const q = $('#td7'); if (q) q.onclick = () => { const qq = HM.QUICK[0]; go('home', true); startPlayer(HM.quickPlan(qq, 1, D.home.qadj), { kind: 'quick', ref: qq.id, name: qq.n }); };
}

// ---------- Gợi ý cá nhân hoá theo kết quả thật ----------
function personal(add) {
  const now = Date.now(), by = (type, a, b) => inRange(D.sessions, a, b).filter(s => s.type === type).reduce((x, s) => x + s.reps, 0);
  [['pushup', 'Chống đẩy'], ['squat', 'Squat'], ['situp', 'Gập bụng']].forEach(([k, n]) => { const a = by(k, dayAgo(6), now + 1), b = by(k, dayAgo(13), dayAgo(6));
    if (a && b) { const pc = Math.round((a - b) / b * 100); add('tap', `${n} 7 ngày qua: ${a} rep, ${pc >= 0 ? 'tăng' : 'giảm'} ${Math.abs(pc)}% so với 7 ngày trước${pc >= 10 ? '. Tiến bộ rõ!' : pc <= -20 ? '. Tuần này hơi chùng, thử bài 7 phút cho lại nhịp.' : '.'}`); } });
  const ch = D.home.ch;
  if (ch) { const C = HM.CHAL[ch.id], t = ch.hist.filter(x => x.k === 'test');
    if (t.length >= 2 && t[0].M) { const pc = Math.round((t[t.length - 1].M - t[0].M) / t[0].M * 100); add('tap', `${C.n}: kiểm tra từ ${t[0].M} lên ${t[t.length - 1].M} rep (${pc >= 0 ? '+' : ''}${pc}%).`); }
    const r = (ch.rates || []).slice(-2);
    if (r.length === 2 && r.every(x => x === 'easy')) add('tap', `Hai buổi gần nhất bạn thấy Dễ: I-KHOE đã tự tăng độ khó lên ${Math.round(ch.adj * 100)}%.`);
    else if (r.length === 2 && r.every(x => x === 'hard')) add('luu', `Hai buổi gần nhất bạn thấy Khó: đã giảm còn ${Math.round(ch.adj * 100)}%. Ngủ đủ và ăn đủ đạm giúp hồi phục nhanh hơn.`); }
  const all = moves().map(x => x.t).sort((a, b) => b - a)[0];
  if (all) { const d = Math.floor((now - all) / 864e5); if (d >= 2) add('tap', `Đã ${d} ngày chưa vận động. Chỉ cần bài Toàn thân 7 phút ở mục Tại nhà để giữ nhịp.`); }
  const u = usualTime(); if (u) add('tap', `Bạn hay tập vào khoảng ${pad(Math.floor(u.m / 60))}:${pad(u.m % 60)}${D.settings.remind.mode === 'smart' ? ', I-KHOE nhắc trước đó 15 phút' : ''}.`);
}

// ---------- Nhắc nhở thông minh ----------
// Giờ hay tập = trung vị giờ bắt đầu các buổi trong 30 ngày (cần ít nhất 5 buổi). Nhắc trước 15 phút.
// Trong APK: đặt sẵn thông báo hệ thống cho 7 ngày tới (đúng giờ cả khi app tắt), đặt lại mỗi khi mở app hoặc lưu buổi tập.
const NUDGE = {
  bac: { go: ['Đến giờ tập rồi, chiến thôi!', 'Dậy vận động tí nào!', 'Tập tí cho khoẻ nhé!'], streak: n => `Chuỗi ${n} ngày sắp đứt đấy! Tập nhanh 7 phút thôi nhé.` },
  nam: { go: ['Tới giờ tập rồi nha, quẩy lên!', 'Ê, vô tập chút xíu nè!', 'Tập miếng cho khoẻ nha!'], streak: n => `Chuỗi ${n} ngày sắp đứt rồi đó! Ráng 7 phút thôi nha.` },
  tay: { go: ['Tới giờ mần rồi bà con ơi!', 'Thôi đứng dậy mần chút nghen!', 'Mần vài cái cho khoẻ re nghen!'], streak: n => `Chuỗi ${n} ngày sắp đứt rồi nghen! Mần lẹ 7 phút đi.` },
};
const nudge = () => NUDGE[D.settings.dialect] || NUDGE.bac;
function usualTime() {
  const ts = moves().filter(x => x.t >= dayAgo(30)).map(x => { const d = new Date(x.t - (x.dur || 0) * 1000); return d.getHours() * 60 + d.getMinutes(); });
  if (ts.length < 5) return null; ts.sort((a, b) => a - b); return { m: ts[Math.floor(ts.length / 2)], n: ts.length };
}
function remindAt() {
  const r = D.settings.remind; if (r.mode === 'off') return null; let m = null;
  if (r.mode === 'smart') { const u = usualTime(); if (u) m = Math.round((u.m - 15) / 5) * 5; }
  if (m == null) { const [hh, mm] = (D.goals.remind || '18:30').split(':').map(Number); m = hh * 60 + (mm || 0); }
  return Math.max(5 * 60, Math.min(22 * 60, m));
}
const hm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
function dayInfo(i) {
  const ch = D.home.ch;
  if (ch && ch.day <= 30) { const dn = ch.day + (ch.last === today() ? i - 1 : i);
    if (dn >= 1 && dn <= 30) { const p = HM.chalDay(ch, dn), C = HM.CHAL[ch.id]; return { rest: p.kind === 'rest', text: p.kind === 'rest' ? `${C.n}: ngày ${dn} nghỉ hồi phục.` : `${C.n} · ngày ${dn}/30: ${p.sum} Khoảng ${mins(p.est)} phút.` }; } }
  return { rest: false, text: `Mục tiêu ${D.goals.reps} rep mỗi ngày. Bận thì tập Toàn thân 7 phút ở mục Tại nhà.` };
}
let notifyInit = false;
async function initNotify() {
  if (!LN) return;
  if (!notifyInit) { notifyInit = true;
    try { await LN.createChannel({ id: 'skhoe-remind', name: 'Nhắc tập', description: 'Nhắc giờ tập và giữ chuỗi ngày tập', importance: 4, vibration: true, visibility: 1 }); } catch {}
    try { LN.addListener('localNotificationActionPerformed', e => { const to = e?.notification?.extra?.go; if (to && D) go(to === 'sum' ? 'hom' : to); setTimeout(() => say(cheer('start')), 600); }); } catch {}
  }
  if (D.settings.remind.mode !== 'off' && !D.settings.remind.asked) { D.settings.remind.asked = true; save(); try { await LN.requestPermissions(); } catch {} }
  scheduleReminders();
}
async function scheduleReminders() {
  if (!LN || !D) return; const r = D.settings.remind;
  try {
    const ids = []; for (let i = 0; i < 8; i++) ids.push({ id: 1000 + i }, { id: 1100 + i });
    await LN.cancel({ notifications: ids }).catch(() => {});
    const at = remindAt(); if (at == null) return;
    const perm = await LN.checkPermissions(); if (perm.display !== 'granted') return;
    const list = [], tt = trainedToday(), now = Date.now();
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i); d.setHours(Math.floor(at / 60), at % 60, 0, 0);
      const info = dayInfo(i);
      if (!(i === 0 && tt) && d.getTime() > now + 30000 && !(info.rest && r.skipRest)) list.push({ id: 1000 + i, title: pick(nudge().go), body: info.text, schedule: { at: d, allowWhileIdle: true }, channelId: 'skhoe-remind', smallIcon: 'ic_stat_skhoe', iconColor: '#E8361E', extra: { go: 'sum' } });
    }
    const sk = streak(), s = new Date(); s.setHours(20, 30, 0, 0); if (s.getTime() <= new Date().setHours(Math.floor(at / 60), at % 60, 0, 0)) s.setHours(Math.floor(at / 60) + 2, at % 60);
    if (r.streak && sk > 0 && !tt && s.getTime() > now + 30000 && s.getHours() < 23) list.push({ id: 1100, title: 'Giữ chuỗi ngày tập 🔥', body: nudge().streak(sk), schedule: { at: s, allowWhileIdle: true }, channelId: 'skhoe-remind', smallIcon: 'ic_stat_skhoe', iconColor: '#E8361E', extra: { go: 'home' } });
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) { console.warn('Không đặt được nhắc nhở', e); }
}
// Bản web: chỉ nhắc khi app đang mở
let remT = 0;
function remindLoop() { clearInterval(remT); if (LN) return; remT = setInterval(() => { if (!D) return; const at = remindAt(); if (at == null) return; const d = new Date(), k = dkey(d), cur = d.getHours() * 60 + d.getMinutes();
  if (cur === at && D.lastRemind !== k && !trainedToday()) { D.lastRemind = k; save(); const msg = dayInfo(0).text, t = pick(nudge().go); toast(t + ' ' + msg); say(t + ' ' + msg);
    try { if (Notification.permission === 'granted') new Notification('I-KHOE — ' + t, { body: msg, icon: 'icon-192.png' }); } catch {} } }, 20000); }
function remindCard() {
  const r = D.settings.remind, u = usualTime(), at = remindAt();
  const info = r.mode === 'off' ? 'Đang tắt nhắc nhở.' : r.mode === 'smart' ? (u ? `Bạn hay tập khoảng ${hm(u.m)} (${u.n} buổi trong 30 ngày) → nhắc lúc ${hm(at)}.` : `Chưa đủ 5 buổi trong 30 ngày để đoán giờ hay tập, tạm nhắc lúc ${hm(at)}.`) : `Nhắc lúc ${hm(at)} mỗi ngày.`;
  return `<h2>Nhắc nhở</h2><div class="card grid2">
   <label class="f">Kiểu nhắc<select id="rmode"><option value="smart" ${r.mode === 'smart' ? 'selected' : ''}>Thông minh (theo giờ hay tập)</option><option value="fixed" ${r.mode === 'fixed' ? 'selected' : ''}>Giờ cố định</option><option value="off" ${r.mode === 'off' ? 'selected' : ''}>Tắt</option></select></label>
   <label class="f">Giờ cố định / dự phòng<input id="rtime" type="time" value="${h(D.goals.remind || '18:30')}"></label>
   <label class="row" style="grid-column:1/-1;flex-wrap:nowrap"><input type="checkbox" id="rstreak" ${r.streak ? 'checked' : ''}> <span style="flex:1">Nhắc giữ chuỗi (20:30) nếu hôm đó chưa tập</span></label>
   <label class="row" style="grid-column:1/-1;flex-wrap:nowrap"><input type="checkbox" id="rskip" ${r.skipRest ? 'checked' : ''}> <span style="flex:1">Không nhắc vào ngày nghỉ của thử thách 30 ngày</span></label>
   <p class="sm" style="grid-column:1/-1" id="rinfo">${h(info)}</p>
   <p class="sm mut" style="grid-column:1/-1">Lời nhắc ghi sẵn hôm đó tập gì và dùng câu theo "Kiểu cổ vũ" (Bắc/Nam/miền Tây) ở mục Giọng đọc. Bấm vào thông báo sẽ mở app và đọc to câu cổ vũ. ${LN ? 'Thông báo báo đúng giờ kể cả khi đã tắt app.' : 'Bản web chỉ nhắc khi đang mở; bản APK nhắc đúng giờ kể cả khi tắt app.'}</p>
   <button class="btn" id="rtest" style="grid-column:1/-1">🔔 Thử thông báo (sau 5 giây)</button></div>`;
}
function bRemind() {
  const r = D.settings.remind, upd = () => { save(); scheduleReminders(); const e = $('#rinfo'); if (e) { const tmp = document.createElement('div'); tmp.innerHTML = remindCard(); e.textContent = tmp.querySelector('#rinfo').textContent; } };
  const m = $('#rmode'); if (!m) return;
  m.onchange = async () => { r.mode = m.value; if (LN && r.mode !== 'off') { try { await LN.requestPermissions(); } catch {} } else if (!LN && r.mode !== 'off' && 'Notification' in window && Notification.permission === 'default' && !inFrame) Notification.requestPermission().catch(() => {}); upd(); };
  $('#rtime').onchange = e => { D.goals.remind = e.target.value || '18:30'; upd(); };
  $('#rstreak').onchange = e => { r.streak = e.target.checked; upd(); };
  $('#rskip').onchange = e => { r.skipRest = e.target.checked; upd(); };
  $('#rtest').onclick = async () => { const t = pick(nudge().go), b = dayInfo(trainedToday() ? 1 : 0).text;
    if (LN) { try { const p = await LN.requestPermissions(); if (p.display !== 'granted') return toast('Chưa cho phép thông báo: vào Cài đặt Android → Ứng dụng → I-KHOE → Thông báo.');
      await LN.schedule({ notifications: [{ id: 1200, title: t, body: b, schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, channelId: 'skhoe-remind', smallIcon: 'ic_stat_skhoe', iconColor: '#E8361E', extra: { go: 'sum' } }] }); toast('Sẽ báo sau 5 giây'); } catch (e) { toast('Lỗi: ' + e.message); } }
    else { try { if (Notification.permission !== 'granted') await Notification.requestPermission(); setTimeout(() => { try { new Notification(t, { body: b, icon: 'icon-192.png' }); } catch {} say(t); }, 5000); toast('Sẽ báo sau 5 giây'); } catch { toast(t + ' ' + b); } } };
}

// ---------- Thu giọng thật ----------
const rv = { open: false, g: 'num', id: '', mic: null, seg: null, one: false, prev: '', msg: '', ids: new Set(), busy: false };
async function useVoice() { const s = D.settings; if (!s.voiceFrom) { await VC.loadBank(null); return; } if (!await VC.loadBank(s.voiceFrom)) { s.voiceFrom = ''; save(); } }
const rvGroups = () => VC.groups({ start: cheerBase('start'), mid: cheerBase('mid'), end: cheerBase('end') }, (D.settings.myCheer || []).map(x => x.t), Object.values(HM.HX).map(x => x.n));
const cheerBase = k => (CHEER[D.settings.dialect] || CHEER.bac)[k];
const rvG = () => { const a = rvGroups(); return a.find(g => g.id === rv.g) || a[0]; };
const rvNext = (g, from = '') => { const i = g.items.findIndex(x => x[0] === from); return ([...g.items.slice(i + 1), ...g.items.slice(0, i + 1)].find(x => !rv.ids.has(x[0])) || [''])[0]; };
async function rvOpen() { rv.ids = new Set(await V.voiceIds(PID)); await VC.loadBank(PID); rv.open = true; rv.id = ''; rv.msg = ''; render(); window.scrollTo(0, 0); }
function rvStop() { if (rv.mic) { rv.mic.close(); rv.mic = null; } rv.seg = null; }
function rvClose() { rvStop(); VC.stop(); rv.open = false; useVoice(); }
function vVoice() {
  const gs = rvGroups();
  return `<h1>Giọng thật của bạn</h1><button class="btn" id="rvBack">← Cài đặt</button>
   <p class="mut">Ngồi chỗ yên tĩnh, để máy cách miệng khoảng một gang tay. Bấm thu rồi đọc từng câu hiện ra, app tự nhận lúc bạn đọc xong và chuyển câu.</p>
   <div class="chips" id="rvg" role="group" aria-label="Nhóm câu">${gs.map(g => `<button class="chip" data-v="${g.id}" aria-pressed="${g.id === rv.g}"></button>`).join('')}</div>
   <div id="rvCard"></div>
   <h2 id="rvH"></h2><p class="sm mut" id="rvD"></p><div class="rvl" id="rvL"></div>
   ${rv.g === 'cheer' ? `<h2>Thêm câu của riêng bạn</h2><form id="rvAdd" class="card grid2"><label class="f" style="grid-column:1/-1">Câu nói<input id="rvTx" maxlength="80" required placeholder="Ví dụ: Cố lên con gái ơi!" autocomplete="off"></label><label class="f">Nói khi<select id="rvK"><option value="mid">Đang tập</option><option value="start">Bắt đầu</option><option value="end">Tập xong</option></select></label><button class="btn pri" style="align-self:end">Thêm câu</button></form>` : ''}
   <h2>Dùng khi tập</h2><div class="card"><label class="row" for="rvUse"><input type="checkbox" id="rvUse" ${D.settings.voiceFrom === PID ? 'checked' : ''}> App nói bằng giọng này</label>
    <label class="f" style="margin-top:10px">Câu nào chưa thu thì<select id="rvGap"><option value="tts" ${D.settings.voiceGap !== 'skip' ? 'selected' : ''}>Giọng máy đọc thay</option><option value="skip" ${D.settings.voiceGap === 'skip' ? 'selected' : ''}>Bỏ qua, không đọc</option></select></label>
    <div class="grid2" style="margin-top:10px"><button class="btn" id="rvTry">▶ Nghe thử</button><button class="btn danger" id="rvWipe">Xoá hết bản thu</button></div></div>
   <p class="sm mut">Bản thu mã hoá trên máy, không gửi đi đâu, và đi kèm khi bạn tạo tệp sao lưu. Chỉ thu giọng của người đồng ý.</p>`;
}
function rvPaint(flash) {
  const c = $('#rvCard'); if (!rv.open || !c) return; const g = rvG(), live = !!rv.mic;
  if (!g.items.some(x => x[0] === rv.id)) rv.id = rvNext(g) || g.items[0][0];
  const i = g.items.findIndex(x => x[0] === rv.id), it = g.items[i], ok = rv.ids.has(rv.id), left = g.items.filter(x => !rv.ids.has(x[0])).length, mine = (D.settings.myCheer || []).some(x => VC.norm(x.t) === rv.id);
  c.innerHTML = `<div class="card rv ${rv.id[0] === '#' ? 'num' : ''} ${flash ? 'ok' : live ? 'live' : ''}"><p class="pp-k">${live ? 'Đọc to' : `Câu ${i + 1}/${g.items.length}`}${ok && !live ? ' · đã thu ✓' : ''}</p><div class="rv-t">${h(it[1])}</div>${g.hint?.[it[0]] ? `<p class="sm mut">${h(g.hint[it[0]])}</p>` : ''}
    <div class="meter"><i id="rvM" style="width:0%"></i></div><p class="sm" id="rvS" role="status" style="min-height:22px">${h(rv.msg)}</p>
    ${live ? `<div class="grid2"><button class="btn" id="rvEnd">Xong câu này</button><button class="btn" id="rvSkip">Bỏ qua</button><button class="btn" id="rvAgain" ${rv.prev ? '' : 'disabled'}>Thu lại câu trước</button><button class="btn pri" id="rvPause">■ Dừng</button></div>`
      : `<button class="btn pri big" id="rvGo">● ${ok ? 'Thu lại câu này' : left > 1 ? `Bắt đầu thu (còn ${left} câu)` : 'Thu câu này'}</button>
       <div class="grid2" style="margin-top:8px"><button class="btn" id="rvPlay" ${ok ? '' : 'disabled'}>▶ Nghe</button><button class="btn danger" id="rvDel" ${ok || mine ? '' : 'disabled'}>Xoá${mine ? ' câu này' : ''}</button></div>
       <label class="btn wide" style="margin-top:8px">Dùng tệp âm thanh có sẵn<input type="file" id="rvF" accept="audio/*" hidden></label>`}</div>`;
  $('#rvH').textContent = `${g.n}: đã thu ${g.items.length - left}/${g.items.length}`; $('#rvD').textContent = g.d;
  rvGroups().forEach(x => { const b = $(`#rvg [data-v="${x.id}"]`), n = x.items.filter(y => rv.ids.has(y[0])).length; if (b) b.textContent = `${x.n} ${n === x.items.length ? '✓' : n + '/' + x.items.length}`; });
  $('#rvL').innerHTML = g.items.map(x => `<button data-id="${h(x[0])}" class="${rv.ids.has(x[0]) ? 'has' : ''}" aria-current="${x[0] === rv.id}">${h(x[1])}</button>`).join('');
  app.querySelectorAll('#rvL button').forEach(b => b.onclick = () => { if (rv.mic) return; rv.id = b.dataset.id; rv.msg = ''; rvPaint(); $('#rvCard').scrollIntoView({ block: 'center' }); if (rv.ids.has(rv.id)) VC.play([rv.id], D.settings.voiceVol); });
  const on = (q, f) => { const e = $(q); if (e) e.onclick = f; };
  on('#rvGo', rvStart); on('#rvPause', () => { rvStop(); rv.msg = ''; rvPaint(); });
  on('#rvEnd', () => { if (!rv.seg?.finish()) { rv.msg = 'Chưa nghe thấy tiếng, đọc to hơn một chút'; rvPaint(); } });
  on('#rvSkip', () => rvStep(true)); on('#rvAgain', () => { rv.id = rv.prev; rv.prev = ''; rv.seg.reset(600); rv.msg = ''; rvPaint(); });
  on('#rvPlay', () => VC.play([rv.id], D.settings.voiceVol));
  on('#rvDel', async () => { const id = rv.id; await VC.dropClip(PID, id); rv.ids.delete(id); if (mine) { D.settings.myCheer = D.settings.myCheer.filter(x => VC.norm(x.t) !== id); save(); rv.id = ''; } rv.msg = 'Đã xoá'; rvPaint(); });
  const f = $('#rvF'); if (f) f.onchange = async () => { const fl = f.files[0], id = rv.id; if (!fl) return; try { const a = await VC.decodeFile(fl); await rvSave(id, a.pcm, a.rate); rv.msg = 'Đã dùng tệp này'; } catch (e) { rv.msg = 'Không đọc được tệp: ' + e.message; } rvPaint(); };
}
async function rvSave(id, pcm, rate) {
  if (!await VC.saveClip(PID, id, pcm, rate)) return false; rv.ids.add(id);
  const num = rvGroups()[0]; if (!D.settings.voiceFrom && num.items.every(x => rv.ids.has(x[0]))) { D.settings.voiceFrom = PID; save(); const u = $('#rvUse'); if (u) u.checked = true; toast('Đã bật giọng của bạn khi tập'); }
  return true;
}
async function rvStart() {
  if (rv.mic || rv.busy) return; rv.busy = true; VC.stop(); rv.one = rv.ids.has(rv.id); rv.prev = '';
  try {
    const mic = await VC.openMic(ch => { if (!rv.seg) return; rv.seg.push(ch); const m = $('#rvM'); if (m) m.style.width = Math.min(100, rv.seg.level * 500) + '%'; const s = $('#rvS'); if (s && rv.seg.speaking) s.textContent = 'Đang nghe…'; });
    if (!rv.open || !$('#rvCard')) { mic.close(); return; }
    rv.mic = mic; rv.seg = new VC.Segmenter(mic.rate, async pcm => { const id = rv.id; rv.seg.reset(700);
      let ok = false; try { ok = await rvSave(id, pcm, mic.rate); } catch {} if (!rv.mic) { rvPaint(); return; }
      if (!ok) { rv.msg = 'Chưa rõ, đọc lại nhé'; rvPaint(); return; }
      rv.prev = id; rv.msg = '✓ Đã thu'; rvStep(false); });
    rv.msg = 'Bắt đầu đọc'; rvPaint(); $('#rvCard').scrollIntoView({ block: 'center' });
  } catch (e) { rvStop(); rv.msg = e.name === 'NotAllowedError' ? 'Chưa cho phép dùng micro. Mở cài đặt của app trong điện thoại, mục Quyền, rồi bật Micro.' : 'Không mở được micro: ' + e.message; rvPaint(); }
  finally { rv.busy = false; }
}
function rvStep(skip) {
  const g = rvG(), nx = rvNext(g, rv.id);
  if ((rv.one && !skip) || !nx || nx === rv.id) { rvStop(); rv.msg = nx ? '✓ Đã thu' : `Đã thu đủ nhóm ${g.n}`; rvPaint(true); return; }
  rv.one = false; rv.id = nx; rv.seg.reset(skip ? 400 : 700); if (skip) rv.msg = ''; rvPaint(!skip); if (!skip) setTimeout(() => $('.rv')?.classList.replace('ok', 'live'), 450);
}
function bVoice() {
  rvPaint();
  $('#rvBack').onclick = () => { rvClose(); render(); window.scrollTo(0, 0); };
  bindChips('#rvg .chip', v => { rvStop(); rv.g = v; rv.id = ''; rv.msg = ''; render(); });
  const ad = $('#rvAdd'); if (ad) ad.onsubmit = e => { e.preventDefault(); const t = $('#rvTx').value.trim(), id = VC.norm(t); if (!id) return;
    if (/\d/.test(id)) return toast('Hãy viết số bằng chữ'); if (rvG().items.some(x => x[0] === id)) return toast('Câu này đã có');
    rvStop(); D.settings.myCheer = [...(D.settings.myCheer || []), { k: $('#rvK').value, t }]; save(); rv.id = id; rv.msg = ''; render(); $('#rvCard').scrollIntoView({ block: 'center' }); };
  $('#rvUse').onchange = e => { if (e.target.checked && !rv.ids.size) { e.target.checked = false; return toast('Thu vài câu trước đã'); } D.settings.voiceFrom = e.target.checked ? PID : ''; save(); };
  $('#rvGap').onchange = e => { D.settings.voiceGap = e.target.value; save(); };
  $('#rvTry').onclick = () => { if (rv.mic) return; const c = cheerPool('mid').map(t => VC.matchPhrase(t, VC.has)).filter(Boolean), ids = ['1', '2', '3', '24', '35'].flatMap(t => VC.matchPhrase(t, VC.has) || []).concat(c.length ? pick(c) : []); ids.length ? VC.play(ids, D.settings.voiceVol) : toast('Thu vài số trước đã'); };
  $('#rvWipe').onclick = () => confirmDlg('Xoá hết bản thu giọng của hồ sơ này? Không thể hoàn tác.', async () => { rvStop(); await V.clearVoice(PID); rv.ids.clear(); await VC.loadBank(PID); if (D.settings.voiceFrom === PID) D.settings.voiceFrom = ''; save(); render(); });
}

// ---------- Cài đặt ----------
async function vSetAsync() {
  const vf = $('#svf'); if (vf) { const ix = await V.getIndex(); let o = '<option value="">Giọng máy</option>';
    for (const p of ix.profiles) { const n = (await V.voiceIds(p.id)).length; if (n) o += `<option value="${h(p.id)}" ${p.id === D.settings.voiceFrom ? 'selected' : ''}>Giọng thật của ${h(p.name)} (${n} câu)</option>`; }
    vf.innerHTML = o; }
  const el = $('#svn'); if (!el) return; let list = [];
  try {
    if (N) { const r = await N.voices(); list = (r.voices || []).map(v => ({ id: v.name, n: v.name + (v.network ? ' (cần mạng)' : '') + (v.installed === false ? ' (chưa tải)' : '') })); }
    else if ('speechSynthesis' in window) list = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('vi')).map(v => ({ id: v.name, n: v.name }));
  } catch {}
  el.innerHTML = `<option value="">Mặc định của máy</option>${list.map(v => `<option value="${h(v.id)}" ${v.id === D.settings.voiceName ? 'selected' : ''}>${h(v.n)}</option>`).join('')}`;
  const nt = $('#svnote'); if (nt) nt.textContent = list.length ? `Máy có ${list.length} giọng tiếng Việt. Thử từng giọng để chọn chất giọng ưng ý.` : 'Chưa thấy giọng tiếng Việt: mở Cài đặt của điện thoại, gõ "chuyển văn bản" vào ô tìm kiếm, mở mục Chuyển văn bản thành giọng nói (text-to-speech), chọn Google và tải giọng Tiếng Việt.';
}
const rng = (id, v, min, max, st) => `<input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}" style="width:100%">`;
function vSet() {
  if (rv.open) return vVoice();
  const s = D.settings, ix = PNAME;
  return `<h1>Cài đặt</h1>
  <h2>Hồ sơ: ${h(ix)}</h2>
  <div class="card grid2"><label class="f" style="grid-column:1/-1">Tên<input id="pn" value="${h(ix)}" maxlength="30"></label>
   <label class="f">Tuổi<input id="sa" inputmode="numeric" value="${s.profile.age}"></label><label class="f">Giới tính<select id="sx"><option ${s.profile.sex === 'Nam' ? 'selected' : ''}>Nam</option><option ${s.profile.sex === 'Nữ' ? 'selected' : ''}>Nữ</option></select></label>
   <label class="f">Chiều cao (cm)<input id="sh" inputmode="numeric" value="${s.profile.height}"></label><label class="f">Cân nặng (kg)<input id="sw" inputmode="decimal" value="${s.profile.weight}"></label>
   <button class="btn" id="pswitch">Đổi người tập</button><button class="btn" id="pdel" style="color:var(--dan)">Xoá hồ sơ này</button></div>
  ${remindCard()}
  <h2>Giọng đọc</h2>
  <div class="card"><div class="row"><label class="row grow" for="sv"><input type="checkbox" id="sv" ${s.voice ? 'checked' : ''}> Bật giọng đọc</label><button class="btn" id="tv">Nghe thử</button></div>
   <p class="sm mut">Muốn vẫn nghe cổ vũ, lỗi tư thế và hết giờ nghỉ nhưng không đọc số thì tắt riêng ở đây:</p>${voiceChips()}
   <label class="f" style="margin-top:8px">App nói bằng<select id="svf"><option value="">Giọng máy</option></select></label>
   <button class="btn pri wide" id="rvOpen" style="margin-top:10px">🎙 Thu giọng thật của bạn</button>
   <p class="sm mut">Bạn đọc số đếm và câu cổ vũ một lần, app dùng đúng giọng bạn khi tập. Bản thu nằm trên máy, được mã hoá.</p>
   <div class="grid2" style="margin-top:8px"><label class="f">Âm lượng: <b id="svv">${Math.round(s.voiceVol * 100)}%</b>${rng('svol', s.voiceVol, 0.1, 1, 0.05)}</label><label class="f">Tốc độ: <b id="srv">${s.voiceRate}</b>${rng('srate', s.voiceRate, 0.6, 1.6, 0.05)}</label>
   <label class="f">Cao độ giọng: <b id="spv">${s.voicePitch}</b>${rng('spitch', s.voicePitch, 0.6, 1.6, 0.05)}</label>
   <label class="f">Kiểu cổ vũ<select id="sdi"><option value="bac" ${s.dialect === 'bac' ? 'selected' : ''}>Miền Bắc</option><option value="nam" ${s.dialect === 'nam' ? 'selected' : ''}>Miền Nam</option><option value="tay" ${s.dialect === 'tay' ? 'selected' : ''}>Miền Tây (vui tính)</option></select></label>
   <label class="f" style="grid-column:1/-1">Giọng máy<select id="svn"><option>Đang tải…</option></select></label></div>
   <p class="sm mut" id="svnote"></p>
   <p class="sm mut">Âm lượng ở đây là so với âm lượng nhạc của máy; muốn to hơn nữa thì tăng nút âm lượng của điện thoại. "Kiểu cổ vũ" đổi câu nói theo vùng miền (cứ 5 rep có 1 câu). Chất giọng Bắc/Nam thật sự phụ thuộc giọng đọc mà máy có; Google thường chỉ có vài giọng tiếng Việt.</p></div>
  <h2>Độ nhạy khi đếm</h2>
  <div class="card grid2"><label class="f">Chống đẩy (khoảng cách): <b id="ssv">${s.sens}</b>/5${rng('ssens', s.sens, 1, 5, 1)}</label><label class="f">Hít xà, treo xà, chấm kỹ thuật: <b id="sav">${s.aiSens}</b>/5${rng('saisens', s.aiSens, 1, 5, 1)}</label>
   <label class="f" style="grid-column:1/-1">Nguồn đo khi đếm theo khoảng cách<select id="sds"><option value="auto" ${s.distSrc === 'auto' ? 'selected' : ''}>Khoảng cách tới mặt, camera trước (khuyên dùng)</option>${isNative ? `<option value="light" ${s.distSrc === 'light' ? 'selected' : ''}>Cảm biến ánh sáng</option><option value="prox" ${s.distSrc === 'prox' ? 'selected' : ''}>Cảm biến tiệm cận (chỉ khi ngực sát máy)</option>` : ''}<option value="cam" ${s.distSrc === 'cam' ? 'selected' : ''}>Camera trước, đo độ che sáng</option></select></label>
   <p class="sm mut" style="grid-column:1/-1">Số càng cao càng dễ tính rep (nhạy hơn), nhưng dễ đếm nhầm hơn. Đếm thiếu thì tăng lên 4–5; đếm thừa thì giảm.</p></div>
  <div class="card grid2"><label class="f">Nghỉ giữa set mặc định (giây)<input id="sr" inputmode="numeric" value="${s.rest}"></label>
   <label class="f">Bộ xử lý AI<select id="sdl"><option value="CPU" ${s.delegate !== 'GPU' ? 'selected' : ''}>CPU (ổn định, khuyên dùng)</option><option value="GPU" ${s.delegate === 'GPU' ? 'selected' : ''}>GPU (nhanh hơn, có thể sai)</option></select></label><label class="f">Mức xử lý<select id="spf">${[['auto', 'Tự động'], ['light', 'Nhẹ (đỡ nóng, đỡ pin)'], ['full', 'Đầy đủ']].map(([k, n]) => `<option value="${k}" ${(s.perf || 'auto') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="f">Thông tin chẩn đoán<select id="sdg"><option value="1" ${s.diag !== false ? 'selected' : ''}>Hiện</option><option value="0" ${s.diag === false ? 'selected' : ''}>Ẩn</option></select></label></div>
  <h2>Cấu hình máy này</h2>
  <div class="card"><table id="devT"><tbody><tr><td>Đang đọc…</td></tr></tbody></table>
   <div class="grid2" style="margin-top:10px"><button class="btn ai" id="bench">Đo tốc độ AI</button><button class="btn" id="devCp">Sao chép</button>${N ? '<button class="btn" id="appSet" style="grid-column:1/-1">Mở cài đặt pin và thông báo của app</button>' : ''}</div>
   <p class="sm mut" id="benchO">Đo khoảng 10–30 giây, dùng hình vẽ sẵn, không mở camera.</p>
   ${N ? '<p class="sm mut">Máy OPPO hay tắt app chạy nền để tiết kiệm pin. Nếu lời nhắc tập không báo: bấm nút trên, vào mục sử dụng pin và cho phép hoạt động nền (background activity).</p>' : ''}</div>
  <h2>Màn chính và AI</h2>
  <div class="card"><button class="btn wide" data-go="cau">Câu truyền động lực</button><button class="btn wide" data-go="nho" style="margin-top:10px">Lời dặn và bộ nhớ AI</button></div>
  <h2>Trợ lý AI (tuỳ chọn)</h2>
  <div class="card"><p class="sm">Bản tổng hợp hằng ngày ở trang Thống kê luôn chạy trên máy, không cần mạng. Mục "AI nhận xét" dùng Google Gemini (gói miễn phí) với khoá API của chính bạn.</p>
   <ol class="sm"><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey</a>, đăng nhập Google, bấm "Create API key".</li><li>Sao chép khoá, dán vào ô dưới, bấm "Lưu và kiểm tra".</li></ol>
   <form id="gk" class="row"><input id="gkey" type="password" class="grow" placeholder="${s.gemKey ? 'Đã lưu khoá (dán khoá mới để thay)' : 'Khoá API Gemini'}" autocomplete="off" aria-label="Khoá API Gemini"><button class="btn pri">Lưu và kiểm tra</button></form>
   <p class="sm mut" id="gkst">${s.gemKey ? 'Đã có khoá' + (s.gemModel ? ' · phân tích: ' + h(s.gemModel) + (s.gemLite ? ' · tính nhanh: ' + h(s.gemLite) : '') : '') : 'Chưa có khoá.'}</p>${s.gemKey ? '<button class="btn" id="gdel">Xoá khoá</button>' : ''}
   <p class="note">Khi bạn bấm nút AI, app gửi số liệu tóm tắt (tuổi, giới tính, cân nặng, buổi tập, RPE, calo, và bước chân, nhịp tim, giấc ngủ nếu đã nối đồng hồ), không gửi tên, ảnh, vị trí hay Ghi chú. Theo <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">điều khoản Gemini API</a>, nội dung gửi qua gói miễn phí có thể được Google dùng để cải thiện sản phẩm và có thể được người xem xét. Khoá được lưu mã hoá trên máy.</p></div>
  <h2>Sao lưu và chuyển sang máy mới</h2>
  <div class="card"><p class="sm">Tạo tệp sao lưu cho hồ sơ <b>${h(ix)}</b>, mã hoá AES-256-GCM bằng mật khẩu riêng (tối thiểu 10 ký tự). Trên máy mới: cài I-KHOE, tạo hồ sơ, rồi nhập tệp và mật khẩu. Không ai đọc được tệp nếu không có mật khẩu.</p>
   <form id="ex" class="row"><input id="xp" type="password" minlength="10" required placeholder="Mật khẩu sao lưu" aria-label="Mật khẩu sao lưu" class="grow" autocomplete="new-password"><button class="btn pri">Tạo tệp</button></form>
   <div id="exOut"></div>
   <form id="im" class="grid2" style="margin-top:12px"><label class="f">Tệp sao lưu<input type="file" id="if" accept=".json,.bu,application/json"></label><label class="f">hoặc dán nội dung<textarea id="it" rows="2"></textarea></label><label class="f">Mật khẩu<input id="ip" type="password" required></label><button class="btn">Khôi phục vào hồ sơ này</button></form></div>
  <h2>Quyền riêng tư</h2>
  <div class="card sm"><ul><li>Không cần PIN hay vân tay: mở app là tập. Đổi lại, ai cầm được điện thoại đang mở khoá cũng xem được dữ liệu trong app. Hãy dùng khoá màn hình của điện thoại.</li><li>Dữ liệu từng hồ sơ nằm trên máy, mã hoá AES-256-GCM bằng ${isNative ? 'khoá trong Android Keystore (chip bảo mật của máy)' : 'khoá không xuất được của trình duyệt'}. Android không sao lưu dữ liệu app này ra ngoài.</li><li>Không máy chủ, không tài khoản, không quảng cáo, không theo dõi. Ảnh camera chỉ xử lý trong bộ nhớ, không ghi lại. Micro chỉ mở khi bạn bấm thu giọng; bản thu mã hoá trên máy.</li></ul>
   <button class="btn" id="wipe" style="color:var(--dan)">Xoá toàn bộ dữ liệu của mọi hồ sơ</button></div>
  <h2>Giới thiệu</h2>
  <div class="card sm"><p>I-KHOE ${isNative ? 'bản app Android' : 'bản web'}. Nhận diện tư thế: <a href="https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js" target="_blank" rel="noopener noreferrer">MediaPipe Pose Landmarker</a> và Face Detector (Google), chạy trên máy.</p>
   <p>Đồng hồ: bước chân, giấc ngủ, nhịp tim, bài tập đọc từ Health Connect (chỉ đọc, lưu trên máy). Buổi chạy nhập tay hoặc nhập tệp GPX/TCX.</p></div>`;
}
// Bảng cấu hình: đọc ngay trên máy, chỉ hiện trên màn hình, không gửi đi đâu.
async function devRows() {
  const i = await devInfo(), wv = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1];
  const R = [['Phiên bản I-KHOE', i?.app], ['Máy', i?.model], ['Android', i ? `${i.release} (API ${i.sdk})` : (navigator.userAgent.match(/Android ([\d.]+)/) || [])[1]], ['Chip (SoC)', i?.soc], ['Nhân CPU', navigator.hardwareConcurrency],
    ['RAM', i?.ramMb ? num(i.ramMb / 1024, 1) + ' GB' : navigator.deviceMemory ? `khoảng ${navigator.deviceMemory} GB` : ''], ['Màn hình', `${Math.round(screen.width * devicePixelRatio)} × ${Math.round(screen.height * devicePixelRatio)}`],
    ['WebView (bộ hiển thị)', wv], ['Cảm biến ánh sáng', i ? (i.light ? i.lightName || 'Có' : 'Không có') : ''], ['Cảm biến tiệm cận', i ? (i.proximity ? i.proxName || 'Có' : 'Không có') : ''],
    ['AI xử lý 1 hình', aiMs() ? aiMs() + ' ms' : 'chưa đo'], ['Mức xử lý đang dùng', lightMode() ? 'Nhẹ' : 'Đầy đủ']];
  return R.filter(x => x[1]);
}
async function showDev() { const R = await devRows(), t = $('#devT'); if (t) t.innerHTML = `<tbody>${R.map(([k, v]) => `<tr><td class="mut">${h(k)}</td><td><b>${h(v)}</b></td></tr>`).join('')}</tbody>`; }
async function benchAI() {
  const o = $('#benchO'), b = $('#bench'), put = t => { o.textContent = t; }; b.disabled = true;
  const c = document.createElement('canvas'); c.width = 480; c.height = 360; const g = c.getContext('2d', { willReadFrequently: true }), res = {};
  try {
    for (const d of ['CPU', 'GPU']) {
      put(`Đang đo ${d}…`); P.resetPose(); await loadPose(null, d); if (P.delegateUsed !== d) continue;
      const a = [];
      for (let k = 0; k < 20; k++) { if (!b.isConnected) return; g.fillStyle = '#889'; g.fillRect(0, 0, 480, 360); g.fillStyle = '#432'; g.beginPath(); g.arc(240 + k, 80, 30, 0, 7); g.fill(); g.fillRect(200 + k, 115, 80, 200);
        const t = performance.now(); P.detect(c, t); a.push(performance.now() - t); await new Promise(r => setTimeout(r, 5)); }
      res[d] = a.slice(5).sort((x, y) => x - y)[7]; // trung vị, bỏ 5 hình đầu
    }
    put('Đang đo nhận diện khuôn mặt…'); P.resetPose(); await F.loadFace(); const fa = [];
    for (let k = 0; k < 20; k++) { if (!b.isConnected) return; const t = performance.now(); F.detectFace(c, t, false); fa.push(performance.now() - t); await new Promise(r => setTimeout(r, 5)); }
    const fms = fa.slice(5).sort((x, y) => x - y)[7];
    const use = D.settings.delegate === 'GPU' && res.GPU ? 'GPU' : 'CPU'; if (res[use]) setAiMs(res[use]);
    put(`Khuôn mặt (đếm chống đẩy): ${num(fms)} ms mỗi hình. Cả người (hít xà, treo xà): CPU ${num(res.CPU)} ms mỗi hình. GPU: ${res.GPU ? num(res.GPU) + ' ms mỗi hình' : 'máy không chạy được'}. ` + (res.GPU && res.GPU < res.CPU * 0.6 ? 'GPU nhanh hơn rõ, bạn có thể thử chọn GPU ở mục Bộ xử lý AI; nếu đếm sai thì đổi lại CPU.' : 'Nên giữ CPU.'));
    showDev();
  } catch (e) { put('Không đo được: ' + e.message); } finally { P.resetPose(); F.resetFace(); b.disabled = false; }
}
async function renameProfile(name) { const ix = await V.getIndex(), p = ix.profiles.find(x => x.id === PID); if (p) { p.name = name; await V.setIndex(ix); PNAME = name; } }
async function geminiModels(key) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
  if (!r.ok) throw new Error(r.status === 400 || r.status === 403 ? 'Khoá không hợp lệ' : 'Lỗi ' + r.status);
  const j = await r.json(); const ms = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
  const ok = m => !/(image|tts|live|audio|thinking|exp|preview|robotics|embedding|latest)/.test(m);
  const score = m => +((m.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const best = xs => xs.sort((a, b) => score(b) - score(a))[0];
  const main = best(ms.filter(m => /flash/.test(m) && !/lite/.test(m) && ok(m))) || ms.find(m => /flash/.test(m)) || ms[0];
  const lite = best(ms.filter(m => /flash-lite/.test(m) && ok(m))) || '';
  return { main, lite };
}
function bSet() {
  if (rv.open) return bVoice();
  vSetAsync(); bRemind(); bindVoiceChips(); const s = D.settings;
  const lbl = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  $('#pn').onchange = e => { const v = e.target.value.trim(); if (v) renameProfile(v).then(() => toast('Đã đổi tên')); };
  $('#sh').onchange = e => { s.profile.height = +e.target.value || s.profile.height; save(); };
  $('#sw').onchange = e => { s.profile.weight = +e.target.value.replace(',', '.') || s.profile.weight; save(); };
  $('#pswitch').onclick = async () => { await saveNow(); pickProfile(); };
  $('#pdel').onclick = () => confirmDlg(`Xoá hồ sơ "${PNAME}" và toàn bộ dữ liệu của hồ sơ này? Không thể hoàn tác.`, async () => { await V.deleteProfile(PID); D = null; PID = null; lockScreen(); });
  $('#sv').onchange = e => { s.voice = e.target.checked; save(); };
  $('#rvOpen').onclick = rvOpen;
  $('#svf').onchange = async e => { s.voiceFrom = e.target.value; save(); await useVoice(); const o = s.voice; s.voice = true; say(`1. 2. 3. ${cheer('mid')}`); s.voice = o; };
  $('#tv').onclick = () => { const o = s.voice; s.voice = true; say(`1. 2. 3. 4. 5. ${cheer('mid')}`); s.voice = o; };
  $('#svol').oninput = e => { s.voiceVol = +e.target.value; lbl('#svv', Math.round(s.voiceVol * 100) + '%'); save(); };
  $('#srate').oninput = e => { s.voiceRate = +e.target.value; lbl('#srv', s.voiceRate); save(); };
  $('#spitch').oninput = e => { s.voicePitch = +e.target.value; lbl('#spv', s.voicePitch); save(); };
  $('#sdi').onchange = e => { s.dialect = e.target.value; save(); const o = s.voice; s.voice = true; say(cheer('mid')); s.voice = o; };
  $('#svn').onchange = e => { s.voiceName = e.target.value; save(); tts('Xin chào, mình là giọng đọc này.'); };
  $('#ssens').oninput = e => { s.sens = +e.target.value; lbl('#ssv', s.sens); save(); };
  $('#saisens').oninput = e => { s.aiSens = +e.target.value; lbl('#sav', s.aiSens); save(); };
  $('#sds').onchange = e => { s.distSrc = e.target.value; save(); };
  $('#sr').onchange = e => { s.rest = Math.max(10, +e.target.value || 120); save(); };
  $('#sdl').onchange = e => { s.delegate = e.target.value; P.resetPose(); try { localStorage.removeItem(AIMS); } catch {} save(); showDev(); toast('Đã đổi bộ xử lý AI'); };
  $('#spf').onchange = e => { s.perf = e.target.value; save(); showDev(); };
  showDev(); $('#bench').onclick = benchAI;
  $('#devCp').onclick = async () => { const t = (await devRows()).map(x => x.join(': ')).join('\n'); navigator.clipboard.writeText(t).then(() => toast('Đã sao chép'), () => toast('Không sao chép được')); };
  const as = $('#appSet'); if (as) as.onclick = () => N.openAppSettings().catch(e => toast(e.message));
  $('#sdg').onchange = e => { s.diag = e.target.value === '1'; save(); };
  $('#sa').onchange = e => { s.profile.age = +e.target.value || 40; save(); };
  $('#sx').onchange = e => { s.profile.sex = e.target.value; save(); };
  $('#gk').onsubmit = async e => { e.preventDefault(); const k = $('#gkey').value.trim() || s.gemKey; if (!k) return; lbl('#gkst', 'Đang kiểm tra…');
    try { const m = await geminiModels(k); s.gemKey = k; s.gemModel = m.main; s.gemLite = m.lite; await saveNow(); $('#gkey').value = ''; lbl('#gkst', 'Khoá dùng được · phân tích: ' + m.main + (m.lite ? ' · tính nhanh: ' + m.lite : '')); }
    catch (err) { lbl('#gkst', 'Không dùng được khoá: ' + err.message); } };
  const gd = $('#gdel'); if (gd) gd.onclick = () => { s.gemKey = ''; s.gemModel = ''; s.gemLite = undefined; save(); render(); };
  $('#ex').onsubmit = async e => { e.preventDefault(); const txt = await V.exportBackup({ ...D, settings: { ...D.settings, gemKey: '', voiceFrom: '' }, _voice: await V.allVoice(PID), _quote: await V.allQuotes(PID) }, $('#xp').value); $('#xp').value = '';
    const name = `ikhoe-saoluu-${dkey(Date.now())}.json`; let dl = false;
    let where = ''; if (N) { try { where = (await N.saveFile({ name, text: txt })).path; dl = true; } catch (e) { toast(e.message); } }
    else try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); dl = !inFrame; } catch {}
    $('#exOut').innerHTML = `<p class="sm">${dl ? 'Đã lưu tệp ' + h(where || name) + '. ' : ''}${txt.length > 1e6 ? `Tệp có kèm giọng thu, nặng ${num(txt.length / 1048576, 1)} MB.</p>` : `Bạn cũng có thể sao chép nội dung đã mã hoá:</p><div class="row"><button class="btn" id="cpy">Sao chép</button><span class="sm mut">${num(txt.length / 1024, 1)} KB</span></div>`}`;
    if ($('#cpy')) $('#cpy').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Đã sao chép'), () => toast('Không sao chép được')); };
  $('#im').onsubmit = async e => { e.preventDefault(); try { const f = $('#if').files[0]; const txt = f ? await f.text() : $('#it').value.trim(); const obj = await V.importBackup(txt, $('#ip').value);
      confirmDlg(`Khôi phục sẽ thay dữ liệu hồ sơ "${PNAME}" bằng bản sao lưu (${obj.sessions?.length || 0} buổi đếm, ${obj.gym?.length || 0} buổi gym, ${obj.runs?.length || 0} buổi chạy). Tiếp tục?`, async () => {
        const vo = obj._voice || {}, qo = obj._quote || {}; delete obj._voice; delete obj._quote; D = merge(obj); D.settings.voiceFrom = '';
        if (Object.keys(vo).length) { await V.clearVoice(PID); for (const [k, r] of Object.entries(vo)) await V.putVoice(PID, k, r); D.settings.voiceFrom = PID; }
        await V.clearQuotes(PID); for (const [k, r] of Object.entries(qo)) await V.putQuote(PID, k, r);
        await saveNow(); K.motOpen(); await useVoice(); toast('Đã khôi phục'); render(); }); }
    catch { toast('Sai mật khẩu hoặc tệp hỏng'); } };
  $('#wipe').onclick = () => confirmDlg('Xoá vĩnh viễn dữ liệu của MỌI hồ sơ trên máy này? Không thể hoàn tác.', async () => { await V.wipeAll(); D = null; PID = null; lockScreen(); });
}
function confirmDlg(msg, ok) {
  const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = `<div class="in" role="dialog" aria-modal="true"><p>${h(msg)}</p><div class="row" style="margin-top:12px"><button class="btn grow" data-x>Thôi</button><button class="btn pri grow" data-ok>Đồng ý</button></div></div>`;
  document.body.append(d); d.querySelector('[data-x]').onclick = () => d.remove(); d.querySelector('[data-ok]').onclick = () => { d.remove(); ok(); }; d.onclick = e => { if (e.target === d) d.remove(); };
}

// ---------- Khởi động ----------
if (!isNative && 'serviceWorker' in navigator && !inFrame && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if ('speechSynthesis' in window) speechSynthesis.getVoices();
ready.then(lockScreen).catch(e => { app.innerHTML = `<p style="padding:20px">Không khởi động được: ${h(e.message)}</p>`; });
}

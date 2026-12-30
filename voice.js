// I-KHOE — Giọng thật: người dùng tự thu số đếm và câu nói, app ghép các đoạn thu lại thành câu.
// Bản thu là PCM 16-bit một kênh, mã hoá bằng khoá máy trong store.js, không gửi đi đâu.
import * as V from './store.js';

// ---------- Tách câu thành các đoạn đã thu ----------
export const norm = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}.,\s]/gu, ' ').replace(/(\d)([.,])(?=\d)/g, '$1\u0001$2').replace(/(?<!\u0001)[.,]/g, ' ').replace(/\u0001/g, '').replace(/\s+/g, ' ').trim();
// Số được ghép từ ít đoạn nhất: 24 = "hai mươi" + "bốn", 135 = "một" + "trăm" + "ba mươi" + "lăm"
export function numParts(n) {
  if (!Number.isInteger(n) || n < 0 || n > 999) return null;
  if (n <= 20) return ['#' + n];
  if (n < 100) { const u = n % 10, t = n - u; return u ? ['#' + t, u === 1 ? 'mốt' : u === 5 ? 'lăm' : '#' + u] : ['#' + t]; }
  const r = n % 100; return ['#' + Math.floor(n / 100), 'trăm', ...(r === 0 ? [] : r < 10 ? ['linh', '#' + r] : numParts(r))];
}
function tokenParts(w) {
  if (/^\d{1,3}$/.test(w)) return numParts(+w);
  const m = w.match(/^(\d{1,3}),(\d{1,2})$/); if (!m) return null; // số lẻ kiểu Việt: 2,35
  return [...numParts(+m[1]), 'phẩy', ...(m[2].length === 2 && m[2][0] !== '0' ? numParts(+m[2]) : [...m[2]].map(d => '#' + d))];
}
// has(id): đã có đoạn thu chưa. Trả về danh sách đoạn, hoặc null nếu câu có chữ chưa thu.
export function matchPhrase(text, has) {
  const ws = norm(text).split(' ').filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    let hit = 0;
    for (let j = Math.min(ws.length, i + 24); j > i; j--) { const k = ws.slice(i, j).join(' '); if (has(k)) { out.push(k); hit = j - i; break; } }
    if (!hit) { const p = tokenParts(ws[i]); if (!p || !p.every(has)) return null; out.push(...p); hit = 1; }
    i += hit;
  }
  return out;
}
// Chia theo câu để biết phần nào đọc được bằng giọng thật
export function planSpeech(text, has) {
  const whole = matchPhrase(text, has); if (whole) return { clips: whole, full: true };
  const clips = []; for (const s of String(text).split(/[.!?:]+(?:\s+|$)/)) { if (!norm(s)) continue; const m = matchPhrase(s, has); if (m) clips.push(...m); }
  return { clips, full: false };
}

// ---------- Tự nhận ra lúc bắt đầu nói và lúc nói xong ----------
export class Segmenter {
  constructor(rate, onDone, endMs = 650) { this.rate = rate; this.onDone = onDone; this.endMs = endMs; this.noise = 0.004; this.reset(); }
  reset(waitMs = 350) { this.pre = []; this.buf = null; this.hot = 0; this.quiet = 0; this.voiced = 0; this.skip = waitMs; this.level = 0; }
  get speaking() { return !!this.buf; }
  push(chunk) { // Float32Array
    const ms = chunk.length / this.rate * 1000; let e = 0; for (const x of chunk) e += x * x; const rms = Math.sqrt(e / chunk.length); this.level = rms;
    if (this.skip > 0) { this.skip -= ms; return; }
    const on = Math.max(0.01, this.noise * 3), loud = rms > (this.buf ? on * 0.6 : on);
    if (!this.buf) {
      if (!loud) this.noise = this.noise * 0.9 + rms * 0.1; else this.noise = Math.min(this.noise * 1.01, 0.05);
      this.pre.push(chunk); this.hot = loud ? this.hot + ms : 0;
      if (this.hot >= 60) { this.buf = this.pre; this.pre = []; this.voiced = this.hot; this.quiet = 0; }
      else while (this.pre.length * ms > 300) this.pre.shift();
      return;
    }
    this.buf.push(chunk); if (loud) { this.voiced += ms; this.quiet = 0; } else this.quiet += ms;
    if (this.quiet >= this.endMs || this.buf.length * ms > 9000) this.finish();
  }
  finish() { // cũng dùng khi người dùng bấm "Xong câu này" ở nơi ồn
    const b = this.buf, v = this.voiced; this.reset(); if (!b || v < 100) return false;
    const pcm = new Float32Array(b.reduce((a, c) => a + c.length, 0)); let o = 0; for (const c of b) { pcm.set(c, o); o += c.length; }
    this.onDone(pcm); return true;
  }
}
// Cắt khoảng lặng hai đầu, đưa các đoạn về cùng độ to, làm mềm đầu và cuối để không nghe tiếng "tách"
export function tidy(pcm, rate) {
  const w = Math.max(1, Math.round(rate * 0.01)), lv = [];
  for (let i = 0; i + w <= pcm.length; i += w) { let e = 0; for (let j = i; j < i + w; j++) e += pcm[j] * pcm[j]; lv.push(Math.sqrt(e / w)); }
  const mx = Math.max(0, ...lv); if (mx < 0.003) return null;
  const th = mx * 0.07; let a = lv.findIndex(x => x > th), b = lv.length - 1; while (b > a && lv[b] <= th) b--;
  a = Math.max(0, a - 4) * w; b = Math.min(pcm.length, (b + 10) * w); const out = pcm.slice(a, b);
  let e = 0, c = 0, pk = 0; for (const x of out) { const y = Math.abs(x); if (y > pk) pk = y; if (y > mx * 0.1) { e += x * x; c++; } }
  const g = Math.min(0.17 / Math.sqrt(e / Math.max(1, c)), 0.97 / pk), f = Math.min(out.length >> 1, Math.round(rate * 0.008));
  for (let i = 0; i < out.length; i++) out[i] *= g * Math.min(1, i / f, (out.length - 1 - i) / f);
  return out;
}

// ---------- Kho đoạn thu và phát lại ----------
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
export const toRec = (pcm, r) => { const a = new Int16Array(pcm.length); for (let i = 0; i < a.length; i++) a[i] = Math.max(-1, Math.min(1, pcm[i])) * 32767; return { r, d: b64(new Uint8Array(a.buffer)) }; };
let ctx = null, gain = null, bank = new Map(), owner = null, live = [], endAt = 0;
function audio() { if (!ctx) { ctx = new AudioContext(); gain = ctx.createGain(); gain.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx; }
function toBuf(rec) { const u = Uint8Array.from(atob(rec.d), c => c.charCodeAt(0)), a = new Int16Array(u.buffer), b = audio().createBuffer(1, Math.max(1, a.length), rec.r), f = b.getChannelData(0); for (let i = 0; i < a.length; i++) f[i] = a[i] / 32768; return b; }
export const bankOwner = () => owner;
export const has = id => bank.has(id);
export async function loadBank(pid) {
  const m = new Map(); if (pid) for (const [id, rec] of Object.entries(await V.allVoice(pid))) { try { m.set(id, toBuf(rec)); } catch {} }
  bank = m; owner = pid || null; return m.size;
}
export async function saveClip(pid, id, pcm, rate) {
  const t = tidy(pcm, rate); if (!t || t.length < rate * 0.08) return false;
  const rec = toRec(t, rate); await V.putVoice(pid, id, rec); if (owner === pid) bank.set(id, toBuf(rec)); return true;
}
export async function dropClip(pid, id) { await V.delVoice(pid, id); if (owner === pid) bank.delete(id); }
export const remaining = () => ctx ? Math.max(0, endAt - ctx.currentTime) : 0;
export function stop() { live.forEach(s => { try { s.stop(); } catch {} }); live = []; endAt = 0; }
export function play(ids, vol = 1, queue = false) {
  const c = audio(); if (!queue) stop(); gain.gain.value = vol;
  let t = Math.max(c.currentTime + 0.01, endAt);
  for (const id of ids) { const b = bank.get(id); if (!b) continue; const s = c.createBufferSource(); s.buffer = b; s.connect(gain); s.start(t); live.push(s); s.onended = () => { live = live.filter(x => x !== s); }; t += Math.max(0.05, b.duration - 0.04); }
  endAt = t; return t - c.currentTime;
}

/** Phát một bản ghi lẻ (câu truyền động lực). done chạy khi phát hết hoặc bị dừng. */
export function playRec(rec, vol, done) {
  const c = audio(); stop(); gain.gain.value = vol; const s = c.createBufferSource(); s.buffer = toBuf(rec); s.connect(gain); live.push(s);
  s.onended = () => { live = live.filter(x => x !== s); done(); }; s.start(); endAt = c.currentTime + s.buffer.duration;
}

// ---------- Micro ----------
export async function openMic(onChunk) {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 } });
  let mc; try { mc = new AudioContext({ sampleRate: 24000 }); mc.createMediaStreamSource(st).disconnect(); } catch { try { mc?.close(); } catch {} mc = new AudioContext(); }
  const src = mc.createMediaStreamSource(st), pr = mc.createScriptProcessor(1024, 1, 1);
  pr.onaudioprocess = e => onChunk(new Float32Array(e.inputBuffer.getChannelData(0)));
  src.connect(pr); pr.connect(mc.destination); if (mc.state !== 'running') await mc.resume();
  return { rate: mc.sampleRate, close() { pr.onaudioprocess = null; try { src.disconnect(); pr.disconnect(); } catch {} st.getTracks().forEach(t => t.stop()); mc.close().catch(() => {}); } };
}
// Nhập tệp âm thanh có sẵn (thu ở app khác, hoặc tạo bằng dịch vụ nhân bản giọng)
export async function decodeFile(file) {
  const b = await audio().decodeAudioData(await file.arrayBuffer()), o = new Float32Array(b.length);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < o.length; i++) o[i] += d[i] / b.numberOfChannels; }
  if (b.duration > 15) throw new Error('Tệp dài quá 15 giây, hãy cắt mỗi câu một tệp');
  const oc = new OfflineAudioContext(1, Math.ceil(b.duration * 24000), 24000), m = oc.createBuffer(1, o.length, b.sampleRate); m.copyToChannel(o, 0);
  const s = oc.createBufferSource(); s.buffer = m; s.connect(oc.destination); s.start(); return { pcm: (await oc.startRendering()).getChannelData(0), rate: 24000 };
}

// ---------- Danh sách câu cần thu ----------
const nums = [...Array.from({ length: 20 }, (_, i) => i + 1), 30, 40, 50, 60, 70, 80, 90].map(n => ['#' + n, String(n)]);
const P = a => a.map(t => [norm(t), t]);
export function groups(cheers, custom, moves) {
  const uniq = a => { const s = new Set(); return a.filter(x => x[0] && !s.has(x[0]) && s.add(x[0])); };
  return [
    { id: 'num', n: 'Số đếm', d: 'Nên thu trước. Từ 27 số và 3 chữ ghép, app tự ghép được mọi số từ 1 đến 999.', items: [...nums, ...P(['mốt', 'lăm', 'trăm'])], hint: { mốt: 'như trong "hai mươi mốt"', lăm: 'như trong "hai mươi lăm"', trăm: 'như trong "một trăm"' } },
    { id: 'cheer', n: 'Câu cổ vũ', d: 'Nói đúng kiểu của bạn. Có thể thêm câu riêng ở dưới.', items: uniq(P([...cheers.start, ...cheers.mid, ...cheers.end, ...custom])) },
    { id: 'count', n: 'Kết quả và lỗi tư thế', d: 'Dùng khi đếm rep và tập gym.', items: P(['Xong', 'rep', 'lần', 'giây', 'Treo', 'Điểm', 'Chưa đủ sâu', 'Võng lưng', 'Mông quá cao', 'Quá nhanh', 'Cằm chưa qua xà', 'Đu người lấy đà', 'Hết giờ nghỉ', 'Vào set tiếp theo', 'Kỷ lục mới', 'Chưa thấy mặt']) },
    { id: 'home', n: 'Tập tại nhà', d: 'Lời dẫn và tên động tác.', items: uniq(P(['Chuẩn bị', 'Bài đầu tiên', 'Tiếp theo', 'Nghỉ', 'Bắt đầu', 'Đổi bên', 'Xong buổi tập', 'Kiểm tra', 'lâu nhất có thể', 'Bấm bắt đầu khi vào tư thế', 'nhiều nhất có thể, đúng kỹ thuật', 'Xong thì nhập số lần', ...moves])) },
    { id: 'run', n: 'Chạy bộ', d: 'Báo quãng đường và tốc độ mỗi km.', items: [['#0', 'không'], ...P(['linh', 'phẩy', 'ki lô mét', 'Tốc độ', 'phút', 'mỗi ki lô mét', 'Bắt đầu chạy'])], hint: { linh: 'như trong "một trăm linh năm"', phẩy: 'như trong "hai phẩy năm"' } },
  ];
}
